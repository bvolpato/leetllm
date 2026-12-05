// A front and a house of bare boards: meshes in meters. A front looks to -y, its foot is at z = 0, and its hinge is the x axis.
import { mesh3d, pose3d, type Mesh3D, type Vec3 } from 'vizmatic/stage'
import { hash, noise } from '../../../kit'

const { box, merge, paint } = mesh3d
export const W = 7.4, H = 7.2, TOP = 7.75
type Rgb = readonly [number, number, number]
export type Hole = readonly [x: number, z: number, w: number, h: number]
export const DOOR: Hole = [0, 1.1, 1.16, 2.2], SASH: Hole = [0, 4.5, 1.3, 1.75]
export const HOLES: readonly Hole[] = [DOOR, SASH, [-2.3, 1.55, 1.9, 1.5], [2.3, 1.55, 1.9, 1.5], [-2.3, 4.5, 1.1, 1.75], [2.3, 4.5, 1.1, 1.75]]

/** The texture place is the place in space, so that one texture goes over all boards: across and up, in meters over 20. */
export const SPAN = 20
export function planar(mesh: Mesh3D): Mesh3D {
    const uv = new Float32Array(mesh.uv.length)
    for (let k = 0; k < uv.length / 2; k++) {
        const x = mesh.p[k * 3]!, y = mesh.p[k * 3 + 1]!, z = mesh.p[k * 3 + 2]!, nx = Math.abs(mesh.n[k * 3]!), nz = Math.abs(mesh.n[k * 3 + 2]!)
        const [u, v] = nx > 0.7 ? [y + 0.37 * Math.sign(mesh.n[k * 3]!), z] : nz > 0.7 ? [x, y + 8] : [x, z]
        uv[k * 2] = u / SPAN + 0.5
        uv[k * 2 + 1] = v / SPAN + 0.05
    }
    return { ...mesh, uv }
}
const X = (u: number) => (u - 0.5) * SPAN, Z = (v: number) => (v - 0.05) * SPAN
const at = (mesh: Mesh3D, x: number, y: number, z: number, turn: Vec3 = [0, 0, 0]) => [mesh, pose3d({ at: [x, y, z], turn })] as const
const grey = (g: number): Rgb => [g, g, g]
const tint = (mesh: Mesh3D, c: Rgb) => paint(mesh, () => [c[0] * 255, c[1] * 255, c[2] * 255, 1])

/** Boards that stand, with holes cut in them. */
function boards(w: number, h: number, wide: number, thick: number, holes: readonly Hole[], seed: number, y = 0): Mesh3D[] {
    const out: Mesh3D[] = [], n = Math.round(w / wide), bw = w / n
    for (let k = 0; k < n; k++) {
        const x = -w / 2 + (k + 0.5) * bw, tone = 0.86 + 0.14 * hash(k * 3.7 + seed), dy = (hash(k * 9.1 + seed) - 0.5) * 0.012
        // The pieces of the board that no hole takes.
        let spans: [number, number][] = [[0, h]]
        for (const [hx, hz, hw, hh] of holes) if (Math.abs(x - hx) < hw / 2 + bw * 0.02) spans = spans.flatMap(([a, b]): [number, number][] => {
            const lo = hz - hh / 2, hi = hz + hh / 2
            if (hi <= a || lo >= b) return [[a, b]]
            return ([[a, lo], [hi, b]] as [number, number][]).filter(([p, q]) => q - p > 0.02)
        })
        for (const [a, b] of spans) {
            const lift = (hash(k * 5.9 + a * 3 + seed) - 0.5) * 0.02, twist = (hash(k * 2.3 + seed + a) - 0.5) * 0.035, foot = a === 0 ? hash(k * 7.7 + seed) * 0.05 : 0
            out.push(tint(merge(at(box(bw - 0.004 - 0.006 * hash(k + seed), thick, b - a - foot, 0.005), x, y + dy + lift * 0.4, (a + b + foot) / 2, [lift / Math.max(1.5, b - a), 0, twist])), grey(tone)))
        }
    }
    return out
}
/** A frame around a hole, with a sill and a hood. */
function frame([x, z, w, h]: Hole, sill: boolean, hood: number): Mesh3D[] {
    const t = 0.11, d = 0.1, y = -0.05
    const parts = [at(box(t, d, h + 0.1), x - w / 2 - t / 2, y, z), at(box(t, d, h + 0.1), x + w / 2 + t / 2, y, z), at(box(w + 2 * t, d, t), x, y, z + h / 2 + t / 2)]
    if (sill) parts.push(at(box(w + 0.36, 0.17, 0.07), x, -0.08, z - h / 2 - 0.035))
    if (hood) parts.push(at(box(w + 0.5, hood, 0.08), x, -hood / 2, z + h / 2 + 0.17), at(box(w + 0.36, hood * 0.6, 0.07), x, -hood * 0.3, z + h / 2 + 0.1))
    return [merge(...(parts as [Mesh3D, never][]))]
}
const bars = ([x, z, w, h]: Hole, across: number, down: number): Mesh3D[] => [
    ...Array.from({ length: across - 1 }, (_, k) => merge(at(box(0.045, 0.05, h), x - w / 2 + (k + 1) * w / across, 0.0, z))),
    ...Array.from({ length: down - 1 }, (_, k) => merge(at(box(w, 0.05, 0.045), x, 0.0, z - h / 2 + (k + 1) * h / down)))]

