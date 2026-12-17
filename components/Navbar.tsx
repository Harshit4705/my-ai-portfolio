"use client";
import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { sections } from './sections';
import { useActiveSection } from './useActiveSection';
import { Logo } from './ui/Logo';

export function Navbar() {
    const { scrollY } = useScroll();
    const [hidden, setHidden] = useState(false);
    const [solid, setSolid] = useState(false);
    const [open, setOpen] = useState(false);
    const active = useActiveSection();

    useMotionValueEvent(scrollY, 'change', (v) => {
        const prev = scrollY.getPrevious() ?? 0;
        setHidden(v > prev && v > 400 && !open);
        setSolid(v > 40);
    });

    return (
        <motion.header
            className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6"
            animate={{ y: hidden ? '-120%' : '0%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
            <div
                className={`mx-auto flex h-14 max-w-[1400px] items-center justify-between rounded-full px-3 pl-5 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
                    solid ? 'bg-paper/75 shadow-[0_1px_0_var(--line),0_12px_40px_-20px_rgba(22,26,51,.35)] backdrop-blur-xl' : ''
                }`}
            >
                <a href="#top" className="group -my-1 block" aria-label="Harshit Chawla, back to top">
                    <Logo className="h-11 w-auto transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-rotate-6 group-hover:scale-110" />
                </a>

                <nav className="hidden items-center rounded-full p-1 md:flex" aria-label="Sections">
                    {sections.map((s) => (
                        <a key={s.id} href={`#${s.id}`} className="relative px-4 py-2 text-sm">
                            {active === s.id && (
                                <motion.span
                                    layoutId="nav-pill"
                                    className="absolute inset-0 rounded-full bg-ink text-fog"
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                />
                            )}
                            <span className={`relative transition-colors ${active === s.id ? 'text-fog' : 'text-ink hover:opacity-70'}`}>{s.label}</span>
                        </a>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <a
                        href="#contact"
                        className="hidden h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-fog transition-transform hover:scale-[1.04] sm:inline-flex"
                    >
                        Get in touch
                    </a>
                    <button
                        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-line md:hidden"
                        onClick={() => setOpen((o) => !o)}
                        aria-expanded={open}
                        aria-label="Menu"
                    >
                        <motion.span className="h-px w-4 bg-ink" animate={open ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }} />
                        <motion.span className="h-px w-4 bg-ink" animate={open ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }} />
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.nav
                        className="mx-auto mt-2 max-w-[1400px] overflow-hidden rounded-3xl bg-paper/90 p-6 backdrop-blur-xl md:hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        aria-label="Sections"
                    >
                        {sections.map((s, i) => (
                            <motion.a
                                key={s.id}
                                href={`#${s.id}`}
                                onClick={() => setOpen(false)}
                                className="block py-2 font-head text-3xl uppercase"
                                initial={{ x: -16, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.05 * i + 0.1 }}
                            >
                                {s.label}
                            </motion.a>
                        ))}
                    </motion.nav>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
