// The numbers of the film, from the programs of the writer (data/*.json), with their checks: the film stops when a label would lie.
import { assert, assertEqual } from 'vizmatic/stage'
import chances from '../data/chances.json'
import cuts from '../data/cuts.json'
import facts from '../data/facts.json'
import comedian from '../data/comedian.json'
import compare from '../data/compare.json'
import extra from '../data/extra.json'
import lists from '../data/lists.json'
import lamp from '../data/lamp.json'
import outlaw from '../data/panes-outlaw.json'
import panes from '../data/panes.json'
import plates from '../data/plates.json'
import patterns from '../data/patterns.json'
import rise from '../data/rise.json'
import roof from '../data/roof.json'
import testruns from '../data/testruns.json'
import vocab from '../data/vocab.json'
import rescaled from '../data/rescaled.json'
import robin from '../data/robin.json'

/** A token as the film writes it: a dot before one that starts with a space. */
export interface Tok { text: string; dot: boolean }
const tok = (s: string): Tok => ({ text: s.trim(), dot: s.startsWith(' ') })
export const SENTENCE = facts.tokens.map(tok)
export const TOKENS = panes.tokens.map(tok)
export const OUTLAW = outlaw.tokens.map(tok)
const halves = (q: string): [string, string] => { const w = q.split(' '); let best = 1; for (let i = 1; i < w.length; i++) if (Math.abs(w.slice(0, i).join(' ').length - q.length / 2) < Math.abs(w.slice(0, best).join(' ').length - q.length / 2)) best = i; return [w.slice(0, best).join(' '), w.slice(best).join(' ')] }
/** Ours, and 100 of the 336 sentences that were tried, in two lines each. */
export const TRIED: string[] = ['Everyone loves the comedian Robin', ...roof.lines].flatMap(halves)
assertEqual([roof.tried, new Set(roof.lines).size === roof.lines.length, TRIED.slice(0, 2).join('|')], [336, true, 'Everyone loves the|comedian Robin'], 'the sentences that were tried')
/** The words of the plates that stand near: 14 rows of 26. */
export const NEARBY = { row: roof.row, col: roof.col, words: roof.words.flat().map((q) => (/[\p{L}\p{N}]/u.test(q) && !q.includes('\ufffd') ? q : '·')) }
/** How well each of the 3,072 patterns of layer 1 fits Robin, over zero for the 814 that fit (the exact list), and -1 for the others. */
const fitOf: number[] = patterns['the 3,072 lights: fit of each pattern with Robin after attention (index order, over zero = the light is on)'], fitting: number[] = patterns['sign of the light of each pattern (index of the patterns that fit)']
export const FITS: number[] = fitOf.map((v, i) => (fitting.includes(i) ? Math.max(0.02, v) : -1))
export const FITTING = fitting
assertEqual([FITS.length, FITS.filter((v) => v > 0).length, fitting.length], [3072, 814, 814], 'the patterns that fit')
/** The runs of the two tests: the vector of Robin on each level, and what Robin takes from each token on each floor. */
export type RunName = 'cut' | 'noFeedForward' | 'open12' | 'six' | 'Everyone' | 'loves' | 'the'
export const RUNS: RunName[] = ['cut', 'noFeedForward', 'open12', 'six', 'Everyone', 'loves', 'the'], SIX_FLOORS: number[] = testruns.sixFloors
export const RUN_WEIGHTS: number[][][] = RUNS.map((r) => testruns[r].weights.map((row) => row.map((v) => v / 100)))
assertEqual(RUNS.map((r) => testruns[r].top.trim()), ['Hood', 'we', 'Hood', 'Williams', 'Williams', 'Williams', 'Williams'], 'what each run says')
/** What came from comedian into each cell of Robin, up to each layer: the 64 largest of the 768, as parts of the largest. */
export const FROM_COMEDIAN: number[][] = comedian['added up, layer 1 to 12'].map((row) => { const size = row.map(Math.abs), top = [...size].sort((a, b) => b - a); return size.map((v) => (v >= top[63]! ? Math.sqrt(v / top[0]!) : 0)) })
/** The cells of Robin that comedian changes most in layer 1, the largest first. */
export const AMBER_CELLS: number[] = FROM_COMEDIAN[0]!.map((v, i) => ({ v, i })).filter((q) => q.v > 0).sort((a, b) => b.v - a.v).map((q) => q.i)
assertEqual(AMBER_CELLS.length, 64, 'the amber cells')
/** The products of the vector of Robin after the last rescaling with the list of a token: they add up to its score. */
export const PRODUCTS: Record<'Williams' | 'Hood' | 'Robin', number[]> = rescaled.products
assertEqual(Object.values(PRODUCTS).map((p) => p.reduce((a, b) => a + b, 0).toFixed(1)), ['-54.8', '-58.7', '-61.4'], 'the sums of the products')
/** The one lamp that comes to the lens: it fits best of the 3,072. */
export const LAMP1: number = lamp.index
assertEqual([FITS.indexOf(Math.max(...FITS)), Math.round(lamp.fit * 100)], [LAMP1, 254], 'the lamp that fits best')
/** How the scores of some tokens stand to each other at the top: 1 is Williams, 0 is 16 below it (the log of a share differs as the score). */
export const scoreOf = (id: number): number => Math.max(0, 1 + (Math.log(Math.max(1e-9, CHANCE[id]!)) - Math.log(Math.max(...CHANCE))) / 16)
/** The numbers of the five tokens in the vocabulary: where their plates are. */
export const IDS: number[] = robin.ids.slice(0, 5)
assertEqual(TOKENS.map((t) => (t.dot ? '·' : '') + t.text).join(' '), "Everyone ·loves ·the ·comedian ·Robin ·Williams , ·but ·he 's ·also ·a ·great ·actor .", 'the 15 tokens')
assertEqual(OUTLAW.map((t) => (t.dot ? ' ' : '') + t.text).join(''), "Everyone loves the outlaw Robin Hood, but he's also a bad guy.", 'the 15 tokens with outlaw')
assertEqual([facts.width, facts.layers, facts.places, facts.vocabulary], [768, 12, 1024, 50257], 'the size of the model')

