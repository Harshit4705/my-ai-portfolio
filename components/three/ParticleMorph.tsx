"use client";
import * as THREE from 'three';
import { SNOISE } from './glsl';
import { useThreeCanvas } from './useThreeCanvas';
import { cssVar } from './cssVar';

/**
 * A point cloud that morphs between shapes, one per job:
 *   0 – layered neural network (enterprise GenAI at Mastek)
 *   1 – head-like sphere with a mask cap (hair segmentation at NexAdvent)
 *   2 – forecast surface (demand forecasting at ShapeMySkills)
 * `progress` is a mutable ref in [0, 2].
 */
const COUNT = 7000;

function shapes() {
    const a = new Float32Array(COUNT * 3);
    const b = new Float32Array(COUNT * 3);
    const c = new Float32Array(COUNT * 3);
    const rnd = new Float32Array(COUNT);
    const layers = [-1.6, -0.55, 0.55, 1.6];
    const sizes = [7, 11, 11, 5];
    for (let i = 0; i < COUNT; i++) {
        // network: points cluster around neurons arranged in 4 layers, with
        // a share scattered along the connections between layers
        const L = i % 4;
        const k = Math.floor(Math.random() * sizes[L]);
        const ny = (k / (sizes[L] - 1) - 0.5) * 2.4;
        if (i % 3 === 0 && L < 3) {
            const k2 = Math.floor(Math.random() * sizes[L + 1]);
            const ny2 = (k2 / (sizes[L + 1] - 1) - 0.5) * 2.4;
            const t = Math.random();
            a.set([THREE.MathUtils.lerp(layers[L], layers[L + 1], t), THREE.MathUtils.lerp(ny, ny2, t), (Math.random() - 0.5) * 0.05], i * 3);
        } else {
            const r = 0.07 * Math.cbrt(Math.random());
            const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
            a.set([layers[L] + r * Math.sin(v) * Math.cos(u), ny + r * Math.sin(v) * Math.sin(u), r * Math.cos(v)], i * 3);
        }

        // head: fibonacci sphere, slightly egg shaped; top cap pushed out (the "hair mask")
        const t = (i + 0.5) / COUNT;
        const phi = Math.acos(1 - 2 * t);
        const th = Math.PI * (1 + Math.sqrt(5)) * i;
        let R = 1.25;
        const y = Math.cos(phi);
        if (y > 0.25) R += 0.16 + Math.random() * 0.06;
        b.set([R * 0.88 * Math.sin(phi) * Math.cos(th), R * 1.08 * y, R * 0.92 * Math.sin(phi) * Math.sin(th)], i * 3);

        // forecast surface: rolling demand curve over a grid
        const gx = (Math.random() - 0.5) * 3.6;
        const gz = (Math.random() - 0.5) * 2.4;
        const gy = Math.sin(gx * 1.7) * 0.45 + Math.cos(gz * 2.2 + gx) * 0.25 + gx * 0.15;
        c.set([gx, gy, gz], i * 3);

        rnd[i] = Math.random();
    }
    return { a, b, c, rnd };
}

const vertex = /* glsl */ `
${SNOISE}
attribute vec3 aB;
attribute vec3 aC;
attribute float aRnd;
uniform float uP;
uniform float uTime;
uniform float uPx;
varying float vAlpha;
void main() {
  float p1 = smoothstep(0.0, 1.0, clamp(uP, 0.0, 1.0));
  float p2 = smoothstep(0.0, 1.0, clamp(uP - 1.0, 0.0, 1.0));
  // stagger so particles don't all travel together
  float st = aRnd * 0.35;
  float q1 = smoothstep(st, st + 0.65, p1);
  float q2 = smoothstep(st, st + 0.65, p2);
  vec3 pos = mix(mix(position, aB, q1), aC, q2);
  // while travelling, particles swirl through noise
  float travel = sin(3.14159 * q1) + sin(3.14159 * q2);
  pos += vec3(snoise(pos * 0.9 + uTime * 0.2), snoise(pos * 0.9 + 11.0 + uTime * 0.2), snoise(pos * 0.9 - 7.0)) * (0.04 + 0.5 * travel);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (1.2 + aRnd * 1.6) * (4.0 / -mv.z);
  vAlpha = 0.45 + 0.55 * aRnd;
}
`;
const fragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d);
  if (r > 0.5) discard;
  gl_FragColor = vec4(uColor, vAlpha * smoothstep(0.5, 0.15, r));
}
`;

export function ParticleMorph({ progress, className }: { progress: React.MutableRefObject<number>; className?: string }) {
    const ref = useThreeCanvas(({ scene, camera, renderer, canvas }) => {
        const { a, b, c, rnd } = shapes();
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
        geo.setAttribute('aB', new THREE.BufferAttribute(b, 3));
        geo.setAttribute('aC', new THREE.BufferAttribute(c, 3));
        geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
        const uniforms = {
            uP: { value: 0 },
            uTime: { value: 0 },
            uPx: { value: renderer.getPixelRatio() * 2.2 },
            uColor: { value: new THREE.Color(cssVar('--accent3d', '#ff5f1f')) },
        };
        const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        const pts = new THREE.Points(geo, mat);
        scene.add(pts);
        camera.position.set(0, 0, 6.2);

        let mx = 0, my = 0, tx = 0, ty = 0, sp = 0;
        const onMove = (e: PointerEvent) => {
            const r = canvas.getBoundingClientRect();
            tx = (e.clientX - r.left) / r.width - 0.5;
            ty = (e.clientY - r.top) / r.height - 0.5;
        };
        window.addEventListener('pointermove', onMove);

        return {
            frame: (time) => {
                sp += (progress.current - sp) * 0.08;
                uniforms.uP.value = sp;
                uniforms.uTime.value = time;
                mx += (tx - mx) * 0.05;
                my += (ty - my) * 0.05;
                pts.rotation.y = time * 0.12 + mx * 0.8;
                pts.rotation.x = my * 0.5 + 0.15;
            },
            dispose: () => window.removeEventListener('pointermove', onMove),
        };
    });
    return <canvas ref={ref} className={className} aria-hidden />;
}
