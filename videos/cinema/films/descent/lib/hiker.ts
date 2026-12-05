// The hiker: a body, what it wears, a lantern in the right hand and a staff in the left, and how it walks and leaps on the land.
import { mesh3d, pose3d, type Pose3D, type Vec3 } from 'vizmatic/stage'
import { clamp, lerp, noise, smoothstep } from '../../../kit'
import { ANKLE_UP, Figure, add3, along, bend, len3, mixv, place, sub3, unit3, type Body, type Foot, type Joints } from './figure'
import { HANG, Lantern } from './lantern'
import { ground } from './land'
import { Night, type Solid } from './night'

/** Where a foot lands, when, and which foot. 0 is the left one. */
export interface Print { x: number; y: number; t: number; side: 0 | 1; yaw?: number }
export interface Act {
    /** The place under the hips, and where the hiker looks: the angle from +x. */
    at: Vec3; heading: number
    body: Body
    /** The end of the staff on the ground, in the world. Null when the hiker has no staff. */
    staff: Vec3 | null
    /** The hand that holds the lantern is empty. */
    empty?: boolean
}
const ease = (u: number) => smoothstep(clamp(u))
const turnTo = (a: number, b: number, t: number) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * t }
export const placeOf = (at: Vec3, heading: number): Pose3D => pose3d({ at, turn: [0, 0, heading - Math.PI / 2] })
export const toLocal = (at: Vec3, heading: number, p: Vec3): Vec3 => { const a = heading - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), x = p[0] - at[0], y = p[1] - at[1]; return [x * c + y * s, -x * s + y * c, p[2] - at[2]] }
/** What the feet stand on: the land, or a slab of rock. */
export type Floor = (x: number, y: number, sink?: number) => number
/** How the ground leans under a place: up for each metre forward, and up for each metre to the right. */
export function lean(x: number, y: number, heading: number, sink = 0, e = 0.22, floor: Floor = ground): { forward: number; right: number } {
    const gx = (floor(x + e, y, sink) - floor(x - e, y, sink)) / (2 * e), gy = (floor(x, y + e, sink) - floor(x, y - e, sink)) / (2 * e), c = Math.cos(heading), s = Math.sin(heading)
    return { forward: gx * c + gy * s, right: gx * s - gy * c }
}
/** A foot that stands flat on the land. */
function stand(x: number, y: number, yaw: number, at: Vec3, heading: number, sink = 0, up = 0, floor: Floor = ground): Foot {
    const l = lean(x, y, yaw, sink, 0.14, floor), z = floor(x, y, sink)
    return { at: toLocal(at, heading, [x, y, z + ANKLE_UP + up - 0.012]), yaw: yaw - heading, pitch: -Math.atan(l.forward) * 0.9, roll: -Math.atan(l.right) * 0.8 }
}
interface Carry { lamp?: Vec3; staffHand?: Vec3; look?: number; nod?: number; crouch?: number; staff?: boolean; bendBack?: number; /** The most that the hips are over the ground: a careful walk on a slope has them low and level. */ hips?: number }

