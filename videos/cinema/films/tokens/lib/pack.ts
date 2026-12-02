// The state as solid things on a table. Each thing of the state becomes one or more solids that the GPU draws (world.ts).
// The camera looks down on the table by the angle E. A place of the state (stage pixels) is where the thing is on the picture, so
// the layout of the animatic is the layout of the film. Units: 100 stage pixels. x to the right, y away from us, z up.
import { pathBounds, text } from 'vizmatic/stage'
import { flashes } from './flash'
import type { State } from './state'
import { E, FACE, headWide, lazy, wide, type Thing } from './things'

export { E }
export const S = Math.sin(E), C = Math.cos(E), U = 0.01, SLOPE = 0.35
/** Type of this size and more stands out of the table, and all of its height from 34 px more. */
export const RAISED = 88
export const KIND = { token: 0, plate: 1, model: 2, panel: 3, cube: 4, row: 5, socket: 6, slot: 7, steel: 8, dark: 9, coin: 10, raised: 11, stand: 12, label: 20, bar: 21, ring: 22, tiles: 23, blade: 24, shape: 25, kangaroo: 26, strawberry: 28 } as const
/** The shapes of the Shan text, in the order of their rows on the sheet. */
export interface Shapes { index(d: string): number }
/** How high a capital is, as a part of the size of the type. */
const capital = lazy(() => { const h = text('H', { font: FACE, weight: 700, size: 1000 }).chars[0]!; return pathBounds(h.get('path')!)!.height / 1000 })

type Weight = 400 | 600 | 700 | 800
/** 800 is a heading: the same letters as 700, with more room between them. */
export interface Words { index(word: string, weight: Weight): number; lists: Record<Weight, string[]>; light: boolean }
const OFFSET = { 700: 0, 600: 256, 400: 512, 800: 768 } as const, WEIGHTS = [400, 600, 700, 800] as const
/** The words that a picture needs, found by looking at the state of each frame of its time. A word that comes later is an error. */
export function wordsOf(state: (t: number) => State, from: number, to: number, page: readonly string[] = [], shapes?: Shapes): Words {
    const sets = { 400: new Map<string, number>(), 600: new Map<string, number>(), 700: new Map<string, number>(), 800: new Map<string, number>() }
    let made = false
    const index = (word: string, weight: Weight) => {
        if (word.trim() === '') return -1
        let i = sets[weight].get(word)
        if (i === undefined) { if (made) throw new Error(`the word "${word}" (${weight}) comes after the sheet of its picture is made`); i = sets[weight].size; sets[weight].set(word, i) }
        return i + OFFSET[weight]
    }
    for (const w of page) index(w, 400)
    for (const d of '0123456789') { index(d, 700); index(d, 800) }
    const all: Words = { index, lists: { 400: [], 600: [], 700: [], 800: [] }, light: true }
    const watch = flashes()
    for (let n = Math.floor(from * 30); n <= Math.ceil(to * 30); n++) { const s = state(n / 30); watch.look(n, s); pack(s, all, shapes) }
    if (watch.found().length) throw new Error(`the film flashes: ${watch.found().slice(0, 12).join('; ')}`)
    for (const w of WEIGHTS) { all.lists[w] = [...sets[w].keys()]; if (all.lists[w].length > 256) throw new Error(`${all.lists[w].length} words of weight ${w}: a sheet has room for 256`) }
    made = true
    all.light = false
    return all
}

export const MOST = 320, TEXELS = 8, GW = 112, GH = 80, HERE = 7, MARGIN = 0.6, X0 = -11.2, Y0 = -8.6, CELL = 0.2
export interface Packed { prims: Float32Array; tones: Float32Array; grid: Float32Array; count: number; top: number; extra: Float32Array; field: Float32Array; cells: Float32Array }
const NONE = new Float32Array(0), NOTHING: Packed = { prims: NONE, tones: NONE, grid: NONE, count: 0, top: 0, extra: NONE, field: NONE, cells: NONE }

