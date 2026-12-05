// A lantern for each number of the model. Where each one is comes from the real training of data/make.py: each number is
// so far from its last value at each step, and its lantern is so far from the floor on its own way down.
import type { Vec3 } from 'vizmatic/stage'
import { clamp, hash, smoothstep } from '../../../kit'
import { LEFT, REPORT } from '../data/runs'
import { ground } from './land'

const COUNT = REPORT.numbers
const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
const POINTS = 26
interface Field { way: Float32Array; at: Float32Array; left: Uint8Array; order: Float32Array }
const field = lazy((): Field => {
    const way = new Float32Array(COUNT * POINTS * 3), at = new Float32Array(COUNT), order = new Float32Array(COUNT)
    const left = Uint8Array.from(atob(LEFT.data), (ch) => ch.charCodeAt(0))
    let k = 0, n = 0
    while (k < COUNT) {
        n++
        // Near the middle they are closer together than far from it.
        const r = k === 0 ? 13 : 16 + 1300 * Math.pow(hash(n * 1.37 + 0.3), 0.66), a = hash(n * 2.91 + 8.1) * Math.PI * 2
        let x = Math.cos(a) * r, y = Math.sin(a) * r
        // Past the walls of the hollow, most of them start on high ground, where they can be seen.
        if (r > 120 && hash(n * 7.7 + 2.2) < 0.8) {
            let best = ground(x, y)
            for (let q = 1; q < 5; q++) { const b = hash(n * 2.91 + 8.1 + q * 13.7) * Math.PI * 2, px = Math.cos(b) * r, py = Math.sin(b) * r, z = ground(px, py); if (z > best) { best = z; x = px; y = py } }
        }
        if (r < 60 && hash(n * 5.1) > 0.35 && k > 0) continue
        order[k] = r
        at[k] = r
        for (let i = 0; i < POINTS; i++) {
            const z = ground(x, y), e = r > 260 ? 4 : 1.2, gx = (ground(x + e, y) - ground(x - e, y)) / (2 * e), gy = (ground(x, y + e) - ground(x, y - e)) / (2 * e), g = Math.hypot(gx, gy), o = (k * POINTS + i) * 3
            way[o] = x; way[o + 1] = y; way[o + 2] = z + (r > 260 ? 2.4 : 1.1)
            const step = Math.min(r > 260 ? 5.5 : 2.2, g * 14)
            if (g > 0.02) { x -= gx / g * step; y -= gy / g * step }
        }
        k++
    }
    return { way, at, left, order }
})
/** How far the light has gone out from the hollow, t seconds after the first one. */
export const wave = (t: number): number => (t <= 0 ? 0 : 6 * (Math.exp(1.19 * t) - 1) + 4 * t)
/** The lanterns at a time: `lit` is the reach of the light in metres, and `step` is the step of the training, 0 to 120. */
export function lanterns(lit: number, step: number, t: number, sink = 0, clear = 0, pool = 3.6): { glows: Float32Array; lamps: Float32Array } {
    const { way, left, order } = field(), glows = new Float32Array(COUNT * 8), lamps = new Float32Array(COUNT * 6), f = clamp(step / 120) * (LEFT.frames - 1), f0 = Math.floor(f), f1 = Math.min(LEFT.frames - 1, f0 + 1), u = f - f0
    let n = 0
    for (let k = 0; k < COUNT; k++) {
        const on = smoothstep(clamp((lit - order[k]!) / (4 + order[k]! * 0.16)))
        if (on <= 0) continue
        // A shot from the ground has its own people near the eye.
        if (clear > 0 && order[k]! < clear) continue
        const far = ((left[f0 * COUNT + k]! * (1 - u) + left[f1 * COUNT + k]! * u) / 255), q = clamp(1 - far) * (POINTS - 1), i = Math.min(POINTS - 2, Math.floor(q)), w = q - i, o = (k * POINTS + i) * 3
        const x = way[o]! * (1 - w) + way[o + 3]! * w, y = way[o + 1]! * (1 - w) + way[o + 4]! * w, z = way[o + 2]! * (1 - w) + way[o + 5]! * w
        const flicker = 0.85 + 0.15 * Math.sin(t * (5 + hash(k) * 4) + k), first = 1 + 2.2 * Math.exp(-Math.max(0, lit - order[k]!) / (8 + order[k]! * 0.3)), p = on * flicker * first * (1 + Math.min(1.6, order[k]! / 420)), g = n * 8
        glows[g] = x; glows[g + 1] = y; // The land near the hollow sinks, and the lantern with it.
        glows[g + 2] = z + (sink !== 0 && Math.abs(x) < 330 && Math.abs(y) < 330 ? ground(x, y, sink) - ground(x, y) : 0)
        glows[g + 3] = order[k]! < 70 ? 0.12 : 0.28 + order[k]! / 4200; glows[g + 4] = 5.2 * p; glows[g + 5] = 2.9 * p; glows[g + 6] = 1.05 * p; glows[g + 7] = 1.25
        const l = n * 6
        lamps[l] = x; lamps[l + 1] = y; lamps[l + 2] = pool; lamps[l + 3] = 0.72 * p; lamps[l + 4] = 0.37 * p; lamps[l + 5] = 0.12 * p
        n++
    }
    return { glows: glows.subarray(0, n * 8), lamps: lamps.subarray(0, n * 6) }
}
/** The next steps of the lanterns around a place, as lines of light on the slope under each one. */
export function stepsOf(x0: number, y0: number, reach: number, step: number, t: number, power = 1): number[] {
    const { way, left } = field(), out: number[] = [], f = clamp(step / 120) * (LEFT.frames - 1), f0 = Math.floor(f), f1 = Math.min(LEFT.frames - 1, f0 + 1), u = f - f0
    for (let k = 0; k < COUNT; k++) {
        const o0 = k * POINTS * 3, d = Math.hypot(way[o0]! - x0, way[o0 + 1]! - y0)
        if (d > reach) continue
        const far = (left[f0 * COUNT + k]! * (1 - u) + left[f1 * COUNT + k]! * u) / 255, q = clamp(1 - far) * (POINTS - 1), beat = 0.75 + 0.25 * Math.sin(t * 5 + k)
        // Behind it, where it was. Before it, the slope that it feels.
        for (let s = -9; s < 10; s++) {
            const w = q + s * 0.16
            if (w < 0 || w > POINTS - 1.01) continue
            const i = Math.floor(w), v = w - i, o = (k * POINTS + i) * 3, p = power * (s < 0 ? 0.16 * (1 + s / 10) : 0.5 * (1 - s / 11) * beat)
            const x = way[o]! * (1 - v) + way[o + 3]! * v, y = way[o + 1]! * (1 - v) + way[o + 4]! * v
            out.push(x, y, ground(x, y) + 0.25, 0.14, 3.4 * p, 1.7 * p, 0.5 * p, 1.2)
        }
    }
    return out
}
/** The lanterns near the hollow, with their places, for shots from the ground. */
export function nearLanterns(step: number): Vec3[] {
    const { way, left, order } = field(), out: Vec3[] = [], f = clamp(step / 120) * (LEFT.frames - 1), f0 = Math.floor(f)
    for (let k = 0; k < COUNT; k++) if (order[k]! < 60) { const q = Math.min(POINTS - 1, Math.floor((1 - left[f0 * COUNT + k]! / 255) * (POINTS - 1))), o = (k * POINTS + q) * 3; out.push([way[o]!, way[o + 1]!, way[o + 2]!]) }
    return out
}
