// The poster: the green mouth in the sun, one thread, and the question.
import { film, rect, linearGradient } from 'vizmatic/stage'
import { FONT, text } from '../../kit'
import { linen } from './lib/linen'

export default film({ title: 'poster', width: 1920, height: 1080, fps: 30, bloom: 0, background: '#dfe5e1' }, (s) => {
    const v = { open: () => 0.62, wide: () => 0.75, wave: () => Float32Array.from({ length: 48 }, (_, i) => 0.55 * Math.sin(i * 0.62) * Math.exp(-i * 0.02)) }
    s.add(linen('poster', { voice: v, silk: true, samples: 48, leafAt: [1.3, 2.2], camera: { eye: [-2.2, -17.0, 10.4], target: [0.5, 0.2, 2.5], lens: 1400, focus: 18, aperture: 0.10, center: [0, 150] } }))
    s.add(rect(1920, 420, { fill: linearGradient([0, -210], [0, 210], [[0, '#e9eeeb'], [0.55, '#e9eeebcc'], [1, '#e9eeeb00']]), stroke: null }).at(0, -330))
    s.add(text('DID YOU HEAR IT?', { size: 148, font: FONT.power, color: '#10231a', tracking: -0.02 }).at(0, -345))
    s.wait(1)
})
