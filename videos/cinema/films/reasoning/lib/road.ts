// The road as a picture: the walls with what is cut in them, the line of people, some of them near, planks and poles, and the weather.
import { shader, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { COAT } from './coat'
import { sheet } from './glyphs'
import { CYCLE, LINE } from './ground'
import { PASS, passTextures } from './pass'
import { CUT_GLSL, CUT_ROAD, padded, ROOM, rows, textUniforms, widthOf, type Row } from './text'
import { HAND_AT_WALL, WRIST } from './reach'
import { volume } from './hand'

type Moving<T> = T | ((t: number) => T)
const read = <T>(v: Moving<T>, t: number): T => (typeof v === 'function' ? (v as (t: number) => T)(t) : v)
export interface Day { sun: Vec3; light: Vec3; sky: Vec3; low: Vec3; high: Vec3; glare: Vec3; exposure: number }
export const unit = (v: Vec3): Vec3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] }
export const DAY = {
    /** Half past nine: the sun goes along the left wall, so a letter is a black shape. */
    morning: { sun: unit([0.26, 0.60, 0.74]), light: [2.5, 2.36, 2.12], sky: [0.082, 0.173, 0.34], low: [0.20, 0.36, 0.60], high: [0.018, 0.058, 0.170], glare: [1, 0.975, 0.93], exposure: 0.74 },
    noon: { sun: unit([0.26, 0.42, 0.87]), light: [2.6, 2.48, 2.26], sky: [0.082, 0.173, 0.34], low: [0.22, 0.38, 0.62], high: [0.018, 0.060, 0.180], glare: [1, 0.985, 0.95], exposure: 0.72 },
    /** Late: the sun lies along the road, rose white, and each print is a bowl of shadow. */
    late: { sun: unit([0.13, 0.955, 0.265]), light: [2.5, 2.06, 1.70], sky: [0.085, 0.145, 0.26], low: [0.46, 0.40, 0.42], high: [0.050, 0.082, 0.165], glare: [1, 0.90, 0.82], exposure: 0.86 },
} as const satisfies Record<string, Day>
export const between = (a: Day, b: Day, u: number): Day => { const m = (p: Vec3, q: Vec3): Vec3 => [0, 1, 2].map((i) => p[i]! + (q[i]! - p[i]!) * u) as unknown as Vec3; return { sun: unit(m(a.sun, b.sun)), light: m(a.light, b.light), sky: m(a.sky, b.sky), low: m(a.low, b.low), high: m(a.high, b.high), glare: m(a.glare, b.glare), exposure: a.exposure + (b.exposure - a.exposure) * u } }

