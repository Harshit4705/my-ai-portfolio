"use client";
import * as THREE from 'three';
import { useThreeCanvas } from './useThreeCanvas';

/**
 * Sticker cut-outs that peel and roll up like a poster as you scroll, while the
 * next sticker slaps down underneath. Each transition rolls from a different
 * corner and each sticker rests at its own tilt, so no two changes look alike.
 * The parent drives it through a mutable `state` object (no re-renders):
 *   x     – scroll position in chapters, 0 … srcs.length - 1.
 *           Whole numbers rest on one sticker; in between, the current one rolls away.
 *   hover – pointer position over the section, each axis in -0.5 … 0.5
 */
export type PeelState = { x: number; hover?: { x: number; y: number } };

const vertex = /* glsl */ `
uniform float uW;
uniform float uH;
uniform float uT;     // 0 = flat, 1 = fully rolled up
uniform float uR;     // outer radius of the roll
uniform vec2 uD;      // roll direction (unit); the roll starts at the opposite corner
uniform float uTime;
varying vec2 vUv;
varying vec3 vView;
varying float vRolled;
varying float vShadow;

void main() {
  vUv = uv;
  vec3 p = position;
  p.x *= uW;

  // distance of this point along the roll direction, measured from the start corner
  vec2 corner = vec2(-sign(uD.x) * uW * 0.5, -sign(uD.y) * uH * 0.5);
  vec2 rel = p.xy - corner;
  float s = dot(rel, uD);
  vec2 perp = rel - s * uD;
  float L = dot(vec2(uW, uH), abs(uD));

  // the roll's contact line sweeps across the sticker
  float s0 = uT * (L + uR);
  float u = s0 - s; // > 0: this point has been lifted into the roll

  vec3 pos = p;
  vRolled = 0.0;
  vShadow = 0.0;
  if (uT > 0.0001) {
    if (u > 0.0) {
      // wind onto a spiral: material peeled first ends up innermost
      float k = clamp(u / L, 0.0, 1.0);
      float rr = uR * (1.0 - 0.55 * k);
      float a = u / (uR * (1.0 - 0.275 * k));
      vec2 sz = vec2(s0 - rr * sin(a), uR - rr * cos(a));
      pos = vec3(corner + sz.x * uD + perp, sz.y);
      vRolled = 1.0;
    } else {
      // soft contact shadow just ahead of the roll
      vShadow = smoothstep(-0.35, 0.0, u) * smoothstep(0.0, 0.05, uT);
    }
  }
  // gentle breathing so a resting sticker never looks dead
  pos.z += sin(p.x * 2.0 + uTime * 0.8) * 0.01 * (1.0 - vRolled);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uPaper;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vView;
varying float vRolled;
varying float vShadow;

void main() {
  vec4 tex = texture2D(uMap, vUv);
  if (tex.a < 0.5) discard;
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 L = normalize(vec3(-0.45, 0.65, 0.85));
  float diff = clamp(abs(dot(n, L)), 0.0, 1.0);
  // the back of a sticker is plain paper
  vec3 col = gl_FrontFacing ? tex.rgb : uPaper * 0.94;
  float shade = mix(1.0, 0.5 + 0.6 * diff, vRolled);
  shade *= 1.0 - 0.22 * vShadow;
  gl_FragColor = vec4(col * shade, uOpacity);
}
`;

