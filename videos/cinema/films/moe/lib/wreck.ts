// The pipes that fall and lie: the rigid bodies of data/fall.py, with the dents and the bends of tin. For the GPU they are lists, with boxes around them.
import { numbers } from 'vizmatic/stage'
import fall from '../data/fall.json'
import { COLS, PIPES, rnd } from './layout'

type V3 = [number, number, number]
type Q = [number, number, number, number]
const bytes = Uint8Array.from(atob(fall.data), (c) => c.charCodeAt(0)), raw = new Int16Array(bytes.buffer), N = fall.pipe.length
/** The frame of the fall in which a pipe starts to move, or Infinity for one that stays. */
export const RELEASE = new Float64Array(PIPES.length).fill(Infinity)
fall.pipe.forEach((n, j) => { RELEASE[n] = fall.start[j]! / fall.fps })
export const FALL_SECONDS = (fall.frames - 1) / fall.fps
/** The place of the middle of a pipe, and its turn as x, y, z, w. */
function poseAt(j: number, time: number): { at: V3; q: Q } {
    const last = fall.end[j]! - fall.start[j]!, u = Math.max(0, Math.min(last, time * fall.fps - fall.start[j]!)), a = Math.floor(u), b = Math.min(last, a + 1), k = u - a, A = (fall.offset[j]! + a) * 7, B = (fall.offset[j]! + b) * 7
    const g = (i: number) => raw[A + i]! * (1 - k) + raw[B + i]! * k, s = raw[A + 3]! * raw[B + 3]! + raw[A + 4]! * raw[B + 4]! + raw[A + 5]! * raw[B + 5]! + raw[A + 6]! * raw[B + 6]! < 0 ? -1 : 1
    const w = raw[A + 3]! * (1 - k) + s * raw[B + 3]! * k, x = raw[A + 4]! * (1 - k) + s * raw[B + 4]! * k, y = raw[A + 5]! * (1 - k) + s * raw[B + 5]! * k, z = raw[A + 6]! * (1 - k) + s * raw[B + 6]! * k, l = Math.hypot(w, x, y, z) || 1
    return { at: [g(0) / 1000, g(1) / 1000, g(2) / 1000], q: [x / l, y / l, z / l, w / l] }
}
const turn = (q: Q, v: V3): V3 => { const [x, y, z, w] = q, c: V3 = [y * v[2] - z * v[1] + w * v[0], z * v[0] - x * v[2] + w * v[1], x * v[1] - y * v[0] + w * v[2]]; return [v[0] + 2 * (y * c[2] - z * c[1]), v[1] + 2 * (z * c[0] - x * c[2]), v[2] + 2 * (x * c[1] - y * c[0])] }
const times = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
const rest = Array.from({ length: N }, (_, j) => poseAt(j, 1e6))
/** Where a pipe bends, how much, and around which of its own axes. A bend is in the plane of the floor, so that nothing goes into it. */
const bends = rest.map(({ q }, j) => {
    const n = fall.pipe[j]!, p = PIPES[n]!, r = rnd(n, 41)
    if (p.wood || p.h < 1.3 || r < 0.42) return null
    const back: Q = [-q[0], -q[1], -q[2], q[3]], up = turn(back, [0, 0, 1]), l = Math.hypot(up[0], up[1]) || 1, hit = impact(j)
    return { z: p.foot + (p.h - p.foot) * (0.22 + 0.5 * rnd(n, 42)), angle: (rnd(n, 43) < 0.5 ? -1 : 1) * (0.07 + 0.50 * Math.pow(rnd(n, 44), 2.4)), axis: [up[0] / l, up[1] / l] as [number, number], hit }
})
/** The time of the first hard stop. */
function impact(j: number) {
    let v = 0
    for (let f = fall.start[j]! + 2; f < fall.end[j]!; f++) {
        const a = poseAt(j, f / 30).at, b = poseAt(j, (f + 1) / 30).at, w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
        if (w < v * 0.72 && v > 0.05) return f / 30
        v = Math.max(v * 0.96, w)
    }
    return fall.end[j]! / 30
}
/** Each pipe with its first hard stop: for sounds and dust. */
export const IMPACTS = Array.from({ length: N }, (_, j) => ({ pipe: fall.pipe[j]!, time: impact(j), at: poseAt(j, impact(j)).at, h: PIPES[fall.pipe[j]!]!.h }))
// Pipes that rest near each other are in one box. The long ones are alone.
const order = Array.from({ length: N }, (_, j) => j).sort((a, b) => { const L = (j: number) => (PIPES[fall.pipe[j]!]!.h > 5 ? 1 : 0), key = (j: number) => Math.floor((rest[j]!.at[1] + 22) / 2.2) * 100 + (rest[j]!.at[0] + 13); return L(a) - L(b) || key(a) - key(b) })
export const GROUP = 9, SUPER = 8
const WIDE = 5

