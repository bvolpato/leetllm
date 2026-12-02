// Stones on the land, and the stone that the hiker puts down.
import { pose3d, type Pose3D, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { surface, type Field } from './figure'
import { ground, SX } from './land'
import { LEAP, OWN, ROLL, WALK, ZIG } from '../data/runs'
import { Night, type Solid } from './night'

const value = (x: number, y: number, z: number, s: number): number => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = (u: number) => u * u * (3 - 2 * u), u = f(x - xi), v = f(y - yi), w = f(z - zi), h = (a: number, b: number, c: number) => hash((xi + a) * 1.7 + (yi + b) * 31.3 + (zi + c) * 101.9 + s * 7.7)
    const l = (a: number, b: number, t: number) => a + (b - a) * t
    return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w)
}
/** A stone with a radius of about 1: a ball that planes have cut, with a rough skin. */
function stone(seed: number, cuts: number, round: number): Field {
    const planes = Array.from({ length: cuts }, (_, k) => { const z = hash(seed * 13 + k) * 2 - 1, a = hash(seed * 29 + k * 3) * 6.283, r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, Math.sin(a) * r, z, 0.62 + 0.3 * hash(seed * 7 + k * 5)] as const })
    const sx = 0.85 + 0.35 * hash(seed + 50), sz = 0.62 + 0.3 * hash(seed + 60)
    return (x, y, z) => {
        const px = x / sx, pz = z / sz
        let d = Math.hypot(px, y, pz) - 1
        for (const [a, b, c, o] of planes) { const q = px * a + y * b + pz * c - o, h = Math.max(round - Math.abs(d - q), 0) / round; d = Math.max(d, q) + h * h * round * 0.25 }
        return (d + (value(x * 3.1, y * 3.1, z * 3.1, seed) - 0.5) * 0.16 + (value(x * 8, y * 8, z * 8, seed + 3) - 0.5) * 0.07) * 0.6
    }
}
export class Rocks {
    private readonly ids: number[]
    private readonly gray: number
    private readonly own: number
    private readonly ownMat: number
    private readonly snowMat: number
    private readonly near: [number, number][]
    constructor(private readonly night: Night) {
        this.ids = [1, 2, 3, 4, 5].map((s) => { const m = surface(stone(s, 7, 0.12), [-1.4, -1.2, -1.2], [1.4, 1.2, 1.2], 0.12); return night.mesh(m.mesh, m.shade) })
        const m = surface(stone(9, 5, 0.35), [-1.4, -1.2, -1.2], [1.4, 1.2, 1.2], 0.07)
        this.own = night.mesh(m.mesh, m.shade)
        this.gray = night.material({ color: [0.17, 0.155, 0.14], rough: 0.85, shine: 0.06, wrap: 0.04, snow: 1, relief: 0.8 })
        this.ownMat = night.material({ color: [0.26, 0.235, 0.21], rough: 0.8, shine: 0.1, wrap: 0.05 })
        this.snowMat = night.material({ color: [0.8, 0.83, 0.9], rough: 0.95, shine: 0.02, wrap: 0.25 })
        this.near = [WALK, ZIG, ROLL, OWN, LEAP.slice(0, 5)].flatMap((run) => run.map((r) => [r[0]! * SX, r[1]! * SX] as [number, number]))
    }
    private readonly cells = new Map<string, { pose: Pose3D; mesh: number; at: Vec3; size: number }[]>()
    private cell(i: number, j: number) {
        const key = `${i},${j}`, old = this.cells.get(key)
        if (old) return old
        const out: { pose: Pose3D; mesh: number; at: Vec3; size: number }[] = [], S = 6, n = i * 151.3 + j * 37.7
        const many = hash(n) * 5
        for (let k = 0; k < many; k++) {
            const x = (i + hash(n + k * 3.1 + 1)) * S, y = (j + hash(n + k * 5.3 + 2)) * S, size = 0.07 + 0.75 * Math.pow(hash(n + k * 7.7 + 3), 4.5)
            const gx = (ground(x + 0.4, y) - ground(x - 0.4, y)) / 0.8, gy = (ground(x, y + 0.4) - ground(x, y - 0.4)) / 0.8, slope = Math.hypot(gx, gy)
            if (slope > 0.95 + 0.25 * (size < 0.15 ? 1 : 0) || slope < 0.06) continue
            let free = true
            for (const [px, py] of this.near) if (Math.hypot(px - x, py - y) < 0.95 + size * 1.5) { free = false; break }
            if (!free) continue
            const at: Vec3 = [x, y, ground(x, y) - size * 0.22]
            out.push({ at, size, mesh: this.ids[Math.floor(hash(n + k * 9.1) * this.ids.length)]!, pose: pose3d({ at, turn: [(hash(n + k) - 0.5) * 0.9 + Math.atan(gy) * 0.5, (hash(n + k + 4) - 0.5) * 0.9 - Math.atan(gx) * 0.5, hash(n + k + 9) * 6.28], scale: size }) })
        }
        this.cells.set(key, out)
        return out
    }
    /** The stones around a place. Those that throw a long shadow in the lamp are near the lamp. */
    around(x: number, y: number, radius: number, lamp?: Vec3, sink = 0): Solid[] {
        const out: Solid[] = [], S = 6
        for (let j = Math.floor((y - radius) / S); j <= Math.floor((y + radius) / S); j++) for (let i = Math.floor((x - radius) / S); i <= Math.floor((x + radius) / S); i++) for (const r of this.cell(i, j)) {
            const d = Math.hypot(r.at[0] - x, r.at[1] - y)
            if (d > radius || (d > 14 && r.size < 0.16)) continue
            const l = lamp ? Math.hypot(r.at[0] - lamp[0], r.at[1] - lamp[1], r.at[2] - lamp[2]) : 99
            const d2 = sink > 0 ? ground(r.at[0], r.at[1], sink) - ground(r.at[0], r.at[1]) : 0, m = r.pose
            out.push({ mesh: r.mesh, pose: d2 === 0 ? m : ([m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11] + d2] as const), material: this.gray, flags: (l < 11 ? 0 : 4) | (d < 10 ? 0 : 8) })
        }
        return out
    }
    /** A clump of snow. */
    snow(at: Vec3, turn: Vec3, size: number, flat = 1): Solid { return { mesh: this.ids[1]!, pose: pose3d({ at, turn, scale: [size, size, size * flat] }), material: this.snowMat, flags: 0 } }
    /** The stone of the hiker. */
    mine(at: Vec3, turn: Vec3, size = 0.1): Solid { return { mesh: this.own, pose: pose3d({ at, turn, scale: size }), material: this.ownMat } }
}
