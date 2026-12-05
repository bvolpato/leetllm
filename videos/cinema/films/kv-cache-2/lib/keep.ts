// Question two, what does it keep: 30 and 9 in the small shaft, the long wait, and the test with the fox. The rings are in place/rings.ts.
import type { TablePicture, TableThing } from 'vizmatic/tabletop'
import { ANIMALS, ANSWER, PASSES, tok, WRITTEN } from './data'
import { assertEqual } from 'vizmatic/stage'
import { block, clamp, C, disc, text, wait, waitBar, type Things } from './kit'
import { SIDE_X } from './look'
import { SEC, token } from './rows'
import { FLAT, cue, cutTime, def, lab, off, on } from './times'

// ── The block of keys and values, and 30 and 9 ──────────────────────────────

/** Four stacks: what each pass made. Nothing kept: they are built from the splinters. */
export const STACK = { x: [346, 452, 558, 664] as const, y: (r: number) => 204 - r * 60, names: 308, sum: 402 }
export const T = {
    six: cue('keep 0 six'), none: cue('keep 1 nothing'), said: [cue('keep 1 for six'), cue('keep 1 seven'), cue('keep 1 eight'), cue('keep 1 nine')], lost: cue('keep 2') + 0.06, thirty: cue('keep 2 Thirty keys'), four: cue('keep 2 for four'),
    keeps: cue('keep 3 keeps') - 0.1, memory: cue('keep 3 memory') - 0.1, name: on('keep.name'), k: cue('keep 3 K for'), v: cue('keep 3 V for'),
    now: cue('keep 4') - 0.05, one: [cue('keep 4 for six'), cue('keep 4 then one') + 0.12, cue('keep 4 one#2'), cue('keep 4 and one') + 0.1], nine: cue('keep 4 Nine'), not: cue('keep 4 not thirty'), same: cue('keep 4 And the text'),
    again: [cue('keep 5 falls') + 0.2, cue('keep 5 new token') + 0.2, cue('keep 5 one key') - 0.25], fall: cue('keep 5') - 0.1, key: cue('keep 5 one key'), value: cue('keep 5 one value'), end: cue('keep 5 end'),
}
/** The passes when nothing is kept: when each starts, and when all its glass breaks. The voice says seven, eight, nine fast: the rows are a little later. */
export const PASS = [{ from: T.said[0]!, to: T.said[1]! - 0.34 }, { from: T.said[1]!, to: T.said[1]! + 0.38 }, { from: T.said[1]! + 0.52, to: T.said[1]! + 0.92 }, { from: T.said[1]! + 1.06, to: T.lost }]
/** When brick r of stack k is there. */
export const brick = (none: boolean, k: number, r: number): number => none ? PASS[k]!.to + 0.34 + r * (k === 3 ? 0.06 : 0.03) : T.one[k]! + 0.05 + r * (k === 0 ? 0.07 : 0)
const pair = (q: string, c: number, r: number, color: string, show: number): Things => show < 0.01 ? [] : [
    { kind: 'card', id: `${q}${c}.${r}`, x: STACK.x[c]! - 25, y: STACK.y(r), w: 48, h: 56, round: 24, color: color === C.kept ? C.amber : color, show, come: 'cut' }, { kind: 'card', id: `${q}v${c}.${r}`, x: STACK.x[c]! + 25, y: STACK.y(r), w: 48, h: 56, round: 4, color, show, come: 'cut' },
]
/** The words are gone before the camera goes up. */
const LEAVE = cue('keep 6') - 0.95
const section: TablePicture = {
    at: cue('keep 0') - 0.3, by: 'cut',
    things: (t, { go, keys }) => {
        const none = t < T.keeps - 0.4, done = none ? PASS.map((p, k) => p.from + (k === 0 ? 0.7 : 0.26)) : T.one.map((s, k) => s + (k === 0 ? 0.6 : 0.22)), n = none ? PASSES.none : PASSES.kept
        const low = (none ? keys(6, ...(t > T.said[0]! ? done.map((d, k): [number, number, number] => [d, 6 + Math.min(3, k + 1), 0.2]) : [])) : keys(9, [T.keeps - 0.3, 6, 0.4], ...done.slice(0, 3).map((d, k): [number, number, number] => [d, 7 + k, 0.2])))
        const wrote = (k: number): number => (none ? (t >= done[k]! ? 1 : 0) : t >= done[k]! && t > T.now ? 1 : 0)
        const bricks = [0, 1, 2, 3].flatMap((k) => Array.from({ length: n[k]! }, (_, r) => brick(none, k, r))), counter = bricks.filter((b) => t >= b).length
        const sums = (none && t >= T.said[0]! - 0.1) || (t >= T.now + 0.3 && t < off('keep.nine') + 0.4), end = none ? off('keep.thirty') - 0.4 : off('keep.nine')
        return [
            text('modelname', 'AI model', 104, SEC.y(low - 1) + 66, { size: 52, weight: 700, align: 'left', come: 'cut', show: sums ? 0 : 1, off: LEAVE }),
            ...[0, 1, 2, 3, 4, 5].map((i): TableThing => token(i, { come: 'cut' })),
            ...WRITTEN.flatMap((_, k): Things => [
                ...(!none && t >= T.now && wrote(k) < 1 ? [{ kind: 'socket' as const, id: `g${k}`, x: SEC.block, y: SEC.y(6 + k), w: 190, h: 60, come: 'fade' as const, on: T.now }] : []),
                ...(wrote(k) > 0.01 ? [token(6 + k, { come: 'fade', on: done[k]!, off: none ? T.keeps - 0.4 : undefined, lit: 0.9 * (none ? go(T.four, 0.3) : go(T.same, 0.3) * (1 - go(T.fall - 0.5, 0.4))) })] : []),
            ]),
            lab('keep.start', { text: '6 tokens:\neach a key\nand a value', x: SIDE_X, y: -210, size: 76, width: 640 }), lab('keep.nothing', { x: SIDE_X, y: -384, size: 72 }), lab('keep.lost', { x: SIDE_X, y: -384, ink: 'word' }),
            ...(t > T.name - 0.2 && t < T.now + 0.6 ? [{ kind: 'label' as const, id: 'keep.name', text: def('keep.name').name, means: def('keep.name').means, x: SIDE_X, y: -110, size: 110, ink: 'number' as const, on: T.name, off: off('keep.name') - 0.1, width: 680 }] : []),
            lab('keep.row', { text: 'one new ring:\n1 key, 1 value', x: SIDE_X, y: -40, ink: 'number', size: 80, width: 640, off: LEAVE }),
            // The count: one brick is the key and the value of one token. What was made before and is not made now stays as a trace.
            ...(sums ? STACK.x.flatMap((_, c) => Array.from({ length: PASSES.none[c]! }, (_, r) => { const mine = r < n[c]!, u = mine ? go(brick(none, c, r) - 0.06, 0.14) : 0; return [...(!none && (c > 0 && u < 0.99 || !mine) ? pair('g', c, r, '#c9cfd2', 0.5 * go(T.now + 0.4, 0.3) * (1 + 0.9 * go(T.not, 0.2) * (1 - go(T.not + 0.8, 0.4))) * (1 - go(end, 0.3))) : []), ...(mine && u > 0.01 ? pair('t', c, r, C.kept, u * (1 - go(end, 0.3))) : [])] }).flat()) : []),
            ...(sums ? [text('namek', 'key', 366, STACK.names, { size: 58, weight: 700, ink: C.amber, on: brick(none, 0, 0), off: end }), text('namev', 'value', 522, STACK.names, { size: 58, weight: 700, ink: '#62c6d8', on: brick(none, 0, 0), off: end })] : []),
            ...(sums ? n.flatMap((v, c): Things => [text(`n${c}`, String(v), STACK.x[c]!, STACK.sum, { size: 104, weight: 700, on: brick(none, c, 0), off: end }), ...(c > 0 ? [text(`p${c}`, '+', STACK.x[c]! - 53, STACK.sum, { size: 50, weight: 700, on: brick(none, c, 0), off: end })] : [])]) : []),
            ...(sums ? [text('is', '=', 724, STACK.sum, { size: 64, weight: 700, on: none ? brick(true, 3, 6) : brick(false, 0, 0), off: end }), { kind: 'counter' as const, id: 'count', value: counter, x: 826, y: STACK.sum, size: 84, on: none ? brick(true, 3, 6) : brick(false, 0, 0), off: end, come: 'fade' as const }] : []),
        ]
    },
}

