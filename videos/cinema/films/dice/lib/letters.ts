// Words as fields of distance: how far a place is from the edge of a letter, less than 0 inside. From one field come the
// cut in the metal, the light that falls out of it, and the blur of a word that is not on the glass yet.
import { registerFont, text, type FontFamily } from 'vizmatic/stage'
import { FONT, glyphs, type Path } from '../../../kit'

export interface Field { w: number; h: number; data: Float32Array; /** Texels for each unit. A unit is the height of a capital. */ k: number; /** The width of the word, in units. */ wide: number; /** From the middle of the word to its baseline, in units. */ base: number }

const CAP = 72, PAD = 26
const made = new Map<string, Field>()
export const FACE: FontFamily = FONT.power

function rings(path: Path): [number, number][][] {
    return (path as unknown as { p: Float64Array; straight?: boolean }[]).map(({ p, straight }) => {
        const out: [number, number][] = [[p[0]!, p[1]!]]
        for (let o = 0; o + 7 < p.length; o += 6) for (let k = 1; k <= (straight ? 1 : 7); k++) {
            const t = straight ? 1 : k / 7, q = 1 - t, a = q * q * q, b = 3 * q * q * t, c = 3 * q * t * t, d = t * t * t
            out.push([a * p[o]! + b * p[o + 2]! + c * p[o + 4]! + d * p[o + 6]!, a * p[o + 1]! + b * p[o + 3]! + c * p[o + 5]! + d * p[o + 7]!])
        }
        return out
    })
}
/** One row or column of the exact distance to the nearest set texel (Felzenszwalb and Huttenlocher). */
function pass(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array): void {
    let k = 0
    v[0] = 0; z[0] = -Infinity; z[1] = Infinity
    for (let q = 1; q < n; q++) {
        let s = 0
        do { const r = v[k]!; s = (f[q]! + q * q - f[r]! - r * r) / (2 * q - 2 * r) } while (s <= z[k]! && --k > -1)
        k++
        v[k] = q; z[k] = s; z[k + 1] = Infinity
    }
    k = 0
    for (let q = 0; q < n; q++) { while (z[k + 1]! < q) k++; const r = v[k]!; d[q] = (q - r) * (q - r) + f[r]! }
}
function distance(on: Float64Array, w: number, h: number): Float64Array {
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), out = Float64Array.from(on)
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = out[y * w + x]!; pass(f, h, d, v, z); for (let y = 0; y < h; y++) out[y * w + x] = d[y]! }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = out[y * w + x]!; pass(f, w, d, v, z); for (let x = 0; x < w; x++) out[y * w + x] = Math.sqrt(d[x]!) }
    return out
}