const two = (v: number) => (Math.round(v * 100) / 100).toFixed(2)
const rows = facts['robin numbers 2, 3, 4']
/** Numbers 2, 3 and 4 of 768 of Robin. */
export const SUM = { token: rows.token, place: rows.place, start: rows.start, attention: rows.attention, feed: rows.feedForward, after: rows.afterLayer1 }
for (const k of [0, 1, 2]) {
    assertEqual(two(SUM.token[k]! + SUM.place[k]!), two(SUM.start[k]!), 'token and place add up on the screen')
    assertEqual(two(SUM.token[k]! + SUM.place[k]! + SUM.attention[k]! + SUM.feed[k]!), two(SUM.after[k]!), 'the four rows add up on the screen')
    assertEqual(lists.token[4]![k + 1]!.toFixed(1), SUM.token[k]!.toFixed(1), 'the opened cells are those of the list')
    assert(Math.abs(panes.vectors[0]![4]![k + 1]! - SUM.start[k]!) < 0.011 && Math.abs(panes.vectors[1]![4]![k + 1]! - SUM.after[k]!) < 0.011, 'the opened cells are those of the vector')
}
/** What each token takes in layer 1, mean of 12 heads: [reader][read], as parts of 1. */
export const ATTENTION = lists.attention1.map((row) => row.map((v) => v / 100))
export const TAKES = facts['attention of Robin, layer 1, mean of 12 heads']
assertEqual(ATTENTION[4]!.map((v) => Math.round(v * 100)), TAKES, 'what Robin takes'); assertEqual(TAKES, [20, 9, 11, 21, 39], 'what Robin takes'); assertEqual(TAKES.reduce((a, b) => a + b), 100, 'all of it')

