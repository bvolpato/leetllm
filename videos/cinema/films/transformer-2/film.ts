// The transformer, script 10. Each scene has its world (lib/*.ts) at the timing of the voice: the set pieces of setpieces.md. With
// VIZMATIC_TABLETOP=flat only the captions are there. The end card of the series closes the film.
import { dynamic, rect, type Node, type SceneFunction } from 'vizmatic/stage'
import { cinema } from '../../kit'
import { ANSWER_OVER, answerWorld, PATH_OVER, pathWorld, SCALE_OVER, scaleWorld } from './lib/end'
import { ROOF0, ROOF_END, ROOF_OVER, roofWorld } from './lib/field'
import { HOOK_OVER, hookWorld } from './lib/hook'
import { missing, overlay, strip, type Over } from './lib/kit'
import { LAYERS_OVER, layersWorld } from './lib/layers'
import { NUMBERS_OVER, numbersWorld } from './lib/numbers'
import { CUT_OVER, cutWorld, RISE_OVER, riseWorld } from './lib/tests'
import { marks } from './lib/sound'
import { AIR_OVER, airWorld, SCALE0_OVER } from './lib/token'
import { AT, cue, SCENES } from './lib/times'
import timing from './timing.json'

const solid = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIZMATIC_TABLETOP'] !== 'flat'
type Segment = [from: number, to: number, make: () => Node, over: Over[]]
const R3 = cue('recap 1') - 0.1, SC1 = cue('scale 1') - 0.1
const SEGMENTS: Record<string, Segment[]> = {
    hook: [[0, 1e9, hookWorld, HOOK_OVER]], numbers: [[0, 1e9, numbersWorld, NUMBERS_OVER]], layers: [[0, 1e9, layersWorld, LAYERS_OVER]], cut: [[0, 1e9, cutWorld, CUT_OVER]], token: [[0, ROOF0, riseWorld, RISE_OVER], [ROOF0, ROOF_END, roofWorld, ROOF_OVER], [ROOF_END, 1e9, airWorld, AIR_OVER]],
    scale: [[0, SC1, airWorld, SCALE0_OVER], [SC1, 1e9, scaleWorld, SCALE_OVER]], recap: [[0, R3, pathWorld, PATH_OVER], [R3, 1e9, answerWorld, ANSWER_OVER]],
}
const scene = (id: string): SceneFunction => (s, c) => {
    const i = SCENES.indexOf(id as (typeof SCENES)[number]), from = i === 0 ? 0 : c.opens - 0.05, to = c.end + (i === SCENES.length - 1 ? 6 : 0.4)
    for (const m of marks()) if (m.t >= (i === 0 ? 0 : c.opens) && m.t < (id === 'recap' ? Infinity : c.next ?? Infinity)) s.at(m.t, () => c.mark(m.name, { at: [m.x, m.y] }))
    // One world of a scene is there at a time.
    const large = SEGMENTS[id]!.map(([a, b, make, over]) => ({ a, b, node: solid ? make() : (rect(1930, 1090, { fill: '#10141b', stroke: null }) as unknown as Node), over })), now = (t: number) => large.find((q) => t >= q.a && t < q.b) ?? large[0]!
    for (const q of large) s.add(q.node)
    const swap = (t: number) => { for (const q of large) q.node.set('opacity', q === now(t) ? 1 : 0) }
    swap(from + 0.06)
    for (const q of large) for (const x of [q.a, q.b]) if (x > from + 0.1 && x < to) s.at(x - 1 / 60, () => swap(x + 0.001))
    s.add(dynamic((t) => [...overlay(now(t).over, t, solid ? now(t).node : undefined), ...strip(t)]))
}
/** Labels of the storyboard that are not drawn. */
const OUT: string[] = []
{ const out = missing(SCENES).filter((q) => !OUT.includes(q)); if (out.length) throw new Error(`labels of the storyboard with no place: ${out.join(' | ')}`) }
export default cinema({
    title: 'What does the T in ChatGPT do? The transformer',
    description: 'A transformer turns text into lists of numbers, sends them up through many layers, and gives a probability for each possible next token. One real sentence goes through a real small model, layer by layer.',
    background: '#10141b', bloom: 0, timing, scenes: Object.fromEntries(SCENES.map((id) => [id, scene(id)])),
})
