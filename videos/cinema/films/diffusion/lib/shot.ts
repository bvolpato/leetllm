import type { Node, SceneClock, ShaderCamera, Stage, Vec3 } from 'vizmatic/stage'
import { ease } from '../../../kit'

export const clamp01 = (u: number) => Math.max(0, Math.min(1, u))
export const lin = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const soft = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u * u * (3 - 2 * u) }
export const inOut = (t: number, a: number, b: number) => ease(lin(t, a, b))
export const out = (t: number, a: number, b: number, p = 3) => 1 - Math.pow(1 - lin(t, a, b), p)
export const mix = (a: number, b: number, u: number) => a + (b - a) * u

/** The shots of a scene, one after the other: each is on the stage until the next one is. The first comes on the cut. */
export function shots(s: Stage, c: SceneClock, list: readonly (readonly [number, () => Node])[], last = false) {
    for (const [i, [at, make]] of list.entries()) {
        if (i === 0) { const node = make(); if (c.start < 1) s.add(node); else c.take(node); hold(s, c, list, i, node, last) }
        else s.at(at, () => { const node = make(); s.add(node); hold(s, c, list, i, node, last) })
    }
}
function hold(s: Stage, c: SceneClock, list: readonly (readonly [number, () => Node])[], i: number, node: Node, last: boolean) {
    if (i < list.length - 1) s.at(list[i + 1]![0], () => s.remove(node))
    else if (!last) c.keep(node)
}
type Pose = { eye: Vec3; target: Vec3; lens?: number; aperture?: number }
/** A camera that goes from one pose to another, with a little breath in the hand. */
export function fly(from: Pose, to: Pose, a: number, b: number, way: (t: number, a: number, b: number) => number = soft, hand = 1) {
    return (t: number): ShaderCamera => {
        const u = way(t, a, b), m = (p: Vec3, q: Vec3): Vec3 => [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)]
        const e = m(from.eye, to.eye), g = m(from.target, to.target), w = hand * Math.abs(e[1]) * 0.0022
        return {
            eye: [e[0] + w * Math.sin(t * 1.1), e[1], e[2] + w * Math.sin(t * 1.43 + 1)], target: [g[0] + w * 0.6 * Math.sin(t * 0.9 + 2), g[1], g[2] + w * 0.6 * Math.sin(t * 1.27)],
            lens: mix(from.lens ?? 1680, to.lens ?? from.lens ?? 1680, u), aperture: mix(from.aperture ?? 0, to.aperture ?? from.aperture ?? 0, u),
        }
    }
}
/** The breaths of one run: from k0 to k1 in n ticks between a and b. Each is fast at its start and rests at its end. */
export function breaths(t: number, a: number, b: number, k0: number, k1: number, rush = 1): number {
    const n = Math.max(1, Math.round(Math.abs(k1 - k0))), u = Math.pow(lin(t, a, b), rush) * n, i = Math.floor(u), f = u - i
    return k0 + Math.sign(k1 - k0) * Math.min(n, i + 1 - Math.pow(1 - f, 3))
}

/** The lamp of a comparison: two panes slide together at `slide` and lock at `lock`. Both comparisons of the film have this lamp and this
 * rule, so they differ in the panes only: where both lines are, light comes through; our line with no match is dull green, and theirs is a thin edge of water. */
export function lampOf(slide: number, lock: number) {
    const u = (t: number) => t - lock
    return {
        cityAt: [0, 0] as [number, number], wide: 105, leak: 0,
        drive: (t: number) => 1.40 + u(t) * 0.006,
        city: (t: number) => mix(1, 0.6, soft(t, slide, lock - 0.4)),
        lamp: (t: number) => mix(1, 0.66, soft(t, slide, lock - 0.3)),
        rest: (t: number) => soft(t, lock - 0.06, lock),
        // The green of a line with no match goes down 3.6 s after the lock.
        alone: (t: number) => mix(1.2, 0.35, soft(u(t), 3.6, 4.2)),
        neon: (t: number) => (u(t) < 0 ? 0.45 * (1 - soft(t, slide + 0.2, lock - 0.5)) : (u(t) < 0.05 ? 1.08 : u(t) < 0.09 ? 0.3 : u(t) < 0.16 ? 0.9 : 0.52 + 0.4 * Math.exp(-(u(t) - 0.16) * 1.3))),
        blaze: (t: number) => (u(t) < 0 ? 0 : u(t) < 0.05 ? 1.0 : u(t) < 0.09 ? 0.2 : 0.50 + 0.45 * Math.exp(-(u(t) - 0.09) * 1.1)),
        exposure: (t: number) => 1.5 + (u(t) > 0 ? 0.25 * Math.exp(-u(t) * 5) : 0),
    }
}
