// Dust: what the fall throws up, and what the lips blow.
import type { Puff } from './hall'
import { COLS, PIPES, RISE, ROW, CHEST, rnd, SMALL, type Layout } from './layout'
import { IMPACTS } from './wreck'

const ground = (y: number) => Math.max(0, Math.min(23, Math.floor((y + 0.55) / ROW))) * RISE
const big = IMPACTS.filter((m) => m.h > 1.6).map((m, i) => ({ ...m, i, low: Math.min(m.at[2], ground(m.at[1]) + 0.8) }))
/** The dust of the pipes that hit at most five seconds ago. The heaviest 46 puffs. */
export function fallDust(time: number): Puff[] {
    const out: { w: number; p: Puff }[] = []
    for (const m of big) {
        const age = time - m.time
        if (age < 0 || age > 7) continue
        const n = m.h > 5 ? 3 : 1
        for (let k = 0; k < n; k++) {
            const r = (0.35 + 0.14 * m.h) * (0.5 + 1.1 * (1 - Math.exp(-age * 1.6))), thick = (0.07 + 0.016 * m.h) * Math.min(1, age / 0.08) * Math.exp(-age * 0.42), rise = 0.35 * (1 - Math.exp(-age * 0.7))
            out.push({ w: thick * r, p: [m.at[0] + (rnd(m.i, k, 1) - 0.5) * (1 + m.h * 0.5), m.at[1] + (rnd(m.i, k, 2) - 0.5) * (1 + m.h * 0.5), Math.max(0.15, m.low - 0.2) + rise, r, thick, rise, 0.22, rnd(m.i, k, 3) * 9] })
        }
    }
    return out.sort((a, b) => b.w - a.w).slice(0, 46).map((o) => o.p)
}

export type V3 = readonly [number, number, number]
/** Where a pipe blows: the middle of its mouth. */
export const lipOf = (k: number, i: number): V3 => { const p = PIPES[k * COLS + i]!; return [p.x, k * ROW - 0.78 * p.r, k * RISE + CHEST + p.foot + (p.wood ? 0.3 : 0.2) * p.r] }
/** The breath of pipes: dust goes out of the mouth and up. `list` has a row, a column and how hard it speaks. */
export function breath(list: readonly (readonly [k: number, i: number, hard: number])[], t: number, balls = 6, wide = 1): Puff[] {
    return list.flatMap(([k, i, hard]) => {
        const [x, y, z] = lipOf(k, i), p = PIPES[k * COLS + i]!, w = (0.55 + 2.6 * p.r) * wide
        return Array.from({ length: balls }, (_, n): Puff => { const u = (n + 0.35) / balls, sway = 0.035 * Math.sin(t * 4 + i + n * 1.3) * u; const side = (n % 2 ? -1 : 1) * 0.11 * u * w; return [x + sway + side, y - (0.015 + 0.16 * Math.pow(u, 0.7)) * w, z + 0.85 * Math.pow(u, 1.25) * w, (0.022 + 0.10 * u) * w, hard / wide * 10 * (1 - u) / (0.5 + u) * Math.min(1, 0.08 + u * 2.6), t * 1.1, 2.4 / wide, i * 0.37 + k] })
    })
}
/** Grains that jump at the mouths, and then hang. Each has a life of 3 to 6 s: thrown up with the breath of the pipe, slowed by the air, and then slowly down. */
export function grains(list: readonly (readonly [k: number, i: number, hard: number])[], each = 130, L: Layout = SMALL) {
    const seeds = list.flatMap(([k, i, hard], a) => { const p = L.pipes[k * L.cols + i]!, lip: V3 = [p.x, k * L.row - 0.78 * p.r, k * L.rise + L.chest + p.foot + (p.wood ? 0.3 : 0.2) * p.r]; return Array.from({ length: each }, (_, n) => ({ lip, r: p.r, hard, a: rnd(a, n, 1), b: rnd(a, n, 2), c: rnd(a, n, 3), d: rnd(a, n, 4), e: rnd(a, n, 5) })) })
    return (t: number): V3[] => seeds.map((g) => {
        const life = 3 + 3 * g.d, u = ((t / life + g.e) % 1) * life, v = (0.7 + 1.7 * g.b) * Math.sqrt(g.hard) * (0.5 + 2.2 * g.r), up = (1 - Math.exp(-u * 4.2)) / 4.2, out = 0.30 + 0.5 * g.c, side = (g.a - 0.5) * 1.4
        return [g.lip[0] + (g.a - 0.5) * g.r + side * v * up * 0.8 + 0.05 * Math.sin(u * 0.8 + g.a * 30), g.lip[1] - 0.01 - out * v * up + 0.03 * Math.sin(u * 0.6 + g.c * 20), g.lip[2] + v * up * 1.3 - 0.05 * u * u * (0.4 + g.d) / life]
    })
}
export function motes(count: number, lo: V3, hi: V3) {
    const seeds = Array.from({ length: count }, (_, n) => [rnd(n, 1), rnd(n, 2), rnd(n, 3), rnd(n, 4)] as const)
    return (t: number): V3[] => seeds.map(([a, b, c, d]) => [lo[0] + a * (hi[0] - lo[0]) + 0.12 * Math.sin(t * (0.2 + 0.3 * d) + a * 40), lo[1] + b * (hi[1] - lo[1]) + 0.10 * Math.sin(t * 0.3 + b * 50), lo[2] + ((c + t * 0.004 * (0.5 - d)) % 1) * (hi[2] - lo[2]) + 0.05 * Math.sin(t * 0.5 + d * 30)])
}
/** How much sun is at a place: the beam of the warm slot. */
export function inBeam(p: V3, sun: V3 = [0.83, -0.22, 0.5], warm: readonly [number, number, number, number] = [-3.3, 10.5, 2.0, 9.5]) { const k = (12.5 - p[0]) / sun[0], y = p[1] + sun[1] * k - warm[0], z = p[2] + sun[2] * k - warm[1], e = Math.min(warm[2] - Math.abs(y), warm[3] - Math.abs(z)); return Math.max(0, Math.min(1, 0.5 + e / 0.2)) }
