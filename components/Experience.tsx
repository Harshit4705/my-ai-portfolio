"use client";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { useRef, useState } from 'react';
import { ParticleMorph } from './three/ParticleMorph';
import { resumeData, type Experience as Job } from '@/data/resume';
import { Section } from './ui/Section';

const VISIBLE = 3;

function Role({ job, current }: { job: Job; current: boolean }) {
    const [open, setOpen] = useState(false);
    const shown = open ? job.points : job.points.slice(0, VISIBLE);
    const hiddenCount = job.points.length - VISIBLE;

    return (
        <motion.article
            className="relative pb-16 pl-10 last:pb-0 md:pl-14"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-12%' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* node on the timeline */}
            <motion.span
                className="absolute left-0 top-2 flex h-[15px] w-[15px] -translate-x-1/2 items-center justify-center rounded-full border border-cobalt bg-fog"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: '-30%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            >
                <span className="h-[7px] w-[7px] rounded-full bg-cobalt" />
                {current && <span className="absolute inset-0 animate-ping rounded-full border border-cobalt" />}
            </motion.span>

            <p className="text-sm text-ink-soft">
                {job.start} – {job.end} · {job.location}
            </p>
            <h3 className="mt-2 font-display text-4xl leading-[0.95] uppercase md:text-5xl">
                {job.role}
                <span className="text-ink-soft"> at </span>
                <span className="text-cobalt">{job.company}</span>
            </h3>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">{job.summary}</p>

            <ul className="mt-6 max-w-2xl space-y-3">
                <AnimatePresence initial={false}>
                    {shown.map((p, i) => (
                        <motion.li
                            key={p}
                            className="grid grid-cols-[14px_1fr] gap-3 leading-relaxed text-ink-soft"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4, delay: i >= VISIBLE ? (i - VISIBLE) * 0.05 : 0 }}
                        >
                            <span className="mt-[0.7em] h-px w-full bg-ink-soft/60" />
                            <span>{p}</span>
                        </motion.li>
                    ))}
                </AnimatePresence>
            </ul>
            {hiddenCount > 0 && (
                <button
                    onClick={() => setOpen((o) => !o)}
                    className="mt-4 text-sm font-medium text-cobalt underline decoration-cobalt/30 underline-offset-4 hover:decoration-cobalt"
                    aria-expanded={open}
                >
                    {open ? 'Show fewer details' : `Show ${hiddenCount} more details`}
                </button>
            )}

            <ul className="mt-6 flex flex-wrap gap-2">
                {job.stack.map((s) => (
                    <li key={s} className="rounded-full bg-ink/[0.06] px-3 py-1 text-xs">
                        {s}
                    </li>
                ))}
            </ul>
        </motion.article>
    );
}

export function Experience() {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] });
    const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
    const morph = useRef(0);
    const { scrollYProgress: jobs } = useScroll({ target: ref, offset: ['start 0.4', 'end 0.7'] });
    useMotionValueEvent(jobs, 'change', (p) => (morph.current = Math.min(2, Math.max(0, p * 2.4 - 0.2))));

    return (
        <Section
            id="experience"
            title="Experience"
            invert
            note="From an ML traineeship to freelance computer vision to enterprise GenAI, in about a year. The particles follow along: a neural network, a segmented head, a forecast curve."
            aside={<ParticleMorph progress={morph} className="mx-auto mt-6 block aspect-square w-full max-w-[300px] md:max-w-none" />}
        >
            <div ref={ref} className="relative">
                <span className="absolute left-0 top-2 bottom-0 w-px bg-line" aria-hidden />
                <motion.span
                    className="absolute left-0 top-2 bottom-0 w-px origin-top"
                    style={{ scaleY, background: 'linear-gradient(var(--cobalt), var(--heat))' }}
                    aria-hidden
                />
                {resumeData.experience.map((job, i) => (
                    <Role key={job.company} job={job} current={i === 0} />
                ))}
            </div>
        </Section>
    );
}
