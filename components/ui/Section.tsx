"use client";
import { motion } from 'framer-motion';

/**
 * Two-column CV block: the heading stays pinned on the left while the
 * content scrolls on the right. Collapses to a single column on mobile.
 */
export function Section({
    id,
    title,
    note,
    children,
}: {
    id?: string;
    title: string;
    note?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section id={id} className="scroll-mt-24 px-5 py-20 md:px-10 md:py-32">
            <div className="mx-auto grid max-w-[1400px] gap-10 border-t border-line pt-10 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-4">
                    <div className="md:sticky md:top-28">
                        <motion.h2
                            className="overflow-hidden pb-1 font-display text-4xl font-semibold tracking-[-0.03em] md:text-5xl"
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true }}
                        >
                            <motion.span
                                className="inline-block"
                                variants={{ hidden: { y: '110%', rotate: 3 }, show: { y: '0%', rotate: 0 } }}
                                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                            >
                                {title}
                            </motion.span>
                        </motion.h2>
                        {note && <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 0.8 }} className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">{note}</motion.div>}
                    </div>
                </div>
                <div className="md:col-span-8">{children}</div>
            </div>
        </section>
    );
}
