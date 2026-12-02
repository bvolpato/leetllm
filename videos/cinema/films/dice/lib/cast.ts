// Dice and a table as a picture. Each pixel sends a ray, so an edge is exact at each size, a flat can grow and shrink
// while the film runs, and light can go out of the cut letters. The library draws solids from meshes: a mesh of a body
// whose flats move would be made again for each frame, and its edges would be as sharp as its triangles.
import { Node, rectPath } from 'vizmatic/stage'
import { far, type Field } from './letters'
import { rows, type Q, type V } from './math'

/** A word on a flat: where it is in the plane of the flat, how high its capitals are, and how bright its light is. */
export interface Cut { field: Field; ex: V; ey: V; x: number; y: number; size: number; light: number; tint?: V }
/** A line of words in the metal of the ball. `f` is the way that it looks to, `r` is to its right and `u` is up, in the body. Places are in radians. It is there up to `upto`. */
export interface Mark { field: Field; f: V; r: V; u: V; x: number; y: number; size: number; light: number; tint: V; upto: number }
export interface Die {
    marks?: Mark[]
    /** The flats: ways and distances in one row of numbers. */
    n: Float64Array
    h: Float64Array
    ball: number
    cuts: (Cut | null)[]
    at: V
    q: Q
    size: number
    /** How bright the light inside is. */
    light: number
    /** From 0, dark metal, to 1, white heat. */
    heat?: number
    /** From 0 to 1: how much ice is on it. */
    frost?: number
    /** The light of the fifty thousand small holes in the back, and how far the dust is drawn. */
    dust?: number
    /** The flat that lies on the glass, when one does. Its word is seen through the glass. */
    down?: number
    /** The color of the metal. */
    metal?: V
    /** How hot each flat is, when it was just cut. */
    hot?: ArrayLike<number>
    /** How different the small holes are, from 0, all the same, to 1, as their odds are. */
    vary?: number
    /** How much of the ball is left, for the size of its facets: all the words that have no flat share it. */
    left?: number
    alpha?: number
}
export interface Eye { eye: V; right: V; up: V; forward: V; lens: number; cx: number; cy: number }
export interface Lights {
    /** A round lamp that hangs over the table. */
    lamp?: { at: V; radius: number; color: V }
    /** A soft window: its middle, half of its sides as directions, and its color. */
    windows?: { at: V; a: V; b: V; color: V; /** The panes of it, across and up. */ panes?: [number, number] }[]
    /** The air: up, to the side, down. */
    air?: { top: V; side: V; low: V }
}
/** The table: what a ray meets at z = 0. It writes light into `out`. */
export type Ground = (x: number, y: number, dx: number, dy: number, dz: number, dist: number, out: Float64Array) => void
export interface Shot {
    eye: Eye
    lights: Lights
    dice: Die[]
    ground?: Ground | null
    /** What the dice mirror of the table, when the table is another picture. */
    mirror?: Ground | null
    /** Light through the lens: how far from z = 0 goes out of focus. 0 is sharp. */
    blur?: number
    /** Where it is sharp, as a distance from the eye. Without it, the plane z = 0 is sharp. */
    focus?: number
    exposure?: number
    detail?: number
}

export function lookAt(eye: V, target: V, lens: number, center: [number, number] = [0, 0], roll = 0): Eye {
    let fx = target[0] - eye[0], fy = target[1] - eye[1], fz = target[2] - eye[2]
    const l = Math.hypot(fx, fy, fz)
    fx /= l; fy /= l; fz /= l
    let rx = fy, ry = -fx
    const rl = Math.hypot(rx, ry) || 1
    rx /= rl; ry /= rl
    const u: V = [ry * fz, -rx * fz, rx * fy - ry * fx], r: V = [rx, ry, 0], c = Math.cos(roll), s = Math.sin(roll)
    return { eye, right: [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s], up: [u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s], forward: [fx, fy, fz], lens, cx: center[0], cy: center[1] }
}
/** The eye under the glass, that looks straight up. A point of the glass is `lens / deep` pixels for each unit. */
export const under = (x: number, y: number, deep: number, lens: number, center: [number, number] = [0, 0]): Eye => ({ eye: [x, y, -deep], right: [-1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1], lens, cx: center[0], cy: center[1] })
export function project(e: Eye, p: V): { x: number; y: number; depth: number; scale: number } | null {
    const dx = p[0] - e.eye[0], dy = p[1] - e.eye[1], dz = p[2] - e.eye[2], d = dx * e.forward[0] + dy * e.forward[1] + dz * e.forward[2]
    if (d < 0.05) return null
    const k = e.lens / d
    return { x: e.cx + (dx * e.right[0] + dy * e.right[1] + dz * e.right[2]) * k, y: e.cy - (dx * e.up[0] + dy * e.up[1] + dz * e.up[2]) * k, depth: d, scale: k }
}

// ── Small patterns ──────────────────────────────────────────────────────────

const TILE = 256, MASK = TILE - 1
const hash2 = (x: number, y: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
function tile(seed: number, cells: number): Float32Array {
    const out = new Float32Array(TILE * TILE)
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        let sum = 0, amp = 0.5, c = cells
        for (let o = 0; o < 4; o++) {
            const fx = x / TILE * c, fy = y / TILE * c, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty)
            const h = (a: number, b: number) => hash2(((a % c) + c) % c + seed * 131 + o * 977, ((b % c) + c) % c + seed * 57)
            const p = h(ix, iy) + (h(ix + 1, iy) - h(ix, iy)) * u, q = h(ix, iy + 1) + (h(ix + 1, iy + 1) - h(ix, iy + 1)) * u
            sum += (p + (q - p) * v) * amp; amp *= 0.5; c *= 2
        }
        out[y * TILE + x] = sum / 0.9375 - 0.5
    }
    return out
}
const NOISE = tile(1, 8), BUMP = tile(2, 8), GRAIN = tile(3, 64)
/** A soft pattern from -0.5 to 0.5 that repeats each unit. */
export function cloud(t: Float32Array, x: number, y: number): number {
    const fx = x * TILE, fy = y * TILE, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, x0 = ix & MASK, x1 = (ix + 1) & MASK, y0 = (iy & MASK) * TILE, y1 = ((iy + 1) & MASK) * TILE
    const a = t[y0 + x0]! + (t[y0 + x1]! - t[y0 + x0]!) * u, b = t[y1 + x0]! + (t[y1 + x1]! - t[y1 + x0]!) * u
    return a + (b - a) * v
}
export const PATTERN = { NOISE, BUMP, GRAIN }
const smooth = (a: number, b: number, x: number) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t) }

