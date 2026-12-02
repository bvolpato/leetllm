// The great organ: 1,000 pipes, one for each billion numbers of Kimi K2. An ordinary machine sounds all of them. This one lets 32 speak, and 21 of those change with each word.
import type { SceneFunction } from 'vizmatic/stage'
import { hall } from '../lib/hall'
import { motes, grains, inBeam, type V3 } from '../lib/dust'
import { GREAT, GROWS, GCOLS, rnd } from '../lib/layout'
import { fly, inOut, shots, soft } from '../lib/shot'
import facts from '../data/facts.json'

const PIPES = GROWS * GCOLS, ALWAYS = facts.kimi.pipes_that_always_speak, CHANGE = facts.kimi.pipes_that_change_with_the_word, AT_WORK = facts.kimi.pipes_at_work
if (ALWAYS + CHANGE !== AT_WORK || PIPES !== facts.kimi.pipes) throw new Error('the shares of the great organ')
/** Pipes whose ring a camera at the middle of the floor can see: no pipe of a row in front is over it. Which pipes speak is staging (the model is not run), and the staging takes pipes that can be counted. */
const SEEN: readonly number[] = (() => {
    const eye: V3 = [0, -10.4, 2.1], ring = (n: number): V3 => { const p = GREAT.pipes[n]!; return [p.x, Math.floor(n / GCOLS) * GREAT.row - p.r, Math.floor(n / GCOLS) * GREAT.rise + GREAT.chest + p.foot + 3.55 * p.r + 0.13] }
    return Array.from({ length: PIPES }, (_, n) => n).filter((n) => {
        const p = GREAT.pipes[n]!, k = Math.floor(n / GCOLS), g = ring(n)
        if (p.foot + 3.55 * p.r + 0.26 > p.h || p.h < 1.3) return false
        for (let m = 0; m < k * GCOLS; m++) { const q = GREAT.pipes[m]!, f = Math.floor(m / GCOLS), u = (f * GREAT.row - eye[1]) / (g[1] - eye[1]), x = eye[0] + (g[0] - eye[0]) * u, z = eye[2] + (g[2] - eye[2]) * u; if (Math.abs(x - q.x) < q.r + 0.03 && z < f * GREAT.rise + GREAT.chest + q.h && z > f * GREAT.rise + GREAT.chest) return false }
        return true
    })
})()
if (SEEN.length < ALWAYS + 3 * CHANGE) throw new Error(`only ${SEEN.length} pipes can be seen`)
/** How many words of 32 the pipes that can be seen are enough for. */
export const WORDS_SEEN = Math.min(12, Math.floor((SEEN.length - ALWAYS) / CHANGE))
const ORDER = [...SEEN].sort((a, b) => rnd(a, 7, 50) - rnd(b, 7, 50))
/** The pipes that speak for one word: 11 always, and 21 that no other word of the film has. */
export const speakers = (word: number): readonly number[] => [...ORDER.slice(0, ALWAYS), ...ORDER.slice(ALWAYS + (word - 1) * CHANGE, ALWAYS + word * CHANGE)]
/** The state of the great organ: how much each pipe speaks, from 0 to 1. */
export const greatState = (speak: (n: number) => number): Float32Array => { const a = new Float32Array(PIPES * 4); for (let n = 0; n < PIPES; n++) { const u = speak(n); if (u > 0.01) { a[n * 4 + 1] = 1; a[n * 4 + 2] = 0.16 * u } } return a }
const LIGHT = { sun: [0.83, -0.22, 0.5] as [number, number, number], warm: [-3.3, 10.5, 2.1, 9.5] as [number, number, number, number], amb: 0.16, day: 30, sunPower: 7, haze: 0.012, settle: 1, front: 0.4 }
const color = (ps: readonly V3[], k: number, dust: (p: V3) => number) => Float32Array.from(ps.flatMap((p) => { const b = (0.05 + 0.95 * dust(p)) * k; return [1.0 * b, 0.84 * b, 0.64 * b] }))
/** Dust of some pipes of the great organ, with `shown` from 0 to 1 at a time, and motes that hang in the beam. */
export const greatDust = (list: readonly number[], each: number, shown: (t: number) => number, motesN = 0) => {
    const g = grains(list.map((n) => [Math.floor(n / GCOLS), n % GCOLS, 1.8] as const), each, GREAT), m = motes(motesN, [-10, -6, 0.2], [10, 14, 10])
    return {
        at: (t: number) => [...g(t), ...m(t)],
        color: (t: number) => { const gg = g(t), arr = new Float32Array((gg.length + motesN) * 3), k = shown(t); gg.forEach((p, i) => { const b = (0.06 + 0.94 * inBeam(p, LIGHT.sun, LIGHT.warm)) * k; arr[i * 3] = b; arr[i * 3 + 1] = 0.84 * b; arr[i * 3 + 2] = 0.64 * b }); m(t).forEach((p, i) => { const b = 0.4 * (0.05 + 0.95 * inBeam(p, LIGHT.sun, LIGHT.warm)) * 1, j = (gg.length + i) * 3; arr[j] = b; arr[j + 1] = 0.84 * b; arr[j + 2] = 0.64 * b }); return arr },
    }
}

