// The words that fly, and what is in the air of the page, of the shaft and of its inside. All times are cues.
import { hash, textWidth } from 'vizmatic/stage'
import { SAID as SAY } from '../lib/hook'
import { clamp } from '../lib/kit'
import { P as REC } from '../lib/recap'
import { cue } from '../lib/times'
import { burst, motes, stream, type Emitter, type V3 } from './air'
import type { FlyPose } from './fly'
import { LINES } from './first'
import { axes, type Pose } from './mouth'
import type { Fx } from './relief'

export const B: Pose = { eye: [4.6, -13.6, 8.6], target: [6.9, 6.0, -0.4], lens: 1500 }, M: Pose = { eye: [-4, -16, 40], target: [-0.6, 8, -79], lens: 1080, center: [0, -40] }
const rnd = (i: number, k: number) => hash(i * 2.31 + k * 11.3, k + 7), serif = (s: string) => textWidth(s, 100, { font: 'serif', weight: 600 })
const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u) }
const lerp = (a: V3, b: V3, u: number): V3 => [0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * u) as unknown as V3
const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
const bezier = (p: readonly V3[], u: number): V3 => { const w = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3]; return [0, 1, 2].map((k) => p.reduce((s, q, i) => s + q[k]! * w[i]!, 0)) as unknown as V3 }
/** A place of the layout on the board of a camera, in the world. */
const onBoard = (p: Pose, db: number, x: number, y: number): V3 => { const { r, u, f } = axes(p), k = db / p.lens, X = (x - (p.center?.[0] ?? 0)) * k, Y = -(y - (p.center?.[1] ?? 0)) * k; return [0, 1, 2].map((i) => p.eye[i]! + f[i]! * db + r[i]! * X + u[i]! * Y) as unknown as V3 }

// ── The words of the page go into the model ─────────────────────────────────
interface Word { text: string; at: V3; cap: number }
let page_: Word[] | null = null
/** The first words of the page, where they are printed. A font must be there, so this is made when it is used. */
const page = (): Word[] => {
    if (page_) return page_
    const out: Word[] = []
    for (const [row, line] of ['Alice was beginning to get very', ...LINES].entries()) { const size = row === 0 ? 66 : 46, y = row === 0 ? 4.7 : 3.85 - (row - 1) * 0.66; let x = -3.9; for (const w of line.split(' ')) { const width = textWidth(w, size, { font: 'serif' }) / 100; if (out.length < 13) out.push({ text: w, at: [x + width / 2, y, 0.12], cap: size / 100 * 0.68 }); x += width + textWidth(' ', size, { font: 'serif' }) / 100 } }
    return page_ = out
}
const PULL = cue('hook 0 gets') - 0.1, GO = 2.0, leave = (i: number) => PULL + i * 0.19, slot = (i: number): V3 => { const a = (0.62 + 0.105 * (3 - i % 4)) * Math.PI; return [3 + 19.7 * Math.cos(a), 33 + 19.7 * Math.sin(a), -1.6] }
const bAxes = axes(B)
type Words = [readonly string[], (i: number, t: number) => FlyPose | null, (s: string) => number]
export const firstWords = (): Words => [page().map((w) => w.text), (i, t) => {
    const u = (t - leave(i)) / GO, w = page()[i]!
    if (u < -0.12 || u > 1) return null
    const x = clamp(u), e = x * x * (2.2 - 1.2 * x), to = slot(i), at = bezier([w.at, [-4.9 + 2.3 * (i % 4), w.at[1] - 0.5, 3.0 + 1.2 * (i % 2)], [to[0] - 3 + 2.2 * (i % 4), to[1] - 14, 5.4 + 2.5 * ((i * 2) % 5) / 2], to], e), f = smooth((x - 0.02) / 0.32)
    return { at, right: unit(lerp([1, 0, 0], bAxes.r, f)), up: unit(lerp([0, 1, 0], bAxes.u, f)), size: w.cap * (1 + 1.1 * smooth((x - 0.02) / 0.25) + 1.7 * smooth((x - 0.25) / 0.6)) * (1 - 0.6 * smooth((x - 0.92) / 0.08)), a: smooth((u + 0.12) / 0.12) * (1 - smooth((x - 0.94) / 0.06)), glow: 1.9 + 2.4 * Math.exp(-Math.max(0, u) * 5) + 1.0 * smooth((x - 0.7) / 0.3) }
}, serif]
const CARD = [-240, -30, 120, 290, 460, 640]
export const firstFx = (of: string, t: number): Fx | undefined => { const m = /^w(\d)/.exec(of); if (!m || t > cue('hook 2')) return undefined; const u = clamp((t - SAY[Number(m[1])]!) / 0.42), k = (1 - u) ** 3, b = Math.sin(Math.min(1, u) * Math.PI) * 26; return { dx: -(CARD[Number(m[1])]! + 230) * 0.5 * k, dy: -330 * k - b * (1 - k) } }
const AMBER: V3 = [3.0, 1.5, 0.4]
const firstDust: Emitter[] = [
    motes(150, [-8, -9, 0.3], [14, 12, 5], [1.2, 1.0, 0.6], 0.018, () => 0.8, 3), motes(70, [-30, 12, 0.5], [34, 60, 14], [1.0, 0.85, 0.5], 0.07, () => 0.7, 4),
]
export const firstAir = (): Emitter[] => [
    ...firstDust,
    ...page().flatMap((w, i) => [burst(leave(i), 12, (k): V3 => [w.at[0] + (rnd(k + i, 1) - 0.5) * 0.9, w.at[1] + (rnd(k + i, 2) - 0.5) * 0.3, 0.12], { speed: 0.8, up: [0, 0, 1.2], g: [0, 0, -0.6], color: AMBER, life: 0.9, size: 0.014 }), burst(leave(i) + GO - 0.06, 18, () => slot(i), { speed: 5, up: [0, 0, 4], g: [0, 0, -9], color: AMBER, life: 0.9, size: 0.085 })]),
    ...SAY.flatMap((at, i) => [stream(at - 0.12, at + 0.12, 46, (k): V3 => slot(k + i * 7), () => onBoard(B, 15, CARD[i]!, -4), { color: () => AMBER, life: 0.42, bow: [0, -2, 4], size: 0.05, arrive: true }), burst(at + 0.16, 70, (k): V3 => onBoard(B, 14.6, CARD[i]! + (rnd(k, 5) - 0.5) * 200, -4 + (rnd(k, 6) - 0.5) * 90), { speed: 1.6, up: [0, 0, 0.6], g: [0, 0, -3], color: AMBER, life: 0.8, size: 0.018 })]),
]
export const lastAir = firstDust