// ── One die under a ray ─────────────────────────────────────────────────────

interface Ready { die: Die; m: number[]; N: number; inv: number; r2: number; reach: number; grain: number }
function ready(die: Die): Ready {
    // The farthest corner is not known without all edges: the ball is enough, and a die with no ball gives its reach.
    let reach = die.ball
    if (die.ball > 50) { let most = 0; for (let i = 0; i < die.h.length; i++) most = Math.max(most, die.h[i]!); reach = most * 2.2 }
    reach *= die.size
    return { die, m: rows(die.q), N: die.h.length, inv: 1 / die.size, r2: reach * reach, reach, grain: grainOf(die.left ?? 0.18) }
}
/** Where a ray meets the die, or -1. The flat is in `hitFace` (the number of flats for the ball), in units of the world. */
let hitFace = -1, lx = 0, ly = 0, lz = 0, ldx = 0, ldy = 0, ldz = 0
function meet(r: Ready, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): number {
    const { die, m } = r, px = ox - die.at[0], py = oy - die.at[1], pz = oz - die.at[2]
    const b = px * dx + py * dy + pz * dz, c = px * px + py * py + pz * pz - r.r2
    if (b * b - c <= 0 || (b > 0 && c > 0)) return -1
    // To the body: the turn is undone.
    lx = (m[0]! * px + m[3]! * py + m[6]! * pz) * r.inv; ly = (m[1]! * px + m[4]! * py + m[7]! * pz) * r.inv; lz = (m[2]! * px + m[5]! * py + m[8]! * pz) * r.inv
    ldx = m[0]! * dx + m[3]! * dy + m[6]! * dz; ldy = m[1]! * dx + m[4]! * dy + m[7]! * dz; ldz = m[2]! * dx + m[5]! * dy + m[8]! * dz
    let near = 0, out = 1e9, face = -1
    if (die.ball < 50) {
        const bb = lx * ldx + ly * ldy + lz * ldz, cc = lx * lx + ly * ly + lz * lz - die.ball * die.ball, q = bb * bb - cc
        if (q <= 0) return -1
        const s = Math.sqrt(q)
        near = -bb - s; out = -bb + s; face = r.N
    }
    const n = die.n, h = die.h
    for (let i = 0, o = 0; i < r.N; i++, o += 3) {
        const dn = n[o]! * ldx + n[o + 1]! * ldy + n[o + 2]! * ldz, g = h[i]! - (n[o]! * lx + n[o + 1]! * ly + n[o + 2]! * lz)
        if (dn < -1e-9) { const t = g / dn; if (t > near) { near = t; face = i; if (near > out) return -1 } }
        else if (dn > 1e-9) { const t = g / dn; if (t < out) { out = t; if (near > out) return -1 } }
        else if (g < 0) return -1
    }
    if (face < 0 || near > out) return -1
    hitFace = face
    return near * die.size
}

/** How deep a ray goes through a die: more than 0 when it meets it, and less the farther it goes past. `grazeAt` is how far away that is. */
let grazeAt = 0
export function graze(r: Ready, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): number {
    const { die, m } = r, px = ox - die.at[0], py = oy - die.at[1], pz = oz - die.at[2]
    const ax = (m[0]! * px + m[3]! * py + m[6]! * pz) * r.inv, ay = (m[1]! * px + m[4]! * py + m[7]! * pz) * r.inv, az = (m[2]! * px + m[5]! * py + m[8]! * pz) * r.inv
    const bx = m[0]! * dx + m[3]! * dy + m[6]! * dz, by = m[1]! * dx + m[4]! * dy + m[7]! * dz, bz = m[2]! * dx + m[5]! * dy + m[8]! * dz
    let near = -1e9, out = 1e9
    const along = -(ax * bx + ay * by + az * bz)
    if (die.ball < 50) {
        const cc = ax * ax + ay * ay + az * az - die.ball * die.ball, q = along * along - cc
        if (q <= 0) { grazeAt = along * die.size; return (Math.sqrt(Math.max(0, cc + die.ball * die.ball - along * along)) - die.ball) * -2 * die.size }
        const s = Math.sqrt(q)
        near = along - s; out = along + s
    }
    const n = die.n, h = die.h
    for (let i = 0, o = 0; i < r.N; i++, o += 3) {
        const dn = n[o]! * bx + n[o + 1]! * by + n[o + 2]! * bz, g = h[i]! - (n[o]! * ax + n[o + 1]! * ay + n[o + 2]! * az)
        if (dn < -0.02) { const t = g / dn; if (t > near) near = t } else if (dn > 0.02) { const t = g / dn; if (t < out) out = t } else if (g < 0) return g * 4
    }
    // Past a body the entry has no meaning far away: it stays near the middle.
    grazeAt = Math.max(along - r.reach * r.inv, Math.min(along + r.reach * r.inv, near > -1e8 ? near : along)) * die.size
    return (out - near) * die.size
}
export const grazed = () => grazeAt
export { ready, meet, env, shade, dustAt }
export type { Ready }
export const last = { get r() { return col[0]! }, get g() { return col[1]! }, get b() { return col[2]! }, get er() { return er }, get eg() { return eg }, get eb() { return eb }, get star() { return dlight } }

