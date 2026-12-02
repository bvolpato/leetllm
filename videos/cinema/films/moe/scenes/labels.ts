// Numbers on ivory, four presses of one floor, the two kinds of words, and then floors 4 to 8. All eights are runs (data/presses.py, lib/data.ts).
import type { SceneFunction } from 'vizmatic/stage'
import { BANK_LOAN, BANK_STREAM, LINE, PART, PIECES, TABLE, THE, same } from '../lib/data'
import { blank, SMALL } from '../lib/organ'
import { floorBoard, floorsBoard, knobOf, linePapers, mixed, papers, rowOf, towerBoard, towerOf } from '../lib/board'
import { fly, inOut, lin, shots, snap, soft } from '../lib/shot'
import { near } from '../lib/small'

// The words of the line that the machine played ("The sun rises in the east and sets in the west."), with the pieces that they are. They are in the order of the roll.
const LINE_WORDS: readonly (readonly [string, number])[] = [['The', 0], ['sun', 1], ['rises', 2], ['in', 4], ['the', 5], ['east', 6], ['and', 7], ['sets', 8], ['in', 9], ['the', 10], ['west', 11]]
for (const [w, n] of LINE_WORDS) if (w !== 'rises' && PIECES[n]!.trim() !== w) throw new Error(`piece ${n} is ${PIECES[n]}`)
// Which words are pressed, in which order: three big words (sun, sets, west), and three little ones (the, in, and). "east" is left out on purpose: sun, east and west share 7 of 8 each, and the mean over 683 pieces is 4.06.
const BIG: readonly number[] = [1, 8, 11], SMALLS: readonly number[] = [5, 4, 7]
export const labels: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, numbers = c.beats[1]!.start - 0.15, stream = c.beats[2]!.start - 0.15, loan = c.cue('Play bank where a loan').start - 0.2, table = c.beats[4]!.start - 0.15, the = c.beats[5]!.start - 0.15, down = c.beats[7]!.start - 0.15, upper = c.beats[8]!.start - 0.15, every = c.beats[9]!.start - 0.15, end = c.end + 1, paper = papers(), fivePaper = papers()
    const P = [
        { from: stream, at: stream + 1.75, text: 'The stream ended at the bank', eight: BANK_STREAM[0]! },
        { from: loan, at: loan + 1.45, text: 'The loan ended at the bank', eight: BANK_LOAN[0]! },
        { from: table, at: table + 1.15, text: 'The stream ended at the table', eight: TABLE[0]! },
        { from: the, at: c.cue('play the').end - 0.15, text: 'The stream ended at the', eight: THE[0]! },
    ]
    const now = (t: number) => P.reduce((k, p, i) => (t >= p.from ? i : k), 0)
    const state = (t: number) => { const k = now(t), p = P[k]!, before = k > 0 ? P[k - 1]!.eight : [], a = rowOf(before, 1 - inOut(t, p.from + 0.1, p.from + 0.4)); p.eight.forEach((i, n) => { const q = knobOf(i); a[q] = Math.max(a[q]!, snap(t, p.at + n * 0.012)) }); return a }
    P.forEach((p, i) => { s.at(p.at, () => c.mark(`press-${i}`)); if (i > 0) s.at(p.from + 0.12, () => c.mark('knobs-in')) })
    // Big words and little words: the board is sorted, so that each kind stands together. The numbers on the plates are the voices.
    const bigSet = new Set(BIG.flatMap((n) => LINE[n]![0]! as number[])), littleSet = new Set(SMALLS.flatMap((n) => LINE[n]![0]! as number[])), both = [...bigSet].filter((v) => littleSet.has(v))
    const pad = Array.from({ length: 32 }, (_, v) => v).filter((v) => !bigSet.has(v) && !littleSet.has(v))
    const bigs = [...bigSet].filter((v) => !littleSet.has(v)).sort((x, y) => x - y), littles = [...littleSet].filter((v) => !bigSet.has(v)).sort((x, y) => x - y)
    // Places: columns fill two rows. The big words go to the left, the little ones to the right, and a voice of both kinds lies in the middle.
    const left = bigs.concat(both), order = new Array<number>(32).fill(-1), used = new Set<number>()
    const put = (list: readonly number[], cols: readonly number[]) => { let k = 0; for (const c2 of cols) for (const r of [0, 1]) { if (k < list.length) { const pos = r * 16 + c2; order[pos] = list[k]!; used.add(list[k]!); k++ } } }
    put(left, [0, 1, 2, 3, 4, 5]); put(littles, [15, 14, 13, 12, 11, 10, 9]); let fill = 0; for (let pos = 0; pos < 32; pos++) if (order[pos] < 0) order[pos] = [...pad, ...[]][fill++] ?? -1
    const rest = Array.from({ length: 32 }, (_, v) => v).filter((v) => !order.includes(v)); for (let pos = 0; pos < 32; pos++) if (order[pos] === -1 || order[pos] === undefined) order[pos] = rest.shift()!
    // order[pos] is the voice at the place pos of the board (0 to 31, bottom row first).
    const placeOf = new Map(order.map((v, pos) => [v, pos] as const))
    const presses = [
        { w: 'sun', eight: LINE[1]![0]!, at: down + 0.55, big: true }, { w: 'sets', eight: LINE[8]![0]!, at: down + 1.45, big: true }, { w: 'west', eight: LINE[11]![0]!, at: down + 2.35, big: true },
        { w: 'the', eight: LINE[5]![0]!, at: down + 3.7, big: false }, { w: 'in', eight: LINE[4]![0]!, at: down + 4.5, big: false }, { w: 'and', eight: LINE[7]![0]!, at: down + 5.3, big: false },
    ]
    presses.forEach((p, i) => s.at(p.at, () => c.mark(`word-${i}`)))
    // The shafts of a kind stay out as ghosts, at 55 of 100, while the next of that kind is pressed.
    const wordState = (t: number) => {
        const a = new Float32Array(32)
        presses.forEach((p) => { if (t >= p.at - 0.02) for (const v of p.eight) { const pos = placeOf.get(v)!; a[pos] = Math.max(a[pos]!, (p === presses.filter((q) => q.big === p.big && q.at <= t).at(-1) ? 1 : 0.58) * snap(t, p.at)) } })
        return a
    }
    // The board is drawn in the plates order: label n is order[n], so knob n (bottom row first) has the voice order[n].
    const lineP = linePapers(['The', 'sun', 'rises', 'in', 'the', 'east', 'and', 'sets', 'in', 'the', 'west'])
    // The tower, floors 4 to 8 only: stream in front and loan as a shadow. Nothing moves below the floor where they part.
    const FROM = 4, ROWS5 = 5, meant = c.cue('bank meant').start
    for (let k = FROM; k < PART; k++) if (!same(BANK_STREAM[k]!, BANK_LOAN[k]!)) throw new Error('floors below the part must be the same')
    // First the press of the stream. On "what bank meant" the press of the loan: the knobs that move are the knobs that differ.
    const floors5 = (t: number) => { const a = new Float32Array(32 * ROWS5); for (let r = 0; r < ROWS5; r++) { const k = FROM + r, rise = snap(t, upper + 0.1 + r * 0.12), u = k < PART ? 0 : inOut(t, meant + (k - PART) * 0.10, meant + 0.16 + (k - PART) * 0.10); for (const i of BANK_STREAM[k]!) a[r * 32 + i] = Math.max(a[r * 32 + i]!, rise * (1 - u)); for (const i of BANK_LOAN[k]!) a[r * 32 + i] = Math.max(a[r * 32 + i]!, u); for (const i of BANK_STREAM[k]!) if (BANK_LOAN[k]!.includes(i)) a[r * 32 + i] = rise } return a }
    s.at(upper + 0.1, () => c.mark('climb')); s.at(meant, () => c.mark('part'))
    const towers = LINE.map((e) => towerOf(e)), step = 0.26, flick = (t: number) => { const x = (t - every - 0.2) / step, k = Math.max(0, Math.min(LINE.length - 1, Math.floor(x))), u = x < 0 ? 0 : inOut(x - k, 0, 0.45); return k === 0 ? mixed(towerOf(BANK_LOAN), towers[0]!, u) : mixed(towers[k - 1]!, towers[k]!, x >= LINE.length ? 1 : u) }
    for (let k = 0; k < LINE.length; k++) s.at(every + 0.2 + k * step, () => c.mark(`tower-${k}`))
    const side = { eye: [-74, -72, 12], target: [-5, 0, -3.5], lens: 1620, focus: 96, aperture: 0.25 } as const
    // The place on the roll (11 words) of each press: sun, sets, west, the, in, and.
    const key = (t: number) => { const n = presses.filter((p) => t >= p.at).length; return n < 1 ? -1 : [1, 7, 10, 4, 3, 6][n - 1]! }
    const sorted = floorBoard('sort', wordState, fly({ ...side, eye: [-64, -80, 11], target: [-3.5, 0, -3.5] } as never, { ...side, eye: [-66, -74, 14], target: [-4.5, 0, -3] } as never, down, upper, soft, 0.12), ((t: number) => lineP(key(t))) as never, order)
    const fiveCam = { eye: [-96, -104, 26], target: [-6, 0, -2], lens: 1330, focus: 120, aperture: 0.2 } as const
    const five = floorsBoard('five', ROWS5, floors5, fly(fiveCam as never, { ...fiveCam, eye: [-88, -108, 24] } as never, upper, every, soft, 0.1), ((t: number) => fivePaper(t < meant - 0.1 ? 'The stream ended at the bank' : 'The loan ended at the bank')) as never)
    shots(s, c, [
        [t0, () => near('plates', { state: blank(SMALL), camera: fly({ eye: [-6.4, -1.75, 1.02], target: [-3.4, 0.2, 0.86], lens: 1900, aperture: 0.008, focus: [-5.0, -0.25, 0.7] }, { eye: [-1.0, -1.75, 1.02], target: [2.0, 0.2, 0.86], lens: 1900, aperture: 0.008, focus: [0.4, -0.25, 0.7] }, t0, numbers, (t, p, q) => lin(t, p, q)) })],
        [numbers, () => near('one', { state: blank(SMALL), camera: fly({ eye: [-0.86, -0.92, 0.86], target: [-0.66, 0, 0.71], lens: 2000, aperture: 0.006, focus: [-0.66, -0.26, 0.70] }, { eye: [-0.72, -0.78, 0.82], target: [-0.64, 0, 0.71], lens: 2000, aperture: 0.006, focus: [-0.64, -0.26, 0.70] }, numbers, stream) })],
        [stream, () => floorBoard('press', state, fly(side as never, { ...side, eye: [-64, -80, 11], target: [-3.5, 0, -3.5] } as never, stream, down, soft, 0.12), (t) => paper(P[now(t)]!.text))],
        [down, () => sorted],
        [upper, () => five],
        [every, () => towerBoard('work', flick, fly({ eye: [-122, -120, 70], target: [-12, 0, 74], lens: 1300, focus: 165, aperture: 0.4 }, { eye: [-96, -140, 76], target: [-8, 0, 74], lens: 1300, focus: 165, aperture: 0.4 }, every, end, soft, 0.2))],
    ])
}
