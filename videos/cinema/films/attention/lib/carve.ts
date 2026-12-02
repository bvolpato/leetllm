// Letters that are cut in stone: the outline of a word as a field of distances, in meters.
import { text } from 'vizmatic/stage'
import { FONT, glyphs, type FontFamily } from '../../../kit'
import { hash } from './noise'

/** How far each place is from the edge of the letters, in meters. Less than 0 is inside. */
export interface Carving {
    readonly word: string
    readonly d: Float32Array
    readonly w: number
    readonly h: number
    /** Texels for each meter. The middle of the field is the middle of the word, at half of the height of an x. */
    readonly per: number
    /** The letters, as a box in meters around that middle. */
    readonly box: readonly [number, number, number, number]
    /** The dot of the i, if the word has one: where it is, and its radius. */
    readonly dot: readonly [number, number, number] | null
    /** Places inside of the letters, to sit on. */
    readonly seats: readonly (readonly [number, number])[]
}

interface Ring { p: ArrayLike<number> }
function flat(ring: Ring, scale: number): [number, number][] {
    const p = ring.p, out: [number, number][] = [[p[0]! * scale, -p[1]! * scale]]
    for (let o = 0; o + 7 < p.length; o += 6) for (let k = 1; k <= 8; k++) {
        const t = k / 8, q = 1 - t, a = q * q * q, b = 3 * q * q * t, c = 3 * q * t * t, d = t * t * t
        out.push([(a * p[o]! + b * p[o + 2]! + c * p[o + 4]! + d * p[o + 6]!) * scale, -(a * p[o + 1]! + b * p[o + 3]! + c * p[o + 5]! + d * p[o + 7]!) * scale])
    }
    return out
}

