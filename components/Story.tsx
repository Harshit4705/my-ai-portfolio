"use client";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { resumeData } from '@/data/resume';
import { StickerPeel, type PeelState } from './three/StickerPeel';
import { useIntroDone } from './Intro';
import { Magnetic } from './ui/Magnetic';
import { Cutout, cutoutStyle } from './ui/Cutout';

/** One pose per chapter, each with its own resting tilt (radians) and image size (px) for the doodle overlay. */
const CHAPTERS = [
    { img: '/cutouts/walk.png', size: [575, 1100], tilt: -0.05, word: 'HELLO', alt: 'Sketch of Harshit walking in and waving' },
    { img: '/cutouts/laptop.png', size: [884, 1100], tilt: 0.04, word: 'AI ENGINEER', alt: 'Sketch of Harshit working on a laptop' },
    { img: '/cutouts/marker.png', size: [444, 1100], tilt: -0.03, word: 'BUILDING', alt: 'Sketch of Harshit drawing with a marker' },
    { img: '/cutouts/thumbs.png', size: [448, 1100], tilt: 0.05, word: 'SHIPPED', alt: 'Sketch of Harshit giving a thumbs up' },
    { img: '/cutouts/coffee.png', size: [601, 1100], tilt: -0.04, word: "LET'S TALK", alt: 'Sketch of Harshit on a stool with a coffee' },
];

/**
 * Hand-drawn marks that draw themselves in around each pose, in the pose's
 * image pixels: wave lines by the hand, code by the laptop, an arrow from the
 * marker tip to the heading, a burst by the thumb, steam over the coffee.
 */
const DOODLES: string[][] = [
    [
        'M560 250 Q585 300 560 350', 'M592 222 Q628 300 592 378',
        'M432 168 V232 M432 206 Q446 190 458 206 V232', 'M474 202 V232 M474 184 v2', 'M494 168 V212 M494 228 v2',
        'M-10 640 H-95', 'M5 700 H-125', 'M-15 760 H-80',
    ],
    [
        'M792 398 L760 424 L792 450', 'M810 456 L834 392', 'M852 398 L884 424 L852 450',
        'M700 436 Q703 455 722 458 Q703 461 700 480 Q697 461 678 458 Q697 455 700 436 Z',
        'M890 506 Q892 517 903 519 Q892 521 890 532 Q888 521 877 519 Q888 517 890 506 Z',
    ],
    [
        'M8 136 C -60 150, -118 118, -150 168 S -190 262, -262 250', 'M-240 230 L-264 250 L-236 268',
        'M-40 40 L-28 78 M-52 66 L-16 52',
    ],
    [
        'M80 310 H38', 'M90 283 L56 260', 'M112 266 L98 226',
        'M40 168 Q43 187 62 190 Q43 193 40 212 Q37 193 18 190 Q37 187 40 168 Z',
    ],
    [
        'M472 438 q-14 -16 0 -32 t0 -32 t0 -32', 'M494 432 q-14 -16 0 -32 t0 -32', 'M516 438 q-14 -16 0 -32 t0 -32 t0 -32',
    ],
];

function Doodles({ i }: { i: number }) {
    const [w, h] = CHAPTERS[i].size;
    return (
        <motion.svg
            viewBox={`0 0 ${w} ${h}`}
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
            stroke="var(--doodle)"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            aria-hidden
        >
            {DOODLES[i].map((d, j) => (
                <motion.path
                    key={j}
                    d={d}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ pathLength: { delay: 0.45 + j * 0.12, duration: 0.55, ease: 'easeInOut' }, opacity: { delay: 0.45 + j * 0.12, duration: 0.01 } }}
                />
            ))}
        </motion.svg>
    );
}

/** Big background word: letters flip in and out when the chapter changes. */
function BigWord({ word, row }: { word: string; row: 0 | 1 }) {
    const text = `${word} · `.repeat(4);
    return (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={word} className="flex whitespace-nowrap">
                {text.split('').map((ch, i) => (
                    <span key={i} style={cutoutStyle(i)}>
                        <motion.span
                            className={`inline-block ${row === 1 ? 'text-transparent [-webkit-text-stroke:2px_var(--ink)]' : 'text-[var(--big)]'}`}
                            initial={{ y: row === 0 ? '110%' : '-110%', rotate: row === 0 ? 8 : -8 }}
                            animate={{ y: '0%', rotate: 0 }}
                            exit={{ y: row === 0 ? '-110%' : '110%', rotate: row === 0 ? -8 : 8 }}
                            transition={{ duration: 0.7, delay: (i % 14) * 0.022, ease: [0.76, 0, 0.24, 1] }}
                        >
                            {ch === ' ' ? ' ' : ch}
                        </motion.span>
                    </span>
                ))}
            </motion.div>
        </AnimatePresence>
    );
}

