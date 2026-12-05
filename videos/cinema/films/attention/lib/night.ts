// A night with many small lights, made pixel by pixel: stones, turf, mist, sky, and lights that light all of it.
// The light stays in plain numbers until the end, so a thousand lights add up as they do in a camera.
// A frame is a function of its state, so each frame can be made on its own.
import { Node, dynamic } from 'vizmatic/stage'
import type { Vec, Vec3 } from '../../../kit'
import { distance, type Carving } from './carve'
import { clamp, hash, lerp, smooth, Tile } from './noise'
import { END, IT, RING, STONES, coarseMesh, meshOf, onFace, tinyMesh, type Mesh, type Stone } from './stones'

export interface Cam { eye: Vec3; target: Vec3; lens: number; roll?: number; center?: Vec }
/** A light at a point. Its color is also its strength. `shade` is for the few lights that make the stones throw shadows. */
export interface Light { x: number; y: number; z: number; r: number; g: number; b: number; shade?: boolean; air?: number }
export interface Flies { count: number; p: Float32Array; q: Float32Array; c: Float32Array; s: Float32Array }
/** Room for lights that fly: a place, where it was a moment before, a color, and a size. */
export const flies = (room: number): Flies => ({ count: 0, p: new Float32Array(room * 3), q: new Float32Array(room * 3), c: new Float32Array(room * 3), s: new Float32Array(room) })
export function addFly(f: Flies, p: readonly number[], q: readonly number[], r: number, g: number, b: number, size = 0.035): void {
    if (f.count * 3 + 3 > f.p.length) return
    const o = f.count * 3
    f.p[o] = p[0]!; f.p[o + 1] = p[1]!; f.p[o + 2] = p[2]!
    f.q[o] = q[0]!; f.q[o + 1] = q[1]!; f.q[o + 2] = q[2]!
    f.c[o] = r; f.c[o + 1] = g; f.c[o + 2] = b
    f.s[f.count++] = size
}

export interface Night {
    cam: Cam
    time: number
    /** The light inside the letters of each stone: red, green, blue for each of the 13. */
    glow: Float32Array
    /** What is cut in each stone, and how deep, from 0 (worn away) to 1. Two for a stone whose word changes. */
    cuts: readonly (readonly { carving: Carving; deep: number }[])[]
    lights: readonly Light[]
    flies: Flies
    /** The light in the dot of the i: where it is on the front of its stone, its radius, and its light. */
    eye?: { x: number; z: number; r: number; light: readonly [number, number, number] } | null
    /** Another light for the right side of the letters of "it". */
    half?: readonly [number, number, number] | null
    /** A ring of light that runs over the turf. */
    ring?: { r: number; wide: number; light: readonly [number, number, number]; at?: readonly [number, number] } | null
    /** The word "it" is full of mud: how much, and how far the mud has run down the stone, in meters. */
    mud?: { on: number; run: number; churn: number } | null
    /** The label of each stone: eight marks, up or down, in meters. And the marks of the question that lie on one stone. */
    labels?: readonly (readonly number[])[]
    /** How lit the marks of a label are, for each stone and each mark. */
    marks?: Float32Array
    /** The question on a stone: eight lengths, and how much of it is there. */
    ask?: { stone: number; marks: readonly number[]; each?: readonly number[]; on: number; drop: number; light: readonly [number, number, number] } | null
    moon?: number
    sky?: number
    mist?: number
    exposure?: number
    /** Other circles on the plain. */
    far?: Far | null
    /** The glow of a plain full of light in the air over it. */
    city?: number
    /** What is sharp: how far it is, in meters, and how wide the lens is open: 1 is a lot. */
    focus?: { at: number; open: number } | null
    /** How bright the Milky Way is. */
    band?: number
    /** The light in the letters of "it" runs up into the dot: what is under this height, from the middle of the letters, is dark. In meters. */
    drain?: number | null
    /** Darkens the picture outside of the light. */
    shut?: number
    blades?: boolean
}
/** Other circles, in cells of a grid. */
export interface Far {
    on: number
    pitch: number
    /** The column of the circle in the middle of the world, and the count of columns and rows of the whole plain. */
    c0: number
    columns: number
    rows: number
    /** How far a row is moved along its own line, in cells. */
    shift: (r: number) => number
    /** The circle of a cell. */
    cell: (c: number, r: number) => FarCell
    /** Where the middle of the circle of a cell is, and how the circle is turned: x, y, cosine, sine. */
    place: (c: number, r: number) => readonly [number, number, number, number]
    /** How bright the circle of a cell is now. */
    lit: (c: number, r: number) => number
    /** Where the plain ends in mist, in meters from the eye. */
    end: number
    /** If the stones of the circle of a cell are there. */
    there: (c: number, r: number) => boolean
}
/** A far stone gets low and takes the color of its turf over eight rows, and then a circle is a ring of light. */
export const FADE_FROM = 190, FADE_TO = 406
export interface FarCell { fade?: number; x: number; y: number; cos: number; sin: number; c: number; r: number; light: Float32Array; heart: readonly [number, number, number]; set?: LightSet }
/** What lights a stone: lamps, the light in the letters, and the moon. A far circle has its own, in its own coordinates. */
export interface LightSet { n: number; x: Float32Array; y: Float32Array; z: Float32Array; r: Float32Array; g: Float32Array; b: Float32Array; glow: Float32Array; k: number; moon: Vec3; far: boolean }
export const cellKey = (c: number, r: number): number => r * 1000 + c

const ENV = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
export const DETAIL = Number(ENV['SOLID_DETAIL'] ?? 1)
const SS = 2
const FULL_W = 1920, FULL_H = 1080

// ── What is made one time ───────────────────────────────────────────────────

const lazy = <T>(f: () => T): (() => T) => { let v: T | undefined; return () => (v ??= f()) }
const rock = lazy(() => new Tile(4, 7, 3)), turf = lazy(() => new Tile(8, 6, 17, 0.62)), soft = lazy(() => new Tile(3, 5, 29))
const stock = lazy(() => {
    const meshes = STONES.map(meshOf)
    const points = meshes.reduce((s, m) => s + m.p.length / 3, 0), count = meshes.reduce((s, m) => s + m.i.length / 3, 0)
    const p = new Float32Array(points * 3), n = new Float32Array(points * 3), tri = new Int32Array(count * 3), owner = new Uint8Array(count), first: number[] = []
    let v = 0, t = 0
    meshes.forEach((m, k) => {
        first.push(t)
        p.set(m.p, v * 3); n.set(m.n, v * 3)
        for (let i = 0; i < m.i.length; i++) tri[t * 3 + i] = m.i[i]! + v
        owner.fill(k, t, t + m.i.length / 3)
        v += m.p.length / 3; t += m.i.length / 3
    })
    first.push(t)
    return { p, n, tri, owner, first, points, count }
})

export const MOON: Vec3 = (() => { const a = -24 * Math.PI / 180, e = 15 * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)] })()
const MOON_LIGHT: Vec3 = [0.62, 0.74, 0.86]

/** The moon on the turf, and how open each place is to the sky: both are still, so they are made one time. */
const LIE = 512, LIE_M = 22
const lie = lazy(() => {
    const out = new Float32Array(LIE * LIE * 2), blocks = STONES
    const ways = Array.from({ length: 9 }, (_, i) => { const a = i * 2.399963, r = Math.sqrt((i + 0.5) / 9) * 0.022; return [MOON[0] + Math.cos(a) * r, MOON[1] + Math.sin(a) * r * 0.6, MOON[2] + Math.sin(a) * r] as const })
    for (let j = 0; j < LIE; j++) for (let i = 0; i < LIE; i++) {
        const x = ((i + 0.5) / LIE * 2 - 1) * LIE_M, y = ((j + 0.5) / LIE * 2 - 1) * LIE_M
        let lit = 0, open = 1
        for (const s of blocks) {
            const dx = x - s.at[0], dy = y - s.at[1], a = Math.abs(dx * s.ax[0] + dy * s.ax[1]) - s.w, b = Math.abs(dx * s.ay[0] + dy * s.ay[1]) - s.d
            const away = Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b))
            if (!s.lintel) {
                // The foot of a stone is round. Close to it the turf is dark, and a little farther it is dim.
                const e = s.k === IT ? 2.4 : s.k === END ? 2.4 : 5, p = Math.pow(Math.pow(Math.abs(a + s.w) / (s.w * 0.97), e) + Math.pow(Math.abs(b + s.d) / (s.d * 0.97), e), 1 / e), off = s.k === IT || s.k === END ? Math.max(0, (p - 1) * Math.min(s.w, s.d)) : Math.max(0, away)
                open *= 1 - 0.62 * Math.exp(-off / 0.45) - 0.34 * Math.exp(-off / 0.12)
            }
        }
        for (const w of ways) {
            let free = true
            for (const s of blocks) {
                const ox = x - s.at[0], oy = y - s.at[1], lx = ox * s.ax[0] + oy * s.ax[1], ly = ox * s.ay[0] + oy * s.ay[1], vx = w[0] * s.ax[0] + w[1] * s.ax[1], vy = w[0] * s.ay[0] + w[1] * s.ay[1], vz = w[2]
                const tx0 = (-s.w - lx) / vx, tx1 = (s.w - lx) / vx, ty0 = (-s.d - ly) / vy, ty1 = (s.d - ly) / vy, tz0 = s.at[2] / vz, tz1 = (s.at[2] + s.h) / vz
                const t0 = Math.max(Math.min(tx0, tx1), Math.min(ty0, ty1), tz0, 0), t1 = Math.min(Math.max(tx0, tx1), Math.max(ty0, ty1), tz1)
                if (t0 < t1) { free = false; break }
            }
            if (free) lit++
        }
        out[(j * LIE + i) * 2] = lit / ways.length
        out[(j * LIE + i) * 2 + 1] = open
    }
    return out
})

interface Star { d: Vec3; s: number; r: number; g: number; b: number; w: number }
// The Milky Way rises from the right of the middle: the pole of its plane, and two directions in the plane.
const galaxy: Vec3 = [0.897, -0.206, -0.389], band1: Vec3 = [0.258, 0.962, 0.087], band2: Vec3 = [0.357, -0.178, 0.917]
const stars = lazy((): Star[] => Array.from({ length: 5200 }, (_, i) => {
    const z = hash(i + 0.1), a = hash(i + 0.7) * Math.PI * 2, r = Math.sqrt(1 - z * z), d: Vec3 = [Math.cos(a) * r, Math.sin(a) * r, z]
    const band = Math.exp(-((d[0] * galaxy[0] + d[1] * galaxy[1] + d[2] * galaxy[2]) ** 2) / 0.035), keep = hash(i + 3.3)
    if (i > 1500 && keep > band) return null
    const m = Math.pow(hash(i + 5.5), 9), warm = hash(i + 8.1)
    return { d, s: 0.09 + m * 2.6 + (i > 1500 ? 0 : 0.07), r: lerp(0.8, 1.1, warm), g: 0.95, b: lerp(1.2, 0.85, warm), w: hash(i + 9) * 6 }
}).filter((s): s is Star => s !== null))

// ── Buffers ─────────────────────────────────────────────────────────────────

const pool = new Map<string, Float32Array | Int32Array | Uint8ClampedArray>()
function floats(name: string, size: number): Float32Array {
    let a = pool.get(name) as Float32Array | undefined
    if (!a || a.length !== size) pool.set(name, a = new Float32Array(size))
    return a
}
function ints(name: string, size: number): Int32Array {
    let a = pool.get(name) as Int32Array | undefined
    if (!a || a.length !== size) pool.set(name, a = new Int32Array(size))
    return a
}

// ── The camera ──────────────────────────────────────────────────────────────

export interface View { ex: number; ey: number; ez: number; fx: number; fy: number; fz: number; rx: number; ry: number; rz: number; ux: number; uy: number; uz: number; lens: number; cx: number; cy: number }
export function viewOf(cam: Cam): View {
    const [ex, ey, ez] = cam.eye
    let fx = cam.target[0] - ex, fy = cam.target[1] - ey, fz = cam.target[2] - ez
    const l = Math.hypot(fx, fy, fz)
    fx /= l; fy /= l; fz /= l
    const k = Math.hypot(fx, fy) || 1e-6
    let rx = fy / k, ry = -fx / k, rz = 0, ux = -fz * fx / k, uy = -fz * fy / k, uz = k
    if (cam.roll) {
        const c = Math.cos(cam.roll), s = Math.sin(cam.roll), a = [rx, ry, rz], b = [ux, uy, uz]
        rx = a[0]! * c + b[0]! * s; ry = a[1]! * c + b[1]! * s; rz = a[2]! * c + b[2]! * s
        ux = b[0]! * c - a[0]! * s; uy = b[1]! * c - a[1]! * s; uz = b[2]! * c - a[2]! * s
    }
    return { ex, ey, ez, fx, fy, fz, rx, ry, rz, ux, uy, uz, lens: cam.lens, cx: cam.center?.[0] ?? 0, cy: cam.center?.[1] ?? 0 }
}
/** Where a point is on the stage, and how many stage pixels a meter is there. Null behind the camera. */
export function spot(cam: Cam, p: Vec3): { x: number; y: number; scale: number } | null {
    const v = viewOf(cam), x = p[0] - v.ex, y = p[1] - v.ey, z = p[2] - v.ez, d = x * v.fx + y * v.fy + z * v.fz
    if (d < 0.05) return null
    const k = v.lens / d
    return { x: v.cx + (x * v.rx + y * v.ry + z * v.rz) * k, y: v.cy - (x * v.ux + y * v.uy + z * v.uz) * k, scale: k }
}

