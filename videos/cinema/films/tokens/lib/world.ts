// The look of the film: white porcelain, cobalt, graphite and plaster in a room with a window. It draws what pack.ts makes of the state.
import { Node, letters, numbers, parseSvgPath, picture, rect, shader } from 'vizmatic/stage'
import { HUMAN, SHAPE } from './data'
import { C, CELL, GH, GW, HERE, MOST, S, TEXELS, X0, Y0, pack, wordsOf, type Packed, type Shapes } from './pack'
import { leaves } from './porcelain'
import type { State } from './state'
import { E, FACE, TRACK, lazy } from './things'
import { T } from './times'

type V3 = [number, number, number]
/** The day goes through the film: one studio by one window. Question 1 has cool morning light, question 2 noon, question 3 late gold light, and the answer is at dusk, by a lamp. */
interface Look { at: number; sun: V3; light: V3; sky: V3; room: V3; lamp: V3; pane: V3; full: number; glow?: number; way?: number }
const R2 = T.test.all + 1.84
const DAY: Look[] = [
    { at: 0, sun: [0.74, 0.34, 0.40], light: [5.6, 3.9, 2.35], sky: [0.11, 0.15, 0.25], room: [0.50, 0.47, 0.50], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0 },
    { at: T.hook.b2, sun: [0.62, 0.22, 0.52], light: [5.2, 4.1, 2.9], sky: [0.14, 0.19, 0.29], room: [0.60, 0.58, 0.60], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0 },
    { at: T.cut.start, sun: [-0.46, -0.30, 0.82], light: [4.9, 4.75, 4.45], sky: [0.22, 0.28, 0.38], room: [0.95, 0.94, 0.94], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0.15 },
    { at: T.number.b3 + 0.9, sun: [-0.80, 0.28, 0.42], light: [0.10, 0.12, 0.17], sky: [0.028, 0.040, 0.078], room: [0.095, 0.112, 0.17], lamp: [0.20, 0.22, 0.27], pane: [0, 0, 0], full: 0, glow: 2.6 },
    { at: T.out.b3, sun: [-0.80, 0.28, 0.42], light: [0.14, 0.15, 0.20], sky: [0.030, 0.042, 0.08], room: [0.105, 0.122, 0.175], lamp: [0.22, 0.235, 0.28], pane: [0, 0, 0], full: 0, glow: 2.6 },
    { at: T.test.start + 0.5, sun: [-0.66, -0.30, 0.68], light: [3.9, 3.95, 4.0], sky: [0.21, 0.28, 0.40], room: [0.80, 0.83, 0.90], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0, glow: 1 },
    { at: R2, sun: [-0.50, -0.36, 0.80], light: [5.4, 5.15, 4.6], sky: [0.28, 0.33, 0.39], room: [1.05, 1.02, 0.97], lamp: [0, 0, 0], pane: [0, 0, 0], full: 1, way: 0.7 },
    { at: T.why.start + 1.6, sun: [-0.58, -0.30, 0.74], light: [4.7, 4.5, 4.1], sky: [0.23, 0.28, 0.37], room: [0.90, 0.89, 0.90], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0 },
    { at: T.bpe.start, sun: [-0.66, -0.20, 0.66], light: [5.1, 4.45, 3.55], sky: [0.18, 0.22, 0.30], room: [0.84, 0.76, 0.68], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0.2 },
    { at: T.bpe.b7, sun: [-0.36, -0.22, 0.76], light: [5.0, 4.4, 3.55], sky: [0.18, 0.22, 0.30], room: [0.84, 0.76, 0.68], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0.2 },
    { at: T.bpe.b11, sun: [0.52, -0.26, 0.72], light: [4.9, 4.15, 3.1], sky: [0.19, 0.23, 0.33], room: [0.84, 0.76, 0.70], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0.2 },
    { at: T.care.start, sun: [0.76, -0.22, 0.56], light: [5.1, 3.9, 2.45], sky: [0.23, 0.28, 0.43], room: [1.0, 0.93, 0.90], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0 },
    { at: T.care.b2, sun: [0.83, -0.18, 0.48], light: [5.2, 3.65, 2.1], sky: [0.23, 0.27, 0.44], room: [0.97, 0.89, 0.88], lamp: [0, 0, 0], pane: [0, 0, 0], full: 0 },
    { at: T.recap.start, sun: [0.88, -0.14, 0.38], light: [0.9, 0.45, 0.22], sky: [0.15, 0.21, 0.41], room: [0.38, 0.45, 0.70], lamp: [3.5, 2.45, 1.5], pane: [0.13, 0.22, 0.46], full: 0 },
    { at: T.recap.b1, sun: [0.88, -0.14, 0.38], light: [0, 0, 0], sky: [0.11, 0.17, 0.38], room: [0.29, 0.36, 0.63], lamp: [4.0, 2.75, 1.6], pane: [0.15, 0.26, 0.56], full: 0 },
    { at: T.recap.b2, sun: [0.88, -0.14, 0.38], light: [0, 0, 0], sky: [0.09, 0.14, 0.36], room: [0.24, 0.31, 0.58], lamp: [4.3, 2.9, 1.62], pane: [0.17, 0.30, 0.66], full: 0 },
]
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
let dayAt = NaN, dayIs: Look = DAY[0]!
export function day(t: number): Look {
    if (t === dayAt) return dayIs
    let v = DAY[0]!
    for (const d of DAY.slice(1)) { const w = d.way ?? 2.4, x = Math.max(0, Math.min(1, (t - d.at + (d.way ? 0 : 1.2)) / w)), u = x * x * (3 - 2 * x); if (u > 0) v = { at: d.at, sun: mix3(v.sun, d.sun, u), light: mix3(v.light, d.light, u), sky: mix3(v.sky, d.sky, u), room: mix3(v.room, d.room, u), lamp: mix3(v.lamp, d.lamp, u), pane: mix3(v.pane, d.pane, u), full: v.full + (d.full - v.full) * u, glow: (v.glow ?? 1) + ((d.glow ?? 1) - (v.glow ?? 1)) * u } }
    const l = Math.hypot(...v.sun)
    dayAt = t
    return dayIs = { ...v, sun: [v.sun[0] / l, v.sun[1] / l, v.sun[2] / l] }
}
/** The camera never stands: it goes around its subject, 2 to 3 degrees, and a little nearer. */
export function eyeOf(t: number, s: State): { eye: V3; target: V3; lens: number } {
    const v = s.view, D = v.dist, yaw = 0.013 * Math.sin(t * 0.43 + 0.6) + 0.006 * Math.sin(t * 0.97 + 2), el = v.el + 0.022 * Math.sin(t * 0.36 + 2.2) + 0.007 * Math.sin(t * 0.83), near = 0.955 + 0.010 * Math.sin(t * 0.31 + 1), calm = 1 / Math.max(1, v.k)
    const x = s.place * 19.6 + s.pan * 0.01 + v.x * 0.01 + 0.05 * Math.sin(t * 0.5) * calm, y = -v.y * 0.01 / S + 0.04 * Math.sin(t * 0.41 + 1) * calm + 0.34 * calm
    return { eye: [x + D * Math.sin(yaw) * Math.cos(el), y - D * Math.cos(yaw) * Math.cos(el), D * Math.sin(el)], target: [x, y, 0], lens: D * 100 * v.k * near }
}

