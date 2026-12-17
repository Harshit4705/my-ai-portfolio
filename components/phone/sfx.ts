/**
 * Tiny synthesized toy sounds for the phone, made with Web Audio: no files to
 * load. The audio context is created on the first press (browsers only allow
 * sound after a user gesture). Muting is remembered in localStorage.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const KEY = 'phone-sound';

export function soundOn() {
    try {
        return localStorage.getItem(KEY) !== 'off';
    } catch {
        return true;
    }
}

export function setSoundOn(on: boolean) {
    try {
        localStorage.setItem(KEY, on ? 'on' : 'off');
    } catch {}
}

function audio() {
    if (!soundOn()) return null;
    if (!ctx) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.22;
        master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
}

type Tone = { f: number; to?: number; dur: number; type?: OscillatorType; vol?: number; at?: number };

function tone({ f, to, dur, type = 'sine', vol = 1, at = 0 }: Tone) {
    const a = audio();
    if (!a || !master) return;
    const t = a.currentTime + at;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
}

export const sfx = {
    /** a screen app being tapped */
    tap: () => tone({ f: 760, to: 380, dur: 0.07, vol: 0.7 }),
    /** the big smiley button: a rising boop */
    boop: () => {
        tone({ f: 420, to: 880, dur: 0.14, vol: 0.9 });
        tone({ f: 840, to: 1320, dur: 0.1, vol: 0.25, at: 0.02 });
    },
    /** the side button: a crisp plastic click */
    click: () => {
        tone({ f: 2200, dur: 0.025, type: 'square', vol: 0.25 });
        tone({ f: 180, to: 90, dur: 0.07, type: 'triangle', vol: 0.8 });
    },
    /** the loop ears: a squeaky-toy double chirp */
    squeak: () => {
        tone({ f: 1100, to: 1750, dur: 0.07, vol: 0.6 });
        tone({ f: 1300, to: 2000, dur: 0.08, vol: 0.6, at: 0.09 });
    },
    /** the star charm: a sparkly arpeggio */
    twinkle: () => [1318, 1568, 2093, 2637].forEach((f, i) => tone({ f, dur: 0.22, type: 'triangle', vol: 0.45, at: i * 0.06 })),
    /** the speaker: a happy little jingle */
    jingle: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone({ f, dur: 0.16, type: 'triangle', vol: 0.55, at: i * 0.11 })),
    /** the badge on the back: a springy boing */
    boing: () => {
        tone({ f: 140, to: 520, dur: 0.12, type: 'triangle', vol: 0.8 });
        tone({ f: 520, to: 260, dur: 0.2, type: 'triangle', vol: 0.5, at: 0.11 });
    },
};

export type PartSound = keyof typeof sfx;
