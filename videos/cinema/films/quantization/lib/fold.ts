// The folds of the linen, made one time on the CPU: a map of 64 cm. The noise is the one of the GLSL library, so a fold is where the GLSL would put it.
import { numbers } from 'vizmatic/stage'

const way = (n: number, k: number) => ((n >>> (10 * k)) & 1023) * (2 / 1023) - 1
const bits = (x: number, y: number) => { const n = Math.imul(x ^ y ^ 7, 2654435769) >>> 0; return (n ^ (n >>> 15)) >>> 0 }
export function noise2(x: number, y: number): number {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, gx = fx - 1, gy = fy - 1
    const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    const ax = Math.imul(ix, 1597334673) >>> 0, ay = Math.imul(iy, 3812015801) >>> 0, bx = (ax + 1597334673) >>> 0, by = (ay + 3812015801) >>> 0
    const n00 = bits(ax, ay), n10 = bits(bx, ay), n01 = bits(ax, by), n11 = bits(bx, by)
    const a = way(n00, 0) * fx + way(n00, 1) * fy, b = way(n10, 0) * gx + way(n10, 1) * fy, c = way(n01, 0) * fx + way(n01, 1) * gy, d = way(n11, 0) * gx + way(n11, 1) * gy
    const p = a + (b - a) * ux, q = c + (d - c) * ux
    return 1.4 * (p + (q - p) * uy)
}
const step = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
/** A crease with a round top. */
const crease = (n: number) => Math.sqrt(n * n + 0.0009)
export const mouthY = (x: number) => 0.2 + 0.004 * x * x + 0.35 * noise2(x * 0.14, 2)
const C = Math.cos(0.08), S = Math.sin(0.08)
function folds(x: number, y: number): number {
    const t = C * x + S * y, v = -S * x + C * y
    const qx = x + 1.6 * noise2(x * 0.11 + 3, y * 0.11 + 3), qy = y + 1.6 * noise2(x * 0.11 + 9, y * 0.11 + 9)
    const a = crease(noise2(qx * 0.20 + 4, qy * 0.075 + 4)), b = crease(noise2(qx * 0.33 + 11, qy * 0.17 + 11)), c = crease(noise2(qx * 0.55 + 2, qy * 0.4 + 2))
    const r = Math.hypot(x, y), w = Math.pow(Math.max(0, 1 - t * t / 56), 0.62), d = v - mouthY(t)
    let h = (1.3 * (0.35 - a) + 0.65 * (0.3 - b) * step(13, 5, y) + 0.22 * (0.3 - c) * step(10, 4, y)) * (0.9 + 0.7 * step(6, 14, r)) * (1 - 0.6 * w * step(3.5, 1, Math.abs(d)))
    const ex = x + 0.7 * noise2(x * 0.5 + 1, y * 0.5 + 1), ey = y + 0.7 * noise2(x * 0.5 + 6, y * 0.5 + 6)
    h += 0.07 * (0.5 - crease(noise2(ex * 0.8 + 3, ey * 0.8 + 3)) - 0.5 * crease(noise2(ex * 1.7 + 8, ey * 1.7 + 8))) * step(10, 4, y)
    // Folds that come to the corners of the mouth.
    const cx = Math.abs(t) - 7.4, an = Math.atan2(v - mouthY(7.4), Math.max(cx + 0.6, 0.02))
    h += 0.48 * step(17, 9, r) * step(-1.2, 1.2, cx) * Math.exp(-Math.max(cx, 0) * 0.13) * (0.45 - crease(noise2(an * 2.1 + 0.2 * noise2(x * 0.3, y * 0.3), 3 + 4 * Math.sign(t))) * 1.7)
    // It was folded in eight: ironed lines.
    h += 0.07 * Math.exp(-((x - 5.2) ** 2) * 18) - 0.06 * Math.exp(-((y + 4.6) ** 2) * 16)
    return h
}
const SIDE = 1024, WIDE = 64
const half = (v: number) => { if (v === 0) return 0; const e = 2 ** (Math.floor(Math.log2(Math.abs(v))) - 10); return Math.round(v / e) * e }
let made: Float32Array | undefined
function field(): Float32Array {
    if (made) return made
    const out = made = new Float32Array(SIDE * SIDE * 4)
    for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
        const x = ((i + 0.5) / SIDE - 0.5) * WIDE, y = ((j + 0.5) / SIDE - 0.5) * WIDE, t = C * x + S * y, m = (j * SIDE + i) * 4, h = folds(x, y), hi = half(h)
        out[m] = hi; out[m + 1] = h - hi
        out[m + 2] = 0.40 * noise2(t * 0.30, 5) + 0.14 * noise2(t * 0.9, 8); out[m + 3] = 0.40 * noise2(t * 0.34, 15) + 0.14 * noise2(t * 0.8, 18)
    }
    return out
}
export const foldTexture = () => numbers(field(), { size: [SIDE, SIDE], channels: 4 })
/** `foldAt(p)`: the height of the folds in x, and in zw how the two lips are torn. Smooth to the second derivative. Needs the texture fold. */
export const FOLD = `
vec4 foldAt(vec2 p) {
    vec2 u = clamp(p / ${WIDE.toFixed(1)} + 0.5, 0.004, 0.996) * ${SIDE.toFixed(1)} - 0.5, i = floor(u), f = u - i;
    vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3;
    vec2 a = w0 + w1, b = w2 + w3, o = (i - 1.0 + w1 / a + 0.5) / ${SIDE.toFixed(1)}, q = (i + 1.0 + w3 / b + 0.5) / ${SIDE.toFixed(1)};
    vec4 s = a.y * (a.x * textureLod(fold, o, 0.0) + b.x * textureLod(fold, vec2(q.x, o.y), 0.0)) + b.y * (a.x * textureLod(fold, vec2(o.x, q.y), 0.0) + b.x * textureLod(fold, q, 0.0));
    return vec4(s.x + s.y, 0.0, s.zw);
}
`
