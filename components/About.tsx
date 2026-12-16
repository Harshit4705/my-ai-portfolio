"use client";
import { motion, useInView, useMotionValue, useScroll, useTransform, animate, MotionValue } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { resumeData } from '@/data/resume';
import { Section } from './ui/Section';

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
    const opacity = useTransform(progress, range, [0.16, 1]);
    return (
        <span className="relative mr-[0.25em] inline-block">
            <motion.span style={{ opacity }}>{children}</motion.span>
        </span>
    );
}

/** Paragraph that brightens word by word as it scrolls through the viewport. */
function ScrollReveal({ text }: { text: string }) {
    const ref = useRef<HTMLParagraphElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
    const words = text.split(' ');
    return (
        <p ref={ref} className="font-display text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.28] font-medium tracking-[-0.015em]">
            {words.map((w, i) => (
                <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                    {w}
                </Word>
            ))}
        </p>
    );
}

function Counter({ value, decimals = 0, suffix }: { value: number; decimals?: number; suffix: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '-10%' });
    const mv = useMotionValue(0);
    const [text, setText] = useState((0).toFixed(decimals));
    useEffect(() => {
        if (!inView) return;
        const c = animate(mv, value, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setText(v.toFixed(decimals)) });
        return () => c.stop();
    }, [inView, mv, value, decimals]);
    return (
        <span ref={ref} className="tabular-nums">
            {text}
            {suffix}
        </span>
    );
}

export function About() {
    return (
        <Section id="about" title="About" note="Delhi-based. Graduated BCA from GGSIPU in July 2026, now shipping GenAI at Mastek.">
            <ScrollReveal text={resumeData.summary} />

            <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
                {resumeData.stats.map((s) => (
                    <div key={s.label} className="border-l border-line pl-4">
                        <dd className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
                            <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
                        </dd>
                        <dt className="mt-2 text-sm leading-snug text-ink-soft">{s.label}</dt>
                    </div>
                ))}
            </dl>

            <div className="mt-14">
                <p className="mb-3 text-sm text-ink-soft">What I want to go deeper on</p>
                <ul className="flex flex-wrap gap-2">
                    {resumeData.interests.map((t, i) => (
                        <motion.li
                            key={t}
                            className="rounded-full border border-line px-4 py-2 text-sm"
                            initial={{ opacity: 0, scale: 0.85 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 18 }}
                            whileHover={{ y: -3, borderColor: 'var(--cobalt)' }}
                        >
                            {t}
                        </motion.li>
                    ))}
                </ul>
            </div>
        </Section>
    );
}