const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
/** ease out with a small overshoot, for the sticker landing */
const backOut = (t: number) => {
    const c = 1.9;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

/** Roll directions, one per transition, cycled: up from bottom-left, down from top-right, sideways, up from bottom-right. */
const DIRECTIONS: [number, number][] = [[0.35, 1], [-0.55, -1], [1, 0.3], [-0.4, 1]];

export function StickerPeel({
    srcs,
    state,
    tilts,
    frame: frameRef,
    className,
    label,
}: {
    srcs: string[];
    state: React.MutableRefObject<PeelState>;
    /** resting tilt of each sticker, in radians */
    tilts?: number[];
    /** optional element kept positioned over the current sticker, for overlays such as doodles */
    frame?: React.RefObject<HTMLDivElement | null>;
    className?: string;
    label: string;
}) {
    const ref = useThreeCanvas(({ scene, camera }) => {
        const H = 2;
        const loader = new THREE.TextureLoader();
        const aspects = srcs.map(() => 0.5);
        const textures = srcs.map((s, i) => {
            const t = loader.load(s, (tex) => {
                const img = tex.image as HTMLImageElement;
                aspects[i] = img.width / img.height;
            });
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 4;
            return t;
        });
        const tilt = (i: number) => tilts?.[i] ?? 0;

        const sheet = (order: number) => {
            const uniforms = {
                uW: { value: H * aspects[0] },
                uH: { value: H },
                uT: { value: 0 },
                uR: { value: 0.13 },
                uD: { value: new THREE.Vector2(0.35, 1).normalize() },
                uTime: { value: 0 },
                uMap: { value: textures[0] },
                uPaper: { value: new THREE.Color('#fff1e0') },
                uOpacity: { value: 1 },
            };
            const mat = new THREE.ShaderMaterial({
                vertexShader: vertex,
                fragmentShader: fragment,
                uniforms,
                side: THREE.DoubleSide,
                transparent: true,
            });
            const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, H, 140, 280), mat);
            mesh.renderOrder = order;
            return { mesh, uniforms };
        };
        // `under` is the next sticker landing beneath; `top` is the one rolling away
        const under = sheet(0);
        const top = sheet(1);
        under.mesh.position.z = -0.02;
        const group = new THREE.Group();
        group.add(under.mesh, top.mesh);
        scene.add(group);

        const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        let cw = 1, ch = 1;
        let camZ = 6;
        camera.position.set(0, 0, camZ);
        let sx = state.current.x;
        let mx = 0, my = 0;
        const n = srcs.length - 1;
        const box = { l: 0, t: 0, w: 0, h: 0 };

        return {
            resize: (w, h) => {
                cw = w;
                ch = h;
            },
            frame: (time, dt) => {
                const s = state.current;
                // ease toward the scroll position at the same speed on any refresh rate
                sx += (s.x - sx) * (1 - Math.exp(-dt * 7));

                // which sticker is on top, and how far it has rolled up
                let cur = n;
                let t = 0;
                if (sx < n - 1e-4) {
                    cur = Math.max(0, Math.floor(sx));
                    t = smooth(0.18, 0.82, sx - cur);
                }
                const next = Math.min(n, cur + 1);

                // frame both stickers in play, whatever their proportions (the laptop pose is wide)
                const wide = Math.max(aspects[cur], t > 0 ? aspects[next] : 0);
                const halfH = Math.max(H / 2, (H * wide) / 2 / (cw / ch)) * 1.08;
                camZ += (halfH / tanHalf - camZ) * 0.1;
                camera.position.z = camZ;

                const [dx, dy] = DIRECTIONS[cur % DIRECTIONS.length];
                top.uniforms.uD.value.set(dx, dy).normalize();
                top.uniforms.uT.value = t;
                top.uniforms.uMap.value = textures[cur];
                top.uniforms.uW.value = H * aspects[cur];
                top.uniforms.uOpacity.value = 1 - smooth(0.82, 1, t);
                top.uniforms.uTime.value = time;
                top.mesh.rotation.z = tilt(cur);

                // the next sticker slaps down: fades in, lands with a little overshoot, settles at its tilt
                const e = smooth(0.1, 0.8, t);
                const land = backOut(smooth(0.15, 0.9, t));
                under.mesh.visible = t > 0;
                under.uniforms.uMap.value = textures[next];
                under.uniforms.uW.value = H * aspects[next];
                under.uniforms.uOpacity.value = e;
                under.uniforms.uTime.value = time;
                under.mesh.scale.setScalar(0.7 + 0.3 * land);
                under.mesh.rotation.z = tilt(next) + (cur % 2 ? -0.35 : 0.35) * (1 - land);

                mx += ((s.hover?.x ?? 0) - mx) * 0.06;
                my += ((s.hover?.y ?? 0) - my) * 0.06;
                group.rotation.x = my * 0.14;
                group.rotation.y = mx * 0.22 + Math.sin(time * 0.6) * 0.04;
                group.rotation.z = Math.sin(t * Math.PI) * 0.05;
                group.position.y = Math.sin(time * 1.1) * 0.03;

                // keep the overlay frame on the sticker being shown
                const el = frameRef?.current;
                if (el) {
                    const k = Math.min(n, Math.round(sx));
                    const h = (ch * (H / 2)) / (camZ * tanHalf);
                    const w = h * aspects[k];
                    const l = (cw - w) / 2, tp = (ch - h) / 2;
                    if (Math.abs(h - box.h) > 0.5 || Math.abs(w - box.w) > 0.5 || Math.abs(l - box.l) > 0.5 || Math.abs(tp - box.t) > 0.5) {
                        Object.assign(box, { l, t: tp, w, h });
                        el.style.left = `${l}px`;
                        el.style.top = `${tp}px`;
                        el.style.width = `${w}px`;
                        el.style.height = `${h}px`;
                    }
                    el.style.transform = `rotate(${-tilt(k)}rad)`;
                }
            },
            dispose: () => {
                textures.forEach((t) => t.dispose());
            },
        };
    });
    return (
        <canvas
            ref={ref}
            className={className}
            role="img"
            aria-label={label}
            style={{ filter: 'drop-shadow(18px 28px 30px rgba(27,19,14,.35))' }}
        />
    );
}
