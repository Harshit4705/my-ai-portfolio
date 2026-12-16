"use client";
import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
    return (
        <motion.div
            aria-hidden
            className="fixed inset-x-0 top-0 z-[55] h-[3px] origin-left"
            style={{ scaleX, background: 'linear-gradient(90deg, var(--cobalt), var(--heat))' }}
        />
    );
}
