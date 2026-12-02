// The parts of the machine, near: a rod on an axle, a bead on the rod with a wheel beside it, a cord under the wheel and over fixed wheels.
// A rod lies along y. A lean of more than 0 lifts its far end.
import { instances3d, mesh3d, part3d, pose3d, rig3d, type Material3D, type Part3D, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { M } from './hall'

const { box, ball, lathe, merge, tube } = mesh3d
type F = (t: number) => number
const disc = (r: number, h: number, groove = 0.25) => merge([lathe([[0, -h / 2], [r, -h / 2], [r, -h / 2 + h * 0.15], [r * (1 - groove), -h * 0.12], [r * (1 - groove), h * 0.12], [r, h / 2 - h * 0.15], [r, h / 2], [0, h / 2]], { sides: 48 }), pose3d({ turn: [0, Math.PI / 2, 0] })])
const round = (r: number, l: number, bevel = 0.003) => merge([lathe([[0, -l / 2], [r - bevel, -l / 2], [r, -l / 2 + bevel], [r, l / 2 - bevel], [r - bevel, l / 2], [0, l / 2]], { sides: 40 }), pose3d({ turn: [0, Math.PI / 2, 0] })])
const bar = merge(box(0.022, 1.06, 0.007, 0.0015)), knobs = merge([ball(0.011), pose3d({ at: [0, 0.53, 0] })], [ball(0.011), pose3d({ at: [0, -0.53, 0] })])
// The bead: a turned barrel of brass with two rings.
const barrel = merge([lathe([[0, -0.034], [0.02, -0.034], [0.026, -0.03], [0.03, -0.022], [0.0275, -0.019], [0.0275, -0.016], [0.034, -0.011], [0.0365, 0], [0.034, 0.011], [0.0275, 0.016], [0.0275, 0.019], [0.03, 0.022], [0.026, 0.03], [0.02, 0.034], [0, 0.034]], { sides: 56 }), pose3d({ turn: [Math.PI / 2, 0, 0] })])
const pin = round(0.009, 0.04), flange = round(0.016, 0.006, 0.002)

export interface Bead { place: F | number; glow?: F; off?: F }
export interface RodOptions { at: Vec3; lean: F; beads: Bead[]; axle?: number; stand?: boolean; notched?: boolean; wheels?: boolean; visible?: (t: number) => boolean }
const num = (v: F | number, t: number) => (typeof v === 'function' ? v(t) : v)
/** One rod with its beads. */
export function rod(o: RodOptions): Part3D[] {
    const seat = (t: number) => pose3d({ at: [o.at[0], o.at[1], o.at[2]], turn: [o.lean(t), 0, 0] })
    const things: Part3D[] = [part3d(bar, M.steel), part3d(knobs, M.brass)]
    if (o.notched !== false) things.push(instances3d(box(0.022, 0.0012, 0.0005), { color: '#2a2117', rough: 1, shadow: false }, 52, (i) => ({ at: [0, (i - 25.5) * 0.02, 0.0037], scale: [i % 5 ? 0.45 : 1, 1, 1] })))
    for (const b of o.beads) {
        const where = (t: number) => pose3d({ at: [b.off?.(t) ?? 0, num(b.place, t), 0] })
        const material = b.glow ? { ...M.brass, color: (t: number) => (b.glow!(t) > 0.02 ? EMBER : M.brass.color), glow: (t: number) => b.glow!(t) } : M.brass
        things.push(rig3d([part3d(barrel, material), ...(o.wheels === false ? [] : [part3d(pin, M.brass, pose3d({ at: [-0.045, 0, 0] })), part3d(flange, M.brass, pose3d({ at: [-0.066, 0, 0] }))])], where))
    }
    const visible = o.visible
    const out: Part3D[] = [rig3d(things, seat)]
    if (o.stand !== false) {
        const a = o.axle ?? 0.16
        out.push(part3d(round(0.013, a), M.iron, pose3d({ at: o.at })), part3d(merge([box(0.016, 0.05, 0.3, 0.003), pose3d({ at: [0, 0, -0.14] })], [round(0.026, 0.018), pose3d({})]), M.iron, pose3d({ at: [o.at[0] - a / 2 - 0.01, o.at[1], o.at[2]] })))
    }
    if (visible) for (const p of out) (p as Part3D).visible = visible
    return out
}
export const beadAt = (at: Vec3, lean: number, place: number): Vec3 => [at[0], at[1] + place * Math.cos(lean), at[2] + place * Math.sin(lean)]

/** The only red of the film. */
export const EMBER = '#8a0c05'
const strand = merge([lathe([[0, -0.5], [1, -0.5], [1, 0.5], [0, 0.5]], { sides: 14 }), pose3d({ turn: [Math.PI / 2, 0, 0] })])
/** How far beside its bead a cord runs. */
export const BESIDE = -0.052
/** A cord through points of the plane of one x, with rounds where it turns. `ember` is how hard it is pulled. */
export function cord(points: (t: number) => Vec3[], ember: F, count: number, r = 0.0045): Part3D {
    return instances3d(strand, { color: '#cbb894', rough: 0.85, glow: 0.0001, shadow: true }, count, (i, t) => {
        const p = points(t)
        if (i >= p.length - 1) return null
        const a = p[i]!, b = p[i + 1]!, e = ember(t), dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dy, dz)
        const hum = e * 0.0016 * Math.sin(t * 160 + i * 1.3) * (i > 0 && i < p.length - 2 ? 1 : 0)
        return { at: [(a[0] + b[0]) / 2 + hum, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: [Math.atan2(dz, dy), 0, 0], scale: [r, l * 1.01, r], color: e > 0.015 ? EMBER : '#cbb894', glow: 4.2 * e }
    })
}
/** The way of a cord: from `start`, under each low wheel and over each high one, to `end`. */
export function way(start: Vec3, turns: { at: Vec3; under: boolean; r?: number }[], end: Vec3): Vec3[] {
    const out: Vec3[] = [start]
    let last: Vec3 = start
    turns.forEach((w, i) => {
        const next = i + 1 < turns.length ? turns[i + 1]!.at : end, r = w.r ?? 0.026, s = w.under ? -1 : 1
        const a0 = Math.atan2(w.at[2] - last[2], w.at[1] - last[1]), a1 = Math.atan2(next[2] - w.at[2], next[1] - w.at[1])
        for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * k / 6; out.push([w.at[0], w.at[1] - s * Math.sin(a) * r, w.at[2] + s * Math.cos(a) * r]) }
        last = w.at
    })
    out.push(end)
    return out
}
/** A fixed wheel on a bracket. */
export const fixed = (at: Vec3, r = 0.045): Part3D[] => [part3d(disc(r, 0.022), M.brass, pose3d({ at })), part3d(merge([box(0.008, 0.024, 0.3, 0.002), pose3d({ at: [0.018, 0, 0.13] })], [round(0.009, 0.05), pose3d({})]), M.iron, pose3d({ at }))]
/** A rope or a rod of one thickness between two places. */
export const link = (a: (t: number) => Vec3, b: (t: number) => Vec3, r: number, material: Material3D = M.cord): Part3D => instances3d(strand, material, 1, (_i, t) => {
    const p = a(t), q = b(t), d: Vec3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], flat = Math.hypot(d[0], d[1]), l = Math.hypot(flat, d[2])
    return { turn: [Math.atan2(d[2], flat), 0, 0], scale: [r, l, r], pose: pose3d({ at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], turn: [0, 0, Math.atan2(-d[0], d[1])] }) }
})
/** Frost: small crystals that lie on a thing and fall at a time. */
export const frost = (around: (t: number) => Vec3, spread: Vec3, count: number, fall: number, seed = 0): Part3D => instances3d(box(0.0022, 0.0022, 0.0012), { color: '#ffffff', rough: 0.4, glow: 0.35, shadow: false }, count, (i, t) => {
    const a = around(t), u = hash(i * 1.7 + seed), v = hash(i * 2.9 + seed), w = hash(i * 4.3 + seed), s = Math.max(0, t - fall - 0.25 * hash(i * 5.1))
    return { at: [a[0] + (u - 0.5) * spread[0], a[1] + (v - 0.5) * spread[1] + 0.02 * s, a[2] + Math.sqrt(Math.max(0, 1 - 4 * (u - 0.5) ** 2)) * spread[2] - 1.6 * s * s], turn: [w * 6 + s * 9 * (u - 0.5), v * 6 + s * 7, u * 6], scale: 0.5 + w }
})