function Counter({ value, decimals = 0, suffix }: { value: number; decimals?: number; suffix: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref);
    const mv = useMotionValue(0);
    const [text, setText] = useState((0).toFixed(decimals));
    useEffect(() => {
        if (!inView) return;
        const c = animate(mv, value, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setText(v.toFixed(decimals)) });
        return () => c.stop();
    }, [inView, mv, value, decimals]);
    return (
        <span ref={ref} className="tabular-nums">
            {text}
            {suffix}
        </span>
    );
}

const panel = {
    initial: { opacity: 0, y: 40, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -30, filter: 'blur(8px)' },
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

/** Solid chips, so they stay readable over the giant outlined word behind them. */
const chip = 'rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-medium text-ink md:px-3 md:py-1 md:text-sm';

/** Each chapter's copy in two parts: a heading left of the figure, details to its right. */
function chapterCopy(i: number): { head: React.ReactNode; body: React.ReactNode } {
    if (i === 0)
        return {
            head: (
                <>
                    <p className="mb-2 text-base font-medium md:mb-3 md:text-lg">Hi, I&apos;m</p>
                    <h1 className="font-display text-[clamp(3.8rem,7.6vw,7.4rem)] leading-[0.88] uppercase">
                        <Cutout text="Harshit" />
                        <br />
                        <Cutout text="Chawla" offset={3} />
                    </h1>
                </>
            ),
            body: (
                <>
                    <p className="max-w-sm text-base leading-snug md:text-lg">
                        {resumeData.title} at Mastek, Delhi. I build retrieval systems, voice agents and models that hold up in production.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 md:mt-6 md:gap-3">
                        <Magnetic>
                            <a href="#work" className="inline-flex h-11 items-center rounded-full bg-ink px-5 md:h-12 md:px-6 text-sm font-medium text-fog">
                                See selected work
                            </a>
                        </Magnetic>
                        <Magnetic>
                            <a
                                href="/resume.pdf"
                                download="Harshit_Chawla_Resume.pdf"
                                className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 md:h-12 md:px-6 text-sm font-medium"
                            >
                                Download résumé
                            </a>
                        </Magnetic>
                    </div>
                </>
            ),
        };
    if (i === 1)
        return {
            head: <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.8rem)] leading-[0.92]"><Cutout text="What I do at Mastek" /></h2>,
            body: (
                <>
                    <p className="max-w-md text-base leading-snug md:text-lg">
                        I compare LLMs on quality, latency and cost, swap expensive LLM calls for classic ML where it does the job just as well,
                        and ship the FastAPI services and dashboards that planners use.
                    </p>
                    <ul className="mt-4 flex max-w-md flex-wrap gap-1.5 md:mt-5 md:gap-2">
                        {resumeData.interests.map((t) => (
                            <li key={t} className={chip}>
                                {t}
                            </li>
                        ))}
                    </ul>
                </>
            ),
        };
    if (i === 2)
        return {
            head: <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.8rem)] leading-[0.92]"><Cutout text="Lately I’ve built" /></h2>,
            body: (
                <>
                    <ul className="max-w-md space-y-2.5 md:space-y-3">
                        {resumeData.projects.slice(0, 4).map((p) => (
                            <li key={p.title} className="flex items-baseline justify-between gap-4 border-b-2 border-ink/20 pb-2">
                                <span className="text-base font-medium leading-snug md:text-lg">{p.title}</span>
                                <span className="shrink-0 text-xs md:text-sm">{p.date}</span>
                            </li>
                        ))}
                    </ul>
                    <a href="#work" className="mt-3 inline-block text-sm font-medium underline underline-offset-4 md:mt-4">
                        See all the work ↓
                    </a>
                </>
            ),
        };
    if (i === 4)
        return {
            head: <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.8rem)] leading-[0.92]"><Cutout text="Your move" /></h2>,
            body: (
                <>
                    <p className="max-w-md text-base leading-snug md:text-lg">
                        Pull up a stool. I&apos;m open to AI engineering roles and freelance builds. My phone is just below: tap it for my number, résumé and links.
                    </p>
                    <div className="mt-4 md:mt-6">
                        <Magnetic>
                            <a href="#contact" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-fog md:h-12 md:px-6">
                                Open my phone
                            </a>
                        </Magnetic>
                    </div>
                </>
            ),
        };
    return {
        head: <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.8rem)] leading-[0.92]"><Cutout text="So far" /></h2>,
        body: (
            <dl className="grid max-w-md grid-cols-2 gap-x-6 gap-y-5">
                {resumeData.stats.map((s) => (
                    <div key={s.label} className="border-l-2 border-ink pl-3">
                        <dd className="font-head text-4xl leading-none md:text-5xl">
                            <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
                        </dd>
                        <dt className="mt-1 text-sm leading-snug">{s.label}</dt>
                    </div>
                ))}
            </dl>
        ),
    };
}

/**
 * Pinned scroll story. Each chapter is a sticker of a different pose, centred,
 * with its copy on either side and doodles drawing themselves in around it.
 * Between chapters the sticker rolls up like a poster from a different corner
 * each time and the next one slaps down, while the giant word behind it swaps
 * letter by letter.
 */
