// The riddle: the board at the geyser, the plain with the name, and the three questions.
import { go, lerp, smooth, type Node } from './draw'
import { asked, fx, land, OPEN, type View } from './land'
import { watch } from './board'
import { type Pic } from './kit'
import { hash, letterPath } from './paint'
import { wordAt } from './solid'
import { block } from './draw'
import { cue, opens, row } from './times'

/** The sun stands low under the edge of the storm front, before us: shadows run to us over the wet plain, and the puddles have the gold of the sky. */
export const UNDER = { sunAt: [-0.40, 0.90, 0.155], sunColor: [5.6, 2.8, 0.98], skyHigh: [0.075, 0.110, 0.200], skyLow: [0.30, 0.21, 0.18], frontUp: 0.10, frontDark: [0.012, 0.017, 0.028], frontPale: [0.085, 0.090, 0.108], shelf: 0.55, skyLight: 0.95, bounce: [0.20, 0.12, 0.06], hazeOf: 0.0020, sunGlow: 1, curtains: 0.9, pudLow: 0.015, rainFar: 0.2, wet: 0 } as const
/** Spruces at the edge of the plain. */
const WOODS = Array.from({ length: 13 }, (_, i): [number, number, number, number] => [-34 + i * 6.3 + 5 * hash(i), 62 + 16 * hash(i + 20), 1.4 + 1.3 * hash(i + 40), i * 1.7])
/** The plain of all pairs of weights, before the canyon. */
export function plain(v: View, dark = 0, t = 0, sunny = 0.16): void {
    land(v, { box: OPEN })
    fx({ rise: 0, yaw: 0, hills: 1, dark, mood: { ...UNDER }, sunny, slot: 0.8 * (1 - dark), trees: WOODS })
    for (let i = 0; i < 9; i++) { const u = ((i / 9 + t * 0.028) % 1 + 1) % 1; asked.now?.bursts.push({ at: [-16 + u * u * 34, 120, 2 + u * 46], since: i * 1.9, size: 4 + u * 17, kind: 'cloud', a: 0.75 * Math.min(1, u * 8) * (1 - u) ** 0.8 }) }
}
const board: Pic = { set: 'basin', at: 0, front: watch }
const name = cue('hook 4 gradient', -0.3), over = cue('hook 4', 0.62)
const NAMEV: View = { az: 4, el: 19, k: 26, a: 16.5, b: 13, z: 0, x: 0, y: 70, far: 0.72 }
const named: Pic = {
    set: 'canyon', at: over,
    back: (t) => {
        const u = smooth((t - over) / 5.5), v: View = { ...NAMEV, el: lerp(6, 24, smooth((t - over) / 2.6)), k: lerp(20, 29, u), az: lerp(11, 3, u) }, deep = go(t, name, 0.45), w = (t - name - 0.2) / 1.0
        const cloud = go(t, name - 0.5, 1.2) * (1 - go(t, cue('hook 5', -1.2), 1.0))
        plain(v, 0.22 * cloud, t, lerp(0.16, -0.20, cloud))
        block(0, 0, 2.2, { z: 0, warm: 0.6 })
        if (asked.now) asked.now.carves.push([17, 24.5, 8.6, wordAt('GRADIENT'), smooth(w), 1.5 * deep, 1], [17, 9.5, 8.6, wordAt('DESCENT'), smooth(w - 0.75), 1.5 * deep, 1])
        return []
    },
}
// ── The three questions ─────────────────────────────────────────────────────
const Q = ['hook.q1', 'hook.q2', 'hook.q3'] as const, X0 = -0.6
export const STONES: View = { az: 0, el: 19, k: 84, a: 5.0, b: -9, z: 160, x: 60, y: 60, far: 0.62 }
const YS = [-2.4, -9.2, -14.0] as const, SS = [1.18, 0.94, 0.68] as const
export function stones(t: number, lit: (i: number) => number, gone = 0): void { Q.forEach((id, i) => { const u = smooth((t - row(id).on + 0.28) / 0.5) * (1 - gone), z = SS[i]!, w = letterPath(row(id).text).w / 100 * z / 2 + z * 0.55; if (u > 0.01) { asked.now?.stones.push([X0 + w, YS[i]!, lerp(-1.0, 0.74, u) * z, z, 3 + i, lit(i), 0, 0]); if (u < 1 || t < row(id).on + 1.6) asked.now?.bursts.push({ at: [X0 + w, YS[i]! - 0.5, 0.1], since: t - row(id).on + 0.2, size: 1.5, kind: 'dust', way: [0, -0.5, 0.4] }) } }) }
const ask: Pic = {
    set: 'canyon', at: cue('hook 5', -0.3),
    back: (t) => { const u = smooth((t - cue('hook 5')) / 9), v: View = { ...STONES, k: 84 * (1 + 0.04 * u), y: lerp(76, 54, u), az: lerp(-3, 2, u) }; plain(v, 0, t); block(0, 0, 2.2, { z: 0 }); stones(t, (i) => { const on = row(Q[i]!).on; return 0.25 * go(t, on, 0.3) + 0.75 * go(t, on - 0.05, 0.25) * (1 - go(t, i < 2 ? row(Q[i + 1]!).on : on + 2.2, 0.4)) }); return [] },
}
/** Question one is lit, the other two are dim, and the camera goes over it to the block. */
const one = cue('land 0', -0.15)
const first: Pic = {
    set: 'canyon', at: one,
    back: (t) => { const away = cue('land 1', -1.3), u = smooth((t - away) / 1.5), w = smooth((t - one) / 2.2), p: View = { ...STONES, k: lerp(87.4, 92, w), y: lerp(54, 48, w), az: 2 }, v: View = u > 0 ? { az: lerp(2, 22, u), el: lerp(19, 3.5, u), k: Math.exp(lerp(Math.log(92), Math.log(255), u)), a: lerp(5, 0, u), b: lerp(-9, 0, u), z: lerp(160, 0, u), x: lerp(60, -330, u), y: lerp(48, 250, u), far: lerp(0.62, 0.9, u) } : p; plain(v, 0, t); block(0, 0, lerp(2.2, 2, u), { z: 0, warm: 0.4 + 0.4 * u }); stones(t, (i) => (i === 0 ? go(t, one + 0.1, 0.3) : 0.12), smooth((t - away) / 0.7)); return [] },
}
export const HOOK: Pic[] = [board, named, ask, first]
export { opens }
