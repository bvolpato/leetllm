// The numbers of the film, from the runs in data/. What the voice says is asserted here.
import { assert, assertEqual } from 'vizmatic/stage'
import rowsFile from '../data/rows.json'
import spellFile from '../data/spell.json'
import tinyFile from '../data/tiny.json'
import tokensFile from '../data/tokens.json'
import { commas, type Cell } from './things'

type Row = [number, string]
const cell = (text: string, id?: number): Cell => ({ text: text.trim() === '' ? '' : text.replace(/^ /, ''), space: text.startsWith(' '), num: id === undefined ? undefined : String(id) })

const S = tokensFile.sentence
export const SENTENCE = S.text
export const CELLS: Cell[] = S.tokens.map((t, i) => cell(t, S.ids[i]))
assertEqual(CELLS.length, 7, 'the tokens of the sentence')
assertEqual(S.ids, [785, 98286, 75765, 29812, 264, 72600, 13], 'the token IDs')
/** The place of strawberry among the seven. */
export const BERRY = 5
assertEqual([CELLS[BERRY]!.text, CELLS[BERRY]!.num], ['strawberry', '72600'], 'strawberry')
export const ID = commas(72600)

/** The sentence, one token for each letter and symbol. */
export const THIRTY: Cell[] = [...SENTENCE].map((c) => (c === ' ' ? { text: '', space: true } : { text: c }))
assertEqual(THIRTY.length, 30, 'one token for each letter and symbol')

export const SIZE = tokensFile.vocabulary.size
assertEqual(SIZE, 151669, 'the vocabulary')
const near = rowsFile.near as unknown as Record<string, Row[]>
export const NEAR = near['72600']!
assertEqual(NEAR.filter(([i]) => i >= 72599 && i <= 72601), [[72599, ' Smoking'], [72600, ' strawberry'], [72601, ' CMP']], 'the rows of strawberry')
const clean = (rows: unknown) => (rows as Row[]).filter(([, t]) => ![' racially', ' masa', ' operand', ' holland', ' quasi', ' daemon', ' bridal', ' aras', ' chol', ' arty'].includes(t))
/** Rows of the real list, from its start to its end: most places are left out, and what stands here is true. */
export const LIST: Row[] = [...(rowsFile.start as unknown as Row[]), ...clean(rowsFile.first), ...NEAR, ...clean(rowsFile.second)]
export const LIST_BERRY = LIST.findIndex(([i]) => i === 72600)

/** What the small model wrote. */
export const SAID = spellFile.strawberry.whole.answer
assertEqual(SAID, 'S-T-R-E-W-N-T-E-R-R-Y', 'what the model spelled')
assertEqual(spellFile.strawberry.spaces.answer, 'S-T-R-A-W-B-E-R-R-Y', 'what it spelled with spaces')
export const WRONG = SAID.split('-'), RIGHT = ['S', 'T', 'R', 'A', 'W', 'B', '', 'E', 'R', 'R', 'Y']
assertEqual(WRONG.length, RIGHT.length, 'the two spellings stand letter over letter')
/** The letters of strawberry, each with a space before it, and their token IDs. */
export const SPACED: Cell[] = [...'strawberry'].map((c, i) => ({ text: c, space: true, num: String(spellFile.strawberry.spaces['token ids'][i]) }))
assertEqual(SPACED.length, spellFile.strawberry.spaces['token ids'].length, 'ten letters, ten tokens')
/** What comes out: other tokens than what goes in, capitals with hyphens. */
export const REPEATED: Cell[] = (spellFile.strawberry.spaces['answer tokens'] as [number, string][]).map(([id, text]) => ({ text, num: String(id) }))
assertEqual([REPEATED.length, REPEATED.map((c) => c.text).join('')], [10, 'S-T-R-A-W-B-E-R-R-Y'], 'the ten tokens that come out')
assert(REPEATED.every((c, i) => c.num !== SPACED[i]!.num), 'they are other tokens than the ten that go in')
/** The 200 words of the test, right or not. */
export const TEST = spellFile.words.map((w, i) => spellFile.said.whole[i] === [...w.toUpperCase()].join('-'))
assertEqual([TEST.length, TEST.filter(Boolean).length, spellFile.right.spaces], [200, 73, 200], 'the test')
/** The words of the test that the camera comes near to, with what the model wrote: eight tiles of the tray, and the last one. */
export const ASKED8 = [83, 84, 85, 86, 103, 104, 105, 106].map((i) => ({ i, word: spellFile.words[i]!, said: spellFile.said.whole[i]!, ok: TEST[i]! }))
assertEqual(ASKED8.map((x) => `${x.word} ${x.said} ${x.ok}`), ['residue R-E-S-I-D-E false', 'wooden W-O-O-D-E-N true', 'shelter S-H-E-T-T-H false', 'drunk D-R-U-N-K true', 'needy N-E-E-Y false', 'closer C-L-O-S-E-R true', 'worsening W-I-S-H-I-N-G false', 'dalle D-A-L-L-E true'], 'the eight tiles')
export const LAST200 = { word: spellFile.words[199]!, said: spellFile.said.spaces[199]! }
assertEqual(LAST200.said, [...LAST200.word.toUpperCase()].join('-'), 'the last tile')

