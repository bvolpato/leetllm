// The stones: where they stand, and their meshes. A stone is a rounded block with the relief of weathered rock.
import type { Vec3 } from '../../../kit'
import { clamp, fbm3, hash, smooth } from './noise'

export const WORDS = ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired', '.'] as const
export const IT = 8, LAST = 11, END = 12, ANIMAL = 1, STREET = 6
export const RING = 7.6
const STEP = 230 / 11 * Math.PI / 180, FIRST = -73 * Math.PI / 180
/** The angle of a stone, clockwise from the far side (+y), as someone in the middle reads the sentence from left to right. */
export const angleOf = (k: number): number => (k === IT ? 0 : FIRST + STEP * (k < IT ? k : k - 1))

export interface Stone {
    readonly k: number
    readonly at: Vec3
    /** To the right and to the back of someone who looks at the front. */
    readonly ax: readonly [number, number]
    readonly ay: readonly [number, number]
    /** Half of the width, half of the depth, and the height. */
    readonly w: number
    readonly d: number
    readonly h: number
    /** Where the letters are: the height of their middle over the ground. */
    readonly face: number
    readonly seed: number
    readonly lintel: boolean
}
const TALL: Record<number, number> = { 0: 3.5, 1: 3.55, 2: 2.75, 3: 3.15, 4: 2.9, 5: 3.5, 6: 3.5, 7: 3.0, 9: 2.8, 10: 3.2, 11: 2.95 }
export const STONES: readonly Stone[] = [
    ...WORDS.map((_, k): Stone => {
        const a = angleOf(k), s = Math.sin(a), c = Math.cos(a)
        if (k === IT) return { k, at: [0, 0, 0], ax: [1, 0], ay: [0, 1], w: 1.28, d: 0.9, h: 1.86, face: 1.0, seed: 81, lintel: false }
        const end = k === END
        return { k, at: [s * RING, c * RING, 0], ax: [c, -s], ay: [s, c], w: end ? 0.62 : 0.98 + 0.1 * hash(k + 3), d: end ? 0.5 : 0.44 + 0.1 * hash(k + 9), h: end ? 0.86 : TALL[k]!, face: end ? 0.45 : 1.75, seed: k * 13 + 5, lintel: false }
    }),
    ...[0.5, 5.5].map((j, i): Stone => {
        const a = FIRST + STEP * j, s = Math.sin(a), c = Math.cos(a)
        return { k: 13 + i, at: [s * RING, c * RING, 3.4], ax: [c, -s], ay: [s, c], w: RING * Math.sin(STEP / 2) + 1.02, d: 0.62, h: 0.82, face: 0, seed: 211 + i * 17, lintel: true }
    }),
]

export interface Mesh { readonly p: Float32Array; readonly n: Float32Array; readonly i: Int32Array }