/** What has the color of the paint. */
export const bodyMesh = planar(merge(...boards(W, H, 0.21, 0.05, HOLES, 1), ...boards(W - 1.2, 1.0, 0.21, 0.05, [], 5).map((m) => merge([m, pose3d({ at: [0, 0, H - 0.5] })]))))
/** Rough boards that lie behind: they close the gaps, and they are what the back shows. */
export const sheathMesh = (() => {
    const out: Mesh3D[] = [], n = 30, bh = (H - 0.02) / n
    for (let k = 0; k < n; k++) {
        const z = (k + 0.5) * bh
        let spans: [number, number][] = [[-W / 2 + 0.02, W / 2 - 0.02]]
        for (const [hx, hz, hw, hh] of HOLES) if (Math.abs(z - hz) < hh / 2 + bh * 0.4) spans = spans.flatMap(([a, b]): [number, number][] => (hx + hw / 2 <= a || hx - hw / 2 >= b ? [[a, b]] : ([[a, hx - hw / 2], [hx + hw / 2, b]] as [number, number][]).filter(([p, q]) => q - p > 0.02)))
        // Two boards make a row, with a joint where a stud is.
        const cut = [-0.85, 0.85, 2.1, -2.1][k % 4]!
        for (const [a, b] of spans.flatMap(([a, b]): [number, number][] => (cut > a + 0.2 && cut < b - 0.2 ? [[a, cut], [cut, b]] : [[a, b]]))) out.push(tint(merge(at(box(b - a - 0.004, 0.024, bh - 0.006, 0.003), (a + b) / 2, 0.042 + 0.006 * hash(k * 3 + a), z, [(hash(k + a) - 0.5) * 0.02, 0, 0])), grey(0.78 + 0.22 * hash(k * 5.1 + a))))
    }
    for (const [x, z, w, h] of HOLES.slice(2)) for (let k = 0; k < 6; k++) out.push(tint(merge(at(box(w / 6 - 0.004, 0.02, h + 0.08, 0.003), x - w / 2 + (k + 0.5) * w / 6, 0.05, z)), grey(0.74 + 0.22 * hash(k * 3 + x))))
    return planar(merge(...out))
})()
/** What is cream: frames, pilasters, the cornice and its brackets, the board of the sign. */
export const trimMesh = planar(merge(
    ...HOLES.flatMap((hole, i) => frame(hole, i > 0, i === 0 ? 0.5 : 0.24)),
    ...bars(HOLES[2]!, 3, 2), ...bars(HOLES[3]!, 3, 2), ...bars(HOLES[4]!, 2, 2), ...bars(HOLES[5]!, 2, 2),
    ...[-1, 1].map((s) => merge(at(box(0.34, 0.12, H), s * (W / 2 - 0.17), -0.07, H / 2), at(box(0.46, 0.18, 0.5), s * (W / 2 - 0.17), -0.09, 0.25), at(box(0.46, 0.18, 0.16), s * (W / 2 - 0.17), -0.09, H - 0.08))),
    merge(at(box(W, 0.1, 0.16), 0, -0.07, 3.16), at(box(W + 0.1, 0.34, 0.1), 0, -0.17, 3.27)),
    merge(at(box(W + 0.5, 0.62, 0.14), 0, -0.3, TOP - 0.07), at(box(W + 0.3, 0.44, 0.12), 0, -0.21, TOP - 0.2), at(box(W + 0.1, 0.2, 0.16), 0, -0.1, TOP - 0.34)),
    ...Array.from({ length: 13 }, (_, k) => merge(at(box(0.13, 0.36, 0.3), -W / 2 + 0.2 + k * (W - 0.4) / 12, -0.18, TOP - 0.42))),
    merge(at(box(W - 0.9, 0.05, 0.07), 0, -0.07, 7.02), at(box(W - 0.9, 0.05, 0.07), 0, -0.07, 5.78), at(box(0.07, 0.05, 1.3), -W / 2 + 0.45, -0.07, 6.4), at(box(0.07, 0.05, 1.3), W / 2 - 0.45, -0.07, 6.4)),
))
/** The top of the cornice, which nobody sees from the street: bare planks. */
export const topMesh = planar(merge(...Array.from({ length: 9 }, (_, k) => [tint(box((W + 0.5) / 9 - 0.012, 0.66, 0.03, 0.004), grey(0.8 + 0.2 * hash(k * 3.3))), pose3d({ at: [-(W + 0.5) / 2 + (k + 0.5) * (W + 0.5) / 9, -0.3, TOP + 0.012 + 0.006 * hash(k)], turn: [0, 0, 0.01 * (hash(k * 2) - 0.5)] })] as const), ...[-0.5, -0.1].map((y) => at(box(W + 0.3, 0.1, 0.05), 0, y, TOP + 0.05))))
/** The door, and the painted panes: dark glass that is not glass. */
export const doorMesh = planar(merge(at(box(1.14, 0.04, 2.18, 0.004), 0, 0.01, 1.09),
    ...[-0.5, 0, 0.5].map((x) => at(box(0.13, 0.03, 2.18, 0.006), x, -0.02, 1.09)), ...[0.12, 0.98, 2.1].map((z) => at(box(1.14, 0.032, z === 0.98 ? 0.2 : 0.18, 0.006), 0, -0.021, z)),
    ...[-0.25, 0.25].flatMap((x) => [[0.55, 0.56], [1.56, 0.74]].map(([z, h]) => at(box(0.28, 0.026, h! - 0.02, 0.012), x, -0.014, z!))), at(box(0.2, 0.03, 0.34, 0.006), 0, -0.022, 1.46)))
