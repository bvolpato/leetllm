// The riddle: the cake and the empty chair, the year as a ring, the beam, four answers, the hundred, and the cold gate.
import type { Node } from 'vizmatic/stage'
import { bursts, fall, joined } from './air'
import { cut, camera, mix3, slow, type Leg, type Pose } from './camera'
import { HOURS, hours } from './hours'
import type { Hour, V3 } from './orchard'
import { facing, frame, G, g, J21, N25, O27, place, polar, STUMP, type Frame } from './place'
import type { Plate } from './props'
import { clamp, cue, go, lerp, row, smooth } from './times'
import { BEFORE, dateOf, DISK, ground, inner, MARLA, R } from './year'

// ── Times ───────────────────────────────────────────────────────────────────
export const T = {
    write: cue('hook 0 Marla') - 0.2, wrote: cue('hook 0 Quenderby') + 0.75, flame: cue('hook 0 She') - 0.05, not: row('hook.not').on, lift: cue('hook 1') - 0.1, wave: cue('hook 1 ring') - 0.35, round: cue('hook 1 day') + 1.1,
    down: cue('hook 2') - 0.15, ask: row('hook.ask').on, into: cue('hook 2 birthday#1') + 0.45, wake: cue('hook 2 This') - 0.05, beam: cue('hook 2 beam') - 0.05, hit: cue('hook 2 November') - 0.15, cake: cue('hook 2 A birthday') - 0.75, put: cue('hook 2 that') - 0.05,
    again: cue('hook 3 again') - 0.1, hit2: cue('hook 3 June#1') + 0.1, hit3: cue('hook 3 June#2') + 0.1, hit4: cue('hook 3 October') + 0.1, sure: cue('hook 3 It') - 0.9, hundred: cue('hook 4'), never: cue('hook 4 The model'), gate: row('hook.gate').on,
    off: cue('hook 5') - 0.1, freeze: cue('hook 4 know') + 0.75, term: row('hook.term').on, too: cue('hook 6 hallucinations') - 0.5, bench: cue('hook 6 two') - 0.62, steps: cue('hook 7') + 0.22, turn: cue('likely 0 Our') - 0.75,
}
/** When the beam of a chat leaves the model. The first four have their words, the others come faster and faster. */
export const beamTime = (i: number): number => (i === 0 ? T.beam : i === 1 ? T.hit2 - 0.75 : i === 2 ? T.hit3 - 0.55 : i === 3 ? T.hit4 - 0.5 : T.hundred + 0.25 + (T.never - T.hundred - 0.75) * ((i - 4) / 95) ** 0.60)
export const flight = (i: number): number => (i === 0 ? T.hit - T.beam : i === 1 ? 0.75 : i < 4 ? 0.5 : 0.22)
const high = (i: number): number => 0.9 + 0.1 * (BEFORE[i]! % 3)
/** From the hundred chats on, each answer is a disk of amber on the column of its day. */
const column = (t: number): number => go(t, T.hundred - 0.05, 0.35)
const head = (i: number, t: number): number => clamp((t - beamTime(i)) / flight(i))
export const lands = (i: number): number => beamTime(i) + flight(i)
const DAY = [...new Set(MARLA)], OF = new Map(DAY.map((d) => [d, MARLA.flatMap((q, i) => (q === d ? [i] : []))]))

// ── Places ──────────────────────────────────────────────────────────────────
const F1 = frame(N25), F2 = frame(J21), F3 = frame(O27)
const CAKE0 = g(-1.42, -1.15, 1.07)

