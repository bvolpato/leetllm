// Tokens. One state (lib/state.ts), and two views of it at the timing of the voice. The film is porcelain on a table (lib/world.ts).
// VIEW=flat is the animatic. The end card of the series closes both.
import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { cinema } from '../../kit'
import { animatic, drawStrip, overlay } from './lib/animatic'
import { state } from './lib/state'
import { PAGE } from './lib/data'
import { fusions } from './lib/state3'
import { marks } from './lib/sound'
import { go, loadFonts } from './lib/things'
import { T } from './lib/times'
import { world } from './lib/world'
import timing from './timing.json'

const solid = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIEW'] !== 'flat'
const scene = (id: string): SceneFunction => (s, c) => {
    loadFonts()
    const from = id === 'hook' ? 0 : c.opens, to = id === 'recap' ? Infinity : c.next === undefined ? c.end + 0.3 : c.end + 0.25
    for (const m of marks()) if (m.t >= from && m.t < to) s.at(m.t, () => c.mark(m.name, { at: [m.x, m.y] }))
    if (!solid) s.add(animatic())
    else s.add(world({ name: id, state, from: c.opens - 1.6, to: c.end + (id === 'recap' ? 6 : 1.6), sparks: id === 'bpe' ? fusions() : undefined, page: id === 'bpe' || id === 'care' ? PAGE : undefined, shan: id === 'care', aperture: id === 'recap' ? (t) => 0.42 + 0.5 * go(t, T.recap.b2 - 0.3, 1.0) : undefined }), dynamic((t) => { const now = state(t); return [...drawStrip(now.strip), ...overlay(now)] }))
}
const ids = ['hook', 'cut', 'number', 'out', 'test', 'why', 'bpe', 'care', 'recap']
export default cinema({
    title: 'Tokens: what an AI model reads',
    description: 'An AI model does not read letters. Text is cut into tokens, each token gets a number, and only the numbers go in.',
    background: solid ? '#d9d2c6' : '#f4f1ec', bloom: 0, timing, scenes: Object.fromEntries(ids.map((id) => [id, scene(id)])),
})
