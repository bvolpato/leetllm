// The hand of the film: each sign is the way of one finger through snow. A sign is a set of strokes, and a stroke is a line
// in a box that is 1 high, with the foot of the sign at 0. The picture knows how far a place is from the way of the finger,
// and when the finger comes past.
import { numbers } from 'vizmatic/stage'
import { sound } from './tiles'

export type P = readonly [number, number]
type Stroke = readonly (readonly P[])[]
/** A stroke is soft pieces that meet in corners. */
const S = (...pieces: readonly (readonly P[])[]): Stroke => pieces
interface Sign { wide: number; strokes: readonly Stroke[] }

const SIGNS: Record<string, Sign> = {
    '0': { wide: 0.62, strokes: [S([[0.36, 0.99], [0.12, 0.80], [0.05, 0.44], [0.20, 0.05], [0.42, 0.02], [0.60, 0.32], [0.58, 0.72], [0.40, 0.98], [0.30, 1.0]])] },
    '1': { wide: 0.34, strokes: [S([[0.03, 0.74], [0.20, 0.88], [0.27, 1.0]], [[0.27, 1.0], [0.25, 0.55], [0.26, 0.0]])] },
    '2': { wide: 0.62, strokes: [S([[0.06, 0.76], [0.18, 0.95], [0.42, 0.98], [0.56, 0.78], [0.46, 0.50], [0.24, 0.22], [0.04, 0.02]], [[0.04, 0.02], [0.34, 0.05], [0.62, 0.02]])] },
    '3': { wide: 0.60, strokes: [S([[0.06, 0.90], [0.28, 1.0], [0.50, 0.90], [0.50, 0.68], [0.24, 0.54]], [[0.24, 0.54], [0.52, 0.47], [0.60, 0.25], [0.42, 0.02], [0.18, 0.0], [0.02, 0.13]])] },
    '4': { wide: 0.66, strokes: [S([[0.30, 1.0], [0.18, 0.66], [0.02, 0.36]], [[0.02, 0.36], [0.34, 0.37], [0.66, 0.40]]), S([[0.50, 0.72], [0.47, 0.38], [0.44, 0.0]])] },
    '5': { wide: 0.60, strokes: [S([[0.58, 0.97], [0.36, 0.95], [0.16, 0.97]], [[0.16, 0.97], [0.12, 0.76], [0.09, 0.55]], [[0.09, 0.55], [0.34, 0.63], [0.58, 0.42], [0.54, 0.12], [0.30, 0.0], [0.03, 0.09]])] },
    '6': { wide: 0.58, strokes: [S([[0.46, 1.0], [0.22, 0.78], [0.06, 0.40], [0.14, 0.05], [0.38, 0.0], [0.56, 0.20], [0.48, 0.44], [0.26, 0.46], [0.10, 0.28]])] },
    '7': { wide: 0.62, strokes: [S([[0.02, 0.95], [0.30, 0.97], [0.62, 0.98]], [[0.62, 0.98], [0.44, 0.60], [0.28, 0.24], [0.22, 0.0]])] },
    '8': { wide: 0.58, strokes: [S([[0.52, 0.86], [0.36, 1.0], [0.14, 0.90], [0.14, 0.70], [0.34, 0.52], [0.54, 0.30], [0.48, 0.06], [0.28, -0.01], [0.06, 0.12], [0.08, 0.34], [0.28, 0.52], [0.48, 0.70], [0.52, 0.86]])] },
    '9': { wide: 0.58, strokes: [S([[0.52, 0.84], [0.34, 1.0], [0.10, 0.88], [0.08, 0.64], [0.28, 0.52], [0.48, 0.64], [0.54, 0.86]], [[0.54, 0.86], [0.50, 0.46], [0.36, 0.0]])] },
    '+': { wide: 0.50, strokes: [S([[0.02, 0.44], [0.24, 0.45], [0.50, 0.46]]), S([[0.26, 0.70], [0.26, 0.45], [0.24, 0.20]])] },
    '✓': { wide: 0.80, strokes: [S([[0.02, 0.48], [0.16, 0.26], [0.26, 0.02]], [[0.26, 0.02], [0.46, 0.50], [0.80, 1.06]])] },
    '=': { wide: 0.50, strokes: [S([[0.02, 0.56], [0.26, 0.58], [0.50, 0.57]]), S([[0.03, 0.31], [0.26, 0.31], [0.51, 0.33]])] },
    '?': { wide: 0.52, strokes: [S([[0.04, 0.78], [0.18, 0.98], [0.44, 0.96], [0.50, 0.74], [0.34, 0.54], [0.26, 0.32]]), S([[0.24, 0.05], [0.26, 0.03]])] },
    '!': { wide: 0.14, strokes: [S([[0.08, 1.0], [0.07, 0.66], [0.07, 0.32]]), S([[0.06, 0.05], [0.08, 0.03]])] },
    '.': { wide: 0.10, strokes: [S([[0.04, 0.05], [0.06, 0.03]])] },
    ',': { wide: 0.12, strokes: [S([[0.08, 0.07], [0.07, -0.05], [0.02, -0.15]])] },
    "'": { wide: 0.12, strokes: [S([[0.08, 1.02], [0.04, 0.82]])] },
    '-': { wide: 0.38, strokes: [S([[0.02, 0.40], [0.36, 0.42]])] },
    ':': { wide: 0.10, strokes: [S([[0.04, 0.50], [0.06, 0.48]]), S([[0.04, 0.10], [0.06, 0.08]])] },
    A: { wide: 0.68, strokes: [S([[0.02, 0.0], [0.18, 0.50], [0.35, 1.0]], [[0.35, 1.0], [0.52, 0.48], [0.67, 0.0]]), S([[0.13, 0.34], [0.36, 0.36], [0.58, 0.35]])] },
    E: { wide: 0.54, strokes: [S([[0.52, 0.98], [0.28, 0.97], [0.06, 0.98]], [[0.06, 0.98], [0.05, 0.50], [0.05, 0.02]], [[0.05, 0.02], [0.30, 0.01], [0.54, 0.04]]), S([[0.06, 0.53], [0.26, 0.54], [0.44, 0.53]])] },
    F: { wide: 0.50, strokes: [S([[0.50, 0.98], [0.28, 0.97], [0.06, 0.98]], [[0.06, 0.98], [0.05, 0.50], [0.05, 0.0]]), S([[0.06, 0.53], [0.24, 0.54], [0.40, 0.53]])] },
    I: { wide: 0.14, strokes: [S([[0.08, 1.0], [0.06, 0.5], [0.07, 0.0]])] },
    L: { wide: 0.50, strokes: [S([[0.08, 1.0], [0.05, 0.50], [0.05, 0.02]], [[0.05, 0.02], [0.28, 0.01], [0.50, 0.04]])] },
    O: { wide: 0.72, strokes: [S([[0.40, 1.0], [0.14, 0.84], [0.04, 0.46], [0.20, 0.06], [0.46, 0.01], [0.68, 0.30], [0.66, 0.72], [0.46, 0.98], [0.34, 1.0]])] },
    R: { wide: 0.60, strokes: [S([[0.06, 0.0], [0.07, 0.50], [0.06, 0.96]], [[0.06, 0.96], [0.34, 1.0], [0.54, 0.84], [0.46, 0.58], [0.08, 0.48]], [[0.08, 0.48], [0.30, 0.30], [0.60, 0.0]])] },
    S: { wide: 0.56, strokes: [S([[0.54, 0.84], [0.36, 1.0], [0.10, 0.88], [0.12, 0.62], [0.38, 0.46], [0.54, 0.24], [0.40, 0.02], [0.18, 0.0], [0.03, 0.14]])] },
    U: { wide: 0.64, strokes: [S([[0.05, 1.0], [0.04, 0.40], [0.18, 0.04], [0.44, 0.04], [0.60, 0.36], [0.62, 1.0]])] },
    W: { wide: 0.86, strokes: [S([[0.02, 1.0], [0.12, 0.48], [0.23, 0.0]], [[0.23, 0.0], [0.34, 0.36], [0.44, 0.70]], [[0.44, 0.70], [0.53, 0.34], [0.64, 0.0]], [[0.64, 0.0], [0.75, 0.50], [0.86, 1.0]])] },
    H: { wide: 0.60, strokes: [S([[0.05, 1.0], [0.06, 0.5], [0.04, 0.0]]), S([[0.56, 1.0], [0.55, 0.5], [0.57, 0.0]]), S([[0.06, 0.50], [0.30, 0.52], [0.56, 0.50]])] },
    Y: { wide: 0.64, strokes: [S([[0.03, 1.0], [0.18, 0.72], [0.33, 0.48]]), S([[0.63, 1.0], [0.40, 0.56], [0.22, 0.0]])] },
    a: { wide: 0.50, strokes: [S([[0.44, 0.54], [0.26, 0.64], [0.06, 0.46], [0.08, 0.10], [0.26, 0.0], [0.42, 0.20], [0.46, 0.60]], [[0.46, 0.60], [0.44, 0.22], [0.50, 0.0]])] },
    b: { wide: 0.50, strokes: [S([[0.06, 1.0], [0.05, 0.50], [0.05, 0.02]], [[0.05, 0.20], [0.14, 0.02], [0.38, 0.04], [0.48, 0.32], [0.34, 0.58], [0.12, 0.50], [0.05, 0.28]])] },
    c: { wide: 0.46, strokes: [S([[0.44, 0.52], [0.26, 0.62], [0.06, 0.40], [0.10, 0.08], [0.30, 0.0], [0.46, 0.12]])] },
    d: { wide: 0.50, strokes: [S([[0.44, 0.52], [0.24, 0.62], [0.05, 0.40], [0.10, 0.06], [0.28, 0.0], [0.42, 0.18], [0.46, 0.40]]), S([[0.47, 1.0], [0.46, 0.50], [0.48, 0.0]])] },
    e: { wide: 0.48, strokes: [S([[0.06, 0.32], [0.28, 0.35], [0.46, 0.38], [0.36, 0.60], [0.16, 0.58], [0.04, 0.30], [0.14, 0.04], [0.34, 0.0], [0.48, 0.12]])] },
    f: { wide: 0.40, strokes: [S([[0.40, 0.96], [0.24, 1.0], [0.17, 0.80], [0.16, 0.0]]), S([[0.02, 0.56], [0.34, 0.58]])] },
    h: { wide: 0.48, strokes: [S([[0.06, 1.0], [0.05, 0.50], [0.05, 0.0]], [[0.05, 0.36], [0.20, 0.60], [0.40, 0.54], [0.44, 0.28], [0.46, 0.0]])] },
    i: { wide: 0.12, strokes: [S([[0.06, 0.60], [0.05, 0.30], [0.07, 0.0]]), S([[0.05, 0.84], [0.07, 0.82]])] },
    k: { wide: 0.46, strokes: [S([[0.06, 1.0], [0.05, 0.50], [0.05, 0.0]]), S([[0.42, 0.58], [0.24, 0.40], [0.08, 0.28]], [[0.08, 0.28], [0.26, 0.18], [0.46, 0.0]])] },
    l: { wide: 0.12, strokes: [S([[0.06, 1.0], [0.05, 0.50], [0.07, 0.0]])] },
    m: { wide: 0.74, strokes: [S([[0.05, 0.60], [0.04, 0.30], [0.05, 0.0]], [[0.05, 0.36], [0.18, 0.60], [0.34, 0.50], [0.36, 0.0]], [[0.36, 0.36], [0.50, 0.60], [0.66, 0.50], [0.70, 0.0]])] },
    n: { wide: 0.48, strokes: [S([[0.05, 0.60], [0.04, 0.30], [0.05, 0.0]], [[0.05, 0.36], [0.20, 0.60], [0.40, 0.52], [0.44, 0.0]])] },
    o: { wide: 0.50, strokes: [S([[0.28, 0.62], [0.08, 0.48], [0.05, 0.22], [0.22, 0.0], [0.42, 0.10], [0.46, 0.40], [0.32, 0.60], [0.22, 0.62]])] },
    r: { wide: 0.38, strokes: [S([[0.05, 0.60], [0.04, 0.30], [0.05, 0.0]], [[0.05, 0.34], [0.18, 0.58], [0.38, 0.58]])] },
    s: { wide: 0.42, strokes: [S([[0.40, 0.52], [0.24, 0.62], [0.07, 0.50], [0.20, 0.34], [0.38, 0.22], [0.30, 0.02], [0.12, 0.0], [0.02, 0.10]])] },
    t: { wide: 0.38, strokes: [S([[0.17, 0.86], [0.15, 0.30], [0.22, 0.02], [0.38, 0.06]]), S([[0.02, 0.58], [0.36, 0.60]])] },
    u: { wide: 0.50, strokes: [S([[0.05, 0.60], [0.05, 0.22], [0.16, 0.01], [0.34, 0.10], [0.44, 0.34], [0.45, 0.60]], [[0.45, 0.60], [0.44, 0.22], [0.50, 0.0]])] },
}
export const wideOf = (sign: string) => SIGNS[sign]?.wide ?? 0.4
export const knows = (sign: string) => sign === ' ' || sign in SIGNS

