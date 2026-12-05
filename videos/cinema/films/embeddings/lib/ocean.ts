// The sea: the waves that a wind makes (a JONSWAP spectrum), as four tiles of height, slope and foam for the GPU.
// Every number is a function of the time, so each frame can be made on its own. Meters, seconds, z is up.
import { numbers } from 'vizmatic/stage'

const G = 9.81
/** Random numbers with a seed. */
function dice(seed: number) {
    let s = seed >>> 0
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** The inverse Fourier transform of a square of complex numbers. */
class Square {
    private readonly bits: Uint16Array
    private readonly cos: Float64Array
    private readonly sin: Float64Array
    private readonly cr: Float64Array
    private readonly ci: Float64Array
    constructor(readonly n: number) {
        const log = Math.log2(n)
        this.bits = Uint16Array.from({ length: n }, (_, i) => { let r = 0; for (let b = 0; b < log; b++) r |= ((i >> b) & 1) << (log - 1 - b); return r })
        this.cos = Float64Array.from({ length: n / 2 }, (_, i) => Math.cos(2 * Math.PI * i / n))
        this.sin = Float64Array.from({ length: n / 2 }, (_, i) => Math.sin(2 * Math.PI * i / n))
        this.cr = new Float64Array(n)
        this.ci = new Float64Array(n)
    }
    private line(re: Float64Array, im: Float64Array, from: number, step: number) {
        const { n, bits, cos, sin, cr, ci } = this
        for (let i = 0; i < n; i++) { const j = from + bits[i]! * step; cr[i] = re[j]!; ci[i] = im[j]! }
        for (let half = 1; half < n; half <<= 1) {
            const jump = n / (half << 1)
            for (let a = 0; a < n; a += half << 1) for (let k = 0; k < half; k++) {
                const c = cos[k * jump]!, s = sin[k * jump]!, p = a + k, q = p + half, xr = cr[q]! * c - ci[q]! * s, xi = cr[q]! * s + ci[q]! * c
                cr[q] = cr[p]! - xr; ci[q] = ci[p]! - xi; cr[p] = cr[p]! + xr; ci[p] = ci[p]! + xi
            }
        }
        for (let i = 0, j = from; i < n; i++, j += step) { re[j] = cr[i]!; im[j] = ci[i]! }
    }
    run(re: Float64Array, im: Float64Array) {
        for (let y = 0; y < this.n; y++) this.line(re, im, y * this.n, 1)
        for (let x = 0; x < this.n; x++) this.line(re, im, x, this.n)
    }
}
const SQUARES = new Map<number, Square>()
const squareOf = (n: number) => SQUARES.get(n) ?? (SQUARES.set(n, new Square(n)), SQUARES.get(n)!)

export interface SeaOptions {
    seed?: number
    /** The length of the main waves, and the direction that they run to (radians, 0 is x). */
    peak: number
    toward: number
    /** How high the sea is: the mean of the highest third of the waves. */
    high: number
    /** How long the crests are: 2 is a wind sea, 10 a swell. */
    along?: number
    /** How sharp the crests are, 0 to 1.2. */
    chop?: number
    /** How steep the small waves are, as a factor. */
    small?: number
    /** How much of it breaks, as a factor. */
    foam?: number
}
interface Band { n: number; size: number; turn: number; from: number; to: number; chop: number; foam: number }

/** The tiles: the long waves, the wind waves, the ripples, and the skin. */
const BANDS = [
    { n: 256, size: 211, turn: 0.0 },
    { n: 256, size: 43.7, turn: 0.61 },
    { n: 256, size: 7.9, turn: -0.43 },
    { n: 256, size: 1.63, turn: 1.17 },
] as const
/** Where one tile ends and the next begins, in radians for each meter. */
const EDGES = [0, 2 * Math.PI / 6.2, 2 * Math.PI / 1.1, 2 * Math.PI / 0.22, 2 * Math.PI / 0.016] as const

class Tile {
    readonly h0r: Float64Array
    readonly h0i: Float64Array
    constructor(readonly band: Band, seed: number, spectrum: (k: number, angle: number) => number) {
        const { n, size, turn, from, to } = band, next = dice(seed), dk = 2 * Math.PI / size
        this.h0r = new Float64Array(n * n)
        this.h0i = new Float64Array(n * n)
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            const u = next(), v = next(), r = Math.sqrt(-2 * Math.log(Math.max(u, 1e-12)))
            const kx = (i < n / 2 ? i : i - n) * dk, ky = (j < n / 2 ? j : j - n) * dk, k = Math.hypot(kx, ky)
            if (k < from || k >= to || k === 0 || i === n / 2 || j === n / 2) continue
            const a = Math.sqrt(spectrum(k, Math.atan2(ky, kx) + turn) * dk * dk / 2) / Math.SQRT2
            this.h0r[j * n + i] = a * r * Math.cos(2 * Math.PI * v)
            this.h0i[j * n + i] = a * r * Math.sin(2 * Math.PI * v)
        }
    }
    private list: { o: Int32Array; m: Int32Array; x: Float64Array; y: Float64Array; w: Float64Array } | null = null
    /** Height, sideways shift, at the grid. */
    private raw(t: number): [h: Float64Array, dx: Float64Array, dy: Float64Array] {
        const { n, size } = this.band, dk = 2 * Math.PI / size, ar = new Float64Array(n * n), ai = new Float64Array(n * n), br = new Float64Array(n * n), bi = new Float64Array(n * n), R = this.h0r, I = this.h0i
        if (!this.list) {
            const rows: number[][] = []
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
                const o = j * n + i, m = ((n - j) % n) * n + (n - i) % n
                if (R[o] === 0 && I[o] === 0 && R[m] === 0 && I[m] === 0) continue
                const kx = (i < n / 2 ? i : i - n) * dk, ky = (j < n / 2 ? j : j - n) * dk, k = Math.hypot(kx, ky)
                rows.push([o, m, kx / k, ky / k, Math.sqrt(G * k)])
            }
            this.list = { o: Int32Array.from(rows, (r) => r[0]!), m: Int32Array.from(rows, (r) => r[1]!), x: Float64Array.from(rows, (r) => r[2]!), y: Float64Array.from(rows, (r) => r[3]!), w: Float64Array.from(rows, (r) => r[4]!) }
        }
        const { o: O, m: M, x: X, y: Y, w: W } = this.list
        for (let e = 0; e < O.length; e++) {
            const o = O[e]!, m = M[e]!, a = W[e]! * t, c = Math.cos(a), s = Math.sin(a), pr = R[o]!, pi = I[o]!, qr = R[m]!, qi = I[m]!
            const hr = (pr + qr) * c + (pi - qi) * s, hi = (pi - qi) * c - (pr + qr) * s
            // h + i Dx in one, and Dy in the other.
            ar[o] = hr * (1 - X[e]!); ai[o] = hi * (1 - X[e]!)
            br[o] = -hi * Y[e]!; bi[o] = hr * Y[e]!
        }
        const sq = squareOf(n)
        sq.run(ar, ai)
        sq.run(br, bi)
        return [ar, ai, br]
    }
    /** Height, slopes and how much the water is pressed together, at places of the still world. */
    made(t: number): { h: Float32Array; squeeze: Float32Array } {
        const { n, size, chop } = this.band, mask = n - 1, [hs, dx, dy] = this.raw(t), per = n / size
        const h = new Float32Array(n * n), squeeze = new Float32Array(n * n).fill(1)
        if (chop === 0) { for (let o = 0; o < n * n; o++) h[o] = hs[o]!; return { h, squeeze } }
        const jac = new Float64Array(n * n)
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            const o = j * n, l = o + ((i - 1) & mask), r = o + ((i + 1) & mask), d = ((j - 1) & mask) * n + i, u = ((j + 1) & mask) * n + i, f = chop * per * 0.5
            jac[o + i] = (1 + f * (dx[r]! - dx[l]!)) * (1 + f * (dy[u]! - dy[d]!)) - f * (dx[u]! - dx[d]!) * f * (dy[r]! - dy[l]!)
        }
        const at = (a: Float64Array, x: number, y: number) => {
            const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, i0 = i & mask, i1 = (i + 1) & mask, j0 = (j & mask) * n, j1 = ((j + 1) & mask) * n
            return (a[j0 + i0]! * (1 - fx) + a[j0 + i1]! * fx) * (1 - fy) + (a[j1 + i0]! * (1 - fx) + a[j1 + i1]! * fx) * fy
        }
        const g = chop * per
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            // Where is the water from that is here now?
            let x = i, y = j
            for (let k = 0; k < 3; k++) { const nx = i - g * at(dx, x, y), ny = j - g * at(dy, x, y); x += 0.85 * (nx - x); y += 0.85 * (ny - y) }
            h[j * n + i] = at(hs, x, y)
            squeeze[j * n + i] = at(jac, x, y)
        }
        return { h, squeeze }
    }
}