/** The field of a word. `cap` is the texels of a capital. */
export function field(word: string, options: { font?: FontFamily; cap?: number; tracking?: number } = {}): Field {
    const font = options.font ?? FACE, cap = options.cap ?? CAP, pad = Math.round(PAD * cap / CAP), key = `${word} ${String(font)} ${cap} ${options.tracking ?? 0}`
    const old = made.get(key)
    if (old) return old
    const capOf = (node: ReturnType<typeof text>) => { let y0 = Infinity, y1 = -Infinity; for (const g of glyphs(node)) for (const ring of rings(g.path)) for (const [, y] of ring) { if (y < y0) y0 = y; if (y > y1) y1 = y } return [y0, y1] as const }
    const size = 200, set = (value: string) => text(value, { size, color: '#ffffff', font, tracking: options.tracking ?? 0 })
    const [h0, h1] = capOf(set('H')), scale = cap / (h1 - h0), all = glyphs(set(word)).flatMap((g) => rings(g.path))
    let x0 = Infinity, x1 = -Infinity
    for (const ring of all) for (const [x] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x }
    const w = Math.ceil((x1 - x0) * scale) + pad * 2, h = Math.ceil(cap * 1.75) + pad * 2
    // The middle of the field is the middle of the capitals.
    const my = (h0 + h1) / 2, S = 4, cover = new Float32Array(w * h), edges: [number, number, number, number][] = []
    for (const ring of all) ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]!; edges.push([(p[0] - x0) * scale + pad, (p[1] - my) * scale + h / 2, (q[0] - x0) * scale + pad, (q[1] - my) * scale + h / 2]) })
    for (let r = 0; r < h * S; r++) {
        const y = (r + 0.5) / S, hits: [number, number][] = []
        for (const [ax, ay, bx, by] of edges) if ((ay <= y) !== (by <= y)) hits.push([ax + (y - ay) / (by - ay) * (bx - ax), by > ay ? 1 : -1])
        hits.sort((a, b) => a[0] - b[0])
        let turns = 0
        for (let k = 0; k + 1 < hits.length; k++) {
            turns += hits[k]![1]
            if (turns === 0) continue
            for (let c = Math.ceil(hits[k]![0] * S - 0.5), e = hits[k + 1]![0] * S - 0.5; c <= e; c++) { const x = (c / S) | 0; if (x >= 0 && x < w) cover[((r / S) | 0) * w + x]! += 1 / (S * S) }
        }
    }
    const BIG = 1e12, inside = new Float64Array(w * h), outside = new Float64Array(w * h)
    for (let k = 0; k < w * h; k++) { const a = cover[k]!; outside[k] = a >= 0.5 ? (a < 1 ? Math.max(0, 0.5 - a) ** 2 : 0) : BIG; inside[k] = a < 0.5 ? (a > 0 ? Math.max(0, a - 0.5) ** 2 : 0) : BIG }
    const dOut = distance(outside, w, h), dIn = distance(inside, w, h), data = new Float32Array(w * h)
    for (let k = 0; k < w * h; k++) { const a = cover[k]!; data[k] = (a > 0.02 && a < 0.98 ? 0.5 - a : a >= 0.5 ? -(dIn[k]! - 0.5) : dOut[k]! - 0.5) / cap }
    const out: Field = { w, h, data, k: cap, wide: (x1 - x0) * scale / cap, base: 0.5 }
    made.set(key, out)
    return out
}

/** The distance to the edge of a word at a place, in capitals. x to the right and y up, from the middle of the word. */
export function far(f: Field, x: number, y: number): number {
    const px = x * f.k + f.w / 2 - 0.5, py = f.h / 2 - y * f.k - 0.5
    let cx = px, cy = py, extra = 0
    if (cx < 0) { extra += cx * cx; cx = 0 } else if (cx > f.w - 1.001) { const e = cx - f.w + 1.001; extra += e * e; cx = f.w - 1.001 }
    if (cy < 0) { extra += cy * cy; cy = 0 } else if (cy > f.h - 1.001) { const e = cy - f.h + 1.001; extra += e * e; cy = f.h - 1.001 }
    const ix = cx | 0, iy = cy | 0, tx = cx - ix, ty = cy - iy, o = iy * f.w + ix, d = f.data
    const a = d[o]! + (d[o + 1]! - d[o]!) * tx, b = d[o + f.w]! + (d[o + f.w + 1]! - d[o + f.w]!) * tx, v = a + (b - a) * ty
    return extra > 0 ? v + Math.sqrt(extra) / f.k : v
}
/** A bar: the place where a word will come. */
export function bar(wide = 0.17, high = 1.2): Field {
    const key = `bar ${wide} ${high}`, old = made.get(key)
    if (old) return old
    const k = 40, w = 80, h = 120, data = new Float32Array(w * h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.abs(x + 0.5 - w / 2) / k - wide / 2, dy = Math.abs(y + 0.5 - h / 2) / k - high / 2; data[y * w + x] = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) }
    const out: Field = { w, h, data, k, wide, base: 0.5 }
    made.set(key, out)
    return out
}
export { registerFont }
