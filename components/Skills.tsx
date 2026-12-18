"use client";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from 'framer-motion';
import { useRef } from 'react';
import { resumeData } from '@/data/resume';
import { Section } from './ui/Section';
import { SkillGlobe } from './three/SkillGlobe';

/** A ticker whose speed and direction follow scroll velocity. */
function VelocityRow({ items, base }: { items: string[]; base: number }) {
    const x = useMotionValue(0);
    const { scrollY } = useScroll();
    const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
    const factor = useTransform(velocity, [0, 1000], [0, 5], { clamp: false });
    const dir = useRef(1);
    const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

    useAnimationFrame((_, delta) => {
        if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const f = factor.get();
        if (f < 0) dir.current = -1;
        else if (f > 0) dir.current = 1;
        x.set(x.get() + dir.current * base * (delta / 1000) * (1 + Math.abs(f)));
    });

    const row = [...items, ...items];
    return (
        <div className="overflow-hidden whitespace-nowrap py-1" aria-hidden>
            <motion.div className="flex w-max" style={{ x: pos }}>
                {row.map((s, i) => (
                    <span key={i} className="flex items-center font-display text-[clamp(3rem,8vw,7rem)] leading-[1.02] uppercase">
                        <span className={i % 3 === 1 ? 'text-transparent [-webkit-text-stroke:1.5px_var(--ink)]' : ''}>{s}</span>
                        <svg viewBox="0 0 24 24" className="mx-[0.3em] h-[0.4em] w-[0.4em] fill-current">
                            <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                        </svg>
                    </span>
                ))}
            </motion.div>
        </div>
    );
}

export function SkillsTicker() {
    const all = resumeData.skills.flatMap((g) => g.items);
    const half = Math.ceil(all.length / 2);
    return (
        <div className="-rotate-3 scale-105 bg-[var(--tick-bg)] py-5 text-[var(--tick-fg)] [--ink:var(--tick-fg)]">
            <VelocityRow items={all.slice(0, half)} base={-2} />
            <VelocityRow items={all.slice(half)} base={2} />
        </div>
    );
}

export function Skills() {
    const all = resumeData.skills.flatMap((g) => g.items);
    const core = ['PyTorch', 'LangGraph', 'RAG', 'Azure AI Foundry', 'FastAPI', 'Agentic AI', 'Next.js', 'Python'];
    return (
        <Section
            id="skills"
            title="Skills"
            invert
            note="Drag the globe to spin it. Highlighted words are the tools I reach for first; the lists hold everything, grouped the way I use them."
            aside={
                <motion.div
                    className="mt-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                >
                    <SkillGlobe words={all} highlight={core} className="mx-auto aspect-square w-full max-w-[560px] cursor-grab active:cursor-grabbing" />
                </motion.div>
            }
        >
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 md:pt-6">
                {resumeData.skills.map((g, i) => (
                    <motion.div
                        key={g.group}
                        className="border-t border-line pt-4"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-10%' }}
                        transition={{ duration: 0.6, delay: (i % 2) * 0.1 }}
                    >
                        <h3 className="font-head text-4xl uppercase">{g.group}</h3>
                        <p className="mt-3 text-lg leading-relaxed text-ink-soft">{g.items.join(', ')}</p>
                    </motion.div>
                ))}
            </div>
        </Section>
    );
}