/** A block with round edges and relief, in the frame of its stone: x to the right, y to the back, z up. */
function block(stone: Stone, coarse = false, tiny = false): Mesh {
    const { w, d, h, seed, lintel, k } = stone, smoothStone = k === IT, low = k === END
    const p: number[] = [], index: number[] = [], half = h / 2 + (lintel ? 0 : low ? 0.3 : 0.55), mid = lintel ? h / 2 : h / 2 - (low ? 0.3 : 0.55), power = low ? 2.6 : smoothStone ? 2.75 : lintel ? 5 : 5.5
    const place = (x: number, y: number, z: number): Vec3 => {
        // From a box to a block with round edges.
        const s = Math.pow(Math.pow(Math.abs(x / w), power) + Math.pow(Math.abs(y / d), power) + Math.pow(Math.abs(z / half), power), -1 / power)
        let X = x * s, Y = y * s, Z = z * s + mid
        const u = clamp(Z / h)
        if (!lintel && !low) {
            const taper = smoothStone ? 0.05 : 0.1 + 0.1 * hash(seed + 1), side = (hash(seed + 2) - 0.5) * 0.16
            X *= 1.03 - taper * u * u
            Y *= 1.06 - taper * 1.2 * u
            // The top is not level.
            Z += (X / w) * (smoothStone ? -0.16 : side) * u * u * 1.6
            if (smoothStone) X += 0.1 * u * u * w
            X += (hash(seed + 4) - 0.5) * 0.14 * u
        }
        const l = Math.hypot(X / w, Y / d, (Z - mid) / half) || 1, nx = X / w / l, ny = Y / d / l, nz = (Z - mid) / half / l, nn = Math.hypot(nx / w, ny / d, nz / half) || 1
        const face = smooth((-Y / d - 0.5) * 3) * (lintel ? 0.3 : 1), calm = smoothStone ? 0.5 : 1
        const big = (fbm3(X * 0.75 + seed, Y * 0.75, Z * 0.75, 3, seed) - 0.5) * 0.34 * calm, small = (fbm3(X * 3.1 + seed, Y * 3.1, Z * 3.1, 3, seed + 3) - 0.5) * 0.12 * calm
        const push = (big * (1 - 0.62 * face) + small * (1 - 0.55 * face))
        return [X + nx / w / nn * push, Y + ny / d / nn * push, Z + nz / half / nn * push]
    }
    const grid = (nu: number, nv: number, f: (u: number, v: number) => Vec3) => {
        const base = p.length / 3
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu * 2 - 1, j / nv * 2 - 1))
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i; index.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1) }
    }
    const tall = tiny ? (lintel ? 1 : low ? 4 : smoothStone ? 7 : 4) : coarse ? (lintel ? 2 : low ? 5 : smoothStone ? 12 : 8) : lintel ? 8 : low ? 14 : smoothStone ? 56 : 34, wide = tiny ? (lintel ? 5 : low ? 4 : smoothStone ? 7 : 3) : coarse ? (lintel ? 8 : low ? 5 : smoothStone ? 12 : 5) : lintel ? 34 : low ? 14 : smoothStone ? 56 : 20, deep = tiny ? (smoothStone ? 4 : 2) : coarse ? (smoothStone ? 6 : 3) : lintel ? 10 : smoothStone ? 24 : 9
    grid(wide, tall, (u, v) => place(u * w, -d, v * half))
    grid(wide, tall, (u, v) => place(-u * w, d, v * half))
    grid(deep, tall, (u, v) => place(w, u * d, v * half))
    grid(deep, tall, (u, v) => place(-w, -u * d, v * half))
    grid(wide, deep, (u, v) => place(u * w, v * d, half))
    if (lintel) grid(wide, deep, (u, v) => place(u * w, -v * d, -half))
    // Normals: points at one place share theirs.
    const n = new Float32Array(p.length), key = new Map<string, number>(), same = new Int32Array(p.length / 3)
    for (let v = 0; v < same.length; v++) { const name = `${Math.round(p[v * 3]! * 2000)},${Math.round(p[v * 3 + 1]! * 2000)},${Math.round(p[v * 3 + 2]! * 2000)}`; const at = key.get(name); if (at === undefined) { key.set(name, v); same[v] = v } else same[v] = at }
    for (let t = 0; t < index.length; t += 3) {
        const [a, b, c] = [index[t]!, index[t + 1]!, index[t + 2]!], at = (v: number): Vec3 => [p[v * 3]!, p[v * 3 + 1]!, p[v * 3 + 2]!], A = at(a), B = at(b), C = at(c)
        const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], x = e[1]! * f[2]! - e[2]! * f[1]!, y = e[2]! * f[0]! - e[0]! * f[2]!, z = e[0]! * f[1]! - e[1]! * f[0]!
        for (const v of [a, b, c]) { const s = same[v]! * 3; n[s]! += x; n[s + 1]! += y; n[s + 2]! += z }
    }
    for (let v = 0; v < same.length; v++) {
        const s = same[v]! * 3, l = Math.hypot(n[s]!, n[s + 1]!, n[s + 2]!) || 1
        if (same[v] === v) { n[s]! /= l; n[s + 1]! /= l; n[s + 2]! /= l }
    }
    for (let v = 0; v < same.length; v++) { const s = same[v]! * 3; n[v * 3] = n[s]!; n[v * 3 + 1] = n[s + 1]!; n[v * 3 + 2] = n[s + 2]! }
    return { p: Float32Array.from(p), n, i: Int32Array.from(index) }
}

