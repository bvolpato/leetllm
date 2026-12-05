// The camera: poses that stand and breathe, and flights between them, each with its own way.
import type { CameraPose } from 'vizmatic/stage'
import type { V3 } from './orchard'
import { clamp, lerp, smooth, snap } from './times'

export interface Pose { eye: V3; target: V3; lens: number; focus?: V3 | number; aperture?: number; roll?: number }
export const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]
/** On a bow from a to d. */
export const bow = (a: V3, b: V3, c: V3, d: V3, u: number): V3 => [0, 1, 2].map((k) => (1 - u) ** 3 * a[k]! + 3 * (1 - u) ** 2 * u * b[k]! + 3 * (1 - u) * u * u * c[k]! + u ** 3 * d[k]!) as unknown as V3
const far = (p: Pose): number => (typeof p.focus === 'number' ? p.focus : Math.hypot(...(p.focus ?? p.target).map((v, k) => v - p.eye[k]!) as [number, number, number]))
export const blend = (a: Pose, b: Pose, u: number, v = u): Pose => ({ eye: mix3(a.eye, b.eye, u), target: mix3(a.target, b.target, v), lens: Math.exp(lerp(Math.log(a.lens), Math.log(b.lens), u)), focus: Math.exp(lerp(Math.log(far(a)), Math.log(far(b)), u)), aperture: lerp(a.aperture ?? 0.004, b.aperture ?? 0.004, u), roll: lerp(a.roll ?? 0, b.roll ?? 0, u) })
/** A stay, with a slow way from one pose to another one, or a flight. */
export interface Leg { at: number; seconds: number; to: Pose; /** The handles of its way. */ via?: readonly [V3, V3]; /** How far the look is ahead of the way, or a look of its own. */ look?: (u: number, from: Pose, to: Pose) => V3; eye?: (u: number, from: Pose, to: Pose) => V3; ease?: (u: number) => number; roll?: number; /** It turns around itself to the new look: 1 to the left, -1 to the right. */ turn?: 1 | -1 }
export const slow = (u: number): number => u
/** Fast in the middle: for flights. */
export const ramp = (u: number): number => smooth(clamp(u))
export function camera(first: Pose, legs: readonly Leg[]): (t: number) => Pose {
    const starts: Pose[] = [first]; legs.forEach((l, i) => starts.push(l.to ?? starts[i]!))
    return (t) => {
        let i = -1; while (i + 1 < legs.length && t >= legs[i + 1]!.at) i++
        if (i < 0) return first
        const l = legs[i]!, from = starts[i]!, x = clamp((t - l.at) / l.seconds), u = (l.ease ?? ramp)(x); if (x >= 1) return breathe(l.to, t)
        const p = blend(from, l.to, u); if (l.via) p.eye = bow(from.eye, l.via[0], l.via[1], l.to.eye, u); if (l.eye) p.eye = l.eye(u, from, l.to); if (l.look) p.target = l.look(u, from, l.to)
        if (l.turn) { const way = (q: Pose): V3 => [q.target[0] - q.eye[0], q.target[1] - q.eye[1], q.target[2] - q.eye[2]], a = way(from), b = way(l.to), ya = Math.atan2(a[1], a[0]), full = 2 * Math.PI; let dy = (((Math.atan2(b[1], b[0]) - ya) * l.turn) % full + full) % full; dy *= l.turn; const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]), pit = lerp(Math.atan2(a[2], la), Math.atan2(b[2], lb), u), y = ya + dy * u, r = lerp(la, lb, u); p.target = [p.eye[0] + r * Math.cos(y), p.eye[1] + r * Math.sin(y), p.eye[2] + r * Math.tan(pit)] }
        if (l.roll) p.roll = (p.roll ?? 0) + l.roll * Math.sin(Math.PI * u)
        return breathe({ ...p, ...(l.look ? { focus: lerp(far(from), far(l.to), u) } : {}) }, t)
    }
}
/** A cut, on a word or on an action. */
export const cut = (at: number, to: Pose): Leg => ({ at: snap(at), seconds: 0.0005, to })
/** A hand holds it. */
function breathe(p: Pose, t: number): Pose { const d = far(p), k = Math.min(d, 12) * 0.0014, e: V3 = [p.eye[0] + k * Math.sin(t * 0.9), p.eye[1] + k * Math.sin(t * 0.71 + 2), p.eye[2] + k * Math.sin(t * 1.07 + 1)]; return { ...p, eye: e } }
export type { CameraPose }
