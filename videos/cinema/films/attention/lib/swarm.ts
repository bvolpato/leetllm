// The lights: where each one is at a time. A light leaves its home, flies to a stone, stays there, and comes home with
// the color of that stone. Its way is a curve with a tremble, so a swarm is never a bundle of lines.
import type { Vec3 } from '../../../kit'
import type { Carving } from './carve'
import { hash, lerp, smooth } from './noise'
import { END, STONES, onFace } from './stones'
import { VALUE } from './model'

export const WHITE: Vec3 = [1.0, 0.9, 0.72]
export interface Trip {
    home: Vec3; a: Vec3; b: Vec3; seat: Vec3; c: Vec3; d: Vec3; end: Vec3
    k: number; seed: number
    /** When it leaves, when it is there, when it leaves the stone, and when it is home. */
    t0: number; t1: number; t2: number; t3: number
}
const bez = (p: Vec3, a: Vec3, b: Vec3, q: Vec3, u: number, c: 0 | 1 | 2) => { const v = 1 - u; return v * v * v * p[c] + 3 * v * v * u * a[c] + 3 * v * u * u * b[c] + u * u * u * q[c] }
const tremble = (seed: number, t: number, c: number) => Math.sin(t * (2.1 + hash(seed + c) * 2.2) + seed * 7.1 + c * 2) * 0.6 + Math.sin(t * (4.7 + hash(seed + c + 9) * 3) + seed * 3.3 + c) * 0.4
/** Slow at both ends. A light takes off fast and brakes late. */
const glide = (u: number) => { const s = u < 0 ? 0 : u > 1 ? 1 : u; return s * s * s * (s * (s * 6 - 15) + 10) }

/** A place on the letters of a stone, a little in front of them. */
export function seat(k: number, cut: Carving, seed: number, off = 0.1): Vec3 {
    if (k === END) {
        // The lights that wait sit all over the low stone.
        const a = (hash(seed * 3.7 + 1) - 0.5) * 1.0, z = 0.12 + 0.62 * hash(seed * 1.9 + 4)
        return onFace(END, a * Math.sqrt(1 - z * z * 0.6), z, off + 0.05 * hash(seed + 5))
    }
    const s = cut.seats[Math.floor(hash(seed * 3.7 + k * 11) * cut.seats.length)] ?? [0, 0]
    return onFace(k, s[0], STONES[k]!.face + s[1], off + 0.1 * hash(seed + 5))
}
/** The way out of a place that looks to `n`, and up. */
export function trip(home: Vec3, homeLooks: Vec3, k: number, to: Vec3, seed: number, t0: number, t1: number, t2: number, t3: number, end: Vec3 = home): Trip {
    const n: Vec3 = [-STONES[k]!.ay[0], -STONES[k]!.ay[1], 0], r = (i: number) => hash(seed * 5.3 + i) - 0.5
    const far = Math.hypot(to[0] - home[0], to[1] - home[1]), lift = 0.5 + 0.28 * far * (0.4 + hash(seed + 1))
    const ctl = (p: Vec3, way: Vec3, out: number, up: number, i: number): Vec3 => [p[0] + way[0] * out + r(i) * far * 0.34, p[1] + way[1] * out + r(i + 1) * far * 0.34, Math.max(0.15, p[2] + up + r(i + 2) * 1.5)]
    return {
        home, a: ctl(home, homeLooks, 0.6 + 0.16 * far, lift * 0.5, 10), b: ctl(to, n, 0.5 + 0.24 * far, lift * 0.35, 20), seat: to,
        c: ctl(to, n, 0.5 + 0.24 * far, lift * 0.5, 30), d: ctl(end, homeLooks, 0.5 + 0.16 * far, lift * 0.35, 40), end, k, seed, t0, t1, t2, t3,
    }
}
/** Where a light is, into `out`. Returns how far it is on its way: 0 at home, 1 at the stone, 2 home again. */
export function tripAt(T: Trip, t: number, out: number[]): number {
    const w = 0.05
    if (t <= T.t0) { for (let c = 0; c < 3; c++) out[c] = T.home[c as 0]! + tremble(T.seed, t, c) * 0.03; return 0 }
    if (t < T.t1) {
        const u = glide((t - T.t0) / (T.t1 - T.t0)), env = 0.03 + 0.26 * Math.sin(u * Math.PI)
        for (let c = 0; c < 3; c++) out[c] = bez(T.home, T.a, T.b, T.seat, u, c as 0) + tremble(T.seed, t, c) * env
        return u
    }
    if (t < T.t2) { for (let c = 0; c < 3; c++) out[c] = T.seat[c as 0]! + tremble(T.seed, t, c) * w; return 1 }
    if (t < T.t3) {
        const u = glide((t - T.t2) / (T.t3 - T.t2)), env = 0.03 + 0.26 * Math.sin(u * Math.PI)
        for (let c = 0; c < 3; c++) out[c] = bez(T.seat, T.c, T.d, T.end, u, c as 0) + tremble(T.seed, t, c) * env
        return 1 + u
    }
    for (let c = 0; c < 3; c++) out[c] = T.end[c as 0]! + tremble(T.seed, t, c) * 0.03
    return 2
}
/** The color of a light: white on its way out, and the color of the stone once it has been there. */
export function tint(T: Trip, t: number, gain: number, out: number[]): void {
    const u = smooth((t - T.t1 + 0.25) / 0.9), v = VALUE[T.k]!, boost = 1.5
    for (let c = 0; c < 3; c++) out[c] = gain * lerp(WHITE[c as 0]!, v[c as 0]! * boost, u)
}

/** A light that goes out and home again and again. The cycle starts at `from`. */
export interface Loop { T: Trip; cycle: number; phase: number }
export function loop(home: Vec3, looks: Vec3, k: number, to: Vec3, seed: number, go = 2.1): Loop {
    const stay = 0.5 + hash(seed + 2) * 0.8, rest = 0.2 + hash(seed + 3) * 0.6, out = go * (0.8 + 0.5 * hash(seed + 4))
    return { T: trip(home, looks, k, to, seed, 0, out, out + stay, out * 2 + stay), cycle: out * 2 + stay + rest, phase: hash(seed + 6) }
}
export function loopAt(L: Loop, t: number, out: number[], col: number[], gain: number): void {
    const x = (t / L.cycle + L.phase) % 1 * L.cycle
    tripAt(L.T, x, out)
    if (x > L.T.t3) for (let c = 0; c < 3; c++) col[c] = gain * 0.5 * WHITE[c as 0]!
    else tint(L.T, x, gain, col)
}
/** What a stone looks at: the middle of the circle. "it" looks to -y. */
export const looksOf = (k: number): Vec3 => [-STONES[k]!.ay[0], -STONES[k]!.ay[1], 0]