/** Walk along prints. Between two prints that are far apart in time, the hiker waits. */
export class Walker {
    private readonly staffPrints: { at: Vec3; t: number }[]
    constructor(readonly prints: readonly Print[], readonly swing = 0.62, readonly sink: (t: number) => number = () => 0, readonly floor: Floor = ground) {
        this.staffPrints = prints.map((p, k) => ({ p, k })).filter(({ p }) => p.side === 1).map(({ p, k }) => {
            const h = this.headingOf(k), x = p.x + Math.cos(h) * 0.3 - Math.sin(h) * 0.5, y = p.y + Math.sin(h) * 0.3 + Math.cos(h) * 0.5
            return { at: [x, y, floor(x, y)] as Vec3, t: p.t }
        })
    }
    private headingOf(k: number): number {
        const p = this.prints[k]!
        if (p.yaw !== undefined) return p.yaw
        const a = this.prints[Math.max(0, k - 2)]!, b = this.prints[Math.min(this.prints.length - 1, k + 2)]!
        return Math.atan2(b.y - a.y, b.x - a.x)
    }
    /** The print that the hiker stands on, the next one, and how far the foot is on its way. */
    private now(t: number): { k: number; u: number } {
        const { prints } = this
        let k = 0
        while (k + 1 < prints.length && prints[k + 1]!.t <= t) k++
        if (k + 1 >= prints.length) return { k, u: 0 }
        const a = prints[k]!, b = prints[k + 1]!, start = Math.max(a.t + 0.16 * Math.min(1, b.t - a.t), b.t - this.swing)
        return { k, u: clamp((t - start) / (b.t - start)) }
    }
    act(t: number, carry: Carry = {}): Act {
        const { prints } = this, { k, u } = this.now(t), sink = this.sink(t), P = (i: number) => prints[Math.max(0, Math.min(prints.length - 1, i))]!
        const e = ease(Math.min(1, u * 1.35)), mid = (i: number): [number, number] => [(P(i).x + P(i - 1).x) / 2, (P(i).y + P(i - 1).y) / 2], m0 = mid(k), m1 = k + 1 < prints.length ? mid(k + 1) : m0
        const heading = turnTo(this.headingOf(k), this.headingOf(Math.min(prints.length - 1, k + 1)), e)
        // The weight goes over the foot that stands while the other one is in the air.
        const over = Math.sin(Math.PI * u) * 0.5, x = lerp(m0[0], m1[0], e) + (P(k).x - lerp(m0[0], m1[0], e)) * over, y = lerp(m0[1], m1[1], e) + (P(k).y - lerp(m0[1], m1[1], e)) * over
        const { floor } = this, gz = floor(x, y, sink), at: Vec3 = [x, y, gz], l = lean(x, y, heading, sink, 0.5, floor)
        const feet: Foot[] = [], side = P(k).side, other = (1 - side) as 0 | 1
        feet[side] = stand(P(k).x, P(k).y, this.headingOf(k), at, heading, sink, 0, floor)
        // The other foot goes from the print before to the next one.
        const from = P(k - 1), to = P(k + 1), moving = k + 1 < prints.length && k > 0
        if (!moving) feet[other] = k === 0 ? this.beside(at, heading, side, sink) : stand(from.x, from.y, this.headingOf(k - 1), at, heading, sink, 0, floor)
        else {
            const a = stand(from.x, from.y, this.headingOf(k - 1), at, heading, sink, 0, floor), b = stand(to.x, to.y, this.headingOf(k + 1), at, heading, sink, 0, floor), s = Math.pow(u, 1.15) * Math.pow(u, 0) , q = ease(s), long = Math.hypot(to.x - from.x, to.y - from.y)
            const peel = carry.hips ? 0.34 * (1 - ease(u / 0.35)) : 0, lift = 0.16 * Math.sin(peel) + Math.sin(Math.PI * Math.min(1, u * 1.02)) * (0.035 + 0.085 * Math.min(1, long)) + Math.max(0, Math.sin(Math.PI * u)) * Math.max(0, b.at[2] - a.at[2]) * 0.4
            feet[other] = { at: add3(mixv(a.at, b.at, q), [0, 0, 1], lift), yaw: lerp(a.yaw!, b.yaw!, q), pitch: peel + lerp(a.pitch!, b.pitch!, q) + (carry.hips ? 0.5 : 1) * (u > 0 && u < 1 ? 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.8)) * (u < 0.55 ? 1 : 0) - 0.28 * Math.sin(Math.PI * clamp((u - 0.5) * 2)) : 0), roll: lerp(a.roll!, b.roll!, q) }
        }
        if (carry.hips && moving && k > 0) {
            // The heel of the boot that stands comes up before the other one lands. It turns around its toe.
            const a = 0.34 * ease((u - 0.6) / 0.4), q = feet[side]!
            feet[side] = { ...q, at: [q.at[0], q.at[1] + 0.16 * (1 - Math.cos(a)), q.at[2] + 0.16 * Math.sin(a)], pitch: (q.pitch ?? 0) + a }
        }
        const staff = carry.staff === false ? null : this.staffAt(t, k, u)
        return this.finish(at, heading, feet as [Foot, Foot], l, t, carry, staff, Math.sin(Math.PI * u), side, Math.max(ease((u - 0.1) / 0.9), 1 - ease(u / 0.4)))
    }
    private beside(at: Vec3, heading: number, side: 0 | 1, sink: number): Foot {
        const p = this.prints[0]!, s = side === 0 ? 1 : -1, x = p.x + Math.sin(heading) * 0.24 * s, y = p.y - Math.cos(heading) * 0.24 * s
        return stand(x, y, heading, at, heading, sink, 0, this.floor)
    }
    private staffAt(t: number, k: number, u: number): Vec3 {
        const list = this.staffPrints
        if (!list.length) { const p = this.prints[0]!, h = this.headingOf(0), x = p.x + Math.cos(h) * 0.35 - Math.sin(h) * 0.5, y = p.y + Math.sin(h) * 0.35 + Math.cos(h) * 0.5; return [x, y, this.floor(x, y)] }
        let i = 0
        while (i + 1 < list.length && list[i + 1]!.t <= t) i++
        const a = list[i]!, b = list[i + 1]
        if (!b || t < a.t) return a.at
        const q = clamp((t - (b.t - this.swing)) / this.swing)
        void k; void u
        return q <= 0 ? a.at : add3(mixv(a.at, b.at, ease(q)), [0, 0, 1], Math.sin(Math.PI * q) * 0.14)
    }
    private finish(at: Vec3, heading: number, feet: [Foot, Foot], l: { forward: number; right: number }, t: number, carry: Carry, staff: Vec3 | null, air: number, side: 0 | 1, late: number): Act {
        return { at, heading, staff, body: bodyOf(at, heading, feet, l, t, carry, staff, air, side, late) }
    }
}
function bodyOf(at: Vec3, heading: number, feet: [Foot, Foot], l: { forward: number; right: number }, t: number, carry: Carry, staff: Vec3 | null, air: number, side: 0 | 1, late = 0): Body {
    // The hips are as high as the legs allow. They come down before a foot lands, and not when it does.
    const tall = carry.hips ?? 0.955
    let z = tall - (carry.crouch ?? 0)
    for (const [k, f] of feet.entries()) { const hx = k === 0 ? -0.095 : 0.095, d = Math.hypot(f.at[0] - hx, f.at[1]), most = f.at[2] + Math.sqrt(Math.max(0.05, 0.838 ** 2 - d * d)) + 0.03; z = Math.min(z, air > 0 && k !== side ? lerp(tall, most, late) : most) }
    const pelvis: Vec3 = [(side === 0 ? -1 : 1) * 0.018 * air, -0.03 * clamp(-l.forward * 2) - (carry.crouch ?? 0) * 0.35, z]
    const down = clamp(-l.forward, -0.8, 0.8), breathe = Math.sin(t * 1.7) * 0.008, hipsLean = 0.05 - down * 0.06 + (carry.crouch ?? 0) * 0.9, chestLean = 0.13 - down * 0.1 + (carry.crouch ?? 0) * 0.75 + breathe + (carry.bendBack ?? 0)
    const twist = Math.sin(t * 2.1) * 0.02
    const lamp = carry.lamp ?? [0.3, 0.36, 1.06], sway = Math.sin(t * 2.6) * 0.012
    const hand: Vec3 = [lamp[0] + sway, lamp[1], lamp[2] + z - 0.955 + breathe]
    let left: Vec3 = carry.staffHand ?? [-0.36, 0.33, 1.16 + (z - 0.955)]
    if (staff && !carry.staffHand) { const tip = toLocal(at, heading, staff), want: Vec3 = [-0.33, 0.3 + (tip[1] - 0.35) * 0.3, 1.18 + (z - 0.955)], d = unit3(sub3(want, tip)); left = add3(tip, d, Math.min(1.28, len3(sub3(want, tip)))) }
    return {
        pelvis, hips: [hipsLean, 0, twist], chest: [chestLean, -0.02, twist * 2], head: [0.1 + (carry.nod ?? 0) + down * 0.12, 0, (carry.look ?? 0)], feet,
        // The elbows hang down and a little back, near the body.
        hands: [{ at: left, elbow: [-0.3, -0.55, -1] }, { at: hand, elbow: [0.26, -0.5, -1] }],
    }
}

