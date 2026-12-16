"use client";
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import {
    BatteryFull, ChevronLeft, Copy, FileText, FolderGit2, Github, Linkedin, Mail,
    MapPin, MessageCircle, Phone, Send, SignalHigh, User, Wifi,
} from 'lucide-react';
import { resumeData } from '@/data/resume';

/**
 * The phone's screen: a small working "OS" rendered as real DOM and placed
 * on the 3D glass. 360 × 778 CSS px.
 */
type App = 'home' | 'contact' | 'messages';

const W = 360;
const H = 778;

function useClock() {
    const [t, setT] = useState('');
    useEffect(() => {
        const f = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: resumeData.timezone });
        const tick = () => setT(f.format(new Date()));
        tick();
        const id = setInterval(tick, 15000);
        return () => clearInterval(id);
    }, []);
    return t;
}

function StatusBar({ dark }: { dark?: boolean }) {
    const t = useClock();
    return (
        <div className={`absolute inset-x-0 top-0 z-30 flex h-[52px] items-center justify-between px-[30px] pt-1 text-[15px] font-semibold ${dark ? 'text-[#1b130e]' : 'text-white'}`}>
            <span className="tabular-nums">{t}</span>
            {/* dynamic island */}
            <span className="absolute left-1/2 top-[11px] h-[32px] w-[112px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
                <SignalHigh size={16} strokeWidth={2.6} />
                <Wifi size={16} strokeWidth={2.6} />
                <BatteryFull size={22} strokeWidth={2} />
            </span>
        </div>
    );
}

function Icon({ label, bg, children, onClick, href, delay }: { label: string; bg: string; children: React.ReactNode; onClick?: () => void; href?: string; delay: number }) {
    const inner = (
        <>
            <motion.span
                className="flex h-[60px] w-[60px] items-center justify-center rounded-[16px] shadow-[0_6px_14px_-6px_rgba(0,0,0,.45)]"
                style={{ background: bg }}
                whileTap={{ scale: 0.86 }}
            >
                {children}
            </motion.span>
            {label && <span className="mt-1.5 text-[11.5px] font-medium text-[#fff1e0]">{label}</span>}
        </>
    );
    const cls = 'flex flex-col items-center';
    const anim = { initial: { opacity: 0, y: 14, scale: 0.8 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { delay, type: 'spring' as const, stiffness: 260, damping: 18 } };
    return href ? (
        <motion.a {...anim} href={href} target={href.startsWith('#') || href.startsWith('/') ? undefined : '_blank'} rel="noreferrer" className={cls} data-cursor="open">
            {inner}
        </motion.a>
    ) : (
        <motion.button {...anim} onClick={onClick} className={cls} data-cursor="open">
            {inner}
        </motion.button>
    );
}

function Home({ open }: { open: (a: App) => void }) {
    const t = useClock();
    const ink = '#1b130e';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: 'radial-gradient(90% 55% at 50% 105%, #ff5f1f 0%, #7a2a0a 45%, #1b130e 80%)' }}>
            {/* wallpaper: big initials */}
            <span className="pointer-events-none absolute -right-4 top-[400px] font-display text-[200px] leading-none text-[#ff5f1f]/25 select-none">HC</span>
            {/* clock widget */}
            <div className="mx-6 mt-[70px] rounded-[26px] bg-[#fff1e0]/85 p-4 backdrop-blur">
                <p className="text-[12px] font-medium text-[#44200c]">Delhi · IST</p>
                <p className="font-display text-[54px] leading-none text-[#1b130e] tabular-nums">{t}</p>
                <p className="mt-1 text-[13px] text-[#44200c]">Harshit is probably building something.</p>
            </div>

            <div className="mx-6 mt-6 grid grid-cols-4 gap-y-5">
                <Icon label="Contact" bg="#fff1e0" onClick={() => open('contact')} delay={0.05}><User color={ink} size={28} /></Icon>
                <Icon label="Messages" bg="#ff5f1f" onClick={() => open('messages')} delay={0.1}><MessageCircle color="#1b130e" size={28} /></Icon>
                <Icon label="LinkedIn" bg="#0a66c2" href={resumeData.links.linkedin} delay={0.15}><Linkedin color="#fff" size={26} /></Icon>
                <Icon label="GitHub" bg="#24292f" href={resumeData.links.github} delay={0.2}><Github color="#fff" size={26} /></Icon>
                <Icon label="Hugging F." bg="#ffd21e" href={resumeData.links.huggingface} delay={0.25}><span className="text-[26px] leading-none">🤗</span></Icon>
                <Icon label="Résumé" bg="#fff1e0" href="/resume.pdf" delay={0.3}><FileText color={ink} size={26} /></Icon>
                <Icon label="Projects" bg="#fff1e0" href="#work" delay={0.35}><FolderGit2 color={ink} size={26} /></Icon>
                <Icon label="Maps" bg="#fff1e0" href="https://maps.google.com/?q=Delhi,India" delay={0.4}><MapPin color={ink} size={26} /></Icon>
            </div>

            {/* dock */}
            <div className="absolute inset-x-3 bottom-[22px] flex justify-around rounded-[30px] bg-[#fff1e0]/15 px-2 py-3 backdrop-blur-md">
                <Icon label="" bg="#22c55e" href={`tel:${resumeData.phone}`} delay={0.45}><Phone color="#fff" size={26} /></Icon>
                <Icon label="" bg="#ff5f1f" onClick={() => open('messages')} delay={0.5}><MessageCircle color="#1b130e" size={26} /></Icon>
                <Icon label="" bg="#3b82f6" href={`mailto:${resumeData.email}`} delay={0.55}><Mail color="#fff" size={26} /></Icon>
                <Icon label="" bg="#fff1e0" onClick={() => open('contact')} delay={0.6}><User color={ink} size={26} /></Icon>
            </div>
        </div>
    );
}

