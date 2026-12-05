import { film } from 'vizmatic/stage'
import { DAY, road, type Actor } from './lib/road'
import type { Row } from './lib/text'

// ARE YOU SURE? in a wall of snow, as high as three people, and one small black figure before it.
const rows: Row[] = [{ parts: [['ARE YOU', 1.15]], foot: 2.42, high: 0.98, wide: 0.92 }, { parts: [['SURE?', 1.45]], foot: 1.02, high: 0.98, wide: 0.92 }]
const who: Actor = { x: -1.50, y: 5.15, angle: Math.PI / 2 + 0.20, gait: 0, reach: 0, tip: [-1.5, 5.15, 0.9], head: [0.25, -0.28] }
export default film({ width: 1920, height: 1080, fps: 30, bloom: 0, background: '#e8ecf0' }, (s) => {
    s.add(road({ name: 'poster', text: rows, from: 0, to: 9, day: DAY.morning, actors: () => [who], samples: 48, dust: [0, 9, 260], props: [{ kind: 'plank', at: [-2.02, 4.15, 0.46], half: [0.42, 0.02, 0.175], yaw: 1.45, tilt: 0.16 }],
        camera: () => ({ eye: [2.05, 2.5, 1.45], target: [-2.75, 3.72, 1.80], lens: 1430, focus: [-2.6, 4.0, 2], aperture: 0.003 }) }))
    s.wait(1)
})
