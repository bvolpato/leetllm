import { mesh3d, part3d, pose3d, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { CROSSING, COLORS, LOTS, frontOf, houseOf, townOf } from '../lib/town'
import { BOOTS, DAY, between, litter, world } from '../lib/world'
import { props } from '../lib/fall'
import { manOf } from '../lib/man'
import { LAST, NUMBER, VARGHESE, at1339, frontFor, tenantOf } from '../lib/sets'
import { fly, lin, mix, mix3, out, path, shots, soft } from '../lib/shot'

const rap = (t: number, hits: readonly number[]): number => { let away = 1; for (const h of hits) { const u = t - h; away = Math.min(away, u < 0 ? Math.min(1, Math.pow(Math.max(0, -u) / 0.16, 0.75)) : u < 0.07 ? 0 : Math.min(1, (u - 0.07) / 0.16)) } return away }
export const knock: SceneFunction = (s, c) => {
    const ours = c.beats[0]!.start, so = c.beats[1]!.start, word = c.cue('a link knock').end, ask = c.beats[2]!.start, end = c.end
    const HITS = [word + 0.25, word + 0.62, word + 0.99], open = ask - 0.15
    for (const h of HITS) s.at(h, () => c.mark('solid')); s.at(open - 0.55, () => c.mark('steps')); s.at(open + 0.05, () => c.mark('bolt')); s.at(open + 0.3, () => c.mark('door'))
    const lamp = (t: number) => 0.35 * soft(t, HITS[2]! + 0.35, HITS[2]! + 0.8) + 0.65 * soft(t, open, open + 0.7)
    const door = (t: number) => 1.25 * out(t, open + 0.1, open + 1.5, 2.2)
    const HOUSE: Vec3 = [-0.75, 9, 0], STEP: Vec3 = [HOUSE[0] + 0.95, HOUSE[1] - 1.0, 0]
    const wall = [frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: [NUMBER], number: () => NUMBER, lean: () => Math.PI / 2, cloth: () => 1 }), props(-100)]
    const around = () => [...LAST.flatMap((l, k) => [frontFor(l.name, l.paint, pose3d({ at: [l.x, 0.4 * (k % 2), 0] }), { lean: () => Math.PI / 2, cloth: () => 1, mid: true }), tenantOf(l.name, pose3d({ at: [l.x + (k % 2 ? 0.9 : -0.7), 7.6 + k * 0.5, 0] }))]), ...townOf({ at: CROSSING, hit: (i) => (LOTS[i]!.stands ? Infinity : -1e6), dim: 0.8 })]
    // The room behind the door: a lamp, a table, a wall of boards.
    const room = [part3d(mesh3d.box(4.3, 0.04, 2.4), { color: '#8a6a48', rough: 0.95 }, pose3d({ at: [HOUSE[0], HOUSE[1] + 4.4, 1.2] })), part3d(mesh3d.box(4.3, 5.2, 0.04), { color: '#6f5640', rough: 0.95 }, pose3d({ at: [HOUSE[0], HOUSE[1] + 2.7, 0.02] })), part3d(mesh3d.box(1.0, 0.7, 0.05, 0.01), { color: '#7a5738', rough: 0.6 }, pose3d({ at: [HOUSE[0] + 0.5, HOUSE[1] + 3.3, 0.78] })),
        part3d(mesh3d.lathe([[0, 0], [0.09, 0], [0.1, 0.03], [0.05, 0.06], [0.03, 0.09], [0.06, 0.12], [0.07, 0.2], [0.045, 0.3], [0, 0.3]], { sides: 32 }), { color: '#ffd9a0', glow: (t) => 0.2 + 2.6 * lamp(t), rough: 0.4 }, pose3d({ at: [HOUSE[0] + 0.5, HOUSE[1] + 3.3, 0.805] }))]
    const lamps = [(t: number) => ({ at: [HOUSE[0] + 0.5, HOUSE[1] + 3.2, 1.25] as Vec3, reach: 15, color: '#ffa850', strength: 1.5 * lamp(t) * (1 + 0.03 * Math.sin(t * 13) * Math.sin(t * 7)), size: 0.1, shadow: true, bounce: 0.05, within: [[HOUSE[0] - 2.24, HOUSE[1] - 12, 0], [HOUSE[0] + 2.24, HOUSE[1] + 4.5, 2.6]] as [Vec3, Vec3] })]
    const tip = (t: number): readonly [Vec3, Vec3] => { const u = rap(t, HITS), a: Vec3 = [HOUSE[0] + 0.66, HOUSE[1] - 0.055, 1.36], b: Vec3 = [HOUSE[0] + 0.72, HOUSE[1] - 0.24, 1.33], down = soft(t, HITS[2]! + 0.2, HITS[2]! + 0.7); return [mix3(mix3(a, b, u), [STEP[0] + 0.45, STEP[1] + 0.12, 0.0], down), mix3([STEP[0] + 0.26, STEP[1] + 0.30, 1.14 - 0.02 * u], [STEP[0] + 0.38, STEP[1] + 0.05, 0.9], down)] }
    const last = () => manOf({ at: STEP, turn: Math.PI + 0.05, stick: tip, windy: () => 0.08, more: { hands: { right: (t: number) => ({ at: tip(t)[1], shape: 'grip' }), left: { at: [STEP[0] - 0.33, STEP[1] + 0.02, 0.84] as Vec3, shape: 'rest' } } as never } })
    const PR = `${BOOTS} float prints(vec2 p) { return trail(p, vec2(4.6, -9.6), vec2(0.4, 7.9), 4.0); }`
    shots(s, c, [
        // Over the fallen front, to the small house that was behind it.
        [0, () => world(fly({ eye: [4.2, -12.4, 2.5], target: [0.0, 4.4, 1.2], lens: 1500 }, { eye: [3.5, -10.6, 2.35], target: [-0.1, 5.2, 1.3], lens: 1550 }, ours, so + 0.4), { light: (t) => between(DAY.evening, DAY.dusk, 0.45 + 0.35 * lin(t, ours, so)), reach: 320, aperture: 0.007, focus: (t) => mix3([2.6, -4, 1], [0.3, 6, 1.2], soft(t, ours, so)), prints: PR, ruts: 1, parts: [...wall, at1339(), ...manOf({ turn: Math.PI - 0.25, windy: () => 0.12, more: { walk: { path: [[4.9, -11.0, 0], [4.2, -1.6, 0], [1.6, 4.6, 0], [0.3, 8.0, 0]] as Vec3[], from: ours - 1.6 } } }), ...around(), ...litter([0, 2], 22, 500, (x, y) => Math.abs(x) < 3.9 && y > -8 && y < 0.5)] })],
        // At the door. Wood with a room behind it. Then somebody comes.
        [so - 0.08, () => world(path([[so - 0.2, { eye: [3.5, 4.5, 1.75], target: [0.2, 9, 1.42], lens: 1500 }], [word, { eye: [3.0, 5.5, 1.68], target: [0.22, 9, 1.42], lens: 1500 }], [open + 0.1, { eye: [2.5, 5.4, 1.66], target: [0.1, 9, 1.38], lens: 1500 }], [end - 0.5, { eye: [1.0, 1.7, 1.72], target: [0.02, 9, 1.26], lens: 1480 }], [end + 3.4, { eye: [0.85, 0.9, 1.74], target: [0.0, 9, 1.22], lens: 1480 }]], 0.4), {
            light: (t) => between(DAY.evening, DAY.dusk, 0.85 + 0.15 * lin(t, so, ask)), exposure: (t) => 1 - 0.12 * soft(t, open, open + 1), reach: 120, door: { on: (t) => lamp(t), open: (t) => Math.sin(Math.min(1.5, door(t))), lamp: [HOUSE[0] + 0.5, HOUSE[1] + 3.2, 1.5], at: [HOUSE[0] + 0.30, HOUSE[1], 0], man: STEP }, aperture: 0.008, focus: [0.1, 8.7, 1.4], corners: 0.6, cornersReach: 0.12, soft: 0.01, lamps,
            parts: [at1339(door, lamp), part3d(mesh3d.box(0.86, 0.01, 0.016), { color: '#ffb868', glow: (t) => 5 * lamp(t) * (1 - soft(t, open + 0.1, open + 0.4)), rough: 1, shadow: false }, pose3d({ at: [HOUSE[0] + 0.75, HOUSE[1] + 0.03, 0.028] })), ...room, ...last(), ...litter([0, 5], 12, 240, (x, y) => Math.abs(x) < 3 && y > 8.4), ...LAST.slice(0, 2).map((l, k) => tenantOf(l.name, pose3d({ at: [l.x + (k % 2 ? 0.9 : -0.7), 7.6 + k * 0.5, 0] }))), ...townOf({ at: CROSSING, hit: (i) => (LOTS[i]!.stands ? Infinity : -1e6), dim: 0.5 })],
        })],
    ], true)
    void mix; void fly; void houseOf
}
