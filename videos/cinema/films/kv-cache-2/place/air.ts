// What is in the air: dust in the light, sparks, embers, splinters that glint, and streams of light. All of it is a function of the time.
import { hash } from 'vizmatic/stage'

export type V3 = readonly [number, number, number]
/** One particle at a time: its place, its light, and its radius. */
export interface Grain { at: V3; light: V3; size: number }
export type Emitter = { n: number; from: number; to: number; at: (i: number, t: number) => Grain | null }
const rnd = (i: number, k: number) => hash(i * 1.37 + k * 17.3, k)
const mul = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k]
/** Dust that hangs in a box and drifts. `lit` says how much light is at a place. */
export const motes = (n: number, low: V3, high: V3, color: V3, size: number, lit: (p: V3, t: number) => number = () => 1, seed = 1, drift: V3 = [0.06, 0.02, 0.05]): Emitter => ({ n, from: -1e9, to: 1e9, at: (i, t) => {
    const p = [0, 1, 2].map((k) => { const w = high[k]! - low[k]!, v = rnd(i + seed * 91, k) * w + drift[k]! * t * (0.4 + rnd(i, k + 5)) + 0.25 * Math.sin(t * (0.3 + 0.5 * rnd(i, k + 8)) + 6.3 * rnd(i, k + 3)); return low[k]! + (((v % w) + w) % w) }) as [number, number, number]
    return { at: p, light: mul(color, lit(p, t) * (0.35 + 0.65 * Math.sin(t * (0.6 + rnd(i, 4)) + 6 * rnd(i, 9)) ** 2)), size: size * (0.5 + rnd(i, 6)) }
} })
/** A blow: grains fly out of places, fall, and fade. */
export const burst = (t0: number, n: number, place: (i: number) => V3, o: { speed?: number; up?: V3; g?: V3; drag?: number; life?: number; color: V3 | ((i: number) => V3); size?: number; spread?: V3 }): Emitter => ({ n, from: t0, to: t0 + (o.life ?? 1.4), at: (i, t) => {
    const u = t - t0, life = (o.life ?? 1.4) * (0.45 + 0.55 * rnd(i, 1))
    if (u > life) return null
    const a = rnd(i, 2) * 6.283, z = rnd(i, 3) * 2 - 1, q = Math.sqrt(1 - z * z), sp = (o.speed ?? 3) * (0.25 + rnd(i, 4)), S = o.spread ?? [1, 1, 1], d = o.drag ?? 1.6, k = (1 - Math.exp(-d * u)) / d, p0 = place(i), g = o.g ?? [0, 0, -4], up = o.up ?? [0, 0, 0], dir = [q * Math.cos(a) * S[0], q * Math.sin(a) * S[1], z * S[2]]
    return { at: [0, 1, 2].map((c) => p0[c]! + (dir[c]! * sp + up[c]!) * k + 0.5 * g[c]! * u * u) as unknown as V3, light: mul(typeof o.color === 'function' ? o.color(i) : o.color, (1 - u / life) ** 1.5 * (0.6 + 0.6 * Math.sin(u * 30 + i) ** 2)), size: (o.size ?? 0.03) * (0.5 + rnd(i, 6)) }
} })
/** Embers that rise from places, for as long as something burns. */
export const embers = (t0: number, t1: number, n: number, place: (i: number) => V3, o: { color?: V3; rise?: V3; life?: number; size?: number; wander?: number } = {}): Emitter => ({ n, from: t0, to: t1 + (o.life ?? 1.6), at: (i, t) => {
    const life = (o.life ?? 1.6) * (0.5 + 0.6 * rnd(i, 1)), born = t0 + ((t - t0 - rnd(i, 2) * life) >= 0 ? Math.floor((t - t0 - rnd(i, 2) * life) / life) * life + rnd(i, 2) * life : 1e6)
    if (born > t1 || t < born || t > born + life) return null
    const u = t - born, s = i + Math.round(born * 10) * 7, p0 = place(s), w = o.wander ?? 0.35, r = o.rise ?? [0, 0, 1.3]
    return { at: [p0[0] + r[0] * u + w * Math.sin(u * 3 + s) * u, p0[1] + r[1] * u - 0.25 * u, p0[2] + r[2] * u * (0.6 + 0.8 * rnd(s, 5)) + w * 0.3 * Math.sin(u * 5 + s * 2)], light: mul(o.color ?? [3.2, 1.1, 0.16], (1 - u / life) ** 1.2 * (0.5 + 0.8 * rnd(s, 8))), size: (o.size ?? 0.028) * (0.5 + rnd(i, 6)) }
} })
/** Light that runs from a place to another one on a bow, again and again. */
export const stream = (t0: number, t1: number, n: number, from: (i: number) => V3, to: (i: number) => V3, o: { color: (i: number) => V3; life?: number; bow?: V3; size?: number; jitter?: number; arrive?: boolean }): Emitter => ({ n, from: t0, to: t1 + (o.life ?? 1), at: (i, t) => {
    const life = (o.life ?? 1) * (0.75 + 0.5 * rnd(i, 1)), first = t0 + rnd(i, 2) * Math.max(0.01, o.arrive ? t1 - t0 : life), born = o.arrive ? first : first + Math.floor((t - first) / life) * life
    if (born > t1 || t < born || t > born + life) return null
    const x = (t - born) / life, u = x * x * (3 - 2 * x), a = from(i), b = to(i), w = o.bow ?? [0, -0.6, 0], j = o.jitter ?? 0.1, h = 4 * u * (1 - u)
    return { at: [0, 1, 2].map((c) => a[c]! + (b[c]! - a[c]!) * u + w[c]! * h * (0.5 + rnd(i, c + 3)) + j * h * Math.sin(6 * rnd(i, c + 9) + x * 5)) as unknown as V3, light: mul(o.color(i), Math.min(1, x * 8, (1 - x) * 8)), size: (o.size ?? 0.03) * (0.6 + 0.8 * rnd(i, 6)) }
} })
/** The points of a shader for emitters between two times. */
export function points(list: readonly Emitter[], from: number, to: number) {
    const use = list.filter((e) => e.to > from && e.from < to), n = Math.max(1, use.reduce((s, e) => s + e.n, 0))
    let last: { t: number; at: Float32Array; color: Float32Array; size: Float32Array } | null = null
    const now = (t: number) => {
        if (last?.t === t) return last
        const at = new Float32Array(n * 3), color = new Float32Array(n * 3), size = new Float32Array(n)
        let k = 0
        for (const e of use) for (let i = 0; i < e.n; i++, k++) { const g = t >= e.from && t <= e.to ? e.at(i, t) : null; if (g) { at.set(g.at, k * 3); color.set(g.light, k * 3); size[k] = g.size } else at.set([0, 0, -5000], k * 3) }
        return last = { t, at, color, size }
    }
    return { air: { at: (t: number) => now(t).at, color: (t: number) => now(t).color, size: (t: number) => now(t).size } }
}
