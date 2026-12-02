import { group, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { METER, WHO, watchers } from '../lib/watcher'
import { busWindow } from '../lib/bus'
import { MIST, ONE_BREATH, RUN, pane, paneAt, places, between, type Ink } from '../lib/model'
import { breaths, fly, lin, mix, shots, soft } from '../lib/shot'

export const breath: SceneFunction = (s, c) => {
    const start = c.start - 0.3, average = c.cue('The average').start, clear = c.beats[1]!.start, all = c.cue('and that is all').start, small = c.beats[2]!.start, one = c.cue('One breath').start, looks = c.cue('Then it looks').start
    const ten = c.beats[3]!.start, nine = c.cue('Nine tenths').start, nothing = c.cue('You see nothing').start, sees = c.beats[4]!.start, round_ = c.beats[5]!.start, pointed = c.cue('One pointed').start, other = c.cue('The other forty').start, done = c.end
    // A sleeve goes over the glass from the left. What is left is the blur.
    const wiped = (t: number): Ink => MIST.map((v, j) => { const x = j % 28, u = soft(mix(-6, 36, lin(t, clear + 0.35, all - 0.15)) - x + 2 * Math.sin(Math.floor(j / 28) * 0.5), -2, 2); return v + (ONE_BREATH[j]! - v) * u })
    const mark = (name: string, t: number) => s.at(t, () => c.mark(name))
    mark('wipe', clear + 0.35); mark('oneBreath', one); mark('ten', ten + 0.1); mark('tenEnd', nine - 0.1); mark('sees', sees); mark('forty', other + 0.3); mark('fortyEnd', done - 1)
    const wipes = fly({ eye: [-14, -60, 4], target: [1, 0, 0.5], lens: 1640 }, { eye: [-7, -54, 3], target: [0, 0, 0.5], lens: 1640 }, clear - 0.2, small, soft)
    shots(s, c, [
        // The first guess: a cat of no shape.
        [start, () => busWindow({
            name: 'blur', camera: fly({ eye: [14, -50, -12], target: [0.5, 0, 0.5], lens: 1640 }, { eye: [5, -46, -5], target: [0, 0, 0.6], lens: 1640 }, start, clear, soft), cityAt: [-0.15, 0.1],
            a: paneAt(RUN.A, 0), guess: places(RUN.guessA[0]!), see: (t) => 0.9 * soft(t, start - 0.5, start + 0.8), soften: 0.9, lampR: (t) => mix(1.75, 1.2, soft(t, average, clear)), exposure: 0.95,
        })],
        // In one go: a smear.
        [clear - 0.12, () => group(busWindow({
            name: 'smear', camera: wipes, cityAt: [0.26, -0.03], drive: (t) => 1.0 + t * 0.004,
            a: (t) => pane(wiped(t), mix(1, 0.0, soft(t, clear + 0.6, all))),
        }), watchers({ camera: wipes, rose: 0.55, green: 1.3, people: [{
            at: (t) => [mix(-21, -15, soft(t, clear, all)), -17, -5], look: -0.1,
            figure: { ...WHO.old, hands: { right: (t: number) => ({ at: [(mix(-9, 22, lin(t, clear + 0.3, all - 0.2)) - 14 + 8) / METER, (-1.6 - 16 * soft(t, all, all + 0.9)) / METER, (1.5 + 5 * Math.sin(lin(t, clear + 0.3, all - 0.2) * 9) - 26 * soft(t, all, all + 0.9)) / METER] as Vec3, shape: 'open', weight: soft(t, clear - 0.3, clear + 0.3) * (1 - soft(t, all + 0.2, all + 1)) }) } } as never,
        }] }))],
        // One breath. Then it looks again.
        [small - 0.12, () => busWindow({
            name: 'one', camera: fly({ eye: [17, -30, 8], target: [2, 0, 1.5], lens: 1640, aperture: 0.35 }, { eye: [9, -33, 4], target: [1, 0, 1], lens: 1640, aperture: 0.3 }, small - 0.2, ten, soft), cityAt: [-0.42, -0.14],
            a: (t) => paneAt(RUN.A, soft(t, one, one + 0.5)),
            puff: (t) => [3, 2, 2.6 * (t > one ? Math.exp(-(t - one) * 2.2) * soft(t, one, one + 0.12) : 0)],
            guess: (t) => places(between(RUN.guessA[0]!, RUN.guessA[1]!, soft(t, looks, looks + 1.6))), see: (t) => 0.75 * soft(t, looks - 0.1, looks + 0.6) * (1 - soft(t, ten - 0.6, ten - 0.1)), soften: (t) => 0.8 * soft(t, looks - 0.1, looks + 0.5) * (1 - soft(t, ten - 0.7, ten - 0.1)), lampR: 1.35,
        })],
        // Ten breaths, and still only mist. Then the eye goes through the glass.
        [ten - 0.12, () => busWindow({
            name: 'ten', samples: 16,
            camera: (t) => t < sees - 0.1 ? fly({ eye: [0, -66, 0], target: [0, 0, 0.5] }, { eye: [0, -46, 0.4], target: [0, 0, 0.5] }, ten - 0.2, sees, (u, a, b) => lin(u, a, b))(t) : fly({ eye: [0, -46, 0.4], target: [0, 0, 0.5] }, { eye: [0, -43.5, 0.4], target: [0, 0, 0.5] }, sees - 0.1, round_, soft)(t),
            a: (t) => paneAt(RUN.A, breaths(t, ten + 0.1, nine - 0.1, 1, 10)), puff: (t) => { const u = (lin(t, ten + 0.1, nine - 0.1) * 9) % 1; return [0, 2, t < nine - 0.05 && t > ten + 0.1 ? 0.9 * Math.exp(-u * 3) : 0] },
            guess: places(RUN.guessA[10]!), see: (t) => soft(t, sees - 0.05, sees + 0.75), soften: (t) => soft(t, sees - 0.25, sees + 0.5), lampR: (t) => mix(1.7, 0.6, soft(t, sees, sees + 1.1)),
            lamp: (t) => mix(1, 0.8, soft(t, nothing, nothing + 1)),
        })],
        // The ears, then forty breaths.
        [round_ - 0.12, () => busWindow({
            name: 'ears', samples: 16,
            camera: (t) => {
                const a = { eye: [-9.5, -20, 8.6] as const, target: [-9.5, 0, 8.4] as const }, b = { eye: [6.5, -20, 10] as const, target: [6.5, 0, 9.4] as const }, z = { eye: [2, -56, 2] as const, target: [0, 0, 0.5] as const }
                return t < pointed - 0.3 ? fly({ ...a, eye: [-7.5, -23, 7.5] } as never, a as never, round_ - 0.2, pointed - 0.3, soft, 0.5)(t) : t < other - 0.35 ? fly(a as never, b as never, pointed - 0.3, pointed + 0.75, soft, 0.5)(t) : fly(b as never, z as never, other - 0.35, done - 0.4, soft, 0.7)(t)
            },
            a: (t) => paneAt(RUN.A, breaths(t, other + 0.3, done - 1.0, 10, 50)), puff: (t) => { const u = (lin(t, other + 0.3, done - 1.0) * 40) % 1; return [0, 2, t < done - 1 && t > other + 0.3 ? 0.35 * Math.exp(-u * 3) : 0] },
            guess: (t) => { const k = Math.min(49, Math.floor(breaths(t, other + 0.3, done - 1.0, 10, 49))); return places(RUN.guessA[k]!) },
            see: (t) => 1 - soft(t, other + 0.5, done - 1.6), soften: (t) => 1 - soft(t, other, other + 1.4), lampR: (t) => mix(0.62, 0.5, soft(t, other, done)),
        })],
    ])
}
