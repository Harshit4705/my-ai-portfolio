"use client";
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { flushSync } from 'react-dom';
import { useEffect, useState } from 'react';

/** Theme switch that wipes the new theme in as a circle from the button. */
export function ModeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    // The theme is only known in the browser, so render the light state until mounted to match the server HTML.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const dark = mounted && resolvedTheme === 'dark';

    const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
        const next = dark ? 'light' : 'dark';
        const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!doc.startViewTransition || calm) {
            setTheme(next);
            return;
        }
        const { clientX: x, clientY: y } = e;
        const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const vt = doc.startViewTransition(() => flushSync(() => setTheme(next)));
        vt.ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
                { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' },
            );
        });
    };

    return (
        <button
            onClick={toggle}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line"
        >
            <motion.svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" animate={{ rotate: dark ? 0 : 180 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M12 3 a9 9 0 0 1 0 18 z" fill="currentColor" />
            </motion.svg>
        </button>
    );
}