/** Leaps from place to place. Each has the time when it leaves the ground and the time when it lands. */
export interface Leap { from: readonly [number, number]; to: readonly [number, number]; lift: number; land: number; high: number; side: 0 | 1; heading: number }
export class Leaper {
    constructor(readonly leaps: readonly Leap[], readonly big = false) {}
    act(t: number, carry: Carry = {}): Act {
        const { leaps } = this
        let k = 0
        while (k + 1 < leaps.length && leaps[k]!.land <= t) k++
        const q = leaps[k]!, rest = t < q.lift || t >= q.land, u = clamp((t - q.lift) / (q.land - q.lift)), p0: Vec3 = [...q.from, ground(...q.from)] as unknown as Vec3, p1: Vec3 = [...q.to, ground(...q.to)] as unknown as Vec3
        const before = k > 0 ? leaps[k - 1]! : null, after = t >= q.land
        const heading = after ? q.heading : before ? turnTo(before.heading, q.heading, ease((t - before.land) / Math.max(0.05, q.lift - before.land))) : q.heading
        const base = mixv(p0, p1, u), at: Vec3 = rest ? (after ? p1 : p0) : [base[0], base[1], lerp(p0[2], p1[2], u) + 4 * q.high * u * (1 - u)]
        // The crouch before it, and the one after it.
        const load = before ? clamp((q.lift - before.land)) : 0.5, wait = rest && !after ? ease(clamp((t - (q.lift - Math.min(0.42, load * 0.9))) / Math.min(0.42, load * 0.9 + 0.01))) : 0
        const fell = after ? t - q.land : before && rest ? t - before.land : 9, soft = fell < 1.2 ? Math.exp(-fell * 4.2) * Math.min(1, fell * 24 + 0.2) : 0
        const crouch = Math.max(wait * (this.big ? 0.34 : 0.2), soft * (this.big ? 0.42 : 0.24)), l = lean(at[0], at[1], heading, 0, 0.5)
        if (rest) {
            const s = after ? q.side : before ? before.side : ((1 - q.side) as 0 | 1), here = after ? q.to : q.from, out = s === 0 ? -1 : 1, w = this.big ? 0.2 : 0.16
            const foot = (f: 0 | 1): Foot => { const o = f === 0 ? -1 : 1, x = here[0] + Math.sin(heading) * w * o, y = here[1] - Math.cos(heading) * w * o; return stand(x, y, heading + (f === 0 ? 0.16 : -0.16), at, heading) }
            void out
            return { at, heading, staff: null, body: bodyOf(at, heading, [foot(0), foot(1)], l, t, { ...carry, crouch: (carry.crouch ?? 0) + crouch, staffHand: [-0.5 - crouch * 0.4, 0.1 + crouch * 0.3, 1.0 + crouch * 0.5] }, null, 0, s) }
        }
        // In the air: the legs push, then tuck, then reach for the ground.
        const reach = smoothstep(clamp((u - 0.55) / 0.4)), push = 1 - smoothstep(clamp(u / 0.3)), tuck = clamp(1 - push - reach * 0.75), way = toLocal(at, heading, p1), dir = Math.atan2(way[0], Math.max(0.001, Math.abs(way[1]) + 0.3)), lead = q.side, out = lead === 0 ? -1 : 1
        const gz = ground(at[0], at[1])
        const legs: Foot[] = []
        for (const f of [0, 1] as const) {
            const o = f === 0 ? -1 : 1, isLead = f === lead, side = this.big ? 0.14 * o : isLead ? out * (0.2 + 0.3 * reach) : o * 0.14 - out * 0.34 * push
            const fy = this.big ? lerp(isLead ? 0.34 : -0.36, isLead ? 0.46 : 0.28, reach) * (1 - push) - (isLead ? -0.1 : 0.42) * push : 0.06 + 0.16 * (isLead ? reach : tuck)
            let fz = 0.96 - 0.82 + (tuck * (isLead ? 0.3 : 0.24)) + (isLead ? push * 0.3 : reach * 0.14)
            fz = Math.max(fz, gz - at[2] + ANKLE_UP)
            legs[f] = { at: [side, fy, fz], yaw: -0.1 * o, pitch: (isLead ? -0.25 * reach + 0.2 * tuck : 0.9 * push + 0.5 * tuck), roll: 0 }
        }
        const spread = Math.sin(Math.PI * u), tilt = this.big ? 0.32 * (1 - u) - 0.16 * u : 0.16 + 0.14 * spread
        const body: Body = {
            pelvis: [0, 0, 0.955 - 0.06 * reach], hips: [tilt, -dir * 0.12 * (1 - u), 0], chest: [tilt + 0.12, -dir * 0.1, 0], head: [tilt * 0.5 + 0.1, 0, 0], feet: legs as [Foot, Foot],
            hands: [{ at: [-0.5 - 0.14 * spread, -0.16 + 0.36 * reach, 1.06 + 0.16 * spread], elbow: [-0.5, -0.8, -0.5] }, { at: [0.32 + 0.04 * spread, 0.56 - 0.2 * push, 1.0 + 0.06 * spread], elbow: [0.4, -0.5, -0.9] }],
        }
        return { at, heading, staff: null, body }
    }
}

