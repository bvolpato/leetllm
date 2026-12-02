// The poster: the last picture of the film, with its title.
import { film, shader } from 'vizmatic/stage'
import { state, type State } from '../lib/state'
import { L } from '../lib/state1'
import { loadFonts } from '../lib/things'
import { T } from '../lib/times'
import { day, world } from '../lib/world'

void shader
const at = T.recap.tokens2 + 1.4, still = (): State => {
    const s = state(at)
    return { ...s, view: { ...s.view, x: 0, y: 24, k: 1.03 }, things: [...s.things.filter((x) => !/^last[12][ab]$/.test(x.id)).map((x) => ({ ...x, y: x.y + (x.id === 'fruit' ? 44 : 30) })), L('title', 'TOKENS', 0, 292, 236, 'graphite', 1, { weight: 700 })] }
}
export default film({ width: 1920, height: 1080, fps: 30, background: '#d9d2c6', bloom: 0, poster: 0.5 }, (s) => {
    loadFonts()
    s.add(world({ name: 'poster', state: still, from: 0, to: 0, samples: 64, aperture: () => 0.9, look: () => day(at + 1) }))
    s.wait(1)
})
