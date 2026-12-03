// When things happen, all of it from the voice. A cue is "scene beat words": the start of these words. "#2" is their second time, "+0.5"
// an offset. "scene beat" is the start of the beat, "scene beat end" the end of the rest after it. Words that the beat does not say stop
// the film. The labels have the times and the texts of the writer (data/check.json).
import { assert, clockOf } from 'vizmatic/stage'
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
export const END = clock.scene('recap').end
/** When the end card of the series starts: it has the last 3 s. */
export const CARD = END + timing.gap + timing.tail - 3
for (const { scene, beat, start } of check.beats) assert(Math.abs(clock.beat(scene, beat).start - start) < 0.02, `data/check.json is older than timing.json at ${scene} ${beat}: run data/check.py`)
export interface Row { id: string; text: string; px: number; on: number; off: number }
const rows = new Map((check.labels as Row[]).map((row) => [row.id, row])), used = new Set<string>()
/** A label of the writer: its words, its size and its times. */
export function row(id: string): Row { const one = rows.get(id); if (!one) throw new Error(`the writer has no label ${id}`); used.add(id); return one }
export const leftOut = (): string[] => [...rows.keys()].filter((id) => !used.has(id))
export const smooth = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * k * (k * (k * 6 - 15) + 10) }
export const go = (t: number, at: number, s = 0.6): number => smooth((t - at) / s), lerp = (a: number, b: number, u: number): number => a + (b - a) * u, clamp = (u: number, a = 0, b = 1): number => Math.max(a, Math.min(b, u))
/** A cut stands between two frames of 30 in a second, so that no shutter is open over it. */
export const snap = (t: number): number => Math.round(t * 30) / 30 - 1 / 60
