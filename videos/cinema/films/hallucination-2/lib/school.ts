// Models in training, away from the test: points fall for what is right, and the beams go more and more to the trees.
import { hash, type Node } from 'vizmatic/stage'
import { fall } from './air'
import { cut, type Leg } from './camera'
import { HOURS } from './hours'
import { stay } from './hook'
import { kit, type Item } from './kit'
import { keepBlock } from './likely'
import { orchard, type V3 } from './orchard'
import { frame } from './place'
import { P } from './points'
import { word } from './props'
import { clamp, cue, go, lerp, row, smooth } from './times'

const rnd = (i: number, k: number) => hash(i * 1.37 + k * 17.3, k), O = frame(292), OUT = O.out, RT = O.tan, at = (r: number, f: number, z: number): V3 => { const b = O.by(-11 + f, 0, 0); return [b[0] + RT[0] * r, b[1] + RT[1] * r, z] }, YAW = Math.PI - Math.atan2(-OUT[0], -OUT[1])
export const T0 = P.school + 0.4, LEARN = cue('points 13 So') - 0.2, N = 5, X = (i: number): number => (i - 2) * 3.0, BEAT = 0.46
/** How often each model guesses at first: half of the answers go to the small gates. The argument of the researchers: in training, more and more guess. */
const P0 = [0.90, 0.40, 0.25, 0.55, 0.40]
const guesses = (i: number, n: number, t: number): boolean => rnd(i * 31 + n, 5) < lerp(P0[i]!, 1.02, clamp((t - LEARN + 0.9) / 2.4))
function items(t: number): Item[] {
    const out: Item[] = []
    for (let i = 0; i < N; i++) {
        const x = X(i), ph = (t - T0) / BEAT + 0.37 * i, n = Math.max(0, Math.floor(ph)), u = ph - n, g = guesses(i, n, T0 + n * BEAT), on = t > T0 && u < 0.75 ? 1 : 0, ans = on && g ? 1 : 0
        out.push({ tone: 'graphite', form: 'column', at: at(x, 0, 0.46), half: [0.95, 0.95, 0.46], group: 0, lit: ans })
        // A lantern over the desk.
        out.push({ tone: 'lantern', form: 'lantern', at: [...at(x - 0.62, -1.55, 1.52 + 0.03 * Math.sin(t * 1.2 + i))] as unknown as V3, half: [0.17, 0.10, 0.22], tint: 1, lit: 0.95, yaw: YAW, roll: 0.05 * Math.sin(t * 1.1 + i), group: 3 }, { tone: 'wood', at: at(x - 0.62, -1.42, 0.95), half: [0.02, 0.02, 0.95], group: 3 })
        // A small gate beside it, with its name: the beams of a model that does not guess end here.
        for (const s of [-1, 1]) out.push({ tone: 'wood', at: at(x + 0.62 * s, 2.3, 0.62), half: [0.05, 0.05, 0.62], yaw: YAW, group: 1 })
        out.push({ tone: 'plate', at: at(x, 2.25, 1.36), half: [0.98, 0.03, 0.20], yaw: YAW, word: 'I do not know', cap: 0.18, group: 1 })
        // The desk stands on four legs, and its bowl beside it.
        out.push({ tone: 'wood', at: at(x, -1.75, 0.44), half: [0.66, 0.40, 0.03], yaw: YAW, group: 0 })
        for (const [dx, dy] of [[-0.58, -0.33], [0.58, -0.33], [-0.58, 0.33], [0.58, 0.33]] as const) out.push({ tone: 'wood', at: at(x + dx, -1.75 + dy, 0.21), half: [0.035, 0.035, 0.21], yaw: YAW, group: 0 })
        out.push({ tone: 'wood', form: 'bowl', at: at(x + 0.98, -1.75, 0.42), half: [0.30, 0.30, 0.30], group: 0 })
        if (on) { const a = at(x, 0.4, 0.8), tree = rnd(i * 17 + n, 2), b = g ? at(x + (tree - 0.5) * 4.5, 10.6, 1.0 + 1.2 * rnd(i + n, 3)) : at(x, 2.1, 0.8), e = smooth(u * 3), p: V3 = [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)], d: V3 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], l = Math.max(0.05, Math.hypot(...d)), X_: V3 = [d[0] / l, d[1] / l, d[2] / l], Z_: V3 = (() => { const c: V3 = [-X_[1], X_[0], 0], m = Math.hypot(...c) || 1, y: V3 = [c[0] / m, c[1] / m, 0]; return [X_[1] * y[2] - X_[2] * y[1], X_[2] * y[0] - X_[0] * y[2], X_[0] * y[1] - X_[1] * y[0]] })(); out.push({ tone: 'amber', at: [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2, (a[2] + p[2]) / 2], half: [l / 2, 0.022, 0.022], x: X_, z: Z_, lit: 2.6 * (1 - smooth((u - 0.5) * 4)), group: 2 }) }
        // The sheet of the test is stamped: a check is a point, and the coin falls into the bowl. No answer, and the sheet stays white.
        const ok = g && rnd(i * 13 + n, 7) < 0.25; out.push({ tone: 'paper', form: 'sheet', at: at(x, -1.75, 0.48 + 0.4 * Math.max(0, 0.25 - u)), half: [0.30, 0.004, 0.38], yaw: YAW, pitch: 1.45, ...(t > T0 && u > 0.2 && g ? { mark: ok ? 'check' as const : 'cross' as const, marked: 1 } : {}), group: 0 })
        let coins = 0; for (let m = 0; m < n; m++) if (guesses(i, m, T0 + m * BEAT) && rnd(i * 13 + m, 7) < 0.25) coins++
        for (let c = 0; c < Math.min(16, coins); c++) { const ring = Math.floor(c / 5), a = c * 2.4; out.push({ tone: 'tin', form: 'column', at: at(x + 0.98 + 0.12 * Math.cos(a), -1.75 + 0.12 * Math.sin(a), 0.16 + 0.045 * ring), half: [0.085, 0.085, 0.02], lit: 0.25, group: 0 }) }
        if (ok && u > 0.3) out.push({ tone: 'tin', form: 'column', at: at(x + 0.98, -1.75, 0.42 + 2.4 * Math.max(0, 0.75 - u)), half: [0.10, 0.10, 0.02], roll: u * 5, lit: 0.6, group: 0 })
    }
    return out
}
/** The two blocks go on along the ring: what question one gave, and the guesses. */
const DAY = (t: number): number => 330 + 8.5 * clamp((t - P.keep) / 3.4), put = (t: number): V3 => frame(DAY(t)).by(-3.2, 0, 0.75)
function carried(t: number): Item[] {
    if (t < P.keep - 0.1) return []
    const a = frame(DAY(t)).tan, yaw = Math.atan2(-a[0], a[1]), p = put(t), l = go(t, cue('points 14 guesses') - 0.45, 0.45), w = row('points.keep').text
    return [keepBlock({ at: p, yaw, group: 3, half: [1.05, 0.13, 0.36], cap: 0.150 }), { tone: 'block', at: [p[0], p[1], p[2] + 0.36 + 0.21 + 1.4 * (1 - l)], half: [word(w, 0.19) / 2 + 0.14, 0.13, 0.205], word: w, cap: 0.19, yaw, lit: 0.5 * go(t, cue('points 14 guesses'), 0.2) * (1 - go(t, cue('points 14 guesses') + 0.8, 0.8)), gone: 1 - go(t, cue('points 14 guesses') - 0.55, 0.2), group: 3 }]
}
const behind = (t: number) => ({ eye: frame(DAY(t) - 5.2).by(-4.3, 0, 1.9), target: [put(t)[0] * 0.99, put(t)[1] * 0.99, 1.25] as V3, lens: 1300, focus: 4.2, aperture: 0.008 })
export const SCHOOL_LEGS: Leg[] = [
    cut(P.school, { eye: at(-6.6, -5.0, 1.9), target: at(-1.5, 0.6, 0.95), lens: 1150, focus: 6.4, aperture: 0.006 }), { at: P.school + 0.03, seconds: LEARN - P.school - 0.1, to: { eye: at(0.2, -5.2, 1.8), target: at(0.6, 0.8, 0.95), lens: 1150, focus: 5.6, aperture: 0.006 }, ease: (u) => u }, { at: LEARN - 0.05, seconds: 1.6, to: { eye: at(3.2, -7.2, 3.4), target: at(0.4, 4.0, 1.2), lens: 1020, aperture: 0.003, focus: 9 } }, stay(LEARN + 1.55, P.keep, { eye: at(2.4, -7.0, 3.2), target: at(0.4, 4.2, 1.2), lens: 1020, aperture: 0.003, focus: 9 }),
    cut(P.keep, behind(P.keep + 0.03)), { at: P.keep + 0.03, seconds: 2.8, to: behind(P.keep + 2.8), ease: (u) => u },
]
export function school(view: (t: number) => unknown): Node {
    const k = kit({ words: ['a likely birthday,', 'true or not', 'guesses', 'I do not know'], most: 240, groups: 4, items: (t) => [...(t < P.keep + 1 ? items(t) : []), ...carried(t)] })
    return orchard({ name: 'school', hour: () => HOURS.lamps, camera: view as never, near: 15, clear: 1.2, samples: { film: 16, least: 6, most: 28 }, exposure: 1.0, run: () => 0.3, most: { lamps: 8 }, lamps: (t) => (t < P.keep + 0.4 ? [0, 1, 2, 3, 4].map((i) => [...at(X(i) - 0.62, -1.55, 1.52), 0, 1.5] as unknown as readonly [number, number, number, number, number]) : [[...put(t).slice(0, 2), 1.75, 0, 1.2] as unknown as readonly [number, number, number, number, number]]), wind: 1.0, lit: (t, d) => (t > T0 && t < P.keep && Math.abs(d - 292) < 14 && rnd(d + Math.floor((t - T0) / BEAT) * 31, 1) < 0.22 ? 0.7 : 0), extra: k.extra, scene: k.scene, ground: k.ground, textures: k.textures, uniforms: { ...k.uniforms, kitSun: 0, keyAt: at(2, -7, 5), keyColor: [0.55, 0.44, 0.34] } as never, points: { flakes: fall({ n: 420, low: [frame(336).by(-9, 0, 0)[0] - 7, frame(336).by(-9, 0, 0)[1] - 9, 0], high: [frame(336).by(-3, 0, 0)[0] + 7, frame(336).by(-3, 0, 0)[1] + 9, 7], way: [0.4, 0.5, -0.6], size: [0.008, 0.018], color: (i) => (i % 3 ? [0.9, 0.92, 1.0] : [1.0, 0.76, 0.80]), strength: 0.7, cover: 0.9, sway: 0.4, on: (t) => (t > P.keep ? 1 : 0) }) } })
}