/** The point of the world at a place of the stage and at a depth. */
export function unspot(cam: Cam, x: number, y: number, depth: number): Vec3 {
    const v = viewOf(cam), a = (x - v.cx) / v.lens * depth, b = -(y - v.cy) / v.lens * depth
    return [v.ex + v.fx * depth + v.rx * a + v.ux * b, v.ey + v.fy * depth + v.ry * a + v.uy * b, v.ez + v.fz * depth + v.rz * a + v.uz * b]
}

// ── The picture ─────────────────────────────────────────────────────────────

const T1 = new Float32Array(4), T2 = new Float32Array(4), T3 = new Float32Array(4), C = new Float32Array(3)

/** How far in front of a stone its ground is dark to a light: 1 is in the light. The stone is an ellipse seen from above. */
const nearOnes = STONES.filter((s) => !s.lintel)
const OX = Float32Array.from(nearOnes, (s) => s.at[0]), OY = Float32Array.from(nearOnes, (s) => s.at[1])
const AXX = Float32Array.from(nearOnes, (s) => s.ax[0] / (s.w * 1.06)), AXY = Float32Array.from(nearOnes, (s) => s.ax[1] / (s.w * 1.06)), AYX = Float32Array.from(nearOnes, (s) => s.ay[0] / (s.d * 1.12)), AYY = Float32Array.from(nearOnes, (s) => s.ay[1] / (s.d * 1.12)), TOP = Float32Array.from(nearOnes, (s) => s.h)
function inLight(px: number, py: number, pz: number, lx: number, ly: number, lz: number): number {
    let k = 1
    for (let i = 0; i < OX.length; i++) {
        const ax = AXX[i]!, ay = AXY[i]!, bx = AYX[i]!, by = AYY[i]!, dx = px - OX[i]!, dy = py - OY[i]!, ex = lx - OX[i]!, ey = ly - OY[i]!
        const x0 = dx * ax + dy * ay, y0 = dx * bx + dy * by, x1 = ex * ax + ey * ay, y1 = ex * bx + ey * by
        // A light in or at the stone itself throws no shadow of it.
        if (x1 * x1 + y1 * y1 < 2.6) continue
        const vx = x1 - x0, vy = y1 - y0, vv = vx * vx + vy * vy
        let t = -(x0 * vx + y0 * vy) / vv
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const qx = x0 + vx * t, qy = y0 + vy * t, e = qx * qx + qy * qy
        if (e > 1.35) continue
        const z = pz + (lz - pz) * t
        if (z > TOP[i]!) continue
        const s = e < 0.72 ? 0 : (e - 0.72) / 0.63
        if (s < k) k = s
        if (k <= 0) return 0
    }
    return k
}

