// Tiles of snow, made one time. They repeat with no seam.
import { numbers } from 'vizmatic/stage'

const bits = (x: number, y: number, z: number) => { let n = Math.imul(x, 1597334673) ^ Math.imul(y, 3812015801 | 0) ^ Math.imul(z, 2798796415 | 0); n = Math.imul(n ^ (n >>> 15), 2654435769 | 0); return (n ^ (n >>> 13)) >>> 0 }
const wrap = (v: number, n: number) => ((v % n) + n) % n
const fade = (f: number) => f * f * f * (f * (f * 6 - 15) + 10)
const rnd = (x: number, y: number, z: number) => bits(x, y, z) / 4294967296
/** Smooth waves on a grid of n by n texels, with `cells` waves on each side. */
function waves(n: number, cells: number, seed: number): Float32Array {
    const out = new Float32Array(n * n), gx = new Float32Array(cells * cells), gy = new Float32Array(cells * cells)
    for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) { const a = rnd(i, j, seed) * Math.PI * 2; gx[j * cells + i] = Math.cos(a); gy[j * cells + i] = Math.sin(a) }
    for (let y = 0; y < n; y++) {
        const v = y / n * cells, j = Math.floor(v), fy = v - j, wy = fade(fy), j1 = (j + 1) % cells
        for (let x = 0; x < n; x++) {
            const u = x / n * cells, i = Math.floor(u), fx = u - i, wx = fade(fx), i1 = (i + 1) % cells
            const a = gx[j * cells + i]! * fx + gy[j * cells + i]! * fy, b = gx[j * cells + i1]! * (fx - 1) + gy[j * cells + i1]! * fy, c = gx[j1 * cells + i]! * fx + gy[j1 * cells + i]! * (fy - 1), d = gx[j1 * cells + i1]! * (fx - 1) + gy[j1 * cells + i1]! * (fy - 1)
            out[y * n + x] = 1.4 * ((a * (1 - wx) + b * wx) * (1 - wy) + (c * (1 - wx) + d * wx) * wy)
        }
    }
    return out
}
function many(n: number, cells: number, octaves: number, seed: number, shape: (v: number) => number = (v) => v): Float32Array {
    const out = new Float32Array(n * n)
    let a = 0.5, m = cells
    for (let o = 0; o < octaves && m <= n / 2; o++) { const w = waves(n, m, seed + o * 17); for (let i = 0; i < out.length; i++) out[i]! += a * shape(w[i]!); a *= 0.5; m *= 2 }
    return out
}
/** Grains that lie on each other: the height of the top one, and its own number. `per` is how many lie along one side. */
function grains(n: number, per: number, seed: number, small: number, large: number, layers = 2): [Float32Array, Float32Array] {
    const h = new Float32Array(n * n).fill(-9), id = new Float32Array(n * n), step = n / per
    for (let l = 0; l < layers; l++) for (let j = 0; j < per; j++) for (let i = 0; i < per; i++) {
        const k = seed + l * 31, cx = (i + rnd(i, j, k)) * step, cy = (j + rnd(i, j, k + 1)) * step, r = step * (small + (large - small) * rnd(i, j, k + 2) ** 1.6), turn = rnd(i, j, k + 3) * 6.28, long = 0.72 + 0.28 * rnd(i, j, k + 4), c = Math.cos(turn), s = Math.sin(turn)
        const tx = (rnd(i, j, k + 5) - 0.5) * 0.9, ty = (rnd(i, j, k + 6) - 0.5) * 0.9, base = -0.55 * step * rnd(i, j, k + 7), me = rnd(i, j, k + 8), R = Math.ceil(r) + 1
        for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
            const px = Math.floor(cx) + x, py = Math.floor(cy) + y, dx = px + 0.5 - cx, dy = py + 0.5 - cy, u = (dx * c + dy * s) / r, v = (dy * c - dx * s) / (r * long), q = u * u + v * v
            if (q >= 1) continue
            // A grain is round with flat places.
            const z = base + r * Math.min(Math.sqrt(1 - q), 0.80 + tx * u * 0.5 + ty * v * 0.5), o = wrap(py, n) * n + wrap(px, n)
            if (z > h[o]!) { h[o] = z; id[o] = me }
        }
    }
    for (let i = 0; i < h.length; i++) h[i] = Math.max(-1.2, h[i]! / step)
    return [h, id]
}
/** A texture whose numbers are looked at one time. The library looks at each number of each texture in each frame, which costs 0.2 s for 35 million numbers. */
export function sound<T extends { array: Float32Array }>(t: T): T {
    if (!t.array.every(Number.isFinite)) throw new Error('a texture has a number that is not finite')
    Object.defineProperty(t.array, 'every', { value: () => true })
    return t
}
const once = new Map<string, ReturnType<typeof numbers>>()
const keep = (name: string, make: () => ReturnType<typeof numbers>) => { let t = once.get(name); if (!t) once.set(name, t = sound(make())); return t }
/** Sugar: r is the height of a grain in grains, g its own number. 72 grains on a side. */
export const SUGAR = () => keep('sugar', () => {
    const n = 1024, [h, id] = grains(n, 72, 5, 0.42, 0.98), out = new Float32Array(n * n * 2)
    for (let i = 0; i < n * n; i++) { out[i * 2] = h[i]!; out[i * 2 + 1] = id[i]! }
    return numbers(out, { size: [n, n], channels: 2, repeat: true })
})
/** Forms: r is soft waves, g is heaps, b is crumbs of many sizes that lie on the face, a is other waves. All are about -0.6 to 0.6, but crumbs are from 0 up. */
export const FORMS = () => keep('forms', () => {
    const n = 1024, out = new Float32Array(n * n * 4), a = many(n, 4, 7, 11), b = many(n, 5, 6, 301, (v) => 0.5 - Math.abs(v) * 1.3), d = many(n, 6, 7, 701)
    const [c1] = grains(n, 14, 41, 0.16, 0.52, 1), [c2] = grains(n, 34, 47, 0.14, 0.50, 1), [c3] = grains(n, 80, 53, 0.2, 0.55, 1), where = many(n, 5, 3, 77)
    for (let i = 0; i < n * n; i++) {
        const w = Math.max(0, Math.min(1, 0.55 + 1.6 * where[i]!))
        out[i * 4] = a[i]!; out[i * 4 + 1] = b[i]!; out[i * 4 + 2] = Math.max(0, Math.max(c1[i]! > -1 ? (c1[i]! + 0.4) * 1.0 * w : 0, c2[i]! > -1 ? (c2[i]! + 0.45) * 0.42 * w : 0, c3[i]! > -1 ? (c3[i]! + 0.45) * 0.17 : 0)); out[i * 4 + 3] = d[i]!
    }
    return numbers(out, { size: [n, n], channels: 4, repeat: true })
})
