// A hiker: a body made one time as cloth around a skeleton, and a pose that bends it. The skin goes with the bones.
// The technique comes from the film High Agency: surfaces from distances, four bones for each point, and limbs that reach.
import { mesh3d, type Mesh3D, type Pose3D, type Vec3 } from 'vizmatic/stage'
import { clamp, hash, lerp } from '../../../kit'

// ── Vectors ─────────────────────────────────────────────────────────────────
export const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross3 = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len3 = (a: Vec3) => Math.hypot(a[0], a[1], a[2])
export const unit3 = (a: Vec3): Vec3 => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mixv = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
export type M3 = readonly [number, number, number, number, number, number, number, number, number]
const mul3 = (a: M3, b: M3): M3 => { const o: number[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3]! * b[c]! + a[r * 3 + 1]! * b[c + 3]! + a[r * 3 + 2]! * b[c + 6]!); return o as unknown as M3 }
export const app3 = (m: M3, v: Vec3): Vec3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]
const cols = (a: Vec3, b: Vec3, c: Vec3): M3 => [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]
const transpose = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
/** Lean forward (to +y), then to the right (+x), then turn to the left around z. */
export function turn3(lean = 0, side = 0, yaw = 0): M3 {
    const cl = Math.cos(lean), sl = Math.sin(lean), cs = Math.cos(side), ss = Math.sin(side), cy = Math.cos(yaw), sy = Math.sin(yaw)
    const x: M3 = [1, 0, 0, 0, cl, sl, 0, -sl, cl], y: M3 = [cs, 0, ss, 0, 1, 0, -ss, 0, cs], z: M3 = [cy, -sy, 0, sy, cy, 0, 0, 0, 1]
    return mul3(z, mul3(y, x))
}
export const poseOf = (m: M3, at: Vec3): Pose3D => [m[0], m[1], m[2], at[0], m[3], m[4], m[5], at[1], m[6], m[7], m[8], at[2]]
export const place = (m: Pose3D, p: Vec3): Vec3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]
/** A pose that puts a long thing, made along +y from the origin, from one point to another. */
export function along(from: Vec3, to: Vec3, up: Vec3 = [0, 0, 1]): Pose3D {
    const d = unit3(sub3(to, from)), s = unit3(cross3(d, up)), u = cross3(s, d)
    return poseOf(cols(s, d, u), from)
}

