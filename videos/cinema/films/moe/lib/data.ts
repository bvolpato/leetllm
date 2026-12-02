// The numbers of the film. Each one is read from data/facts.json and checked here, so that the picture cannot say what the run does not.
import facts from '../data/facts.json'
import { assertEqual } from 'vizmatic/stage'

export const FLOORS = 24, VOICES = 32
/** The eight of a word on each of the 24 floors of the small organ. */
export type Eight = readonly (readonly number[])[]
const press = (n: number) => facts.presses[n]!
export const BANK_STREAM = press(0).floors as Eight, BANK_LOAN = press(1).floors as Eight
export const TABLE = press(2).floors as Eight, THE = press(3).floors as Eight
export const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i])
assertEqual(BANK_STREAM[0], [3, 10, 12, 22, 23, 24, 27, 29], 'the eight of bank on floor 0')
assertEqual(BANK_LOAN[0], BANK_STREAM[0], 'the loan has the same eight on floor 0')
assertEqual(TABLE[0], BANK_STREAM[0], 'table has the same eight on floor 0')
assertEqual(THE[0]!.filter((v) => BANK_STREAM[0]!.includes(v)).length, 0, 'the shares none of the eight of bank')
assertEqual((facts as unknown as Record<string, number>).first_floor_where_the_two_banks_part ?? (facts.what_the_stops_follow as unknown as Record<string, number>).first_floor_where_the_two_banks_part, 6, 'the first floor where the two banks part')
/** The first floor where the two banks differ. */
export const PART = BANK_STREAM.findIndex((a, k) => !same(a, BANK_LOAN[k]!))
assertEqual(PART, 6, 'the floor where they part')
/** The levers of the router for the first press: one score for each voice, and the eight highest are the eight. */
export const SCORES = press(0).scores as readonly number[]
assertEqual([...SCORES.keys()].sort((a, b) => SCORES[b]! - SCORES[a]!).slice(0, 8).sort((a, b) => a - b), BANK_STREAM[0], 'the eight highest levers are the eight of bank')
// The turn.
export const KEPT = facts.turn.kept as Eight, WANTED = facts.turn.wanted as Eight
assertEqual(KEPT[0], [0, 2, 6, 7, 13, 21, 28, 31], 'the kept eight of floor 0 (the)')
assertEqual(WANTED[0], BANK_STREAM[0], 'the next word wants the eight of bank on floor 0')
assertEqual(KEPT[0]!.filter((v) => WANTED[0]!.includes(v)).length, 0, 'none of the eight of east stands on floor 0')
assertEqual([facts.turn.scores, facts.turn.largest_change, facts.turn.same_bits], [49152, 0, true], 'the scores of the turn')
assertEqual(facts.turn.torn.trim().split(' ').length >= 33, true, 'east at least 33 times')
export const EASTS = facts.turn.torn.trim().split(' ').length
assertEqual(facts.kimi.pipes, 1000, 'pipes of the great organ'); assertEqual(facts.kimi.pipes_at_work, 32, 'pipes at work'); assertEqual(facts.kimi.pipes_that_always_speak, 11, 'always'); assertEqual(facts.kimi.pipes_that_change_with_the_word, 21, 'change')
// The last scene: the eights of each piece of the line, on each floor.
export const PIECES = facts.last_scene.pieces as readonly string[], LINE = facts.last_scene.floors as unknown as readonly Eight[]
assertEqual(LINE.length, 13, 'the pieces of the line'); assertEqual(LINE[0]!.length, FLOORS, 'the floors of a piece')
assertEqual(LINE[6]![0], BANK_STREAM[0], 'east draws the eight of bank on floor 0')
assertEqual(new Set(LINE.map((e) => JSON.stringify(e))).size, 13, 'each piece has its own way through the floors')
/** Words that stand on the ground floor: the eights of big words and little words (for the board of floor 0). */
export const floor0Of = (piece: number) => LINE[piece]![0]!

/** The share of each voice of the eight of a piece on floor 0: the softmax of its own score among the eight. (The list `weights` in facts.json is in order of size, and not in the order of the voices.) */
export const shareOf = (piece: number): ReadonlyMap<number, number> => {
    const idx = floor0Of(piece), s = facts.last_scene.scores[piece]!, e = idx.map((i) => Math.exp(s[i]!)), sum = e.reduce((a, b) => a + b, 0)
    return new Map(idx.map((i, n) => [i, e[n]! / sum]))
}
for (const p of PIECES.keys()) assertEqual([...shareOf(p).values()].sort((a, b) => b - a).every((v, n) => Math.abs(v - (facts.last_scene.weights as number[][])[p]![n]!) < 0.002), true, `the shares of piece ${p} are the stored weights`)
/** The shares of the press of bank: the softmax of its scores among its eight. */
export const BANK_SHARE: ReadonlyMap<number, number> = (() => { const idx = BANK_STREAM[0]!, e = idx.map((i) => Math.exp(SCORES[i]!)), sum = e.reduce((a, b) => a + b, 0); return new Map(idx.map((i, n) => [i, e[n]! / sum])) })()
