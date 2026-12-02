// The cloth talks. Through the roof. The trays. The comb over the sliders. The gallery.
import type { SceneFunction } from 'vizmatic/stage'
import { rowOf } from '../lib/data'
import { linen } from '../lib/linen'
import { mix, path, shots, soft } from '../lib/shot'
import { street } from '../lib/street'
import { theater } from '../lib/theater'
import { tray } from '../lib/tray'
import { FIRST, moved, ROUND, SEAT, takes, word } from '../lib/views'
import { voice } from '../lib/voice'

const row = rowOf(5, 3, 4)
export const talk: SceneFunction = (s, c) => {
    const b = c.beats, roof = b[2]!.start - 0.12, trays = word(c, 2, 'in') - 0.1, comb = b[3]!.start - 0.15, seat = b[4]!.start - 0.2, says = voice(takes(c, 'talk'), 1, 0.06)
    s.at(0.2, () => c.mark('lean')); s.at(roof + 0.3, () => c.mark('fall')); s.at(comb + 2.6, () => c.mark('steel')); s.at(seat + 0.5, () => c.mark('chain'))
    shots(s, c, [
        [0, () => linen('first', { voice: says, silk: true, lean: (t) => 0.62 + 0.38 * soft(t, 0.1, 2.2), camera: path([[0, FIRST], [roof, FIRST]], 0.012) })],
        [roof, () => theater('above', { people: ROUND, above: true, speak: says.open, camera: path([[roof, { eye: [0.5, -2.9, 13.6], target: [0, -0.6, 0.5], lens: 1500, focus: 9.5, aperture: 0.02 }], [trays + 1, { eye: [0.05, -3.2, 6.0], target: [0, -0.7, 0.6], lens: 1450, focus: 5.8, aperture: 0.008 }]], 0.02, (t, a, z) => Math.pow(soft(t, a - 1, z), 1.2)) })],
        [trays, () => street('trays', { voice: says, bare: true, leafAt: [0.4, 2.0], camera: path([[trays - 0.6, { eye: [-26, 20, 30], target: [2, 150, -2], lens: 1450, focus: 90, aperture: 0.22 }], [comb + 0.4, { eye: [-15, 330, 25], target: [4, 500, 0], lens: 1450, focus: 120, aperture: 0.22 }]], 0.15) })],
        [comb, () => tray('over', { marks: row.marks, places: row.places, sun: [-0.62, 0.28, 0.95], combs: (t) => [{ high: mix(3.6, 1.35, soft(t, comb, seat + 0.5)), row: 4, gap: row.gaps[0]!, first: row.firsts[0]! }], camera: path([[comb, { eye: [-3.6, -5.4, 6.2], target: [-0.6, 5.0, 2.1], lens: 1900, focus: 11.5, aperture: 0.07 }], [seat, { eye: [-0.4, -4.4, 4.6], target: [0.4, 5.6, 1.9], lens: 2000, focus: 10.5, aperture: 0.07 }]], 0.02) })],
        [seat, () => theater('seat', { people: ROUND, gallery: true, speak: says.open, swing: (t) => 0.30 * Math.exp(-(t - seat) * 0.30) * Math.sin((t - seat) * 4.6 + 0.6), camera: path([[seat, moved(SEAT, [0, -0.12, 0.05])], [c.end + 0.4, moved(SEAT, [0, 0.10, -0.02])]], 0.006) })],
    ])
}
