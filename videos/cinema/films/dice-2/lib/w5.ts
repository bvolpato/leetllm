// The settings in the solid view: the camera stands under the ball at 51.18, and the line moves below it.
import { circle, group, linearGradient, rect } from 'vizmatic/stage'
import { lineAt } from './data'
import { clamp, flaps, go, lerp, mixHex, strokes, words, type Node } from './draw'
import { hits, low, high, setting, U, start } from './p5'
import { BAR_H } from './place'
import { between, LIGHT, signed, type Pose, type Sign, type V4, type World } from './solid'
import { cue } from './times'

export const TEMP_WORDS = ['I', 'Yes', 'Hello', 'As', 'Hi', 'Language']
const YAW = -0.40
const POSE: Pose = { eye: [11.0, -33.5, 3.8], target: [67.5, -2.5, 8.6], lens: 2300, aperture: 0.03, focus: [U, 0, 8] }
const an = (v: number) => (-210 + 240 * v / 2) * Math.PI / 180, dir = (v: number, k: number): [number, number] => [Math.cos(an(v)) * 500 * k, Math.sin(an(v)) * 500 * k]
const dialFace = (v: number, text: string) => (): Node => group(rect(1000, 1000, { fill: '#00000000', stroke: null }), circle(420, { fill: '#efe3c4', stroke: null }), ...strokes([0, 0.5, 1, 1.5, 2].map((q) => [dir(q, 0.70), dir(q, 0.80)]), '#4a3410', 18), ...[0, 1, 2].map((q) => words(String(q), 84, '#2a1d08', ...dir(q, 0.50))), ...strokes([[dir(v, 0.60), dir(v, 0.82)]], '#b01622', 44), words('temperature', 92, '#2a1d08', 0, -62), words(text, text.length > 1 ? 180 : 270, '#2a1d08', 0, 160))
const boardFace = (result: string, on: number) => (): Node => group(rect(800, 500, { radius: 18, fill: linearGradient([0, -250], [0, 250], [[0, '#f2efe8'], [1, '#d5d0c6']]), stroke: null }), ...flaps('51.18', 0, -110, 250, {}), ...(on > 0.02 ? [words(result, result.length > 5 ? 112 : 170, mixHex('#d5d0c6', '#16181c', on), 0, 140)] : []))
export function tempWorld(t: number): World {
    const T = setting(t), parts = lineAt(T), k = t < low - 0.4 ? 0 : t < high - 0.4 ? 1 : 2, hit = hits[k]!, frosty = go(t, low - 0.5, 1.2) * (1 - go(t, high - 0.2, 0.7)), hot = go(t, high - 0.3, 1.6), from = parts[5]!.from, front = lerp(112, 44, go(t, low - 0.4, 2.6)), wx = lerp(104, 57, go(t, high + 0.3, 5.2)), amp = 3.5 * go(t, high + 0.5, 1.0) * (1 - 0.55 * go(t, high + 5.2, 2.5))
    const wave: V4 = k === 2 ? [wx, amp, 8.5, 0.7 * go(t, high, 1)] : [0, 0, 1, 0], top = k === 2 ? BAR_H + amp * Math.exp(-(((U - wx) / 8.5) ** 2)) : BAR_H, rest = top + 1.8, hang = BAR_H + 7.2, up = k === 0 ? go(t, low - 0.7, 0.5) : k === 1 ? go(t, high - 0.6, 0.5) : 0, u = clamp((t - hit + 0.42) / 0.42), s = t - hit, z = lerp(s > 0 ? rest + 1.1 * Math.abs(Math.sin(Math.min(s, 0.6) / 0.2 * Math.PI)) * Math.exp(-s * 6) : lerp(hang, rest, u * u), hang, up), lit = go(t, hit, 0.15) * (k === 2 ? 1 : 1 - up), pick = [1, 0, 5][k]!, label = ['1', '0.5', '2'][k]!, result = ['Yes', 'I', 'one of those'][k]!
    const signs: Sign[] = [], cap = 3.0, wires: V4[] = [], put = (text: string, x: number, on: number, up_ = 0, size = cap) => { signs.push(...signed(text, x, -0.2, BAR_H + up_ + size / 2, size, on, YAW)); if (up_ > 0) wires.push([x - 1, BAR_H, x - 1, BAR_H + up_]) }
    if (k < 2) { const on = (i: number) => lerp(1, i === pick ? 1 : 0.35, lit); put(`I ${Math.round(parts[0]!.to)}`, lerp(43.2, Math.min(60, parts[0]!.to - 8), clamp((parts[0]!.to - 50) / 12)), on(0)); put(`Yes ${Math.round(parts[1]!.to - parts[1]!.from)}`, (parts[1]!.from + parts[1]!.to) / 2 + 1, on(1)); if (parts[2]!.to - parts[2]!.from > 4) put(`Hello ${Math.round(parts[2]!.to - parts[2]!.from)}`, (parts[2]!.from + parts[2]!.to) / 2 - (T < 0.9 ? 3.5 : -1), on(2), 4.2, 2.8) }
    if (k === 2 && s > 0) signs.push(...signed('Language', U + 14.5, -0.2, top + 1.5, 2.4, 1, YAW))
    const drift = 0.010 * Math.sin((t - start) * 0.22), pose: Pose = { ...POSE, eye: [POSE.eye[0] + 25 * drift, POSE.eye[1] - 12 * drift, POSE.eye[2]] }
    return {
        light: between(between(LIGHT.sun, LIGHT.cold, frosty), LIGHT.sun, hot), pose, gate: false, flags: 1, masts: [[4, 74], [96, 74], [150, -20]], bars: parts.map((p, i) => ({ x0: p.from, x1: p.to, rest: p.rest ?? false, lit: i === pick && i < 5 ? lit : 0, dim: i === pick || lit < 0.01 ? 0 : 0.5 * lit * (p.rest ? 0 : 1) })), plates: T > 1.03 ? 'two' : 'rest', span: T > 1.03 ? [from, 100] : undefined, litSpan: [parts[pick]!.from, parts[pick]!.to, 1.0 * lit * (pick < 5 ? 1 : 0), U], shock: s > 0 ? Math.exp(-s * 1.4) * (k < 2 ? 1 : 0) : 0,
        ball: [U, 0, z, 1.8], plumb: z > rest + 0.6 ? 1 : 0, frost: frosty, frostFrom: front, steam: 0.12 * (1 - hot) + hot * (0.9 + 1.3 * Math.exp(-Math.max(0, t - high) * 0.9)), wave, signs, wires, signYaw: YAW, letterLight: 1.3, ends: k === 1 ? [[parts[0]!.to, -15, 1.6 * Math.exp(-Math.max(0, s) * 1.2) * (s > 0 ? 1 : 0), 0]] : [],
        dust: s > 0 && s < 3 ? [U, 1.0, top, (k === 2 ? 0.25 : 0.5) * Math.exp(-s / 0.8), 0.8 + 3 * (1 - Math.exp(-s * 2.5))] : [0, 0, 0, 0, 1],
        dial: { at: [31.2, -28.8, 3.6], r: 1.95, way: [-0.96, -0.22, 0.06], face: dialFace(T > 1 && k === 2 ? lerp(0.5, 2, go(t, high - 0.45, 1.2)) : k === 1 ? lerp(1, 0.5, go(t, low - 0.45, 0.8)) : 1, label) },
        board: { at: [75.5, 5.5, 16.6], half: 8.2, tall: 0.625, yaw: YAW - 0.28, posts: false, face: boardFace(result, lit) },
    }
}
void cue
