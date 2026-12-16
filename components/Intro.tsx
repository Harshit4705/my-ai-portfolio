"use client";
import { createContext, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from './SmoothScroll';

const IntroContext = createContext(false);
/** True once the preloader has finished, so the hero can start its entrance. */
export const useIntroDone = () => useContext(IntroContext);

const STEPS = ['Tokenizing résumé', 'Loading weights', 'Warming up attention', 'Ready'];

export function IntroProvider({ children }: { children: React.ReactNode }) {
    const [done, setDone] = useState(false);
    const [show, setShow] = useState(true);
    const [progress, setProgress] = useState(0);
    const lenis = useLenis();

    useEffect(() => {
        let seen: string | null = null;
        try {
            seen = sessionStorage.getItem('intro-seen');
        } catch {}
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (seen || calm) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setShow(false);
            setDone(true);
            return;
        }
        const start = performance.now();
        const total = 1700;
        let raf = 0;
        const tick = (t: number) => {
            const p = Math.min(1, (t - start) / total);
            // ease-out with a little hesitation in the middle, like a real load
            const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            setProgress(Math.round(eased * 100));
            if (p < 1) raf = requestAnimationFrame(tick);
            else {
                try {
                    sessionStorage.setItem('intro-seen', '1');
                } catch {}
                setTimeout(() => setShow(false), 250);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);

    useEffect(() => {
        if (show) lenis?.stop();
        else lenis?.start();
    }, [show, lenis]);

    const step = STEPS[Math.min(STEPS.length - 1, Math.floor(progress / 26))];

    return (
        <IntroContext.Provider value={done}>
            <AnimatePresence onExitComplete={() => setDone(true)}>
                {show && (
                    <motion.div
                        key="preloader"
                        className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#0e0f22] p-6 text-[#e8e9f4] md:p-10"
                        exit={{ clipPath: 'inset(0 0 100% 0)' }}
                        initial={{ clipPath: 'inset(0 0 0% 0)' }}
                        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
                        aria-live="polite"
                    >
                        <div className="flex justify-between font-mono text-xs text-[#9a9dbb]">
                            <span>harshit-chawla / cv</span>
                            <span>v2026.12</span>
                        </div>
                        <div>
                            <div className="mb-4 flex flex-wrap gap-2 font-mono text-sm">
                                {['Hars', 'hit', ' Chaw', 'la'].map((t, i) => (
                                    <motion.span
                                        key={t}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.12 * i, duration: 0.4 }}
                                        className="rounded-md border border-[#272a47] px-2 py-1"
                                        style={{ background: `rgba(122,122,255,${0.08 + i * 0.06})` }}
                                    >
                                        {t.trim()}
                                        <span className="ml-2 text-[10px] text-[#9a9dbb]">{[4123, 1047, 952, 30811][i]}</span>
                                    </motion.span>
                                ))}
                            </div>
                            <div className="flex items-end justify-between gap-6">
                                <p className="text-sm text-[#9a9dbb]">{step}…</p>
                                <p className="font-display text-[22vw] leading-[0.8] font-semibold tabular-nums md:text-[14vw]">
                                    {progress}
                                </p>
                            </div>
                            <div className="mt-6 h-px w-full bg-[#272a47]">
                                <div className="h-px bg-[#ffb547]" style={{ width: `${progress}%` }} />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {children}
        </IntroContext.Provider>
    );
}
