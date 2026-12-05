// The bells hang. A question is asked one time. One fork fits, one bell answers, and one new bell is cast.
import type { SceneFunction } from 'vizmatic/stage'
import { label } from '../../../kit'
import facts from '../data/facts.json'
import { peal } from '../lib/peal'
import { NONE, row, STEP } from '../lib/row'
import { rackMap, shaft, WALL } from '../lib/shaft'
import { fly, inOut, lin, mix, shots, soft, swung } from '../lib/shot'

/** The first of the seven racks of this picture: floor 26, side by side. */
const FIRST = 26 * 64 + 20
/** The mould of the one new bell. */
const SOLO = 3
const WORDS = ['MY', 'NAME', 'IS', 'ANNA', '.'], at = facts.ring.name_at
if (facts.ring.words[at] !== ' Anna' || facts.ring.next_word !== ' Anna' || facts.ring.ring[at]! < 0.65) throw new Error('ring')
// The real loudness of these five, of the head that looks at the name most.
const LOUD = facts.ring.ring.slice(at - 3, at + 2)
export const ring: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, asks = c.beats[1]!.start - 0.2, tone = c.cue('It asks').start, fork = c.cue('Inside each bell').start - 0.15, anna = c.cue('Anna').start - 0.58, names = c.beats[4]!.start - 0.1, fades = c.beats[5]!.start - 0.15, newBell = c.cue('its own bell is cast').start - 0.1, just = c.cue('Just one').start
    for (let i = 0; i < 7; i++) s.at(t0 + 0.3 + i * 0.3, () => c.mark('clank'))
    s.at(tone, () => c.mark('tone')); s.at(anna, () => c.mark('anna')); s.at(newBell, () => c.mark('note-3-1')); s.at(fades + 1.4, () => c.mark('thread')); s.at(just - 0.1, () => c.mark('up'))
    const state = (i: number, t: number) => ({ shiver: (t > tone + 0.35 * i ? Math.min(1, (t - tone - 0.35 * i) * 1.6) : 0) * (0.30 + 1.1 * LOUD[i]!) * (1 - soft(t, fades + 0.2, fades + 2)), swing: -swung(t, anna, 0.62 * Math.max(0, (LOUD[i]! - 0.05) / 0.6), 2.5, 2.6), lean: 0.30 * swung(t, anna - 0.06, 1, 2.5, 3) * (LOUD[i]! > 0.3 ? 1 : 0), light: i === 3 ? 1.15 : 0.75 })
    const key = label('a key', 0, 0, 60, '#f3f6f4'), value = label('a value', 0, 0, 60, '#9fd8bf')
    const close = peal('close', { words: WORDS, face: [3.4, -2.0], state, exposure: 1.5, extra: 0.8, behind: [1.2, 0.55], camera: fly({ eye: [3.30, -2.05, -0.62], target: [3.86, 0, 0.30], lens: 1560, aperture: 0.02, focus: [3.9, 0, 0.2] }, { eye: [3.45, -1.95, -0.60], target: [3.88, 0, 0.29], lens: 1560, aperture: 0.02, focus: [3.9, 0, 0.2] }, names, fades) })
    shots(s, c, [
        [t0, () => shaft('hang', {
            // Our 108 bells, in seven racks side by side, high in the tower. They come up and swing in.
            racks: (t) => rackMap((k) => ({ n: k >= FIRST && k < FIRST + 7 ? Math.max(0, Math.min(16, Math.floor((t - t0 - 0.2) / 0.020) - (k - FIRST) * 16)) : 0 })), set: { sway: (t) => 3.5 * (1 - 0.7 * soft(t, t0, asks)) }, exposure: 1.8, rain: [0.78, 0.86, 0.87],
            camera: (t) => { const u = soft(t, t0, asks), th = -Math.PI + ((FIRST % 64) * 4 + 14) * 1.15 / WALL, r = WALL - mix(13, 9.5, u), z = Math.floor(FIRST / 64) * 6; return { eye: [Math.sin(th - 0.10) * r, Math.cos(th - 0.10) * r, z - mix(3.2, 1.6, u)], target: [Math.sin(th) * WALL, Math.cos(th) * WALL, z + mix(1.5, 3.2, u)], lens: 1150, focus: mix(12.5, 9, u), aperture: 0.03 } },
        })],
        // From below, into the mouths: the forks begin to tremble, one after the other.
        [asks, () => peal('asks', { words: WORDS, face: [-0.05, -1.2], state, exposure: 1.55, extra: 0.8, behind: [2.2, 0.8], camera: fly({ eye: [0.05, -1.35, -1.05], target: [1.55, 0, 0.30], lens: 1350, aperture: 0.02, focus: [1.3, 0, 0.0] }, { eye: [1.35, -1.35, -1.05], target: [2.75, 0, 0.30], lens: 1350, aperture: 0.02, focus: [2.6, 0, 0.0] }, asks, fork) })],
        [fork, () => peal('fork', { words: WORDS, face: [2.8, -1.8], state, exposure: 1.55, extra: 0.8, behind: [1.4, 0.6], camera: fly({ eye: [2.2, -1.05, -0.62], target: [2.66, 0, 0.02], lens: 1650, aperture: 0.016, focus: [2.6, 0, -0.02] }, { eye: [3.15, -2.05, -0.64], target: [3.84, 0, 0.42], lens: 1500, aperture: 0.02, focus: [3.9, 0, 0.1] }, fork + 0.3, anna - 0.35, inOut) })],
        [names, () => close],
        [fades, () => row('just-one', {
            // The hall of the half million, cold and empty, with the bells that were kept over it. One thread of gold, one mould, one bell.
            mirror: true, hung: true, count: 128, face: [-1.7, -2.15], places: [SOLO], words: ['GOODBYE'], solo: SOLO, size: 0.074,
            river: 0, gutter: (t) => 1 - soft(t, newBell + 0.8, newBell + 2.2), fire: 1, key: (t: number) => 1.0 - 0.25 * soft(t, newBell, newBell + 1), green: 0, rain: [0.40, 0.445, 0.45], exposure: 1.55,
            front: (t) => mix(66, SOLO * STEP - 0.12, Math.pow(lin(t, fades + 1.4, newBell), 0.8)), soloLift: (t) => 3.6 * Math.pow(lin(t, just - 0.1, c.end + 1.0), 1.5),
            cells: (i, t) => (i !== SOLO || t < newBell ? NONE : t < newBell + 0.75 ? { level: 0.02 + 1.2 * (t - newBell) / 0.75, hot: 1, pour: 1, melt: 0 } : { level: 2, hot: 0.10 + 0.76 * Math.exp(-(t - newBell - 0.75) / 0.75) + 0.10 * Math.exp(-(t - newBell - 0.75) / 2.5), pour: Math.max(0, 1 - (t - newBell - 0.75) / 0.15), melt: 0 }),
            camera: (t) => { const u = soft(t, fades, newBell + 0.2), v = soft(t, just - 0.4, c.end); return { eye: [mix(-1.6, 0.25, u), -2.3, mix(1.10, 1.18, u)], target: [mix(9, 8.6, u), mix(-2.3, -1.75, u), mix(0.85, 0.92, u) + 0.75 * v], lens: 1050, aperture: 0.015, focus: mix(6, 4.4, u) } },
        })],
    ])
    c.show('a key', key.at(30, 345)); c.show('a value', value.at(440, -60))
    s.at(fades - 0.02, () => s.remove(key, value))
}
