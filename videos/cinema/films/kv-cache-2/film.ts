// The KV cache. One state (lib/), and two views of it at the timing of the voice: the place (place/), and the animatic with VIZMATIC_TABLETOP=flat.
import type { SceneFunction } from 'vizmatic/stage'
import { tabletop } from 'vizmatic/tabletop'
import { cinema } from '../../kit'
import { overlay } from './lib/paint'
import { marks } from './lib/sound'
import { table } from './lib/table'
import { solid, strip } from './place/solid'
import timing from './timing.json'

const flat = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIZMATIC_TABLETOP'] === 'flat'
const scene = (id: string): SceneFunction => (s, c) => {
    const last = id === 'recap', from = id === 'hook' ? 0 : c.opens, to = last ? c.end + 6 : c.end + 0.35
    for (const m of marks()) if (m.t >= from && m.t < (last ? Infinity : c.end)) s.at(m.t, () => c.mark(m.name, { at: [m.x, m.y] }))
    if (flat) { const made = tabletop(s, { ...table, from, ...(last ? {} : { to: c.end + 0.3 }) }); s.add(overlay(made)) }
    else { solid(s, id, from, to); s.add(strip()) }
}
export default cinema({
    title: 'Why the first word is slow: the KV Cache',
    description: 'An AI model waits before its first word, and then writes fast. It keeps the keys and values of your text in the KV cache. What they are, why the model may keep them, when it must start again, and what that costs.',
    background: '#f2efe8', bloom: 0, timing, scenes: Object.fromEntries(timing.scenes.map(({ id }) => [id, scene(id)])),
})