// ── The long wait ───────────────────────────────────────────────────────────

/** The camera falls down the shaft: how far it is, from 0 to 1, slow, then very fast, then still. */
export const FALL = { from: cue('keep 6 keys') - 0.1, to: cue('keep 6 tokens') + 0.35 }
export const fallen = (t: number): number => { const x = Math.max(0, Math.min(1, (t - FALL.from) / (FALL.to - FALL.from))); return x * x * x * (x * (x * 6 - 15) + 10) }
/** When each token of the answer is written. The first one is at the end of the long wait. */
export const WROTE = (i: number): number => (i === 0 ? cue('keep 6 wait') + 0.75 : cue('keep 6 later') + (i - 1) * 0.34)
const bars: TablePicture = {
    at: cue('keep 6') - 0.15, by: 'cut',
    things: (t, { go, row }) => {
        const long = cue('keep 6 That was'), X0 = FLAT ? -110 : -880, passed = Math.round(fallen(Math.floor(t * 15 + 1e-6) / 15) * 2743)
        return [
            lab('keep.model', { x: -880, y: -388, align: 'left', ink: 'quiet', size: 52 }),
            // The counter is the ring that the camera passes.
            ...(t > FALL.from && t < FALL.to + 0.02 ? [text('passed', `${passed.toLocaleString('en-US')} tokens`, X0, -250, { size: 96, weight: 700, align: 'left', on: FALL.from + 0.2, come: 'fade' })] : []),
            lab('keep.first', { x: X0, y: -250, align: 'left', come: 'cut', on: FALL.to }),
            ...waitBar('bar1', X0, -62, 1000 * go(long, 1.5), { on: long, off: off('keep.wait') - 0.1, h: 74, full: 1000 }), lab('keep.wait', { x: X0, y: -152, align: 'left' }),
            lab('keep.later', { x: X0, y: 72, align: 'left' }),
            ...row(ANSWER.slice(0, 5).map((a, i) => ({ id: `w${i}`, text: a.text, size: 62, h: 88, edge: 17 })), { x: X0 + 400, y: 190, gap: 18 }).flatMap((b, i): Things => [{ ...b, on: WROTE(i), off: off('keep.later') }, ...(i > 0 ? [wait(`d${i}`, b.x! - 13, 268, 26, { on: WROTE(i), off: off('keep.later'), h: 44, come: 'cut' })] : [])]),
        ]
    },
}

