// The wall of knobs of one floor. Nobody is there, and eight come out. Then the hall.
import type { SceneFunction } from 'vizmatic/stage'
import { hall } from '../lib/hall'
import { motes, type V3 } from '../lib/dust'
import { GREAT } from '../lib/layout'
import { blank } from '../lib/organ'
import { knobs, KCOLS, KROWS } from '../lib/knobs'
import { rnd } from '../lib/layout'
import { fly, inOut, lin, shots, snap, soft } from '../lib/shot'

// Places of the first eight (column, row), and of the second eight. The great organ has 384 for a floor, and eight of them are drawn (Kimi K2). Which ones is staging.
const FIRST: readonly (readonly [number, number])[] = [[9, 6], [10, 8], [12, 4], [13, 9], [15, 6], [17, 3], [21, 7], [26, 5]]
const SECOND: readonly (readonly [number, number])[] = [[6, 2], [11, 9], [14, 1], [18, 5], [20, 10], [23, 4], [25, 8], [28, 2]]
const THIRD: readonly (readonly [number, number])[] = [[7, 7], [9, 3], [11, 6], [13, 4], [16, 8], [19, 2], [22, 6], [27, 7]]
const R = 115
const place = (c: number, r: number, h: number): V3 => { const a = (c - 15.5) * 6.2 / R; return [Math.sin(a) * (R - h), Math.cos(a) * (R - h), (r + 0.5) * 6.2] }

export const knobsScene: SceneFunction = (s, c) => {
    const snapAt = c.cue('trillion').start, uses = c.cue('it uses').start, nobody = c.beats[1]!.start - 0.15, rest = c.beats[2]!.start - 0.15, end = c.end + 1
    const t0 = 0
    const state = (t: number) => {
        const a = new Float32Array(KCOLS * KROWS)
        FIRST.forEach(([x, y], i) => { const at = snapAt + i * 0.022, tremble = t < at ? (0.05 + 0.05 * Math.sin(t * 33 + i * 2) ) * lin(t, 0.0, 1.3) : 0; a[y * KCOLS + x] = t < uses - 0.15 ? snap(t, at) + tremble : Math.max(0, 1 - inOut(t, uses - 0.12, uses + 0.12)) })
        // The second word of the hook: the first eight go in, and eight others come out.
        THIRD.forEach(([x, y], i) => { const at = uses + i * 0.022; a[y * KCOLS + x] = Math.max(a[y * KCOLS + x]!, snap(t, at) * (1 - inOut(t, nobody, nobody + 0.25))) })
        // Before that, the whole wall shivers a little: something is coming.
        if (t < snapAt) for (let n = 0; n < a.length; n++) if (rnd(n, 61) > 0.72 && a[n] === 0) a[n] = 0.02 * Math.max(0, Math.sin(t * (9 + 9 * rnd(n, 62)) + n)) * lin(t, 0.0, 1.2)
        SECOND.forEach(([x, y], i) => { const at = nobody + 0.45 + i * 0.04; a[y * KCOLS + x] = Math.max(a[y * KCOLS + x]!, snap(t, at)) })
        return a
    }
    s.at(snapAt, () => c.mark('snap')); s.at(uses - 0.1, () => c.mark('knobs-in')); s.at(uses, () => c.mark('snap')); s.at(nobody + 0.1, () => c.mark('knobs-in')); s.at(nobody + 0.5, () => c.mark('knobs-out'))
    const motesAt = motes(900, [-80, 60, 2], [40, 112, 78]), thrown = FIRST.flatMap(([x, y], i) => Array.from({ length: 60 }, (_, n) => ({ x, y, i, a: rnd(i, n, 1) * 6.283, v: 4 + 26 * rnd(i, n, 2) ** 2, h: rnd(i, n, 3) })))
    const at = (t: number): V3[] => [...motesAt(t), ...thrown.map((g): V3 => { const u = Math.max(0, t - snapAt - g.i * 0.022), d = (1 - Math.exp(-u * 4)) / 4, p = place(g.x, g.y, 1.5 + g.h * 5); return u > 0 ? [p[0] + Math.cos(g.a) * g.v * d, p[1] - g.v * 0.5 * d, p[2] + Math.sin(g.a) * g.v * d - 3 * u * u] : [0, 0, -900] })]
    const light = { sun: [0.93, -0.22, 0.30] as [number, number, number], band: [-160, 200] as [number, number], amb: 0.44, sunPower: 5.6, samples: 16 }
    shots(s, c, [
        [t0, () => knobs('wall', { state, ...light, camera: (t) => ({ eye: [-64 + t * 0.55, 60, 45.5], target: [2, 110, 43.6], lens: 1650, aperture: 0.14, focus: [-51, 96.5, 38] }), points: { dust: { at, color: '#ffd9a0', strength: 1.0, size: 0.026 } } as never })],
        [nobody, () => knobs('empty', { state, ...light, samples: 16, sun: [0.80, -0.40, 0.40], camera: fly({ eye: [66, 52, 46], target: [-14, 108, 40], lens: 1500, aperture: 0.2, focus: [10, 104, 40] }, { eye: [54, 50, 44], target: [-16, 108, 41], lens: 1500, aperture: 0.2, focus: [6, 104, 40] }, nobody, rest, soft, 0.4) })],
        [rest, () => hall('silent', { layout: GREAT, state: blank(GREAT), sun: [0.83, -0.22, 0.5], warm: [-3.3, 10.5, 2.1, 9.5], amb: 0.12, day: 30, sunPower: 6, haze: 0.012, settle: 1, front: 0.35, samples: 16, camera: fly({ eye: [-1.6, -9.4, 1.35], target: [1.4, 5, 6.4], lens: 1250 }, { eye: [-1.6, -9.4, 1.35], target: [1.8, 5, 8.2], lens: 1250 }, rest, end, soft, 0.4) })],
    ])
}