export const paneMesh = planar(merge(...HOLES.slice(2).map(([x, z, w, h]) => merge(at(box(w, 0.02, h), x, 0.02, z)))))
/** Glass that is only paint: dark, with a pale stroke of the brush for the light, and it wears as the rest does. */
export const pane = (u: number, v: number): Rgb => {
    const x = X(u), z = Z(v), hole = HOLES.slice(2).find(([hx, hz, hw, hh]) => Math.abs(x - hx) <= hw / 2 + 0.01 && Math.abs(z - hz) <= hh / 2 + 0.01)
    if (!hole) return [1, 1, 1]
    const [hx, hz, hw, hh] = hole, across = hw > 1.5 ? 3 : 2, px = ((x - hx) / hw + 0.5) * across, pz = ((z - hz) / hh + 0.5) * 2, lx = px - Math.floor(px), lz = pz - Math.floor(pz)
    const d = lx + lz * 0.9, brush = noise(d * 3 + px * 2, (lx - lz) * 26 + pz * 7), shine = Math.max(0, 1 - Math.abs(d - 1.15 - 0.05 * brush) / 0.16) * (0.35 + 0.65 * brush) + 0.6 * Math.max(0, 1 - Math.abs(d - 1.45) / 0.05) * brush
    const f = fibre(x, z, Math.floor(x / 0.3)), peel = Math.max(0, Math.min(1, (noise(x * 4 + 2, z * 1.6) * 0.5 + f * 0.4 + noise(x * 18, z * 6) * 0.2 - 0.74) * 9))
    const base = 1 + 0.25 * noise(x * 9, z * 9), dusty = 0.5 * (1 - lz) * noise(x * 6, z * 3)
    return [0, 1, 2].map((i) => { const c = base * (1 - shine * 0.6) + [6.4, 7.6, 7.8][i]! * shine * 0.6 + [3.2, 2.6, 1.9][i]! * dusty; return c * (1 - peel) + [4.4, 3.9, 3.4][i]! * (0.6 + 0.6 * f) * peel }) as unknown as Rgb
}
/** The back: studs, rails, and two braces that hang on it. */
export const backMesh = planar(merge(
    ...[-3.5, -2.1, -0.85, 0.85, 2.1, 3.5].map((x, k) => merge(at(box(0.1, 0.14, H - 0.05), x, 0.13, H / 2))),
    ...[0.25, 2.75, 3.5, 5.6, 7.0].map((z) => merge(at(box(W, 0.1, 0.12), 0, 0.23, z))),
    merge(at(box(0.09, 0.08, 4.4), -2.8, 0.29, 1.75, [0, 0.42, 0]), at(box(0.09, 0.08, 4.4), 2.8, 0.29, 1.75, [0, -0.42, 0]))))
