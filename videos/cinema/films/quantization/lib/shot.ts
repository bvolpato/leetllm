// Cuts, and cameras that a person holds.
import type { Node, SceneClock, ShaderCamera, Stage } from 'vizmatic/stage'
import { clamp, ease } from '../../../kit'
import type { V3 } from './world'

export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const soft = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u * u * u * (u * (u * 6 - 15) + 10) }
export const inOut = (t: number, a: number, b: number) => ease(lin(t, a, b))
export const out = (t: number, a: number, b: number, p = 3) => 1 - Math.pow(1 - lin(t, a, b), p)
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export const mixv = (a: V3, b: V3, u: number): V3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]
/** 0 to 1 with a small spring: a thing with weight that jumps into its place. */
export const snap = (t: number, at: number, life = 0.16) => (t < at ? 0 : 1 - Math.exp(-(t - at) / life * 3.2) * Math.cos((t - at) / life * 5.2))

/** The shots of a scene, one after the other. Cuts, no fades. The first one takes over from the scene before, the last one waits for the next. */
export function shots(s: Stage, c: SceneClock, list: readonly (readonly [number, () => Node | Node[]])[], last = false) {
    for (const [i, [at, make]] of list.entries()) {
        const go = () => {
            const nodes = [make()].flat()
            if (i === 0 && c.start >= 1) c.take(nodes)
            else nodes.forEach((n) => s.add(n))
            const next = list[i + 1]
            if (next) s.at(next[0], () => s.remove(...nodes))
            else if (!last) c.keep(nodes)
        }
        if (i === 0) go()
        else s.at(at, go)
    }
}
export interface Pose { eye: V3; target: V3; lens?: number; aperture?: number; focus?: number | V3; center?: readonly [number, number]; roll?: number }
/** A camera through poses, with a little breath in the hand. `hand` is in units of the scene. */
export function path(keys: readonly (readonly [number, Pose])[], hand = 0.01, way: (t: number, a: number, b: number) => number = soft) {
    return (t: number): ShaderCamera => {
        let i = 0
        while (i < keys.length - 2 && t >= keys[i + 1]![0]) i++
        const [a, from] = keys[i]!, [b, to] = keys[i + 1] ?? keys[i]!, u = a === b ? 0 : way(t, a, b)
        const e = mixv(from.eye, to.eye, u), g = mixv(from.target, to.target, u)
        const far = (p: Pose): number => { const q = p.focus ?? p.target; return typeof q === 'number' ? q : Math.hypot(q[0] - p.eye[0], q[1] - p.eye[1], q[2] - p.eye[2]) }
        return {
            eye: [e[0] + hand * Math.sin(t * 1.1), e[1] + hand * 0.5 * Math.sin(t * 0.77), e[2] + hand * Math.sin(t * 1.43 + 1)],
            target: [g[0] + hand * 0.6 * Math.sin(t * 0.9 + 2), g[1], g[2] + hand * 0.6 * Math.sin(t * 1.27)],
            lens: mix(from.lens ?? 1800, to.lens ?? from.lens ?? 1800, u), aperture: mix(from.aperture ?? 0, to.aperture ?? from.aperture ?? 0, u), focus: mix(far(from), far(to), u),
            roll: mix(from.roll ?? 0, to.roll ?? from.roll ?? 0, u),
            center: [mix(from.center?.[0] ?? 0, to.center?.[0] ?? from.center?.[0] ?? 0, u), mix(from.center?.[1] ?? 0, to.center?.[1] ?? from.center?.[1] ?? 0, u)],
        }
    }
}
export const still = (p: Pose, hand = 0.01) => path([[0, p]], hand)
