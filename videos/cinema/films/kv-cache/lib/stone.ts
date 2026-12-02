// Flat things near the eye: wet black stone with numbers cut in it, a rack of cast iron with a year, a slate with chalk, and a slip that burns.
import { group, letters, picture, rect, shader, text, type Vec3 } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { METAL } from './bell'
import { HAND } from './type'

type N = number | ((t: number) => number)
export function stone(name: string, o: { camera: Parameters<typeof shader>[0]['camera']; text: string; size: number; kind: 'stone' | 'iron' | 'slate'; crack?: N; shown?: N; font?: string; weight?: number; leading?: number; tracking?: number; exposure?: number; rain?: Vec3; glow?: N; samples?: number; detail?: number }) {
    const raised = o.kind === 'iron'
    return shader({
        name, shutter: 1 / 60, samples: { film: o.samples ?? 16 }, camera: o.camera, exposure: o.exposure ?? 1.4, grain: 0.08, vignette: 0.4,
        uniforms: { rainLight: o.rain ?? [0.62, 0.70, 0.72], fireLight: [0, 0, 0], crack: o.crack ?? 0, shown: o.shown ?? 99, hotCut: o.glow ?? 0 } as never,
        textures: o.kind === 'stone' ? { cutP: picture(group(rect(2600, 1500, { fill: '#00000000', stroke: null }), text(o.text, { font: FONT.code, weight: 700, size: o.size * 700, leading: o.leading ?? 1.5, color: '#ffffff' })), { width: 5.2, texels: 3600 }) } as never : { cut: letters(o.text, { font: (o.font ?? 'serif') as never, weight: (o.weight ?? 600) as never, size: o.size, tracking: o.tracking ?? 0.04, leading: o.leading ?? 1.5, detail: o.detail ?? 4096 }) } as never,
        glsl: `
        ${o.kind === 'stone' ? 'float cut(vec2 p) { return 0.016 - 0.032 * cutP(p).a; }' : ''}
        // The crack: a line that wanders, as long as \`crack\`.
        float crackAt(vec2 p) {
            // It runs in the mortar: down the joint between two blocks, along the bed, and down again. The blocks with the numbers stay whole.
            vec2 q = p + 0.016 * vec2(noise(p * 7.0), noise(p * 7.0 + 3.0)) + 0.008 * noise(p * 19.0);
            float a = sdSegment(q, vec2(0.603, 1.074), vec2(0.603, -1.074)), b = sdSegment(q, vec2(-1.809, 1.074), vec2(0.603, 1.074)), c = sdSegment(q, vec2(0.603, -1.074), vec2(3.015, -1.074)), d = sdSegment(q, vec2(-1.809, 1.074), vec2(-1.809, 3.2));
            float w = 0.044 * smoothstep(0.0, 0.8, crack * 5.0 - (2.4 - p.y) - 0.15 * abs(p.x - 0.6)) * (0.6 + 0.6 * abs(noise(p * 3.0)));
            return min(min(a, d), min(b, c)) - w;
        }
        float face(vec2 p) {
            ${o.kind === 'stone' ? `vec2 u = vec2((p.x - 0.603 + 2.412) / 4.824, p.y / 2.148); u.x += 0.5 * mod(floor(u.y + 0.5), 2.0); vec2 f = abs(fract(u + vec2(0.5)) - 0.5) * vec2(4.824, 2.148), e = vec2(2.412, 1.074) - f;
            return 0.045 * noise(p * 1.2) + 0.012 * noise(p * 5.0) - 0.07 * smoothstep(0.06, 0.0, min(e.x, e.y));` : o.kind === 'iron' ? 'return 0.008 * noise(p * 7.0);' : 'return 0.008 * noise(p * 3.0);'}
        }
        float map(vec3 p) {
            float h = face(p.xz), body = p.y < -0.4 ? -0.3 - p.y : -p.y - h;
            ${raised ? `float d = max(-p.y - h, -10.0); if (d < 0.12) d = raise(d, cut(p.xz), p.y + h, 0.05);
            float bar = sdRoundBox(p.xz, vec2(9.0, 1.05), 0.1); d = max(d, bar);
            vec2 b = vec2(mod(p.x + 1.1, 2.2) - 1.1, p.z + 0.0); b.y = abs(b.y) - 0.80; d = min(d, length(vec3(b.x, p.y + 0.02, b.y)) - 0.10);
            return d * 0.8;` : o.kind === 'stone' ? `float d = -p.y - h; if (d < 0.1) { d += 0.020 * cutP(p.xz).a; float k = crackAt(p.xz); if (crack > 0.0) d = smax(d, -max(k, p.y - 0.25), 0.015); } return d * 0.8;` : 'return (-p.y - h) * 0.9;'}
        }
        ${METAL.split('Surface metalOf')[0]}
        vec3 light(Ray ray) {
            // The face is near y = 0: start just before it.
            float t0 = max((-0.22 - ray.origin.y) / max(ray.direction.y, 0.02), 0.0);
            Hit hit = march(Ray(ray.origin + ray.direction * t0, ray.direction), 3.0, 60);
            vec3 c = vec3(0.002);
            if (hit.found) {
                hit.t += t0; vec2 p = hit.p.xz; vec3 n = hit.n; Surface s; float ink = cut(p);
                float wet = smoothstep(-0.15, 0.3, fbm(vec2(p.x * 1.1, p.y * 0.35) + 3.0, 5)), g = fbm(p * 4.0, 5);
                ${o.kind === 'stone' ? `s = surface(vec3(0.030, 0.031, 0.031) * (1.15 + 1.6 * g) , mix(0.75, 0.16, wet), 0.0); n = bumped(n, hit.p, 22.0, 0.12 * (1.0 - 0.7 * wet));
                s.color *= 1.0 - 0.6 * smoothstep(0.01, -0.02, ink); s.color = mix(s.color, vec3(0.0), smoothstep(0.02, -0.01, crackAt(p)) * step(0.001, crack));` : o.kind === 'iron' ? `s = surface(mix(vec3(0.075, 0.072, 0.070), vec3(0.15, 0.065, 0.03), smoothstep(0.05, 0.4, g + 0.3 * wet - 0.1)) * (1.0 + g), 0.45 + 0.25 * g, 0.75); s.color = mix(s.color, vec3(0.30, 0.29, 0.28), smoothstep(0.02, -0.02, ink) * 0.8); n = bumped(n, hit.p, 30.0, 0.10);` : `s = surface(vec3(0.022, 0.024, 0.025) * (1.1 + 0.8 * g), 0.65 - 0.2 * wet, 0.0); n = bumped(n, hit.p, 30.0, 0.04);
                float chalk = smoothstep(0.006, -0.010, ink + 0.018 * fbm(p * 30.0, 3)) * smoothstep(-0.30, 0.05, noise(p * 55.0) + 0.15) * step(p.x * 0.10 - p.y, shown);
                s.color = mix(s.color, vec3(0.72, 0.74, 0.70), chalk * 0.9); s.rough = mix(s.rough, 1.0, chalk);`}
                hit.n = n; vec3 v = -ray.direction, r = reflect(ray.direction, n); float open = occlusion(hit.p, n, 0.4), f = fresnel(max(dot(n, v), 0.0), 0.04);
                c = room(r, s.rough) * (mix(vec3(0.04), s.color, s.metal) + f * (1.0 - s.rough)) * open + s.color * (1.0 - s.metal) * rainLight * 0.12 * open;
                c += shade(s, hit, ray, normalize(vec3(-0.80, -0.30, 0.45)), rainLight * 2.2) * shadow(hit.p + n * 0.004, normalize(vec3(-0.80, -0.30, 0.45)), 0.8, 0.03, 18);
                c += shade(s, hit, ray, normalize(vec3(0.6, -0.5, 0.3)), rainLight * 0.4) * open;
            }
            return c;
        }`,
    })
}

