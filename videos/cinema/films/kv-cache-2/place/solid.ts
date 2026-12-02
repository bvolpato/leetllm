// The film in its place: which world is there when, its camera and its state, all by the voice.
import { circle, dynamic, rect, text, textWidth, type Node, type Stage } from 'vizmatic/stage'
import { tabletop } from 'vizmatic/tabletop'
import { D_, DIGITS } from '../lib/again'
import { L, POUR, SAME, wells } from '../lib/cost'
import { ASK, racing, tick } from '../lib/hook'
import { clamp } from '../lib/kit'
import { table } from '../lib/table'
import { cue, cutTime, on } from '../lib/times'
import { CLOSEUP, CUTS, FOXIN, FROST, ONLY, T as K, TURN } from '../lib/keep'
import { PASS, S } from '../lib/look'
import { P as REC, R } from '../lib/recap'
import { blindAir, blindCamera, blindExtra, blindState, dust, fallAir, fallCamera, fallState } from './deep'
import { extra, fx, mouthExtra, paperAir } from './events'
import { B, CLOSE, FILLS, firstAir, firstFx, fieldAir, firstWords, lastAir, M, mouthAir, mouthWords, pathAir } from './journey'
import { field } from './field'
import { first } from './first'
import { inside } from './inside'
import { mouth, type MouthState, type Pose } from './mouth'
import { wall } from './wall'
import { changeAir, changeBand, changeExtra, changeModel, changeDigits, changePieces, changeRings, KV, NAMES, NAMES3, readable, SIX, SMALL, smallAir, smallBand, smallModel, smallPieces, smallRings, TAGS, Z, zmid, wellExtra, wellFx } from './rings'
import { well, wellCamera, type Free, type WellView } from './well'

const ease = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10) }
const go = (t: number, at: number, s: number) => ease((t - at) / s)
type Host = 'first' | 'paper' | 'mouth' | 'inside' | 'field' | 'well' | 'well3'
interface Shot { host: Host }
/** The world of each picture of the flat film, in its order. */
const SHOTS: Shot[] = (['first', 'paper', 'mouth', 'well', 'well', 'well', 'inside', 'well', 'well', 'well', 'well3', 'inside', 'well3', 'field', 'well', 'first', 'mouth', 'first'] as const).map((host) => ({ host }))
/** The pictures of each world that comes more than one time. */
const AT = { fall: 6, test: 7, change: 10, blind: 11, rule: 12, riddle: 15, kept: 16, last: 17 }
const PICS = table.pictures!
if (PICS.length !== SHOTS.length) throw new Error(`${PICS.length} pictures, and ${SHOTS.length} worlds`)
const WAYS = PICS.map((p, i) => { const by = p.by ?? (i === 0 ? 'cut' : 'along'), at = i === 0 ? 0 : p.at!, seconds = by === 'cut' ? 0 : p.seconds ?? 0.95; return { by, at, seconds, half: (Math.floor((at + seconds / 2) * 30) + 0.5) / 30, start: by === 'along' ? at : (Math.floor((at + seconds / 2) * 30) + 0.5) / 30 } })
const SEGMENTS: { host: Host; from: number; to: number; i: number }[] = []
WAYS.forEach((w, i) => { const last = SEGMENTS[SEGMENTS.length - 1], host = SHOTS[i]!.host; if (last && last.host === host && host === 'well') return; if (last) last.to = w.start; SEGMENTS.push({ host, from: i === 0 ? 0 : w.start, to: Infinity, i }) })

type Key = [t: number, seconds: number, pose: Pose]
/** Poses with a start and a length. Between them the camera stands, with a slow breath. */
function path(keys: Key[]) { return (t: number): Pose => { let p = keys[0]![2]; for (const [at, s, q] of keys.slice(1)) { const u = go(t, at, s); if (u <= 0) break; const m = (a: number, b: number) => a + (b - a) * u; p = { eye: p.eye.map((v, i) => m(v, q.eye[i]!)) as Pose['eye'], target: p.target.map((v, i) => m(v, q.target[i]!)) as Pose['target'], lens: m(p.lens, q.lens), center: [m(p.center?.[0] ?? 0, q.center?.[0] ?? 0), m(p.center?.[1] ?? 0, q.center?.[1] ?? 0)] } } return p } }
const path2 = (keys: [number, number][]) => (t: number): number => { let v = keys[0]![1]; for (const [at, to] of keys.slice(1)) v += (to - v) * go(t, at, 1.6); return v }
const near = (p: Pose, k: number): Pose => ({ ...p, eye: p.eye.map((v, i) => v + (p.target[i]! - v) * k) as Pose['eye'] })