function paint(N: Night, W: number, H: number): Uint8ClampedArray {
    const S = W / FULL_W, v = viewOf(N.cam), SW = W * SS, SH = H * SS, K = S * SS
    const time = N.time, moon = N.moon ?? 1, skyK = N.sky ?? 1, mist = N.mist ?? 1
    const zb = floats('z', SW * SH).fill(0), ib = ints('id', SW * SH).fill(-1)
    const { p, n, tri, owner, first, points } = stock()
    // ── Where each point of the stones is on the picture.
    const sx = floats('sx', points), sy = floats('sy', points), iz = floats('iz', points)
    for (let k = 0, o = 0; k < points; k++, o += 3) {
        const x = p[o]! - v.ex, y = p[o + 1]! - v.ey, z = p[o + 2]! - v.ez, d = x * v.fx + y * v.fy + z * v.fz
        if (d < 0.12) { iz[k] = -1; continue }
        const w = v.lens / d
        sx[k] = (v.cx + (x * v.rx + y * v.ry + z * v.rz) * w + FULL_W / 2) * K
        sy[k] = (v.cy - (x * v.ux + y * v.uy + z * v.uz) * w + FULL_H / 2) * K
        iz[k] = 1 / d
    }
    for (let k = 0; k < STONES.length; k++) {
        for (let t = first[k]!; t < first[k + 1]!; t++) {
            const a = tri[t * 3]!, b = tri[t * 3 + 1]!, c = tri[t * 3 + 2]!
            if (iz[a]! < 0 || iz[b]! < 0 || iz[c]! < 0) continue
            raster(t, sx[a]!, sy[a]!, iz[a]!, sx[b]!, sy[b]!, iz[b]!, sx[c]!, sy[c]!, iz[c]!, SW, SH, zb, ib, true)
        }
    }
    const solid = stock().count
    // ── Grass near the camera: blades of two triangles, with the light of their own place.
    let soup = 0
    if (N.blades !== false) soup = grass(N, v, K, SW, SH, zb, ib, solid)
    // ── The far stones, as blocks.
    if (N.far && N.far.on > 0.003) soup = farStones(N.far, v, K, SW, SH, zb, ib, solid, soup)
    const hdr = floats('hdr', W * H * 3).fill(0), deep = floats('deep', W * H)
    // ── The air: light from each lamp on its way through the mist, at a quarter of the size.
    const AW = Math.ceil(W / 6), AH = Math.ceil(H / 6), air = floats('air', AW * AH * 3).fill(0), skyC = floats('skyc', AW * AH * 3), shadeC = floats('shadec', AW * AH * 2)
    const lights = N.lights.filter((l) => l.r + l.g + l.b > 0.004), L = lights.length
    const keys = lights.filter((l) => l.shade).slice(0, 2)
    airPass(N, v, S, W, AW, AH, air, skyC, shadeC, lights, keys, zb, SW, SH)
    const lx = Float32Array.from(lights, (l) => l.x), ly = Float32Array.from(lights, (l) => l.y), lz = Float32Array.from(lights, (l) => l.z), lr = Float32Array.from(lights, (l) => l.r), lg = Float32Array.from(lights, (l) => l.g), lb = Float32Array.from(lights, (l) => l.b)
    const keyOf = Int32Array.from(lights, (l) => keys.indexOf(l))
    const R1 = rock(), G1 = turf(), G2 = soft(), LIEMAP = lie()
    const home: LightSet = { n: L, x: lx, y: ly, z: lz, r: lr, g: lg, b: lb, glow: N.glow, k: 1, moon: MOON, far: false }
    let set = home
    const fogR = 0.0071 * skyK, fogG = 0.0119 * skyK, fogB = 0.0188 * skyK, RHO = 0.021 * mist, HF = 2.3
    const ex = v.ex, ey = v.ey, ez = v.ez, eyeDense = Math.exp(-Math.max(0, ez) / HF)
    const ambR = 0.012 * skyK, ambG = 0.0165 * skyK, ambB = 0.023 * skyK
    const mr = MOON_LIGHT[0] * 0.34 * moon, mg = MOON_LIGHT[1] * 0.34 * moon, mb = MOON_LIGHT[2] * 0.34 * moon, [mx, my, mz] = MOON
    const ring = N.ring && N.ring.wide > 0 ? N.ring : null, labels = N.labels, marks = N.marks, ask = N.ask && N.ask.on > 0.003 ? N.ask : null, ringX = ring?.at?.[0] ?? 0, ringY = ring?.at?.[1] ?? 0
    const REACH = N.far && N.far.on > 0.003 ? 6000 : 900, AIR = 0.00028 + 0.00055 * Math.min(1, N.city ?? 0), CITY = N.city ?? 0
    const moonD = mx * v.fx + my * v.fy + mz * v.fz, moonAhead = moonD > 0.1, moonX = (mx * v.rx + my * v.ry + mz * v.rz) / moonD * v.lens, moonY = -(mx * v.ux + my * v.uy + mz * v.uz) / moonD * v.lens
    const kinds = [0, 0, 0, 0], tally = [0, 0, 0, 0], trees = treeline(), hillK = 1 / (1 + Math.max(0, ez - 4) * 0.03), far = N.far && N.far.on > 0.003 ? N.far : null

    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        // What the four samples of the pixel see.
        let count = 0
        const o0 = j * SS * SW + i * SS
        const s0 = ib[o0]!, s1 = ib[o0 + 1]!, s2 = ib[o0 + SW]!, s3 = ib[o0 + SW + 1]!
        kinds[0] = s0; tally[0] = 1; count = 1
        const k0 = s0 < 0 ? -1 : s0 >= solid ? 99 : owner[s0]!
        let mixed = false
        if (s1 !== s0) { const k = s1 < 0 ? -1 : s1 >= solid ? 99 : owner[s1]!; if (k !== k0 || k === 99) mixed = true }
        if (s2 !== s0) { const k = s2 < 0 ? -1 : s2 >= solid ? 99 : owner[s2]!; if (k !== k0 || k === 99) mixed = true }
        if (s3 !== s0) { const k = s3 < 0 ? -1 : s3 >= solid ? 99 : owner[s3]!; if (k !== k0 || k === 99) mixed = true }
        if (mixed) {
            for (const s of [s1, s2, s3]) {
                let at = 0
                while (at < count && kinds[at] !== s) at++
                if (at === count) { kinds[count] = s; tally[count++] = 1 } else tally[at]!++
            }
        } else tally[0] = 4
        const X = (i + 0.5) / S - FULL_W / 2 - v.cx, Y = (j + 0.5) / S - FULL_H / 2 - v.cy
        let dx = v.fx * v.lens + v.rx * X - v.ux * Y, dy = v.fy * v.lens + v.ry * X - v.uy * Y, dz = v.fz * v.lens + v.rz * X - v.uz * Y
        const dl = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz)
        dx *= dl; dy *= dl; dz *= dl
        const along = v.lens * dl
        let R = 0, G = 0, B = 0, depth = 1e9
        // The air at this place, smooth between the cells.
        const au = (i + 0.5) / 6 - 0.5, av = (j + 0.5) / 6 - 0.5, ai = au < 0 ? 0 : au | 0, aj = av < 0 ? 0 : av | 0, ai1 = ai + 1 < AW ? ai + 1 : ai, aj1 = aj + 1 < AH ? aj + 1 : aj, afx = au < 0 ? 0 : au - ai, afy = av < 0 ? 0 : av - aj
        const wa = (1 - afx) * (1 - afy), wb = afx * (1 - afy), wc = (1 - afx) * afy, wd = afx * afy, oa = aj * AW + ai, ob = aj * AW + ai1, oc = aj1 * AW + ai, od = aj1 * AW + ai1
        for (let m = 0; m < count; m++) {
            const id = kinds[m]!, weight = tally[m]! / 4
            let cr = 0, cg = 0, cb = 0, t = 1e9, pz = 0, under = false
            if (id >= 0 && id < solid && dz < -1e-4) {
                // What is under the turf does not show.
                const a = tri[id * 3]!, b = tri[id * 3 + 1]!, c = tri[id * 3 + 2]!, w = bary(sx, sy, a, b, c, (i + 0.5) * SS, (j + 0.5) * SS), u0 = w[0]!, w0 = w[1]!
                under = 1 / (iz[a]! * u0 + iz[b]! * w0 + iz[c]! * (1 - u0 - w0)) / along > -ez / dz
            }
            if (id >= solid && gcell[id - solid]! > 0) {
                // ── A stone of another circle: the same rock, in the light of its own circle.
                const q = id - solid, A = q * 3, cell = live[gcell[q]! - 1]!, s = STONES[gstone[q]!]!
                const w = bary(gsx, gsy, A, A + 1, A + 2, (i + 0.5) * SS, (j + 0.5) * SS), u0 = w[0]!, w0 = w[1]!, r0 = 1 - u0 - w0, inv = giz[A]! * u0 + giz[A + 1]! * w0 + giz[A + 2]! * r0
                t = 1 / inv / along
                const ox = ex + dx * t - cell.x, oy = ey + dy * t - cell.y, co = cell.cos, si = cell.sin
                pz = Math.max(0, ez + dz * t)
                const e = q * 9, nx = gnorm[e]! * u0 + gnorm[e + 3]! * w0 + gnorm[e + 6]! * r0, ny = gnorm[e + 1]! * u0 + gnorm[e + 4]! * w0 + gnorm[e + 7]! * r0, nz = gnorm[e + 2]! * u0 + gnorm[e + 5]! * w0 + gnorm[e + 8]! * r0
                set = cell.set!
                shadeStone(N, s, ox * co + oy * si, oy * co - ox * si, pz, nx, ny, nz, dx * co + dy * si, dy * co - dx * si, dz, t)
                set = home
                cr = C[0]!; cg = C[1]!; cb = C[2]!
                const fade = cell.fade ?? 0
                if (fade > 0.003) {
                    const ml = Math.max(0, mz + 0.06) * 1.5
                    farLight(far!, ex + dx * t, ey + dy * t, 0, 0, 1, t / (v.lens * S) / 0.25)
                    cr = lerp(cr, 0.13 * (mr * ml + ambR + C[0]!), fade); cg = lerp(cg, 0.135 * (mg * ml + ambG + C[1]!), fade); cb = lerp(cb, 0.1 * (mb * ml + ambB + C[2]!), fade)
                }
            } else if (id >= solid) {
                // A blade of grass.
                const q = (id - solid) * 3, A = q, Bq = q + 1, Cq = q + 2
                const [u0, w0] = bary(gsx, gsy, A, Bq, Cq, (i + 0.5) * SS, (j + 0.5) * SS), r0 = 1 - u0 - w0
                const inv = giz[A]! * u0 + giz[Bq]! * w0 + giz[Cq]! * r0
                t = 1 / inv / along
                pz = 0.1
                cr = gcol[A * 3]! * u0 + gcol[Bq * 3]! * w0 + gcol[Cq * 3]! * r0
                cg = gcol[A * 3 + 1]! * u0 + gcol[Bq * 3 + 1]! * w0 + gcol[Cq * 3 + 1]! * r0
                cb = gcol[A * 3 + 2]! * u0 + gcol[Bq * 3 + 2]! * w0 + gcol[Cq * 3 + 2]! * r0
            } else if (id >= 0 && !under) {
                // ── A stone.
                const k = owner[id]!, s = STONES[k]!, a = tri[id * 3]!, b = tri[id * 3 + 1]!, c = tri[id * 3 + 2]!
                const [u0, w0] = bary(sx, sy, a, b, c, (i + 0.5) * SS, (j + 0.5) * SS), r0 = 1 - u0 - w0
                const inv = iz[a]! * u0 + iz[b]! * w0 + iz[c]! * r0
                t = 1 / inv / along
                const px = ex + dx * t, py = ey + dy * t
                pz = ez + dz * t
                const ua = u0 * iz[a]!, ub = w0 * iz[b]!, uc = r0 * iz[c]!, sum = 1 / (ua + ub + uc)
                let nx = (n[a * 3]! * ua + n[b * 3]! * ub + n[c * 3]! * uc) * sum, ny = (n[a * 3 + 1]! * ua + n[b * 3 + 1]! * ub + n[c * 3 + 1]! * uc) * sum, nz = (n[a * 3 + 2]! * ua + n[b * 3 + 2]! * ub + n[c * 3 + 2]! * uc) * sum
                shadeStone(N, s, px, py, pz, nx, ny, nz, dx, dy, dz, t)
                cr = C[0]!; cg = C[1]!; cb = C[2]!
            } else if (dz < -1e-4) {
                // ── The turf.
                t = -ez / dz
                const px = ex + dx * t, py = ey + dy * t
                pz = 0
                if (t < REACH) {
                    const foot = t / (v.lens * S) / -dz
                    G2.at(px * 0.021, py * 0.021, T1)
                    const f2 = foot < 0.25 ? 1 - foot * 4 : 0, f3 = foot < 0.05 ? 1 - foot * 20 : 0
                    if (f2 > 0) G1.at(px * 0.17, py * 0.17, T2); else { T2[0] = 0.5; T2[1] = 0; T2[2] = 0; T2[3] = 0.5 }
                    if (f3 > 0) G1.at(px * 0.83 + 0.37, py * 0.83 + 0.11, T3); else { T3[0] = 0.5; T3[1] = 0; T3[2] = 0; T3[3] = 0.5 }
                    const r2 = px * px + py * py, near = Math.sqrt(r2)
                    // Bare earth around the middle, where the lights go and come.
                    const bare = near < 2.6 ? smooth((2.5 - near + (T2[0]! - 0.5) * 2.2) / 1.5) : 0
                    const tuft = 0.5 + ((T2[0]! - 0.5) * f2 * 1.2 + (T3[0]! - 0.5) * f3 * 1.5), dry = clamp((T1[0]! - 0.36) * 2.4 + (T2[3]! - 0.5) * f2 * 0.8)
                    let ar = lerp(0.09, 0.18, dry) * (0.25 + 1.5 * tuft), ag = lerp(0.102, 0.172, dry) * (0.25 + 1.5 * tuft), ab = lerp(0.082, 0.125, dry) * (0.25 + 1.5 * tuft)
                    if (bare > 0) { ar = lerp(ar, 0.2 * (0.5 + tuft), bare); ag = lerp(ag, 0.17 * (0.5 + tuft), bare); ab = lerp(ab, 0.135 * (0.5 + tuft), bare) }
                    let nx = -(T2[1]! * 0.022 * f2 + T3[1]! * 0.03 * f3), ny = -(T2[2]! * 0.022 * f2 + T3[2]! * 0.03 * f3)
                    const nl = 1 / Math.sqrt(nx * nx + ny * ny + 1), nz = nl
                    nx *= nl; ny *= nl
                    let lit = 1, open = 1
                    if (px > -LIE_M && px < LIE_M && py > -LIE_M && py < LIE_M) {
                        const lu = (px / LIE_M + 1) / 2 * LIE - 0.5, lv = (py / LIE_M + 1) / 2 * LIE - 0.5, li = Math.max(0, lu | 0), lj = Math.max(0, lv | 0), li1 = Math.min(LIE - 1, li + 1), lj1 = Math.min(LIE - 1, lj + 1), fu = lu - li, fv = lv - lj
                        const q0 = (lj * LIE + li) * 2, q1 = (lj * LIE + li1) * 2, q2 = (lj1 * LIE + li) * 2, q3 = (lj1 * LIE + li1) * 2
                        lit = (LIEMAP[q0]! * (1 - fu) + LIEMAP[q1]! * fu) * (1 - fv) + (LIEMAP[q2]! * (1 - fu) + LIEMAP[q3]! * fu) * fv
                        open = (LIEMAP[q0 + 1]! * (1 - fu) + LIEMAP[q1 + 1]! * fu) * (1 - fv) + (LIEMAP[q2 + 1]! * (1 - fu) + LIEMAP[q3 + 1]! * fu) * fv
                    }
                    const ml = Math.max(0, nx * mx + ny * my + nz * mz + 0.06) * lit * 1.5
                    let er = mr * ml + ambR * open, eg = mg * ml + ambG * open, eb = mb * ml + ambB * open
                    // In the dark of a foot there is little light of a lamp too.
                    const deepShade = 0.16 + 0.84 * open
                    for (let q = 0; q < L; q++) {
                        const vx = lx[q]! - px, vy = ly[q]! - py, vz = lz[q]!, d2 = vx * vx + vy * vy + vz * vz
                        if (d2 > 900) continue
                        const inv = 1 / Math.sqrt(d2), cos = (nx * vx + ny * vy + nz * vz) * inv
                        if (cos <= -0.2) continue
                        let w = (cos + 0.2) / 1.2 / (d2 + 0.12) * deepShade
                        const key = keyOf[q]!
                        if (key >= 0) w *= shadeC[oa * 2 + key]! * wa + shadeC[ob * 2 + key]! * wb + shadeC[oc * 2 + key]! * wc + shadeC[od * 2 + key]! * wd
                        er += lr[q]! * w; eg += lg[q]! * w; eb += lb[q]! * w
                    }
                    if (far) {
                        farLight(far, px, py, nx, ny, nz, foot)
                        er += C[0]!; eg += C[1]!; eb += C[2]!
                    }
                    cr = ar * er; cg = ag * eg; cb = ab * eb
                    if (ring) {
                        const d = (Math.hypot(px - ringX, py - ringY) - ring.r + (T2[0]! - 0.5) * 0.25) / ring.wide, w = d > 0 ? Math.exp(-d * d * 7) : Math.exp(d * 2.4)
                        const gl = w * (0.08 + 1.5 * tuft * tuft) / (1 + ring.r * 0.12)
                        cr += ring.light[0] * gl; cg += ring.light[1] * gl; cb += ring.light[2] * gl
                    }
                }
            } else t = 1e9
            // ── The mist between the eye and the place.
            if (t < REACH) {
                const z = Math.max(0, pz), dens = Math.exp(-z / HF), dh = (z - Math.max(0, ez)) / HF
                const tau = RHO * t * (Math.abs(dh) < 1e-3 ? eyeDense : (eyeDense - dens) / dh) * (0.45 + 1.1 * G2.h((ex + dx * t) * 0.03 + time * 0.003, (ey + dy * t) * 0.03)) + t * AIR + (far && t > 500 ? Math.pow(t / far.end, 4) * 2.2 : 0), keep = Math.exp(-tau)
                // The moon behind the mist.
                const toMoon = Math.max(0, dx * mx + dy * my + dz * mz), m2 = toMoon * toMoon, m8 = m2 * m2 * m2 * m2 * moon, gone = 1 - keep, m64 = t > 400 ? Math.pow(toMoon, 64) * moon * 0.044 * smooth((t - 400) / 900) : 0
                cr = cr * keep + (fogR + m64 + 0.0078 * m8 + CITY * 0.009) * gone; cg = cg * keep + (fogG + m64 * 1.15 + 0.0108 * m8 + CITY * 0.0075) * gone; cb = cb * keep + (fogB + m64 * 1.25 + 0.0136 * m8 + CITY * 0.006) * gone
            } else {
                cr = skyC[oa * 3]! * wa + skyC[ob * 3]! * wb + skyC[oc * 3]! * wc + skyC[od * 3]! * wd
                cg = skyC[oa * 3 + 1]! * wa + skyC[ob * 3 + 1]! * wb + skyC[oc * 3 + 1]! * wc + skyC[od * 3 + 1]! * wd
                cb = skyC[oa * 3 + 2]! * wa + skyC[ob * 3 + 2]! * wb + skyC[oc * 3 + 2]! * wc + skyC[od * 3 + 2]! * wd
                if (dz < 0.12) {
                    const hm0 = Math.max(0, dx * mx + dy * my + dz * mz), hm2 = hm0 * hm0, hm = hm2 * hm2 * hm2 * hm2 * moon
                    const az = (Math.atan2(dx, dy) / Math.PI + 1) * 0.5, at = az * TREES, t0 = at | 0, f = at - t0
                    for (let layer = 0; layer < 2; layer++) {
                        const top = lerp(trees[layer]![t0 % TREES]!, trees[layer]![(t0 + 1) % TREES]!, f) * hillK, cover = clamp((top - dz) * v.lens * S * 0.8 + 0.5) * (1 - CITY)
                        if (cover > 0) {
                            const keep = layer === 0 ? 0.8 : 0.4, k = 1 - cover
                            cr = cr * k + cover * lerp(fogR + 0.0078 * hm, 0.0016, keep * smooth(dz / 0.03)); cg = cg * k + cover * lerp(fogG + 0.0108 * hm, 0.0022, keep * smooth(dz / 0.03)); cb = cb * k + cover * lerp(fogB + 0.0136 * hm, 0.003, keep * smooth(dz / 0.03))
                        }
                    }
                }
                if (moonAhead && moon > 0) {
                    // A circle on the picture, so that it is round at the side of a wide lens too.
                    const qx = X - moonX, qy = Y - moonY, edge = clamp((0.0165 * v.lens - Math.sqrt(qx * qx + qy * qy)) * S + 0.5)
                    if (edge > 0) { const spots = 0.3 + 0.62 * smooth((G2.h(qx / v.lens * 17 + 0.31, qy / v.lens * 17 + 0.2) - 0.36) * 4); cr += edge * 0.5 * moon * spots; cg += edge * 0.52 * moon * spots; cb += edge * 0.5 * moon * spots }
                }
            }
            R += cr * weight; G += cg * weight; B += cb * weight
            if (t < depth) depth = t
        }
        // The light of the lamps in the mist.
        R += air[oa * 3]! * wa + air[ob * 3]! * wb + air[oc * 3]! * wc + air[od * 3]! * wd
        G += air[oa * 3 + 1]! * wa + air[ob * 3 + 1]! * wb + air[oc * 3 + 1]! * wc + air[od * 3 + 1]! * wd
        B += air[oa * 3 + 2]! * wa + air[ob * 3 + 2]! * wb + air[oc * 3 + 2]! * wc + air[od * 3 + 2]! * wd
        const o = (j * W + i) * 3
        hdr[o] = R; hdr[o + 1] = G; hdr[o + 2] = B
        deep[j * W + i] = depth * along
    }
    starsPass(N, v, S, W, H, hdr, deep)
    if (N.focus && N.focus.open > 0.01) focusPass(N.focus, S, W, H, hdr, deep)
    // The lights are sharp in front of a soft sky.
    fliesPass(N, v, S, W, H, hdr, deep)
    return develop(N, W, H, hdr)

    function shadeStone(N: Night, s: Stone, px: number, py: number, pz: number, nx: number, ny: number, nz: number, dx: number, dy: number, dz: number, t: number): void {
        const U = set, isHome = !U.far, [mx, my, mz] = U.moon, ox = px - s.at[0], oy = py - s.at[1], X = ox * s.ax[0] + oy * s.ax[1], Y = ox * s.ay[0] + oy * s.ay[1], Z = pz - s.at[2]
        const front = -(nx * s.ay[0] + ny * s.ay[1]), side = nx * s.ax[0] + ny * s.ax[1], seed = s.seed * 0.137
        const foot = t / (v.lens * S), f2 = foot < 0.02 ? 1 - foot * 50 : 0, calm = s.k === IT ? 0.4 : 1
        // The relief of the front, or of the side, or a mix of the two around a corner.
        const share = smooth((Math.abs(front) - Math.abs(side)) * 2.2 + 0.5), b1 = 0.055 * calm, b2 = 0.05 * calm, b3 = 0.028 * f2 * calm
        let h1 = 0, h2 = 0, h3 = 0, e1 = 0, bx = 0, by = 0, bz = 0
        const U0 = share > 0.5 ? X : Y + s.w * 1.7
        for (let pass = 0; pass < 2; pass++) {
            const k = pass === 0 ? share : 1 - share
            if (k < 0.01) continue
            const along = pass === 0 ? X : Y + s.w * 1.7
            R1.at(along * 0.19 + seed, Z * 0.19 + seed * 1.7, T1)
            R1.at(along * 0.71 + seed, Z * 0.71, T2)
            let bu = T1[1]! * b1 + T2[1]! * b2, bw = T1[2]! * b1 + T2[2]! * b2
            if (f2 > 0) { R1.at(along * 2.9, Z * 2.9 + seed, T3); bu += T3[1]! * b3; bw += T3[2]! * b3 } else { T3[0] = 0.5; T3[3] = 0.5 }
            h1 += T1[0]! * k; h2 += T2[0]! * k; h3 += T3[0]! * k; e1 += T1[3]! * k
            bx += (pass === 0 ? s.ax[0] : s.ay[0]) * bu * k; by += (pass === 0 ? s.ax[1] : s.ay[1]) * bu * k; bz += bw * k
        }
        const calmer = smooth(Math.max(Math.abs(front), Math.abs(side)) * 1.6 - 0.5)
        nx -= bx * calmer; ny -= by * calmer; nz -= bz * calmer
        // Rock: warm gray, with lichen, dark runs of rain, and moss at the foot.
        const patch = h1, grain = h2, fine = 0.5 + (h3 - 0.5) * f2
        let al = 0.13 + 0.16 * patch + 0.16 * (grain - 0.5) + 0.12 * (fine - 0.5)
        let ar = al * 1.02, ag = al, ab = al * 0.93
        const lichen = smooth((e1 - 0.56) * 9) * smooth((grain - 0.42) * 6)
        ar = lerp(ar, 0.3, lichen * 0.5); ag = lerp(ag, 0.31, lichen * 0.5); ab = lerp(ab, 0.24, lichen * 0.5)
        const moss = smooth((0.75 - pz + (patch - 0.5) * 1.6) / 0.7) * 0.8
        ar = lerp(ar, 0.045, moss); ag = lerp(ag, 0.06, moss); ab = lerp(ab, 0.03, moss)
        if (s.k === IT) { const near = foot < 0.004 ? 1 - foot * 250 : 0, spot = near > 0 ? R1.h(U0 * 6.7 + seed, Z * 6.7) : 0.5, q = 0.46 + 0.2 * (patch - 0.5) + 0.16 * (grain - 0.5) + 0.3 * (fine - 0.5) + near * 0.5 * (spot - 0.5), m = moss * 0.75; ar = lerp(q, ar, m); ag = lerp(q * 0.985, ag, m); ab = lerp(q * 0.95, ab, m) }
        // A stone that is drained has no color of its own.
        if (s.k === IT && isHome && N.mud && N.mud.on > 0.003) { const m = N.mud.on * 0.75 * (1 - moss), gray = (ar + ag + ab) / 3 * 0.42; ar = lerp(ar, gray, m); ag = lerp(ag, gray * 0.98, m); ab = lerp(ab, gray * 0.95, m) }
        let er = 0, eg = 0, eb = 0, dig = 0
        // ── The letters.
        if (front > 0.25 && Y < 0 && s.k < 13) {
            const g = s.k * 3, G = U.glow, mixed = s.k === IT && isHome && N.half ? smooth((X + 0.07) / 0.05) : 0, zc = pz - s.face
            let gr = mixed > 0 ? lerp(G[g]!, N.half![0], mixed) : G[g]! * U.k, gg = mixed > 0 ? lerp(G[g + 1]!, N.half![1], mixed) : G[g + 1]! * U.k, gb = mixed > 0 ? lerp(G[g + 2]!, N.half![2], mixed) : G[g + 2]! * U.k
            if (s.k === IT && isHome && N.drain !== null && N.drain !== undefined) { const k = smooth((zc - N.drain) / 0.16); gr *= k; gg *= k; gb *= k }
            // Far away a letter is some pixels: it fades before its stone does, and a point of light takes its place.
            if (U.far) { const k = 1 - smooth((t - 58) / 62); gr *= k; gg *= k; gb *= k }
            // A letter that is too bright is a slab of light, so there is a top.
            const bright = Math.max(gr, gg, gb), top = bright > 1.15 ? (1.15 + (bright - 1.15) * 0.22) / bright : 1
            gr *= top; gg *= top; gb *= top
            // A dot that is full of light has no rim and no floor.
            const full = s.k === IT && isHome && N.eye ? (1 - smooth((Math.hypot(X - N.eye.x, zc - N.eye.z) / N.eye.r - 1.1) / 0.5)) * Math.min(1, Math.max(N.eye.light[0], N.eye.light[2]) * 2.5) : 0
            for (const { carving, deep } of N.cuts[s.k]!) {
                if (deep <= 0.01) continue
                // A word that is worn away gets thin first.
                const worn = (1 - deep) * 0.045, rough = worn > 0 ? (grain - 0.5) * 0.05 * (1 - deep) : 0
                let d = distance(carving, X, zc) + worn + rough
                const mudOn = s.k === IT && isHome && N.mud ? N.mud.on : 0
                // The mud is one skin with the letters: a soft join, and no edge of its own.
                if (mudOn > 0.003) { const m = mudRun(carving, X, zc, N.mud!.run) + (grain - 0.5) * 0.01, h = clamp(0.5 + (m - d) / 0.07), j = lerp(m, d, h) - 0.035 * h * (1 - h); d = lerp(d, j, smooth(mudOn * 3)) }
                if (d < 0.3) {
                    const inside = clamp(0.5 - d / Math.max(0.0035 + 0.006 * mudOn, foot * 1.2))
                    if (mudOn < 0.98 && d < 0.02 && d > -0.05) {
                        // The walls of the cut.
                        const e = 0.004, du = distance(carving, X + e, zc) - distance(carving, X - e, zc), dv = distance(carving, X, zc + e) - distance(carving, X, zc - e), wall = clamp(1 - Math.abs(d + 0.012) / 0.022) * clamp(1.4 - foot * 60) * deep * (1 - mudOn) * (1 - full)
                        nx -= s.ax[0] * du / (2 * e) * wall * 1.1; ny -= s.ax[1] * du / (2 * e) * wall * 1.1; nz -= dv / (2 * e) * wall * 1.1
                    }
                    const depthIn = clamp(-d / 0.028)
                    dig = Math.max(dig, inside * deep * (0.35 + 0.5 * depthIn) * (1 - 0.97 * mudOn) * (1 - full))
                    if (mudOn > 0.3 && d < 0 && d > -0.04) {
                        const e = 0.005, at = (x: number, z: number): number => { const l = distance(carving, x, z), m = mudRun(carving, x, z, N.mud!.run), h = clamp(0.5 + (m - l) / 0.07); return lerp(m, l, h) - 0.035 * h * (1 - h) }
                        const du = (at(X + e, zc) - at(X - e, zc)) / (2 * e), dv = (at(X, zc + e) - at(X, zc - e)) / (2 * e), w = 0.6 * mudOn * smooth((d + 0.04) / 0.04)
                        nx += s.ax[0] * du * w; ny += s.ax[1] * du * w; nz += dv * w
                    }
                    if (mudOn > 0.003 && inside > 0) {
                        // Mud: matte, wet at no place, and a little different at each place. Before it is mud, the colors fight in it.
                        const m = inside * mudOn
                        const lump = 0.62 + 0.7 * (grain - 0.5) + 0.4 * fine
                        ar = lerp(ar, 0.15 * lump, m); ag = lerp(ag, 0.093 * lump, m); ab = lerp(ab, 0.05 * lump, m)
                    }
                    if (mudOn > 0.003 && N.mud!.churn > 0.003 && inside > 0) {
                        const f = G2.h(X * 0.9 + time * 0.16, zc * 0.9 - time * 0.11), h = G2.h(X * 0.7 - time * 0.13 + 0.5, zc * 0.7 + time * 0.09), w = N.mud!.churn * inside * 0.8, hot = smooth((f - 0.44) * 6), cold = smooth((h - 0.44) * 6)
                        er += w * (hot * 1.0 + cold * 0.04); eg += w * (hot * 0.42 + cold * 0.4); eb += w * (hot * 0.08 + cold * 0.95)
                    }
                    const core = inside * deep * (0.55 + 0.75 * depthIn), leak = d > 0 ? (Math.exp(-d / 0.04) * 0.1 + Math.exp(-d / 0.1) * 0.05) * smooth((0.21 - d) / 0.12) : 0.15
                    er += gr * (core + leak * deep); eg += gg * (core + leak * deep); eb += gb * (core + leak * deep)
                }
            }
            if (s.k === IT && isHome && N.eye) {
                const E = N.eye, q = Math.hypot(X - E.x, zc - E.z) / E.r, core = 1.5 - 0.7 * Math.min(1.2, q * q), over = Math.max(0, q - 1), halo = Math.exp(-over * 1.5) * 0.2 + Math.exp(-over * 0.5) * 0.07 * smooth((9 - q) / 5), w = lerp(core, halo, smooth((q - 0.45) / 0.95))
                if (q < 9) { er += E.light[0] * w; eg += E.light[1] * w; eb += E.light[2] * w }
            }
            // ── The label: a line with eight cuts, up or down from it.
            if (labels && isHome && s.k !== IT && s.k !== END) {
                const zl = pz - LABEL_Z
                if (Math.abs(zl) < 0.8 && Math.abs(X) < 1.3) {
                    const list = labels[s.k]!
                    let d = Math.max(Math.abs(zl) - 0.009, Math.abs(X) - 0.75), which = -1, gx0 = 0, gz0 = Math.sign(zl)
                    for (let q = 0; q < 8; q++) {
                        const cxq = (q - 3.5) * LABEL_STEP, len = list[q]!, hz = Math.abs(len) / 2, a = Math.abs(X - cxq) - 0.024, b = Math.abs(zl - len / 2) - hz, dq = Math.max(a, b)
                        if (dq < d) { d = dq; which = q; if (a > b) { gx0 = Math.sign(X - cxq); gz0 = 0 } else { gx0 = 0; gz0 = Math.sign(zl - len / 2) } }
                    }
                    if (d < 0.1) {
                        const inside = clamp(0.5 - d / Math.max(0.004, foot * 1.2)), lit = marks ? (which >= 0 ? marks[s.k * 8 + which]! : 0) : 0
                        dig = Math.max(dig, inside * (0.5 + 0.35 * clamp(-d / 0.02)))
                        // The walls of the cut.
                        const wall = clamp(1 - Math.abs(d + 0.006) / 0.014) * clamp(1.4 - foot * 60) * 1.2
                        nx -= s.ax[0] * gx0 * wall; ny -= s.ax[1] * gx0 * wall; nz -= gz0 * wall
                        if (lit > 0.003) { const w = lit * inside * 1.1; er += N.ask!.light[0] * w; eg += N.ask!.light[1] * w; eb += N.ask!.light[2] * w }
                    }
                    // The light of a lit cut on the stone around it.
                    if (marks) for (let q = 0; q < 8; q++) {
                        const lit = marks[s.k * 8 + q]!
                        if (lit < 0.003) continue
                        const len = list[q]!, a = Math.max(0, Math.abs(X - (q - 3.5) * LABEL_STEP) - 0.02), b = Math.max(0, Math.abs(zl - len / 2) - Math.abs(len) / 2), dq = Math.sqrt(a * a + b * b), w = lit * (Math.exp(-dq / 0.022) * 0.22 + Math.exp(-dq / 0.07) * 0.07)
                        er += N.ask!.light[0] * w; eg += N.ask!.light[1] * w; eb += N.ask!.light[2] * w
                    }
                }
            }
            // ── The question that lies on the label: bars of light.
            if (ask && isHome && ask.stone === s.k) {
                const zl = pz - LABEL_Z - ask.drop
                if (Math.abs(zl) < 0.5 && Math.abs(X) < 0.95) {
                    let w = Math.exp(-Math.abs(zl) / 0.006) * smooth((0.8 - Math.abs(X)) / 0.06) * 0.3
                    for (let q = 0; q < 8; q++) {
                        const cxq = (q - 3.5) * LABEL_STEP, len = ask.marks[q]!, hz = Math.abs(len) / 2, dx1 = Math.abs(X - cxq) - 0.012, dz1 = Math.abs(zl - len / 2) - hz, dq = Math.max(dx1, dz1), k = ask.each ? ask.each[q]! : 1
                        w += k * (dq < 0 ? 1.5 : Math.exp(-dq / 0.007) * 0.8 + Math.exp(-dq / 0.04) * 0.16)
                    }
                    // Light on rough stone.
                    w *= 0.55 + 0.9 * fine
                    w *= ask.on * 0.5
                    er += ask.light[0] * w; eg += ask.light[1] * w; eb += ask.light[2] * w
                }
            }
        }
        const dark = 1 - dig
        ar *= dark; ag *= dark; ab *= dark
        const nl = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
        nx *= nl; ny *= nl; nz *= nl
        const foot2 = smooth(pz / 0.5) * 0.65 + 0.35, up = 0.55 + 0.45 * nz
        let lr0 = ambR * up * foot2 * 1.5, lg0 = ambG * up * foot2 * 1.5, lb0 = ambB * up * foot2 * 1.5
        const ml = nx * mx + ny * my + nz * mz
        if (ml > 0) { lr0 += mr * ml; lg0 += mg * ml; lb0 += mb * ml }
        // Dew: at a flat angle the stone shows the light behind it.
        const facing = -(nx * dx + ny * dy + nz * dz), rim = facing < 0.5 ? Math.pow(1 - Math.max(0, facing), 4) : 0
        let sr = 0, sg = 0, sb = 0
        if (rim > 0.02) { const k = rim * 0.16 * (0.4 + 0.6 * Math.max(0, dx * mx + dy * my)); sr += mr * k; sg += mg * k; sb += mb * k }
        const ux = U.x, uy = U.y, uz = U.z, ur = U.r, ug = U.g, ub = U.b, K1 = U.k
        for (let q = 0; q < U.n; q++) {
            const vx = ux[q]! - px, vy = uy[q]! - py, vz = uz[q]! - pz, d2 = vx * vx + vy * vy + vz * vz
            if (d2 > 500) continue
            const inv = 1 / Math.sqrt(d2), cos = (nx * vx + ny * vy + nz * vz) * inv
            if (cos <= -0.12) continue
            const w = (cos + 0.12) / 1.12 / (d2 + 0.1) * K1
            lr0 += ur[q]! * w; lg0 += ug[q]! * w; lb0 += ub[q]! * w
            if (isHome && cos > 0 && d2 < 60) {
                const hx = vx * inv - dx, hy = vy * inv - dy, hz = vz * inv - dz, hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz), c = (nx * hx + ny * hy + nz * hz) * hl
                if (c > 0.8) { const g2 = c * c, g4 = g2 * g2, g8 = g4 * g4, g = g8 * g8 * 0.16 / (d2 + 0.2); sr += ur[q]! * g; sg += ug[q]! * g; sb += ub[q]! * g }
            }
        }
        if (ring && isHome) {
            // The ring lights the foot of a stone as it goes by.
            const reach = Math.hypot(px - ringX, py - ringY) - ring.r, w = Math.exp(-reach * reach / 0.5) * Math.exp(-pz / 0.9) * 0.6 * Math.max(0, front * 0.7 + 0.3)
            lr0 += ring.light[0] * w * 2; lg0 += ring.light[1] * w * 2; lb0 += ring.light[2] * w * 2
        }
        C[0] = ar * lr0 + sr * dark + er; C[1] = ag * lg0 + sg * dark + eg; C[2] = ab * lb0 + sb * dark + eb
    }
}
export const LABEL_Z = 0.78, LABEL_STEP = 0.19