/** The lists at a time of the fall, in seconds from the first release. */
export function wreckAt(time: number, frame: number) {
    const list: { A: { at: V3; q: Q }; B: { at: V3; q: Q }; moves: boolean; n: number; parts: [z0: number, z1: number, bend: number, axis: [number, number]][] }[] = []
    for (const j of order) {
        const n = fall.pipe[j]!
        if (time < RELEASE[n]!) continue
        const moves = time * 30 < fall.end[j]! + 1, A = poseAt(j, time - 1 / 120), B = moves ? poseAt(j, time + 1 / 120) : A, p = PIPES[n]!, b = bends[j], k = b ? Math.max(0, Math.min(1, (time - b.hit) / 0.06)) : 0
        list.push({ A, B, moves, n, parts: b && k > 0 ? [[0, b.z, 0, b.axis], [b.z, p.h, b.angle * k, b.axis]] : [[0, p.h, 0, [1, 0]]] })
    }
    const rows: number[] = [], boxes: number[][] = []
    let lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9], start = 0, count = 0
    const close = () => { if (count > 0) boxes.push([...lo, start, ...hi, count]); lo = [1e9, 1e9, 1e9]; hi = [-1e9, -1e9, -1e9]; start = rows.length / (WIDE * 4); count = 0 }
    for (const [m, e] of list.entries()) {
        const p = PIPES[e.n]!, long = p.h > 5
        if (m > 0 && (count >= GROUP || (long && count >= 2))) close()
        for (const [z0, z1, bend, axis] of e.parts) {
            const pose = ({ at, q }: { at: V3; q: Q }): [V3, Q] => {
                const base = turn(q, [0, 0, -p.h / 2]); let b: V3 = [at[0] + base[0], at[1] + base[1], at[2] + base[2]], w = q
                if (z0 > 0) { const s = Math.sin(bend / 2), o = turn(q, [0, 0, z0]), bent = times(q, [axis[0] * s, axis[1] * s, 0, Math.cos(bend / 2)]), back = turn(bent, [0, 0, -z0]); b = [b[0] + o[0] + back[0], b[1] + o[1] + back[1], b[2] + o[2] + back[2]]; w = bent }
                return [b, w]
            }
            const [ba, qa] = pose(e.A), [bb, qb] = e.moves ? pose(e.B) : [ba, qa]
            rows.push(...ba, p.wood ? -p.r : p.r, ...qa, ...bb, e.moves ? 1 : 0, ...qb, p.foot, z1, z0, e.n + (e.parts.length > 1 && z0 === 0 ? 0.5 : 0))
            for (const [b, q] of [[ba, qa], [bb, qb]] as const) for (const z of [z0, z1]) { const c = turn(q, [0, 0, z]), R = p.r * 1.25; for (let x = 0; x < 3; x++) { lo[x] = Math.min(lo[x]!, b[x]! + c[x]! - R); hi[x] = Math.max(hi[x]!, b[x]! + c[x]! + R) } }
            count++
        }
    }
    close()
    const total = Math.max(1, rows.length / (WIDE * 4))
    if (rows.length === 0) rows.push(...new Array(WIDE * 4).fill(0))
    const supers: number[][] = []
    for (let i = 0; i < boxes.length; i += SUPER) { const part = boxes.slice(i, i + SUPER); supers.push([0, 1, 2].map((x) => Math.min(...part.map((b) => b[x]!))).concat(i, [4, 5, 6].map((x) => Math.max(...part.map((b) => b[x]!))), part.length)) }
    const all = [[supers.length, boxes.length, frame, 0, 0, 0, 0, 0], ...supers, ...boxes]
    return { list: numbers(Float32Array.from(rows), { size: [WIDE, total], channels: 4, smooth: false }), boxes: numbers(Float32Array.from(all.flat()), { size: [2, all.length], channels: 4, smooth: false }) }
}
export const NO_WRECK = { list: numbers(new Float32Array(WIDE * 4), { size: [WIDE, 1], channels: 4, smooth: false }), boxes: numbers(new Float32Array(8), { size: [2, 1], channels: 4, smooth: false }) }
/** What stands at a time of the fall. `state` is the state of the organ, and what fell is taken out of it. */
export function takeOut(state: Float32Array, time: number): Float32Array { const out = state.slice(); for (let n = 0; n < PIPES.length; n++) if (time >= RELEASE[n]!) out[n * 4] = 1; return out }
export { COLS }