/** A soft line through points. */
function spline(points: readonly P[], each = 14): P[] {
    if (points.length < 3) return [...points]
    const out: P[] = [], at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!
    for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < each; k++) {
        const u = k / each, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
        const q = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3)
        out.push([q(0), q(1)])
    }
    out.push(points[points.length - 1]!)
    return out
}
const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const hands = new Map<string, P[][]>()
/** The strokes of a sign as lines. Each seed is another time that the same hand wrote it. */
export function strokesOf(sign: string, seed = 0): P[][] { const key = sign + seed; let v = hands.get(key); if (!v) hands.set(key, v = wrote(sign, seed)); return v }
function wrote(sign: string, seed: number): P[][] {
    const s = SIGNS[sign]
    if (!s) return []
    const w = (n: number) => (seed === 0 ? 0 : (rnd(seed * 7.3 + n, sign.charCodeAt(0)) - 0.5))
    const lean = 0.10 * w(1), tall = 1 + 0.08 * w(2), wide = 1 + 0.14 * w(3)
    return s.strokes.map((stroke, k) => stroke.flatMap((piece, j) => spline(piece).map(([x, y], i): P => {
        const sx = x + 0.022 * Math.sin(y * 5 + seed * 2.1 + k) * (seed ? 1 : 0) + 0.04 * w(10 + k), sy = y + 0.022 * Math.sin(x * 6 + seed * 1.3 + j) * (seed ? 1 : 0) + 0.04 * w(20 + k)
        return [sx * wide + lean * sy, sy * tall] as P
    })))
}