// ── Light that comes from a direction ───────────────────────────────────────

let er = 0, eg = 0, eb = 0
function env(l: Lights, px: number, py: number, pz: number, rx: number, ry: number, rz: number, rough: number): void {
    const air = l.air
    er = eg = eb = 0
    if (air) {
        const up = rz > 0 ? rz : 0, dn = rz < 0 ? -rz : 0, sd = 1 - up - dn
        // A room is never one color: large soft shapes.
        const k = 0.55 + 1.9 * Math.max(-0.2, cloud(NOISE, rx * 0.16 + rz * 0.11 + 0.3, ry * 0.16 - rz * 0.07 + 0.6))
        er = (air.top[0] * up + air.low[0] * dn + air.side[0] * sd) * k; eg = (air.top[1] * up + air.low[1] * dn + air.side[1] * sd) * k; eb = (air.top[2] * up + air.low[2] * dn + air.side[2] * sd) * k
    }
    if (l.lamp) {
        const { at, radius, color } = l.lamp, dz = at[2] - pz
        if (rz * dz > 0.001) {
            const t = dz / rz, qx = px + rx * t - at[0], qy = py + ry * t - at[1], d = Math.sqrt(qx * qx + qy * qy) / radius, w = 0.12 + rough * 2.2
            const s = 1 - smooth(1 - Math.min(0.95, w), 1 + w * 1.6, d), k = s / (1 + rough * 5)
            er += color[0] * k; eg += color[1] * k; eb += color[2] * k
        }
    }
    if (l.windows) for (const win of l.windows) {
        const { at, a, b, color } = win, nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0]
        const dn = rx * nx + ry * ny + rz * nz, g = (at[0] - px) * nx + (at[1] - py) * ny + (at[2] - pz) * nz, t = g / dn
        if (!(t > 0)) continue
        const qx = px + rx * t - at[0], qy = py + ry * t - at[1], qz = pz + rz * t - at[2]
        const u = Math.abs((qx * a[0] + qy * a[1] + qz * a[2]) / (a[0] * a[0] + a[1] * a[1] + a[2] * a[2])), v = Math.abs((qx * b[0] + qy * b[1] + qz * b[2]) / (b[0] * b[0] + b[1] * b[1] + b[2] * b[2]))
        const w = 0.06 + rough * 1.1
        let s = (1 - smooth(1 - w, 1 + w, u)) * (1 - smooth(1 - w, 1 + w, v)) / (1 + rough * 1.6)
        if (win.panes && s > 0.001) {
            const fu = u * win.panes[0] / 2 + (win.panes[0] % 2) / 2, fv = v * win.panes[1] / 2 + (win.panes[1] % 2) / 2, bar = (f: number) => { const d = Math.abs(f - Math.round(f)); return smooth(0.02 - 0.0, 0.05 + w * 1.4, d) }
            s *= 0.25 + 0.75 * bar(fu) * bar(fv)
        }
        er += color[0] * s; eg += color[1] * s; eb += color[2] * s
    }
}

// ── The look of the die ─────────────────────────────────────────────────────