/** A knob and a knocker of brass. */
export const knobMesh = planar(merge([mesh3d.ball(0.034), pose3d({ at: [0.46, -0.085, 1.04] })], [mesh3d.lathe([[0.034, 0], [0.036, 0.006], [0.02, 0.012], [0.012, 0.03], [0, 0.03]], { sides: 40 }), pose3d({ at: [0.46, -0.035, 1.04], turn: [Math.PI / 2, 0, 0] })]))
/** A plate, a boss with two ears, and the stud that the ring strikes. */
export const plateMesh = planar(merge(
    [mesh3d.lathe([[0, 0.016], [0.012, 0.016], [0.016, 0.012], [0.034, 0.010], [0.040, 0.006], [0.046, 0.005], [0.050, 0]], { sides: 64 }), pose3d({ at: [0, -0.046, 1.512], turn: [Math.PI / 2, 0, 0] })],
    [mesh3d.ball(0.017), pose3d({ at: [0, -0.066, 1.512] })], [mesh3d.capsule([-0.026, 0, 0], [0.026, 0, 0], 0.0075, 0.0075), pose3d({ at: [0, -0.066, 1.512] })],
    [mesh3d.lathe([[0, 0.014], [0.011, 0.013], [0.014, 0.008], [0.018, 0.004], [0.022, 0]], { sides: 48 }), pose3d({ at: [0, -0.046, 1.39], turn: [Math.PI / 2, 0, 0] })]))