const SEAS_PER_SECOND = 5, MEMORY = 16
export type SeaTiles = { readonly [K in 'OC0' | 'OC1' | 'OC2' | 'OC3']: ReturnType<typeof numbers> }

export function sea(options: SeaOptions) {
    const { seed = 1, peak, toward, high, along = 4, chop = 0.95, small = 1, foam = 0.5 } = options
    const kp = 2 * Math.PI / peak
    let alpha = 1
    const shape = (k: number) => { const r = Math.sqrt(k / kp) - 1, sg = k < kp ? 0.07 : 0.09; return 0.5 * Math.pow(k, -3) * Math.exp(-1.25 * (kp / k) ** 2) * Math.pow(3.3, Math.exp(-r * r / (2 * sg * sg))) }
    let m0 = 0
    for (let i = 0; i < 4000; i++) { const k = kp * 0.2 * Math.pow(1000, i / 4000); m0 += shape(k) * k * Math.log(1000) / 4000 }
    alpha = (high / 4) ** 2 / m0
    const spectrum = (k: number, angle: number) => {
        // The long waves keep their direction. The short ones run to all sides.
        const s = k < kp * 1.5 ? along * 2 : Math.max(1.0, along * Math.pow(kp * 1.5 / k, 0.55)), d = Math.cos((angle - toward) / 2)
        const norm = spread(s), up = k > EDGES[1] ? small : 1
        // Very small waves have less than the law of the long ones gives.
        return alpha * up * up * shape(k) / k * Math.pow(Math.max(d * d, 1e-9), s) / norm * (k > 60 ? Math.pow(60 / k, 0.35) : 1)
    }
    const tiles = BANDS.map((b, i) => new Tile({ ...b, from: EDGES[i]!, to: EDGES[i + 1]!, chop: [chop, chop * 0.8, 0, 0][i]!, foam: i < 2 ? foam : 0 }, seed * 97 + i, spectrum))
    // How far the water is pressed together where it breaks: some parts in a hundred of it.
    const limits = tiles.map((tile, i) => { if (i > 1) return [0, 1] as const; const q = tile.made(0).squeeze.slice().sort(), k = i === 0 ? foam : foam * 1.4; return [q[Math.floor(k * 0.07 * q.length)]!, q[Math.floor(k * 0.07 * q.length)]! - q[Math.floor(k * 0.006 * q.length)]!] as const })
    const squeezes = new Map<string, Float32Array>(), kept = new Map<number, SeaTiles>()
    /** Foam that a crest made a moment ago stays where it was, and goes. */
    const breaks = (i: number, q: number) => {
        const key = `${i} ${q}`
        let found = squeezes.get(key)
        if (!found) { found = tiles[i]!.made(q / SEAS_PER_SECOND).squeeze; squeezes.set(key, found); if (squeezes.size > 120) squeezes.delete(squeezes.keys().next().value!) }
        return found
    }
    const at = (t: number): SeaTiles => {
        const key = Math.round(t * 240)
        const before = kept.get(key)
        if (before) return before
        const out: Record<string, ReturnType<typeof numbers>> = {}
        tiles.forEach((tile, i) => {
            const { n, size } = tile.band, [limit, range] = limits[i]!, mask = n - 1, { h, squeeze } = tile.made(t), a = new Float32Array(n * n * 4), per = n / size / 2
            for (let j = 0; j < n; j++) for (let x = 0; x < n; x++) {
                const o = j * n + x
                a[o * 4] = h[o]!
                a[o * 4 + 1] = (h[j * n + ((x + 1) & mask)]! - h[j * n + ((x - 1) & mask)]!) * per
                a[o * 4 + 2] = (h[((j + 1) & mask) * n + x]! - h[((j - 1) & mask) * n + x]!) * per
                a[o * 4 + 3] = limit > 0 ? Math.max(0, Math.min(1, (limit - squeeze[o]!) / range)) : 0
            }
            if (limit > 0) {
                const now = t * SEAS_PER_SECOND, base = Math.floor(now), life = i === 0 ? 2.6 : 1.1
                for (let m = 0; m < MEMORY; m++) {
                    const age = (now - base + m) / SEAS_PER_SECOND, weight = Math.exp(-age / life) * Math.min(1, age * 4)
                    if (weight < 0.02) continue
                    const old = breaks(i, base - m)
                    for (let o = 0; o < n * n; o++) { const v = (limit - old[o]!) / range * weight; if (v > a[o * 4 + 3]!) a[o * 4 + 3] = Math.min(1, v) }
                }
            }
            out[`OC${i}`] = numbers(a, { size: [n, n], channels: 4, repeat: true })
        })
        const made = out as unknown as SeaTiles
        kept.set(key, made)
        if (kept.size > 3) kept.delete(kept.keys().next().value!)
        return made
    }
    const levels = new Map<number, Float32Array>(), RATE = 10
    const level = (q: number) => {
        let found = levels.get(q)
        if (!found) { found = tiles[0]!.made(q / RATE).h; levels.set(q, found); if (levels.size > 64) levels.delete(levels.keys().next().value!) }
        return found
    }
    /** The height of the long water at a place, for what floats on it: the mean of a spot that is as wide as a board. */
    const height = (x: number, y: number, t: number, wide = 0.9) => {
        const { n, size } = BANDS[0], mask = n - 1, per = n / size, q = Math.floor(t * RATE), u = t * RATE - q
        const spot = (a: Float32Array, px: number, py: number) => {
            const gx = px * per, gy = py * per, i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, j0 = (j & mask) * n, j1 = ((j + 1) & mask) * n, i0 = i & mask, i1 = (i + 1) & mask
            return (a[j0 + i0]! * (1 - fx) + a[j0 + i1]! * fx) * (1 - fy) + (a[j1 + i0]! * (1 - fx) + a[j1 + i1]! * fx) * fy
        }
        const v = [-1, 0, 1, 2].map((k) => { const a = level(q + k); return 0.2 * (spot(a, x, y) + spot(a, x + wide, y) + spot(a, x - wide, y) + spot(a, x, y + wide) + spot(a, x, y - wide)) })
        return v[1]! + 0.5 * u * (v[2]! - v[0]! + u * (2 * v[0]! - 5 * v[1]! + 4 * v[2]! - v[3]! + u * (3 * (v[1]! - v[2]!) + v[3]! - v[0]!)))
    }
    /** Where water that is at rest here goes, and how it leans: what a thing that floats does. */
    const floats = (x: number, y: number, t: number, wide = 2.4) => {
        const z = height(x, y, t), e = wide
        return { z, sx: (height(x + e, y, t) - height(x - e, y, t)) / (2 * e), sy: (height(x, y + e, t) - height(x, y - e, t)) / (2 * e) }
    }
    const textures = Object.fromEntries((['OC0', 'OC1', 'OC2', 'OC3'] as const).map((name) => [name, (t: number) => at(t)[name]])) as { [K in keyof SeaTiles]: (t: number) => SeaTiles[K] }
    return { at, height, floats, textures, tiles }
}
export type Sea = ReturnType<typeof sea>