const METAL: V = [0.42, 0.36, 0.30], GOLD: V = [1.0, 0.70, 0.30]
const BEVEL = 0.018, WAVE = 0.085
const col = new Float64Array(3)
/** The light of the point that `meet` found at `t`. `foot` is how wide a pixel is there, in units of the world. */
function shade(r: Ready, l: Lights, ground: Ground | null | undefined, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, t: number, foot: number): void {
    const { die, m, N } = r, face = hitFace, k = t * r.inv, n = die.n, h = die.h
    const px = lx + ldx * k, py = ly + ldy * k, pz = lz + ldz * k, ivx = ldx, ivy = ldy, ivz = ldz
    // The edges are round: near one, the normal is between those of the two flats.
    let nx = 0, ny = 0, nz = 0, edge = 1e9
    if (face === N) { const q = 1 / die.ball; nx = px * q; ny = py * q; nz = pz * q } else { nx = n[face * 3]!; ny = n[face * 3 + 1]!; nz = n[face * 3 + 2]! }
    const fx = nx, fy = ny, fz = nz
    const R = Math.max(BEVEL, foot * r.inv * 0.9)
    for (let i = 0, o = 0; i < N; i++, o += 3) {
        if (i === face) continue
        const s = h[i]! - (n[o]! * px + n[o + 1]! * py + n[o + 2]! * pz)
        if (s < R * 5) { const w = Math.exp(-Math.max(0, s) / R); nx += n[o]! * w; ny += n[o + 1]! * w; nz += n[o + 2]! * w; if (s < edge) edge = s }
    }
    if (die.ball < 50 && face !== N) { const q = Math.sqrt(px * px + py * py + pz * pz), s = die.ball - q; if (s < R * 5) { const w = Math.exp(-Math.max(0, s) / R) / q; nx += px * w; ny += py * w; nz += pz * w; if (s < edge) edge = s } }
    let nl = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz)
    nx *= nl; ny *= nl; nz *= nl
    // The metal was cast and then polished by hand: it is not quite flat.
    let rough = 0.22, glint = 0, scuff = 1
    let u = 0, v = 0
    const cut = face < N ? die.cuts[face] : null
    if (face < N) {
        const ex = cut ? cut.ex : null
        if (ex) { const ey = cut!.ey; u = px * ex[0] + py * ex[1] + pz * ex[2]; v = px * ey[0] + py * ey[1] + pz * ey[2] } else { u = px * 1.3 + pz * 0.7; v = py * 1.3 - pz * 0.6 }
        const a = face * 0.371, bx = cloud(BUMP, u * 0.31 + a, v * 0.31), by = cloud(BUMP, u * 0.31 + 0.5, v * 0.31 + a + 0.3), gx = cloud(GRAIN, u * 0.9 + a, v * 0.9)
        const ax = fy * 0.3 - fz * 0.9, ay = fz * 0.4 - fx * 0.3, az = fx * 0.9 - fy * 0.4
        nx += (ax * bx + (fy * az - fz * ay) * by) * WAVE; ny += (ay * bx + (fz * ax - fx * az) * by) * WAVE; nz += (az * bx + (fx * ay - fy * ax) * by) * WAVE
        // Marks of the polishing cloth, and places that were touched.
        const line = cloud(GRAIN, u * 0.06 + v * 0.02 + a, v * 1.7 - u * 0.5), touch = cloud(NOISE, u * 0.6 + a, v * 0.6)
        rough = Math.max(0.1, 0.17 + 0.26 * (touch + 0.25) + 0.12 * gx)
        glint = gx
        scuff = 1 + 0.5 * line + 0.35 * touch
    } else if ((die.dust ?? 0) > 0) {
        // What is left of the ball: each word that is nearly impossible is one small facet with a hole.
        VARY = die.vary ?? 1
        dustAt(px / die.ball, py / die.ball, pz / die.ball, foot * r.inv / die.ball, r.grain)
        nx += dnx; ny += dny; nz += dnz
        rough = 0.3
    }
    nl = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz)
    nx *= nl; ny *= nl; nz *= nl
    // To the world.
    const wx = m[0]! * nx + m[1]! * ny + m[2]! * nz, wy = m[3]! * nx + m[4]! * ny + m[5]! * nz, wz = m[6]! * nx + m[7]! * ny + m[8]! * nz
    const Px = ox + dx * t, Py = oy + dy * t, Pz = oz + dz * t
    let facing = -(wx * dx + wy * dy + wz * dz)
    if (facing < 0.02) facing = 0.02
    const rx = dx + 2 * facing * wx, ry = dy + 2 * facing * wy, rz = dz + 2 * facing * wz
    env(l, Px, Py, Pz, rx, ry, rz, rough)
    const heat = die.heat ?? 0, metal = die.metal ?? METAL, fres = Math.pow(1 - facing, 5) * (1 - rough)
    let Fr = metal[0] + (1 - metal[0]) * fres, Fg = metal[1] + (1 - metal[1]) * fres, Fb = metal[2] + (1 - metal[2]) * fres
    const frost = (die.frost ?? 0) * smooth(0.28, 0.72, 0.5 + cloud(NOISE, u * 0.8 + px, v * 0.8 + py) + 0.35 * cloud(GRAIN, u + px, v + py) + ((die.frost ?? 0) - 0.5) * 0.8)
    let Rr = er * Fr * scuff, Rg = eg * Fg * scuff, Rb = eb * Fb * scuff
    // What the table gives back, and how near it is.
    let shut = 1
    if (ground && rz < -0.02) {
        // Facets that shine are too small to mirror a picture.
        const s = -Pz / rz, k = face === N ? 0.8 * (1 - smooth(0.02, 0.3, die.dust ?? 0)) : 0.8
        if (s > 0 && k > 0.004) { ground(Px + rx * s, Py + ry * s, rx, ry, rz, s, gout); Rr += gout[0]! * Fr * k; Rg += gout[1]! * Fg * k; Rb += gout[2]! * Fb * k }
        const low = Math.max(0, Math.min(1, Pz / (die.size * 0.5)))
        shut = wz < 0.3 ? 0.35 + 0.65 * low : 1
    }
    // The dull part of the metal, from the lamp.
    if (l.lamp) {
        const { at, color } = l.lamp, ax = at[0] - Px, ay = at[1] - Py, az = at[2] - Pz, d = Math.sqrt(ax * ax + ay * ay + az * az), c = (wx * ax + wy * ay + wz * az) / d
        if (c > 0) { const q = c * 0.14 * (1 + 2.2 * frost) * 36 / (d * d + 8); Rr += color[0] * q * (metal[0] + frost * 0.5) * 0.5; Rg += color[1] * q * (metal[1] + frost * 0.55) * 0.5; Rb += color[2] * q * (metal[2] + frost * 0.62) * 0.5 }
    }
    if (frost > 0.001) { const w = 0.55 * frost; Rr = Rr * (1 - w) + (0.1 + 0.5 * eg) * w * 0.72; Rg = Rg * (1 - w) + (0.1 + 0.5 * eg) * w * 0.9; Rb = Rb * (1 - w) + (0.1 + 0.5 * eb) * w * 1.15; const ice = Math.pow(Math.max(0, cloud(GRAIN, u * 2.3 + px * 0.7, v * 2.3 + pz * 0.9) * 2.1), 5) * 6 * frost; Rr += ice * 0.7; Rg += ice * 0.9; Rb += ice * 1.1 }
    const worn = edge < BEVEL * 1.6 ? 1 - edge / (BEVEL * 1.6) : 0
    const w0 = shut * (1 + worn * 0.9)
    col[0] = Rr * w0; col[1] = Rg * w0; col[2] = Rb * w0
    if (heat > 0.001) {
        // Hot metal gives light of its own: red first, then orange. It is darker at its rim, and a thin dark skin breaks on it.
        const skin = smooth(0.02, 0.2, cloud(NOISE, px * 0.55 + pz * 0.35 + 0.2, py * 0.55 - pz * 0.3 + 0.1) + 0.5 * cloud(BUMP, px * 0.5 - py * 0.3, pz * 0.6 + py * 0.2) + 0.12 * (1 - heat))
        const spot = heat * (1 - 0.38 * skin) * (0.62 + 0.38 * facing) * (1 + 0.15 * worn), e = Math.pow(Math.max(0, spot), 2.4)
        const keep = 1 - 0.6 * Math.min(1, heat * 1.3)
        col[0] = col[0]! * keep + 2.7 * e; col[1] = col[1]! * keep + 0.60 * e * (0.5 + spot); col[2] = col[2]! * keep + 0.07 * e * spot
    }
    if (die.hot && face < N && die.hot[face]! > 0.001) {
        const g = die.hot[face]!, e = Math.pow(g * (0.8 + 0.5 * cloud(GRAIN, u * 0.5, v * 2.1)), 1.8)
        col[0]! += 2.1 * e; col[1]! += 0.62 * e * Math.min(1.5, 0.25 + g); col[2]! += 0.13 * e * g
    }
    // The letters: holes in a thick plate, with the light of the inside behind them.
    if (cut && cut.size > 0.004 && die.light * cut.light > 0.0005) {
        const x = (u - cut.x) / cut.size, y = (v - cut.y) / cut.size
        if (Math.abs(x) < cut.field.wide / 2 + 0.9 && Math.abs(y) < 1.5) {
            const sd = far(cut.field, x, y), soft = Math.max(0.006, foot * r.inv / cut.size * 0.75), on = 1 - smooth(-soft, soft, sd), L = die.light * cut.light, tint = cut.tint ?? GOLD
            const into = ivx * fx + ivy * fy + ivz * fz
            if (on > 0.001) {
                // How far the ray gets in the hole before it meets the wall.
                const deep = Math.min(0.5, 0.1 / cut.size), g = deep / Math.max(0.15, -into), ex = cut.ex, ey = cut.ey
                const sx = (ivx * ex[0] + ivy * ex[1] + ivz * ex[2]) * g, sy = (ivx * ey[0] + ivy * ey[1] + ivz * ey[2]) * g
                const back = far(cut.field, x + sx, y + sy), seen = 1 - smooth(-0.02, 0.02 + soft, back)
                const core = 0.55 + 0.75 * Math.min(1, -Math.min(0, sd) * 6)
                const wall = 0.34 + 0.5 * Math.max(0, 1 - Math.max(0, back) * 4)
                const a = L * (seen * core * 2.6 + (1 - seen) * wall * 1.6)
                col[0] = col[0]! * (1 - on) + on * (tint[0] * a + seen * L * 0.5); col[1] = col[1]! * (1 - on) + on * (tint[1] * a + seen * L * 0.42); col[2] = col[2]! * (1 - on) + on * (tint[2] * a + seen * L * 0.25)
            }
            if (sd > -0.02) {
                // Light on the metal beside a letter, and a thin bright line where the hole was cut.
                const halo = L * (0.16 * Math.exp(-Math.max(0, sd) * 9) + 0.35 * Math.exp(-Math.abs(sd) / (0.02 + soft))) * (1 - on)
                col[0]! += tint[0] * halo * (0.4 + glint * 0.4); col[1]! += tint[1] * halo * (0.4 + glint * 0.4); col[2]! += tint[2] * halo * (0.4 + glint * 0.4)
            }
        }
    }
    if (face === N && die.marks) for (const k of die.marks) {
        if (k.light < 0.004) continue
        const qx = px / die.ball, qy = py / die.ball, qz = pz / die.ball, w = qx * k.u[0] + qy * k.u[1] + qz * k.u[2], lon = Math.atan2(qx * k.r[0] + qy * k.r[1] + qz * k.r[2], qx * k.f[0] + qy * k.f[1] + qz * k.f[2]), lat = Math.asin(Math.max(-1, Math.min(1, w)))
        const x = (lon - k.x) / k.size, y = (lat - k.y) / k.size
        if (Math.abs(x) > k.field.wide / 2 + 0.8 || Math.abs(y) > 1.4) continue
        const sd = far(k.field, x, y), soft = Math.max(0.015, foot * r.inv / k.size * 0.8), here = 1 - smooth(k.upto - 0.7, k.upto + 0.1, x), on = (1 - smooth(-soft, soft, sd)) * here, halo = 0.18 * Math.exp(-Math.max(0, sd) * 6) * here * (1 - on), hot = 1 + 2.2 * Math.exp(-Math.abs(k.upto - 0.4 - x) * 1.6), a = k.light * (on * 1.5 + halo) * hot
        col[0] = col[0]! * (1 - 0.5 * on) + k.tint[0] * a; col[1] = col[1]! * (1 - 0.5 * on) + k.tint[1] * a; col[2] = col[2]! * (1 - 0.5 * on) + k.tint[2] * a
    }
    if (face === N && (die.dust ?? 0) > 0) { const a = dlight * (die.dust ?? 0); col[0]! += a; col[1]! += a * 0.74; col[2]! += a * 0.38 }
}
const gout = new Float64Array(3)

