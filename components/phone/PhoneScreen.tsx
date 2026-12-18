"use client";
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Copy, Mail, MapPin, Phone, User } from 'lucide-react';
import { resumeData } from '@/data/resume';
import { Logo } from '../ui/Logo';

/**
 * The phone's screen: a small, toy-like launcher rendered as real DOM and
 * placed on the 3D glass. 420 × 440 CSS px. Five candy buttons: Contact,
 * Projects, Résumé, LinkedIn, GitHub.
 */
/** Event the 3D phone fires when its smiley button is pressed. */
export const PHONE_HOME = 'hc-phone-home';

const W = 420;
const H = 440;
const INK = '#1b130e';
const CREAM = '#fff6ea';

/** cream paper with a faint dot grid */
const dotted: React.CSSProperties = {
    backgroundColor: CREAM,
    backgroundImage: `radial-gradient(${INK}1f 1.5px, transparent 1.5px)`,
    backgroundSize: '16px 16px',
};

/** soft candy button: a darker bottom edge, a glossy top, and it sinks when pressed */
function candy(bg: string, edge: string): React.CSSProperties {
    return {
        background: `linear-gradient(180deg, color-mix(in srgb, ${bg} 82%, white) 0%, ${bg} 38%)`,
        boxShadow: `0 6px 0 ${edge}, inset 0 2px 0 rgba(255,255,255,.55), 0 10px 18px -8px rgba(27,19,14,.35)`,
    };
}
const press = 'transition-[translate,box-shadow] duration-100 active:translate-y-[5px] active:!shadow-[0_1px_0_rgba(0,0,0,.25)]';

type TileProps = {
    label: string;
    sub: string;
    bg: string;
    edge: string;
    fg: string;
    delay: number;
    icon?: React.ReactNode;
    href?: string;
    download?: string;
    onClick?: () => void;
    className?: string;
};

function Tile({ label, sub, bg, edge, fg, delay, icon, href, download, onClick, className = '' }: TileProps) {
    const external = href?.startsWith('http');
    const inner = (
        <>
            {icon && (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90" style={{ color: fg }}>
                    {icon}
                </span>
            )}
            {external && <ArrowUpRight size={20} strokeWidth={2.6} className="absolute right-3.5 top-3.5" />}
            <span className="mt-auto block">
                <span className="block font-head text-[27px] leading-none uppercase">{label}</span>
                <span className="mt-1 block text-[12.5px] font-medium opacity-85">{sub}</span>
            </span>
        </>
    );
    const props = {
        className: `relative flex flex-col rounded-[22px] px-4 py-3 text-left ${press} ${className}`,
        style: { ...candy(bg, edge), color: fg },
        initial: { opacity: 0, y: 22, scale: 0.88 },
        animate: { opacity: 1, y: 0, scale: 1 },
        whileHover: { rotate: [0, -1.6, 1.6, 0], transition: { duration: 0.35 } },
        transition: { delay, type: 'spring' as const, stiffness: 280, damping: 17 },
        'data-cursor': 'open',
    };
    return href ? (
        <motion.a {...props} href={href} download={download} target={external ? '_blank' : undefined} rel="noreferrer">
            {inner}
        </motion.a>
    ) : (
        <motion.button {...props} onClick={onClick}>
            {inner}
        </motion.button>
    );
}

function Home({ openContact }: { openContact: () => void }) {
    return (
        <div className="absolute inset-0 flex flex-col px-[18px] pb-[22px] pt-4 text-[#1b130e]" style={dotted}>
            <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/me.jpg" alt="" className="h-[52px] w-[52px] rounded-full object-cover ring-[3px] ring-white shadow-[0_2px_8px_rgba(27,19,14,.3)]" />
                <div>
                    <p className="text-[13px] font-medium leading-none">
                        hi, I&apos;m{' '}
                        <motion.span
                            className="inline-block origin-[70%_70%]"
                            animate={{ rotate: [0, 18, -8, 18, 0] }}
                            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.6 }}
                        >
                            👋
                        </motion.span>
                    </p>
                    <p className="font-head text-[34px] leading-[0.95] uppercase">Harshit</p>
                </div>
                <motion.span
                    className="-ml-1 -mt-6 text-[22px] text-[#ffc21a]"
                    animate={{ scale: [1, 1.35, 1], rotate: [0, 20, 0], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    aria-hidden
                >
                    ✦
                </motion.span>
            </div>

            <div className="mt-3.5 grid flex-1 grid-cols-2 grid-rows-[1.2fr_1fr_1fr] gap-x-3 gap-y-[14px]">
                <Tile
                    className="col-span-2"
                    label="Contact"
                    sub="call, email, or copy my number"
                    bg="#ff6a3d"
                    edge="#d9471c"
                    fg="#6b1a04"
                    icon={<User size={20} strokeWidth={2.4} />}
                    onClick={openContact}
                    delay={0.05}
                />
                <Tile label="Projects" sub="things I've built" bg="#ffd84d" edge="#e0b01c" fg="#5a3d00" href="#work" delay={0.12} />
                <Tile label="Résumé" sub="one-page PDF" bg="#6fe0a0" edge="#3bb874" fg="#0d4a28" href={resumeData.resume} download={`${resumeData.firstName}_${resumeData.lastName}_Resume.pdf`} delay={0.19} />
                <Tile label="LinkedIn" sub="let's connect" bg="#5b9bf7" edge="#2f6fd6" fg="#0b2a66" href={resumeData.links.linkedin} delay={0.26} />
                <Tile label="GitHub" sub="see the code" bg="#232a3b" edge="#0f141f" fg="#ffffff" href={resumeData.links.github} delay={0.33} />
            </div>
        </div>
    );
}

