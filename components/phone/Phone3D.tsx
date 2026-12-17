"use client";
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { motion } from 'framer-motion';
import { PHONE_HOME, PhoneScreen, SCREEN_PX } from './PhoneScreen';
import { setSoundOn, sfx, soundOn, type PartSound } from './sfx';
import { useLenis } from '../SmoothScroll';
import { LOGO_PATH, LOGO_VIEWBOX } from '../ui/Logo';

/*
 * A cute 3D gadget. The hardware (speckled cream shell, loop ears, smiley
 * button, braided lanyard with a star charm) is WebGL; the screen is real DOM
 * placed on the glass with CSS3DRenderer, so every tap and link on it works.
 * Drag the frame to turn it; "Flip" shows the back.
 */

// A squarish, toy-like gadget: pillowy speckled shell, loop ears, a near-square
// screen in a thick bezel, a grille and a smiley button underneath.
const SW = 0.95;                                  // screen width
const SH = SW * (SCREEN_PX.H / SCREEN_PX.W);      // screen height, matching the DOM screen
const PAD = 0.13;                                 // shell around the screen
const CHIN = 0.42;                                // space under the screen for the grille and button
const PW = SW + PAD * 2;                          // body width
const PH = SH + PAD + CHIN;                       // body height
const PD = 0.28;                                  // body depth: chunky
const PR = 0.28;                                  // corner radius: very round
const SOFT = 0.075;                               // how pillowy the edges are
const SCREEN_Y = PH / 2 - PAD - SH / 2;
const CHIN_Y = -PH / 2 + CHIN / 2 + 0.01;

function roundedRect(w: number, h: number, r: number) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
}

/** A soft domed button, built along +Y. */
function dome(r: number, h: number) {
    const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r, 0),
        new THREE.Vector2(r * 1.02, h * 0.4),
        new THREE.Vector2(r * 0.92, h * 0.78),
        new THREE.Vector2(r * 0.6, h * 0.97),
        new THREE.Vector2(0, h),
    ];
    return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(24), 48);
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
}

/**
 * Soft-touch plastic, generated: a colour map with faint mottling and sparse
 * orange and ink flecks (like speckled toy plastic), a fine grain for bump, and
 * uneven roughness so the sheen breaks up instead of looking like glossy CG.
 */
function plasticMaps() {
    const N = 512;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const grain = new Float32Array(N * N);
    for (let i = 0; i < grain.length; i++) grain[i] = rnd();
    // soften the grain with a small wrap-around blur so it reads as texture, not static
    const soft = new Float32Array(N * N);
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
            let v = 0;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) v += grain[((y + dy + N) % N) * N + ((x + dx + N) % N)];
            soft[y * N + x] = v / 9;
        }
    const make = (pixel: (v: number, i: number) => [number, number, number]) =>
        canvasTexture(N, N, (g) => {
            const img = g.createImageData(N, N);
            for (let i = 0; i < N * N; i++) {
                const [r, gg, b] = pixel(soft[i], i);
                img.data.set([r, gg, b, 255], i * 4);
            }
            g.putImageData(img, 0, 0);
        });

    const color = make((v) => {
        const m = 1 + (v - 0.5) * 0.06; // ±3% mottling
        return [251 * m, 240 * m, 226 * m];
    });
    // flecks: a few tiny orange and ink dots
    const fg = (color.image as HTMLCanvasElement).getContext('2d')!;
    // flecks: terracotta and a few ink, short and slightly elongated like speckled toy plastic
    for (let i = 0; i < 150; i++) {
        fg.fillStyle = rnd() < 0.8 ? 'rgba(214,112,74,0.85)' : 'rgba(90,60,45,0.6)';
        fg.beginPath();
        fg.ellipse(rnd() * N, rnd() * N, 1.6 + rnd() * 2.6, 1 + rnd() * 1.2, rnd() * Math.PI, 0, Math.PI * 2);
        fg.fill();
    }
    color.needsUpdate = true;

    const bump = make((v) => [v * 255, v * 255, v * 255]);
    bump.colorSpace = THREE.NoColorSpace;
    // roughness lives in the green channel: 0.5 … 0.78
    const rough = make((v) => [0, (0.5 + v * 0.28) * 255, 0]);
    rough.colorSpace = THREE.NoColorSpace;

    for (const t of [color, bump, rough]) {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(0.6, 0.6); // the shell's UVs are in scene units: about one grain per screen pixel
    }
    return { color, bump, rough };
}