/** The two weights of a place in a triangle of the picture, held inside of it. */
const pair = new Float64Array(2)
function bary(x: Float32Array, y: Float32Array, a: number, b: number, c: number, px: number, py: number): Float64Array {
    const ax = x[a]!, ay = y[a]!, bx = x[b]!, by = y[b]!, cx = x[c]!, cy = y[c]!, inv = 1 / ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax))
    let u = ((cx - bx) * (py - by) - (cy - by) * (px - bx)) * inv, w = ((ax - cx) * (py - cy) - (ay - cy) * (px - cx)) * inv
    u = u < 0 ? 0 : u > 1 ? 1 : u
    w = w < 0 ? 0 : w > 1 - u ? 1 - u : w
    pair[0] = u; pair[1] = w
    return pair
}

function raster(t: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, W: number, H: number, z: Float32Array, id: Int32Array, cull: boolean): void {
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    if (area === 0 || (cull && area > 0)) return
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), right = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5))
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), bottom = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5))
    if (right < left || bottom < top) return
    const inv = 1 / area, ux = -(cy - by) * inv, vx = -(ay - cy) * inv
    for (let y = top; y <= bottom; y++) {
        const px = left + 0.5, py = y + 0.5
        let u = ((cx - bx) * (py - by) - (cy - by) * (px - bx)) * inv, v = ((ax - cx) * (py - cy) - (ay - cy) * (px - cx)) * inv
        for (let x = left, o = y * W + left; x <= right; x++, o++, u += ux, v += vx) {
            const w = 1 - u - v
            if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue
            const d = az * u + bz * v + cz * w
            if (d > z[o]!) { z[o] = d; id[o] = t }
        }
    }
}

