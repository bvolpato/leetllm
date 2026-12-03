// The riddle: five blocks, an empty mark, two guesses; the tower is stopped half way; the name; the tower with its floors; the road map.
import { cameraPath, textWidth, type CameraPose } from 'vizmatic/stage'
import type { Spark } from '../transformer-2/lib/fx'
import { cap, EVE, GOLD, go, guess, board, boardZ, lerp, on, partX, PARTS, STRIP_Y, times, wide, type Over } from '../transformer-2/lib/kit'
import { AT, cue as c } from '../transformer-2/lib/times'
import { BLOCK_Y, colX, paneZ, slabZ, world, type Sign } from './tower-model'

const WORDS = ['Everyone', 'loves', 'the', 'comedian', 'Robin'].map((s) => c(`hook 0 ${s}`))
const last = c('hook 1 last'), what = c('hook 1 What'), hood1 = c('hook 1 Hood'), will1 = c('hook 1 Williams'), will2 = c('hook 2 Williams'), stop = c('hook 2 stop'), half = c('hook 2 half'), hood2 = c('hook 2 Hood'), how = c('hook 3 How'), T = c('hook 3 transformer'), letter = c('hook 3 letter'), chat = c('hook 3 ChatGPT'), tower = c('hook 4 tower'), floor1 = c('hook 4 floor'), layer = c('hook 4 layer'), q1 = c('hook 5 words'), q2 = c('hook 5 happens'), q3 = c('hook 5 next'), up = c('hook 5') + 8.75
const LAND = 0.34, DOWN = will2 + 0.3
const FIRST: CameraPose = { eye: [5.9, -7.9, 0.75], target: [2.1, 0, 6.5], lens: 560, focus: [colX(4), BLOCK_Y - 0.3, 0.6], aperture: 0.012 }
const ROW: CameraPose = { eye: [1.9, BLOCK_Y - 14.0, 2.3], target: [1.9, 0.3, 2.95], lens: 1740, focus: [1, BLOCK_Y - 0.3, 0.5], aperture: 0.02 }
const MARK: CameraPose = { eye: [4.4, BLOCK_Y - 10.2, 1.7], target: [5.0, 0, 2.25], lens: 1620, focus: [5, BLOCK_Y - 0.3, 0.6], aperture: 0.025 }
const SIX: CameraPose = { eye: [8.6, -12.0, paneZ(6) + 0.55], target: [7.2, 0, paneZ(6) + 0.25], lens: 1720, focus: [7, -1, paneZ(6)], aperture: 0.015 }
const BOTH: CameraPose = { eye: [13.5, -25, 2.4], target: [6.4, 0, 8.4], lens: 1250, focus: [6, -2, 6], aperture: 0 }
const NAME: CameraPose = { eye: [0.4, -43, 12.9], target: [0.4, 0, 12.9], lens: 1300, focus: [0, -6, 8], aperture: 0 }
export const TALL: CameraPose = { eye: [8.6, -52, 5.5], target: [9.4, 0, 15.2], lens: 1420, focus: [2, -1, 12], aperture: 0 }
const cam = () => cameraPath([
    [0, FIRST], [1.25, { ...FIRST, eye: [5.85, -8.1, 0.77] }], [WORDS[0]! - 0.1, { eye: [-6.6, BLOCK_Y - 4.7, 1.25], target: [0.9, BLOCK_Y + 0.5, 0.8], lens: 1000, focus: [0, BLOCK_Y - 0.3, 0.6], aperture: 0.012 }], [WORDS[4]! + 0.45, { eye: [1.5, BLOCK_Y - 4.6, 1.15], target: [4.3, BLOCK_Y + 0.4, 0.8], lens: 1000, focus: [4, BLOCK_Y - 0.3, 0.6], aperture: 0.015 }], [c('hook 1') + 0.15, ROW], [last + 0.7, { ...ROW, eye: [2.1, BLOCK_Y - 13.4, 2.25] }], [what + 0.1, MARK], [will2 - 0.6, { ...MARK, eye: [4.45, BLOCK_Y - 9.9, 1.68] }], [stop + 0.05, { ...MARK, eye: [4.5, BLOCK_Y - 9.8, 1.7] }],
    [stop + 0.45, { eye: [8.0, -12.0, 5.4], target: [5.4, 0, 6.0], lens: 1500, focus: [4, -1, 6] }], [half + 0.5, SIX], [how - 0.15, { ...SIX, eye: [8.5, -11.8, paneZ(6) + 0.55] }], [how + 1.5, BOTH], [T - 0.35, { ...BOTH, eye: [13.2, -25.4, 2.4] }], [T + 0.75, NAME], [tower - 0.25, { ...NAME, eye: [0.4, -42.2, 12.9] }], [tower + 1.0, { eye: [10.2, -11.5, 3.1], target: [3.0, 0, 3.5], lens: 980, focus: [4, -1, 3], aperture: 0.012 }], [layer + 0.05, { eye: [10.0, -11.0, 3.4], target: [3.0, 0, 3.6], lens: 980 }], [layer + 1.3, { eye: [11.0, -14.5, 29.0], target: [2.6, 0, 26.0], lens: 900, focus: [4, -1, 26], aperture: 0 }], [c('hook 5 Three') + 0.5, TALL], [q1 - 0.15, { eye: [7.4, -17, 2.8], target: [4.6, -1, 2.5], lens: 1080, focus: [3, -3, 1], aperture: 0.01 }], [q1 + 1.2, { eye: [7.2, -16.6, 2.8], target: [4.6, -1, 2.5], lens: 1080 }], [q2 - 0.1, { eye: [12.5, -24, 14.5], target: [5.2, 0, 15.6], lens: 1050, focus: [4, -1, 15], aperture: 0 }], [q2 + 1.2, { eye: [12.3, -23.6, 15.0], target: [5.2, 0, 15.8], lens: 1050 }], [q3 - 0.05, { eye: [12.0, -17, 32.6], target: [4.9, 0, 30.2], lens: 1000, focus: [4, -1, 30] }], [q3 + 0.8, { eye: [11.8, -16.6, 32.6], target: [4.9, 0, 30.2], lens: 1000 }], [up + 0.1, TALL], [AT.numbers, { ...TALL, eye: [8.4, -51, 5.7] }], [AT.numbers + 1, { ...TALL, eye: [8.4, -51, 5.7] }],
], { hand: 0.0006 })

