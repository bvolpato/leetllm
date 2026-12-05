// When things happen, all of it from the voice. A cue is "scene beat words": the start of these words in the beat (#2 for their second
// time), "scene beat" is the start of the beat, and "scene beat end" the end of the rest after it. Words that the beat does not say stop the film.
import { clockOf } from 'vizmatic/stage'
import spoken from '../timing.json'
import rows from './labels.json'

/** The end card has the last 3 s, so there are 5 s after the last word (as in the other films). */
export const timing = { ...spoken, tail: Math.max(5, spoken.tail) }
const clock = clockOf(timing), known = new Map<string, number>()
export function cue(text: string, more = 0): number {
    let t = known.get(text)
    if (t === undefined) {
        const m = /^(\w+) (\d+)(?: (.+?))?(?:#(\d))?$/.exec(text)
        if (!m) throw new Error(`a cue is "scene beat words", and this is ${JSON.stringify(text)}`)
        const [, scene, beat, words, nth] = m, b = clock.beat(scene!, Number(beat))
        t = words === undefined || words === 'start' ? b.start : words === 'end' ? b.until : clock.word(scene!, Number(beat), words, { nth: Number(nth ?? 1) - 1 })
        known.set(text, t)
    }
    return t + more
}
export const SCENES = ['hook', 'bars', 'throw', 'test', 'greedy', 'temperature', 'tail', 'recap'] as const
/** When a scene opens: the first frame that is its own. */
export const opens = (id: (typeof SCENES)[number]): number => clock.scene(id).opens - 0.05
export const END = clock.scene('recap').end
/** When the end card of the series starts: it has the last 3 s. */
export const CARD = END + timing.gap + timing.tail - 3

/** A label of the writer: its text, its size and its times. */
export interface Row { id: string; text: string; px: number; on: number; off: number }
const at = ([scene, beat, words, more]: (string | number)[]) => cue(`${scene} ${beat} ${words}`, Number(more))
const known_ = new Map<string, Row>()
export function row(id: string): Row {
    let r = known_.get(id)
    if (!r) { const one = rows.find((q) => q.id === id); if (!one) throw new Error(`there is no label ${id}`); known_.set(id, r = { id, text: one.text, px: one.px, on: at(one.on), off: at(one.off) }) }
    return r
}