export interface Sign { name: string; value: number; text: string; also?: number }
const name = (s: string) => '·' + s.trim(), cut1 = (v: number) => (v >= 99 && v < 100 ? v.toFixed(1) : String(Math.round(v)))
/** The best guess if the model ended after each layer. 0 is the start. `also` is Williams, behind Hood. */
export const SIGNS: Sign[] = robin.floors.map((f) => ({ name: name(f.best), value: f.percent, text: `${f.layer === 0 ? '99.9' : cut1(f.percent)} %` }))
assertEqual(SIGNS.map((s) => `${s.name} ${s.text}`), ['·Robin 99.9 %', '·Hood 91 %', '·Hood 99.8 %', '·Hood 99.9 %', '·Hood 99.9 %', '·Hood 99.7 %', '·Hood 99.5 %', '·Hood 95 %', '·Hood 94 %', '·Hood 68 %', '·Hood 65 %', '·Williams 31 %', '·Williams 75 %'], 'the signs')
assertEqual(facts['best guess after each layer'][6]![1], 99, 'the hook says 99')
/** The same with the link from comedian to Robin cut in all layers. */
export const CUT_SIGNS: Sign[] = cuts.signsWithComedianCut.map((f, i) => ({ name: name(f.token), value: f.percent, text: i === 12 ? '55 %' : i === 0 ? '99.9 %' : f.percent > 99.95 ? '100 %' : `${cut1(f.percent)} %` }))
assertEqual(CUT_SIGNS.map((s) => s.name).join(), ['·Robin', ...Array(12).fill('·Hood')].join(), 'the signs with the cut')
assertEqual([...facts['cut comedian']].join(), ' Hood,55,7.5', 'the cut'); assertEqual(Math.round(CUT_SIGNS[12]!.value), 55, 'the cut')
export const CUT_WILLIAMS = facts['cut comedian'][2] as number
export const OTHERS = (['Everyone', 'loves', 'the'] as const).map((word) => ({ word, value: facts['cut the other words'][word][1] as number }))
assertEqual(OTHERS.map((o) => o.value), [74, 79, 74], 'the other words')
assertEqual(facts['link open in one layer only, any of 12'][' Hood'], 12, 'one layer'); assertEqual((facts['link open in six layers, any of 924'][1] as Record<string, number>)[' Williams'], 924, 'six layers')
/** What Robin takes from each of the five tokens on each floor, as parts of 1. */
export const WEIGHTS: number[][] = cuts.weightsOfRobinMeanOfHeads.map((row) => row.map((v) => v / 100))
assertEqual(WEIGHTS.map((row) => Math.round(row[3]! * 100)), facts['comedian weight of Robin, layers 1 to 12'], 'the weights of comedian')
/** What Robin takes from comedian in each layer, percent. */
export const LINK = facts['comedian weight of Robin, layers 1 to 12']
assertEqual(LINK, [21, 13, 21, 19, 22, 8, 8, 4, 6, 7, 3, 5], 'the link')
/** The feed-forward network of Robin set to zero: the best guesses at the top. */
export const WE = cuts.noFeedForward.top.slice(0, 3).map((x) => ({ name: x.token.startsWith(' ') ? name(x.token) : x.token, value: x.percent }))
assertEqual(WE.map((w) => `${w.name} ${Math.round(w.value)}`), ['·we 5', ', 4', '·our 4'], 'we')
/** The best guess is the token that really came next, of 100 places, after each layer. */
export const RIGHT = rise.rightNextTokenPercent
assertEqual(RIGHT.slice(1).map(Math.round), [3, 4, 5, 6, 7, 10, 13, 19, 23, 29, 36, 42], 'the twelve bars'); assertEqual([rise.places, rise.articles.length], [10020, 10], 'the places')
/** The probability of each of the 50,257 tokens, percent, and the five that are named. */
export const CHANCE: number[] = chances.percent
assertEqual(CHANCE.length, 50257, 'the vocabulary'); assert(Math.abs(CHANCE.reduce((a, b) => a + b, 0) - 100) < 0.5, 'all of it is 100 percent')
export const TOP = robin.top.slice(0, 5)
assertEqual(TOP.map((x) => `${x.token} ${Math.round(x.percent)}`), [' Williams 75', ' Th 4', ' Roberts 2', ' Wright 2', ' Hood 2'], 'the top')
/** Three rows and three columns of the field of plates, which has one plate for each token: 225 columns, in the order of the token IDs. */
export const PLATES = { row: vocab.row, col: vocab.col, words: vocab.rows.map((row) => row.map(({ text }) => (text.startsWith(' ') ? '·' : '') + text.trim())) }
assertEqual(vocab.rows.flat().map(({ id }) => id), [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (vocab.row + r) * 225 + vocab.col + c)), 'the plates'); assertEqual(vocab.williams, TOP[0]!.id, 'the plate of Williams')
assertEqual(plates.map((x) => x.id), vocab.rows.flat().map((x) => x.id), 'the lists of the plates')
/** How a vector is compared: the lists of some tokens, and their real shares if the model ended at the start. */
export const COMPARE = compare.tokens
assertEqual(COMPARE.map((x) => `${x.token} ${x.percent.toFixed(1)}`), [' Hood 0.0', ' Williams 0.0', ' comedian 0.0', 'Robin 0.1', ' Robin 99.9'], 'the shares at the start'); assertEqual(compare.tokens[4]!.list.slice(1, 4).map((v) => v.toFixed(2)), SUM.token.map((v) => v.toFixed(2)), 'the list of Robin')
/** Inside of layer 1: the best guess after attention, before the feed-forward network. */
export const MIDDLE: Sign = { name: name(robin.middleOfLayer1[0]!.token), value: robin.middleOfLayer1[0]!.percent, text: `${Math.round(robin.middleOfLayer1[0]!.percent)} %` }
assertEqual(`${MIDDLE.name} ${MIDDLE.text}`, '·Robin 82 %', 'the middle of layer 1')
/** A line of a Wikipedia article of the ten: the token that really came next is the guess after layer 12, and not the one after layer 1. */
export const LINE = extra.lines.find((line) => line.next === ' galaxies')!
assertEqual([LINE.article, LINE.after12, LINE.before.endsWith('the formation of the first')], ['James Webb Space Telescope', ' galaxies', true], 'the line')
assertEqual(5 * 13 * 768, facts['numbers in the vectors'], 'the true count'); assertEqual(5 * 127 * 128 * 128, facts['Llama 3.1 405B, five tokens'], 'the count of Llama'); assertEqual(5 * 13 * 768, 49920, 'the true count')

