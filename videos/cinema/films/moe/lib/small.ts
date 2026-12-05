// The small organ in its light, with the dust of what speaks on the ground floor.
import { grains, inBeam, motes, type V3 } from './dust'
import { hall, type HallOptions } from './hall'
import { MINI, PIPES } from './layout'
import type { Pose } from './shot'

export const SUN: [number, number, number] = [0.83, -0.22, 0.5], WARM: [number, number, number, number] = [-3.3, 10.5, 2.1, 9.5]
export const LOW: [number, number, number] = [0.86, -0.10, 0.40], LOWWARM: [number, number, number, number] = [-1.25, 10.5, 1.45, 9.5]
/** The wide view of the turn. */
export const TURN: Pose = { eye: [0.9, -15.5, 1.3], target: [0.3, 4, 3.9], lens: 2100, aperture: 0.010, focus: [0, -0.2, 2] }
/** The dust of voices of floor 0: `hard` is how much a voice speaks at a time. */
export function dustOf(voices: readonly number[], hard: (i: number, t: number) => number, o: { each?: number; motes?: number; sun?: [number, number, number]; warm?: [number, number, number, number]; size?: number; strength?: number } = {}) {
    const each = o.each ?? 420, sun = o.sun ?? LOW, warm = o.warm ?? LOWWARM, g = grains(voices.map((i) => [0, i, 1] as const), each), n = voices.length * each, m = motes(o.motes ?? 1600, [-8, -3, 0.3], [9, 1.5, 4.2]), M = o.motes ?? 1600
    const lips = voices.map((i) => { const p = PIPES[i]!; return [p.x, -0.78 * p.r, 0.8 + p.foot + 0.2 * p.r] as const })
    const at = (t: number): V3[] => [...g(t).map((p, j): V3 => { const v = Math.floor(j / each), l = lips[v]!, k = Math.sqrt(Math.max(0.02, hard(voices[v]!, t))) * 1.5; return [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k] }), ...m(t)]
    const color = (t: number) => { const a = new Float32Array((n + M) * 3), ps = at(t); ps.forEach((p, j) => { const k = j < n ? Math.min(1, hard(voices[Math.floor(j / each)]!, t) * 9) : 0.5, b = (0.05 + 0.95 * inBeam(p, sun, warm)) * k; a[j * 3] = b; a[j * 3 + 1] = 0.84 * b; a[j * 3 + 2] = 0.64 * b }); return a }
    return { dust: { at, color, strength: o.strength ?? 2.2, size: o.size ?? 0.0009 } }
}
type Opt = Partial<HallOptions> & Pick<HallOptions, 'camera' | 'state'>
/** Near: a person stands at the chest. */
export const near = (name: string, o: Opt) => hall(name, { sun: LOW, warm: LOWWARM, amb: 0.12, day: 34, sunPower: 7.5, haze: 0.006, front: 0.3, samples: 16, ...o })
/** Wide: the whole organ. */
export const wide = (name: string, o: Opt) => hall(name, { sun: SUN, warm: WARM, amb: 0.14, day: 30, sunPower: 8, haze: 0.011, settle: 1, front: 0.45, samples: 16, ...o })

// Both organs in one hall: the great one (1,000 pipes) at the back, and the small one before it, at 0.42 of its own size: a chamber organ of a person's height.
export const BOTH = { layout: MINI, at: [4.6, -3.2, 0.0] as [number, number, number], scale: 0.42 }

/** The window in the back wall. It is a slit, and it opens: `u` from 0 to 1. */
export const windowAt = (u: number): readonly [number, number, number, number] => [-2.4 + 1.2 * u, 16, 0.9 + 6.1 * u, 9.6]
