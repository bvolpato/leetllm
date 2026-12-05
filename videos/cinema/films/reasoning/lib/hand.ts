// Our hand, in centimeters, from the middle of the fingertip that touches the wall: x along the wall, y into it, z up. It is a
// right hand. It is made of bones, and the picture has it as a volume of distances and a list of bones for the stitches.
import { numbers } from 'vizmatic/stage'
import { sound } from './tiles'

type V = [number, number, number]
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V): V => mul(a, 1 / Math.hypot(...a))
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
interface Bone { a: V; b: V; ra: number; rb: number; k: number; from: number; kind: number; axis: V; group: number }
export interface Hand { bones: Bone[]; palm: { at: V; x: V; y: V; z: V; half: V; round: number }; box: { lo: V; size: V; n: V } }
export interface Pose {
    /** Where the back of the hand looks to, where the straight fingers would point, and where the arm goes to. */
    back: V; ahead: V; arm: V
    /** How far each finger is bent, in degrees: at the knuckle, in its middle, near its end. */
    bend: readonly (readonly [number, number, number])[]
    /** The joints of the thumb: to the side of the thumb, ahead, and to the inside of the hand. */
    thumb: readonly V[]
    /** The tip that touches the wall: -1 is the thumb, 0 the first finger. */
    tip: number
    /** A left hand: all of it as in a mirror. */
    left?: boolean
    /** How far the fingers are apart. */
    spread?: number
    /** How much of the arm there is. */
    armLong?: number
}
export function handOf(p: Pose): Hand {
    const D = unit(p.back), z0 = unit(p.ahead), Z = unit(sub(z0, mul(D, dot(z0, D)))), R = cross(D, Z), at = (r: number, d: number, i: number): V => add(add(mul(R, r), mul(Z, d)), mul(D, -i))
    const bones: Bone[] = [], rad = Math.PI / 180, tips: V[] = []
    const knuckles: V[] = [[2.75, 8.5, -0.35], [0.65, 8.9, -0.6], [-1.45, 8.5, -0.4], [-3.35, 7.5, 0.05]], lengths = [[4.1, 2.6, 2.1], [4.5, 2.9, 2.2], [4.2, 2.7, 2.2], [3.3, 2.1, 1.9]], thick = [1.15, 1.18, 1.12, 1.0]
    for (let f = 0; f < 4; f++) {
        let q = knuckles[f]!, turn = 0, from = 0
        const spread = (p.spread ?? 1) * [0.10, 0.02, -0.06, -0.16][f]!
        for (let j = 0; j < 3; j++) {
            turn += p.bend[f]![j]! * rad
            const l = lengths[f]![j]!, n: V = [q[0] + spread * l * Math.cos(turn), q[1] + Math.cos(turn) * l, q[2] + Math.sin(turn) * l], r = thick[f]!
            bones.push({ a: at(...q), b: at(...n), ra: r * (1 - 0.05 * j), rb: r * (0.96 - 0.06 * j), k: 0.26, from, kind: j === 0 ? 1 : 0, axis: [...R] as V, group: f })
            from += l; q = n
        }
        tips.push(at(...q))
    }
    const t = p.thumb
    const tp = t.map((q) => at(...q)), bend = (i: number): V => unit(cross(sub(tp[i]!, tp[i - 1]!), sub(tp[i + 1]!, tp[i]!)))
    bones.push({ a: tp[0]!, b: tp[1]!, ra: 1.95, rb: 1.6, k: 1.5, from: 0, kind: 0, axis: bend(1), group: 4 }, { a: tp[1]!, b: tp[2]!, ra: 1.52, rb: 1.30, k: 0.6, from: 4.2, kind: 0, axis: bend(1), group: 4 }, { a: tp[2]!, b: tp[3]!, ra: 1.36, rb: 1.12, k: 0.25, from: 7.6, kind: 0, axis: bend(2), group: 4 })
    const arm = unit(p.arm), wrist = at(0, 0.6, 0.1)
    bones.push({ a: wrist, b: add(wrist, mul(arm, p.armLong ?? 17)), ra: 2.75, rb: 2.75 + (p.armLong ?? 17) * 0.044, k: 1.6, from: 0, kind: 2, axis: [...R] as V, group: 5 })
    const tip = p.tip < 0 ? at(...t[3]!) : tips[p.tip]!, r = p.tip < 0 ? 1.12 : 0.95, move: V = [-tip[0], -r - tip[1], -tip[2]]
    for (const b of bones) { b.a = add(b.a, move); b.b = add(b.b, move) }
    const palm = { at: add(at(-0.25, 4.6, 0.1), move), x: [...R] as V, y: mul(D, -1) as V, z: [...Z] as V, half: [4.05, 1.62, 4.6] as V, round: 1.45 }
    if (p.left) { for (const b of bones) { b.a[0] *= -1; b.b[0] *= -1; b.axis = [-b.axis[0], b.axis[1], b.axis[2]] } for (const v of [palm.at, palm.x, palm.y, palm.z]) v[0]! *= -1 }
    const lo: V = [99, 99, 99], hi: V = [-99, -99, -99]
    for (const b of bones) for (const [q, rr] of [[b.a, b.ra], [b.b, b.rb]] as const) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i]!, q[i]! - rr - 0.8); hi[i] = Math.max(hi[i]!, q[i]! + rr + 0.8) }
    for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i]!, palm.at[i]! - 4); hi[i] = Math.max(hi[i]!, palm.at[i]! + 4) }
    const size = sub(hi, lo)
    return { bones, palm, box: { lo, size, n: size.map((v) => Math.ceil(v / 0.235)) as V } }
}
const made = new Map<Hand, ReturnType<typeof numbers>>()
/** The hand as a volume: the distance with no stitches, and the part that is nearest (0 is the palm). */
export function volume(hand: Hand) { let v = made.get(hand); if (!v) made.set(hand, v = sound(fill(hand))); return v }
function fill(hand: Hand) {
    const { lo, size, n } = hand.box, out = new Float32Array(n[0] * n[1] * n[2] * 2), { at, x: X, y: Y, z: Z, half: h, round: r } = hand.palm, count = hand.bones.length
    const B = hand.bones.map((b) => { const d = sub(b.b, b.a); return [b.a[0], b.a[1], b.a[2], d[0], d[1], d[2], dot(d, d), b.ra, b.rb - b.ra, b.k, b.group] as const }), own = new Float64Array(6)
    for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
        const px = lo[0] + (i + 0.5) / n[0] * size[0], py = lo[1] + (j + 0.5) / n[1] * size[1], pz = lo[2] + (k + 0.5) / n[2] * size[2]
        const ox = px - at[0], oy = py - at[1], oz = pz - at[2], x = ox * X[0] + oy * X[1] + oz * X[2], y = ox * Y[0] + oy * Y[1] + oz * Y[2], z = ox * Z[0] + oy * Z[1] + oz * Z[2]
        // The palm is narrower at the wrist, and its back is round.
        const e0 = Math.abs(x / (1 + 0.030 * z)) - h[0] + r, e1 = Math.abs(y - 0.030 * x * x - 0.010 * z * z) - h[1] + r, e2 = Math.abs(z - (Math.abs(x) > 2 ? -0.06 * (Math.abs(x) - 2) : 0)) - h[2] + r
        const m0 = Math.max(e0, 0), m1 = Math.max(e1, 0), m2 = Math.max(e2, 0)
        let d = Math.sqrt(m0 * m0 + m1 * m1 + m2 * m2) + Math.min(Math.max(e0, e1, e2), 0) - r, part = 0, fingers = 99, best = 99, bp = 0
        own.fill(99)
        // Each finger is one thing, and there is a cleft between two of them.
        for (let q = 0; q < count; q++) {
            const b = B[q]!, qx = px - b[0], qy = py - b[1], qz = pz - b[2], f = Math.max(0, Math.min(1, (qx * b[3] + qy * b[4] + qz * b[5]) / b[6])), ex = qx - b[3] * f, ey = qy - b[4] * f, ez = qz - b[5] * f, v = Math.sqrt(ex * ex + ey * ey + ez * ez) - (b[7] + b[8] * f), g = b[10]
            if (g < 4) { own[g] = smin(own[g]!, v, b[9]); if (v < best) { best = v; bp = q + 1 } } else { if (v < d) part = q + 1; d = smin(d, v, b[9]) }
        }
        for (let f = 0; f < 4; f++) fingers = smin(fingers, own[f]!, 0.10)
        if (fingers < d) part = bp
        const o = (k * n[1] * n[0] + j * n[0] + i) * 2
        out[o] = smin(d, fingers, 0.55); out[o + 1] = part
    }
    return numbers(out, { size: [n[0], n[1], n[2]], channels: 2 })
}
/** The bones for the stitches, three lines each: where it starts and how thick it is, where it ends and how far along the wool, what it bends around. And then the palm. */
export const bonesOf = (hand: Hand) => [...hand.bones.flatMap((b) => [[...b.a, b.ra], [...b.b, b.kind === 1 ? -1 : b.kind === 2 ? -2 : b.from], [...b.axis, 0]]), [...hand.palm.at, 0], [...hand.palm.x, 0], [...hand.palm.y, 0], [...hand.palm.z, 0]]

/** A thumb rubs, and the fingers are in a loose fist. */
export const RUBS: Pose = {
    back: [0.26, -0.93, 0.22], ahead: [-0.50, 0.10, 0.86], arm: [0.62, -0.46, -0.64], tip: -1, left: true,
    bend: [[34, 62, 38], [40, 66, 40], [46, 70, 42], [54, 74, 44]],
    thumb: [[2.5, 1.9, 0.3], [4.9, 4.5, 2.6], [5.6, 6.9, 5.2], [5.2, 9.2, 7.4]],
}
/** A finger cuts: the first finger is straight, and the others are bent. */
export const POINTS: Pose = {
    back: [-0.30, -0.42, 0.86], ahead: [0.42, 0.86, 0.12], arm: [-0.80, -0.50, -0.34], tip: 0, left: true,
    bend: [[16, 14, 8], [74, 96, 60], [80, 100, 60], [84, 100, 60]],
    thumb: [[2.5, 1.9, 0.3], [4.0, 4.4, 2.6], [3.2, 7.0, 4.4], [1.4, 8.6, 5.4]],
}
/** Where the wrist is, from the tip. */
export const wristOf = (hand: Hand): V => hand.bones[hand.bones.length - 1]!.a
