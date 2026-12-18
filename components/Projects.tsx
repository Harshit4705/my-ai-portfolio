"use client";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { resumeData, type Project } from '@/data/resume';
import { Section } from './ui/Section';

/** Stand-in cover for projects without a screenshot: BM25 + vector lists fusing into one ranking. */
function FusionCover() {
    const rows = [0, 1, 2, 3, 4];
    return (
        <svg viewBox="0 0 400 250" className="h-full w-full bg-[#1c1c22]" aria-hidden>
            {rows.map((i) => (
                <g key={i}>
                    <rect x="30" y={35 + i * 38} width={90 - i * 12} height="16" rx="8" fill="#ff7a2f" opacity={0.9 - i * 0.14} />
                    <rect x={280 + i * 8} y={35 + i * 38} width={90 - i * 8} height="16" rx="8" fill="#f5f3ee" opacity={0.95 - i * 0.15} />
                    <path
                        d={`M ${120 - i * 12} ${43 + i * 38} C 200 ${43 + i * 38}, 200 ${43 + ((i + 2) % 5) * 38}, ${280 + ((i + 2) % 5) * 8} ${43 + ((i + 2) % 5) * 38}`}
                        stroke="#f5f3ee"
                        strokeOpacity="0.35"
                        fill="none"
                    />
                </g>
            ))}
            <text x="30" y="238" fill="#d9b9a0" fontSize="12" fontFamily="monospace">bm25 + dense → rrf</text>
        </svg>
    );
}

/** Cover for internal client work, which has no public screenshot: title card with its capabilities. */
function InternalCover({ p }: { p: Project }) {
    return (
        <div className="flex h-full w-full flex-col justify-between bg-[#1c1c22] p-6 text-[#f5f3ee]" aria-hidden>
            <span className="font-mono text-xs uppercase tracking-widest text-[#d9b9a0]">Built at {p.company} · internal</span>
            <span className="font-head text-4xl leading-[0.95] uppercase">{p.title}</span>
            <span className="flex flex-wrap gap-1.5">
                {p.tech.slice(0, 3).map((t) => (
                    <span key={t} className="rounded-full bg-[#ff7a2f] px-2.5 py-0.5 text-xs font-medium text-[#1c1c22]">
                        {t}
                    </span>
                ))}
            </span>
        </div>
    );
}

function Cover({ p, className = '' }: { p: Project; className?: string }) {
    return (
        <div className={`overflow-hidden rounded-2xl bg-ink/5 ${className}`}>
            {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt={`${p.title} screenshot`} className="h-full w-full object-cover" />
            ) : p.company ? (
                <InternalCover p={p} />
            ) : (
                <FusionCover />
            )}
        </div>
    );
}

/**
 * Work projects are grouped by the company they were built at, in the order
 * those companies first appear in the list (put the newest job's work first);
 * projects without a company are side projects and freelance work.
 */
const companies = [...new Set(resumeData.projects.flatMap((p) => (p.company ? [p.company] : [])))];
const side = resumeData.projects.filter((p) => !p.company);
const GROUPS = [
    ...companies.map((c) => ({ label: `At ${c}`, note: 'Client work · code is private', items: resumeData.projects.filter((p) => p.company === c) })),
    ...(side.length ? [{ label: 'Side projects & freelance', note: null, items: side }] : []),
];
const ALL = GROUPS.flatMap((g, gi) => g.items.map((p, i) => ({ p, id: `${gi}-${i}` })));
const NOTE = companies.length
    ? `What I build at ${companies.join(' and ')}${side.length ? ', then side projects and freelance work' : ''}. Open a row for details.`
    : 'Side projects and freelance work. Open a row for details.';

