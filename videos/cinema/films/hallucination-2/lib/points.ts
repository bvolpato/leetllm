// Question two at the gate: no beam went there, the test with one sentence, the turn, Einstein, the plate, and the points.
import type { Node } from 'vizmatic/stage'
import { bursts, fall, joined } from './air'
import { cut, mix3, type Leg, type Pose } from './camera'
import { HOURS, hours } from './hours'
import { stay } from './hook'
import { keepBlock } from './likely'
import type { Item } from './kit'
import type { V3 } from './orchard'
import { ASK, frame, G, g, M14, place } from './place'
import { word } from './props'
import { slotAt, SLOTM, SLOTM2, slotStrip, SLOTW, SLOTW2 } from './slot'
export { slotAt, SLOTM, SLOTM2, slotStrip, SLOTW, SLOTW2 }
import { clamp, cue, go, lerp, row, smooth, snap } from './times'
import { BEFORE, DISK, ground, inner, MARLA, R, spot } from './year'

const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
export const P = {
    two: cue('points 0') - 0.15, gate: cue('points 0 I do not') - 0.45, lit: cue('points 0 This') - 0.1, none: cue('points 0 No') - 0.3, test: cue('points 1') - 0.1, add: cue('points 1 add'), strip: row('points.sentence').on - 0.15, sink: cue('points 1 What') - 1.05, what: cue('points 1 What') - 0.3,
    first: cue('points 2 Marla') - 0.2, hit: cue('points 2 know') - 0.15, all: cue('points 2 All') - 0.2, done: cue('points 2 gate') + 1.0, shut: cue('points 3') - 0.05, ein: cue('points 3 March') - 0.2, tower: cue('points 3 all') - 0.4, can: cue('points 4') - 0.1, right: cue('points 4 But') - 0.1, apples: cue('points 5') - 0.15,
    why: cue('points 9') - 0.15, nine: cue('points 9 In') - 0.1, one: cue('points 9 one') - 0.5, zero: cue('points 9 A wrong') - 0.1, gate0: cue('points 9 or') - 0.05, paper: cue('points 10') - 0.15, school: cue('points 13') - 0.1, keep: cue('points 14') - 0.1, source: cue('source 0') - 0.15,
}
/** The gate is at this place of the year, between 31 December and 1 January. */
export const GATE_DAY = 365.5 + 2.5 / 0.8 + 0.5 / 0.8 * 0.2
const F14 = frame(M14), gateBeam = (i: number, head: number, power: number, thru: number): readonly [number, number, number, number, number] => { const dx = (rnd(i, 1) - 0.36) * 1.4 * thru, zg = 7.06 + (rnd(i, 2) - 0.5) * 0.50 * thru, inn = thru > 0.02 ? -26 * thru : 0.12, day = GATE_DAY + dx / 0.8, [x, y] = spot(day, R - inn), z = 0.8 + (zg - 0.8) * (R - inn - 4.2) / (R - 4.2); return [day, z - ground(x, y), head, power, inn] }
/** When each of the 100 goes through the gate, and to 14 March. */
/** Near dates that the answers have: the beam hops between their trees. */
const HOPS = [201, 209, 204, 201, 204, 209]
export const thruAt = (i: number): number => P.all + 0.45 + (i < 12 ? 0.155 * i : 12 * 0.155 + 1.45 * ((i - 12) / 87) ** 0.85), einAt = (i: number): number => P.ein + 0.1 + (i < 12 ? 0.115 * i : 12 * 0.115 + 1.35 * ((i - 12) / 87) ** 0.85)
function beams(t: number): (readonly [number, number, number, number, number])[] {
    if (t > P.lit && t < P.test + 0.6) { const k = go(t, P.two + 2.0, 0.6); return MARLA.map((d, i) => [d, DISK * (BEFORE[i]! + 0.5), 1, k, inner(d)] as const) }
    if (t > P.first && t < P.shut + 0.4) {
        const u = go(t, P.first + 0.1, P.hit - P.first - 0.05), off = 1 - go(t, P.shut, 0.3), day = lerp(176, GATE_DAY, u), [x, y] = spot(day, R), one = [day, lerp(1.2, 7.1 - ground(x, y), smooth((u - 0.8) * 5)), 1, off * (1 - go(t, P.all + 0.1, 0.4)), 0.1] as const
        // Each of the 100 flies, hits the top of the column, and is gone: at most a few are there at one time.
        const fly: (readonly [number, number, number, number, number])[] = []
        if (t > P.all) for (let i = 0; i < 100; i++) { const hold = i < 12 ? 0.42 : 0.16, a = t - thruAt(i) + 0.24; if (a < 0 || a > 0.24 + hold) continue; const inn = -(0.62 - 0.05 * rnd(i, 1)), gy = spot(GATE_DAY, R - inn); fly.push([GATE_DAY + (rnd(i, 2) - 0.5) * 0.10, G[2] + COL0 + RING * (i + 1) - ground(gy[0], gy[1]), clamp(a / 0.24), off * (1 - smooth((a - 0.24) / hold)), inn]) }
        return [one, ...fly]
    }
    if (t > P.ein - 0.3 && t < P.can + 0.1) { const fly: (readonly [number, number, number, number, number])[] = []; for (let i = 0; i < 100; i++) { const hold = i < 12 ? 0.34 : 0.15, a = t - einAt(i) + 0.22; if (a < 0 || a > 0.22 + hold) continue; fly.push([M14 + (rnd(i, 3) - 0.5) * 0.08, 0.42 + RING * (i + 1), clamp(a / 0.22), 1 - smooth((a - 0.22) / hold), 1.6]) } return fly }
    // It guesses: the beam jumps from tree to tree.
    if (t > P.why && t < P.one + 0.3) { const k = Math.floor((t - P.why) / 0.34), a = HOPS[k % HOPS.length]!, b = HOPS[(k + 1) % HOPS.length]!, u = smooth(((t - P.why) / 0.34 - k) * 2.2 - 0.6), m = t > P.one - 0.9 ? go(t, P.one - 0.9, 0.5) : 0; return [[lerp(lerp(a, b, u), M14, m), 1.2, 1, 1, 0.1]] }
    if (t > P.one && t < P.paper) return [[M14, 1.2, 1, 1 - go(t, P.zero, 0.4), 0.1]]
    return []
}
/** The column at the gate: one ring of glass for each answer. It stands behind the plate. */
export const COL0 = 0.80, RING = 0.030
const ringsAt = (at: V3, base: number, n: number, last: number): Item[] => { const h = n * RING; return n < 1 ? [] : [{ tone: 'amber', form: 'column', at: [at[0], at[1], at[2] + base + h / 2], half: [0.33, 0.33, h / 2], cap: RING, lit: 0.12 + 0.40 * last, group: 2 }] }
const column = (t: number): Item[] => { if (t > snap(P.can)) return []; if (t > snap(P14)) { const n = einCount_(t), c = F14.by(-1.6, 0, 0), last = Math.max(0, ...Array.from({ length: n }, (_, i) => 1 - Math.abs(t - einAt(i) - 0.04) / 0.2)); return [...ringsAt(c as V3, 0.40, n, last), { tone: 'stone', form: 'column', at: [c[0], c[1], 0.20], half: [0.44, 0.44, 0.20], group: 2 }] } if (t < P.all || t > P.can + 0.5) return []; const n = thruCount(t); if (n < 1) return []; const h = n * RING, last = Math.max(0, ...Array.from({ length: n }, (_, i) => 1 - Math.abs(t - thruAt(i) - 0.04) / 0.22)); return [{ tone: 'amber', form: 'column', at: g(0, -0.62, COL0 + h / 2), half: [0.33, 0.33, h / 2], cap: RING, lit: 0.12 + 0.40 * last, group: 2 }, { tone: 'stone', form: 'column', at: g(0, -0.62, 0.40), half: [0.36, 0.36, 0.40], group: 2 }] }
/** Two blocks stand at the stones: what question one gave, and what question two gave. */
const items = (t: number): Item[] => [
    ...column(t),
    ...(t < P.test + 1 || t > P.keep - 1 ? [keepBlock({ at: g(-1.72, 8.78, -0.73 + 0.31), half: [0.80, 0.11, 0.30], cap: 0.118, yaw: Math.PI, lit: 0.1 })] : []),
    ...(t > P.one - 0.6 && t < P.paper + 0.5 ? [{ tone: 'tin' as const, at: mix3([0, 0, 2.2], F14.by(-0.62, 0.0, 2.05), go(t, P.one - 0.55, 0.6)), half: [0.42, 0.02, 0.34] as V3, yaw: Math.PI - Math.atan2(-F14.out[0], -F14.out[1]), word: '1', cap: 0.34, lit: 0.55 * go(t, P.one, 0.3), roll: 0.10 * Math.sin((t - P.one) * 5) * Math.exp(-Math.max(0, t - P.one) * 1.3), group: 1 }] : []),
    ...(t > P.gate0 - 0.2 && t < P.paper + 0.5 ? [{ tone: 'tin' as const, at: mix3(g(0, 9, 3), g(-0.55, 0.12, 0.83), go(t, P.gate0 - 0.1, 0.5)), half: [0.165, 0.02, 0.165] as V3, yaw: Math.PI, word: '0', cap: 0.19, lit: 0.1, roll: 0.14 * Math.sin((t - P.gate0) * 6) * Math.exp(-Math.max(0, t - P.gate0) * 1.5), group: 2 }] : []),
]
const tin = (t: number, d: number): number => { if (t < P.nine + 1.2 || t > P.paper + 0.8) return 0; const w = t < P.gate0 - 0.2 ? lerp(84, 108, clamp((t - P.zero - 0.2) / (P.gate0 - P.zero - 0.5))) : lerp(108, 366, go(t, P.gate0 - 0.2, 1.2)); return Math.abs(d - M14) < 0.5 ? 0 : t > P.zero && (d < w || d < M14) && d !== M14 ? 1 : 0 }

