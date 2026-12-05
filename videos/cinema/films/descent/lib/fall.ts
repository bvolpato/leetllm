// Snow that is disturbed: clumps that slide from under a boot, and powder that a landing throws up.
import type { Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { rocks } from './cast'
import { ground } from './land'
import { tumble } from './ways'
import type { Solid } from './night'

/** Clumps of snow that slide down the slope from a place, from a time on. */
export function crumbs(x: number, y: number, from: number, count: number, seed: number, size = 0.028): (t: number) => Solid[] {
    const ways = Array.from({ length: count }, (_, k) => { const a = hash(seed + k * 3.7) * 6.283, r = 0.05 + 0.13 * hash(seed + k * 5.1); return { late: hash(seed + k * 7.9) * 0.22, size: size * (0.45 + 0.8 * hash(seed + k * 9.3)), way: tumble(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.4, 1 / 60, 1.5 + hash(seed + k) * 2.2, 5.5) } })
    return (t) => ways.flatMap(({ late, size: s, way }) => {
        const u = t - from - late
        if (u < 0 || u > 3.4) return []
        const q = way[Math.min(way.length - 1, Math.floor(u * 60))]!
        return [rocks().snow([q.x, q.y, q.z + s * 0.6], [q.way / s * 0.6, q.way / s * 0.4, s * 300], s)]
    })
}
/** Powder: fine snow that flies out along the ground and hangs. `lamp` is the light on it. Points of light for a frame. */
export function powder(t: number, at: number, x: number, y: number, big: number, seed: number, light = 1): number[] {
    const u = t - at
    if (u < 0 || u > 1.9) return []
    const out: number[] = [], z = ground(x, y)
    for (let k = 0; k < 520; k++) {
        const h = (q: number) => hash(seed * 31.7 + k * 1.37 + q * 78.2), life = 0.45 + 1.1 * h(4)
        if (u > life) continue
        const a = h(1) * 6.283, v = (0.6 + 4.6 * h(2) * h(2)) * big, up = (0.3 + 3.2 * h(3) * h(3)) * Math.sqrt(big), d = v * (1 - Math.exp(-3.1 * u)) / 3.1, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d
        const rise = up * (1 - Math.exp(-2.4 * u)) / 2.4 - 0.55 * u * u, p = (1 - u / life) * light * 0.17 / (1 + d * d * 0.35)
        out.push(px, py, Math.max(ground(px, py) + 0.02, z + rise), 0.007 + 0.009 * h(5), 1.0 * p, 0.78 * p, 0.58 * p, 0.9)
    }
    // The cloud that hangs: soft, wide and dim.
    for (let k = 0; k < 46; k++) {
        const h = (q: number) => hash(seed * 17.3 + k * 2.91 + q * 41.7), a = h(1) * 6.283, d = (0.2 + 1.5 * h(2)) * big * (1 - Math.exp(-2.6 * u)), p = 0.008 * light * Math.sin(Math.PI * Math.min(1, u / 1.9 + 0.12)) * (1 - u / 1.9), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d
        out.push(px, py, ground(px, py) + 0.12 + 0.4 * h(3) * big * Math.min(1, u * 2), 0.16 + 0.22 * h(4) * big, p, p * 0.8, p * 0.62, 2)
    }
    return out
}
/** Points along a path that is given at even times, with no gap larger than `gap`. Each has the time when it was there. */
export function fillPath(points: readonly (readonly [number, Vec3])[], gap: number): { t: number; p: Vec3 }[] {
    const out: { t: number; p: Vec3 }[] = []
    for (let k = 0; k + 1 < points.length; k++) {
        const [ta, a] = points[k]!, [tb, b] = points[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / gap))
        for (let i = 0; i < n; i++) { const u = i / n; out.push({ t: ta + (tb - ta) * u, p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u] }) }
    }
    return out
}