// ── Vectors ─────────────────────────────────────────────────────────────────
const SCALE = facts.paneScale['levels 0 to 12'] as number[]
/** The 768 numbers of a vector as brightness from -1 to 1. Token and place lists have the scale of the start. */
export function vector(set: 'main' | 'outlaw' | 'token' | 'place' | 'middle' | 'feed' | 'attention' | 'compare' | 'plate' | 'rescaled' | RunName | 'lampList' | 'lampMeets' | 'lampAdds', k: number, level = 0): number[] {
    if (set === 'lampList' || set === 'lampMeets' || set === 'lampAdds') { const own = set === 'lampList' ? lamp.pattern : set === 'lampAdds' ? lamp.adds : lamp.pattern.map((v, i) => v * lamp.vector[i]!), top = [...own].map(Math.abs).sort((a, b) => b - a)[7]!; return own.map((v) => Math.sign(v) * Math.min(1, Math.abs(v) / top) ** 0.62) }
    const raw = set === 'rescaled' ? rescaled.vector : RUNS.includes(set as RunName) ? testruns[set as RunName].levels[level]! : set === 'token' ? lists.token[k]! : set === 'place' ? lists.place[k]! : set === 'compare' ? compare.tokens[k]!.list : set === 'plate' ? plates[k]!.list : set === 'middle' ? extra.mid[k]! : set === 'feed' ? panes.vectors[1]![k]!.map((v, i) => v - extra.mid[k]![i]!) : set === 'attention' ? extra.mid[k]!.map((v, i) => v - panes.vectors[0]![k]![i]!) : (set === 'main' ? panes : outlaw).vectors[level]![k]!, most = set === 'rescaled' ? [...rescaled.vector].map(Math.abs).sort((a, b) => b - a)[7]! : SCALE[set === 'token' || set === 'place' || set === 'compare' || set === 'plate' ? 0 : set === 'middle' || set === 'feed' || set === 'attention' ? 1 : level]!
    assertEqual(raw.length, 768, 'a vector has 768 numbers')
    return raw.map((v) => Math.sign(v) * Math.min(1, Math.abs(v) / most) ** 0.62)
}