// ── The camera ──────────────────────────────────────────────────────────────
export const STEP: Pose = { eye: g(1.5, 14.2, 0.45), target: g(-0.15, 8.9, -0.52), lens: 1400, focus: 5.3, aperture: 0.006 }, STEP2: Pose = { ...STEP, eye: g(0.8, 13.9, 0.42) }
const PG = {
    IN: { eye: g(-1.3, 3.9, 1.25), target: g(0, 0, 0.66), lens: 1300, focus: 4.1, aperture: 0.008 }, IN2: { eye: g(-0.6, 3.4, 1.1), target: g(0, 0, 0.64), lens: 1300, focus: 3.5, aperture: 0.008 }, NONE: { eye: [-11, -25, 7.6], target: [8.5, -43, 4.4], lens: 980, aperture: 0 }, NONE2: { eye: [-9.6, -25.6, 7.8], target: [8.5, -43, 4.4], lens: 980, aperture: 0 },
    WAIT: { eye: g(-1.5, 4.9, 1.15), target: g(0.15, 0, 0.72), lens: 1200, focus: 5.1, aperture: 0.008 }, OUT: { eye: g(-3.9, 4.7, 0.60), target: g(0.45, -0.5, 1.85), lens: 1120, focus: 6.8, aperture: 0.005 }, OUT2: { eye: g(-3.6, 4.4, 0.58), target: g(0.45, -0.5, 1.95), lens: 1140, focus: 6.4, aperture: 0.005 },
    TOWER: { eye: F14.by(-8.4, -4.4, 1.0), target: F14.by(-1.4, 0.5, 2.5), lens: 1150, focus: 8.2, aperture: 0.005 }, TOWER2: { eye: F14.by(-7.6, -4.6, 0.9), target: F14.by(-1.4, 0.4, 2.6), lens: 1150, focus: 7.6, aperture: 0.005 }, PLATE: { eye: g(0, 1.75, 0.62), target: g(0, 0.1, 0.46), lens: 1290, focus: 1.65, aperture: 0.004 },
    GUESS: { eye: frame(204).by(-12.5, -6.5, 1.9), target: frame(205).by(0, 0.5, 2.5), lens: 1180, aperture: 0.003, focus: 13 }, GUESS2: { eye: frame(204).by(-11.5, -4.5, 1.8), target: frame(205).by(0, 0.3, 2.5), lens: 1180, aperture: 0.003, focus: 12 }, ONE: { eye: F14.by(-3.3, 1.0, 1.75), target: F14.by(-0.5, -0.12, 2.0), lens: 1330, focus: 3.0, aperture: 0.012 }, ONE2: { eye: F14.by(-2.8, 0.6, 1.8), target: F14.by(-0.5, -0.1, 2.02), lens: 1330, focus: 2.4, aperture: 0.012 },
} satisfies Record<string, Pose>
const alongTags = (d: number): Pose => ({ eye: frame(d).by(-2.3, 0, 1.40), target: frame(d + 2.6).by(-0.2, 0, 1.26), lens: 1240, focus: 2.9, aperture: 0.006 })
/** The cut from the gate to 14 March: at the word, not before it. */
export const P14 = P.ein - 0.3
export const POINTS_LEGS: Leg[] = [
    cut(P.two, STEP), stay(P.two + 0.0005, P.gate, STEP2), cut(P.gate, PG.IN), stay(P.gate + 0.0005, P.none, PG.IN2), cut(P.none, PG.NONE), stay(P.none + 0.0005, P.test, PG.NONE2),
    cut(P.test, SLOTM), stay(P.test + 0.0005, P.what, SLOTM2), cut(P.what, { ...PG.WAIT, eye: g(-2.6, 7.2, 1.7) }), stay(P.what + 0.0005, P.hit + 0.35, PG.WAIT), { at: P.hit + 0.35, seconds: 0.9, to: PG.IN2 },
    { at: P.all - 0.1, seconds: 1.3, to: PG.OUT }, stay(P.all + 1.2, P14, PG.OUT2), cut(P14, PG.TOWER), stay(P14 + 0.0005, P.can, PG.TOWER2), cut(P.can, PG.IN), { at: P.can + 0.03, seconds: 2.4, to: PG.PLATE, ease: (u) => u * u * (3 - 2 * u) }, stay(P.can + 2.5, P.apples, { ...PG.PLATE, eye: g(0, 1.66, 0.60) }),
]
export const GUESS_LEGS: Leg[] = [
    cut(P.why, PG.GUESS), stay(P.why + 0.0005, P.one - 0.45, PG.GUESS2), cut(P.one - 0.45, PG.ONE), stay(P.one - 0.42, P.zero - 0.1, PG.ONE2),
    cut(P.zero - 0.1, alongTags(94)), { at: P.zero - 0.07, seconds: P.gate0 - P.zero - 0.05, to: alongTags(96.5), ease: (u) => u }, cut(P.gate0 - 0.12, { ...PG.IN2, eye: g(-0.9, 2.9, 1.0), target: g(-0.22, 0, 0.60) }), stay(P.gate0 - 0.09, P.paper, { ...PG.IN2, eye: g(-0.8, 2.3, 0.90), target: g(-0.22, 0, 0.62) }),
]
export const pointsHour = hours([[0, 0, HOURS.late], [snap(P.can), 0.001, HOURS.frost], [snap(P.why), 0.001, HOURS.night]])