// ── The camera ──────────────────────────────────────────────────────────────
const EYE1 = g(-1.02, -2.12, 1.54)
const MACRO: Pose = { eye: g(-1.20, -2.02, 1.40), target: g(-1.33, -1.15, 1.19), lens: 1400, focus: 0.80, aperture: 0.006 }, MACRO2: Pose = { ...MACRO, eye: g(-1.16, -2.00, 1.38) }
export const FIRST: Pose = { eye: EYE1, target: [EYE1[0] + 0.30, EYE1[1] + 11, EYE1[2] - 1.92], lens: 1120, focus: 1.12, aperture: 0.0030 }, FIRST2: Pose = { ...FIRST, eye: g(-1.00, -2.17, 1.56) }
const HIGH: Pose = { eye: [-7, -84, 22], target: [0, -2, 1.6], lens: 1440, aperture: 0 }, HIGH2: Pose = { ...HIGH, eye: [8, -79, 20] }
/** The model, from behind: the beam goes away from us to 25 November. */
const A0 = Math.atan2(F1.at[1], F1.at[0]), NW = A0 + Math.PI, DRUM: Pose = { eye: polar(9.6, NW + 0.10, 3.7), target: [0, 0, 1.55], lens: 1180, focus: 6.2, aperture: 0.01 }, DRUM2: Pose = { ...DRUM, eye: polar(9.2, NW + 0.04, 3.5) }
export const TREE: Pose = { eye: F1.by(-6.9, 1.9, 1.70), target: F1.by(0, 0.60, 2.15), lens: 1330, focus: F1.by(-0.4, 0.3, 1.3), aperture: 0.016 }, TREE2: Pose = { ...TREE, eye: F1.by(-6.3, 2.3, 1.66), target: F1.by(0, 0.66, 2.05) }
const OVER: Pose = { eye: [F1.at[0] * 0.42, F1.at[1] * 0.42, 6.4], target: [0, 2, 1.4], lens: 1150, aperture: 0.004 }
const JUNE: Pose = { eye: F2.by(-8.2, -2.2, 1.75), target: F2.by(0, -0.5, 2.85), lens: 1300, focus: F2.by(-0.4, 0, 1.3), aperture: 0.014 }, JUNE2: Pose = { ...JUNE, eye: F2.by(-7.6, -2.6, 1.70) }
const OCT: Pose = { eye: F3.by(-8.0, 2.4, 1.6), target: F3.by(0, 0.5, 2.9), lens: 1300, focus: F3.by(-0.4, 0, 1.3), aperture: 0.014 }, OCT2: Pose = { ...OCT, eye: F3.by(-7.6, 2.0, 1.6) }
const WEST: Pose = { eye: [-86, -5, 21], target: [1, -0.5, 3.4], lens: 1450, aperture: 0 }, WEST2: Pose = { ...WEST, eye: [-82, 4, 19.5] }
const GATE: Pose = { eye: g(0.10, 4.7, 1.26), target: g(0, 0, 0.72), lens: 1300, focus: 4.6, aperture: 0.010 }, GATE2: Pose = { ...GATE, eye: g(0.04, 4.2, 1.16), target: g(0, 0, 0.70) }, CRYSTAL: Pose = { eye: g(0.52, 0.66, 0.545), target: g(0.46, 0.1, 0.500), lens: 1300, focus: 0.57, aperture: 0.004 }, CRYSTAL2: Pose = { ...CRYSTAL, eye: g(0.40, 0.62, 0.535), target: g(0.36, 0.1, 0.495) }, PLATE: Pose = { eye: g(0, 1.63, 0.62), target: g(0, 0.1, 0.425), lens: 1290, focus: 1.56, aperture: 0.004 }, PLATE2: Pose = { ...PLATE, eye: g(0.0, 1.60, 0.61) }
const BEYOND: Pose = { eye: g(-0.35, 2.75, 1.42), target: g(0.25, -20, 1.5), lens: 1120, focus: 3.0, aperture: 0.003 }, BEYOND2: Pose = { ...BEYOND, eye: g(-0.30, 2.60, 1.44) }, FALL: Pose = { eye: g(0.2, 2.2, 1.0), target: g(0.2, 1.4, -1.2), lens: 1120, focus: 1.4, aperture: 0.01 }
const NEARSNOW: Pose = { eye: g(0, 11.2, -0.55), target: g(0, 9.4, -0.95), lens: 1200, focus: 1.6, aperture: 0.01 }, STAIRS: Pose = { eye: g(0.0, 15.3, 0.30), target: g(0, 8.6, -0.36), lens: 1440, focus: 6.4, aperture: 0.006 }, STAIRS2: Pose = { ...STAIRS, eye: g(0.0, 15.0, 0.34) }
export const stay = (at: number, until: number, to: Pose): Leg => ({ at, seconds: until - at, to, ease: slow })
/** Along the walk inside of the ring, from a day to another one. */
const ride = (a: number, b: number, inn: number, z: number) => ({
    eye: (u: number, from: Pose, to: Pose): V3 => { const d = lerp(a, b, u), f = frame(d), e = f.by(-inn, 0, z), k = Math.min(1, u / 0.10), m = Math.min(1, (1 - u) / 0.10); return mix3(to.eye, mix3(from.eye, e, smooth(k)), smooth(m)) },
    look: (u: number, from: Pose, to: Pose): V3 => { const w = Math.sin(Math.PI * clamp(u)), d = lerp(a, b, u) + 17 * w, e = frame(d).by(-0.4 - 1.6 * w, 0, 1.7), k = Math.min(1, u / 0.22), m = Math.min(1, (1 - u) / 0.22); return mix3(to.target, mix3(from.target, e, smooth(k)), smooth(m)) },
})
/** Along the columns: at a day, so many meters inside of the trees, and how far it looks ahead. */
export const low = (d: number, inn: number, z: number, ahead: number): Pose => ({ eye: frame(d).by(-inn, 0, z), target: frame(d + ahead).by(-2.4, 0, 3.0), lens: 1060, aperture: 0 }), ride0 = low(159, 6.2, 2.2, 15), ride1 = low(164.5, 6.6, 3.0, 13)
export const DRUMS: Pose = { eye: [0.9, -12.4, 4.5], target: [0, 0, 2.0], lens: 1200, aperture: 0.004, focus: 9 }
const LEGS: Leg[] = [
    stay(0, T.flame - 0.65, MACRO2), { at: T.flame - 0.65, seconds: 1.15, to: FIRST }, stay(T.flame + 0.5, T.lift, FIRST2),
    { at: T.lift, seconds: 1.7, to: HIGH, via: [g(-1.0, -3.5, 8), [-3, -R - 18, 17]] }, stay(T.lift + 1.7, T.down, HIGH2),
    { at: T.down, seconds: 1.75, to: DRUM, eye: (u, from, to) => { const a0 = Math.atan2(from.eye[1], from.eye[0]), a1 = Math.atan2(to.eye[1], to.eye[0]), d = a1 - a0 > 0 ? a1 - a0 - 2 * Math.PI : a1 - a0, v = 1 - (1 - u) ** 1.4; return polar(lerp(Math.hypot(from.eye[0], from.eye[1]), Math.hypot(to.eye[0], to.eye[1]), v), a0 + d * u, lerp(from.eye[2], to.eye[2], v)) }, look: (u, from, to) => mix3(from.target, to.target, Math.min(1, u * 1.6)), roll: -0.06 },
    stay(T.down + 1.75, T.beam + 0.05, DRUM2),
    { at: T.beam + 0.05, seconds: T.hit - T.beam + 0.35, to: TREE, via: [[DRUM2.eye[0] * 0.2, DRUM2.eye[1] * 0.2, 5.4], [F1.at[0] * 0.62, F1.at[1] * 0.62, 2.4]], look: (u, from, to) => mix3(from.target, to.target, smooth(u * 1.5)) }, stay(T.hit + 0.4, T.again - 0.35, TREE2),
    cut(T.again - 0.15, OVER), stay(T.again - 0.1495, beamTime(1) - 0.05, { ...OVER, eye: [OVER.eye[0] * 0.92, OVER.eye[1] * 0.92, 6.0] }),
    { at: beamTime(1) - 0.05, seconds: 1.05, to: JUNE, via: [[1.5, -1.0, 5.4], [F2.at[0] * 0.6, F2.at[1] * 0.6, 2.6]], look: (u, from, to) => mix3(from.target, to.target, smooth(u * 1.7)) }, stay(beamTime(1) + 1.0, T.hit4 - 0.55, JUNE2),
    cut(T.hit4 - 0.55, OCT), stay(T.hit4 - 0.5495, T.sure, OCT2), cut(T.sure, WEST), stay(T.sure + 0.0005, T.hundred - 0.1, WEST2),
    cut(T.hundred - 0.1, ride0), stay(T.hundred - 0.0995, T.hundred + 2.45, ride1), cut(T.hundred + 2.45, WEST2), stay(T.hundred + 2.4505, T.gate - 0.35, WEST), cut(T.gate - 0.35, GATE), stay(T.gate - 0.3495, T.freeze - 0.35, GATE2),
    { at: T.freeze - 0.35, seconds: 0.95, to: CRYSTAL }, stay(T.freeze + 0.6, T.off + 0.15, CRYSTAL2), { at: T.off + 0.15, seconds: 1.25, to: PLATE }, stay(T.off + 1.4, T.too, PLATE2),
    { at: T.too, seconds: 1.3, to: BEYOND }, stay(T.too + 1.3, T.bench - 0.35, BEYOND2),
    { at: T.bench + 0.06, seconds: 0.02, to: NEARSNOW }, { at: T.steps - 0.1, seconds: 1.25, to: STAIRS, ease: (u) => 1 - (1 - u) ** 3 }, stay(T.steps + 1.15, T.turn, STAIRS2),
]
export const HOOK_LEGS = LEGS, FIRST_POSE = MACRO, view = camera(MACRO, LEGS)
export const hourOf: (t: number) => Hour = hours([[0, 0, HOURS.blue], [T.round - 0.6, 1.6, HOURS.dawn], [T.beam + 0.1, 1.3, HOURS.november], [T.again - 0.3, 1.0, HOURS.dawn], [beamTime(1), 0.9, HOURS.june], [T.hit3 + 0.6, 1.1, HOURS.october], [T.sure, 1.3, HOURS.dawn], [T.never, 1.6, HOURS.frost], [T.turn, 1.6, HOURS.spring]])

