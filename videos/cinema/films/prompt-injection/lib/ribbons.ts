// A hundred orders in four seconds: the paper that the machine throws up, and that the glass wall stops. Each strip is a wave that runs along a line.
import { hash } from './world'
import { PRINT } from './hall'

type V = [number, number, number]
const norm = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const NOTHING = [[0, 0, -900, 0], [1, 0, 0, 0], [0, 0, 1, -1], [0.01, 0.01, 0, 0]]
const STREAMS = 24, LOOPS = 38, PRESSED = 11
export const COUNT = STREAMS + LOOPS + PRESSED
/** The strips at e seconds after the first hammer: four vectors for each. A wave is never steeper than the paper can be. */
export function thrown(e: number): number[][] {
    const out: number[][] = []
    for (let i = 0; i < STREAMS; i++) {
        const r = (k: number) => hash(i * 7.3 + k), born = i < 11 ? -0.10 + i * 0.012 : 0.15 + 3.2 * Math.pow(r(1), 1.1), age = e - born
        const az = i < 8 ? -1.57 + (r(2) - 0.5) * 3 : 1.57 + (r(2) - 0.5) * 3.4, el = i < 8 ? 1.30 + 0.2 * r(3) : 0.92 + 0.5 * r(3), U = norm([Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)])
        const M = norm([-U[2] * U[0], -U[2] * U[1], 1 - U[2] * U[2]]), v = (i < 11 ? 560 : 260) + 320 * r(4), long = 110 + 200 * r(5), head = age <= 0 ? -1 : v * age / (1 + 1.1 * age), tail = Math.max(0, head - long), k = 0.030 + 0.04 * r(10)
        if (head <= 0) out.push(...NOTHING)
        else out.push([PRINT, (r(6) - 0.5) * 3, 5 + 4 * r(7), 0.0008 + 0.0012 * r(8)], [...U, tail], [...M, head], [Math.min(0.55 / k, 5 + 12 * r(9)), k, e * (7 + 5 * r(11)) + 6.3 * r(12), 0.5 * r(13)])
    }
    for (let i = 0; i < LOOPS; i++) {
        const r = (k: number) => hash(i * 5.9 + 300 + k), born = 0.06 + 3.0 * Math.pow(r(1), 1.15), age = e - born
        if (age <= 0) { out.push(...NOTHING); continue }
        const home: V = i < 6 ? [-60 + 60 * r(2), -110 + 50 * r(3), 80 + 30 * r(4)] : [-120 + 290 * r(2), -18 + 130 * r(3), 10 + 190 * Math.pow(r(4), 0.8)], u = 1 - Math.exp(-age * (1.1 + 1.2 * r(5)))
        const at: V = [PRINT + (home[0] - PRINT) * u + 8 * Math.sin(e * 1.3 + i), home[1] * u + 4 * Math.sin(e * 1.1 + 2 * i), 8 + (home[2] - 8) * u + 46 * Math.sin(Math.min(1, u) * Math.PI) - 9 * age * age * 0.5 * r(6)]
        const a = 6.3 * r(7) + age * (r(8) - 0.5) * 2.4, b = (r(9) - 0.5) * 1.3 + 0.4 * Math.sin(age * 1.7 + i), U = norm([Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)])
        // Out of the strip: a direction at a right angle to it, that turns as it flies.
        const w: V = norm([Math.sin(i * 2.1 + age * 1.6), Math.cos(i * 1.3 + age * 1.1), 0.9 * Math.sin(i + age)]), q = dot(w, U), M = norm([w[0] - q * U[0], w[1] - q * U[1], w[2] - q * U[2]]), half = (22 + 40 * r(10)) * Math.min(1, age * 3), k = 0.035 + 0.05 * r(12)
        at[1] = Math.max(at[1], -21 + half * Math.abs(U[1]) + 6 * Math.abs(M[1]) + 3)
        out.push([...at, 0], [...U, -half], [...M, half], [Math.min(0.55 / k, 5 + 10 * r(11)), k, e * 4 + 6.3 * r(13), 0.5 * r(14)])
    }
    // Strips that hit the glass, lie flat on it with their words to us, and slide down.
    for (let i = 0; i < PRESSED; i++) {
        const r = (k: number) => hash(i * 8.7 + 700 + k), born = i === 0 ? 0.42 : 0.30 + 2.9 * Math.pow((i + r(1)) / PRESSED, 0.9), age = e - born
        if (age <= 0) { out.push(...NOTHING); continue }
        const big = i === 0, land = 1 - Math.exp(-age * 16), slip = Math.max(0, age - 0.35), x = big ? 47 : 22 + 66 * r(2), z = Math.max(2.6 + 0.4 * i % 3, (big ? 39 : 14 + 46 * r(3)) - (big ? 2.4 : 5 + 6 * r(4)) * slip - 2.2 * slip * slip * r(5)), a = (big ? 0.07 : (r(6) - 0.5) * 0.62) * (1 + 0.25 * Math.sin(slip * 1.3 + i)), half = (big ? 38 : 13 + 17 * r(7)) * (0.35 + 0.65 * land)
        out.push([x, -23.35 + 0.16 * i + 20 * Math.exp(-age * 20), z, 0], [Math.cos(a), 0, Math.sin(a), -half], [0, -1, 0, half], [0.05 + 0.03 * r(8) + 1.0 * Math.exp(-age * 13), 0.16 + 0.1 * r(9), 6.3 * r(10) + slip * 0.6, 0])
    }
    return out
}