/** Lines as a picture of two numbers for each place: how far it is from the nearest line, no more than `reach`, and when the finger is there (0 to 1). Only places near a line are looked at. */
export function bake(lines: readonly (readonly P[])[], box: readonly [number, number, number, number], size: readonly [number, number], reach: number, pause = 0.25) {
    const [bx, by, bw, bh] = box, [nx, ny] = size, out = new Float32Array(nx * ny * 2), r2 = reach * reach, near2 = new Float32Array(nx * ny).fill(r2)
    const len = (l: readonly P[]) => { let v = 0; for (let i = 1; i < l.length; i++) v += Math.hypot(l[i]![0] - l[i - 1]![0], l[i]![1] - l[i - 1]![1]); return v }
    const all = lines.reduce((v, l) => v + len(l), 0) + pause * (lines.length - 1)
    let s = 0
    for (const [k, l] of lines.entries()) {
        for (let i = 0; i < l.length - 1; i++) {
            const [ax, ay] = l[i]!, dx = l[i + 1]![0] - ax, dy = l[i + 1]![1] - ay, l2 = dx * dx + dy * dy || 1e-9, long = Math.sqrt(l2), s0 = s / all, ds = long / all
            const i0 = Math.max(0, Math.floor((Math.min(ax, ax + dx) - reach - bx) / bw * nx)), i1 = Math.min(nx, Math.ceil((Math.max(ax, ax + dx) + reach - bx) / bw * nx)), j0 = Math.max(0, Math.floor((Math.min(ay, ay + dy) - reach - by) / bh * ny)), j1 = Math.min(ny, Math.ceil((Math.max(ay, ay + dy) + reach - by) / bh * ny))
            for (let j = j0; j < j1; j++) {
                const qy = by + (j + 0.5) / ny * bh - ay
                for (let n = i0; n < i1; n++) {
                    const qx = bx + (n + 0.5) / nx * bw - ax, f = Math.max(0, Math.min(1, (qx * dx + qy * dy) / l2)), ex = qx - dx * f, ey = qy - dy * f, d = ex * ex + ey * ey, o = j * nx + n
                    if (d < near2[o]!) { near2[o] = d; out[o * 2 + 1] = s0 + ds * f }
                }
            }
            s += long
        }
        if (k < lines.length - 1) s += pause
    }
    for (let o = 0; o < near2.length; o++) out[o * 2] = Math.sqrt(near2[o]!)
    return out
}

