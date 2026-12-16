"use client";
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { motion } from 'framer-motion';
import { PhoneScreen, SCREEN_PX } from './PhoneScreen';

/*
 * A detailed 3D phone. The hardware (titanium frame, orange glass back,
 * camera bump, buttons) is WebGL; the screen is real DOM placed on the glass
 * with CSS3DRenderer, so every tap and link on it works.
 * Drag the frame to turn it; "Flip" shows the back.
 */

const PW = 0.76;   // phone width
const PH = 1.56;   // phone height
const PD = 0.085;  // body depth
const PR = 0.12;   // corner radius
const BEZEL = 0.028;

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

function buildPhone() {
    const phone = new THREE.Group();

    const titanium = new THREE.MeshPhysicalMaterial({ color: '#3a2f28', metalness: 0.92, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    const glassBack = new THREE.MeshPhysicalMaterial({ color: '#ff5f1f', metalness: 0.05, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color('#ffb27f') });
    const black = new THREE.MeshPhysicalMaterial({ color: '#050505', metalness: 0.2, roughness: 0.05, clearcoat: 1 });
    const lensGlass = new THREE.MeshPhysicalMaterial({ color: '#0b0b18', metalness: 0.6, roughness: 0.04, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.6 });
    const ring = new THREE.MeshPhysicalMaterial({ color: '#2a221d', metalness: 1, roughness: 0.18 });

    // frame: rounded slab with soft bevelled edges
    const body = new THREE.ExtrudeGeometry(roundedRect(PW - 0.02, PH - 0.02, PR - 0.01), {
        depth: PD - 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 8, curveSegments: 32,
    });
    body.translate(0, 0, -(PD - 0.02) / 2);
    phone.add(new THREE.Mesh(body, titanium));

    // front glass (black, the DOM screen sits just above it)
    const front = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(PW - 0.012, PH - 0.012, PR - 0.006), 32), black);
    front.position.z = PD / 2 + 0.0025;
    phone.add(front);

    // orange glass back
    const back = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(PW - 0.03, PH - 0.03, PR - 0.015), 32), glassBack);
    back.position.z = -PD / 2 - 0.0035;
    back.rotation.y = Math.PI;
    phone.add(back);

    // camera bump
    const bumpG = new THREE.ExtrudeGeometry(roundedRect(0.33, 0.33, 0.075), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 6, curveSegments: 24 });
    const bump = new THREE.Mesh(bumpG, new THREE.MeshPhysicalMaterial({ color: '#2a211b', roughness: 0.25, clearcoat: 1, metalness: 0.7 }));
    bump.rotation.y = Math.PI;
    bump.position.set(PW / 2 - 0.215, PH / 2 - 0.215, -PD / 2 - 0.004);
    phone.add(bump);

    const lensSpots: [number, number][] = [[-0.075, 0.075], [-0.075, -0.075], [0.075, 0]];
    for (const [lx, ly] of lensSpots) {
        const g = new THREE.Group();
        const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.03, 48), ring);
        housing.rotation.x = Math.PI / 2;
        g.add(housing);
        const glass = new THREE.Mesh(new THREE.CircleGeometry(0.048, 48), lensGlass);
        glass.position.z = -0.0155;
        glass.rotation.y = Math.PI;
        g.add(glass);
        const inner = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.026, 40), ring);
        inner.position.z = -0.0158;
        inner.rotation.y = Math.PI;
        g.add(inner);
        g.position.set(PW / 2 - 0.215 - lx, PH / 2 - 0.215 + ly, -PD / 2 - 0.03);
        phone.add(g);
    }
    // flash + mic
    const flash = new THREE.Mesh(new THREE.CircleGeometry(0.016, 24), new THREE.MeshStandardMaterial({ color: '#fff4d6', emissive: '#ffcf8a', emissiveIntensity: 0.4 }));
    flash.position.set(PW / 2 - 0.14, PH / 2 - 0.36, -PD / 2 - 0.022);
    flash.rotation.y = Math.PI;
    phone.add(flash);

    // embossed initials on the back
    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 256;
    logoCanvas.height = 128;
    const g = logoCanvas.getContext('2d')!;
    g.fillStyle = 'rgba(27,19,14,0.85)';
    g.font = "110px 'Anton', Impact, sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HC', 128, 70);
    const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(0.26, 0.13),
        new THREE.MeshPhysicalMaterial({ map: new THREE.CanvasTexture(logoCanvas), transparent: true, roughness: 0.3, metalness: 0.5 }),
    );
    logo.position.set(0, -0.12, -PD / 2 - 0.0045);
    logo.rotation.y = Math.PI;
    phone.add(logo);

    // side buttons
    const btn = (w: number, h: number, x: number, y: number) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.032, 2, 4, 2), titanium);
        m.position.set(x, y, 0);
        phone.add(m);
    };
    btn(0.012, 0.2, PW / 2 + 0.004, 0.24);    // power
    btn(0.012, 0.13, -PW / 2 - 0.004, 0.38);  // vol up
    btn(0.012, 0.13, -PW / 2 - 0.004, 0.22);  // vol down
    btn(0.012, 0.06, -PW / 2 - 0.004, 0.55);  // action button
    btn(0.012, 0.11, PW / 2 + 0.004, -0.16);  // camera control

    // bottom port + speaker holes
    const port = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.07, 6, 12), black);
    port.rotation.z = Math.PI / 2;
    port.position.set(0, -PH / 2 - 0.002, 0);
    port.scale.set(1, 1, 0.4);
    phone.add(port);
    for (let i = 0; i < 6; i++) {
        for (const side of [-1, 1]) {
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 10, 8), black);
            h.position.set(side * (0.085 + i * 0.019), -PH / 2 - 0.001, 0);
            h.scale.set(1, 0.4, 1);
            phone.add(h);
        }
    }
    return phone;
}