const spreads = new Map<number, number>()
/** The sum of cos^2s over all directions. */
function spread(s: number): number {
    const key = Math.round(s * 1000)
    let found = spreads.get(key)
    if (found === undefined) { found = 0; for (let i = 0; i < 360; i++) found += Math.pow(Math.max(Math.cos(i * Math.PI / 360 - Math.PI / 2) ** 2, 1e-9), s) * 2 * Math.PI / 360; spreads.set(key, found) }
    return found
}

const turned = (i: number) => { const { turn, size } = BANDS[i]!, c = Math.cos(turn), s = Math.sin(turn); return { uv: `(mat2(${c.toFixed(6)}, ${(-s).toFixed(6)}, ${s.toFixed(6)}, ${c.toFixed(6)}) * p) / ${size.toFixed(4)}`, back: `mat2(${c.toFixed(6)}, ${s.toFixed(6)}, ${(-s).toFixed(6)}, ${c.toFixed(6)})` } }
const T = [0, 1, 2, 3].map(turned)

/** The sea in the GLSL. A tile is read at the middle of its cells. */
export const OCEAN = `
vec4 tile0(vec2 p) { return OC0(${T[0]!.uv} + 0.5 / 256.0); }
vec4 tile1(vec2 p) { return OC1(${T[1]!.uv} + 0.5 / 256.0); }
vec4 tile2(vec2 p) { return OC2(${T[2]!.uv} + 0.5 / 256.0); }
vec4 tile3(vec2 p) { return OC3(${T[3]!.uv} + 0.5 / 256.0); }
float seaLow(vec2 p) { return tile0(p).x + tile1(p).x; }
float seaHigh(vec2 p) { return tile0(p).x + tile1(p).x + tile2(p).x; }
vec2 lowSlope(vec2 p) { return ${T[0]!.back} * tile0(p).yz + ${T[1]!.back} * tile1(p).yz; }
// The slope of the water. What is finer than a pixel is in lost: how wide the mirror is.
vec2 seaSlope(vec2 p, float wide, out float lost) {
    vec2 s = ${T[0]!.back} * tile0(p).yz;
    float k1 = exp(-wide * wide * 1.6), k2 = exp(-wide * wide * 34.0), k3 = exp(-wide * wide * 900.0);
    s += k1 * (${T[1]!.back} * tile1(p).yz);
    if (k2 > 0.01) s += k2 * (${T[2]!.back} * tile2(p).yz);
    if (k3 > 0.01) s += k3 * (${T[3]!.back} * tile3(p).yz);
    lost = 0.016 * (1.0 - k1 * k1) + 0.012 * (1.0 - k2 * k2) + 0.010 * (1.0 - k3 * k3);
    return s;
}
// Where a ray meets the water from above (side 1) or from below (side -1).
float toSea(Ray ray, float far, float side) {
    float t = 0.02, before = 0.0, d = 1.0, top = 4.2;
    if (side > 0.0) {
        if (ray.origin.z > top) { if (ray.direction.z >= 0.0) return -1.0; t = (top - ray.origin.z) / ray.direction.z; }
        if (ray.direction.z > 0.0) far = min(far, (top - ray.origin.z) / ray.direction.z);
    } else {
        if (ray.direction.z <= 0.0) return -1.0;
        t = max(t, (-top - ray.origin.z) / ray.direction.z);
        far = min(far, (top - ray.origin.z) / ray.direction.z + 1.0);
    }
    before = t;
    for (int i = 0; i < 130 && t < far; i++) {
        vec3 p = ray.origin + ray.direction * t;
        d = side * (p.z - seaLow(p.xy));
        if (d < 0.0) break;
        before = t;
        t += max(d * 0.85, 0.012 + (t < 14.0 ? 0.0045 : t < 60.0 ? 0.010 : 0.022) * t);
    }
    // Far away a ray runs along the crests. There the sea is flat.
    // A ray that ends in a trough has water there too, and not the sky that is behind it.
    if (d >= 0.0) return side > 0.0 && ray.direction.z < -1e-4 ? max((-0.2 - ray.origin.z) / ray.direction.z, before) : -1.0;
    for (int i = 0; i < 7; i++) { float m = 0.5 * (before + t); vec3 p = ray.origin + ray.direction * m; if (side * (p.z - (t < 24.0 ? seaHigh(p.xy) : seaLow(p.xy))) < 0.0) t = m; else before = m; }
    return t;
}
`