const rgb: Record<string, [number, number, number]> = {
    red: [0.60, 0.012, 0.028], cobalt: [0.004, 0.030, 0.33], graphite: [0.030, 0.033, 0.039], grey: [0.085, 0.083, 0.080], pale: [0.40, 0.385, 0.36], white: [0.90, 0.90, 0.89], light: [0.90, 0.93, 1.0],
}

/** What is printed is darker than what is made of it. */
const inkOf = (ink: string): [number, number, number] => (ink === 'graphite' ? [0.012, 0.013, 0.016] : ink === 'grey' ? [0.052, 0.052, 0.053] : rgb[ink]!)

interface Solid {
    kind: number; x: number; y0: number; z0: number; hw: number; D: number; HF: number; slope?: number; rp?: number; a: number; lit?: number
    word?: number; ws?: number; wx?: number; wy?: number; num?: number; ns?: number; nx?: number; ny?: number
    color?: readonly [number, number, number]; rough?: number; blue?: number; red?: number; dotX?: number; dotR?: number; jl?: number; jr?: number; seam?: number; glow?: number
    /** The box on the table that the grid looks at. */
    box?: [number, number, number, number]; high?: number
}

export function pack(s: State, words: Words, shapes?: Shapes): Packed {
    const list: Solid[] = [], tones: number[] = [], cells: number[] = [], field = new Float32Array(24).fill(-1), cap = capital(), slabs: { x0: number; x1: number; y0: number; y1: number; z: number }[] = []
    const under = (x: number, y: number) => { let z = 0; for (const b of slabs) if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) z = b.z; return z }
    /** A flat thing: its upper face is the rectangle of the state, and its front side hangs under it. */
    const flat = (kind: number, x: number, y: number, w: number, h: number, high: number, o: Partial<Solid> & { a: number }): Solid => {
        const zs = o.z0 ?? under(x, y), top = zs + high
        const solid: Solid = { kind, x: x * U, y0: (-(y + h / 2) * U - C * top) / S, z0: zs, hw: w * U / 2, D: h * U / S, HF: high, ...o, rp: o.rp ?? 0.1 }
        solid.z0 = zs
        list.push(solid)
        return solid
    }
    const label = (t: { text: string; x: number; y: number; size: number; weight?: 400 | 600 | 700; anchor?: 'left' | 'center' | 'right'; ink: string; a: number; head?: boolean; stand?: boolean; up?: number; high?: number }, zs = under(t.x, t.y) + (t.up ?? 0)) => {
        // A number that counts is made of its digits, so that a sheet of words has no word for each value.
        const { text: txt, x, y, size, ink, a } = t, anchor = t.anchor ?? 'center', rises = (t.weight ?? 600) === 700 && ink !== 'white' && ink !== 'light' && size >= RAISED, head = t.head || rises || t.stand, w0: Weight = head ? 800 : t.weight ?? 600
        const long = (q: string) => (head ? headWide(q, size) : wide(q, size, w0 as 700)), parts = /^\d{1,3}( right| tokens)?$/.test(txt) && t.weight === 700 || /^(English|Shan): \d+ tokens$/.test(txt) ? txt.match(/\d|[^\d]+/g)! : [txt], all = parts.reduce((n, q) => n + long(q), 0)
        const color: readonly [number, number, number] = ink === 'graphite' ? [0.020, 0.022, 0.026] : rgb[ink]!, high = t.stand ? 0.2 : 0.00085 * size * Math.min(1, (size - RAISED) / 34) * (t.high ?? 1)
        let at = anchor === 'left' ? x : anchor === 'right' ? x - all : x - all / 2
        for (const part of parts) {
            const word = part.trim(), lead = long(part) - long(part.trimStart()), w = long(part), ww = long(word), cx = (at + (parts.length > 1 ? lead : 0) + ww / 2) * U, y0 = (-y * U - C * zs) / S, ws = size * cap * U, hw = ww * U / 2 + 0.05
            if (word && t.stand) { const foot = /[gjpqy,]/.test(word) ? 0.30 * ws : 0; list.push({ kind: KIND.stand, x: cx, y0, z0: zs + foot, hw, D: 0.012, HF: ws * 1.45, a, word: words.index(word, 800), ws, color, rough: 0.3, box: [cx - hw, y0 - 0.3, cx + hw, y0 + 0.3], high: zs + foot + ws * 1.4 }) }
            else if (word && rises && high > 0.006) list.push({ kind: KIND.raised, x: cx, y0, z0: zs, hw, D: 0, HF: high, a, word: words.index(word, 800), ws, color, rough: 0.3, box: [cx - hw - 0.05, y0 - ws, cx + hw + 0.05, y0 + ws], high: zs + high + 0.05 })
            else if (word) list.push({ kind: KIND.label, x: cx, y0, z0: zs, hw, D: 0, HF: 0, a, word: words.index(word, w0), ws, color: inkOf(ink) })
            at += w
        }
    }
    const bar = (x0: number, y0: number, x1: number, y1: number, width: number, ink: string, a: number, zs = under((x0 + x1) / 2, (y0 + y1) / 2)) => {
        const ya = (-y0 * U - C * zs) / S, yb = (-y1 * U - C * zs) / S, w = width * U / 2
        list.push({ kind: KIND.bar, x: x0 * U, y0: ya, z0: zs, hw: x1 * U, D: yb, HF: 0, rp: w, a, color: inkOf(ink), box: [Math.min(x0, x1) * U - w, Math.min(ya, yb) - w, Math.max(x0, x1) * U + w, Math.max(ya, yb) + w], high: zs + 0.06 })
    }
    const extra = new Float32Array(16)
    for (const thing of s.things as Thing[]) {
        // The camera is the middle: things are packed beside it.
        const t = (thing.kind === 'rule' ? { ...thing, x: thing.x - s.pan, to: [thing.to[0] - s.pan, thing.to[1]] as [number, number] } : { ...thing, x: thing.x - s.pan }) as Thing, k = t.k ?? 1, a = t.a
        switch (t.kind) {
            case 'block': {
                const w = t.w * k, h = t.h * k, edge = Math.max(7, t.edge * k), fh = h - edge, zs = under(t.x, t.y), vb = -(t.y + h / 2) * U, HF = edge * U / C, size = t.size * k
                const D = fh * U / (S + SLOPE * C), dot = t.space ? size * 0.3 : 0, jl = t.joinL ?? 0, jr = t.joinR ?? 0, lift = (t.lift ?? 0) * U / C * 0.9
                list.push({
                    kind: KIND.token, x: t.x * U, y0: (vb - C * zs) / S, z0: zs + lift, hw: w * U / 2, D, HF, slope: SLOPE, rp: Math.min(0.17, 0.0016 * size + 0.01), a, lit: t.lit ?? 0,
                    word: t.text && !t.blank ? words.index(t.text, 700) : -1, ws: size * cap * U, wx: dot / 2 * U, wy: 0, num: t.num && t.edge > 0 ? words.index(t.num, 600) : -1, ns: edge * 0.79 * cap * U, nx: 0, ny: 0,
                    color: [0.92, 0.92, 0.915], rough: 0.12, blue: t.blue ?? 0, red: t.red ?? 1, dotX: t.space && (t.dot ?? 1) > 0.05 ? (t.text ? (-w / 2 + size * 0.22) * U : 0) : -99, dotR: size * 0.1 * (t.dot ?? 1) * U, jl, jr, seam: (t.seamX ?? 0) * k * U, glow: t.seamA ?? 0,
                })
                break
            }
            case 'plate': flat(KIND.plate, t.x, t.y, t.w * k, t.h * k, 0.16, { a, word: words.index(t.text, 600), ws: t.size * k * cap * U, color: rgb['cobalt']!, rough: 0.16, rp: 0.1, blue: 1 - (t.dim ?? 0) }); break
            case 'label': label({ ...t, size: t.size * k }); break
            case 'panel': {
                if (t.h <= 20 && t.w > 600) { flat(KIND.dark, t.x, t.y, t.w, t.h, 0.3, { a, color: rgb['graphite']!, rough: 0.4, rp: 0.04 }); break }
                const dark = t.fill === '#2f343b', high = dark ? 0.16 : 0.12, p = flat(dark ? KIND.dark : KIND.panel, t.x, t.y, t.w, t.h, high, { a, color: dark ? rgb['graphite']! : [0.95, 0.948, 0.942], rough: 0.4, rp: Math.min((t.r ?? 24) * U, t.w * U / 2, t.h * U / 2) })
                slabs.push({ x0: t.x - t.w / 2, x1: t.x + t.w / 2, y0: t.y - t.h / 2, y1: t.y + t.h / 2, z: p.z0 + high })
                break
            }
            case 'model': {
                const high = t.low ?? Math.min(0.85, 0.10 + t.h * 0.0031), m = flat(KIND.model, t.x, t.y, t.w, t.h, high, { a, color: rgb['graphite']!, rough: 0.2, rp: Math.min(0.26, t.h * U * 0.16), glow: t.warm ?? 0 })
                slabs.push({ x0: t.x - t.w / 2, x1: t.x + t.w / 2, y0: t.y - t.h / 2, y1: t.y + t.h / 2, z: m.z0 + high })
                // The light of the model lies round it: its place for the table.
                if (t.w > 400 && t.w * t.h * a > extra[10]!) extra.set([m.x, m.y0 + m.D / 2, m.hw, t.w * t.h * a, m.D / 2, a], 7)
                for (const q of t.slots ?? []) flat(KIND.slot, t.x + q.x, t.y + q.y, q.w, q.h + 10, 0.012, { a, z0: m.z0 + high, rp: 0.14 })
                if (t.label) label({ text: t.label, x: t.x + (t.labelAt?.[0] ?? 0), y: t.y + (t.labelAt?.[1] ?? 0), size: t.labelSize ?? 64, weight: 700, ink: 'white', a }, m.z0 + high)
                break
            }
            case 'gate': {
                if (t.lies) { const g = flat(KIND.steel, t.x, t.y, t.w, t.h, 0.4, { a, color: [0.56, 0.585, 0.62], rough: 0.3, rp: 0.14 }); slabs.push({ x0: t.x - t.w / 2, x1: t.x + t.w / 2, y0: t.y - t.h / 2, y1: t.y + t.h / 2, z: g.z0 + 0.4 }); break }
                // The rail stands behind the row, on two feet. The blade is a wedge that goes down between two tokens.
                const top = t.y - t.h / 2 - 26, r = flat(KIND.steel, 0, top, t.w, 84, 1.0, { a, z0: 0.0, color: [0.50, 0.53, 0.57], rough: 0.3, rp: 0.1 })
                slabs.push({ x0: -t.w / 2, x1: t.w / 2, y0: top - 46, y1: top + 46, z: 1.0 })
                const bx = Math.max(-t.w / 2 + 30, Math.min(t.w / 2 - 30, t.x)) * U, d = t.down ?? 0, front = (-(t.y + 96) * U) / S - 0.1, yb = r.y0 - 0.15 + (front - r.y0 + 0.15) * d, tip = 1.9 - 1.87 * d
                list.push({ kind: KIND.blade, x: bx, y0: yb, z0: tip, hw: 0.055, D: r.y0 + 0.2 - yb, HF: 1.9, a, color: [0.70, 0.73, 0.77], box: [bx - 0.2, front - 0.1, bx + 0.2, r.y0 + 0.4], high: tip + 2 })
                list.push({ kind: KIND.steel, x: bx, y0: r.y0 - 0.12, z0: 0.3, hw: 0.30, D: 0.62, HF: Math.max(0.95, tip + 1.6), rp: 0.08, a, color: [0.24, 0.26, 0.29], rough: 0.3 })
                break
            }
            case 'row': {
                const numW = t.numW ?? Math.max(250, wide('151,669', t.size, 600) + 50), x = t.x - (t.out ?? 0) * 74, nsize = t.size * 0.86, hw = t.w / 2
                const tx = -hw + numW + (t.numW && !t.space ? 26 : 56) + wide(t.text, t.size) / 2, nx = t.numW ? -hw + numW / 2 : -hw + numW - 26 - wide(t.num, nsize, 600) / 2
                flat(KIND.row, x, t.y, t.w, t.h, 0.2 + 0.25 * (t.out ?? 0), {
                    a, lit: t.lit ?? 0, word: t.text ? words.index(t.text, 700) : -1, ws: t.size * cap * U, wx: tx * U, wy: 0, num: t.num ? words.index(t.num, 600) : -1, ns: nsize * cap * U, nx: nx * U, ny: 0, color: [0.92, 0.92, 0.915], rough: 0.14, blue: 0.75 + 0.25 * (t.lit ?? 0), rp: 0.1,
                    dotX: t.space ? (tx - wide(t.text, t.size) / 2 - 26) * U : -99, dotR: t.size * 0.09 * U, seam: (-hw + numW) * U,
                })
                break
            }
            case 'cubes': for (let i = 0; i < Math.ceil(t.n); i++) {
                const u = Math.min(1, t.n - i), c = t.cols ? i % t.cols : i, r = t.cols ? Math.floor(i / t.cols) : 0, q = t.size * u
                flat(KIND.cube, t.x + c * (t.size + t.gap) + t.size / 2, t.y + r * (t.size + t.gap), q, q * 0.72, t.size * U * 0.62 * u, { a, color: rgb['graphite']!, rough: 0.34, rp: 0.04, lit: t.lit ?? 0 })
            } break
            case 'rule': {
                const u = t.u ?? 1
                if (u <= 0) break
                const tx = t.x + (t.to[0] - t.x) * u, ty = t.y + (t.to[1] - t.y) * u, zs = Math.max(under((t.x + tx) / 2, (t.y + ty) / 2), under(tx, ty))
                if (t.dash) { const n = 34; for (let i = 0; i < n * u; i++) { const p = i / n, q = p + 0.55 / n; bar(t.x + (t.to[0] - t.x) * p, t.y + (t.to[1] - t.y) * p, t.x + (t.to[0] - t.x) * q, t.y + (t.to[1] - t.y) * q, t.width, t.ink, a, zs) } break }
                bar(t.x, t.y, tx, ty, t.width, t.ink, a, zs)
                if (t.arrow) { const an = Math.atan2(ty - t.y, tx - t.x), q = t.width * 2.6 + 8; for (const d of [0.5, -0.5]) bar(tx - Math.cos(an + d) * q, ty - Math.sin(an + d) * q, tx, ty, t.width, t.ink, a, zs) }
                break
            }
            case 'bracket': {
                const w = t.w / 2 * (t.u ?? 1), d = t.down ? -26 : 26, ink = t.ink ?? 'graphite'
                bar(t.x - w, t.y, t.x + w, t.y, 8, ink, a); bar(t.x - w, t.y, t.x - w, t.y + d, 8, ink, a); bar(t.x + w, t.y, t.x + w, t.y + d, 8, ink, a)
                break
            }
            case 'ring': {
                if ((t.u ?? 1) < 0.02) break
                const zs = under(t.x, t.y)
                list.push({ kind: KIND.ring, x: t.x * U, y0: (-t.y * U - C * zs) / S, z0: zs, hw: t.w * U / 2, D: t.h * U / 2, HF: 0, rp: t.r * U, a: a * Math.min(1, (t.u ?? 1) * 1.4), ws: t.width * U / 2, color: inkOf(t.ink), box: [(t.x - t.w / 2) * U - 0.1, ((-(t.y + t.h / 2)) * U - C * zs) / S - 0.1, (t.x + t.w / 2) * U + 0.1, ((-(t.y - t.h / 2)) * U - C * zs) / S + 0.1], high: zs + 0.08 })
                break
            }
            case 'mark': {
                const q = t.size, st = (p: [number, number][], w = q * 0.16) => { for (let i = 1; i < p.length; i++) bar(t.x + p[i - 1]![0] * q, t.y + p[i - 1]![1] * q, t.x + p[i]![0] * q, t.y + p[i]![1] * q, w, t.ink, a * Math.min(1, (t.u ?? 1) * 1.5)) }
                if (t.of === 'check') st([[-0.4, 0.02], [-0.1, 0.34], [0.46, -0.36]])
                else if (t.of === 'cross') { st([[-0.34, -0.34], [0.34, 0.34]]); st([[0.34, -0.34], [-0.34, 0.34]]) }
                else if (t.of === 'arrow') { st([[-0.5, 0], [0.5, 0]], q * 0.12); st([[0.16, -0.32], [0.5, 0], [0.16, 0.32]], q * 0.12) }
                else if (t.of === 'lock') { flat(KIND.dark, t.x, t.y + q * 0.24, q, q * 0.7, 0.2, { a, color: rgb['graphite']!, rough: 0.35, rp: 0.08 }); const r = q * 0.3, px = [-1, -0.8, -0.3, 0.3, 0.8, 1], py = [0.2, -0.62, -1.05, -1.05, -0.62, 0.2]; for (let i = 1; i < 6; i++) bar(t.x + px[i - 1]! * r, t.y - q * 0.1 + py[i - 1]! * r, t.x + px[i]! * r, t.y - q * 0.1 + py[i]! * r, q * 0.14, t.ink, a, 0) }
                break
            }
            case 'socket': flat(t.dark ? KIND.socket : KIND.panel, t.x, t.y, t.w, t.w * 1.12, 0.1, { a, lit: t.lit ?? 0, word: t.text ? words.index(t.text, 700) : -1, ws: t.w * 0.72 * cap * U, color: t.dark ? [0.02, 0.022, 0.026] : [0.86, 0.855, 0.84], rough: 0.25, rp: t.w * 0.2 * U, red: t.ink === 'red' ? 1 : 0 }); break
            case 'coin': {
                const r = t.r * U, zs = under(t.x, t.y), st = t.stand ?? 0, y0 = (-t.y * U - C * zs) / S
                list.push({ kind: KIND.coin, x: t.x * U, y0, z0: zs, hw: r, D: 0, HF: 0.10, a, word: words.index('$', 700), ws: t.r * 1.05 * cap * U, color: [0.50, 0.52, 0.55], rough: 0.25, jl: t.turn ?? 0, jr: st, box: [t.x * U - r, y0 - r, t.x * U + r, y0 + r], high: zs + 0.15 + 2 * r * st })
                break
            }
            case 'toy': {
                const zs = under(t.x, t.y), y0 = (-t.y * U - C * zs) / S, size = t.size * U, lift = (t.lift ?? 0) * U
                if (t.of === 'crumb') { list.push({ kind: KIND.cube, x: t.x * U, y0: y0 - size / 2, z0: zs + lift, hw: size / 2, D: size, HF: size * 0.8, rp: 0.01, a, color: [0.92, 0.92, 0.91], rough: 0.2 }); break }
                list.push({ kind: KIND[t.of], x: t.x * U, y0, z0: zs + lift, hw: size, D: 0, HF: size, a, jl: t.fear ?? 0, jr: t.turn ?? 0, color: [0.5, 0.5, 0.5], box: [t.x * U - size, y0 - size, t.x * U + size, y0 + size], high: zs + lift + size * 1.3 })
                break
            }
            case 'outline': {
                const i = shapes?.index(t.d) ?? -1
                if (i < 0) break
                const em = t.size * U, half = t.w / t.em * em / 2, zs = under(t.x, t.y)
                list.push({ kind: KIND.shape, x: t.x * U, y0: (-t.y * U - C * zs) / S, z0: zs, hw: half, D: 0, HF: 0, a, word: i, ws: em, color: rgb[t.ink]!, box: [t.x * U - half, (-t.y * U - C * zs) / S - em * 1.0, t.x * U + half, (-t.y * U - C * zs) / S + em * 1.7], high: zs })
                break
            }
            case 'lines': extra.set([t.a, t.zoom ?? 1, t.lit, t.x * U], 1); break
            case 'field': {
                // Rows of slabs into the depth: one thing for the GPU, however many rows.
                const high = t.of === 'row' ? 0.2 : 0.16, top = t.of === 'row' ? high : high + 0.06, dir = t.of === 'row' ? 1 : -1, step = -dir * t.pitch[1] * U / S, numW = Math.max(250, wide('151,669', t.size, 600) + 50), hw = t.w / 2, ns = t.size * (t.of === 'row' ? 0.86 : 1)
                const slot = t.slot === undefined ? -99 : (-t.slot * U - C * top) / S
                field.set([(t.x - (t.cols - 1) / 2 * t.pitch[0]) * U, (-(t.y + t.h / 2) * U - C * top) / S - t.p * step, step, t.pitch[0] * U, t.cols, Math.floor(t.cells.length / t.cols), t.w * U / 2, t.h * U / S, high, t.of === 'row' ? 0 : 1, t.open, t.near, t.p, slot, t.speed * step, (-hw + numW) * U, t.size * cap * U, ns * cap * U, top - high, a])
                t.cells.forEach((q, i) => {
                    const tx = -hw + numW + 56 + wide(q.text ?? '', t.size) / 2
                    cells.push(q.text ? words.index(q.text, 700) : -1, words.index(q.num, 600), tx * U, q.space ? (tx - wide(q.text ?? '', t.size) / 2 - 26) * U : -99, t.of === 'row' ? (-hw + numW - 26 - wide(q.num, ns, 600) / 2) * U : 0, i, 0, 0)
                })
                break
            }
            case 'tiles': {
                const rows = Math.ceil(t.n / t.cols), w = t.cols * t.pitch[0], h = rows * t.pitch[1], zs = under(t.x, t.y), from = tones.length, high = t.tall ?? Math.min(0.2, t.size[1] * U * 0.5), tall = t.turn ? t.size[1] * U : 0
                let most = 0
                for (let i = 0; i < t.n; i++) { const q = t.says?.(i), up = (t.drop?.(i) ?? 0) * U / C; most = Math.max(most, up); tones.push(t.tone(i), up, t.turn?.(i) ?? 0, q?.[0] ? words.index(q[0], 700) : -1, q?.[1] ? words.index(q[1], 600) : -1) }
                const top = zs + high
                list.push({ kind: KIND.tiles, x: (t.x - w / 2) * U, y0: ((-(t.y - h / 2)) * U - C * top) / S, z0: zs, hw: t.pitch[0] * U, D: t.pitch[1] * U / S, HF: high, rp: Math.min(0.06, t.size[1] * U * 0.2), a, wx: t.size[0] * U / 2, wy: t.size[1] * U / 2 / S, nx: t.cols, ny: rows, num: from, ns: t.n, dotX: t.turn ? 1 : 0, box: [(t.x - w / 2) * U, ((-(t.y + h / 2)) * U - C * top) / S, (t.x + w / 2) * U, ((-(t.y - h / 2)) * U - C * top) / S], high: top + 0.35 + tall + most })
                break
            }
            default: break
        }
    }
    if (words.light) return NOTHING
    if (list.length > MOST) list.length = MOST
    // To the GPU.
    const prims = new Float32Array(TEXELS * MOST * 4)
    let top = 0.1
    list.forEach((p, i) => {
        const o = i * TEXELS * 4, c = p.color ?? [0.5, 0.5, 0.5]
        prims.set([p.x, p.y0, p.z0, p.kind, p.hw, p.D, p.HF, p.slope ?? 0, p.rp ?? 0.1, p.a, p.lit ?? 0, 0, p.word ?? -1, p.ws ?? 1, p.wx ?? 0, p.wy ?? 0, p.num ?? -1, p.ns ?? 1, p.nx ?? 0, p.ny ?? 0, c[0], c[1], c[2], p.rough ?? 0.4, p.blue ?? 0, p.red ?? 1, p.dotX ?? -99, p.dotR ?? 0, p.jl ?? 0, p.jr ?? 0, p.seam ?? 0, p.glow ?? 0], o)
        top = Math.max(top, p.high ?? p.z0 + p.HF + (p.slope ?? 0) * p.D + 0.12)
    })
    // The grid: for each place of the table, which solids are near, and how far it is to the nearest one that is not in the list.
    const grid = new Float32Array(GW * 2 * GH * 4).fill(-1), count = new Uint8Array(GW * GH), far = new Float32Array(GW * GH * HERE)
    for (let i = 0; i < GW * GH; i++) grid[i * 8 + 7] = MARGIN
    list.forEach((p, i) => {
        const b = p.box ?? (p.kind === KIND.label ? [p.x - p.hw, p.y0 - p.ws! / S, p.x + p.hw, p.y0 + p.ws! / S] : [p.x - p.hw - 0.1, p.y0, p.x + p.hw + 0.1, p.y0 + p.D]), cx0 = Math.max(0, Math.floor((b[0]! - MARGIN - X0) / CELL)), cx1 = Math.min(GW - 1, Math.floor((b[2]! + MARGIN - X0) / CELL)), cy0 = Math.max(0, Math.floor((b[1]! - MARGIN - Y0) / CELL)), cy1 = Math.min(GH - 1, Math.floor((b[3]! + MARGIN - Y0) / CELL))
        for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
            const px0 = X0 + cx * CELL, py0 = Y0 + cy * CELL, dx = Math.max(0, b[0]! - px0 - CELL, px0 - b[2]!), dy = Math.max(0, b[1]! - py0 - CELL, py0 - b[3]!), d = Math.hypot(dx, dy)
            if (d > MARGIN) continue
            const c = cy * GW + cx, o = c * 8, n = count[c]!
            if (n < HERE) { grid[o + n] = i; far[c * HERE + n] = d; count[c] = n + 1; continue }
            // No room: the one that is farthest is out, and the step may not go past it.
            let worst = 0
            for (let k = 1; k < HERE; k++) if (far[c * HERE + k]! > far[c * HERE + worst]!) worst = k
            const out = Math.max(d, far[c * HERE + worst]!)
            if (d < far[c * HERE + worst]!) { grid[o + worst] = i; far[c * HERE + worst] = d }
            grid[o + 7] = Math.min(grid[o + 7]!, Math.max(0.02, out))
        }
    })
    if (tones.length > 4096) throw new Error(`${tones.length} numbers for tiles: there is room for 4096`)
    const tone = new Float32Array(4096), cell = new Float32Array(256 * 2 * 4).fill(-1)
    tone.set(tones)
    for (let i = 0; i < cells.length / 8; i++) { cell.set(cells.slice(i * 8, i * 8 + 4), i * 4); cell.set(cells.slice(i * 8 + 4, i * 8 + 8), (256 + i) * 4) }
    if (field[0] !== -1 || field[1] !== -1) top = Math.max(top, field[18]! + field[8]! + 0.02)
    extra[0] = s.place * 19.6 + s.pan * U
    extra[5] = s.view.x * U
    extra[6] = Math.cos(s.view.el) / s.view.dist
    return { prims, tones: tone, grid, count: list.length, top: top + 0.05, extra, field, cells: cell }
}