export function Phone3D({ className }: { className?: string }) {
    const host = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cssRef = useRef<HTMLDivElement>(null);
    const [screenEl, setScreenEl] = useState<HTMLDivElement | null>(null);
    const flip = useRef(false);
    const [flipped, setFlipped] = useState(false);
    const [noGL, setNoGL] = useState(false);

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
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = env;
        const key = new THREE.DirectionalLight('#fff1e0', 1.6);
        key.position.set(-2, 3, 4);
        scene.add(key);
        const rim = new THREE.DirectionalLight('#ff8a4c', 2.2);
        rim.position.set(3, -1, -3);
        scene.add(rim);

        const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
        camera.position.set(0, 0, 4.2);

        const phone = buildPhone();
        const pivot = new THREE.Group();
        pivot.add(phone);
        scene.add(pivot);

        // the live screen
        const cssRenderer = new CSS3DRenderer({ element: cssHost });
        const el = document.createElement('div');
        el.style.backfaceVisibility = 'hidden';
        el.style.pointerEvents = 'auto';
        const screenObj = new CSS3DObject(el);
        const sw = PW - BEZEL * 2;
        screenObj.scale.setScalar(sw / SCREEN_PX.W);
        screenObj.position.z = PD / 2 + 0.0045;
        phone.add(screenObj);
         
        setScreenEl(el);

        const resize = () => {
            const w = wrap.clientWidth, h = wrap.clientHeight;
            renderer.setSize(w, h, false);
            cssRenderer.setSize(w, h);
            camera.aspect = w / h;
            // keep the whole phone in frame whatever the box shape
            const fitH = (PH * 1.06) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            const fitW = (PW * 1.3) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.aspect;
            camera.position.z = Math.max(fitH, fitW);
            camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(wrap);

        // interaction: drag the frame (not the screen) to turn the phone
        let dragging = false, lx = 0, ly = 0;
        let ry = -0.35, rx = 0.08, vy = 0;
        let hoverX = 0, hoverY = 0;
        const down = (e: PointerEvent) => {
            if (el.contains(e.target as Node)) return; // taps on the screen stay taps
            dragging = true;
            lx = e.clientX;
            ly = e.clientY;
            wrap.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
            const r = wrap.getBoundingClientRect();
            hoverX = (e.clientX - r.left) / r.width - 0.5;
            hoverY = (e.clientY - r.top) / r.height - 0.5;
            if (!dragging) return;
            vy = (e.clientX - lx) * 0.01;
            ry += vy;
            rx = THREE.MathUtils.clamp(rx + (e.clientY - ly) * 0.006, -0.5, 0.5);
            lx = e.clientX;
            ly = e.clientY;
        };
        const up = () => (dragging = false);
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
            pivot.rotation.set(rx, ry + (1 - e) * -2.4, Math.sin(t * 0.7) * 0.02 * still);
            pivot.position.y = Math.sin(t * 1.1) * 0.025 * still - (1 - e) * 0.8;
            pivot.scale.setScalar(0.7 + 0.3 * e);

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
            scene.traverse((o) => {
                const m = o as THREE.Mesh;
                m.geometry?.dispose();
                const mat = m.material as (THREE.Material & { map?: THREE.Texture | null }) | undefined;
                mat?.map?.dispose(); // the canvas texture behind the embossed initials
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
                <div className="mx-auto w-fit scale-75 rounded-[52px] border-[10px] border-[#3a2f28] shadow-2xl">
                    <PhoneScreen />
                </div>
            </div>
        );

    return (
        <div className={className}>
            <div ref={host} className="relative h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" data-cursor="drag">
                <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
                <div ref={cssRef} className="absolute inset-0" />
                {screenEl && createPortal(<PhoneScreen />, screenEl)}
            </div>
            <div className="mt-3 flex items-center justify-center gap-3 text-sm">
                <span className="text-ink-soft">Tap the apps · drag the frame to turn it</span>
                <motion.button
                    onClick={() => {
                        flip.current = !flip.current;
                        setFlipped(flip.current);
                    }}
                    whileTap={{ scale: 0.92 }}
                    className="rounded-full border-2 border-ink px-4 py-1.5 font-medium"
                >
                    {flipped ? 'Show screen' : 'Flip phone'}
                </motion.button>
            </div>
        </div>
    );
}
