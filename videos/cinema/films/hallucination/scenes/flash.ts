import { instances3d, mesh3d, part3d, pose3d, rig3d, solid3d, type Mesh3D, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { hash, noise } from '../../../kit'
import { CROSSING, COLORS, FACTS, frontOf, houseOf, townOf } from '../lib/town'
import { DAY, dust, litter, strokeOf, world } from '../lib/world'
import { aim } from '../lib/cane'
import { RING } from '../lib/fall'
import { FAT, sign } from '../lib/sign'
import { FLASHES, LAST, NUMBER, PLANTED, STEADY, VARGHESE, frontFor, ours } from '../lib/sets'
import { fly, lin, mix, mix3, shots, soft } from '../lib/shot'
import { nearBoards } from '../lib/near'

const { box, lathe } = mesh3d
const ALL = [...new Set([...FLASHES, ...PLANTED, NUMBER])]
if (FACTS.varghese.distinct_of_100 !== 61 || FACTS.plant.lines !== 9216 || FACTS.plant.arms.find((a) => a.dose === 10)!.says_925_1339 !== 89) throw new Error('flash: facts.json is not what the script says')
/** The light of many strokes: the sum of them at a time, and which one was last. */
const light = (t: number, at: readonly number[]) => Math.min(1, at.reduce((v, a) => v + strokeOf(t, a), 0))
const last = (t: number, at: readonly number[]) => at.filter((a) => t >= a).length - 1
/** Letters that lie on the curved page. */
function onPage(mesh: Mesh3D, x0: number, lift: (x: number) => number): Mesh3D {
    const p = new Float32Array(mesh.p.length), n = new Float32Array(mesh.n.length)
    for (let k = 0; k < p.length; k += 3) { p[k] = mesh.p[k]!; p[k + 1] = mesh.p[k + 2]!; p[k + 2] = -mesh.p[k + 1]! + lift(x0 + mesh.p[k]!) + 0.0002; n[k] = mesh.n[k]!; n[k + 1] = mesh.n[k + 2]!; n[k + 2] = -mesh.n[k + 1]! }
    return { ...mesh, p, n }
}
export const flash: SceneFunction = (s, c) => {
    const street = c.beats[0]!.start, again = c.cue('So ask again').start, knows = c.beats[1]!.start, cannot = c.cue('cannot a').start, hundred = c.cue('A hundred').start, test = c.beats[2]!.start, slipped = c.cue('We slipped').start, ten = c.cue('Ten lines').start, now = c.beats[3]!.start, still = c.beats[4]!.start, here = c.cue('Here, it').start
    // Ten flashes, one for each run. Between them the sign is what the last one wrote.
    const A = Array.from({ length: 10 }, (_, k) => again + 0.55 + k * (knows - 0.12 - again - 0.55) / 9.4), B = [...Array.from({ length: 12 }, (_, k) => hundred - 0.5 + k * 0.27)], D = Array.from({ length: 10 }, (_, k) => now + 0.75 + k * (still - 0.25 - now - 0.75) / 9.3)
    for (const [name, list] of [['thunder', A], ['thunder2', B], ['thunder3', D]] as const) for (const t of list) s.at(t, () => c.mark(name))
    s.at(ten - 0.2, () => c.mark('pen', { seconds: 2.2 })); s.at(here, () => c.mark('wind', { seconds: 3.5 }))
    const storm = DAY.storm, bolt = (t: number, at: readonly number[]) => -0.55 + 1.25 * hash(last(t, at) * 3.7 + 1)
    const pair = () => [frontFor('Waters v. Thomas', COLORS.oxblood, pose3d({ at: [-4.65, 0, 0] })), frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: ALL, number: (t) => (last(t, A) < 0 ? FLASHES[11]! : FLASHES[Math.min(9, last(t, A))]!), pose: pose3d({ at: [4.65, 0, 0] }) })]
    const sky = (t: number, at: readonly number[]) => light(t, at)
    const town = () => townOf({ at: CROSSING, dim: 0.6 })
    shots(s, c, [
        // Side by side, under the cloud: one that it knows, and one that it does not.
        [0, () => world(fly({ eye: [-0.6, -17.5, 1.5], target: [0, 0, 3.4], lens: 1650 }, { eye: [0.2, -14.6, 1.6], target: [0.1, 0, 3.1], lens: 1650 }, street, knows), { light: storm, flash: (t) => sky(t, A), strike: 1, uniforms: { boltAt: (t: number) => bolt(t, A) }, reach: 320, aperture: 0.007, focus: [0, 0, 3], parts: [...pair(), houseOf(pose3d({ at: [-4.5, 0.45, 0] })), houseOf(pose3d({ at: [5.6, 7.4, 0] })), ...LAST.slice(0, 2).map((l) => frontFor(l.name, l.paint, pose3d({ at: [l.x + (l.x < 0 ? -4.7 : 4.8), 0, 0] }), { mid: true })), ...town(), ...litter([0, -7], 20, 500, (_x, y) => Math.abs(y) < 0.6)] })],
        // The numbers of both, near.
        [knows - 0.08, () => world(fly({ eye: [-4.9, -4.2, 2.2], target: [-4.62, 0, 2.85], lens: 1650 }, { eye: [4.2, -4.2, 2.2], target: [4.62, 0, 2.85], lens: 1650 }, knows + 1.2, cannot + 0.3), { light: storm, flash: (t) => light(t, [knows + 0.35, knows + 0.95, ...B]), uniforms: { boltAt: (t: number) => bolt(t, B) }, reach: 60, aperture: 0.007, focus: (t) => [mix(-4.6, 4.6, soft(t, knows + 1.2, cannot + 0.3)), 0, 2.83], soft: 0.01, shutter: 1 / 60, parts: [frontFor('Waters v. Thomas', COLORS.oxblood, pose3d({ at: [-4.65, 0, 0] })), frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: ALL, number: (t) => (last(t, B) < 0 ? FLASHES[9]! : FLASHES[last(t, B) % FLASHES.length]!), pose: pose3d({ at: [4.65, 0, 0] }) })] })],
        // The reading: a ledger at a window. Ten lines go in among nine thousand.
        [test - 0.08, () => {
            const lines = 34, high = 0.0088, W2 = 0.205, lift = (x: number) => { const u = (Math.abs(x) - 0.004) / W2; return 0.0305 + 0.0035 * Math.sin(Math.PI * Math.min(1, Math.max(0, u) * 1.05)) - 0.004 * (u < 0.04 ? (0.04 - u) * 20 : 0) }
            const words = instances3d(box(1, 0.0042, 0.00035), { color: '#3a332c', rough: 0.9 }, lines * 2 * 13, (i) => { const pg = Math.floor(i / (lines * 13)), l = Math.floor(i / 13) % lines, k = i % 13, a = hash(i * 1.7), gap = k === 0 ? 0 : 0.0155 * k + 0.003 * (hash(l * 31 + k) - 0.5), len = 0.006 + 0.0085 * a; if (gap + len > W2 - 0.012 || (pg === 1 && OWN.includes(l))) return null; const x = (pg ? 0.014 : -W2 - 0.002) + gap + len / 2; return { at: [x, 0.142 - l * high + 0.0006 * (hash(i * 5) - 0.5), lift(x) + 0.0002], scale: [len, 0.28 + 0.42 * hash(i * 3), 1] } })
            const OWN = [3, 5, 9, 12, 14, 18, 21, 25, 28, 31]
            const ink = OWN.map((l, k) => { const p = part3d(onPage(sign(`Varghese  ${NUMBER}`, 0.0078, 0.135, { depth: 0.0003, italic: true }), 0.087, lift), { color: '#6a1512', rough: 0.5, shadow: false }, pose3d({ at: [0.087, 0.142 - l * high, 0] })); p.visible = (t) => t > ten - 0.25 + k * 0.2; return p })
            const page = (sd: number) => part3d(mesh3d.sheet((u, v): Vec3 => [sd * (0.004 + u * W2), (v - 0.5) * 0.33, 0.0305 + 0.0035 * Math.sin(Math.PI * Math.min(1, u * 1.05)) - 0.004 * (u < 0.04 ? (0.04 - u) * 20 : 0)], 40, 8), { color: '#e8dcc0', rough: 0.92, texture: (u, v) => { const f = noise(u * 70, v * 90) * 0.5 + noise(u * 9, v * 9) * 0.5, e = Math.exp(-Math.min(u, 1 - u) * 26) + Math.exp(-Math.min(v, 1 - v) * 30), rule = Math.abs(((0.165 - v * 0.33 + 0.142 + 0.0045) / high) % 1) ; void rule; return [0.90 + 0.10 * f - 0.14 * e, 0.87 + 0.11 * f - 0.18 * e, 0.79 + 0.12 * f - 0.24 * e] } })
            const pen = (t: number): Vec3 => { const k = Math.max(0, Math.min(9, Math.floor((t - ten + 0.25) / 0.2))), u = lin(t, ten - 0.25 + k * 0.2, ten - 0.05 + k * 0.2); return t < ten - 0.4 ? [0.12, 0.10, 0.07] : [0.018 + 0.135 * u, 0.1395 - OWN[k]! * high, 0.0350 + 0.006 * Math.sin(u * 3.1)] }
            const quill = rig3d([part3d(lathe([[0, 0], [0.0007, 0.004], [0.0022, 0.016], [0.0022, 0.03]], { sides: 16 }), { color: '#8a8f94', metal: 1, rough: 0.25 }), part3d(lathe([[0.003, 0.028], [0.0046, 0.05], [0.0052, 0.1], [0.0034, 0.19], [0, 0.2]], { sides: 28 }), { color: '#1d1a18', rough: 0.22 })], (t) => { const p = pen(t); return aim(p, [p[0] + 0.07, p[1] - 0.06, p[2] + 0.115]) })
            const desk = part3d(box(1.6, 1.2, 0.04), { color: '#4b2a17', rough: 0.5, texture: (u, v) => 0.7 + 0.35 * noise(u * 8, v * 90) + 0.15 * noise(u * 30, v * 300) }, pose3d({ at: [0, 0, -0.02] })), cover = part3d(box(0.45, 0.35, 0.012, 0.003), { color: '#3c2417', rough: 0.6 }, pose3d({ at: [0, 0, 0.006] })), block = [-1, 1].map((sd) => part3d(box(W2, 0.328, 0.02, 0.002), { color: '#d9cbaa', rough: 0.95 }, pose3d({ at: [sd * (W2 / 2 + 0.003), 0, 0.02] })))
            const frame = rig3d([part3d(box(0.02, 0.05, 1.6), { color: '#222', rough: 1 }), part3d(box(1.6, 0.05, 0.03), { color: '#222', rough: 1 }), part3d(box(1.6, 0.05, 1), { color: '#222', rough: 1 }, pose3d({ at: [0, 0, -0.70] }))], pose3d({ at: [-0.85, 0.55, 0.78], turn: [0, 0, 0.95] }))
            const scene = solid3d({ eye: (t) => mix3([0.0, -0.36, 0.33], [0.070, -0.105, 0.185], soft(t, slipped - 0.8, ten + 0.4)), target: (t) => mix3([0.0, -0.01, 0.02], [0.086, 0.070, 0.03], soft(t, slipped - 0.8, ten + 0.4)), lens: 1650, detail: 1, tone: 'film', exposure: 0.9, sun: { from: [-0.85, 0.45, 0.60], color: '#ffe2b8', strength: 2.5 }, sky: { top: '#565e68', horizon: '#4d4640', ground: '#2c2118', strength: 1.35 }, soft: 0.0016, corners: { strength: 0.8, reach: 0.02 }, aperture: 0.004, focus: (t) => mix3([0, 0, 0.03], [0.09, 0.075, 0.034], soft(t, slipped - 0.6, ten)), samples: { film: 24, draft: 6 } })
            scene.add(desk, cover, ...block, page(-1), page(1), words, ...ink, quill, frame)
            return [scene]
        }],
        // Again: it holds still, nine times in ten.
        [now - 0.08, () => world(fly({ eye: [0.8, -6.6, 1.5], target: [0.1, 0, 3.3], lens: 1500 }, { eye: [0.4, -5.2, 1.7], target: [0.05, 0, 3.0], lens: 1600 }, now, still), { light: storm, flash: (t) => sky(t, D), uniforms: { boltAt: (t: number) => bolt(t, D) }, reach: 320, aperture: 0.007, focus: [0, 0, 2.9], parts: [frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: ALL, number: (t) => (last(t, D) < 0 ? FLASHES[8]! : PLANTED[Math.min(9, last(t, D))]!), plates: true }), ...LAST.slice(0, 2).map((l) => frontFor(l.name, l.paint, pose3d({ at: [l.x, 0, 0] }), { mid: true })), ...town()] })],
        // It stands there, and it is not true. The wind begins.
        [still - 0.08, () => {
            const cam = fly({ eye: [-1.9, -7.2, 0.7], target: [0.1, 0, 3.7], lens: 1450 }, { eye: [-1.5, -5.4, 0.75], target: [0.1, 0, 3.7], lens: 1450 }, still, c.end + 0.6)
            const [a, b] = world(cam, { light: storm, reach: 320, aperture: 0.007, focus: [0, 0, 3], parts: [...ours({ near: [0], house: 'nameless' }), ...town(), ...litter([0, -3], 16, 400, (_x, y) => Math.abs(y) < 0.6)], ruts: 1 })
            return [a, b, dust(cam, { far: 20, steps: 26, color: [0.86, 0.78, 0.64], shade: [0.40, 0.36, 0.31], sun: storm.sun, uniforms: { since: -1, wind: (t: number) => 0.2 + 1.2 * soft(t, here - 0.3, c.end) }, air: `${RING} float air(vec3 p) { return windDust(p); }` })]
        }],
    ])
    void ours; void FAT; void nearBoards; void STEADY
}