/** A slip of paper with a word that burns from below. */
export function slip(name: string, o: { camera: Parameters<typeof shader>[0]['camera']; word: string; burn: N; drop: N }) {
    return shader({
        name, shutter: 1 / 60, samples: { film: 16 }, camera: o.camera, exposure: 1.2, grain: 0.08, vignette: 0.4,
        uniforms: { burn: o.burn, drop: o.drop, FIRE: [1.0, 0.36, 0.09] } as never,
        textures: { word: letters(o.word, { font: HAND, size: 0.36 } as never) } as never,
        glsl: `
        vec3 bend(vec3 p) { p.z -= drop; p.y += 0.10 * sin(p.x * 1.6 + 0.6) + 0.06 * sin(p.z * 2.3 + time * 1.2); p.xz = turn(p.xz, 0.12 + 0.03 * sin(time * 1.1)); return p; }
        float front(vec2 p) { return p.y + 0.95 - burn * 2.2 + 0.28 * fbm(p * 1.8, 4) + 0.07 * noise(p * 9.0) - 0.10 * abs(p.x) ; }
        float map(vec3 p) {
            vec3 q = bend(p); float e = clamp(front(q.xz) * -2.0 + 0.4, 0.0, 1.0); q.y += 0.12 * e * e;
            return max(sdRoundBox(q, vec3(1.45, 0.006, 0.62), 0.004), -front(q.xz)) * 0.6;
        }
        vec3 light(Ray ray) {
            vec3 c = FIRE * (0.10 * exp(-4.0 * max(ray.direction.z + 0.32, 0.0)) + 0.012) * (0.8 + 0.3 * fbm(vec3(ray.direction.xz * 5.0, time * 0.8), 3));
            Hit hit = march(ray, 12.0, 140);
            if (hit.found) {
                vec3 q = bend(hit.p); float f = front(q.xz), char_ = smoothstep(0.42, 0.04, f + 0.10 * fbm(q.xz * 9.0, 3)), ink = smoothstep(0.012, -0.012, word(vec2(q.x, q.z) - vec2(0.0, -0.02)));
                vec3 paper = mix(vec3(0.80, 0.74, 0.62) * (0.94 + 0.10 * fbm(q.xz * 24.0, 3)), vec3(0.03, 0.03, 0.04), ink * 0.92);
                paper = mix(paper, vec3(0.20, 0.10, 0.04), smoothstep(0.75, 0.3, f)); paper = mix(paper, vec3(0.012, 0.010, 0.009), char_);
                vec3 n = hit.n * sign(dot(hit.n, -ray.direction));
                float under = max(dot(n, normalize(vec3(0.0, -0.5, -0.9))), 0.0), through = 0.35;
                c = paper * (vec3(0.11, 0.12, 0.12) * (0.4 + 0.6 * max(n.z + 0.4, 0.0)) + FIRE * (1.7 * under + through) * (0.85 + 0.15 * sin(time * 11.0)));
                c += heat(1500.0) * 9.0 * smoothstep(0.085, 0.0, f + 0.03 * noise(q.xz * 30.0)) * (0.7 + 0.5 * noise(vec3(q.xz * 6.0, time * 3.0)));
            }
            c += sparks(ray, hit.found ? hit.t : 12.0, vec3(0.0, 0.0, -1.0), 60, 1.5, 2.4) * 0.5;
            return c;
        }`,
    })
}

