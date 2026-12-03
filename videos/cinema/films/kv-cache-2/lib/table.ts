// The whole film as one table: its pictures in order, and the strip.
import { daylight, porcelain, type TabletopOptions } from 'vizmatic/tabletop'
import { againing } from './again'
import { costs } from './cost'
import { ASK, hook } from './hook'
import { keeping } from './keep'
import { theme } from './kit'
import { looking } from './look'
import { P, recaps, step } from './recap'
import { cue, FLAT, row } from './times'

const starts = [cue('look 0'), cue('keep 0'), cue('again 0')]
export const table: TabletopOptions = {
    look: { ...porcelain, print: { ...porcelain.print, pale: { ...porcelain.print.pale, quiet: '#56565a' } } },
    theme, place: { ...daylight, ground: { ...daylight.ground, color: '#acaaa7' } }, pictures: [...hook, ...looking, ...keeping, ...againing, ...costs, ...recaps],
    // The three questions stay as the strip. The one of the step is lit.
    strip: { parts: FLAT ? ['question 1', 'question 2', 'question 3'] : [row('hook.q1').text, row('hook.q2').text, row('hook.q3').text], now: (t) => (t >= cue('recap 0') ? step(t) : t >= cue('cost 0') || t < starts[0]! ? [] : starts.filter((s) => t >= s).length - 1), on: ASK.fly + 0.5, off: P.out + 0.1 },
}
