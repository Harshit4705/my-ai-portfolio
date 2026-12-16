"use client";
import { useEffect, useState } from 'react';
import { sections } from './sections';

/** Which section currently crosses the middle band of the viewport. */
export function useActiveSection() {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
            },
            { rootMargin: '-45% 0px -50% 0px' },
        );
        const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
        els.forEach((el) => io.observe(el));
        const top = document.getElementById('top');
        const topIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { rootMargin: '-45% 0px -50% 0px' });
        if (top) topIo.observe(top);
        return () => {
            io.disconnect();
            topIo.disconnect();
        };
    }, []);

    return active;
}