/** A puffy five-point star, front face towards +Z. */
function starGeometry(outer: number, inner: number, depth: number) {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? inner : outer;
        const a = Math.PI / 2 + (i * Math.PI) / 5;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i) sh.lineTo(x, y);
        else sh.moveTo(x, y);
    }
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: depth * 0.9, bevelSize: inner * 0.42, bevelSegments: 8, curveSegments: 4 });
    g.translate(0, 0, -depth / 2);
    return g;
}

/** Two dot eyes and a smile, drawn on a surface facing +Z at height z. */
function face(color: string, size: number, z: number, cheeks?: string) {
    const f = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(size * 0.11, 16, 12), mat);
        eye.scale.set(1, 1.25, 0.5);
        eye.position.set(sx * size * 0.32, size * 0.12, z);
        f.add(eye);
        if (cheeks) {
            const ch = new THREE.Mesh(new THREE.CircleGeometry(size * 0.12, 20), new THREE.MeshBasicMaterial({ color: cheeks, transparent: true, opacity: 0.7, toneMapped: false }));
            ch.position.set(sx * size * 0.5, -size * 0.08, z + 0.001);
            f.add(ch);
        }
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(size * 0.2, size * 0.045, 8, 24, Math.PI), mat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -size * 0.04, z);
    f.add(smile);
    return f;
}

