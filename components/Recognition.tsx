"use client";
import { motion } from 'framer-motion';
import { resumeData } from '@/data/resume';
import { Section } from './ui/Section';

function Row({ left, title, sub, right, i }: { left: string; title: string; sub: string; right?: string; i: number }) {
    return (
        <motion.li
            className="group relative grid grid-cols-[88px_1fr] gap-4 overflow-hidden border-b border-line py-6 md:grid-cols-[120px_1fr_auto]"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
            <span className="absolute inset-0 origin-left scale-x-0 bg-cobalt/[0.06] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100" />
            <span className="relative text-sm text-ink-soft">{left}</span>
            <span className="relative">
                <span className="block font-head text-xl uppercase md:text-2xl">{title}</span>
                <span className="mt-1 block text-ink-soft">{sub}</span>
            </span>
            {right && <span className="relative col-start-2 text-sm font-medium text-cobalt md:col-start-auto md:self-center">{right}</span>}
        </motion.li>
    );
}

export function Recognition() {
    return (
        <Section title="Recognition & education">
            <h3 className="mb-2 text-sm text-ink-soft">Hackathons and competitions</h3>
            <ul className="mb-16 overflow-x-clip border-t border-line">
                {resumeData.achievements.map((a, i) => (
                    <Row key={a.title} i={i} left={a.date} title={a.title} sub={a.org} />
                ))}
            </ul>
            <h3 className="mb-2 text-sm text-ink-soft">Education</h3>
            <ul className="overflow-x-clip border-t border-line">
                {resumeData.education.map((e, i) => (
                    <Row key={e.school} i={i} left={e.date} title={e.degree} sub={e.school} right={e.score} />
                ))}
            </ul>
        </Section>
    );
}
