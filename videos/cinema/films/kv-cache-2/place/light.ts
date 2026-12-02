// The day of the film: the sun, the sky, the light of the glass and of the model, by the voice.
import { FLIP } from '../lib/hook'
import { FROST, T as K } from '../lib/keep'
import { S } from '../lib/look'
import { cue, on } from '../lib/times'
import { clamp } from '../lib/kit'

type V = readonly [number, number, number]
interface Day { sun: V; sky: V; bounce: V; night: number; glass: number; glow: number; pale: number }
const MORNING: Day = { sun: [2.75, 2.15, 1.4], sky: [0.30, 0.38, 0.52], bounce: [0.30, 0.27, 0.23], night: 0, glass: 0.5, glow: 0.7, pale: 0 }
const DAY: Day = { sun: [2.3, 2.02, 1.55], sky: [0.36, 0.43, 0.56], bounce: [0.44, 0.415, 0.385], night: 0, glass: 0.65, glow: 1, pale: 0 }
const NOON: Day = { sun: [2.45, 2.22, 1.85], sky: [0.38, 0.44, 0.54], bounce: [0.46, 0.43, 0.38], night: 0, glass: 0.8, glow: 1, pale: 0 }
const GOLD: Day = { sun: [3.1, 1.75, 0.66], sky: [0.34, 0.31, 0.40], bounce: [0.42, 0.29, 0.19], night: 0, glass: 0.75, glow: 1, pale: 0 }
const EVENING: Day = { sun: [0, 0, 0], sky: [0.040, 0.082, 0.185], bounce: [0.018, 0.026, 0.052], night: 1, glass: 1.15, glow: 1.1, pale: 1 }
const KEYS: [number, Day][] = [[0, MORNING], [cue('look 0') - 0.6, DAY], [cue('keep 0') - 0.2, NOON], [cue('again 0') - 0.4, GOLD], [cue('cost 0') - 0.9, EVENING], [cue('cost 4') - 0.02, MORNING]]
/** How dark it is on the wall, because a cloud takes the sun: so that what gives light is the brightest. */
const DIM: [at: number, value: number, seconds: number][] = [
    [cue('hook 0 gets') - 0.3, 0.58, 0.8], [cue('hook 1 The next') - 0.1, 0, 0.5], [FLIP - 0.5, 0.40, 0.4], [cue('hook 3 The long'), 0, 0.8], [cue('hook 4') + 0.3, 0.60, 0.8], [cue('hook 4 use'), 0, 0.9], [cue('hook 5') + 0.2, 0.60, 0.9],
    [cue('look 0') + 0.3, 0.70, 0.4], [cue('look 1') - 0.1, 0.64, 0.6], [S.make - 0.3, 0.74, 0.9], [S.turn, 0.68, 0.8], [S.q - 1.0, 0.80, 0.8], [S.cmp - 0.2, 0.84, 0.6], [S.rab - 0.1, 0.88, 0.4], [S.home, 0.80, 0.6], [S.dot - 0.6, 0.90, 0.6], [S.word, 0.66, 0.15], [cue('look 8') - 0.2, 0.76, 0.6],
    [K.none - 0.4, 0.78, 0.6], [K.thirty - 0.2, 0.70, 0.5], [K.keeps - 0.3, 0.80, 0.8], [K.now + 0.2, 0.74, 0.6], [K.fall - 0.4, 0.82, 0.6], [cue('keep 7') - 0.3, 0.72, 0.6], [FROST - 0.2, 0.82, 0.8], [cue('keep 10') - 0.1, 0.9, 0.6], [on('keep.result') + 0.8, 0.74, 0.8], [cue('keep 12') - 0.2, 0.80, 0.5], [cue('keep 13') - 0.1, 0.76, 0.6],
    [cue('again 0 A key') - 0.4, 0.78, 0.8], [cue('again 1') - 0.1, 0.66, 0.7], [cue('again 2 Now most') - 0.4, 0.80, 0.6], [cue('again 3') - 0.2, 0.72, 0.6], [cue('again 4') + 0.25, 0, 0.1], [cue('again 8') - 0.2, 0.80, 0.5], [cue('cost 0') + 0.28, 0, 0.1],
]
export const dimAt = (t: number): number => { let v = 0; for (const [at, to, s] of DIM) { const x = clamp((t - at) / s); if (x <= 0) break; v += (to - v) * x * x * (3 - 2 * x) } return v }
const mix3 = (a: V, b: V, u: number): [number, number, number] => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * u) as [number, number, number]
export function dayAt(t: number): { sun: [number, number, number]; sky: [number, number, number]; bounce: [number, number, number]; night: number; glass: number; glow: number; pale: number } {
    let k = 0
    while (k + 1 < KEYS.length && t >= KEYS[k + 1]![0]) k++
    const b = KEYS[k]![1], a = KEYS[Math.max(0, k - 1)]![1], x = k === 0 ? 1 : clamp((t - KEYS[k]![0]) / 0.9), u = x * x * (3 - 2 * x), n = (p: number, q: number) => p + (q - p) * u
    return { sun: mix3(a.sun, b.sun, u), sky: mix3(a.sky, b.sky, u), bounce: mix3(a.bounce, b.bounce, u), night: n(a.night, b.night), glass: n(a.glass, b.glass), glow: n(a.glow, b.glow), pale: n(a.pale, b.pale) }
}
/** The hours of the wall: the color of the shade, the light of the sky along the wall, the sunbeam, the way to the sun, and a place on the beam. */
interface Hour { shade: V; top: V; beam: V; /** At its start, and at its end: the sun goes. */ sun: readonly [V, V]; at: readonly [readonly [number, number], readonly [number, number]] }
const COOL = { shade: [0.026, 0.105, 0.172], top: [0.55, 0.46, 0.28], beam: [1.0, 0.74, 0.40] } as const, HIGH = { shade: [0.010, 0.098, 0.108], top: [0.62, 0.62, 0.32], beam: [1.0, 0.80, 0.44] } as const, LATE = { shade: [0.130, 0.046, 0.076], top: [0.95, 0.40, 0.12], beam: [1.0, 0.46, 0.13] } as const
const HOURS: [number, Hour][] = [
    [0, { ...COOL, sun: [[0.50, 0.66, 0.56], [0.50, 0.66, 0.56]], at: [[6.4, 1.0], [6.4, 1.0]] }],
    [cue('look 0') - 0.5, { ...COOL, sun: [[0.64, 0.46, 0.56], [0.50, 0.64, 0.56]], at: [[7.6, 1.6], [6.6, 0.8]] }],
    [cue('look 3') - 0.4, { ...COOL, sun: [[0.46, 0.68, 0.56], [0.30, 0.78, 0.54]], at: [[7.2, 1.0], [3.4, 0.2]] }],
    [cue('keep 0') - 0.3, { ...HIGH, sun: [[0.14, 0.84, 0.52], [-0.10, 0.85, 0.52]], at: [[2.2, 0], [0.6, 0]] }],
    [cue('keep 3') - 0.4, { ...HIGH, sun: [[-0.16, 0.84, 0.52], [-0.30, 0.80, 0.52]], at: [[7.9, 0], [6.4, 0]] }],
    [cue('keep 7') - 0.6, { shade: [0.012, 0.088, 0.122], top: [0.62, 0.62, 0.32], beam: [1.0, 0.76, 0.40], sun: [[-0.42, 0.72, 0.54], [-0.60, 0.56, 0.56]], at: [[-7.4, 0.6], [-5.6, 1.6]] }],
    [cue('keep 12') - 0.4, { shade: [0.012, 0.088, 0.122], top: [0.62, 0.62, 0.32], beam: [1.0, 0.72, 0.36], sun: [[-0.20, 0.82, 0.52], [-0.36, 0.76, 0.54]], at: [[-9.0, 0], [-8.4, 0]] }],
    [cue('again 0') - 0.4, { ...LATE, sun: [[0.74, 0.44, 0.50], [0.86, 0.24, 0.46]], at: [[0.6, 2.8], [-0.4, -0.2]] }],
    [cue('cost 0') - 0.9, { shade: [0.010, 0.032, 0.088], top: [0.05, 0.10, 0.20], beam: [0.10, 0.16, 0.30], sun: [[0.50, 0.66, 0.56], [0.50, 0.66, 0.56]], at: [[6.4, 1.0], [6.4, 1.0]] }],
    [cue('cost 4'), { ...COOL, sun: [[0.50, 0.66, 0.56], [0.50, 0.66, 0.56]], at: [[6.4, 1.0], [6.4, 1.0]] }],
]
const hourAt = (t: number): { shade: V; top: V; beam: V; sun: V; at: readonly [number, number] } => { let k = 0; while (k + 1 < HOURS.length && t >= HOURS[k + 1]![0]) k++; const [from, b] = HOURS[k]!, a = HOURS[Math.max(0, k - 1)]![1], end = HOURS[k + 1]?.[0] ?? from + 30, x = k === 0 ? 1 : clamp((t - from) / 1.4), u = x * x * (3 - 2 * x), w = clamp((t - from) / (end - from)), m = (p: number, q: number, v: number) => p + (q - p) * v; return { shade: mix3(a.shade, b.shade, u), top: mix3(a.top, b.top, u), beam: mix3(a.beam, b.beam, u), sun: mix3(a.sun[1], mix3(b.sun[0], b.sun[1], w), u), at: [m(a.at[1][0], m(b.at[0][0], b.at[1][0], w), u), m(a.at[1][1], m(b.at[0][1], b.at[1][1], w), u)] } }
const times = (v: V, k: number): [number, number, number] => [v[0] * k, v[1] * k, v[2] * k]
/** Where the colored light of the glass falls: away from the sun. */
export const causticAt = (t: number): [number, number] => { const { sun } = hourAt(t); return [-sun[0] / sun[2] * 0.42, -sun[1] / sun[2] * 0.36] }
/** The ambient light goes faster than the sun: what stays is the color of the hour. */
const deep = (t: number): number => 1 - (1 - dimAt(t)) ** 2.2
/** The light on the wall: the day, with the cloud. What is left is the color of the hour, and a beam of sun. */
export const wallLights = {
    SUN: (t: number) => times(dayAt(t).sun, 1 - 0.97 * dimAt(t)), SKY: (t: number) => mix3(dayAt(t).sky, times(hourAt(t).shade, 0.62), deep(t)), BOUNCE: (t: number) => mix3(dayAt(t).bounce, times(hourAt(t).shade, 0.40), deep(t)), DARK: (t: number) => Math.max(dayAt(t).night, clamp((dimAt(t) - 0.42) / 0.22)), DIMS: dimAt,
    TOPG: (t: number) => times(hourAt(t).top, 0.25 + 0.75 * dimAt(t)), BEAMC: (t: number) => times(hourAt(t).beam, dimAt(t)), BEAMAT: (t: number) => hourAt(t).at as [number, number],
    toSun: (t: number) => { const v = hourAt(t).sun, l = Math.hypot(...v); return times(v, 1 / l) },
}
export const lights = { SUN: (t: number) => dayAt(t).sun, SKY: (t: number) => dayAt(t).sky, BOUNCE: (t: number) => dayAt(t).bounce, NIGHT: (t: number) => dayAt(t).night, GLASSLIT: (t: number) => dayAt(t).glass, GLOW: (t: number) => dayAt(t).glow, DIMS: () => 0 as number }
