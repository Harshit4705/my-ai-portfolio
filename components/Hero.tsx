"use client";
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { resumeData } from '@/data/resume';
import { AttentionHeadline } from './AttentionHeadline';
import { useIntroDone } from './Intro';
import { Magnetic } from './ui/Magnetic';

export function Hero() {
    const go = useIntroDone();
    const ref = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [0, -120]);
    const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

    const fadeIn = (delay: number) => ({
        initial: { opacity: 0, y: 14 },
        animate: go ? { opacity: 1, y: 0 } : undefined,
        transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
    });

    return (
        <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-12 pt-32 md:px-10 md:pb-16">
            <motion.div style={{ y, opacity: fade }} className="mx-auto w-full max-w-[1400px]">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-8 md:mb-16">
                    <motion.div {...fadeIn(0)} className="flex items-center gap-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-1 ring-line md:h-20 md:w-20">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/me.jpg" alt="Portrait of Harshit Chawla" className="h-full w-full object-cover" />
                        </div>
                        <div>
                            <p className="font-display text-xl font-semibold tracking-tight md:text-2xl">{resumeData.name}</p>
                            <p className="text-sm text-ink-soft">
                                {resumeData.title} at Mastek · {resumeData.location}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div {...fadeIn(0.15)} className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-ink-soft">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                            </span>
                            Open to AI engineering roles
                        </span>
                    </motion.div>
                </div>

                <AttentionHeadline text={resumeData.headline} start={go} />

                <motion.div {...fadeIn(1.3)} className="mt-12 flex flex-wrap items-center gap-4">
                    <Magnetic>
                        <a
                            href="#work"
                            className="inline-flex h-12 items-center rounded-full bg-ink px-6 text-sm font-medium text-fog transition-transform hover:scale-[1.03]"
                        >
                            See selected work
                        </a>
                    </Magnetic>
                    <Magnetic>
                        <a
                            href="/resume.pdf"
                            download="Harshit_Chawla_Resume.pdf"
                            className="inline-flex h-12 items-center rounded-full border border-ink/25 px-6 text-sm font-medium transition-colors hover:border-ink"
                        >
                            Download résumé (PDF)
                        </a>
                    </Magnetic>
                </motion.div>
            </motion.div>
        </section>
    );
}