/** The dust of the ball: cells of one size, as many as there are words left. */
let dnx = 0, dny = 0, dnz = 0, dlight = 0
export const CELLS = 50257
/** How many facets a whole ball has, when a part of it has one for each word. */
export const grainOf = (left: number) => CELLS / Math.max(0.02, left)
const PHI = (1 + Math.sqrt(5)) / 2, TAU = Math.PI * 2, LOGP = Math.log(PHI + 1), S5 = Math.sqrt(5)
const fract = (x: number) => x - Math.floor(x)
let facet = 0, VARY = 1, qx = 0, qy = 0, qz = 0
/** The nearest of n points that cover a ball evenly on a spiral (Keinert and others, 2015, in the form of Quilez). */
function spiral(x: number, y: number, z: number, n: number): number {
    const k = Math.max(2, Math.floor(Math.log(n * Math.PI * S5 * Math.max(1e-9, 1 - z * z)) / LOGP)), Fk = Math.pow(PHI, k) / S5, F0 = Math.round(Fk), F1 = Math.round(Fk * PHI)
    const ka0 = 2 * F0 / n, ka1 = 2 * F1 / n, kb0 = TAU * (fract((F0 + 1) * PHI) - (PHI - 1)), kb1 = TAU * (fract((F1 + 1) * PHI) - (PHI - 1)), det = 1 / (ka1 * kb0 - ka0 * kb1)
    const vx = Math.atan2(y, x), vy = z - 1 + 1 / n, c0 = Math.floor((ka1 * vx + kb1 * vy) * det), c1 = Math.floor((-ka0 * vx - kb0 * vy) * det)
    let best = 9
    for (let s = 0; s < 4; s++) {
        const i = Math.max(0, Math.min(n - 1, F0 * ((s & 1) + c0) + F1 * ((s >> 1) + c1))), phi = TAU * fract(i * PHI), ct = 1 - (2 * i + 1) / n, st = Math.sqrt(Math.max(0, 1 - ct * ct)), ax = Math.cos(phi) * st, ay = Math.sin(phi) * st, d = (ax - x) * (ax - x) + (ay - y) * (ay - y) + (ct - z) * (ct - z)
        if (d < best) { best = d; facet = i; qx = ax - x; qy = ay - y; qz = ct - z }
    }
    return Math.sqrt(best)
}
function dustAt(x: number, y: number, z: number, foot: number, count: number): void {
    // The two ends of the spiral are under the flats of No and Yes.
    const n = Math.round(count), d = spiral(y, z, x, n), a = Math.sqrt(4 * Math.PI / n), i = facet | 0
    // A flat little facet: its normal does not change inside it. Far away it is as rough as many facets are.
    const fine = Math.min(1, a / Math.max(1e-6, foot * 1.5)), wild = 0.22 * (1 - fine) + 0.05
    dnx = qz * fine + (hash2(i, 31) - 0.5) * wild; dny = qx * fine + (hash2(i, 97) - 0.5) * wild; dnz = qy * fine + (hash2(i, 53) - 0.5) * wild
    // A hole in the middle of each facet, brighter for a likelier word.
    const p = Math.pow(hash2(i, 29), 7), w = 0.2 * a, soft = Math.max(0.05 * a, foot * 0.8)
    dlight = (0.62 * (1 - VARY) + (0.22 + 3.6 * p) * VARY) * (1 - smooth(w - soft, w + soft, d)) * Math.min(1, 0.25 + fine) * (w / Math.max(w, soft * 0.8))
}

