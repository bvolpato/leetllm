// The casting hall: a row of bells along x, a gutter of molten metal over them, and a river in front of them.
import { letters, numbers, shader, type Vec3 } from 'vizmatic/stage'
import { clamp } from '../../../kit'
import { BELL, fit, METAL, relief, STUDS } from './bell'
import { CAPITALS } from './type'

export const STEP = 1.25
/** What a bell is doing: how full its mould is (0 to 1.3), its heat, the stream that fills it, and how far it has melted. */
export type Cell = { level: number; hot: number; pour: number; melt: number; swing?: number }
export const NONE: Cell = { level: -0.4, hot: 0, pour: 0, melt: 0 }, COLD: Cell = { level: 2, hot: 0, pour: 0, melt: 0 }

/** One round of the machine that keeps nothing: all bells are cast, one after the other, and then they melt. */
export interface Round { at: number; step: number; n: number; melt: number; fall?: number; fill?: number; cool?: number }
export function casting(rounds: readonly Round[]) {
    return (i: number, t: number): Cell => {
        let cell = NONE
        for (const r of rounds) {
            const at = r.at + i * r.step, fill = r.fill ?? 0.42, fall = r.fall ?? 0.8
            if (t < r.at || i >= r.n) continue
            if (t >= r.melt + fall) { cell = NONE; continue }
            if (t >= r.melt) { const u = clamp((t - r.melt) / fall); cell = { level: u < 0.12 ? 1.5 - u * 2 : 1.25 * Math.pow(1 - u, 0.8) - 0.05, hot: 1, pour: 0, melt: Math.min(1, u * 3) }; continue }
            if (t < at) { cell = NONE; continue }
            const u = clamp((t - at) / fill), hot = u < 1 ? 1 : 0.18 + 0.68 * Math.exp(-(t - at - fill) / (r.cool ?? 1.5)) + 0.14 * Math.exp(-(t - at - fill) / 0.15)
            cell = { level: u < 1 ? 0.02 + 1.2 * u : 2, hot, pour: u < 1 ? 1 : Math.max(0, 1 - (t - at - fill) / 0.12), melt: 0 }
        }
        return cell
    }
}

