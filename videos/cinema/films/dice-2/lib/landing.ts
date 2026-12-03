// The throw in the solid view: the drop, the light in the amber, the rain of one hundred balls.
import { group, linearGradient, rect, type Vec3 } from 'vizmatic/stage'
import { LINE } from './data'
import { boxes, clamp, fall, flaps, go, hash, lerp, LINE_Y, ruler, strokes, words, X, type Node } from './draw'
import { FIRST } from './data'

import { BAR_H } from './place'
import { fly, LIGHT, onPlane, readPose, signed, type Pose, type Sign, type V4, type World } from './solid'
import { cue } from './times'

export const THROW_WORDS = ['I', 'Yes', 'Hello', 'As', 'Hi', '+', '=']
export const U1 = FIRST.steps[0]!.u, hit = cue('throw 4 lands')
const hundred = cue('throw 5'), begin = cue('throw 2'), joins = cue('throw 6 joins')
const FIRST_NAMES = LINE.slice(0, 3).map(q => [q.name, X((q.from + q.to) / 2)] as const)
const now = (t: number) => ({parts: LINE, board: {text: U1.toFixed(2), rolling: 1 - go(t, cue('throw 3 51', -0.4), .38)}})
export const HUNDRED = Array.from({ length: 100 }, (_, i) => { const p = LINE.find((q) => i + 0.5 < q.to)!, m = Math.min(p.to - 0.15, Math.max(p.from + 0.15, i + 0.5 + (hash(i * 3.1) - 0.5) * 0.7)); return { m, yes: p.name === 'Yes', at: hundred - 0.25 + hash(i * 1.37) * 1.7 } })
const let_ = hit - 0.62, back = cue('throw 5 Yes averages', -0.15), up = hit - 1.6
const STILL = readPose({ zoom: 1.2, right: -150, down: 186 }), READ_ = readPose(), WIDE: Pose = readPose({ zoom: 1.06, right: 0, down: 112 })
const HIGH: Pose = { eye: [43.2, -17.5, 49.5], target: [51.4, 0, 45.2], lens: 1500, aperture: 0.03, focus: [51.18, 0, 44] }, LOW: Pose = { eye: [42.5, -16.5, 8.6], target: [51.6, 0, 5.6], lens: 1400, aperture: 0.03, focus: [51.18, 0, 5] }, RAIN: Pose = { eye: [3.5, -31, 11.5], target: [58, -1, 8.0], lens: 1180, aperture: 0.02, focus: [40, 0, 5] }
const drop = (u: number) => u * u, out_ = (u: number) => 1 - (1 - u) ** 3
export function throwPose(t: number): Pose {
    const p = fly(t, READ_, [begin, 8, WIDE], [up, 0.85, HIGH], [let_, hit - let_, LOW, drop], [hit + 0.28, 0.75, STILL, out_], [hit + 1.1, 5, { ...STILL, center: [-154, 182] }], [hundred - 0.55, 0.9, RAIN], [hundred + 0.35, 1.0, { ...RAIN, eye: [7, -29, 10.5] }, (u) => u], [back, 0.85, READ_]), s = t - hit, k = s > 0 && s < 0.9 ? Math.exp(-s * 5.5) : 0, d = Math.hypot(...p.eye.map((e, i) => e - p.target[i]!)) * 0.010 * k
    return { ...p, target: [p.target[0] + d * Math.sin(s * 71), p.target[1], p.target[2] + d * Math.sin(s * 93)] }
}
/** The chips of the hit: amber splinters and chalk, large and small. */
const CHIPS = Array.from({ length: 420 }, (_, i) => { const a = hash(i) * 6.283, v = 4 + 30 * hash(i + 200) ** 2.2, w = 5 + 26 * hash(i + 400); return [Math.cos(a) * v, Math.sin(a) * v * 0.55, w] as const })
function chips(t: number): World['chips'] {
    const s = t - hit
    if (s < 0 || s > 2.2) return []
    return CHIPS.map(([vx, vy, vz], i): readonly [Vec3, number, number] => { const z = BAR_H + 0.2 + vz * s - 4.9 * s * s, drag = (1 - Math.exp(-1.2 * s)) / 1.2; return [z < 0 || hash(i + 50) < s / 2.2 ? [0, 900, 0] : [U1 + vx * drag, vy * drag - 0.5, z], 0.05, 1.5 * Math.exp(-s * 0.8)] })
}
/** The hundred balls, with a bounce: each falls on its own meter. */
function hail(t: number): World['hail'] {
    const gone = go(t, joins, 0.5)
    if (t < hundred - 1 || gone > 0.99) return []
    const white = go(t, cue('throw 5 Yes averages', -0.1), 0.4)
    return HUNDRED.map((b, i) => { const at = b.at, s = t - at, g = 120, z0 = BAR_H + 0.46, v = 9 * (0.6 + 0.5 * hash(i)), T = 2 * v / g, z = s < -0.62 ? -50 : s < 0 ? z0 + 0.5 * g * s * s : s < T ? z0 + v * s - 0.5 * g * s * s : s < 1.55 * T ? z0 + Math.max(0, 0.5 * v * (s - T) - 0.5 * g * (s - T) ** 2 * 1.8) : z0; return [b.m, -0.75 + (hash(i + 70) - 0.5) * 0.8, z - 8 * gone, b.yes && white > 0.5 ? 2 : 1] as const })
}
const named = (t: number, lit: number): Sign[] => FIRST_NAMES.slice(0, 5).flatMap(([text, x], i) => { const small = i > 2, cap = small ? 2.3 : 3.0; return signed(text, small ? [87.5, 96.6][i - 3]! : i === 2 ? 83.0 : (x + 880) / 17.6 + (i === 1 ? 1.4 : 0), 0.5, BAR_H + (small ? 5.6 : 0.95) + cap / 2, cap, i === 1 ? 1 : lerp(0.9, 0.30, lit)) })
const face = (text: string, rolling: number, t: number) => (): Node => group(rect(600, 300, { radius: 14, fill: linearGradient([0, -150], [0, 150], [[0, '#f0f0ee'], [1, '#cfd1d4']]), stroke: null }), ...flaps(text, 0, -36, 196, { t, rolling }), words('our program', 54, '#1c1f24', 0, 108))
/** The text of the picture in the places of the flat view: on the cinder it is chalk, and on the stand it is paint. */
export function throwWorld(t: number, text: (t: number) => readonly Node[] = () => []): World {
    const n = now(t), p = LINE[1]!, s = t - hit, lit = s > 0 ? 1 - go(t, hundred - 0.3, 0.5) : 0, run = Math.max(0, s) * 85, from = Math.max(p.from, U1 - run), to = Math.min(p.to, U1 + run), ended = (x: number) => { const a = t - hit - Math.abs(x - U1) / 85; return a < 0 ? 0 : (0.5 + 3.2 * Math.exp(-a * 2.2)) * lit }
    const at = onPlane(566, -262, 19), ballZ = s < 0 ? (t < let_ ? 44 : lerp(44, BAR_H + 1.62, drop(clamp((t - let_) / (hit - let_))))) : BAR_H + 1.62 + 1.7 * Math.abs(Math.sin(Math.min(s, 0.75) / 0.25 * Math.PI)) * Math.exp(-s * 5), small = go(t, hundred - 0.6, 0.35), born = go(t, hit + 0.25, 0.75), e1 = go(t, cue('throw 4 I ends'), 0.85), e2 = go(t, cue('throw 4 Yes'), 1.6), y = LINE_Y + 62, x1 = X(LINE[0]!.to), x2 = X(p.to), ends: V4[] = [[LINE[0]!.to, -13, ended(LINE[0]!.to), 0], [p.to, -13, ended(p.to), 0]], numbers = 1 - go(t, hundred - 0.5, 0.4)
    return {
        light: LIGHT.dawn, pose: throwPose(t), flags: 1, bars: n.parts.map((q, i) => ({ x0: q.from, x1: q.to, rest: q.rest ?? false, lit: i === 1 && s > 0 ? lit : 0, dim: i === 1 ? 0 : 0.9 * lit * go(t, hit, 0.2) + 0 })), litSpan: [from, to, 1.5 * lit, U1], shock: s > 0 ? Math.exp(-s * 0.7) * lit : 0,
        ball: t < up - 0.2 || small > 0.99 ? [0, 900, -50, 0] : [U1, 0, ballZ, 1.8 * (1 - small)], dust: s > 0 && s < 5 ? [U1, 1.6, BAR_H, 0.85 * Math.exp(-s / 0.95), 1.2 + 5.5 * (1 - Math.exp(-s * 2.2))] : [0, 0, 0, 0, 1], ring: s > 0 && s < 3 ? [2 + 15 * (1 - Math.exp(-s * 2.2)), 1.7 * Math.exp(-s * 1.1)] : [0, 0], chips: chips(t), hail: hail(t), ends: s > 0 && lit > 0.02 ? ends : [],
        board: { at: [at.x, 19, at.z], half: 262 * at.k, tall: 0.5, posts: false, face: face(n.board.text, n.board.rolling ?? 0, t) }, signs: named(t, lit), letterLight: 1.35, wires: [],
        blocks: s > 0.2 && t < joins + 0.4 ? [{ text: 'Yes', at: [lerp(63.2, 36.4, born), lerp(-2.4, 1.0, go(t, hit + 0.7, 0.3)), lerp(2.2, BAR_H + 4.45, born) + 6 * Math.sin(Math.PI * born)], half: [6.6 * lerp(0.3, 1, born), 0.75, 4.45 * lerp(0.3, 1, born)], lit: 1 - go(t, hit + 0.9, 1.4) }] : [], blockLight: 1.15,
        ground: () => [
            ...text(t), ...ruler(LINE_Y + 96, t < hundred - 0.2 ? 1 - go(t, cue('throw 4 49', -0.3), 0.3) : go(t, hundred, 0.4)), ...(numbers > 0.02 ? [...boxes([[(X(0) + lerp(X(0), x1 - 3, e1)) / 2, y, (lerp(X(0), x1 - 3, e1) - X(0)), 9]], '#ffffff', e1 > 0 ? numbers : 0), ...boxes([[(x1 + 3 + lerp(x1 + 3, x2, e2)) / 2, y, lerp(x1 + 3, x2, e2) - x1 - 3, 9]], '#ffffff', e2 > 0 ? numbers : 0), ...(t > cue('throw 4 49', -0.1) ? [words('49', 64, '#ffffff', x1 - 52, LINE_Y + 104, numbers)] : []), ...(t > cue('throw 4 78', -0.1) ? [words('78', 64, '#ffffff', x2 - 52, LINE_Y + 104, numbers)] : [])] : []), ...strokes([], '#ffffff', 1),
        ],
    }
}
void fall
