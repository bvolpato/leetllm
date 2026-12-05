// The surgeons listen. Seven trays, then one. A fresh cloth.
import type { SceneFunction } from 'vizmatic/stage'
import { path, shots, soft } from '../lib/shot'
import { linen } from '../lib/linen'
import { street } from '../lib/street'
import { theater } from '../lib/theater'
import { pile } from '../lib/things'
import { moved, STREET, takes, word } from '../lib/views'
import { voice } from '../lib/voice'

export const table: SceneFunction = (s, c) => {
    const b = c.beats, near = word(c, 0, 'wilder') - 0.1, seven = b[1]!.start - 0.15, copy = word(c, 1, 'and') - 0.25, says = voice(takes(c, 'table')), take = word(c, 1, 'seventh'), awake = word(c, 0, 'awake')
    s.at(take - 0.9, () => c.mark('trays')); s.at(copy + 0.15, () => c.mark('linen'))
    const bill = (t: number) => { const u = t - copy - 0.1; return u < 0 ? 1.4 : Math.max(0, 1.4 * Math.pow(1 - Math.min(1, u / 1.15), 1.6)) + 0.10 * Math.exp(-Math.max(0, u - 1.1) * 3) * Math.sin(u * 13) * (u > 1.1 ? 1 : 0) }
    shots(s, c, [
        [0, () => theater('round', { people: [{ at: [-0.62, -0.22], yaw: Math.PI + 0.25, bend: 0.35 }, { at: [0.74, -0.20], yaw: Math.PI - 0.3, bend: 0.30 }, { at: [0.30, -1.62], yaw: -0.15, bend: 0.5 }], speak: says.open, camera: path([[c.start - 0.5, { eye: [0.12, 1.25, 1.80], target: [0.02, -0.92, 1.12], lens: 1650, focus: [0.02, -0.9, 1.1], aperture: 0.045 }], [near, { eye: [0.10, 0.95, 1.74], target: [0.02, -0.92, 1.12], lens: 1650, focus: [0.02, -0.9, 1.1], aperture: 0.045 }]], 0.006) })],
        [near, () => linen('listen', { voice: says, leafAt: [2.9, 3.7], near: (t) => [22 - 6 * soft(t, near + 0.1, awake + 0.3), 10.5 - 6.5 * soft(t, near + 0.1, awake + 0.3) + 0.2 * Math.sin(t * 0.8), 15.5], camera: path([[near, { eye: [-9, -15.5, 8.8], target: [1.2, 0.5, 3.1], lens: 1500, focus: 19, aperture: 0.16, center: [0, 70] }], [seven, { eye: [-8, -14.8, 8.4], target: [1.2, 0.5, 3.1], lens: 1500, focus: 18, aperture: 0.16, center: [0, 70] }]], 0.012) })],
        [seven, () => pile('seven', { gone: (t) => 8 * Math.max(0, (t - take + 0.9) / 1.25) * (t < take + 0.6 ? 1 : 1), camera: path([[seven, { eye: [-34, -96, 36], target: [2, 0, 15], lens: 1800, focus: 100, aperture: 0.5 }], [copy, { eye: [-22, -92, 30], target: [2, 0, 11], lens: 1800, focus: 94, aperture: 0.5 }]], 0.1) })],
        [copy, () => street('fresh', { voice: voice([]), whole: true, plate: '1', slump: (t) => Math.min(1, bill(t) * 4), billow: bill, leafAt: [0.7, 1.4], camera: path([[copy, moved(STREET, [0, -4, 5])], [c.end + 0.4, STREET]], 0.05) })],
    ])
}
