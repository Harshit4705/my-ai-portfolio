"use client";
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { resumeData } from '@/data/resume';
import { Magnetic } from './ui/Magnetic';
import { Phone3D } from './phone/Phone3D';
import { Cutout } from './ui/Cutout';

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

    const words = ["Let's", 'build', 'something'];

    return (
        <section
            id="contact"
            className="relative scroll-mt-20 overflow-hidden px-5 pb-10 pt-24 md:px-10 md:pt-32"
        >
            <div className="mx-auto grid max-w-[1400px] items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-7">
                    <motion.h2
                        className="font-display text-[clamp(4.5rem,14vw,13rem)] leading-[0.84] uppercase"
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, margin: '-10%' }}
                    >
                        {words.map((w, i) => (
                            <span key={i} className="block overflow-hidden">
                                <motion.span
                                    className={`inline-block ${i === 1 ? 'text-transparent [-webkit-text-stroke:2px_var(--ink)]' : ''}`}
                                    variants={{ hidden: { y: '110%', rotate: 5 }, show: { y: '0%', rotate: 0 } }}
                                    transition={{ duration: 0.9, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <Cutout text={w} offset={i * 4} />
                                </motion.span>
                            </span>
                        ))}
                    </motion.h2>

                    <p className="mt-8 max-w-md text-lg">
                        I&apos;m open to AI engineering roles and freelance builds. Email is the fastest way to reach me.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <Magnetic strength={0.25}>
                            <a
                                href={`mailto:${resumeData.email}`}
                                className="inline-flex h-14 items-center rounded-full bg-ink px-7 text-base font-medium text-fog md:h-16 md:px-9 md:text-lg"
                                data-cursor="write"
                            >
                                {resumeData.email}
                            </a>
                        </Magnetic>
                        <button onClick={copy} className="relative h-14 min-w-[124px] overflow-hidden rounded-full border-2 border-ink px-5 text-sm font-medium md:h-16">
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
                    <p className="mt-3 text-sm text-ink-soft">or call {resumeData.phone}</p>

                    <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-lg font-medium">
                        {links.map((l) => (
                            <li key={l.label}>
                                <a
                                    href={l.href}
                                    {...(l.download ? { download: 'Harshit_Chawla_Resume.pdf' } : { target: '_blank', rel: 'noreferrer' })}
                                    className="group relative inline-block"
                                >
                                    {l.label}
                                    <span className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-right scale-x-0 bg-ink transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="md:col-span-5">
                    <Phone3D className="h-[500px] md:h-[70vh] md:min-h-[560px] [&>div:first-child]:h-[calc(100%-44px)]" />
                </div>
            </div>
        </section>
    );
}