export interface WorldOptions { state: (t: number) => State; from: number; to: number; name: string; samples?: number; sparks?: { x: number; y: number; at: number; place: number }[]; page?: readonly string[]; shan?: boolean; aperture?: (t: number) => number; look?: (t: number) => Look }

const shapeList = [SHAPE.kon, ...SHAPE.lines]
const shapes: Shapes = { index: (d) => shapeList.findIndex((x) => x.path === d) }
void HUMAN
/** The Shan words and lines on one sheet: each in a row of its own, its base line 0.3 under the middle of the row. One unit is one em. */
const shanSheet = () => { const g = new Node(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.add(rect(2, 2, { fill: '#000000', stroke: null }).at(sx * 1799, sy * 549)); return picture(g.add(...shapeList.map((x, i) => new Node(parseSvgPath(x.path)).fill('#000000').set('sx', 100 / SHAPE.em).set('sy', 100 / SHAPE.em).at(-x.width / SHAPE.em * 50, -((2 - i) * 2.2 - 0.3) * 100))), { width: 36, texels: 4096 }) }

export function world(o: WorldOptions): Node {
    const words = lazy(() => wordsOf(o.state, o.from, o.to, o.page, o.shan ? shapes : undefined))
    let last = NaN, done: Packed | null = null, lastState = NaN, st: State | null = null
    const stateAt = (t: number): State => { if (t !== lastState || !st) { st = o.state(t); lastState = t } return st }
    const at = (t: number): Packed => { if (t !== last || !done) { done = pack(stateAt(t), words(), o.shan ? shapes : undefined); last = t } return done }
    const sheet = (w: 400 | 600 | 700 | 800) => { const l = words().lists[w]; return letters(l.length ? l : ['-'], { font: FACE, weight: w === 800 || w === 400 ? 700 : w, size: 1, detail: 4096, ...(w === 800 ? { tracking: TRACK } : {}) }) }
    const look = o.look ?? day
    // Sparks and dust where two tokens fuse.
    const EACH = 34, sparks = o.sparks ?? [], rnd = (n: number) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q) }
    const age = (t: number, k: number) => (t - sparks[Math.floor(k / EACH)]!.at) / (0.5 + 1.1 * rnd(k * 3.7))
    const points = sparks.length === 0 ? {} : { points: { dust: {
        at: (t: number) => Float32Array.from({ length: sparks.length * EACH * 3 }, (_, i) => {
            const k = Math.floor(i / 3), c = i % 3, e = sparks[Math.floor(k / EACH)]!, u = age(t, k), s = Math.max(0, t - e.at)
            if (u < 0 || u > 1) return c === 2 ? -50 : 0
            const an = rnd(k) * 6.283, v = 0.3 + 1.2 * rnd(k + 0.5), out = v * (1 - Math.exp(-s * 2.6)) / 1.4
            return c === 0 ? e.place * 19.6 + e.x * 0.01 + Math.cos(an) * out : c === 1 ? -e.y * 0.01 / S + Math.sin(an) * out * 0.6 : 0.75 + (0.6 + 1.7 * rnd(k + 0.9)) * (1 - Math.exp(-s * 2)) - 0.35 * s * s
        }),
        color: (t: number) => Float32Array.from({ length: sparks.length * EACH * 3 }, (_, i) => { const k = Math.floor(i / 3), u = age(t, k), f = u < 0 || u > 1 ? 0 : (1 - u) ** 1.4 * (0.5 + rnd(k + 0.2)); return f * [1, 0.46, 0.10][i % 3]! * 18 }),
        size: 0.022, reach: 0.6,
    } } }
    return shader({
        ...points,
        name: o.name, samples: { film: o.samples ?? 20, most: (o.samples ?? 20) * 2 }, mostLight: 2.6, exposure: 0.74, vignette: 0.16, grain: 0.025, glare: 0.04, shutter: 1 / 80,
        camera: (t) => { const s = stateAt(t), e = eyeOf(t, s); return { ...e, focus: [e.target[0], e.target[1], 0.4] as V3, aperture: (o.aperture?.(t) ?? 0.42) * s.view.open * Math.min(1, s.view.dist / 70) / Math.max(1, s.view.k) } },
        uniforms: { top: (t) => at(t).top, toSun: (t) => look(t).sun, SUN: (t) => look(t).light, SKY: (t) => look(t).sky, ROOM: (t) => look(t).room, LAMP: (t) => look(t).lamp, PANE: (t) => look(t).pane, FULL: (t) => look(t).full, GLOW: (t) => look(t).glow ?? 1, WALL: (t) => { const u = Math.max(0, Math.min(1, (E - stateAt(t).view.el) / 0.2)); return 10.6 + 80 * u * u } },
        textures: {
            w7: sheet(700), w6: sheet(600), w4: sheet(400), w8: sheet(800), leaf: leaves(), ...(o.shan ? { shan: shanSheet() } : {}),
            prim: (t) => numbers(at(t).prims, { size: [TEXELS, MOST], channels: 4, smooth: false }), tone: (t) => numbers(at(t).tones, { size: [64, 64], channels: 1, smooth: false }), grid: (t) => numbers(at(t).grid, { size: [GW * 2, GH], channels: 4, smooth: false }),
            extra: (t) => numbers(at(t).extra), cell: (t) => numbers(at(t).cells, { size: [256, 2], channels: 4, smooth: false }), fld: (t) => numbers(at(t).field),
        },
        glsl: `
        const float S = ${S.toFixed(5)}, C = ${C.toFixed(5)};
        const vec3 COBALT = vec3(0.007, 0.050, 0.46), RED = vec3(0.62, 0.010, 0.026), AMBER = vec3(1.0, 0.57, 0.06);
        bool LET = true, CAST = true;
        vec4 P(int i, int k) { return texelFetch(prim, ivec2(k, i), 0); }
        float word(int i, vec2 p) { return i < 256 ? w7(i, p) : i < 512 ? w6(i - 256, p) : i < 768 ? w4(i - 512, p) : w8(i - 768, p); }
        bool there(int i, float a) { return a > 0.995 || a > random(7, i); }
        float tones(int at) { return texelFetch(tone, ivec2(at % 64, at / 64), 0).r; }
        float over(vec3 q, float HF, float slope) { return (q.z - HF - q.y * slope) / sqrt(1.0 + slope * slope); }
        // A slab with round corners: q is from the middle of its front edge on the table.
        float slab(vec3 q, float hw, float D, float HF, float slope, float rp, float bevel, float jl, float jr) {
            float x0 = -hw - 0.36 * step(0.5, jl), x1 = hw + 0.36 * step(0.5, jr);
            vec2 m = vec2(q.x - 0.5 * (x0 + x1), q.y - 0.5 * D);
            float plan = sdRoundBox(vec2(m.x, m.y * S), vec2(0.5 * (x1 - x0), 0.5 * D * S), rp);
            vec2 a = vec2(plan, over(q, HF, slope)) + bevel;
            return max(length(max(a, 0.0)) + min(max(a.x, a.y), 0.0) - bevel, -q.z);
        }
        // A kangaroo of clay, as high as 1. It looks to -x. fear: 0 to 1.
        float kangaroo(vec3 q, float fear) {
            float d = sdEllipsoid(turnX(q - vec3(0.05, 0.0, 0.36), 0.35), vec3(0.17, 0.15, 0.24));
            d = smin(d, sdEllipsoid(q - vec3(-0.04, 0.0, 0.60), vec3(0.10, 0.10, 0.14)), 0.08);
            d = smin(d, sdCapsule(q, vec3(-0.06, 0.0, 0.70), vec3(-0.08, 0.0, 0.80), 0.055), 0.05);
            d = smin(d, sdEllipsoid(q - vec3(-0.13, 0.0, 0.86), vec3(0.12, 0.075, 0.075)), 0.04);
            vec3 m = vec3(q.x, abs(q.y), q.z);
            d = min(d, sdCapsule(m, vec3(-0.06, 0.04, 0.91), vec3(-0.02 - 0.05 * fear, 0.07 + 0.09 * fear, 1.06), 0.030));
            d = smin(d, sdCapsule(m, vec3(0.02, 0.12, 0.28), vec3(-0.12, 0.14, 0.20), 0.075), 0.04);
            d = smin(d, sdCapsule(m, vec3(0.06, 0.14, 0.05), vec3(-0.20, 0.14, 0.035), 0.045), 0.04);
            d = smin(d, sdCapsule(m, vec3(-0.10, 0.08, 0.58), vec3(-0.22, 0.07 + 0.16 * fear, 0.52 + 0.20 * fear), 0.034), 0.03);
            d = smin(d, sdCapsule(q, vec3(0.14, 0.0, 0.24), vec3(0.36, 0.0, 0.07), 0.07), 0.06);
            return smin(d, sdCapsule(q, vec3(0.36, 0.0, 0.07), vec3(0.66, 0.0, 0.10), 0.04), 0.05);
        }
        // A strawberry that lies on its side.
        vec2 strawberry(vec3 q, float an) {
            q.xy = turn(q.xy, an);
            q.z -= 0.36;
            q.xz = turn(q.xz, 0.22);
            // A cone with round ends, and a belly.
            float ra = length(q.yz), x = q.x + 0.14, k = dot(vec2(ra, x), vec2(-0.45, 0.893));
            float body = k < 0.0 ? length(vec2(ra, x)) - 0.39 : k > 0.536 ? length(vec2(ra, x - 0.6)) - 0.12 : dot(vec2(ra, x), vec2(0.893, 0.45)) - 0.39;
            body = smin(body, sdEllipsoid(q - vec3(0.10, 0.0, 0.0), vec3(0.40, 0.345, 0.345)), 0.10);
            body = smax(body, 0.16 - length(q - vec3(-0.64, 0.0, 0.0)), 0.10);
            // Small seeds, each in its pit.
            float row = floor(q.x / 0.092), xc = (row + 0.5) * 0.092 + 0.14, R = xc < 0.1 ? sqrt(max(0.02, 0.152 - xc * xc * step(xc, 0.0))) : mix(0.39, 0.13, (xc - 0.1) / 0.55), n = max(5.0, floor(48.0 * R)), bb = atan(q.z, q.y) * n / 6.28318 + 0.5 * mod(row, 2.0);
            vec2 e = vec2((fract(q.x / 0.092) - 0.5) * 0.092, (fract(bb) - 0.5) * 6.28318 * R / n);
            float d2 = dot(e * vec2(0.62, 1.0), e * vec2(0.62, 1.0)), pit = max(0.0, 1.0 - d2 / 0.00078), nut = max(0.0, 1.0 - d2 / 0.00021);
            body += 0.018 * pit * pit - 0.013 * nut * nut;
            vec2 m = vec2(body, d2 < 0.00013 && q.x > -0.42 ? 3.0 : 1.0);
            // Nine thin leaves with points lie over the shoulder and curl up, and a stem.
            if (q.x < 0.15) {
                vec3 l = q + vec3(0.14, 0.0, 0.0);
                float a = atan(q.z, q.y) + 0.2, t = a - round(a / 0.69813) * 0.69813, rho = length(l), ph = acos(clamp(-l.x / rho, -1.0, 1.0)), side = ra * sin(t), up = max(0.0, ph - 0.75);
                float w = 0.105 * min((ph + 0.12) / 0.40, (1.42 - ph) / 0.80);
                float leafs = max(max(abs(side) - w, abs(rho - 0.405 - 0.22 * up * up - 1.2 * side * side) - 0.010), (ph - 1.42) * 0.4) * 0.8;
                leafs = min(leafs, smin(sdCapsule(q, vec3(-0.48, 0.0, 0.0), vec3(-0.60, 0.01, 0.03), 0.034), sdCapsule(q, vec3(-0.60, 0.01, 0.03), vec3(-0.72, 0.05, 0.11), 0.026), 0.03));
                if (leafs < m.x) m = vec2(leafs, 2.0);
            }
            return m;
        }
        // What is at a solid: the distance, and what part it is. 0 body, 1 letters.
        vec2 solid(int i, vec3 p, float best) {
            vec4 a = P(i, 0), b = P(i, 1), c = P(i, 2);
            float kind = a.w;
            vec3 q = p - a.xyz;
            if (kind < 9.5) {
                float far = max(abs(q.x) - b.x - 0.37, max(-q.y, q.y - b.y));
                if (far > best) return vec2(best, 0.0);
                vec4 j = P(i, 7);
                float bevel = kind < 0.5 ? 0.06 : kind < 1.5 ? 0.05 : kind < 2.5 ? 0.09 : kind < 6.5 ? 0.04 : 0.03;
                float d = slab(q, b.x, b.y, b.z, b.w, c.x, min(bevel, b.z * 0.45), j.x, j.y);
                vec2 m = vec2(d, 0.0);
                if (LET && d < 0.2 && kind < 0.5) {
                    // Red letters stand on the face of a token.
                    vec4 w = P(i, 3), e = P(i, 6);
                    float o = over(q, b.z, b.w), v = (q.y - 0.5 * b.y) * (S + b.w * C);
                    if (o < 0.2 && o > -0.1 && abs(v) < 0.5 * b.y * (S + b.w * C)) {
                        float f = 9.0, h = min(0.14 * w.y, 0.18);
                        if (w.x > -0.5) f = word(int(w.x), vec2(q.x - w.z, v) / w.y) * w.y;
                        if (e.z > -90.0) f = min(f, length(vec2(q.x - e.z, v + 0.06 * w.y)) - e.w);
                        float red = max(max(max(f, o - h), (f + o - h * 0.72) * 0.7071), -o - 0.05);
                        if (red < m.x) m = vec2(red, 1.0);
                    }
                }
                return m.x < best ? m : vec2(best, 0.0);
            }
            if (kind < 10.5) {
                // A coin. It can stand and spin.
                vec4 j = P(i, 7);
                vec3 n = normalize(mix(vec3(0.0, 0.0, 1.0), vec3(sin(j.x), cos(j.x), 0.0), j.y)), k = q - vec3(0.0, 0.0, mix(b.z * 0.5, b.x, j.y));
                float h = dot(k, n), r = length(k - n * h);
                vec2 e = vec2(r - b.x, abs(h) - 0.05) + 0.02;
                return vec2(min(best, length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 0.02), 0.0);
            }
            if (kind > 10.5 && kind < 11.5) {
                // Large raised letters that stand on the table.
                float z = abs(q.z - 0.5 * b.z) - 0.5 * b.z, x = abs(q.x) - b.x, far = max(x, z);
                if (far > best) return vec2(best, 0.0);
                vec4 w = P(i, 3);
                float lean = (a.x - extra(5)) * extra(6), f = word(int(w.x), vec2(q.x - lean * q.y, q.y * S) / w.y) * w.y * 0.84;
                float ro = min(0.03, 0.6 * b.z);
                vec2 e2 = vec2(f, q.z - b.z) + ro;
                float d = max(length(max(e2, 0.0)) + min(max(e2.x, e2.y), 0.0) - ro, -q.z);
                return vec2(min(best, max(d, far)), 1.0);
            }
            if (kind > 11.5 && kind < 12.5) {
                // Letters that stand on the table. They have no shadow: it would lie under the next line.
                if (!CAST) return vec2(best, 0.0);
                float far = max(abs(q.x) - b.x, abs(q.y) - b.y);
                if (max(far, q.z - b.z) > best) return vec2(best, 0.0);
                vec4 w = P(i, 3);
                vec2 e2 = vec2(word(int(w.x), vec2(q.x, q.z - 0.5 * w.y) / w.y) * w.y * 0.9, abs(q.y) - b.y) + 0.02;
                return vec2(min(best, max(length(max(e2, 0.0)) + min(max(e2.x, e2.y), 0.0) - 0.02, far)), 1.0);
            }
            if (kind > 22.5 && kind < 23.5) {
                // Many small tiles: the one of this cell.
                vec4 w = P(i, 3), n = P(i, 4);
                vec2 cell = clamp(floor(vec2(q.x / b.x, -q.y / b.y)), vec2(0.0), n.zw - 1.0);
                float k = cell.y * n.z + cell.x;
                vec2 mid = vec2((cell.x + 0.5) * b.x, -(cell.y + 0.5) * b.y), m2 = q.xy - mid;
                float gap = min(b.x * 0.5 - w.z, b.y * 0.5 - w.w), d = max(min(b.x, b.y) * 0.5 - max(abs(m2.x), abs(m2.y)), 0.0) + gap + 0.01;
                if (k < n.y) {
                    int at = int(n.x + k * 5.0 + 0.5);
                    float tn = tones(at), flip = tones(at + 2);
                    vec3 u = vec3(m2, q.z - tones(at + 1));
                    if (flip > 0.002 && flip < 0.998) u.yz = turn(vec2(u.y, u.z - 0.5 * b.z - sin(3.14159 * flip) * w.w), 3.14159 * flip) + vec2(0.0, 0.5 * b.z);
                    if (tn > -0.5) d = min(d, slab(vec3(u.x, u.y + w.w, u.z), w.z, 2.0 * w.w, b.z, 0.0, c.x, 0.02, 0.0, 0.0));
                }
                vec2 all = n.zw * b.xy;
                d = max(d, max(max(-q.x, q.x - all.x), max(q.y, -q.y - all.y)) + 0.01);
                return vec2(min(best, d), 0.0);
            }
            if (kind > 23.5 && kind < 24.5) {
                // The blade: thin steel. Its shadow would lie on the next word, so it has none.
                if (!CAST) return vec2(best, 0.0);
                float half_ = min(b.x, 0.004 + max(q.z, 0.0) * 0.25), d = max((abs(q.x) - half_) * 0.95, max(max(-q.y, q.y - b.y), max(-q.z, q.z - b.z)));
                return vec2(min(best, d), 0.0);
            }
            if (kind > 25.5) {
                float size = b.x, far = kind > 27.5 ? length(q - vec3(0.0, 0.0, size * 0.34)) - 0.95 * size : length(q - vec3(0.0, 0.0, size * 0.5)) - size;
                if (far > best) return vec2(best, 0.0);
                if (far > 0.55) return vec2(min(best, far), 0.0);
                vec4 j = P(i, 7);
                vec2 d = kind < 26.5 ? vec2(kangaroo(q / size, j.x), 0.0) : strawberry(q / size, j.y);
                d.x *= size * 0.9;
                return d.x < best ? d : vec2(best, 0.0);
            }
            return vec2(best, 0.0);
        }
        // Rows of slabs into the depth. The cell of a place, and the place in it.
        vec4 cellAt(vec3 p, out vec3 q) {
            float y = p.y - fld(14) * (random(9) - 0.5) * 0.0166, R = clamp(round((y - 0.5 * fld(7) - fld(1)) / fld(2)), 0.0, fld(5) - 1.0), c = clamp(round((p.x - fld(0)) / fld(3)), 0.0, fld(4) - 1.0), yb = fld(1) + fld(2) * R;
            float down = (fld(8) + fld(18) + 0.1) * (1.0 - fld(10)) * smoothstep(0.0, 0.5, abs(R - fld(12)) - fld(11)) + 0.9 * smoothstep(0.5, -0.4, yb + fld(7) - fld(13));
            q = vec3(p.x - fld(0) - c * fld(3), y - yb, p.z - fld(18) + down);
            return vec4(R, c, down, 0.0);
        }
        float fieldD(vec3 p) { vec3 q; vec4 c = cellAt(p, q); return slab(q, fld(6), fld(7), fld(8), 0.0, 0.1, 0.04, 0.0, 0.0) * 0.9; }
        ivec2 cellOf(vec2 p) { return ivec2(floor((p - vec2(${X0.toFixed(2)}, ${Y0.toFixed(2)})) / ${CELL.toFixed(2)})); }
        bool inGrid(ivec2 c) { return c.x >= 0 && c.y >= 0 && c.x < ${GW} && c.y < ${GH}; }
        vec2 map(vec3 p) {
            // The table goes up into the wall in a wide round.
            float ground = smin(p.z, WALL - p.y, 3.8);
            if (p.z > top + 0.4) return vec2(min(ground, p.z - top), -1.0);
            vec2 m = vec2(ground, -1.0);
            if (fld(9) > -0.5) { float f = fieldD(p); if (f < m.x) m = vec2(f, 4000.0); }
            ivec2 cell = cellOf(p.xy);
            if (!inGrid(cell)) return m.x < 0.5 ? m : vec2(0.5, -1.0);
            vec4 g0 = texelFetch(grid, ivec2(cell.x * 2, cell.y), 0), g1 = texelFetch(grid, ivec2(cell.x * 2 + 1, cell.y), 0);
            m.x = min(m.x, g1.w);
            for (int k = 0; k < ${HERE}; k++) {
                float f = k < 4 ? g0[k] : g1[k - 4];
                if (f < -0.5) break;
                int i = int(f + 0.5);
                float kind = P(i, 0).w;
                if ((kind > 19.5 && kind < 22.5) || (kind > 24.5 && kind < 25.5)) continue;
                if (!there(i, P(i, 2).y)) continue;
                vec2 d = solid(i, p, m.x);
                if (d.x < m.x) m = vec2(d.x, float(i) * 4.0 + d.y);
            }
            return m;
        }
        // ── Light ──
        // The sun comes through windows that stand along the table, one for each place. A branch is in front of it, and it stirs.
        float panes(vec3 p, vec3 l) {
            // It repeats with the places of the table, 19.6 apart, and has no seam. Where labels lie there is no shadow of a leaf.
            vec2 g = p.xy - l.xy * (p.z / max(l.z, 0.05));
            float soft = 0.50, vx = abs(repeat(g.x + 0.31 * g.y - 5.4, 19.6)), hy = abs(repeat(g.y - 0.30 * g.x - 0.6, 5.88));
            float bars = mix(1.0, smoothstep(-soft, soft, vx - 0.24), 0.75) * mix(1.0, smoothstep(-soft, soft, hy - 0.16), 0.5);
            float edge = max(g.y - 5.9 - (WALL - 10.6) - 0.5 * sin(g.x * 0.32057 + 0.9), -g.y - 13.5);
            vec2 sway = vec2(0.09 * sin(time * 0.9), 0.06 * sin(time * 1.31 + 1.0)), b = vec2(repeat(g.x - 8.6, 19.6), g.y - 6.0), b2 = vec2(repeat(g.x - 6.2, 19.6), g.y + 7.0);
            bars *= 1.0 - 0.75 * smoothstep(0.26, -0.20, leaf(turn(b + sway * (0.4 + 0.2 * b.x), 0.40 + 0.02 * sin(time * 0.7)) / 1.3) * 1.3);
            bars *= 1.0 - 0.75 * smoothstep(0.30, -0.22, leaf(turn(b2 + sway.yx * (0.3 - 0.2 * b2.x), 2.9 + 0.02 * sin(time * 0.8 + 2.0)) / 1.2) * 1.2);
            return mix((0.36 + 0.64 * bars) * (0.10 + 0.90 * smoothstep(1.0, -1.0, edge)), 1.0, FULL);
        }
        // Late: the window is a pale blue field on the table.
        float dusk(vec2 p) {
            vec2 g = vec2(repeat(p.x - 0.34 * p.y - 3.4, 19.6), p.y - 0.6), h = abs(abs(g) - vec2(2.5, 2.2)) - vec2(2.1, 1.8);
            return smoothstep(0.45, -0.45, max(h.x, h.y));
        }
        vec3 windowIn(vec3 p, vec3 r) {
            if (r.x > -0.02) return vec3(0.0);
            vec3 q = p + r * ((22.0 + p.x) / -r.x);
            vec2 w = q.yz - vec2(-3.0, 11.0), g = abs(repeat(w, vec2(4.6, 5.2))) - 0.5 * vec2(4.6, 5.2);
            return vec3(2.6, 2.8, 3.1) * smoothstep(0.5, -0.5, max(abs(w.x) - 9.0, abs(w.y) - 9.0)) * smoothstep(0.1, -0.1, 0.14 + max(g.x, g.y));
        }
        vec3 roomIn(vec3 p, vec3 r) {
            vec3 c = r.z < 0.0 ? vec3(0.50, 0.49, 0.47) : mix(vec3(0.52, 0.53, 0.55), vec3(0.34, 0.38, 0.45), smoothstep(0.0, 0.75, r.z));
            c *= 0.55 + 0.45 * smoothstep(0.6, -0.6, r.x);
            // A long skylight: the edges of the porcelain show it as a soft line.
            if (r.z > 0.1) { vec2 q = (p + r * ((16.0 - p.z) / r.z)).xy - vec2(-4.0, -6.0); c += vec3(3.0, 3.15, 3.4) * smoothstep(1.2, -1.2, max(abs(q.x) - 12.0, abs(q.y) - 2.6)); }
            return c + windowIn(p, r);
        }
        float sunShadow(vec3 p, vec3 l, float far, float soft, int steps, bool thin_) {
            float open = 1.0, t = 0.012 + 0.02 * random(3);
            for (int i = 0; i < steps && t < far; i++) {
                LET = thin_ && t < 0.7;
                CAST = false;
                vec3 q = p + l * t;
                if (q.z > top) break;
                float h = map(q).x;
                open = min(open, 0.5 + 0.5 * h / (soft * t + 0.004));
                if (open < 0.0) break;
                t += clamp(h, 0.010 + 0.012 * t, 0.8);
            }
            LET = CAST = true;
            open = max(open, 0.0);
            return open * open * (3.0 - 2.0 * open);
        }
        vec3 lit(Surface s, Hit hit, Ray ray, float gloss, float reach) {
            vec3 l = toSun, n = hit.n, c = vec3(0.0), w0 = vec3(hit.p.x + extra(0), hit.p.yz);
            float open = occlusion(hit.p, n, reach), in_ = panes(w0, l);
            if (SUN.x > 0.03 && dot(n, l) > 0.0) c += shade(s, hit, ray, l, SUN) * sunShadow(hit.p + n * 0.008, l, 7.0, 0.034, 32, true) * in_;
            if (LAMP.x > 0.02) {
                // One lamp, in front at the left.
                vec3 d = vec3(-repeat(w0.x + 2.4, 19.6), -2.2 - hit.p.y, 6.6 - hit.p.z), k = normalize(d);
                if (dot(n, k) > 0.0) c += shade(s, hit, ray, k, LAMP * (0.10 + 0.90 * exp(-dot(d.xy, d.xy) / 88.0))) * sunShadow(hit.p + n * 0.008, k, 6.0, 0.05, 30, true);
                c += s.color * (1.0 - s.metal) * PANE * dusk(w0.xy) * max(n.z, 0.0);
            }
            vec3 base = s.color * (1.0 - s.metal);
            c += base * SKY * max(dot(n, normalize(vec3(-0.75, 0.45, 0.6))), 0.0) * mix(0.5, 1.0, open);
            c += base * ROOM * mix(vec3(0.27, 0.24, 0.21), vec3(0.20, 0.25, 0.33), n.z * 0.5 + 0.5) * open;
            c += base * ROOM * vec3(0.34, 0.31, 0.27) * max(0.0, -n.y) * exp(-max(hit.p.z, 0.0) * 0.5) * open;
            vec3 r = reflect(ray.direction, n);
            vec3 f = mix(vec3(0.04 + 0.96 * pow(1.0 - clamp(dot(n, -ray.direction), 0.0, 1.0), 5.0) * (1.0 - s.rough)), s.color, s.metal) * gloss;
            if (GLOW > 1.2 && extra(10) > 0.0) {
                // The model is a light: the table and the things round it are in it.
                vec2 m = max(abs(hit.p.xy - vec2(extra(7), extra(8))) - vec2(extra(9), extra(11)), 0.0);
                float d = length(m);
                c += base * vec3(0.125, 0.21, 0.41) * (GLOW - 1.2) * extra(12) * (exp(-d * 1.4) + 0.24 * exp(-d * 0.4)) * mix(0.4, 1.0, open);
            }
            c += roomIn(hit.p, r) * ROOM * f * mix(open, 1.0, 0.25 + 0.5 * s.metal) + s.glow * mix(ROOM, vec3(1.0), 0.5);
            // The far end of the table is in the haze of the room.
            return WALL > 20.0 ? mix(c, vec3(0.60, 0.65, 0.72), (1.0 - exp(-max(hit.p.y - 8.0, 0.0) * 0.05)) * smoothstep(20.0, 60.0, WALL)) : c;
        }
        // Ink: the labels, lines and rings that are printed on what is under them. rgb, and how much of it.
        vec4 inkAt(vec3 p, float wide) {
            ivec2 cell = cellOf(p.xy);
            if (!inGrid(cell)) return vec4(0.0);
            vec4 g0 = texelFetch(grid, ivec2(cell.x * 2, cell.y), 0), g1 = texelFetch(grid, ivec2(cell.x * 2 + 1, cell.y), 0), ink = vec4(0.0);
            for (int k = 0; k < ${HERE}; k++) {
                float f = k < 4 ? g0[k] : g1[k - 4];
                if (f < -0.5) break;
                int i = int(f + 0.5);
                vec4 a = P(i, 0);
                if (a.w < 19.5 || a.w > 25.5 || (a.w > 22.5 && a.w < 24.5) || abs(p.z - a.z) > 0.06) continue;
                vec4 b = P(i, 1), c = P(i, 2), w = P(i, 3);
                vec3 q = p - a.xyz;
                float d = 9.0;
                if (a.w < 20.5) { if (abs(q.x) < b.x + 0.1) { float lean = (a.x - extra(5)) * extra(6); d = word(int(w.x), vec2(q.x - lean * q.y, q.y * S) / w.y) * w.y; } }
                else if (a.w < 21.5) d = sdSegment(vec2(p.x, p.y * S), vec2(a.x, a.y * S), vec2(b.x, b.y * S)) - c.x;
                else if (a.w < 22.5) d = abs(sdRoundBox(vec2(q.x, q.y * S), vec2(b.x, b.y), c.x)) - w.y;
                ${o.shan ? 'else { float ly = q.y * S / w.y; vec4 sh = ly < -0.78 || ly > 1.38 ? vec4(0.0) : shan(vec2(q.x / w.y, (2.0 - w.x) * 2.2 - 0.3 + ly)); ink = vec4(mix(ink.rgb, P(i, 5).rgb, sh.a * c.y), max(ink.a, sh.a * c.y)); continue; }' : ''}
                float on = smoothstep(wide, -wide, d) * c.y;
                ink = vec4(mix(ink.rgb, P(i, 5).rgb, on / max(on + ink.a * (1.0 - on), 1e-4)), on + ink.a * (1.0 - on));
            }
            return ink;
        }
        // A page of text, from near to far: words in rows. Some are the red word.
        vec4 pageAt(vec2 p, float wide) {
            ${o.page ? `
            if (extra(1) < 0.004) return vec4(0.0);
            float z = extra(2);
            vec2 u = vec2(p.x - extra(4), p.y * S) / z;
            float own = smoothstep(9.9, 8.4, abs(p.x - extra(4)));
            if (own < 0.004) return vec4(0.0);
            float pitch = 0.244, row = floor(u.y / pitch), shift = hash(row * 7.3) * 1.1, col = floor((u.x + shift) / 1.16);
            vec2 q = vec2(fract((u.x + shift) / 1.16) * 1.16 - 0.58, (fract(u.y / pitch) - 0.5) * pitch);
            float h = hash(vec2(row, col)), hot = step(h, 0.030) * step(1.5, abs(row) + abs(col) * 0.5), n = floor(hash(vec2(col, row) + 0.5) * ${o.page.length - 1}.0);
            int id = hot > 0.5 ? ${o.page.length - 1} : int(n);
            float d = w4(id, q / 0.128) * 0.128 * z, on = smoothstep(wide, -wide, d) * extra(1) * own;
            // What is near the five words is theirs.
            on *= smoothstep(0.0, 0.25, max(abs(u.x) - 0.62, abs(u.y) - 0.72));
            return vec4(mix(vec3(0.02), RED, hot * extra(3)), on);` : 'return vec4(0.0);'}
        }
        vec3 light(Ray ray) {
            float far = extra(0);
            ray.origin.x -= far;
            Hit hit = march(ray, 130.0, 150);
            if (!hit.found) return vec3(0.6);
            Hit back = hit;
            back.p.x += far;
            ${sparks.length ? 'seen(back, surface(vec3(0.6), 0.6));' : ''}
            float wide = footprint(hit.t), gloss = 0.0, reach = 0.45;
            Surface s;
            if (hit.id < -0.5) {
                // The table: fine white plaster.
                if (hit.p.z < 0.02 && hit.p.y < WALL - 4.0) hit.n = vec3(0.0, 0.0, 1.0);
                vec4 a = tile(vec3(back.p.xy * 0.5, 0.2), wide * 0.5), b = tile(vec3(back.p.yx * 1.6, 0.7), wide * 1.6);
                hit.n = normalize(hit.n + vec3(a.y, 0.0, 0.0) * 0.012 + vec3(b.w, b.y, 0.0) * 0.010);
                vec3 tone_ = vec3(0.470, 0.470, 0.470) * (1.0 + 0.05 * a.x + 0.025 * b.x);
                vec4 page = pageAt(hit.p.xy, wide), ink = inkAt(hit.p, wide);
                tone_ = mix(mix(tone_, page.rgb, page.a), ink.rgb, ink.a);
                s = surface(tone_, 1.0);
                // In the dark scenes the ink of labels gives light.
                s.glow = (ink.r > 0.3 && ink.g < 0.2 ? ink.rgb + vec3(0.40, 0.13, 0.11) : ink.rgb * 0.75) * ink.a * clamp(GLOW - 1.2, 0.0, 1.0);
                return lit(s, hit, ray, 0.0, 0.5);
            }
            if (hit.id > 3999.0) {
                vec3 q;
                vec4 at = cellAt(hit.p, q);
                int k = int(at.x * fld(4) + at.y + 0.5);
                vec4 u = texelFetch(cell, ivec2(k, 0), 0), v = texelFetch(cell, ivec2(k, 1), 0);
                vec2 f2 = vec2(q.x, (q.y - 0.5 * fld(7)) * S);
                vec3 tint = fld(9) > 0.5 || q.x < fld(15) ? mix(vec3(0.03, 0.07, 0.36), COBALT, fld(9) > 0.5 ? 1.0 : 0.56) : vec3(0.95);
                if (hit.n.z > 0.7) {
                    if (u.x > -0.5) tint = mix(tint, RED, smoothstep(wide, -wide, word(int(u.x), (f2 - vec2(u.z, 0.0)) / fld(16)) * fld(16)));
                    if (u.w > -90.0) tint = mix(tint, RED, smoothstep(wide, -wide, length(f2 - vec2(u.w, -0.02)) - 0.129 * fld(16)));
                    tint = mix(tint, vec3(0.94), smoothstep(wide, -wide, word(int(u.y), (f2 - vec2(v.x, 0.0)) / fld(17)) * fld(17)));
                }
                return lit(surface(tint, 0.14), hit, ray, 0.6, 0.4);
            }
            int i = int(hit.id * 0.25 + 0.01);
            float part_ = hit.id - float(i) * 4.0;
            vec4 a = P(i, 0), b = P(i, 1), c = P(i, 2), col = P(i, 5), e = P(i, 6);
            vec3 q = hit.p - a.xyz;
            float kind = a.w, litUp = c.z;
            // The normal of this solid alone: where two solids touch, the one of the whole map leans.
            if (kind < 9.5) { vec2 k = vec2(1.0, -1.0) * 0.003; hit.n = normalize(k.xyy * solid(i, hit.p + k.xyy, 9.0).x + k.yyx * solid(i, hit.p + k.yyx, 9.0).x + k.yxy * solid(i, hit.p + k.yxy, 9.0).x + k.xxx * solid(i, hit.p + k.xxx, 9.0).x); }
            vec4 ink = kind > 1.5 && kind < 9.5 && hit.n.z > 0.7 ? inkAt(hit.p, wide) : vec4(0.0);
            if (kind > 23.5 && kind < 24.5) {
                s = surface(vec3(0.72, 0.75, 0.79), 0.2, 1.0);
                s.glow = vec3(0.16, 0.165, 0.17) * (hit.n.x < -0.3 ? 2.4 : 1.0);
                gloss = 1.0;
            }
            else if (kind > 25.5) {
                if (kind < 26.5) {
                    s = surface(vec3(0.62, 0.36, 0.20) * (1.0 + 0.2 * tile(hit.p * 2.0, wide * 2.0).x), 0.5);
                    // Its eye.
                    vec3 k = q / b.x; k.y = abs(k.y);
                    if (length(k - vec3(-0.17, 0.066, 0.885)) < 0.022 + 0.010 * P(i, 7).x) s = surface(vec3(0.01), 0.1);
                    gloss = 0.5;
                } else if (part_ < 1.5) {
                    // A fruit lets light in: its red is soft, and pale at the shoulder.
                    vec3 k = q / b.x; k.xy = turn(k.xy, P(i, 7).y);
                    float nv = max(dot(hit.n, -ray.direction), 0.0), pale = smoothstep(-0.30, -0.50, k.x);
                    s = surface(mix(vec3(0.56, 0.030, 0.026), vec3(0.72, 0.30, 0.20), 0.55 * pale), 0.30);
                    s.glow = vec3(0.100, 0.010, 0.006) * (0.45 + 0.9 * (1.0 - nv)) * (0.4 + 0.15 * (SUN.x + LAMP.x));
                    gloss = 0.75;
                }
                else if (part_ < 2.5) { s = surface(vec3(0.085, 0.20, 0.035), 0.55); s.glow = vec3(0.012, 0.030, 0.004) * (0.4 + 0.15 * (SUN.x + LAMP.x)); gloss = 0.3; }
                else { s = surface(vec3(0.66, 0.42, 0.13), 0.35); gloss = 0.5; }
                reach = 0.25;
            }
            else if (kind > 10.5 && kind < 12.5) { s = surface(col.rgb * (col.r < 0.03 ? 0.6 : 1.0), col.r < 0.03 ? 0.95 : 0.5); gloss = col.r < 0.03 ? 0.08 : 0.3; reach = 0.3; }
            else if (kind > 22.5) {
                vec4 w = P(i, 3), n = P(i, 4);
                vec2 cell = clamp(floor(vec2(q.x / b.x, -q.y / b.y)), vec2(0.0), n.zw - 1.0), m2 = q.xy - vec2((cell.x + 0.5) * b.x, -(cell.y + 0.5) * b.y);
                int at = int(n.x + (cell.y * n.z + cell.x) * 5.0 + 0.5);
                float tn = tones(at), flip = tones(at + 2), H = 2.0 * w.w * S, side = 1.0;
                vec3 u = vec3(m2, q.z - tones(at + 1));
                if (flip > 0.998) side = -1.0;
                else if (flip > 0.002) { u.yz = turn(vec2(u.y, u.z - 0.5 * b.z - sin(3.14159 * flip) * w.w), 3.14159 * flip); side = u.z > 0.0 ? 1.0 : -1.0; u.y *= side; }
                vec3 clay = vec3(0.42, 0.415, 0.405), tint = tn < 0.5 ? clay : tn < 1.5 ? RED : tn < 2.5 ? COBALT : vec3(0.93);
                if (side < 0.0) tint = RED;
                vec2 f2 = vec2(u.x, u.y * S);
                bool face = flip > 0.002 && flip < 0.998 ? abs(u.z) > 0.5 * b.z - 0.012 : hit.n.z > 0.6;
                int w1 = int(tones(at + 3) + 0.5), w2 = int(tones(at + 4) + 0.5);
                if (face && e.z > 0.5) {
                    bool says = tones(at + 3) > -0.5;
                    if (says) { float cp = min(0.17 * H, 1.70 * w.z / w7Size(w1).x), f = word(w1, (f2 - vec2(0.0, (side < 0.0 ? 0.27 : 0.26) * H)) / cp) * cp; tint = mix(tint, side < 0.0 ? vec3(0.94) : RED, smoothstep(wide, -wide, f)); }
                    if (side > 0.0 && tones(at + 4) > -0.5) { float cp = min(0.115 * H, 1.74 * w.z / w6Size(w2 - 256).x), f = word(w2, (f2 - vec2(0.0, -0.05 * H)) / cp) * cp; tint = mix(tint, vec3(0.03), smoothstep(wide, -wide, f)); }
                    float m = (side < 0.0 ? (says ? 0.22 : 0.36) : 0.13) * H, f = 9.0;
                    vec2 g = (f2 - vec2(0.0, (says ? (side < 0.0 ? -0.17 : -0.33) : 0.0) * H)) / m;
                    if (side < 0.0) f = min(sdSegment(g, vec2(-0.62, 0.02), vec2(-0.12, -0.52)), sdSegment(g, vec2(-0.12, -0.52), vec2(0.72, 0.62))) - 0.17;
                    else if (tn > 2.5 && tones(at + 4) > -0.5) f = min(sdSegment(g, vec2(-0.5, -0.5), vec2(0.5, 0.5)), sdSegment(g, vec2(-0.5, 0.5), vec2(0.5, -0.5))) - 0.14;
                    tint = mix(tint, side < 0.0 ? vec3(0.94) : vec3(0.03), smoothstep(wide, -wide, f * m));
                }
                s = surface(tint, tn < 0.5 && side > 0.0 ? 0.5 : 0.16);
                gloss = tn < 0.5 && side > 0.0 ? 0.2 : 0.7;
                if (tn > 2.5 && side > 0.0) s.glow = vec3(0.04);
            }
            else if (kind < 0.5) {
                if (part_ > 0.5) { s = surface(mix(vec3(0.40, 0.38, 0.36), RED, e.y), 0.26); gloss = 0.4; reach = 0.3; }
                else {
                    vec3 tint = mix(vec3(0.95, 0.948, 0.942), AMBER, 0.92 * smoothstep(0.0, 0.75, litUp));
                    bool front = over(q, b.z, b.w) < -0.03 && hit.n.y < -0.35;
                    if (front && e.x > 0.01) {
                        vec4 n = P(i, 4);
                        vec3 blue = COBALT;
                        if (n.x > -0.5) { float f = word(int(n.x), vec2(q.x, (q.z - 0.5 * b.z) * C) / n.y) * n.y; blue = mix(blue, vec3(0.94), smoothstep(wide, -wide, f)); }
                        tint = mix(tint, blue, e.x);
                    }
                    vec4 g = tile(hit.p * 1.1, wide * 1.1);
                    hit.n = normalize(hit.n + 0.010 * vec3(g.y, g.w, 0.0));
                    s = surface(tint, front && e.x > 0.5 ? 0.18 : 0.12);
                    // Porcelain lets a little light through: it glows against the plaster.
                    s.glow = mix(vec3(0.060, 0.056, 0.050), vec3(0.0), front ? e.x : 0.0) + AMBER * 0.12 * litUp + (front ? tint * 0.5 * e.x * clamp(GLOW - 1.2, 0.0, 1.0) : vec3(0.0));
                    vec4 j = P(i, 7);
                    gloss = 0.9;
                    if (j.w > 0.01) { float x = q.x - j.z; s.color = mix(s.color, vec3(0.9, 0.30, 0.02), 0.8 * j.w * exp(-x * x * 14.0)); s.glow += j.w * (vec3(9.0, 6.5, 3.4) * exp(-x * x * 420.0) + vec3(1.7, 0.50, 0.04) * exp(-x * x * 9.0)); }
                }
            }
            else {
                vec4 w = P(i, 3), n = P(i, 4);
                vec2 f2 = vec2(q.x, (q.y - 0.5 * b.y) * S);
                bool upper = hit.n.z > 0.7;
                vec3 tint = col.rgb;
                float rough = col.a;
                if (kind < 1.5) { tint = mix(vec3(0.10, 0.12, 0.17), COBALT, e.x); if (upper && w.x > -0.5) tint = mix(tint, vec3(0.94), smoothstep(wide, -wide, word(int(w.x), (f2 - w.zw) / w.y) * w.y)); gloss = 0.55; }
                else if (kind < 2.5) {
                    // The model: polished graphite, with a thin line of light that breathes.
                    vec4 g = tile(hit.p * vec3(0.6, 1.6, 1.0), wide * 1.6);
                    hit.n = normalize(hit.n + 0.008 * vec3(g.y, g.w, 0.0));
                    tint *= 1.0 + 0.4 * g.x;
                    s = surface(mix(tint, ink.rgb, ink.a), mix(rough, 0.5, ink.a));
                    if (upper) {
                        float rim = -sdRoundBox(vec2(q.x, (q.y - 0.5 * b.y) * S), vec2(b.x, 0.5 * b.y * S), c.x) - 0.13, hum = 0.8 + 0.2 * sin(time * 2.1);
                        s.glow = ink.rgb * ink.a * 0.12 * GLOW + (1.0 - ink.a) * vec3(0.34, 0.56, 1.0) * hum * GLOW * (1.1 * exp(-rim * rim * 3200.0) + (0.05 + 0.14 * P(i, 7).w) * exp(-rim * rim * 12.0));
                    }
                    return lit(s, hit, ray, 1.3, reach);
                }
                else if (kind < 3.5) { if (upper && w.x > -0.5) tint = mix(tint, RED, smoothstep(wide, -wide, word(int(w.x), f2 / w.y) * w.y)); gloss = 0.25; s.glow = vec3(0.0); }
                else if (kind < 4.5) gloss = 0.6;
                else if (kind < 5.5) {
                    tint = mix(vec3(0.95), AMBER, 0.42 * litUp);
                    if (q.x < P(i, 7).z) tint = mix(vec3(0.03, 0.07, 0.36), COBALT, e.x * e.x);
                    if (upper) {
                        if (w.x > -0.5) tint = mix(tint, RED, smoothstep(wide, -wide, word(int(w.x), (f2 - vec2(w.z, 0.0)) / w.y) * w.y));
                        if (e.z > -90.0) tint = mix(tint, RED, smoothstep(wide, -wide, length(f2 - vec2(e.z, -0.02)) - e.w));
                        if (n.x > -0.5) tint = mix(tint, vec3(0.94), smoothstep(wide, -wide, word(int(n.x), (f2 - vec2(n.z, 0.0)) / n.y) * n.y));
                    }
                    gloss = 0.6;
                }
                else if (kind < 6.5) {
                    tint = mix(tint, vec3(0.93), litUp);
                    if (upper && w.x > -0.5) tint = mix(tint, e.y > 0.5 ? RED : vec3(0.30), smoothstep(wide, -wide, word(int(w.x), f2 / w.y) * w.y));
                    gloss = 0.7;
                }
                else if (kind < 7.5) {
                    // A lit slot: dark glass, with light at its rim.
                    float rim = -sdRoundBox(vec2(q.x, (q.y - 0.5 * b.y) * S), vec2(b.x, 0.5 * b.y * S), c.x);
                    s = surface(vec3(0.004, 0.005, 0.008), 0.1);
                    hit.n = vec3(0.0, 0.0, 1.0);
                    s.glow = vec3(0.30, 0.52, 1.0) * GLOW * (0.7 * exp(-rim * 22.0) + 0.10 * exp(-rim * 5.0)) * (0.85 + 0.15 * sin(time * 2.2)) * smoothstep(0.02, 0.5, q.y / b.y);
                    return lit(s, hit, ray, 0.4, 0.2);
                }
                else if (kind < 8.5) {
                    vec4 g = tile(hit.p * vec3(0.5, 12.0, 12.0), wide * 12.0);
                    hit.n = normalize(hit.n + 0.008 * vec3(0.0, g.y, g.w));
                    if (ink.a > 0.5) { s = surface(ink.rgb, 1.0); s.glow = ink.rgb * clamp(GLOW - 1.2, 0.0, 1.0) * 0.7; return lit(s, hit, ray, 0.0, 0.4); }
                    s = surface(tint, rough, 1.0);
                    s.glow = vec3(0.07, 0.074, 0.08);
                    return lit(s, hit, ray, 0.9, 0.4);
                }
                else if (kind < 9.5) gloss = 0.6;
                else {
                    vec4 j = P(i, 7);
                    if (upper && j.y < 0.05 && w.x > -0.5) tint = mix(tint, vec3(0.03), smoothstep(wide, -wide, word(int(w.x), vec2(q.x, q.y * S) / w.y) * w.y));
                    s = surface(tint, rough, 1.0);
                    s.glow = tint * 0.10;
                    return lit(s, hit, ray, 0.9, 0.3);
                }
                s = surface(mix(tint, ink.rgb, ink.a), mix(rough, 1.0, ink.a));
                gloss *= 1.0 - ink.a;
                if (kind < 1.5) s.glow = tint * 0.20 * clamp(GLOW - 1.2, 0.0, 1.0);
                if (kind > 2.5 && kind < 3.5) s.glow = vec3(0.10) * (1.0 - ink.a);
            }
            return lit(s, hit, ray, gloss, reach);
        }`.replace('turnX(q - vec3(0.05, 0.0, 0.36), 0.35)', 'vec3(turn((q - vec3(0.05, 0.0, 0.36)).xz, 0.35), q.y).xzy'),
    })
}