function ContactApp({ back }: { back: () => void }) {
    const [copied, setCopied] = useState<string | null>(null);
    useEffect(() => {
        if (!copied) return;
        const t = setTimeout(() => setCopied(null), 1800);
        return () => clearTimeout(t);
    }, [copied]);
    const copy = async (v: string, label: string) => {
        try {
            await navigator.clipboard.writeText(v);
            setCopied(label);
        } catch {
            setCopied('Select and copy: ' + v);
        }
    };
    const rows = [
        { k: 'mobile', v: resumeData.phone, href: `tel:${resumeData.phone}`, icon: <Phone size={16} strokeWidth={2.4} /> },
        { k: 'email', v: resumeData.email, href: `mailto:${resumeData.email}`, icon: <Mail size={16} strokeWidth={2.4} /> },
        { k: 'location', v: resumeData.location, icon: <MapPin size={16} strokeWidth={2.4} /> },
    ];
    return (
        <div className="absolute inset-0 flex flex-col text-[#1b130e]" style={dotted}>
            <div className="flex items-center gap-3 px-[18px] pt-4">
                <button onClick={back} className={`flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold ${press}`} style={candy('#ffffff', '#d9cbb8')} data-cursor="back">
                    <ArrowLeft size={16} strokeWidth={2.6} /> Home
                </button>
            </div>
            <div className="flex-1 overflow-y-auto px-[18px] pb-6 pt-3" data-lenis-prevent>
                <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/me.jpg" alt="" className="h-[64px] w-[64px] -rotate-3 rounded-[20px] object-cover ring-[3px] ring-white shadow-[0_4px_10px_rgba(27,19,14,.3)]" />
                    <div>
                        <p className="font-head text-[28px] leading-none uppercase">{resumeData.name}</p>
                        <p className="mt-1 text-[13px] font-medium">{resumeData.company ? `${resumeData.title} · ${resumeData.company}` : resumeData.title}</p>
                    </div>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-3">
                    {[
                        { l: 'Call', h: `tel:${resumeData.phone}`, i: <Phone size={17} strokeWidth={2.4} />, bg: '#6fe0a0', edge: '#3bb874', fg: '#0d4a28' },
                        { l: 'Email', h: `mailto:${resumeData.email}`, i: <Mail size={17} strokeWidth={2.4} />, bg: '#ff6a3d', edge: '#d9471c', fg: '#6b1a04' },
                    ].map((b) => (
                        <a key={b.l} href={b.h} className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-[14px] font-semibold ${press}`} style={{ ...candy(b.bg, b.edge), color: b.fg }}>
                            {b.i}
                            {b.l}
                        </a>
                    ))}
                </div>
                <ul className="mt-4 divide-y divide-[#1b130e]/10 overflow-hidden rounded-2xl bg-white shadow-[0_4px_0_#e8dccb]">
                    {rows.map((r) => (
                        <li key={r.k} className="flex items-center gap-3 px-3.5 py-2">
                            <span className="text-[#e94a0c]">{r.icon}</span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[11px] font-medium opacity-70">{r.k}</span>
                                {r.href ? (
                                    <a href={r.href} className="block truncate text-[14px] font-semibold">{r.v}</a>
                                ) : (
                                    <span className="block text-[14px] font-semibold">{r.v}</span>
                                )}
                            </span>
                            <button onClick={() => copy(r.v, `${r.k} copied`)} aria-label={`Copy ${r.k}`} className="rounded-full p-2 hover:bg-[#1b130e]/5">
                                <Copy size={15} strokeWidth={2.4} />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            <AnimatePresence>
                {copied && (
                    <motion.div
                        className="absolute inset-x-10 bottom-6 rounded-full px-4 py-2.5 text-center text-[13px] font-semibold text-[#5a3d00]"
                        style={candy('#ffd84d', '#e0b01c')}
                        initial={{ y: 30, opacity: 0, rotate: -4 }}
                        animate={{ y: 0, opacity: 1, rotate: 0 }}
                        exit={{ y: 30, opacity: 0 }}
                    >
                        {copied} ✓
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function PhoneScreen() {
    const [contact, setContact] = useState(false);
    const [booted, setBooted] = useState(false);
    // the phone's smiley hardware button works as a home button
    useEffect(() => {
        const home = () => setContact(false);
        window.addEventListener(PHONE_HOME, home);
        return () => window.removeEventListener(PHONE_HOME, home);
    }, []);
    useEffect(() => {
        const t = setTimeout(() => setBooted(true), 900);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="relative select-none overflow-hidden font-sans" style={{ width: W, height: H, borderRadius: 30, background: CREAM }}>
            <AnimatePresence>
                {!booted && (
                    <motion.div
                        key="boot"
                        className="absolute inset-0 z-40 flex items-center justify-center bg-[#ff6a3d]"
                        exit={{ opacity: 0, scale: 1.08 }}
                        transition={{ duration: 0.45 }}
                    >
                        <motion.div
                            className="text-[#3a0f02]"
                            initial={{ scale: 0.4, rotate: -12, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                        >
                            <Logo className="h-40 w-auto" />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Home openContact={() => setContact(true)} />
            <AnimatePresence>
                {contact && (
                    <motion.div
                        key="contact"
                        className="absolute inset-0 z-20 overflow-hidden"
                        style={{ borderRadius: 30 }}
                        initial={{ y: '100%' }}
                        animate={{ y: '0%' }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    >
                        <ContactApp back={() => setContact(false)} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export const SCREEN_PX = { W, H };
