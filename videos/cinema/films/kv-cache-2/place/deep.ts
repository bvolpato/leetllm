// Inside of the large shaft: the fall, the light that goes down, the dark that comes down, and the way out. Cameras, states, and what is in the air.
import { hash } from 'vizmatic/stage'
import { D } from '../lib/again'
import { N } from '../lib/data'
import { FALL, fallen, WROTE } from '../lib/keep'
import { clamp } from '../lib/kit'
import { cue, on } from '../lib/times'
import { burst, embers, type Emitter, type V3 } from './air'
import type { InsideState } from './inside'
import type { Pose } from './mouth'
import type { Extra } from './relief'

const ease = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10) }, go = (t: number, at: number, s: number) => ease((t - at) / s), rnd = (i: number, k: number) => hash(i * 2.31 + k * 11.3, k + 7), pulse = (t: number, at: number, s = 0.5) => (t < at ? 0 : Math.exp(-(t - at) / s))
const DEEP = N * 0.9, AMBER: V3 = [3.0, 1.5, 0.4], AQUA: V3 = [0.6, 1.6, 1.6]
const look = (eye: Pose['eye'], a: number, tip: number, lens: number, center: [number, number]): Pose => ({ eye, target: [eye[0] + Math.sin(a) * tip * 20, eye[1] + Math.cos(a) * tip * 20, eye[2] - 20], lens, center })
/** From a view to another one, by its direction. */
const turnTo = (p: Pose, q: Pose, u: number): Pose => { const d = (x: Pose) => { const v = x.target.map((c, i) => c - x.eye[i]!), l = Math.hypot(...v); return v.map((c) => c / l) }, a = d(p), b = d(q), m = (x: number, y: number) => x + (y - x) * u, eye = p.eye.map((v, i) => m(v, q.eye[i]!)) as Pose['eye']; return { eye, target: eye.map((v, i) => v + m(a[i]!, b[i]!) * 20) as Pose['target'], lens: m(p.lens, q.lens), center: [m(p.center?.[0] ?? 0, q.center?.[0] ?? 0), m(p.center?.[1] ?? 0, q.center?.[1] ?? 0)] } }
const breath = (p: Pose, t: number): Pose => ({ ...p, eye: [p.eye[0] + 0.5 * Math.sin(t * 0.4), p.eye[1], p.eye[2]], target: [p.target[0] + 0.2 * Math.sin(t * 0.4), p.target[1], p.target[2]] })
const FOOT: Pose = { eye: [0, -9, -(DEEP - 9.5)], target: [2, 22, -DEEP + 1.4], lens: 1060, center: [200, 40] }, UP: Pose = { eye: [0, -3, -(DEEP - 7)], target: [0, -1.6, -(DEEP - 27)], lens: 1080, center: [330, 10] }, TOP: Pose = { eye: [2, 4.5, -4.6], target: [4, 24, -5.3], lens: 900, center: [160, 0] }
/** Straight up or down the shaft, at a depth. */
const upAt = (eye: Pose['eye'], center: [number, number], lens = 1080): Pose => ({ eye, target: [eye[0], eye[1] + 1.4, eye[2] + 20], lens, center })
const BASE = { gone: 0, gold: 0, oneRing: 0, crown: 0, crownN: 3, wave: -1, dusk: 0, reach: 0 }

