// Two tests: the beam from comedian to Robin is cut on all floors, opened on one, on six; then the feed-forward network is switched off.
import { assertEqual, cameraPath, type CameraPose } from 'vizmatic/stage'
import { CUT_SIGNS, RUN_WEIGHTS, SIGNS, SIX_FLOORS, TRIED, WEIGHTS } from './data'
import type { Spark } from './fx'
import { cap, EVE, GOLD, go, lerp, on, span, times, words, type Over } from './kit'
import { AT, cue as c } from './times'
import { BLOCK_Y, colX, paneZ, slabZ, world, type Beam, type Panel, type Sign } from './world'

const two = c('cut 0 two'), tried0 = c('cut 0 tried'), show0 = c('cut 0 show'), cut1 = c('cut 1 cut'), stays = c('cut 1 stays'), what = c('cut 2 What'), hood3 = c('cut 3 Hood'), any4 = c('cut 4 any'), will4 = c('cut 4 Williams'), back5 = c('cut 5 Back'), all5 = c('cut 5 twelve'), open5 = c('cut 5 Open'), hood5 = c('cut 5 Hood'), six6 = c('cut 6 Restore'), will6 = c('cut 6 Williams'), att6 = c('cut 7 attention'), layer6 = c('cut 7 layer'), after8 = c('cut 7 layer#2'), beams8 = c('cut 8 beams'), back7 = beams8 - 0.3, off7 = c('cut 8 switch'), gue8 = c('cut 9 we') - 0.12, here9 = c('cut 10 So')
const FALL = 0.55, bladeZ = (t: number, at: number) => lerp(33, 0.2, Math.min(1, Math.max(0, (t - at) / FALL)) ** 1.6), breakAt = (l: number, at: number) => at + FALL * ((33 - paneZ(l) - 0.8) / 32.8) ** (1 / 1.6)
/** The three other words: when the blade falls before each. */
const TRY = [any4 - 0.15, any4 + 0.42, any4 + 0.99], LIFT1 = c('cut 4') + 0.05, CLAP = all5 + 0.1, OPEN = open5 + 0.1, JUMP = c('cut 5 one') + 0.05, RIDEN = 0.9, PICK = six6 - 0.1, CLICK = will6 - 0.05
const SIXES = Array.from({ length: 64 }, (_, n) => { const p: boolean[] = Array(12).fill(false); let s = n * 7919 + 13; for (let k = 0; k < 6;) { s = (s * 1103515245 + 12345) & 0x7fffffff; const i = (s >> 8) % 12; if (!p[i]) { p[i] = true; k++ } } return p })
assertEqual(SIXES[40]!.map((v, i) => (v ? i + 1 : 0)).filter(Boolean), SIX_FLOORS, 'the six floors of the run')
const oneOf = (t: number) => (t < JUMP ? 1 : Math.min(12, 1 + Math.floor(12 * rideUp(t) + 0.15)))
/** The ride up along the doors, from floor 1 to floor 12. */
const rideUp = (t: number) => go(t, JUMP, RIDEN)
const doorOpen = (t: number, l: number): number => {
    if (t > att6 - 0.2) return go(t, att6 - 0.2 + l * 0.02, 0.3)
    if (t > PICK) return (t > CLICK ? SIXES[40]! : SIXES[Math.min(39, Math.floor(span(t, PICK, CLICK) ** 1.5 * 15) * 2)]!)[l - 1] ? 1 : 0
    return t > OPEN && oneOf(t) === l ? (t < JUMP ? go(t, OPEN, 0.35) : 1) : 0
}
const WALLS = c('cut 8 We') - 0.25, offAt = (l: number) => off7 + 0.45 + (l - 1) * 0.235, runAt = (l: number) => here9 + 0.1 + l * 0.085
/** The moments of the tests, for their sound. */
export const TEST_TIMES = { cut: cut1, stays, breaks: Array.from({ length: 12 }, (_, i) => breakAt(i + 1, cut1 - 0.02)), tries: TRY, clap: CLAP, open: OPEN, jump: JUMP, pick: PICK, click: CLICK, off: Array.from({ length: 12 }, (_, i) => offAt(i + 1)), run: Array.from({ length: 12 }, (_, i) => runAt(i + 1)) }
/** Which run is shown: 0 the normal one, and then as in RUNS (without comedian, without the feed-forward network, only floor 12 open, six open, without each other word). */
const runOf = (t: number): number => {
    if (t > off7 - 0.05 && t < runAt(1) - 0.2) return 2
    if (t > att6 - 0.2) return 0
    if (t > CLICK) return 4
    if (t > JUMP + RIDEN - 0.15 && t < PICK) return 3
    if (t > CLAP || (t > cut1 + 0.5 && t < c('cut 4') - 0.1)) return 1
    for (const [i, x] of TRY.entries()) if (t > x + 0.2 && t < (TRY[i + 1] ?? c('cut 5')) + 0.0) return 5 + i
    return 0
}
const web = (t: number, k: number, l: number): readonly [number, number, number, number] => {
    if (k === 4) return [0, 0, 0, 0]
    const run = runOf(t), v = run ? RUN_WEIGHTS[run - 1]![l - 1]![k]! : WEIGHTS[l - 1]![k]!, was = WEIGHTS[l - 1]![k]!
    if (k !== 3) { const a = Math.max(0.10 * go(t, cut1 - 1.5, 0.5), 0.55 * go(t, stays - 0.1 + l * 0.02, 0.3) - 0.3 * go(t, what, 0.6), 0.4 * go(t, back7, 0.5)), up = t > runAt(l) - 0.15 ? 0.9 * Math.exp(-Math.max(0, t - runAt(l)) * 1.2) : 0, tried = TRY.findIndex((x, i) => t > x + 0.2 && t < (TRY[i + 1] ?? back5 + 0.2) - 0.1); return [tried === k ? was : v, t > any4 - 0.4 && t < back7 ? (t < back5 ? 0.42 : 0.16) : Math.max(a, up) * (t > back7 && t < here9 ? 1.4 : 1), 1, tried === k ? 1 : 0] }
    if (t < c('cut 4')) return [was, go(t, cut1 - 1.2 + l * 0.03, 0.4) * (t > hood3 ? 0.8 : 1), 1, t > breakAt(l, cut1 - 0.02) ? 1 : 0]
    if (t < CLAP) return [Math.max(v, 0.02), 0.9, 1, 1 - go(t, LIFT1 + 0.2, 0.4)]
    if (t < att6 - 0.2) { const o = doorOpen(t, l); return [o > 0.5 && v > 0 ? v : was, t < CLAP + 0.05 ? 1 : 1.05, 1, 1 - o] }
    return [v, 1.15, 1, 1 - doorOpen(t, l)]
}
/** The sign at the top of the tower: larger for the answers, and in the view of the whole tower. */
const whole = (t: number) => Math.min(go(t, hood3 + 0.5, 1.0), 1 - go(t, c('cut 4') - 0.05, 0.5)), answer = (t: number) => Math.max(Math.min(go(t, c('cut 4') - 0.05, 0.5), 1 - go(t, back5, 0.3)), Math.min(go(t, JUMP + RIDEN - 0.6, 0.4), 1 - go(t, PICK, 0.3)), Math.min(go(t, CLICK - 0.5, 0.4), 1 - go(t, att6 - 0.3, 0.3)))
const big = (t: number) => 1 + 1.5 * whole(t) + 0.6 * answer(t), TOPZ = paneZ(12) + 0.1, topZ = (t: number) => TOPZ + 0.75 * whole(t) - 0.85 * answer(t), topX = (t: number) => 6.55 + 2.2 * big(t)
/** When the sign at the top is in the frame, as a whole. */
const INFRAME = (): readonly (readonly [number, number])[] => [[what - 0.1, c('cut 5') - 0.1], [JUMP + RIDEN + 0.0, PICK - 0.05], [CLICK - 0.05, att6 - 0.35], [after8 + 1.1, c('cut 8') + 0.25], [c('cut 9') + 0.1, here9 + 0.05], [runAt(12) + 0.15, AT.token - 0.75]]
const inFrame = (t: number) => Math.max(0, ...INFRAME().map(([a, b]) => on(a, b, 0.12)(t)))
const topBoard = (lit: (t: number) => number, frame: readonly [number, number]): Sign => ({ text: '-', x: 0, z: 0, size: 0.5, tile: { w: 4.4, h: 1.35, value: (t) => 8 + 0.9 * Math.max(0, Math.min(1, lit(t))) }, show: (t) => Math.min(on(...frame)(t), inFrame(t)), scale: big, at: (t) => [topX(t), -0.95, topZ(t)] })
const topWord = (s: string, a: number, b: number, o: { amber?: boolean; size?: number } = {}): Sign => ({ text: s, x: 0, z: 0, size: o.size ?? 0.74, amber: o.amber ?? false, show: (t) => Math.min(on(a, b, 0.1)(t), inFrame(t)), flip: (t) => go(t, a, 0.3), scale: big, at: (t) => [topX(t), -1.05, topZ(t)] })
/** The answers: when each one comes, and how long its threads of light are there. */
const ANSWERS: readonly (readonly [number, number])[] = [[hood3 - 0.1, hood3 + 1.0], ...TRY.map((x, i): readonly [number, number] => [x + 0.32, (TRY[i + 1] ?? c('cut 5') - 0.1) - 0.1]), [JUMP + RIDEN + 0.15, PICK - 0.1], [CLICK + 0.1, att6 - 0.4], [gue8, here9], [runAt(12) + 0.25, AT.token - 0.6]]
/** The column of thirteen words, for the view of the whole tower. */
export const COLX = 6.9, COL = 1.28
export const columnWord = (name: string, l: number, a: number, b: number, amber: boolean): Sign => ({ ...words(name, COLX, paneZ(l), -0.8, COL, a, b, { amber }), flip: (t) => go(t, a, 0.3) })
const Z = paneZ, TOPC: CameraPose = { eye: [9.0, -9.6, Z(12) + 0.5], target: [7.7, 0, Z(12) + 0.1], lens: 1350, focus: [8, -1, Z(12)], aperture: 0.012 }, ANS: CameraPose = { eye: [4.55, -14.4, Z(12) + 0.6], target: [4.55, 0, Z(12) - 0.7], lens: 1310, focus: [5, -1, Z(12)], aperture: 0.008 }, WHOLE: CameraPose = { eye: [5.2, -60, 16.6], target: [5.2, 0, 16.6], lens: 1500, focus: [8, -1, 15], aperture: 0 }
const macro = (l: number): CameraPose => ({ eye: [4.7, -2.9, Z(l) + 1.2], target: [2.95, -0.1, Z(l) + 0.72], lens: 1080, focus: [3, -0.2, Z(l) + 0.7], aperture: 0.012 })
/** Between the beams of floor 3, and one floor with its shutter, as large as the frame. */
const BETWEEN: CameraPose = { eye: [0.35, -1.02, Z(3) + 0.60], target: [4.2, -0.12, Z(3) + 0.55], lens: 700, focus: [3, -0.2, Z(3) + 0.7], aperture: 0.006 }, FV = (z: number): CameraPose => ({ eye: [0.75, -3.7, z + 1.0], target: [3.3, 0, z + 0.36], lens: 1010, focus: [3, -0.2, z + 0.6], aperture: 0.006 })
const RIDE = (z: number): CameraPose => ({ eye: [5.4, -5.2, z + 1.0], target: [2.9, 0, z + 0.4], lens: 1000, focus: [3, -0.2, z + 0.5], aperture: 0.01 }), CLIMB = (z: number): CameraPose => ({ eye: [7.4, -7.6, z + 0.8], target: [4.6, 0, z + 0.3], lens: 1050, focus: [4, -0.4, z], aperture: 0.008 })
/** All twelve floors with their beams. */
const ALL12: CameraPose = { eye: [10.4, -15.4, 4.4], target: [4.4, 0, 14.4], lens: 620, focus: [4, -1, 14], aperture: 0 }
/** From the right: the walls of the feed-forward network at Robin on four floors. */
const WALLED = (z: number): CameraPose => ({ eye: [8.7, -6.2, z + 0.5], target: [4.5, 0, z + 0.25], lens: 1000, focus: [3.5, -0.6, z], aperture: 0.004 })
/** Ours, of the 330: it rises out of the field, comes to the lens, and goes on to its place before the tower. */
const FIELD: CameraPose = { eye: [-2.6, -24.4, 2.35], target: [1.4, -8, 1.75], lens: 1080, focus: [1, -15, 0.4], aperture: 0.006 }, OUT = show0 - 0.2, NEAR = [-0.15, -21.2, 1.95] as const, HOME = [3.08, -12.4, 0.25] as const
const ours = (t: number): readonly [number, number, number, number] => { const u = go(t, OUT, 1.5), b = go(t, c('cut 1') + 0.05, 0.9), mix = (k: number) => lerp(lerp(HOME[k]!, NEAR[k]!, u), [0, BLOCK_Y - 1.2, 0.6][k]!, b) + (k === 2 ? 1.1 * Math.sin(Math.PI * u) : 0); return [mix(0), mix(1), mix(2), t < tried0 - 0.2 || t > cut1 - 0.4 ? 0 : lerp(lerp(1, 2.2, u), 0.2, b)] }
const cam = () => cameraPath([
    [AT.cut - 0.6, WHOLE], [tried0 - 0.75, { ...WHOLE, eye: [5.2, -59.4, 16.6] }], [tried0 + 0.75, { ...FIELD, eye: [-4.6, -23.2, 2.1] }], [show0 - 0.3, FIELD], [c('cut 1') + 0.15, { ...FIELD, eye: [-2.2, -23.8, 2.3] }],
    [cut1 - 0.35, BETWEEN], [breakAt(3, cut1) + 0.55, { ...BETWEEN, eye: [0.55, -1.0, Z(3) + 0.62] }], [c('cut 1 all') + 0.4, { eye: [2.9, -12.4, 4.4], target: [-0.4, 0, 10.6], lens: 800, focus: [3, -0.4, 10], aperture: 0 }], [stays - 0.25, { eye: [2.8, -12.8, 4.6], target: [-0.4, 0, 10.8], lens: 800 }], [stays + 1.3, { eye: [3.2, -10.5, 8.6], target: [1.0, 0, 10.6], lens: 900 }],
    [what + 0.35, TOPC], [hood3 + 0.1, { ...TOPC, eye: [8.9, -9.2, Z(12) + 0.5] }], [hood3 + 1.2, { ...WHOLE, eye: [5.2, -59, 16.6] }], [c('cut 4') - 0.1, WHOLE], [TRY[0]! - 0.05, ANS], [c('cut 5') - 0.15, { ...ANS, eye: [4.6, -14.1, Z(12) + 0.6] }],
    [back5 + 0.35, FV(Z(12))], [CLAP + 0.3, FV(Z(12))], [lerp(CLAP + 0.3, OPEN - 0.2, 0.55), FV(Z(8))], [OPEN - 0.1, FV(Z(1))], [JUMP - 0.02, { ...FV(Z(1)), eye: [0.85, -3.5, Z(1) + 0.95] }], ...[3, 6, 9].map((l): [number, CameraPose] => { let x = JUMP; while (x < JUMP + RIDEN && 1 + 12 * rideUp(x) < l) x += 1 / 120; return [x, FV(Z(l))] }), [JUMP + RIDEN + 0.2, ANS], [PICK - 0.15, { ...ANS, eye: [4.6, -14.1, Z(12) + 0.6] }],
    [PICK + 0.35, FV(Z(4))], [lerp(PICK + 0.35, CLICK - 0.3, 0.5), FV(Z(7))], [CLICK - 0.3, FV(Z(10.5))], [CLICK + 0.15, ANS], [att6 - 0.45, { ...ANS, eye: [4.6, -14.1, Z(12) + 0.6] }], [att6 + 0.15, RIDE(Z(1))], [att6 + 0.8, RIDE(Z(2))], [layer6 + 0.2, RIDE(Z(7))], [after8 + 0.6, RIDE(Z(12))], [after8 + 1.2, TOPC], [c('cut 8') - 0.05, { ...TOPC, eye: [8.95, -9.4, Z(12) + 0.5] }], [c('cut 8 two') + 0.75, ALL12], [WALLS - 0.35, { ...ALL12, eye: [10.1, -14.8, 4.5] }], [WALLS + 0.45, WALLED(Z(1.7))],
    [offAt(1) - 0.1, { ...WALLED(Z(1.8)), eye: [8.6, -6.0, Z(1.8) + 0.5] }], [offAt(4), WALLED(Z(3.4))], [offAt(9), WALLED(Z(8.4))], [offAt(12) + 0.25, WALLED(Z(11.2))], [c('cut 9 sign') + 0.1, TOPC], [here9 - 0.05, { ...TOPC, eye: [8.9, -9.2, Z(12) + 0.5] }], [here9 + 0.35, WALLED(Z(4))], [runAt(9), WALLED(Z(9))], [runAt(12) + 0.2, TOPC], [AT.token - 0.8, { ...TOPC, eye: [8.9, -9.4, Z(12) + 0.5] }], [AT.token - 0.08, { eye: [4.0, -4.6, Z(12) + 0.25], target: [4.0, 0, Z(12) + 0.1], lens: 1150, focus: [4, 0, Z(12)], aperture: 0.015 }], [AT.token + 1, { eye: [4.0, -4.6, Z(12) + 0.25], target: [4.0, 0, Z(12) + 0.1], lens: 1150 }],
], { hand: 0.0006 })
/** A blow moves the camera. */
export const shaken = (path: (t: number) => CameraPose, blows: readonly (readonly [number, number])[]) => (t: number): CameraPose => { const p = path(t), e = p.eye as readonly number[], g = p.target as readonly number[]; let dx = 0, dz = 0; for (const [at, size] of blows) { const u = t - at; if (u > 0 && u < 0.7) { const k = size * Math.exp(-u * 6); dx += k * Math.sin(u * 71); dz += k * Math.cos(u * 59) } } return { ...p, eye: [e[0]! + dx * 0.4, e[1]!, e[2]! + dz * 0.4], target: [g[0]! + dx, g[1]!, g[2]! + dz] } }
export const cutWorld = () => world({
    name: 'cut', samples: 14, glow: 1.25, exposure: 1.1, blocks: () => 5, web, camera: shaken(cam(), [[cut1 + FALL - 0.05, 0.10], ...TRY.map((x) => [x + 0.3, 0.06] as const), [CLAP + 0.1, 0.12], [CLICK, 0.10]]), hero: (t) => [Z(12), Math.max(0.55, go(t, AT.token - 1.5, 0.6)) * (t > WALLS - 0.4 && t < c('cut 9') ? 0 : t > here9 + 0.05 && t < runAt(12) - 0.1 ? 0 : 1), 0], testRun: runOf, beams: (t) => (t > CLAP && t < att6 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((l) => doorOpen(t, l) > 0.5).slice(0, 6).map((l): Beam => ({ from: 3, to: 4, value: WEIGHTS[l - 1]![3]!, warm: true, level: l, head: go(t, t < JUMP ? OPEN + 0.1 : 0, 0.25), power: 0.75 })) : []), runway: () => 0,
    doors: doorOpen, doorsShow: (t) => Math.min(go(t, CLAP, 0.3), 1 - go(t, att6 + 0.3, 0.5)), names: () => 1, nets: (t, l) => [Math.min(go(t, WALLS + l * 0.02, 0.35), 1 - go(t, AT.token - 0.9, 0.4)), t < runAt(l) - 0.1 ? 0.75 * (1 - go(t, offAt(l), 0.12)) : 0.75 + 1.2 * Math.exp(-(t - runAt(l)) * 3)], tried: (t) => (t > cut1 ? 0 : 1.1 * span(t, tried0 - 0.25, tried0 + 1.3)), sentences: TRIED, ours, oursLit: (t) => Math.min(go(t, OUT - 0.2, 0.4), 1 - go(t, c('cut 1') + 0.3, 0.5)), triedSun: () => 1,
    blade: (t) => { if (t > cut1 - 0.1 && t < LIFT1 + 0.8) return [colX(3) + 1, t < LIFT1 ? bladeZ(t, cut1 - 0.02) : lerp(0.2, 34, go(t, LIFT1, 0.6)), 0.5 + 1.3 * Math.exp(-Math.max(0, t - cut1 - FALL) * 1.2)]; for (const [i, x] of TRY.entries()) if (t > x - 0.02 && t < (TRY[i + 1] ?? back5 + 0.2)) return [colX(i) + 1, t > (TRY[i + 1] ?? back5 + 0.2) - 0.18 ? 34 : bladeZ(t, x - 0.02) , 0.9 + Math.exp(-Math.max(0, t - x - FALL) * 3)]; return [0, 34, 0] },
    // Each test has its hour: the last light, the blue hour, the stars, and then the lamps of the runway.
    hour: (t) => { const blue = go(t, c('cut 1') - 0.4, 2.2), stars = go(t, back5 - 0.6, 2.5), late = go(t, att6 + 0.4, 4); const gold = 1 - go(t, AT.cut + 0.3, 2.6); return { ...EVE, line: lerp(lerp(31, 36, go(t, AT.cut, 6)), -3, gold), sun: [lerp(6.8, 9.5, gold), lerp(3.1, 4.6, gold), lerp(1.0, 1.3, gold)], after: 0.9 * gold, sky: lerp(lerp(0.42, 0.33, blue), 0.24, stars) + 0.20 * gold, night: lerp(lerp(lerp(0.12, 0.16, blue), 0.66, stars), 0.84, late), blue, face: 0.85, wet: 0.12 } }, blockLit: (t) => 0.5 * Math.min(go(t, show0, 0.6), 1 - go(t, c('cut 1'), 0.5)),
    power: (t, k, l): Panel => { const flick = t > cut1 + 0.3 && t < cut1 + 1.7 ? 1 - 0.75 * Math.abs(Math.sin(t * 31 + l * 1.7 + k)) * Math.exp(-(t - cut1 - 0.3) * 1.6) : 1, quiet = 1 - 0.5 * Math.min(go(t, what, 0.5), 1 - go(t, hood3, 0.4)), p = (k === 4 ? 1.1 : k === 3 ? 0.85 : 0.5) * flick * quiet; if (l === 0) return [p, 1, 1, 1]; return [p, 1, 1, 1] },
    links: (t) => (t < cut1 ? [] : [[[4.88, -0.12, Z(12)], [6.55, -0.95, topZ(t)], 1.1 * Math.max(0, ...ANSWERS.map(([p, q]) => on(p - 0.25, q, 0.2)(t))) * (1 - whole(t))]]),
    gathers: ANSWERS.map(([p]): [number, number, (i: number) => readonly [number, number, number], (i: number) => readonly [number, number, number], number, number, (i: number) => readonly [number, number, number]] => [p - 0.45, 0.75, (i) => [colX(4) + (((i * 0.618) % 1) - 0.5) * 1.5, -0.12, Z(12) + (((i * 0.7548) % 1) - 0.5) * 1.1], (i) => [6.6 + 4.3 * ((i * 0.618) % 1) * big(p), -1.1, topZ(p) + (((i * 0.7548) % 1) - 0.5) * 1.1 * big(p)], 150, 0.3, () => [0.6, 0.40, 0.16]]),
    sparks: [...Array.from({ length: 12 }, (_, i): Spark => ({ t: breakAt(12 - i, cut1 - 0.02), at: [colX(3) + 0.95, -0.3, paneZ(12 - i) + 0.75], n: 30, power: 1.2 })), { t: cut1 + FALL, at: [colX(3) + 1, -1.7, 0.2], power: 2.0 }, { t: breakAt(3, cut1) + 0.03, at: [2.3, -0.5, Z(3) + 0.75], n: 44, power: 1.5 }, { t: breakAt(3, cut1) + 0.06, at: [1.5, -0.7, Z(3) + 0.7], n: 44, power: 1.0 }, ...Array.from({ length: 9 }, (_, i): Spark => ({ t: CLAP + 0.1 + i * 0.16, at: [2.95, -0.2, Z(Math.max(1, 12 - Math.max(0, i - 1) * 1.6)) + 0.83], n: 16, power: 0.6 })), { t: hood3, at: [8.7, -1.1, TOPZ], power: 1.0 }, ...TRY.map((t, i): Spark => ({ t: t + 0.22, at: [colX(i) + 1, -0.8, 24], warm: false, power: 1.3 })), ...[2, 5, 8, 11].map((l): Spark => ({ t: CLAP + 0.02, at: [colX(3) + 0.95, -0.4, paneZ(l) + 0.75], n: 34, power: 1.2 })), { t: OPEN + 0.2, at: [colX(3) + 1, -0.5, paneZ(1) + 0.7], n: 30, power: 0.7 }, { t: CLICK, at: [8.7, -1.1, TOPZ], power: 1.6 }, { t: OUT + 0.1, at: [HOME[0], HOME[1], 0.3], n: 24, power: 0.6, warm: false }, ...Array.from({ length: 12 }, (_, i): Spark => ({ t: runAt(i + 1) + 0.28, at: [colX(4), -0.4, paneZ(i + 1)], n: 22, power: 0.8 })), { t: runAt(12) + 0.4, at: [8.7, -1.1, TOPZ], power: 1.8 }],
    signs: [
        ...SIGNS.map((g, l) => columnWord(g.name, l, AT.cut - 2, tried0 - 0.1, l > 10)), topBoard((t) => Math.max(0.3, go(t, what, 0.4) * (1 - 0.5 * go(t, hood3 + 1, 0.5)), go(t, gue8 - 0.1, 0.3), t > CLICK ? 0.8 * Math.exp(-(t - CLICK) * 0.6) : 0), [cut1 - 1.2, AT.token + 3]), topWord('·Williams', cut1 - 1.1, cut1 - 0.05, { amber: true, size: 0.62 }), topWord('?', what + 0.05, hood3 - 0.05, { amber: true, size: 0.9 }), topWord('·Hood', hood3 - 0.1, c('cut 4') + 0.5),
        ...CUT_SIGNS.slice(0, 12).map((g, l) => columnWord(g.name, l, hood3 + 0.55 + (11 - l) * 0.07, c('cut 4') + 0.3, false)), ...TRY.map((x, i) => topWord('·Williams', x + 0.32, (TRY[i + 1] ?? c('cut 5') + 0.6) - 0.02, { amber: true, size: 0.62 })), topWord('·Hood', JUMP + RIDEN + 0.05, PICK - 0.05), topWord('·Williams', CLICK, offAt(12), { amber: true, size: 0.62 }), topWord('·we', gue8, here9 + 0.1, { size: 0.5 }), topWord('·Williams', runAt(12) + 0.3, AT.token + 3, { amber: true, size: 0.62 }),
    ],
})
for (const [text, beat] of [['?', 'cut 2'], ['·Hood', 'cut 5'], ['·we', 'cut 9']] as const) times(text, beat)
const L_ = { align: 'left' as const }
export const CUT_OVER: Over[] = [
    ...cap('if the model ended here:', 'layers 1', 0, 0, { on: AT.cut - 3, spot: [10.2, -0.8, 31.9], size: 56 }), ...cap('if the model ended here:', 'layers 1', 0, 0, { on: hood3 + 0.75, off: c('cut 4') + 0.15, spot: [11.6, -0.8, 32.3], size: 56 }), ...cap('about 330 sentences tried', 'cut 0', 890, -390, { align: 'right', size: 60, lines: ['about 330', 'sentences tried'] }), ...cap('2 tests: why Williams?', 'cut 0', 890, -225, { align: 'right', ink: GOLD, size: 66, lines: ['2 tests:', 'why Williams?'] }), ...cap('test 1: no beam from comedian', 'cut 1', 890, -385, { align: 'right', ink: GOLD, lines: ['test 1: no beam', 'from comedian'] }), ...cap('without comedian: ·Hood', 'cut 3', -890, -330, { ...L_, size: 62, lines: ['without comedian:', '·Hood'] }), ...cap('without Everyone, loves or the: ·Williams', 'cut 4', 0, -392, { size: 62 }),
    ...cap('1 beam open, 11 cut', 'cut 5', 890, -392, { align: 'right', size: 60 }), ...cap('6 beams open, any 6 layers: ·Williams', 'cut 6', 890, -392, { align: 'right', size: 60, lines: ['6 beams open,', 'any 6 layers: ·Williams'] }), ...cap('layer after layer', 'cut 7', 890, -392, { align: 'right', size: 66, ink: GOLD }), ...cap('test 2: no feed-forward network (Robin, all 12 layers)', 'cut 8', 890, -392, { align: 'right', ink: GOLD, size: 58, lines: ['test 2: no', 'feed-forward network', '(Robin, all 12 layers)'] }), ...cap('Williams needs both', 'cut 10', 890, -392, { align: 'right', size: 66, ink: GOLD }),
]
// ── Question three begins: the vector of Robin rises from floor 12 to the roof, and the camera goes with it ─
const goes0 = c('token 0 goes'), RISEZ = 33.4, riseAt = (t: number) => lerp(Z(12), RISEZ, go(t, goes0 - 0.1, 1.45))
export const riseWorld = () => world({
    name: 'rise', samples: 14, glow: 1.25, exposure: 1.1, blocks: () => 5, runway: () => 0, web: (t, k, l) => [WEIGHTS[l - 1]![k]!, k === 4 ? 0 : k === 3 ? 1.15 : 0.4, 1, 0], rideX: 4.0, ride: (t) => [riseAt(t), t > goes0 - 0.12 ? 1 : 0, -0.06, 12], hero: (t) => [riseAt(t), 1, t > goes0 - 0.12 ? -0.06 : 0],
    camera: (t) => { const z = riseAt(t), u = Math.sin(Math.PI * span(t, AT.token + 0.2, goes0 - 0.1)) * 0.9; return { eye: [4.0 - 1.4 * u, -4.6 + 0.5 * u, z + 0.25 + 0.1 * u], target: [4.0 + 0.1 * u, 0, z + 0.1], lens: 1150, focus: [4, 0, z], aperture: 0.01 } },
    hour: (t) => { const u = go(t, goes0 - 0.2, 1.5), m = (a: number, b: number) => lerp(a, b, u); return { ...EVE, line: m(36, 60), sky: m(0.24, 0.46), night: m(0.84, 0.62), after: m(0, 1), blue: m(1, 0.6), sun: [m(6.8, 6.4), m(3.1, 2.7), m(1.0, 0.8)], toSun: [m(-0.83, -0.66), m(-0.55, 0.70), m(0.055, 0.07)], face: 0.85, wet: 0.12 } },
    power: (t, k, l): Panel => [k === 4 ? (l === 12 && t > goes0 - 0.12 ? 0 : 1.1) : k === 3 ? 0.85 : 0.5, 1, 1, 1], signs: [],
})
export const RISE_OVER: Over[] = [...cap('from layer 12: vector of Robin', 'token 0', 890, -390, { align: 'right', size: 60 })]
void BLOCK_Y; void slabZ