// ── The picture ─────────────────────────────────────────────────────────────

let F0 = new Float32Array(0), COC = new Float32Array(0), ID = new Int32Array(0), F1 = new Float32Array(0)
// The places of the table are close to each other in the dark, where an eye sees small steps.
const SCREEN = Float32Array.from({ length: 4097 }, (_, i) => { const x = (i / 4096) ** 2 * 6, y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); return Math.pow(Math.min(1, y), 1 / 2.2) * 255 })

/** A 4K master needs more pixels, as for the solids of the library: SOLID_DETAIL=1.7. A draft can do with SOLID_DETAIL=0.6. */
export const DETAIL = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['SOLID_DETAIL'] ?? 1)
/** What is far out of focus needs fewer pixels, and its blur is smoother with fewer. */
function detailOf(shot: Shot): number {
    const own = (shot.detail ?? 1) * DETAIL, blur = shot.blur ?? 0
    if (blur === 0 || shot.ground) return own
    const f = shot.focus ?? Math.abs(shot.eye.eye[2])
    let least = Infinity
    for (const die of shot.dice) {
        const p = project(shot.eye, die.at)
        if (!p) continue
        const reach = ready(die).reach * 0.8, a = p.depth - reach, b = p.depth + reach
        const c = a < f && b > f ? 0 : Math.min(Math.abs(a - f) / Math.max(0.1, a), Math.abs(b - f) / b) * blur * shot.eye.lens / f
        least = Math.min(least, c)
    }
    return least > 15 ? own * 0.36 : least > 8 ? own * 0.52 : least > 4 ? own * 0.75 : own
}
export interface Picture { x: number; y: number; w: number; h: number; width: number; height: number; data: Uint8ClampedArray }
export function paint(shot: Shot, width: number, height: number): Picture | null {
    const detail = detailOf(shot), { eye: e, lights } = shot, list = shot.dice.map(ready), { ground } = shot, mirror = shot.mirror ?? ground
    // Only where something is.
    let x0 = -width / 2, x1 = width / 2, y0 = -height / 2, y1 = height / 2
    if (!ground) {
        x0 = y0 = Infinity; x1 = y1 = -Infinity
        for (const r of list) {
            const p = project(e, r.die.at)
            if (!p) continue
            const q = r.reach * p.scale / Math.sqrt(Math.max(0.05, 1 - (r.reach / p.depth) ** 2)) + (shot.blur ?? 0) * e.lens * 0.1 + 24
            x0 = Math.min(x0, p.x - q); x1 = Math.max(x1, p.x + q); y0 = Math.min(y0, p.y - q); y1 = Math.max(y1, p.y + q)
        }
        x0 = Math.max(-width / 2, Math.floor(x0)); x1 = Math.min(width / 2, Math.ceil(x1)); y0 = Math.max(-height / 2, Math.floor(y0)); y1 = Math.min(height / 2, Math.ceil(y1))
        if (!(x1 > x0 + 1) || !(y1 > y0 + 1)) return null
    }
    const w = Math.round((x1 - x0) * detail), h = Math.round((y1 - y0) * detail), size = w * h
    if (F0.length < size * 4) { F0 = new Float32Array(size * 4); F1 = new Float32Array(size * 4); COC = new Float32Array(size); ID = new Int32Array(size) }
    const f = F0.fill(0, 0, size * 4), coc = COC.fill(0, 0, size), id = ID.fill(0, 0, size), blur = shot.blur ?? 0
    const [ex, ey, ez] = e.eye, eyeFar = Math.abs(ez)
    // The eye can be inside the circle of a die: the test of the ball takes care of it.
    let sr = 0, sg = 0, sb = 0, sa = 0, sid = 0, sdepth = 0
    const boxes = list.map((r) => { const p = project(e, r.die.at); if (!p || p.depth < r.reach * 1.2) return [-1e9, -1e9, 1e9, 1e9]; const q = r.reach * p.scale / Math.sqrt(Math.max(0.02, 1 - (r.reach / p.depth) ** 2)) * 1.25 + 3; return [p.x - q, p.y - q, p.x + q, p.y + q] })
    const sample = (px: number, py: number) => {
        const a = (px - e.cx) / e.lens, b = -(py - e.cy) / e.lens
        let dx = e.forward[0] + e.right[0] * a + e.up[0] * b, dy = e.forward[1] + e.right[1] * a + e.up[1] * b, dz = e.forward[2] + e.right[2] * a + e.up[2] * b
        const dl = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz)
        dx *= dl; dy *= dl; dz *= dl
        let best = 1e9, which = -1
        for (let i = 0; i < list.length; i++) { const q = boxes[i]!; if (px < q[0]! || px > q[2]! || py < q[1]! || py > q[3]!) continue; const t = meet(list[i]!, ex, ey, ez, dx, dy, dz); if (t > 0 && t < best) { best = t; which = i } }
        sid = 0; sa = 0; sr = sg = sb = 0
        const t0 = ground && dz !== 0 ? -ez / dz : -1
        if (which >= 0 && !(t0 > 0 && t0 < best - 1e-6 && ez * dz < 0 && ez > 0)) {
            const r = list[which]!
            meet(r, ex, ey, ez, dx, dy, dz)
            sid = 1 + which * 64 + hitFace
            shade(r, lights, mirror, ex, ey, ez, dx, dy, dz, best, best / (e.lens * detail))
            const alpha = r.die.alpha ?? 1
            sr = col[0]!; sg = col[1]!; sb = col[2]!; sa = alpha
            if (alpha < 1 && ground && t0 > 0) { ground(ex + dx * t0, ey + dy * t0, dx, dy, dz, t0, gout); sr = sr * alpha + gout[0]! * (1 - alpha); sg = sg * alpha + gout[1]! * (1 - alpha); sb = sb * alpha + gout[2]! * (1 - alpha); sa = 1 }
            sdepth = best * dl
        } else if (t0 > 0) {
            ground!(ex + dx * t0, ey + dy * t0, dx, dy, dz, t0, gout)
            sr = gout[0]!; sg = gout[1]!; sb = gout[2]!; sa = 1
            sdepth = t0 * dl
        }
    }
    const radius = (depth: number) => blur === 0 ? 0 : Math.abs(depth - (shot.focus ?? eyeFar)) / depth * blur * e.lens * detail / (shot.focus ?? eyeFar)
    let most = 0
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
        sample(x0 + (x + 0.5) / detail, y0 + (y + 0.5) / detail)
        if (sa <= 0) continue
        f[o * 4] = sr * sa; f[o * 4 + 1] = sg * sa; f[o * 4 + 2] = sb * sa; f[o * 4 + 3] = sa
        id[o] = sid
        const c = radius(sdepth)
        coc[o] = c
        if (sid > 0 && c > most) most = c
    }
    // More samples where two things meet.
    const S = [[-0.375, -0.125], [0.125, -0.375], [0.375, 0.125], [-0.125, 0.375], [-0.3, 0.3], [0.3, -0.3], [0.02, 0.02], [-0.02, -0.4]]
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
        const me = id[o]!
        if (!((x > 0 && id[o - 1] !== me) || (x + 1 < w && id[o + 1] !== me) || (y > 0 && id[o - w] !== me) || (y + 1 < h && id[o + w] !== me))) continue
        let r = 0, g = 0, b = 0, a = 0, depth = 0, seen = 0
        for (const [qx, qy] of S) { sample(x0 + (x + 0.5 + qx!) / detail, y0 + (y + 0.5 + qy!) / detail); r += sr * sa; g += sg * sa; b += sb * sa; a += sa; if (sa > 0) { depth += sdepth; seen++ } }
        f[o * 4] = r / 8; f[o * 4 + 1] = g / 8; f[o * 4 + 2] = b / 8; f[o * 4 + 3] = a / 8
        if (seen) coc[o] = radius(depth / seen)
    }
    const g = blur > 0 && most > 0.6 ? lensBlur(f, coc, id, w, h, most, !!ground) : f
    const data = new Uint8ClampedArray(size * 4), gain = (shot.exposure ?? 1) / 6
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
        const a = g[o * 4 + 3]!
        if (a <= 0.002) continue
        const k = gain / a, t = (((x * 7 + y * 11) % 16 * 4 + ((x * 5 + y * 3) % 4)) & 63) / 64 - 0.5
        for (let c = 0; c < 3; c++) data[o * 4 + c] = SCREEN[Math.min(4096, Math.sqrt(Math.max(0, g[o * 4 + c]! * k)) * 4096) | 0]! + t
        data[o * 4 + 3] = Math.min(255, a * 255)
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, width: w, height: h, data }
}