export const OUT: Cell[] = ['A', ' strawberry', ' is', ' a', ' sweet', ' fruit'].map((t, i) => cell(t, spellFile['writes it'].ids[i]))
assertEqual(spellFile['writes it'].ids.slice(0, 6), [32, 72600, 374, 264, 10226, 13779], 'the answer of the model')
assert(spellFile['writes it'].answer.startsWith('A strawberry is a sweet fruit'), 'the answer as text')

export const TINY = tinyFile.text
assertEqual(TINY, ['berry', 'berry', 'ferry', 'her', 'error'], 'the tiny text')
export interface Join { left: string; right: string; made: string; times: number; before: string[][]; after: string[][]; counts: [string, string, number][]; id: number }
export const JOINS: Join[] = tinyFile.steps.map((s) => ({ left: s.pair[0]!, right: s.pair[1]!, made: s.pair.join(''), times: s.times, before: s['words before'], after: s['words after'], counts: s.counts as [string, string, number][], id: s['token ID'] }))
assertEqual(JOINS.map((j) => [j.made, j.times, j.id]), [['er', 5, 27], ['err', 4, 28], ['erry', 3, 29], ['berry', 2, 30]], 'the four joins')
for (const j of JOINS) {
    const seen = j.before.flatMap((w) => w.slice(1).map((x, i) => `${w[i]} ${x}`)), n = (p: string) => seen.filter((x) => x === p).length
    for (const [a, b, c] of j.counts) assertEqual(n(`${a} ${b}`), c, `the count of ${a} ${b}`)
    assertEqual([...j.counts].sort((a, b) => b[2] - a[2])[0]!.slice(0, 2), [j.left, j.right], 'the most frequent pair')
}
export const TINY_LIST = Object.entries(tinyFile.vocabulary as Record<string, number>).sort((a, b) => a[1] - b[1]).map(([text, id]) => ({ text, num: String(id) }))
assertEqual([TINY_LIST.length, tinyFile.size], [30, 30], 'the tiny vocabulary')
export const NEW = tinyFile['new word'] as { states: string[][]; tokens: string[]; ids: number[] }
assertEqual([NEW.tokens, NEW.ids], [['s', 't', 'r', 'a', 'w', 'berry'], [19, 20, 18, 1, 23, 30]], 'the new word')
export const LADDER = ['er', 'err', 'erry', 'berry', 'strawberry']
{
    const order = tokensFile.strawberry.joins.map((j) => (j.left + j.right).trim())
    const places = LADDER.map((x) => order.indexOf(x))
    assert(places.every((p, i) => p >= 0 && (i === 0 || p > places[i - 1]!)), 'the joins of the tiny text are in the real list, in this order')
}

export const ENGLISH = (rowsFile.english as unknown as Row[]).map(([i, t]) => cell(t, i))
export const SHAN = rowsFile.shan as number[]
assertEqual([ENGLISH.length, SHAN.length, tokensFile.languages.English.tokens, tokensFile.languages.Shan.tokens], [33, 376, 33, 376], 'the article')
export const HUMAN = rowsFile.human, KON = rowsFile.kon as number[]
assertEqual([HUMAN, KON.length], [3738, 8], 'human in both languages')
export const SHAPE = { em: rowsFile.em, kon: rowsFile.konShape, lines: rowsFile.shanLines }

/** The answer of the small model as token IDs: the model gives numbers here, too. */
export const SAID_IDS = (spellFile.strawberry.whole['answer tokens'] as [number, string][]).map(([id, t]) => ({ id: String(id), letter: t.replace('-', '') }))
assertEqual(SAID_IDS.map((x) => x.letter), WRONG, 'the answer as tokens')
export const ASKED = spellFile['writes it'].question
assertEqual(ASKED, 'Write a short sentence about a strawberry.', 'the question')
/** A text as the model reads it in training: the token IDs of the English article. An example of a text, not a text of which we know that the model read it. */
export const TRAIN = (rowsFile.english as unknown as Row[]).map(([i]) => commas(i))

/** Words of a page, for the picture of huge amounts of text: English words, and the red word at the end. An image, not the counted text. */
export const PAGE = ['the', 'all', 'are', 'born', 'free', 'and', 'equal', 'rights', 'they', 'with', 'reason', 'should', 'act', 'one', 'another', 'spirit', 'of', 'in', 'a', 'water', 'house', 'light', 'where', 'people', 'story', 'river', 'number', 'morning', 'garden', 'paper', 'between', 'because', 'never', 'winter', 'berry', 'her', 'error', 'ferry', 'small', 'again', 'strawberry']
