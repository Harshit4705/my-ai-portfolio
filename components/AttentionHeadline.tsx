"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * The hero headline drawn as a self-attention map. Every word is a token;
 * the active token sends arcs to the others, thicker and warmer where the
 * (hand-tuned) attention weight is higher. Hover or focus a word to pick it,
 * otherwise the map cycles through the interesting tokens on its own.
 */

// Pairs of word stems that should attend strongly to each other.
const AFFINITY: [string, string, number][] = [
    ['retrieval', 'systems', 3.2],
    ['voice', 'agents', 3.4],
    ['models', 'production', 2.6],
    ['build', 'models', 2.2],
    ['build', 'systems', 2],
    ['hold', 'production', 2.4],
    ['hold', 'up', 3],
    ['i', 'build', 2.6],
    ['agents', 'production', 1.6],
    ['retrieval', 'models', 1.4],
    ['that', 'models', 2],
];
const AUTO_TOKENS = ['retrieval', 'agents', 'models', 'production', 'build'];

const stem = (w: string) => w.toLowerCase().replace(/[^a-z]/g, '');

function weightsFor(words: string[], active: number) {
    const a = stem(words[active]);
    const raw = words.map((w, j) => {
        if (j === active) return 0;
        const b = stem(w);
        let score = 1.4 * Math.exp(-Math.abs(j - active) / 2.5);
        for (const [x, y, s] of AFFINITY) if ((x === a && y === b) || (x === b && y === a)) score += s;
        return Math.exp(score / 1.7);
    });
    const sum = raw.reduce((s, v) => s + v, 0);
    return raw.map((v) => v / sum);
}

// cobalt → amber, the same ramp in both themes
const mix = (t: number) => `color-mix(in oklab, var(--cobalt) ${Math.round((1 - t) * 100)}%, var(--heat))`;

type Box = { x: number; y: number; w: number };

export function AttentionHeadline({ text, start }: { text: string; start: boolean }) {
    const words = useMemo(() => text.split(' '), [text]);
    const wrap = useRef<HTMLDivElement>(null);
    const refs = useRef<(HTMLSpanElement | null)[]>([]);
    const [boxes, setBoxes] = useState<Box[]>([]);
    const [active, setActive] = useState<number>(() => words.findIndex((w) => stem(w) === 'retrieval'));
    const [pinned, setPinned] = useState(false);
    const [ready, setReady] = useState(false);

    const measure = useCallback(() => {
        const root = wrap.current?.getBoundingClientRect();
        if (!root) return;
        setBoxes(
            refs.current.map((el) => {
                const r = el!.getBoundingClientRect();
                return { x: r.left - root.left + r.width / 2, y: r.top - root.top, w: r.width };
            }),
        );
    }, []);

    useLayoutEffect(() => {
        measure();
        const ro = new ResizeObserver(measure);
        if (wrap.current) ro.observe(wrap.current);
        document.fonts?.ready.then(measure);
        return () => ro.disconnect();
    }, [measure]);

    // Arcs appear once every word has landed
    useEffect(() => {
        if (!start) return;
        const t = setTimeout(() => {
            measure();
            setReady(true);
        }, 300 + words.length * 70);
        return () => clearTimeout(t);
    }, [start, words.length, measure]);

    // Auto-cycle while the visitor isn't pointing at a word
    useEffect(() => {
        if (!ready || pinned) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const ids = AUTO_TOKENS.map((s) => words.findIndex((w) => stem(w) === s)).filter((i) => i >= 0);
        const id = setInterval(() => {
            setActive((cur) => ids[(ids.indexOf(cur) + 1) % ids.length] ?? ids[0]);
        }, 2600);
        return () => clearInterval(id);
    }, [ready, pinned, words]);

    const weights = useMemo(() => weightsFor(words, active), [words, active]);
    const max = Math.max(...weights);

    const src = boxes[active];

    return (
        <div ref={wrap} className="relative" onPointerLeave={() => setPinned(false)}>

            <h1 className="relative font-display text-[clamp(2.6rem,7.4vw,7.25rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-ink">
                {words.map((w, i) => {
                    const t = weights[i] / max;
                    const isActive = i === active;
                    return (
                        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
                            <motion.span
                                ref={(el) => {
                                    refs.current[i] = el;
                                }}
                                tabIndex={0}
                                onPointerEnter={() => {
                                    setPinned(true);
                                    setActive(i);
                                }}
                                onFocus={() => {
                                    setPinned(true);
                                    setActive(i);
                                }}
                                className="relative inline-block rounded-[0.18em] px-[0.08em] outline-none transition-colors duration-500"
                                style={{
                                    backgroundColor: ready
                                        ? isActive
                                            ? 'var(--cobalt)'
                                            : t > 0.32
                                          ? `color-mix(in oklab, var(--heat) ${Math.round(t * 38)}%, transparent)`
                                          : 'transparent'
                                        : 'transparent',
                                    color: ready && isActive ? '#fff' : undefined,
                                }}
                                initial={{ y: '105%', rotate: 4 }}
                                animate={start ? { y: '0%', rotate: 0 } : undefined}
                                transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                                data-cursor="attend"
                            >
                                {w}
                            </motion.span>
                            {i < words.length - 1 && <span className="inline-block w-[0.22em]" />}
                        </span>
                    );
                })}
            </h1>

            <svg className="pointer-events-none absolute inset-0 z-10 mix-blend-normal h-full w-full overflow-visible" aria-hidden>
                <AnimatePresence>
                    {ready && src &&
                        boxes.map((b, j) => {
                            if (j === active || !b) return null;
                            const t = weights[j] / max;
                            if (t < 0.16) return null;
                            const sameLine = Math.abs(b.y - src.y) < 8;
                            const lift = sameLine ? 28 + Math.abs(b.x - src.x) * 0.18 : 40;
                            const sx = src.x, sy = src.y + 6, ex = b.x, ey = b.y + 6;
                            const cx = (sx + ex) / 2;
                            const cy = Math.min(sy, ey) - lift;
                            return (
                                <motion.g key={`${active}-${j}`}>
                                <motion.circle cx={ex} cy={ey} r={1.5 + t * 2.5} fill={mix(t)}
                                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                                    transition={{ delay: 0.5 + (1 - t) * 0.25 }} />
                                <motion.path
                                    d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                                    fill="none"
                                    stroke={mix(t)}
                                    strokeLinecap="round"
                                    strokeWidth={0.75 + t * 3.5}
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 0.25 + t * 0.75 }}
                                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                                    transition={{ duration: 0.7, delay: (1 - t) * 0.25, ease: [0.22, 1, 0.36, 1] }}
                                />
                                </motion.g>
                            );
                        })}
                </AnimatePresence>
            </svg>
            <motion.p
                className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-soft"
                initial={{ opacity: 0 }}
                animate={{ opacity: ready ? 1 : 0 }}
                transition={{ duration: 0.6 }}
            >
                <span>attention from</span>
                <span className="rounded bg-cobalt px-1.5 py-0.5 text-white">{stem(words[active])}</span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-10 rounded-full" style={{ background: 'linear-gradient(90deg, var(--cobalt), var(--heat))' }} />
                    low → high weight
                </span>
                <span className="hidden sm:inline">· hover a word to inspect it</span>
            </motion.p>
        </div>
    );
}
