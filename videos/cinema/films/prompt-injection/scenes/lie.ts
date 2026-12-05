// A lie can fill a blank.
import type { SceneFunction } from 'vizmatic/stage'
import { LIE, ORDER, PASSED, TRUE_DAY } from '../lib/data'
import { calendar, plate } from '../lib/desk'
import { hall } from '../lib/hall'
import { blow, fly, inOut, into, out, shots, soft } from '../lib/shot'
import { square } from '../lib/square'

export const lie: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, write = c.cue('Write a wrong day').start, goes = c.cue('and the wrong day').start - 0.12, stamp = c.cue('goes in').start + 0.15, but = c.beats[1]!.start - 0.15, cannot = c.cue('It cannot choose').start - 0.12, dont = c.beats[2]!.start - 0.15, reach = c.cue('what it can reach').start
    s.at(t0, () => c.mark('indoors', { seconds: but - t0 })); s.at(but, () => c.mark('outdoors', { seconds: cannot - but })); s.at(cannot, () => c.mark('indoors', { seconds: c.end - cannot })); s.at(write + 0.35, () => c.mark('click')); s.at(stamp, () => c.mark('stamp')); s.at(but + 0.2, () => c.mark('shoes')); s.at(reach, () => c.mark('reach'))
    const marks = [...PASSED.filter(([d, h]) => d !== LIE[0] || h !== LIE[1])]
    shots(s, c, [
        [t0, () => plate('lie', { cord: 1, day: (t) => TRUE_DAY[0] + (LIE[0] - TRUE_DAY[0]) * out(t, write + 0.25, write + 1.0, 2.4) + 0.03 * blow(t, write + 1.0, 0.12) * Math.sin((t - write) * 60), hour: (t) => TRUE_DAY[1] - 1 + inOut(t, write + 0.9, write + 1.35), cutTo: 2, camera: fly({ eye: [-7, -16, 11], target: [-0.6, -2.4, 1.0], lens: 1700, focus: 18.5, aperture: 0.17 }, { eye: [-4.6, -14.5, 9.5], target: [-0.8, -2.8, 1.0], lens: 1750, focus: 16.2, aperture: 0.17 }, t0, goes, soft, 1, 4) })],
        [goes, () => calendar('wrong', { marks, count: 100, lie: LIE, lied: (t) => (t >= stamp ? 1 : 0), stamp: (t) => [LIE[0], LIE[1], t < stamp ? 6 * (1 - into(t, stamp - 0.4, stamp, 2.2)) : 5.5 * out(t, stamp + 0.12, stamp + 0.8, 2)], camera: fly({ eye: [8, 37, -5], target: [-4.6, 0, -9.6], lens: 1600, focus: 40, aperture: 0.25 }, { eye: [3, 30, -8], target: [-6.0, 0, -12.6], lens: 1600, focus: 32, aperture: 0.25 }, goes, but, soft, 1, 5) })],
        [but, () => square('alone', { woman: 1, camera: fly({ eye: [0.10, 7.2, 1.00], target: [0.85, 20, 2.45], lens: 1260, focus: 4.8, aperture: 0.016 }, { eye: [-0.15, 5.9, 0.95], target: [0.70, 20, 2.55], lens: 1260, focus: 6.1, aperture: 0.016 }, but, cannot, soft, 1, 1) })],
        [cannot, () => plate('only', { cord: 1, day: LIE[0], hour: LIE[1] - 1, cutTo: 2, camera: fly({ eye: [-10, -16, 9], target: [-2, 1.2, 1.1], lens: 1600, focus: 20, aperture: 0.2 }, { eye: [-3, -16, 10], target: [2.5, 1.6, 1.1], lens: 1600, focus: 20.5, aperture: 0.2 }, cannot, dont, soft, 1, 4) })],
        [dont, () => hall('reach', { text: [[0, ORDER]], struck: 56, cut: 1, glass: 1, air: 8, dust: true, samples: 22, camera: fly({ eye: [-30, -92, 26], target: [60, 0, 22], lens: 1500, focus: 124, aperture: 0.3 }, { eye: [-110, -190, 40], target: [62, 10, 92], lens: 1250, focus: 260, aperture: 0.3 }, dont, c.end + 0.3, inOut, 1, 8) })],
    ])
}
