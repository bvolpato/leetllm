// Vectors, turns and small random numbers. Plain arrays, so that the scripts in data/ can use them too.
export type V = [number, number, number]
/** A turn as a quaternion: x, y, z, w. */
export type Q = [number, number, number, number]

export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = (a: V) => Math.hypot(a[0], a[1], a[2])
export const unit = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mixV = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export const qmul = (a: Q, b: Q): Q => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
]
export const qaxis = (axis: V, angle: number): Q => { const u = unit(axis), s = Math.sin(angle / 2); return [u[0] * s, u[1] * s, u[2] * s, Math.cos(angle / 2)] }
export const qconj = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]]
export const qunit = (q: Q): Q => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l] }
/** Rows of the matrix that takes a point of the body to the world. */
export const rows = ([x, y, z, w]: Q): number[] => [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
]
export const turn = (q: Q, v: V): V => { const m = rows(q); return [m[0]! * v[0] + m[1]! * v[1] + m[2]! * v[2], m[3]! * v[0] + m[4]! * v[1] + m[5]! * v[2], m[6]! * v[0] + m[7]! * v[1] + m[8]! * v[2]] }
/** From rows of a matrix. */
export function qrows(m: readonly number[]): Q {
    const t = m[0]! + m[4]! + m[8]!
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(m[7]! - m[5]!) / s, (m[2]! - m[6]!) / s, (m[3]! - m[1]!) / s, s / 4] }
    if (m[0]! > m[4]! && m[0]! > m[8]!) { const s = Math.sqrt(1 + m[0]! - m[4]! - m[8]!) * 2; return [s / 4, (m[1]! + m[3]!) / s, (m[2]! + m[6]!) / s, (m[7]! - m[5]!) / s] }
    if (m[4]! > m[8]!) { const s = Math.sqrt(1 + m[4]! - m[0]! - m[8]!) * 2; return [(m[1]! + m[3]!) / s, s / 4, (m[5]! + m[7]!) / s, (m[2]! - m[6]!) / s] }
    const s = Math.sqrt(1 + m[8]! - m[0]! - m[4]!) * 2
    return [(m[2]! + m[6]!) / s, (m[5]! + m[7]!) / s, s / 4, (m[3]! - m[1]!) / s]
}
/** The turn that takes the frame (x, y, z) of the body to the frame (X, Y, Z) of the world. */
export const qframe = (x: V, y: V, z: V, X: V, Y: V, Z: V): Q => qrows([0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => X[r]! * x[c]! + Y[r]! * y[c]! + Z[r]! * z[c]!)))
export function slerp(a: Q, b: Q, t: number): Q {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], e = b
    if (d < 0) { d = -d; e = [-b[0], -b[1], -b[2], -b[3]] }
    if (d > 0.9995) return qunit([a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, a[2] + (e[2] - a[2]) * t, a[3] + (e[3] - a[3]) * t])
    const g = Math.acos(d), s = Math.sin(g), p = Math.sin((1 - t) * g) / s, q = Math.sin(t * g) / s
    return [a[0] * p + e[0] * q, a[1] * p + e[1] * q, a[2] * p + e[2] * q, a[3] * p + e[3] * q]
}

/** A row of random numbers from a seed. */
export function dice(seed: number): () => number {
    let s = seed >>> 0
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
/** Directions that cover a ball evenly. */
export function fibonacci(count: number): Float64Array {
    const out = new Float64Array(count * 3), g = Math.PI * (3 - Math.sqrt(5))
    for (let k = 0; k < count; k++) { const z = 1 - (2 * k + 1) / count, r = Math.sqrt(1 - z * z), a = g * k; out[k * 3] = Math.cos(a) * r; out[k * 3 + 1] = Math.sin(a) * r; out[k * 3 + 2] = z }
    return out
}
