// The numbers of the film, from the programs of the writer (data/*.json), with checks: the film stops when a label would lie.
// data/rows.json is from data/rows.py: the same layer and head as the worked example, for the other texts of the film.
import { assertEqual } from 'vizmatic/stage'
import digits from '../data/digits.json'
import facts from '../data/facts.json'
import rings from '../data/rings.json'
import more from '../data/rows.json'

export interface Tok { text: string; dot: boolean }
export const tok = (s: string): Tok => ({ text: s.trim(), dot: s.startsWith(' ') })
const w = facts.worked, c = facts.count['4_tokens'], size = facts.size, wait = facts.wait
export const TOKENS = w.tokens.map(tok), KEYS = w.rows.map((r) => r.key_paper), VALUES = w.rows.map((r) => r.value), SCORES = w.rows.map((r) => r.score_paper), SHARES = w.rows.map((r) => r.share_shown)
export const QUERY = w.query_paper, PRODUCTS = w.rows[3]!.products_paper, TAKEN = w.taken
assertEqual(TOKENS.map((t) => (t.dot ? '·' : '') + t.text), ['Alice', '·saw', '·a', '·rabbit', '.', '·The'], 'the six tokens')
assertEqual(KEYS[3]!.map((k, i) => Number((k * QUERY[i]!).toFixed(2))), PRODUCTS, 'key times query')
assertEqual(PRODUCTS.map((v) => v.toFixed(1)), ['-1.2', '2.5', '2.4', '-3.3'], 'the products of rabbit')
assertEqual(PRODUCTS.reduce((a, b) => a + b, 0).toFixed(1), '0.4', 'their sum')
assertEqual(KEYS.map((k) => k.reduce((s, v, i) => s + v * QUERY[i]!, 0).toFixed(1)), SCORES.map((v) => v.toFixed(1)), 'the six scores')
assertEqual(SCORES.map((v) => v.toFixed(1)), ['-4.3', '-4.9', '-3.9', '0.4', '-5.3', '-4.6'], 'the six scores')
assertEqual(SHARES, [1, 1, 1, 96, 0, 1], 'the shares')
assertEqual(VALUES[0]!.map((_, i) => Math.abs(w.rows.reduce((s, r) => s + r.value[i]! * r.share / 100, 0) - TAKEN[i]!) < 0.011), [true, true, true, true], 'the shares of the values are what is taken')
assertEqual([w.model, w.next[0]![0]], ['roneneldan/TinyStories-1M', ' rabbit'], 'what it writes')
/** The shares of the newest token in each of the 128 searches: layers, heads, tokens, in percent. */
export const HEADS = more.heads, OURS = { layer: w.layer - 1, head: w.head - 1 }
assertEqual([HEADS.length, HEADS[0]!.length, HEADS[OURS.layer]![OURS.head]!.map((v) => Math.round(v))], [8, 16, SHARES], 'the 128 searches, and ours')
/** How far each key fits, from 0 to 1: the score on one scale. */
export const FITS = SCORES.map((s) => Math.max(0.04, (s + 6) / 7))