// ── The test ────────────────────────────────────────────────────────────────

/** When the frozen ring of rabbit breaks, and when the ring of fox is in its place. */
export const SHATTER = cue('keep 9 put in') + 0.12, FOXIN = on('keep.fox') + 0.15
export const FROST = cue('keep 9 In the K') - 0.2
/** Fox is written after a silence, and before the voice says it. */
export const FOXED = cue('keep 11') - 0.1
void on('keep.result')
/** The cuts to the ninety runs, and to only the value of fox. */
export const CUTS = { ninety: cutTime(cue('keep 12') - 0.3), only: cutTime(cue('keep 13') - 0.3) }
/** The camera is at the glass. The name of the test is at the right then. */
export const CLOSEUP = { from: cue('keep 9') + 0.1, to: FOXIN + 1.5 }
/** The text on one side, and what is stored on the other: one ring is another one. The text does not change. */
/** From here on the camera is in front again. */
export const TURN = cue('keep 8') - 0.05
const test: TablePicture = {
    at: cue('keep 7') - 0.35, by: 'in', from: [0, 0], to: [-210, 0],
    things: (t, { go }) => {
        const says = cue('keep 9 says') - 0.1, wrote = FOXED, decide = cue('keep 8 the text') - 0.1
        return [
            ...[0, 1, 2, 3, 4, 5].map((i): TableThing => token(i, { come: 'cut', lit: Math.max(0.7 * go(decide, 0.3) * (1 - go(decide + 1.2, 0.5)), i === 3 ? 0.9 * go(says, 0.3) : 0) })),
            text('modelname', 'AI model', 104, SEC.y(5) + 66, { size: 52, weight: 700, align: 'left', come: 'cut', off: on('keep.guess') - 0.3 }), lab('keep.test', { ...(t > CLOSEUP.from && t < CLOSEUP.to ? { x: 600, y: 330 } : { x: -722, y: 310 }), size: 50, width: 380 }),
            lab('keep.use', { x: 520, y: -60, size: 92, width: 700, off: TURN }), lab('keep.two', { x: 430, y: -140, size: 80, width: 560, on: TURN + 0.2 }),
            lab('keep.page', { x: 570, y: -270, size: 66, width: 620, off: wrote - 0.2 }), lab('keep.fox', { x: 570, y: -70, size: 92, ink: 'number', off: wrote - 0.2 }),
            // What is stored has another name than the text.
            ...(t > SHATTER + 0.4 ? [block('foxtag', tok(' fox'), 190, SEC.y(3), { size: 46, w: 150, h: 62, edge: 12, on: FOXIN - 0.3, lit: 0.8 })] : []),
            lab('keep.guess', { x: 540, y: 110, size: 104, off: wrote - 0.2 }),
            block('fox', tok(' fox'), SIDE_X + 60, -20, { size: 190, w: 600, h: 260, edge: 50, on: wrote, lit: 0.7 * go(wrote + 0.1, 0.3) }),
        ]
    },
}
/** Ninety runs, faster and faster: the word of the text, the ring that is stored, the word that it wrote. Each run is a check in a circle around the ring. The last one closes it on "always". */
const RUNS = { from: cue('keep 12 ten') - 0.25, long: cue('keep 12 always') + 0.35 - (cue('keep 12 ten') - 0.25) }
export const NINETY = { x: -210, y: 24, r: 372, at: (i: number) => RUNS.from + RUNS.long * Math.pow(i / 89, 0.44), run: (t: number) => Math.min(89, Math.floor(89 * Math.pow(clamp((t - RUNS.from) / RUNS.long), 1 / 0.44) + 1e-6)), pairs: ANIMALS.flatMap((a) => ANIMALS.filter((b) => b !== a).map((b) => [a, b] as const)), end: RUNS.from + RUNS.long, circle: (i: number, u = 1): [number, number] => { const to = (i + 0.5) / 90 * 2 * Math.PI, turn = to - Math.PI / 2, d = turn > Math.PI ? turn - 2 * Math.PI : turn, a = Math.PI / 2 + d * u, r = u < 0.2 ? 426 + (334 - 426) * u / 0.2 : u < 0.8 ? 334 : 334 + (372 - 334) * (u - 0.8) / 0.2; return [-210 + r * Math.sin(a), 24 - r * Math.cos(a)] } }
assertEqual(NINETY.pairs.length, 90, 'ten animals, each in the place of each other one')
const ninety: TablePicture = {
    at: CUTS.ninety, by: 'cut',
    things: (t, { go }) => { const k = NINETY.run(t), [a, b] = NINETY.pairs[k]!, hot = 0.7 * Math.exp(-Math.max(0, t - NINETY.at(k)) * 6); return [
        lab('keep.test', { x: 700, y: 396, size: 50, width: 400 }),
        text('h0', 'text', -776, -96, { size: 56, weight: 700 }), text('h1', 'stored', -210, -196, { size: 56, weight: 700, ink: 'number', on: NINETY.at(0) + 0.2 }), text('h2', 'wrote', 420, -96, { size: 56, weight: 700 }),
        block('pa', tok(` ${a}`), -776, 24, { size: 78, w: 316, h: 136, edge: 26, come: 'cut', lit: k % 9 === 0 ? hot : 0 }), block('pb', tok(` ${b}`), 420, 24, { size: 92, w: 350, h: 150, edge: 28, on: NINETY.at(0) + 0.24, come: 'cut', lit: hot }),
        ...Array.from({ length: 90 }, (_, i): Things => { const at = NINETY.at(i) + 0.06, u = go(at, 0.42), [x, y] = NINETY.circle(i, u); return t < at ? [] : [{ kind: 'mark', id: `c${i}`, of: 'check', x, y, size: 40 * (0.4 + 0.6 * u), come: 'cut', ...(FLAT ? {} : { ink: '#7dfac8' as const }) }] }).flat(),
        lab('keep.ninety', { text: '10 animals:\n90 times', x: 700, y: -330, size: 66, width: 440, off: off('keep.ninety') - 0.1 }),
        lab('keep.decides', { x: 560, y: 222, ink: 'number', size: 76, width: 640 }),
    ] },
}
/** Only the value of fox: the key of rabbit stays, its value runs out, and the value of fox comes in. */
export const ONLY = { out: cue('keep 13 Only') - 0.05, in: cue('keep 13 of fox') - 0.25, go: cue('keep 13 the model#1') - 0.1, write: cue('keep 13 writes') + 0.1, take: cue('keep 13 value#2') - 0.1 }
const only: TablePicture = {
    at: CUTS.only, by: 'cut',
    things: (_, { go }) => [
        ...[0, 1, 2, 3, 4, 5].map((i): TableThing => token(i, { come: 'cut', lit: i === 3 ? 0.8 : 0 })), text('modelname', 'AI model', 104, SEC.y(5) + 66, { size: 52, weight: 700, align: 'left', come: 'cut' }),
        block('foxtag', tok(' fox'), 190, SEC.y(3), { size: 46, w: 150, h: 62, edge: 12, on: ONLY.in + 0.5, lit: 0.8 }),
        lab('keep.onlyvalue', { text: 'only fox\u2019s value:\nit writes fox', x: SIDE_X, y: -330, size: 72, width: 720 }), lab('keep.valueis', { x: SIDE_X, y: 300, ink: 'number', weight: 700, size: 80, width: 720 }),
        block('wa', tok(' fox'), 600, -50, { size: 150, w: 480, h: 210, edge: 40, on: ONLY.write, lit: 0.6 * go(ONLY.write + 0.1, 0.3) }),
    ],
}
export const keeping: TablePicture[] = [section, bars, test, ninety, only]