/** A dark cloth that hangs behind an open sash. */
export const clothMesh = mesh3d.sheet((u, v): Vec3 => [(u - 0.5) * 1.62, 0.02 * Math.sin(u * 14) * (0.4 + 0.6 * (1 - v)), (v - 0.5) * 1.95], 40, 12)
/** A small plate with a name that nobody can read from here. */
export const smallPlate = merge(at(box(0.36, 0.014, 0.13, 0.005), 0, 0, 0), at(box(0.34, 0.018, 0.006, 0.002), 0, -0.002, 0.055), at(box(0.34, 0.018, 0.006, 0.002), 0, -0.002, -0.055), at(box(0.006, 0.018, 0.11, 0.002), -0.17, -0.002, 0), at(box(0.006, 0.018, 0.11, 0.002), 0.17, -0.002, 0), ...[-0.15, 0.15].map((x) => [mesh3d.ball(0.008), pose3d({ at: [x, -0.010, 0] })] as const))
/** The ring of the knocker, as it hangs from 0, 0, 0. It is thick at its foot. */
export const ringMesh = planar(mesh3d.tube(Array.from({ length: 65 }, (_, k): Vec3 => { const a = k / 64 * Math.PI * 2 + Math.PI / 2; return [0.056 * Math.cos(a), 0, -0.062 + 0.062 * Math.sin(a)] }), (u: number) => 0.0062 + 0.0075 * Math.pow(Math.sin(u * Math.PI), 3), { sides: 24 }))
/** A brace from the ground to the back of the front, and the sack on its foot. */
export const propMesh = planar(merge(at(box(0.1, 0.1, 4.5), 0, -1.5, 1.6, [0.75, 0, 0])))
export const sackMesh = merge(...[[0, 0.06, 0.10, 0.2], [0.34, 0.14, 0.10, -0.35], [0.14, 0.04, 0.27, 0.15]].map(([x, y, z, r]) => [mesh3d.ball(1), pose3d({ at: [x!, y!, z!], turn: [0.06 * r!, 0.05, r!], scale: [0.30, 0.19, 0.115] })] as const), ...[[-0.29, 0.02, 0.11], [0.63, 0.04, 0.11]].map(([x, y, z]) => [mesh3d.ball(1), pose3d({ at: [x!, y!, z!], scale: [0.05, 0.05, 0.04] })] as const))
/** A bare board on a post. */
export const blankMesh = planar(merge(at(box(0.12, 0.12, 2.2), 0, 0, 1.1), at(box(1.7, 0.06, 0.8), 0, -0.08, 1.9)))
/** Far fronts, in three shapes: a straight cornice, a stepped top, and a low one with a tall board. Boards are darker and lighter. */
export interface FarKind { body: Mesh3D; trim: Mesh3D; dark: Mesh3D; back: Mesh3D; brace: Mesh3D; sign: Mesh3D }
const farOf = (kind: number): FarKind => {
    const low = kind === 2, top = low ? 5.6 : TOP - 0.2, rows: Hole[] = low ? [[0, 1.1, 1.2, 2.2], [-2.3, 1.55, 1.9, 1.5], [2.3, 1.55, 1.9, 1.5]] : [...HOLES], windows = rows.slice(1)
    const step = kind === 1 ? [at(box(3.4, 0.12, 1.3), 0, 0, TOP + 0.35), at(box(3.8, 0.4, 0.18), 0, -0.14, TOP + 1.0)] : []
    const signZ = low ? 4.1 : 6.4
    return {
        body: merge(...Array.from({ length: 14 }, (_, k) => [tint(box(W / 14, 0.1 + 0.02 * hash(k * 3), top), grey(0.80 + 0.2 * hash(k * 5.7 + kind))), pose3d({ at: [-W / 2 + (k + 0.5) * W / 14, 0, top / 2] })] as const), ...step.slice(0, 1)),
        trim: merge(...windows.flatMap(([x, z, w, h]) => [at(box(w + 0.3, 0.12, 0.12), x, -0.1, z + h / 2 + 0.1), at(box(w + 0.3, 0.16, 0.09), x, -0.1, z - h / 2 - 0.05), at(box(0.1, 0.09, h), x - w / 2 - 0.05, -0.08, z), at(box(0.1, 0.09, h), x + w / 2 + 0.05, -0.08, z), at(box(0.05, 0.09, h), x, -0.08, z), at(box(w, 0.09, 0.05), x, -0.08, z)]),
            at(box(W + 0.4, 0.55, 0.2), 0, -0.22, top + 0.1), at(box(0.32, 0.12, top), -W / 2 + 0.16, -0.08, top / 2), at(box(0.32, 0.12, top), W / 2 - 0.16, -0.08, top / 2), at(box(W, 0.32, 0.1), 0, -0.16, low ? 2.95 : 3.25), at(box(W - 1, 0.05, 0.07), 0, -0.08, signZ - 0.6), at(box(W - 1, 0.05, 0.07), 0, -0.08, signZ + 0.6), ...step.slice(1)),
        dark: merge(...rows.map(([x, z, w, h]) => at(box(w, 0.06, h), x, -0.06, z))),
        back: merge(...Array.from({ length: 10 }, (_, k) => [tint(box(W - 0.02, 0.05, top / 10 - 0.01), grey(0.72 + 0.28 * hash(k * 3.9 + kind))), pose3d({ at: [0, 0.09, (k + 0.5) * top / 10] })] as const), ...[-3.2, -1.6, 0, 1.6, 3.2].map((x) => at(box(0.14, 0.16, top), x, 0.18, top / 2)), ...[0.5, 3.2, top - 0.5].map((z) => at(box(W, 0.12, 0.14), 0, 0.26, z))),
        brace: merge(...[-2.6, 2.6].map((x) => at(box(0.12, 0.12, 4.6), x, 1.7, 1.7, [0.72, 0, 0]))),
        sign: merge(...[-2.4, -1.75, -1.2, -0.55, 0.35, 0.85, 1.5, 2.1].map((x, k) => at(box(0.34 + 0.12 * hash(k * 3 + kind), 0.05, 0.5), x, -0.1, signZ))),
    }
}
export const FAR = [farOf(0), farOf(1), farOf(2)] as const
/** A tank of water on legs, 13 m high. */
export const tower = planar(merge([mesh3d.lathe([[0, 8], [2.1, 8], [2.15, 11], [2.3, 11], [0, 12.6]], { sides: 28 }), pose3d()], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [mesh3d.tube([[x! * 2.1, y! * 2.1, 0], [x! * 1.5, y! * 1.5, 8]], 0.13, { sides: 8 }), pose3d()] as const), ...[3, 5.6].flatMap((z) => [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([a, b, c, d]) => { const r = 2.1 - 0.6 * z / 8; return [mesh3d.tube([[a! * r, b! * r, z], [c! * r, d! * r, z]], 0.07, { sides: 6 }), pose3d()] as const }))))

