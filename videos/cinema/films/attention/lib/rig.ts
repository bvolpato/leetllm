// A camera on a way through keys, and small helpers of time.
import type { Vec3 } from '../../../kit'
import type { Cam } from './night'
import { clamp, lerp, smooth } from './noise'

export interface Key { t: number; eye: Vec3; target: Vec3; lens?: number; roll?: number }
/** A smooth way through the keys: it does not stop at a key between the first and the last. */
export function way(keys: readonly Key[]): (t: number) => Cam {
    const n = keys.length, at = (k: number): Key => keys[Math.max(0, Math.min(n - 1, k))]!
    const pick = (k: Key): number[] => [...k.eye, ...k.target, k.lens ?? 1500, k.roll ?? 0]
    const all = keys.map(pick), slope = (k: number, c: number): number => {
        if (k <= 0 || k >= n - 1) return 0
        return (all[k + 1]![c]! - all[k - 1]![c]!) / (keys[k + 1]!.t - keys[k - 1]!.t)
    }
    return (t) => {
        let i = 0
        while (i < n - 2 && t > at(i + 1).t) i++
        const a = at(i), b = at(i + 1), d = Math.max(1e-6, b.t - a.t), u = clamp((t - a.t) / d), u2 = u * u, u3 = u2 * u
        const v = all[0]!.map((_, c) => (2 * u3 - 3 * u2 + 1) * all[i]![c]! + (u3 - 2 * u2 + u) * d * slope(i, c) + (3 * u2 - 2 * u3) * all[Math.min(n - 1, i + 1)]![c]! + (u3 - u2) * d * slope(i + 1, c))
        // A hand holds the camera.
        const s = (f: number, p: number) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7) * 0.4
        return { eye: [v[0]! + s(0.7, 1) * 0.012, v[1]! + s(0.6, 2) * 0.012, v[2]! + s(0.8, 3) * 0.008], target: [v[3]! + s(0.5, 4) * 0.012, v[4]!, v[5]! + s(0.55, 5) * 0.01], lens: v[6]!, roll: v[7]! }
    }
}
/** One camera after another. Each is there until the time of the next. */
export const cutTo = (...list: (readonly [number, (t: number) => Cam])[]) => (t: number): Cam => { let k = 0; while (k < list.length - 1 && t >= list[k + 1]![0]) k++; return list[k]![1](t) }

export const part = (t: number, a: number, b: number) => smooth((t - a) / (b - a))
export const span = (t: number, a: number, b: number, fade = 0.4) => Math.min(part(t, a, a + fade), 1 - part(t, b - fade, b))
export const pulse = (t: number, at: number, up: number, down: number) => (t < at ? 0 : t < at + up ? smooth((t - at) / up) : Math.exp(-(t - at - up) / down))
export const mix3 = (a: readonly number[], b: readonly number[], u: number): Vec3 => [lerp(a[0]!, b[0]!, u), lerp(a[1]!, b[1]!, u), lerp(a[2]!, b[2]!, u)]
export const flicker = (t: number, seed = 0) => 0.9 + 0.1 * (Math.sin(t * 7.3 + seed) * 0.5 + Math.sin(t * 11.9 + seed * 3) * 0.3 + Math.sin(t * 23.1 + seed * 5) * 0.2)
/** A way through places at times, as a light flies it: an arc from each to the next, with a bend to one side and up. */
export function hop(knots: readonly { t: number; p: Vec3 }[], bend = 0.22, lift = 0.16): (t: number) => Vec3 {
    return (t) => {
        let i = 0
        while (i < knots.length - 2 && t > knots[i + 1]!.t) i++
        const a = knots[i]!, b = knots[Math.min(knots.length - 1, i + 1)]!
        if (t <= a.t || a === b) return a.p
        if (t >= b.t) return b.p
        const u = (t - a.t) / (b.t - a.t), e = u * u * (3 - 2 * u), d: Vec3 = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], l = Math.hypot(...d), w = 4 * e * (1 - e), side = bend * l
        // The bend goes to the middle of the circle.
        const mx = (a.p[0] + b.p[0]) / 2, my = (a.p[1] + b.p[1]) / 2, ml = Math.hypot(mx, my) || 1
        return [a.p[0] + d[0] * e - mx / ml * side * w, a.p[1] + d[1] * e - my / ml * side * w, a.p[2] + d[2] * e + lift * l * w]
    }
}