// ── The small shaft: the camera goes over it, down, and near ────────────────
const REST: WellView = { x: -20, y: -10, near: 0.93, turn: -0.08, tilt: 0.18, lens: 2000 }, REST3: WellView = { x: -20, y: -10, near: 0.95, turn: 0.08, tilt: 0.16, lens: 2000 }
const ROUTE: [t: number, seconds: number, Partial<WellView>][] = [
    [cue('look 0') - 0.4, 0.1, { tilt: 0.60, turn: 0.14, near: 1.10, x: 60, y: 40 }], [cue('look 0') + 0.1, 2.6, { tilt: 0.26, turn: -0.12, near: 0.95 }], [cue('look 1') - 0.2, 1.4, { tilt: 0.70, turn: 0.10, near: 0.97, x: -30 }], [cue('look 1 Six') - 0.3, 1.5, { tilt: 0.34, turn: -0.12 }], [cue('look 1 What') - 0.3, 1.6, { tilt: 0.20, turn: 0.18, x: -220, y: 0, near: 1.20 }],
    [S.make - 0.5, 1.2, { x: 380, y: -20, near: 1.40, tilt: 0.08, turn: -0.10 }], [S.cast - 0.2, 1.4, { x: 420, y: -10, near: 1.46, tilt: 0.06, turn: 0.10 }], [S.into - 0.1, 1.3, { tilt: 0.26, turn: -0.06 }], [S.turn - 0.1, 1.5, { tilt: 0.12, turn: 0.10, x: 0, near: 1.0 }], [S.behind - 0.2, 1.6, { tilt: 0.30, turn: -0.08 }], [S.back, 1.4, { tilt: 0.20, turn: 0.06 }],
    [S.q - 0.5, 1.1, { x: 40, y: -10, near: 1.08, tilt: 0.46, turn: 0.10 }], [S.ask - 0.3, 1.4, { tilt: 0.28, turn: -0.10 }], [S.cmp - 0.1, 2.6, { tilt: 0.42, turn: 0.12, x: 0, near: 1.0 }], [S.rab - 0.4, 0.9, { x: 50, y: -110, near: 1.66, tilt: 0.30, turn: -0.14 }], [S.home - 0.2, 1.6, { x: 10, y: -20, near: 1.16, tilt: 0.44, turn: 0.16 }], [cue('look 6 This query') - 0.6, 1.3, { tilt: 0.26, turn: -0.04 }],
    [S.end, 1.0, { tilt: 0.36, turn: 0.10 }], [S.others - 0.3, 1.6, { tilt: 0.72, turn: -0.10, x: 10 }], [S.lead - 0.2, 1.4, { tilt: 0.28, turn: 0.10, x: 30 }], [cue('look 8') - 0.2, 1.3, { tilt: 0.22, turn: -0.06 }], [S.keys - 0.2, 1.8, { tilt: 0.40, turn: 0.10 }], [cue('keep 0') - 0.3, 1.2, { tilt: 0.86, turn: 0.18, near: 1.0 }], [cue('keep 0 each') - 0.5, 1.8, { tilt: 0.26, turn: -0.10 }],
    [K.none - 0.3, 0.8, { tilt: 0.60, turn: -0.16, near: 1.0 }], [K.said[1]! - 0.5, 1.5, { tilt: 0.46, turn: 0.10, near: 0.98 }], [K.lost - 0.7, 0.7, { tilt: 0.98, turn: 0.0, near: 0.93, y: -30, x: -5 }], [K.thirty - 0.4, 1.2, { x: 180, near: 1.15, tilt: 0.14, turn: -0.18 }], [K.four - 0.3, 1.0, {}], [K.keeps - 0.3, 1.2, { tilt: 0.44, turn: 0.12 }], [K.name + 0.6, 1.3, { tilt: 0.14, turn: -0.06, x: 0, near: 1.0 }], [K.now - 0.2, 1.0, { tilt: 0.30, turn: 0.06 }], [K.one[1]! - 0.8, 0.9, { x: -10, y: 0, near: 0.97, tilt: 0.38, turn: 0.10 }], [K.nine - 0.2, 1.2, {}], [K.same - 0.3, 1.4, { x: -60, tilt: 0.24, turn: 0.10 }],
    [K.fall - 0.3, 1.2, { x: 40, y: 60, near: 1.22, tilt: 0.16, turn: -0.36 }], [K.key - 0.3, 1.2, { x: 60, y: 70, near: 1.24, tilt: 0.44, turn: -0.12 }], [cue('keep 6') - 0.80, 0.80, { x: -210, y: -500, near: 3.6, tilt: 2.6, turn: 0.0 }],
    [cue('keep 7') - 0.36, 0.02, { tilt: 0.96, turn: 0.22, near: 1.15, x: 60 }], [cue('keep 7') - 0.2, 2.4, { tilt: 0.28, turn: -0.10, near: 1.16, x: 110 }], [cue('keep 8') - 0.1, 1.6, { tilt: 0.30, turn: 0.16, near: 1.10, x: -120 }], [cue('keep 8 A test') - 0.3, 1.8, { tilt: 0.52, turn: -0.06, x: -60, near: 1.0 }], [cue('keep 9') - 0.3, 1.4, { tilt: 0.22, turn: -0.06 }], [FROST - 0.3, 1.0, { x: 0, y: -30, near: 1.0, tilt: 0.42, turn: 0.12 }], [FOXIN + 0.5, 1.2, { tilt: 0.26, turn: -0.08 }], [cue('keep 10 fox') + 0.3, 2.6, { tilt: 0.40, turn: 0.06 }], [cue('keep 11') - 0.7, 0.8, { tilt: 0.20, turn: -0.12 }],
    [CUTS.ninety, 1e-4, { tilt: 0.50, turn: 0.12, near: 0.98, x: -20, y: 0 }], [cue('keep 12') - 0.2, 1.9, { tilt: 0.28, turn: -0.04, near: 0.95, x: -10 }], [cue('keep 12 always') - 0.3, 2.2, { tilt: 0.36, turn: 0.05, near: 0.95, x: -10 }], [CUTS.only, 1e-4, { tilt: 0.60, turn: 0.18, near: 1.10, x: 20 }], [cue('keep 13') - 0.2, 1.5, { tilt: 0.34, turn: -0.10, near: 1.06, x: 10, y: -30 }], [ONLY.go - 0.2, 1.3, { tilt: 0.26, turn: 0.08 }], [ONLY.take - 0.4, 1.8, { tilt: 0.40, turn: -0.06, near: 1.0 }],
    [cue('cost 3') - 0.4, 0.02, { tilt: 0.80, turn: 0.18, near: 1.0 }], [cue('cost 3') - 0.1, 2.0, { tilt: 0.30, turn: -0.08, near: 1.0 }], [POUR.from - 0.3, 1.6, { tilt: 0.46, turn: 0.12, near: 1.0, x: 10 }], [SAME - 0.3, 2.0, { tilt: 0.26, turn: -0.08, near: 1.12, x: 60, y: 40 }],
]
const ROUTE3: [t: number, seconds: number, Partial<WellView>][] = [
    [cue('again 0') - 0.2, 0.1, { tilt: 0.40, turn: -0.34 }], [D_.makes - 0.5, 4.2, { tilt: 0.30, turn: 0.20 }], [D_.never - 0.4, 1.0, { x: -50, y: 0, near: 1.0, tilt: 0.14, turn: 0.10 }], [D_.never + 1.6, 1.1, { tilt: 0.24, turn: -0.06 }], [cue('again 1') - 0.2, 1.2, { tilt: 0.34, turn: 0.10 }], [on('again.zero') - 0.3, 1.5, { tilt: 0.16, turn: -0.06 }], [cue('again 2') - 0.2, 1.3, { tilt: 0.26, turn: 0.08 }], [D_.now - 0.6, 1.0, { tilt: 0.36, turn: 0.04, near: 0.95, x: -20, y: 0 }],
    [cue('again 3') - 0.3, 1.2, {}], [D_.fox - 0.4, 1.0, { tilt: 0.30, turn: -0.10 }], [D_.from - 0.3, 0.7, { tilt: 0.56, turn: 0.06, y: 10 }], [D_.make + 0.6, 1.4, { tilt: 0.20, turn: -0.04 }], [cue('again 8') - 0.4, 0.02, { tilt: 0.50, turn: 0.12 }], [cue('again 8') - 0.1, 2.0, { tilt: 0.18, turn: -0.06 }],
]
const roam = (rest: WellView, route: typeof ROUTE) => (t: number): WellView => { let f = rest; for (const [at, s, to] of route) { const u = go(t, at, s); if (u <= 0) break; const q = { ...rest, ...to }, m = (k: keyof WellView) => f[k] + (q[k] - f[k]) * u; f = { x: m('x'), y: m('y'), near: m('near'), turn: m('turn'), tilt: m('tilt'), lens: m('lens') } } return f }
// ── Three cameras that are in no other scene: in the shaft, over it, and at the glass ──
type V3 = [number, number, number]
const RIM_ = 4.27, KEEP0 = cue('keep 0') - 0.4
type Take = [from: number, to: number, pose: (u: number, t: number) => Free]
const v3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], RW = 22.4, slow = (u: number) => 1 - (1 - clamp(u)) ** 2.4
/** On the disc, looking up: the rings are hoops over us, and the sky is round. */
const upFrom = (cx: number, z: number, rise: number, a0: number, a1: number): Take[2] => (u) => { const e = slow(u), a = a0 + (a1 - a0) * e, eye: V3 = [cx + 0.35 * Math.sin(a * 2), RW + 0.35 * Math.cos(a * 2), z + rise * e]; return { eye, target: [eye[0] + 1.3 * Math.sin(a), eye[1] + 1.3 * Math.cos(a), eye[2] + 10], lens: 600, center: [-330, 10], focus: 3.2, aperture: 0.012, full: true } }
/** Straight down from the grass: the rings are circles in each other. */
const downFrom = (cx: number, h0: number, h1: number, a0: number, a1: number): Take[2] => (u) => { const e = slow(u), a = a0 + (a1 - a0) * e, eye: V3 = [cx - 0.5 * Math.sin(a), RW - 0.5 * Math.cos(a), h0 + (h1 - h0) * e]; return { eye, target: [eye[0] + 0.7 * Math.sin(a), eye[1] + 0.7 * Math.cos(a), eye[2] - 10], lens: 1080, center: [-410, 20], focus: h1 - 2.5, aperture: 0.03, full: true } }
/** At the glass. */
const beside = (a: V3, b: V3, ta: V3, tb: V3, lens: number, center: [number, number], focus: number): Take[2] => (u) => { const e = slow(u); return { eye: v3(a, b, e), target: v3(ta, tb, e), lens, center, focus, aperture: 0.045 } }
const SC = SMALL[0], XC = SIX[0], FOOT_ = Z(5) - 0.22
const TAKES: Take[] = [
    [cue('look 1 The#1') - 0.55, cue('look 1 Six') - 0.1, beside([SC - 2.4, RW - 8.4, Z(5) + 0.2], [SC + 1.6, RW - 7.6, Z(1) + 0.8], [SC - 0.1, RW - 2.6, Z(4)], [SC, RW - 2.6, Z(2)], 1330, [-340, 20], 5.2)],
    [cue('look 3') + 0.3, cue('look 4') - 0.3, beside([SC + 3.4, RW - 8.4, Z(2) + 0.9], [SC - 1.2, RW - 7.2, Z(3) + 0.25], [SC + 0.3, RW - 2.9, Z(3)], [SC, RW - 2.9, Z(3) - 0.1], 1480, [-340, 20], 4.9)],
    [S.q - 0.5, S.ask - 0.35, beside([SC + 2.9, RW - 7.9, Z(5) + 1.4], [SC + 0.1, RW - 6.9, Z(5) + 0.4], [SC, RW - 2.9, Z(5) - 0.05], [SC - 0.1, RW - 2.6, Z(5)], 1180, [-420, 60], 4.6)],
    [S.cmp - 0.45, PASS(0) + 1.1, upFrom(SC, FOOT_, 0.12, -0.5, 0.7)], [S.keys - 0.4, KEEP0, upFrom(SC, FOOT_, 0.7, 2.2, 3.0)],
    [cue('keep 7') - 0.5, TURN, downFrom(SC, RIM_ + 11, RIM_ + 7.6, -0.5, 0.25)], [CLOSEUP.from, FROST + 0.4, beside([SC - 3.8, RW - 9.4, Z(0) + 1.4], [SC - 2.3, RW - 8.2, Z(3) + 0.6], [SC, RW - 2.4, Z(2)], [SC + 0.1, RW - 2.2, Z(3)], 1330, [-230, 60], 6.0)],
    [FROST + 0.4, CLOSEUP.to, beside([SC + 3.2, RW - 7.8, Z(3) + 1.5], [SC + 1.6, RW - 7.0, Z(3) + 0.7], [SC + 0.4, RW - 1.8, Z(3)], [SC + 0.2, RW - 1.8, Z(3) - 0.1], 1330, [-340, 30], 5.1)],
    [cue('keep 13') - 0.32, ONLY.in + 1.7, beside([SC - 1.8, RW - 7.4, Z(3) + 1.2], [SC + 0.6, RW - 7.0, Z(3) + 0.5], [SC + 0.3, RW - 2, Z(3)], [SC + 0.2, RW - 2, Z(3) - 0.1], 1330, [-320, 70], 4.8)],
]
/** Straight at the glass: one reads the digits of all six rings. */
const straight = (from: number, to: number, x0: number, x1: number): Take => [from, to, (u) => { const x = XC + x0 + (x1 - x0) * u; return { eye: [x, RW - SIX[1] - 2200 / DIGITS.per, zmid + 0.10], target: [XC + (x - XC) * 0.9, RW, zmid + 0.10], lens: 2200, center: [DIGITS.x, DIGITS.y + 18], focus: 2200 / DIGITS.per, aperture: 0.03 } }]
/** A quarter of the way around the rings. */
const around: Take[2] = (u) => { const e = u * u * (3 - 2 * u), a = 1.08 - 1.52 * e, d = 14.4; return { eye: [XC + d * Math.sin(a), RW - d * Math.cos(a), zmid + 2.4 - 1.0 * e], target: [XC, RW - 0.6, zmid], lens: 2050, center: [0, 30], focus: d - 2.9, aperture: 0.05 } }
const TAKES3: Take[] = [
    [cue('again 0') - 0.12, cue('again 0 A key') - 0.2, around], straight(DIGITS.her.from, DIGITS.her.to, 0.5, 0.1), straight(DIGITS.anna.from, DIGITS.anna.to, -0.3, 0.1), [DIGITS.until, D_.make + 1.7, downFrom(XC, RIM_ + 8.6, RIM_ + 9.8, 0.3, -0.3)],
]
const shot = (takes: readonly Take[]) => { const list = takes.map(([a, b, pose]): Take => [cutTime(a), cutTime(b), pose]); return (t: number): Free | null => { const k = list.find(([a, b]) => t >= a && t < b); return k ? k[2]((t - k[0]) / (k[1] - k[0]), t) : null } }
const inNinety = (t: number): boolean => t > CUTS.ninety && t < CUTS.only
const freeSmall = shot(TAKES), freeChange = shot(TAKES3), LETTERS = /^(look|keep|again)\.|^ok\d/
const smallView = roam(REST, ROUTE), changeView = roam(REST3, ROUTE3), shardsA = smallPieces((t) => freeSmall(t)?.eye ?? wellCamera(smallView)(t).eye), shardsB = changePieces((t) => freeChange(t)?.eye ?? wellCamera(changeView)(t).eye)
const NOTABLE = /^model$|^scan/
// ── The first picture, the riddle, and the last one ─────────────────────────
const A: Pose = { eye: [-1.5, -10.0, 6.4], target: [0.5, 3.5, 0.2], lens: 1480 }, WORD: Pose = { eye: [-2.9, 0.6, 2.6], target: [-2.6, 4.6, 0.2], lens: 1900 }
const cutTo = WAYS[1]!, BACK = WAYS[AT.riddle]!.half, OUT = WAYS[AT.last]!.half
const firstCamera = path([[0, 0, A], [cue('hook 0 AI') - 0.2, 2.2, B], [cue('hook 0 chapter') + 1.2, 16, near(B, 0.06)], [cutTo.at - 0.1, 0.62, WORD]]), riddleCamera = path([[0, 0, { eye: [1.5, -19, 13], target: [6.5, 8, 0], lens: 1500 }], [BACK - 0.2, 1.9, B], [BACK + 1.8, 5, near(B, 0.03)]])
const lastCamera = path([[0, 0, { eye: [-1.5, -16, 14], target: [2, 6, 0], lens: 1450 }], [OUT - 0.35, 1.7, A], [OUT + 1.3, 9, near(A, 0.05)]])
const FIRST: MouthState = { fill: 1, sweep: -1, gone: 0, gold: 0, plug: 1.8, oneRing: 0, plugOn: 0.5 }
// ── The shaft ───────────────────────────────────────────────────────────────
const T = { fall: cue('hook 4 memory') - 0.5, light: FILLS, plan: cue('hook 5') - 0.1 }
/** At the first question the model works. */
const mouthState = (t: number): MouthState => ({ fill: t > T.light + 1.4 ? 1 : 0, sweep: t < T.light ? -1 : (t - T.light) / 1.25, gone: 0, gold: 0, plug: 1.8 + 700 * go(t, T.fall - 0.8, 3.0) ** 1.6, plugOn: 0.5 + 0.5 * go(t, T.light - 0.3, 0.5) + 1.2 * go(t, ASK.on[0]! - 0.1, 0.3) * (1 - go(t, ASK.on[1]! - 0.4, 0.6)), oneRing: 0, closing: Math.max(0, t - CLOSE), spin: 0.6 + 0.4 * go(t, ASK.on[0]!, 0.3) })
/** The plan: the shaft goes to the left, and the questions are beside it. */
const PLAN: Pose = { eye: [-2, -15, 62], target: [0, 1, 0], lens: 900, center: [-545, 20] }
// ── The answer: the three waits beside the shaft ────────────────────────────
const pathCamera = path([[0, 0, { eye: [6, -26, 40], target: [0, 2, 0], lens: 1100, center: [-300, 20] }], [WAYS[AT.kept]!.half - 0.4, 1.9, PLAN], [cue('recap 0 made'), 13, near(PLAN, 0.032)]])
/** All rings are made. Then all of them are kept, and one falls in. Then the beginning changes: from the rim down all are dark, and are made again. */
const pathState = (t: number): MouthState => { const u = clamp((t - REC.change - 0.1) / 1.5); return { fill: t > REC.made + 2.3 ? 1 : 0, sweep: t < REC.made ? -1 : (t - REC.made) / 2.0, gone: t < REC.change + 0.1 ? 0 : 0.01 + Math.exp(Math.log(2741) * u) - 1, gold: clamp((t - REC.again) / 2.0), plug: 700, plugOn: 0.5 + 0.6 * go(t, REC.made - 0.3, 0.4) * (1 - go(t, REC.made + 2.4, 0.6)) + 0.6 * go(t, REC.again - 0.2, 0.4), oneRing: 0, spin: 1 } }
// ── The night: the page, the needle of light, the users, 250 shafts ─────────
const fieldCamera = path([[0, 0, { eye: [-6.2, -10.2, 4.6], target: [-2.2, -3.2, 0.2], lens: 1300, center: [-400, 50] }], [cue('cost 0') - 0.4, 6.4, { eye: [-3.6, -8.0, 1.35], target: [-2.2, -3.0, 0.45], lens: 1350, center: [-400, 60] }], [L.near, 3.2, { eye: [-3.4, -3.4, 2.5], target: [-2.0, 3.0, 0.7], lens: 1150, center: [-380, 0] }], [L.wide, 3.4, { eye: [-1.5, 15, 1.9], target: [-2.1, 24, 0.75], lens: 1050, center: [-400, -40] }], [L.needle - 0.75, 1.9, { eye: [-0.4, -13.2, 2.3], target: [-1.0, 0, 2.9], lens: 1000, center: [-420, -10] }], [L.users - 0.4, 2.0, { eye: [2.4, -13.6, 3.6], target: [2.2, 0, 1.0], lens: 1150, center: [0, 60] }], [L.most - 0.5, 2.6, { eye: [3.5, -19.5, 5.6], target: [1.5, 30, 2.2], lens: 900, center: [0, 110] }], [L.fit - 0.6, 7, { eye: [9, -13.5, 3.4], target: [3.5, 30, 2.4], lens: 900, center: [0, 110] }]])
const fieldFocus = path2([[0, 8], [L.near, 7], [L.wide, 7], [L.needle - 0.75, 9], [L.users - 0.4, 12], [L.most - 0.5, 22]])
const fieldState = (t: number) => ({ pages: [go(t, cue('cost 0') - 0.3, 0.6), go(t, L.users + 0.15, 0.4), go(t, L.users + 0.5, 0.4), go(t, L.fit - 0.2, 0.5)] as [number, number, number, number], strip: 287 * clamp((t - L.sheet - 0.2) / 4.4) ** 1.7, stripOn: go(t, L.sheet + 0.05, 0.3) * (1 - go(t, L.needle - 0.2, 0.7)), chip: go(t, L.most - 0.3, 1.2), opened: 0.9 * go(t, L.near + 0.4, 0.8) + 2 * go(t, L.own - 0.4, 0.8) + 250 * clamp((t - L.most + 0.3) / 1.1), needle: 13 * go(t, L.needle + 0.2, 1.5), needleOn: 1 - 0.93 * go(t, L.users, 1.2) })
const fieldCount = (t: number) => wells(t) * 1.006 + go(t, L.near + 0.6, 1.2) * (t < L.needle + 0.3 ? 1 : 0)

