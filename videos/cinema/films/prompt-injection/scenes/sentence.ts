// Today: the booth is gone, the wire is there. A mail comes, and nobody clicks.
import type { SceneFunction } from 'vizmatic/stage'
import { corner } from '../lib/corner'
import { LETTER, ORDER, between, typist } from '../lib/data'
import { hall } from '../lib/hall'
import { phone } from '../lib/near'
import { fly, inOut, into, lin, shake, shots, soft } from '../lib/shot'
import { square } from '../lib/square'
import { wire } from '../lib/wire'

export const sentence: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, today = c.cue('Today').start - 0.06, reads = c.cue('an assistant').start - 0.1, mail = c.beats[1]!.start - 0.15, email = c.cue('one email').start, makes = c.cue('make an office').start, out_ = c.cue('hand out').start, nobody = c.cue('Nobody').start - 0.1, pitch = c.beats[2]!.start - 0.15, now = c.cue('Now you only').start - 0.1, so = c.beats[3]!.start - 0.15
    const type = typist(58, between(LETTER.slice(0, 40), now + 0.1, so + 0.2), LETTER)
    s.at(t0, () => c.mark('outdoors', { seconds: now - t0 })); s.at(so, () => c.mark('outdoors', { seconds: c.end - so })); const away = (t: number) => 26 * into(t, out_ + 0.25, out_ + 1.5, 1.7); s.at(out_ + 0.3, () => c.mark('keys')); s.at(today, () => c.mark('gone')); s.at(email, () => c.mark('mail')); s.at(pitch + 0.15, () => c.mark('note-far')); s.at(now + 0.1, () => c.mark('typing', { seconds: so - now }))
    // It goes on where the scene before ended, and goes back.
    const same = fly({ eye: [-1.2, -5.4, -1.35], target: [0.18, 0, -0.75], lens: 1560, focus: 5.6, aperture: 0.12 }, { eye: [-2.4, -6.6, -0.9], target: [1.0, 0, -0.62], lens: 1350, focus: 7.1, aperture: 0.13 }, t0, reads, soft, 1, 1.5)
    shots(s, c, [
        [t0, () => wire('then', { then: 1, fell: () => 900, camera: same })],
        [today, () => wire('now', { then: 0, fell: () => 900, camera: same })],
        [reads, () => phone('keys', { camera: fly({ eye: [-9, -24, 8], target: [0.4, 0, 0.6], lens: 1700, focus: 26, aperture: 0.25 }, { eye: [-7.5, -19, 10], target: [0.2, 0.1, 0.5], lens: 1700, focus: 22.5, aperture: 0.25 }, reads, mail, soft, 1, 4) })],
        [mail, () => phone('mail', { slide: (t) => inOut(t, email - 0.05, email + 0.45), away, camera: (() => { const a = fly({ eye: [-5.6, -15.5, 13.5], target: [1.6, 0.6, 0.5], lens: 1600, focus: 20, aperture: 0.2 }, { eye: [-2.0, -7.4, 11.5], target: [0.0, 2.4, 0.6], lens: 1600, focus: 14.8, aperture: 0.16 }, email - 0.5, email + 0.5, inOut, 1, 3), b = fly({ eye: [-2.0, -7.4, 11.5], target: [0.0, 2.4, 0.6], lens: 1600, focus: 14.8, aperture: 0.16 }, { eye: [-3.6, -12.6, 13.8], target: [2.4, -0.9, 0.5], lens: 1600, focus: 18.8, aperture: 0.18 }, makes + 0.5, out_ + 0.2, inOut, 1, 3); return (t: number) => (t < makes + 0.2 ? a(t) : b(t)) })() })],
        [nobody, () => phone('nobody', { slide: 1, away: 26, camera: fly({ eye: [-6, -18, 12], target: [0, 0, 0.5], lens: 1700, focus: 21, aperture: 0.3 }, { eye: [-10, -34, 13], target: [0.5, 1.5, 0.5], lens: 1700, focus: 37, aperture: 0.4 }, nobody, pitch + 0.1, inOut, 1, 4) })],
        // The note draws its rings in the puddle.
        [pitch, () => corner('pitch', { boots: () => [[0.085, 1.475, 0, 0.1], [0.205, 1.64, 0, 0.1]], rings: (t) => Array.from({ length: 9 }, (_, i): [number, number, number, number] => { const a = t - pitch - 0.15 - i * 0.16; return [0.10, 1.50, Math.max(0.001, a), a > 0 ? 0.085 : 0] }), camera: fly({ eye: [0.02, 0.10, 0.50], target: [-0.16, 1.9, -0.44], lens: 1900, focus: 2.2, aperture: 0.003 }, { eye: [0.0, 0.18, 0.48], target: [-0.18, 1.9, -0.44], lens: 1950, focus: 2.1, aperture: 0.003 }, pitch, now, soft, 0.4) })],
        [now, () => hall('strikes', { text: [[0, ORDER], [58, LETTER]], rules: [57], struck: type.struck, hammers: type.hammers, air: 4, dust: true, samples: 18, camera: shake(fly({ eye: [41, -13, 14], target: [49.5, 0.8, 6.0], lens: 1500, focus: 18, aperture: 0.14 }, { eye: [42.5, -11, 11], target: [49.5, 0.8, 5.6], lens: 1500, focus: 14.6, aperture: 0.12 }, now, so, soft, 1, 5), (t) => 0.05 * type.blow(t)) })],
        [so, () => square('asks', { woman: 2, camera: fly({ eye: [1.9, 5.6, 0.75], target: [0.1, 20, 2.9], lens: 1380, focus: 6.4, aperture: 0.012 }, { eye: [1.30, 7.7, 0.80], target: [0.40, 20, 2.55], lens: 1380, focus: 4.4, aperture: 0.012 }, so, c.end + 0.4, (t, a, b) => lin(t, a, b), 1, 1) })],
    ])
}