/** What is not in focus is spread over a disc. Each place takes from its neighbors those whose disc reaches it. */
function lensBlur(f: Float32Array, coc: Float32Array, id: Int32Array, w: number, h: number, most: number, full: boolean): Float32Array {
    const out = F1, T = 16, tw = Math.ceil(w / T), th = Math.ceil(h / T), tiles = new Float32Array(tw * th), wide = new Float32Array(tw * th)
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) { if (!full && id[o] === 0) continue; const k = ((y / T) | 0) * tw + ((x / T) | 0); if (coc[o]! > tiles[k]!) tiles[k] = coc[o]! }
    const ring = Math.ceil(most / T) + 1
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { let m = 0; for (let j = Math.max(0, y - ring); j <= Math.min(th - 1, y + ring); j++) for (let i = Math.max(0, x - ring); i <= Math.min(tw - 1, x + ring); i++) { const d = (Math.max(Math.abs(i - x), Math.abs(j - y)) - 1) * T, c = tiles[j * tw + i]!; if (c > d && c > m) m = c } wide[y * tw + x] = m }
    const TAPS = most > 9 ? 56 : 36, tx = new Float32Array(TAPS), ty = new Float32Array(TAPS)
    for (let k = 0; k < TAPS; k++) { const r = Math.sqrt((k + 0.5) / TAPS), a = k * 2.399963; tx[k] = Math.cos(a) * r; ty[k] = Math.sin(a) * r }
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
        const R = wide[((y / T) | 0) * tw + ((x / T) | 0)]!, q = o * 4
        if (R < 0.6) { out[q] = f[q]!; out[q + 1] = f[q + 1]!; out[q + 2] = f[q + 2]!; out[q + 3] = f[q + 3]!; continue }
        // A turn of the taps for each pixel, and a mean afterwards, hides the pattern of the taps.
        const turn = ((x & 3) * 4 + (y & 3)) / 16 * 2.399963 * 2, c = Math.cos(turn), s = Math.sin(turn), own = coc[o]!, here = id[o] !== 0 || full
        let r = f[q]!, g = f[q + 1]!, b = f[q + 2]!, a = f[q + 3]!, sum = 1
        const first = 1 / Math.max(1, here ? own * own : R * R)
        r *= first; g *= first; b *= first; a *= first; sum = first
        for (let k = 0; k < TAPS; k++) {
            const px = Math.round(x + (tx[k]! * c - ty[k]! * s) * R), py = Math.round(y + (tx[k]! * s + ty[k]! * c) * R)
            if (px < 0 || py < 0 || px >= w || py >= h) continue
            const at = py * w + px, d = Math.hypot(tx[k]!, ty[k]!) * R, there = id[at] !== 0 || full, cc = there ? coc[at]! : here ? own : R
            // An empty place counts as far as the disc of this one reaches.
            const reach = there ? cc : here ? Math.max(own, 0.5 * R) : R
            const weight = smooth(d - 1, d + 1, reach) / Math.max(1, reach * reach)
            if (weight <= 0) continue
            const p = at * 4
            r += f[p]! * weight; g += f[p + 1]! * weight; b += f[p + 2]! * weight; a += f[p + 3]! * weight; sum += weight
        }
        const k = 1 / sum
        out[q] = r * k; out[q + 1] = g * k; out[q + 2] = b * k; out[q + 3] = a * k
    }
    // A small mean, where it is blurred.
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
        const R = wide[((y / T) | 0) * tw + ((x / T) | 0)]!, q = o * 4
        if (R < 1.5) { f[q] = out[q]!; f[q + 1] = out[q + 1]!; f[q + 2] = out[q + 2]!; f[q + 3] = out[q + 3]!; continue }
        const span = (coc[o]! > 1.5 || id[o] === 0) ? 1 : 0
        let r = 0, g = 0, b = 0, a = 0, c = 0
        for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) { const px = x + i, py = y + j; if (px < 0 || py < 0 || px >= w || py >= h) continue; const p = (py * w + px) * 4; r += out[p]!; g += out[p + 1]!; b += out[p + 2]!; a += out[p + 3]!; c++ }
        f[q] = r / c; f[q + 1] = g / c; f[q + 2] = b / c; f[q + 3] = a / c
    }
    return f
}