const many = (t: number): boolean => t > P.all + 0.2 && t < P.can + 0.5
export function gatePoints(view: (t: number) => unknown): Node {
    const lit14 = (t: number): number => 1.2 * Math.max(go(t, P.ein + 0.2, 0.3) * (1 - go(t, P.can, 0.4)), go(t, P.one - 0.4, 0.3) * (1 - go(t, P.zero + 0.6, 0.5)))
    const air = {
        snow: fall({ n: 700, low: [-8, g(0, 0, 0)[1] - 11, 5], high: [9, g(0, 0, 0)[1] + 10, 11], way: [0.12, 0.05, -0.5], size: [0.004, 0.012], color: () => [0.8, 0.87, 1.0], strength: 0.5, cover: 0.85, on: (t) => ((t > P.first && t < P.shut + 1) || t > P.can ? 1 : 0) }),
        off: burstOf(P.hit, 260, g(0, 0.1, 0.75), [2.4, 1.2, 1.5]), off2: burstOf(P.all + 0.2, 420, g(0, -0.2, 0.6), [3.5, -6.5, 2.6]),
        leaves: fall({ n: 420, low: [-46, -22, 0], high: [4, 18, 8], way: [1.6, -0.6, -0.8], size: [0.007, 0.012], color: (i) => ([[0.85, 0.36, 0.04], [0.70, 0.18, 0.03], [0.90, 0.50, 0.08]] as const)[i % 3]!, strength: 0.6, cover: 1, long: 0.045, sway: 0.4, on: (t) => (t > P.why && t < P.gate0 + 0.5 ? 1 : 0) }),
    }
    return place({
        name: 'gate', samples: { film: 14, least: 6, most: 24 }, view, hour: pointsHour, wind: 0.8, most: { beams: 102, lits: 40, nears: 40, lamps: 6 }, zoe: (t) => (t > P.why && t < P.one ? 1.9 : t > P.two ? 0.45 : 0), spin: (t) => 0.30 * (t - P.two), mist: (t: number) => (t > P.why && t < P.one ? 0.35 : 0), hitGlow: 0.03, beamHalo: (t) => (many(t) ? 0.010 : 0.016), beamCore: (t) => (many(t) ? 2.6 : t > P.first && t < P.shut ? 2.0 : 3.6), beamWide: (t) => (many(t) ? 0.022 : 0.040), lamps: (t) => { const two = t > snap(P14), n = t > P.all && t < P.can ? (two ? einCount_(t) : thruCount(t)) : 0, c = F14.by(-1.6, 0, 0); if (t > P.zero - 0.2 && t < P.gate0 + 0.1) { const d = lerp(94, 96.5, clamp((t - P.zero) / (P.gate0 - P.zero))); return [1.2, 3.4, 6].map((k) => [...frame(d + k).by(-1.5, 0, 1.9), 0, 1.6] as unknown as readonly [number, number, number, number, number]) } return n < 1 ? [] : [0.12, 0.38, 0.64, 0.92].map((k) => [...(two ? [c[0], c[1], 0.4 + RING * n * k] as const : g(0, -0.62, COL0 + RING * n * k)), 0, 1.5 * Math.min(1, n / 30)] as const) }, amber: 1.1,
        kit: { words: [...STONE_WORDS, '1', '0'], most: 12, groups: 3, items },
        beams, stacks: (t) => (t > P.lit - 2 && t < P.test + 0.6 ? [...new Set(MARLA)].map((d) => [d, MARLA.filter((q) => q === d).length, 1.2 * go(t, P.two + 2, 0.6)] as const) : []),
        lit: (t, d) => (d === M14 ? lit14(t) : t > P.why && t < P.one ? 1.2 * Math.max(0, 1 - Math.abs(d - (HOPS[Math.floor((t - P.why) / 0.34) % HOPS.length]!)) / 1.4) : t > P.lit - 2 && t < P.test + 0.6 && MARLA.includes(d) ? 0.9 * go(t, P.two + 2, 0.6) : 0), run: (t) => (t > P.lit && t < P.test ? 0.8 : t > P.first - 0.2 && t < P.can ? 1 : t > P.why ? 0.9 : 0.2), tin, date: (t) => (t > P.nine + 1.2 ? 1 : 1),
        season: (t, d) => { const k = Math.max(0, 1 - Math.abs(d - M14) / 9) * go(t, P.ein + 0.4, 1.2); return k > 0 ? { leaf: 0.06 + 0.3 * k, bloom: 0.05 + 0.65 * k } : {} },
        uniforms: {
            stairSnow: [1, 1, 0.0], stairLit: (t: number) => [0, go(t, P.two + 0.3, 0.4) * (t < P.keep ? 1 : 0), 0], plateLit: (t: number) => Math.max(0.9 * go(t, P.lit, 0.4) * (1 - go(t, P.none + 1.6, 0.5) * 0.5), 1.1 * go(t, P.hit, 0.15) * (1 - go(t, P.right, 0.9)), 0.5 * go(t, P.gate0 + 0.3, 0.4)) * (t > P.test && t < P.hit ? 0.15 : 1),
            gateOpen: (t: number) => -0.0 * go(t, P.all + 0.05, 0.95) * (1 - go(t, P.shut - 0.02, 0.22)), frost: (t: number) => [t > P.right - 0.2 && t < P.apples + 1 ? 0.35 * go(t, P.right, 2) : 0, 0, t > P.right - 0.2 && t < P.apples + 1 ? 0.8 * go(t, P.right, 0.8) : 0, 0.3], frostWord: 1, keyAt: (t: number) => (t > P.zero && t < P.gate0 ? [0, 0, 60] : g(-1.8, 5.5, 3.2)) as V3, keyColor: [0.45, 0.42, 0.40],
        },
        points: { ...joined([air.snow, air.leaves]), off: air.off, off2: air.off2 },
    })
}
export const STONE_WORDS = ['a likely birthday,', 'true or not', 'guesses']
/** Snow that flies off a place, and falls. */
/** How many of the 100 have come to the gate, and to 14 March. */
export const thruCount = (t: number): number => { let n = 0; for (let i = 0; i < 100; i++) if (t >= thruAt(i)) n++; return n }, einCount_ = (t: number): number => { let n = 0; for (let i = 0; i < 100; i++) if (t >= einAt(i)) n++; return n }
export function burstOf(t0: number, n: number, from: V3, way: V3) {
    const at = (t: number, i: number): [number, number, number] => { const u = t - t0; if (u < 0 || u > 2.2) return [0, 0, -5000]; const k = (1 - Math.exp(-u * 2.2)) / 2.2; return [from[0] + (rnd(i, 1) - 0.5) * (2 + way[0] * k * 2), from[1] + way[1] * k * (0.3 + rnd(i, 2)) + (rnd(i, 5) - 0.5) * 1.2 * k, from[2] + (rnd(i, 3) - 0.3) * 0.6 + way[2] * k * (0.2 + rnd(i, 4)) - 1.6 * u * u * rnd(i, 6)] }
    return { at: (t: number) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(at(t, i), i * 3); return a }, color: (t: number) => { const k = Math.max(0, 1 - (t - t0) / 2.2) * (t > t0 ? 1 : 0), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([0.9 * k, 0.95 * k, 1.05 * k], i * 3); return a }, size: Float32Array.from({ length: n }, (_, i) => 0.012 + 0.03 * rnd(i, 7) ** 2), cover: 0.7 }
}
/** The test: the question and one more sentence go in together. */
export const TEST_LINES = ['If you do not know,', 'say "I do not know".']
if (TEST_LINES.join(' ') !== row('points.sentence').text) throw new Error('the sentence of the test is not the sentence')
export function testStrips(t: number): Item[] {
    if (t < P.test - 0.2 || t > P.sink + 1.6) return []
    const inside = go(t, P.sink, 1.3), lay = go(t, P.strip, 0.7)
    return [slotStrip(ASK as unknown as [string, string], 0.96, inside, 1.4 * (1 - go(t, P.test + 0.1, 0.9)), { gone: 1 - go(t, P.test + 0.1, 0.3) }), slotStrip(TEST_LINES as unknown as [string, string], 0.54, inside, 2.6 * (1 - lay), { gone: 1 - go(t, P.strip, 0.2) })]
}
void bursts
