// Noise that repeats, with its slope, for the grain of stone and turf.
export const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x)
export const smooth = (u: number): number => { const c = u < 0 ? 0 : u > 1 ? 1 : u; return c * c * (3 - 2 * c) }
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

/** Smooth noise of three numbers, from 0 to 1. For meshes, which are made one time. */
export function noise3(x: number, y: number, z: number, seed = 0): number {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi)
    const h = (a: number, b: number, c: number) => hash(a * 1.31 + b * 57.7 + c * 113.3 + seed * 17.17)
    const face = (c: number) => lerp(lerp(h(xi, yi, c), h(xi + 1, yi, c), u), lerp(h(xi, yi + 1, c), h(xi + 1, yi + 1, c), u), v)
    return lerp(face(zi), face(zi + 1), w)
}
export function fbm3(x: number, y: number, z: number, octaves: number, seed = 0): number {
    let sum = 0, amp = 0.5, total = 0
    for (let o = 0; o < octaves; o++) { sum += amp * noise3(x, y, z, seed + o * 7); total += amp; amp *= 0.5; x *= 2.03; y *= 2.03; z *= 2.03 }
    return sum / total
}

const N = 512, MASK = N - 1
/** A tile of noise: height, slope along u, slope along v, and one more noise. */
export class Tile {
    readonly data = new Float32Array(N * N * 4)
    constructor(cells: number, octaves: number, seed: number, gain = 0.52) {
        const h = new Float32Array(N * N), extra = new Float32Array(N * N)
        for (const [into, s] of [[h, seed], [extra, seed + 100]] as const) {
            let amp = 0.5, total = 0
            for (let o = 0; o < octaves; o++) {
                const c = cells << o
                if (c > N / 2) break
                const g = Float32Array.from({ length: c * c }, (_, i) => hash(i * 1.37 + s * 91 + o * 517))
                for (let y = 0; y < N; y++) {
                    const v = y / N * c, yi = Math.floor(v), sy = smooth(v - yi), r0 = (yi % c) * c, r1 = ((yi + 1) % c) * c
                    for (let x = 0; x < N; x++) {
                        const w = x / N * c, xi = Math.floor(w), sx = smooth(w - xi), a = xi % c, b = (xi + 1) % c
                        into[y * N + x]! += amp * lerp(lerp(g[r0 + a]!, g[r0 + b]!, sx), lerp(g[r1 + a]!, g[r1 + b]!, sx), sy)
                    }
                }
                total += amp
                amp *= gain
            }
            for (let i = 0; i < into.length; i++) into[i]! /= total
        }
        const d = this.data
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const o = (y * N + x) * 4
            d[o] = h[y * N + x]!
            d[o + 1] = (h[y * N + ((x + 1) & MASK)]! - h[y * N + ((x - 1) & MASK)]!) * N / 2
            d[o + 2] = (h[((y + 1) & MASK) * N + x]! - h[((y - 1) & MASK) * N + x]!) * N / 2
            d[o + 3] = extra[y * N + x]!
        }
    }
    /** The four numbers at a place, with the tile as the unit, into `out`. */
    at(u: number, v: number, out: Float32Array): void {
        const x = u * N, y = v * N, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
        const x0 = xi & MASK, x1 = (xi + 1) & MASK, y0 = (yi & MASK) * N, y1 = ((yi + 1) & MASK) * N, d = this.data
        const a = (y0 + x0) * 4, b = (y0 + x1) * 4, c = (y1 + x0) * 4, e = (y1 + x1) * 4
        const wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, we = fx * fy
        out[0] = d[a]! * wa + d[b]! * wb + d[c]! * wc + d[e]! * we
        out[1] = d[a + 1]! * wa + d[b + 1]! * wb + d[c + 1]! * wc + d[e + 1]! * we
        out[2] = d[a + 2]! * wa + d[b + 2]! * wb + d[c + 2]! * wc + d[e + 2]! * we
        out[3] = d[a + 3]! * wa + d[b + 3]! * wb + d[c + 3]! * wc + d[e + 3]! * we
    }
    /** Only the height. */
    h(u: number, v: number): number {
        const x = u * N, y = v * N, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
        const x0 = xi & MASK, x1 = (xi + 1) & MASK, y0 = (yi & MASK) * N, y1 = ((yi + 1) & MASK) * N, d = this.data
        const p = d[(y0 + x0) * 4]!, q = d[(y1 + x0) * 4]!, r = d[(y0 + x1) * 4]!, s = d[(y1 + x1) * 4]!
        return p + (r - p) * fx + (q - p) * fy + (s - r - q + p) * fx * fy
    }
}
