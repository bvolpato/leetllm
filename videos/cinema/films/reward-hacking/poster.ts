// The poster: a hundred lamps at the window of the judge, an empty gate, and two words.
import { film, text, type Vec3 } from 'vizmatic/stage'
import { FONT } from '../../kit'
import { bay } from './lib/bay'
import { EYE, moored, night28 } from './lib/data'

const boats = new Set(moored(night28, 2.75))
export default film({ width: 1920, height: 1080, fps: 30, background: '#060505', bloom: 0 }, (s) => {
    s.add(bay('poster', {
        samples: 64, exposure: 1.9, lampLight: 1.9, lampSize: 0.075, gateLight: 5, gateSize: 0.34,
        lamps: () => night28.map(([x, y], i) => ({ x, y, on: 1, ...(boats.has(i) ? { hull: 2.75 + 0.42 * Math.sin(i * 5.1) } : {}) })),
        set: { moonlit: 1, front: 5000, sheen: 0.6, moonRoad: 0.034, lampWood: 0.03, gatePower: 260, lampPower: 1.5, dusk: 0.05 },
        camera: () => ({ eye: [-19, 30, 5.4] as Vec3, target: [13, 420, EYE + 25] as Vec3, lens: 1500, focus: 48, aperture: 0.008 }),
    }))
    s.add(text('PERFECT SCORE', { font: FONT.power, size: 148, color: '#f3ead9' }).at(0, -330))
    s.wait(1)
})
