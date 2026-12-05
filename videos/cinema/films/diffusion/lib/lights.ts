// The street of the film as the lens sees it when it looks at the glass: every lamp and every tube of neon is a disc.
// It is made one time, as two textures: the street, and the same with no form (for mist and for drops).
import { hash, numbers, type ShaderNumbers } from 'vizmatic/stage'

type RGB = readonly [number, number, number]
const PINK: RGB = [1, 0.045, 0.26], RED: RGB = [1, 0.022, 0.04], CORAL: RGB = [1, 0.12, 0.04], PEACH: RGB = [1, 0.46, 0.27], MAGENTA: RGB = [0.8, 0.03, 0.5], CREAM: RGB = [1, 0.74, 0.52]
/** The street is 1.6 slopes wide, and goes on from its other side. It is 1 slope high, from -0.5. */
export const WIDE = 1.6, HIGH = 1
const PX = 1024, PY = 640, HORIZON = -0.105

/** One light through the lens: a disc with a brighter edge, rings as of an onion, and dust. In water it is long and weak. */
function splat(out: Float32Array, x: number, y: number, r: number, c: RGB, power: number, tall = 1, seed = 0) {
    const sx = PX / WIDE, sy = PY / HIGH, cx = (x + WIDE / 2) * sx, cy = (y + HIGH / 2) * sy, rx = r * sx, ry = r * tall * sy
    for (let j = Math.floor(cy - ry - 1); j <= cy + ry + 1; j++) {
        if (j < 0 || j >= PY) continue
        for (let i = Math.floor(cx - rx - 1); i <= cx + rx + 1; i++) {
            const ex = (i + 0.5 - cx) / rx, ey = (j + 0.5 - cy) / ry, e = Math.hypot(ex, ey)
            if (e > 1.06) continue
            const edge = Math.min(1, Math.max(0, (1.05 - e) / 0.13)), ring = 0.60 + 0.34 * Math.pow(Math.max(0, Math.min(1, (e - 0.3) / 0.65)), 2) + 0.03 * Math.sin(e * 38)
            const dust = tall > 1.5 ? 1 : 0.92 + 0.16 * hash(Math.floor((ex + 3) * 7), Math.floor((ey + 3) * 7) + seed * 13)
            const v = power * edge * edge * (3 - 2 * edge) * ring * dust, k = (j * PX + (((i % PX) + PX) % PX)) * 3
            out[k]! += c[0] * v; out[k + 1]! += c[1] * v; out[k + 2]! += c[2] * v
        }
    }
}
interface Light { x: number; y: number; c: RGB; p: number }
function street(): Light[] {
    const list: Light[] = []
    const tube = (points: readonly (readonly [number, number])[], c: RGB, p: number, step = 0.0045) => {
        for (let i = 1; i < points.length; i++) {
            const [x0, y0] = points[i - 1]!, [x1, y1] = points[i]!, n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step))
            for (let k = 0; k < n; k++) list.push({ x: x0 + (x1 - x0) * (k + 0.5) / n, y: y0 + (y1 - y0) * (k + 0.5) / n, c, p })
        }
    }
    const ring = (x: number, y: number, r: number, c: RGB, p: number, from = 0, to = 6.2832) => tube(Array.from({ length: 25 }, (_, i) => [x + Math.cos(from + (to - from) * i / 24) * r, y + Math.sin(from + (to - from) * i / 24) * r] as const), c, p)
    const box = (x: number, y: number, w: number, h: number, c: RGB, p: number) => tube([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h], [x - w, y - h]], c, p)
    // Signs: frames, strokes that could be writing, arrows, rings.
    box(-0.255, 0.105, 0.052, 0.175, PINK, 0.085)
    for (let k = 0; k < 5; k++) { const y = 0.225 - k * 0.062; tube([[-0.28, y], [-0.23, y]], PEACH, 0.10); tube([[-0.255, y + 0.02], [-0.265 + 0.02 * hash(k), y - 0.022]], PEACH, 0.09) }
    tube([[-0.105, 0.172], [0.175, 0.172]], CORAL, 0.16); tube([[-0.085, 0.118], [0.15, 0.118]], RED, 0.13)
    for (let k = 0; k < 6; k++) tube([[-0.08 + k * 0.043, 0.158], [-0.075 + k * 0.043 + 0.012 * hash(k, 3), 0.134], [-0.055 + k * 0.043, 0.15]], CREAM, 0.075)
    box(0.255, 0.02, 0.046, 0.082, RED, 0.10); ring(0.255, 0.035, 0.030, PEACH, 0.13); tube([[0.235, -0.035], [0.275, -0.035]], CORAL, 0.14)
    tube([[0.395, 0.29], [0.395, -0.06]], MAGENTA, 0.15); tube([[0.43, 0.25], [0.43, -0.03]], PINK, 0.09)
    tube([[-0.20, -0.02], [0.09, -0.02]], RED, 0.10); tube([[-0.19, -0.052], [0.08, -0.052]], PEACH, 0.12)
    tube([[-0.49, 0.06], [-0.37, 0.06], [-0.40, 0.085], [-0.37, 0.06], [-0.40, 0.035]], CORAL, 0.14); box(-0.46, 0.17, 0.04, 0.055, MAGENTA, 0.09)
    box(0.60, 0.05, 0.10, 0.05, RED, 0.10); tube([[0.52, 0.05], [0.68, 0.05]], CREAM, 0.12); tube([[-0.64, 0.24], [-0.64, -0.03]], PINK, 0.15); ring(-0.72, 0.10, 0.036, CORAL, 0.11)
    // Lamps of the street, in perspective, and windows over them.
    for (let k = 0; k < 9; k++) { const far = 1 / (1 + k * 0.45); list.push({ x: -0.72 + k * 0.175, y: 0.02 + 0.16 * far * (k % 2 ? 1 : 0.8), c: CREAM, p: 0.9 + 1.3 * far }) }
    for (let k = 0; k < 150; k++) { const x = hash(k, 1) * 1.6 - 0.8, y = 0.02 + Math.pow(hash(k, 2), 1.3) * 0.42, q = hash(k, 3); list.push({ x, y, c: q < 0.4 ? RED : q < 0.6 ? PEACH : q < 0.8 ? CORAL : PINK, p: 0.05 + 0.5 * Math.pow(hash(k, 4), 4) }) }
    // Cars: pairs of red, pairs of white, wet light near the road.
    for (let k = 0; k < 11; k++) { const x = hash(k, 11) * 1.6 - 0.8, y = HORIZON + 0.012 + 0.035 * hash(k, 12), w = 0.012 + 0.03 * hash(k, 13), tail = hash(k, 14) < 0.62, p = (tail ? 1.2 : 1.7) * (0.5 + hash(k, 15)); for (const s of [-1, 1]) list.push({ x: x + s * w, y, c: tail ? RED : CREAM, p }) }
    for (let k = 0; k < 90; k++) list.push({ x: hash(k, 21) * 1.6 - 0.8, y: HORIZON + Math.abs(hash(k, 22) - 0.5) * 0.12, c: hash(k, 23) < 0.6 ? RED : hash(k, 24) < 0.6 ? CORAL : PEACH, p: 0.05 + 0.9 * Math.pow(hash(k, 25), 5) })
    return list
}
function blurred(src: Float32Array, w: number, h: number, r: number, times: number): Float32Array {
    let a = src
    for (let n = 0; n < times; n++) for (const dir of [0, 1]) {
        const b = new Float32Array(a.length)
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            let s0 = 0, s1 = 0, s2 = 0
            for (let k = -r; k <= r; k++) {
                const x = dir === 0 ? (((i + k) % w) + w) % w : i, y = dir === 1 ? Math.max(0, Math.min(h - 1, j + k)) : j, q = (y * w + x) * 3
                s0 += a[q]!; s1 += a[q + 1]!; s2 += a[q + 2]!
            }
            const q = (j * w + i) * 3, d = 2 * r + 1
            b[q] = s0 / d; b[q + 1] = s1 / d; b[q + 2] = s2 / d
        }
        a = b
    }
    return a
}
function make(r: number): Float32Array {
    const out = new Float32Array(PX * PY * 3)
    for (const [i, l] of street().entries()) {
        splat(out, l.x, l.y, r, l.c, l.p, 1, i)
        // In the wet road: the same light, long, broken and weaker.
        if (l.y < 0.22) { const down = HORIZON - (l.y - HORIZON) * 1.45; for (let k = 0; k < 3; k++) splat(out, l.x + (hash(i, k + 30) - 0.5) * 0.012, down - (k - 1) * 0.045 * (0.6 + hash(i, k + 33)), r * (0.8 + 0.25 * k), l.c, l.p * 0.13, 2.6, i) }
    }
    return out
}
const GX = 128, GY = 80
/** Noise as a texture: r and g are smooth numbers from 0 to 1 (32 and 128 cells), b is noise of many sizes around 0 (8 cells), a has 256 cells. */
let noiseMade: ShaderNumbers | undefined
export function noiseTexture(): ShaderNumbers {
    if (noiseMade) return noiseMade
    const S = 512, out = new Float32Array(S * S * 4)
    const value = (x: number, y: number, cells: number, seed: number) => {
        const u = x / S * cells, v = y / S * cells, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g)
        const h = (p: number, q: number) => hash(((p % cells) + cells) % cells, ((q % cells) + cells) % cells + seed * 997)
        return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        let f = 0
        for (let o = 0, w = 0.5, c = 8; o < 5; o++, w *= 0.5, c *= 2) f += w * (value(x, y, c, 10 + o) * 2 - 1)
        out.set([value(x, y, 32, 1), value(x, y, 128, 2), f * 0.75, value(x, y, 256, 3)], (y * S + x) * 4)
    }
    return noiseMade = numbers(out, { size: [S, S], channels: 4, smooth: true, repeat: true })
}
let made: { street: ShaderNumbers; haze: ShaderNumbers } | undefined
export function streetLights(): { street: ShaderNumbers; haze: ShaderNumbers; nz: ShaderNumbers } {
    if (made) return { ...made, nz: noiseTexture() }
    const full = make(0.0215), small = new Float32Array(GX * GY * 3)
    for (let j = 0; j < PY; j++) for (let i = 0; i < PX; i++) { const q = (j * PX + i) * 3, g = (Math.floor(j * GY / PY) * GX + Math.floor(i * GX / PX)) * 3; for (let c = 0; c < 3; c++) small[g + c]! += full[q + c]! / 64 }
    const haze = blurred(small, GX, GY, 5, 3), wide = blurred(small, GX, GY, 13, 3)
    // Wet air in front of the walls: every sign lights it.
    const at = (a: Float32Array, i: number, j: number, c: number) => { const x = i / PX * GX - 0.5, y = j / PY * GY - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, g = (u: number, v: number) => a[(Math.max(0, Math.min(GY - 1, v)) * GX + ((u % GX) + GX) % GX) * 3 + c]!; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy }
    for (let j = 0; j < PY; j++) for (let i = 0; i < PX; i++) { const q = (j * PX + i) * 3, y = j / PY - 0.5, t = i / 52, wall = 0.8 + 0.25 * Math.sin(t * 1.7) + 0.2 * Math.sin(t * 4.1 + 1); for (let c = 0; c < 3; c++) full[q + c] = 0.66 * full[q + c]! + 0.09 * at(haze, i, j, c) + 0.12 * at(wide, i, j, c) + [0.010, 0.0030, 0.0060][c]! * (y > HORIZON ? wall : 0.5) }
    for (let k = 0; k < haze.length; k++) haze[k] = 0.10 * haze[k]! + 0.14 * wide[k]! + 0.0015
    made = { street: numbers(full, { size: [PX, PY], channels: 3, smooth: true, repeat: true }), haze: numbers(haze, { size: [GX, GY], channels: 3, smooth: true, repeat: true }) }
    return { ...made, nz: noiseTexture() }
}
