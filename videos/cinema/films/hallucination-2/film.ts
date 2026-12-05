// We made her up. An AI told us her birthday: hallucination, script 3. One ring of 366 trees (lib/year.ts, lib/orchard.ts), at the timing of the voice.
import { dynamic, rect, type Node, type SceneFunction } from 'vizmatic/stage'
import { cinema } from '../../kit'
import { NAME_LEGS, names } from './lib/names'
import { bench } from './lib/bench'
import { camera } from './lib/camera'
import { BENCH, FIRST_POSE, HOOK_LEGS, ring, T } from './lib/hook'
import { hills } from './lib/hills'
import { LIKELY_LEGS, S, stage } from './lib/likely'
import { HOOK_OVER, LIKELY_OVER, POINTS_OVER, RECAP_OVER, SOURCE_OVER } from './lib/labels'
import { setView } from './lib/look'
import { overlay, type Over } from './lib/over'
import { paper, PAPER_LEGS } from './lib/paper'
import { gatePoints, GUESS_LEGS, P, POINTS_LEGS, testStrips } from './lib/points'
import { gateLast, RECAP_LEGS, Z } from './lib/recap'
import { gateSource, pageDesk, pageStrips, Q, SOURCE_LEGS } from './lib/source'
import { school, SCHOOL_LEGS } from './lib/school'
import { marks } from './lib/sound'
import { strip } from './lib/strip'
import { snap } from './lib/times'
import timing from './timing.json'

const solid = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIZMATIC_TABLETOP'] !== 'flat'
/** One camera for the whole film: the worlds change while it flies. */
const flight = camera(FIRST_POSE, [...HOOK_LEGS, ...LIKELY_LEGS, ...POINTS_LEGS, ...NAME_LEGS, ...GUESS_LEGS, ...PAPER_LEGS, ...SCHOOL_LEGS.slice(-2), ...SOURCE_LEGS, ...RECAP_LEGS])
const view = flight
setView(view)
export const flightOf = view
type World = readonly [from: number, to: number, make: () => Node]
const model = () => stage(view, (t) => (t < Q.three - 3 ? testStrips(t) : pageStrips(t))), gate = () => gatePoints(view), fruit = () => names(view), sheets = () => paper(view), training = () => school(view), answers = () => gateSource(view), desk = () => pageDesk(view),
    final = () => gateLast(view), heaps = () => hills(view), first = () => ring(), END = 1e9
const WORLDS: Record<string, readonly World[]> = { hook: [[0, BENCH[0], first], [BENCH[0], BENCH[1], bench], [BENCH[1], END, first]], likely: [[0, S.turn + 1 / 120, first], [S.turn + 1 / 120, S.hills - 0.1 + 1 / 120, model], [S.hills - 0.1 + 1 / 120, S.carry + 1 / 120, heaps], [S.carry + 1 / 120, END, model]], points: [[0, P.two + 1 / 120, model], [P.two + 1 / 120, P.test + 1 / 120, gate], [P.test + 1 / 120, P.what + 1 / 120, model], [P.what + 1 / 120, P.apples + 1 / 120, gate], [P.apples + 1 / 120, P.why + 1 / 120, fruit], [P.why + 1 / 120, P.paper + 1 / 120, gate], [P.paper + 1 / 120, P.keep + 1 / 120, sheets], [P.keep + 1 / 120, END, training]],
    source: [[0, Q.three + 1 / 120, training], [Q.three + 1 / 120, Q.shelf + 1 / 120, answers], [Q.shelf + 1 / 120, Q.page + 1 / 120, model], [Q.page + 1 / 120, Q.into + 0.4, desk], [Q.into + 0.4, Q.may - 0.25 + 1 / 120, model], [Q.may - 0.25 + 1 / 120, Q.but + 1 / 120, answers], [Q.but + 1 / 120, Q.swing - 0.1 + 1 / 120, desk], [Q.swing - 0.1 + 1 / 120, Q.back + 1 / 120, answers], [Q.back + 1 / 120, END, desk]],
    recap: [[0, Z.one + 1 / 120, desk], [Z.one + 1 / 120, END, final]] }
const OVER: Record<string, readonly Over[]> = { hook: HOOK_OVER, likely: LIKELY_OVER, points: POINTS_OVER, source: SOURCE_OVER, recap: RECAP_OVER }
const SCENES = timing.scenes.map((q) => q.id)
/** A scene: its worlds, one at a time, and the labels and the strip over them. With VIZMATIC_TABLETOP=flat there are the labels alone. */
const scene = (id: string): SceneFunction => (s, c) => {
    const i = SCENES.indexOf(id), from = i === 0 ? 0 : c.opens, made = new Map<() => Node, Node>(), list = (WORLDS[id] ?? []).map(([a, b, make]) => { if (!made.has(make)) made.set(make, solid ? make() : (rect(1930, 1090, { fill: '#141b2c', stroke: null }) as unknown as Node)); return { a: a === 0 ? 0 : snap(a - 1 / 120) + 1 / 120, b: b > 1e8 ? b : snap(b - 1 / 120) + 1 / 120, node: made.get(make)! } })
    for (const m of marks()) if (m.t >= from && m.t < (c.next ?? Infinity)) s.at(m.t, () => c.mark(m.name, { at: [m.x, m.y] }))
    for (const node of made.values()) s.add(node)
    const swap = (t: number): void => { const now = list.find((q) => t >= q.a && t < q.b)?.node; for (const node of made.values()) node.set('opacity', node === now ? 1 : 0) }
    swap(from + 0.05); for (const q of list) if (q.a > from + 0.1 && q.a < c.end) s.at(q.a - 1 / 120, () => swap(q.a + 0.001))
    s.add(dynamic((t) => [...overlay(OVER[id] ?? [], t), ...strip(t)]))
}
export default cinema({
    title: 'We made her up. An AI told us her birthday: Hallucination',
    description: 'An AI model gives a birthday for a woman who does not exist, and another one when it is asked again. Why AI models write false things as fluently as true ones, why they guess, and what helps.',
    background: '#0c1220', bloom: 0, timing, scenes: Object.fromEntries(SCENES.map((id) => [id, scene(id)])),
})
