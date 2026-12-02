// The poster: the slug over its own burn, and three words on the paper.
import { film, text } from 'vizmatic/stage'
import { brand, lid } from './lib/brand'
import { CASLON } from './lib/shop'
import { SHOP } from './scenes/hook'

export default film({ title: 'AI Cannot Read, poster', width: 1920, height: 1080, fps: 30, bloom: 0.06, background: '#040303' }, (s) => {
    s.add(brand('poster', {
        ...SHOP, samples: 64, pose: () => lid(1.30, 0.24), hot: 1, cool: 0.46, smoke: 0.7, flakes: { from: 0, pose: () => lid(1.30, 0.24) },
        camera: { eye: [-2.3, -6.9, 3.2], target: [0.35, -0.35, 0.62], lens: 1800, focus: [-0.8, -0.15, 0.6], aperture: 0.09 },
    }))
    s.add(text('IT GETS NUMBERS', { size: 168, font: CASLON, weight: 700, color: '#150f0a', tracking: 0.02 }).at(0, 395))
    s.wait(2)
})
