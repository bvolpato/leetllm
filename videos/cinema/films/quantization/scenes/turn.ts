// The first frame again, and nobody answers. They are washing their hands. The gallery. Two cloths.
import type { SceneFunction } from 'vizmatic/stage'
import { linen } from '../lib/linen'
import { lin, path, shots, soft } from '../lib/shot'
import { theater } from '../lib/theater'
import { FIRST, moved, SEAT, takes, TURN, WASH, word } from '../lib/views'
import { voice } from '../lib/voice'

export const turn: SceneFunction = (s, c) => {
    const b = c.beats, wide = word(c, 1, 'tell') - 0.35, hit = word(c, 2, 'it') - 0.55, seat = b[3]!.start - 0.25, pair = b[4]!.start - 0.35, says = voice(takes(c, 'turn', [0, 1]))
    for (const [t, m] of [[wide, 'room'], [hit, 'lamp'], [hit + 0.9, 'drip'], [hit + 1.9, 'drip'], [seat + 0.2, 'chain']] as const) s.at(t, () => c.mark(m))
    // A cloud, until the lamp goes off. Then the sun is back.
    const cloud = (t: number) => 1 - 0.80 * soft(t, b[0]!.start + 1.2, b[0]!.end) , after = (t: number) => (t < hit ? 0.07 : 0.07 + 0.98 * soft(t, hit, hit + 0.16) - 0.05 * soft(t, hit + 0.2, hit + 1))
    shots(s, c, [
        [0, () => linen('again', { voice: says, silk: true, lean: (t) => 1 - soft(t, b[1]!.start - 0.5, b[1]!.start + 1.1), sunny: cloud, camera: path([[c.start - 0.6, FIRST], [wide, FIRST]], 0.012) })],
        [wide, () => theater('turn', { people: WASH, rack: true, steam: 1, speak: says.open, water: (t) => (t < hit ? 0 : 1), drip: (t) => Math.max(0, t - hit), sunny: after, lamp: (t) => (t < hit ? 1 : Math.max(0, 1 - (t - hit) * 14)), exposure: (t) => (t < hit ? 1.12 : 1), camera: path([[wide - 0.5, moved(TURN, [0, -0.75, 0.04], { focus: 7.1 })], [hit + 0.1, TURN], [seat, TURN]], 0.002, (t, a, z) => lin(t, a, z)) })],
        [seat, () => theater('empty', { people: WASH, gallery: true, steam: 1, swing: 0.0, camera: path([[seat, moved(SEAT, [0, -0.10, 0.04])], [pair, moved(SEAT, [0, 0.05, -0.01])]], 0.005) })],
        [pair, () => linen('pair', { voice: voice(takes(c, 'turn', [4])), other: voice(takes(c, 'turn', [5])), leafAt: [0.7, 5.2], share: 0.5, camera: path([[pair, { eye: [0, -36, 18], target: [0, 0, 2.5], lens: 1560, focus: 38, aperture: 0.2, center: [0, 70] }], [c.end + 0.4, { eye: [0, -34.5, 17], target: [0, 0, 2.5], lens: 1560, focus: 36.5, aperture: 0.2, center: [0, 70] }]], 0.01) })],
    ])
}
