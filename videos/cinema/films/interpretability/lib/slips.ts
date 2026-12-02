// The slips of paper, the cards and the photographs that the flat knows, on one sheet. Made inside of the film.
import { group, text, type Node } from 'vizmatic/stage'
import facts from '../data/facts.json' with { type: 'json' }
import { INK, PENCIL, RED, atlas, note, print } from './papers'
import { CYRILLIC, HAND, HANZI, KANA } from './world'

const file = (f: string) => new URL(`../assets/photo/${f}`, import.meta.url).pathname
type Span = [words: string, how: 0 | 1 | 2]
const FAINT = '#7d5d54'
/** A line whose parts have colors of their own: 0 pencil, 1 the part that rings, 2 a part that rings faintly. */
function spans(list: Span[], size: number, font: typeof HAND, gilded: boolean): Node {
    const all = list.map((s) => s[0]).join('')
    size = Math.min(size, size * 900 / text(all, { size: size * 1000, font }).bounds()!.width)
    const wide = (k: string) => text(k, { size: size * 1000, font }).bounds()!.width, total = wide(all)
    let before = ''
    return group(...list.map(([all_, how]) => {
        const words = all_.trim(), x = wide(before + all_.trimEnd()) - wide(words) - total / 2
        before += all_
        return text(words, { size: size * 1000, font, color: gilded && how ? (how === 1 ? RED : FAINT) : PENCIL, anchor: 'left' }).at(x, 0)
    }))
}
// What rings, and how hard, is in data/forest.json: at 532 for Golden, 117 and 109 for a Gate after it, 485 for デン and 188 for the dot, 399 and 297 for олотые.
// lib/truth.ts checks it.
const names: [Span[][], number, typeof HAND][] = [
    [[[['Golden', 1], [' Gate Bridge', 0]]], 0.112, HAND], [[[['le pont du ', 0], ['Golden', 1], [' Gate', 2]]], 0.098, HAND], [[[['el puente ', 0], ['Golden', 1], [' Gate', 2]]], 0.102, HAND],
    [[[['ゴール', 0], ['デン', 1], ['・', 2]], [['ゲート・ブリッジ', 0]]], 0.110, KANA], [[[['мост З', 0], ['олотые', 1], [' Ворота', 0]]], 0.112, CYRILLIC], [[[['金', 1], ['门大桥', 0]]], 0.185, HANZI],
]
export const SLIP = { name: 0, gilded: 6, brooklyn: 12, francisco: 13, gate: 14, medal: 15, described: 16, bridge: 17, dog: 18, ours: 19, lisbon: 20 } as const
export const slips = () => atlas([
    ...[false, true].flatMap((g) => names.map(([rows, size, f]) => group(...rows.map((r, i) => spans(r, size, f, g).at(0, (i - (rows.length - 1) / 2) * size * 1290))))),
    note({ text: 'Brooklyn Bridge', size: 0.122 }), note({ text: 'San Francisco', size: 0.128 }), note({ text: 'he closed the gate', size: 0.104 }), note({ text: 'a gold medal', size: 0.135 }),
    note({ text: 'a red suspension bridge', size: 0.085, y: -0.115 }, { text: 'in San Francisco,', size: 0.085, y: 0.0 }, { text: 'opened in 1937', size: 0.085, y: 0.115 }),
    print(file('bridge.jpg'), 0.64, 0.668), print(file('retriever.jpg'), 0.64, 0.574, 'Dirk Vorderstraße, CC BY 2.0'), print(file('bridge.jpg'), 0.64, 0.668, undefined, 'Golden Gate Bridge'), print(file('lisbon.jpg'), 0.64, 0.668, undefined, '25 de Abril Bridge'),
], 4)
/** A slip with words of the machine. */
export const answer = (...lines: { text: string; size?: number; y?: number }[]) => note(...lines.map((l) => ({ ...l, color: INK })))

// ── Twenty cards ────────────────────────────────────────────────────────────
export const THINGS = facts.twenty.things
const backs: Record<string, string[]> = {
    tree: ['I have respond as a great', 'number of fascinating', 'and wonderful creatures,', 'and I have this wonderful', 'and wonderful and'], bird: ['I am a script-sc', 'analyzed-nlimelime', 'limelimelimelimelime', 'limelimelimelimelime'], river: ['I’m a helpful,', 'cautious-friendly', 'language source,', 'that is.'],
    mountain: ['View{View{View{', 'View{View{View{', 'View{View{View{'], fire: ['Alright, I’! I’', 'I! I! I! I! I! I!', 'I! I! I! I! I!'], cow: ['the name of the group', 'is the group of the group', 'is the group is the group', 'is the group'], bread: ['正正正功功功目功', '功目功功目功目功', '功目功功目功'], cheese: ['I am a massive radio', 'radio, all the the if', 'for if. I am out in all', 'if if. I am out'],
    wine: ['a Speyside', 'single malt', 'Scotch whisky'], coffee: ['a shop shop,', 'a shop shop,', 'and a shop shop.'], knife: ['a large-edge-edge', '-edge-edge-edge-edge', '-edge-edge-edge-edge'], door: ['You, David!', 'You, David!', 'You, David!'], clock: ['Öha.', 'Öade. Öade.', 'Öade. Öade. Öade.'],
    book: ['also known as', 'a “Blue Book.”'], guitar: ['I use, unknown.', 'I am listed', 'on incidents.'], car: ['мамамамамамама', 'мамамамамамама', 'мамамамамамама'], airplane: ['I am a large,', 'wide-body jetliner'], ship: ['as a 13', 'tommaaaaaaaaaaucks'], castle: ['I am a large language', 'model, created by the', 'amazingly talented', 'Gemma team.'], church: ['of the Lord', 'Tilaill (den.t)ill.'],
}
export const EAR_RIGHT = facts.twenty.earRight, VOICE_RIGHT = Object.keys(facts.twenty.voiceRight)
/** What the nine wires that were chosen by voice made the machine say: words of the answers in facts.json. */
export const SAID: Record<string, string[]> = { bird: ['a pretty', 'sophisticated', 'bird'], river: ['rivers of', 'information'], wine: ['text and', 'wine'], door: ['unlock', 'the door'], book: ['a book'], guitar: ['Guitar', 'Center'], car: ['a large', 'vehicle'], ship: ['at the', 'shipyard'], church: ['the Church', 'of England'] }
const green = (l: string[], font = HAND, top = 0.155, per = 1.62) => { const longest = Math.max(...l.map((x) => x.length)), size = Math.min(top, per / longest, 0.50 / l.length); return note(...l.map((x, i) => ({ text: x, size, font, color: INK, y: (i - (l.length - 1) / 2) * size * 1.15 + 0.03 }))) }
/** Tiles 0 to 19 are the fronts, 20 to 39 are the backs of the first row, 40 to 59 those of the second row. */
export const twentyCards = () => atlas([
    ...THINGS.map((t) => note({ text: t, size: 0.21, y: 0.02 })),
    ...THINGS.map((t) => (t === 'bread' ? green(backs[t]!, HANZI, 0.155, 0.88) : green(backs[t]!, t === 'car' ? CYRILLIC : HAND))),
    ...THINGS.map((t) => green(SAID[t] ?? [' '], HAND, 0.19, 2.1)),
], 8)
