// Noise that the GPU reads in place of computing it. Each block repeats without a seam.
import { numbers } from 'vizmatic/stage'

const u32 = (x: number, y: number, z: number, s: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + Math.imul(s, 974711)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0 }
export const rnd = (x: number, y = 0, z = 0, s = 0) => u32(x | 0, y | 0, z | 0, s) / 4294967296
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a: number, b: number, t: number) => a + (b - a) * t
const GRAD = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]] as const
/** Waves of one size, from about -1 to 1, with n cells in a block of size 1. */
function waves(x: number, y: number, z: number, n: number, seed: number) {
    x *= n; y *= n; z *= n
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k, u = fade(fx), v = fade(fy), w = fade(fz), m = (a: number) => ((a % n) + n) % n
    const g = (a: number, b: number, c: number) => { const q = GRAD[u32(m(i + a), m(j + b), m(k + c), seed) % 12]!; return q[0] * (fx - a) + q[1] * (fy - b) + q[2] * (fz - c) }
    return lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w) * 1.1
}
function volume() {
    const N = 64, C = 8, out = new Float32Array(N * N * N * 4)
    const pts = Array.from({ length: C ** 3 }, (_, i) => { const x = i % C, y = Math.floor(i / C) % C, z = Math.floor(i / C / C); return [x + rnd(x, y, z, 5), y + rnd(x, y, z, 6), z + rnd(x, y, z, 7)] as const })
    for (let k = 0, o = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++, o += 4) {
        const x = i / N, y = j / N, z = k / N
        out[o] = 0.5 * (waves(x, y, z, 4, 1) + 0.5 * waves(x, y, z, 8, 2) + 0.25 * waves(x, y, z, 16, 3) + 0.125 * waves(x, y, z, 24, 4))
        out[o + 1] = waves(x, y, z, 8, 8)
        let a = 9, b = 9
        const px = x * C, py = y * C, pz = z * C, cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz)
        for (let dz = -1; dz < 2; dz++) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
            const X = (cx + dx + C) % C, Y = (cy + dy + C) % C, Z = (cz + dz + C) % C, p = pts[X + Y * C + Z * C * C]!
            const d = Math.hypot(p[0] + (cx + dx - X) - px, p[1] + (cy + dy - Y) - py, p[2] + (cz + dz - Z) - pz)
            if (d < a) { b = a; a = d } else if (d < b) b = d
        }
        out[o + 2] = b - a
        out[o + 3] = waves(x, y, z, 16, 9)
    }
    return numbers(out, { size: [N, N, N], channels: 4, repeat: true })
}
/** Rag paper: how bright it is, its hairs, and the way that it looks (two numbers). */
function rag() {
    const N = 512, tone = new Float32Array(N * N), hair = new Float32Array(N * N), out = new Float32Array(N * N * 4), m = (a: number) => ((a % N) + N) % N
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N; tone[j * N + i] = 0.55 * waves(x, y, 0.1, 5, 21) + 0.35 * waves(x, y, 0.3, 14, 22) + 0.22 * waves(x, y, 0.5, 40, 23) + 0.16 * waves(x, y, 0.7, 110, 24) }
    for (let h = 0; h < 520; h++) {
        let x = rnd(h, 1) * N, y = rnd(h, 2) * N, a = rnd(h, 3) * 6.283
        const bend = (rnd(h, 4) - 0.5) * 0.09, long = 20 + 60 * rnd(h, 5), k = 0.35 + 0.65 * rnd(h, 6)
        for (let s = 0; s < long; s += 0.5) { const e = Math.sin(Math.PI * s / long); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const X = Math.round(x) + p, Y = Math.round(y) + q, d = Math.hypot(X - x, Y - y), at = m(Y) * N + m(X); hair[at] = Math.max(hair[at]!, k * e * Math.max(0, 0.95 - d)) } x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5; a += bend }
    }
    const high = (i: number, j: number) => { const at = m(j) * N + m(i); return tone[at]! + 0.25 * hair[at]! }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4; out[o] = tone[j * N + i]!; out[o + 1] = hair[j * N + i]!; out[o + 2] = high(i + 1, j) - high(i - 1, j); out[o + 3] = high(i, j + 1) - high(i, j - 1) }
    return numbers(out, { size: [N, N], channels: 4, repeat: true })
}
export const NOISE = volume(), RAG = rag()
export const NOISE_GLSL = `
const mat3 ASKEW = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
// r: waves of many sizes, 4 cells in a block. g: one size, 8 cells. b: the distance to the edge of one of 8 cells. a: one size, 16 cells.
vec4 V(vec3 p) { return vol(ASKEW * p); }
float F(vec3 p) { return V(p * 0.25).r; }
float W(vec3 p) { return V(p * 0.125).g; }
float W2(vec3 p) { return V(p * 0.0625).a; }
`
