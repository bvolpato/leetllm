// An answer that is written from behind: the die goes along the line, is cut again in the air, and leaves a word at each
// blow. The shape of a step is a ball with a flat for each of the likeliest words of that step.
import { text } from 'vizmatic/stage'
import { FONT, glyphs, hash } from '../../../kit'
import type { Cut, Die } from './cast'
import { field } from './letters'
import { qaxis, qframe, qmul, unit, type Q, type V } from './math'
import { fit, frame, middleOf, outline } from './body.ts'

export interface Step { word: string; rivals?: (string | number)[][] }
export interface Printed { word: string; x: number; y: number; at: number; wide: number }
const K = 500
const CAPS = 0.5
/** Where the words of a text are, with a line break where the width ends. */
export function layout(words: readonly string[], x: number, y: number, cap: number, width: number, leading: number): { word: string; x: number; y: number; wide: number }[] {
    const size = cap / capRatio(), reach = (value: string) => { const g = glyphs(text(value, { size, color: '#fff', font: FONT.power })); let a = Infinity, b = -Infinity; for (const k of g) for (const r of k.path as unknown as { p: Float64Array }[]) for (let i = 0; i < r.p.length; i += 2) { a = Math.min(a, r.p[i]!); b = Math.max(b, r.p[i]!) } return b - a }
    const out: { word: string; x: number; y: number; wide: number }[] = []
    let line = '', row = 0
    const H = reach('HH')
    const advance = (value: string) => (value === '' ? 0 : reach('H' + value + 'H') - H + 0)
    for (const raw of words) {
        const joined = line + raw
        if (line !== '' && raw.startsWith(' ') && x + advance(joined) > width) { line = ''; row++ }
        const before = line === '' ? '' : line + (raw.startsWith(' ') ? ' ' : ''), word = raw.trim(), left = x + advance(before), wide = advance(word)
        out.push({ word, x: left + wide / 2, y: y + row * leading, wide })
        line = line === '' ? word : line + raw
    }
    return out
}
let ratio = 0
function capRatio(): number {
    if (ratio) return ratio
    let y0 = Infinity, y1 = -Infinity
    for (const g of glyphs(text('H', { size: 200, font: FONT.power, color: '#fff' }))) for (const r of g.path as unknown as { p: Float64Array }[]) for (let i = 1; i < r.p.length; i += 2) { y0 = Math.min(y0, r.p[i]!); y1 = Math.max(y1, r.p[i]!) }
    return (ratio = (y1 - y0) / 200)
}

// Twelve ways that cover a ball, the first one down.
const WAYS: V[] = (() => {
    const p = (1 + Math.sqrt(5)) / 2, raw: V[] = [[0, 1, p], [0, 1, -p], [0, -1, p], [0, -1, -p], [1, p, 0], [1, -p, 0], [-1, p, 0], [-1, -p, 0], [p, 0, 1], [p, 0, -1], [-p, 0, 1], [-p, 0, -1]].map((v) => unit(v as V))
    const z = raw[3]!, x = unit([1, 0, 0]), y: V = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]
    const m = qframe(x, y, z, [1, 0, 0], [0, -1, 0], [0, 0, -1])
    const turned = raw.map((v) => rot(m, v))
    return turned.sort((a, b) => a[2] - b[2])
})()
function rot([x, y, z, w]: Q, v: V): V { const t: V = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]] }

