"use client";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from 'framer-motion';
import { useRef, useState } from 'react';
import { resumeData } from '@/data/resume';
import { Section } from './ui/Section';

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
        <div className="overflow-hidden whitespace-nowrap py-2" aria-hidden>
            <motion.div className="flex w-max" style={{ x: pos }}>
                {row.map((s, i) => (
                    <span key={i} className="flex items-center font-display text-[clamp(2.5rem,7vw,6rem)] leading-none font-semibold tracking-[-0.03em]">
                        <span className={i % 3 === 1 ? 'text-transparent [-webkit-text-stroke:1.2px_var(--ink)]' : ''}>{s}</span>
                        <span className="mx-[0.4em] inline-block h-[0.22em] w-[0.22em] rounded-full bg-cobalt" />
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
        <div className="-rotate-2 border-y border-line bg-paper/60 py-6">
            <VelocityRow items={all.slice(0, half)} base={-2} />
            <VelocityRow items={all.slice(half)} base={2} />
        </div>
    );
}

/** Card that lights up under the pointer. */
function Spotlight({ children, index }: { children: React.ReactNode; index: number }) {
    const [pos, setPos] = useState({ x: -400, y: -400 });
    return (
        <motion.div
            onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
            }}
            onPointerLeave={() => setPos({ x: -400, y: -400 })}
            className="relative overflow-hidden rounded-3xl border border-line bg-paper p-6 md:p-7"
            initial={{ opacity: 0, y: 30, rotate: index % 2 ? 1.5 : -1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.7, delay: (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
            <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{ background: `radial-gradient(260px circle at ${pos.x}px ${pos.y}px, color-mix(in oklab, var(--cobalt) 16%, transparent), transparent 70%)` }}
            />
            <div className="relative">{children}</div>
        </motion.div>
    );
}

export function Skills() {
    return (
        <Section id="skills" title="Skills" note="Grouped the way I use them: models and agents first, then the services and interfaces around them.">
            <div className="grid gap-4 sm:grid-cols-2">
                {resumeData.skills.map((g, i) => (
                    <Spotlight key={g.group} index={i}>
                        <h3 className="font-display text-xl font-semibold tracking-tight">{g.group}</h3>
                        <ul className="mt-4 flex flex-wrap gap-x-1.5 gap-y-2">
                            {g.items.map((s, j) => (
                                <motion.li
                                    key={s}
                                    className="rounded-full border border-line px-3 py-1 text-sm transition-colors hover:border-cobalt hover:text-cobalt"
                                    initial={{ opacity: 0, y: 8 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.2 + j * 0.035 }}
                                >
                                    {s}
                                </motion.li>
                            ))}
                        </ul>
                    </Spotlight>
                ))}
            </div>
        </Section>
    );
}