const { merge, tube } = mesh3d
const staffMesh = () => {
    // A branch, cut to length: not quite straight, with a knot, a leather grip and an iron point.
    const way: Vec3[] = Array.from({ length: 15 }, (_, k) => { const u = k / 14; return [Math.sin(u * 5) * 0.008 + Math.sin(u * 13) * 0.003, u * 1.62, Math.cos(u * 4) * 0.008] })
    return { wood: tube(way, (u) => 0.0135 + 0.0035 * u + 0.003 * Math.exp(-(((u - 0.63) / 0.02) ** 2)), { sides: 9 }), tip: tube([[0.008, -0.05, 0.006], [0.008, 0.0, 0.008], [0.004, 0.06, 0.008]], (u) => 0.003 + 0.012 * u, { sides: 8 }), grip: tube(way.slice(10, 13), 0.0215, { sides: 10 }) }
}
/** Where the palm of the lantern hand is. */
const palmOf = (a: Act): Vec3 => place(placeOf(a.at, a.heading), bend(a.body).joints.palms[1])
/** How the lantern hangs: against the push of the hand. */
export function hang(act: Act, near?: (dt: number) => Act): { lamp: Vec3; drop: Vec3 } {
    const palm = palmOf(act)
    let drop: Vec3 = [0, 0, -1]
    if (near) {
        const h = 0.16, p0 = palmOf(near(-h)), p1 = palmOf(near(h))
        drop = unit3([-(p0[0] + p1[0] - 2 * palm[0]) / (h * h) * 0.55, -(p0[1] + p1[1] - 2 * palm[1]) / (h * h) * 0.55, -9.8 - Math.max(-6, Math.min(6, (p0[2] + p1[2] - 2 * palm[2]) / (h * h) * 0.5))])
    }
    return { lamp: add3(palm, drop, HANG), drop }
}
export class Hiker {
    readonly figure: Figure
    readonly lantern: Lantern
    private readonly ids: { id: number; material: number }[]
    private readonly staff: { wood: number; tip: number; grip: number; mw: number; mi: number; ml: number }
    constructor(readonly night: Night, fine = 0.8) {
        this.figure = new Figure(fine)
        this.lantern = new Lantern(night)
        const cloth = {
            coat: night.material({ color: [0.14, 0.11, 0.075], rough: 0.95, shine: 0.02, wrap: 0.1, fuzz: 0.35, cloth: 0.5 }), hood: night.material({ color: [0.135, 0.105, 0.072], rough: 0.95, shine: 0.02, wrap: 0.1, fuzz: 0.4, cloth: 0.45 }),
            trousers: night.material({ color: [0.07, 0.068, 0.07], rough: 0.95, shine: 0.02, wrap: 0.08, fuzz: 0.2, cloth: 0.5 }), fur: night.material({ color: [0.42, 0.33, 0.22], rough: 1, shine: 0.01, wrap: 0.3, fuzz: 0.7, snow: 0.3 }), skin: night.material({ color: [0.36, 0.2, 0.135], rough: 0.6, shine: 0.1, wrap: 0.2 }), scarf: night.material({ color: [0.36, 0.06, 0.045], rough: 0.95, shine: 0.02, wrap: 0.15, fuzz: 0.4, cloth: 0.8 }),
            boots: night.material({ color: [0.075, 0.045, 0.028], rough: 0.7, shine: 0.1, wrap: 0.05 }), mitten: night.material({ color: [0.11, 0.075, 0.05], rough: 0.9, shine: 0.03, wrap: 0.1, fuzz: 0.3, cloth: 0.8 }),
            pack: night.material({ color: [0.13, 0.115, 0.07], rough: 0.85, shine: 0.05, wrap: 0.1, fuzz: 0.12, snow: 0.5, cloth: 0.16 }), roll: night.material({ color: [0.095, 0.07, 0.055], rough: 0.95, shine: 0.02, wrap: 0.1, fuzz: 0.3, snow: 0.25, cloth: 0.2 }), strap: night.material({ color: [0.055, 0.04, 0.028], rough: 0.9, shine: 0.04, wrap: 0.08, fuzz: 0.1 }),
        }
        this.ids = this.figure.parts.map(({ name, rest }) => {
            // Cloth that has been worn: stains, a darker hem, and a seam down the front.
            const shade = Float32Array.from(rest.shade, (v, k) => {
                const x = rest.mesh.p[k * 3]!, y = rest.mesh.p[k * 3 + 1]!, z = rest.mesh.p[k * 3 + 2]!, n = noise(x * 16 + y * 11, z * 16) * 0.6 + noise(x * 41 - y * 37, z * 43 + 9) * 0.4
                let m = name === 'skin' || name === 'boots' || name === 'strap' || name === 'fur' ? 1 : 0.68 + 0.5 * n
                if (name === 'coat') { if (y > 0 && Math.abs(x) < 0.012) m *= 0.5; if (z < 0.72) m *= 0.75; if (y > 0.02 && Math.abs(Math.abs(x) - 0.085) < 0.045 && Math.abs(z - 0.93) < 0.008) m *= 0.5 }
                return Math.min(1, v * m)
            })
            return { id: night.mesh(rest.mesh, shade, rest.mesh.uv), material: cloth[name] }
        })
        const s = staffMesh()
        this.staff = { wood: night.mesh(s.wood), tip: night.mesh(s.tip), grip: night.mesh(s.grip), mw: night.material({ color: [0.2, 0.125, 0.07], rough: 0.7, shine: 0.08, wrap: 0.06 }), mi: night.material({ color: [0.12, 0.12, 0.13], rough: 0.35, shine: 0.6, metal: 0.7 }), ml: night.material({ color: [0.07, 0.04, 0.025], rough: 0.7, shine: 0.1 }) }
    }
    /** The solids of a moment, and where the lamp is. `near` gives the palm a little before and after, so that the lantern swings. */
    solids(act: Act, near?: (dt: number) => Act, light = 1): { solids: Solid[]; lamp: Vec3; joints: Joints; pose: Pose3D; world: (p: Vec3) => Vec3 } {
        const pose = placeOf(act.at, act.heading), joints = this.figure.pose(act.body), solids: Solid[] = []
        for (const [k, part] of this.figure.parts.entries()) { this.night.bend(this.ids[k]!.id, part.p, part.n); solids.push({ mesh: this.ids[k]!.id, pose, material: this.ids[k]!.material }) }
        const world = (p: Vec3) => place(pose, p), { lamp, drop } = hang(act, near)
        if (!act.empty) {
            const up: Vec3 = [-drop[0], -drop[1], -drop[2]], side = unit3([Math.cos(act.heading), Math.sin(act.heading), 0] as Vec3), x = unit3(sub3(side, [up[0] * (side[0] * up[0] + side[1] * up[1]), up[1] * (side[0] * up[0] + side[1] * up[1]), up[2] * (side[0] * up[0] + side[1] * up[1])] as Vec3)), y: Vec3 = [up[1] * x[2] - up[2] * x[1], up[2] * x[0] - up[0] * x[2], up[0] * x[1] - up[1] * x[0]]
            solids.push(...this.lantern.solids([x[0], y[0], up[0], lamp[0], x[1], y[1], up[1], lamp[1], x[2], y[2], up[2], lamp[2]], light))
        }
        if (act.staff) {
            const hand = world(joints.palms[0]), m = along(act.staff, hand, [0.01, 0.02, 1])
            solids.push({ mesh: this.staff.wood, pose: m, material: this.staff.mw }, { mesh: this.staff.tip, pose: m, material: this.staff.mi }, { mesh: this.staff.grip, pose: m, material: this.staff.ml })
        }
        return { solids, lamp, joints, pose, world }
    }
}
void merge