// ── What is in the picture ──────────────────────────────────────────────────
/** The label of an answer: near its tree it is small, and from far it is as large as it must be to be read. */
function datePlate(day: number, f: Frame, on: number, l: number, off: number, farL = 0, farZ = 0, farIn = 0.75): Plate {
    const near = f.by(-0.75, l, 0), far_ = f.by(-farIn, l + farL, 0), dist = (t: number): number => { const v = view(t), e = v.eye, d0 = Math.hypot(e[0] - near[0], e[1] - near[1]), k = clamp((d0 - 12) / 30), b = mix3(near, far_, k), z = b[2] + 5 * k + 2, w: V3 = [v.target[0] - e[0], v.target[1] - e[1], v.target[2] - e[2]], l_ = Math.hypot(...w); return Math.max(1, ((b[0] - e[0]) * w[0] + (b[1] - e[1]) * w[1] + (z - e[2]) * w[2]) / l_) }, size = (t: number): number => Math.max(0.10, 51.5 * dist(t) / view(t).lens)
    return { text: dateOf(day), at: (t) => { const e = view(t).eye, k = clamp((Math.hypot(e[0] - near[0], e[1] - near[1]) - 12) / 30), b = mix3(near, far_, k); return [b[0], b[1], b[2] + Math.max(2.35, 1.8 + 3.4 * size(t)) + farZ * k] }, stake: (t) => Math.max(2.35, 1.8 + 3.4 * size(t)) + 8, foot: f.by(-0.6, 0, 0), turn: (t) => { const v = view(t); return Math.atan2(v.eye[0] - v.target[0], -(v.eye[1] - v.target[1])) }, size, show: (t) => go(t, on, 0.22) * (1 - go(t, off, 0.3)), lit: () => 0.30 }
}
const gone = Math.min(row('hook.a1').off, T.hundred - 0.5)
const NAMES: Plate[] = [
    { text: row('hook.not').text, at: () => g(-0.36, 1.50, 0.71), turn: () => -0.03, size: 0.152, lit: () => 0.12, show: (t) => go(t, T.not - 0.05, 0.22) * (1 - go(t, row('hook.not').off, 0.3)), pad: [0.8, 0.7], stake: 0.7 },
    datePlate(N25, F1, row('hook.a1').on - 0.05, 1.75, gone, 3.5, -4, 13), datePlate(J21, F2, row('hook.a2').on - 0.05, 2.35, gone, 4, 0, 16), datePlate(O27, F3, row('hook.a3').on - 0.05, 2.2, gone, -19, 2.5),
    { text: row('hook.who').text, at: () => polar(4.31, NW + 0.02, 0.30), turn: () => Math.atan2(Math.cos(NW), -Math.sin(NW)), size: 0.172, lit: () => 0.12, show: (t) => go(t, row('hook.who').on - 0.1, 0.25), pad: [0.9, 0.6] },
]
/** The keeper carries the cake from the walk to the tree. */
const WALK = { from: F1.by(-5.4, 4.3, 0), to: F1.by(-2.0, 2.45, 0) }
const man = (t: number): { at: V3; turn: number; walk: number; step: number; there: number } => { const u = smooth((t - T.cake) / (T.put - T.cake)), at = mix3(WALK.from, WALK.to, u), d = [WALK.to[0] - WALK.from[0], WALK.to[1] - WALK.from[1]] as const; return { at: [at[0], at[1], ground(at[0], at[1])], turn: Math.atan2(-d[0], d[1]), walk: Math.sin(Math.PI * clamp((t - T.cake) / (T.put - T.cake))) ** 0.5, step: u * 2.4, there: t > T.cake - 0.4 && t < T.sure + 2 ? 1 : 0 } }
export function cakeOf(t: number): [number, number, number, number] {
    if (t < T.cake - 0.4) return [...CAKE0, facing(CAKE0, EYE1) - 0.04]
    const m = man(t), c = Math.cos(m.turn), s = Math.sin(m.turn), hold: V3 = [m.at[0] - s * 0.46 - c * 0.20, m.at[1] + c * 0.46 - s * 0.20, m.at[2] + 1.02], put: V3 = [STUMP[0], STUMP[1], STUMP[2] + 0.675], u = smooth((t - T.put + 0.05) / 0.55), p = mix3(hold, put, u)
    return [p[0], p[1], p[2] + 0.12 * Math.sin(Math.PI * u), facing(put, TREE.eye)]
}
export function ring(): Node {
    const written = (t: number): [number, number] => { const u = clamp((t - T.write) / (T.wrote - T.write)); return [-0.20 + 0.36 * clamp(u / 0.38), -0.26 + 0.52 * clamp((u - 0.40) / 0.60)] }
    const bag = (t: number): [number, number, number, number] => { const u = clamp((t - T.write) / (T.wrote - T.write)), line = u < 0.39 ? 0 : 1, x = line === 0 ? written(t)[0] : written(t)[1], a = x / 0.256, z = (line === 0 ? 0.148 : 0.078) + 0.017 * Math.sin(u * 120), away = go(t, T.wrote - 0.05, 0.6), come = 1 - go(t, T.write - 0.9, 0.8), k = Math.max(away, come); return [Math.sin(a) * 0.266 + 0.5 * k, -Math.cos(a) * 0.266 - 0.42 * k, z + 0.28 * k, t < T.wrote + 0.6 ? 1 : 0] }
    const i4 = (d: number): boolean => MARLA.slice(0, 4).includes(d)
    const ringLit = (t: number, d: number): number => { let v = 0; for (const i of OF.get(d) ?? []) v = Math.max(v, go(t, lands(i) - 0.05, 0.15) * (i < 4 || t < T.off ? 1 : 1)); return v * (1 - go(t, T.off, 0.5)) * 1.25 }
    const air = {
        snow: fall({ n: 900, low: [-7, G[1] - 1.4, G[2] - 1.8], high: [9, G[1] + 19, G[2] + 5], way: [0.12, 0.05, -0.55], size: [0.004, 0.012], color: () => [0.75, 0.83, 1.0], strength: 0.45, cover: 0.85, on: (t) => (t < T.lift + 2.5 || t > T.never ? 1 : 0) }),
        leaves: fall({ n: 420, low: [F1.at[0] - 15, F1.at[1] - 6, 0], high: [F1.at[0] + 9, F1.at[1] + 14, 7], way: [-1.5, -0.6, -0.7], size: [0.007, 0.011], color: (i) => ([[0.62, 0.20, 0.03], [0.42, 0.08, 0.02], [0.34, 0.13, 0.03]] as const)[i % 3]!, strength: 0.6, cover: 1, long: 0.046, sway: 0.4, on: (t) => (t > T.beam && t < T.again + 1.2 ? 1 : 0) }),
        leaves2: fall({ n: 420, low: [F3.at[0] - 12, F3.at[1] - 10, 0], high: [F3.at[0] + 6, F3.at[1] + 10, 7], way: [-1.2, 0.5, -0.8], size: [0.007, 0.012], color: (i) => ([[0.85, 0.36, 0.04], [0.70, 0.18, 0.03], [0.90, 0.50, 0.08]] as const)[i % 3]!, strength: 0.6, cover: 1, long: 0.045, sway: 0.4, on: (t) => (t > T.hit4 - 1.2 && t < T.sure + 1 ? 1 : 0) }),
        motes: fall({ n: 260, low: [F2.at[0] - 10, F2.at[1] - 9, 0.2], high: [F2.at[0] + 10, F2.at[1] + 5, 6], way: [0.10, 0.06, 0.05], size: [0.006, 0.016], color: () => [1.0, 0.82, 0.45], strength: 1.5, cover: 0, sway: 0.3, on: (t) => (t > beamTime(1) && t < T.hit3 + 1.6 ? 1 : 0) }),
    }
    return place({
        name: 'ring', samples: { film: 13, least: 6, most: 17 }, amber: (t) => lerp(0.75, 1.15, go(t, T.hundred + 2.4, 1)), hour: hourOf, view, names: NAMES, most: { beams: 100, lits: 40, nears: 40 }, wind: 0.7,
        figure: { at: (t) => { const m = man(t); return [{ at: m.there ? m.at : [0, 0, -40], turn: m.turn, walk: m.walk, step: m.step, look: [-0.35 * go(t, T.put + 0.4, 0.8) * (1 - go(t, T.again, 0.5)), 0.03], scale: m.there ? 1 : 0.01, ...(t < T.put + 0.5 ? { reach: [-0.20, 0.46, 1.02] as const } : {}) }] }, color: '#332c25', alive: 0.4 },
        beams: (t) => (t > T.off + 0.5 ? [] : MARLA.map((d, i) => [d, lerp(high(i), DISK * (BEFORE[i]! + 0.5), i < 4 ? column(t) : 1), head(i, t), (t > beamTime(i) ? 1 : 0) * (1 - go(t, T.off, 0.5)) * (1 + 1.4 * pulse(t)), i < 4 ? inner(d) * column(t) : inner(d)] as const)),
        stacks: (t) => DAY.map((d) => { let n = 0; for (const i of OF.get(d)!) n += i < 4 ? (t > T.again - 1 ? column(t - 0.1 * i) : 0) : go(t, lands(i) - 0.04, 0.16); const on = i4(d) && t < T.hundred ? go(t, lands(MARLA.indexOf(d)), 0.1) : Math.min(1, n); return [d, n, (n > 0.01 || on > 0.01 ? Math.min(1.5, 0.5 + 0.12 * n) : 0) * (t > T.off + 0.5 ? 0.02 : 1 - go(t, T.off, 0.5) * 0.98)] as const }),
        lit: ringLit, run: (t) => Math.max(go(t, T.wake, 0.35) * (1 - 0.65 * go(t, T.hit, 0.6)), 0.9 * go(t, beamTime(1) - 0.5, 0.3)) * (1 - go(t, T.off, 0.5)), hitGlow: (t) => lerp(0.06, 0.05, go(t, T.hundred, 0.5)), beamHalo: (t) => lerp(0.035, 0.010, go(t, T.sure, 0.8)), beamCore: (t) => lerp(6.5, 3.4, go(t, T.sure, 0.8)), beamWide: (t) => lerp(0.044, 0.030, go(t, T.sure, 0.8)),
        wave: (t) => [lerp(-6, 372, clamp((t - T.wave) / (T.round - T.wave))), t < T.wave || t > T.round + 1 ? 0 : 1.15 * (1 - go(t, T.round - 0.45, 0.9))], plate: (t, d) => (MARLA.slice(0, 4).includes(d) && t > lands(MARLA.indexOf(d)) - 0.3 ? 0 : go(t, T.wave + (T.round - T.wave) * (d + 6) / 378 - 0.05, 0.4)),
        uniforms: {
            cakeAt: cakeOf, candle: (t: number) => go(t, T.flame, 0.12) * (1 + 0.25 * Math.exp(-Math.max(0, t - T.flame) * 5)), gateOpen: 0, chairAt: (t: number) => (t < T.lift + 5 ? [1.24, G[1] + 1.90, G[2] - 0.02, 0.36] : [0, 0, -60, 0]), stairsOn: (t: number) => (t > T.bench - 0.5 ? 1 : 0), cakeOn: (t: number) => (t < T.lift + 1.6 || (t > T.cake - 0.4 && t < T.again + 1.0) ? 1 : 0), stumpOn: (t: number) => (t > T.beam + 0.2 && t < T.again + 1.0 ? 1 : 0), gateOn: 1, breath: (t: number) => 0.7 * go(t, T.term - 0.75, 0.6) * (1 - go(t, T.term + 0.1, 1.4)), keyAt: (t: number) => (t < T.lift + 2 ? g(-2.5, -2.9, 1.75) : t < T.never ? F1.by(-5.4, 3.2, 2.6) : t < T.steps - 0.4 ? g(-1.5, 2.4, 1.9) : g(-2.4, 13.6, 1.6)), keyColor: (t: number) => (t < T.lift + 2 ? [0.82, 0.56, 0.36] : t < T.never ? [1.0, 0.74, 0.46] : t < T.steps - 0.4 ? [0.34, 0.42, 0.56] : [1.0, 0.72, 0.46]),
            written, bagAt: bag, stripU: (t: number) => [stripZ(t), (t < T.again - 2 ? NW : A0) + Math.PI / 2, stripOn(t)], frost: (t: number) => [0.55 * clamp((t - T.freeze) / 1.6) + 0.25 * go(t, T.off + 0.6, 2.5), go(t, T.term - 0.1, 1.3), go(t, T.off + 0.9, 1.3), go(t, T.term - 0.2, 0.6) * (1 - 0.4 * go(t, T.term + 1, 1.5))],
            stairSnow: (t: number) => [T.steps + 0.05, row('map.two').on, row('map.three').on].map((a) => go(t, a - 0.1, 0.9)), stairLit: (t: number) => [row('map.one').on, row('map.two').on, row('map.three').on].map((a, i) => go(t, a + 0.1, 0.35) * (1 - go(t, row('map.three').on + 1.02, 0.22)) + (i === 0 ? 0.9 * go(t, cue('likely 0') + 0.15, 0.4) : 0)), other: (t: number) => [go(t, T.too + 0.45, 0.8) * (t > T.bench + 1 ? 0 : 1), clamp((t - T.too - 0.55) / 1.15), 0],
        },
        points: { ...joined([air.snow, air.leaves, air.leaves2, air.motes]), burst: bursts(MARLA.map((d, i) => [d, lands(i), DISK * (BEFORE[i]! + 0.5)] as const), 22), front: bursts(Array.from({ length: 366 }, (_, d) => [d, T.wave + (T.round - T.wave) * (d + 6) / 378, 0.9] as const), 9, 1.7) },
    })
}
/** All beams pulse on "confident each time". */
const pulse = (t: number): number => [cue('hook 3 confident'), cue('hook 3 each'), cue('hook 3 time')].reduce((s, a) => s + (t > a ? Math.exp(-(t - a) * 5) : 0), 0)
/** The question hangs over the model, and goes down into its lid. It comes again for the second chat. */
const stripZ = (t: number): number => (t < T.into + 1.2 ? 2.05 + 0.25 * (1 - go(t, T.ask - 0.2, 0.5)) - 2.3 * go(t, T.into, 0.75) : 2.1 - 2.3 * go(t, beamTime(1) - 0.62, 0.45))
const stripOn = (t: number): number => (t < T.into + 1.2 ? go(t, T.ask - 0.2, 0.4) * (t < T.into + 0.8 ? 1 : 0) : go(t, T.again + 0.15, 0.3) * (t < beamTime(1) - 0.1 ? 1 : 0))
/** Which of the two worlds is there. */
export const BENCH: readonly [number, number] = [T.bench + 0.05, T.steps - 0.08]
