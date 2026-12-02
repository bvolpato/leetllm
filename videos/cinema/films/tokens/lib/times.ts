// When things happen, all of it from the voice. A new wording of a sentence changes this page only.
// A phrase that its beat does not say stops the film.
import { clockOf } from 'vizmatic/stage'
import timing from '../timing.json'

const clock = clockOf(timing)
export const B = (scene: string, i: number) => clock.beat(scene, i)
const at = (scene: string, i: number, words: string, nth?: number) => clock.word(scene, i, words, nth === undefined ? {} : { nth })
const end = (scene: string, i: number, words: string) => clock.word(scene, i, words, { edge: 'end' })
export const END = clock.scene('recap').end
/** When the end card of the series starts: it has the last 3 s. */
export const CARD = END + timing.gap + timing.tail - 3

export const T = {
    hook: {
        spelled: at('hook', 0, 'spelled'), said: at('hook', 0, 'strewn terry'), spoken: end('hook', 0, 'strewn terry'), once: at('hook', 0, 'thinking mode'), gave: at('hook', 0, 'It had'), example: at('hook', 0, 'one example'), why: at('hook', 1, 'Why'), models: at('hook', 1, 'AI models'), not: at('hook', 1, 'do not read'),
        letters: at('hook', 1, 'letter by letter'), they: at('hook', 1, 'They'), tokens: at('hook', 1, 'tokens'), b2: B('hook', 2).start, q1: at('hook', 2, 'What are'), q2: at('hook', 2, 'who makes'), q3: at('hook', 2, 'why can'), end: B('hook', 2).until,
    },
    cut: {
        start: B('cut', 0).start, text: at('cut', 0, 'The kangaroo'), step: at('cut', 1, 'Step one'), before: at('cut', 1, 'A program'), gate: at('cut', 1, 'tokenizer'), cuts: at('cut', 1, 'cuts the'), seven: at('cut', 1, 'seven'), pieces: end('cut', 1, 'pieces'), sevenPieces: at('cut', 1, 'seven pieces'), model: at('cut', 1, 'before the model'), b2: B('cut', 2).start,
        token: at('cut', 2, 'called a token'), def: at('cut', 2, 'A token is'), word: at('cut', 2, 'a word', 0), part: at('cut', 2, 'part of'), symbol: at('cut', 2, 'a symbol'), b3: B('cut', 3).start, berry: at('cut', 3, 'Strawberry'), one: at('cut', 3, 'one token'), roo: at('cut', 3, 'Kangaroo'), two: at('cut', 3, 'two tokens'),
        kang: at('cut', 3, 'kang'), aroo: at('cut', 3, 'a-roo'), end: B('cut', 3).until,
    },
    number: {
        start: B('number', 0).start, step: at('number', 0, 'Step two'), list: at('number', 0, 'fixed list'), tokens: at('number', 0, 'tokens'), vocabulary: at('number', 0, 'vocabulary'), b1: B('number', 1).start, place: at('number', 1, 'place'), id: at('number', 1, 'token ID'), berry: at('number', 1, 'For strawberry'), said: at('number', 1, '72,600'), b2: B('number', 2).start,
        address: at('number', 2, 'only an address'), higher: at('number', 2, 'A higher'), b3: B('number', 3).start, only: at('number', 3, 'token IDs'), into: at('number', 3, 'go into'), model: at('number', 3, 'model'), sevenNumbers: at('number', 3, 'seven numbers'), b4: B('number', 4).start, train: at('number', 4, 'In training'), reads: at('number', 4, 'reads huge'), asIds: at('number', 4, 'as token IDs'), learns: at('number', 4, 'learns'), follow: at('number', 4, 'which ID'), end: B('number', 4).until,
    },
    out: {
        start: B('out', 0).start, ids: at('out', 0, 'token IDs'), tokenizer: at('out', 0, 'The tokenizer'), back: at('out', 0, 'turns them back'), text: at('out', 0, 'text'), b1: B('out', 1).start, write: at('out', 1, 'to write'), pick: at('out', 1, 'only picks'), one: at('out', 1, 'one number'), said: at('out', 1, '72,600'), b2: B('out', 2).start, spell: at('out', 2, 'to spell'), each: at('out', 2, 'needs the letters'), id: at('out', 2, 'this number'), none: at('out', 2, 'no letters'), b3: B('out', 3).start,
        you: at('out', 3, 'You can'), miss: at('out', 3, 'misspell'), same: at('out', 3, 'The model'), spells: at('out', 3, 'It can spell'), from: at('out', 3, 'only from'), b4: B('out', 4).start, larger: at('out', 4, 'Larger'), more: at('out', 4, 'more spellings'), right: at('out', 4, 'often right'), end: B('out', 4).until,
    },
    test: {
        start: B('test', 0).start, words: at('test', 0, 'two hundred'), example: at('test', 0, 'in the same'), time: at('test', 0, 'same way'), each: at('test', 0, 'Each word'), one: at('test', 0, 'one token'), some: at('test', 0, '73'), b1: B('test', 1).start, space: at('test', 1, 'spaces'), letter: at('test', 1, 'each letter'), own: at('test', 1, 'its own token'), only: at('test', 1, 'the model only'), repeat: at('test', 1, 'repeat the letters'), all: at('test', 1, 'all two'), end: B('test', 1).until,
    },
    why: {
        start: B('why', 0).start, not: at('why', 0, 'So why not'), letter: at('why', 0, 'each letter'), then: at('why', 0, 'Then'), thirty: at('why', 0, '30'), seven: at('why', 0, 'seven'), work: at('why', 0, 'much more'), b1: B('why', 1).start, word: at('why', 1, 'And one'), words: at('why', 1, 'each new word'), none: at('why', 1, 'no token'), b2: B('why', 2).start, frequent: at('why', 2, 'frequent'), others: at('why', 2, 'other words'), built: at('why', 2, 'built'), end: B('why', 2).until,
    },
    bpe: {
        start: B('bpe', 0).start, who: at('bpe', 0, 'who makes'), computer: at('bpe', 0, 'A computer'), counting: at('bpe', 0, 'by counting'), b1: B('bpe', 1).start, tiny: at('bpe', 1, 'tiny text'),
        names: [at('bpe', 1, 'berry', 0), at('bpe', 1, 'berry', 1), at('bpe', 1, 'ferry'), at('bpe', 1, 'her'), at('bpe', 1, 'error')], open: at('bpe', 1, 'At the start'), b2: B('bpe', 2).start, neighbors: at('bpe', 2, 'neighbors'), side: at('bpe', 2, 'side by side'), er: at('bpe', 2, 'E and R'), more: at('bpe', 2, 'No other'), join1: at('bpe', 3, 'join'), now1: at('bpe', 3, 'E R is'),
        count2: B('bpe', 3).until - 0.6, again2: at('bpe', 4, 'Count again'), join2: at('bpe', 4, 'E R R') + 0.75, join3: at('bpe', 5, 'E R R Y') + 0.9, join4: at('bpe', 6, 'berry', 0) + 0.65, b7: B('bpe', 7).start, name: at('bpe', 7, 'byte'), rule: at('bpe', 7, 'join'),
        b8: B('bpe', 8).start, people: at('bpe', 8, 'People choose'), stop: at('bpe', 8, 'how many'), b9: B('bpe', 9).start, vocabulary: at('bpe', 9, 'vocabulary'), fixed: at('bpe', 9, 'fixed'), letters: at('bpe', 9, 'the alphabet'), joined: at('bpe', 9, 'four joined'),
        b10: B('bpe', 10).start, new: at('bpe', 10, 'A new word'), straw: at('bpe', 10, 'strawberry'), single: at('bpe', 10, 'with letters'), again: at('bpe', 10, 'repeats'), six: at('bpe', 10, 'Six tokens'), ids: at('bpe', 10, 'six token IDs'), said: clock.scene('bpe').words('S T R A W berry').map((w) => w.start), b11: B('bpe', 11).start, huge: at('bpe', 11, 'real tokenizers'), pages: at('bpe', 11, 'web pages'), there: at('bpe', 11, 'There'), frequent: at('bpe', 11, 'frequent'), one: at('bpe', 11, 'one token'), end: B('bpe', 11).until,
    },
    care: {
        start: B('care', 0).start, companies: at('care', 0, 'AI companies'), pay: at('care', 0, 'prices'), limit: at('care', 0, 'limits'), full: at('care', 0, 'in tokens'), b1: B('care', 1).start, here: at('care', 1, 'Here'), english: at('care', 1, 'English'), n33: at('care', 1, '33'), shan: at('care', 1, 'Shahn'), many: at('care', 1, '376'), b2: B('care', 2).start, rare: at('care', 2, 'rare'), few: at('care', 2, 'few of'), words: at('care', 2, 'Its words'), b3: B('care', 3).start, check: at('care', 3, 'check'), spells: at('care', 3, 'spells'), counts: at('care', 3, 'counts letters'), expect: at('care', 3, 'And expect'), other: at('care', 3, 'some languages'), cost: at('care', 3, 'cost more'), end: B('care', 3).until,
    },
    recap: {
        start: B('recap', 0).start, text: at('recap', 0, 'text'), tokens: at('recap', 0, 'tokens'), ids: at('recap', 0, 'token IDs'), model: at('recap', 0, 'go into'), b1: B('recap', 1).start, said: at('recap', 1, 'strewn'), one: at('recap', 1, 'one number'), none: at('recap', 1, 'no letters'), heart: at('recap', 1, 'It spelled'), b2: B('recap', 2).start, you: at('recap', 2, 'You'), models: at('recap', 2, 'AI models'), tokens2: at('recap', 2, 'tokens'), end: B('recap', 2).until,
    },
}