/** Somebody. `angle` is 0 for one that looks along the road, and a quarter turn for one that looks at the left wall. `tip` is where its finger is. */
export interface Actor { x: number; y: number; angle: number; scale?: number; gait: number; reach: number; tip: Vec3; head?: [around: number, up: number]; show?: number }
export interface Prop { kind: 'plank' | 'pole' | 'tag' | 'rule'; at: Moving<Vec3>; half: Vec3; yaw?: number; tilt?: Moving<number>; text?: string; high?: number; lines?: readonly string[] }
export interface RoadOptions {
    name: string
    camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number; roll?: number }
    text?: readonly Row[]; from?: number; to?: number; done?: (t: number) => number
    day?: Moving<Day>; exposure?: (t: number) => number
    /** The line: where it walks, how far it has gone, and which of them are there. */
    line?: { x?: number; go: (t: number) => number; first: number; last: number; step?: number }
    actors?: (t: number) => readonly Actor[]
    props?: readonly Prop[]
    floor?: 'path' | 'all' | 'new'
    /** The time of the air, which can stand still. */
    now?: (t: number) => number
    /** How much snow falls, and how white the air is, from 0 to 1. */
    snow?: (t: number) => number; white?: (t: number) => number
    /** Crystals in the air: from, to, how many. */
    dust?: readonly [number, number, number]
    /** Crumbs that fall from a finger. */
    crumbs?: (t: number) => { at: Vec3[]; size: number[] }
    /** A pink fibre that our glove left: along the wall, and up. */
    fibre?: Moving<readonly [number, number, number]>
    /** A part of the wall that is full of dots: from and to a height, from and to along the wall. */
    dots?: readonly [number, number, number, number]
    steam?: number; samples?: number; vignette?: number; end?: number
}
const MAXC = 240, MAXA = 5, MAXP = 14, INK = 16
/** A light that is nowhere, so that all shots have the same lists. */
const NOWHERE = { at: [[0, 0, -9]] as Vec3[], size: 0.001, color: '#000000' }
export function road(o: RoadOptions) {
    const R = rows(o.text ?? [], o.from ?? -2, o.to ?? 40), props = o.props ?? [], actors = o.actors?.(0).length ?? 0, now = o.now ?? ((t: number) => t), L = o.line, end = o.end ?? 1
    const day = (t: number): Day => read(o.day ?? DAY.morning, t)
    // The words of planks and tags: a row for each line, with the middle of the line at 0.
    const ink: Row[] = [], first: number[] = [], high: number[] = []
    for (const p of props) { first.push(ink.length); for (const line of p.lines ?? (p.text ? [p.text] : [])) { const h = p.high ?? 0.12, wide = widthOf(line, h); ink.push({ parts: [[line, -wide / 2]], foot: 0, high: h }) } high.push(p.lines?.length ?? (p.text ? 1 : 0)) }
    const I = rows(ink, -1.6, 1.6, 0.004)
    if (props.length > MAXP || actors > MAXA || I.count > INK) throw new Error(`${o.name}: too many props or people`)
    const P = (t: number) => [...props.flatMap((p, i) => [[...read(p.at, t), p.yaw ?? 0], [...p.half, p.kind === 'pole' ? 1 : p.kind === 'tag' ? 2 : p.kind === 'rule' ? 3 : 0], [read(p.tilt ?? 0, t), first[i]!, high[i]!, p.high ?? 0.12]]), ...Array.from({ length: (MAXP - props.length) * 3 }, () => [0, 0, 0, 0])]
    const A = (t: number) => [...(o.actors?.(t) ?? []).flatMap((a) => [[a.x, a.y, a.angle, a.scale ?? 1], [((a.y + (a.scale ? 0 : 0)) / (CYCLE * (a.scale ?? 1)) % 1 + 1) % 1, a.gait, a.reach, a.show ?? 1], [...a.tip, 0], [...(a.head ?? [0, 0]), 0, 0]]), ...Array.from({ length: (MAXA - actors) * 4 }, () => [0, 0, 0, 0])]
    return shader({
        name: o.name, samples: { film: o.samples ?? 16, draft: 2 }, shutter: 1 / 60, vignette: o.vignette ?? 0.2, grain: 0.04, tone: 'film',
        camera: (t) => o.camera(t),
        exposure: (t) => day(t).exposure * (o.exposure?.(t) ?? 1),
        uniforms: {
            L: (t: number) => day(t).sun, SUNC: (t: number) => day(t).light, SKYC: (t: number) => day(t).sky, SKYLOW: (t: number) => day(t).low, SKYHIGH: (t: number) => day(t).high, GLARE: (t: number) => day(t).glare,
            NOW: now, DONE: o.done ?? 1e6, CUTS: R.count ? R.cuts : [9, -9], SNOWY: o.snow ?? 0, WHITE: o.white ?? 0, STEAM: o.steam ?? 1, FIBRE: o.fibre ?? [0, -9, 0], ENDS: end, DOTS: o.dots ?? [9, -9, 0, 0],
            GO: L ? (t: number) => L.go(t) : 0, LX: L?.x ?? LINE, FIRST: L?.first ?? 1, LAST: L?.last ?? 0, STEP: L?.step ?? 2.15, WRIST,
            ...textUniforms(R), PROPS: P, PROPN: props.length, ACT: A, ACTN: actors,
        } as never,
        textures: { ...passTextures(o.floor), sheet, layout_: padded(R.texture, ROOM.rows * ROOM.bins), ink_: padded(I.texture, INK * I.bins), handV: () => volume(HAND_AT_WALL) },
        points: { dust: o.dust ? dust(...o.dust, now) : NOWHERE, crumbs: o.crumbs ? crumbsOf(o.crumbs, day) : NOWHERE },
        glsl: GLSL,
    })
}
/** Crystals of the wind in the sun over the road, between two places along it. They turn, and so they blink. */
function dust(from: number, to: number, count: number, now: (t: number) => number) {
    const home: Vec3[] = [], size = new Float32Array(count)
    for (let i = 0; i < count; i++) { const h = (k: number) => hash(i * 1.71 + k * 9.7), z = 0.2 + 2.3 * h(3); home.push([-2.4 + (1.6 + 0.35 * z + 2.2) * h(1), from + (to - from) * Math.pow(h(2), 1.7), z]); size[i] = 0.0016 + 0.0022 * h(4) }
    const color = (t: number) => { const c = new Float32Array(count * 3), n = now(t); for (let i = 0; i < count; i++) { const b = (hash(i * 7.7) < 0.45 ? 26 : 0) * Math.pow(hash(i * 3.3), 3) * Math.pow(0.5 + 0.5 * Math.sin(n * (1.2 + 3 * hash(i * 5.1)) + i), 6); c.set([b, b * 0.97, b * 0.92], i * 3) } return c }
    const at = (t: number) => { const n = now(t); return home.map(([x, y, z], i): Vec3 => [x + 0.10 * Math.sin(n * 0.4 + i), y + 0.12 * Math.sin(n * 0.3 + i * 2), z - 0.05 * n + 0.06 * Math.sin(n * 0.7 + i * 3)]) }
    return { at, size, color }
}
function crumbsOf(f: (t: number) => { at: Vec3[]; size: number[] }, day: (t: number) => Day) {
    const pad = (a: Vec3[]): Vec3[] => Array.from({ length: MAXC }, (_, i) => a[i] ?? [0, 0, -9])
    return { at: (t: number) => pad(f(t).at), size: new Float32Array(MAXC).map((_, i) => 0.0016 + 0.0042 * Math.pow(hash(i * 4.3), 3)), color: (t: number) => { const l = day(t).light; return new Float32Array(MAXC * 3).map((_, i) => l[i % 3]! * (0.30 + 0.45 * hash(Math.floor(i / 3) * 2.7))) } }
}
const v3 = (v: readonly number[]) => `vec3(${v.map((x) => x.toFixed(4)).join(', ')})`
// Planks, poles and tags: each is three vectors: where it is and how it is turned, how large it is and what it is, how it leans and its words.
const PROPS = `
${CUT_GLSL({ ...rows([], -1.6, 1.6, 0.004), count: 16, wide: Array.from({ length: 16 }, () => 1), high: Array.from({ length: 16 }, () => [-9, 9] as const) }, { name: 'inkAt', layout: 'ink_', one: true })}
bool oneProp(int i, vec3 ro, vec3 rd, float far, out float t, out vec3 n, out vec3 q) {
    vec4 A = PROPS[i * 3], B = PROPS[i * 3 + 1], C = PROPS[i * 3 + 2];
    vec3 o = ro - A.xyz, d = rd;
    o.xy = turn(o.xy, -A.w); d.xy = turn(d.xy, -A.w); o.xz = turn(o.xz, -C.x); d.xz = turn(d.xz, -C.x);
    n = vec3(0.0); q = vec3(0.0); t = far;
    if (B.w > 0.5 && B.w < 1.5) {
        float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), c = dot(o.xy, o.xy) - B.x * B.x, h = b * b - a * c;
        if (h < 0.0) return false;
        t = (-b - sqrt(h)) / max(a, 1e-6);
        q = o + d * t;
        n = vec3(q.xy / B.x, 0.0);
        if (abs(q.z) > B.z) { t = (B.z * sign(o.z) - o.z) / d.z; q = o + d * t; n = vec3(0.0, 0.0, sign(o.z)); if (dot(q.xy, q.xy) > B.x * B.x || abs(o.z) < B.z) return false; }
        if (t < 0.0 || t > far) return false;
    } else {
        vec3 m = 1.0 / d, k = abs(m) * B.xyz, a = -m * o - k, b = -m * o + k;
        float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z);
        if (tn > tf || tn < 0.0 || tn > far) return false;
        t = tn; q = o + d * t;
        n = -sign(d) * step(a.yzx, a.xyz) * step(a.zxy, a.xyz);
    }
    n.xz = turn(n.xz, C.x); n.xy = turn(n.xy, A.w);
    return true;
}
bool toProps(Ray r, inout float t, out vec3 n, out vec3 uv, out int id) {
    bool hit = false; float s; vec3 m, q;
    n = vec3(0.0); uv = vec3(0.0); id = 0;
    for (int i = 0; i < int(PROPN + 0.5); i++) if (oneProp(i, r.origin, r.direction, t, s, m, q)) { hit = true; t = s; n = m; uv = q; id = i; }
    return hit;
}
float propShadow(vec3 p) {
    vec3 l = normalize(L + 0.006 * (vec3(random(14), random(15), random(16)) - 0.5) * 2.0), n, q; float s;
    for (int i = 0; i < int(PROPN + 0.5); i++) if (oneProp(i, p, l, 12.0, s, n, q)) return 0.0;
    return 1.0;
}
vec3 propAt(vec3 p, vec3 n, vec3 v, vec3 q, int id, float lit) {
    vec4 B = PROPS[id * 3 + 1], C = PROPS[id * 3 + 2];
    vec3 pink = vec3(0.62, 0.030, 0.135), c = pink;
    float wp = footprint(distance(p, eye));
    if (B.w > 0.5 && B.w < 1.5) {
        float tick = abs(fract(q.z * 10.0 + 0.5) - 0.5) / 10.0;
        c = mix(pink, vec3(0.02), smoothstep(0.006 + wp, 0.004, tick));
    } else {
        // Wood: boards that were painted pink, and that the weather took some of it off.
        float grain = forms(vec2(q.x * 0.35, q.z * 5.0) + float(id) * 0.37).x + 0.5 * forms(vec2(q.x * 1.1, q.z * 17.0)).w, edge = min(B.x - abs(q.x), B.z - abs(q.z));
        float worn = smoothstep(0.30, 0.62, 0.5 * forms(q.xz / 1.3 + float(id)).w + 0.35 * grain + 0.45 * exp(-edge / 0.018));
        c = mix(pink * (0.92 + 0.35 * grain), vec3(0.34, 0.27, 0.20) * (0.8 + 0.7 * grain), worn * (B.w < 0.5 ? 0.8 : 0.15));
        if (B.w > 2.5) { float at = (q.x + B.x - 0.006) * 100.0, cm = abs(fract(at + 0.5) - 0.5), five = abs(fract(at / 5.0 + 0.5) - 0.5) * 5.0; c = mix(pink, vec3(0.012), smoothstep(0.10, 0.05, cm) * step(B.y - (five < 0.3 ? 0.018 : 0.010), abs(q.y))); }
        if (abs(dot(n, v)) > 0.02 && C.z > 0.5) {
            // Words, with a brush.
            float lh = C.w * 1.45;
            for (int r = 0; r < int(C.z + 0.5); r++) {
                vec2 u = vec2(q.x, q.z + 0.5 * C.w - (0.5 * (C.z - 1.0) - float(r)) * lh);
                float d = inkAt(u + 0.002 * vec2(noise(q.xz * 60.0), noise(q.xz * 60.0 + 7.0)), int(C.y + 0.5) + r).x;
                float ink = smoothstep(C.w * 0.085 + wp, C.w * 0.085 - wp, d) * (0.80 + 0.25 * noise(vec2(q.x * 30.0, q.z * 160.0)));
                c = mix(c, vec3(0.012), clamp(ink, 0.0, 1.0) * step(-0.02, -abs(q.y) + B.y + 0.001));
            }
        }
    }
    vec3 around_ = SKYC * (0.6 + 0.4 * n.z) * 1.6 + SUNC * vec3(0.93, 0.965, 1.0) * 0.17;
    vec3 col = c * (SUNC * lit * max(dot(n, L), 0.0) + around_);
    vec3 H = normalize(L + v);
    col += SUNC * lit * 0.05 * pow(max(dot(n, H), 0.0), 30.0);
    // Snow lies on the top of a plank.
    return mix(col, vec3(0.93) * (SUNC * lit * 0.6 + around_), B.w < 0.5 ? smoothstep(B.z - 0.016 + 0.010 * noise(q.xz * vec2(40.0, 10.0)), B.z - 0.008, q.z) : 0.0);
}
`
const ACTORS = `
const vec3 HV0 = ${v3(HAND_AT_WALL.box.lo)}, HVS = ${v3(HAND_AT_WALL.box.size)};
// The hand at the wall is a volume in centimeters: along the wall, into it, up.
float gloveAt(vec3 p, vec3 tip, float k) {
    vec3 q = (p - tip) * 100.0 / k; q = vec3(q.y, -q.x, q.z);
    vec3 u = (q - HV0) / HVS, c = clamp(u, vec3(0.006), vec3(0.994));
    return (handV(c).x + length((u - c) * HVS)) * 0.0095 * k;
}
float actors(vec3 p, out float part) {
    float best = 9.0; part = 0.0;
    for (int i = 0; i < int(ACTN + 0.5); i++) {
        vec4 A = ACT[i * 4], B = ACT[i * 4 + 1], T = ACT[i * 4 + 2], H = ACT[i * 4 + 3];
        if (B.w < 0.5) continue;
        float c = cos(A.z), s = sin(A.z), k = A.w;
        vec3 e = p - vec3(A.xy, 0.0), q = vec3(e.x * c + e.y * s, -e.x * s + e.y * c, e.z) / k;
        float near_ = max(length(q.xy - vec2(-0.14, 0.12) * B.z) - 0.52 - 0.24 * B.z, q.z - 1.86);
        if (near_ > 0.12) { best = min(best, near_ * k); continue; }
        vec3 w = T.xyz + WRIST * k - vec3(A.xy, 0.0), wr = vec3(w.x * c + w.y * s, -w.x * s + w.y * c, w.z) / k;
        float pt, d = shape(q, Man(B.x, B.y, wr, B.z, H.xy, LOD, step(B.z, 0.04)), pt) * k;
        if (B.z > 0.04) { float g = gloveAt(p, T.xyz, k); if (g < d) { d = g; pt = 2.0; } }
        if (d < best) { best = d; part = pt; }
    }
    return best;
}
bool actorBox(vec3 o, vec3 d, out float a, out float b) {
    a = 1e6; b = -1e6;
    for (int i = 0; i < int(ACTN + 0.5); i++) {
        vec4 A = ACT[i * 4], B = ACT[i * 4 + 1];
        if (B.w < 0.5) continue;
        float r = A.w * (0.60 + 0.34 * B.z);
        vec3 lo = vec3(A.x - r, A.y - r, 0.0), hi = vec3(A.x + r, A.y + r, 1.85 * A.w), u = (lo - o) / d, v = (hi - o) / d, m = min(u, v), M = max(u, v);
        float n = max(max(m.x, m.y), max(m.z, 0.0)), f = min(min(M.x, M.y), M.z);
        if (n < f) { a = min(a, n); b = max(b, f); }
    }
    return a < b;
}
`
const ROAD = `
// The line: each one is STEP after the one before, at x = LX. It is always the same person, so all have one step.
Man manOf(float n, float y) { return Man(fract((n + 0.5) * 0.37 + GO / ${CYCLE.toFixed(4)}), 1.0, vec3(0.0), 0.0, vec2(0.0), LOD * step(n * STEP + GO - eye.y, 5.0), 1.0); }
float walkers(vec3 p, out float part) {
    float n = floor((p.y - GO) / STEP), y = p.y - GO - (n + 0.5) * STEP;
    part = 0.0;
    if (n < FIRST || n > LAST) return max(0.4, abs(p.y - GO - clamp(p.y - GO, FIRST * STEP, (LAST + 1.0) * STEP)));
    vec3 q = vec3(p.x - LX - 0.05 * (hash(n + 7.0) - 0.5), y, p.z);
    // Far from a body, nobody looks at its buttons.
    float near_ = max(length(q.xy) - 0.52, q.z - 1.84), d = near_ > 0.12 ? near_ : shape(q, manOf(n, y), part);
    // The next one in the line can be nearer.
    return min(d, STEP * 0.5 - abs(y) + 0.34);
}
float line(vec3 p, out float part) {
    float d = FIRST <= LAST ? walkers(p, part) : 9.0, other, w = actors(p, other);
    if (FIRST > LAST) part = other;
    if (w < d) { part = other; return w; }
    return d;
}
bool lineBox(vec3 o, vec3 d, out float a, out float b) {
    actorBox(o, d, a, b);
    if (FIRST <= LAST) {
        vec3 lo = vec3(LX - 0.50, FIRST * STEP + GO - 0.2, 0.0), hi = vec3(LX + 0.50, (LAST + 1.0) * STEP + GO + 0.2, 1.82), u = (lo - o) / d, v = (hi - o) / d, m = min(u, v), M = max(u, v);
        float n = max(max(m.x, m.y), max(m.z, 0.0)), f = min(min(M.x, M.y), M.z);
        if (n < f) { a = min(a, n); b = max(b, f); }
    }
    return a < b;
}
float toLine(Ray ray, float far, int steps) {
    float a, b, part;
    if (!lineBox(ray.origin, ray.direction, a, b) || a > far) return far;
    b = min(b, far);
    float t = a;
    for (int i = 0; i < steps; i++) {
        float d = line(ray.origin + ray.direction * t, part);
        if (d < max(0.0012, footprint(t) * 0.5)) return t;
        t += max(d * 0.85, footprint(t) * 0.6);
        if (t > b) break;
    }
    return far;
}
float lineShadow(vec3 p) {
    float a, b, part, open = propShadow(p);
    if (open <= 0.0 || !lineBox(p, L, a, b)) return open;
    float t = max(a, 0.02) + 0.02 * random(13);
    // A shadow does not know the folds of the cloth.
    LOD = 0.0;
    for (int i = 0; i < 22; i++) {
        float d = line(p + L * t, part);
        open = min(open, 0.5 + d / (0.02 * t + 0.01));
        if (open <= 0.0) break;
        t += max(d * 0.9, 0.02);
        if (t > b) break;
    }
    LOD = 1.0;
    return clamp(open, 0.0, 1.0);
}
// The white at the two ends of the road: snow smoke and steam with the sun in it.
vec3 glareAt(vec3 d) { float s = max(dot(normalize(vec3(d.xy, 0.25)), normalize(vec3(L.xy, 0.25))), 0.0); return GLARE * (1.15 + 0.9 * pow(s, 6.0)); }
float smokeAt(vec3 d, float t) { vec2 u = vec2(d.x * 1.15, d.z - 0.012) / max(abs(d.y), 0.05); float n = forms(u * 1.7 + vec2(0.004, -0.010) * NOW).x + 0.5 * forms(u * 5.0 + vec2(0.0, -0.03) * NOW).w; return ENDS * exp(-dot(u, u) / (0.0125 * (1.0 + 1.1 * n))) * smoothstep(16.0, 40.0, t); }
float hazeTo(float t) { return ENDS * (1.0 - exp(-pow(max(t - 8.0, 0.0) / 36.0, 1.8))); }
// Dust of each storm lies on its crust, and old snow is grey with it. Ice is blue.
vec3 snowColor(vec3 p, vec4 lay, float onWall, float ice) {
    vec3 col = mix(vec3(0.935, 0.945, 0.95), vec3(0.43, 0.435, 0.445), onWall * lay.y * 0.55);
    col *= 1.0 - 0.13 * onWall * lay.w - 0.05 * smoothstep(0.1, 0.5, forms(p.yz / 2.1 + p.x).w);
    return mix(col, vec3(0.70, 0.82, 0.90), ice * 0.5);
}
// Snow: the light of the sun that is sharp, and light that went into the snow near here and came out. people is the shadow of those who stand around.
vec3 snowAt(vec3 p, vec3 n, vec3 ns, vec3 v, float t, float open, float people) {
    float side = p.x < 0.0 ? -1.0 : 1.0, wp = footprint(t);
    float onWall = smoothstep(0.25, 0.6, abs(n.x));
    vec4 lay = wallOf(p.yz, side);
    float up = topOf(p.y, side) - p.z;
    bool near_ = t < 15.0;
    float sharp = 0.0, wide = 0.0, around_ = open * people;
    if (around_ > 0.0) {
        vec3 q = p + ns * 0.004;
        for (int k = 0; k < 2; k++) {
            float sun = nearSun(q, ns, k == 0 ? 0.02 : 0.26, k == 0 ? (near_ ? 13 : 9) : 8, k == 0 ? 0.9 : 0.4);
            if (k == 0) {
                sharp = around_ * sun;
                wide = sharp;
                if (!near_) break;
                vec3 x = normalize(cross(ns, vec3(0.21, 0.35, 0.9))), y = cross(x, ns);
                float a = 6.2832 * random(1), far = -log(max(random(2), 0.02)) * (random(3) < 0.35 ? 0.009 : 0.0025);
                q = p + (x * cos(a) + y * sin(a)) * far;
                float oq = openSky(q);
                q += ns * (max(-solid(q, 1.0), 0.0) + 0.0015);
                wide = oq * people;
            } else wide *= sun;
        }
    }
    // How deep in a cut of a finger it is: light does not find its way there.
    float deep = 0.0;
    if (side < 0.0 && (p.z > CUTS.x && p.z < CUTS.y || p.z > DOTS.x && p.z < DOTS.y && p.y > DOTS.z && p.y < DOTS.w)) deep = clamp((lay.x - (p.x + WX + lean(p.z)) - 0.002) / 0.012, 0.0, 1.0);
    float nl = dot(n, L), nsl = dot(ns, L);
    wide *= mix(1.0, 0.16, deep) * mix(0.45, 1.0, smoothstep(-0.55, 0.15, nl));
    // A finger packs the snow in its groove: it is grey, and the sun that gets in does not get out.
    float packed = mix(1.0, 0.24, deep);
    vec3 lit = packed * SUNC * (0.50 * sharp * max(nl, 0.0) + 0.60 * wide * clamp((nsl + 0.22) / 1.22, 0.0, 1.0) * vec3(0.97, 0.985, 1.0));
    // The other wall, which has the sun, and the sky.
    float dark = 0.0;
    for (int i = 1; i <= 3; i++) { float h = 0.035 * float(i * i) + wp; dark += clamp(solid(p + ns * h, 1.0) / h, 0.0, 1.0); }
    dark = mix(0.40, 1.0, dark / 3.0) * mix(1.0, 0.27, deep);
    vec3 sky = SKYC * (0.62 + 0.38 * n.z + 0.20 * dot(n, vec3(0.0, 0.6, 0.0))) * mix(0.75, 1.15, smoothstep(0.0, 4.0, p.z));
    vec3 bounce = SUNC * vec3(0.74, 0.89, 1.0) * (side > 0.0 ? 0.032 : 0.040);
    float ice = onWall * lay.z * 0.7;
    vec3 col = snowColor(p, lay, onWall, ice);
    // A fibre of pink wool.
    if (FIBRE.z > 0.5) { vec2 u = p.yz - FIBRE.xy; u.y += 0.012 * sin(u.x * 70.0) + 0.3 * u.x; float w = smoothstep(0.0016 + wp, 0.0008, abs(u.y)) * step(abs(u.x), 0.045) + smoothstep(0.0016 + wp, 0.0008, abs(u.x * 0.8 + u.y - 0.008 * sin(u.y * 90.0))) * step(abs(u.y), 0.03); col = mix(col, vec3(0.75, 0.03, 0.17), min(w, 1.0)); dark = mix(dark, 1.0, 0.6 * min(w, 1.0)); }
    vec3 c = col * (lit + (sky + bounce) * dark);
    // The sun comes through the crest, and deep in the snow the light is blue.
    c += col * SUNC * vec3(1.0, 0.90, 0.78) * (side > 0.0 ? 0.34 : 0.16) * exp(-max(up, 0.0) / 0.16) * (1.0 - sharp);
    c *= mix(vec3(1.0), vec3(0.84, 0.93, 1.0), (1.0 - dark) * 0.75);
    // Ice has a shine, and grains have glints.
    vec3 H = normalize(L + v);
    if (near_ && sharp > 0.02) {
        for (int k = 0; k < 2; k++) {
            float cell = (k == 0 ? 0.0032 : 0.0075) * max(1.0, wp / 0.0022);
            vec3 q = p / cell + float(k) * 7.3, id = floor(q), r = hash3(id) * 2.0 - 1.0;
            float dot_ = smoothstep(0.40, 0.18, length(q - id - 0.5 - 0.2 * r));
            c += SUNC * sharp * dot_ * smoothstep(0.988, 0.998, dot(normalize(n * 0.4 + r), H)) * (k == 0 ? 5.0 : 4.0) * (0.0022 / max(wp, 0.0022));
        }
        c += ice * (skyAt(reflect(-v, n)) * 0.25 + SUNC * sharp * pow(max(dot(n, H), 0.0), 60.0) * 0.8);
    }
    return c;
}
// Snow in a mirror of water: only its large forms.
vec3 snowFar(vec3 p, vec3 n, vec3 ns) {
    float side = p.x < 0.0 ? -1.0 : 1.0, onWall = smoothstep(0.25, 0.6, abs(n.x)), open = openSky(p), up = topOf(p.y, side) - p.z;
    vec4 lay = wallOf(p.yz, side);
    vec3 lit = SUNC * open * (0.50 * max(dot(n, L), 0.0) + 0.60 * mix(0.45, 1.0, smoothstep(-0.55, 0.15, dot(n, L))) * clamp((dot(ns, L) + 0.22) / 1.22, 0.0, 1.0) * vec3(0.97, 0.985, 1.0));
    vec3 sky = SKYC * (0.62 + 0.38 * n.z + 0.20 * dot(n, vec3(0.0, 0.6, 0.0))) * mix(0.75, 1.15, smoothstep(0.0, 4.0, p.z)), bounce = SUNC * vec3(0.74, 0.89, 1.0) * (side > 0.0 ? 0.032 : 0.040);
    vec3 col = snowColor(p, lay, onWall, onWall * lay.z * 0.7);
    return col * (lit + sky + bounce) + col * SUNC * vec3(1.0, 0.90, 0.78) * (side > 0.0 ? 0.34 : 0.16) * exp(-max(up, 0.0) / 0.16) * (1.0 - open);
}
vec3 clothAt(vec3 p, vec3 n, vec3 v, float part, float lit, float dark, float near_) {
    float nv = max(dot(n, v), 0.0), nl = max(dot(n, L), 0.0);
    // Wool: black, dull, and its nap takes light from the side. White walls light it from all sides.
    float nap = near_ > 0.01 ? 0.9 * noise(p * 420.0) + 0.6 * noise(p * 170.0) + 0.5 * noise(p * vec3(60.0, 60.0, 26.0)) : 0.0;
    vec3 col = (part > 2.5 ? vec3(0.012) : vec3(0.034, 0.034, 0.037)) * (1.0 + 0.45 * nap * near_);
    vec3 around_ = SKYC * (0.55 + 0.45 * n.z) * 1.5 + SUNC * vec3(0.93, 0.965, 1.0) * 0.16 * (0.30 + 0.70 * max(-n.x, 0.0) + 0.25 * max(n.x, 0.0) + 0.20 * max(-n.z, 0.0));
    vec3 c = col * (SUNC * 1.1 * lit * nl + around_ * dark);
    // The light of the snow lies on each edge of the cloth: a rim.
    float rim = pow(1.0 - nv, 4.0);
    c += rim * (0.085 * around_ * dark + 0.10 * SUNC * lit * max(dot(n, L) * 0.5 + 0.5, 0.0) + 0.030 * SUNC * max(-n.x, 0.0) * dark);
    // Snow that fell on the shoulders and on the hood, and did not melt yet.
    if (near_ > 0.3 && part < 1.5) {
        float lies = smoothstep(0.10, 0.75, n.z) * smoothstep(-0.15, 0.40, forms(p.xy / 0.55 + p.z).x + 0.4 * forms(p.yx / 0.17 + p.z).w);
        vec3 vo = voronoi(p * 130.0);
        float fleck = smoothstep(0.30, 0.12, vo.x + 0.25 * (1.0 - lies)) * step(0.35, vo.z) * lies;
        c = mix(c, vec3(0.92, 0.94, 0.95) * (SUNC * lit * (0.25 + 0.6 * nl) + around_ * dark), clamp(fleck * 1.2, 0.0, 1.0) * near_ * 0.9);
    }
    return c;
}
// What a mirror of water sees: the walls, the line, the sky, and the white at the end.
vec3 mirrored(Ray r) {
    float t = 60.0;
    float tw = r.direction.x < 0.0 ? (-WX - r.origin.x) / min(r.direction.x, -1e-4) : (WX - r.origin.x) / max(r.direction.x, 1e-4);
    vec3 p = r.origin + r.direction * tw, c;
    float side = r.direction.x < 0.0 ? -1.0 : 1.0;
    if (tw < 200.0 && p.z < topOf(p.y, side)) {
        t = tw;
        vec3 n = normalize(vec3(-side, 0.20 * forms(p.yz / 0.9).x, 0.25 * forms(p.yz / 0.7 + 0.3).w));
        c = snowFar(p, n, vec3(-side, 0.0, 0.0));
    } else { c = skyAt(normalize(vec3(r.direction.xy, abs(r.direction.z)))); t = 200.0; }
    LOD = 0.0; float l = toLine(r, min(t, 40.0), 18); LOD = 1.0;
    if (l < min(t, 40.0) - 0.01) { c = vec3(0.020, 0.021, 0.024); t = l; }
    return mix(c, glareAt(r.direction), hazeTo(t) * (t > 150.0 ? exp(-abs(r.direction.z) * 13.0 - 60.0 * r.direction.z * r.direction.z) : 1.0));
}
// Wet asphalt: its own light, and the ray that its mirror sends with its weight.
vec3 roadAt(vec3 p, vec3 v, float t, float s, float open, float people, out Ray mirror, out float weight) {
    float wp = footprint(t);
    // Stones in the asphalt, and water that fills what lies low.
    float grit = (sugar(turn(p.xy, 0.4) / 0.71).x + forms(p.xy / 0.31).x) * smoothstep(0.006, 0.002, wp);
    vec4 f = forms(p.xy / 2.7), g = forms(p.xy / 0.9 + 0.3);
    float pool = smoothstep(-0.10, 0.16, 0.75 * f.x + 0.35 * g.w + 0.22 * s + 0.06);
    vec2 tw = turn(p.xy, 0.7);
    vec3 m = normalize(vec3(0.0, 0.0, 1.0) + (1.0 - pool) * vec3(forms(p.xy / 0.47).x + forms(tw / 0.23).w, forms(p.yx / 0.43 + 0.2).x + forms(tw.yx / 0.21).w, 0.0) * 0.15 * smoothstep(0.012, 0.003, wp) + pool * 0.006 * vec3(noise(p.xy * 9.0 + NOW * 0.6), noise(p.xy * 9.0 + 7.0 - NOW * 0.5), 0.0));
    vec3 r = glossy(-v, m, mix(0.34, 0.035, pool), 1);
    float nv = max(dot(m, v), 0.02);
    weight = (mix(0.02, 0.028, pool) + 0.97 * pow(1.0 - nv, 5.0)) * mix(0.75, 1.0, pool);
    mirror = Ray(p + vec3(0.0, 0.0, 0.01), vec3(r.xy, abs(r.z)));
    vec3 tar = mix(vec3(0.030, 0.030, 0.031), vec3(0.016, 0.016, 0.017), pool) * (0.6 + 0.9 * (1.0 - grit));
    return tar * (SUNC * open * people * max(m.z * L.z, 0.0) + SKYC + SUNC * 0.10);
}
float air(vec3 p) {
    float low = exp(-max(p.z, 0.0) * 1.5), n = forms(vec2(p.x * 0.5 + 0.16 * p.z, p.y / 6.0 + 0.1 * p.z) + vec2(0.01, 0.02) * NOW).x + 0.6 * forms(vec2(p.x / 1.9, p.z / 1.4 + p.y / 7.0) - vec2(0.0, 0.10) * NOW).w;
    return STEAM * 0.10 * low * smoothstep(0.02, 0.6, n) * step(abs(p.x), WX) * smoothstep(2.5, 6.0, distance(p.xy, eye.xy)) + 0.0015;
}
vec3 airLight(vec3 p) { return SUNC * (0.05 + 0.36 * openSky(p)); }
vec3 wideRoad(Ray ray) {
    vec3 v = -ray.direction, pn, uv, c = vec3(0.0), n = vec3(0.0), ns = vec3(0.0), p, sp;
    float far = 90.0, t = toSolid(ray, far, 1.0), l = toLine(ray, t, 90), pt = min(l, t), at = t, part = 0.0, dark = 1.0, snow = 1.0;
    int id, what = 0;
    vec4 fl = vec4(0.0);
    // What the ray meets: 1 is snow, 2 the road with slush on it, 3 somebody, 4 a plank.
    if (toProps(ray, pt, pn, uv, id)) { what = 4; at = pt; } else if (l < t) { what = 3; at = l; } else if (t < far) what = 1;
    p = ray.origin + ray.direction * at;
    float wp = footprint(at);
    if (what == 4) { n = pn; sp = p + pn * 0.004; }
    else if (what == 3) {
        float e = max(0.002, wp), k, w = 0.0;
        // The direction of the cloth, what it is, and how open it is there, in one loop.
        for (int i = 0; i < 6; i++) {
            vec3 d = i < 4 ? vec3(i == 0 || i == 3 ? 1.0 : -1.0, i == 2 || i == 3 ? 1.0 : -1.0, i == 1 || i == 3 ? 1.0 : -1.0) : vec3(0.0);
            float q = line(i < 4 ? p + d * e : i == 4 ? p : p + n * 0.09, k);
            if (i < 4) n += d * q; else if (i == 4) part = k; else w = q;
            if (i == 3) n = normalize(n);
        }
        dark = clamp(0.35 + 0.65 * w / 0.09, 0.2, 1.0) * mix(0.45, 1.0, smoothstep(0.1, 1.0, p.z));
        sp = p + n * 0.02;
    } else if (what == 1) {
        normals(p, 0.018 + wp, max(0.0011, wp * 0.9), 1.0 + smoothstep(0.0024, 0.0008, wp), ns, n);
        fl = floorOf(p.xy);
        if (p.z < 0.12 && ns.z > 0.8 && abs(p.x) < WX) { what = 2; snow = smoothstep(0.22, 0.80, fl.y + 0.22 * forms(p.xy / 0.23).x + 0.16 * forms(p.xy / 0.083).w + 7.0 * (p.z - 0.022)); }
        sp = p + ns * 0.01;
    }
    float open = what > 0 ? openSky(p) : 0.0, people = open > 0.0 ? lineShadow(sp) : 1.0;
    if (what == 4) c = propAt(p, pn, v, uv, id, open * people);
    else if (what == 3) c = clothAt(p, n, v, part, open * people, dark, smoothstep(9.0, 4.0, l));
    else if (what > 0) {
        Ray mirror[2]; float weight[2];
        weight[0] = 0.0; weight[1] = 0.0;
        vec3 wet = vec3(0.0), slush = vec3(0.0);
        if (what == 2 && snow < 0.99) { wet = roadAt(p, v, t, fl.y, open, people, mirror[0], weight[0]); weight[0] *= 1.0 - snow; }
        if (what == 1 || snow > 0.01) slush = snowAt(p, n, ns, v, t, open, people);
        if (what == 2) {
            // Slush is snow with water in it: grey, and it shines. Sand of the road lies in it, and at its edge it is ice and water.
            float soak = fl.w, edge = smoothstep(1.02, 0.35, fl.y);
            float sand = smoothstep(0.25, 0.05, voronoi(p.xy * 46.0).x) * smoothstep(0.05, 0.5, forms(p.xy / 1.9).w + 0.5 * forms(p.xy / 0.5).x + 0.10 + 0.4 * smoothstep(0.9, 0.2, abs(abs(p.x - 0.07) - 1.15))) * smoothstep(0.010, 0.003, wp);
            slush *= mix(vec3(0.80, 0.815, 0.83), vec3(0.23, 0.25, 0.275), clamp(soak + 0.5 * edge, 0.0, 1.0)) * (1.0 - 0.65 * sand);
            if (soak > 0.02 && snow > 0.01) { vec3 r = reflect(-v, n); mirror[1] = Ray(p + n * 0.02, normalize(vec3(r.xy, abs(r.z) + 0.02))); weight[1] = snow * soak * (0.03 + 0.6 * pow(1.0 - max(dot(n, v), 0.0), 5.0)); }
        }
        c = what == 1 ? slush : mix(wet, slush, snow);
        for (int k = 0; k < 2; k++) if (weight[k] > 0.0) c += weight[k] * mirrored(mirror[k]);
    } else c = skyAt(ray.direction);
    float hz = hazeTo(at) * (at >= far ? exp(-max(ray.direction.z, 0.0) * 13.0 - 60.0 * ray.direction.z * max(ray.direction.z, 0.0)) : 1.0);
    hz = 1.0 - (1.0 - hz) * (1.0 - 0.98 * smokeAt(ray.direction, at));
    c = mix(c, glareAt(ray.direction), hz);
    // The wind takes snow off the crest before the sun.
    if (ray.direction.x > 0.02) {
        float tc = (WX + 0.35 - ray.origin.x) / ray.direction.x;
        vec3 p = ray.origin + ray.direction * tc;
        float up = p.z - topOf(p.y, 1.0);
        if (tc < at + 3.0 && tc < 60.0 && up > -0.3) {
            float plume = forms(vec2(p.y / 7.0 + 0.10 * p.z, p.z / 3.2) + vec2(0.0, -0.03) * NOW).x + 0.5 * forms(vec2(p.y / 1.7 + 0.2 * p.z, p.z / 1.1) + vec2(0.02, -0.10) * NOW).w;
            c += SUNC * 0.42 * exp(-max(up, 0.0) / 0.30) * smoothstep(-0.02, 0.55, plume + 0.12) * smoothstep(-0.3, 0.05, up) * exp(-tc / 30.0);
        }
    }
    seen(Hit(true, at, ray.origin + ray.direction * at, vec3(0.0, 0.0, 1.0), 0.0), surface(vec3(0.0), 1.0));
    // Steam goes up from what is wet and in the sun.
    if (STEAM > 0.01) { vec4 s4 = throughAir(ray, min(at, 26.0), 5); c = c * s4.a + s4.rgb; }
    if (SNOWY > 0.001) { float k = 1.0 - exp(-SNOWY * min(at, 30.0) * 0.16); c = mix(c, GLARE * (0.72 + 0.12 * forms(ray.direction.yz * 0.9 + NOW * vec2(0.1, 0.02)).x), k); c += 0.75 * GLARE * snowfall(ray, at, SNOWY * 1.6); }
    float gust = 0.94 * clamp(WHITE * 1.7 - 0.7 * (0.5 + 0.9 * forms(vec2(ray.direction.y * 0.5 - NOW * 0.45, ray.direction.z * 0.9)).x), 0.0, 1.0);
    return mix(c, GLARE * 1.25, gust);
}
`
/** One program for all shots of the road: what differs between them is in uniforms and textures of one size. */
const GLSL = `float LOD = 1.0; ${CUT_ROAD} ${PASS} ${COAT} ${PROPS} ${ACTORS} ${ROAD} vec3 light(Ray ray) { return wideRoad(ray); }`
