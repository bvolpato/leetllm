import { film } from 'vizmatic/stage'
import { FONT, power, text } from '../../kit'
import { one } from './lib/one'
import { embers } from './lib/spray'

export default film({ title: 'poster', width: 1920, height: 1080, fps: 30, bloom: 0.1, background: '#030404' }, (s) => {
    s.add(one('poster', {
        word: 'HELLO', kv: 'Hello', hang: 'chain', back: 'wall', ground: -0.50, samples: 48, exposure: 1.4, rain: [0.44, 0.49, 0.50], fire: [1.0, 0.36, 0.09],
        camera: { eye: [-0.95, -2.45, 0.30], target: [-0.62, 0, 0.42], lens: 1800, focus: 2.2, aperture: 0.025 },
        // The lip comes from the fire, the crown is old and green.
        set: { hot: 0.86, green: 1.0, lift: -0.05, spin: 0.42, earth: 0.30, wetness: 0, smoke: 0.2, dots: 0.4 }, points: { embers: embers(160) },
        surface: 'if (hit.id < 1.5) { float cold = smoothstep(0.40, 0.66, q.z + 0.16 * fbm(q * 3.0, 4)); glow *= 1.0 - 0.97 * cold; Surface g2 = metalOf(q, w, 1.0, 1.0); s.color = mix(s.color, g2.color * 1.25, cold); s.rough = mix(s.rough, g2.rough, cold); s.metal = mix(s.metal, g2.metal, cold); }',
    }))
    s.add(power('IT READS', -850, -95, 132, '#f6f3ea', 'left'), power('YOU ONCE', -850, 60, 132, '#f6f3ea', 'left'))
    s.add(text('LeetLLM', { size: 44, font: FONT.black, color: '#9fd8bf', anchor: 'left' }).at(-846, 455))
    s.wait(3)
})
