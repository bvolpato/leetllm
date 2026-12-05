// What is in the air, as points: snow, leaves, petals and frost. All of it is a function of the time.
import { hash } from 'vizmatic/stage'
import { angleOf, ground, R, spot } from './year'
import type { V3 } from './orchard'

const rnd = (i: number, k: number) => hash(i * 1.37 + k * 17.3, k)
const wrap = (v: number, w: number) => ((v % w) + w) % w
export interface FallOptions { n: number; low: V3; high: V3; /** Meters in a second. */ way: V3; size: readonly [number, number]; color: (i: number) => V3; strength: number; cover?: number; seed?: number; sway?: number; /** A leaf is longer than it is wide: how long. */ long?: number; /** Is it there? */ on?: (t: number) => number }
/** Things that fall through a box of the world, over and over. */
export function fall(o: FallOptions) {
    const at = (t: number, i: number, dt = 0): [number, number, number] => [0, 1, 2].map((c) => { const w = o.high[c]! - o.low[c]!, v = rnd(i + (o.seed ?? 0) * 99, c) * w + o.way[c]! * (0.7 + 0.6 * rnd(i, 5)) * (t + dt) + (c < 2 ? (o.sway ?? 0.15) * Math.sin((t + dt) * (0.8 + rnd(i, 6)) + 6.3 * rnd(i, 7 + c)) : 0); return o.low[c]! + wrap(v, w) }) as [number, number, number]
    const colors = Float32Array.from({ length: o.n * 3 }, (_, q) => o.color(Math.floor(q / 3))[q % 3]! * o.strength), sizes = Float32Array.from({ length: o.n }, (_, i) => o.size[0] + (o.size[1] - o.size[0]) * rnd(i, 4) ** 2)
    return {
        at: (t: number) => { const out = new Float32Array(o.n * 3).fill(-5000); if (o.on && o.on(t) <= 0) return out; for (let i = 0; i < o.n; i++) out.set(at(t, i), i * 3); return out },
        ...(o.long ? { tail: (t: number) => { const out = new Float32Array(o.n * 3); for (let i = 0; i < o.n; i++) { const p = at(t, i), a = 6.283 * rnd(i, 11) + t * (1 + 3 * rnd(i, 12)), b = 3 * rnd(i, 13) + t * 1.7; out.set([p[0] + o.long! * Math.cos(a) * Math.cos(b), p[1] + o.long! * Math.sin(a) * Math.cos(b), p[2] + o.long! * Math.sin(b)], i * 3) } return out } } : {}),
        color: colors, cover: o.cover ?? 0.9,
        // It is gone at the border of its box, so that the shutter does not draw its way back.
        size: (t: number) => { const out = new Float32Array(o.n).fill(1e-5); if (o.on && o.on(t) <= 0) return out; for (let i = 0; i < o.n; i++) { const p = at(t, i); let k = 1; for (const c of [0, 1, 2]) { const w = o.high[c]! - o.low[c]!, u = Math.min(p[c]! - o.low[c]!, o.high[c]! - p[c]!) / w; k = Math.min(k, Math.max(0, (u - 0.012) * 30)) } out[i] = sizes[i]! * Math.max(1e-5, Math.min(1, k)) } return out },
    }
}
/** The falls of a world, each with its own name. */
export const joined = (list: readonly ReturnType<typeof fall>[]): Record<string, unknown> => Object.fromEntries(list.map((f, i) => [`fall${i}`, f]))
const gold: V3 = [1.0, 0.62, 0.16], pale: V3 = [0.75, 0.95, 0.45], pink: readonly V3[] = [[1.0, 0.55, 0.66], [1.0, 0.86, 0.88]], leafs: readonly V3[] = [[0.95, 0.42, 0.04], [0.85, 0.20, 0.03], [0.95, 0.58, 0.08]], frost: V3 = [0.75, 0.88, 1.0]
/** The weather of a tree that bursts where a beam has landed: dust of the sun, leaves, frost. */
export function bursts(list: readonly (readonly [day: number, at: number, high: number])[], each = 26, size = 1) {
    const n = list.length * each, pos = (t: number, q: number): [number, number, number] => { const [d, t0, high] = list[Math.floor(q / each)]!, u = t - t0, i = q; if (u < 0 || u > 5) return [0, 0, -5000]; const [x, y] = spot(d, R - 0.8), a = 6.283 * rnd(i, 1), out = 1 - Math.exp(-u * 2.6), v = 0.4 + 2.2 * rnd(i, 2) ** 1.6, an = angleOf(d), z0 = ground(x, y) + high; return [x + (Math.cos(a) * v * 0.9 + Math.sin(an) * 0.9) * out, y + (Math.sin(a) * v * 0.9 + Math.cos(an) * 0.9) * out, z0 + (rnd(i, 3) * 1.7 - 0.6) * out + (d < 250 ? 0.14 : -0.22) * u] }
    return {
        at: (t: number) => { const a = new Float32Array(n * 3); for (let q = 0; q < n; q++) a.set(pos(t, q), q * 3); return a },
        color: (t: number) => { const a = new Float32Array(n * 3); for (let q = 0; q < n; q++) { const [d, t0] = list[Math.floor(q / each)]!, u = t - t0, k = u < 0 || u > 5 ? 0 : Math.min(1, u * 8) * Math.max(0, 1 - u / (1.4 + 1.8 * rnd(q, 8))), c = d < 62 || d >= 336 ? frost : d < 80 ? pale : d < 152 ? pink[q % 2]! : d < 258 ? gold : leafs[q % 3]!; a.set([c[0] * k * 2.6, c[1] * k * 2.6, c[2] * k * 2.6], q * 3) } return a },
        size: Float32Array.from({ length: n }, (_, q) => (0.035 + 0.05 * rnd(q, 9) ** 2) * size), cover: 0,
    }
}
