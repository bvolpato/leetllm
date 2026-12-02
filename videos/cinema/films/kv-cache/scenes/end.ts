// The bell of the first picture, cold and green. It answers what it heard.
import type { SceneFunction } from 'vizmatic/stage'
import { heart } from '../../../kit'
import { one } from '../lib/one'
import { fly, shots, soft } from '../lib/shot'
import { PIT } from './hook'

export const end: SceneFunction = (s, c, film) => {
    const t0 = c.start - 0.3
    shots(s, c, [[t0, () => one('end', {
        ...PIT, hang: 'beam', back: 'shaft', ground: null, exposure: 1.4, key: [-0.75, -0.30, 0.60], rain: [0.74, 0.82, 0.83],
        camera: fly({ eye: [-1.25, -2.35, 0.14], target: [0.10, 0, 0.56], lens: 1700, aperture: 0.03, focus: 2.35 }, { eye: [-0.25, -2.35, 0.10], target: [0.62, 0, 0.58], lens: 1700, aperture: 0.03, focus: 2.15 }, t0, film.end - 3.0),
        set: { green: 0.9, spin: 0.24, swing: (t) => 0.10 * Math.sin((t - t0) * 2.1) * Math.exp(-(t - t0) / 2.2), ringing: (t) => 0.6 * (1 - soft(t, t0, t0 + 2.5)), beam: 0.5, deep: 0.45 },
    })]], true)
    const b = heart('It answers\nwhat it heard.', 500, 20, 124, '#f4f7f5')
    c.show('It answers what it heard', b)
}
