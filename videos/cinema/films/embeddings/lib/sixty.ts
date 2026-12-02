// The sixty pairs of `made`: two small coasts with open water between them, and where each board stands.
// The open water is the film's own box: 30 to 64 north, 58 to 12 west. Sand is what lies outside of it, east and west.
// A degree of longitude is K meters, and a degree of latitude is 1.47 of that, as on the Earth at 47 north.
import { hash } from 'vizmatic/stage'
import merge from '../data/merge.json'
import share from '../data/share.json'
import { land, type Place, type Post } from './strand'
import { keys } from './shot'
import { SHOALSEA } from './world'

export const K = 0.54, NS = 1.47, LAT0 = 49, LON0 = -35, EDGE = 23 * K
export const spot = (p: readonly number[]): [number, number] => [(p[1]! - LON0) * K, (p[0]! - LAT0) * K * NS]
export const inBox = (p: readonly number[]) => p[0]! > 30 && p[0]! < 64 && p[1]! > -58 && p[1]! < -12
export interface Pair { west: string; east: string; w: number[]; e: number[]; both: number[] }
export const PAIRS = merge.rows as Pair[]
const mark = (ok: boolean, what: string) => { if (!ok) throw new Error(`made: ${what}`) }
mark(PAIRS.length === 60, 'there are not sixty pairs')
mark(PAIRS.filter((r) => inBox(r.both)).length === 46, 'the one names in the box are not 46')
mark(PAIRS.filter((r) => inBox(r.w)).length + PAIRS.filter((r) => inBox(r.e)).length === 19, 'the towns alone in the box are not 19')

// ---- the ground
const wave = (x: number, seed: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i, seed) * (1 - u) + hash(i + 1, seed) * u) * 2 - 1 }
const field = (x: number, y: number, seed: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (p: number, q: number) => hash(p * 57 + q, seed); return ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) * 2 - 1 }
const step = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
/** How far inside of a bank a place is, in meters. side is 1 in the east and -1 in the west. */
function within(x: number, y: number, side: number) {
    // In the south of the bank in the east the sand turns west, under the lens. Nothing is read there.
    const hook = side > 0 ? 16 * step(-9.5, -24, y) : 0
    const wide = 30 + hook + 1.6 * wave(y * 0.11, side + 5), shore = EDGE + 0.14 - hook + 0.42 * (1 + wave(y * 0.16, side + 2)) + 0.10 * (1 + wave(y * 0.6, side + 3))
    return Math.min((x * side - shore) * (hook > 0.2 ? 0.8 : 1), shore + wide - x * side, (48 + 2 * wave(x * 0.2, 9) - y) * 0.8, (y + (side > 0 ? 36 : 32)) * 0.9)
}
export const COASTS = land(-48, -38, 96, 98, 0.13, (x, y) => {
    const s = Math.max(within(x, y, 1), within(x, y, -1))
    if (s < 0) return -0.15 * Math.min(-s, 2.6) - 0.50 * Math.max(0, -s - 2.6)
    const back = step(4.5, 11, s), rough = 0.5 + 0.5 * field(x * 0.27, y * 0.21, 1)
    return 0.105 * Math.min(s, 4.4) + 0.030 * Math.max(0, s - 4.4) + back * (0.25 + 0.85 * rough) + 0.07 * step(1.5, 4, s) * field(x * 0.5, y * 0.4, 2)
})
export const STRAIT: Place = { land: COASTS, sea: SHOALSEA, from: 44, speed: 0.5, swell: 0.42 }

