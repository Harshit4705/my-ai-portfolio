"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { resumeData } from '@/data/resume';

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
                <span>© {new Date().getFullYear()} {resumeData.name}</span>
                <span>Delhi {time && `· ${time} IST`}</span>
                <a href="#top" className="hover:text-ink">Back to top ↑</a>
            </div>
            <motion.p
                aria-hidden
                className="mx-auto mt-6 max-w-[1400px] select-none whitespace-nowrap font-display text-[19vw] leading-[0.78] font-semibold tracking-[-0.06em] text-ink/[0.07]"
                initial={{ y: '40%' }}
                whileInView={{ y: '8%' }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
                {resumeData.firstName} {resumeData.lastName}
            </motion.p>
        </footer>
    );
}
