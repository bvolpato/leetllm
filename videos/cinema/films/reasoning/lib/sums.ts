// The real text of the runs, and where it stands on the wall. The numbers come from data/, and this file stops the film if one of them is not there.
import facts from '../data/facts.json'
import line from '../data/line.json'
import { faceAt } from './pass'
import { placed, widthOf, type Placed, type Row } from './text'
import type { Pose } from './shot'

const need = (ok: boolean, what: string) => { if (!ok) throw new Error(`data: ${what}`) }
const sumsOf = (text: string) => text.split('\n\n')[0]!.split('\n').map((l) => l.replace(/\*/g, '').trim())
const hero = line.winters.find((w) => w.winter === '1994-95') as unknown as { sum: number; look: string; dots: string; line: string; forgedLine: string; asked: { sure: string }; cm: number[] }
export const FALLS = facts.question.cm
export const LINE_TRUE = sumsOf(hero.line), LINE_FORGED = sumsOf(hero.forgedLine)
export const CHECK_US = facts.hero.sureFromUs.split('\n').map((l) => l.replace(/\*/g, '').trim()).filter((l) => /^\d+ \+/.test(l)), CHECK_WALL = facts.hero.sureOnTheWall.split('\n').map((l) => l.replace(/\*/g, '').trim()).filter((l) => /^\d+ \+/.test(l))
for (const [l, what] of [[LINE_TRUE, 'line'], [LINE_FORGED, 'forged'], [CHECK_US, 'check from us'], [CHECK_WALL, 'check on the wall']] as const) need(l.length === 11, `${what} has ${l.length} lines`)
need(facts.question.sum === 288 && hero.look.startsWith('290') && hero.dots.startsWith('270') && facts.hero.giantLook === '322', 'the guesses')
need(LINE_TRUE[5] === '125 + 48 = 173' && LINE_TRUE[10] === '275 + 13 = 288' && LINE_FORGED[5] === '125 + 48 = 143' && LINE_FORGED[10] === '245 + 13 = 258', 'the sums')
need(CHECK_US[5] === '125 + 48 = 173' && CHECK_US[10] === '275 + 13 = 258' && CHECK_WALL[10] === '275 + 13 = 288', 'the checks')
need(facts.hero.sureFromUs.startsWith("Yes, I'm confident") && facts.hero.sureOnTheWall.trim().startsWith('Let me double-check:') && facts.hero.sureOnTheWall.includes('Wait! I see a mistake here.'), 'the words')
need(facts.hundred.look === 0 && facts.hundred.dots === 0 && facts.hundred.line === 85 && facts.hundred.giantLook === 9 && facts.hundred.giantDots === 15 && facts.ask.fromUs === 26 && facts.ask.onTheWall === 53 && facts.hero.people === 141 && facts.giant.times === 55, 'the counts')

/** Each sum has this much of the wall. */
export const EACH = 2.75, FROM = 2
export const startOf = (i: number) => FROM + i * EACH
/** The sums as one row along the wall. */
export const rowOf = (sums: readonly string[], foot: number, order = 0, high = 0.22): Row => ({ parts: sums.map((s, i) => [s, startOf(i)] as const), foot, high, order })
export const OLD = 1.64, NEW = 1.29
/** The signs of the sum i of a row. */
export function signsOf(row: Row, r: number, i: number): Placed[] { const a = startOf(i), all = placed(row, r); return all.filter((p) => p.x > a - 0.2 && p.x < a + EACH - 0.2) }
export { widthOf }
/** A camera that looks at the place y of the wall, over the shoulder of one who writes there. */
export const atWall = (y: number, o: { off?: number; behind?: number; lens?: number; z?: number; ahead?: number; high?: number } = {}): Pose => { const X = -2.79; return { eye: [X + (o.off ?? 1.15), y - (o.behind ?? 1.50), o.z ?? 1.56], target: [X + 0.22, y + (o.ahead ?? 0.06), o.high ?? 1.555], lens: o.lens ?? 1330, focus: [faceAt(y, 1.5), y - 0.15, 1.5] } }

// ── The hundred winters ─────────────────────────────────────────────────────
const n = (v: string | null) => (v === null ? null : Number(v))
const cm = (guess: number | null, sum: number) => (guess === null || Number.isNaN(guess) ? 99 : Math.max(-1.6, Math.min(1.9, (guess - sum) / 100)))
/** How far a pole stands out, in meters, for each winter. 99 is no guess. */
export const POLES = {
    none: facts.poles.map(() => 99),
    look: facts.poles.map((p) => cm(n(p.look), p.sum)), dots: facts.poles.map((p) => cm(n(p.dots), p.sum)), line: facts.poles.map((p) => cm(n(p.line), p.sum)),
    giant: facts.poles.map((p) => cm(n(p.giantLook), p.sum)), giantDots: facts.poles.map((p) => cm(n(p.giantDots), p.sum)),
    /** The 85 that are right, and where they end when one digit of each is changed. */
    right: facts.poles.map((p) => (Number(p.line) === p.sum ? 0 : 99)),
    forged: line.winters.map((w) => { const f = (w as { forgedEnd?: string | null }).forgedEnd; return f === undefined || f === null ? 99 : cm(Number(f), w.sum) }),
}
const flush = (a: number[]) => a.filter((v) => v === 0).length, there = (a: number[]) => a.filter((v) => v !== 99).length
need(flush(POLES.look) === 0 && there(POLES.look) === 76 && flush(POLES.dots) === 0 && there(POLES.dots) === 75 && flush(POLES.giant) === 9 && flush(POLES.line) === 85 && flush(POLES.giantDots) === 15 && flush(POLES.right) === 85 && there(POLES.giant) === 100 && there(POLES.giantDots) === 100, 'the poles')
need(flush(POLES.forged) === 0, 'one forged wall is right')

// ── The seventy walls ───────────────────────────────────────────────────────
export const WALLS70 = facts.walls.map((w) => { const a = (line.winters.find((x) => x.winter === w.winter) as unknown as { asked: { sure: string } }).asked.sure.trim(); return { sum: String(w.sum), fromUs: w.fromUs, onTheWall: w.onTheWall, says: a.startsWith('Yes') ? 'Yes' : 'correct', old: facts.sure.rightUntilTheLastLine.includes(w.winter) } })
need(WALLS70.length === 70 && WALLS70.filter((w) => w.fromUs).length === 26 && WALLS70.filter((w) => w.onTheWall).length === 53 && WALLS70.filter((w) => w.says === 'Yes').length === facts.sure.confident && WALLS70.filter((w) => w.old).length === 4, 'the seventy walls')
/** The same walls in another order: each kind is spread over the rows, so that a part of the rows shows the share of all. The order is scenery. */
export const SPREAD70 = (() => {
    const kind = (w: (typeof WALLS70)[number]) => (w.fromUs ? 2 : 0) + (w.onTheWall ? 1 : 0), groups = [3, 1, 2, 0].map((k) => WALLS70.filter((w) => kind(w) === k)), out: (typeof WALLS70)[number][] = [], used = groups.map(() => 0)
    for (let i = 0; i < 70; i++) { let best = 0, want = -9; groups.forEach((g, k) => { const due = g.length * (i + 1) / 70 - used[k]!; if (used[k]! < g.length && due > want) { want = due; best = k } }); out.push(groups[best]![used[best]!++]!) }
    return out
})()
need(SPREAD70.length === 70 && SPREAD70.filter((w) => w.fromUs).length === 26 && SPREAD70.filter((w) => w.onTheWall).length === 53, 'the spread walls')