// ── A surface from distances ────────────────────────────────────────────────
export type Field = (x: number, y: number, z: number) => number
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k)
const limb = (a: Vec3, b: Vec3, ra: number, rb: number, flat = 1): Field => {
    const [dx, dy, dz] = sub3(b, a), l2 = dx * dx + dy * dy + dz * dz || 1
    return (x, y, z) => {
        const px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * dx + py * dy + pz * dz) / l2)
        return Math.hypot(px - dx * t, (py - dy * t) / flat, pz - dz * t) - (ra + (rb - ra) * t)
    }
}
const egg = (c: Vec3, r: Vec3): Field => {
    const least = Math.min(...r)
    return (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.hypot(a, b, d); return (k - 1) * least * (0.6 + 0.4 * Math.min(1, k)) }
}
const brick = (c: Vec3, h: Vec3, round: number): Field => (x, y, z) => {
    const a = Math.abs(x - c[0]) - h[0] + round, b = Math.abs(y - c[1]) - h[1] + round, d = Math.abs(z - c[2]) - h[2] + round
    return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - round
}
const union = (k: number, ...list: Field[]): Field => (x, y, z) => { let d = list[0]!(x, y, z); for (let i = 1; i < list.length; i++) d = smin(d, list[i]!(x, y, z), k); return d }
const grid3 = (x: number, y: number, z: number): number => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = (u: number) => u * u * (3 - 2 * u), u = f(x - xi), v = f(y - yi), w = f(z - zi)
    const h = (a: number, b: number, c: number) => hash(a * 1.7 + b * 31.3 + c * 101.9)
    const p = (c: number) => lerp(lerp(h(xi, yi, c), h(xi + 1, yi, c), u), lerp(h(xi, yi + 1, c), h(xi + 1, yi + 1, c), u), v)
    return lerp(p(zi), p(zi + 1), w)
}
const folds = (f: Field, deep: number, fx = 9, fz = 24): Field => (x, y, z) => {
    const d = f(x, y, z)
    if (Math.abs(d) > 0.05) return d
    const n = grid3(x * fx + 7, y * fx + 3, z * fz + (x + y) * 9), m = grid3(x * fx * 2.3, y * fx * 2.3, z * fz * 1.6 + 40)
    return d - deep * (Math.abs(n - 0.5) * 2 - 0.5) - deep * 0.4 * (m - 0.5)
}
/** A mesh of the place where a field is zero, and how open each point is to the light. */
export function surface(f: Field, lo: Vec3, hi: Vec3, h: number): { mesh: Mesh3D; shade: Float32Array } {
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1
    const val = new Float32Array(nx * ny * nz), at = (i: number, j: number, k: number) => (k * ny + j) * nx + i, S = 4
    for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) {
        const m = f(lo[0] + (i + 1.5) * h, lo[1] + (j + 1.5) * h, lo[2] + (k + 1.5) * h), whole = Math.abs(m) > h * 5.5
        for (let c = k; c < Math.min(nz, k + S); c++) for (let b = j; b < Math.min(ny, j + S); b++) for (let a = i; a < Math.min(nx, i + S); a++) val[at(a, b, c)] = whole ? m : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c * h)
    }
    const index = new Int32Array(nx * ny * nz).fill(-1), p: number[] = [], n: number[] = [], uv: number[] = [], tri: number[] = [], shade: number[] = []
    for (let k = 0; k + 1 < nz; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
        let sx = 0, sy = 0, sz = 0, count = 0
        const edge = (a: number, b: number, c: number, d: number, e: number, g: number) => {
            const u = val[at(i + a, j + b, k + c)]!, v = val[at(i + d, j + e, k + g)]!
            if (u < 0 === v < 0) return
            const t = u / (u - v)
            sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c + (g - c) * t; count++
        }
        for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { edge(0, b, c, 1, b, c); edge(b, 0, c, b, 1, c); edge(b, c, 0, b, c, 1) }
        if (count === 0) continue
        let x = lo[0] + (i + sx / count) * h, y = lo[1] + (j + sy / count) * h, z = lo[2] + (k + sz / count) * h
        const e = h * 0.6
        const grad = (): Vec3 => unit3([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)])
        let g = grad()
        const d = clamp(f(x, y, z), -h * 0.6, h * 0.6)
        x -= g[0] * d; y -= g[1] * d; z -= g[2] * d
        g = grad()
        index[at(i, j, k)] = p.length / 3
        p.push(x, y, z); n.push(...g); uv.push(x * 0.8 + y * 0.75 + z * 0.12, z - x * 0.1)
        let open = 1
        for (const r of [0.025, 0.06]) open -= clamp(0.6 - f(x + g[0] * r, y + g[1] * r, z + g[2] * r) / r * 0.6) * 0.75
        shade.push(clamp(open, 0.18, 1))
    }
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d) }
    for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) {
        const o = val[at(i, j, k)]! < 0
        if (o !== val[at(i + 1, j, k)]! < 0) quad(index[at(i, j - 1, k - 1)]!, index[at(i, j, k - 1)]!, index[at(i, j, k)]!, index[at(i, j - 1, k)]!, !o)
        if (o !== val[at(i, j + 1, k)]! < 0) quad(index[at(i - 1, j, k - 1)]!, index[at(i - 1, j, k)]!, index[at(i, j, k)]!, index[at(i, j, k - 1)]!, !o)
        if (o !== val[at(i, j, k + 1)]! < 0) quad(index[at(i - 1, j - 1, k)]!, index[at(i, j - 1, k)]!, index[at(i, j, k)]!, index[at(i - 1, j, k)]!, !o)
    }
    return { mesh: { p: Float32Array.from(p), n: Float32Array.from(n), uv: Float32Array.from(uv), i: Uint32Array.from(tri), closed: true }, shade: Float32Array.from(shade) }
}