export const hallScene: SceneFunction = (s, c) => {
    const all = Array.from({ length: PIPES }, (_, n) => n), w1 = speakers(1), w2 = speakers(2), w3 = speakers(3), t0 = c.start - 0.3, costs = c.beats[1]!.start - 0.15, other = c.beats[2]!.start - 0.15, kimi = c.beats[3]!.start - 0.15, end = c.end + 1
    const letNone = c.cue('almost none').start
    const speak = (t: number) => { const sets = [w1, w2, w3], k = t < kimi + 2.9 ? 0 : t < kimi + 4.7 ? 1 : 2; return (n: number) => { if (t < letNone - 0.2) return 1; const gone = 1 - inOut(t, letNone - 0.2, letNone + 1.1), on = sets[k]!.includes(n) ? 1 : gone; return on } }
    s.at(t0 + 0.2, () => c.mark('all-speak')); s.at(letNone, () => c.mark('hush'))
    for (const [k, t] of [[0, kimi + 2.9], [1, kimi + 4.7]] as const) s.at(t, () => c.mark(`great-${k}`))
    const within = (a: number, b: number, fade = 0.5) => (t: number) => Math.min(soft(t, a, a + fade), 1 - soft(t, b, b + fade))
    const pts = { everyDust: { ...greatDust(all, 36, (t) => (t < letNone ? 0.9 : 0.9 * (1 - inOut(t, letNone, letNone + 0.9))), 900), strength: 2.4, size: 0.0016 } } as Record<string, unknown>
    const win: [string, readonly number[], number, number][] = [['dustA', w1, letNone + 0.4, kimi + 2.9], ['dustB', w2, kimi + 2.9, kimi + 4.7], ['dustC', w3, kimi + 4.7, 999]]
    for (const [k, w, a, b] of win) pts[k] = { ...greatDust(w, 300, within(a, b, 0.35)), strength: 3.4, size: 0.0022 }
    shots(s, c, [
        [t0, () => hall('all', { layout: GREAT, state: (t) => greatState(speak(t)), ...LIGHT, samples: 16, camera: fly({ eye: [-2.4, -10.2, 1.5], target: [1.0, 6, 4.4], lens: 1300 }, { eye: [1.8, -10.2, 1.5], target: [1.0, 6, 4.4], lens: 1300 }, t0, costs, soft, 0.5), points: pts as never })],
        [costs, () => hall('costs', { layout: GREAT, state: (t) => greatState(speak(t)), ...LIGHT, samples: 16, camera: fly({ eye: [-4.8, -5.0, 2.0], target: [3, 6, 4.0], lens: 1300 }, { eye: [-4.0, -3.2, 2.3], target: [3.5, 6, 4.4], lens: 1300 }, costs, other, soft, 0.5), points: pts as never })],
        [other, () => hall('hush', { layout: GREAT, state: (t) => greatState(speak(t)), ...LIGHT, samples: 16, camera: fly({ eye: [0.2, -11.4, 2.2], target: [0.4, 6, 4.4], lens: 1280 }, { eye: [-0.6, -9.4, 2.0], target: [0.4, 6, 4.2], lens: 1280 }, other, end, soft, 0.4), points: pts as never })],
    ])
}
