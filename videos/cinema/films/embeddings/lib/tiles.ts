// Tiles that are made one time: the lace of old foam, and the body of clouds. They repeat with no seam.
import { numbers } from 'vizmatic/stage'

const bits = (x: number, y: number, z: number) => {
    let n = Math.imul(x, 1597334673) ^ Math.imul(y, 3812015801 | 0) ^ Math.imul(z, 2798796415 | 0)
    n = Math.imul(n ^ (n >>> 15), 2654435769 | 0)
    return (n ^ (n >>> 13)) >>> 0
}
const wrap = (v: number, n: number) => ((v % n) + n) % n
const fade = (f: number) => f * f * f * (f * (f * 6 - 15) + 10)

/** Smooth noise that repeats after n cells, from about -1 to 1. */
function waves2(x: number, y: number, n: number, seed: number): number {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fade(fx), v = fade(fy)
    const g = (a: number, b: number) => { const h = bits(wrap(i + a, n), wrap(j + b, n), seed) / 4294967296 * Math.PI * 2; return Math.cos(h) * (fx - a) + Math.sin(h) * (fy - b) }
    return 1.4 * ((g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v)
}
export function many2(x: number, y: number, n: number, octaves: number, seed: number): number {
    let s = 0, a = 0.5, m = n
    for (let o = 0; o < octaves; o++) { s += a * waves2(x * m / n, y * m / n, m, seed + o * 13); a *= 0.5; m *= 2 }
    return s
}
/** The two nearest points of a tile of cells. */
function cells2(x: number, y: number, n: number, seed: number): [number, number] {
    const i = Math.floor(x), j = Math.floor(y)
    let a = 9, b = 9
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const h = bits(wrap(i + di, n), wrap(j + dj, n), seed), px = i + di + (h & 65535) / 65536, py = j + dj + (h >>> 16) / 65536, d = Math.hypot(px - x, py - y)
        if (d < a) { b = a; a = d } else if (d < b) b = d
    }
    return [a, b]
}
/** The lace: bubbles gather on the edges of cells of many sizes. 1 is where foam stays to the last. r is the lace, g is fine foam. */
export function lace(n = 512) {
    const out = new Float32Array(n * n * 2)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        let x = i / n, y = j / n
        const wx = 0.060 * many2(x * 4, y * 4, 4, 4, 5) + 0.02 * many2(x * 16, y * 16, 16, 2, 8), wy = 0.060 * many2(x * 4 + 2, y * 4, 4, 4, 9) + 0.02 * many2(x * 16, y * 16 + 3, 16, 2, 11)
        x += wx; y += wy
        let v = 0, w = 0
        for (const [cells, weight, thick] of [[6, 1.0, 0.16], [13, 0.8, 0.20], [29, 0.55, 0.26], [61, 0.35, 0.34]] as const) {
            const [a, b] = cells2(x * cells, y * cells, cells, cells * 7)
            v = Math.max(v, weight * Math.max(0, 1 - (b - a) / (thick * 2.0)))
            w += 0.25 * Math.min(1, b - a)
        }
        const broken = 0.5 + 0.9 * many2(x * 8, y * 8, 8, 4, 21)
        out[(j * n + i) * 2] = Math.max(0, Math.min(1, 0.62 * v + 0.42 * broken - 0.05))
        const [a] = cells2(x * 48, y * 48, 48, 77), [a2] = cells2(x * 96, y * 96, 96, 78)
        out[(j * n + i) * 2 + 1] = Math.max(0, Math.min(1, 1.1 - 0.7 * a - 0.5 * a2 + 0.5 * many2(x * 16, y * 16, 16, 4, 31)))
    }
    return numbers(out, { size: [n, n], channels: 2, repeat: true })
}

function waves3(x: number, y: number, z: number, n: number, seed: number): number {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k, u = fade(fx), v = fade(fy), w = fade(fz)
    const g = (a: number, b: number, c: number) => {
        const h = bits(wrap(i + a, n) + seed, wrap(j + b, n), wrap(k + c, n))
        return ((h & 1023) / 511.5 - 1) * (fx - a) + (((h >>> 10) & 1023) / 511.5 - 1) * (fy - b) + (((h >>> 20) & 1023) / 511.5 - 1) * (fz - c)
    }
    const l = (a: number, b: number, t: number) => a + (b - a) * t
    return 1.3 * l(l(l(g(0, 0, 0), g(1, 0, 0), u), l(g(0, 1, 0), g(1, 1, 0), u), v), l(l(g(0, 0, 1), g(1, 0, 1), u), l(g(0, 1, 1), g(1, 1, 1), u), v), w)
}
function cells3(x: number, y: number, z: number, n: number, seed: number): number {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z)
    let a = 9
    for (let dk = -1; dk <= 1; dk++) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const h = bits(wrap(i + di, n) + seed, wrap(j + dj, n), wrap(k + dk, n)), px = i + di + (h & 1023) / 1024 - x, py = j + dj + ((h >>> 10) & 1023) / 1024 - y, pz = k + dk + ((h >>> 20) & 1023) / 1024 - z, d = px * px + py * py + pz * pz
        if (d < a) a = d
    }
    return Math.sqrt(a)
}
/** The body of clouds: r is billows on waves, g is the fine billows. From 0 to 1. */
export function billows(n = 48) {
    const out = new Float32Array(n * n * n * 2)
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = (i + 0.5) / n, y = (j + 0.5) / n, z = (k + 0.5) / n
        const soft = 0.5 + 0.62 * waves3(x * 3, y * 3, z * 3, 3, 3) + 0.34 * waves3(x * 6, y * 6, z * 6, 6, 4) + 0.18 * waves3(x * 12, y * 12, z * 12, 12, 5)
        const puff = 1 - (0.6 * cells3(x * 4, y * 4, z * 4, 4, 6) + 0.3 * cells3(x * 8, y * 8, z * 8, 8, 7) + 0.15 * cells3(x * 16, y * 16, z * 16, 16, 8))
        out[(k * n * n + j * n + i) * 2] = Math.max(0, Math.min(1, 0.55 * soft + 0.50 * puff))
        out[(k * n * n + j * n + i) * 2 + 1] = Math.max(0, Math.min(1, puff))
    }
    return numbers(out, { size: [n, n, n], channels: 2, repeat: true })
}