// ── The skeleton ────────────────────────────────────────────────────────────
// It stands at the origin and looks to +y. x is its right side. The arms hang at half height.
const THIGH = 0.43, SHIN = 0.42, UPPER = 0.29, FORE = 0.27
const PELVIS: Vec3 = [0, 0, 0.97], WAIST: Vec3 = [0, 0, 1.1], NECK: Vec3 = [0, -0.01, 1.49], HIP: Vec3 = [0.095, 0, 0.94], SHOULDER: Vec3 = [0.178, -0.01, 1.42]
const side = (v: Vec3, s: number): Vec3 => [v[0] * s, v[1], v[2]]
const ARM: Vec3 = unit3([0.72, 0, -0.69])
const KNEE: Vec3 = add3(HIP, [0.01, 0, -1], THIGH), ANKLE: Vec3 = add3(KNEE, [0.005, 0, -1], SHIN), ELBOW: Vec3 = add3(SHOULDER, ARM, UPPER), WRIST: Vec3 = add3(ELBOW, ARM, FORE)
/** The height of the ankle over the sole. */
export const ANKLE_UP = ANKLE[2]
const enum B { pelvis, chest, head, upperL, foreL, upperR, foreR, thighL, shinL, footL, thighR, shinR, footR }

export interface Foot { at: Vec3; yaw?: number; pitch?: number; roll?: number; knee?: Vec3 }
export interface Hand { at: Vec3; elbow?: Vec3 }
export interface Body { pelvis: Vec3; /** Lean forward, lean to the right, turn to the left. */ hips: Vec3; chest: Vec3; head: Vec3; feet: readonly [Foot, Foot]; hands: readonly [Hand, Hand] }

