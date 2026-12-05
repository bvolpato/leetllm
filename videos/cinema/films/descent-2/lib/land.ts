// The canyon: the loss of the two eruptions as land, at its true scale (one unit of a weight is 10 m, a loss of 40 is 1 m of height).
// A painter says from where it is seen, and what is in it. The shader of lib/canyon.ts draws what was asked for.
import type { Node } from 'vizmatic/stage'
import { lossAt, ONE, TWO } from './data'

export type P3 = readonly [number, number, number]
/** Where the camera is: turned by `az` and looking down by `el` (degrees), `k` stage pixels for one unit, with the place (a, b, height of loss `z`) at (x, y) of the stage, `far` widths of the frame away. */
export interface View { az: number; el: number; k: number; a: number; b: number; z: number; x: number; y: number; far?: number }
export interface Box { a0: number; a1: number; b0: number; b1: number; /** The lowest height of the block, as loss. */ low: number }
export type Kind = 'sparks' | 'dust' | 'stone' | 'cloud'
export interface Burst { at: P3; since: number; size: number; kind: Kind; way?: P3; a?: number }
/** What a picture asks the shader for. */
export interface Asked {
    view: View | null; box: Box | null; section: boolean; seams: number; cubes: [a: number, b: number, z: number, size: number, warm: number, foot: number][]; planks: [a: number, b: number, z: number, long: number, slope: number, wide: number, warm: number, north: number][]; lit: number; posts: [a: number, b: number, loss: number, show: number][]
    /** Stones with letters cut in them (glass 0), and upright tiles of glass with a number of light (glass 1). */
    stones: [x: number, y: number, z: number, size: number, word: number, lit: number, yaw: number, glass: number][]; /** Letters cut in the plain: the part of them that is full of light, and how deep. */ carves: [x: number, y: number, size: number, word: number, lit: number, deep: number, bright: number][]; /** Rods of glass along the ground: from, to, where, how thick, the lit part, how bright, hue, and the length of one minute. */ rods: [x0: number, x1: number, y: number, r: number, fill: number, bright: number, hue: number, unit: number, z?: number][]; pages: { at: P3; yaw: number; tilt: number; half: readonly [number, number]; draw: () => Node }[]; trees: [x: number, y: number, high: number, seed: number][]; sunny: number; slot: number; /** Where something has hit the face of the cut, and how large. */ craters: [x: number, y: number, z: number, r: number][]; /** Broken stone that flies. */ chunks: [x: number, y: number, z: number, size: number, seed: number, turn: number][]; /** Around a number on the wall the seams are not drawn. */ quiet: readonly [number, number, number, number]; quietWay: P3; /** No land at all. */ empty: number; cloud: number; deck: number; rise: number; lamp: number; dark: number; lampAt: [number, number, number, number]; litLoss: number; flash: number; bursts: Burst[]
    mood: Record<string, number | P3> | null; /** Are the weights of the place written on the block? */ face: boolean; /** Weights on the block that are not those of its place. */ pair: readonly [number, number] | null; names: number; /** The way the block faces, in degrees: to the camera, if not given. */ yaw: number | null; roll: number; hills: number; rim: number; rimUp: number; wheel: { turn: number; word: number; lit: number }
}
export const asked: { now: Asked | null } = { now: null }
/** The places that a painter has put on the stage in this frame, so that the block stands exactly on its place. */
export const seen: [x: number, y: number, a: number, b: number, loss: number][] = []
export const blank = (): Asked => ({ view: null, box: null, section: false, seams: 1, cubes: [], planks: [], lit: 0, posts: [], stones: [], carves: [], rods: [], pages: [], trees: [], sunny: 0.1, slot: 0, craters: [], chunks: [], quiet: [0, 0, 0, 0], quietWay: [1, 0, 0], empty: 0, cloud: 0, deck: 0, rise: -1, lamp: 0, dark: 0, lampAt: [0, 0, 0, 1], litLoss: -1, flash: 0, bursts: [], mood: null, face: true, pair: null, names: 0, yaw: null, roll: 0, hills: 0, rim: 0, rimUp: 0, wheel: { turn: 0, word: -1, lit: 0 } })
/** An effect of the place at this time. */
export const fx = (o: Partial<Asked>): void => { if (asked.now) Object.assign(asked.now, o) }
export const burst = (at: P3, since: number, size: number, way: P3 = [0, 0, 1], kinds: readonly Kind[] = ['stone', 'dust', 'sparks']): void => { if (asked.now && since >= 0 && since < 2.5) for (const kind of kinds) asked.now.bursts.push({ at, since, size, kind, way }) }
const rnd = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
/** Stone breaks at a place: `n` pieces that fly on, turn and fall. `size` is the size of the largest. */
export function shatter(at: P3, since: number, size: number, speed: number, way: P3, n = 14, seed = 0, life = 2.2): void {
    if (!asked.now || since < 0 || since > life) return
    for (let i = 0; i < n; i++) { const k = i + seed * 37, an = rnd(k) * 6.283, v = speed * (0.35 + 1.1 * rnd(k + 0.3)), d = [way[0] + Math.cos(an) * 0.6 * rnd(k + 0.5), way[1] + (rnd(k + 0.6) - 0.7) * 0.5, way[2] + Math.sin(an) * 0.7], u = since; asked.now.chunks.push([at[0] + d[0]! * v * u, at[1] + d[1]! * v * u, at[2] + d[2]! * v * u - speed * 0.9 * u * u, size * (0.18 + 0.82 * rnd(k + 0.8) ** 2) * Math.min(1, (life - since) * 3), k + 1, u * (2 + 7 * rnd(k + 0.9)) + k]) }
}
/** A soft cloud that stands at a place. */
export const puff = (at: P3, size: number, a: number, seed = 0): void => { asked.now?.bursts.push({ at, since: seed, size, kind: 'cloud', a }) }
/** The camera shakes after a blow. */
export const shaken = (v: View, since: number, px: number): View => (since < 0 || since > 1.2 ? v : { ...v, x: v.x + px * Math.exp(-since * 5) * Math.sin(since * 61), y: v.y + px * Math.exp(-since * 5) * Math.cos(since * 47) })
/** How far the eye is from the place that it looks at, in units. */
export const eyeFar = (v: View): number => (v.far ?? 1.75) * 1920 / v.k
/** The part of the land that the picture from the mouth of the canyon shows. */
export const OPEN: Box = { a0: -3, a1: 33, b0: 0, b1: 34, low: -150 }
export const ALL: Box = { a0: -60, a1: 90, b0: -40, b1: 80, low: -260 }
const RAD = Math.PI / 180, HIGH = 400
/** Height of a loss, in units of a weight. */
export const up = (loss: number): number => loss / HIGH
/** A place in the picture. */
export function aim(v: View, a: number, b: number, loss: number): [number, number] {
    const c = Math.cos(v.az * RAD), s = Math.sin(v.az * RAD), ce = Math.cos(v.el * RAD), se = Math.sin(v.el * RAD), da = a - v.a, db = b - v.b, d = db * c - da * s, dz = up(loss) - up(v.z), far = eyeFar(v), q = far / Math.max(0.02 * far, far + d * ce - dz * se)
    return [v.x + v.k * q * (da * c + db * s), v.y - v.k * q * (d * se + dz * ce)]
}
/** A place that a thing stands on. */
export function project(v: View, a: number, b: number, loss = lossAt(a, b)): [number, number] { const p = aim(v, a, b, loss); if (asked.now) { if (seen.length > 400) seen.splice(0, 200); seen.push([p[0], p[1], a, b, loss]) } return p }
/** The same view, held at another place of the land: a mix of two views that are held at one place keeps it in the frame. */
export const held = (v: View, a: number, b: number, z: number): View => { const [x, y] = aim(v, a, b, z), far = eyeFar(v), q = { ...v, a, b, z, x, y }; return { ...q, far: far * v.k / 1920 } }
export const mixView = (p: View, q: View, u: number): View => { const m = (a: number, b: number) => a + (b - a) * u; return u <= 0 ? p : u >= 1 ? q : { az: m(p.az, q.az), el: m(p.el, q.el), k: Math.exp(m(Math.log(p.k), Math.log(q.k))), a: m(p.a, q.a), b: m(p.b, q.b), z: m(p.z, q.z), x: m(p.x, q.x), y: m(p.y, q.y), far: m(p.far ?? 1.75, q.far ?? 1.75) } }
/** The ray through a place of the stage, and where it meets the land, or the plane through the place that the view looks at. */
export function under(v: View, x: number, y: number, flat = false): [number, number, number] {
    const c = Math.cos(v.az * RAD), s = Math.sin(v.az * RAD), ce = Math.cos(v.el * RAD), se = Math.sin(v.el * RAD), far = eyeFar(v), r = (x - v.x) / v.k, h = -(y - v.y) / v.k, W = [-s * ce, c * ce, -se], U = [-s * se, c * se, ce], R = [c, s, 0], z0 = up(v.z), eye = [v.a - W[0]! * far, v.b - W[1]! * far, z0 - W[2]! * far], d = [0, 1, 2].map((i) => W[i]! * far + R[i]! * r + U[i]! * h)
    if (!flat) {
        const p1 = ONE[0] * eye[0]! + eye[1]! - ONE[1], q1 = ONE[0] * d[0]! + d[1]!, p2 = TWO[0] * eye[0]! + eye[1]! - TWO[1], q2 = TWO[0] * d[0]! + d[1]!, A = (q1 * q1 + q2 * q2) / (2 * HIGH), B = (p1 * q1 + p2 * q2) / HIGH - d[2]!, C = (p1 * p1 + p2 * p2) / (2 * HIGH) - eye[2]!, t = A < 1e-12 ? -C / B : (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A)
        if (C < 0 && t > 0.2 && t < 3) return [eye[0]! + d[0]! * t, eye[1]! + d[1]! * t, eye[2]! + d[2]! * t]
    }
    return [eye[0]! + d[0]!, eye[1]! + d[1]!, eye[2]! + d[2]!]
}
/** Where the ray through a place of the stage meets the plane of one weight 2 (the face of a cut). */
export function onFace(v: View, x: number, y: number, b: number): P3 { const p = under(v, x, y, true), c = Math.cos(v.az * RAD), s = Math.sin(v.az * RAD), ce = Math.cos(v.el * RAD), se = Math.sin(v.el * RAD), far = eyeFar(v), e = [v.a + s * ce * far, v.b - c * ce * far, up(v.z) + se * far], k = (b - e[1]!) / (p[1] - e[1]!); return [e[0]! + (p[0] - e[0]!) * k, b, e[2]! + (p[2] - e[2]!) * k] }
/** Ask for the land in a view. A box that is null is the whole land. */
export function land(v: View, { box = null, seams = 1 }: { box?: Box | null; seams?: number } = {}): void { if (asked.now) Object.assign(asked.now, { view: v, box, seams, section: false }) }
