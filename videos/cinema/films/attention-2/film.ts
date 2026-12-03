// Attention. One state (lib/p*.ts) on the table of the layer, at the timing of the voice. The solid view is the theater in the snow (lib/show.ts).
// VIZMATIC_TABLETOP=flat is the animatic. The end card of the series closes both.
import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { tabletop, type TabletopOptions } from 'vizmatic/tabletop'
import { cinema } from '../../kit'
import { drawings, SPOTS } from './lib/paint'
import { SETS, WORDS } from './lib/sets'
import { FLOW, GLIDE, PICTURES } from './lib/glide'
import { ARCHES } from './lib/p1'
import { HEAD } from './lib/p5'
import { solid, strip } from './lib/show'
import { marks } from './lib/sound'
import { LOOK, PLACE, THEME } from './lib/theater'
import { cue, SCENES } from './lib/times'
import timing from './timing.json'

const now = (t: number): readonly number[] => (t >= cue('compare 0 compare') && t < cue('share 0') ? [0] : t >= cue('share 0') && t < cue('mix 0') ? [1] : t >= cue('mix 0') && t < cue('swap 0') ? [2] : t >= HEAD && t < cue('recap 0') ? [0, 1, 2] : [])
const FLAT = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIZMATIC_TABLETOP'] === 'flat', pictures = PICTURES, PARTS = ['compare', 'share', 'mix'], ON = cue('hook 6 Three', 1.6), OFF = cue('scale 2 end', -0.4)
const table: TabletopOptions = { look: LOOK, theme: THEME, place: PLACE, light: [[0, 'night'], [cue('same 0'), 'morning']], pictures, spotlight: SPOTS, ...(FLAT ? { strip: { parts: PARTS, now, on: ON, off: OFF } } : {}), sway: 0, view: 'flat' }

const scene = (id: string): SceneFunction => (s, c) => {
    const i = SCENES.indexOf(id as (typeof SCENES)[number])
    const shown = tabletop(s, { ...table, from: i === 0 ? 0 : c.opens - 0.05, to: c.end + 0.4, name: id })
    const from = i === 0 ? 0 : c.opens, to = c.next ?? Infinity
    for (const m of marks()) if (m.t >= from && m.t < to) s.at(m.t, () => c.mark(m.name, { at: [m.x, m.y] }))
    if (FLAT) { s.add(drawings(shown)); return }
    s.remove(shown.node)
    const { node, over } = solid(shown, { pictures, sets: SETS, words: WORDS, glide: GLIDE, flow: FLOW }, id)
    s.add(node, over, strip(PARTS, now, ARCHES.named, ARCHES.x.map((x) => [x * 0.9, -372] as const), OFF))
}
export default cinema({
    title: 'Why the elephant got a tree trunk: Attention',
    description: 'One connection of 4,704 is cut inside an AI translator, and an elephant gets a tree trunk. What a query, a key, a value and an attention weight are, with one sentence that you can follow on paper.',
    background: '#0c1220', bloom: 0, timing, scenes: Object.fromEntries(SCENES.map((id) => [id, scene(id)])),
})
void dynamic