/** The mesh of a stone with few triangles, for a circle that is far away. */
export const coarseMesh = (stone: Stone): Mesh => block(stone, true)
/** The mesh of a stone that is a few pixels high. */
export const tinyMesh = (stone: Stone): Mesh => block(stone, true, true)
/** The mesh of a stone where it stands. */
export function meshOf(stone: Stone): Mesh {
    const m = block(stone), p = new Float32Array(m.p.length), n = new Float32Array(m.n.length), { at, ax, ay } = stone
    for (let v = 0; v < p.length; v += 3) {
        const x = m.p[v]!, y = m.p[v + 1]!
        p[v] = at[0] + ax[0] * x + ay[0] * y; p[v + 1] = at[1] + ax[1] * x + ay[1] * y; p[v + 2] = at[2] + m.p[v + 2]!
        const a = m.n[v]!, b = m.n[v + 1]!
        n[v] = ax[0] * a + ay[0] * b; n[v + 1] = ax[1] * a + ay[1] * b; n[v + 2] = m.n[v + 2]!
    }
    return { p, n, i: m.i }
}
const FN = 48
const fronts = new Map<number, Float32Array>()
/** How far the front of a stone is from its middle at each place: the skin of its mesh. */
function front(k: number): Float32Array {
    let g = fronts.get(k)
    if (g) return g
    const st = STONES[k]!, m = block(st)
    g = new Float32Array(FN * FN).fill(NaN)
    for (let t = 0; t < m.i.length; t += 3) {
        const [a, b, c] = [m.i[t]! * 3, m.i[t + 1]! * 3, m.i[t + 2]! * 3], px = (o: number) => (m.p[o]! / (st.w * 1.1) + 1) / 2 * FN - 0.5, pz = (o: number) => m.p[o + 2]! / st.h * FN - 0.5
        const ax = px(a), az = pz(a), bx = px(b), bz = pz(b), cx = px(c), cz = pz(c), area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax)
        if (area <= 1e-9) continue
        for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz))); j <= Math.min(FN - 1, Math.floor(Math.max(az, bz, cz))); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); i <= Math.min(FN - 1, Math.floor(Math.max(ax, bx, cx))); i++) {
            const u = ((bx - i) * (cz - j) - (bz - j) * (cx - i)) / area, v = ((cx - i) * (az - j) - (cz - j) * (ax - i)) / area, w = 1 - u - v
            if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue
            const y = m.p[a + 1]! * u + m.p[b + 1]! * v + m.p[c + 1]! * w, o = j * FN + i
            if (Number.isNaN(g[o]!) || y < g[o]!) g[o] = y
        }
    }
    for (let o = 0; o < g.length; o++) if (Number.isNaN(g[o]!)) g[o] = -st.d * 0.5
    fronts.set(k, g)
    return g
}
/** A place on the front of a stone: x to the right and z over the ground, and how far in front of it. */
export function onFace(k: number, x: number, z: number, off = 0.06): Vec3 {
    const s = STONES[k]!, g = front(k), u = clamp((x / (s.w * 1.1) + 1) / 2 * FN - 0.5, 0, FN - 1.01), v = clamp(z / s.h * FN - 0.5, 0, FN - 1.01), i = u | 0, j = v | 0, fx = u - i, fz = v - j, o = j * FN + i
    const y = (g[o]! * (1 - fx) + g[o + 1]! * fx) * (1 - fz) + (g[o + FN]! * (1 - fx) + g[o + FN + 1]! * fx) * fz - off
    return [s.at[0] + s.ax[0] * x + s.ay[0] * y, s.at[1] + s.ax[1] * x + s.ay[1] * y, s.at[2] + z]
}
