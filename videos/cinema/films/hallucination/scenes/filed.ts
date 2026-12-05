import { part3d, pose3d, rig3d, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { COLORS, CROSSING, farStreet, houseOf, townOf } from '../lib/town'
import { DAY, litter, world } from '../lib/world'
import { props } from '../lib/fall'
import { manOf, otherOf } from '../lib/man'
import { frontFor, lotOf, mainStreet, ours } from '../lib/sets'
import * as M from '../lib/wood'
import { fly, lin, mix, mix3, path, shots, soft } from '../lib/shot'

const TOWN = CROSSING
/** A street at the edge: twelve false lots, each with a front and, behind it, the house of somebody else. */
const FALSE_STREET = ['Waters v. Miller', 'Wortley v. Bakst', 'Looney v. Moore', 'Fish v. Brown', 'Crocker v. Beatty', 'Murphy v. Dulay', 'Sullivan v. Deloach', 'Coffey v. Braddy', 'Rolling v. Crosby', 'Jackson v. West', 'Davis v. Barrow', 'Schlein v. Mills'] as const
for (const n of FALSE_STREET) if (lotOf(n).stands || !lotOf(n).lives_there || lotOf(n).lives_there === n) throw new Error(`filed: ${n} is true, or it has no other house behind it`)
const STEP = 10.4, HALF = 6.7
const falseStreet = (near: number) => [...mainStreet({ names: FALSE_STREET, half: HALF, step: STEP, from: -6, near }),
    ...FALSE_STREET.map((_, k) => { const side = k % 2 ? 1 : -1, pose = pose3d({ at: [side * (HALF + 7.4), -6 + Math.floor(k / 2) * STEP + 0.7 * Math.sin(k * 3), 0], turn: [0, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2] }); return k < 4 ? houseOf(pose) : part3d(M.farHouse, { color: '#958e84', rough: 0.95 }, pose) })]
export const filed: SceneFunction = (s, c) => {
    const not = c.cue('could not find').start, anyway = c.cue('He cited').start, never = c.beats[1]!.start, since = c.beats[2]!.start, how = c.beats[3]!.start, behind = c.cue('behind it').start
    s.at(not - 0.55, () => c.mark('latch')); s.at(anyway + 0.1, () => c.mark('shut'))
    const noon = DAY.noon, open = (t: number) => -1.45 * soft(t, not - 0.5, not + 0.35) * (1 - soft(t, anyway - 0.45, anyway + 0.25))
    // He opens it and closes it with the tip of his stick.
    const leaf = (t: number): Vec3 => { const a = open(t), r = 1.04; return [-0.57 + r * Math.cos(a), r * Math.sin(a) - 0.06, 1.12] }
    const poke = (t: number): readonly [Vec3, Vec3] => { const on = soft(t, not - 1.0, not - 0.55) * (1 - soft(t, anyway + 0.4, anyway + 0.9)), l = leaf(t), side = soft(t, not + 0.3, not + 0.7), tip: Vec3 = [l[0] - 0.03 + 0.10 * side, l[1] - 0.03 + 0.10 * side, l[2]], hand0: Vec3 = [0.78, -1.12, 1.16], d: Vec3 = [hand0[0] - tip[0], hand0[1] - tip[1], hand0[2] - tip[2]], n = Math.hypot(...d), hand: Vec3 = [tip[0] + d[0] / n * 0.86, tip[1] + d[1] / n * 0.86, tip[2] + d[2] / n * 0.86]
        return [mix3([0.80, -1.28, 0], tip, on), mix3([0.79, -1.20, 0.86], hand, on)] }
    shots(s, c, [
        // He opens the door, and there is a small grey house, far behind it. He looks at it, and closes the door softly.
        [0, () => world(fly({ eye: [0.62, -5.6, 1.66], target: [0.16, 0.4, 1.40], lens: 1840 }, { eye: [0.58, -4.9, 1.64], target: [0.16, 0.4, 1.40], lens: 1840 }, c.start, never), {
            light: noon, aperture: 0.045, focus: [0.5, -0.6, 1.4], samples: 32, reach: 300, parts: [...ours({ front: { door: open }, near: [], house: true }), ...manOf({ at: [1.14, -0.98, 0], turn: Math.PI + 0.5, stick: poke, more: { hands: { left: (t: number) => ({ at: poke(t)[1], shape: 'grip' }), right: { at: [1.42, -1.16, 0.84] as Vec3, shape: 'rest' } } as never } }), ...townOf({ at: TOWN }), ...litter([0, 12], 22, 500, (_x, y) => Math.abs(y) < 0.7)],
        })],
        // He walks off, with his paper.
        [never - 0.1, () => {
            const walk = { path: [[0.4, -10.2, 0], [-0.6, -6.0, 0], [-1.0, 8, 0]] as Vec3[], from: never - 0.9 }
            return world(fly({ eye: [1.1, -13.6, 1.0], target: [-0.6, 6, 2.0], lens: 1650 }, { eye: [0.9, -12.4, 1.0], target: [-0.7, 8, 2.0], lens: 1650 }, never, since), { light: noon, aperture: 0.007, focus: (t) => mix3([0, -7.5, 1.2], [-0.7, -3, 1.2], soft(t, never, since)), reach: 320, parts: [...falseStreet(3), ...manOf({ turn: Math.PI, windy: () => 0.2, more: { walk } }), ...farStreet({ from: 56.4, count: 30, half: HALF, step: STEP })] })
        }],
        // The same street: nine people at nine doors. Not all of them are lawyers.
        [since - 0.08, () => {
            const gap = 9.0, y0 = -8, nine = FALSE_STREET.slice(0, 9)
            const doors = nine.flatMap((name, k) => { const pose = pose3d({ at: [-HALF, y0 + k * gap, 0], turn: [0, 0, Math.PI / 2] }); return [frontFor(name, [COLORS.rose, COLORS.cream, COLORS.mint, COLORS.oxblood][k % 4]!, pose, { mid: k > 4 }), k < 5 ? houseOf(pose3d(pose, { at: [0.6 * Math.sin(k * 3), 7.4, 0] })) : part3d(M.farHouse, { color: '#958e84', rough: 0.95 }, pose3d(pose, { at: [0.5, 7.4, 0] }))] })
            const people = nine.flatMap((_, k) => { const y = y0 + k * gap, up = k % 4 === 2 ? 0 : 1, beat = (t: number) => Math.max(0, Math.sin(t * 8.5 + k * 2)) * (Math.sin(t * 1.1 + k * 1.3) > -0.2 ? 1 : 0); return otherOf(k, { at: [-HALF + 0.72, y + 0.12, 0], turn: Math.PI * 1.5 + 0.16 * Math.sin(k * 3), detail: k < 5 ? 1.2 : 0.6, pose: (t) => ({ base: 'stand', chest: [0.03 * Math.sin(t * 1.3 + k), 0.03 * Math.sin(t * 0.8 + k * 2), 0], head: [-0.25 * Math.max(0, Math.sin(t * 0.7 + k * 1.9)), 0, 0.3 * Math.sin(t * 0.5 + k)] }), hands: { right: (t: number) => ({ at: [-HALF + 0.36 - 0.17 * beat(t) * up, y - 0.10, up ? 1.40 : 0.92] as Vec3, shape: 'fist' }) } as never }) })
            return world(fly({ eye: [0.2, -15, 1.62], target: [-6.4, -4.6, 1.72], lens: 1380 }, { eye: [-0.4, 4, 1.62], target: [-6.6, 14.4, 1.75], lens: 1380 }, since - 0.3, how + 0.2, lin), { light: noon, aperture: 0.006, focus: (t) => [-6.2, mix(-5.5, 13.5, lin(t, since, how)), 1.4], reach: 320, shutter: 1 / 60, parts: [...doors, ...people, ...farStreet({ from: 73, count: 24, half: HALF, step: gap })] })
        }],
        // Between two fronts, to where nobody looks: props, and behind them grey houses.
        [how - 0.08, () => world(path([[how - 0.1, { eye: [8.6, -5.6, 1.8], target: [3.4, 0.2, 2.6], lens: 1350 }], [behind - 0.6, { eye: [5.3, -1.4, 1.9], target: [3.4, 1.0, 2.5], lens: 1300 }], [behind + 0.15, { eye: [5.6, 1.6, 1.95], target: [-1.5, 3.4, 2.3], lens: 1300 }], [how + 4.4, { eye: [6.6, 3.1, 1.95], target: [-9, 3.8, 2.3], lens: 1300 }]], 0.4), {
            light: noon, aperture: 0.009, focus: (t) => mix3([3.8, -0.2, 2.2], [2.2, 1.2, 2.2], soft(t, behind - 0.5, behind + 0.4)), samples: 24, reach: 300, corners: 0.6, cornersReach: 0.1, shutter: 1 / 60, parts: [...ours({ near: [1], house: 'nameless' }), props(1e6), ...[-9.3, -18.4].map((x) => rig3d([props(1e6)], pose3d({ at: [x, 0.2, 0] }))), ...townOf({ at: TOWN }), ...litter([0, 4], 14, 300, (_x, y) => Math.abs(y) < 0.7)],
        })],
    ])
}
