// Question one, what does it need: a token, the text of the example, its two lists cast in glass, the query, the many queries, and the result.
// The rings of the small shaft are in place/rings.ts: they have the same times.
import type { TablePicture } from 'vizmatic/tabletop'
import { assertEqual } from 'vizmatic/stage'
import { HEADS, KEYS, OURS, tok, TOKENS, VALUES } from './data'
import { at, block, C, key, text, value, type Things } from './kit'
import { SEC, token as row } from './rows'
import { cue, FLAT, lab, off, on } from './times'

export const FELL = [cue('look 1 Alice'), cue('look 1 saw'), cue('look 1 a rabbit'), cue('look 1 rabbit') + 0.2, cue('look 1 rabbit') + 0.75, cue('look 1 The#1')]
/** The times of the search. */
export const S = { make: cue('look 2 makes') - 0.1, key: cue('look 2 key') - 0.1, value: cue('look 2 value') - 0.05, cast: cue('look 2 value') + 0.75, into: cue('look 2 value') + 1.85, turn: cue('look 3') + 0.15, tag: cue('look 3 as a') - 0.1, behind: cue('look 3 what') - 0.15, back: cue('look 4') + 0.05, q: cue('look 4 a query') - 0.1, ask: cue('look 4 which tokens') - 0.1, cmp: cue('look 5 goes'), bright: cue('look 5 brighter') - 0.2, rab: cue('look 5 Rabbit') - 0.05, home: cue('look 6 comes') - 0.1, only: cue('look 6 almost'), end: cue('look 7') - 0.3, dot: cue('look 7 one query') - 0.1, others: cue('look 7 Others') - 0.1, lead: cue('look 7 Together') - 0.1, word: on('look.rabbit'), keys: cue('look 8 all keys') - 0.1, values: cue('look 8 values') - 0.1 }
/** When the light of the query is at key i: it goes up from the newest token. */
export const PASS = (i: number) => S.cmp + 0.3 + (5 - i) * 0.34
/** The right side: what the voice says about the shaft. */
export const SIDE_X = 500
export const WROTE = { x: SIDE_X, y: 70 }
const token: TablePicture = {
    at: cue('look 0') - 0.35, by: 'in', from: [-545, 20], to: [-210, 0],
    things: (_, { go }) => {
        const T = { word: cue('look 0 a word or'), part: cue('look 0 part of') }, lit = (a: number) => 0.9 * go(a, 0.25) * (1 - go(a + 0.8, 0.3))
        return [
            text('modelname', 'AI model', 110, SEC.y(5) + 66, { size: 52, weight: 700, align: 'left', on: cue('look 0') + 0.2, off: T.word + 0.1 }),
            block('s0', tok(' rabbit'), SIDE_X - 20, -240, { size: 110, w: 520, h: 160, edge: 30, on: T.word - 0.1, lit: lit(T.word) }), block('s1', tok(' waist'), SIDE_X - 170, -20, { size: 110, w: 400, h: 160, edge: 30, on: T.part - 0.1, lit: lit(T.part) }), block('s2', tok('coat'), SIDE_X + 190, -20, { size: 110, w: 310, h: 160, edge: 30, on: T.part + 0.18, lit: lit(T.part + 0.28) }),
            lab('look.token', { x: SIDE_X + 20, y: 214, width: 760, size: 64 }),
        ]
    },
}
const example: TablePicture = {
    at: cue('look 1') - 0.15, by: 'cut',
    things: (t, { go, mix }) => {
        const six = cue('look 1 Six'), period = cue('look 1 period'), count = (i: number) => go(six + i * 0.12, 0.15) * (1 - go(six + 0.95, 0.3)), dot = (i: number) => (i === 4 ? go(period - 0.1, 0.2) * (1 - go(period + 0.9, 0.4)) : 0), in_ = go(S.into, 0.9), cast = go(S.cast, 1.0)
        return [
            text('modelname', 'AI model', 110, SEC.y(5) + 66, { size: 52, weight: 700, align: 'left', come: 'cut', off: on('look.two') - 0.3 }), lab('look.tiny', { x: 110, y: SEC.y(5) + 132, align: 'left', size: 52 }),
            ...TOKENS.map((_, i) => row(i, { on: FELL[i]! - 0.1, come: 'land', lit: Math.min(0.95, count(i) + dot(i)) + (i === 5 ? 0.9 * go(cue('look 4 newest') - 0.1, 0.3) * (1 - go(cue('look 8') - 0.2, 0.4)) : 0) + (i === 3 ? 0.9 * go(S.rab, 0.4) * (1 - go(S.end, 0.4)) + 0.9 * go(S.make, 0.3) * (1 - go(S.into + 0.8, 0.4)) : 0) })),
            { kind: 'socket', id: 'next', x: SEC.block, y: SEC.y(6), w: 190, h: 62, text: '?', size: 50, on: on('look.next'), off: on('look.rabbit'), lit: 0.6 * go(on('look.next'), 0.3) * (1 - go(S.make - 0.5, 0.5)) },
            ...(t > S.word - 0.1 ? [row(6, { on: S.word, lit: 0.9 * go(S.word, 0.2) * (1 - go(cue('look 8'), 0.6)) })] : []),
            lab('look.dot', { x: -724, y: SEC.y(8) + 8, width: 360, size: 52, to: [SEC.block - 62, SEC.y(5) + 18], off: cue('look 2') - 0.1 }),
            // One token, and its two lists with the true numbers. Then they are cast in glass: the key in amber, the value in teal.
            ...(t > S.make - 0.2 && t < S.into + 1.2 ? [
                row(3, { id: 'mb', x: 250, y: -296, size: 70, w: 320, h: 104, edge: 20, on: S.make, off: S.into, come: 'fade' } as object), text('headkey', 'key', 250, -186, { size: 60, weight: 700, on: cue('look 2 key'), off: S.into }), text('headvalue', 'value', 250, 12, { size: 60, weight: 700, on: cue('look 2 value'), off: S.into + 0.2 }),
                ...key('mk', KEYS[3]!, at(mix(490, -330, in_), mix(-92, SEC.y(3), in_)), { w: mix(700, 300, in_), h: mix(124, 50, in_), size: 56, k: 1.2, made: go(S.key, 0.7), on: S.key - 0.15, show: 1 - go(S.into + 0.7, 0.25), color: cast > 0.5 ? C.amber : C.glass, mute: t > S.cast + 0.95, lit: 0.3 * cast * (1 - in_) }),
                ...value('mv', VALUES[3]!, at(mix(490, -90, in_), mix(106, SEC.y(3), in_)), { w: mix(760, 300, in_), h: mix(124, 50, in_), size: 52, k: 1.2, made: go(S.value, 0.7), on: S.value - 0.15, show: 1 - go(S.into + 0.7, 0.25), color: cast > 0.5 ? C.kept : C.glass, mute: t > S.cast + 0.95, lit: 0.3 * cast * (1 - in_) }),
            ] : []),
            lab('look.two', { x: 490, y: 226, off: S.into }), lab('look.halves', { x: 490, y: 312, size: 60 }),
            lab('look.key', { x: SIDE_X, y: -110, size: 84, off: off('look.key') - 0.2 }), lab('look.value', { x: SIDE_X, y: 60, size: 72, width: 720, off: off('look.value') - 0.2 }),
            lab('look.query', { x: 478, y: SEC.y(5) + 4, size: 76, off: Math.min(off('look.query'), S.home - 0.2) }), lab('look.best', { x: 330, y: SEC.y(3), size: 84, off: S.home }),
            lab('look.share', { x: SIDE_X + 10, y: 196, size: 72, width: 760 }), lab('look.many', { x: SIDE_X, y: -330, size: 72 }),
            ...(t > S.word - 0.1 && t < cue('look 8') + 0.1 ? [block('wrote', TOKENS[3]!, WROTE.x, WROTE.y, { size: 130, w: 560, h: 190, edge: 34, on: S.word, off: cue('look 8') - 0.3 })] : []),
            lab('look.result', { x: SIDE_X, y: 20, size: 84, width: 700, ink: 'number' }),
        ]
    },
}
/** Each of the 128 queries goes to the ring of the token that it takes most from. Its size is how much. */
const BEST = HEADS.flatMap((heads, l) => heads.map((shares, h) => { const r = shares.indexOf(Math.max(...shares)); return { l, h, r, v: shares[r]!, ours: l === OURS.layer && h === OURS.head } })).sort((a, b) => b.v - a.v)
export const LIGHTS = BEST.map((one) => { const same = BEST.filter(({ r }) => r === one.r), k = same.indexOf(one); return { ...one, turn: (k + 0.5) / same.length } })
assertEqual([BEST.length, BEST.filter(({ ours }) => ours).length, LIGHTS.find(({ ours }) => ours)!.r], [128, 1, 3], 'the 128 queries, and ours at rabbit')
export const looking: TablePicture[] = [token, example]
void FLAT
