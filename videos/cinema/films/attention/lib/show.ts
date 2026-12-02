// Pieces that more than one scene shows: the hundred lights, the ring of the question, the answers, the labels.
import type { Vec3 } from '../../../kit'
import { SHUTTER, cutting, dot } from './circle'
import { TIRED, type Look } from './model'
import { addFly, type Flies, type Night } from './night'
import { clamp, hash, lerp, smooth } from './noise'
import { END, IT, RING, STONES } from './stones'
import { looksOf, seat, tint, trip, tripAt, type Trip } from './swarm'

/** The hundred lights around "it" before they go: a slow cloud. `out` is how far they came out of the dot. */
export function cloud(i: number, t: number, out: number): Vec3 {
    const D = dot(0.1), a = i * 2.39996 + t * (0.35 + 0.3 * hash(i)), up = hash(i + 3), r = (0.35 + 1.25 * hash(i + 7)) * out
    const x = Math.cos(a) * r, z = (up - 0.4) * 1.15 * out + Math.sin(t * 1.3 + i) * 0.06 * out
    return [D[0] + x + 0.2 * out, D[1] - (0.1 + 0.65 * (0.5 + 0.5 * Math.sin(a)) * r), Math.max(0.2, D[2] + z - 0.15 * out)]
}
/** Who goes where: for each of the hundred lights, its stone, from the counts. */
export function shares(count: readonly number[]): number[] { return count.flatMap((n, k) => Array.from({ length: n }, () => k)) }

/** A trip for each light, from the cloud to its stone and home to the dot. */
export function plan(stones: readonly number[], leave: (i: number, k: number) => number, go: number, back: ((i: number, k: number) => number) | null, home = 1.7, from?: (i: number, at: number) => Vec3, to?: (i: number, k: number) => Vec3): Trip[] {
    const cut = cutting().word
    return stones.map((k, i) => {
        const t0 = leave(i, k), t1 = t0 + go * (0.85 + 0.3 * hash(i * 1.7)), t2 = back ? back(i, k) : 1e6, at = from ? from(i, t0) : cloud(i, t0, 1), end = dot(0.05)
        return trip(at, [0, -1, 0.2], k, to ? to(i, k) : seat(k, cut[k]!, i * 5.7, 0.1), i + 0.5, t0, t1, t2, t2 + home * (0.85 + 0.3 * hash(i * 2.9)), end)
    })
}
const P = [0, 0, 0], Q = [0, 0, 0], K = [0, 0, 0]
/** What a light leaves behind for a moment on its way. */
export function tail(f: Flies, T: Trip, t: number, color: readonly number[], size: number, long = 0.26): void {
    if ((t < T.t0 || t > T.t1 + long) && (t < T.t2 || t > T.t3 + long)) return
    for (let k = 1; k < 9; k++) {
        const a = t - long * (k - 1) / 8 - 0.02, b = t - long * k / 8 - 0.02
        tripAt(T, a, P); tripAt(T, b, Q)
        if (Math.hypot(P[0]! - Q[0]!, P[1]! - Q[1]!, P[2]! - Q[2]!) < 0.03) continue
        const g = Math.pow(1 - k / 9, 1.7) * 0.5
        addFly(f, P, Q, color[0]! * g, color[1]! * g, color[2]! * g, -size)
    }
}
/** Draw trips. Before they go, the lights are in the cloud. Those that are home go into the dot. */
export function drawTrips(f: Flies, trips: readonly Trip[], t: number, gain: number, out: (t: number) => number, size = 0.02, moving?: (i: number, at: number) => Vec3): void {
    for (let i = 0; i < trips.length; i++) {
        const T = trips[i]!
        if (t < T.t0) {
            const p = moving ? moving(i, t) : cloud(i, t, out(t)), q = moving ? moving(i, t - SHUTTER) : cloud(i, t - SHUTTER, out(t - SHUTTER)), o = moving ? 1 : clamp(out(t) * 6)
            if (o > 0) addFly(f, p, q, gain * o, gain * 0.9 * o, gain * 0.72 * o, size)
            continue
        }
        tripAt(T, t, P); tripAt(T, t - SHUTTER, Q); tint(T, t, gain, K)
        const gone = t > T.t3 ? clamp(1 - (t - T.t3) / 0.25) : 1
        const still = t > T.t1 && t < T.t2 ? 0.45 : 1
        if (gone > 0) addFly(f, P, Q, K[0]! * gone * still, K[1]! * gone * still, K[2]! * gone * still, still < 1 ? size * 0.6 : size)
        tail(f, T, t, K, size * 0.8)
    }
}
/** How many of the trips are at the stone, or home, at a time: a part of all that go there. */
export const arrived = (trips: readonly Trip[], t: number, k: number): number => { let n = 0, all = 0; for (const T of trips) if (T.k === k) { all++; n += smooth((t - T.t1 + 0.1) / 0.3) * (1 - smooth((t - T.t2) / 0.5)) } return all ? n / Math.max(6, all) : 0 }
export const homeShare = (trips: readonly Trip[], t: number): number => trips.reduce((s, T) => s + smooth((t - T.t3 + 0.1) / 0.3), 0) / trips.length

