// The answer: one path. The lit cake is carried from the drum over the meadow to the gate, and to the desk with the page. Then the first picture, changed.
import type { Node } from 'vizmatic/stage'
import { fall, joined } from './air'
import { cut, mix3, type Leg } from './camera'
import { HOURS, hours } from './hours'
import { FIRST, FIRST2, stay } from './hook'
import type { Item } from './kit'
import { KEEP, keepBlock } from './likely'
import { HOLD } from './names'
import type { V3 } from './orchard'
import { facing, g, place } from './place'
import { word } from './props'
import { SENTENCES } from './source'
import { clamp, cue, go, lerp, row, smooth, snap } from './times'
import { ground } from './year'

export const Z = { one: cue('recap 0') - 0.1, two: cue('recap 1') - 0.15, tin: cue('recap 1 guessing') - 0.3, three: cue('recap 2') - 0.15, gate: cue('recap 2 Let') - 0.25, cold: cue('recap 2 also') - 0.3, page: cue('recap 2 Give') - 0.55, may: cue('recap 2 check') - 0.05, last: cue('recap 3') - 0.15, knew: cue('recap 3 It knew') - 0.1 }
/** Where the keeper is, by time: from the drum to the gate, and to the desk. */
const WAY: readonly (readonly [at: number, x: number, y: number])[] = [[Z.one, -1.6, -6.6], [Z.two, -2.4, -14.5], [Z.three, -2.8, -27.0], [Z.gate + 0.9, -2.9, -35.0], [Z.page - 0.1, -2.7, -35.4], [Z.page + 1.6, 1.6, -33.6], [Z.last + 1, 2.0, -33.6]]
const at2 = (t: number): readonly [number, number] => { let i = 0; while (i < WAY.length - 2 && t >= WAY[i + 1]![0]) i++; const a = WAY[i]!, b = WAY[i + 1]!, u = clamp((t - a[0]) / (b[0] - a[0])), p0 = WAY[Math.max(0, i - 1)]!, p3 = WAY[Math.min(WAY.length - 1, i + 2)]!, cr = (k: 1 | 2): number => { const m1 = (b[k] - p0[k]) / (b[0] - p0[0] || 1) * (b[0] - a[0]), m2 = (p3[k] - a[k]) / (p3[0] - a[0] || 1) * (b[0] - a[0]), q = u * u, c = q * u; return (2 * c - 3 * q + 1) * a[k] + (c - 2 * q + u) * m1 + (-2 * c + 3 * q) * b[k] + (c - q) * m2 }; return [cr(1), cr(2)] }
const body = (t: number): V3 => { const [x, y] = at2(t); return [x, y, ground(x, y)] }
const heading = (t: number): number => { const a = at2(t - 0.15), b = at2(t + 0.15), dx = b[0] - a[0], dy = b[1] - a[1]; return Math.hypot(dx, dy) < 0.02 ? Math.PI : Math.atan2(-dx, dy) }
const speed = (t: number): number => { const a = at2(t - 0.1), b = at2(t + 0.1); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2 }
let walked: Float32Array | null = null
const steps = (t: number): number => { if (!walked) { walked = new Float32Array(2400); for (let i = 1; i < 2400; i++) walked[i] = walked[i - 1]! + speed(Z.one + i / 100) / 100 } return walked[Math.max(0, Math.min(2399, Math.round((t - Z.one) * 100)))]! }
const cakePos = (t: number): V3 => { const p = body(t), h = heading(t); return [p[0] - Math.sin(h) * 0.42, p[1] + Math.cos(h) * 0.42, p[2] + 1.10 + 0.015 * Math.sin(steps(t) * 7)] }
const DESK: V3 = [3.9, -33.4, 0], DZ = ground(DESK[0], DESK[1]) + 0.80, STACKX: readonly [V3, V3] = [[-6.3, -18.0, 0], [-5.2, -20.3, 0]]
const onDesk = (x: number, y: number, z: number): V3 => [DESK[0] + x, DESK[1] + y, DZ + z], CAPD = 0.075
const items = (t: number): Item[] => {
    if (t > snap(Z.last)) return []
    const out: Item[] = [keepBlock({ at: [-4.3, -5.9, 0.42], half: [1.05, 0.13, 0.40], cap: 0.16, yaw: facing([-4.3, -5.9, 0], [0, -14, 1]), lit: 0.12, group: 0 })]
    // Two stacks of glass, 24 and 22 rings.
    STACKX.forEach((p, i) => { const n = i ? 22 : 24, z = ground(p[0], p[1]), k = go(t, Z.two - 0.6 + 0.2 * i, 0.8); out.push({ tone: 'amber', form: 'column', at: [p[0], p[1], z + n * 0.065 / 2], half: [0.36, 0.36, n * 0.065 / 2], cap: 0.065, lit: 0.10 + 0.45 * k, group: 0 }) })
    // The cold lanterns at the gate: ten have a gold core.
    for (let c = 0; c < 49; c++) { const h = HOLD(c); out.push({ tone: 'lantern', form: 'lantern', at: [h[0], h[1], h[2] + 0.03 * Math.sin(t * 1.1 + c)], half: [0.185, 0.12, 0.237], tint: 3, lit: 0.95, cap: c < 10 ? 0.9 + 0.25 * go(t, Z.cold, 0.4) : 0, yaw: Math.PI, roll: 0.05 * Math.sin(t * 1.15 + c * 1.9), group: 1 }) }
    // The desk with the page, under a lantern.
    out.push({ tone: 'wood', at: onDesk(0, 0, -0.05), half: [1.30, 0.75, 0.04], group: 2 }); for (const [x, y] of [[-1.2, -0.65], [1.2, -0.65], [-1.2, 0.65], [1.2, 0.65]] as const) out.push({ tone: 'wood', at: onDesk(x, y, -0.45), half: [0.05, 0.05, 0.38], group: 2 })
    out.push({ tone: 'paper', at: onDesk(0, 0.02, 0.0), half: [1.14, 0.005, 0.58], x: [-1, 0, 0], z: [0, -1, 0.0], tint: 2, group: 2 }); SENTENCES.forEach((w, i) => out.push({ tone: 'paper', at: onDesk(0.98 - word(w, CAPD) / 2, -0.24 + 0.26 * i, 0.012), half: [word(w, CAPD) / 2 + 0.04, 0.002, 0.085], x: [-1, 0, 0], z: [0, -1, 0.0], word: w, cap: CAPD, tint: 1, lit: i === 0 ? 0.7 * go(t, Z.may, 0.4) : 0, group: 2 }))
    out.push({ tone: 'wood', at: onDesk(-1.15, -0.66, 0.72), half: [0.022, 0.022, 0.72], group: 2 }, { tone: 'lantern', form: 'lantern', at: onDesk(-1.02, -0.60, 1.02), half: [0.18, 0.2, 0.24], tint: 1, lit: go(t, Z.page - 0.6, 0.6), yaw: Math.PI, group: 2 })
    if (t > Z.may + 0.2) out.push({ tone: 'plate', at: onDesk(-0.55, -0.24, 0.20), half: [0.14, 0.02, 0.14], x: [-1, 0, 0], z: [0, -0.55, 0.835], mark: 'check', marked: 1, lit: 0.25, gone: 1 - go(t, Z.may + 0.25, 0.25), group: 2 })
    return out
}
/** The camera goes with the cake: before it, beside it, and then behind it. */
const PHI: readonly (readonly [number, number])[] = [[Z.one, -1.75], [Z.two, -1.15], [Z.three - 0.6, -0.10], [Z.gate, 1.25], [Z.cold + 0.6, 1.60], [Z.page + 0.2, 1.75], [Z.may, 1.95], [Z.last + 1, 2.0]]
const through = (k: readonly (readonly [number, number])[], t: number): number => { let i = 0; while (i < k.length - 2 && t >= k[i + 1]![0]) i++; const [a, x] = k[i]!, [b, y] = k[i + 1]!; return lerp(x, y, smooth(clamp((t - a) / (b - a)))) }
const DIST: readonly (readonly [number, number])[] = [[Z.one, 4.6], [Z.tin, 5.2], [Z.gate, 4.4], [Z.page, 4.0], [Z.may, 2.9], [Z.last + 1, 2.6]], HIGH: readonly (readonly [number, number])[] = [[Z.one, 1.15], [Z.two, 1.3], [Z.gate, 1.65], [Z.page, 1.9], [Z.may, 2.15], [Z.last + 1, 2.1]]
const pathEye = (t: number): V3 => { const c = cakePos(t), f = through(PHI, t), r = through(DIST, t), dk = smooth(clamp((t - Z.page) / 1.6)), m: V3 = mix3(c, onDesk(0.2, 0.1, 0.3), 0.75 * dk), e: V3 = [m[0] + r * Math.cos(f), m[1] + r * Math.sin(f), 0]; return [e[0], e[1], Math.max(ground(e[0], e[1]) + 0.5, body(t)[2] + through(HIGH, t))] }
const pathLook = (t: number): V3 => { const c = cakePos(t), dk = smooth(clamp((t - Z.page) / 1.6)), up = 0.25 * (go(t, Z.three - 0.6, 1.4) - go(t, Z.page, 0.8)); const east = 2.4 * (go(t, Z.three - 2.2, 1.6) - go(t, Z.page, 1.2)); return mix3([c[0] + east, c[1], c[2] + 0.05 + 3.0 * up], onDesk(0.35, -0.1, 0.0), 0.92 * dk) }
export const RECAP_LEGS: Leg[] = [
    { at: Z.one, seconds: Z.last - Z.one, to: { eye: pathEye(Z.last), target: pathLook(Z.last), lens: 1150, focus: 3.6, aperture: 0.006 }, ease: (u) => u, eye: (u) => pathEye(Z.one + (Z.last - Z.one) * u), look: (u) => pathLook(Z.one + (Z.last - Z.one) * u) },
    cut(Z.last, FIRST), stay(Z.last + 0.0005, Z.last + 9, FIRST2),
]
export const recapHour = hours([[0, 0, HOURS.mist], [snap(Z.last), 0.001, HOURS.last]])
export function gateLast(view: (t: number) => unknown): Node {
    const eye = FIRST.eye, at = g(-1.42, -1.15, 1.07), yaw = Math.atan2(eye[0] - at[0], -(eye[1] - at[1])) - 0.04, air = { petals: fall({ n: 420, low: g(-7, -1.2, -1.5), high: g(9, 16, 5), way: [0.25, 0.10, -0.32], size: [0.006, 0.014], color: (i) => (i % 2 ? [1.0, 0.80, 0.85] : [1.0, 0.95, 0.95]), strength: 0.6, cover: 0.9, sway: 0.5, on: (t) => (t > Z.last - 0.5 ? 1 : 0) }), smoke: smokeAt([at[0], at[1], at[2] + 0.40]) }
    return place({
        name: 'answer', view, hour: recapHour, wind: 0.5, samples: { film: 14, least: 6, most: 24 }, most: { beams: 2, lits: 1, nears: 40, lamps: 10 }, run: (t) => (t < Z.last ? 0.9 : 0.1), zoe: (t) => (t < Z.last ? 1.4 : 0), spin: (t) => 0.32 * (t - Z.one), mist: (t: number) => (t < Z.last ? 0.45 : 0),
        lamps: (t) => (t > snap(Z.last) ? [] : [[...cakePos(t).slice(0, 2), cakePos(t)[2] + 0.5, 0, 0.75], [...onDesk(-1.02, -0.52, 1.0), 0, 2.2 * go(t, Z.page - 0.6, 0.6)], [...g(-1.6, 0.5, 2.6), 2, 1.1], [...g(0, 0.5, 2.6), 2, 1.1], [...g(1.6, 0.5, 2.6), 2, 1.1], [...g(0, 0.5, 4.6), 2, 1.1], [STACKX[0][0], STACKX[0][1] + 0.6, 1.2, 0, 0.8 * go(t, Z.two - 0.6, 0.8)], [STACKX[1][0], STACKX[1][1] + 0.6, 1.2, 0, 0.8 * go(t, Z.two - 0.4, 0.8)]] as unknown as readonly (readonly [number, number, number, number, number])[]),
        kit: { words: [...KEEP, ...SENTENCES], most: 80, groups: 3, items },
        figure: { at: (t) => { const on = t > Z.one - 0.3 && t < Z.last; return [{ at: on ? body(t) : [0, 0, -40], turn: heading(t), walk: on ? clamp(speed(t) / 1.6) * 0.9 : 0, step: steps(t) * 0.62, scale: on ? 1 : 0.01, reach: [0.0, 0.40, 1.12] as const }] }, color: '#1c1817', alive: 0.3 },
        season: (t, d) => (t > snap(Z.last) && (d < 45 || d > 330) ? { snow: 0, leaf: 0.12, bloom: 0.55 } : {}), date: (t, d) => (t > Z.knew ? 1 - go(t, Z.knew + 0.0015 * d, 0.3) : 1), plate: () => 1, wave: (t) => [lerp(-6, 380, clamp((t - Z.knew) / 1.3)), t > Z.knew && t < Z.knew + 2.4 ? 0.8 * (1 - go(t, Z.knew + 1.1, 1.0)) : 0],
        uniforms: {
            gateSnow: (t: number) => (t > snap(Z.last) ? 0 : 1), cakeAt: (t: number) => (t > snap(Z.last) ? [...at, yaw] : [...cakePos(t), facing(cakePos(t), pathEye(t))]), cakeOn: (t: number) => (t > Z.one - 0.3 ? 1 : 0), candle: (t: number) => (t > snap(Z.last) ? 1 - go(t, cue('recap 3 birthday#1') + 0.1, 0.15) : 1), slice: 0, gateOpen: (t: number) => 1.75 * (t < snap(Z.last) ? 0.62 * go(t, Z.gate + 0.9, 1.1) : 0.55), chairAt: (t: number) => (t > snap(Z.last) ? [1.24, g(0, 1.9, 0)[1], g(0, 0, -0.02)[2], 0.36] : [0, 0, -60, 0]), crown: 1, stairsOn: (t: number) => (t < Z.last ? 1 : 0),
            stairSnow: [1, 1, 1], stairLit: (t: number) => [0, 0, go(t, Z.three + 0.5, 0.4)], plateLit: (t: number) => go(t, Z.gate + 0.2, 0.4), keyAt: (t: number) => (t > snap(Z.last) ? g(-2.5, -2.9, 1.75) : [...cakePos(t).slice(0, 2), cakePos(t)[2] + 0.5] as unknown as V3), keyColor: (t: number) => (t > snap(Z.last) ? [0.95, 0.78, 0.60] : [0.34, 0.22, 0.10]),
        } as never,
        points: { ...joined([air.petals]), smoke: air.smoke },
    })
}
/** A thread of smoke from a candle that went out. */
function smokeAt(p: V3) {
    const n = 90, t0 = cue('recap 3 birthday#1') + 0.15, at = (t: number, i: number): V3 => { const u = t - t0 - 0.02 * i; if (u < 0 || u > 2.6) return [0, 0, -5000]; return [p[0] + 0.02 * Math.sin(u * 4 + i * 0.02) * u + 0.02 * u, p[1] + 0.015 * Math.cos(u * 3.3) * u, p[2] + 0.16 * u] }
    return { at: (t: number) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(at(t, i), i * 3); return a }, color: (t: number) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = t - t0 - 0.02 * i, k = u < 0 || u > 2.6 ? 0 : 0.5 * (1 - u / 2.6); a.set([0.5 * k, 0.52 * k, 0.56 * k], i * 3) } return a }, size: Float32Array.from({ length: n }, (_, i) => 0.004 + 0.00006 * i), cover: 0.25 }
}
if (row('recap.name').text !== row('hook.name').text) throw new Error('the name on the cake')
