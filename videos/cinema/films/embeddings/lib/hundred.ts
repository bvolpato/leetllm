// The 120 mentions of `home` on the real coast: each board stands where BERT's layer 20 reads its mention.
// A degree of longitude is KX meters, and a degree of latitude is KY. North to south is drawn out, so that a low lens can
// see behind the first boards: KY / KX is 2.3, and on the Earth at 48 north it is 1.49. It is the same for every board.
import coast from '../data/coast.json'
import facts from '../data/facts.json'
import { hash } from 'vizmatic/stage'
import { land, type Place } from './strand'
import { CALMSEA } from './world'

export const KX = 0.9, KY = 2.07, LAT0 = 48.2, LON0 = -34.5, SIZE = 0.86
export interface Mention { side: string; at: number[]; at_layer0: number[]; km_home: number; text: string }
export const MENTIONS = facts.plymouth.mentions as Mention[]
export const spot = (p: readonly number[]): [number, number] => [(p[1]! - LON0) * KX, (p[0]! - LAT0) * KY]
export const inBox = (p: readonly number[]) => p[0]! > 30 && p[0]! < 64 && p[1]! > -58 && p[1]! < -12
const mark = (ok: boolean, what: string) => { if (!ok) throw new Error(`home: ${what}`) }
mark(MENTIONS.length === 120 && MENTIONS.filter((m) => m.side === 'east').length === 60, 'there are not sixty and sixty')
mark(MENTIONS.filter((m) => inBox(m.at)).length === 40, 'the mentions in the box are not 40')

// ---- the coast: Natural Earth, as the distance to it in kilometres
const km = (lat: number, lon: number) => {
    const u = (lon - coast.west) / (coast.east - coast.west) * coast.w - 0.5, v = (lat - coast.south) / (coast.north - coast.south) * coast.h - 0.5
    const at = (i: number, j: number) => coast.km[Math.max(0, Math.min(coast.h - 1, j)) * coast.w + Math.max(0, Math.min(coast.w - 1, i))]!
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
}
const step = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
const field = (x: number, y: number, seed: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (p: number, q: number) => hash(p * 57 + q, seed); return ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) * 2 - 1 }
/** The sand of the two coasts is dry. Land in the open water between them, such as Newfoundland, lies under it. */
export const SHORES = land(-62, -72, 118, 122, 0.22, (x, y) => {
    const lon = x / KX + LON0, lat = y / KY + LAT0, d = km(lat, lon) + 9 * field(x * 0.9, y * 0.9, 3) + 4 * field(x * 2.2, y * 2.2, 5)
    const between = step(-59.4, -58.2, lon) * step(-11.2, -12.4, lon)
    const bed = d < 0 ? -0.008 * Math.min(-d, 55) - 0.022 * Math.max(0, -d - 55) : 0.0042 * Math.min(d, 60) + 0.0007 * Math.min(Math.max(0, d - 60), 400)
    const dunes = step(25, 110, d) * (0.10 + 0.34 * (0.5 + 0.5 * field(x * 0.35, y * 0.3, 1)))
    const sunk = lat > 57 ? -3 : Math.min(bed, -0.30) - 0.06 * field(x * 0.5, y * 0.5, 2)
    // The picture has two coasts and no more: the far north and the far west go under.
    const far = Math.max(step(60.5, 64, lat), step(-88, -96, lon), step(21, 25, lon), step(26, 20, lat))
    return Math.max(-6, ((bed + dunes) * (1 - between) + sunk * between) * (1 - far) - 5 * far)
})
export const ATLANTIC: Place = { land: SHORES, sea: CALMSEA, from: 120, speed: 0.42, swell: 0.8 }

// ---- where they stand
/** The one point: the mean of the 120 readings before the first layer. They are drawn as one board. On this map they lie
 * 1.9 m from it (median) and 4.7 m at most, where a board is 2.2 m wide. */
export const START = spot([0, 1].map((k) => MENTIONS.reduce((s, m) => s + m.at_layer0[k]!, 0) / 120))
export const PLACES: [number, number][] = MENTIONS.map((m) => { const p = spot(m.at); return Math.abs(m.at[1]!) > 120 ? [90, -90] : p })
// Boards that would stand in one another stand one behind the other.
for (let k = 0; k < 60; k++) for (let i = 0; i < 120; i++) for (let j = 0; j < i; j++) {
    const a = PLACES[i]!, b = PLACES[j]!, dx = Math.abs(a[0] - b[0]), dy = a[1] - b[1]
    if (dx < 2.7 * SIZE && Math.abs(dy) < 0.46) { const m = (0.465 - Math.abs(dy)) / 2 * (dy < 0 ? -1 : 1); a[1] += m; b[1] -= m }
}
/** What that rule does: how many boards it moved by more than a tenth of a degree, and the most it moved one. */
export const MOVED = (() => { const d = MENTIONS.map((m, i) => (Math.abs(m.at[1]!) > 120 ? 0 : Math.abs(PLACES[i]![1] - spot(m.at)[1]) / KY)); return { many: d.filter((v) => v > 0.1).length, most: Math.max(...d) } })()
mark(MOVED.most < 0.5, `a board stands ${MOVED.most} degrees from its reading`)
MENTIONS.forEach((m, i) => { if (inBox(m.at)) mark(SHORES.at(...PLACES[i]!) < -0.05, `a board that is at sea stands on sand: ${m.at} is ${SHORES.at(...PLACES[i]!)}`) })
export const ONSAND = PLACES.map((p) => SHORES.at(...p) > 0)

// ---- the last shot: the same readings and the same coast on a map that is nearer, around the one that came nearest home.
export const NEAREST = MENTIONS.reduce((best, m, i) => (m.km_home < MENTIONS[best]!.km_home ? i : best), 0)
mark(MENTIONS[NEAREST]!.km_home > 38 && MENTIONS[NEAREST]!.km_home < 45, 'the nearest is not about forty kilometres from home')
/** Meters for a degree of longitude on the near map. A degree of latitude is 1.49 of that, as on the Earth. */
export const NEARK = 5.2
const N0 = MENTIONS[NEAREST]!.at
export const nearSpot = (p: readonly number[]): [number, number] => [(p[1]! - N0[1]!) * NEARK, (p[0]! - N0[0]!) * NEARK * 1.49]
export const DEVON = land(-32, -22, 64, 64, 0.12, (x, y) => {
    const lon = x / NEARK + N0[1]!, lat = y / (NEARK * 1.49) + N0[0]!, d = km(lat, lon) + 5 * field(x * 0.5, y * 0.5, 3) + 2.2 * field(x * 1.3, y * 1.3, 5)
    const bed = d < 0 ? -0.011 * Math.min(-d, 40) - 0.02 * Math.max(0, -d - 40) : 0.016 * Math.min(d, 26) + 0.004 * Math.max(0, Math.min(d, 110) - 26)
    return Math.max(-6, bed + step(12, 60, d) * 0.30 * (0.5 + 0.5 * field(x * 0.3, y * 0.26, 1)))
})
export const CHANNEL: Place = { land: DEVON, sea: CALMSEA, from: 120, speed: 0.42, swell: 0.7 }
mark(DEVON.at(0, 0) < -0.1, 'the nearest one stands on dry sand, and it is read in the Channel')