function twoBones(a: Vec3, b: Vec3, l1: number, l2: number, pole: Vec3): { mid: Vec3; end: Vec3 } {
    const way = sub3(b, a), far = Math.min(Math.max(len3(way), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.002), dir = unit3(way)
    let out = sub3(pole, [dir[0] * dot3(pole, dir), dir[1] * dot3(pole, dir), dir[2] * dot3(pole, dir)] as Vec3)
    if (len3(out) < 1e-4) out = cross3(dir, [1, 0, 0])
    out = unit3(out)
    const c = (l1 * l1 + far * far - l2 * l2) / (2 * l1 * far), s = Math.sqrt(Math.max(0, 1 - c * c))
    return { mid: [0, 1, 2].map((k) => a[k]! + dir[k]! * l1 * c + out[k]! * l1 * s) as unknown as Vec3, end: add3(a, dir, far) }
}
const frame = (dir: Vec3, pole: Vec3): M3 => { const s = unit3(cross3(dir, pole)), up = unit3(cross3(s, dir)); return cols(s, dir, up) }
interface Bone { m: M3; from: Vec3; to: Vec3 }
export interface Joints { knees: [Vec3, Vec3]; ankles: [Vec3, Vec3]; elbows: [Vec3, Vec3]; wrists: [Vec3, Vec3]; palms: [Vec3, Vec3]; shoulders: [Vec3, Vec3]; head: Vec3; chest: Vec3 }
export function bend(body: Body): { list: Bone[]; joints: Joints } {
    const list: Bone[] = []
    const hips = turn3(...(body.hips as [number, number, number])), chest = turn3(...(body.chest as [number, number, number])), head = turn3(...(body.head as [number, number, number]))
    const waist = add3(body.pelvis, app3(hips, sub3(WAIST, PELVIS))), neck = add3(waist, app3(chest, sub3(NECK, WAIST)))
    list[B.pelvis] = { m: hips, from: PELVIS, to: body.pelvis }
    list[B.chest] = { m: chest, from: WAIST, to: waist }
    list[B.head] = { m: head, from: NECK, to: neck }
    const knees: Vec3[] = [], ankles: Vec3[] = [], elbows: Vec3[] = [], wrists: Vec3[] = [], palms: Vec3[] = [], shoulders: Vec3[] = []
    for (const k of [0, 1] as const) {
        const s = k === 0 ? -1 : 1
        const shoulder = add3(waist, app3(chest, sub3(side(SHOULDER, s), WAIST))), hand = body.hands[k]
        const arm = twoBones(shoulder, hand.at, UPPER, FORE, hand.elbow ?? app3(chest, [0.5 * s, -1, -0.5])), rest = side(ARM, s), f0 = transpose(frame(rest, [0, -1, 0]))
        const d1 = unit3(sub3(arm.mid, shoulder)), d2 = unit3(sub3(arm.end, arm.mid)), hinge = unit3(sub3(arm.mid, mixv(shoulder, arm.end, 0.5)))
        list[k === 0 ? B.upperL : B.upperR] = { m: mul3(frame(d1, hinge), f0), from: side(SHOULDER, s), to: shoulder }
        list[k === 0 ? B.foreL : B.foreR] = { m: mul3(frame(d2, hinge), f0), from: side(ELBOW, s), to: arm.mid }
        const hip = add3(body.pelvis, app3(hips, sub3(side(HIP, s), PELVIS))), foot = body.feet[k], yaw = foot.yaw ?? 0
        const leg = twoBones(hip, foot.at, THIGH, SHIN, foot.knee ?? [-Math.sin(yaw) + 0.1 * s, Math.cos(yaw), 0.15])
        const r0 = transpose(frame([0, 0, -1], [0, 1, 0])), bow = unit3(add3(sub3(leg.mid, mixv(hip, leg.end, 0.5)), [-Math.sin(yaw), Math.cos(yaw), 0], 0.02))
        list[k === 0 ? B.thighL : B.thighR] = { m: mul3(frame(unit3(sub3(leg.mid, hip)), bow), r0), from: side(HIP, s), to: hip }
        list[k === 0 ? B.shinL : B.shinR] = { m: mul3(frame(unit3(sub3(leg.end, leg.mid)), bow), r0), from: side(KNEE, s), to: leg.mid }
        list[k === 0 ? B.footL : B.footR] = { m: turn3(foot.pitch ?? 0, foot.roll ?? 0, yaw), from: side(ANKLE, s), to: leg.end }
        knees.push(leg.mid); ankles.push(leg.end); elbows.push(arm.mid); wrists.push(arm.end); shoulders.push(shoulder)
        palms.push(add3(arm.end, d2, 0.065))
    }
    return { list, joints: { knees, ankles, elbows, wrists, palms, shoulders, head: add3(neck, app3(head, [0, 0.02, 0.17])), chest: add3(waist, app3(chest, [0, 0.1, 0.22])) } as unknown as Joints }
}

// ── What the hiker wears ────────────────────────────────────────────────────
type Weigh = (x: number, y: number, z: number) => [number, number][]
const near = (a: Vec3, b: Vec3, r: number, bone: number, power = 5) => {
    const d = limb(a, b, 0, 0)
    return (x: number, y: number, z: number): [number, number] => [bone, 1 / Math.pow(0.02 + d(x, y, z) / r, power)]
}
const ramp = (x: number, a: number, b: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u) }
const LEGS: Weigh = (x, y, z) => {
    const left = x < 0, [thigh, shin, foot] = left ? [B.thighL, B.shinL, B.footL] : [B.thighR, B.shinR, B.footR]
    const up = ramp(z, 0.82, 1.0), down = 1 - ramp(z, KNEE[2] - 0.07, KNEE[2] + 0.07), sole = 1 - ramp(z, ANKLE[2] - 0.02, ANKLE[2] + 0.06)
    const mid = 1 - ramp(Math.abs(x), 0, 0.05), both = (1 - up) * mid * ramp(z, 0.7, 0.95)
    return [[B.pelvis, up + both * 0.5], [thigh, (1 - up) * (1 - down) * (1 - both * 0.5)], [shin, (1 - up) * down * (1 - sole)], [foot, sole]]
}
const coatWeights = (skirt: number): Weigh => {
    const armL = [near(side(SHOULDER, -1), side(ELBOW, -1), 0.07, B.upperL), near(side(ELBOW, -1), side(WRIST, -1), 0.066, B.foreL)], armR = [near(SHOULDER, ELBOW, 0.07, B.upperR), near(ELBOW, WRIST, 0.066, B.foreR)]
    const trunk = limb([0, 0, 0.8], [0, 0, 1.43], 0, 0)
    return (x, y, z) => {
        const torso = 1 / Math.pow(0.02 + trunk(x, y, z) / 0.155, 5), s = ramp(z, 1.0, 1.24), low = (1 - ramp(z, 0.78, 1.0)) * (1 - 0.5 * (1 - ramp(Math.abs(x), 0, 0.05)) * ramp(z, 0.66, 0.95)), l = 1 - ramp(x, -0.08, 0.08)
        const out: [number, number][] = [[B.chest, torso * s], [B.pelvis, torso * (1 - s) * (1 - low * skirt)], [B.thighL, torso * (1 - s) * low * skirt * l], [B.thighR, torso * (1 - s) * low * skirt * (1 - l)]]
        const [a, b] = x < 0 ? armL : armR
        const reach = ramp(Math.abs(x), 0.1, 0.17) * ramp(z, 0.8, 0.95)
        if (reach > 0) { const [p, q] = [a!(x, y, z), b!(x, y, z)]; out.push([p[0], p[1] * reach], [q[0], q[1] * reach]) }
        return out
    }
}
const ALL = (bone: number): Weigh => () => [[bone, 1]]
const NECKY: Weigh = (x, y, z) => [[B.head, ramp(z, 1.47, 1.58)], [B.chest, 1 - ramp(z, 1.47, 1.58)]]

