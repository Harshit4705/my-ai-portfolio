"use client";
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type SceneSetup = (ctx: {
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    canvas: HTMLCanvasElement;
}) => {
    /** called every frame while the canvas is on screen */
    frame: (time: number, dt: number) => void;
    /** called after every resize with the canvas CSS size */
    resize?: (w: number, h: number) => void;
    dispose?: () => void;
};

/**
 * Minimal three.js host: one renderer per canvas, DPR capped at 2,
 * renders only while visible, cleans up on unmount.
 */
export function useThreeCanvas(setup: SceneSetup, fov = 35) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        let renderer: THREE.WebGLRenderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        } catch {
            return; // no WebGL: the page still reads fine without the 3D layer
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
        const api = setup({ renderer, scene, camera, canvas });

        const doResize = () => {
            const w = canvas.clientWidth || 1;
            const h = canvas.clientHeight || 1;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            api.resize?.(w, h);
        };
        doResize();
        const ro = new ResizeObserver(doResize);
        ro.observe(canvas);

        let visible = false;
        const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px' });
        io.observe(canvas);

        let raf = 0;
        let last = performance.now();
        const loop = (t: number) => {
            raf = requestAnimationFrame(loop);
            const dt = Math.min(0.05, (t - last) / 1000);
            last = t;
            if (!visible) return;
            api.frame(t / 1000, dt);
            renderer.render(scene, camera);
        };
        raf = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            io.disconnect();
            api.dispose?.();
            scene.traverse((o) => {
                const m = o as THREE.Mesh;
                m.geometry?.dispose();
                const mat = m.material as THREE.Material | THREE.Material[] | undefined;
                if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
                else mat?.dispose();
            });
            renderer.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return ref;
}