/** A small house of bare boards with a roof. It looks to -y, and its front is at y = 0. */
export const HW = 4.6, HD = 5.4, HH = 2.5
const gable = (w: number, y: number): Mesh3D => {
    const n = 22, parts: Mesh3D[] = []
    for (let k = 0; k < n; k++) { const x = -w / 2 + (k + 0.5) * w / n, h = (1 - Math.abs(x) / (w / 2)) * 1.5; if (h > 0.03) parts.push(tint(merge(at(box(w / n - 0.005, 0.05, h), x, y, HH + h / 2)), grey(0.82 + 0.18 * hash(k * 2.3)))) }
    return merge(...parts)
}
export const HDOOR: Hole = [0.75, 1.02, 0.92, 2.04], HWIN: Hole = [-1.1, 1.45, 0.8, 0.85]
export const houseMesh = planar(merge(
    ...boards(HW, HH, 0.2, 0.05, [HDOOR, HWIN], 21), gable(HW, 0), gable(HW, HD),
    ...boards(HW, HH, 0.2, 0.05, [], 27).map((m) => merge([m, pose3d({ at: [0, HD, 0] })])),
    ...[-1, 1].map((s) => merge(...boards(HD, HH, 0.2, 0.05, [], 31 + s).map((m) => [m, pose3d({ at: [s * HW / 2, HD / 2, 0], turn: [0, 0, Math.PI / 2] })] as const))),
    ...[-1, 1].map((s) => merge(...Array.from({ length: 13 }, (_, k) => { const x = 0.12 + k * 0.2; return [tint(box(0.262, HD + 0.6, 0.03), grey(0.70 + 0.24 * hash(k * 4.4 + s))), pose3d({ at: [s * x, HD / 2, HH + 1.56 - x * 0.652 + (k % 2) * 0.012], turn: [0, s * 0.578, 0] })] as const }))),
    tint(merge(at(box(0.1, 0.08, 2.1), 0.75 - 0.5, -0.04, 1.03), at(box(0.1, 0.08, 2.1), 0.75 + 0.5, -0.04, 1.03), at(box(1.14, 0.08, 0.1), 0.75, -0.04, 2.1), at(box(1.0, 0.1, 0.09), -1.1, -0.04, 1.0), at(box(1.0, 0.08, 0.09), -1.1, -0.04, 1.92), at(box(0.09, 0.08, 0.95), -1.55, -0.04, 1.46), at(box(0.09, 0.08, 0.95), -0.65, -0.04, 1.46), at(box(1.3, 0.5, 0.12), 0.75, -0.25, 0.06)), [0.8, 0.8, 0.8])))