// ── Grass ───────────────────────────────────────────────────────────────────

const BLADES = 150000
const gsx = new Float32Array(BLADES * 3), gsy = new Float32Array(BLADES * 3), giz = new Float32Array(BLADES * 3), gcol = new Float32Array(BLADES * 9), gnorm = new Float32Array(BLADES * 9), gcell = new Int32Array(BLADES), gstone = new Uint8Array(BLADES)
/** Tufts of grass near the camera: blades of two triangles. Their place does not change when the camera moves. */
function grass(N: Night, v: View, K: number, SW: number, SH: number, zb: Float32Array, ib: Int32Array, base: number): number {
    let soup = 0
    const G1 = turf(), moon = (N.moon ?? 1) * 0.34, sky = N.sky ?? 1
    if (v.ez > 9) return 0
    for (const [from, reach, cell, broad] of [[0, 10, 0.27, 1], [9, 25, 0.5, 2.1]] as const) {
    const x0 = Math.floor((v.ex - reach) / cell), x1 = Math.ceil((v.ex + reach) / cell), y0 = Math.floor((v.ey - reach) / cell), y1 = Math.ceil((v.ey + reach) / cell)
    for (let cy = y0; cy <= y1 && soup < BLADES - 40; cy++) for (let cx = x0; cx <= x1 && soup < BLADES - 40; cx++) {
        const h0 = hash(cx * 1.7 + cy * 311.3 + from), bx = (cx + hash(h0 * 91 + 1)) * cell, by = (cy + hash(h0 * 57 + 2)) * cell, dx = bx - v.ex, dy = by - v.ey, d = dx * v.fx + dy * v.fy - v.ez * v.fz, flat = Math.hypot(dx, dy)
        if (d < 0.3 || flat > reach || flat < from) continue
        const across = dx * v.rx + dy * v.ry, w = v.lens / d
        if (Math.abs(across) * w > FULL_W * 0.6 + 120) continue
        const near = Math.hypot(bx, by), thick = G1.h(bx * 0.11, by * 0.11)
        if (near < 2.1 + (thick - 0.5) * 2) continue
        let inStone = false
        for (let i = 0; i < OX.length; i++) { const ex = bx - OX[i]!, ey = by - OY[i]!, a = ex * AXX[i]! + ey * AXY[i]!, b = ex * AYX[i]! + ey * AYY[i]!; if (a * a + b * b < 0.95) { inStone = true; break } }
        if (inStone) continue
        // The light at the tuft.
        let er = 0.014 * sky, eg = 0.019 * sky, eb = 0.026 * sky
        const m = moon * 0.42
        er += MOON_LIGHT[0] * m; eg += MOON_LIGHT[1] * m; eb += MOON_LIGHT[2] * m
        for (const l of N.lights) {
            const vx = l.x - bx, vy = l.y - by, vz = l.z - 0.1, d2 = vx * vx + vy * vy + vz * vz, k = 0.75 / (d2 + 0.15)
            er += l.r * k; eg += l.g * k; eb += l.b * k
        }
        if (N.ring && N.ring.wide > 0) {
            const e = (Math.hypot(bx - (N.ring.at?.[0] ?? 0), by - (N.ring.at?.[1] ?? 0)) - N.ring.r) / N.ring.wide, k = (e > 0 ? Math.exp(-e * e * 7) : Math.exp(e * 1.5)) * 7 / (1 + N.ring.r * 0.12)
            er += N.ring.light[0] * k; eg += N.ring.light[1] * k; eb += N.ring.light[2] * k
        }
        const fade = from > 0 ? clamp((reach - flat) / 8) : 1, lush = smooth((thick - 0.3) * 3.2), blades = Math.round(from > 0 ? 3 + 3 * lush * fade : 4 + 7 * lush), dry = hash(h0 * 23)
        for (let n = 0; n < blades && soup < BLADES - 2; n++) {
            const h = hash(h0 * 977 + n * 7.7), h2 = hash(h0 * 431 + n * 3.1), turn = n * 2.4 + h * 1.5, tall = (0.07 + 0.2 * h2 * (0.35 + 0.65 * lush)) * (0.4 + 0.6 * fade), lean = tall * (0.35 + 0.75 * h)
            const x = bx + Math.cos(turn) * 0.05 * h * broad, y = by + Math.sin(turn) * 0.05 * h * broad, sway = (Math.sin(N.time * 1.5 + x * 0.8 + y * 0.6) * 0.13 + Math.sin(N.time * 3.7 + h * 40) * 0.035) * tall
            // A blade shows its width to the camera.
            const wide = (0.006 + 0.007 * h) * Math.max(1, flat / 5) * (from > 0 ? broad * 0.6 : 1), px = v.rx * wide, py = v.ry * wide, tx = x + Math.cos(turn) * lean + sway, ty = y + Math.sin(turn) * lean + sway * 0.4, tz = tall, mx = x + (tx - x) * 0.38, my = y + (ty - y) * 0.38, mz = tz * 0.68
            const ar = (0.095 + 0.085 * dry) * (0.7 + 0.6 * h), ag = (0.112 + 0.062 * dry) * (0.7 + 0.6 * h), ab = 0.09
            if (!put(0, x - px, y - py, 0, 0.22) || !put(1, x + px, y + py, 0, 0.22) || !put(2, mx, my, mz, 0.9)) continue
            gcell[soup] = 0
            raster(base + soup, gsx[soup * 3]!, gsy[soup * 3]!, giz[soup * 3]!, gsx[soup * 3 + 1]!, gsy[soup * 3 + 1]!, giz[soup * 3 + 1]!, gsx[soup * 3 + 2]!, gsy[soup * 3 + 2]!, giz[soup * 3 + 2]!, SW, SH, zb, ib, false)
            soup++
            if (!put(0, mx - px * 0.75, my - py * 0.75, mz, 0.8) || !put(1, mx + px * 0.75, my + py * 0.75, mz, 0.8) || !put(2, tx, ty, tz, 1.5)) continue
            gcell[soup] = 0
            raster(base + soup, gsx[soup * 3]!, gsy[soup * 3]!, giz[soup * 3]!, gsx[soup * 3 + 1]!, gsy[soup * 3 + 1]!, giz[soup * 3 + 1]!, gsx[soup * 3 + 2]!, gsy[soup * 3 + 2]!, giz[soup * 3 + 2]!, SW, SH, zb, ib, false)
            soup++
            function put(slot: number, X: number, Y: number, Z: number, k: number): boolean {
                const a = X - v.ex, b = Y - v.ey, c = Z - v.ez, dd = a * v.fx + b * v.fy + c * v.fz
                if (dd < 0.2) return false
                const ww = v.lens / dd, q = soup * 3 + slot
                gsx[q] = (v.cx + (a * v.rx + b * v.ry + c * v.rz) * ww + FULL_W / 2) * K
                gsy[q] = (v.cy - (a * v.ux + b * v.uy + c * v.uz) * ww + FULL_H / 2) * K
                giz[q] = 1 / dd
                gcol[q * 3] = ar * er * k; gcol[q * 3 + 1] = ag * eg * k; gcol[q * 3 + 2] = ab * eb * k
                return true
            }
        }
    }
    }
    return soup
}

