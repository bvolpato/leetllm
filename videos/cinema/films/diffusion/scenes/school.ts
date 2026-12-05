import { CROWD, TEN, LESSON, MIST, RUN, THROUGH, between, misted, pane, panes, places, windowAt, type Ink } from '../lib/model'
import { busWindow } from '../lib/bus'
import { inside } from '../lib/street'
import { TEN_DRAWN, drawn } from '../lib/strangers'
import { clamp01, fly, inOut, lin, mix, out, shots, soft } from '../lib/shot'
import { group, hash, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { METER, WHO, watchers } from '../lib/watcher'

/** Windows with mist and nothing else. */
const gauss = (i: number, k: number) => Math.sqrt(-2 * Math.log(hash(i, k) * 0.9998 + 1e-4)) * Math.cos(6.2832 * hash(i, k + 1))
const untouched = Array.from({ length: 6 }, (_, w): Ink => w === 0 ? MIST : MIST.map((_, j) => 0.17 + 0.33 * gauss(j, 60 + w * 2)))

export const school: SceneFunction = (s, c) => {
    const start = c.start - 0.3, noise_ = c.cue('from random noise').start, nobody = c.beats[1]!.start, see = c.cue('They were taught').start, bus = c.beats[2]!.start, draws = c.cue('A stranger draws').start, comes = c.cue('Mist comes in').start, little = c.cue('a little').start, almost = c.cue('almost all the way').start
    const which = c.beats[3]!.start, put = c.cue('We put it there').start, drop = c.cue('drop by drop').start, answers = c.beats[4]!.start, wrong = c.cue('It is wrong').start, right = c.cue('It is corrected').start, next = c.cue('Next window').start
    const many = c.beats[5]!.start, flowers = c.cue('Flowers').start, fish = c.cue('Fish').start, over = c.cue('And over nearly').start, done = c.end
    const four = TEN_DRAWN[3]!, lesson = LESSON.at['0.8']!, MISTED = 0.8
    const at = (t: number) => mix(mix(0, 0.5, soft(t, little - 0.2, little + 0.7)), MISTED, soft(t, almost - 0.1, almost + 1.0))
    // Years of one seat: which drawing is on the glass at a time, how old its mist is, and its word.
    const faster = (t: number) => { const u = (t - many) / (done - many); return 34 * Math.pow(clamp01(u), 1.35) }
    const which_ = (time: number): { ink: Ink; word: number; mist: number } => {
        // All samples of a frame have the same drawing and the same word.
        const t = Math.floor(time * 30 + 0.5) / 30
        const i = Math.floor(faster(t)), f = faster(t) - i, kind = t < flowers - 0.05 ? 0 : t < fish - 0.05 ? 1 : t < over ? 2 : Math.floor(hash(i, 7) * 3)
        const list = kind === 0 ? CROWD.cat_A : kind === 1 ? CROWD.flower : CROWD.fish
        return { ink: list[(i * 7 + 1) % list.length]!, word: kind + 1, mist: hash(i, 3) * 0.75 * soft(f, 0.25, 1.0) }
    }
    const mark = (name: string, t: number) => s.at(t, () => c.mark(name))
    mark('through', see + 0.5); mark('finger', draws - 0.2); mark('fingerUp', comes - 0.1); mark('mistIn', comes); mark('sees', answers + 0.2); mark('wrong', wrong); mark('right', right + 0.1); mark('years', many); mark('yearsEnd', done - 0.2)
    const seat_ = fly({ eye: [0, -52, 0.5], target: [0, 0, 0.5], lens: 1680 }, { eye: [0, -82, 5], target: [0, 0, 7.4], lens: 1680 }, many - 0.2, many + 4.6, soft)
    const along = fly({ eye: [-66, -50, 10], target: [26, 4, -4], lens: 1330 }, { eye: [-40, -47, 6], target: [50, 4, -4], lens: 1330 }, start, nobody + 0.6, lin)
    const beside_ = fly({ eye: [-29, -58, 7], target: [1, 0, 1.5], lens: 1640 }, { eye: [-19, -52, 3], target: [-1.5, 0, 0.5], lens: 1640 }, bus - 0.2, which, soft)
    const going = (t: number) => { const u = inOut(t, draws - 0.2, comes - 0.15); return lin(t, draws - 0.2, comes - 0.15) * 0.4 + u * 0.6 }
    /** The finger of the one who draws, in meters. It comes before the line, and goes when it is done. */
    const finger = (t: number): Vec3 => { const p = four.tip(going(t)), away = 1 - soft(t, draws - 0.9, draws - 0.2) + soft(t, comes - 0.1, comes + 0.7); return [(p[0] - away * 9) / METER, (-0.25 - p[2] * 1.2 - away * 7) / METER, (p[1] - away * 15) / METER] }
    shots(s, c, [
        // Along the bus: mist on every window, and nothing behind it.
        [start, () => group(inside({
            camera: along, drawings: panes(untouched.map((ink, k) => ({ ink, mist: 1, seed: k }))), count: 6, whole: true, uniforms: { cityAt: [0, 0], cityOn: (t: number) => 0.75 + 0.8 * Math.pow(Math.max(0, Math.sin(t * 1.35 - 0.6)), 3) },
        }), watchers({ camera: along, people: [{ at: [-9, -14, -2], look: -0.25 }, { at: [57, -13, -1], look: 0.2, figure: { ...WHO.old, detail: 0.7 } }, { at: [121, -14, -2.5], figure: { ...WHO.girl, detail: 0.5 } }, { at: [142, -15, -1], look: 0.3, figure: { ...WHO.he, detail: 0.5 } }], rose: 0.6, green: 1.3, lampAt: [1.2, 0.1, 0.1], aperture: 0.008 }))],
        // Random noise, near: drops of any size at any place, and only the street behind them.
        [noise_ - 0.1, () => busWindow({
            name: 'noise', camera: fly({ eye: [22, -19, -8], target: [6, 0, -3], lens: 1560, aperture: 0.35 }, { eye: [6, -23, -2], target: [-4, 0, 0], lens: 1560, aperture: 0.35 }, noise_ - 0.2, nobody, lin), cityAt: [-0.5, 0.02], city: 1.25,
            a: pane(untouched[2]!, 1, 2), drive: (t) => t * 0.03,
        })],
        // A drop of mist, near. Then the eye goes through it.
        [nobody - 0.12, () => busWindow({
            name: 'macro', camera: fly({ eye: [-11, -16, -3], target: [-2, 0, 1], lens: 1700, aperture: 0.35 }, { eye: [-3, -36, 1], target: [0, 0, 0.6], lens: 1600, aperture: 0.1 }, nobody - 0.2, bus + 0.1, soft),
            a: pane(THROUGH.window, THROUGH.t), cityAt: [0.1, -0.1], guess: places(THROUGH.drawing), see: (t) => soft(t, see + 0.5, see + 1.6), soften: (t) => soft(t, see + 0.3, see + 1.3), lampR: (t) => mix(1.5, 0.58, soft(t, see + 0.3, see + 1.5)),
        })],
        // A stranger draws number four.
        [bus - 0.15, () => group(busWindow({
            name: 'hand', camera: beside_, cityAt: [0.40, -0.04], sign: 1, drive: (t) => 0.95 + t * 0.006,
            a: (t) => pane(misted(drawn(four, mix(0, 1.02, going(t))), LESSON.mist, at(t)), at(t)),
        }), watchers({ camera: beside_, rose: 0.55, green: 1.3, lampAt: [0, 0.05, 0.05], people: [{
            at: [-13.5, -13.0, -4.5], look: -0.22,
            figure: { ...WHO.girl, hands: { right: (t: number) => ({ at: finger(t), shape: 'point', fingers: [0.15, 1, 0.35], elbow: [(four.tip(going(t))[0] * 0.5 + 6) / METER, -17 / METER, (four.tip(going(t))[1] * 0.4 - 15) / METER] as Vec3, weight: soft(t, draws - 1.0, draws - 0.3) * (1 - soft(t, comes + 0.2, comes + 0.9)) }) } } as never,
        }] }))],
        // Which of this is mist? We made it, so we know each drop of it.
        [which - 0.12, () => busWindow({
            name: 'question', camera: fly({ eye: [8, -30, -4], target: [1, 0, 0], lens: 1700, aperture: 0.3 }, { eye: [-5, -50, 1], target: [-0.3, 0, 0.5], lens: 1700, aperture: 0.2 }, which - 0.2, answers, soft), cityAt: [-0.02, 0.02], drive: (t) => 0.95 + t * 0.006,
            // We put it there: the mist goes, and we lay it on the drawing again.
            a: (t) => { const v = MISTED * (1 - soft(t, put - 0.1, put + 0.75) + soft(t, drop - 0.45, drop + 1.0)); return pane(misted(four.ink, LESSON.mist, v), v) },
            puff: (t) => [mix(-30, 34, lin(t, drop - 0.7, drop + 1.0)), 2, 2.4 * Math.sin(Math.PI * lin(t, drop - 0.7, drop + 1.0))],
        })],
        // It answers: what it sees is wrong. It is shown what was there.
        [answers - 0.1, () => busWindow({
            name: 'answer', camera: fly({ eye: [0, -52, 0.5], target: [0, 0, 0.5], lens: 1680 }, { eye: [5, -50, 1], target: [0.4, 0, 0.5], lens: 1680 }, answers - 0.1, next, soft),
            a: (t) => pane(between(lesson.window, TEN[3]!.ink, soft(t, right + 0.1, right + 0.9) * (1 - soft(t, next - 0.25, next + 0.1))), mix(MISTED, 0, soft(t, right + 0.1, right + 0.9) * (1 - soft(t, next - 0.25, next + 0.1)))),
            b: pane(TEN[3]!.ink, 0), truth: (t) => soft(t, wrong - 0.05, wrong + 0.12) * (1 - soft(t, wrong + 0.75, wrong + 1.15)),
            guess: (t) => places(between(lesson.drawing, TEN[3]!.ink, soft(t, right, right + 0.8))), lampR: 0.62,
            see: (t) => soft(t, answers + 0.15, answers + 0.9) * (1 - soft(t, right + 0.6, right + 1.3)), soften: (t) => 0.9 * soft(t, answers + 0.1, answers + 0.8) * (1 - soft(t, right + 0.3, right + 1.0)),
            lamp: (t) => 1 - 0.55 * Math.exp(-Math.abs(t - wrong - 0.25) * 4) * (t > wrong ? 1 : 0),
        })],
        // Sixty thousand: the same seat, other hands.
        [many - 0.2, () => group(busWindow({
            name: 'years', camera: seat_, 
            a: (t) => { const w = which_(t); return pane(misted(w.ink, untouched[Math.floor(faster(t)) % 6]!, w.mist), w.mist, Math.floor(faster(t))) },
            sign: (t) => which_(t).word, drive: (t) => t * 0.05, city: (t) => 0.9 + 0.35 * Math.sin(faster(t) * 1.7), lamp: (t) => 0.85 + 0.3 * hash(Math.floor(faster(t)), 5),
        }), watchers({ camera: seat_, rose: 0.45, green: 1.2, people: (['he', 'old', 'girl', 'she'] as const).map((k, n) => ({ figure: WHO[k], look: (t: number) => (hash(Math.floor(faster(t)), 12) < 0.5 ? 0.3 : -0.3), at: (t: number): Vec3 => { const i = Math.floor(faster(Math.floor(t * 30 + 0.5) / 30)), h = hash(i, 11); return Math.floor(h * 5.4) === n ? [(hash(i, 12) < 0.5 ? 1 : -1) * (19 + 5 * hash(i, 13)), -13, -5 + 3 * hash(i, 14)] : [600, 0, 0] } })) }))],
    ])
}
void RUN; void windowAt; void out