/** Where the finger is after a part of its way over lines, and if it is in the air between two strokes. It is the way of `bake`. */
const longs = new WeakMap<object, { each: number[][]; all: number }>()
export function penAt(lines: readonly (readonly P[])[], u: number, pause = 0.25): { x: number; y: number; up: number } {
    let m = longs.get(lines)
    if (!m) { const each = lines.map((l) => l.slice(1).map((p, i) => Math.hypot(p[0] - l[i]![0], p[1] - l[i]![1]))); longs.set(lines, m = { each, all: each.reduce((a, l) => a + l.reduce((x, y) => x + y, 0), 0) }) }
    let s = Math.max(0, Math.min(1, u)) * (m.all + pause * (lines.length - 1))
    for (const [k, l] of lines.entries()) {
        const ds = m.each[k]!
        for (let i = 0; i < ds.length; i++) { const d = ds[i]!; if (s <= d) { const a = l[i]!, b = l[i + 1]!, f = d ? s / d : 0; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, up: 0 } } s -= d }
        if (k === lines.length - 1) break
        if (s <= pause) { const a = l[l.length - 1]!, b = lines[k + 1]![0]!, f = s / pause; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, up: Math.sin(f * Math.PI) } }
        s -= pause
    }
    const l = lines[lines.length - 1]!, e = l[l.length - 1]!
    return { x: e[0], y: e[1], up: 0 }
}