export interface Row {
    camera: Parameters<typeof shader>[0]['camera']
    cells: (i: number, t: number) => Cell
    count: number
    words: readonly string[]
    /** the cell of the first word */
    from?: number
    kv?: Parameters<typeof relief>[0]
    rain?: Vec3 | ((t: number) => Vec3)
    fire?: number | ((t: number) => number)
    river?: number | ((t: number) => number)
    gutter?: number | ((t: number) => number)
    lampAt?: (t: number) => Vec3
    key?: number | ((t: number) => number)
    lampPower?: number | ((t: number) => number)
    green?: number | ((t: number) => number)
    exposure?: number | ((t: number) => number)
    samples?: number
    shutter?: number
    /** 1 draws the bells out to one band along the row, for a camera that is too fast for single bells */
    smear?: number | ((t: number) => number)
    mirror?: boolean
    /** the places of the words, for words that are not side by side */
    places?: readonly number[]
    /** another place that the words look at, for the bells before `split` */
    face2?: [number, number]
    split?: number
    /** the pins of the bell at 0 */
    pins?: boolean
    /** the bells that were kept hang over the row */
    hung?: boolean
    /** one bell alone: its place, and how far the chain has it. The other side of the hall stays empty. */
    solo?: number
    soloLift?: number | ((t: number) => number)
    /** how far the metal in the gutter has come, from the far end */
    front?: number | ((t: number) => number)
    /** the place that the words look at, x and y */
    face?: [number, number]
    size?: number
    after?: string
    uniforms?: Record<string, unknown>
}
export function row(name: string, o: Row) {
    const W = 128, words = o.words.slice(0, 11)
    const cells = (t: number) => {
        const out = new Float32Array(W * 4)
        for (let i = 0; i < W; i++) { const c = i < o.count ? o.cells(i, t) : NONE; out.set([c.level, c.hot, c.pour, c.melt], i * 4) }
        return numbers(out, { size: [W, 1], channels: 4, smooth: false })
    }
    return shader({
        name, shutter: o.shutter ?? 1 / 60, samples: { film: o.samples ?? 16 }, camera: o.camera,
        uniforms: {
            rainLight: o.rain ?? [0.10, 0.115, 0.12], fireLight: [0, 0, 0], fire: o.fire ?? 1, river: o.river ?? 1, gutter: o.gutter ?? 1,
            lampAt: o.lampAt ?? [0, -50, 2], lampPower: o.lampPower ?? 0, keyPower: o.key ?? 0, green: o.green ?? 0, solo: o.solo ?? -1, soloLift: o.soloLift ?? 0, front: o.front ?? -1000, smear: o.smear ?? 0, ...o.uniforms,
        } as never,
        textures: { cells, kv: relief(o.kv ?? 'Hello'), ...Object.fromEntries(words.map((w, i) => [`w${i}`, letters(w, { font: CAPITALS, size: o.size ?? fit(w, 0.47), tracking: 0.06, fat: 0.003 })])) } as never,
        exposure: o.exposure ?? 1.2, grain: 0.08, vignette: 0.35,
        glsl: `${BELL}
        float SIDE = 1.0;
        vec4 cellAt(float i) { return (solo > -0.5 && SIDE < 0.0) || i < 0.0 || i > ${(W - 1).toFixed(1)} ? vec4(-0.4, 0.0, 0.0, 0.0) : texelFetch(cells, ivec2(int(i), 0), 0); }
        ${o.mirror ? 'vec3 fold(vec3 p) { SIDE = 1.0; if (p.y < -2.3) { p.y = -4.6 - p.y; SIDE = -1.0; } return p; }' : 'vec3 fold(vec3 p) { return p; }'}
        float wordAt(vec3 q, float i) {
            vec2 at = vec2(atan(q.x, -q.y), q.z - 0.62); ${o.face ? `at.x -= 0.85 * ${o.face2 ? `(i < ${(o.split ?? 50).toFixed(1)} ? atan(float(${o.face2[0].toFixed(2)}) - i * ${STEP}, float(${(-o.face2[1]).toFixed(2)})) : atan(float(${o.face[0].toFixed(2)}) - i * ${STEP}, float(${(-o.face[1]).toFixed(2)})))` : `atan(float(${o.face[0].toFixed(2)}) - i * ${STEP}, float(${(-o.face[1]).toFixed(2)}))`};` : ''}
            if (abs(at.x) > 1.4) return 1.0; at.x *= 0.285 * SIDE;
            ${words.map((_, i) => `if (abs(i - ${(o.places?.[i] ?? (o.from ?? 0) + i).toFixed(1)}) < 0.5) return w${i}(at);`).join('\n            ')}
            return 1.0;
        }
        float bed(vec3 p, float rr, float open) {
            // Black earth, pressed, with the trench of the river in front.
            float g = p.z + 0.16 - 0.05 * fbm(p.xy * 1.4, 4) - 0.012 * fbm(p.xy * 9.0, 3);
            // A rim of burnt clay for each bell, and its mould, when it is open.
            g -= 0.055 * smoothstep(0.085, 0.03, abs(rr - 0.575));
            if (open > 0.5) g = max(g, -max(rr - 0.49 + 0.06 * smoothstep(-0.1, -0.6, p.z), -0.75 - p.z));
            return max(g, -sdRoundBox(p.yz - vec2(-1.02, -0.05), vec2(0.36, 0.34), 0.12)) * 0.7;
        }
        vec2 map(vec3 p) {
            p = fold(p);
            float i = floor(p.x / ${STEP} + 0.5); vec3 q = vec3(p.x - i * ${STEP}, p.yz);
            vec4 k = cellAt(i); float lf = abs(i - solo) < 0.5 && SIDE > 0.0 ? soloLift : 0.0;
            q.x *= 1.0 - smear; vec2 m = vec2(bed(p, length(q.xy), i > -0.5 && (k.x < -0.3 || lf > 0.12) ? 1.0 : 0.0), 5.0); q.z -= lf; q.y += 0.88 * smoothstep(0.0, 0.62, lf);
            float f = max(abs(p.y - 2.6) - 0.1, -10.0); f = 2.5 - p.y; if (f < m.x) m = vec2(f, 7.0);
            // The gutter: a trough of iron with fire in it.
            vec3 gq = p - vec3(0.0, 0.0, 1.86); float tr = max(sdRoundBox(gq.yz, vec2(0.17, 0.12), 0.03), -sdRoundBox(gq.yz - vec2(-0.04, 0.10), vec2(0.16, 0.13), 0.03)); tr = min(tr, sdBox(gq.yz - vec2(-0.15, -0.06), vec2(0.02, 0.07)) - 0.01); if (tr < m.x) m = vec2(tr, 3.0);
            f = sdBox(vec3(0.625 - abs(q.x), gq.y - 0.16, gq.z - 0.30), vec3(0.028, 0.028, 0.45)) - 0.006 + 2.0 * smear; if (f < m.x) m = vec2(f, 3.0);
            if (gutter > 0.01 && p.x > front && (solo < -0.5 || SIDE > 0.0)) { f = sdBox(gq.yz - vec2(-0.02, 0.0 + 0.016 * noise(vec2(p.x * 2.0 - time * 3.0, 0.0))), vec2(0.13, 0.055)) - 0.012; if (f < m.x) m = vec2(f, 6.0); }
            if (river > 0.01) { f = p.z + 0.24 + 0.02 * noise(vec2(p.x * 2.0 - time * 3.0, p.y * 5.0)); f = max(f * 0.7, abs(p.y + 1.02) - 0.40); if (f < m.x) m = vec2(f, 8.0); }
            if (k.x > -0.3) {
                vec3 u = q; float th = atan(u.x, u.y);
                if (k.w > 0.0) { u.xy *= 1.0 + k.w * (0.10 * noise(q * 2.6 + vec3(i, 0.0, time * 1.7)) + 0.16 * smoothstep(0.4, 0.0, q.z)); u.z += k.w * 0.12 * noise(q.xy * 3.0 + time); }
                f = bell(u, smear > 0.02 ? 1.0 : wordAt(q, i)) * 0.82;
                if (k.x < 1.4) f = smax(f, (q.z - k.x - 0.012 * sin(time * 9.0 + th * 3.0) - k.w * 0.16 * (noise(vec3(q.xy * 4.0, time * 0.8 + i)) - 0.2)) * 0.8, 0.02);
                if (f < m.x) m = vec2(f, 1.0);
                if (k.w > 0.01) { float a = length(vec2(q.x, max(abs(q.y + 0.5) - 0.5, 0.0))) - 0.15 * smoothstep(0.0, 0.2, k.w); a += 0.05 * noise(vec3(q.xy * 5.0, i + time)); f = smin(smax(a * 0.6, abs(p.z + 0.13) - 0.07, 0.09), m.x, 0.10); if (f < m.x) m = vec2(f, 1.0); }
            }
            if (lf > 0.001) { f = chain(q, 1.14); if (f < m.x) m = vec2(f, 3.0); }
            ${o.hung ? 'if (i > -0.5 && i < 107.5 && !(abs(i - solo) < 0.5 && SIDE > 0.0)) { vec3 h = vec3(q.x, p.y, p.z - 2.60 - 0.12 * hash(i * 3.1 + SIDE)); f = bell(h, 1.0) * 0.82; if (f < m.x) m = vec2(f, 9.0); f = chain(h, 1.14); if (f < m.x) m = vec2(f, 3.0); }' : ''}
            // The stream that fills the mould.
            if (k.z > 0.01) { float fallen = clamp((1.86 - p.z) / 1.9, 0.0, 1.0); f = length(q.xy + (0.0015 + 0.004 * fallen) * vec2(noise(vec2(p.z * 7.0 + time * 14.0, i)), noise(vec2(p.z * 6.0 + time * 13.0, i + 5.0)))) - k.z * (0.030 - 0.013 * sqrt(fallen) + 0.0035 * noise(vec2(p.z * 11.0 + time * 19.0, i))); f = max(f * 0.7, max(min(k.x, 1.1) - p.z - 0.02, p.z - 1.86)); if (f < m.x) m = vec2(f, 6.0); }
            m.x = min(m.x, max(0.625 - abs(q.x), 0.0) + 0.10 + 0.4 * smear);
            return m;
        }
        ${METAL}
        ${STUDS}
        const vec3 FIRE = vec3(1.0, 0.36, 0.09);
        // Light of the hot things near a place.
        vec3 fires(vec3 p, vec3 n) {
            ${o.mirror ? 'SIDE = 1.0; if (solo < -0.5 && p.y < -2.3) { p.y = -4.6 - p.y; n.y = -n.y; SIDE = -1.0; }' : ''}
            vec3 c = vec3(0.0); float i = floor(p.x / ${STEP} + 0.5);
            for (float d = -3.0; d < 3.5; d += 1.0) {
                vec4 k = cellAt(i + d); if (k.x < -0.3) continue;
                float w = max(k.y * k.y, k.w) * clamp(k.x, 0.1, 1.0);
                vec3 at = vec3((i + d) * ${STEP}, -0.05, 0.4) - p; float l2 = dot(at, at);
                c += FIRE * w * 2.6 * max(0.25 + 0.75 * dot(n, at / sqrt(l2 + 0.01)), 0.0) / (0.25 + l2);
            }
            vec3 r = vec3(0.0, -1.02 - p.y, -0.15 - p.z); float l2 = dot(r, r);
            c += FIRE * river * 2.4 * max(0.2 + 0.8 * dot(n, r / sqrt(l2 + 0.01)), 0.0) / (0.15 + l2);
            r = vec3(0.0, -0.1 - p.y, 1.95 - p.z); l2 = dot(r, r);
            c += FIRE * gutter * 2.0 * smoothstep(front - 0.8, front + 0.8, p.x) * (solo < -0.5 || SIDE > 0.0 ? 1.0 : 0.0) * max(0.15 + 0.85 * dot(n, r / sqrt(l2 + 0.01)), 0.0) / (0.2 + l2);
            return c * fire;
        }
        vec3 molten(vec3 p, float run) {
            vec2 u = vec2(p.x * 1.5 - time * run, p.y * 4.5); float n = fbm(u + 0.6 * vec2(fbm(u * 0.7, 3), fbm(u * 0.7 + 4.0, 3)), 5), skin = smoothstep(-0.10, 0.16, n), crack = smoothstep(0.05, 0.0, abs(n - 0.06));
            return glowOf(mix(1.0, 0.40, skin * (1.0 - 0.7 * crack)) - 0.22 * smoothstep(0.22, 0.40, abs(p.y + 1.02)) * step(p.z, 0.5));
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 60.0, 170);
            vec3 c = FIRE * 0.030 * fire * (0.4 + river) + rainLight * 0.05;
            if (hit.found) {
                float i = floor(hit.p.x / ${STEP} + 0.5); vec3 fp = fold(hit.p), q = vec3(fp.x - i * ${STEP}, fp.yz), n = hit.n, glow = vec3(0.0); vec4 k = cellAt(i); q.x *= 1.0 - smear; if (abs(i - solo) < 0.5 && SIDE > 0.0) { q.z -= soloLift; q.y += 0.88 * smoothstep(0.0, 0.62, soloLift); }
                float w = 1.0; Surface s;
                if (hit.id < 1.5) {
                    w = smear > 0.02 ? 1.0 : wordAt(q, i);
                    s = metalOf(q, w, green, i * 1.7 * (1.0 - step(0.5, smear)));
                    float th = atan(q.x, -q.y) / 6.2831853 + 0.5 + i * 0.217, v = (q.z - 0.20) / 0.70;
                    if (hit.t < 9.0 && v > 0.0 && v < 1.0 && w > 0.012 && length(q.xy) > bellR(q.z) - 0.02) {
                        vec2 e = vec2(0.5 / 1024.0, 0.3 / 28.0); float h = kv(vec2(th, v));
                        vec3 tx = normalize(cross(vec3(0.0, 0.0, 1.0), vec3(q.xy, 0.0)));
                        n = normalize(n - 0.5 * smoothstep(9.0, 4.0, hit.t) * (tx * (kv(vec2(th + e.x, v)) - h) + vec3(0.0, 0.0, 1.0) * (kv(vec2(th, v + e.y)) - h) * 0.5));
                    }
                    ${o.pins ? 'if (i < 0.5 && i > -0.5 && v > 0.0 && v < 1.0 && w > 0.012 && length(q.xy) > bellR(q.z) - 0.02) { vec2 g = vec2(fract(th) * 256.0, v * 112.0); vec3 tx = normalize(cross(vec3(0.0, 0.0, 1.0), vec3(q.xy, 0.0))); studded(texelFetch(kv, studAt(g), 0).x, fract(g) - 0.5, tx, hit.n, n, s); } else' : ''} n = bumped(n, q, 60.0, 0.05);
                    float skin = smoothstep(-0.22, 0.22, fbm(q * 4.6 + i * 3.7, 5) + 0.35 * fbm(q * 21.0, 3));
                    skin = mix(skin, 1.0, 0.65 * smoothstep(0.15, 0.09, abs(q.z - 0.62)));
                    float T = k.y * (1.16 - 0.42 * k.y * 0.0 - 0.80 * q.z * (1.3 - k.y) + 0.30 * fbm(q * 1.9 + i, 3)) * mix(0.36, 1.0, max(skin, smoothstep(0.92, 1.0, k.y)));
                    if (k.x < 1.4) T = max(T, exp(-max(k.x - q.z, 0.0) * 5.0) * max(k.z, k.w));
                    T = clamp(max(T, k.w * 1.0), 0.0, 1.12);
                    s.color = mix(s.color, s.color * 0.35, smoothstep(0.1, 0.5, k.y)); s.rough = mix(s.rough, 0.7, smoothstep(0.1, 0.6, k.y));
                    float floe = fbm(vec3(q.xy * 3.2, q.z * 2.2 + time * 1.4 * k.w) + i + 0.5 * noise(q * 5.0), 4); float scum = fbm(vec3(q.xy * 7.5, q.z * 5.0 + time * 1.6 * k.w) + i * 3.0, 4); T -= 0.40 * smoothstep(0.7, 0.98, T) * smoothstep(-0.10, 0.26, 0.55 * floe + 0.75 * scum) * (1.0 - 0.55 * smoothstep(0.05, 0.0, abs(scum - 0.08)));
                    glow = glowOf(T) * mix(0.55, 1.0, smoothstep(0.05, 0.75, dot(hit.n, -ray.direction))) * (1.0 - 0.80 * smoothstep(0.006, -0.004, w) * (1.0 - k.w));
                } else if (hit.id < 3.5) s = surface(vec3(0.10, 0.095, 0.09) * (1.0 + fbm(hit.p * 7.0)), 0.42, 1.0);
                else if (hit.id < 5.5) { float g = fbm(hit.p.xy * 5.0, 5); s = surface(vec3(0.020, 0.018, 0.016) * (1.1 + 1.6 * g), 0.55 - 0.25 * g, 0.0); n = normalize(n + 0.5 * vec3(fbm(hit.p.xy * 11.0, 3), fbm(hit.p.xy * 11.0 + 5.0, 3), 0.0)); }
                else if (hit.id < 6.5) { s = surface(vec3(0.1), 0.5); glow = hit.p.z > 1.70 ? molten(hit.p, 1.4) * 1.3 * min(gutter, 1.0) : glowOf(1.06) * 1.1; }
                else if (hit.id < 7.5) {
                    vec2 u = vec2(hit.p.x / 1.5, hit.p.z / 0.72); u.x += 0.5 * mod(floor(u.y), 2.0);
                    vec2 f = abs(fract(u) - 0.5) * vec2(1.5, 0.72), e = vec2(0.75, 0.36) - f; float joint = smoothstep(0.05, 0.0, min(e.x, e.y));
                    float g = fbm(hit.p * 2.2 + hash(floor(u)) * 9.0, 4);
                    float soot = smoothstep(-0.3, 0.35, fbm(vec2(hit.p.x * 0.35, hit.p.z * 0.6) + 3.0, 4) - 0.20 * (hit.p.z - 1.4)), runs = smoothstep(0.0, 0.4, fbm(vec2(hit.p.x * 3.0, hit.p.z * 0.35), 4));
                    s = surface(vec3(0.030, 0.029, 0.028) * (1.0 + 1.7 * g) * (1.0 - 0.7 * joint) * mix(0.28, 1.1, soot), mix(0.62, 0.22, runs), 0.0);
                    n = normalize(n + 0.35 * vec3(fbm(hit.p * 3.0 + 7.0, 4), 0.0, fbm(hit.p * 3.0, 4)) + 0.5 * joint * vec3(0.0, 0.0, sign(fract(u.y) - 0.5)));
                    vec2 sl = vec2(mod(hit.p.x + 2.0, 6.0) - 3.0, hit.p.z - 3.6); float slit = smoothstep(0.20, 0.17, abs(sl.x)) * smoothstep(1.2, 1.15, abs(sl.y)); glow += rainLight * 1.1 * slit * (0.3 + 0.7 * smoothstep(0.3, 0.7, fract(sl.y * 2.4))); s.color *= 1.0 - slit;
                } else if (hit.id < 8.5) { s = surface(vec3(0.1), 0.5); glow = molten(hit.p, 2.6) * river * 1.5; }
                else { vec3 h = vec3(q.x, fp.y, fp.z - 2.60 - 0.12 * hash(i * 3.1 + SIDE)); s = metalOf(h, 1.0, 0.92, i * 1.3 + SIDE); n = bumped(n, h, 60.0, 0.08); }
                hit.n = n; vec3 v = -ray.direction, r = reflect(ray.direction, n);
                float open = occlusion(hit.p, n, 0.5), f = fresnel(max(dot(n, v), 0.0), 0.04);
                vec3 fd = fires(hit.p, n), fr = fires(hit.p + r * 0.3, r);
                vec3 f0 = mix(vec3(0.04), s.color, s.metal) + f * (1.0 - s.rough) * 0.5;
                c = room(r, s.rough) * f0 * open + fr * f0 * 0.22 * open;
                c += s.color * (1.0 - s.metal * 0.7) * (fd + rainLight * (0.10 + 0.25 * max(n.z, 0.0))) * open;
                if (lampPower > 0.0) c += lamp(s, hit, ray, lampAt, heat(3400.0) * lampPower, 6.0) * open;
                if (keyPower > 0.0) { vec3 kd = normalize(vec3(-0.45, -0.62, 0.64)); c += shade(s, hit, ray, kd, rainLight * keyPower) * (dot(n, kd) > 0.0 ? shadow(hit.p + n * 0.01, kd, 2.5, 0.06, 22) : 0.0); }
                c += glow;
                float smoke = 1.0 - exp(-hit.t * 0.022 - max(hit.t - 10.0, 0.0) * 0.05); c = mix(c, FIRE * 0.030 * fire * (0.4 + river) + rainLight * 0.05, smoke);
            }
            ${o.after ?? ''}
            return c;
        }`,
    })
}
