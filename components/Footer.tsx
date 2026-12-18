"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { resumeData } from '@/data/resume';
import { Logo } from './ui/Logo';
import { Cutout } from './ui/Cutout';

export function Footer() {
    const [time, setTime] = useState('');
    useEffect(() => {
        const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: resumeData.timezone, hour12: false });
        const tick = () => setTime(fmt.format(new Date()));
        tick();
        const id = setInterval(tick, 20_000);
        return () => clearInterval(id);
    }, []);

    return (
        <footer className="overflow-hidden px-5 pt-16 md:px-10">
            <div className="mx-auto flex max-w-[1400px] flex-wrap justify-between gap-4 border-t border-line pt-6 text-sm text-ink-soft">
                <span className="flex items-center gap-3">
                    <Logo className="h-8 w-auto text-ink" />© {new Date().getFullYear()} {resumeData.name}
                </span>
                <span>{resumeData.city} {time && `· ${time} ${resumeData.timezoneLabel}`}</span>
                <a href="#top" className="hover:text-ink">Back to top ↑</a>
            </div>
            <motion.p
                aria-hidden
                className="mx-auto mt-6 max-w-[1400px] select-none whitespace-nowrap font-display text-[18vw] leading-[0.8] uppercase text-ink/[0.12]"
                initial={{ y: '40%' }}
                whileInView={{ y: '8%' }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
                <Cutout text={`${resumeData.firstName} ${resumeData.lastName}`} />
            </motion.p>
        </footer>
    );
}
