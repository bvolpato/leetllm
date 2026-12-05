import { MEAN, RUN, between, paneAt, places, type Ink } from '../lib/model'
import { busWindow } from '../lib/bus'
import { fly, lin, mix, shots, soft } from '../lib/shot'
import { hash, type SceneFunction } from 'vizmatic/stage'

/** Street lights before it has a guess. */
const street: Ink = MEAN.map((_, j) => 0.75 * Math.pow(hash(j, 5), 5))

export const lie: SceneFunction = (s, c) => {
    const start = c.start - 0.3, says = c.cue('And the sign says').start, cat = c.cue('cat', 0).start, which = c.beats[1]!.start, all = c.cue('answer is nothing').start, never = c.beats[2]!.start, looks = c.cue('So it looks').start, done = c.end
    s.at(says + 0.15, () => c.mark('rolls'))
    s.at(cat + 0.02, () => c.mark('rolled'))
    s.at(looks, () => c.mark('looks'))
    shots(s, c, [
        // New glass, nothing but mist, and the sign rolls.
        [start, () => busWindow({
            name: 'sign', camera: fly({ eye: [25, -62, -13], target: [1, 0, 7], lens: 1520, aperture: 0.5 }, { eye: [12, -58, -10], target: [0, 0, 8], lens: 1520, aperture: 0.4 }, start, which, soft), cityAt: [-0.3, 0.2],
            a: paneAt(RUN.A, 0), sign: (t) => { const u = lin(t, says + 0.15, cat + 0.05); return mix(0, 1, u < 1 ? u * u * (3 - 2 * u) : 1) + 0.03 * Math.sin((t - cat) * 30) * Math.exp(-Math.max(0, t - cat) * 9) * (t > cat ? 1 : 0) },
            lamp: (t) => 1 - 0.3 * soft(t, start, start + 2), signOn: 1,
        })],
        // All of it is mist.
        [which - 0.12, () => busWindow({
            name: 'all', samples: 16, camera: fly({ eye: [-15, -11, -7], target: [-4, 0, -2], lens: 1500, aperture: 0.4 }, { eye: [1, -11, 5], target: [8, 0, 5.5], lens: 1500, aperture: 0.4 }, which - 0.2, never + 0.1, lin), cityAt: [0.8, 0.1],
            a: paneAt(RUN.A, 0), puff: (t) => [mix(-20, 24, lin(t, all - 0.2, all + 1.4)), 4, 2.2 * Math.sin(Math.PI * lin(t, all - 0.2, all + 1.4))],
        })],
        // So it looks for the cat: the lights behind the glass begin to move.
        [never - 0.15, () => busWindow({
            name: 'looks', camera: fly({ eye: [-3, -62, 0], target: [0, 0, 0.6], lens: 1680 }, { eye: [0, -50, 0.4], target: [0, 0, 0.4], lens: 1680 }, never - 0.2, done, soft),
            a: paneAt(RUN.A, 0), sign: 1, guess: (t) => places(between(street, RUN.guessA[0]!, 0.9 * soft(t, looks, looks + 2.2))), see: (t) => 0.7 * soft(t, looks - 1.2, looks + 0.6), soften: (t) => 0.8 * soft(t, looks - 1.2, looks + 0.6), lampR: (t) => mix(1.2, 1.7, soft(t, looks, looks + 2)),
            uniforms: {}, lampScale: (t) => mix(0.86, 1, soft(t, looks - 0.5, looks + 1.8)),
        })],
    ])
}
