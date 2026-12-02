// Noise that the GPU reads in place of computing it. The block repeats without a seam.
import { numbers } from 'vizmatic/stage'
import { rnd, u32 } from './layout'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t, fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
function waves(x: number, y: number, z: number, n: number, seed: number) {
    x *= n; y *= n; z *= n
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k, u = fade(fx), v = fade(fy), w = fade(fz), m = (a: number) => ((a % n) + n) % n
    const g = (a: number, b: number, c: number) => { const h = u32(m(i + a), m(j + b), m(k + c), seed), q = h % 12, X = fx - a, Y = fy - b, Z = fz - c, s = q & 1 ? 1 : -1, r = q & 2 ? 1 : -1; return q < 4 ? s * X + r * Y : q < 8 ? s * X + r * Z : s * Y + r * Z }
    return 1.1 * lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w)
}
function block() {
    const N = 64, C = 8, out = new Float32Array(N ** 3 * 4)
    for (let k = 0, o = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++, o += 4) {
        const x = i / N, y = j / N, z = k / N
        out[o] = 0.55 * (waves(x, y, z, 4, 1) + 0.5 * waves(x, y, z, 8, 2) + 0.25 * waves(x, y, z, 16, 3) + 0.125 * waves(x, y, z, 32, 4))
        out[o + 1] = waves(x, y, z, 8, 8)
        let a = 9, b = 9
        const X = Math.floor(x * C), Y = Math.floor(y * C), Z = Math.floor(z * C), m = (q: number) => (q + C) % C
        for (let c = Z - 1; c < Z + 2; c++) for (let e = Y - 1; e < Y + 2; e++) for (let f = X - 1; f < X + 2; f++) {
            const d = Math.hypot(f + rnd(m(f), m(e), m(c), 5) - x * C, e + rnd(m(f), m(e), m(c), 6) - y * C, c + rnd(m(f), m(e), m(c), 7) - z * C)
            if (d < a) { b = a; a = d } else if (d < b) b = d
        }
        out[o + 2] = b - a
        out[o + 3] = waves(x, y, z, 16, 9)
    }
    return numbers(out, { size: [N, N, N], channels: 4, repeat: true })
}
export const NOISE = block()
/** r: waves of many sizes. g: one size. b: 0 at the edge of a cell. a: one size, half as large. `V4` has 4 large waves in one unit. */
export const NOISE_GLSL = `
const mat3 ASKEW = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
vec4 V(vec3 p) { return vol(ASKEW * p); }
vec4 V2(vec2 p, float s) { return vol(vec3(p, s)); }
`
