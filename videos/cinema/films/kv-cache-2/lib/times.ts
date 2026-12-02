// When things happen, all of it from the voice. A cue is written "scene beat words": the start of these words. "#2" is their second time,
// "+0.5" an offset. "scene beat" is the start of the beat, "scene beat end" the end of the rest after it. Words that the beat does not say
// stop the film. The labels have the times and the texts of the writer (data/check.json).
import { assert, assertEqual, clockOf } from 'vizmatic/stage'
import type { TableThing } from 'vizmatic/tabletop'
import check from '../data/check.json'
import timing from '../timing.json'

const clock = clockOf(timing), known = new Map<string, number>()
export function cue(text: string): number {
    let t = known.get(text)
    if (t !== undefined) return t
    const m = /^(\w+) (\d+)(?: ([^+#]+?))?(?:#(\d))?([+-][\d.]+)?$/.exec(text)
    if (!m) throw new Error(`a cue is "scene beat words", and this is ${JSON.stringify(text)}`)
    const [, scene, beat, words, nth, off] = m, b = clock.beat(scene!, Number(beat))
    t = (words === undefined ? b.start : words === 'end' ? b.until : clock.word(scene!, Number(beat), words, nth === undefined ? {} : { nth: Number(nth) - 1 })) + Number(off ?? 0)
    known.set(text, t)
    return t
}
/** A cut is between two frames. Then no frame has two views. */
export const cutTime = (t: number): number => (Math.floor(t * 30) + 0.5) / 30
/** Only the flat view: the bottom of the shaft is in the middle there. */
export const FLAT = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIZMATIC_TABLETOP'] === 'flat'
export const END = clock.scene('recap').end
/** When the end card of the series starts: it has the last 3 s. */
export const CARD = END + timing.gap + timing.tail - 3

for (const { scene, beat, start } of check.beats) assert(Math.abs(clock.beat(scene, beat).start - start) < 0.02, `data/check.json is older than timing.json at ${scene} ${beat}: run data/check.py`)
interface Row { id: string; text: string; px: number; on: number; off: number }
const rows = new Map((check.labels as Row[]).map((row) => [row.id, row]))
/** The labels of the writer that the film shows, for the check that none is left out. */
export const used = new Set<string>()
export function row(id: string): Row { const one = rows.get(id); if (!one) throw new Error(`the writer has no label ${id}`); used.add(id); return one }
export const on = (id: string): number => row(id).on, off = (id: string): number => row(id).off
type Label = Extract<TableThing, { kind: 'label' }>
/** A label of the writer. `text` is for one that is written with the signs of the screen: it must have the same letters. */
export function lab(id: string, o: Partial<Label> = {}): TableThing {
    const one = row(id), plain = (s: string) => s.replace(/×/g, 'x').replace(/[\s.:·>→\-−/÷'’]+/g, '')
    if (o.text !== undefined) assertEqual(plain(o.text), plain(one.text), `the words of ${id}`)
    return { kind: 'label', id, size: one.px, on: one.on, off: one.off, ...(one.px >= 64 ? { weight: 700 as const } : {}), ...o, text: o.text ?? one.text.replace(/(^|[ (])-(?=\s?\d)/g, '$1−') }
}
/** A definition of the writer that the film shows as a name and what it means. */
export function def(id: string): { name: string; means: string } { const { text } = row(id), k = text.indexOf(': '); return { name: text.slice(0, k), means: text.slice(k + 2) } }
export const leftOut = (): string[] => [...rows.keys()].filter((id) => !used.has(id))
