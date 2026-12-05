// The year as a ring: where each day stands, what its tree looks like, and the answers of the 100 chats, from the writer's data.
import { assert, assertEqual } from 'vizmatic/stage'
import count from '../data/count.json'
import facts from '../data/facts.json'
import { clamp, lerp } from './times'

// ── Where each day stands ───────────────────────────────────────────────────
/** The ring in meters: 366 trees, 0.8 m apart, and a gate with 2.5 m to the first tree on each side, between 31 December and 1 January. From above the gate is at the bottom, and the year runs with the clock. */
export const DAYS = 366, PITCH = 0.8, R = Math.round((DAYS * PITCH + 5) / (2 * Math.PI) * 1e4) / 1e4, STEP = PITCH / R, GAP = (2 * Math.PI - DAYS * STEP) / 2
export const KNOLL = 6.6, KNOLL_R = 13.5
const LENGTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
/** The place of a date in the year, from 0. */
export const dayOf = (month: number, day: number): number => LENGTH.slice(0, month - 1).reduce((a, b) => a + b, 0) + day - 1
assertEqual([dayOf(1, 1), dayOf(2, 29), dayOf(12, 31)], [0, 59, 365], 'the days of a year of 366')
export const angleOf = (day: number): number => GAP + (day + 0.5) * STEP
/** The place of a day at a distance from the middle. */
export const spot = (day: number, r = R): [number, number] => [-r * Math.sin(angleOf(day)), -r * Math.cos(angleOf(day))]
/** How far inside of its tree the column of a day stands: every second day in front, so that columns do not touch. */
export const inner = (day: number): number => 1.6 + (day % 2) * 1.15
export const columnAt = (day: number): [number, number] => spot(day, R - inner(day))
/** The height of one disk of amber. */
export const DISK = 0.55
/** How high the ground is: a knoll at the gate, and the hill that falls off outside of the ring. */
export function ground(x: number, y: number): number { const d2 = (x * x + (y + R) ** 2) / KNOLL_R ** 2, r = Math.max(0, Math.hypot(x, y) - R - 9); return KNOLL / (1 + d2 * d2) - 0.55 * (Math.sqrt(r * r + 64) - 8) }
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const partsOf = (day: number): [number, number] => { let m = 0, d = day; while (d >= LENGTH[m]!) d -= LENGTH[m++]!; return [d, m] }
export const dateOf = (day: number): string => { let m = 0, d = day; while (d >= LENGTH[m]!) d -= LENGTH[m++]!; return `${d + 1} ${MONTHS[m]}` }

// ── What a tree looks like ──────────────────────────────────────────────────
type Keys = readonly (readonly [day: number, value: number])[]
const through = (keys: Keys) => (d: number): number => { let k = keys.length - 1; while (k >= 0 && keys[k]![0] > d) k--; const a = keys[(k + keys.length) % keys.length]!, b = keys[(k + 1) % keys.length]!, from = k < 0 ? a[0] - DAYS : a[0], to = k + 1 >= keys.length ? b[0] + DAYS : b[0], u = clamp((d - from) / (to - from)); return lerp(a[1], b[1], u * u * (3 - 2 * u)) }
const on = dayOf
export const SEASON = {
    snow: through([[on(1, 1), 1], [on(2, 8), 1], [on(3, 2), 0], [on(12, 2), 0], [on(12, 18), 1]]),
    leaf: through([[on(1, 1), 0], [on(3, 4), 0], [on(3, 16), 0.06], [on(4, 10), 0.14], [on(5, 6), 0.42], [on(6, 4), 1], [on(9, 25), 1], [on(10, 12), 0.80], [on(10, 27), 0.46], [on(11, 8), 0.20], [on(11, 25), 0.07], [on(12, 6), 0]]),
    bloom: through([[on(1, 1), 0], [on(3, 8), 0], [on(3, 15), 0.05], [on(4, 8), 0.10], [on(4, 24), 0.55], [on(5, 5), 1], [on(5, 14), 1], [on(5, 27), 0.28], [on(6, 5), 0]]),
    apple: through([[on(1, 1), 0], [on(7, 14), 0], [on(8, 20), 0.6], [on(9, 8), 1], [on(9, 22), 1], [on(10, 14), 0.25], [on(10, 26), 0]]),
    hue: through([[on(1, 1), 0], [on(5, 1), 0], [on(6, 12), 0.30], [on(8, 20), 0.42], [on(9, 14), 0.56], [on(10, 2), 0.78], [on(10, 22), 1], [on(12, 10), 1], [on(12, 20), 0]]),
    litter: through([[on(1, 1), 0], [on(9, 20), 0], [on(10, 12), 0.45], [on(11, 1), 1], [on(11, 30), 0.8], [on(12, 14), 0]]),
    petals: through([[on(1, 1), 0], [on(4, 30), 0], [on(5, 10), 0.25], [on(5, 24), 1], [on(6, 8), 0.2], [on(6, 18), 0]]),
    ripe: through([[on(1, 1), 0], [on(7, 20), 0], [on(9, 6), 1], [on(12, 1), 1], [on(12, 20), 0]]),
} as const

// ── The answers ─────────────────────────────────────────────────────────────
const NAME: Record<string, number> = Object.fromEntries(MONTHS.map((m, i) => [m, i + 1]))
const read = (s: string): number => { const m = /(January|February|March|April|May|June|July|August|September|October|November|December) (\d+)/.exec(s) ?? (() => { const q = /(\d+) (January|February|March|April|May|June|July|August|September|October|November|December)/.exec(s); return q ? [q[0], q[2], q[1]] : null })(); assert(m, `no date in ${s}`); return dayOf(NAME[m[1]!]!, Number(m[2])) }
/** The day of each of the 100 chats about Marla, in their order. */
export const MARLA = (count as unknown as Record<string, { answers: string[] }>)['Marla']!.answers.map(read)
{
    const said = facts['100 chats'].Marla, days = new Map<number, number>(); for (const d of MARLA) days.set(d, (days.get(d) ?? 0) + 1)
    assertEqual([MARLA.length, days.size, said['different days']], [100, 39, 39], 'the 100 chats and their trees')
    for (const [[m, d], n] of said.count as [[number, number], number][]) assertEqual(days.get(dayOf(m, d)), n, `the answers at ${d} ${m}`)
    assertEqual(MARLA.slice(0, 10), (facts['ten chats'] as [number, number][]).map(([m, d]) => dayOf(m, d)), 'the first ten chats')
    assertEqual([Math.min(...MARLA), Math.max(...MARLA)], [dayOf(6, 21), dayOf(12, 21)], 'the first and the last tree')
}
/** For each chat: how many answers are on its tree before it. */
export const BEFORE = MARLA.map((d, i) => MARLA.slice(0, i).filter((q) => q === d).length)
