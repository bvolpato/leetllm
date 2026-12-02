// A camera that goes from place to place: [time, eye, target, lens]. It eases between two places, and breathes a little.
import { clamp, type Vec3 } from '../../../kit'
export type Key = readonly [time: number, eye: Vec3, target: Vec3, lens?: number]
const S = (u: number) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10) }
const mix = (a: number, b: number, u: number) => a + (b - a) * u
export interface Move { eye: (t: number) => Vec3; target: (t: number) => Vec3; lens: (t: number) => number; roll: (t: number) => number }
export function path(keys: readonly Key[], breath = 1, seed = 0): Move {
    const at = (t: number): { a: Key; b: Key; u: number } => {
        let i = 0
        while (i < keys.length - 2 && t > keys[i + 1]![0]) i++
        const a = keys[i]!, b = keys[Math.min(i + 1, keys.length - 1)]!
        return { a, b, u: b[0] > a[0] ? S((t - a[0]) / (b[0] - a[0])) : 1 }
    }
    const three = (k: 1 | 2) => (t: number): Vec3 => {
        const { a, b, u } = at(t), p = [0, 1, 2].map((j) => mix(a[k][j]!, b[k][j]!, u)) as unknown as Vec3
        const d = Math.hypot(...[0, 1, 2].map((j) => mix(a[1][j]! - a[2][j]!, b[1][j]! - b[2][j]!, u))) * 0.0016 * breath * (k === 1 ? 1 : 0.55)
        return [p[0] + d * Math.sin(t * 0.53 + seed), p[1] + d * 0.5 * Math.sin(t * 0.37 + 2 + seed), p[2] + d * Math.sin(t * 0.71 + 4 + seed)]
    }
    return { eye: three(1), target: three(2), lens: (t) => { const { a, b, u } = at(t); return mix(a[3] ?? 1700, b[3] ?? 1700, u) }, roll: (t) => 0.0025 * breath * Math.sin(t * 0.43 + seed) }
}