function buildPhone() {
    const phone = new THREE.Group();
    const plastic = plasticMaps();

    const shell = new THREE.MeshPhysicalMaterial({
        map: plastic.color,
        roughness: 1,
        roughnessMap: plastic.rough,
        bumpMap: plastic.bump,
        bumpScale: 1.2,
        clearcoat: 0.18,
        clearcoatRoughness: 0.55,
        sheen: 0.7,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color('#fff6ea'),
    });
    // accent parts skip tone mapping: the tone mapper fades bright saturated colours towards white (orange turns salmon)
    const orange = new THREE.MeshPhysicalMaterial({ color: '#ff6a2a', roughness: 0.62, bumpMap: plastic.bump, bumpScale: 1, clearcoat: 0.1, envMapIntensity: 0.35, toneMapped: false });
    const mint = new THREE.MeshPhysicalMaterial({ color: '#5fd394', roughness: 0.5, bumpMap: plastic.bump, bumpScale: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.45, toneMapped: false });
    const bezel = new THREE.MeshPhysicalMaterial({ color: '#0d0b0a', roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.4 });
    const holeRim = new THREE.MeshStandardMaterial({ color: '#d9c8b3', roughness: 0.9 });
    const hole = new THREE.MeshBasicMaterial({ color: '#4a382c' });

    // pillowy shell: a rounded slab with deep, soft bevels
    const body = new THREE.ExtrudeGeometry(roundedRect(PW - SOFT * 2, PH - SOFT * 2, PR - SOFT), {
        depth: PD - SOFT * 2, bevelEnabled: true, bevelThickness: SOFT, bevelSize: SOFT, bevelSegments: 14, curveSegments: 48,
    });
    body.translate(0, 0, -(PD - SOFT * 2) / 2);
    phone.add(new THREE.Mesh(body, shell));

    // thick black bezel; the live DOM screen sits on it
    const bz = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(SW + 0.08, SH + 0.08, 0.1), 32), bezel);
    bz.position.set(0, SCREEN_Y, PD / 2 + 0.002);
    phone.add(bz);

    // speaker grille: staggered recessed holes, each with a soft rim
    const grille = new THREE.Group();
    grille.userData.part = 'speaker';
    phone.add(grille);
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 5 - (r % 2); c++) {
            const x = -PW / 2 + 0.16 + c * 0.072 + (r % 2) * 0.036;
            const y = CHIN_Y + 0.11 - r * 0.072;
            const rim = new THREE.Mesh(new THREE.CircleGeometry(0.022, 24), holeRim);
            rim.position.set(x, y, PD / 2 + 0.002);
            const h = new THREE.Mesh(new THREE.CircleGeometry(0.016, 24), hole);
            h.position.set(x, y - 0.0025, PD / 2 + 0.003); // offset down so the rim reads as a lit edge
            grille.add(rim, h);
        }
    }

    // big mint button with a smiley
    const go = new THREE.Group();
    const dm = new THREE.Mesh(dome(0.14, 0.08), mint);
    dm.rotation.x = Math.PI / 2;
    go.add(dm);
    go.add(face('#2c8f5a', 0.11, 0.081));
    go.position.set(PW / 2 - 0.25, CHIN_Y, PD / 2 - 0.012);
    go.userData.part = 'smile';
    phone.add(go);

    // loop ears on top, like a little bear
    const ears: THREE.Mesh[] = [];
    for (const x of [-0.3, 0.3]) {
        const ear = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.072, 24, 48, Math.PI), orange);
        ear.scale.set(1, 1.05, 1.5);
        ear.position.set(x, PH / 2 - 0.06, 0);
        ear.userData.part = 'ear';
        ear.userData.index = ears.length;
        ears.push(ear);
        phone.add(ear);
    }

    // small orange side button
    const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 8, 16), orange);
    side.position.set(PW / 2 + 0.004, 0.25, 0);
    side.userData.part = 'side';
    phone.add(side);

    // back: an orange badge stamped with the HC mark
    const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.24, 48),
        new THREE.MeshPhysicalMaterial({
            map: canvasTexture(256, 256, (g) => {
                g.fillStyle = '#ff6a2a';
                g.beginPath();
                g.arc(128, 128, 128, 0, Math.PI * 2);
                g.fill();
                const [vx, vy, vw, vh] = LOGO_VIEWBOX.split(' ').map(Number);
                const k = 150 / Math.max(vw, vh);
                g.save();
                g.translate(128 - (vw * k) / 2, 128 - (vh * k) / 2);
                g.scale(k, k);
                g.translate(-vx, -vy);
                g.fillStyle = '#fff6ea';
                g.fill(new Path2D(LOGO_PATH), 'evenodd');
                g.restore();
            }),
            roughness: 0.6,
            clearcoat: 0.1,
            envMapIntensity: 0.35,
            toneMapped: false,
        }),
    );
    badge.position.set(0, 0.1, -PD / 2 - 0.002);
    badge.rotation.y = Math.PI;
    badge.userData.part = 'badge';
    phone.add(badge);

    // multicolour braided strap on the left side, with a smiling star charm
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 12, 32), shell);
    lug.position.set(-PW / 2 - 0.01, PH / 2 - 0.36, 0);
    lug.rotation.y = Math.PI / 2;
    phone.add(lug);
    const lanyard = new THREE.Group();
    lanyard.position.copy(lug.position);
    const curve = new THREE.CatmullRomCurve3(
        [
            [0, 0.02, 0.03], [-0.12, -0.12, 0.07], [-0.17, -0.45, 0.09], [-0.12, -0.78, 0.06],
            [-0.06, -0.9, 0.0], [-0.02, -0.78, -0.05], [-0.03, -0.45, -0.06], [-0.01, -0.12, -0.05], [0, 0.02, -0.02],
        ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        true,
    );
    // diagonal colour bands spiral round the cord like a woven braid; light seams mark the strands
    const braid = canvasTexture(128, 128, (g) => {
        const cols = ['#ff7a5c', '#ffd23f', '#5aa9e6', '#fff1e0'];
        for (let i = -8; i < 16; i++) {
            g.fillStyle = cols[((i % 4) + 4) % 4];
            g.beginPath();
            g.moveTo(i * 16, 0);
            g.lineTo(i * 16 + 16, 0);
            g.lineTo(i * 16 + 16 + 128, 128);
            g.lineTo(i * 16 + 128, 128);
            g.closePath();
            g.fill();
        }
        g.strokeStyle = 'rgba(27,19,14,0.22)';
        g.lineWidth = 2;
        for (let x = -128; x < 256; x += 8) {
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x - 128, 128);
            g.stroke();
        }
    });
    braid.wrapS = braid.wrapT = THREE.RepeatWrapping;
    braid.repeat.set(22, 1);
    lanyard.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 180, 0.026, 14, true), new THREE.MeshStandardMaterial({ map: braid, roughness: 0.85, toneMapped: false })));

    // the charm: a metal jump ring and a puffy star with a face
    const charm = new THREE.Group();
    charm.position.set(-0.05, -0.92, 0);
    const metal = new THREE.MeshStandardMaterial({ color: '#c9c3bb', metalness: 1, roughness: 0.25 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 10, 32), metal);
    ring.rotation.y = Math.PI / 2;
    ring.position.y = -0.02;
    charm.add(ring);
    const starG = new THREE.Group();
    starG.position.y = -0.135;
    starG.add(new THREE.Mesh(starGeometry(0.1, 0.05, 0.03), new THREE.MeshPhysicalMaterial({ color: '#ffd23f', roughness: 0.4, clearcoat: 0.5, envMapIntensity: 0.5, toneMapped: false })));
    const starFace = face('#3a2410', 0.07, 0.044, '#ff8fa3');
    starFace.position.y = -0.008;
    starG.add(starFace);
    starG.userData.part = 'star';
    charm.add(starG);
    lanyard.add(charm);
    phone.add(lanyard);

    return { phone, lanyard, charm, parts: { go, ears, side, starG, badge } };
}

