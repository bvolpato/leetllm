// The words on a roll, and the flat boards of knobs.
import { group, picture, rect, text } from 'vizmatic/stage'
import { FLOORS, VOICES, type Eight } from './data'
import { knobs, type KnobOptions } from './knobs'
import { NUMBER } from './type'

/** Papers are kept, so that a text is drawn one time. The word that is played is last, and in the same ink. */
export function papers(width = 192, scale = 1) {
    const kept = new Map<string, ReturnType<typeof picture>>()
    return (words: string) => { let p = kept.get(words); if (!p) { p = picture(group(rect(1920, 270, { fill: '#00000000', stroke: null }), text(words || ' ', { size: 134 * scale, font: NUMBER, color: '#17130f', anchor: 'left' }).at(-905, 0)), { width }); kept.set(words, p) } return p }
}
const LIGHT = { sun: [-0.86, -0.42, 0.34] as [number, number, number], band: [-400, 400] as [number, number], amb: 0.42, sunPower: 4.0, samples: 16 }
/** One floor: 32 knobs in two rows of 16 (1 to 16 over 17 to 32), and a roll of paper under them. */
export const floorBoard = (name: string, state: (t: number) => Float32Array, camera: KnobOptions['camera'], roll: KnobOptions['roll'], order?: readonly number[]) => knobs(name, { state, cols: 16, rows: 2, flat: true, label: (n) => String((order ? order[voiceOf(n)]! : voiceOf(n)) + 1), ...LIGHT, roll, camera })
/** The place of a voice on that board: knob 0 is at the left of the bottom row. */
const cell = (i: number) => (i < 16 ? 16 + i : i - 16)
const voiceOf = (n: number) => (n < 16 ? n + 16 : n - 16)
for (let i = 0; i < 32; i++) if (voiceOf(cell(i)) !== i) throw new Error('the plates of the board')
/** All floors: 24 rows of 32 knobs. Row 0 is the floor at the bottom. */
export const towerBoard = (name: string, state: (t: number) => Float32Array, camera: KnobOptions['camera']) => knobs(name, { state, cols: VOICES, rows: FLOORS, flat: true, label: (n) => String(n % VOICES + 1), ...LIGHT, samples: 14, camera })
/** A row of one floor, and a board of all floors, with the eight of a word out. */
export const rowOf = (eight: readonly number[], out = 1) => { const a = new Float32Array(VOICES); for (const i of eight) a[cell(i)] = out; return a }
export const towerOf = (e: Eight, out: (k: number) => number = () => 1) => { const a = new Float32Array(VOICES * FLOORS); e.forEach((eight, k) => { for (const i of eight) a[k * VOICES + i] = out(k) }); return a }
/** The knob of a voice on the board of one floor. */
export const knobOf = cell
export const mixed = (a: Float32Array, b: Float32Array, u: number) => a.map((v, i) => v + (b[i]! - v) * u)

/** Several floors of the tower, from `from` up, as one board. */
export const floorsBoard = (name: string, rows: number, state: (t: number) => Float32Array, camera: KnobOptions['camera'], roll?: KnobOptions['roll']) => knobs(name, { state, cols: VOICES, rows, flat: true, label: (n) => String(n % VOICES + 1), ...LIGHT, samples: 16, roll, camera })
/** Words on a roll, with the word `k` in coral. The words are set one after the other, by their widths. */
export function linePapers(words: readonly string[]) {
    const kept = new Map<number, ReturnType<typeof picture>>()
    return (k: number) => {
        let p = kept.get(k)
        if (!p) {
            const nodes = words.map((w, i) => text(w, { size: 88, font: NUMBER, color: i === k ? '#c8402a' : '#17130f', anchor: 'left' })); let x = -905
            for (const n of nodes) { const b = n.bounds(); n.at(x, 0); x += b.width + 26 }
            p = picture(group(rect(1920, 270, { fill: '#00000000', stroke: null }), ...nodes), { width: 192 }); kept.set(k, p)
        }
        return p
    }
}