// ── The sky and the air ─────────────────────────────────────────────────────

const TREES = 4096
const treeline = lazy(() => [0, 1].map((layer) => Float32Array.from({ length: TREES }, (_, i) => {
    const u = i / TREES, wave = (f: number, s: number) => Math.sin(u * 6.28318 * f + s)
    let hill = layer === 0 ? 0.011 + 0.005 * wave(5, 1) + 0.004 * wave(11, 4) : 0.024 + 0.012 * wave(3, 2) + 0.006 * wave(7, 0.4)
    // Crowns of trees.
    for (let o = 0; o < 4; o++) { const f = [97, 211, 431, 977][o]!, a = u * f, n = Math.floor(a), x = a - n - 0.5, tall = hash(n * 3.1 + o * 71 + layer * 911); hill += (layer === 0 ? 1 : 0.5) * Math.max(0, tall - 0.45) * 0.021 / (1 + o * 0.7) * Math.max(0, 1 - 4 * x * x * (0.8 + 0.5 * hash(n + o))) }
    return hill
})))

function airPass(N: Night, v: View, S: number, W: number, AW: number, AH: number, air: Float32Array, sky: Float32Array, shade: Float32Array, lights: readonly Light[], keys: readonly Light[], zb: Float32Array, SW: number, SH: number): void {
    const skyK = N.sky ?? 1, moon = N.moon ?? 1, mist = N.mist ?? 1, [mx, my, mz] = MOON, M = soft(), R1 = rock(), L = lights.length, STEPS = 10, time = N.time, ring = N.ring && N.ring.wide > 0 ? N.ring : null
    for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) {
        const X = (i + 0.5) * 6 / S - FULL_W / 2 - v.cx, Y = (j + 0.5) * 6 / S - FULL_H / 2 - v.cy
        let dx = v.fx * v.lens + v.rx * X - v.ux * Y, dy = v.fy * v.lens + v.ry * X - v.uy * Y, dz = v.fz * v.lens + v.rz * X - v.uz * Y
        const dl = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz)
        dx *= dl; dy *= dl; dz *= dl
        const o = j * AW + i
        // The sky.
        const up = Math.max(0, dz), q = 1 - up, low = q * q * q * q * q, toMoon = Math.max(0, dx * mx + dy * my + dz * mz), m2 = toMoon * toMoon, m8 = m2 * m2 * m2 * m2, m64 = Math.pow(m8, 8)
        let r = 0.0009 + 0.0062 * low, g = 0.0017 + 0.0102 * low, b = 0.0046 + 0.0142 * low
        r = r * skyK + moon * (0.0075 * m8 + 0.04 * m64 + 0.13 * Math.pow(m64, 14)); g = g * skyK + moon * (0.0105 * m8 + 0.048 * m64 + 0.14 * Math.pow(m64, 14)); b = b * skyK + moon * (0.0132 * m8 + 0.053 * m64 + 0.14 * Math.pow(m64, 14))
        if (dz > 0.02) {
            const s = dx * galaxy[0] + dy * galaxy[1] + dz * galaxy[2], wide = Math.exp(-s * s / 0.05) * 0.4 + Math.exp(-s * s / 0.012) * 0.75, k0 = wide * skyK * (N.band ?? 1) * smooth((dz - 0.02) / 0.3)
            if (k0 > 0.01) {
                const along = Math.atan2(dx * band2[0] + dy * band2[1] + dz * band2[2], dx * band1[0] + dy * band1[1] + dz * band1[2]), cloud = M.h(along * 0.75 + 0.13, s * 0.8 + 0.2) * 0.5 + R1.h(along * 1.3, s * 1.4 + 0.4) * 0.5
                const rift = R1.h(along * 0.8 + 0.4, s * 0.95 + 0.67) - 0.2 * Math.abs(s) / 0.1, k = k0 * (0.25 + 1.5 * smooth((cloud - 0.36) * 4)) * (1 - 0.82 * smooth((rift - 0.4) * 7))
                r += 0.0125 * k; g += 0.0122 * k; b += 0.0155 * k
            }
        }
        // Thin cloud.
        if (dz > 0.015) { const cu = dx / (dz + 0.16), cv = dy / (dz + 0.16), c = smooth((M.h(cu * 0.11 + N.time * 0.0006, cv * 0.11) - 0.5) * 3.4) * smooth(dz / 0.1); r += c * (0.0024 * skyK + moon * 0.02 * m8); g += c * (0.0032 * skyK + moon * 0.023 * m8); b += c * (0.0042 * skyK + moon * 0.026 * m8) }
        const glow = (N.city ?? 0) * Math.exp(-up / 0.05)
        sky[o * 3] = r + 0.009 * glow; sky[o * 3 + 1] = g + 0.0075 * glow; sky[o * 3 + 2] = b + 0.006 * glow
        // How far the eye sees here.
        const cj = Math.min(SH - 1, Math.round((j + 0.5) * 6 * SS)), ci = Math.min(SW - 1, Math.round((i + 0.5) * 6 * SS)), inv = zb[cj * SW + ci]!
        const ground = dz < -1e-4 ? -v.ez / dz : 1e9, far = Math.min(60, inv > 0 ? Math.min(ground, 1 / inv / (v.lens * dl)) : ground)
        const gx = v.ex + dx * Math.min(ground, 400), gy = v.ey + dy * Math.min(ground, 400)
        for (let k = 0; k < 2; k++) { const l = keys[k]; shade[o * 2 + k] = l && ground < 1e8 ? inLight(gx, gy, 0, l.x, l.y, l.z) : 1 }
        let ar = 0, ag = 0, ab = 0
        // Low mist: it lies on the turf in banks, and the moon and the ring of the question light it.
        if (dz < 0.12 && mist > 0.3) {
            const shift = (i * 0.754877 + j * 0.56984) % 1, phase = 1 + 2.2 * m8
            let t = 1.6 * (1 + 0.6 * shift)
            for (let k = 0; k < 7 && t < far; k++, t *= 1.6) {
                const z = v.ez + dz * t
                if (z > 1.9 || z < 0) continue
                const x = v.ex + dx * t, y = v.ey + dy * t, n = M.h(x * 0.043 + time * 0.011, y * 0.043 + z * 0.05 - time * 0.004)
                const dens = Math.exp(-z / 0.6) * smooth((n - 0.4) * 3.2) * Math.min(1, t / 5) * t * 0.5 * mist
                ar += dens * 0.0021 * moon * phase; ag += dens * 0.0026 * moon * phase; ab += dens * 0.0032 * moon * phase
                if (ring) {
                    const e = (Math.hypot(x - (ring.at?.[0] ?? 0), y - (ring.at?.[1] ?? 0)) - ring.r) / ring.wide, w = (e > 0 ? Math.exp(-e * e * 5) : Math.exp(e * 1.6)) * Math.exp(-z / 0.55) * t * 0.5 * 0.05 / (1 + ring.r * 0.1)
                    ar += ring.light[0] * w; ag += ring.light[1] * w; ab += ring.light[2] * w
                }
            }
        }
        for (let k = 0; k < L; k++) {
            const l = lights[k]!, ox = l.x - v.ex, oy = l.y - v.ey, oz = l.z - v.ez, along = ox * dx + oy * dy + oz * dz, h2 = Math.max(0.004, ox * ox + oy * oy + oz * oz - along * along)
            if (h2 > 170) continue
            const h = Math.sqrt(h2 + 0.14), a0 = Math.atan2(-along, h), a1 = Math.atan2(far - along, h)
            if (a1 <= a0) continue
            let see = 1
            if (l.shade) {
                // The light goes between the stones: look at some places of the way.
                let sum = 0
                const jitter = (i * 0.754877 + j * 0.56984) % 1
                for (let q = 0; q < STEPS; q++) { const t = along + h * Math.tan(a0 + (a1 - a0) * (q + jitter) / STEPS), z = v.ez + dz * t; sum += inLight(v.ex + dx * t, v.ey + dy * t, z, l.x, l.y, l.z) }
                see = sum / STEPS
            }
            const w = (a1 - a0) / h * see * (l.air ?? 1) * 0.0048 * mist
            ar += l.r * w; ag += l.g * w; ab += l.b * w
        }
        if (ar + ag + ab > 0.0006) {
            // The mist is not even.
            const t = Math.min(far, 12), n = 0.55 + 0.9 * M.h((v.ex + dx * t) * 0.045 + N.time * 0.006, (v.ey + dy * t) * 0.045 + (v.ez + dz * t) * 0.09 - N.time * 0.004)
            ar *= n; ag *= n; ab *= n
        }
        air[o * 3] = ar; air[o * 3 + 1] = ag; air[o * 3 + 2] = ab
    }
    // The turn of the looks repeats in four by four cells, so a mean of that size takes it away.
    blur3(air, AW, AH, 2); blur3(air, AW, AH, 1)
}

/** A mean along rows, then along columns. */
function blur3(a: Float32Array, w: number, h: number, r: number): void {
    const b = floats('blur', w * h * 3), n = 2 * r + 1
    for (let j = 0; j < h; j++) for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let k = -r; k <= r; k++) sum += a[(j * w + Math.min(w - 1, Math.max(0, k))) * 3 + c]!
        for (let i = 0; i < w; i++) { b[(j * w + i) * 3 + c] = sum / n; sum += a[(j * w + Math.min(w - 1, i + r + 1)) * 3 + c]! - a[(j * w + Math.max(0, i - r)) * 3 + c]! }
    }
    for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let k = -r; k <= r; k++) sum += b[(Math.min(h - 1, Math.max(0, k)) * w + i) * 3 + c]!
        for (let j = 0; j < h; j++) { a[(j * w + i) * 3 + c] = sum / n; sum += b[(Math.min(h - 1, j + r + 1) * w + i) * 3 + c]! - b[(Math.max(0, j - r) * w + i) * 3 + c]! }
    }
}

function farLight(far: Far, px: number, py: number, nx: number, ny: number, nz: number, foot: number): void {
    C[0] = C[1] = C[2] = 0
    const P = far.pitch, r = Math.round(py / P), c = Math.round(px / P + far.c0 - far.shift(r))
    if (c < 0 || r < 0 || c >= far.columns || r >= far.rows || (c === far.c0 && r === 0)) return
    const on = far.on * far.lit(c, r)
    if (on < 0.003) return
    const cell = far.cell(c, r), dx = cell.x - px, dy = cell.y - py, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), [h0, h1, h2] = cell.heart
    const soften = smooth((foot - 0.8) / 4), w = Math.max(0, (nx * dx + ny * dy + nz * 1.2) / Math.sqrt(d2 + 1.5) + 0.2) / (d2 + 3) * (1 - soften) + soften * (0.85 * Math.exp(-d2 / 48) + 0.05)
    C[0] = h0 * w * on; C[1] = h1 * w * on; C[2] = h2 * w * on
    if (d < 11) {
        // The light of the stones around it, and the dark at their feet.
        const ux = -(dx * cell.cos + dy * cell.sin), uy = -(dy * cell.cos - dx * cell.sin), slot = (Math.atan2(ux, uy) + 73 * Math.PI / 180) / STEP, i0 = Math.floor(slot), f = slot - i0, near = Math.exp(-Math.abs(d - RING + 1.2) / 1.5) * 0.3 * on * (1 - soften)
        for (let k = 0; k < 2; k++) { const s = i0 + k; if (s < 0 || s > 11) continue; const q = (s < IT ? s : s + 1) * 3, w2 = near * (k === 0 ? 1 - f : f); C[0]! += cell.light[q]! * w2; C[1]! += cell.light[q + 1]! * w2; C[2]! += cell.light[q + 2]! * w2 }
        const i = Math.round(slot), off = i < 0 || i > 11 ? 9 : Math.hypot(Math.max(0, Math.abs(d - RING) - 0.45), Math.max(0, Math.abs(slot - i) * STEP * RING - 0.95)), shade = 1 - (0.7 * Math.exp(-off / 0.4) + 0.5 * Math.exp(-Math.max(0, d - 1.1) / 0.3)) * (1 - soften)
        C[0]! *= shade; C[1]! *= shade; C[2]! *= shade
    }
}
const STEP = 230 / 11 * Math.PI / 180