export function Projects() {
    const [hover, setHover] = useState<string | null>(null);
    const [open, setOpen] = useState<string | null>(null);
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const x = useSpring(mx, { stiffness: 180, damping: 22 });
    const y = useSpring(my, { stiffness: 180, damping: 22 });
    // Viewport centre is only known in the browser; until then it matches the cursor's start (0) so server and client render the same tilt.
    const centre = useRef(0);
    useEffect(() => {
        const measure = () => { centre.current = window.innerWidth / 2; };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);
    const rotate = useTransform(x, (v) => (v === 0 ? 0 : Math.max(-8, Math.min(8, (v - centre.current) / 60))));

    return (
        <Section
            id="work"
            title="Selected work"
            note={NOTE}
        >
            <div
                onPointerMove={(e) => {
                    mx.set(e.clientX);
                    my.set(e.clientY);
                }}
                onPointerLeave={() => setHover(null)}
            >
                {GROUPS.map((g, gi) => (
                    <div key={g.label} className="mb-16 last:mb-0">
                        <h3 className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-sm text-ink-soft">
                            <span className="font-medium text-ink">{g.label}</span>
                            {g.note && <span>{g.note}</span>}
                        </h3>
                        {g.items.map((p, i) => {
                            const id = `${gi}-${i}`;
                            const isOpen = open === id;
                            return (
                                <motion.div
                                    key={p.title}
                                    className="border-b border-line first:border-t"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-8%' }}
                                    transition={{ duration: 0.7, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                                    onPointerEnter={() => setHover(id)}
                                >
                                    <button
                                        onClick={() => setOpen(isOpen ? null : id)}
                                        aria-expanded={isOpen}
                                        className="group grid w-full grid-cols-[1fr_auto] items-baseline gap-4 py-7 text-left md:py-9"
                                        data-cursor={isOpen ? 'close' : 'open'}
                                    >
                                        <span>
                                            <span className="block font-head text-4xl leading-[0.95] uppercase transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-3 md:text-6xl">
                                                {p.title}
                                            </span>
                                            <span className="mt-2 block max-w-xl text-ink-soft transition-transform delay-[40ms] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-3">
                                                {p.blurb}
                                            </span>
                                        </span>
                                        <span className="flex items-center gap-4 text-sm text-ink-soft">
                                            <span className="hidden sm:inline">{p.date ?? p.company}</span>
                                            <motion.span
                                                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-lg text-ink"
                                                animate={{ rotate: isOpen ? 45 : 0, backgroundColor: isOpen ? 'var(--cobalt)' : 'rgba(0,0,0,0)', color: isOpen ? '#fff' : 'var(--ink)' }}
                                            >
                                                +
                                            </motion.span>
                                        </span>
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                                                className="overflow-hidden"
                                            >
                                                <div className="grid gap-6 pb-10 md:grid-cols-[1fr_1.1fr]">
                                                    <Cover p={p} className="aspect-[16/10] md:hidden" />
                                                    <div>
                                                        <ul className="space-y-2 leading-relaxed text-ink-soft">
                                                            {p.points.map((pt) => (
                                                                <li key={pt} className="grid grid-cols-[14px_1fr] gap-3">
                                                                    <span className="mt-[0.7em] h-px w-full bg-ink-soft/60" />
                                                                    {pt}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                        <ul className="mt-5 flex flex-wrap gap-2">
                                                            {p.tech.map((t) => (
                                                                <li key={t} className="rounded-full bg-ink/[0.06] px-3 py-1 text-xs">
                                                                    {t}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                        {p.link ? (
                                                            <a
                                                                href={p.link}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-fog transition-transform hover:scale-[1.03]"
                                                            >
                                                                Open {p.linkLabel === 'GitHub' ? 'on GitHub' : 'live demo'}
                                                                <span aria-hidden>↗</span>
                                                            </a>
                                                        ) : p.company ? (
                                                            <p className="mt-6 text-sm text-ink-soft">Built for a client at {p.company}, so the code and demo aren&apos;t public. Happy to walk you through it.</p>
                                                        ) : null}
                                                    </div>
                                                    <Cover p={p} className="hidden aspect-[16/10] md:block" />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Floating preview that trails the pointer on desktop */}
            <motion.div
                className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[210px] w-[330px] md:block"
                style={{ x, y, rotate, translateX: '24px', translateY: '-50%' }}
                animate={{ opacity: hover !== null && hover !== open ? 1 : 0, scale: hover !== null && hover !== open ? 1 : 0.6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                aria-hidden
            >
                <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(14,15,34,.55)]">
                    {ALL.map(({ p, id }) => (
                        <motion.div
                            key={id}
                            className="absolute inset-0"
                            animate={{ clipPath: hover === id ? 'inset(0% 0 0% 0)' : 'inset(100% 0 0% 0)' }}
                            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
                        >
                            <Cover p={p} className="h-full w-full rounded-none" />
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </Section>
    );
}