export const WRECK_GLSL = `
vec3 qr(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 qi(vec4 q, vec3 v) { return v - 2.0 * cross(q.xyz, q.w * v - cross(q.xyz, v)); }
bool slab(vec3 o, vec3 inv, vec3 lo, vec3 hi) { vec3 a = (lo - o) * inv, b = (hi - o) * inv, s = min(a, b), e = max(a, b); float t = max(s.x, max(s.y, s.z)), u = min(e.x, min(e.y, e.z)); return t <= u && u > 0.0 && t < gT; }
void wreck(vec3 o, vec3 d, vec3 inv, bool any) {
    vec4 head = texelFetch(wreckBox, ivec2(0, 0), 0); int S = int(head.x);
    float ph = clamp((time - head.z) * 60.0 + 0.5, 0.0, 1.0);
    for (int s = 0; s < S; s++) {
        vec4 a = texelFetch(wreckBox, ivec2(0, 1 + s), 0), b = texelFetch(wreckBox, ivec2(1, 1 + s), 0);
        if (!slab(o, inv, a.xyz, b.xyz)) continue;
        int g0 = int(a.w), g1 = g0 + int(b.w);
        for (int g = g0; g < g1; g++) {
            vec4 c = texelFetch(wreckBox, ivec2(0, 1 + S + g), 0), e = texelFetch(wreckBox, ivec2(1, 1 + S + g), 0);
            if (!slab(o, inv, c.xyz, e.xyz)) continue;
            int n0 = int(c.w), n1 = n0 + int(e.w);
            for (int n = n0; n < n1; n++) {
                vec4 A = texelFetch(wreckList, ivec2(0, n), 0), q = texelFetch(wreckList, ivec2(1, n), 0), B = texelFetch(wreckList, ivec2(2, n), 0), K = texelFetch(wreckList, ivec2(4, n), 0);
                vec3 at = A.xyz;
                if (B.w > 0.5) { vec4 q2 = texelFetch(wreckList, ivec2(3, n), 0); if (dot(q, q2) < 0.0) q2 = -q2; q = normalize(mix(q, q2, ph)); at = mix(A.xyz, B.xyz, ph); }
                vec3 ol = qi(q, o - at), dl = qi(q, d); float r = abs(A.w), t; vec3 nn; int m;
                if (A.w > 0.0) {
                    vec4 P = vec4(r, K.x, K.y, r * 0.28 + 0.004);
                    if (K.z > 0.0) P.y = K.z;
                    vec3 o2 = ol;
                    if (pipe(ol, dl, P, gT, t, nn, m) && !(K.z > 0.0 && m == FOOT)) { met(t, qr(q, nn), m); gL = nn; gR = q; gO = ol; gD = dl; gQ = ol + dl * t; gP = vec4(r, K.x, K.y, K.z); gI = vec4(mod(floor(K.w), float(COLS)), floor(K.w / float(COLS)), -1.0, fract(K.w) > 0.25 ? 1.0 : 0.0); if (any) return; }
                } else if (box(ol, 1.0 / safe(dl), vec3(-r, -r * 1.2, K.x * 0.6), vec3(r, r * 1.2, K.y), gT, t, nn)) { met(t, qr(q, nn), WOOD); gL = nn; gR = q; gQ = ol + dl * t; gP = vec4(r, K.x * 0.6, K.y, 0.0); gI = vec4(mod(K.w, float(COLS)), floor(K.w / float(COLS)), -1.0, 0.0); gO = ol; gD = dl; if (any) return; }
            }
        }
    }
}
`
