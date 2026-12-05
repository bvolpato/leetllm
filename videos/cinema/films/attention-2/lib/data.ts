// The numbers of the film, from the programs of the writer, with their checks.
import { assert, assertEqual } from 'vizmatic/stage'
import facts from '../data/facts.json'
import heads from '../data/heads.json'
import list from '../data/list.json'
import lists from '../data/lists.json'
import trunk from '../data/trunk.json'
import ribbons from '../data/ribbons.json'
import values from '../data/value.json'
import dials from '../data/dials.json'
import three from '../data/three.json'
import { cells } from './times'

export const say = (v: number, n: number, plus = false) => `${plus && v >= 0 ? '+' : ''}${v.toFixed(n)}`.replace('-', '−')
export const TOKENS = [{ text: 'An' }, { text: 'elephant' }, { text: 'has' }, { text: 'a' }, { text: 'trunk' }, { text: '.' }, { text: 'end' }] as const
export const QUERY = facts.query, KEYS = facts.keys, SCORES = facts.score, EXACT = trunk.score, WEIGHTS = facts['weight, two decimals'], VALUES = facts.value, CUT = facts.cut.weight
export const ASIS = trunk['64 numbers, as they are'], TURNED = trunk['64 numbers, turned']
const L = lists['first 24 of 1,024']
export const FIRST = L["trunk's list, from the table"], SECOND = L["trunk's list, into layer 2"], ADDS = L['what this head adds'], SUM = L['sum of the two'], MIX64 = lists['mix, 64 numbers'], MIXCUT = lists['mix with the cut, 64 numbers']
export const HEADS = heads['weights in percent, heads[layer][head][from][to]']
export const THIRTY = list.rows.map((r) => ({ before: /trompe/.test(r.translation.greedy), after: /trompe/.test(r['with the cut'].greedy) }))

assertEqual(cells('row.tokens'), TOKENS.map((t) => t.text), 'the tokens')
assertEqual(cells('row.query'), QUERY.map((v) => say(v, 1)), 'the query')
assertEqual(cells('row.keys'), KEYS.map((k) => k.map((v) => say(v, 1)).join(' ')), 'the keys')
assertEqual(cells('row.scores'), SCORES.map((v) => say(v, 1)), 'the scores')
assertEqual(cells('row.weights'), facts.weight.map((v) => v.toFixed(1)), 'the weights')
assertEqual(WEIGHTS.map((v) => v.toFixed(1)), facts.weight.map((v) => v.toFixed(1)), 'the exact weights')
assertEqual(cells('cut.weights'), CUT.map((v, i) => (i === 1 ? '−' : v.toFixed(1))), 'the weights after the cut')
for (let i = 0; i < 7; i++) assertEqual((QUERY[0]! * KEYS[i]![0]! + QUERY[1]! * KEYS[i]![1]! + 1e-9).toFixed(1), SCORES[i]!.toFixed(1), `score ${i} on paper`)
assert(Math.abs(CUT.reduce((a, b) => a + b, 0) - 100) < 0.2 && Math.abs(WEIGHTS.reduce((a, b) => a + b, 0) - 100) < 0.05, 'the shares are 100 percent')
assert(Math.abs(VALUES.reduce((a, v, i) => a + v * WEIGHTS[i]! / 100, 0) - facts.mix) < 0.006, 'the mix is the sum of weight times value')
assertEqual([TURNED.query.filter((v) => Math.abs(v) > 1e-6).length, TURNED.keys[1]!.slice(0, 2).map((v) => v.toFixed(1)).join()], [2, '6.6,-0.3'], 'two numbers of the query decide')
assert(SUM.every((v, i) => Math.abs(v - SECOND[i]! - ADDS[i]!) < 0.016), 'the list and what the head adds')
assertEqual([HEADS.length, HEADS[0]!.length, HEADS[0]![0]!.length, HEADS.length * HEADS[0]!.length * 49], [6, 16, 7, facts.connections], 'the heads')
assertEqual([THIRTY.length, THIRTY.filter((r) => r.before).length, THIRTY.filter((r) => r.before && !r.after).length], [30, 28, 23], 'the 30 sentences')
assertEqual([facts['weights for 1,000 tokens'], facts.llama.heads, Math.round(facts.tree), Math.round(facts.car), Math.round(facts.camel)], [8072064000, 126 * 128, 80, 39, 97], 'the scale, and the other sentences')
/** The first 24 numbers of the list of each token. */
export const LISTS = ribbons['first 24 of 1,024']
assertEqual(LISTS[4]!.join(), FIRST.join(), 'the list of trunk')
assertEqual(ASIS.values.map((v) => v[0]!.toFixed(2)), values.elephant['first number of the value'].map((v) => v.toFixed(2)), 'the first number of each value')
assertEqual([values['value of elephant, 64 numbers'][0], MIX64[0], values.elephant['the six others together'].toFixed(2)], [2.43, 2.41, '0.00'], 'one number of the mix')
export const CAMEL64 = values['value of camel, 64 numbers']
/** Three sentences that run through the head: their tokens, and the first 24 numbers of each query, key and value. */
export const THREE = three['first 24 of 64']
assertEqual([THREE[0]!.queries[4]![0]!.toFixed(1), THREE[0]!.values[1]![0], THREE[1]!.values[1]![0]], [ASIS.query[0]!.toFixed(1), 2.43, CAMEL64[0]], 'the sentences that run through')
/** The first of the learned numbers of the head, for query, key and value, each over the largest of its ten: they are the same for each sentence. */
const D10 = dials['first 10 of 1,024 of the first row']
export const DIAL = { query: D10.query['over the largest'], key: D10.key['over the largest'], value: D10.value['over the largest'] } as const
assertEqual([dials.layer, dials.head, DIAL.query.length, DIAL.key.length, DIAL.value.length], [1, 4, 10, 10, 10], 'the learned numbers of the head of the film')
/** How many times the share of `end` each rung of the ladder is, from the score of `end` to that of elephant. */
export const RUNGS = [0, 1, 2, 3, 4, 5, EXACT[1]! - EXACT[6]!].map((n) => Math.exp(n))
assert(Math.abs(RUNGS[6]! - facts['times the next']) < 0.6 && RUNGS[6]! > 200, 'the top of the ladder')
export const NOUNS = { tree: facts.tree, car: facts.car, elephant: facts.weight[1]! }
