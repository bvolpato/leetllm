import { type Node, type Stage, type Vec3 } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
/** Put a picture on the stage for a time. */
export function cut(s: Stage, node: Node, from: number, to?: number) {
    s.at(from, () => s.add(node))
    if (to !== undefined) s.at(to, () => s.remove(node))
}
const soft = (u: number) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10) }
/** A value through keys, with an ease in each part. */
export const keys = (k: readonly (readonly [number, number])[], ease: (u: number) => number = soft) => (t: number): number => {
    if (t <= k[0]![0]) return k[0]![1]
    for (let i = 1; i < k.length; i++) if (t < k[i]![0]) return lerp(k[i - 1]![1], k[i]![1], ease((t - k[i - 1]![0]) / (k[i]![0] - k[i - 1]![0])))
    return k[k.length - 1]![1]
}
export const keys3 = (k: readonly (readonly [number, Vec3])[], ease?: (u: number) => number) => {
    const f = [0, 1, 2].map((m) => keys(k.map(([t, v]) => [t, v[m]!] as const), ease))
    return (t: number): Vec3 => [f[0]!(t), f[1]!(t), f[2]!(t)]
}
export const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]
/** Breath of a camera that a person holds. */
export const held = (v: Vec3, t: number, a = 0.006): Vec3 => [v[0] + a * Math.sin(t * 0.9 + 1), v[1] + a * Math.sin(t * 0.7 + 2), v[2] + a * Math.sin(t * 1.1)]
/** 0 to 1 with a small spring at the end. */
export const snap = (t: number, at: number, life = 0.5) => (t < at ? 0 : 1 - Math.exp(-(t - at) / life * 5) * Math.cos((t - at) / life * 7))
