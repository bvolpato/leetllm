// A product is an area of light: one number is one side, the other number is the other side, and all areas have one scale. An area of a number
// under zero is taken away. What is left is poured into the column of its token. All columns have one width, and their areas have the same scale.
import { assert, clamp, lerp } from 'vizmatic/stage'
import { EXACT, KEYS, QUERY, TOKENS } from './data'
import { COL } from './theater'
import { cue } from './times'

/** One unit of a number in the place, the floor on which the areas stand, and how deep they stand. */
export const S = 0.55, FLOOR = 1.14, DEEP = -0.75
/** A column: how wide it is, and how high it is for each 1 of the score. Its area is as large as the area that is poured into it. */
export const W = 0.92, H = S * S / W
export const X = COL.map(({ x }) => x / 100)
const ease = (u: number) => { const c = clamp(u); return c * c * (3 - 2 * c) }, out = (u: number) => 1 - (1 - clamp(u)) ** 3
// ── When ────────────────────────────────────────────────────────────────────
export const BAR1 = cue('compare 3 First number', 0), BAR2 = cue('compare 3 first number of the key', 0.05), FILL = cue('compare 3 gives', 0), BIG = cue('compare 3 When', 0), MATCHED = cue('compare 3 a match', 0)
export const SEC1 = cue('compare 4 Second times', 0), SEC2 = cue('compare 4 times second', 0.25), SMALL = cue('compare 4 a small', -0.1), TAKE = cue('compare 4 taken', 0), POUR1 = cue('compare 4 Together', -0.1), EIGHT = cue('compare 4 is 8', 0.1)
const each = cue('compare 5 each', -0.15)
export const PER1 = cue('compare 5 At the period', -0.05), PER2 = cue('compare 5 nearly', -0.1), PTAKE = cue('compare 5 taken', 0), PSTAMP = cue('compare 5 of 0.1', 0.05)
/** When the score of each token is stamped, when its column shoots up, and when all of them go. */
export const STAMP = [each + 0.15, EIGHT, each + 0.45, each + 0.75, cue('compare 5 itself', 0.05), PSTAMP, cue('compare 5 itself', 0.55)], PILLAR = TOKENS.map((_, i) => cue('compare 6 We have', 0) + i * 0.17), GO = cue('compare 6 All scores', 0.05)
/** First what a match is: one key fits, and one does not. */
export const MATCH = { tall: cue('compare 2 The better', 0.3), low: cue('compare 2 the higher', 0.15) }
// ── The areas ───────────────────────────────────────────────────────────────
/** A box of the solid view. Kinds: 0 is ice with light in it, 1 is dark (it is taken away), 1.4 is a glass with nothing in it, 2 is an edge of light, 3 is amber: light of a lamp. `word` is a number in it, how much of it is there, how high it is, and how far it is over the middle. */
export interface Ice { x0: number; x1: number; z0: number; z1: number; y: number; half: number; light: number; kind: 0 | 1 | 1.4 | 2 | 3; word?: readonly [text: string, a: number, cap?: number, dz?: number] }
interface Product { x: number; a: readonly [number, number]; b: readonly [number, number]; at: { side1: number; side2: number; fill: number; second: number; second2: number; take: number; pour: number; fast: number } }
const product = (i: number, at: Product['at']): Product => ({ x: X[i]! - S / 2, a: [QUERY[0]!, KEYS[i]![0]!], b: [QUERY[1]!, -KEYS[i]![1]!], at })
export const ELEPHANT = product(1, { side1: BAR1 + 0.35, side2: BAR2 + 0.3, fill: FILL, second: SEC1 + 0.3, second2: SEC2 + 0.2, take: TAKE, pour: POUR1, fast: 1 })
export const PERIOD = product(5, { side1: PER1, side2: PER1 + 0.2, fill: PER1 + 0.45, second: PER2, second2: PER2 + 0.12, take: PTAKE, pour: PTAKE + 0.6, fast: 2 })
for (const [p, i] of [[ELEPHANT, 1], [PERIOD, 5]] as const) assert(Math.abs(p.a[0] * p.a[1] - p.b[0] * p.b[1] - EXACT[i]!) < 0.06, `the areas of ${TOKENS[i]!.text} are its score`)
/** Where the dark area stands before it is taken away: at the right of the light one. */
export const apart = (p: Product): number => p.x + p.a[1] * S + (p === ELEPHANT ? 0.36 : 0.28)
/** How wide it is on its way from the area to the column, in units of a number. */
export const poured = (from: number, u: number): number => Math.exp(lerp(Math.log(from), Math.log(W / S), u))
function areas(p: Product, t: number): Ice[] {
    const { at, a: [w1, l1], b: [w2, l2], x } = p, out_: Ice[] = [], k = at.fast, box = (x0: number, x1: number, z0: number, z1: number, light: number, kind: Ice['kind'], y = DEEP, half = 0.22, word?: Ice['word']): void => { if (light > 0.004 && x1 - x0 > 0.002 && z1 - z0 > 0.002) out_.push({ x0, x1, z0, z1, y, half, light, kind, ...(word ? { word } : {}) }) }, el = p === ELEPHANT
    const all = w1 * l1, left = all - w2 * l2, s1 = out((t - at.side1) * k / 0.8), s2 = out((t - at.side2) * k / 0.9), fill = ease((t - at.fill) * k / 1.25), taken = ease((t - at.take) * k / 0.55), cutOff = taken >= 1, pour = ease((t - at.pour) * k / 1.15)
    const pulse = p === ELEPHANT ? 0.45 * Math.exp(-(((t - MATCHED - 0.2) / 0.35) ** 2)) + 0.25 * Math.exp(-(((t - BIG - 0.9) / 0.6) ** 2)) : 0
    // The light one: its two sides, and the area that fills between them. Its end goes away, and then it is poured into the column.
    if (t < at.side1) return out_
    const edge = 1 - ease((t - at.fill - 0.9 / k) / 0.5)
    if (edge > 0.01) { box(x - 0.028, x + 0.028, FLOOR, FLOOR + w1 * S * s1, 1.15 * edge, 2, DEEP - 0.05, 0.25); box(x, x + l1 * S * s2, FLOOR - 0.028, FLOOR + 0.028, 1.15 * edge * (s2 > 0.01 ? 1 : 0), 2, DEEP - 0.05, 0.25) }
    const len = cutOff ? left / w1 : l1
    // Its number stands in it when it is full, and the number is another one when a piece is gone.
    const full = el ? clamp((t - at.fill - 1.35) / 0.5) : 0, said: Ice['word'] = cutOff ? ['8.0', clamp((t - at.take - 1.0) / 0.4)] : ['8.6', full * (1 - clamp((t - at.take - 0.2) / 0.3))]
    if (fill > 0 && pour <= 0) box(x, x + len * S * fill, FLOOR, FLOOR + w1 * S, 0.92 + pulse + (fill < 1 ? 0.3 : 0), 0, DEEP, 0.22, el ? said : undefined)
    if (pour > 0) { const w = poured(left / w1, pour), x1 = lerp(x, x + S / 2 - W / 2, pour); box(x1, x1 + w * S, FLOOR, FLOOR + left / w * S, 0.95 + 0.5 * Math.sin(Math.PI * pour), 0, DEEP, 0.22, el ? ['8.0', 1 - clamp(pour * 3)] : undefined) }
    // The dark one: what is under zero. It stands beside, goes over the end of the light one, and falls with it.
    if (t > at.second && t < at.take + 1.6 / k) {
        const h = out((t - at.second) * k / 0.6), w = out((t - at.second2) * k / 0.5), x0 = apart(p), end = x + l1 * S, piece = w2 * l2 / w1 * S, fall = clamp((t - at.take - 0.55 / k) / (0.95 / k)), down = 1.9 * fall * fall, gone = 1 - fall * fall
        const r = [lerp(x0, end - piece, taken), lerp(x0 + l2 * S * Math.max(0.05, w), end, taken), FLOOR - down, lerp(FLOOR + w2 * S * h, FLOOR + w1 * S, taken) - down] as const
        box(r[0] + 0.25 * fall, r[1] + 0.25 * fall, r[2], r[3], Math.min(1, 2 * h) * gone, 1, DEEP - lerp(0.0, 0.30, Math.sin(Math.PI * taken / 2)) - 0.5 * fall, 0.2)
    }
    return out_
}
/** The columns: what a score is as light. */
function columns(t: number): Ice[] {
    const gone = 1 - ease((t - GO - 0.1) / 0.5), all: Ice[] = [], column = (i: number, high: number, light: number): void => { if (high > 0.002 && light > 0.01) all.push({ x0: X[i]! - W / 2, x1: X[i]! + W / 2, z0: FLOOR, z1: FLOOR + Math.max(0.03, high * H), y: DEEP, half: 0.30, light, kind: 0 }) }
    if (gone <= 0) return all
    for (const [i, at] of [[1, MATCH.tall + 0.4], [2, MATCH.low + 0.35]] as const) { const off = cue('compare 2 end', -0.9), up = out((t - at) / 0.4), down = 1 - ease((t - off) / 0.5); if (t > at && down > 0) column(i, EXACT[i]! * up * down, 0.75 + 0.6 * Math.exp(-(t - at) * 3)) }
    const found = clamp((t - cue('compare 6 found', -0.1)) / 0.4) * (1 - clamp((t - GO + 0.2) / 0.4))
    X.forEach((_, i) => {
        const at = PILLAR[i]!, since = t - at, u = clamp(since / 0.42), up = u * u * (3 - 2 * u) * (1 + 0.12 * Math.sin(Math.PI * clamp(since / 0.7)) * (since < 0.7 ? 1 : 0)), flash = since > 0 ? Math.exp(-since * 2.6) : 0
        if (i === 1) { if (t > ELEPHANT.at.pour + 1.15) column(1, EXACT[1]! * gone * (1 + 0.06 * Math.sin(Math.PI * clamp(since / 0.5))), 0.95 + 0.8 * flash + 0.7 * found) }
        else if (i === 5 && t > PERIOD.at.pour + 0.6 && since < 0) column(5, EXACT[5]!, 0.7)
        else if (since > 0) column(i, EXACT[i]! * up * gone, 0.85 + 0.9 * flash)
    })
    return all
}
/** All boxes of ice of this time. */
export function ices(t: number): Ice[] {
    if (t < MATCH.tall || t > GO + 1) return []
    const e = t < ELEPHANT.at.pour + 1.15 ? areas(ELEPHANT, t) : [], p = t < PERIOD.at.pour + 0.6 ? areas(PERIOD, t) : []
    return [...e, ...p, ...columns(t)]
}
// ── The numbers at the sides ────────────────────────────────────────────────
export interface Tile { id: string; v: number; x: number; y: number; show: number; size: number; w: number; h: number; deep: number }
/** Each number goes from its place on the board, through the air, to the side that it is. */
export function tiles(t: number): Tile[] {
    const p = ELEPHANT, one = (id: string, v: number, from: readonly [number, number], to: readonly [number, number], side: readonly [number, number], at: number, off: number): Tile | null => { const u = ease((t - at) / 0.75), a = clamp((t - at + 0.05) / 0.15) * (1 - clamp((t - off) / 0.3)); return a < 0.01 ? null : { id, v, x: lerp(from[0], to[0] * 100, u), y: lerp(from[1], -to[1] * 100, u) - 40 * Math.sin(Math.PI * u), show: a, w: lerp(100, side[0], u), h: lerp(64, side[1], u), size: lerp(44, side[0] < 30 ? 0.2 : side[0] < 60 ? 25 : 30, u), deep: lerp(-2.1, DEEP - 0.42, u) - 0.8 * Math.sin(Math.PI * u) } }
    const e = COL[1]!.x, x1 = p.x + p.a[1] * S
    return [
        // Each number is as long as the side that it is, and stands outside.
        one('q1', p.a[0], [e - 53, 286], [p.x - 0.31, FLOOR + p.a[0] * S / 2], [46, p.a[0] * S * 100 - 4], BAR1 - 0.1, POUR1 - 0.1), one('kA', p.a[1], [e - 53, 183], [p.x + p.a[1] * S / 2, FLOOR - 0.31], [p.a[1] * S * 100 - 4, 40], BAR2 - 0.15, TAKE + 0.2),
        one('q2', p.b[0], [e + 53, 286], [apart(p) + 0.165 + 0.31, FLOOR + p.b[0] * S / 2], [46, p.b[0] * S * 100 - 4], SEC1 - 0.15, TAKE + 0.1), one('kB', -p.b[1], [e + 53, 183], [apart(p) + 0.10, FLOOR - 0.31], [p.b[1] * S * 100, 40], SEC2 - 0.15, TAKE + 0.1),
    ].filter((v): v is Tile => v !== null && x1 > 0 - 99)
}