export interface Options { steps: Step[]; times: number[]; x: number; y: number; cap: number; width?: number; leading?: number; first: number; hold?: number; look: 'throw' | 'set'; tint?: V; size?: number; from?: number; heat?: number; /** Places for the words, in place of one line of text. */ spots?: { x: number; y: number }[] }
export function sentence(o: Options): { prints: Printed[]; at: (t: number) => { die: Die; index: number } | null } {
    const places = o.spots ? o.spots.map((p, i) => ({ ...p, word: o.steps[i]!.word.trim(), wide: 0 })) : layout(o.steps.map((s) => s.word), o.x, o.y, o.cap, o.width ?? 880, o.leading ?? o.cap * 1.75), prints = places.map((p, i) => ({ ...p, at: o.times[i]! })), size = o.size ?? CAPS
    const cutSize = o.cap / K / size
    const shapes = o.steps.map((s, i) => {
        const rivals = (s.rivals ?? []).map(([w, p]) => [String(w).trim(), Number(p)] as const).filter(([w]) => w !== s.word.trim()).slice(0, 11), own = (s.rivals ?? []).find(([w]) => String(w).trim() === s.word.trim()), p0 = own ? Number(own[1]) : 0.03
        const n = new Float64Array(36), h = new Float64Array(12), cuts: (Cut | null)[] = []
        for (let k = 0; k < 12; k++) {
            // The likeliest rivals are far from the face that lands: the first one on top, the next ones around it.
            const way = WAYS[k]!, place = k === 11 ? 0 : k === 0 ? -1 : k, rival = rivals[place], p = k === 0 ? p0 : Math.max(k < 6 ? 0.075 : 0.004, Math.min(k < 6 ? 0.12 : 0.42, rival?.[1] ?? 0.004))
            n.set(way, k * 3)
            const word = k === 0 ? s.word.trim() : rival?.[0] ?? '', usable = /^[A-Za-z'.,!?]+$/.test(word), f = usable ? field(word, { cap: 64 }) : null
            const flat = Math.sqrt(Math.max(0.02, 1 - (1 - 2 * Math.min(0.42, p)) ** 2))
            const [ex, ey] = frame(way, k === 0 ? [0, 1, 0] : [0, 0.3, 1])
            if (k === 0) { const need = f ? Math.hypot(f.wide * cutSize / 2, cutSize / 2) + 0.17 : 0.3; h[0] = Math.sqrt(1 - Math.min(0.93, Math.max(Math.min(flat, 0.7), need, 0.6)) ** 2) } else h[k] = Math.sqrt(1 - flat * flat)
            const fitted = k === 0 ? cutSize : f ? Math.min(0.34, flat * 1.5 / Math.hypot(f.wide + 0.3, 1.2)) : 0
            cuts.push(f && fitted > 0.03 ? { field: f, ex, ey, x: 0, y: 0, size: fitted, light: 1, tint: o.tint } : null)
        }
        // The face that lands is cut by its neighbors. They give way until its word has room, and the word is in the middle of it.
        const own0 = cuts[0]
        let off: [number, number] = [0, 0]
        if (own0) {
            const flats: V[] = Array.from({ length: 12 }, (_, k) => [n[k * 3]!, n[k * 3 + 1]!, n[k * 3 + 2]!]), wide = own0.field.wide + 0.24
            let spot = { x: 0, y: 0, size: 0 }
            for (let round = 0; round < 14; round++) {
                const face = outline({ n: flats, h: Array.from(h), ball: 1 }, 0, own0.ex, own0.ey)
                spot = middleOf(face, wide)
                if (round === 13 && spot.size < cutSize) spot = fit(face, wide)
                if (spot.size >= cutSize * 1.04) break
                for (let k = 1; k < 12; k++) h[k] = h[k]! + (1 - h[k]!) * 0.12
            }
            own0.x = spot.x; own0.y = spot.y
            off = [spot.x, spot.y]
        }
        return { n, h, cuts, i, off }
    })
    const spins = o.steps.map((_, i) => { const a = hash(i * 7.3 + o.x) * Math.PI * 2; return unit([Math.cos(a), Math.sin(a), 0.35 * (hash(i + 3) - 0.5)]) })
    // The middle of the die, so that the word of its lowest face lies on the place of the word. Seen from below, x is mirrored.
    const middle = (i: number): V => { const [ox, oy] = shapes[i]!.off; return [-prints[i]!.x / K + ox * size, -prints[i]!.y / K - oy * size, 0] }
    return {
        prints,
        at: (t) => {
            if (t < o.first) return null
            let i = prints.findIndex((p) => p.at > t)
            if (i === -1) i = prints.length
            // Between the blow before, and the next one.
            const hold = o.hold ?? 0.12, a = i - 1, last = i === prints.length
            if (last && t > prints[a]!.at + hold + 1.2) return null
            const t0 = a < 0 ? o.first : prints[a]!.at, t1 = last ? t0 + hold + 1.5 : prints[i]!.at, dur = t1 - t0, stay = a < 0 ? 0 : last ? hold : Math.min(hold, dur * 0.3), u = Math.max(0, Math.min(1, (t - t0 - stay) / (dur - stay)))
            const from = a < 0 ? middle(i) : middle(a), to = last ? from : middle(i), shape = shapes[last || u < 0.45 && a >= 0 ? Math.max(0, a) : i]!
            const high = o.look === 'set' ? Math.min(1.1, 0.5 + dur * 1.2) : Math.min(3.2, 0.7 + dur * 2.2)
            // Up fast, and down faster.
            const arc = last ? u * u * 7 : a < 0 ? 9 * (1 - u * u) : u < 0.5 ? 1 - (1 - 2 * u) ** 2 : 1 - (2 * u - 1) ** 2, lift = last || a < 0 ? arc : high * arc
            const move = u * u * (3 - 2 * u)
            const rest = shape.h[0]! * size
            const turns = o.look === 'set' ? 0 : a < 0 ? (1 - u) * 5.5 : last ? u * 2.4 : Math.PI * 2 * (u * u * (3 - 2 * u))
            const q = turns === 0 ? ([0, 0, 0, 1] as Q) : qmul(qaxis(spins[Math.max(0, last ? a : i)]!, turns), [0, 0, 0, 1])
            const at: V = [from[0] + (to[0] - from[0]) * move, from[1] + (to[1] - from[1]) * move, rest + lift]
            // The light of a word that was pressed stays on the glass, and goes out of the die.
            const gone = a >= 0 && (last || u < 0.45) ? Math.max(0, 1 - (t - t0 - 0.02) * 9) : 1
            const cuts = gone < 1 ? shape.cuts.map((c, k) => (k === 0 && c ? { ...c, light: gone } : c)) : shape.cuts
            return { index: i, die: { n: shape.n, h: shape.h, ball: 1, cuts, at, q, size, light: 1, dust: 0.5, left: 0.4, heat: o.heat } }
        },
    }
}