// ---- where they stand
export const SIZE = 0.88
/** A place in the rows of a bank: rows go along the water, each one further inland. */
function slot(side: 1 | -1, row: number, col: number, seed: number, south: number, gap: number): [number, number] {
    const y = south + col * gap + (row % 2) * gap * 0.5 + 0.3 * (hash(seed, 3) - 0.5)
    let x = EDGE - 14
    while (within(x * side, y, side) < (side > 0 ? 1.8 : 3.6) + row * 2.9 && x < 40) x += 0.05
    return [(x + 0.3 * (hash(seed, 4) - 0.5)) * side, y]
}
/** Before: both towns of each pair, the American ones in the west and the European ones in the east. */
export interface Town { name: string; side: 1 | -1; at: readonly [number, number]; i: number }
export const TOWNS: Town[] = ([-1, 1] as const).flatMap((side) => {
    // The four names that the voice says stand where a lens can come near them.
    const want = side > 0 ? { Amsterdam: 13, Brussels: 25 } as Record<string, number> : { Nashville: 13, Louisville: 25 } as Record<string, number>
    const taken = new Set(Object.values(want))
    let n = 0
    return PAIRS.map((r, i): Town => {
        const name = side > 0 ? r.east : r.west
        let j = want[name]
        if (j === undefined) { while (taken.has(n)) n++; j = n++ }
        return { name, side, at: slot(side, j % 4, Math.floor(j / 4), i + 200 * side, side > 0 ? -13.0 : -13.0, 2.8), i: i + (side > 0 ? 60 : 0) }
    })
})
/** After: one board for each pair. Every second pair has the name of its European town, and the others that of the American one. */
export interface One {
    name: string
    side: 1 | -1
    i: number
    row: number
    /** The bank where it stands, the place where its town is read alone when that is in the water, and where the one name is read. */
    from: readonly [number, number]
    alone?: readonly [number, number]
    to?: [number, number]
    inBox: boolean
}
export const SIXTY: One[] = (() => {
    const n = { 1: 0, [-1]: 0 } as Record<number, number>
    return PAIRS.map((r, i): One => {
        const word = r.west === 'Nashville', side: 1 | -1 = word || i % 2 === 1 ? 1 : -1, own = side > 0 ? r.e : r.w
        const k = n[side]!++, row = k % 3, from = slot(side, row, Math.floor(k / 3), i, side > 0 ? -16.8 : -11.0, 2.95), at = spot(r.both)
        const sea = r.both[1]! > -58 && r.both[1]! < -12, alone = inBox(own) && !word
        // A town that is in the water alone, and on the land as a pair, goes to that place of the land or to the sand next to it.
        const dry: [number, number] = within(at[0], at[1], 1) > 0.5 ? at : [-(EDGE + 2.2), -13.2]
        return { name: word ? 'NASHVILLE' : side > 0 ? r.east : r.west, side, i, row, from, inBox: inBox(r.both), ...(alone ? { alone: spot(own) } : {}), ...(sea ? { to: at } : alone ? { to: dry } : {}) }
    })
})()
// Two readings that are nearly the same place: the boards stand one behind the other, a hand apart.
for (let k = 0; k < 30; k++) for (const a of SIXTY) for (const b of SIXTY) {
    if (a.i >= b.i || !a.to || !b.to) continue
    const dx = Math.abs(a.to[0] - b.to[0]), dy = a.to[1] - b.to[1]
    if (dx < 2.75 * SIZE && Math.abs(dy) < 0.48) { const m = (0.49 - Math.abs(dy)) / 2 * (dy < 0 ? -1 : 1); a.to = [a.to[0], a.to[1] + m]; b.to = [b.to[0], b.to[1] - m] }
}
/** How far that rule has moved any board, in degrees of latitude. */
export const MOVED = Math.max(...SIXTY.map((o) => { const r = PAIRS[o.i]!, p = spot(r.both); return o.to && o.inBox ? Math.abs(o.to[1] - p[1]) / (K * NS) : 0 }))
mark(SIXTY.filter((o) => o.inBox && o.to).length === 46, 'forty-six do not walk')
mark(SIXTY.filter((o) => o.alone).length === SIXTY.filter((o) => inBox(o.side > 0 ? PAIRS[o.i]!.e : PAIRS[o.i]!.w) && o.name !== 'NASHVILLE').length, 'alone')
for (const o of SIXTY) { mark(COASTS.at(...o.from) > 0.08, `${o.name} does not start on dry sand, at ${o.from} it is ${COASTS.at(...o.from)} and row ${o.row}`); if (o.to && o.inBox) mark(COASTS.at(...o.to) < 0.02, `${o.name} ends on sand`) }
for (const o of TOWNS) mark(COASTS.at(...o.at) > 0.06, `${o.name} does not stand on dry sand`)

// ---- Nashville and Amsterdam, and the share of the sentences
const STEPS = share.seeds[0]!.rows.map((r) => r.at), COUNTS = share.seeds[0]!.counts
/** The two towns have nearly the same number of mentions, so the one name really stands where the share is about a half. */
export const TRUE_SHARE = COUNTS[0]! / (COUNTS[0]! + COUNTS[1]!)
/** Where the one name of the pair is read, with all the sentences that the two towns have (merge.json). */
const REAL = PAIRS.find((r) => r.west === 'Nashville')!.both
/**
 * Where the one name is read when this much of its sentences come from Nashville: latitude, longitude. The steps 0 to 0.4
 * are data/share.json. The end is the reading of the real pair, so that the board stands where the other fifty-nine stand.
 */
export function readAt(u: number): [number, number] {
    const path = [...STEPS.slice(0, 5).map((p, i) => [i * 0.1, p[0]!, p[1]!] as const), [TRUE_SHARE, REAL[0]!, REAL[1]!] as const]
    const i = Math.max(0, Math.min(path.length - 2, path.findIndex((p) => p[0] > u) < 0 ? path.length - 2 : path.findIndex((p) => p[0] > u) - 1)), a = path[i]!, b = path[i + 1]!, f = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0])))
    return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}
mark(TRUE_SHARE > 0.4 && TRUE_SHARE < 0.5, 'the share of Nashville is not between the steps 0.4 and 0.5')
void keys
