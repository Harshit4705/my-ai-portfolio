"use client";
import { motion } from 'framer-motion';
import { Cutout } from './Cutout';

/**
 * Two-column CV block: the heading (and an optional visual) stays pinned on
 * the left while the content scrolls on the right. `invert` switches to the
 * ink band with cream text.
 */
export function Section({
    id,
    title,
    note,
    aside,
    invert,
    children,
}: {
    id?: string;
    title: string;
    note?: React.ReactNode;
    aside?: React.ReactNode;
    invert?: boolean;
    children: React.ReactNode;
}) {
    return (
        <section id={id} className={`scroll-mt-20 px-5 py-20 md:px-10 md:py-32 ${invert ? 'band-ink' : ''}`}>
            <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-5">
                    <div className="md:sticky md:top-24">
                        <motion.h2
                            className="overflow-hidden font-display text-[clamp(4rem,9vw,8.5rem)] leading-[0.86] uppercase"
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true }}
                        >
                            {title.split(' ').map((w, i) => (
                                <span key={i} className="inline-block overflow-hidden align-top">
                                    <motion.span
                                        className="inline-block"
                                        variants={{ hidden: { y: '105%', rotate: 6 }, show: { y: '0%', rotate: 0 } }}
                                        transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                        <Cutout text={w} offset={i * 5} />&nbsp;
                                    </motion.span>
                                </span>
                            ))}
                        </motion.h2>
                        {note && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.3, duration: 0.8 }}
                                className="mt-5 max-w-sm text-base leading-relaxed text-ink-soft"
                            >
                                {note}
                            </motion.div>
                        )}
                        {aside}
                    </div>
                </div>
                <div className="md:col-span-7">{children}</div>
            </div>
        </section>
    );
}