const HIDE = /^(s|sh|big|rg)\.|^(page|page2|watch|line0|line1|rule|rulea|model|in$|chip|all$|rings|f\d|fpage|wait$|wait\.)/
const wide = (s: string, size: number) => textWidth(s, size, { font: 'sans', weight: 700 })
export function solid(s: Stage, name: string, from: number, to: number): void {
    const hidden = tabletop(s, { ...table, view: 'flat', from, to: to + 0.1 })
    s.remove(hidden.node)
    for (const [k, seg] of SEGMENTS.entries()) {
        const a = Math.max(from, seg.from), b = Math.min(to, seg.to)
        if (b <= a + 0.02) continue
        const base = { name: `${name}-${seg.host}-${k}`, table: hidden, from: a, to: b, wide }
        const zoom = (t: number, p: Pose): Pose => ({ ...p, lens: p.lens * hidden.state(t).view.zoom })
        const shown = (of: string) => !HIDE.test(of), blind = blindCamera(WAYS[AT.blind]!.half)
        const node: Node = seg.host === 'paper' ? wall({ ...base, paper: true, at: () => ({}), next: () => ({}), place: () => 0, keep: (of) => of !== 'page', fx, extra, air: paperAir })
            : seg.host === 'mouth' && seg.i === AT.kept ? mouth({ ...base, rest: PLAN, camera: pathCamera, sun: [0.34, -0.10, 0.94], state: pathState, keep: shown, air: pathAir })
            : seg.host === 'mouth' ? mouth({ ...base, rest: (t) => (t < T.plan + 0.2 ? M : PLAN), camera: (t) => zoom(t, path([[0, 0, { eye: [-8, -58, 20], target: [0, 4, -4], lens: 1500, center: [0, -40] }], [seg.from - 0.35, 1.9, M], [T.light - 0.2, 4.0, near(M, 0.025)], [T.plan, 1.9, PLAN]])(t)), sun: [0.34, -0.10, 0.94], state: mouthState, keep: shown, air: mouthAir, fly: mouthWords, extra: mouthExtra })
            : seg.host === 'inside' ? (seg.i === AT.fall ? inside({ ...base, camera: fallCamera, state: fallState, keep: shown, air: [dust(fallCamera), ...fallAir] }) : inside({ ...base, camera: blind, state: blindState, keep: shown, air: [dust(blind), ...blindAir], extra: blindExtra }))
            : seg.host === 'well3' ? well({ ...base, view: changeView, size: () => SIX, rings: changeRings, model: changeModel, band: changeBand, pieces: shardsB, air: changeAir, extra: changeExtra, free: freeChange, front: readable, digits: changeDigits, names: NAMES3, keep: (of, t) => (freeChange(t) ? LETTERS.test(of) : of === 'modelname' || shown(of) && !NOTABLE.test(of)) })
            : seg.host === 'well' ? well({ ...base, view: smallView, size: (t) => (inNinety(t) ? [SMALL[0], 2.80, 2.12, 0.46] : SMALL), over: inNinety, rings: smallRings, model: smallModel, band: smallBand, pieces: shardsA, air: smallAir, extra: wellExtra, fx: wellFx, tags: TAGS, names: NAMES, fly: KV, free: freeSmall, keep: (of, t) => (freeSmall(t) ? LETTERS.test(of) : of === 'modelname' || /^s\dt$/.test(of) || shown(of) && !NOTABLE.test(of)) })
            : seg.host === 'field' ? field({ ...base, camera: fieldCamera, focus: fieldFocus, count: fieldCount, state: fieldState, keep: shown, air: fieldAir })
            : first({ ...base, rest: seg.i === AT.last ? lastCamera : B, ...(seg.i === AT.last ? { small: () => 1 } : {}), camera: seg.i === 0 ? (t) => ({ ...firstCamera(t), focus: t < 3 ? [0, 0.9, 0.3] : [4, 2, 0.6], aperture: 0.075 }) : (t) => { const p = seg.i === AT.riddle ? riddleCamera(t) : lastCamera(t); return { ...p, focus: p.target, aperture: 0.03 } }, race: (t) => (seg.i === 0 ? racing(t) : 0), second: seg.i === AT.last ? (t) => Math.floor(Math.min(t, R.stop) - R.stop) / 60 : tick, state: (t) => (seg.i === 0 ? { ...FIRST, plugOn: 0.25 + 0.75 * go(t, cue('hook 1 comes after') - 0.2, 0.4), spin: go(t, cue('hook 1 comes after') - 0.2, 0.3) * (1 - go(t, cue('hook 1 watch') + 0.6, 0.5)) } : seg.i === AT.riddle ? { ...FIRST, plugOn: 0.3 } : { ...FIRST, plug: 1.8 + 420 * (1 - go(t, OUT - 0.3, 1.5)), plugOn: 0.4 }), keep: (of, t) => (of === 'again' || shown(of)) && (seg.i !== AT.last || t > OUT + 0.5), air: seg.i === 0 ? firstAir() : lastAir, fx: firstFx, ...(seg.i === 0 ? { fly: firstWords() } : {}) })
        if (a <= from + 0.001) s.add(node)
        else s.at(a, () => s.add(node))
        if (b < to - 0.001) s.at(b, () => s.remove(node))
    }
}