export const WRITTEN = c.steps_with!.map((s) => tok(String(s[0]))), PASSES = { none: c.steps_without!.map((s) => Number(s[1])), kept: c.steps_with!.map((s) => Number(s[1])) }
assertEqual(WRITTEN.map((t) => t.text), ['rabbit', 'was', 'very', 'happy'], 'the four tokens'); assertEqual(PASSES, { none: [6, 7, 8, 9], kept: [6, 1, 1, 1] }, 'the passes')
assertEqual([c.made_without, c.made_with_cache, c.same_text], [30, 9, true], '30 against 9')
const same = (a: { key_paper: number[]; value: number[] }, i: number) => { assertEqual(a.key_paper, KEYS[i]!, 'the keys of rows.json'); assertEqual(a.value, VALUES[i]!, 'the values of rows.json') }
more.more.slice(0, 6).forEach(same); more.last.slice(0, 5).forEach(same)
/** Ten rows: the six of the example and the four that the model writes. */
export const TEN = more.more.map((r) => ({ tok: tok(r.token), key: r.key_paper, value: r.value }))
/** The same numbers with more digits, as they stand on the glass: the text, with Her at the end, and with Anna at the start. */
export const DIGIT = { text: digits.text.map((r) => [...r.key, ...r.value]), her: digits.last.map((r) => [...r.key, ...r.value]), anna: digits.first.map((r) => [...r.key, ...r.value]) }
assertEqual([DIGIT.text.slice(0, 5), DIGIT.text.flat().filter((s, i) => s !== DIGIT.anna.flat()[i]).length], [DIGIT.her.slice(0, 5), 47], 'with Her no digit before it changes, with Anna 47 of 48 do')
assertEqual(digits.text.every((r, i) => [...r.key, ...r.value].every((x, k) => Math.abs(Number(x.replace('\u2212', '-')) - [...KEYS[i]!, ...VALUES[i]!][k]!) < (k < 4 ? 0.0551 : 0.00551))), true, 'the digits are the numbers of the example')
export const ANNA = more.first, HER = more.last[5]!, FOX = more.fox[3]!
assertEqual([FOX.key_paper, FOX.value], [[0.9, -2.2, -1.9, 1.5], facts.swap.fox_entry.value], 'the entry of fox')
assertEqual([ANNA[3]!.value, facts.change.first.rabbit_key.map((v) => v.toFixed(1))], [facts.change.first.rabbit_value, ANNA[3]!.key_paper.map((v) => v.toFixed(1))], 'rabbit after Anna')
assertEqual([facts.change.last.before_it, facts.change.last.before_it_changed, facts.change.first.changed_numbers[3]], [5120, 0, [' rabbit', 896, 1024]], 'the two changes')

/** Keys of the sides beside ours: layers 5 and 7, head 1, the six tokens. And real numbers for each of the 2,743 rings. */
export const SIDES = rings.sides, RINGS = rings.rings
assertEqual(RINGS.shape, [2743, 28, 4], 'the numbers of the rings')
export const ANIMALS = facts.swap.animals
assertEqual([facts.swap.both.swaps, facts.swap.both.writes_the_stored_animal, ANIMALS.length, ANIMALS[0], ANIMALS[1]], [90, 90, 10, 'rabbit', 'fox'], 'ninety swaps')
assertEqual([facts.swap.rabbit_with_fox.both[0]![0], Math.round(Number(facts.swap.rabbit_with_fox.both[0]![1]))], [' fox', 93], 'fox, 93 percent')
assertEqual([facts.swap.rabbit_with_fox['keys only'][0]![0], facts.swap.rabbit_with_fox['values only'][0]![0]], [' rabbit', ' fox'], 'only the key, only the value')
assertEqual([facts.swap.other_keys.saw.writes === ' rabbit', facts.swap.other_keys.saw.rabbit < 5], [false, true], 'with the key of saw it does not write rabbit')

export const N = size.tokens_of_chapter_and_question, KEPT_LETTER = wait.work.letter.kept, NEW = { again: wait.work.again.worked_through[0]!, end: wait.work.end.worked_through[0]!, letter: wait.work.letter.worked_through[0]! }
assertEqual([N, wait.work.first.worked_through[0], NEW, KEPT_LETTER], [2743, 2743, { again: 1, end: 10, letter: 2740 }, 3], 'the tokens of the four runs')
assertEqual([size.numbers, N * size.layers * 2 * size.key_value_heads * size.numbers_in_a_head, size.layers], [157294592, 157294592, 28], 'the numbers of the cache')
assertEqual([Math.round(size.bytes_of_one_token / 1e3), Math.round(size.cache_bytes / 1e6), Math.round(size.text_bytes / 1e3), size.readers_on_the_chip, Math.floor((80e9 - size.model_bytes) / size.cache_bytes)], [115, 315, 12, 250, 250], 'the memory')
assertEqual([facts.not_learning.changed, facts.not_learning.model_numbers], [0, 596049920], 'not learning')
/** The one run of the bars, in seconds: the first wait, and the twelve later ones. */
export const RUN = { first: wait.shown_run.first, later: wait.shown_run.next }
assertEqual([RUN.later.length, wait.agree.first_token_over_the_sum_of_the_12_later_ones.first.every((v) => v > 1), wait.agree.first_token_over_the_sum_of_the_12_later_ones.first.length], [12, true, 7], 'first > 12 later together, in 7 runs')
export const ANSWER = [' The', ' Rabbit', ' took', ' out', ' a', ' watch'].map(tok)
ANSWER[0]!.dot = false
assertEqual(size.answer.startsWith(ANSWER.map((t) => t.text).join(' ')), true, 'the answer')
