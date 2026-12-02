import { film } from 'vizmatic/stage'
import { FONT, power, text } from '../../kit'
import { siren } from './lib/siren'

export default film({ title: 'poster', width: 1920, height: 1080, fps: 30, bloom: 0.08, background: '#0b0f0c' }, (s) => {
    s.add(siren('poster', { samples: 64, camera: { eye: [-0.8, -7.9, -0.95], target: [0.50, 0, 0.55], lens: 1090, focus: 7.9, aperture: 0.13, center: [250, -20] } }))
    s.add(power('IT WAS', -880, 265, 122, '#f4f6f2', 'left'), power('THE WIRE', -880, 405, 122, '#f4f6f2', 'left'))
    s.add(text('LeetLLM', { size: 44, font: FONT.black, color: '#dfe9df', anchor: 'right' }).at(890, 470))
    s.wait(1)
})