/** Lights of insects in the meadow at night. */
export const fieldAir: Emitter[] = [motes(60, [-8, -11, 0.2], [8, 8, 2.6], [1.5, 1.1, 0.35], 0.035, () => 0.9, 21, [0.12, 0.05, 0.04]), motes(90, [-8, -13, 0.2], [10, 14, 5], [0.5, 0.8, 0.9], 0.012, () => 0.6, 22), motes(70, [-20, -14, 0.3], [22, 60, 4], [1.6, 1.15, 0.35], 0.05, () => 0.9, 23, [0.2, 0.1, 0.06])]
// ── The words fall into the bare shaft: each one is a ring ──────────────────
/** When the first word is a ring. The shader closes the next one every 0.055 s. */
export const CLOSE = cue('hook 4 memory')
/** When the shaft fills with keys and values. */
export const FILLS = cue('hook 4 K') - 0.4
const FALLING = ['Alice', 'was', 'beginning', 'to', 'get', 'very', 'tired', 'of', 'sitting', 'by', 'her', 'sister', 'on', 'the', 'bank', ',', 'and', 'of', 'having', 'nothing', 'to', 'do', ':', 'once'], mAxes = axes(M), ring = (i: number): V3 => { const a = (0.25 - ((i + 3) % 5 - 2) * 0.045) * 2 * Math.PI; return [23 * Math.cos(a), 23 * Math.sin(a), -(i + 3.5) * 0.9] }
export const mouthWords: Words = [FALLING, (i, t) => {
    const u = (t - (CLOSE + i * 0.055 - 1.25)) / 1.25
    if (u < 0 || u > 1.04) return null
    const x = clamp(u), e = x * x * (2 - x), to = ring(i), from: V3 = [-3 + (rnd(i, 1) - 0.5) * 22, -33 + 6 * rnd(i, 2), 2], at = bezier([from, [from[0] * 0.9, -20, 22 + 5 * rnd(i, 3)], [to[0] * 0.5 + (rnd(i, 4) - 0.5) * 12, 8, 15 + 6 * rnd(i, 5)], to], e)
    return { at, right: unit(lerp(mAxes.r, [1, 0, 0], smooth((x - 0.8) / 0.2))), up: unit(lerp(mAxes.u, [0, 0, 1], smooth((x - 0.8) / 0.2))), size: 1.5 * (1 - 0.45 * smooth((x - 0.6) / 0.4)), a: smooth(u / 0.12) * (1 - smooth((u - 0.97) / 0.07)), glow: 1.5 + 2.2 * smooth((x - 0.8) / 0.2) }
}, serif]
export const mouthAir: Emitter[] = [
    motes(160, [-24, -24, -60], [24, 24, 14], [1.1, 0.95, 0.65], 0.06, () => 0.6, 5),
    ...FALLING.map((_, i) => burst(CLOSE + i * 0.055, 34, (k): V3 => { const p = ring(i); return [p[0] + (rnd(k, 1) - 0.5) * 3, p[1] - 0.3, p[2] + (rnd(k, 2) - 0.5) * 0.6] }, { speed: 4.5, g: [0, 0, -7], color: AMBER, life: 0.9, size: 0.07 })),
    ...Array.from({ length: 14 }, (_, k) => burst(FILLS + k * 0.085, 60, (i): V3 => { const a = (k / 14 - 0.25) * 2 * Math.PI; return [23.4 * Math.cos(a), 23.4 * Math.sin(a), -(rnd(i, 3) ** 2) * 60] }, { speed: 2.5, g: [0, 0, 2], color: AMBER, life: 1.0, size: 0.06 })),
]
/** The recap: sparks while all is made, one ring of light that falls in, and red sparks at the rim. */
export const pathAir: Emitter[] = [
    motes(160, [-24, -24, -60], [24, 24, 14], [1.1, 0.95, 0.65], 0.06, () => 0.6, 5),
    ...[REC.made, REC.again].flatMap((at) => Array.from({ length: 14 }, (_, k) => burst(at + k * 0.14, 50, (i): V3 => { const a = (k / 14 - 0.25) * 2 * Math.PI; return [23.4 * Math.cos(a), 23.4 * Math.sin(a), -(rnd(i, 3) ** 2) * 60] }, { speed: 2.5, g: [0, 0, 2], color: AMBER, life: 1.0, size: 0.06 }))),
    // The query comes up past all the rings, as wide as the shaft, and goes back down.
    { n: 1400, from: REC.ask, to: REC.kept + 1.6, at: (i, t) => { const v = clamp((t - REC.ask) / 1.9), u = clamp((t - REC.kept + 0.1) / 1.6), a = i / 1400 * 6.2832, z = u > 0 ? -1 - 640 * u ** 4 : -1 - 640 * (1 - v) ** 3; return { at: [22.6 * Math.cos(a), 22.6 * Math.sin(a), z + (rnd(i, 2) - 0.5) * 0.5], light: [2.6, 1.6, 0.6].map((c) => c * smooth(v / 0.1) * (1 - smooth((u - 0.8) / 0.2)) * (0.8 + 0.2 * Math.sin(t * 5 + a * 3))) as unknown as V3, size: 0.17 } } },
    burst(REC.change + 0.05, 420, (i): V3 => { const a = rnd(i, 1) * 6.2832; return [23.6 * Math.cos(a), 23.6 * Math.sin(a), -1 - 3 * rnd(i, 2)] }, { speed: 4, g: [0, 0, -5], color: [3.0, 0.5, 0.2], life: 1.4, size: 0.09 }),
]
// ── Inside ──────────────────────────────────────────────────────────────────
/** Dust around a camera: it stands in the shaft, and the camera goes past it. */
export const dust = (camera: (t: number) => Pose): Emitter => ({ n: 420, from: -1e9, to: 1e9, at: (i, t) => {
    const e = camera(t).eye, v = Math.abs(camera(t + 0.005).eye[2] - camera(t - 0.005).eye[2]) / 0.01, a = rnd(i, 1) * 6.283, r = 21 * Math.sqrt(rnd(i, 2)), z0 = rnd(i, 3) * 90, z = e[2] - 45 + (((z0 - e[2] + 0.3 * t) % 90) + 90) % 90
    return { at: [r * Math.cos(a) + 0.3 * Math.sin(t * 0.7 + i), r * Math.sin(a) + 0.3 * Math.cos(t * 0.6 + i), z], light: [0.55, 0.8, 0.78].map((c) => c * 0.5 / (1 + v / 60)) as unknown as V3, size: 0.035 * (0.5 + rnd(i, 4)) }
} })
