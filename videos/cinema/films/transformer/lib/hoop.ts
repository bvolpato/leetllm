// The hoop with its lamps, the round wall around it, mirrors and glass bells.
import { mesh3d, type Part3D } from 'vizmatic/stage'
import { mix, noise } from '../../../kit'
import { BRASS, GLASS, IRON, bellMesh, box, chimneyMesh, coreMesh, flameMesh, flicker, fontMesh, instances3d, lathe, mirrorMesh, part3d, plate, pose3d, rig3d, tube, type Vec3 } from './lamp'
import { GREEN } from './outside'
import { lamps } from './model'

export const N = lamps.length, R = 1.1, STEP = 0.375
/** The lamps stand in their order around an open ring. The gap is at the far side from lamp 7. */
export const angle = (i: number) => -Math.PI / 2 + (i - 7) * STEP
export const at = (i: number, r = R, z = 0): Vec3 => [Math.cos(angle(i)) * r, Math.sin(angle(i)) * r, z]
export const FIRE = 0.178
type T<V> = (t: number) => V
/** A mirror: how far it is up, the lamp that it looks to, and how far it has turned there. */
export interface Look { up: number; to: number; u: number }
export interface HoopOptions {
    z?: T<number>
    /** How bright each flame is, and how green. */
    fire?: (i: number, t: number) => number; green?: (i: number, t: number) => number
    /** How far down the bells are, from 0 to 1, and where each mirror looks: a lamp, and how far it has turned there. */
    bells?: T<number>; look?: (i: number, t: number) => Look | null
    /** A point that the tags turn to, so that they can be read, and how far. */
    face?: T<Vec3>; facing?: number
    count?: number; words?: boolean; chimneys?: boolean
}
const mixHex = (a: string, b: string, u: number) => mix(a, b, u)
export function hoop(o: HoopOptions = {}) {
    const n = o.count ?? N, fire = o.fire ?? (() => 1), green = o.green ?? (() => 0), z = o.z ?? (() => 0)
    const seat = (i: number, t: number) => ({ at: at(i, R, z(t)), turn: [0, 0, angle(i) + Math.PI / 2] as Vec3 })
    const parts: Part3D[] = [
        instances3d(fontMesh, BRASS, n, (i, t) => seat(i, t)),
        instances3d(flameMesh, { color: '#ffc26a', glow: 3, rough: 1, shadow: false }, n, (i, t) => { const f = fire(i, t) * flicker(t, i), g = green(i, t); return f < 0.02 ? null : { ...seat(i, t), at: [at(i)[0], at(i)[1], z(t) + 0.148 * (1 - (0.7 + 0.3 * f))], scale: [0.8 + 0.12 * f, 0.8 + 0.12 * f, 0.7 + 0.3 * f] as Vec3, color: mixHex('#ffb65c', GREEN, g), glow: 2.2 + 1.6 * f } }),
        instances3d(coreMesh, { color: '#fff3d6', glow: 6, rough: 1, shadow: false }, n, (i, t) => (fire(i, t) < 0.05 ? null : { ...seat(i, t), color: mixHex('#fff1cf', '#d8ffee', green(i, t)), glow: 5.5 * Math.min(1, fire(i, t)) })),
        part3d(tube(Array.from({ length: 72 }, (_, k): Vec3 => { const a = angle(-0.7) + (k / 71) * (angle(15.7) - angle(-0.7)); return [Math.cos(a) * R, Math.sin(a) * R, -0.014] }), 0.016, { sides: 12 }), IRON, (t) => pose3d({ at: [0, 0, z(t)] })),
    ]
    if (o.chimneys !== false) for (let i = 0; i < n; i++) parts.push(part3d(chimneyMesh, GLASS, (t) => pose3d(seat(i, t))))
    if (o.words !== false) for (let i = 0; i < Math.min(n, N); i++) {
        const w = lamps[i]!, p = plate(w === '.' ? '·' : w, 0.045), a = angle(i)
        const letters = part3d(p.mesh, { color: '#ffb65c', glow: (t: number) => 0.25 + 1.1 * Math.min(1, fire(i, t)), rough: 1, shadow: false }, pose3d({ at: [0, -0.0025, 0], turn: [Math.PI / 2, 0, 0] }))
        parts.push(rig3d([part3d(p.back, { color: '#221d16', metal: 0.7, rough: 0.5 }), part3d(box(0.008, 0.008, 0.05), IRON, pose3d({ at: [0, 0.012, 0.03] })), letters], (t) => {
            const at: Vec3 = [Math.cos(a) * (R + 0.05), Math.sin(a) * (R + 0.05), z(t) - 0.076]
            if (!o.face) return pose3d({ at, turn: [-0.12, 0, a + Math.PI / 2] })
            // The tag turns and leans to the eye.
            const f = o.face(t), k = o.facing ?? 1, dx = f[0] - at[0], dy = f[1] - at[1]
            let d = Math.atan2(dy, dx) - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI
            return pose3d({ at, turn: [-Math.atan2(f[2] - at[2], Math.hypot(dx, dy)) * k, 0, a + d * k + Math.PI / 2] })
        }))
    }
    if (o.bells) for (let i = 0; i < n; i++) parts.push(part3d(bellMesh, GLASS, (t) => pose3d({ at: at(i, R, z(t) + 0.03 + (o.bells!(t) < 0.002 ? 9 : 0.85 * (1 - o.bells!(t)))) })))
    if (o.look) for (let i = 0; i < n; i++) parts.push(rig3d([part3d(mirrorMesh, { color: '#b08a4e', metal: 1, rough: 0.28 }, pose3d({ scale: 0.86 })), part3d(box(0.006, 0.006, 0.05), BRASS, pose3d({ at: [0.028, 0, -0.012], turn: [0, 0.9, 0] }))], (t) => {
        const l = o.look!(i, t), p = at(i), own = angle(i) + Math.PI, q = l ? at(l.to) : [0, 0, 0] as Vec3, way = Math.atan2(q[1] - p[1], q[0] - p[0]), up = l?.up ?? 0
        let d = way - own; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI
        const a = own + d * (l ? l.u : 0), r = 0.070 + 0.028 * (1 - up)
        return pose3d({ at: [p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r, z(t) + 0.055 + (FIRE - 0.05) * up], turn: [0, (Math.PI / 2) * up, a] })
    }))
    return parts
}
export const lights = (o: { fire?: HoopOptions['fire']; green?: HoopOptions['green']; z?: T<number>; only?: number[]; strength?: number; shadow?: number[] } = {}) => (t: number) => (o.only ?? Array.from({ length: N }, (_, i) => i)).map((i) => ({
    at: at(i, R, (o.z?.(t) ?? 0) + FIRE) as Vec3, reach: 3.4, color: mixHex('#ffd8b0', GREEN, o.green?.(i, t) ?? 0), strength: (o.strength ?? 0.115) * (o.fire?.(i, t) ?? 1) * flicker(t, i), size: 0.018, bounce: 0.025, shadow: o.shadow?.includes(i) ?? false,
})).concat([0.2, 1.8, 3.3, 4.9].map((a, k) => ({ at: [Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0.9 + (o.z?.(t) ?? 0)] as Vec3, reach: 3.6, color: '#ffdcb8', strength: 0.34 * (0.35 + 0.65 * Math.min(1, o.fire?.((k * 4) % N, t) ?? 1)), size: 0.3, bounce: 0.02, shadow: false })))
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** A round wall of rough granite blocks around the well. */
export function wall(radius = 2.7, courses = 16, from = -2.4, light = 1) {
    const around = Math.round(radius * 4.8), h = 0.56, arc = (2 * Math.PI) / around
    const blocks = instances3d(box(2 * radius * Math.tan(arc / 2) * 0.994, 0.3, h * 0.98, 0.016), { color: '#7c7a72', rough: 0.9, texture: (u: number, v: number) => 0.50 + 0.36 * noise(u * 11, v * 9) + 0.30 * (noise(u * 34, v * 30) - 0.5) + 0.22 * (noise(u * 90, v * 80) - 0.5) + 0.16 * (noise(u * 150, v * 130) - 0.5) - 0.28 * Math.pow(noise(u * 5 + 40, v * 1.2), 3) }, around * courses, (k) => {
        const c = Math.floor(k / around), a = ((k % around) + (c % 2) * 0.5) * arc, r = radius + 0.15 + 0.05 * hash(k * 3.7)
        const v = (0.30 + 0.50 * hash(k * 1.3)) * light
        return { at: [Math.cos(a) * r, Math.sin(a) * r, from + (c + 0.5) * h], turn: [0.03 * (hash(k) - 0.5), 0.04 * (hash(k + 9) - 0.5), a + Math.PI / 2], color: [120 * v, 116 * v, 106 * v, 1] }
    })
    // Dark behind the joints.
    return rig3d([blocks, part3d(lathe([[radius + 0.38, from - 2], [radius + 0.38, from + courses * h + 2]], { sides: 40 }), { color: '#0b0a09', rough: 1, shadow: false })], pose3d({}))
}
/** Light that goes from one lamp to another: a narrow cone, as wide as its weight, that grows out of the one that speaks. */
const coneMesh = mesh3d.lathe([[0.25, 0], [1, 1]], { sides: 28 })
export function cones(list: readonly { from: number; to: number; w: number }[], on: (k: number, t: number) => number, shown: (k: number, t: number) => number, z: T<number> = () => 0, color = '#ffb65c') {
    return list.map(({ from, to, w }, k) => {
        const a = at(from), b = at(to), d: Vec3 = [b[0] - a[0], b[1] - a[1], 0], len = Math.hypot(d[0], d[1]), wide = 0.014 + 0.034 * w
        return part3d(coneMesh, {
            color, rough: 1, shadow: false, glow: (t: number) => 1.5 * shown(k, t), clear: () => 0.26,
        }, (t) => pose3d({ at: [a[0], a[1], z(t) + FIRE], turn: [0, Math.PI / 2, Math.atan2(d[1], d[0])], scale: shown(k, t) > 0.004 && on(k, t) > 0.004 ? [wide, wide, len * on(k, t)] : 0.0001 }))
    })
}
/** The piece of the hoop under one lamp at the origin, and its plate. */
export function stand(word = 'is'): Part3D[] {
    const p = plate(word, 0.034)
    return [
        part3d(tube(Array.from({ length: 40 }, (_, k): Vec3 => { const a = Math.PI / 2 + (k / 39 - 0.5) * 4.4; return [Math.cos(a) * R, Math.sin(a) * R - R, -0.015] }).map(([x, y, z]): Vec3 => [x, -y, z]), 0.016, { sides: 12 }), IRON),
        rig3d([part3d(p.back, { color: '#6b5836', metal: 0.5, rough: 0.5 }), part3d(box(0.008, 0.008, 0.05), IRON, pose3d({ at: [0, 0.012, 0.03] })), part3d(p.mesh, { color: '#ffb65c', glow: 1.2, rough: 1, shadow: false }, pose3d({ at: [0, -0.0025, 0], turn: [Math.PI / 2, 0, 0] }))], pose3d({ at: [0, -0.05, -0.062], turn: [-0.12, 0, 0] })),
    ]
}
/** How far a mirror can turn to the lamp ahead: there is a peg. It is the causal mask. */
export const PEG = 0.34
export function pegs(z: T<number> = () => 0): Part3D[] {
    const steel = { color: '#d9c9a4', metal: 1, rough: 0.25 }
    return Array.from({ length: 6 }, (_, k) => k + 9).flatMap((i) => {
        const p = at(i), q = at(i + 1), own = angle(i) + Math.PI, way = Math.atan2(q[1] - p[1], q[0] - p[0])
        let d = way - own; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI
        const a = own + d * PEG + Math.sign(d) * 0.62, r = 0.098
        const mid = (0.036 + r) / 2, pin = (u: number): Vec3 => [p[0] - Math.cos(a) * u, p[1] - Math.sin(a) * u, 0]
        return [
            part3d(box(r - 0.030, 0.010, 0.008, 0.002), steel, (t) => pose3d({ at: [pin(mid)[0], pin(mid)[1], z(t) + 0.128], turn: [0, 0, a] })),
            part3d(box(0.012, 0.012, 0.085, 0.003), steel, (t) => pose3d({ at: [pin(r)[0], pin(r)[1], z(t) + 0.166] })), part3d(mesh3d.ball(0.0115), steel, (t) => pose3d({ at: [pin(r)[0], pin(r)[1], z(t) + 0.212] })),
        ]
    })
}
