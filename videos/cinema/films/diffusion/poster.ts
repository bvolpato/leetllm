// The poster: node ../../node_modules/vizmatic/dist/cli.js film poster.ts --out . --frame 0.5 --width 1920
import { film, group } from 'vizmatic/stage'
import { C, power } from '../../kit'
import { busWindow } from './lib/bus'
import { RUN, paneAt } from './lib/model'
import { watchers } from './lib/watcher'

export default film({ width: 1920, height: 1080, fps: 60, bloom: 0.12, bleed: true, background: '#030605' }, (s) => {
    const camera = () => ({ eye: [-8, -53, -1] as [number, number, number], target: [-6.5, 0, 0.2] as [number, number, number], lens: 1600 })
    s.add(group(busWindow({ name: 'poster', samples: 48, camera, a: paneAt(RUN.A, 50), b: paneAt(RUN.B, 50), shift: 0, rest: 1, alone: 0.9, neon: 0.52, blaze: 0.95, lamp: 0.66, drive: 1.4, wideL: 100, city: 0.8 }),
        watchers({ camera, people: [{ at: [15.5, -11, -2], look: 0.28 }], rose: 1.2, green: 0.5 })))
    s.add(power('NOBODY', -900, -190, 118, C.ink, 'left'), power('DREW', -900, -50, 118, C.ink, 'left'), power('THIS', -900, 90, 118, C.ink, 'left'))
    s.wait(1)
})
