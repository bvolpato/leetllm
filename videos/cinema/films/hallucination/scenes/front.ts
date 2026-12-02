import { type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { CROSSING, KNOCKER, townOf } from '../lib/town'
import { DAY, litter, world } from '../lib/world'
import { props } from '../lib/fall'
import { manOf } from '../lib/man'
import { ours } from '../lib/sets'
import { fly, mix3, path, shots, soft } from '../lib/shot'

const TOWN = CROSSING, FAR_AWAY = 1e6
/** A blow: the stick goes back, comes forward fast, and rests on what it hit. */
const rap = (t: number, hits: readonly number[]): number => { let away = 1; for (const h of hits) { const u = t - h; away = Math.min(away, u < 0 ? Math.min(1, Math.pow(Math.max(0, -u) / 0.16, 0.75)) : u < 0.07 ? 0 : Math.min(1, (u - 0.07) / 0.16)) } return away }
export const front: SceneFunction = (s, c) => {
    const lawyer = c.beats[1]!.start, gave = c.beats[2]!.start, address = c.cue('With an address').start, volume = c.beats[3]!.start, page = c.cue('The page').start, judges = c.cue('The three judges').start, never = c.beats[4]!.start, thin = c.cue('except').start, house = c.cue('the house').end
    const HITS = [0.22, 0.55, 0.88]
    for (const h of HITS) s.at(h, () => c.mark('knock'))
    s.at(thin - 0.4, () => c.mark('slide', { seconds: 1.6 })); s.at(never + 0.1, () => c.mark('creak'))
    const town = () => townOf({ at: TOWN }), dirt = () => litter([0, -3], 24, 600, (x, y) => Math.abs(y) < 0.6 && Math.abs(x) < 23), noon = DAY.noon
    shots(s, c, [
        // The stick strikes the knocker. Then the eye slides along the paint, slips between two fronts, and sees what they are made of.
        [0, () => {
            const cam = path([
                [0, { eye: [-0.27, -0.44, 1.50], target: [0.022, -0.06, 1.447], lens: 1500 }], [1.35, { eye: [-0.31, -0.50, 1.51], target: [0.018, -0.06, 1.45], lens: 1480 }],
                [2.4, { eye: [-2.3, -2.5, 1.75], target: [-0.9, 0, 2.0], lens: 1350 }], [thin + 0.32, { eye: [-4.55, -1.5, 1.95], target: [-3.3, 0.1, 2.35], lens: 1250 }],
                [house + 0.15, { eye: [-4.64, 0.62, 2.1], target: [-2.6, 0.15, 2.5], lens: 1250 }], [house + 1.15, { eye: [-4.1, 4.4, 2.3], target: [-0.4, 0.2, 2.75], lens: 1250 }], [lawyer, { eye: [-3.0, 5.6, 2.35], target: [0.6, 0.2, 2.85], lens: 1250 }],
            ], 0.4)
            const tip = (t: number): readonly [Vec3, Vec3] => { const u = rap(t, HITS), a: Vec3 = [0.012, -0.102, 1.402], b: Vec3 = [0.075, -0.235, 1.36]; return [mix3(a, b, u), [0.60 + 0.03 * u, -0.78 - 0.06 * u, 1.18]] }
            const knock = (t: number) => { let v = 0.02; for (const h of HITS) if (t > h) v = Math.max(v, 0.02 + 0.13 * Math.abs(Math.sin((t - h) * 30)) * Math.exp(-(t - h) * 9)); return v }
            const man = manOf({ at: [0.92, -0.92, 0], turn: Math.PI - 0.35, stick: tip, more: { hands: { right: (t: number) => ({ at: tip(t)[1], shape: 'grip' }) } as never } })
            const light = (t: number) => ({ ...noon, sun: mix3([0.52, -0.72, 0.52], [0.30, -0.42, 1], soft(t, 1.5, thin)), exposure: 0.9, ground: [0.92, 0.80, 0.62] as Vec3, fill: 1.15 })
            return world(cam, { light, parts: [...ours({ front: { knock }, near: [0], house: 'nameless' }), props(FAR_AWAY), ...man, ...town(), ...dirt()], aperture: 0.004, focus: (t) => mix3([0.0, -0.1, 1.42], [-3.0, 0.1, 2.3], soft(t, 1.6, 2.6)), reach: 300, soft: 0.004, shutter: 1 / 60, corners: 0.6, cornersReach: 0.08 })
        }],
        // A man in front of the house.
        [lawyer - 0.1, () => world(fly({ eye: [1.5, -11.4, 1.05], target: [0.25, 0, 3.2], lens: 1330 }, { eye: [0.9, -9.4, 1.1], target: [0.15, 0, 3.35], lens: 1330 }, lawyer, gave), { light: noon, parts: [...ours({ house: 'nameless' }), ...manOf({ turn: Math.PI, windy: () => 0.12, stick: 'walks', more: { walk: { path: [[-2.6, -9.6, 0], [-1.2, -7.2, 0], [-0.1, -5.3, 0]] as Vec3[], from: lawyer - 1.2 } } }), ...town(), ...dirt()], aperture: 0.007, focus: [0, -4.6, 1.3], reach: 300, ruts: 1 })],
        // The name.
        [gave - 0.08, () => world(fly({ eye: [1.9, -5.4, 1.25], target: [0.55, 0, 6.15], lens: 1900 }, { eye: [1.2, -5.2, 1.25], target: [0.2, 0, 6.25], lens: 1900 }, gave, address), { light: noon, parts: [...ours({ near: [1] })], aperture: 0.01, focus: [0.3, 0, 6.2], reach: 60 })],
        // The address.
        [address - 0.08, () => world(fly({ eye: [-1.9, -2.5, 2.1], target: [-0.1, 0, 2.86], lens: 1750 }, { eye: [-1.2, -2.5, 2.15], target: [0, 0, 2.84], lens: 1850 }, address, volume), { light: { ...noon, sun: [-0.55, -0.45, 0.9] }, parts: [...ours({ only: true, front: { close: true } })], aperture: 0.008, corners: 0.6, cornersReach: 0.1, focus: [0, 0, 2.83], reach: 40, soft: 0.008 })],
        // The volume, the page, and three names in brass.
        [volume - 0.05, () => {
            const cam = path([[volume, { eye: [-1.15, -1.35, 2.62], target: [-0.72, 0, 2.83], lens: 1800 }], [page - 0.25, { eye: [-0.95, -1.3, 2.62], target: [-0.66, 0, 2.83], lens: 1800 }], [page + 0.35, { eye: [0.28, -1.3, 2.62], target: [0.62, 0, 2.83], lens: 1800 }], [judges - 0.25, { eye: [0.42, -1.3, 2.6], target: [0.68, 0, 2.83], lens: 1800 }], [judges + 0.45, { eye: [0.42, -0.98, 1.62], target: [0.97, 0, 1.55], lens: 1650 }], [never, { eye: [0.48, -0.92, 1.60], target: [0.97, 0, 1.55], lens: 1650 }]], 0.2)
            return world(cam, { light: (t) => ({ ...noon, sun: mix3([-0.5, -0.5, 0.9], [-0.62, -0.75, 0.66], soft(t, judges, never)) }), parts: [...ours({ only: true, front: { close: true } })], corners: 0.6, cornersReach: 0.06, aperture: 0.005, focus: (t) => mix3([0, 0, 2.83], [0.97, -0.03, 1.55], soft(t, judges - 0.1, judges + 0.4)), reach: 40, soft: 0.006 })
        }],
        // A breath of wind, and the whole house gives.
        [never - 0.08, () => world(fly({ eye: [-2.6, -12.8, 1.0], target: [0.2, 0, 3.15], lens: 1480 }, { eye: [-2.2, -12.2, 1.0], target: [0.2, 0, 3.15], lens: 1480 }, never, never + 3.4), { light: noon, parts: [...ours({ house: 'nameless', lean: (t) => { const u = t - never - 0.25; return u < 0 ? 0 : 0.020 * Math.sin(u * 4.2) * Math.exp(-u * 0.9) + 0.010 * (1 - Math.exp(-u * 6)) * Math.exp(-u * 0.8) } }), ...town(), ...dirt()], aperture: 0.007, focus: [0, 0, 3], reach: 300, ruts: 1 })],
    ])
}