// ── The strip: the three questions. They come from the turf with their lights, and stay as letters on glass at the rim ──
export function strip(): Node {
    const { strip: o } = table, parts = o!.parts as string[], size = 44, pad = 22, lamp = 42, room = 14, w = parts.map((p) => wide(p, size) + pad + lamp), all = w.reduce((a, b) => a + b, 0) + room * (parts.length - 1), fly = ASK.fly, Y = -504
    const label = parts.map((p) => ({ dark: text(p, { size, font: 'sans', weight: 700, color: '#a9bcbe', anchor: 'center', align: 'center' }), lit: text(p, { size, font: 'sans', weight: 700, color: '#ffe2a0', anchor: 'center', align: 'center' }), big: text(p, { size: 72, font: 'sans', weight: 700, color: '#f3efe4', anchor: 'center', align: 'center' }) }))
    const glow = (x: number, y: number, r: number, color: string, a: number): Node[] => [[3.0, 0.10], [2.2, 0.16], [1.6, 0.26], [1, 1]].map(([k, q]) => circle(r * k!, { fill: color, stroke: null }).at(x, y).opacity(a * q!))
    return dynamic((t) => {
        const a = Math.min(1 - go(t, o!.off!, 0.4), clamp((t - fly + 0.06) / 0.1))
        if (a < 0.01) return []
        const now = o!.now!(t), cur = (Array.isArray(now) ? now[0] : now) ?? -1, out: Node[] = [rect(all + 30, 64, { radius: 18, fill: '#081114', stroke: null }).at(0, Y).opacity(a * 0.72 * go(t, fly + 0.8, 0.4))]
        let x = -all / 2
        parts.forEach((p, i) => {
            const u = go(t, fly + i * 0.14, 1.1), bend = Math.sin(Math.PI * u) * (40 - 40 * i), on_ = cur === i, cx = x + w[i]! / 2, bw = wide(p, 72), m = (p_: number, q: number) => p_ + (q - p_) * u, k = m(72 / size, 1), tx = m(ASK.x + bw / 2, cx + lamp / 2 - 4) + bend, py = m(ASK.y[i]!, Y), lx = m(ASK.x - 70, cx - w[i]! / 2 + 24) + bend, plate = clamp((u - 0.45) / 0.45)
            if (plate > 0.01 && on_) out.push(rect(w[i]! * k, 56 * k, { radius: 15, fill: '#3a2a08', stroke: null }).at(tx - (lamp / 2 - 4) * k, py).opacity(a * plate * 0.75), rect((w[i]! - 24) * k, 4, { radius: 2, fill: '#ffcf6a', stroke: null }).at(tx - (lamp / 2 - 4) * k, py + 28 * k).opacity(a * plate))
            if (plate < 0.99) out.push(label[i]!.big.clone().scale(k * size / 72).at(tx, py).opacity(a * (1 - plate)))
            if (plate > 0.01) out.push(label[i]![on_ ? 'lit' : 'dark'].clone().scale(k).at(tx, py).opacity(a * plate))
            // Its light comes along.
            out.push(...(u < 0.999 || on_ ? glow(lx, py, m(24, 8), u > 0.9 && on_ ? '#f08c00' : '#ffb52e', a) : [circle(7, { fill: cur > i || cur < 0 ? '#d3a24c' : '#8b938f', stroke: null }).at(lx, py).opacity(a)]))
            x += w[i]! + room
        })
        return out
    })
}
