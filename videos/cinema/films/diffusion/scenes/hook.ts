import { group, type SceneFunction, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { METER, WHO, watchers } from '../lib/watcher'
import { busWindow } from '../lib/bus'
import { RUN, STRANGER, pane, paneAt } from '../lib/model'
import { breaths, fly, lin, mix, out, shots, soft } from '../lib/shot'

export const hook: SceneFunction = (s, c) => {
    const back = c.cue('comes back').start, fresh = c.beats[1]!.start, nobody = c.cue('Nobody has ever').start, done = c.beats[1]!.end, who = c.beats[2]!.start
    const flower = pane(STRANGER, 0)
    const mark = (name: string, t: number, x?: number, seconds?: number) => s.at(t, () => c.mark(name, { ...(x === undefined ? {} : { at: [x, 0] as [number, number] }), ...(seconds ? { seconds } : {}) }))
    mark('breathOut', 0.15); mark('foil', fresh + 0.15); mark('mists', nobody + 0.5); mark('breaths', done + 0.25); mark('there', who - 0.75)
    const foil = (t: number) => mix(-34, 46, soft(t, fresh + 0.1, nobody + 0.5))
    const peels = fly({ eye: [10, -66, 4], target: [1, 0, 3.2], lens: 1680 }, { eye: [4, -62, 2], target: [0, 0, 2.4], lens: 1680 }, fresh - 0.3, done + 0.2)
    const first = (t: number): ShaderCamera => t < 2.1
        ? fly({ eye: [-31, -37, -9], target: [1.0, 0, -0.5], lens: 2150, aperture: 0.45 }, { eye: [-28, -46, -5], target: [-2.0, 0, 0.2], lens: 1800, aperture: 0.4 }, -0.4, 2.1)(t)
        : fly({ eye: [-28, -46, -5], target: [-2.0, 0, 0.2], lens: 1800, aperture: 0.4 }, { eye: [-23, -45, -3], target: [-2.2, 0, 0.2], lens: 1850, aperture: 0.3 }, 1.7, 6.4)(t)
    shots(s, c, [
        // Dry glass, the street far out of focus. A breath, and what a finger left long ago is there.
        [0, () => group(busWindow({
            name: 'breath', samples: 16,
            camera: first,
            a: flower, cityAt: [0.52, 0.06], drive: (t) => t * 0.035, city: 1.25,
            fog: (t) => [1 + 2 * Math.sin(t), 1, mix(-7, 22, out(t, 0.25, 2.6, 2.2)) + mix(0, 30, soft(t, back - 0.8, back + 0.9)), mix(12, 7, lin(t, 0, 3))],
            puff: (t) => [0, 0, 0.8 * soft(t, 0.2, 1.4) * (1 - soft(t, 1.8, 4.2))],
        }), watchers({ camera: first, people: [{ at: [-17.5, -8.0, -3.5], look: -0.3 }], rose: 0.5, green: 1.2 }))],
        // A new pane: the foil comes off. Nobody has touched the glass.
        [fresh - 0.22, () => group(busWindow({
            name: 'foil', camera: peels,
            a: (t) => paneAt(RUN.A, 0, 0), sign: 1, signOn: 0.0, cityAt: [0.0, 0.0],
            peel: foil,
            fog: (t) => [0, -4, mix(-12, 60, soft(t, nobody + 0.45, done + 0.1)), 14],
        }), watchers({ camera: peels, rose: 0.8, green: 1.3, people: [{
            // The one who takes the foil off: the hand is on the roll.
            at: (t) => [foil(t) + 19, -15, -4], look: 0.25,
            figure: { ...WHO.old, hands: { right: (t: number) => null, left: (t: number) => ({ at: [((foil(t) + 1.2 + 2.0) / 0.93) / METER, -2.6 / METER, 2.5 / METER] as Vec3, shape: 'grip', elbow: [(foil(t) + 14) / METER, -12 / METER, -16 / METER] as Vec3 }) } } as never,
        }] }))],
        // Fifty breaths, and there it is.
        [done + 0.12, () => busWindow({
            name: 'first', cityAt: [0, 0.0], drive: (t) => 0.2 + t * 0.01,
            camera: (t) => {
                const a = fly({ eye: [0, -60, 0], target: [0, 0, 0] }, { eye: [0, -52, 0.4], target: [0, 0, 0.4] }, done, who, lin)(t), b = fly({ eye: [0, -52, 0.4], target: [0, 0, 0.4] }, { eye: [-11, -25, 8], target: [-7.6, 0, 7.2], aperture: 0.25 }, who - 0.1, who + 2.7, soft)(t)
                return t < who - 0.1 ? a : b
            },
            a: (t) => paneAt(RUN.A, breaths(t, done + 0.25, who - 0.75, 0, 50, 1.5)),
            puff: (t) => { const u = (Math.pow(lin(t, done + 0.25, who - 0.75), 1.5) * 50) % 1; return [0, 2, t < who - 0.7 && t > done + 0.2 ? 0.5 * Math.exp(-u * 3) : 0] },
        })],
    ])
}
