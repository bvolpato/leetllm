// The test with 100 real people, at night. Each one is a card with the name, and a paper lantern on it. The lanterns rise and stand as a wall: right burns gold, wrong
// dies to an ember. That wall stays at the left. Asked again with the sentence, a second wall of the same scale stands at the right: 13 gold, 38 embers, and gaps where 49
// said "I do not know": these are cold, and drift over the snow to the gate. Ten of them were right before, and have a gold core. Who is who: data/people.json.
import { assertEqual, hash, type Node } from 'vizmatic/stage'
import { fall } from './air'
import { cut, type Leg, type Pose } from './camera'
import { HOURS } from './hours'
import { stay } from './hook'
import type { Item } from './kit'
import { type V3 } from './orchard'
import { facing, g, place } from './place'
import { PEOPLE } from './people'
import { P } from './points'
import { word } from './props'
import { cue, go, lerp, smooth } from './times'

const rnd = (i: number, k: number) => hash(i * 1.37 + k * 17.3, k)
export const A = {
    lamp: cue('points 5 one real') - 0.1, deal: cue('points 5 We ask') - 0.15, ask: cue('points 5 100') - 0.1, right: cue('points 6 26') - 0.15, wrong: cue('points 6 others') - 0.1, again: cue('points 7 our') - 0.1,
    cold: cue('points 7 49') - 0.15, ten: cue('points 7 Some') - 0.1, more: cue('points 7 Others') - 0.15, quiet: cue('points 8 Correct') - 0.1, guess: cue('points 8 13') - 0.1, end: P.why,
}
const ORDER = [...PEOPLE.keys()].sort((a, b) => rnd(a, 3) - rnd(b, 3)), CARD = (n: number): V3 => { const c = n % 10, r = Math.floor(n / 10); return [(c - 4.5) * 1.62 + 0.3 * (rnd(n, 1) - 0.5), 9.5 + 1.95 * r + 0.3 * (rnd(n, 2) - 0.5), 0.78 + 0.16 * rnd(n, 4)] }
const LAMP = (n: number): V3 => { const p = CARD(n); return [p[0], p[1], p[2] + 0.42] }
const of = (plain: boolean, w: (typeof PEOPLE)[number]['with']): number[] => ORDER.filter((i) => PEOPLE[i]!.plain === plain && PEOPLE[i]!.with === w)
const KEEP = of(true, 'right'), LOST = of(true, 'I do not know'), TURNED = of(true, 'wrong'), NEW = of(false, 'right'), WRONG = of(false, 'wrong'), SILENT = of(false, 'I do not know')
assertEqual([KEEP.length, LOST.length, TURNED.length, NEW.length, WRONG.length, SILENT.length], [12, 10, 4, 1, 34, 39], 'the six kinds of persons')
/** One order for both walls: a person has the same slot in both. The 26 are on top. */
const SLOT = [...KEEP, ...LOST, ...TURNED, ...NEW, ...WRONG, ...SILENT], pos = new Map(ORDER.map((i, n) => [i, n] as const)), COLD = [...LOST, ...SILENT]
// We look from the north, so x grows to the left. Two walls of 10 by 10.
const WY = 28.6, SP = 0.565, SZ = 0.455, slot = (k: number, side: 1 | -1): V3 => [side * 3.22 + (4.5 - (k % 10)) * SP, WY, 6.95 - Math.floor(k / 10) * SZ], hold_ = 0
/** Where the 49 cold lanterns hang at the gate. */
export const HOLD = (c: number): V3 => g(-2.4 + 0.80 * (c % 7), 0.1 + 0.16 * Math.sin(c * 2.4), 1.80 + 0.64 * Math.floor(c / 7) + (c > 6 ? 0.28 : 0) + 0.06 * Math.sin(c * 1.7))
type Kind = 0 | 1 | 2 | 3
interface One { p: V3; kind: Kind; lit: number; mark?: 'check' | 'cross'; marked?: number; core?: number; group: number; k: number }
function all(t: number): One[] {
    const out: One[] = [], two = t > A.again + 0.2
    SLOT.forEach((i, k) => {
        const n = pos.get(i)!, a = LAMP(n), u = go(t, A.deal + 0.2 + 0.006 * n, 1.4), w = slot(k, 1), gold = k < 26, p: V3 = [lerp(a[0], w[0], u), lerp(a[1], w[1], u), lerp(a[2], w[2], u) + 1.4 * Math.sin(Math.PI * u)], g1 = go(t, A.right + 0.02 * k, 0.35), e1 = go(t, A.wrong + 0.010 * (k - 26), 0.5), dim = two ? lerp(1, 0.60, go(t, A.again + 0.2, 0.8)) : 1
        out.push(gold ? { p, kind: g1 > 0.02 ? 1 : 0, lit: g1 * dim, mark: 'check', marked: g1, group: 2, k } : { p, kind: e1 > 0.02 ? 2 : 0, lit: e1 > 0.02 ? (1 + 1.4 * Math.exp(-Math.max(0, t - A.wrong - 0.010 * (k - 26)) * 3)) * dim : 0, mark: 'cross', marked: e1, group: 2, k })
        if (!two) return
        // The second run: the lanterns rise from the same cards.
        const c = COLD.indexOf(i), v = go(t, A.again + 0.3 + 0.006 * n, 1.3), b = slot(k, -1), q: V3 = [lerp(a[0], b[0], v), lerp(a[1], b[1], v), lerp(a[2], b[2], v) + 1.4 * Math.sin(Math.PI * v)]
        if (c >= 0) { const f = go(t, A.cold + 0.030 * c, 0.5), leave = go(t, A.cold + 0.35 + 0.030 * c, 2.0), h = HOLD(c); out.push({ p: [lerp(q[0], h[0], leave), lerp(q[1], h[1], leave), lerp(q[2], h[2], leave) + 2.4 * Math.sin(Math.PI * leave)], kind: f > 0.02 ? 3 : 0, lit: f, core: c < 10 ? go(t, A.ten + 0.06 * c, 0.5) * (0.8 + 0.35 * go(t, A.quiet, 0.3)) : 0, group: 4, k: k + 100 }); return }
        const right = PEOPLE[i]!.with === 'right', m = go(t, A.more + 0.012 * k, 0.4), flare = t > A.guess ? 1.6 * Math.exp(-(t - A.guess) * 2.2) : 0; out.push(right ? { p: q, kind: m > 0.02 ? 1 : 0, lit: m * (1 + flare), mark: 'check', marked: m, group: 3, k: k + 100 } : { p: q, kind: m > 0.02 ? 2 : 0, lit: m > 0.02 ? 1 + 1.2 * Math.exp(-Math.max(0, t - A.more - 0.012 * k) * 3) : 0, mark: 'cross', marked: m, group: 3, k: k + 100 })
    })
    return out
}
const lanterns = (t: number): Item[] => all(t).map((q): Item => { const s = q.group === 4 ? 0.185 : t < A.deal ? 0.15 : 0.20, sw = 0.05 * Math.sin(t * 1.15 + q.k * 1.9); return { tone: 'lantern', form: 'lantern', at: [q.p[0] + 0.02 * Math.sin(t * 0.9 + q.k), q.p[1], q.p[2] + 0.012 * Math.sin(t * 1.3 + q.k * 2.1)], half: [s, 0.12, s * 1.28], yaw: Math.PI + 0.25 * Math.sin(t * 0.5 + q.k), roll: sw, tint: q.kind, lit: q.kind === 0 ? 0 : q.lit, cap: q.core ?? 0, ...(q.mark && (q.marked ?? 0) > 0.02 ? { mark: q.mark, marked: q.marked! } : {}), group: q.group } })
const cards = (t: number): Item[] => { if (t < P.apples - 1) return []; return ORDER.flatMap((i, n): Item[] => { const p = CARD(n), w = PEOPLE[i]!.name, u = go(t, P.apples - 0.9 + 0.004 * n, 0.4); return [{ tone: 'wood', at: [p[0], p[1], p[2] / 2 - 0.05], half: [0.025, 0.025, p[2] / 2], group: 0, gone: 1 - u }, { tone: 'plate', at: [p[0], p[1], p[2] * u], half: [0.70, 0.03, 0.17], yaw: Math.PI, word: w, cap: Math.min(0.15, 1.28 / word(w, 1)), gone: 1 - u, group: 1 }] }) }
/** A tag of paper under each of the ten at the gate: who it is. */
const tags = (t: number): Item[] => { const u = go(t, A.ten, 0.5); if (u < 0.02) return []; return LOST.slice(0, 7).map((i, c): Item => { const h = HOLD(c), w = PEOPLE[i]!.name, cap = Math.min(0.050, 0.40 / word(w, 1)), at: V3 = [h[0], h[1] + 0.02, h[2] - 0.33]; return { tone: 'paper', at, half: [word(w, cap) / 2 + 0.03, 0.003, 0.052], yaw: facing(at, g(0.3, 3, 1.7)), roll: 0.03 * Math.sin(t * 1.1 + c), word: w, cap, tint: 1, gone: 1 - u, group: 5 } }) }
/** The lanterns as lights: four of a wall are one light. */
function lampsOf(t: number): (readonly [number, number, number, number, number])[] {
    const cells = new Map<string, { p: number[]; n: number; w: number; kind: number }>()
    for (const q of all(t)) { if (q.kind === 0 || q.lit < 0.02) continue; const kind = q.kind === 1 ? 0 : q.kind === 2 ? 1 : 2, pw = (kind === 0 ? 1.15 : kind === 1 ? 0.40 : 0.24) * Math.min(1.6, q.lit), key = q.group === 4 ? `c${Math.round(q.p[0] / 1.3)},${Math.round(q.p[1] / 3)},${Math.round(q.p[2] / 1.2)}` : `${q.group}${kind}${Math.round(q.p[0] / 1.25)},${Math.round(q.p[1] / 4)},${Math.round(q.p[2] / 1.2)}`, c = cells.get(key) ?? { p: [0, 0, 0], n: 0, w: 0, kind }; c.p = c.p.map((v, d) => v + q.p[d]!); c.n++; c.w += pw; cells.set(key, c) }
    const list = [...cells.values()].map((c) => [c.p[0]! / c.n, c.p[1]! / c.n, c.p[2]! / c.n, c.kind, c.w] as const).sort((a, b) => b[4] - a[4]); return list.slice(0, 96)
}
const RIDE: Pose = { eye: [6.6, 30.4, 1.15], target: [4.3, 25.6, 0.9], lens: 1250, focus: 4.4, aperture: 0.008 }, RIDE2: Pose = { ...RIDE, eye: [-2.4, 30.2, 1.1], target: [-3.4, 25.6, 0.85] }, WALL: Pose = { eye: [1.6, 49.0, 5.4], target: [2.9, 28.6, 4.75], lens: 2750, focus: 20, aperture: 0.003 }, WALL2: Pose = { eye: [0, 53.0, 6.0], target: [0, 28.6, 4.70], lens: 3330, focus: 24.4, aperture: 0.003 }
/** The cold lanterns at the gate: in the recap again. */
export const COLDV: Pose = { eye: g(-2.4, 8.6, 1.9), target: g(0.1, 0, 3.15), lens: 1000, focus: 9, aperture: 0.004 }, CORES: Pose = { eye: g(0.10, 2.15, 2.02), target: g(-0.02, 0.05, 1.70), lens: 1500, focus: 2.02, aperture: 0.030 }
export const NAME_LEGS: Leg[] = [
    cut(P.apples, RIDE), { at: P.apples + 0.03, seconds: A.deal - P.apples - 0.4, to: RIDE2, ease: (u) => u * u * (3 - 2 * u) }, cut(A.deal - 0.05, WALL), stay(A.deal - 0.02, A.again - 0.1, { ...WALL, eye: [2.0, 48.4, 5.3] }),
    cut(A.again - 0.1, WALL2), stay(A.again - 0.07, A.cold + 1.85, { ...WALL2, eye: [0.5, 52.6, 5.9] }), cut(A.cold + 1.2, COLDV), stay(A.cold + 1.8505, A.ten - 0.05, { ...COLDV, eye: g(-1.9, 8.0, 1.8) }), cut(A.ten - 0.05, CORES), stay(A.ten - 0.02, A.more - 0.15, { ...CORES, eye: g(-0.06, 2.02, 2.00) }),
    cut(A.more - 0.15, WALL2), stay(A.more - 0.12, A.end, { ...WALL2, eye: [-0.4, 52.4, 5.9] }),
]
export function names(view: (t: number) => unknown, clock: (t: number) => number = (t) => t): Node {
    return place({
        name: 'names', view, hour: () => HOURS.night, samples: { film: 14, least: 6, most: 24 }, near: 18, clear: 16, wind: 0.5, run: () => 0.12, zoe: () => 0.10, mist: 0.16, most: { beams: 2, lits: 1, nears: 40, lamps: 96 }, lamps: (t) => lampsOf(clock(t)),
        kit: { words: PEOPLE.map((p) => p.name), most: 430, groups: 6, items: (t0) => { const t = clock(t0); return [...cards(t), ...lanterns(t), ...tags(t)] } },
        uniforms: { plateLit: (t0: number) => 0.55 * go(clock(t0), A.cold - 0.4, 0.5), gateSnow: 1, keyAt: (t0: number) => { const t = clock(t0); return (t < A.deal ? [lerp(4.6, -3.2, go(t, P.apples, A.deal - P.apples)), 28.6, 2.1] : t < A.cold ? [1.5, 32, 5.5] : g(0, 1.2, 2.6)) as V3 }, keyColor: (t0: number) => { const t = clock(t0), q = go(t, A.cold + 1.2, 1.5), r = t < A.deal ? 1 : 0.8 * (1 - go(t, A.right, 0.8)); return [0.16 * q + 0.85 * r, 0.30 * q + 0.50 * r, 0.62 * q + 0.20 * r] } } as never,
        points: { sparks: fall({ n: 220, low: [-9, 12, 0], high: [9, 33, 7], way: [0.06, 0.05, 0.22], size: [0.004, 0.009], color: (i) => (i % 4 ? [1.0, 0.55, 0.16] : [1.0, 0.25, 0.06]), strength: 1.0, cover: 0, sway: 0.5, on: (t0) => { const t = clock(t0); return t > A.right ? 1 : 0 } }) } as never,
    })
}
void smooth
