"use client";
import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * A two-part cursor: a precise dot plus a lagging ring that swells over
 * anything interactive and shows a label for elements with data-cursor.
 * Only enabled on fine pointers with motion allowed.
 */
export function Cursor() {
    const [enabled, setEnabled] = useState(false);
    const [hover, setHover] = useState(false);
    const [label, setLabel] = useState<string | null>(null);
    const [down, setDown] = useState(false);
    const x = useMotionValue(-100);
    const y = useMotionValue(-100);
    const rx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.6 });
    const ry = useSpring(y, { stiffness: 380, damping: 32, mass: 0.6 });

    useEffect(() => {
        const fine = window.matchMedia('(pointer: fine)').matches;
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!fine || calm) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setEnabled(true);
        document.documentElement.classList.add('has-cursor');

        const move = (e: PointerEvent) => {
            x.set(e.clientX);
            y.set(e.clientY);
            const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('a, button, [data-cursor], input, textarea');
            setHover(!!el);
            setLabel(el?.dataset.cursor ?? null);
        };
        const pd = () => setDown(true);
        const pu = () => setDown(false);
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerdown', pd);
        window.addEventListener('pointerup', pu);
        return () => {
            document.documentElement.classList.remove('has-cursor');
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', pd);
            window.removeEventListener('pointerup', pu);
        };
    }, [x, y]);

    if (!enabled) return null;
    const size = label ? 84 : hover ? 46 : 28;

    return (
        <>
            <motion.div
                aria-hidden
                className="pointer-events-none fixed left-0 top-0 z-[100] flex items-center justify-center rounded-full border border-cobalt text-[11px] font-medium text-white"
                style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
                animate={{
                    width: size,
                    height: size,
                    backgroundColor: label ? 'var(--cobalt)' : hover ? 'color-mix(in oklab, var(--cobalt) 14%, transparent)' : 'rgba(0,0,0,0)',
                    scale: down ? 0.85 : 1,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            >
                {label && (
                    <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
                        {label}
                    </motion.span>
                )}
            </motion.div>
            <motion.div
                aria-hidden
                className="pointer-events-none fixed left-0 top-0 z-[101] h-1.5 w-1.5 rounded-full bg-cobalt"
                style={{ x, y, translateX: '-50%', translateY: '-50%' }}
                animate={{ opacity: label ? 0 : 1, scale: hover ? 0.5 : 1 }}
            />
        </>
    );
}
