// The cost: the page and its cache, 250 texts on a chip, not learning. Then the riddle comes back.
import type { TablePicture } from 'vizmatic/tabletop'
import { book } from './hook'
import { SIDE_X } from './look'
import { SEC } from './rows'
import { C, line, text, watch, type Things } from './kit'
import { cue, FLAT, lab, off, on, row } from './times'

const strip = (id: string, x: number, y: number, w: number, h: number, color: string, o: { show?: number; on?: number; gap?: number } = {}): Things => { const { gap = 8, ...own } = o; return [{ kind: 'card', id: `${id}.k`, x, y: y - h / 2 - gap / 2, w, h, round: Math.min(h, w) / 2, color, come: 'fade', ...own }, { kind: 'card', id: `${id}.v`, x, y: y + h / 2 + gap / 2, w, h, round: 4, color, come: 'fade', ...own }] }

/** When the needle of light grows, when the users come, and when the 250 are full. */
export const L = { page: cue('cost 0 text') - 0.2, near: cue('cost 1') - 0.4, sheet: cue('cost 1 keeps') - 0.15, wide: cue('cost 1 57,000') + 0.25, needle: cue('cost 1 needs') - 0.5, users: cue('cost 2 Each'), own: cue('cost 2 its own') - 0.1, most: cue('cost 2 At most'), full: cue('cost 2 250'), fit: cue('cost 2 fit') }
/** How many wells are full. */
export const wells = (t: number): number => { const c = (a: number, s: number) => Math.max(0, Math.min(1, (t - a) / s)); return 1 * c(L.needle + 0.2, 0.6) + c(L.own, 0.4) + c(L.own + 0.4, 0.4) + 247 * c(L.full - 0.1, 2.0) }
/** The label of the chip, with its number as a counter. */
const chip = (t: number, wide: (s: string, size: number) => number): Things => { const size = 84, [a, b] = row('cost.chip').text.split(' 250 ') as [string, string], one = wide('0', size) * 1.02, n = 3 * one, gap = wide('n', size) * 0.5, w = [wide(a, size), wide(b, size)], x0 = -(w[0]! + n + w[1]! + 2 * gap) / 2, o = { on: on('cost.chip'), off: off('cost.chip') }, digits = String(Math.min(250, Math.floor(wells(t)))); return [text('cost.chip', a, x0 + w[0]! / 2, -376, { size, weight: 700, ...o }), ...[...digits].map((s, i) => text(`count${digits.length - i}`, s, x0 + w[0]! + gap + n - (digits.length - i - 0.5) * one, -376, { size, weight: 700, come: 'cut', ...o })), text('cost.chip2', b, x0 + w[0]! + 2 * gap + n + w[1]! / 2, -376, { size, weight: 700, ...o })] }
const night: TablePicture = {
    at: cue('cost 0') - 0.2, by: 'out', from: [0, 0], to: [-400, 60],
    things: (t, { go, wide }) => [
        lab('cost.step', { x: -880, y: -376, align: 'left' }), lab('cost.model', { x: 880, y: -380, align: 'right', ink: 'quiet', size: 50 }),
        ...(FLAT ? [{ kind: 'paper' as const, id: 'fpage', x: -420, y: 60, w: 130, h: 160, off: L.most - 0.5 }, ...strip('fn', -150, 60, 60, 300 * go(L.needle, 1.2) + 2, C.kept, { on: L.needle, gap: 2 }), { kind: 'tiles' as const, id: 'all', x: 0, y: 90, n: 250, cols: 25, pitch: [50, 50] as [number, number], size: [38, 38] as [number, number], on: L.most - 0.3, tone: (i: number) => (t >= L.full + i / 250 * 1.9 ? 'number' as const : 'off' as const) }] : []),
        // The text is small, beside the page. The numbers of one token are beside the strip. Then the two sizes are one comparison.
        ...(t < L.near + 0.6 ? [lab('cost.text', { x: 60, y: 150, align: 'left', size: 84, off: L.near + 0.1 })] : t > L.needle ? [lab('cost.text', { x: -20, y: 330, align: 'left', size: 84, on: L.needle + 1.0 })] : []),
        lab('cost.each', { text: 'one token:\nabout 57,000 numbers', x: 60, y: 130, align: 'left', size: 72, width: 800, off: L.needle - 0.5 }), lab('cost.all', { x: -20, y: -130, align: 'left', ink: 'number', size: 230 }),
        // The 250 of the label counts: it is there one time.
        ...chip(t, wide), lab('cost.ours', { x: 0, y: -290, ink: 'quiet', size: 50 }),
    ],
}
/** The cache is emptied: from when, and how long. The model is looked at: it is as it was. */
export const POUR = { from: cue('cost 3 emptied') - 0.25, long: 1.5 }
export const SAME = cue('cost 3 the model') - 0.1
const learning: TablePicture = {
    at: cue('cost 3') - 0.35, by: 'in', from: [0, 60], to: [-210, 0],
    things: () => [
        text('cachename', 'KV cache', -730, SEC.y(2.5), { size: 72, weight: 700, ink: 'number', off: POUR.from + 1.2 }), text('modelname', 'AI model', 104, SEC.y(5) + 66, { size: 60, weight: 700, align: 'left' }),
        lab('cost.not', { x: SIDE_X - 20, y: -190, size: 98 }), lab('cost.model2', { text: 'the model:\nnot changed', x: SIDE_X, y: 300, size: 80, width: 700 }),
    ],
}
/** The page and the watch come back into the light. */
const riddle: TablePicture = {
    at: cue('cost 4') - 0.45, by: 'out', from: [-440, -40], to: [-200, 0],
    things: () => [
        ...book, ...watch('watch', -640, 110, 170, 0.2), { kind: 'model', id: 'model', x: 290, y: -290, w: 1180, h: 190, come: 'cut', warm: 0.2 }, text('mname', 'AI model', -90, -300, { size: 76, weight: 700, ink: '#f4f5f7' }),
    ],
}
export const costs: TablePicture[] = [night, learning, riddle]
