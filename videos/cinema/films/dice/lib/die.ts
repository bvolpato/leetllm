// The die of the film at each temperature: the flats from data/dice.json, and the words that are cut in them.
import dice from '../data/dice.json'
import gpt2 from '../data/gpt2.json'
import { angles, fit, frame, outline, type Shape } from './body'
import type { Cut, Die, Mark } from './cast'
import { field, type Field } from './letters'
import { cross, dot, fibonacci, qframe, unit, type Q, type V } from './math'

export const WORDS = (dice.words as string[]).map((w) => w.trim())
export const N = dice.n as V[]
const K = N.length
interface Row { t: number; h: number[]; place: { x: number; y: number; size: number }[] }
const shown = (w: string) => (/^[A-Za-z"']+$/.test(w) ? w : '')
/** Fonts are there when the film runs, so what depends on the width of a word is made at its first use. */
const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
const FIELDS = lazy((): (Field | null)[] => WORDS.map((w) => (shown(w) ? field(w, { cap: w === 'No' || w === 'Yes' ? 150 : 64 }) : null)))

/** The up of a word on its flat: along the edge that No and Yes share, so that most words stand up when that edge does. A word may lean to be larger. */
const UP = lazy((): [V, V][] => N.map((n, i) => {
    const base: V = n[1] > 0.75 ? [0, 0, 1] : n[1] < -0.75 ? [0, 0, -1] : [0, 1, 0], [a, b] = frame(n, base)
    if (i < 2 || !FIELDS()[i] || WORDS[i] === 'I') return [a, b]
    const s = shapeOf(dice.fenced.h.length > i ? 'fenced' : 1.0)
    let best: [V, V] = [a, b], most = -1
    for (let k = -4; k <= 4; k++) {
        const g = k / 4 * 0.85, up: V = [0, 1, 2].map((c) => a[c]! * Math.sin(g) + b[c]! * Math.cos(g)) as V, [ex, ey] = frame(n, up), size = fit(outline(s, i, ex, ey), FIELDS()[i]!.wide + 0.3).size * (1 - 0.06 * Math.abs(k))
        if (size > most + 1e-4) { most = size; best = [ex, ey] }
    }
    return best
}))
function shapeOf(t: number | 'fenced'): Shape {
    if (t === 'fenced') return { n: N.slice(0, dice.fenced.h.length), h: dice.fenced.h, ball: 100 }
    const row = dice.rows.find((r) => r.t === t)!
    return { n: N, h: row.h, ball: row.ball }
}
/** Where the word of a flat goes: in the middle of its largest box, with a margin. */
function placeOf(s: Shape, i: number): { x: number; y: number; size: number } {
    const f = FIELDS()[i]
    if (!f) return { x: 0, y: 0, size: 0 }
    const [ex, ey] = UP()[i]!, p = fit(outline(s, i, ex, ey), f.wide + 0.42)
    return { x: p.x, y: p.y, size: p.size * (i < 2 ? 0.74 : 0.8) }
}
const rowsOf = lazy(() => (dice.rows as { t: number; h: number[]; ball: number }[]).map((r): Row => { const s = shapeOf(r.t); return { t: r.t, h: r.h, place: N.map((_, i) => placeOf(s, i)) } }))
const FENCED = lazy((): Row => ({ t: 0.8, h: dice.fenced.h, place: dice.fenced.h.map((_, i) => placeOf(shapeOf('fenced'), i)) }))
export const TWENTY = dice.fenced.h.length

/** The odds of the first words at a temperature, as GPT-2 gives them: scores divided by the temperature. */
export function oddsAt(t: number): number[] {
    // The sum over all words is known at a row of temperatures. Its logarithm is smooth between them.
    const heats = gpt2.heats as { t: number; top: number[] }[], logZ = heats.map((h) => -Math.log(h.top[0]!))
    let k = heats.findIndex((h) => h.t >= t)
    if (k <= 0) k = 1
    const a = heats[k - 1]!, b = heats[k]!, u = (1 / t - 1 / a.t) / (1 / b.t - 1 / a.t), z = Math.exp(logZ[k - 1]! + (logZ[k]! - logZ[k - 1]!) * u)
    return (gpt2.first as { score: number }[]).slice(0, K).map((w) => Math.exp(w.score / t) / z)
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** The flats and the words at a temperature. `fence` goes from 0, open, to 1: only the twenty words. */
export function form(t: number, fence = 0): { n: Float64Array; h: Float64Array; ball: number; place: { x: number; y: number; size: number }[]; left: number } {
    const all = rowsOf(), shut = FENCED()
    let k = all.findIndex((r) => r.t >= t)
    if (k < 0) k = all.length - 1
    if (k === 0) k = 1
    const a = all[k - 1]!, b = all[k]!, u = Math.max(0, Math.min(1, (Math.log(t) - Math.log(a.t)) / (Math.log(b.t) - Math.log(a.t))))
    const place = a.place.map((p, i) => ({ x: lerp(p.x, b.place[i]!.x, u), y: lerp(p.y, b.place[i]!.y, u), size: lerp(p.size, b.place[i]!.size, u) }))
    const h = Float64Array.from(a.h, (q, i) => lerp(q, b.h[i]!, u)), odds = oddsAt(t), left = Math.max(0, 1 - odds.reduce((x, y) => x + y, 0))
    if (fence <= 0) return { n: FLAT, h, ball: 1, place, left }
    // The fence grows the twenty flats over what it shuts. The ball grows out of the way, and the other flats leave.
    const ball = fence >= 1 ? 100 : 1 + 0.75 * fence * fence / (1.0001 - fence), count = fence >= 1 ? TWENTY : K
    const out = new Float64Array(count)
    for (let i = 0; i < count; i++) out[i] = i < TWENTY ? lerp(h[i]!, shut.h[i]!, fence) : h[i]! + fence * 2
    return { n: fence >= 1 ? FLAT.subarray(0, TWENTY * 3) : FLAT, h: out, ball, place: place.map((p, i) => i < TWENTY ? { x: lerp(p.x, shut.place[i]!.x, fence), y: lerp(p.y, shut.place[i]!.y, fence), size: lerp(p.size, shut.place[i]!.size, fence) } : { ...p, size: p.size * Math.max(0, 1 - fence * 4) }), left: left * (1 - fence) }
}
const FLAT = Float64Array.from(N.flat())

/** The die while it is cut: how far each flat is cut, from 0, nothing, to 1, as the odds at the temperature 1 say. */
export function cutting(done: (i: number) => number): ReturnType<typeof form> {
    const f = form(1), h = Float64Array.from(f.h), g = f.place.map((_, i) => done(i))
    const place = f.place.map((p, i) => {
        const full = Math.sqrt(Math.max(1e-9, 1 - f.h[i]! * f.h[i]!)), now = full * Math.sqrt(g[i]!)
        h[i] = g[i]! <= 0 ? 1.01 : Math.sqrt(Math.max(0, 1 - now * now))
        return { x: p.x, y: p.y, size: p.size * Math.sqrt(g[i]!) }
    })
    return { n: f.n, h, ball: 1, place, left: 1 }
}
/** Cold: No and Yes go to opposite sides, the others close, and what is left is a coin. `k` goes from 0, the die at T = 0.8, to 1. */
export function coin(k: number): ReturnType<typeof form> {
    const f = form(0.8), n = Float64Array.from(f.n), h = Float64Array.from(f.h), apart = (114 + 66 * k) * Math.PI / 360
    n[0] = -Math.sin(apart); n[1] = 0; n[2] = -Math.cos(apart); n[3] = Math.sin(apart); n[4] = 0; n[5] = -Math.cos(apart)
    h[0] = lerp(h[0]!, 0.15, k); h[1] = lerp(h[1]!, 0.2, k)
    for (let i = 2; i < h.length; i++) h[i] = Math.min(1.02, h[i]! + (1.02 - h[i]!) * Math.min(1, k * 1.6))
    const place = f.place.map((p, i) => i < 2 ? { x: lerp(p.x, 0, k), y: lerp(p.y, 0, k), size: lerp(p.size, 0.42, k) } : { ...p, size: p.size * Math.max(0, 1 - k * 1.9) })
    return { n, h, ball: 1, place, left: f.left }
}
/** The directions of the words of the coin follow its flats. */
export function coinUp(k: number): [[V, V], [V, V]] {
    const apart = (114 + 66 * k) * Math.PI / 360
    return [frame([-Math.sin(apart), 0, -Math.cos(apart)], [0, 1, 0]), frame([Math.sin(apart), 0, -Math.cos(apart)], [0, 1, 0])]
}
const VIEW = fibonacci(6000)
/** How much metal is in a die of size 1. */
export function volume(f: { n: Float64Array; h: Float64Array; ball: number }): number {
    let sum = 0
    for (let k = 0; k < VIEW.length; k += 3) {
        let most = 1 / f.ball
        for (let i = 0, o = 0; i < f.h.length; i++, o += 3) { const m = (f.n[o]! * VIEW[k]! + f.n[o + 1]! * VIEW[k + 1]! + f.n[o + 2]! * VIEW[k + 2]!) / f.h[i]!; if (m > most) most = m }
        sum += 1 / (most * most * most)
    }
    return sum / (VIEW.length / 3) * Math.PI * 4 / 3
}
/** The size at which a die has the metal of the die at 0.8. A knob changes the faces, and not how much of it there is. */
export const sameMetal = (f: { n: Float64Array; h: Float64Array; ball: number }, size = 1) => size * Math.cbrt(volume(form(0.8)) / volume(f))
export interface Look { at: V; q: Q; size?: number; light?: number; heat?: number; frost?: number; dust?: number; alpha?: number; metal?: V; ups?: readonly [V, V][]; hot?: ArrayLike<number>; left?: number; marks?: Mark[]; vary?: number; /** How bright each word is, from 0 to 1. */ glow?: (i: number) => number; tint?: (i: number) => V | undefined }
export function dieAt(f: ReturnType<typeof form>, look: Look): Die {
    const cuts: (Cut | null)[] = []
    for (let i = 0; i < f.h.length; i++) {
        const p = f.place[i]!, word = FIELDS()[i]
        cuts.push(word && p.size > 0.003 ? { field: word, ex: (look.ups?.[i] ?? UP()[i]!)[0], ey: (look.ups?.[i] ?? UP()[i]!)[1], x: p.x, y: p.y, size: p.size, light: look.glow ? look.glow(i) : 1, tint: look.tint?.(i) } : null)
    }
    return { n: f.n, h: f.h, ball: f.ball, cuts, at: look.at, q: look.q, size: look.size ?? 1, light: look.light ?? 1, heat: look.heat, frost: look.frost, dust: look.dust ?? 0, alpha: look.alpha, metal: look.metal, hot: look.hot, left: look.left ?? f.left, marks: look.marks, vary: look.vary }
}
/** The turn at which the edge between Yes and No stands up and looks to a side. Seen from there, Yes is on the left. */
export function facing(to: V, up: V = [0, 0, 1]): Q {
    const d = unit(to), Y = unit([0, 1, 2].map((k) => up[k]! - d[k]! * dot(up, d)) as V), Z: V = [-d[0], -d[1], -d[2]]
    return qframe([1, 0, 0], [0, 1, 0], [0, 0, 1], cross(Y, Z), Y, Z)
}
/** Where the word of a flat of the fenced die is. */
export const UPRIGHT = (i: number) => { const [ex, ey] = UP()[i]!, p = FENCED().place[i]!; return { ex, ey, n: N[i]!, x: p.x, y: p.y, h: FENCED().h[i]!, size: p.size } }
export const fieldOf = (i: number) => FIELDS()[i]!

// The flats say what the model says: checked each time that the film is built.
{
    const dirs = fibonacci(60000), got = angles(shapeOf(1.0), dirs), odds = oddsAt(1), twenty = angles(shapeOf('fenced'), dirs), want = (gpt2.fenced.words as { p: number }[]).map((w) => w.p)
    odds.forEach((p, i) => { if (Math.abs(p - got[i]!) > 0.002) throw new Error(`dice: the flat of ${WORDS[i]} takes ${got[i]} of the view and should take ${p}`) })
    want.forEach((p, i) => { if (Math.abs(p - twenty[i]!) > 0.002) throw new Error(`dice: the flat of ${WORDS[i]} with the fence takes ${twenty[i]} of the view and should take ${p}`) })
    if (dice.fenced.h.length !== gpt2.fenced.keep) throw new Error('dice: the fence keeps another number of words')
}