export const houseDoor = planar(merge(at(box(0.9, 0.05, 2.02), 0.75, 0.02, 1.02)))
/** A latch of iron. */
export const latchMesh = merge(at(box(0.03, 0.02, 0.16, 0.004), 0.82, -0.03, 1.0), [mesh3d.tube([[0.82, -0.045, 1.05], [0.82, -0.085, 1.03], [0.82, -0.085, 0.97], [0.82, -0.045, 0.95]], 0.008, { sides: 12 }), pose3d()])
export const houseDark = merge(at(box(0.8, 0.03, 0.85), -1.1, 0.05, 1.45))
/** A far house: a box and a roof. */
/** The door and the window of a far house. */
export const farHole = merge(at(box(0.95, 0.06, 2.05), 0.75, -0.02, 1.03), at(box(0.85, 0.06, 0.9), -1.1, -0.02, 1.45))
export const farHouse = planar(merge(at(box(HW, HD, HH), 0, HD / 2, HH / 2), ...[0, 1, 2, 3, 4, 5].map((k) => at(box(HW * (1 - (k + 0.5) / 6), HD - 0.1, 0.25), 0, HD / 2, HH + 0.125 + k * 0.25)), ...[-1, 1].map((s) => at(box(2.75, HD + 0.5, 0.06), s * 1.17, HD / 2, HH + 0.77, [0, s * 0.578, 0]))))

const BOARD = W / Math.round(W / 0.21)
/** Fibres of old wood: long, thin, and broken. `k` is the board. */
const fibre = (x: number, z: number, k: number) => {
    const b = x + 0.03 * (noise(z * 0.8 + k * 9, k) - 0.5) + 0.008 * (noise(z * 3.7 + k, x * 8) - 0.5) + k * 0.731, s = z + 1.7 * k
    return 0.30 * noise(b * 38, s * 1.1 + b * 2) + 0.28 * noise(b * 97 + 5, s * 2.6 - b * 4) + 0.24 * noise(b * 231 + 9, s * 5.2 + b * 7) + 0.18 * noise(b * 520 + 2, s * 13)
}
/** A thin dark line where a fibre opened. */
const split = (x: number, z: number, k: number) => { const b = x + 0.02 * (noise(z * 1.3 + k * 4, k) - 0.5) + k * 0.417, n = noise(b * 24 + 3, z * 0.55 + k * 2.3), d = Math.abs(n - 0.5); return d < 0.012 && noise(b * 5, z * 0.8 + k) > 0.55 ? 1 - d / 0.012 : 0 }
/**
 * Paint that the sun and the sand have worn. It is gone at the foot, along the edges of the boards and around the nails,
 * it has cracks along the grain, dust lies on its lower part, and rust runs down from each nail.
 */