// ── The letters of the name ─────────────────────────────────────────────────
const CAP = 2.5, TY = -10, TZ = 2.3, GZ = TZ + 3.35, FALLS = chat + 0.75, GLY = { t: () => wide('T', CAP), tr: () => wide('TRANSFORMER', CAP), gp: () => wide('ChatGP', CAP) }
const left = (t: number) => lerp(0.4 - GLY.tr() / 2, 0.4 - (GLY.tr() + GLY.gp() + 0.1) / 2 + GLY.gp() + 0.1, go(t, chat - 0.25, 0.45))
const signs = (): Sign[] => {
    const gone = (t: number) => 1 - go(t, tower - 0.2, 0.4), off = (dx: () => number) => (t: number) => [left(t) + dx(), TY, TZ] as const, hx = 3.75, wx = 7.0, gz = 2.5
    return [
        { text: '?', x: colX(5), z: 1.15, y: BLOCK_Y, size: 0.95, amber: true, show: on(what, will2 - 0.1) },
        { text: 'Hood', glass: true, x: hx, z: gz, y: BLOCK_Y, size: 0.42, show: on(hood1, will2, 0.3) }, { text: 'Williams', glass: true, x: wx, z: gz, y: BLOCK_Y, size: 0.42, show: (t) => Math.min(go(t, will1, 0.3), t < will2 ? 1 : 0), at: (t) => [lerp(wx, colX(5), go(t, will2 - 0.35, 0.35)), BLOCK_Y, gz] },
        ...board(6, half + 0.15, T + 0.1, (t) => go(t, hood2 - 0.1, 0.3), { line: false, h: 1.15 }), guess('Hood', 6, hood2, T + 0.2, { size: 0.55, amber: true, dz: 0 }),
        { text: 'T', x: 0, z: TZ, size: CAP, show: (t) => Math.min(t > T + 0.05 ? 1 : 0, gone(t)) * (1 - go(t, letter, 0.15)), at: off(() => GLY.t() / 2) }, { text: 'T', x: 0, z: TZ, size: CAP, amber: true, show: (t) => Math.min(go(t, letter, 0.15), gone(t)), at: off(() => GLY.t() / 2) },
        { text: 'RANSFORMER', x: 0, z: TZ, size: CAP, show: (t) => Math.min(t > T + 0.05 ? 1 : 0, gone(t)), wipe: (t) => Math.max(0, Math.min(1, (t - T - 0.15) / 0.75)), at: off(() => GLY.t() + 0.07 + wide('RANSFORMER', CAP) / 2) },
        // The word stands over it, with its T over the T, and a T of light falls from the one into the other.
        { text: 'ChatGP', x: 0, z: GZ, size: CAP, show: (t) => Math.min(go(t, chat - 0.05, 0.3), gone(t)), at: (t) => [left(t) + 0.45 - GLY.gp() / 2, TY, GZ] }, { text: 'T', x: 0, z: GZ, size: CAP, amber: true, show: (t) => Math.min(go(t, chat + 0.1, 0.3), gone(t)), at: (t) => [left(t) + GLY.t() / 2, TY, GZ] },
        { text: 'T', x: 0, z: TZ, size: CAP, amber: true, show: (t) => (t > FALLS && t < FALLS + 0.36 ? 1 : 0), at: (t) => [left(t) + GLY.t() / 2, TY - 0.1, lerp(GZ, TZ, Math.min(1, (t - FALLS) / 0.34) ** 2)] },
    ]
}
export const hookWorld = () => world({
    name: 'hook', camera: cam(), samples: 16, signs: signs(),
    hour: (t) => ({ ...EVE, line: lerp(lerp(16.5, 18, go(t, stop, 1)), 25, go(t, how, 2)), sky: lerp(lerp(0.66, 0.54, go(t, stop, 1.5)), 0.40, go(t, T, 3)), face: 0.95 }),
    power: () => 0,
    blocks: (t) => (t < will2 ? 5 : 6), drop: (t) => (t < LAND ? 2.9 * (1 - ((t + 0.16) / (LAND + 0.16)) ** 2) : t < will2 ? 0.07 * Math.exp(-(t - LAND) * 9) * Math.abs(Math.sin((t - LAND) * 22)) : t < DOWN ? 2.05 * (1 - ((t - will2) / 0.3) ** 2) : t < up ? 0.1 * Math.exp(-(t - DOWN) * 9) * Math.abs(Math.sin((t - DOWN) * 22)) : -1.15 * go(t, up, 0.9)),
    blockLit: (t, k) => (k < 5 ? Math.max(0.22 * (go(t, WORDS[k]!, 0.2) - go(t, last, 0.4)), 0.6 * Math.max(0, 1 - Math.abs(t - WORDS[k]! - 0.3) / 0.5)) + (k === 4 ? 0.85 * Math.min(go(t, last, 0.3), 1 - 0.7 * go(t, what, 0.5)) * (1 - go(t, stop, 0.5)) : 0) : k === 5 ? 0.9 * Math.exp(-Math.max(0, t - DOWN) * 0.5) * (t > will2 ? 1 : 0) : 0),
    markLit: (t) => [5, Math.min(go(t, what, 0.3), 1 - go(t, DOWN, 0.3))], here: (t) => [slabZ(7) - 0.32, Math.min(go(t, stop + 0.4, 0.4), 1 - go(t, T - 0.4, 0.5))], floors: (t) => (t < stop || t > T ? -9 : (t - stop - 0.2) / 0.14),
    lines: (t) => [0.9 * Math.min(go(t, q1, 0.3), 1 - 0.75 * go(t, q2, 0.4)), t < layer ? 1 : 1 + 11.6 * Math.min(1, (t - layer) / 1.1), Math.min(go(t, floor1, 0.25), 1) * (1 - 0.72 * (go(t, c('hook 5 Three'), 0.6) - go(t, q2, 0.3)) - 0.5 * go(t, q3, 0.5)), go(t, q3, 0.3)],
    gathers: [[T - 0.55, 1.35, (i) => [colX(i % 5) + (((i * 0.6180339) % 1) - 0.5) * 1.6, -0.3, paneZ(1 + (i % 12)) + (((i * 0.7548776) % 1) - 0.5)], (i) => { const u = (i * 0.6180339) % 1; return [0.4 - GLY.tr() / 2 + GLY.tr() * u, TY, TZ + (((i * 0.7548776) % 1) - 0.5) * CAP * 0.8] }]],
    sparks: [{ t: LAND, at: [colX(4), BLOCK_Y - 0.4, 0.1], power: 1.3 }, { t: DOWN, at: [colX(5), BLOCK_Y - 0.4, 0.1], power: 1.4 }, { t: hood2, at: [6.7, -1.1, boardZ(6)], power: 0.8 }, { t: letter, at: [-11, TY, 1.4], power: 1.6 }, { t: FALLS + 0.34, at: [-7.2, TY, 2.4], power: 2.4 }, ...Array.from({ length: 12 }, (_, i): Spark => ({ t: layer + i * 0.1, at: [5.4, -1.2, slabZ(i + 1)], n: 12, power: 0.5 }))],
})
times('Everyone ·loves ·the ·comedian ·Robin', 'hook 0'); times('?', 'hook 1'); times('·Hood ?', 'hook 1'); times('·Williams ?', 'hook 1'); times('·Williams', 'hook 2'); times('guess: ·Hood', 'hook 2'); times('TRANSFORMER', 'hook 3'); times('ChatGPT', 'hook 3')
/** A line of the road map: it stands beside its part of the tower, and then it goes up and is a part of the strip. */
const road = (i: number, z: number): Over[] => { const w = () => textWidth(PARTS[i]!, 64, { font: 'sans', weight: 700 }) / 2 + 24; return cap(PARTS[i]!, 'hook 5', 0, 0, { off: up + 1.28, spot: [6.2, i === 0 ? -3.4 : -1, z], way: (t, p) => { const u = go(t, up + 0.05 + (2 - i) * 0.13, 0.66), x = (p?.[0] ?? 0) + w(), y = p?.[1] ?? 220 - 220 * i; return [lerp(x, partX(i), u), lerp(y, STRIP_Y, u), lerp(64, 44, u)] } }) }
export const HOOK_OVER: Over[] = [
    ...cap('AI model: GPT-2 (2019)', 'hook 0', 890, -440, { align: 'right', size: 54 }), ...cap('stop half way', 'hook 2', -120, -330, { align: 'left', size: 70 }), ...cap('Hood → Williams?', 'hook 3', 560, 60), ...cap('layer = one floor', 'hook 4', 300, -330, { align: 'left', ink: GOLD }),
    ...road(0, 1.3), ...road(1, 15.6), ...road(2, 30.5),
]