/** A picture of dice on the stage, for one moment. Two nodes of one moment and one name share their pixels. */
export function cast(name: string, t: number, shot: Shot, width = 1940, height = 1092): Node {
    const node = new Node(rectPath(-width / 2, -height / 2, width, height)), box = frameOf(shot, width, height)
    // The place must be known before the pixels are. The pixels are made when a painter reads them.
    node.rawOps = function (this: Node, matrix, alpha, ops, blend) {
        if (!box) return
        const detail = detailOf(shot)
        let data: Uint8ClampedArray | null = null
        const pixels = {
            width: Math.round(box.w * detail), height: Math.round(box.h * detail),
            get data() {
                if (!data) {
                    const old = kept.get(name)
                    data = old && old.t === t ? old.data : paint(shot, width, height)!.data
                    kept.set(name, { t, data })
                }
                return data
            },
        }
        const [a, b, c, d, e, f] = matrix
        ops.push({ kind: 'image', image: { src: '', width: box.w, height: box.h, pixels }, matrix: [a, b, c, d, e + a * box.x + c * box.y, f + b * box.x + d * box.y], alpha, blend: this.get('blend') !== 'normal' ? this.get('blend') : (blend ?? 'normal'), node: this })
    } as Node['rawOps']
    return node
}
const kept = new Map<string, { t: number; data: Uint8ClampedArray }>()
function frameOf(shot: Shot, width: number, height: number): { x: number; y: number; w: number; h: number } | null {
    if (shot.ground) return { x: -width / 2, y: -height / 2, w: width, h: height }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    for (const die of shot.dice) {
        const r = ready(die), p = project(shot.eye, die.at)
        if (!p) continue
        const q = r.reach * p.scale / Math.sqrt(Math.max(0.05, 1 - (r.reach / p.depth) ** 2)) + (shot.blur ?? 0) * shot.eye.lens * 0.1 + 24
        x0 = Math.min(x0, p.x - q); x1 = Math.max(x1, p.x + q); y0 = Math.min(y0, p.y - q); y1 = Math.max(y1, p.y + q)
    }
    x0 = Math.max(-width / 2, Math.floor(x0)); x1 = Math.min(width / 2, Math.ceil(x1)); y0 = Math.max(-height / 2, Math.floor(y0)); y1 = Math.min(height / 2, Math.ceil(y1))
    return x1 > x0 + 1 && y1 > y0 + 1 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null
}
