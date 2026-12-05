// The poster: the tower, the word that is said, the one that is not, and three words.
import { film, text } from 'vizmatic/stage'
import { FONT } from '../../kit'
import { outside } from './lib/outside'

const list = (f: (floor: number) => number) => Array.from({ length: 37 }, (_, i) => (i < 1 || i > 35 ? 0 : f(i)))
export default film({ width: 1920, height: 1080, fps: 30, background: '#000', bloom: 0.14 }, (s) => {
    s.add(outside({
        eye: () => [10.8, -46, 81], target: () => [10.2, 0, 83.4], lens: () => 1500, roll: () => 0, exposure: 1.1,
        beam: () => 1.02, word: () => 0, on: () => 1, tall: 34,
        rows: () => list((f) => (f === 33 ? 3.2 : 0)), lit: () => list((f) => (f === 33 ? 0.8 : 0.16)), samples: 48,
    }))
    s.add(text('One word ahead', { size: 190, font: FONT.heart, color: '#fff6e4', anchor: 'left', tracking: -0.01 }).at(-196, 330))
    s.wait(1)
})
