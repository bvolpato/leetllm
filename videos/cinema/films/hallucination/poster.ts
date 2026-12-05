import { film, pose3d, text, type Vec3 } from 'vizmatic/stage'
import { CROSSING, townOf } from './lib/town'
import { DAY, litter, world } from './lib/world'
import { props } from './lib/fall'
import { manOf } from './lib/man'
import { at1339, ours } from './lib/sets'
import { SLAB } from './lib/sign'
import { fly } from './lib/shot'

export default film({ width: 1920, height: 1080, fps: 60, bloom: 0.06, background: '#d8bd90', title: 'Nobody by That Name' }, (s) => {
    const P = { eye: [-7.0, -2.7, 0.95] as Vec3, target: [-4.35, 2.2, 3.15] as Vec3, lens: 1060 }
    const [sky, solids] = world(fly(P, P, 0, 1), {
        light: { ...DAY.noon, sun: [-0.45, -0.62, 0.75] }, reach: 320, aperture: 0.006, focus: [-3.4, 0, 3], samples: 48, soft: 0.01,
        parts: [...ours({ only: true }), props(1e6), at1339(), ...townOf({ at: [0, CROSSING[1] + 150, 0] }), ...litter([-6, 3], 18, 500, (x, y) => Math.abs(y) < 0.6 && x > -4.2), ...manOf({ at: [-1.6, -2.6, 0], turn: Math.PI + 0.1, stick: true })],
    })
    s.add(sky, solids)
    const line = (words: string, y: number, size: number) => text(words, { font: SLAB, size, color: '#3b1512', anchor: 'left' }).at(-880, y)
    s.add(line('NOBODY', -350, 158), line('BY THAT', -198, 158), line('NAME', -46, 158))
    s.wait(1)
    void pose3d
})
