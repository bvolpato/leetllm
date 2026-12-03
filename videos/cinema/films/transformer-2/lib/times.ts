// When things happen, all of it from the voice. A cue is written as the storyboard writes it: "scene beat word" is the start of that
// word (#2 for its second time, an offset such as +0.5 at the end), "scene beat" the start of the beat, "scene beat end" the end of the
// rest after it. A word that its beat does not say stops the film.
import { clockOf } from 'vizmatic/stage'
import timing from '../timing.json'

const clock = clockOf(timing), known = new Map<string, number>()
export function cue(text: string): number {
    let t = known.get(text)
    if (t !== undefined) return t
    const m = /^(\w+) (\d+)(?: ([^\s+#]+?))?(?:#(\d))?([+-][\d.]+)?$/.exec(text)
    if (!m) throw new Error(`a cue is "scene beat word", and this is ${JSON.stringify(text)}`)
    const [, scene, beat, word, nth, off] = m, b = clock.beat(scene!, Number(beat))
    t = (word === undefined ? b.start : word === 'end' ? b.until : clock.word(scene!, Number(beat), word, { nth: Number(nth ?? 1) - 1 })) + Number(off ?? 0)
    known.set(text, t)
    return t
}
/** When the voice has said a word. */
export function end(text: string): number { const m = /^(\w+) (\d+) ([^\s#]+)(?:#(\d))?$/.exec(text)!; return clock.word(m[1]!, Number(m[2]), m[3]!, { nth: Number(m[4] ?? 1) - 1, edge: 'end' }) }
export const END = clock.scene('recap').end
/** When the end card of the series starts: it has the last 3 s. */
export const CARD = END + timing.gap + timing.tail - 3
export const SCENES = ['hook', 'numbers', 'layers', 'cut', 'token', 'scale', 'recap'] as const

/** The scenes: when the picture of each one starts. */
export const AT = { numbers: cue('numbers 0') - 0.05, layers: cue('layers 0') - 0.05, cut: cue('cut 0') - 0.05, token: cue('token 0') - 0.05, scale: cue('scale 0') - 0.05, recap: cue('recap 0') - 0.05 } as const