/** The mud that runs down from the letters: how far a place is from it, in meters. */
const runs = new Map<Carving, { x: number; z: number; long: number; fat: number }[]>()
function mudRun(carving: Carving, x: number, z: number, run: number): number {
    let list = runs.get(carving)
    if (!list) {
        list = []
        for (const [at, long, fat] of [[-0.31, 0.5, 0.02], [-0.24, 0.95, 0.03], [-0.16, 0.62, 0.022], [-0.06, 0.35, 0.018], [0.03, 0.7, 0.024], [0.12, 1.0, 0.032], [0.2, 0.55, 0.02], [0.27, 0.4, 0.017]] as const) {
            // The lowest place of the letters over this x.
            let low = NaN
            for (let q = -0.7; q < 0.5; q += 0.006) if (distance(carving, at, q) < -0.01) { low = q; break }
            if (!Number.isNaN(low) && low < carving.box[1] + 0.14) list.push({ x: at, z: low + 0.02, long, fat })
        }
        runs.set(carving, list)
    }
    let best = 1
    for (const m of list) {
        // It sticks, and then it slips.
        const u = run * m.long, slip = u - 0.03 * Math.sin(u * 26 + m.x * 40), end = m.z - Math.max(0, slip), q = z > m.z ? m.z : z < end ? end : z, k = clamp((m.z - q) / Math.max(0.05, m.z - end)), bend = Math.sin(q * 9 + m.x * 30) * 0.012, dx = x - m.x - bend, dz = z - q
        const d = Math.sqrt(dx * dx + dz * dz) - m.fat * (0.62 + 0.55 * k * k)
        if (d < best) best = d
    }
    return best
}

const coarse = lazy((): Mesh[] => STONES.map(coarseMesh)), tiny = lazy((): Mesh[] => STONES.map(tinyMesh))
const VX = new Float64Array(1200), VY = new Float64Array(1200), VZ = new Float64Array(1200)
/** The circles of this frame whose stones are drawn. */
const live: FarCell[] = []
/** The lamps of a circle: its heart, and the letters that give the most light. */
function setOf(cell: FarCell, on: number): LightSet {
    if (!cell.set) {
        const order = Array.from({ length: 12 }, (_, k) => k).filter((k) => k !== IT).sort((a, b) => Math.max(cell.light[b * 3]!, cell.light[b * 3 + 2]!) - Math.max(cell.light[a * 3]!, cell.light[a * 3 + 2]!)).slice(0, 7)
        const lamps = [[0, -0.2, 2.2, cell.heart[0] * 0.16, cell.heart[1] * 0.16, cell.heart[2] * 0.16], [-0.16, -1.15, 1.35, 0.17, 0.155, 0.125], ...order.map((k) => { const p = onFace(k, 0, 1.45, 1.05), m = Math.max(cell.light[k * 3]!, cell.light[k * 3 + 1]!, cell.light[k * 3 + 2]!), top = 0.42 * Math.min(1, 1.3 / m); return [p[0], p[1], p[2], cell.light[k * 3]! * top, cell.light[k * 3 + 1]! * top, cell.light[k * 3 + 2]! * top] })]
        const of = (c: number) => Float32Array.from(lamps, (l) => l[c]!), glow = Float32Array.from(cell.light)
        for (let c = 0; c < 3; c++) { glow[IT * 3 + c] = cell.heart[c as 0]! * 0.3; glow[END * 3 + c] = 0 }
        cell.set = { n: lamps.length, x: of(0), y: of(1), z: of(2), r: of(3), g: of(4), b: of(5), glow, k: 1, moon: [MOON[0] * cell.cos + MOON[1] * cell.sin, MOON[1] * cell.cos - MOON[0] * cell.sin, MOON[2]], far: true }
    }
    cell.set.k = on
    return cell.set
}
/** The stones of the other circles: meshes with few triangles. Each pixel of them has the rock and the light of a stone. */
function farStones(far: Far, v: View, K: number, SW: number, SH: number, zb: Float32Array, ib: Int32Array, base: number, from: number): number {
    let soup = from
    live.length = 0
    const P = far.pitch, reach = FADE_TO, c1 = Math.round(v.ex / P + far.c0), r1 = Math.round(v.ey / P), span = Math.ceil(reach / P), near: { cell: FarCell; d: number; on: number }[] = []
    for (let r = Math.max(0, r1 - 2); r <= Math.min(far.rows - 1, r1 + span); r++) for (let c = Math.max(0, c1 - span - 1); c <= Math.min(far.columns - 1, c1 + span); c++) {
        if ((c === far.c0 && r === 0) || !far.there(c, r)) continue
        const cell = far.cell(c, r), d = Math.hypot(cell.x - v.ex, cell.y - v.ey, v.ez)
        if (d > reach) continue
        const ox = cell.x - v.ex, oy = cell.y - v.ey, oz = -v.ez, ahead = ox * v.fx + oy * v.fy + oz * v.fz, w = v.lens / Math.max(1, ahead), across = Math.abs(ox * v.rx + oy * v.ry) * w
        if (ahead < -10 || (ahead > 12 && across > FULL_W * 0.5 + 12 * w)) continue
        near.push({ cell, d, on: far.on * far.lit(c, r) })
    }
    near.sort((a, b) => a.d - b.d)
    for (const { cell, d, on } of near) {
        const co = cell.cos, si = cell.sin, fade = smooth((d - FADE_FROM) / (FADE_TO - FADE_FROM)), tall = 1 - 0.8 * fade, near3 = d < 62 ? 2 : d < 190 ? 1 : 0
        cell.fade = fade
        setOf(cell, on)
        live.push(cell)
        for (const s of STONES) {
            // "it" is round at each distance.
            const level = near3 === 0 && (s.k === IT || s.k === END) ? 1 : near3, m = (level === 2 ? coarse() : tiny())[s.k]!, count = level > 0 ? m.p.length / 3 : 8, list = level > 0 ? m.i : BOX
            if (soup + list.length / 3 > BLADES - 2) return soup
            for (let q = 0; q < count; q++) {
                let x: number, y: number, z: number
                if (level > 0) { x = m.p[q * 3]!; y = m.p[q * 3 + 1]!; z = s.lintel ? m.p[q * 3 + 2]! : Math.max(0, m.p[q * 3 + 2]!) }
                else { const i = q % 4 === 0 || q % 4 === 3 ? -1 : 1, j = q % 4 < 2 ? -1 : 1, t = q < 4 ? 0.98 : 0.8; x = s.w * i * t; y = s.d * j * t; z = q < 4 ? 0 : s.h }
                // In the circle, then in the world.
                const cx = s.at[0] + s.ax[0] * x + s.ay[0] * y, cy = s.at[1] + s.ax[1] * x + s.ay[1] * y, px = cell.x + cx * co - cy * si - v.ex, py = cell.y + cx * si + cy * co - v.ey, pz = (s.at[2] + z) * tall - v.ez, dd = px * v.fx + py * v.fy + pz * v.fz, ww = v.lens / Math.max(0.3, dd)
                VX[q] = (v.cx + (px * v.rx + py * v.ry + pz * v.rz) * ww + FULL_W / 2) * K
                VY[q] = (v.cy - (px * v.ux + py * v.uy + pz * v.uz) * ww + FULL_H / 2) * K
                VZ[q] = 1 / Math.max(0.3, dd)
            }
            for (let t = 0; t < list.length; t += 3) {
                const i0 = list[t]!, i1 = list[t + 1]!, i2 = list[t + 2]!
                if ((VX[i1]! - VX[i0]!) * (VY[i2]! - VY[i0]!) - (VY[i1]! - VY[i0]!) * (VX[i2]! - VX[i0]!) >= 0) continue
                const e = soup * 3, f = t / 6 | 0
                for (let n = 0; n < 3; n++) {
                    const o = n === 0 ? i0 : n === 1 ? i1 : i2
                    gsx[e + n] = VX[o]!; gsy[e + n] = VY[o]!; giz[e + n] = VZ[o]!
                    // The way that the stone looks to, in its circle.
                    let a: number, b: number, c: number
                    if (level > 0) { a = m.n[o * 3]!; b = m.n[o * 3 + 1]!; c = m.n[o * 3 + 2]! } else { a = f === 1 ? 1 : f === 3 ? -1 : 0; b = f === 0 ? -1 : f === 2 ? 1 : 0; c = f === 4 ? 1 : 0.06 }
                    gnorm[(soup * 3 + n) * 3] = s.ax[0] * a + s.ay[0] * b; gnorm[(soup * 3 + n) * 3 + 1] = s.ax[1] * a + s.ay[1] * b; gnorm[(soup * 3 + n) * 3 + 2] = c
                }
                gcell[soup] = live.length
                gstone[soup] = s.k
                raster(base + soup, gsx[e]!, gsy[e]!, giz[e]!, gsx[e + 1]!, gsy[e + 1]!, giz[e + 1]!, gsx[e + 2]!, gsy[e + 2]!, giz[e + 2]!, SW, SH, zb, ib, true)
                soup++
            }
        }
    }
    return soup
}
const BOX = Int32Array.from([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7])

/** A soft point of light on the picture. */
function splat(hdr: Float32Array, W: number, H: number, x: number, y: number, rad: number, r: number, g: number, b: number): void {
    const reach = Math.ceil(rad * 2.6), x0 = Math.max(0, Math.floor(x - reach)), x1 = Math.min(W - 1, Math.ceil(x + reach)), y0 = Math.max(0, Math.floor(y - reach)), y1 = Math.min(H - 1, Math.ceil(y + reach)), k = -1 / (rad * rad)
    for (let j = y0; j <= y1; j++) {
        const dy = j + 0.5 - y, ey = Math.exp(dy * dy * k)
        for (let i = x0; i <= x1; i++) {
            const dx = i + 0.5 - x, w = Math.exp(dx * dx * k) * ey
            if (w < 0.002) continue
            const o = (j * W + i) * 3
            hdr[o]! += r * w; hdr[o + 1]! += g * w; hdr[o + 2]! += b * w
        }
    }
}

function starsPass(N: Night, v: View, S: number, W: number, H: number, hdr: Float32Array, deep: Float32Array): void {
    const k = N.sky ?? 1
    if (k < 0.02) return
    for (const s of stars()) {
        const d = s.d[0] * v.fx + s.d[1] * v.fy + s.d[2] * v.fz
        if (d < 0.2 || s.d[2] < 0.03) continue
        const x = (v.cx + (s.d[0] * v.rx + s.d[1] * v.ry + s.d[2] * v.rz) * v.lens / d + FULL_W / 2) * S, y = (v.cy - (s.d[0] * v.ux + s.d[1] * v.uy + s.d[2] * v.uz) * v.lens / d + FULL_H / 2) * S
        if (x < 0 || y < 0 || x >= W || y >= H) continue
        if (deep[(y | 0) * W + (x | 0)]! < 100000) continue
        const near = Math.max(0, s.d[0] * MOON[0] + s.d[1] * MOON[1] + s.d[2] * MOON[2]), dim = k * smooth((s.d[2] - 0.03) / 0.22) * (1 - 0.8 * Math.pow(near, 12)) * (0.8 + 0.2 * Math.sin(N.time * (1 + s.w) + s.w * 9)), w = s.s * dim * 0.5
        splat(hdr, W, H, x, y, (0.72 + Math.min(0.7, s.s * 0.5)) * Math.max(0.75, S), w * s.r, w * s.g, w * s.b)
    }
}