interface Rest { mesh: Mesh3D; shade: Float32Array; bones: Int32Array; weights: Float32Array }
function bound(made: { mesh: Mesh3D; shade: Float32Array }, weigh: Weigh): Rest {
    const { mesh } = made, count = mesh.p.length / 3, bones = new Int32Array(count * 4), weights = new Float32Array(count * 4)
    for (let k = 0; k < count; k++) {
        const list = weigh(mesh.p[k * 3]!, mesh.p[k * 3 + 1]!, mesh.p[k * 3 + 2]!).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = list.reduce((t, [, w]) => t + w, 0) || 1
        list.forEach(([bone, w], i) => { bones[k * 4 + i] = bone; weights[k * 4 + i] = w / sum })
    }
    return { mesh, shade: made.shade, bones, weights }
}
export type Part = 'trousers' | 'coat' | 'hood' | 'skin' | 'scarf' | 'boots' | 'mitten' | 'pack' | 'roll' | 'strap' | 'fur'
function wardrobe(fine: number): [Part, Rest][] {
    const h = 0.0155 / fine, out: [Part, Rest][] = []
    const put = (name: Part, f: Field, lo: Vec3, hi: Vec3, weigh: Weigh, step = h) => out.push([name, bound(surface(f, lo, hi, step), weigh)])
    const both = (f: (s: number) => Field[]): Field[] => [...f(-1), ...f(1)]
    // Trousers that are tucked into gaiters.
    const pelvis = union(0.06, egg([0, -0.015, 0.95], [0.17, 0.125, 0.13]), egg([0, -0.04, 0.9], [0.14, 0.11, 0.1]))
    const legs = both((s) => [limb(side(HIP, s), side(KNEE, s), 0.1, 0.074), limb(side(KNEE, s), add3(side(ANKLE, s), [0, 0, 0.1]), 0.076, 0.056), limb(add3(side(KNEE, s), [0, -0.025, -0.06]), add3(side(KNEE, s), [0, -0.03, -0.2]), 0.056, 0.047)])
    const loose = folds(union(0.035, pelvis, ...legs), 0.011, 10, 20)
    put('trousers', (x, y, z) => Math.max(loose(x, y, z), z - 0.955), [-0.26, -0.22, ANKLE[2] + 0.02], [0.26, 0.2, 1.1], LEGS)
    // A long parka, belted, with a skirt over the thighs.
    const sleeves = both((s) => [limb(side(SHOULDER, s), side(ELBOW, s), 0.078, 0.064), limb(side(ELBOW, s), side(WRIST, s), 0.066, 0.058)])
    const breast = union(0.07, limb([-0.11, 0, 1.385], [0.11, 0, 1.385], 0.095, 0.095), egg([0, 0.012, 1.31], [0.178, 0.132, 0.175]), egg([0, 0, 1.12], [0.15, 0.12, 0.17]))
    const skirt: Field = (x, y, z) => { const u = clamp((1.14 - z) / 0.5), r = 0.96 + 0.62 * Math.pow(u, 0.75), d = Math.hypot(x / (0.158 * r), (y + 0.01) / (0.134 * r)) - 1; return Math.max(d * 0.1, z - 1.2, 0.655 - z + 0.012 * Math.sin(Math.atan2(y, x) * 6)) }
    const belt: Field = (x, y, z) => Math.max(Math.abs(Math.hypot(x / 1.18, y) - 0.128) - 0.012, Math.abs(z - 1.1) - 0.022)
    const collar = limb([-0.06, 0.015, 1.475], [0.06, 0.015, 1.475], 0.07, 0.07)
    put('coat', folds(union(0.05, breast, skirt, collar, ...sleeves), 0.015, 8, 15), [-0.7, -0.3, 0.63], [0.7, 0.3, 1.58], coatWeights(0.82))
    put('strap', belt, [-0.2, -0.18, 1.05], [0.2, 0.18, 1.15], (x, y, z) => [[B.pelvis, 0.6], [B.chest, 0.4]], h * 0.7)
    // A head with a nose and a brow, a scarf over the mouth, and a deep hood.
    const head = union(0.028, egg([0, -0.005, 1.685], [0.074, 0.094, 0.098]), egg([0, 0.035, 1.625], [0.056, 0.062, 0.075]), limb([0, 0.072, 1.585], [0, 0.06, 1.59], 0.024, 0.03), limb([0, -0.015, 1.46], [0, 0.0, 1.6], 0.056, 0.05))
    const brow = union(0.012, head, limb([0, 0.094, 1.668], [0, 0.116, 1.642], 0.009, 0.013), limb([-0.04, 0.083, 1.696], [0.04, 0.083, 1.696], 0.012, 0.012))
    const face: Field = (x, y, z) => smax(brow(x, y, z), -Math.min(egg([0.03, 0.1, 1.672], [0.019, 0.016, 0.011])(x, y, z), egg([-0.03, 0.1, 1.672], [0.019, 0.016, 0.011])(x, y, z)), 0.012)
    put('skin', face, [-0.12, -0.14, 1.44], [0.12, 0.16, 1.82], NECKY, h * 0.66)
    put('scarf', folds(union(0.025, egg([0, 0.05, 1.6], [0.073, 0.08, 0.056]), (x, y, z) => Math.hypot(Math.hypot(x, (y - 0.005) * 1.05) - 0.086, (z - 1.52 + y * 0.12) * 0.75) - 0.038), 0.007, 18, 18), [-0.16, -0.16, 1.44], [0.16, 0.18, 1.68], NECKY, h * 0.8)
    const outer = union(0.06, egg([0, -0.01, 1.7], [0.122, 0.15, 0.142]), egg([0, -0.13, 1.745], [0.05, 0.085, 0.06]), limb([0, -0.04, 1.5], [0, -0.03, 1.6], 0.122, 0.104), egg([0, 0.062, 1.69], [0.112, 0.085, 0.13])), inner = union(0.03, egg([0, 0.0, 1.68], [0.094, 0.13, 0.112]), egg([0, 0.15, 1.668], [0.082, 0.13, 0.102]))
    put('hood', folds((x, y, z) => smax(outer(x, y, z), -inner(x, y, z), 0.014), 0.006, 11, 14), [-0.2, -0.24, 1.38], [0.2, 0.2, 1.88], (x, y, z) => [[B.head, ramp(z, 1.5, 1.64)], [B.chest, 1 - ramp(z, 1.5, 1.64)]], h * 0.8)
    // Fur around the face.
    const rim: Field = (x, y, z) => {
        const a = Math.atan2(z - 1.69, x), k = Math.hypot(x / 0.094, (z - 1.69) / 0.118), back = 0.124 - 0.05 * (z < 1.63 ? (1.63 - z) / 0.1 : 0) + 0.012 * Math.sin(a * 2 + 1)
        const tuft = grid3(x * 60, y * 46, z * 60) * 0.6 + grid3(x * 130, y * 90, z * 130) * 0.4
        return Math.hypot((k - 1) * 0.1, y - back) - 0.021 - 0.022 * (tuft - 0.4)
    }
    put('fur', rim, [-0.16, 0.02, 1.52], [0.16, 0.2, 1.86], (x, y, z) => [[B.head, ramp(z, 1.5, 1.64)], [B.chest, 1 - ramp(z, 1.5, 1.64)]], h * 0.6)
    for (const s of [-1, 1]) {
        // A mountain boot: a shaft that is laced, a long low toe, a welted sole with a heel, and a gaiter over the shaft.
        const a = side(ANKLE, s), at = (x: number, y: number, z: number): Vec3 => add3(a, [x, y, z]), foot = s < 0 ? B.footL : B.footR
        const upper = union(0.03, limb(at(0, -0.014, 0.075), at(0, -0.022, 0), 0.05, 0.048), egg(at(0, -0.045, -0.036), [0.043, 0.052, 0.046]), limb(at(0, 0.0, -0.005), at(0, 0.1, -0.048), 0.044, 0.031), egg(at(0, 0.135, -0.06), [0.044, 0.078, 0.03]))
        const outline = (x: number, y: number, grow: number) => { const v = (y - a[1] - 0.052) / (0.158 + grow), end = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v), 6))), w = (0.046 + grow) * (1 - 0.22 * Math.exp(-((v + 0.22) ** 2) * 12)) * end; return Math.max(Math.abs(x - a[0]) - w, Math.abs(v) - 1) }
        const welt: Field = (x, y, z) => Math.max(outline(x, y, 0.004), Math.abs(z - a[2] + 0.066) - 0.006)
        const tread: Field = (x, y, z) => Math.max(outline(x, y, 0), Math.abs(z - a[2] + 0.079) - 0.011, y - a[1] < -0.025 ? -1 : y - a[1] < 0.005 && z < a[2] - 0.072 ? 1 : -1, z < a[2] - 0.08 && Math.sin((y - a[1]) * 190) > 0.35 ? 0.004 : -1)
        put('boots', (x, y, z) => Math.min(Math.max(upper(x, y, z), a[2] - 0.068 - z), welt(x, y, z), tread(x, y, z)), at(-0.1, -0.16, -0.12), at(0.1, 0.26, 0.19), (x, y, z) => { const f = 1 - ramp(z, a[2] + 0.0, a[2] + 0.1); return [[foot, f], [s < 0 ? B.shinL : B.shinR, 1 - f]] }, h * 0.62)
        put('strap', union(0.004, ...[0, 1, 2, 3].flatMap((k) => { const y = 0.03 + k * 0.023, z = -0.004 - k * 0.0135; return [limb(at(-0.027, y, z - 0.004), at(0.027, y + 0.012, z - 0.006), 0.0052, 0.0052), limb(at(0.027, y, z - 0.004), at(-0.027, y + 0.012, z - 0.006), 0.0052, 0.0052)] })), at(-0.06, -0.02, -0.08), at(0.06, 0.16, 0.06), ALL(foot), h * 0.5)
        put('strap', folds((x, y, z) => Math.max(limb(at(0, -0.006, 0.24), at(0, -0.014, 0.045), 0.08, 0.065)(x, y, z), a[2] + 0.04 - z), 0.006, 20, 30), at(-0.12, -0.12, 0.0), at(0.12, 0.12, 0.34), (x, y, z) => { const f = 1 - ramp(z, a[2] + 0.02, a[2] + 0.12); return [[foot, f], [s < 0 ? B.shinL : B.shinR, 1 - f]] }, h * 0.85)
        const w = side(WRIST, s), d = side(ARM, s), bone = s < 0 ? B.foreL : B.foreR
        put('mitten', union(0.02, limb(add3(w, d, -0.02), add3(w, d, 0.02), 0.052, 0.04), limb(add3(w, d, 0.02), add3(w, d, 0.1), 0.04, 0.037), limb(add3(add3(w, d, 0.03), [0, 0.035, 0]), add3(add3(w, d, 0.07), [0, 0.056, 0]), 0.018, 0.015)), add3(w, [-0.2, -0.12, -0.2]), add3(w, [0.2, 0.14, 0.2]), ALL(bone), h * 0.75)
    }
    // A pack of canvas with a lid, two side pockets, straps, and a blanket roll under it.
    const bag = union(0.03, brick([0, -0.235, 1.22], [0.145, 0.085, 0.2], 0.06), brick([0, -0.33, 1.13], [0.1, 0.035, 0.09], 0.03), brick([0.165, -0.225, 1.15], [0.03, 0.05, 0.09], 0.025), brick([-0.165, -0.225, 1.15], [0.03, 0.05, 0.09], 0.025), brick([0, -0.235, 1.42], [0.15, 0.095, 0.035], 0.03))
    put('pack', folds(bag, 0.008, 9, 12), [-0.24, -0.42, 0.98], [0.24, -0.1, 1.5], ALL(B.chest))
    put('roll', folds(limb([-0.17, -0.255, 0.985], [0.17, -0.255, 0.985], 0.07, 0.07), 0.008, 5, 26), [-0.3, -0.37, 0.87], [0.3, -0.14, 1.1], ALL(B.chest))
    const straps = both((s) => [limb([0.1 * s, -0.16, 1.44], [0.115 * s, 0.02, 1.505], 0.022, 0.022), limb([0.115 * s, 0.02, 1.505], [0.12 * s, 0.135, 1.38], 0.022, 0.02), limb([0.12 * s, 0.135, 1.38], [0.15 * s, 0.08, 1.17], 0.02, 0.018), limb([0.15 * s, 0.08, 1.17], [0.15 * s, -0.16, 1.1], 0.018, 0.018), limb([0.1 * s, -0.325, 1.06], [0.1 * s, -0.335, 0.97], 0.012, 0.012), limb([0.1 * s, -0.335, 0.97], [0.1 * s, -0.26, 0.905], 0.012, 0.012)])
    put('strap', union(0.01, ...straps), [-0.24, -0.4, 0.86], [0.24, 0.2, 1.6], ALL(B.chest), h * 0.8)
    return out
}