// ── The sheet of signs ──────────────────────────────────────────────────────
export const ORDER = "0123456789+=?!.,'-:AEFHILORSUWYabcdefhiklmnorstu✓"
export const HANDS = 3
/** Each cell of the sheet is a box from -0.2 to 1.1 across, and from -0.35 to 1.35 up, of a sign that is 1 high. */
export const CELL = { x: -0.22, y: -0.30, w: 1.30, h: 1.60, nx: 96, ny: 118, columns: 16 }
let made: ReturnType<typeof numbers> | null = null
export function sheet() {
    if (made) return made
    const { nx, ny, columns } = CELL, count = ORDER.length * HANDS, rows = Math.ceil(count / columns), W = nx * columns, H = ny * rows, out = new Float32Array(W * H * 2)
    for (let g = 0; g < count; g++) {
        const sign = ORDER[Math.floor(g / HANDS)]!, one = bake(strokesOf(sign, 1 + g % HANDS), [CELL.x, CELL.y, CELL.w, CELL.h], [nx, ny], 0.6), ox = (g % columns) * nx, oy = Math.floor(g / columns) * ny
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = ((oy + j) * W + ox + i) * 2, b = (j * nx + i) * 2; out[a] = one[b]!; out[a + 1] = one[b + 1]! }
    }
    made = sound(numbers(out, { size: [W, H], channels: 2 }))
    return made
}
export const signIndex = (sign: string) => ORDER.indexOf(sign)