function fliesPass(N: Night, v: View, S: number, W: number, H: number, hdr: Float32Array, deep: Float32Array): void {
    const f = N.flies, flyMist = N.mist ?? 1, GW = Math.ceil(W / 4), GH = Math.ceil(H / 4), haze = floats('haze', GW * GH * 3).fill(0)
    for (let i = 0; i < f.count; i++) {
        const o = i * 3, ax = f.p[o]! - v.ex, ay = f.p[o + 1]! - v.ey, az = f.p[o + 2]! - v.ez, d = ax * v.fx + ay * v.fy + az * v.fz
        if (d < 0.15) continue
        const w = v.lens / d * S, x = (v.cx + FULL_W / 2) * S + (ax * v.rx + ay * v.ry + az * v.rz) * w, y = (v.cy + FULL_H / 2) * S - (ax * v.ux + ay * v.uy + az * v.uz) * w
        if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue
        const bx = f.q[o]! - v.ex, by = f.q[o + 1]! - v.ey, bz = f.q[o + 2]! - v.ez, e = bx * v.fx + by * v.fy + bz * v.fz
        let x2 = x, y2 = y
        if (e > 0.15) { const w2 = v.lens / e * S; x2 = (v.cx + FULL_W / 2) * S + (bx * v.rx + by * v.ry + bz * v.rz) * w2; y2 = (v.cy + FULL_H / 2) * S - (bx * v.ux + by * v.uy + bz * v.uz) * w2 }
        const cx = Math.min(W - 1, Math.max(0, x | 0)), cy = Math.min(H - 1, Math.max(0, y | 0))
        if (deep[cy * W + cx]! < d - 0.12) continue
        const tail = f.s[i]! < 0, fog = Math.exp(-d * 0.012 * flyMist), real = Math.abs(f.s[i]!) * w, rad = Math.max(0.9 * Math.max(0.6, S), real * 0.62), k = Math.min(1, real * real / (rad * rad) * 1.2 + 0.1 / (1 + d * 0.02)) * fog * Math.min(1, d / 1.4)
        const long = Math.hypot(x2 - x, y2 - y), n = Math.max(1, Math.min(160, Math.ceil(long / Math.max(0.7, rad * 0.62)))), share = k / Math.max(1, Math.pow(n, 0.72))
        const r = f.c[o]!, g = f.c[o + 1]!, b = f.c[o + 2]!
        for (let q = 0; q < n; q++) {
            const u = n === 1 ? 0 : q / n, fade = tail ? 1 : 1 - u * 0.75, X = x + (x2 - x) * u, Y = y + (y2 - y) * u
            splat(hdr, W, H, X, Y, rad, r * share * fade, g * share * fade, b * share * fade)
        }
        if (tail) continue
        // A hot middle.
        splat(hdr, W, H, x, y, rad * 0.55, k * 0.5 * (r + 0.3), k * 0.5 * (g + 0.3), k * 0.5 * (b + 0.3))
        if (r + g + b > 20) {
            // A strong light draws a thin cross in the lens.
            const long = Math.min(150, 26 + real * 5) * S
            for (let q = -24; q <= 24; q++) {
                if (q === 0) continue
                const u = q / 24, w = Math.pow(1 - Math.abs(u), 3) * 0.075 * fog
                splat(hdr, W, H, x + u * long, y, 1.1 * Math.max(0.6, S), r * w, g * w, b * w)
                splat(hdr, W, H, x, y + u * long * 0.55, 1.0 * Math.max(0.6, S), r * w * 0.7, g * w * 0.7, b * w * 0.7)
            }
        }
        const hr = Math.min(40, Math.max(2, real * 2.6 / 4 + 1.4)), hk = Math.min(0.05, 0.008 * Math.min(1, real * real) + real * 0.0028) * fog
        splat(haze, GW, GH, x / 4, y / 4, hr, r * hk, g * hk, b * hk)
    }
    // The halo of the lights is added with the bloom.
}

/** What is far from the place that is sharp goes soft. What is behind does not bleed over what is in front. */
function focusPass(focus: { at: number; open: number }, S: number, W: number, H: number, hdr: Float32Array, deep: Float32Array): void {
    const w = Math.ceil(W / 4), h = Math.ceil(H / 4), R = Math.max(1, Math.round(w / 480 * 4))
    // How soft a depth is: below 0 is in front.
    const soft = (d: number): number => { const k = (1 / focus.at - 1 / Math.max(0.2, Math.min(1e6, d))) * focus.at * focus.open; return k > 1 ? 1 : k < -1 ? -1 : k }
    const back = floats('fback', w * h * 3), backW = floats('fbackw', w * h * 3), front = floats('ffront', w * h * 3), frontW = floats('ffrontw', w * h * 3)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const o = (j * w + i) * 3
        let r = 0, g = 0, b = 0, a = 0, r2 = 0, g2 = 0, b2 = 0, a2 = 0
        for (let y = 0; y < 4; y += 1) for (let x = 0; x < 4; x += 1) {
            const q = Math.min(H - 1, j * 4 + y) * W + Math.min(W - 1, i * 4 + x), c = soft(deep[q]!), k = c > 0 ? c : 0, m = c < 0 ? -c : 0
            r += Math.min(8, hdr[q * 3]!) * k; g += Math.min(8, hdr[q * 3 + 1]!) * k; b += Math.min(8, hdr[q * 3 + 2]!) * k; a += k
            r2 += hdr[q * 3]! * m; g2 += hdr[q * 3 + 1]! * m; b2 += hdr[q * 3 + 2]! * m; a2 += m
        }
        back[o] = r; back[o + 1] = g; back[o + 2] = b; backW[o] = a; backW[o + 1] = 0; backW[o + 2] = 0
        front[o] = r2; front[o + 1] = g2; front[o + 2] = b2; frontW[o] = a2; frontW[o + 1] = 0; frontW[o + 2] = 0
    }
    blur3(back, w, h, R); blur3(back, w, h, R); blur3(backW, w, h, R); blur3(backW, w, h, R)
    blur3(front, w, h, R); blur3(front, w, h, R); blur3(frontW, w, h, R); blur3(frontW, w, h, R)
    const sx = w / W, sy = h / H
    for (let j = 0; j < H; j++) {
        const v = (j + 0.5) * sy - 0.5, j0 = Math.max(0, Math.floor(v)), j1 = Math.min(h - 1, j0 + 1), fy = Math.max(0, v - j0)
        for (let i = 0; i < W; i++) {
            const u = (i + 0.5) * sx - 0.5, i0 = u < 0 ? 0 : u | 0, i1 = i0 + 1 < w ? i0 + 1 : i0, fx = u < 0 ? 0 : u - i0, o = (j * W + i) * 3, A = (j0 * w + i0) * 3, B = (j0 * w + i1) * 3, C1 = (j1 * w + i0) * 3, D = (j1 * w + i1) * 3
            const wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy, c = soft(deep[j * W + i]!)
            if (c > 0.02) {
                const n = backW[A]! * wa + backW[B]! * wb + backW[C1]! * wc + backW[D]! * wd
                if (n > 0.01) { const k = Math.min(1, c * 1.7), q = k / n; for (let m = 0; m < 3; m++) hdr[o + m] = hdr[o + m]! * (1 - k) + (back[A + m]! * wa + back[B + m]! * wb + back[C1 + m]! * wc + back[D + m]! * wd) * q }
            }
            const f = (frontW[A]! * wa + frontW[B]! * wb + frontW[C1]! * wc + frontW[D]! * wd) / 16
            if (f > 0.02) { const k = Math.min(1, f * 2.2), q = k / (f * 16); for (let m = 0; m < 3; m++) hdr[o + m] = hdr[o + m]! * (1 - k) + (front[A + m]! * wa + front[B + m]! * wb + front[C1 + m]! * wc + front[D + m]! * wd) * q }
        }
    }
}

/** Add a small picture to a large one. */
function addUp(hdr: Float32Array, W: number, H: number, small: Float32Array, w: number, h: number, k: number): void {
    const sx = w / W, sy = h / H
    for (let j = 0; j < H; j++) {
        const v = (j + 0.5) * sy - 0.5, j0 = Math.max(0, Math.floor(v)), j1 = Math.min(h - 1, j0 + 1), fy = Math.max(0, v - j0)
        for (let i = 0; i < W; i++) {
            const u = (i + 0.5) * sx - 0.5, i0 = u < 0 ? 0 : u | 0, i1 = i0 + 1 < w ? i0 + 1 : i0, fx = u < 0 ? 0 : u - i0, o = (j * W + i) * 3, a = (j0 * w + i0) * 3, b = (j0 * w + i1) * 3, c = (j1 * w + i0) * 3, d = (j1 * w + i1) * 3
            const wa = (1 - fx) * (1 - fy) * k, wb = fx * (1 - fy) * k, wc = (1 - fx) * fy * k, wd = fx * fy * k
            hdr[o]! += small[a]! * wa + small[b]! * wb + small[c]! * wc + small[d]! * wd
            hdr[o + 1]! += small[a + 1]! * wa + small[b + 1]! * wb + small[c + 1]! * wc + small[d + 1]! * wd
            hdr[o + 2]! += small[a + 2]! * wa + small[b + 2]! * wb + small[c + 2]! * wc + small[d + 2]! * wd
        }
    }
}

// ── From light to a picture ─────────────────────────────────────────────────

const STEPS = 8192, HUE = STEPS / 8 * 0.35, RGB = new Float64Array(3)
/** The curve of a film (the fit of Narkowicz to ACES), for light from 0 to 8, in 64 parts of a level. */
const FILM = Uint16Array.from({ length: STEPS + 1 }, (_, i) => { const x = i / STEPS * 8, y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); return Math.round(Math.pow(Math.min(1, y), 1 / 2.2) * 255 * 64) })

function develop(N: Night, W: number, H: number, hdr: Float32Array): Uint8ClampedArray {
    // Bloom: bright light spreads in the lens, some of it far.
    const bw = Math.ceil(W / 4), bh = Math.ceil(H / 4), b4 = floats('bloom4', bw * bh * 3), haze = floats('haze', bw * bh * 3), all = floats('spread', bw * bh * 3), cw = Math.ceil(W / 16), ch = Math.ceil(H / 16), b16 = floats('bloom16', cw * ch * 3)
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) for (let c = 0; c < 3; c++) {
        let s = 0
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) s += Math.min(6, hdr[(Math.min(H - 1, j * 4 + y) * W + Math.min(W - 1, i * 4 + x)) * 3 + c]!)
        b4[(j * bw + i) * 3 + c] = s / 16 + haze[(j * bw + i) * 3 + c]!
    }
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) for (let c = 0; c < 3; c++) {
        let s = 0
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) s += b4[(Math.min(bh - 1, j * 4 + y) * bw + Math.min(bw - 1, i * 4 + x)) * 3 + c]!
        b16[(j * cw + i) * 3 + c] = s / 16
    }
    const r4 = Math.max(1, Math.round(bw / 160)), r16 = Math.max(1, Math.round(cw / 34))
    blur3(b4, bw, bh, r4); blur3(b4, bw, bh, r4)
    blur3(b16, cw, ch, r16); blur3(b16, cw, ch, r16); blur3(b16, cw, ch, r16)
    // One small picture of all that spreads, and then one step up.
    for (let o = 0; o < all.length; o++) all[o] = haze[o]! + b4[o]! * 0.075
    addUp(all, bw, bh, b16, cw, ch, 0.06)
    addUp(hdr, W, H, all, bw, bh, 1)
    const data = new Uint8ClampedArray(W * H * 4), scale = STEPS / 8, ex = (N.exposure ?? 1) * 1.32, shut = 1 - (N.shut ?? 0)
    for (let j = 0; j < H; j++) {
        const vy = (j + 0.5) / H * 2 - 1
        for (let i = 0; i < W; i++) {
            const o = (j * W + i) * 3, q = (j * W + i) * 4, vx = (i + 0.5) / W * 2 - 1, r2 = vx * vx * 0.62 + vy * vy * 0.5, vig = (1 - 0.42 * r2 * r2 - 0.16 * r2) * ex * shut
            // Thresholds that look like grain, in place of rounding, so that a dark sky has no lines.
            const f = 52.9829189 * ((0.06711056 * i + 0.00583715 * j) % 1), th = (f - Math.floor(f)) * 64
            const l = 0.26 * hdr[o]! + 0.62 * hdr[o + 1]! + 0.12 * hdr[o + 2]!
            let peak = 0
            for (let c = 0; c < 3; c++) { const x = Math.max(0, l + (hdr[o + c]! - l) * 1.12 - 0.0012) * vig * scale; RGB[c] = x; if (x > peak) peak = x }
            const top = FILM[peak > STEPS ? STEPS : peak | 0]!, hue = peak > HUE ? Math.min(0.72, (peak - HUE) / HUE * 0.5) : 0
            for (let c = 0; c < 3; c++) {
                const x = RGB[c]!, each = FILM[x > STEPS ? STEPS : x | 0]!
                // Each color goes through the curve of the film. For a strong light, its hue stays too.
                data[q + c] = ((hue > 0 ? each + (top * Math.pow(x / peak, 1 / 2.2) - each) * hue : each) + th) >> 6
            }
            data[q + 3] = 255
        }
    }
    return data
}

/** A node that is the night at each time of the film. */
export function nightNode(state: (time: number) => Night | null): Node {
    let now = NaN, made: { time: number; pixels: { width: number; height: number; readonly data: Uint8ClampedArray } } | null = null
    const W = Math.round(FULL_W * DETAIL), H = Math.round(FULL_H * DETAIL), node = new Node()
    node.rawOps = (m, alpha, ops, blend) => {
        if (made?.time !== now) {
            let data: Uint8ClampedArray | null = null
            const time = now
            // The pixels are made when someone reads them, so a check that looks at places does not wait for them.
            made = { time, pixels: { width: W, height: H, get data() { return (data ??= paint(state(time)!, W, H)) } } }
        }
        const [a, b, c, d, e, f] = m
        ops.push({ kind: 'image', image: { src: '', width: FULL_W, height: FULL_H, pixels: made.pixels }, matrix: [a, b, c, d, e - a * FULL_W / 2 - c * FULL_H / 2, f - b * FULL_W / 2 - d * FULL_H / 2], alpha, blend: blend ?? 'normal', node })
    }
    return dynamic((t) => { now = t; return state(t) ? node : null })
}
/** Make a picture now, for a poster or a test. */
export const develops = paint
