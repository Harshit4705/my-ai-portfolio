"use client";
import * as THREE from 'three';
import { useThreeCanvas } from './useThreeCanvas';
import { cssVar } from './cssVar';

/**
 * Skills as word sprites on a slowly spinning sphere. Drag to spin it;
 * it keeps the momentum and eases back to an idle rotation.
 */
function wordTexture(word: string, strong: boolean) {
    const c = document.createElement('canvas');
    const g = c.getContext('2d')!;
    const font = `${strong ? 500 : 400} 64px 'IBM Plex Sans', sans-serif`;
    g.font = font;
    const w = Math.ceil(g.measureText(word).width) + 48;
    c.width = w;
    c.height = 104;
    g.font = font;
    if (strong) {
        g.fillStyle = cssVar('--accent3d', '#ff5f1f');
        g.beginPath();
        g.roundRect(2, 2, w - 4, 100, 50);
        g.fill();
    }
    g.fillStyle = strong ? cssVar('--accent3d-ink', '#1b130e') : cssVar('--globe-text', '#fff1e0');
    g.textBaseline = 'middle';
    g.fillText(word, 24, 54);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { t, aspect: w / 104 };
}

export function SkillGlobe({ words, highlight, className }: { words: string[]; highlight: string[]; className?: string }) {
    const ref = useThreeCanvas(({ scene, camera, canvas }) => {
        const group = new THREE.Group();
        scene.add(group);
        const R = 2.1;
        const sprites: THREE.Sprite[] = [];
        const textures: THREE.Texture[] = [];
        let disposed = false;

        const build = () => {
            if (disposed) return; // unmounted before the font finished loading
            words.forEach((w, i) => {
                const { t, aspect } = wordTexture(w, highlight.includes(w));
                textures.push(t);
                const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
                const y = 1 - (2 * (i + 0.5)) / words.length;
                const r = Math.sqrt(1 - y * y);
                const th = Math.PI * (3 - Math.sqrt(5)) * i;
                s.position.set(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R);
                const h = 0.21;
                s.scale.set(h * aspect, h, 1);
                group.add(s);
                sprites.push(s);
            });
        };
        // wait for the web font so canvas text uses it
        if (document.fonts?.ready) document.fonts.ready.then(build);
        else build();

        // faint wire sphere for structure
        const wire = new THREE.LineSegments(
            new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R * 0.82, 2)),
            new THREE.LineBasicMaterial({ color: cssVar('--accent3d', '#ff5f1f'), transparent: true, opacity: 0.16 }),
        );
        group.add(wire);
        camera.position.set(0, 0, 8.4);

        let vx = 0.0025, vy = 0.004;
        let dragging = false, lx = 0, ly = 0;
        const down = (e: PointerEvent) => {
            dragging = true;
            lx = e.clientX;
            ly = e.clientY;
            canvas.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
            if (!dragging) return;
            vy = (e.clientX - lx) * 0.004;
            vx = (e.clientY - ly) * 0.004;
            lx = e.clientX;
            ly = e.clientY;
        };
        const up = () => (dragging = false);
        canvas.addEventListener('pointerdown', down);
        canvas.addEventListener('pointermove', move);
        canvas.addEventListener('pointerup', up);
        canvas.addEventListener('pointercancel', up);
        const v = new THREE.Vector3();

        return {
            resize: (w, h) => {
                camera.position.z = w / h < 1 ? (8.4 / (w / h)) * 0.9 : 8.4;
            },
            frame: () => {
                if (!dragging) {
                    vx += (0.0012 - vx) * 0.03;
                    vy += (0.0035 - vy) * 0.03;
                }
                group.rotation.y += vy;
                group.rotation.x += vx;
                // fade words on the far side
                for (const s of sprites) {
                    v.copy(s.position).applyMatrix4(group.matrixWorld);
                    const depth = (v.z / R + 1) / 2;
                    (s.material as THREE.SpriteMaterial).opacity = 0.15 + 0.85 * depth;
                }
            },
            dispose: () => {
                disposed = true;
                textures.forEach((t) => t.dispose());
                canvas.removeEventListener('pointerdown', down);
                canvas.removeEventListener('pointermove', move);
                canvas.removeEventListener('pointerup', up);
                canvas.removeEventListener('pointercancel', up);
            },
        };
    });
    return <canvas ref={ref} className={className} data-cursor="drag" role="img" aria-label={`Globe of skills: ${words.join(', ')}`} style={{ touchAction: 'pan-y' }} />;
}
