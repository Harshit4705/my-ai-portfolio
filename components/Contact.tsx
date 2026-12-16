"use client";
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { resumeData } from '@/data/resume';
import { Magnetic } from './ui/Magnetic';

const links = [
    { label: 'LinkedIn', href: resumeData.links.linkedin },
    { label: 'GitHub', href: resumeData.links.github },
    { label: 'Hugging Face', href: resumeData.links.huggingface },
    { label: 'Résumé (PDF)', href: '/resume.pdf', download: true },
];

export function Contact() {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(resumeData.email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            window.location.href = `mailto:${resumeData.email}`;
        }
    };

    const line = 'Have a model that needs to ship?';

    return (
        <section id="contact" className="scroll-mt-24 overflow-hidden px-5 pb-10 pt-24 md:px-10 md:pt-40">
            <div className="mx-auto max-w-[1400px]">
                <motion.h2
                    className="font-display text-[clamp(2.8rem,9vw,9rem)] leading-[0.95] font-semibold tracking-[-0.045em]"
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: '-10%' }}
                >
                    {line.split(' ').map((w, i) => (
                        <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-top">
                            <motion.span
                                className="inline-block"
                                variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
                                transition={{ duration: 0.9, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                            >
                                {w}&nbsp;
                            </motion.span>
                        </span>
                    ))}
                </motion.h2>

                <div className="mt-14 flex flex-col gap-10 md:mt-20 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="mb-4 max-w-md text-lg text-ink-soft">
                            I&apos;m open to AI engineering roles and freelance builds. Email is the fastest way to reach me.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            <Magnetic strength={0.25}>
                                <a
                                    href={`mailto:${resumeData.email}`}
                                    className="inline-flex h-14 items-center rounded-full bg-cobalt px-7 text-base font-medium text-white md:h-16 md:px-9 md:text-lg"
                                    data-cursor="write"
                                >
                                    {resumeData.email}
                                </a>
                            </Magnetic>
                            <button
                                onClick={copy}
                                className="relative h-14 min-w-[118px] overflow-hidden rounded-full border border-line px-5 text-sm font-medium md:h-16"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={copied ? 'done' : 'copy'}
                                        className="block"
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {copied ? 'Email copied' : 'Copy email'}
                                    </motion.span>
                                </AnimatePresence>
                            </button>
                        </div>
                        <p className="mt-4 text-sm text-ink-soft">
                            or call {resumeData.phone}
                        </p>
                    </div>

                    <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-lg">
                        {links.map((l) => (
                            <li key={l.label}>
                                <a
                                    href={l.href}
                                    {...(l.download ? { download: 'Harshit_Chawla_Resume.pdf' } : { target: '_blank', rel: 'noreferrer' })}
                                    className="group relative inline-block"
                                >
                                    {l.label}
                                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-cobalt transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
