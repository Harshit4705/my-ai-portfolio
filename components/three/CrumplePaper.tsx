"use client";
import * as THREE from 'three';
import { SNOISE } from './glsl';
import { useThreeCanvas } from './useThreeCanvas';

/**
 * A transparent sticker cut-out of a drawing that crumples into a paper ball
 * and unfolds again.
 * The parent drives it through a mutable `state` object (no re-renders):
 *   index   – which drawing is on the sheet
 *   crumple – 0 = sheet page, 1 = tight paper ball
 *   seed    – changes the crease pattern between pages
 */
export type CrumpleState = { index: number; crumple: number; seed: number; hover?: { x: number; y: number } };

const vertex = /* glsl */ `
${SNOISE}
uniform float uC;
uniform float uTime;
uniform float uSeed;
uniform vec2 uSize;
uniform float uW;
varying vec2 vUv;
varying vec3 vView;
varying float vCrease;

void main() {
  vUv = uv;
  vec3 p = position;
  p.x *= uW;
  float c = uC;

  // creases: ridged noise gives sharp fold lines like real paper
  vec3 q = vec3(p.xy * 1.15, uSeed);
  float n1 = snoise(q);
  float n2 = snoise(q * 2.2 + 7.1);
  float ridge = (1.0 - abs(n1)) * 0.7 + (1.0 - abs(n2)) * 0.3;
  vCrease = ridge;

  // stage 1: the page buckles, folds inward and shrinks
  float wr = smoothstep(0.0, 0.5, c);
  vec3 sheet = p;
  sheet.xy += vec2(snoise(q + 3.7), snoise(q - 5.1)) * 0.2 * wr;
  sheet.xy *= 1.0 - 0.45 * wr;
  sheet.z += (ridge - 0.6) * 0.34 * wr;
  // gentle breathing so a resting page never looks dead
  sheet.z += sin(p.x * 2.0 + uTime * 0.8) * 0.012 * (1.0 - wr);

  // stage 2: it wraps into a lumpy ball
  vec2 d = p.xy / (vec2(uW, 2.0) * 0.5);
  float r = length(d);
  float th = atan(d.y, d.x);
  float phi = r * 2.3;
  vec3 dir = vec3(sin(phi) * cos(th), sin(phi) * sin(th), cos(phi));
  float R = 0.5 * (1.0 + 0.16 * n1 + 0.08 * n2);
  vec3 ball = dir * R;

  float b = smoothstep(0.35, 1.0, c);
  vec3 pos = mix(sheet, ball, b);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uPaper;
uniform float uC;
varying vec2 vUv;
varying vec3 vView;
varying float vCrease;

void main() {
  vec4 tex = texture2D(uMap, vUv);
  if (tex.a < 0.5) discard;
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 L = normalize(vec3(-0.45, 0.65, 0.85));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  vec3 col = gl_FrontFacing ? tex.rgb : uPaper * 0.92;
  float k = smoothstep(0.0, 0.2, uC);
  float shade = mix(1.0, 0.42 + 0.72 * diff, k);
  shade *= mix(1.0, 0.78 + 0.3 * vCrease, k);
  gl_FragColor = vec4(col * shade, 1.0);
}
`;

export function CrumplePaper({
    srcs,
    state,
    className,
    label,
}: {
    srcs: string[];
    state: React.MutableRefObject<CrumpleState>;
    className?: string;
    label: string;
}) {
    const ref = useThreeCanvas(({ scene, camera }) => {
        const H = 2;
        const loader = new THREE.TextureLoader();
        const aspects = srcs.map(() => 0.45);
        const textures = srcs.map((s, i) => {
            const t = loader.load(s, (tex) => {
                const img = tex.image as HTMLImageElement;
                aspects[i] = img.width / img.height;
            });
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 4;
            return t;
        });
        let W = H * aspects[0];

        const uniforms = {
            uC: { value: state.current.crumple },
            uTime: { value: 0 },
            uSeed: { value: state.current.seed },
            uSize: { value: new THREE.Vector2(1, H) },
            uW: { value: W },
            uMap: { value: textures[state.current.index] },
            uPaper: { value: new THREE.Color('#fff1e0') },
        };
        const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, H, 120, 240), mat);
        const group = new THREE.Group();
        group.add(mesh);
        scene.add(group);

        camera.position.set(0, 0, 6);
        let smooth = state.current.crumple;
        let mx = 0, my = 0;

        return {
            resize: (w, h) => {
                const aspect = w / h;
                const fit = 1.06; // margin around the figure
                const halfH = Math.max(H / 2, 0.6 / aspect) * fit;
                camera.position.z = halfH / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            },
            frame: (time) => {
                const s = state.current;
                smooth += (s.crumple - smooth) * 0.14;
                uniforms.uC.value = smooth;
                uniforms.uTime.value = time;
                uniforms.uSeed.value = s.seed;
                const tex = textures[s.index];
                if (tex && uniforms.uMap.value !== tex) uniforms.uMap.value = tex;
                // ease the sheet width toward the current cut-out's proportions
                W += (H * aspects[s.index] - W) * 0.2;
                uniforms.uW.value = W;

                const c = smooth;
                mx += ((s.hover?.x ?? 0) - mx) * 0.06;
                my += ((s.hover?.y ?? 0) - my) * 0.06;
                group.rotation.x = c * 1.1 + my * 0.12 * (1 - c);
                group.rotation.y = c * 2.4 + mx * 0.18 * (1 - c) + Math.sin(time * 0.6) * 0.04 * (1 - c);
                group.rotation.z = -0.04 + c * 1.3;
                group.position.y = Math.sin(time * 1.1) * 0.03 + c * 0.1;
                group.scale.setScalar(1 + c * 0.35);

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