export const worn = (bare: Rgb, amount = 1, boards = true) => (u: number, v: number): Rgb => {
    const x = X(u), z = Z(v), k = boards ? Math.floor((x + W / 2) / BOARD) : 0, in01 = boards ? (x + W / 2) / BOARD - k : 0.5
    const edge = Math.min(in01, 1 - in01), f = fibre(x, z, k)
    const patch = noise(x * 1.1 + 4, z * 0.8 + k * 0.5), mid = noise(x * 6 + k * 3.1, z * 1.5), small = noise(x * 24 + k * 8, z * 7)
    const foot = 0.42 * Math.exp(-z * 1.7) + 0.1 * Math.exp(-Math.max(0, TOP - 0.2 - z) * 3)
    let peel = patch * 0.44 + mid * 0.24 + small * 0.2 + f * 0.34 + 0.07 * noise(x * 95 + k, z * 40) + foot + 0.17 * Math.exp(-edge * 26) - 0.84 + 0.14 * (amount - 1)
    // Two nails at each rail.
    let rust = 0, nail = 0
    if (boards) for (const rail of RAILS) for (const s of [0.24, 0.76]) {
        const dx = (in01 - s) * BOARD, dz = z - rail - 0.01 * (hash(k * 3 + rail) - 0.5), r = Math.hypot(dx, dz)
        if (r < 0.007) nail = 1
        peel += 0.35 * Math.exp(-r * 60)
        if (dz < 0 && dz > -0.5) rust = Math.max(rust, Math.exp(-Math.abs(dx + 0.004 * noise(z * 9, k)) * 260) * Math.exp(dz * 6) * (0.4 + 0.6 * hash(k * 1.7 + s + rail)))
    }
    peel = Math.max(0, Math.min(1, peel * 16))
    const lip = peel > 0.01 && peel < 0.55 ? 1.16 - peel * 0.5 : 1
    const grit = noise(x * 210 + k, z * 190), crack = 1 - 0.75 * split(x, z, k)
    const chalk = (0.90 + 0.13 * noise(x * 0.5, z * 0.35 + 3) + 0.05 * mid + 0.05 * small + 0.035 * f + 0.03 * grit) * crack * lip * (1 - 0.10 * Math.exp(-edge * 30))
    const dusty = 0.75 * Math.exp(-z * 2.6) * (0.6 + 0.6 * mid), streak = 0.10 * Math.max(0, noise(x * 7, z * 0.25 + 9) - 0.55) * 4
    const wood = (0.38 + 0.8 * f) * (0.86 + 0.28 * mid) * crack * (0.95 + 0.1 * grit)
    const out = [0, 1, 2].map((i) => {
        let c = chalk * (1 - peel) + bare[i]! * wood * peel
        c = c * (1 - streak) * (1 - dusty * 0.5) + [0.98, 0.84, 0.62][i]! * dusty * 0.42
        c = c * (1 - rust * 0.7) + [0.42, 0.20, 0.10][i]! * rust * 0.5
        return nail ? [0.22, 0.17, 0.14][i]! : c
    })
    return out as unknown as Rgb
}
const RAILS = [0.28, 2.75, 3.5, 5.62, 6.9]
/** Bare wood that stood in the sun for years: silver, with dark cracks. `flat` is for boards that lie. */
const bare = (flat: boolean) => (u: number, v: number): Rgb => {
    const a = flat ? Z(v) : X(u), b = flat ? X(u) : Z(v), k = Math.floor(a / 0.22), f = fibre(a, b, k), m = noise(a * 4 + k, b * 1.1), s = noise(a * 26, b * 5), crack = 1 - 0.7 * split(a, b, k)
    const g = (0.40 + 0.86 * f) * (0.82 + 0.3 * m) * (0.94 + 0.12 * s) * crack, warm = 0.5 + 0.5 * noise(a * 1.1, b * 0.4 + k)
    return [g * (1 + 0.06 * warm), g, g * (1 - 0.09 * warm)]
}
export const grain = bare(false), grainFlat = bare(true)
