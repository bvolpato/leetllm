import { film, text } from 'vizmatic/stage'
import { FONT } from '../../kit'
import { card } from './lib/card'
import { near } from './lib/near'
import { floatsAt, only } from './lib/world'

// The poster: the card on its wire, and the first sentence of the film.
export default film({ title: 'interpretability-poster', fps: 30, bloom: 0.05, background: '#e4e7e9' }, (s) => {
    s.add(near('poster', {
        samples: 64, camera: () => ({ eye: [0.062, 6.575, 0.060], target: [0.075, 7, 0.042], lens: 1800, focus: 0.424, aperture: 0.0030, roll: 0 }),
        floats: floatsAt('bridge'), rings: only(28004), red: 1, front: -0.05, swing: 0.0004, shiver: 1, parts: [card({ turn: 0.20, lean: 0.07 })],
    }))
    s.add(text('THIS\nCARD IS\nWRONG', { size: 134, font: FONT.power, color: '#15171a', tracking: -0.015, anchor: 'left', align: 'left', leading: 1.02 }).at(130, -70))
    s.wait(0.1)
})
