// A row of hung bells, seen from the front or from below. Each has a name, a fork, and its own swing.
import { letters, numbers, shader, type Vec3 } from 'vizmatic/stage'
import { ACROSS, BELL, fit, METAL, relief, STUDS } from './bell'
import { CAPITALS } from './type'

export type Hung = { swing?: number; lean?: number; shiver?: number; light?: number; hot?: number; on?: number }
export interface Peal {
    camera: Parameters<typeof shader>[0]['camera']
    words: readonly string[]
    state: (i: number, t: number) => Hung
    kv?: [Parameters<typeof relief>[0], Parameters<typeof relief>[0]]
    fork?: Parameters<typeof relief>[0]
    step?: number
    green?: number | ((t: number) => number)
    rain?: Vec3
    key?: Vec3 | ((t: number) => Vec3)
    dots?: number
    studs?: number
    exposure?: number
    samples?: number
    size?: number
    beam?: boolean
    /** two beams, one under the other, with half of the bells on each */
    two?: boolean
    /** the place that the words look at, x and y */
    face?: [number, number]
    extra?: number
    behind?: [number, number]
    shivers?: number | ((t: number) => number)
    after?: string
}
export function peal(name: string, o: Peal) {
    const n = o.words.length, step = o.step ?? 1.3, half = o.two ? n / 2 : n
    const cells = (t: number) => {
        const out = new Float32Array(n * 2 * 4)
        for (let i = 0; i < n; i++) { const s = o.state(i, t); out.set([s.swing ?? 0, s.lean ?? 0, s.shiver ?? 0, s.light ?? 1], i * 4); out.set([s.hot ?? 0, s.on ?? 1, 0, 0], (n + i) * 4) }
        return numbers(out, { size: [n, 2], channels: 4, smooth: false })
    }
    return shader({
        name, shutter: 1 / 60, samples: { film: o.samples ?? 16 }, camera: o.camera,
        uniforms: { rainLight: o.rain ?? [0.62, 0.70, 0.72], fireLight: [0, 0, 0], green: o.green ?? 0.85, toKey: o.key ?? [-0.6, -0.35, 0.72], behind: o.behind ?? [0.9, 0.30], deep: o.extra ?? 0.6, shivers: o.shivers ?? 0, dots: o.dots ?? 0.55, studs: o.studs ?? 0 } as never,
        textures: { cells, kv: relief(o.kv?.[0] ?? 'Hello'), ...(o.kv ? { kv2: relief(o.kv[1]) } : {}), ...Object.fromEntries(o.words.map((w, i) => [`w${i}`, letters(w, { font: CAPITALS, size: o.size ?? fit(w), tracking: 0.06, fat: 0.003, detail: 1024 })])) } as never,
        exposure: o.exposure ?? 1.3, grain: 0.08, vignette: 0.4,
        glsl: `${BELL}
        const float STEP = ${step.toFixed(3)}, N = ${n.toFixed(1)}, HALF = ${half.toFixed(1)};
        ${o.two ? 'float ROW = 0.0; vec3 lift2(vec3 p) { ROW = p.z < -0.52 ? 1.0 : 0.0; p.z += 2.45 * ROW; return p; }' : 'const float ROW = 0.0; vec3 lift2(vec3 p) { return p; }'}
        vec4 cellAt(float i, int row) { return i < 0.0 || i >= N ? vec4(0.0) : texelFetch(cells, ivec2(int(i), row), 0); }
        float wordAt(vec3 q, float i) {
            vec2 at = vec2(atan(q.x, -q.y), q.z - 0.62); ${o.face ? `at.x -= 0.85 * atan(float(${o.face[0].toFixed(2)}) - mod(i, HALF) * STEP, float(${(-o.face[1]).toFixed(2)}));` : ''}
            if (abs(at.x) > 1.4) return 1.0; at.x *= 0.285;
            ${o.words.map((_, i) => `if (abs(i - ${i.toFixed(1)}) < 0.5) return w${i}(at);`).join('\n            ')}
            return 1.0;
        }
        vec3 local(vec3 p, vec4 k) { p.z -= 1.22; p.yz = turn(p.yz, k.x); p.z += 1.22; return p; }
        vec2 map(vec3 p) {
            float z0 = p.z; p = lift2(p);
            float far2 = max(max(abs(p.y) - 1.05, ${o.two ? '-3.4 - z0' : '-0.95 - p.z'}), z0 - 1.95); if (far2 > 0.15) return vec2(far2, 0.0);
            float i = floor(p.x / STEP + 0.5), i0 = i; i = i < -0.5 || i > HALF - 0.5 ? -1.0 : i + HALF * ROW; vec4 k = cellAt(i, 0), k2 = cellAt(i, 1);
            vec3 c = vec3(p.x - i0 * STEP, p.yz), q = local(c, k);
            vec2 m = vec2(20.0, 0.0); float f;
            if (i > -0.5 && i < N - 0.5 && k2.y > 0.5) {
                m = vec2(bell(q, wordAt(q, i)) * 0.82, 1.0);
                f = fork(q.yxz, k.y, k.z * 0.05 * sin(time * 211.0 + i)); if (f < m.x) m = vec2(f, 2.0);
                f = min(sdRoundBox(q - vec3(0.0, 0.0, 1.27), vec3(0.10, 0.10, 0.075), 0.02), sdCylinder((q - vec3(0.0, 0.0, 1.22)).yzx, 0.034, 0.30)); if (f < m.x) m = vec2(f, 3.0);
            }
            ${o.beam === false ? '' : `f = sdRoundBox(vec3(abs(c.x) - STEP * 0.5, p.y, p.z - 1.30), vec3(0.09, 0.13, 0.20), 0.02); if (f < m.x) m = vec2(f, 4.0);
            f = sdRoundBox(p.yz - vec2(0.0, 1.62), vec2(0.17, 0.14), 0.02); if (f < m.x) m = vec2(f, 4.0);`}
            float past = max(-0.5 * STEP - p.x, p.x - (HALF - 0.5) * STEP);
            m.x = past > 0.0 ? min(m.x, past + 0.2) : min(m.x, max(STEP * 0.5 - abs(c.x), 0.0) + 0.12);
            ${o.two ? 'm.x = min(m.x, max(abs(z0 + 0.52) + 0.10, abs(p.y) - 0.6));' : ''}
            return m;
        }
        ${METAL}${STUDS}
        ${ACROSS}
        vec3 light(Ray ray) {
            Hit hit = march(ray, 30.0, 150);
            vec3 c = shaftWall(ray);
            if (hit.found) {
                vec3 lp = lift2(hit.p); float i = floor(lp.x / STEP + 0.5), i0 = i; i = i < -0.5 || i > HALF - 0.5 ? -1.0 : i + HALF * ROW; vec4 k = cellAt(i, 0), k2 = cellAt(i, 1);
                vec3 q = local(vec3(lp.x - i0 * STEP, lp.yz), k), n = hit.n, glow = vec3(0.0); float w = 1.0; Surface s;
                if (hit.id < 1.5) {
                    w = wordAt(q, i); s = metalOf(q, w, green, i * 1.7 + 1.0);
                    float th = atan(q.x, -q.y) / 6.2831853 + 0.5, v = (q.z - 0.20) / 0.70;
                    if (v > 0.0 && v < 1.0 && w > 0.012 && length(q.xy) > bellR(q.z) - 0.02) {
                        vec2 e = vec2(0.5 / 1024.0, 0.3 / 28.0), at = vec2(th, v); float h, hx, hy;
                        ${o.kv ? 'if (i > 0.5) { h = kv2(at); hx = kv2(at + vec2(e.x, 0.0)); hy = kv2(at + vec2(0.0, e.y)); } else' : ''} { h = kv(at + vec2(${o.kv ? '0.0' : 'i * 0.217'}, 0.0)); hx = kv(at + vec2(e.x + ${o.kv ? '0.0' : 'i * 0.217'}, 0.0)); hy = kv(at + vec2(${o.kv ? '0.0' : 'i * 0.217'}, e.y)); }
                        vec3 tx = normalize(cross(vec3(0.0, 0.0, 1.0), vec3(q.xy, 0.0)));
                        n = normalize(n - dots * (tx * (hx - h) + vec3(0.0, 0.0, 1.0) * (hy - h) * 0.5));
                        ${o.kv ? `if (studs > 0.0) {
                            // Each number is a pin, as on the drum of a music box: as high as the number is large.
                            vec2 g = vec2(th * 256.0, v * 112.0); ivec2 id = studAt(g); studded(i > 0.5 ? texelFetch(kv2, id, 0).x : texelFetch(kv, id, 0).x, fract(g) - 0.5, tx, hit.n, n, s);
                        }` : ''}
                    }
                    n = bumped(n, q, 60.0, (0.05 + 0.05 * (1.0 - s.metal)) * (1.0 - 0.8 * studs));
                    glow = glowOf(k2.x * (1.1 - 0.6 * q.z));
                } else if (hit.id < 2.5) s = surface(vec3(0.98, 0.88, 0.68), 0.34, 1.0);
                else if (hit.id < 3.5) s = surface(vec3(0.12, 0.118, 0.115), 0.40, 1.0);
                else { float g = fbm(vec3(hit.p.x * 0.7, hit.p.yz * 14.0), 4); float close = smoothstep(0.010, 0.003, footprint(hit.t)); s = surface(vec3(0.055, 0.045, 0.036) * (1.0 + 1.3 * g * close), 0.96, 0.0); n = bumped(n, hit.p, 18.0, 0.05 * close); }
                hit.n = n; vec3 v = -ray.direction, r = reflect(ray.direction, n);
                float open = occlusion(hit.p, n, 0.5), f = fresnel(max(dot(n, v), 0.0), 0.04), L = i > -0.5 && i < N - 0.5 ? k.w : 0.4;
                c = room(r, s.rough) * (mix(vec3(0.04), s.color, s.metal) + f * (1.0 - s.rough) * 0.6) * open * (0.3 + 0.7 * L);
                c += s.color * (1.0 - s.metal) * (room(n, 1.0) * 0.8 + rainLight * 0.05) * open * (0.3 + 0.7 * L);
                c += shade(s, hit, ray, toKey, rainLight * 1.6) * shadow(hit.p + n * 0.01, toKey, 4.0, 0.05, 36) * L;
                c += shade(s, hit, ray, normalize(vec3(0.85, 0.45, 0.35)), rainLight * 1.0 * open) * L;
                c += shade(s, hit, ray, normalize(vec3(0.1, -0.9, -0.5)), rainLight * 0.35 * open) * L;
                if (hit.id > 1.5 && hit.id < 2.5) c += (shade(s, hit, ray, normalize(vec3(-0.55, -0.75, -0.25)), rainLight * 1.5) + shade(s, hit, ray, normalize(vec3(0.5, -0.8, -0.1)), rainLight * 0.9)) * L + s.color * 0.02 * L;
                c += glow;
            }
            ${o.after ?? ''}
            return c;
        }`,
    })
}