/** The cloth of a hiker, which bends for a pose. The numbers of a pose are in the place of the hiker. */
export class Figure {
    readonly parts: { name: Part; rest: Rest; p: Float32Array; n: Float32Array }[]
    constructor(fine = 1.3) { this.parts = wardrobe(fine).map(([name, rest]) => ({ name, rest, p: new Float32Array(rest.mesh.p), n: new Float32Array(rest.mesh.n) })) }
    pose(body: Body): Joints {
        const { list, joints } = bend(body)
        for (const { rest, p, n } of this.parts) {
            const P = rest.mesh.p, N = rest.mesh.n
            for (let k = 0, o = 0; o < P.length; k++, o += 3) {
                let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0
                for (let i = 0; i < 4; i++) {
                    const w = rest.weights[k * 4 + i]!
                    if (w <= 0) continue
                    const bone = list[rest.bones[k * 4 + i]!]!, r = bone.m, px = P[o]! - bone.from[0], py = P[o + 1]! - bone.from[1], pz = P[o + 2]! - bone.from[2]
                    x += w * (r[0] * px + r[1] * py + r[2] * pz + bone.to[0]); y += w * (r[3] * px + r[4] * py + r[5] * pz + bone.to[1]); z += w * (r[6] * px + r[7] * py + r[8] * pz + bone.to[2])
                    a += w * (r[0] * N[o]! + r[1] * N[o + 1]! + r[2] * N[o + 2]!); b += w * (r[3] * N[o]! + r[4] * N[o + 1]! + r[5] * N[o + 2]!); c += w * (r[6] * N[o]! + r[7] * N[o + 1]! + r[8] * N[o + 2]!)
                }
                const l = 1 / (Math.hypot(a, b, c) || 1)
                p[o] = x; p[o + 1] = y; p[o + 2] = z
                n[o] = a * l; n[o + 1] = b * l; n[o + 2] = c * l
            }
        }
        return joints
    }
}
void mesh3d
