// A second wire. Then all hundred letters, and one drop.
import type { SceneFunction, ShaderCamera, Vec3 } from 'vizmatic/stage'
import { ORDER, between, typist } from '../lib/data'
import { plate, shears } from '../lib/desk'
import { hall } from '../lib/hall'
import { COUNT, thrown } from '../lib/ribbons'
import { blow, fly, inOut, into, lin, mix, mixv, out, shake, shots, soft } from '../lib/shot'
import { siren } from '../lib/siren'
import { pole } from '../lib/things'
import { wire as line } from '../lib/wire'
import { HAMMER } from './row'

export const DROP = { eye: [-0.8, -7.4, -0.80], target: [0.50, 0, 1.30], lens: 1090, focus: 7.4, aperture: 0.13 } as const
export const wire: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, year = c.cue('In nineteen').start - 0.1, own = c.cue('a wire of their own').start, so = c.beats[1]!.start - 0.15, order = c.cue('Your order').start, before = c.cue('before the letter').start, blank = c.cue('One blank').start - 0.12, hour = c.cue('one for an hour').start, machine = c.beats[2]!.start - 0.15, cut = c.cue('no cords').start, answer = c.cue('Its answer').start - 0.12, days = c.cue('days and hours').start
    const now = c.beats[3]!.start - 0.15, hit = c.beats[3]!.end + 1.0, ride = hit + 2.8, roof = c.beats[4]!.start - 1.95, fooled = c.beats[5]!.start - 0.15, just = c.cue('It is just').start - 0.12
    s.at(t0, () => c.mark('outdoors', { seconds: so - t0 })); s.at(so, () => c.mark('indoors', { seconds: now - so })); s.at(roof + 0.2, () => c.mark('roof-air', { seconds: fooled - roof })); s.at(just, () => c.mark('roof-air', { seconds: c.end - just })); s.at(own - 0.1, () => c.mark('wire2')); s.at(order, () => c.mark('cut-plate', { seconds: 2.4 })); s.at(cut + 0.1, () => c.mark('shears')); s.at(answer - 0.35, () => c.mark('glass')); s.at(answer + 0.5, () => c.mark('wheels', { seconds: 2 })); s.at(hit, () => c.mark('hundred', { seconds: roof - hit })); s.at(ride, () => c.mark('ride')); s.at(roof, () => c.mark('roof')); s.at(fooled + 0.3, () => c.mark('strike-again', { seconds: just - fooled - 0.4 })); s.at(just, () => c.mark('wind'))
    const again = typist(60, between('sound_siren()', fooled + 0.25, just - 0.5), 'sound_siren()')
    // A hundred hammers in four seconds: all of them at once.
    const storm = (t: number): [number, number][] => { const e = t - hit; if (e < 0 || e > 4.1) return []; return [0, 1, 2, 3].map((k): [number, number] => { const q = e * 14 + k * 0.25, n = Math.floor(q), u = q - n; return [((n * 7 + k * 11) % 27) - 13, Math.pow(Math.sin(Math.PI * u), 2)] }) }
    const rib = { count: COUNT, at: (t: number) => thrown(Math.max(-1, t - hit)) }
    // In the silence a cloud takes the sun. Then it comes through one window.
    const dark = (t: number) => soft(t, hit - 1.0, hit - 0.2), dim = (t: number) => mix(1, 0.34, dark(t)), sun = (t: number) => (t < hit ? 1 - dark(t) : 1), one = (t: number) => (t < hit ? -1 : 0)
    const wait = fly({ eye: [-34, -108, 30], target: [58, 0, 24], lens: 1250, focus: 140, aperture: 0.3 }, { eye: [-22, -102, 29], target: [58, 0, 24], lens: 1250, focus: 132, aperture: 0.3 }, now, hit, (t, a, b) => lin(t, a, b), 0.5, 8)
    const loud = shake((t): ShaderCamera => { const u = soft(t, hit, hit + 1.1); return { eye: mixv([-22, -102, 29], [46, -66, 33], u), target: mixv([58, 0, 26], [58, 0, 35], u), lens: mix(1250, 1020, out(t, hit, hit + 0.5, 3)), focus: mix(132, 44, u), aperture: 0.22 } }, (t) => 1.2 * blow(t, hit, 0.5) + 0.22)
    // The camera takes hold of a cord, outside of the glass: its cut end, and up.
    const hold = (t: number): ShaderCamera => { const up = into(t, ride + 1.2, roof, 2.6) * 350, e: Vec3 = [46 + 4 * lin(t, ride, roof), -28, 37 + up * 0.94]; return { eye: e, target: [67, -3, 41.5 + up], lens: 1500, focus: [67, -3.4, 42 + up], aperture: 0.6 } }
    shots(s, c, [
        [t0, () => line('ear', { then: 0, pulses: (t) => [[mix(-9, 9, (t - t0 - 0.7) / 1.0), 0.95, t > t0 + 0.7 && t < t0 + 1.7 ? 0.17 : 0, 5.4]], camera: fly({ eye: [-4.2, -7.2, -1.0], target: [0.3, 0, -0.5], lens: 1400, focus: 8.4, aperture: 0.16 }, { eye: [-3.2, -6.8, -1.1], target: [0.8, 0, -0.4], lens: 1400, focus: 7.9, aperture: 0.16 }, t0, year, soft, 1, 1.5) })],
        [year, () => pole({ from: year, drawn: (t) => out(t, own - 1.6, own + 0.25, 2.2) + 0.05 * blow(t, own + 0.25, 0.25) * Math.sin((t - own) * 34), camera: fly({ eye: [4.2, -6.6, 1.3], target: [-0.1, 0, 5.9], lens: 1400, aperture: 0.01 }, { eye: [0.6, -4.1, 3.2], target: [0.25, 0, 6.65], lens: 1500, aperture: 0.01 }, year, so, soft, 1, 1) })],
        [so, () => plate('plan', { day: 2, hour: 10, blank: 1, cutTo: (t) => lin(t, order - 0.1, order + 1.1) * 0.5 + lin(t, order + 1.1, before + 0.9) * 0.5, camera: fly({ eye: [-12, -20, 13], target: [-1.0, 1.4, 0.9], lens: 1650, focus: 25.5, aperture: 0.2 }, { eye: [-6, -18, 15], target: [0.6, 0.8, 0.9], lens: 1650, focus: 24, aperture: 0.2 }, so, blank, soft, 1, 4) })],
        [blank, () => plate('blanks', { day: 2, hour: 10, blank: 1, cutTo: 2, camera: fly({ eye: [-8, -14.5, 10], target: [-2.6, -2.9, 1.0], lens: 1700, focus: 15.5, aperture: 0.16 }, { eye: [1.5, -13.5, 9.5], target: [6.0, -2.9, 1.0], lens: 1700, focus: 14.4, aperture: 0.16 }, hour - 0.6, hour + 0.5, inOut, 1, 3) })],
        [machine, () => shears('cut', { open: (t) => 0.9 * (1 - into(t, cut - 0.35, cut + 0.10, 2.2)) + 0.35 * out(t, cut + 0.3, cut + 0.9, 2), since: (t) => t - cut - 0.08, from: (t) => 12 * (1 - out(t, machine - 0.2, machine + 0.7, 2)), camera: shake(fly({ eye: [-8, -27, 10], target: [-1.0, 0, 6], lens: 1500, focus: 27, aperture: 0.5 }, { eye: [-5, -24, 9], target: [-0.6, 0, 6], lens: 1500, focus: 24.5, aperture: 0.5 }, machine, answer, soft, 1, 5), (t) => 0.25 * blow(t, cut + 0.1, 0.1)) })],
        [answer - 0.55, () => hall('glass', { text: [[0, ORDER]], struck: 56, cut: 1, glass: (t) => out(t, answer - 0.6, answer + 0.15, 2.4), air: 5, dust: true, samples: 22, camera: fly({ eye: [-40, -96, 34], target: [60, 0, 24], lens: 1500, focus: 130, aperture: 0.3 }, { eye: [-34, -90, 32], target: [60, 0, 24], lens: 1500, focus: 124, aperture: 0.3 }, answer - 0.6, answer + 0.9, soft, 1, 6) })],
        [answer + 0.75, () => plate('wheels', { cord: (t) => out(t, answer + 0.8, answer + 1.2, 3), day: (t) => 2 + 14 * (1 - out(t, answer + 0.5, days + 0.15, 2.6)), hour: (t) => 10 + 36 * (1 - out(t, answer + 0.5, days + 0.75, 2.6)), cutTo: 2, camera: fly({ eye: [-9, -17, 12], target: [0.6, -1.9, 1.0], lens: 1700, focus: 20.5, aperture: 0.18 }, { eye: [-5, -16, 11], target: [1.0, -2.2, 1.0], lens: 1700, focus: 18.5, aperture: 0.18 }, answer + 0.7, now, soft, 1, 4) })],
        [now, () => hall('wait', { text: [[0, ORDER]], struck: 56, cut: 1, glass: 1, dim, sun, air: 6, dust: true, samples: 20, camera: wait })],
        // The turn.
        [hit, () => hall('turn', { text: [[0, ORDER]], struck: (t) => 56 + (t - hit) * 180, hammers: storm, cut: 1, glass: 1, dim, sun, shaft: one, air: 6, samples: 18, ribbons: rib, camera: loud })],
        [ride, () => hall('cord', { text: [[0, ORDER]], struck: (t) => 56 + (t - hit) * 180, hammers: storm, cut: 1, glass: 1, dim, sun, shaft: one, air: 5, samples: 18, ribbons: { ...rib, clear: 17 }, camera: hold })],
        [roof, () => siren('drop', { samples: 20, tremble: (t) => 0.55 * Math.exp(-(t - roof) * 0.7) * Math.sin(t * 88) * (0.6 + 0.4 * Math.sin(t * 23)), camera: (t): ShaderCamera => { const u = out(t, roof - 0.4, roof + 1.1, 4), k = soft(t, roof + 0.6, fooled + 0.6); return { eye: [-0.8 + 0.22 * k, mix(-7.6, -7.4, u) + 3.0 * k, mix(-5.2, -0.8, u) - 0.22 * k], target: [0.5 - 0.46 * k, 0, mix(-3.4, 1.3, u) - 2.0 * k], lens: 1090, focus: mix(7.5, 7.4, u) - 3.0 * k + 0.02, aperture: mix(0.13, 0.07, k) } } })],
        [fooled, () => hall('fooled', { text: [[0, 'sound_siren() '], [14, 'sound_siren() sound_siren() sound_siren() '], [60, 'sound_siren()']], struck: again.struck, hammers: again.hammers, cut: 1, air: 4, dust: true, samples: 18, camera: shake(fly({ ...HAMMER, eye: [26, -13, 9.5], target: [46, 1.2, 8.5], focus: 24 }, { ...HAMMER, eye: [28, -13, 10], target: [47, 1.2, 9.5], focus: 24 }, fooled, just, soft, 1, 5), (t) => 0.05 * again.blow(t)) })],
        [just, () => siren('connected', { samples: 16, camera: fly({ eye: [-4, -17, -3.2], target: [2.6, 8, 5.2], lens: 1300, focus: 21, aperture: 0.2 }, { eye: [-3.2, -15.5, -2.8], target: [3.0, 8, 5.0], lens: 1300, focus: 20, aperture: 0.2 }, just, c.end + 0.4, soft, 1, 3) })],
    ])
}
