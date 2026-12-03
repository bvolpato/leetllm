// Gradient descent, script 7. One state (lib/a_hook.ts to lib/h_recap.ts) at the timing of the voice. The land is the real loss (lib/canyon.ts).
import { type SceneFunction } from 'vizmatic/stage'
import { cinema } from '../../kit'
import { HOOK } from './lib/a_hook'
import { MODEL } from './lib/b_model'
import { boardNode } from './lib/board'
import { CANYON } from './lib/c_canyon'
import { SLOPE } from './lib/d_slope'
import { during, go } from './lib/draw'
import { STEP } from './lib/e_step'
import { RATE } from './lib/f_rate'
import { flight, REST } from './lib/g_rest'
import { LAST } from './lib/h_recap'
import { type Pic } from './lib/kit'
import { strip } from './lib/over'
import { loadFonts } from './lib/paint'
import { row } from './lib/row'
import { canyonNode, dynamic, framer, group, pictureAt } from './lib/solid'
import { marks } from './lib/sound'
import { cue, opens, SCENES } from './lib/times'
import timing from './timing.json'

const pictures: Pic[] = [...HOOK, ...MODEL, ...CANYON, ...SLOPE, ...STEP, ...RATE, ...REST, ...LAST]
/** Which question of the strip is lit. */
const asks: readonly (readonly [number, number])[] = [[cue('land 0'), 0], [cue('slope 0'), 1], [cue('step 0'), 2], [cue('rate 0'), 2], [cue('real 0'), 1], [cue('real 1'), 2], [cue('scale 0'), 1], [cue('recap 0 feel'), 1], [cue('recap 0 then'), 2]]
const shown = [cue('land 1', -1.0), cue('recap 1', -0.2)] as const, ring = cue('step 7', 0.1)
const scene = (id: (typeof SCENES)[number]): SceneFunction => (s, c) => {
    loadFonts()
    const i = SCENES.indexOf(id)
    for (const m of marks()) if (m.t >= (i === 0 ? 0 : c.opens) && m.t < (i === SCENES.length - 1 ? Infinity : c.end + 0.3)) s.at(m.t, () => c.mark(m.name, { at: [m.x, m.y] }))
    const board = boardNode(), moon = row(flight as never), frame = framer(pictures), land = canyonNode(frame, id)
    s.add(dynamic((t) => { const which = pictures[pictureAt(pictures, t)]!.set, { nodes, front } = frame(t); return [which === 'canyon' ? land : which === 'row' ? moon : board, group(...nodes), group(...front)] }), dynamic((t) => { const a = go(t, shown[0], 0.5) * (1 - go(t, shown[1], 0.4)), now = asks.reduce((q, [at, n]) => (t >= at ? n : q), -1); const gone = during(t, opens('scale') - 0.1, cue('recap 0', -0.1), 0.3); return strip(now, a * (1 - gone), go(t, ring, 0.8) * (1 - go(t, cue('rate 0', -0.3), 0.3))) }))
}
void opens
export default cinema({
    title: 'Why an AI said "in 38 years": Gradient Descent',
    description: 'A model with two weights must predict the geyser Old Faithful and says: in 38 years. How training measures a slope and takes a step, what the learning rate does, and what stays true for 405 billion weights.',
    background: '#22303d', bloom: 0, timing, scenes: Object.fromEntries(SCENES.map((id) => [id, scene(id)])),
})
