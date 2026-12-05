// When things happen, all of it from the voice. A cue is "scene beat words": the start of these words in the beat (their first time there),
// "scene beat" is the start of the beat, and "scene beat end" the end of the rest after it. Words that the beat does not say stop the film.
import { assert, clockOf } from 'vizmatic/stage'
import timing from '../timing.json'
import rows from './labels.json'

const clock = clockOf(timing), known = new Map<string, number>()
function at(scene: string, beat: number, words: string): number { const b = clock.beat(scene, beat); return words === 'start' ? b.start : words === 'end' ? b.until : clock.word(scene, beat, words, { nth: 0 }) }
export function cue(text: string, more = 0): number {
    let t = known.get(text)
    if (t === undefined) {
        const m = /^(\w+) (\d+)(?: (.+))?$/.exec(text)
        if (!m) throw new Error(`a cue is "scene beat words", and this is ${JSON.stringify(text)}`)
        known.set(text, t = at(m[1]!, Number(m[2]), m[3] ?? 'start'))
    }
    return t + more
}
export const SCENES = ['hook', 'same', 'compare', 'share', 'mix', 'swap', 'cut', 'scale', 'recap'] as const
export const END = clock.scene('recap').end
/** When the end card of the series starts: it has the last 3 s. */
export const CARD = END + timing.gap + timing.tail - 3

/** The moments of the first minute, each on its words: the blocks land, the light comes and goes, the shutter shuts, the snow writes. */
export const LAND = [cue('hook 0 An elephant', 0.05), cue('hook 0 elephant', 0.1), cue('hook 0 has', 0.05), cue('hook 0 a', 0.06), cue('hook 0 trunk', 0.14), cue('hook 0 trunk', 0.6)]
export const WELL = cue('hook 3 as light', -0.25), RUNS = cue('hook 3 goes', -0.05), ARRIVES = cue('hook 3 to trunk', 0.45), SLAM = cue('hook 4 cut', 0.03), AGAIN = cue('hook 5 Taking', 0.1), NAMED = cue('hook 5 attention', -0.3), RISE = cue('hook 5 ChatGPT', 0.35)
/** The name of it stays until the road map. */
export const NAMEOFF = cue('hook 6', -0.06)

/** What stands on the screen, from data/labels.py: the text, the size and the times. The writer's check.json has the same times. */
export interface Row { id: string; text: string; px: number; on: number; off: number }
const sign = (s: string) => s.replace(/ x /g, ' × ').replace(/(^|\s)-(?=[\s\d])/g, '$1−').replace(/ > /g, ' → ')
export const ROWS: ReadonlyMap<string, Row> = new Map(rows.map((r) => {
    const on = at(r.on[0] as string, r.on[1] as number, r.on[2] as string) + (r.on[3] as number), off = at(r.off[0] as string, r.off[1] as number, r.off[2] as string) + (r.off[3] as number)
    assert(Math.abs(on - r.at[0]!) < 0.03 && Math.abs(off - r.at[1]!) < 0.03, `the times of ${r.id} are ${on.toFixed(2)} and ${off.toFixed(2)}, and those of the writer ${r.at.join(' and ')}: run labels.py again`)
    return [r.id, { id: r.id, text: sign(r.text), px: r.px, on, off }]
}))
export function row(id: string): Row { const r = ROWS.get(id); if (!r) throw new Error(`there is no label ${id}`); return r }
/** The cells of a row of the table. */
export const cells = (id: string): string[] => row(id).text.replace(/ %$/, '').split('|').map((s) => s.trim())
