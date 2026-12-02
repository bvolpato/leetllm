import { mesh3d, part3d, pose3d, rig3d, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { hash, noise } from '../../../kit'
import { CROSSING, FACTS, farStreet, frontOf, houseOf, townOf, COLORS } from '../lib/town'
import { BOOTS, DAY, between, litter, world } from '../lib/world'
import { aim } from '../lib/cane'
import { manOf } from '../lib/man'
import { FAT, sign } from '../lib/sign'
import { LAST, board, dot, frontFor, lotOf, mainStreet, ours, tenantOf } from '../lib/sets'
import { fly, lin, mix, mix3, path, shots, soft } from '../lib/shot'

if (FACTS.often.n !== 3552 || FACTS.often.stand !== 3552 || FACTS.never.stand !== 0 || FACTS.once.stand !== 27 || FACTS.once.n !== 432) throw new Error('street: facts.json is not what the script says')
/** Many walks on Main Street, fewer along the row, one at the third front, none at the last: as many as the lines that name them. */
const PRINTS = `${BOOTS}
float prints(vec2 p) {
    float v = 0.0;
    for (int i = 0; i < 16; i++) { float k = float(i), a = -5.8 + 0.74 * k + 0.5 * sin(k * 2.3); v = max(v, trail(p, vec2(a, -30.0), vec2(a * 0.9 + 1.2 * sin(k * 1.7), 60.0), k * 3.1)); }
    for (int i = 0; i < 5; i++) { float k = float(i); v = max(v, trail(p, vec2(1.5 - k, -9.0 + k * 1.4), vec2(-7.2, -2.2 + 0.4 * k), k + 20.0)); }
    return v;
}`
const FEW = `${BOOTS}
float prints(vec2 p) {
    float v = 0.0;
    for (int i = 0; i < 6; i++) { float k = float(i); v = max(v, trail(p, vec2(-19.0, -7.0 + k * 0.7), vec2(-9.2 - 0.3 * k, -1.1), k + 2.0)); }
    for (int i = 0; i < 2; i++) { float k = float(i); v = max(v, trail(p, vec2(-14.0, -5.2 + k * 0.6), vec2(-0.3 + 0.5 * k, -1.1), k + 9.0)); }
    v = max(v, trail(p, vec2(-13.0, -6.4), vec2(9.0, -1.2), 31.0));
    return v;
}`
export const street: SceneFunction = (s, c) => {
    const on = c.beats[0]!.start, where = c.cue('Where everybody').start, every = c.cue('Every single').start, one = c.beats[1]!.start, none = c.cue('With none').start, make = c.beats[2]!.start, paint = c.cue('Same paint').start, brush = c.cue('Same brush').start, trap = c.beats[3]!.start, then = c.cue('Then you ask').start
    s.at(on + 0.2, () => c.mark('boots', { seconds: 5.5 })); s.at(every + 0.1, () => c.mark('nail')); s.at(paint + 0.2, () => c.mark('brush', { seconds: 1.6 }))
    const dawn = DAY.morning, low = { ...dawn, sun: [-0.35, -1, 0.34] as Vec3 }, side = { ...dawn, sun: [-1, -0.42, 0.30] as Vec3 }
    const row = [['Waters v. Thomas', -18.4, COLORS.oxblood, true], ['Cooper v. Fulton County', -9.2, COLORS.cream, false], ['Owen v. Wille', 0, COLORS.rose, false], ['Hamilton v. Cannon', 9.2, COLORS.mint, false], ['Little v. Breland', 18.4, COLORS.cream, false]] as const
    /** Behind the true one its own house, and behind each of the others the house of somebody else. */
    const behindRow = () => row.map(([name, x]) => { if (lotOf(name).stands !== (name === 'Waters v. Thomas') || !lotOf(name).lives_there) throw new Error(`street: ${name}`); return houseOf(pose3d({ at: [x + (lotOf(name).stands ? 0.2 : 0.9 * Math.sin(x)), lotOf(name).stands ? 0.45 : 6.4, 0] })) })
    shots(s, c, [
        // Main Street, at the height of a knee: the dust is all prints.
        [0, () => world(path([[on - 0.5, { eye: [1.6, -9.5, 0.42], target: [-0.4, 6, 1.1], lens: 1400 }], [where, { eye: [0.4, -5.2, 0.42], target: [-1.6, 6, 1.2], lens: 1400 }], [every + 0.2, { eye: [-1.6, -1.6, 0.7], target: [-8.0, 4.4, 2.5], lens: 1400 }], [one, { eye: [-1.8, -1.2, 0.75], target: [-8.2, 4.6, 2.6], lens: 1400 }]], 0.8), {
            light: side, prints: PRINTS, reach: 320, aperture: 0.007, focus: (t) => mix3([-0.2, -3.5, 0], [-8.2, 4.4, 2], soft(t, where - 0.6, where + 1.6)), corners: 0.6, shutter: 1 / 60,
            parts: [...mainStreet({ from: -4.2, near: 4 }), houseOf(pose3d({ at: [-8.9, 4.4, 0], turn: [0, 0, Math.PI / 2] })), ...farStreet({ from: 47.4, count: 32 }), ...[[0.9, -7, 0.9], [2.9, -13, 0.4], [3.4, 24, 0]].flatMap(([x, y, k], i) => manOf({ turn: i === 2 ? 0 : Math.PI, detail: 0.7, more: { walk: { path: i === 2 ? [[x!, 30, 0], [x! - 0.4, 0, 0]] : [[x!, y!, 0], [x! - 0.8, y! + 22, 0]], from: on - 1.2 - k! } } }))],
        })],
        // Along the edge: fewer prints, one line of them, none. Every lot has a front.
        [one - 0.08, () => world(path([[one - 0.1, { eye: [-15.5, -7.2, 1.25], target: [-9.4, 0, 0.9], lens: 1350 }], [one + 1.0, { eye: [-11.5, -6.8, 1.2], target: [-3.6, 0, 0.8], lens: 1350 }], [none - 0.3, { eye: [1.4, -6.6, 1.2], target: [8.2, 0, 1.0], lens: 1350 }], [none + 0.9, { eye: [9.6, -6.8, 1.3], target: [16.8, 0, 1.4], lens: 1350 }], [make + 0.2, { eye: [10.8, -7.0, 1.4], target: [18.0, 0, 1.7], lens: 1350 }]], 0.6), {
            light: low, prints: FEW, reach: 120, aperture: 0.01, focus: (t) => mix3([-9, -1, 0.4], [17, 0, 1.4], soft(t, one, none + 0.8)), parts: [...row.map(([name, x, p], k) => frontFor(name, p, pose3d({ at: [x, 0, 0] }), { mid: k === 0 })), ...behindRow(), ...litter([0, -6], 30, 500, (_x, y) => y > -0.6)],
        })],
        // The same paint on each: one colour runs from a true one to a false one.
        [make - 0.08, () => world(fly({ eye: [-17.5, -6.4, 3.0], target: [-10.2, 0, 3.0], lens: 1400 }, { eye: [1.5, -6.4, 3.0], target: [8.8, 0, 3.0], lens: 1400 }, make, paint, lin), { light: { ...dawn, sun: [-0.5, -0.8, 0.6] }, reach: 120, aperture: 0.01, focus: (t) => [mix(-11, 8, lin(t, make, paint)), 0, 3.0], parts: [...row.map(([name, x, p]) => frontFor(name, p, pose3d({ at: [x, 0, 0] }))), ...behindRow()] })],
        // The same brush.
        [paint - 0.08, () => {
            const n = dot(lotOf('Little v. Breland').sign).replace(/\s/g, ''), chars = [...n], wide = 0.36, at = (k: number) => (k - (chars.length - 1) / 2) * 0.31
            const when = (k: number) => paint - 0.4 + (brush + 0.35 - paint + 0.4) * ((k + 1) / chars.length), from = (k: number) => when(k) - (brush + 0.75 - paint) / chars.length
            const letters = chars.map((ch, k) => { const p = part3d(sign(ch, ch === '·' ? 0.07 : 0.4, wide, { family: FAT, depth: 0.003 }), { color: '#5e231f', rough: 0.28 }, pose3d({ at: [at(k), -0.040, 2.83] })); p.visible = (t) => t > from(k) + 0.14; return p })
            const tip = (t: number): Vec3 => { let k = 0; while (k < chars.length - 1 && t > when(k)) k++; const u = lin(t, from(k), when(k)); return [at(k) + 0.12 * Math.sin(u * 7) * (1 - u * 0.4), -0.062 - 0.02 * Math.max(0, u - 0.9) * 10, 2.83 + 0.18 - 0.36 * u] }
            const bristle = mesh3d.merge(...Array.from({ length: 46 }, (_, k) => { const a = k * 2.4, r = 0.017 * Math.sqrt(k / 46); return [mesh3d.tube([[0.2 * r * Math.cos(a), 0.2 * r * Math.sin(a), 0.004 * hash(k)], [r * Math.cos(a), 0.6 * r * Math.sin(a), 0.03], [r * Math.cos(a), 0.6 * r * Math.sin(a), 0.062]], 0.0016, { sides: 5 }), pose3d()] as const }))
            const tool = rig3d([part3d(bristle, { color: '#4a1a17', rough: 0.4 }), part3d(mesh3d.lathe([[0.019, 0.058], [0.0195, 0.06], [0.0195, 0.098], [0.016, 0.1]], { sides: 32 }), { color: '#b8b2a6', metal: 1, rough: 0.3 }), part3d(mesh3d.lathe([[0.015, 0.098], [0.0165, 0.13], [0.011, 0.2], [0.0095, 0.30], [0.012, 0.36], [0, 0.375]], { sides: 32 }), { color: '#7a5a34', rough: 0.4, texture: (u, v) => 0.75 + 0.35 * noise(u * 14, v * 22) })], (t) => { const p = tip(t); return aim(p, [p[0] + 0.10, p[1] - 0.22, p[2] - 0.16]) })
            return world(fly({ eye: [-0.5, -1.25, 2.72], target: [0.05, 0, 2.83], lens: 1500 }, { eye: [0.1, -1.2, 2.74], target: [0.2, 0, 2.83], lens: 1500 }, paint, trap), { light: { ...dawn, sun: [-0.8, -0.8, 0.5] }, reach: 40, aperture: 0.004, focus: [0.1, -0.04, 2.83], soft: 0.005, corners: 0.6, cornersReach: 0.06, shutter: 1 / 60, parts: [frontOf({ paint: COLORS.cream, name: board('Little v. Breland') }), ...letters, tool] })
        }],
        // Main Street at noon: he knocks, and somebody is there.
        [trap - 0.08, () => world(fly({ eye: [-3.6, 0.4, 1.55], target: [-8.3, 4.6, 1.75], lens: 1400 }, { eye: [-4.2, 0.9, 1.55], target: [-8.3, 4.5, 1.75], lens: 1400 }, trap, then), {
            light: DAY.noon, reach: 320, aperture: 0.01, focus: [-7.6, 3.8, 1.5], parts: [...mainStreet({ from: -4.2, near: 4, houses: false }), houseOf(pose3d({ at: [-8.9, 4.4, 0], turn: [0, 0, Math.PI / 2] })), ...farStreet({ from: 47.4, count: 24 }), ...manOf({ at: [-7.55, 4.15, 0], turn: Math.PI * 1.5, stick: () => [[-7.35, 3.75, 0], [-7.4, 3.78, 0.9]], more: { hands: { right: (t: number) => ({ at: [-8.22 + 0.08 * Math.max(0, Math.sin((t - trap) * 11)) * (t < trap + 1.5 ? 1 : 0) + 0.3 * soft(t, trap + 1.7, trap + 2.2), 4.28, mix(1.42, 1.0, soft(t, trap + 1.8, trap + 2.4))] as Vec3, shape: 'fist' }), left: { at: [-7.4, 3.78, 0.88] as Vec3, shape: 'hold' } } as never } })],
        })],
        // The edge of town, where you needed it. Something black comes up behind.
        [then - 0.08, () => world(fly({ eye: [-4.5, -30, 2.4], target: [0.5, 10, 5.4], lens: 1650 }, { eye: [-3.0, -24, 2.3], target: [0.3, 10, 5.0], lens: 1650 }, then, c.end), { light: (t) => between({ ...DAY.noon, sun: [-0.6, -0.6, 0.8] }, { ...DAY.storm, sun: [-0.6, -0.6, 0.8], storm: 0.85 }, soft(t, then - 0.6, c.end)), smoke: [0.2, 0.42], reach: 320, aperture: 0.007, focus: [0, 0, 3], parts: [...ours({ near: [], house: 'nameless' }), ...manOf({ at: [1.3, -6.2, 0], stick: true, windy: (t) => 0.2 + 0.3 * soft(t, then, c.end), detail: 0.8 }), ...townOf({ at: CROSSING, dim: 0.85 }), ...litter([0, -8], 26, 600, (_x, y) => Math.abs(y) < 0.6)] })],
    ])
    void LAST; void tenantOf
}
