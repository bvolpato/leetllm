// The wall of snow from as near as a hand, with our pink glove. The unit is a centimeter: x goes along the wall, z up, and y
// into it, so the eye is at y below 0. Turned down, it is the ground.
import { numbers, shader, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { bake, penAt, strokesOf, wideOf, type P } from './glyphs'
import { GLOVE } from './glove'
import { bonesOf, handOf, POINTS, RUBS, volume, type Hand, type Pose } from './hand'
import { FORMS, SUGAR, sound } from './tiles'

/** The strokes of signs in centimeters, from the left foot of the first one. */
export function written(text: string, x: number, y: number, high: number, seed = 1, gap = 0.27): P[][] {
    const out: P[][] = []
    let at = x
    for (const [i, sign] of [...text].entries()) { if (sign === ' ') { at += high * 0.45; continue } const s = strokesOf(sign, 1 + (i * 7 + seed) % 3); for (const l of s) out.push(l.map(([a, b]) => [at + a * high, y + b * high] as P)); at += (wideOf(sign) + gap) * high }
    return out
}
export interface Box { x: number; y: number; w: number; h: number; nx: number; ny: number }
/** A hand that is there from a time on: which pose it has, and where its tip is. */
export interface Glove { from: number; pose: 'rubs' | 'points'; tip: (t: number) => Vec3 }
export interface NearOptions {
    name: string; box: Box
    camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number; roll?: number }
    /** Signs that stay, signs that are rubbed out, and signs that are cut. */
    still?: P[][]; old?: P[][]; cut?: P[][]
    /** How much is cut, from 0 to 1. The way of the thumb that rubs, and how much of it is done. */
    done?: (t: number) => number; rub?: { way: P[]; per: number; done: (t: number) => number }
    gloves?: readonly Glove[]
    sun?: Vec3; light?: Vec3; sky?: Vec3; exposure?: number
    /** Crystals that hang in the air around a place. */
    crystals?: { at: Vec3; count: number; near?: number; fall?: (t: number) => number }
    samples?: number; crumbs?: boolean
}
const HANDS: Record<'rubs' | 'points', Hand> = { rubs: handOf(RUBS), points: handOf({ back: [0.30, -0.62, 0.72], ahead: [-0.36, 0.86, 0.36], arm: [0.60, -0.62, -0.50], tip: 0, left: true, armLong: 20, bend: [[12, 12, 8], [62, 92, 60], [70, 98, 60], [76, 100, 60]], thumb: [[2.5, 1.9, 0.3], [4.2, 4.6, 2.6], [3.6, 7.2, 4.2], [1.9, 8.9, 5.0]] } satisfies Pose) }
const NONE = numbers(new Float32Array(4 * 4 * 3), { size: [4, 4], channels: 3 })
const MAXC = 220
/** A light that is nowhere, so that all shots have the same lists. */
const NOWHERE = { at: [[0, -900, 0]] as Vec3[], size: 0.01, color: '#000000' }
export function near(o: NearOptions) {
    const b = o.box, box = [b.x, b.y, b.w, b.h] as const, size = [b.nx, b.ny] as const, far = (l?: P[][]) => (l && l.length ? bake(l, box, size, 4) : null)
    let made: ReturnType<typeof numbers> | null = null
    const signs = () => (made ??= (() => {
        const A = far(o.still), B = far(o.old), C = far(o.cut), sheet = new Float32Array(b.nx * b.ny * 4)
        for (let i = 0, k = 0; i < sheet.length; i += 4, k += 2) { sheet[i] = A ? A[k]! : 9; sheet[i + 1] = B ? B[k]! : 9; sheet[i + 2] = C ? C[k]! : 9; sheet[i + 3] = C ? C[k + 1]! : 2 }
        return sound(numbers(sheet, { size: [b.nx, b.ny], channels: 4 }))
    })())
    const gloves = o.gloves ?? [], hand = (t: number) => [...gloves].reverse().find((g) => t >= g.from) ?? gloves[0], of = (t: number): Hand => HANDS[hand(t)?.pose ?? 'points']
    const rubAt = o.rub ? rubber(o.rub.way, o.rub.per, b) : () => NONE
    const C0 = o.crystals ? crystals(o.crystals.at, o.crystals.count, o.crystals.near ?? 0.62) : null, falls = o.crumbs === false || !gloves.length ? null : falling(o)
    return shader({
        name: o.name, samples: { film: o.samples ?? 16, draft: 2 }, shutter: 1 / 60, grain: 0.04, vignette: 0.18, exposure: o.exposure ?? 0.9, camera: (t) => o.camera(t),
        uniforms: {
            NBOX: [b.x, b.y, b.w, b.h], CUT: o.done ?? 0, sun: o.sun ?? [0.60, -0.27, 0.74], SUNC: o.light ?? [2.9, 2.74, 2.465], SKYC: o.sky ?? [0.088, 0.177, 0.34], HANG: 0,
            GT: (t: number) => (gloves.length ? hand(t)!.tip(t) : [0, -900, 0]), HV0: (t: number) => of(t).box.lo, HVS: (t: number) => of(t).box.size, HVN: (t: number) => of(t).box.n,
        } as never,
        textures: { signs, rub: o.rub ? (t: number) => rubAt(o.rub!.done(t)) : NONE, sugar: SUGAR, forms: FORMS, hand: (t: number) => volume(of(t)), bones: (t: number) => bone(of(t)) },
        points: { glints: C0 ? { at: o.crystals!.fall ? (t: number) => { const d = o.crystals!.fall!(t); return C0.home.map(([x, y, z], i): Vec3 => [x + 0.3 * Math.sin(d + i), y, z - d * (0.6 + 0.8 * hash(i * 1.9))]) } : C0.home, size: C0.size, color: C0.color } : NOWHERE, falls: falls ?? NOWHERE },
        glsl: GLSL,
    })
}
const lists = new Map<Hand, ReturnType<typeof numbers>>()
const bone = (h: Hand) => { let v = lists.get(h); if (!v) lists.set(h, v = numbers(bonesOf(h))); return v }
/** A place on a way after a part of it. */
export const along = (way: readonly P[], u: number): P => { const k = Math.max(0, Math.min(1, u)) * (way.length - 1), i = Math.min(way.length - 2, Math.floor(k)), f = k - i; return [way[i]![0] + (way[i + 1]![0] - way[i]![0]) * f, way[i]![1] + (way[i + 1]![1] - way[i]![1]) * f] }
/** A way of a thumb that goes to and fro through places. */
export function wayOf(knots: readonly P[], per = 10): P[] {
    const out: P[] = []
    for (let i = 0; i < knots.length - 1; i++) for (let k = 0; k < per; k++) { const u = k / per, e = u * u * (3 - 2 * u), a = knots[i]!, c = knots[i + 1]!; out.push([a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * e]) }
    out.push(knots[knots.length - 1]!)
    return out
}
/** What the thumb has rubbed after a part of its way, pass on pass: r is how much of a place is rubbed, g how deep it is packed, b the rim of what was pushed aside. The passes that are done are kept. */
function rubber(way: readonly P[], per: number, box: Box) {
    const nx = 640, ny = Math.round(640 * box.h / box.w), kept: Float32Array[] = [new Float32Array(nx * ny * 3)]
    let last: [number, ReturnType<typeof numbers>] | null = null
    return (done: number) => {
        const u = Math.round(done * 2000) / 2000, n = Math.max(0, Math.min(1, u)) * (way.length - 1), full = Math.floor(n / per + 1e-9)
        if (last && last[0] === u) return last[1]
        for (let k = kept.length; k <= full; k++) kept.push(passOf(new Float32Array(kept[k - 1]!), way, (k - 1) * per, k * per, k - 1, box, nx, ny))
        const out = n - full * per > 1e-9 ? passOf(new Float32Array(kept[full]!), way, full * per, n, full, box, nx, ny) : kept[full]!
        last = [u, numbers(out, { size: [nx, ny], channels: 3 })]
        return last[1]
    }
}
function passOf(out: Float32Array, way: readonly P[], from: number, to: number, pass: number, box: Box, nx: number, ny: number): Float32Array {
    const sm = (a: number, b: number, v: number) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k) }, wave = (a: number, k: number) => Math.sin(a * 5.1 + k) + 0.6 * Math.sin(a * 11.7 + 2.3 * k) + 0.4 * Math.sin(a * 23.1 + 4.1 * k), pts: P[] = []
    for (let i = from; i < to; i++) pts.push(way[i]!)
    pts.push(along(way, to / (way.length - 1)))
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999
    for (const [x, y] of pts) { x0 = Math.min(x0, x - 2.6); x1 = Math.max(x1, x + 2.6); y0 = Math.min(y0, y - 2.6); y1 = Math.max(y1, y + 2.6) }
    const i0 = Math.max(0, Math.floor((x0 - box.x) / box.w * nx)), i1 = Math.min(nx, Math.ceil((x1 - box.x) / box.w * nx)), j0 = Math.max(0, Math.floor((y0 - box.y) / box.h * ny)), j1 = Math.min(ny, Math.ceil((y1 - box.y) / box.h * ny))
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const x = box.x + (i + 0.5) / nx * box.w, y = box.y + (j + 0.5) / ny * box.h
        let best = 99, side = 0, at = 0
        for (let k = 0; k < pts.length - 1; k++) { const a = pts[k]!, b = pts[k + 1]!, dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9, qx = x - a[0], qy = y - a[1], f = Math.max(0, Math.min(1, (qx * dx + qy * dy) / l2)), ex = qx - dx * f, ey = qy - dy * f, d = ex * ex + ey * ey; if (d < best) { best = d; side = (dx * ey - dy * ex) / Math.sqrt(l2); at = (k + f) * 0.3 } }
        const d = Math.sqrt(best) + 0.10 * Math.sin(at * 3.1 + pass) + 0.06 * Math.sin(at * 9.7 + 2 * pass), o = (j * nx + i) * 3, in_ = sm(1.42, 1.02, d)
        if (d > 2.4) continue
        // The wool draws fine lines along its way.
        const here = 0.62 - 0.22 * (d / 1.2) ** 2 + 0.050 * wave(side * 2.1 + 0.15 * Math.sin(at), pass) + 0.03 * Math.sin(at * 4.3 + side)
        out[o] = Math.max(out[o]!, in_); out[o + 1] = out[o + 1]! * (1 - in_) + here * in_
        out[o + 2] = Math.max(out[o + 2]! * (1 - in_), sm(2.1, 1.5, d) * sm(1.12, 1.5, d))
    }
    return out
}
/** Crystals in the air: most of them near a place, and some near the lens. The sun is behind them, so some blaze. */
function crystals(tip: Vec3, count: number, share: number) {
    const home: Vec3[] = [], size = new Float32Array(count), color = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
        const h = (k: number) => hash(i * 1.37 + k * 17.1), close = i < count * share, a = h(1) * 6.283, r = close ? 9.5 * Math.pow(h(2), 0.75) : 0
        const y = close ? -0.8 - 15 * Math.pow(h(3), 1.4) : -2 - 19 * h(3), spread = close ? 1 : (46 + y) / 46
        home.push(close ? [tip[0] + 5.0 + r * Math.cos(a) * 1.2 - 0.16 * y, y, tip[2] - 1.6 + r * Math.sin(a) + 0.10 * y] : [tip[0] + (h(4) - 0.5) * 44 * spread + 10 * (1 - spread), y, (h(5) - 0.5) * 26 * spread - 6 * (1 - spread)])
        size[i] = 0.010 + 0.026 * Math.pow(h(6), 4)
        const b = (close ? 2.6 : 3.6) * Math.pow(h(7), 3.4) * 16
        color.set([b, b * 0.965, b * 0.90], i * 3)
    }
    return { home, size, color }
}
/** Crumbs that the glove rubs or cuts off. They fall, also when nothing else moves. */
function falling(o: NearOptions) {
    const born: { b: number; at: P; v: Vec3 }[] = [], step = 1 / 70
    const work = (t: number): P | null => {
        if (o.rub && o.rub.done(t + step) > o.rub.done(t) + 1e-5) return along(o.rub.way, o.rub.done(t))
        if (o.cut && o.done && o.done(t + step) > o.done(t) + 1e-5) { const q = penAt(o.cut, o.done(t)); return q.up > 0.1 ? null : [q.x, q.y] }
        return null
    }
    let k = 0
    const t0 = o.gloves![0]!.from
    for (let t = t0; t < t0 + 14; t += step) { const p = work(t); if (!p) continue; for (let j = 0; j < 2; j++) { k++; const h = (n: number) => hash(k * 2.31 + n * 7.7); born.push({ b: t, at: [p[0] + (h(1) - 0.5) * 2.4, p[1] - 0.8 + (h(2) - 0.5) * 1.4], v: [(h(3) - 0.5) * 16, -6 - 30 * h(4), 20 * (h(5) - 0.25)] }) } }
    return {
        at: (t: number) => { const out: Vec3[] = []; for (const c of born) { const a = t - c.b; if (a < 0) break; if (a > 0.9) continue; const d = (1 - Math.exp(-a * 3)) / 3; out.push([c.at[0] + c.v[0] * d, -1.6 + c.v[1] * d, c.at[1] + c.v[2] * a - 300 * a * a]) } while (out.length < MAXC) out.push([0, -900, 0]); return out.slice(0, MAXC) },
        size: new Float32Array(MAXC).map((_, i) => 0.03 + 0.13 * Math.pow(hash(i * 5.1), 4)),
        color: new Float32Array(MAXC * 3).map((_, i) => [2.2, 2.15, 2.05][i % 3]! * (0.35 + 0.5 * hash(Math.floor(i / 3) * 1.7))),
    }
}
/** What the film knows of snow that is near. */
const MACRO = `
vec2 nuv(vec2 p) { return (p - NBOX.xy) / NBOX.zw; }
// A finger of r goes d away from here. x is how deep, y how high its lip is.
vec2 groove(float d, float ragged) {
    float e = d + ragged, u = clamp(1.0 - e * e / 1.60, 0.0, 1.0);
    float lip = smoothstep(1.05, 1.36, e) * smoothstep(2.5, 1.3, e);
    return vec2(1.70 * pow(u, 0.50), lip);
}
// The face with no grains: how far it stands to the eye, in centimeters. smooth_ is 1 where no grain stands out, deep how far it is under the face.
float face(vec2 p, out float smooth_, out float deep) {
    vec4 a = forms(p / 61.0), b = forms(p.yx / 23.0 + 0.37), c = forms(p / 9.7 + 0.13);
    float h = 1.5 * a.x + 0.55 * b.w + 0.16 * c.x + 0.10 * c.y;
    float crumbs = b.z * 0.30 + c.z * 0.10;
    // An ice line, where the sun of one day melted the face of one snowfall, and a soft layer under it.
    float w = p.y + 10.6 + 0.5 * a.w + 0.25 * b.x;
    h += 0.42 * exp(-w * w * 9.0) - 0.35 * smoothstep(-2.6, -0.4, w) * smoothstep(0.5, -0.2, w);
    float rag = 0.16 * b.x + 0.20 * c.w + 0.10 * c.y - 0.10 * min(c.z, 0.6);
    vec2 u = nuv(p);
    vec4 g = signs(u);
    vec2 others_ = groove(g.x, rag), seven_ = groove(g.y, rag);
    vec3 r = rub(u);
    float m = smoothstep(0.35, 0.75, r.x + (0.14 * c.w + 0.10 * b.x) * step(0.02, r.x));
    // The thumb packs the snow: what was a groove stays as a soft dent, with the lines of the glove in it.
    float cut = max(others_.x, seven_.x * mix(1.0, 0.07, m)), lip = max(others_.y, seven_.y * (1.0 - m));
    h += lip * (0.20 + 0.55 * b.z + 0.38 * c.z);
    h = mix(h + crumbs, h * 0.60 - r.y + crumbs * 0.10, m * 0.95);
    h += r.z * (1.0 - m) * (0.22 + 0.75 * b.z + 0.45 * c.z) * (1.0 - smoothstep(0.4, 1.4, cut));
    if (CUT > 0.0) {
        vec2 four_ = groove(g.z, rag * 0.8);
        float on = smoothstep(CUT, CUT - 0.006, g.w);
        cut = max(cut, four_.x * on);
        h += four_.y * on * (0.25 + 0.6 * b.z + 0.4 * c.z);
    }
    deep = cut;
    smooth_ = max(m * 0.75, 0.55 * smoothstep(0.05, 0.5, cut) * smoothstep(1.7, 1.3, cut));
    // In a groove lie the crumbs of the one who cut it.
    return h - cut * (1.0 - 0.06 * b.x) + smoothstep(0.6, 1.5, cut) * (0.42 * b.z + 0.26 * c.z + 0.10 * c.x);
}
float grainsAt(vec2 p) { float k = sugar(p / 8.6).x, l = sugar(turn(p, 0.7) / 13.4 + 0.31).x; return max(k * 0.118, l * 0.18 - 0.05); }
float faceOnly(vec2 p) { float s, d; return face(p, s, d); }
float full(vec2 p, float fine) { float s, d, h = face(p, s, d); return h + fine * grainsAt(p) * mix(1.0, 0.30, s); }
float toWall(Ray ray) {
    float t = (-1.7 - ray.origin.y) / ray.direction.y, before = t;
    for (int i = 0; i < 26; i++) {
        vec3 p = ray.origin + ray.direction * t;
        float d = -p.y - full(p.xz, 1.0);
        if (d < 0.0) break;
        before = t;
        t += clamp(d * 0.75, 0.03, 0.42);
    }
    for (int i = 0; i < 4; i++) { float m = 0.5 * (before + t); vec3 p = ray.origin + ray.direction * m; if (-p.y < full(p.xz, 1.0)) t = m; else before = m; }
    return t;
}
// How much of the sun comes to a place of the wall.
float sunTo(vec3 p, vec3 l, float far, float soft) {
    float open = 1.0, t = 0.03 + 0.03 * random(8);
    for (int i = 0; i < 18; i++) {
        vec3 q = p + l * t;
        float d = -q.y - (t < 0.7 ? full(q.xz, 1.0) : faceOnly(q.xz));
        open = min(open, 0.5 + d / (soft * t * 2.0 + 0.02));
        if (open <= 0.0 || -q.y > 1.6 || t > far) break;
        t *= 1.33;
        t += 0.02;
    }
    return clamp(open, 0.0, 1.0);
}
`
const WORLD = `
float sunAll(vec3 p, vec3 L, float soft) { float g = gloveShadow(p, L, soft); return g <= 0.0 ? 0.0 : g * sunTo(p, L, 12.0, soft); }
vec3 snowLight(Ray ray, vec3 p) {
    vec3 L = normalize(sun), v = -ray.direction;
    float sm, dp, h0 = face(p.xz, sm, dp), e = 0.035, E = 0.30, g = full(p.xz, 1.0);
    vec3 nf = normalize(vec3(g - full(p.xz + vec2(e, 0.0), 1.0), -e, g - full(p.xz + vec2(0.0, e), 1.0)));
    vec3 nm = normalize(vec3(h0 - faceOnly(p.xz + vec2(E, 0.0)), -E, h0 - faceOnly(p.xz + vec2(0.0, E))));
    vec3 n = normalize(nf + nm * 0.7);
    // Sharp light, and light that went into the snow near here and came out.
    float sharp = sunAll(p + nm * 0.02, L, 0.02);
    float a = 6.2832 * random(1), far = -log(max(random(2), 0.02)) * (random(3) < 0.35 ? 0.9 : 0.22);
    vec2 q = p.xz + far * vec2(cos(a), sin(a));
    float hq = faceOnly(q);
    vec3 nq = normalize(vec3(hq - faceOnly(q + vec2(E, 0.0)), -E, hq - faceOnly(q + vec2(0.0, E))));
    float wide = sunAll(vec3(q.x, -hq - 0.05, q.y), L, 0.16) * clamp((dot(nq, L) + 0.22) / 1.22, 0.0, 1.0);
    vec3 tint = exp(-far * vec3(0.55, 0.20, 0.06));
    float deep = clamp(dp / 1.5, 0.0, 1.0);
    vec3 sunIn = SUNC * (0.50 * sharp * max(dot(n, L), 0.0) + 0.62 * wide * tint * mix(1.0, 0.30, deep));
    float cav = clamp(0.5 + (g - h0) * 4.0, 0.0, 1.0);
    float near_ = clamp(gloveSoft(p + nm * 0.8) / 0.8, 0.0, 1.0);
    float open = mix(1.0, 0.36, deep) * mix(0.75, 1.0, cav) * mix(0.35, 1.0, near_);
    // Inside, the light came through snow, and what came through is blue.
    vec3 amb = SKYC * mix(vec3(1.0), vec3(0.55, 0.92, 1.35), deep) * open * (0.62 + 0.62 * dot(n, vec3(0.10, -0.42, 0.90)) * mix(0.6, 1.0, deep)) + SUNC * mix(vec3(0.80, 0.92, 1.0), vec3(0.42, 0.74, 1.15), deep) * 0.055 * (1.0 - 0.45 * deep);
    // Wool near by throws its color on the snow.
    amb += vec3(0.75, 0.10, 0.28) * 0.09 * (1.0 - near_) * SUNC.r * 0.5;
    vec3 col = vec3(0.93, 0.945, 0.95) * mix(vec3(1.0), vec3(0.70, 0.86, 1.0), deep * 0.8);
    vec3 c = col * (sunIn + amb), H = normalize(L + v);
    for (int k = 0; k < 2; k++) {
        float cell = k == 0 ? 0.10 : 0.06;
        vec2 id = floor(turn(p.xz, float(k)) / cell);
        vec3 r = hash3(id + float(k) * 91.0) * 2.0 - 1.0;
        c += SUNC * sharp * smoothstep(0.988, 0.998, dot(normalize(nf * 0.5 + r), H)) * (k == 0 ? 5.0 : 2.5);
    }
    return c;
}
vec3 woolLight(Ray ray, vec3 p) {
    vec3 L = normalize(sun), v = -ray.direction;
    float e = 0.018;
    vec2 k = vec2(1.0, -1.0);
    vec3 n = normalize(k.xyy * gloveFull(p + k.xyy * e) + k.yyx * gloveFull(p + k.yyx * e) + k.yxy * gloveFull(p + k.yxy * e) + k.xxx * gloveFull(p + k.xxx * e));
    e = 0.25;
    vec3 ns = normalize(k.xyy * gloveSoft(p + k.xyy * e) + k.yyx * gloveSoft(p + k.yyx * e) + k.yxy * gloveSoft(p + k.yxy * e) + k.xxx * gloveSoft(p + k.xxx * e));
    vec3 uv = woolAt(p);
    float loop_ = loopsAt(uv, p), s = snowOn(p, loop_), white_ = smoothstep(0.0, 0.10, s);
    float lit = gloveShadow(p + ns * 0.25, L, 0.03), nl = dot(n, L);
    // Fine hairs in the yarn.
    float hair = forms(vec2(uv.x * 0.55 + uv.y * 0.15, uv.y * 0.9)).w;
    vec3 wool = vec3(0.54, 0.026, 0.120) * (0.42 + 0.72 * loop_ + 0.55 * hair);
    float own = clamp(gloveSoft(p + ns * 1.1) / 1.1, 0.0, 1.0) * clamp(0.3 + 0.7 * gloveSoft(p + ns * 2.6) / 2.6, 0.0, 1.0);
    float open = clamp(0.25 + 0.8 * loop_, 0.0, 1.0) * mix(0.35, 1.0, own);
    // The light of the sky, and of the snow before it, which comes back on the side that is in the shade.
    float close = clamp((-p.y - 0.3) / 5.0, 0.0, 1.0);
    vec3 m = normalize(n * 1.2 + ns);
    float skyW = clamp(0.5 + 0.5 * dot(m, normalize(vec3(0.1, -0.5, 0.85))), 0.0, 1.0), snowW = clamp(0.5 + 0.5 * dot(m, normalize(vec3(-0.35, 0.75, -0.35))), 0.0, 1.0);
    vec3 amb = (SKYC * 0.95 * skyW * skyW + SUNC * vec3(0.84, 0.92, 1.0) * 0.15 * mix(0.4, 1.0, close) * snowW * snowW) * open;
    float wrap = pow(clamp((nl + 0.14) / 1.14, 0.0, 1.0), 1.15) * mix(0.60, 1.0, open);
    vec3 c = wool * (SUNC * 1.02 * lit * wrap + amb);
    float nv = clamp(dot(ns, v), 0.0, 1.0);
    c += vec3(1.0, 0.30, 0.48) * pow(1.0 - nv, 3.5) * (SUNC * 0.07 * clamp(dot(ns, L) + 0.4, 0.0, 1.0) * lit + SKYC * 0.15);
    vec3 snow = vec3(0.93, 0.945, 0.95) * (SUNC * 0.75 * lit * clamp((nl + 0.2) / 1.2, 0.0, 1.0) + SKYC * 0.9 * open + SUNC * 0.10);
    return mix(c, snow, white_);
}
vec3 light(Ray ray) {
    bool onGlove; float fuzz; vec3 at, L = normalize(sun);
    float t = toWall(ray), g = toGlove(ray, t, fuzz, at, onGlove), f = min(t, g);
    seen(Hit(true, f, ray.origin + ray.direction * f, vec3(0.0, -1.0, 0.0), 0.0), surface(vec3(0.0), 1.0));
    vec3 c = onGlove ? woolLight(ray, ray.origin + ray.direction * g) : snowLight(ray, ray.origin + ray.direction * t);
    if (fuzz > 0.0 && !onGlove) c = mix(c, vec3(0.80, 0.10, 0.26) * (SKYC * 0.8 + SUNC * 0.75 * gloveShadow(at, L, 0.05)), fuzz * 0.40);
    return c;
}
`
/** One program for all shots that are near. */
const GLSL = `${MACRO} ${GLOVE} ${WORLD}`