function AppShell({ title, back, children }: { title: string; back: () => void; children: React.ReactNode }) {
    return (
        <div className="absolute inset-0 flex flex-col bg-[#fff6ec] text-[#1b130e]">
            <div className="flex items-center gap-1 px-3 pb-2 pt-[58px]">
                <button onClick={back} className="flex items-center text-[15px] font-medium text-[#e94a0c]" data-cursor="back">
                    <ChevronLeft size={22} /> Home
                </button>
                <span className="mx-auto pr-14 text-[16px] font-semibold">{title}</span>
            </div>
            {children}
        </div>
    );
}

function ContactApp({ back }: { back: () => void }) {
    const [copied, setCopied] = useState<string | null>(null);
    const copy = async (v: string, label: string) => {
        try {
            await navigator.clipboard.writeText(v);
            setCopied(label);
        } catch {
            setCopied('Select and copy: ' + v);
        }
        setTimeout(() => setCopied(null), 1800);
    };
    const rows = [
        { k: 'mobile', v: resumeData.phone, href: `tel:${resumeData.phone}`, icon: <Phone size={18} /> },
        { k: 'email', v: resumeData.email, href: `mailto:${resumeData.email}`, icon: <Mail size={18} /> },
        { k: 'location', v: resumeData.location, icon: <MapPin size={18} /> },
    ];
    return (
        <AppShell title="Contact" back={back}>
            <div className="flex-1 overflow-y-auto px-5 pb-10" data-lenis-prevent>
                <div className="flex flex-col items-center pt-2 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/me.jpg" alt="" className="h-[96px] w-[96px] rounded-full object-cover ring-4 ring-[#ff5f1f]" />
                    <p className="mt-3 font-display text-[32px] leading-none uppercase">{resumeData.name}</p>
                    <p className="mt-1 text-[14px] text-[#44200c]">{resumeData.title} · Mastek</p>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                    {[
                        { l: 'call', h: `tel:${resumeData.phone}`, i: <Phone size={20} /> },
                        { l: 'email', h: `mailto:${resumeData.email}`, i: <Mail size={20} /> },
                        { l: 'linkedin', h: resumeData.links.linkedin, i: <Linkedin size={20} /> },
                    ].map((b) => (
                        <motion.a
                            key={b.l}
                            href={b.h}
                            target={b.h.startsWith('http') ? '_blank' : undefined}
                            rel="noreferrer"
                            whileTap={{ scale: 0.92 }}
                            className="flex flex-col items-center gap-1 rounded-2xl bg-[#ff5f1f] py-3 text-[12px] font-medium text-[#1b130e]"
                        >
                            {b.i}
                            {b.l}
                        </motion.a>
                    ))}
                </div>
                <ul className="mt-5 divide-y divide-[#1b130e]/10 rounded-2xl bg-white">
                    {rows.map((r) => (
                        <li key={r.k} className="flex items-center gap-3 px-4 py-3">
                            <span className="text-[#e94a0c]">{r.icon}</span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[12px] text-[#44200c]">{r.k}</span>
                                {r.href ? (
                                    <a href={r.href} className="block truncate text-[15px] font-medium">{r.v}</a>
                                ) : (
                                    <span className="block text-[15px] font-medium">{r.v}</span>
                                )}
                            </span>
                            <button onClick={() => copy(r.v, `${r.k} copied`)} aria-label={`Copy ${r.k}`} className="rounded-full p-2 hover:bg-[#1b130e]/5">
                                <Copy size={16} />
                            </button>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 text-center text-[12px] text-[#44200c]">Open to AI engineering roles and freelance builds.</p>
            </div>
            <AnimatePresence>
                {copied && (
                    <motion.div
                        className="absolute inset-x-8 bottom-12 rounded-full bg-[#1b130e] px-4 py-3 text-center text-[13px] font-medium text-[#fff1e0]"
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 30, opacity: 0 }}
                    >
                        {copied}
                    </motion.div>
                )}
            </AnimatePresence>
        </AppShell>
    );
}

type Msg = { from: 'me' | 'you'; text: string; cta?: { label: string; href: string } };
const INTRO: Msg[] = [
    { from: 'me', text: "Hey, I'm Harshit 👋" },
    { from: 'me', text: 'AI Engineer at Mastek. I build RAG pipelines, voice agents and LLM evaluations.' },
    { from: 'me', text: 'What brings you here?' },
];
const REPLIES: { q: string; a: string; subject: string }[] = [
    { q: "We're hiring", a: "Great to hear! Send me the role and I'll reply within a day.", subject: 'AI engineering role' },
    { q: 'Freelance project', a: "Love that. Tell me what you're building and the timeline.", subject: 'Freelance project' },
    { q: 'Just saying hi', a: 'Hi back! Always happy to talk GenAI, RAG or agents.', subject: 'Hello from your portfolio' },
];

function MessagesApp({ back }: { back: () => void }) {
    const [msgs, setMsgs] = useState<Msg[]>([]);
    const [typing, setTyping] = useState(false);
    const [picked, setPicked] = useState(false);
    const list = useRef<HTMLDivElement>(null);
    // every pending timer, so leaving the app stops the typing sequence
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const later = (fn: () => void, ms: number) => {
        timers.current.push(setTimeout(fn, ms));
    };

    const say = (queue: Msg[], i = 0) => {
        if (i >= queue.length) return;
        setTyping(true);
        later(() => {
            setTyping(false);
            setMsgs((m) => [...m, queue[i]]);
            later(() => say(queue, i + 1), 250);
        }, 700 + queue[i].text.length * 12);
    };

    useEffect(() => {
        later(() => say(INTRO), 300);
        const pending = timers.current;
        return () => {
            pending.forEach(clearTimeout);
            pending.length = 0;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
    }, [msgs, typing]);

    const pick = (r: (typeof REPLIES)[number]) => {
        setPicked(true);
        setMsgs((m) => [...m, { from: 'you', text: r.q }]);
        later(
            () =>
                say([
                    { from: 'me', text: r.a },
                    { from: 'me', text: 'Tap below to email me. The subject is already filled in.', cta: { label: 'Open email draft', href: `mailto:${resumeData.email}?subject=${encodeURIComponent(r.subject)}` } },
                ]),
            400,
        );
    };

    return (
        <AppShell title="Harshit" back={back}>
            <div ref={list} className="flex-1 space-y-2 overflow-y-auto px-4 pb-4" data-lenis-prevent>
                <p className="py-2 text-center text-[11px] text-[#44200c]">Today</p>
                {msgs.map((m, i) => (
                    <motion.div
                        key={i}
                        className={`flex ${m.from === 'you' ? 'justify-end' : 'justify-start'}`}
                        initial={{ opacity: 0, y: 12, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                        style={{ transformOrigin: m.from === 'you' ? 'right bottom' : 'left bottom' }}
                    >
                        <div className={`max-w-[78%] rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${m.from === 'you' ? 'rounded-br-md bg-[#ff5f1f] text-[#1b130e]' : 'rounded-bl-md bg-[#1b130e] text-[#fff1e0]'}`}>
                            {m.text}
                            {m.cta && (
                                <a href={m.cta.href} className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#ff5f1f] px-3 py-2 text-[13px] font-semibold text-[#1b130e]">
                                    <Send size={14} /> {m.cta.label}
                                </a>
                            )}
                        </div>
                    </motion.div>
                ))}
                {typing && (
                    <div className="flex">
                        <div className="flex gap-1 rounded-[20px] rounded-bl-md bg-[#1b130e] px-4 py-3.5">
                            {[0, 1, 2].map((d) => (
                                <motion.span key={d} className="h-2 w-2 rounded-full bg-[#fff1e0]" animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="border-t border-[#1b130e]/10 bg-white/70 px-3 pb-8 pt-3">
                {!picked && msgs.length >= INTRO.length ? (
                    <div className="flex flex-wrap justify-end gap-2">
                        {REPLIES.map((r, i) => (
                            <motion.button
                                key={r.q}
                                onClick={() => pick(r)}
                                className="rounded-full border-2 border-[#ff5f1f] px-3 py-1.5 text-[13px] font-medium"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.08 }}
                                whileTap={{ scale: 0.92 }}
                            >
                                {r.q}
                            </motion.button>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center gap-2 rounded-full bg-[#1b130e]/5 px-4 py-2 text-[14px] text-[#44200c]">
                        {picked ? 'Thanks for stopping by' : 'Harshit is typing…'}
                    </div>
                )}
            </div>
        </AppShell>
    );
}

export function PhoneScreen() {
    const [app, setApp] = useState<App>('home');
    const [booted, setBooted] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setBooted(true), 900);
        return () => clearTimeout(t);
    }, []);

    return (
        <div
            className="relative select-none overflow-hidden bg-black font-sans"
            style={{ width: W, height: H, borderRadius: 44 }}
        >
            <AnimatePresence>
                {!booted && (
                    <motion.div
                        key="boot"
                        className="absolute inset-0 z-40 flex items-center justify-center bg-black"
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <motion.span className="font-display text-6xl text-[#ff5f1f]" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                            HC
                        </motion.span>
                    </motion.div>
                )}
            </AnimatePresence>

            <StatusBar dark={app !== 'home'} />
            <Home open={setApp} />
            <AnimatePresence>
                {app !== 'home' && (
                    <motion.div
                        key={app}
                        className="absolute inset-0 z-20 overflow-hidden"
                        style={{ borderRadius: 44 }}
                        initial={{ scale: 0.3, opacity: 0, y: 120 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.3, opacity: 0, y: 120 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    >
                        {app === 'contact' ? <ContactApp back={() => setApp('home')} /> : <MessagesApp back={() => setApp('home')} />}
                    </motion.div>
                )}
            </AnimatePresence>
            {/* home indicator */}
            <button
                aria-label="Go to home screen"
                onClick={() => setApp('home')}
                className={`absolute bottom-[8px] left-1/2 z-30 h-[5px] w-[134px] -translate-x-1/2 rounded-full ${app === 'home' ? 'bg-[#fff1e0]' : 'bg-[#1b130e]'}`}
            />
        </div>
    );
}

export const SCREEN_PX = { W, H };