type Part = 'smile' | 'side' | 'ear' | 'speaker' | 'star' | 'badge';
const PART_SOUND: Record<Part, PartSound> = { smile: 'boop', side: 'click', ear: 'squeak', speaker: 'jingle', star: 'twinkle', badge: 'boing' };

/** A damped spring: kick it and it wobbles back to rest. */
class Spring {
    x = 0;
    v = 0;
    constructor(private k = 220, private c = 14) {}
    step(dt: number) {
        this.v += (-this.k * this.x - this.c * this.v) * dt;
        this.x += this.v * dt;
        return this.x;
    }
}

const ZOOM_MIN = 1;
const ZOOM_MAX = 1.9;

export function Phone3D({ className }: { className?: string }) {
    const host = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cssRef = useRef<HTMLDivElement>(null);
    const [screenEl, setScreenEl] = useState<HTMLDivElement | null>(null);
    const flip = useRef(false);
    const [flipped, setFlipped] = useState(false);
    const [noGL, setNoGL] = useState(false);
    // full-screen "zoomed" view, plus a wheel/pinch zoom inside it
    const [expanded, setExpanded] = useState(false);
    const expandedRef = useRef(false);
    const zoom = useRef(1);
    const [sound, setSound] = useState(true);
    const lenis = useLenis();

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSound(soundOn());
    }, []);

    useEffect(() => {
        expandedRef.current = expanded;
        zoom.current = 1;
        if (!expanded) return;
        lenis?.stop();
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const key = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
        window.addEventListener('keydown', key);
        return () => {
            lenis?.start();
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', key);
        };
    }, [expanded, lenis]);

    useEffect(() => {
        const canvas = canvasRef.current!;
        const cssHost = cssRef.current!;
        const wrap = host.current!;
        let renderer: THREE.WebGLRenderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        } catch {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setNoGL(true);
            return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        // neutral tone mapping keeps the candy colours saturated (ACES washes them out)
        renderer.toneMapping = THREE.NeutralToneMapping;
        renderer.toneMappingExposure = 0.95;
        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = env;
        const key = new THREE.DirectionalLight('#fff1e0', 1.6);
        key.position.set(-2, 3, 4);
        scene.add(key);
        const rim = new THREE.DirectionalLight('#ff8a4c', 1.2);
        rim.position.set(3, -1, -3);
        scene.add(rim);

        const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
        camera.position.set(0, 0, 4.2);

        const { phone, lanyard, charm, parts } = buildPhone();
        const goZ = parts.go.position.z;
        const sideX = parts.side.position.x;
        const pivot = new THREE.Group();
        pivot.add(phone);
        scene.add(pivot);

        // the live screen
        const cssRenderer = new CSS3DRenderer({ element: cssHost });
        const el = document.createElement('div');
        el.style.backfaceVisibility = 'hidden';
        el.style.pointerEvents = 'auto';
        const screenObj = new CSS3DObject(el);
        const sw = SW;
        screenObj.scale.setScalar(sw / SCREEN_PX.W);
        screenObj.position.set(0, SCREEN_Y, PD / 2 + 0.006);
        phone.add(screenObj);
         
        setScreenEl(el);

        let baseZ = 4.2;
        let camZ = 0;
        const resize = () => {
            const w = wrap.clientWidth, h = wrap.clientHeight;
            renderer.setSize(w, h, false);
            cssRenderer.setSize(w, h);
            camera.aspect = w / h;
            // keep the whole phone in frame whatever the box shape
            // room for the knobs above, the lanyard below and to the side
            const fitH = (PH * 1.28) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            const fitW = (PW * 1.4) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.aspect;
            baseZ = Math.max(fitH, fitW);
            camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(wrap);

        // pressable hardware: springs that each part's press kicks
        const press = new Spring(260, 16);   // smiley button sinks in
        const sidePress = new Spring(300, 18);
        const ears = parts.ears.map(() => new Spring(120, 5));
        const hop = new Spring(140, 7);      // the whole phone hops (badge)
        let starSpin = 0, starTarget = 0;
        let jingle = 0;                      // speaker pulse
        let asleep = false;
        el.style.transition = 'filter .35s ease';
        const raycaster = new THREE.Raycaster();
        const ndc = new THREE.Vector2();
        const partAt = (cx: number, cy: number): { part: Part; obj: THREE.Object3D } | null => {
            const r = wrap.getBoundingClientRect();
            ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
            raycaster.setFromCamera(ndc, camera);
            for (const hit of raycaster.intersectObject(pivot, true)) {
                for (let o: THREE.Object3D | null = hit.object; o; o = o.parent) if (o.userData.part) return { part: o.userData.part as Part, obj: o };
                return null; // the first thing hit is plain shell: nothing to press
            }
            return null;
        };
        const pressPart = (part: Part, obj: THREE.Object3D) => {
            sfx[PART_SOUND[part]]();
            if (part === 'smile') {
                press.v -= 2.2;
                if (asleep) {
                    asleep = false;
                    el.style.filter = '';
                }
                window.dispatchEvent(new Event(PHONE_HOME));
            } else if (part === 'side') {
                sidePress.v -= 1.6;
                asleep = !asleep; // the side button puts the screen to sleep and back
                el.style.filter = asleep ? 'brightness(0.12) saturate(0.4)' : '';
            } else if (part === 'ear') ears[obj.userData.index as number].v += 9;
            else if (part === 'star') {
                starTarget += Math.PI * 2;
                swingV += 3;
            } else if (part === 'speaker') jingle = 1;
            else if (part === 'badge') hop.v += 2.6;
        };
        // taps on the live screen get a soft pop too
        const screenTap = (e: PointerEvent) => {
            if ((e.target as HTMLElement).closest('a, button')) sfx.tap();
        };
        el.addEventListener('pointerdown', screenTap);

        // interaction: drag the frame (not the screen) to turn the phone; a short tap presses a part
        let dragging = false, lx = 0, ly = 0, sx = 0, sy = 0;
        let ry = -0.35, rx = 0.08, vy = 0;
        let hoverX = 0, hoverY = 0;
        const pinch = new Map<number, { x: number; y: number }>();
        let pinchDist = 0;
        const down = (e: PointerEvent) => {
            if (el.contains(e.target as Node)) return; // taps on the screen stay taps
            pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pinch.size === 2 && expandedRef.current) {
                const [a, b] = [...pinch.values()];
                pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
                dragging = false;
                return;
            }
            dragging = true;
            lx = sx = e.clientX;
            ly = sy = e.clientY;
            wrap.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
            const r = wrap.getBoundingClientRect();
            hoverX = (e.clientX - r.left) / r.width - 0.5;
            hoverY = (e.clientY - r.top) / r.height - 0.5;
            if (pinch.has(e.pointerId)) pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pinch.size === 2 && expandedRef.current) {
                const [a, b] = [...pinch.values()];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (pinchDist) zoom.current = THREE.MathUtils.clamp(zoom.current * (d / pinchDist), ZOOM_MIN, ZOOM_MAX);
                pinchDist = d;
                return;
            }
            if (!dragging) {
                // show a "press" cursor over the parts that do something
                if (e.pointerType === 'mouse' && !el.contains(e.target as Node)) wrap.dataset.cursor = partAt(e.clientX, e.clientY) ? 'press' : 'drag';
                return;
            }
            vy = (e.clientX - lx) * 0.01;
            ry += vy;
            rx = THREE.MathUtils.clamp(rx + (e.clientY - ly) * 0.006, -0.5, 0.5);
            lx = e.clientX;
            ly = e.clientY;
        };
        const up = (e: PointerEvent) => {
            pinch.delete(e.pointerId);
            if (pinch.size < 2) pinchDist = 0;
            if (!dragging) return;
            dragging = false;
            if (e.type === 'pointerup' && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) {
                const hit = partAt(e.clientX, e.clientY);
                if (hit) pressPart(hit.part, hit.obj);
            }
        };
        // in the zoomed view the wheel zooms instead of scrolling the page
        const wheel = (e: WheelEvent) => {
            if (!expandedRef.current) return;
            e.preventDefault();
            zoom.current = THREE.MathUtils.clamp(zoom.current * Math.exp(-e.deltaY * 0.0015), ZOOM_MIN, ZOOM_MAX);
        };
        wrap.addEventListener('wheel', wheel, { passive: false });
        // when the pointer is on the screen, face the visitor and hold still
        let focus = 0, focusTarget = 0;
        el.addEventListener('pointerenter', () => (focusTarget = 1));
        el.addEventListener('pointerleave', () => (focusTarget = 0));
        wrap.addEventListener('pointerdown', down);
        wrap.addEventListener('pointermove', move);
        wrap.addEventListener('pointerup', up);
        wrap.addEventListener('pointercancel', up);

        let visible = false;
        const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '150px' });
        io.observe(wrap);

        // entrance: the phone rises and spins in the first time it is seen
        let enter = 0;
        // the lanyard is a damped spring, kicked whenever the phone turns
        let swing = 0, swingV = 0, lastRot = ry;
        let raf = 0;
        const qn = new THREE.Quaternion();
        const nrm = new THREE.Vector3();
        const sp = new THREE.Vector3();
        let shown = true;
        const timer = new THREE.Timer();
        timer.connect(document); // pauses the clock while the tab is hidden
        const loop = (now: number) => {
            raf = requestAnimationFrame(loop);
            timer.update(now);
            const dt = Math.min(timer.getDelta(), 0.05);
            if (!visible) return;
            const t = timer.getElapsed();
            enter = Math.min(1, enter + dt * 0.7);
            const e = 1 - Math.pow(1 - enter, 3);

            focus += (focusTarget - focus) * 0.1;
            const still = 1 - focus;
            if (!dragging) {
                const target = (flip.current ? Math.PI : 0) + (hoverX * 0.5 - 0.12) * still;
                // nearest equivalent angle so a flip always takes the short way round
                const k = Math.round((ry - target) / (Math.PI * 2));
                ry += (target + k * Math.PI * 2 - ry) * 0.06;
                rx += ((hoverY * -0.25 + 0.06) * still - rx) * 0.05;
            }
            const rotY = ry + (1 - e) * -2.4;
            pivot.rotation.set(rx, rotY, Math.sin(t * 0.7) * 0.02 * still);
            swingV += (-swing * 26 - swingV * 3) * dt - (rotY - lastRot) * 1.8;
            swing = THREE.MathUtils.clamp(swing + swingV * dt, -0.9, 0.9);
            lastRot = rotY;
            lanyard.rotation.x = swing;
            lanyard.rotation.z = Math.sin(t * 1.3) * 0.04 + swing * 0.3;
            // the charm dangles a beat behind the strap
            charm.rotation.z = Math.sin(t * 1.7 + 0.6) * 0.12 - swing * 0.5;
            charm.rotation.y = Math.sin(t * 0.9) * 0.35;
            pivot.position.y = Math.sin(t * 1.1) * 0.025 * still - (1 - e) * 0.8 + hop.step(dt) * 0.12;
            pivot.scale.setScalar(0.7 + 0.3 * e);

            // pressed parts spring back
            const p = press.step(dt);
            parts.go.position.z = goZ + p * 0.03;
            parts.go.scale.set(1 - p * 0.06, 1 - p * 0.06, 1 + p * 0.25);
            parts.side.position.x = sideX + sidePress.step(dt) * 0.02;
            parts.ears.forEach((ear, i) => (ear.rotation.z = ears[i].step(dt) * 0.035 * (i ? -1 : 1)));
            starSpin += (starTarget - starSpin) * Math.min(1, dt * 5);
            parts.starG.rotation.y = starSpin;
            if (jingle > 0) {
                jingle = Math.max(0, jingle - dt * 0.9);
                phone.scale.setScalar(1 + Math.sin(t * 40) * 0.006 * jingle);
            }

            // zoom eases the camera in; the zoomed view also frames the phone a touch closer
            const zz = zoom.current;
            camZ = camZ ? camZ + (baseZ / zz - camZ) * Math.min(1, dt * 8) : baseZ;
            camera.position.z = camZ;

            // hide the DOM screen whenever its face points away from the camera
            pivot.updateMatrixWorld();
            nrm.set(0, 0, 1).applyQuaternion(screenObj.getWorldQuaternion(qn));
            screenObj.getWorldPosition(sp);
            const facing = nrm.dot(sp.sub(camera.position).negate().normalize()) > 0.08;
            if (facing !== shown) {
                shown = facing;
                el.style.visibility = facing ? 'visible' : 'hidden';
            }

            renderer.render(scene, camera);
            cssRenderer.render(scene, camera);
        };
        raf = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(raf);
            timer.dispose();
            ro.disconnect();
            io.disconnect();
            wrap.removeEventListener('pointerdown', down);
            wrap.removeEventListener('pointermove', move);
            wrap.removeEventListener('pointerup', up);
            wrap.removeEventListener('pointercancel', up);
            wrap.removeEventListener('wheel', wheel);
            el.removeEventListener('pointerdown', screenTap);
            scene.traverse((o) => {
                const m = o as THREE.Mesh;
                m.geometry?.dispose();
                const mat = m.material as (THREE.Material & { map?: THREE.Texture | null; bumpMap?: THREE.Texture | null; roughnessMap?: THREE.Texture | null }) | undefined;
                // generated canvas textures: badge, braid, plastic grain
                mat?.map?.dispose();
                mat?.bumpMap?.dispose();
                mat?.roughnessMap?.dispose();
                mat?.dispose?.();
            });
            env.dispose();
            pmrem.dispose();
            renderer.dispose();
            cssHost.innerHTML = '';
        };
    }, []);

    if (noGL)
        return (
            <div className={className}>
                <div className="mx-auto w-fit scale-75 rounded-[64px] border-[18px] border-[#fbf0e2] bg-[#fbf0e2] shadow-2xl ring-[10px] ring-inset ring-[#141110]">
                    <PhoneScreen />
                </div>
            </div>
        );

    const zoomBy = (k: number) => (zoom.current = THREE.MathUtils.clamp(zoom.current * k, ZOOM_MIN, ZOOM_MAX));
    const pill = 'rounded-full border-2 border-ink px-4 py-1.5 font-medium';

    return (
        <div className={className}>
            {/* in the zoomed view the stage lifts out to fill the screen; this box keeps its place in the page */}
            <div
                className={
                    expanded
                        ? 'fixed inset-0 z-[85] flex flex-col bg-fog/95 p-4 backdrop-blur-sm md:p-8'
                        : 'flex h-full flex-col'
                }
                role={expanded ? 'dialog' : undefined}
                aria-modal={expanded || undefined}
                aria-label={expanded ? 'Phone, zoomed in' : undefined}
            >
                {expanded && (
                    <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-ink-soft">Scroll or pinch to zoom · press the buttons · Esc to close</span>
                        <button onClick={() => setExpanded(false)} className={`${pill} shrink-0 whitespace-nowrap`} autoFocus>
                            ✕ Close
                        </button>
                    </div>
                )}
                <div
                    ref={host}
                    className={`relative min-h-0 w-full flex-1 cursor-grab active:cursor-grabbing ${expanded ? 'touch-none' : 'touch-pan-y'}`}
                    data-cursor="drag"
                >
                    {/* soft contact shadow under the floating phone */}
                    <div className="pointer-events-none absolute bottom-[4%] left-1/2 h-[5%] w-[42%] -translate-x-1/2 rounded-[50%] bg-[#1b130e]/30 blur-xl" aria-hidden />
                    <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
                    <div ref={cssRef} className="absolute inset-0" />
                    {screenEl &&
                        createPortal(
                            <div
                                onClickCapture={(e) => {
                                    // following an in-page link (Projects) leaves the zoomed view so the page can scroll
                                    if (expanded && (e.target as HTMLElement).closest('a[href^="#"]')) setExpanded(false);
                                }}
                            >
                                <PhoneScreen />
                            </div>,
                            screenEl,
                        )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm md:gap-3">
                    {!expanded && <span className="w-full text-center text-ink-soft md:w-auto">Tap the apps and buttons · drag to turn it</span>}
                    {expanded ? (
                        <>
                            <button onClick={() => zoomBy(1 / 1.2)} className={pill} aria-label="Zoom out">
                                −
                            </button>
                            <button onClick={() => zoomBy(1.2)} className={pill} aria-label="Zoom in">
                                +
                            </button>
                        </>
                    ) : (
                        <button onClick={() => setExpanded(true)} className={pill}>
                            Zoom in
                        </button>
                    )}
                    <motion.button
                        onClick={() => {
                            flip.current = !flip.current;
                            setFlipped(flip.current);
                        }}
                        whileTap={{ scale: 0.92 }}
                        className={pill}
                    >
                        {flipped ? 'Show screen' : 'Flip phone'}
                    </motion.button>
                    <button
                        onClick={() => {
                            setSoundOn(!sound);
                            setSound(!sound);
                        }}
                        className={pill}
                        aria-pressed={sound}
                    >
                        {sound ? 'Sound on' : 'Sound off'}
                    </button>
                </div>
            </div>
        </div>
    );
}
