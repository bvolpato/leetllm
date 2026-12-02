// The small organ, and the comb of levers of one floor. The word is "bank" (the first press of data/presses.py).
import type { SceneFunction } from 'vizmatic/stage'
import { comb } from '../lib/comb'
import { BANK_SHARE, BANK_STREAM, SCORES } from '../lib/data'
import { blank, GREAT, MINI, SMALL } from '../lib/organ'
import { fly, out, shots, snap, soft } from '../lib/shot'
import { BOTH, dustOf, near, wide } from '../lib/small'

const EIGHT = BANK_STREAM[0]!, LOWEST = Math.min(...SCORES), HIGHEST = Math.max(...SCORES)
export const chooser: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, voices = c.cue('thirty-two voices').end + 0.15, word = c.beats[1]!.start - 0.15, throws = c.cue('throws').start, pull = c.cue('pull').start, named = c.beats[3]!.start - 0.15, higher = c.beats[4]!.start - 0.15, gets = c.cue('gets eight').start, end = c.end + 1, pick = pull - 0.2
    // Each head rises to its own score, from the left to the right.
    const rise = (i: number, t: number) => { const u = t - throws - i * 0.028; return u <= 0 ? 0 : 1 - Math.exp(-7 * u) * Math.cos(14 * u) }, norm = (i: number) => (SCORES[i]! - LOWEST) / (HIGHEST - LOWEST)
    const high = (i: number, t: number) => norm(i) * rise(i, t) * 0.92
    const rank = [...EIGHT].sort((a, b) => SCORES[b]! - SCORES[a]!), eighth = norm(rank[7]!), ninth = Math.max(...SCORES.map((v, i) => (EIGHT.includes(i) ? -9 : norm(i))))
    // The bar stops between the eighth and the ninth: what is above it is caught.
    const level = (eighth + ninth) / 2 * 0.92 * 2.2 + 0.55, bar = (t: number) => { const u = out(t, pick, pick + 0.7); return 7.2 + (level + 0.05 - 7.2) * u }
    const caught = (i: number, t: number) => (EIGHT.includes(i) ? snap(t, pick + 0.62 + rank.indexOf(i) * 0.05) : 0)
    for (let i = 0; i < 32; i++) s.at(throws + i * 0.028, () => c.mark(`lever-${i}`))
    rank.forEach((_, r) => s.at(pick + 0.66 + r * 0.05, () => c.mark(`trip-${r}`)))
    s.at(pick, () => c.mark('bar'))
    const alone = EIGHT.slice().sort((a, b) => (BANK_SHARE.get(b) ?? 0) - (BANK_SHARE.get(a) ?? 0)), opens = (i: number, t: number) => out(t, higher + 0.5 + alone.indexOf(i) * 0.32, higher + 1.0 + alone.indexOf(i) * 0.32)
    alone.forEach((_, k) => s.at(higher + 0.55 + k * 0.32, () => c.mark(`voice-${k}`)))
    s.at(gets, () => c.mark('eight-up'))
    const grow = (t: number) => { const a = blank(SMALL); for (const i of EIGHT) { const u = opens(i, t); a[i * 4 + 1] = u > 0.05 ? 1 : 0; a[i * 4 + 2] = u * (0.06 + 1.0 * BANK_SHARE.get(i)!) } return a }
    const eight = (t: number) => { const a = blank(SMALL); for (const [k, i] of EIGHT.entries()) { const u = snap(t, gets + k * 0.03); a[i * 4 + 1] = u > 0.3 ? 1 : 0; a[i * 4 + 2] = u * 0.18 } return a }
    const front = { eye: (t: number) => [2.2 * (1 - soft(t, word, pull + 1)) * 0 + 0.2, -15.5 + 1.8 * soft(t, word, higher), 3.2] as [number, number, number], target: [0, 0, 1.1] as [number, number, number], lens: 1800, aperture: 0.02, focus: [0, 0, 1.0] as [number, number, number] }
    const near2 = { eye: (t: number) => [0.0 + 1.4 * soft(t, named, higher), -8.4, 2.6] as [number, number, number], target: (t: number) => [-1.0 + 2.2 * soft(t, named, higher), 0, 1.0] as [number, number, number], lens: 1500, aperture: 0.02, focus: [0, 0, 1.0] as [number, number, number] }
    const levers = { high, bar, caught, picked: (i: number) => EIGHT.includes(i) }
    shots(s, c, [
        // One move: the great organ goes past, and the small one is before it, with a bench of a person's height.
        [t0, () => wide('both', { layout: GREAT, state: blank(GREAT), second: { ...BOTH, state: blank(MINI) }, settle: 0.5, samples: 16, camera: fly({ eye: [-6.6, -11.8, 1.9], target: [-0.5, 4, 5.0], lens: 1250 }, { eye: [2.6, -8.6, 1.35], target: [4.9, -2.8, 1.15], lens: 1650 }, t0, voices - 0.1, soft, 0.2) })],
        [voices - 0.1, () => near('thirtytwo', { state: eight, camera: fly({ eye: [-7.3, -3.4, 1.45], target: [0.2, 2.6, 1.8], lens: 1300, aperture: 0.010, focus: [-4.2, 0, 1.6] }, { eye: [-6.2, -3.9, 1.45], target: [0.9, 2.0, 1.7], lens: 1300, aperture: 0.010, focus: [-3.4, 0, 1.6] }, voices - 0.1, word), points: dustOf(EIGHT, (_i, t) => 0.16 * out(t, gets, gets + 0.4)) as never })],
        [word, () => comb({ ...levers, camera: front })],
        [named, () => comb({ ...levers, camera: near2 })],
        [higher, () => near('sum', { state: grow, camera: fly({ eye: [-6.4, -3.3, 1.5], target: [0.6, 2.4, 1.9], lens: 1380, aperture: 0.010, focus: [-3.8, 0, 1.6] }, { eye: [-4.6, -3.7, 1.5], target: [2.0, 2.2, 1.9], lens: 1380, aperture: 0.010, focus: [-1.8, 0, 1.6] }, higher, end), points: dustOf(EIGHT, (i, t) => opens(i, t) * BANK_SHARE.get(i)!) as never })],
    ])
}
