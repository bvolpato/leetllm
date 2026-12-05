// The corner today. The note, and nothing. Two wires.
import type { SceneFunction } from 'vizmatic/stage'
import { corner } from '../lib/corner'
import { fly, lin, shots, soft } from '../lib/shot'
import { wire } from '../lib/wire'
import { PUDDLE, steps } from './whistle'

export const end: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, note = c.beats[0]!.end - 0.25, cut = note + 1.15, never = c.beats[1]!.start - 0.15, was = c.beats[2]!.start - 0.15, word = c.cue('the wire').start
    const w = steps(c.cue('a phone').start, c.cue('a phone').start + 0.47, 0)
    s.at(t0, () => c.mark('outdoors', { seconds: c.end - t0 + 2.2 })); s.at(c.cue('a phone').start, () => c.mark('step')); s.at(c.cue('a phone').start + 0.47, () => c.mark('step2')); s.at(note, () => c.mark('note-end')); s.at(note + 1.6, () => c.mark('bird')); s.at(word + 0.75, () => c.mark('last'))
    const fall = word + 0.7
    shots(s, c, [
        [t0, () => corner('today', { ...w, her: 1, camera: fly({ ...PUDDLE }, { ...PUDDLE, eye: [-0.02, 0.12, 0.44], target: [-0.02, 1.98, -0.28] }, t0, cut, soft, 0.5) })],
        // Two wires. The note is on the lower one only, and it dies there.
        [cut, () => wire('two', { then: 0, second: 1, pulses: (t) => [[t * 30 % 7, 40, 0.085 * soft(t, cut - 0.1, cut + 0.1) * (1 - soft(t, never + 0.5, was - 0.3)), 5.4]], fell: (t) => { const d = Math.max(0, t - fall); return 490 * d * d }, share: 0.9, camera: fly({ eye: [-2.2, -7.6, -2.2], target: [0.2, 0.8, -0.05], lens: 1400, focus: 7.9, aperture: 0.13 }, { eye: [-1.2, -6.4, -2.2], target: [0.1, 0.9, 0.10], lens: 1400, focus: 6.7, aperture: 0.13 }, cut, c.end + 2, (t, a, b) => lin(t, a, b), 0.6, 1.5) })],
    ], true)
}