/** A ring of light that runs out over the turf. */
export function ringAt(t: number, start: number, speed: number, color: readonly number[], gain: number): Night['ring'] {
    const age = t - start, r = 1.0 + age * speed
    if (age < 0 || r > 15) return null
    const k = gain * smooth(age / 0.18) * smooth((14.5 - r) / 6)
    return { r, wide: 0.6 + r * 0.07, light: [color[0]! * k, color[1]! * k, color[2]! * k] }
}
/** When the ring is at the stones. */
export const ringThere = (start: number, speed: number) => start + (RING - 0.6 - 1.0) / speed

/** The answer of a stone, from 0 to 1: its score, with the lowest of all at 0. */
export function answer(l: Look, k: number): number {
    const low = -1.2, high = 7.6
    return clamp((l.score[k]! - low) / ((l === TIRED ? 5.9 : high) - low))
}
/** The softmax with a sharpness: 0 is the same for all, 1 is the real one. */
export function sharp(l: Look, beta: number): number[] {
    // The stone of the marks has three tokens, so its real part counts, and not the softmax of one score.
    const e = l.weight.map((w) => Math.pow(Math.max(1e-5, w), beta)), all = e.reduce((a, b) => a + b, 0)
    return e.map((x) => x / all)
}

const SCALE = 0.056
/** The marks of a row in meters. */
export const marksOf = (v: readonly number[]): number[] => v.map((x) => clamp(x * SCALE, -0.32, 0.32))
export const labelsOf = (l: Look): number[][] => l.label.map((v) => (v.length ? marksOf(v) : new Array<number>(8).fill(0)))
/** How much each mark of a label is lit by a question: the product of the two, when it is over 0. */
export function agree(l: Look, k: number): number[] { return l.label[k]!.map((x, i) => Math.max(0, x * l.question[i]!) / 14) }

export { END, IT, lerp, looksOf }

/** A heap of lights on the turf before each stone: the place of each light, in the order of `shares`. */
export function heaps(count: readonly number[]): Vec3[] {
    const out: Vec3[] = []
    count.forEach((n, k) => {
        const s = STONES[k]!, off = s.d + 0.35 + 0.1 * Math.sqrt(n * 0.5), mx = s.at[0] - s.ay[0] * off, my = s.at[1] - s.ay[1] * off
        // Layers of discs: the lowest has half of the lights.
        let left = n, layer = 0, i = 0
        while (i < n) {
            const here = Math.max(1, Math.min(left, Math.ceil(left * 0.5)))
            for (let j = 0; j < here; j++, i++) { const r = 0.115 * Math.sqrt(j + (here > 1 ? 0.35 : 0)), a = j * 2.39996 + layer; out.push([mx + s.ax[0] * Math.cos(a) * r + s.ay[0] * Math.sin(a) * r, my + s.ax[1] * Math.cos(a) * r + s.ay[1] * Math.sin(a) * r, 0.17 + layer * 0.155]) }
            left -= here
            layer++
        }
    })
    return out
}
