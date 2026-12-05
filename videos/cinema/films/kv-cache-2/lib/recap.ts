// The answer: the three waits again, one below the other, with what the model does in each. Then the first picture again, with the small a.
import type { TablePicture } from 'vizmatic/tabletop'
import { ASK, book, shaft } from './hook'
import { text, waitBar, watch } from './kit'
import { cue, lab, off, on } from './times'

/** A new text: all is made. The same text: all is kept. A changed beginning: all is made again. Each one has its wait. */
export const P = { made: cue('recap 0 all keys') - 0.1, wait: [cue('recap 0 The long') - 0.05, cue('recap 1 The short') - 0.05, cue('recap 2 starts') - 0.05] as const, ask: cue('recap 1 next') - 0.1, kept: cue('recap 1 kept') - 0.3, change: cue('recap 2 Change') - 0.05, again: cue('recap 2 starts') - 0.1, out: cue('recap 2 The long') - 0.4 }
/** Which of the three questions is lit. */
export const step = (t: number): number => (t < cue('recap 1') ? 0 : t < cue('recap 2') ? 1 : 2)
export const R = { stop: P.out + 2.6 }
const X = ASK.x - 60, FAR = 800, SHORT = 37
const row = (i: number, id: string, w: (g: (at: number, s: number) => number) => number, go: (at: number, s: number) => number) => [lab(id, { x: X, y: ASK.y[i]! - 58, align: 'left' as const, size: 54, off: P.out + 0.3 }), ...waitBar(`bar${i + 1}`, X, ASK.y[i]! + 34, w(go), { on: P.wait[i]!, off: P.out + 0.3, h: 72, full: i === 1 ? SHORT : FAR })]
const path: TablePicture = {
    at: cue('recap 0') - 0.35, by: 'in', from: [-640, -200], to: [-545, 20],
    things: (_, { go }) => [
        ...shaft('sh', { x: -545, y: 20, r: 350, n: 9, round: P.made, full: () => 0 }),
        ...row(0, 'recap.new', (g) => FAR * g(P.wait[0], 1.3), go), ...row(1, 'recap.same', (g) => SHORT * g(P.wait[1], 0.15), go), ...row(2, 'recap.changed', (g) => FAR * g(P.wait[2], 1.4), go),
        lab('recap.a', { text: 'Alice → alice', x: -545, y: -388, size: 72, ink: 'word', off: off('recap.a') }),
    ],
}
const last: TablePicture = {
    at: P.out, by: 'out', from: [-545, 20], to: [-640, -200],
    things: (t) => [
        ...book, ...watch('watch', -640, 110, 170, Math.floor(Math.min(t, R.stop) - R.stop) / 60),
        { kind: 'model', id: 'model', x: 290, y: -290, w: 1180, h: 190, come: 'cut', warm: 0.4 },
        { kind: 'card', id: 'stone', x: 120, y: -330, w: 1100, h: 230, round: 30, on: P.out + 0.75, come: 'land' }, lab('recap.line', { text: 'Change the beginning,\nand the model starts again.', x: 120, y: -336, size: 76, on: P.out + 0.85 }),
    ],
}
export const recaps: TablePicture[] = [path, last]
void text; void on
