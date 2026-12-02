// A chatbot on a slate. Four slots. Her threads, her cloth, and the end.
import type { SceneFunction } from 'vizmatic/stage'
import { NEEDLE, rowOf, sides as sidesOf } from '../lib/data'
import { linen } from '../lib/linen'
import { lin, mix, path, shots, snap, soft } from '../lib/shot'
import { HIGH, MIXED, street } from '../lib/street'
import { slate } from '../lib/things'
import { tray } from '../lib/tray'
import { FIRST, moved, STREET, takes, word } from '../lib/views'
import { voice } from '../lib/voice'
import capitals from '../data/capitals.json'

const runs = capitals.runs as unknown as Record<string, { right: number; answers: { said: string }[] }>
/** Of a hundred capitals: whole, sixteen slots, and all too high. */
export const RIGHT = [runs['whole']!.right, runs['sixteen']!.right, runs['too high']!.right] as const
if (RIGHT.join() !== '89,75,0') throw new Error(`the capitals are ${RIGHT.join()}`)
/** What it wrote for the first capital, with every mistake on one side. */
const GIBBER = runs['too high']!.answers[0]!.said.trim().slice(0, 15)
const row = rowOf(5, 3), side = sidesOf(row, 5)
export const agree: SceneFunction = (s, c, film) => {
    const b = c.beats, capital = b[1]!.start - 0.15, four = b[2]!.start - 0.2, small = b[3]!.start - 0.15, last = b[4]!.start - 0.12, all = word(c, 4, 'agree'), stop = word(c, 4, 'do') + 0.12
    for (const [t, m] of [[word(c, 0, 'chatbots'), 'chalk'], [word(c, 0, 'watched'), 'chalk'], [word(c, 0, 'paris') - 0.1, 'chalk-short'], [word(c, 1, 'eighty-nine') - 0.1, 'chalk-short'], [word(c, 1, 'seventy-five') - 0.1, 'chalk-short'], [word(c, 1, 'none') - 0.1, 'chalk-short'], [word(c, 1, 'none', 0, 'end') + 0.15, 'bare'], [all, 'run'], [stop, 'stop']] as const) s.at(t, () => c.mark(m))
    const end = voice(takes(c, 'agree', [4]))
    const write = (a: number, z: number) => (t: number) => lin(t, a, z)
    shots(s, c, [
        [0, () => slate('paris', { leafAt: [4.0, 0.8], lines: [{ text: 'A chatbot at home', at: [-6.5, 10.4], size: 2.5, shown: write(word(c, 0, 'chatbots') - 0.1, word(c, 0, 'home') + 0.5) }, { text: 'The capital of France is', at: [-3.0, 2.8], size: 3.5, shown: write(word(c, 0, 'watched') - 0.1, word(c, 0, 'one', 0, 'end') + 0.3) }, { text: 'Paris', at: [1.5, -7.2], size: 8.0, shown: write(word(c, 0, 'paris') - 0.15, word(c, 0, 'paris', 0, 'end') + 0.1) }], camera: path([[c.start - 0.6, { eye: [14, -92, 8], target: [0, 0, -0.5], lens: 2000, focus: 92, aperture: 0.25 }], [capital, { eye: [5, -72, 3], target: [0, 0, -0.5], lens: 2000, focus: 72, aperture: 0.25 }]], 0.05) })],
        [capital, () => slate('hundred', { leafAt: [1.1, 2.6], lines: [{ text: String(RIGHT[0]), at: [-18, 3.6], size: 9.5, shown: write(word(c, 1, 'eighty-nine') - 0.1, word(c, 1, 'eighty-nine') + 0.45) }, { text: String(RIGHT[1]), at: [0.0, 3.6], size: 9.5, shown: write(word(c, 1, 'seventy-five') - 0.1, word(c, 1, 'seventy-five') + 0.45) }, { text: String(RIGHT[2]), at: [18, 3.6], size: 9.5, red: true, shown: write(word(c, 1, 'none') - 0.1, word(c, 1, 'none') + 0.25) }, { text: GIBBER, at: [11.5, -9.0], size: 3.2, red: true, shown: write(word(c, 1, 'side') - 0.5, word(c, 1, 'none')) }], camera: path([[capital, { eye: [-8, -84, 5], target: [0, 0, -0.5], lens: 2000, focus: 84, aperture: 0.25 }], [four, { eye: [3, -78, 3], target: [0.5, 0, -0.5], lens: 2000, focus: 78, aperture: 0.25 }]], 0.05) })],
        [four, () => linen('four', { voice: voice(takes(c, 'agree', [2])), silk: true, leafAt: [2.2, 1.0], camera: path([[four, moved(FIRST, [-3.0, 3.6, -1.2], { target: [0.3, 0, 2.2], focus: 14 })], [small, moved(FIRST, [-2.6, 4.2, -1.4], { target: [0.3, 0, 2.2], focus: 13.4 })]], 0.012) })],
        [small, () => tray('small', { marks: row.marks, places: side('own', 'high', (i) => last + 0.2 + 0.01 * i), sun: [-0.62, 0.28, 0.95], leafAt: [0.55, 3.85], drops: false, wall: -9, dial: { at: [-3.2, 0.2, 0], size: 1.25, ghost: 0, value: (t) => NEEDLE.nearest16 + 0.012 * Math.sin(t * 7) + (NEEDLE.high16 - NEEDLE.nearest16) * snap(t, last + 0.2, 0.4) }, camera: path([[small, { eye: [-0.8, -7.2, 4.6], target: [-0.8, 4, 1.0], lens: 1850, focus: [0.5, 2.6, 0.9], aperture: 0.08 }], [last + 0.3, { eye: [-1.0, -6.4, 4.2], target: [-0.9, 4, 1.0], lens: 1850, focus: [0.5, 2.6, 0.9], aperture: 0.08 }]], 0.015) })],
        [last, () => street('last', { voice: { ...end, wave: (t) => end.wave(Math.min(t, stop)), open: (t) => (t < stop ? end.open(t) : Math.max(0.34, end.open(stop))) }, leafAt: [1.3, 2.2], from: MIXED, to: HIGH, front: (t) => mix(1900, -60, soft(t, all - 0.1, stop)), camera: path([[last, moved(STREET, [2.0, 2, 0.5])], [stop, moved(STREET, [2.2, 3, 0.3])], [film.end, moved(STREET, [2.6, 6, -0.5])]], 0.01) })],
    ], true)
}