export function Story() {
    const go = useIntroDone();
    const wrap = useRef<HTMLDivElement>(null);
    const state = useRef<PeelState>({ x: 0 });
    const doodleFrame = useRef<HTMLDivElement>(null);
    // the pose that has fully landed, or -1 mid-transition; doodles draw in only once a sticker settles
    const [pose, setPose] = useState(0);
    const [chapter, setChapter] = useState(0);
    const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
    const drift = useTransform(scrollYProgress, [0, 1], ['0%', '-28%']);
    const driftBack = useTransform(scrollYProgress, [0, 1], ['-28%', '0%']);
    const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
    const n = CHAPTERS.length - 1;

    useMotionValueEvent(scrollYProgress, 'change', (p) => {
        const x = Math.min(n, Math.max(0, ((p - 0.04) / 0.9) * n));
        state.current.x = x;
        // the copy switches halfway through the roll
        setChapter(Math.min(n, Math.round(x)));
        const i = Math.floor(x);
        const f = x - i;
        setPose(x >= n ? n : f < 0.15 ? i : f > 0.85 ? i + 1 : -1);
    });

    return (
        <section id="about" ref={wrap} className="relative" style={{ height: `${CHAPTERS.length * 120 + 40}vh` }}>
            <div
                className="sticky top-0 h-[100svh] overflow-hidden"
                onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    state.current.hover = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
                }}
            >
                {/* giant words behind the sticker */}
                <div className="pointer-events-none absolute inset-x-0 top-[9vh] bottom-[2vh] flex flex-col justify-between font-display text-[clamp(6rem,17vw,16rem)] leading-[0.95] uppercase select-none" aria-hidden>
                    <div className="relative overflow-hidden py-[0.02em]">
                        <motion.div style={{ x: drift }}>
                            <BigWord word={CHAPTERS[chapter].word} row={0} />
                        </motion.div>
                    </div>
                    {/* the outlined row sits behind the copy, so keep it faint */}
                    <div className="relative hidden overflow-hidden py-[0.02em] opacity-25 md:block">
                        <motion.div style={{ x: driftBack }}>
                            <BigWord word={CHAPTERS[chapter].word} row={1} />
                        </motion.div>
                    </div>
                </div>

                {/* the sticker, centred */}
                <motion.div
                    className="absolute left-1/2 top-[8vh] h-[52vh] w-[80vw] -translate-x-1/2 md:top-[8vh] md:h-[84vh] md:w-[36vw]"
                    initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
                    animate={go ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                    transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.1 }}
                >
                    <StickerPeel
                        srcs={CHAPTERS.map((c) => c.img)}
                        tilts={CHAPTERS.map((c) => c.tilt)}
                        state={state}
                        frame={doodleFrame}
                        className="h-full w-full"
                        label={CHAPTERS[chapter].alt}
                    />
                    {/* positioned over the sticker by StickerPeel every frame */}
                    <div ref={doodleFrame} className="pointer-events-none absolute left-0 top-0">
                        <AnimatePresence>{pose >= 0 && <Doodles key={pose} i={pose} />}</AnimatePresence>
                    </div>
                </motion.div>

                {/* chapter copy around the sticker: heading on the left, details on the right (stacked below it on phones) */}
                <div className="absolute inset-x-5 bottom-6 flex flex-col gap-3 md:contents">
                    <motion.div
                        className="md:absolute md:left-10 md:top-1/2 md:w-[26%] md:-translate-y-1/2"
                        initial={{ opacity: 0, x: -40 }}
                        animate={go ? { opacity: 1, x: 0 } : undefined}
                        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div key={chapter} {...panel}>
                                {chapterCopy(chapter).head}
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                    <motion.div
                        className="md:absolute md:right-10 md:top-[58%] md:w-[24%] md:-translate-y-1/2"
                        initial={{ opacity: 0, x: 40 }}
                        animate={go ? { opacity: 1, x: 0 } : undefined}
                        transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div key={chapter} {...panel} transition={{ ...panel.transition, delay: 0.08 }}>
                                {chapterCopy(chapter).body}
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* chapter progress */}
                <div className="absolute right-10 top-24 hidden flex-col items-end gap-2 md:flex" aria-hidden>
                    <span className="font-head text-3xl">
                        {String(chapter + 1).padStart(2, '0')}
                        <span className="opacity-40">/{String(CHAPTERS.length).padStart(2, '0')}</span>
                    </span>
                    <div className="flex gap-1.5">
                        {CHAPTERS.map((_, i) => (
                            <motion.span key={i} className="h-1.5 rounded-full bg-ink" animate={{ width: i === chapter ? 28 : 8, opacity: i === chapter ? 1 : 0.35 }} />
                        ))}
                    </div>
                </div>

                <motion.p
                    className="absolute bottom-6 right-5 hidden text-sm font-medium md:right-10 md:block"
                    animate={{ y: [0, 6, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    style={{ opacity: hintOpacity }}
                >
                    Scroll to peel ↓
                </motion.p>
            </div>
        </section>
    );
}