// ── The fall (keep 6), and the light that goes down (keep 7) ────────────────
const count = (t: number) => [1, 2, 3, 4].filter((i) => t >= WROTE(i)).length, keys = cue('keep 6 for 2,743') - 0.2
export const fallCamera = (t: number): Pose => {
    const u = fallen(t), down = look([3 * (1 - u), -9, 17 + 46 * (1 - go(t, cue('keep 6') - 0.9, 2.5)) - (17 + DEEP - 34) * u], -1.7 * (1 - u), 0.10 + 0.12 * u, 900 - 330 * Math.sin(Math.PI * clamp((t - FALL.from) / (FALL.to - FALL.from))), [330, 0])
    return turnTo(down, FOOT, go(t, FALL.to - 0.75, 1.7))
}
export const fallState = (t: number): InsideState => { const n = count(t), last = [1, 2, 3, 4].map(WROTE).filter((x) => x <= t).pop() ?? -9, sink = [1, 2, 3, 4].reduce((s, i) => s + go(t, WROTE(i) - 0.08, 0.16), 0); return { ...BASE, fill: 0, sweep: t < keys ? -1 : (t - keys) / 2.9, plug: DEEP + 0.9 * sink, plugOn: 0.45 + 0.6 * go(t, keys - 0.4, 0.5) + [0, 1, 2, 3, 4].reduce((s, i) => s + 0.9 * pulse(t, WROTE(i) - 0.1, 0.12), 0), spin: go(t, keys - 0.3, 0.3) * (1 - go(t, WROTE(0) - 0.2, 0.4)), fresh: n, freshAt: t - last, freshBase: N } }
// ── The small letter (again 4 to 7) ─────────────────────────────────────────
export const blindCamera = (from: number) => (t: number): Pose => {
    const start = look([0, -9, -(DEEP - 110)], 0, 0.2, 1000, [200, 40]), a = turnTo(start, FOOT, go(t, from - 0.5, 2.6)), b = turnTo(a, { ...FOOT, eye: [0, -4, -(DEEP - 8)] }, go(t, cue('again 4 The same') - 0.3, 2.6)), c = turnTo(b, UP, go(t, D.ask - 0.3, 0.95))
    if (t < D.rise) return breath(c, t)
    const u = go(t, D.rise, 1.7), v = go(t, D.down, 1.9), w = clamp((t - D.rise - 1.3) / (D.down - D.rise - 1.0)) * (1 - v), z = UP.eye[2] + (TOP.eye[2] - UP.eye[2]) * (u - v), eye: Pose['eye'] = [2 * (u - v) - 9 * (w - 0.35 * (u - v)), -3 + 7.5 * (u - v) - 3 * w, z - 1.1 * w], mid: [number, number] = [330 + (160 - 330) * (u - v), 10 * (1 - u + v)], top = turnTo(upAt(eye, mid), { ...TOP, eye, target: [eye[0] + 2 + 9 * (w - 0.35), eye[1] + 19.5, eye[2] - 0.7 + 1.0 * w] }, go(t, D.rise + 0.9, 1.0) * (1 - go(t, D.down - 0.1, 0.8)))
    // It sinks slowly while the sentence stands: the dark comes from where it was.
    const x = clamp((t - D.down - 1.3) / (D.wait + 2.0 - D.down - 1.3)), sink = 5 * x * x * (3 - 2 * x)
    return breath({ ...top, eye: [top.eye[0], top.eye[1], top.eye[2] - sink], target: [top.target[0], top.target[1], top.target[2] - sink] }, t)
}
/** The wall is dark, and the last ring is bright. Its query goes up past all the rings, and each one answers. Then it comes back: the ring where it is. */
const BACK = D.ask + 1.6, DOWN = 0.8
/** How many rings over the model the light is: it lifts off, and then each second takes it as many times as far. */
const askHigh = (t: number): number => { const far = N / 20, u = clamp((t - D.ask - 0.3) / 1.25) ** 1.6, v = clamp((t - BACK) / DOWN); return t < D.ask + 0.3 ? 20 * clamp((t - D.ask) / 0.3) ** 2 : t < BACK ? 20 * far ** u : t < BACK + DOWN ? 20 * far ** (1 - v) : 20 * (1 - clamp((t - BACK - DOWN) / 0.15)) }
const askAt = (t: number): number => (t < D.ask || t > BACK + DOWN + 0.2 ? -1 : N - askHigh(t) - 0.5)
export const blindState = (t: number): InsideState => { const u = clamp((t - D.dark) / D.long), gone = t < D.edge ? 0 : t < D.dark ? 0.01 + 9 * go(t, D.edge, 1.2) : Math.max(9.01, (N - 3) * (1 - 0.008 ** u) / 0.992); return { ...BASE, fill: 1, sweep: -1, gone, gold: clamp((t - D.wait - 0.2) / 2.6), plug: DEEP, plugOn: 0.5 + 1.2 * pulse(t, D.last, 0.6) + 0.6 * pulse(t, D.first, 0.3) - 0.48 * go(t, D.dark + D.long - 0.2, 0.3) + 0.9 * go(t, D.wait - 0.1, 0.4), spin: 0.7 * go(t, D.ask - 0.2, 0.4) * (1 - go(t, D.up, 0.6)) + go(t, D.wait, 0.3), fresh: 1, freshAt: t < D.last ? 99 : t - D.last, freshBase: N - 1, wave: askAt(t), dusk: go(t, D.one, 0.9) * (1 - go(t, BACK + DOWN, 1.2)), reach: t < D.ask ? N : t < BACK ? askAt(t) : 0, crown: 0.75 * go(t, D.three, 0.4) + 0.8 * pulse(t, D.stay, 0.6), crownN: 3 } }
// ── The air ─────────────────────────────────────────────────────────────────
/** Dust around a camera: it stands in the shaft, and the camera goes past it. */
export const dust = (camera: (t: number) => Pose): Emitter => ({ n: 420, from: -1e9, to: 1e9, at: (i, t) => {
    const e = camera(t).eye, v = Math.abs(camera(t + 0.005).eye[2] - camera(t - 0.005).eye[2]) / 0.01, a = rnd(i, 1) * 6.283, r = 21 * Math.sqrt(rnd(i, 2)), z0 = rnd(i, 3) * 90, z = e[2] - 45 + (((z0 - e[2] + 0.3 * t) % 90) + 90) % 90
    return { at: [r * Math.cos(a) + 0.3 * Math.sin(t * 0.7 + i), r * Math.sin(a) + 0.3 * Math.cos(t * 0.6 + i), z], light: [0.55, 0.8, 0.78].map((c) => c * 0.5 / (1 + v / 60)) as unknown as V3, size: 0.035 * (0.5 + rnd(i, 4)) }
} })
/** Sparks that come up out of the slots of the model while it works. */
const slots = (from: number, to: number, n = 260): Emitter => embers(from, to, n, (i): V3 => { const a = (Math.floor(rnd(i, 1) * 28) + 0.5) / 28 * 6.2832 + (rnd(i, 2) - 0.5) * 0.06, r = 18.6 + 2.6 * rnd(i, 3); return [r * Math.cos(a), r * Math.sin(a), -DEEP + 0.1] }, { color: [3.2, 1.5, 0.4], rise: [0, 0, 5], life: 1.6, size: 0.05, wander: 0.6 })
const rim = (k: number, z: number): V3 => { const a = rnd(k, 1) * 6.283; return [23 * Math.cos(a), 23 * Math.sin(a), z] }
export const fallAir: Emitter[] = [slots(keys + 0.8, cue('keep 7')), ...[1, 2, 3, 4].map((i) => burst(WROTE(i), 130, (k) => rim(k, -DEEP - 0.9 * (i - 0.5)), { speed: 2.4, up: [0, 0, 2], g: [0, 0, -3], color: AMBER, life: 0.9, size: 0.05 }))]
export const blindAir: Emitter[] = [
    slots(cue('again 4 The same') - 0.2, D.up + 0.6), slots(D.wait, cue('again 8')), burst(D.last, 260, (k) => rim(k, -DEEP + 0.45), { speed: 2.6, up: [0, 0, 3], g: [0, 0, -3], color: AMBER, life: 1.3, size: 0.05 }),
    ...[0, 1, 2].map((r) => burst(D.three + r * 0.2, 90, (k) => rim(k, -0.45 - r * 0.9), { speed: 1.6, g: [0, 0, -2], color: AQUA, life: 1.0, size: 0.035 })),
    // The glass goes out near the camera: splinters of light.
    ...Array.from({ length: 12 }, (_, k) => burst(D.dark + D.long * (0.715 + 0.0185 * k), 60, (i) => rim(i, -DEEP + 60 - k * 5 - rnd(i, 3) * 4), { speed: 3, g: [0, 0, -9], color: k % 2 ? [2.6, 0.6, 0.15] : AQUA, life: 1.2, size: 0.045 })),
    // The light that goes round again throws sparks.
    ...Array.from({ length: 26 }, (_, k) => burst(D.wait + 0.2 + 2.6 * k / 26, 40, (i): V3 => { const a = (k / 26 - 0.25) * 6.2832; return [23.2 * Math.cos(a), 23.2 * Math.sin(a), -DEEP + 8 + rnd(i, 4) * 40] }, { speed: 2.6, g: [0, 0, -5], color: AMBER, life: 0.9, size: 0.04 })),
]
/** The small letter at the top, as a light. */
export const blindExtra = (t: number): Extra[] => { const u = t - D.flip; return u < 0 || t > D.rise + 0.3 ? [] : [{ kind: 'halo', x: 3.29, y: 0.60, w: 0.04, h: 0.04, color: [1.0, 0.16, 0.10], a: 2.4 * Math.exp(-u * 1.2) + 0.5, reach: 0.35 + 0.9 * Math.exp(-u * 3) }] }
void on