/** The list by the door: a slate in a frame of oak on the wet wall, with the racks of some guests in chalk. \`lines\` come one after the other. */
export function slate(name: string, o: { camera: Parameters<typeof shader>[0]['camera']; text: string; size: number; shown: N; exposure?: number }) {
    return shader({
        name, shutter: 1 / 60, samples: { film: 16 }, camera: o.camera, exposure: o.exposure ?? 1.5, grain: 0.08, vignette: 0.45,
        uniforms: { rainLight: [0.62, 0.70, 0.72], fireLight: [1.0, 0.36, 0.09], shown: o.shown, HALF: [1.95, 1.22] } as never,
        textures: { chalkP: picture(group(rect(1950, 1220, { fill: '#00000000', stroke: null }), text(o.text, { font: HAND, size: o.size * 500, leading: 1.95, align: 'left', anchor: 'left', color: '#ffffff' }).at(-900, 20)), { width: 3.9, texels: 3900 }) } as never,
        glsl: `
        // Less than 0 in the chalk.
        float chalk(vec2 p) { return 0.016 - 0.032 * chalkP(p).a; }
        float wallH(vec2 p) { vec2 u = vec2(p.x / 2.6 + 0.2, p.y / 1.3 + 0.35); u.x += 0.5 * mod(floor(u.y), 2.0); vec2 e = (0.5 - abs(fract(u) - 0.5)) * vec2(2.6, 1.3); return 0.05 * noise(p * 1.1 + 3.0) + 0.02 * noise(p * 4.0) - 0.10 * smoothstep(0.09, 0.0, min(e.x, e.y)); }
        vec2 map(vec3 p) {
            vec2 m = vec2((-p.y + 0.02 - wallH(p.xz)) * 0.8, 1.0); if (p.y < -0.45) return vec2(-p.y - 0.30, 1.0);
            vec3 q = p - vec3(0.0, -0.10, 0.0); q.xz = turn(q.xz, -0.018);
            float board = sdRoundBox(q, vec3(HALF.x, 0.018, HALF.y), 0.004); if (board < m.x) m = vec2(board, 2.0);
            vec2 f2 = abs(q.xz) - HALF; float rim = max(abs(max(f2.x, f2.y)) - 0.085, -10.0); rim = max(rim, abs(q.y + 0.012) - 0.052); rim = smax(max(abs(max(f2.x, f2.y) - 0.07) - 0.085, abs(q.y + 0.012) - 0.050), -1.0, 0.02) - 0.008 * noise(q * 6.0) * 0.3; if (rim < m.x) m = vec2(rim, 3.0);
            vec3 n0 = q - vec3(0.0, 0.02, HALF.y + 0.42); float nail = min(sdCapsule(n0, vec3(0.0, 0.1, 0.0), vec3(0.0, -0.10, 0.02), 0.022), sdCylinder((n0 - vec3(0.0, -0.11, 0.022)).xzy, 0.05, 0.012)); if (nail < m.x) m = vec2(nail, 4.0);
            vec3 r = q; r.x = abs(r.x); float cord = sdCapsule(r, vec3(0.0, -0.04, HALF.y + 0.44), vec3(0.75, -0.02, HALF.y + 0.10), 0.016 + 0.003 * sin((r.x * 2.0 + r.z) * 60.0)); if (cord < m.x) m = vec2(cord, 5.0);
            vec3 b = q - vec3(0.85, -0.10, -HALF.y - 0.01); b.xz = turn(b.xz, 0.1); float stub = sdCapsule(b, vec3(-0.16, 0.0, 0.0), vec3(0.14, 0.0, 0.0), 0.036); if (stub < m.x) m = vec2(stub, 6.0);
            return m;
        }
        ${METAL.split('Surface metalOf')[0]}
        vec3 light(Ray ray) {
            float t0 = max((-0.40 - ray.origin.y) / max(ray.direction.y, 0.02), 0.0);
            Hit hit = march(Ray(ray.origin + ray.direction * t0, ray.direction), 3.0, 80);
            vec3 c = vec3(0.002);
            if (hit.found) {
                hit.t += t0; vec3 q = hit.p - vec3(0.0, -0.10, 0.0); q.xz = turn(q.xz, -0.018); vec3 n = hit.n; Surface s; vec2 p = hit.p.xz;
                float wet = smoothstep(-0.15, 0.3, fbm(vec2(p.x * 1.1, p.y * 0.35) + 3.0, 5)), g = fbm(p * 4.0, 5);
                if (hit.id < 1.5) { s = surface(vec3(0.026, 0.027, 0.027) * (1.15 + 1.6 * g), mix(0.75, 0.16, wet), 0.0); n = bumped(n, hit.p, 22.0, 0.12 * (1.0 - 0.7 * wet)); }
                else if (hit.id < 2.5) {
                    vec2 u = q.xz; float grain = fbm(u * vec2(9.0, 22.0), 4), smear = smoothstep(-0.05, 0.45, fbm(vec2(u.x * 1.6 + 0.6 * u.y, u.y * 4.5) + 7.0, 5)), wipe = smoothstep(0.1, 0.5, fbm(turn(u, 0.5) * vec2(0.9, 5.0) + 2.0, 4));
                    s = surface(vec3(0.017, 0.019, 0.020) * (1.1 + 0.6 * grain) + vec3(0.020, 0.021, 0.021) * smear + vec3(0.035) * wipe * smear, 0.62, 0.0);
                    n = bumped(n, hit.p, 34.0, 0.05); n.z += 0.02 * grain;
                    // What was written before and wiped away.
                    float old = smoothstep(0.02, -0.02, chalk(vec2(u.x + 0.10, u.y - 0.21))) * smoothstep(0.05, 0.4, fbm(u * 3.0 + 1.0, 4) + 0.2); s.color += vec3(0.030) * old;
                    float line = clamp((0.92 - u.y) / 0.46, 0.0, 3.99), at = floor(line) + (u.x + HALF.x) / (2.0 * HALF.x);
                    float d = chalk(u) + 0.010 * fbm(u * 26.0, 3), dry = smoothstep(-0.42, 0.10, noise(u * vec2(48.0, 60.0)) + 0.5 * noise(u * 19.0));
                    float ink = smoothstep(0.010, -0.012, d) * mix(0.25, 1.0, dry) * step(at, shown);
                    s.color = mix(s.color, vec3(0.74, 0.75, 0.71), ink * 0.92); s.rough = mix(s.rough, 1.0, ink);
                    vec2 dr = u * 7.0, id = floor(dr), fr = fract(dr) - 0.5, j = hash2(id) - 0.5; float big = 0.06 + 0.16 * pow(hash(id + 7.0), 3.0), l = length(fr - j * 0.6) / big;
                    if (l < 1.0 && hash(id + 3.0) < 0.22 && ink < 0.3) { vec2 e2 = (fr - j * 0.6) / big; n = normalize(n + 1.4 * vec3(e2.x, 0.0, e2.y)); s.rough = 0.05; s.color *= 0.7; }
                } else if (hit.id < 3.5) { vec2 f2 = abs(q.xz) - HALF; bool up = f2.x > f2.y; vec2 u = up ? q.zx : q.xz; float g2 = fbm(vec2(u.x * 1.2, u.y * 24.0), 5), ring_ = sin((u.y * 26.0 + 2.2 * g2) * 3.0); s = surface(mix(vec3(0.045, 0.028, 0.016), vec3(0.135, 0.082, 0.045), smoothstep(-0.4, 0.5, g2 + 0.18 * ring_)), 0.50 + 0.2 * g2, 0.0); n = normalize(bumped(n, hit.p, 40.0, 0.05) + 0.12 * vec3(g2, 0.0, g2)); }
                else if (hit.id < 4.5) s = surface(vec3(0.22, 0.20, 0.19), 0.4, 1.0);
                else if (hit.id < 5.5) s = surface(vec3(0.22, 0.17, 0.11) * (0.8 + 0.4 * sin((abs(q.x) * 2.0 + q.z) * 60.0)), 0.9, 0.0);
                else s = surface(vec3(0.78, 0.77, 0.72), 0.95, 0.0);
                hit.n = n; vec3 v = -ray.direction, r = reflect(ray.direction, n); float open = occlusion(hit.p, n, 0.35), f = fresnel(max(dot(n, v), 0.0), 0.04);
                vec3 key = normalize(vec3(-0.86, -0.22, 0.46));
                c = room(r, s.rough) * (mix(vec3(0.04), s.color, s.metal) + f * (1.0 - s.rough) * 0.8) * open + s.color * (1.0 - s.metal) * rainLight * 0.13 * open;
                c += shade(s, hit, ray, key, rainLight * 2.3) * shadow(hit.p + n * 0.004, key, 1.2, 0.03, 26);
                // A little of the fire comes through the door, from the right.
                c += lamp(s, hit, ray, vec3(3.2, -1.1, -1.2), fireLight * 1.5, 5.0) * open;
            }
            return c;
        }`,
    })
}
