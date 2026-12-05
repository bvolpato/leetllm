// The die: a ball that is ground flat where a word is likely. Seen from its middle, a flat takes up as much of the view
// as its word is likely, and what is left of the ball is the tail. A die of this shape that is dropped with no spin on a
// floor with no bounce comes to rest on the flat that is straight under its middle, so its odds are these solid angles.
import { cross, dot, fibonacci, mul, unit, type V } from './math.ts'

export interface Shape {
    /** The way that each flat looks, and how far it is from the middle. */
    n: V[]
    h: number[]
    /** The radius of the ball. */
    ball: number
}

/** How much of the view from the middle each flat takes, and at last what is left of the ball. */
export function angles(s: Shape, dirs: Float64Array): number[] {
    const hits = new Array<number>(s.n.length + 1).fill(0), count = dirs.length / 3
    for (let k = 0; k < count; k++) hits[cell(s, dirs[k * 3]!, dirs[k * 3 + 1]!, dirs[k * 3 + 2]!)]!++
    return hits.map((h) => h / count)
}
/** The flat that a direction from the middle meets, or the number of flats for the ball. */
export function cell(s: Shape, x: number, y: number, z: number): number {
    let best = s.n.length, most = 1 / s.ball
    for (let i = 0; i < s.n.length; i++) {
        const n = s.n[i]!, k = (n[0] * x + n[1] * y + n[2] * z) / s.h[i]!
        if (k > most) { most = k; best = i }
    }
    return best
}

/** Grind the flats until each one takes its part of the view. The directions of the flats stay. */
export function grind(n: V[], odds: readonly number[], ball: number, options: { dirs?: Float64Array; steps?: number; from?: readonly number[] } = {}): Shape {
    const dirs = options.dirs ?? fibonacci(40000), steps = options.steps ?? 400
    const s: Shape = { n, h: options.from ? [...options.from] : odds.map((p) => Math.max(0.05, ball * (1 - 2 * p))), ball }
    let rate = 0.5
    for (let k = 0; k < steps; k++) {
        const got = angles(s, dirs)
        if (k > steps * 0.5) rate = 0.25
        if (k > steps * 0.8) rate = 0.1
        for (let i = 0; i < n.length; i++) {
            // A flat that takes too much is moved out, and one that takes too little is moved in.
            const want = odds[i]!, have = got[i]!, step = rate * (want - have) / (Math.sqrt(want) * 1.2 + 0.02)
            s.h[i] = Math.min(ball * 0.99995, Math.max(0.01, s.h[i]! * (1 - Math.max(-0.2, Math.min(0.2, step)))))
        }
    }
    return s
}

/** The outline of a flat, in its own plane, from the middle of the plane: its corners in the directions ex and ey. A part of the ball is many short sides. */
export function outline(s: Shape, i: number, ex: V, ey: V): [number, number][] {
    const n = s.n[i]!, h = s.h[i]!, r = Math.sqrt(Math.max(1e-6, s.ball * s.ball - h * h))
    const round = s.ball > 50 ? 8 : 64
    let poly: [number, number][] = Array.from({ length: round }, (_, k) => { const a = k / round * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r] })
    for (let j = 0; j < s.n.length && poly.length; j++) {
        if (j === i) continue
        const m = s.n[j]!, a = dot(m, ex), b = dot(m, ey), c = s.h[j]! - dot(m, n) * h
        const next: [number, number][] = []
        for (let k = 0; k < poly.length; k++) {
            const p = poly[k]!, q = poly[(k + 1) % poly.length]!, dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c
            if (dp <= 0) next.push(p)
            if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }
        }
        poly = next
    }
    return poly
}

/** Two directions in the plane of a flat. Seen from outside, the first is to the right and the second is up. */
export function frame(n: V, up: V): [V, V] {
    let ey = [0, 1, 2].map((k) => up[k]! - n[k]! * dot(up, n)) as V
    if (Math.hypot(...ey) < 1e-6) ey = cross(n, [1, 0, 0.2])
    ey = unit(ey)
    return [cross(ey, n), ey]
}

/** The middle of an outline, and the height of the largest box of a shape that is there. */
export function middleOf(poly: readonly (readonly [number, number])[], wide: number): { x: number; y: number; size: number } {
    let a = 0, x = 0, y = 0
    poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length]!, c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c })
    if (Math.abs(a) < 1e-9) return { x: 0, y: 0, size: 0 }
    x /= 3 * a; y /= 3 * a
    const size = Math.min(...poly.map((p, k) => { const q = poly[(k + 1) % poly.length]!, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1e-9, n = dy / l * Math.sign(a), m = -dx / l * Math.sign(a); return (n * (p[0] - x) + m * (p[1] - y)) / (Math.abs(n) * wide / 2 + Math.abs(m) / 2) }))
    return { x, y, size: Math.max(0, size) }
}
/** The largest box of a shape (its width for a height of 1) in an outline: its middle and its height. */
export function fit(poly: readonly (readonly [number, number])[], wide: number): { x: number; y: number; size: number } {
    if (poly.length < 3) return { x: 0, y: 0, size: 0 }
    const sides = poly.map((p, k) => { const q = poly[(k + 1) % poly.length]!, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1e-9; return { a: dy / l, b: -dx / l, c: (dy * p[0] - dx * p[1]) / l } })
    const area = poly.reduce((sum, p, k) => { const q = poly[(k + 1) % poly.length]!; return sum + p[0] * q[1] - q[0] * p[1] }, 0)
    const sign = area > 0 ? 1 : -1
    const room = (x: number, y: number) => Math.min(...sides.map(({ a, b, c }) => (c - a * x - b * y) * sign / (Math.abs(a) * wide / 2 + Math.abs(b) / 2)))
    let cx = poly.reduce((m, p) => m + p[0], 0) / poly.length, cy = poly.reduce((m, p) => m + p[1], 0) / poly.length, best = room(cx, cy)
    let step = Math.max(...poly.map((p) => Math.hypot(p[0] - cx, p[1] - cy))) * 0.5
    for (let k = 0; k < 60; k++) {
        let moved = false
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const) {
            const r = room(cx + dx * step, cy + dy * step)
            if (r > best) { best = r; cx += dx * step; cy += dy * step; moved = true }
        }
        if (!moved) step *= 0.6
    }
    return { x: cx, y: cy, size: Math.max(0, best) }
}
export { mul }