/** The squared distance of each cell to the nearest cell that is 0 (Felzenszwalb and Huttenlocher). */
function transform(f: Float32Array, w: number, h: number): void {
    const n = Math.max(w, h), d = new Float32Array(n), g = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1)
    const line = (count: number, read: (q: number) => number, write: (q: number, x: number) => void) => {
        for (let q = 0; q < count; q++) g[q] = read(q)
        let k = 0
        v[0] = 0; z[0] = -1e20; z[1] = 1e20
        for (let q = 1; q < count; q++) {
            let s = ((g[q]! + q * q) - (g[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!)
            while (s <= z[k]!) { k--; s = ((g[q]! + q * q) - (g[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!) }
            v[++k] = q; z[k] = s; z[k + 1] = 1e20
        }
        k = 0
        for (let q = 0; q < count; q++) { while (z[k + 1]! < q) k++; d[q] = (q - v[k]!) * (q - v[k]!) + g[v[k]!]! }
        for (let q = 0; q < count; q++) write(q, d[q]!)
    }
    for (let x = 0; x < w; x++) line(h, (q) => f[q * w + x]!, (q, value) => { f[q * w + x] = value })
    for (let y = 0; y < h; y++) line(w, (q) => f[y * w + q]!, (q, value) => { f[y * w + q] = value })
}

let metric: { scale: number; base: number; x: number } | null = null
/** A font pixel in meters when the letters have this em, the baseline, and the height of an x. */
function measure(): { base: number; x: number } {
    if (!metric) {
        const ring = glyphs(text('x', { size: 400, font: FONT.heart as FontFamily }))[0]!.path as unknown as Ring[]
        const ys = ring.flatMap((r) => flat(r, 1).map(([, y]) => y))
        metric = { scale: 1, base: Math.min(...ys), x: Math.max(...ys) - Math.min(...ys) }
    }
    return metric
}

/**
 * Cut a word. `em` is the size of the letters in meters, or less when the word would be wider than `most`. `fat` makes
 * the strokes wider, so that a thin stroke shows from far.
 */
export function carve(word: string, em: number, most: number, fat = 0.006, per = 220): Carving {
    const { base, x } = measure(), paths = glyphs(text(word, { size: 400, font: FONT.heart as FontFamily, tracking: 0.02 })).flatMap((g) => (g.path as unknown as Ring[]).map((ring) => flat(ring, 1)))
    const xs = paths.flatMap((ring) => ring.map((q) => q[0])), wide = Math.max(...xs) - Math.min(...xs), cx = (Math.max(...xs) + Math.min(...xs)) / 2
    const ys = paths.flatMap((ring) => ring.map((q) => q[1])), tall = Math.max(...ys) - Math.min(...ys)
    // A full stop has its own middle.
    const k = Math.min(em / 400, most / wide), cy = tall < x * 0.6 ? Math.min(...ys) + tall / 2 : base + x / 2
    const rings = paths.map((ring) => ring.map(([a, b]) => [(a - cx) * k, (b - cy) * k] as [number, number]))
    const all = rings.flat(), x0 = Math.min(...all.map((q) => q[0])), x1 = Math.max(...all.map((q) => q[0])), y0 = Math.min(...all.map((q) => q[1])), y1 = Math.max(...all.map((q) => q[1]))
    const margin = 0.22, half = [Math.max(-x0, x1) + margin, Math.max(-y0, y1) + margin], w = Math.ceil(half[0]! * 2 * per), h = Math.ceil(half[1]! * 2 * per), S = 3, W = w * S, H = h * S
    const inside = new Uint8Array(W * H)
    for (let row = 0; row < H; row++) {
        const y = ((row + 0.5) / H - 0.5) * 2 * h / 2 / per, hits: [number, number][] = []
        for (const ring of rings) for (let i = 0; i < ring.length; i++) {
            const a = ring[i]!, b = ring[(i + 1) % ring.length]!
            if ((a[1] <= y) === (b[1] <= y)) continue
            hits.push([a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1])
        }
        hits.sort((a, b) => a[0] - b[0])
        let turns = 0
        for (let i = 0; i + 1 < hits.length; i++) {
            turns += hits[i]![1]
            if (turns === 0) continue
            const from = Math.max(0, Math.ceil((hits[i]![0] * per + w / 2) * S - 0.5)), to = Math.min(W - 1, Math.floor((hits[i + 1]![0] * per + w / 2) * S - 0.5))
            for (let c = from; c <= to; c++) inside[row * W + c] = 1
        }
    }
    const out = Float32Array.from(inside, (v) => (v ? 0 : 1e12)), inn = Float32Array.from(inside, (v) => (v ? 1e12 : 0))
    transform(out, W, H); transform(inn, W, H)
    const d = new Float32Array(w * h), seats: [number, number][] = []
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const o = (j * S + 1) * W + i * S + 1
        d[j * w + i] = (Math.sqrt(out[o]!) - Math.sqrt(inn[o]!)) / (per * S) - fat
        if (inside[o] && hash(i * 7.13 + j * 91.7) < 0.35) seats.push([(i + 0.5 - w / 2) / per, (j + 0.5 - h / 2) / per])
    }
    const tops = rings.map((ring) => ({ lo: Math.min(...ring.map((q) => q[1])), hi: Math.max(...ring.map((q) => q[1])), l: Math.min(...ring.map((q) => q[0])), r: Math.max(...ring.map((q) => q[0])) }))
    const high = tops.filter((r) => r.lo > x * k * 0.55).sort((a, b) => b.lo - a.lo)[0]
    return { word, d, w, h, per, box: [x0, y0, x1, y1], dot: high ? [(high.l + high.r) / 2, (high.lo + high.hi) / 2, (high.r - high.l) / 2 + fat] : null, seats }
}

/** The distance at a place, in meters. Far outside of the field, it is a large number. */
export function distance(c: Carving, x: number, z: number): number {
    const u = x * c.per + c.w / 2 - 0.5, v = z * c.per + c.h / 2 - 0.5
    if (u < 0 || v < 0 || u >= c.w - 1 || v >= c.h - 1) return 1
    const i = u | 0, j = v | 0, fx = u - i, fy = v - j, o = j * c.w + i, d = c.d
    const p = d[o]!, q = d[o + c.w]!
    return p + (d[o + 1]! - p) * fx + (q - p) * fy + (d[o + c.w + 1]! - d[o + 1]! - q + p) * fx * fy
}
