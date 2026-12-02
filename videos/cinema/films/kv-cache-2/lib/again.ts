// Step 3, same beginning: what a key and a value are made from, two changes, the rule, and the row of the 2,743 tokens.
import type { TablePicture } from 'vizmatic/tabletop'
import { ANNA, HER, KEYS, N, tok, TOKENS, VALUES } from './data'
import { NAME } from './hook'
import { at, block, C, clamp, disc, key, text, value, waitBar, type Things } from './kit'
import { circleOf, paint, stroke } from './paint'
import { FLAT, cue, cutTime, lab, off, on, row } from './times'

/** The places of the rows, and the times, for the light and the splinters. */
export const A_ = { block: -800, key: -286, value: 344, kw: 530, vw: 690, y: (i: number) => -300 + i * 96 }
export const D_ = { home: cue('again 0 the K') - 0.25, makes: cue('again 0 A key') - 0.1, never: cue('again 0 Never') + 0.15, now: cue('again 2 Now most') - 0.05, wave: 0.38, rule: off('again.most') + 0.12, from: on('again.rule2'), make: cue('again 3 make again'), fox: cue('again 3 becomes'), her: cue('again 1 token'), back: off('again.zero') + 0.12, carry: cue('again 8 same') }
const A = A_, PLATE = { key: { w: A.kw, h: 80, size: 46 }, value: { w: A.vw, h: 80, size: 46 } }, L1 = 292, L2 = 376, LEFT = A.block + 106, RIGHT = -288
const beam = (id: string, i: number, j: number, when: number, gone: number) => ({ kind: 'beam' as const, id, from: [LEFT, A.y(i) - 4] as [number, number], to: [RIGHT, A.y(j) - 3] as [number, number], value: 0.3, width: 40, bend: 0, on: when, off: gone, come: 'grow' as const })
/** The blind: under the row of rabbit. Light of later tokens stops at it. */
export const BLIND = { y: A.y(3) + 48, x: -500, w: 330 }
/** When row i of the wave is new: the change runs down. */
export const waveAt = (i: number): number => D_.now + i * D_.wave
/** The camera is at the glass and one reads the eight numbers of each ring: after Her, and while Anna goes down. A ring is `per` times its height on the screen. */
export const DIGITS = { her: { from: cutTime(cue('again 1 Not') - 0.35), to: cutTime(cue('again 2') - 0.5) }, anna: { from: cutTime(D_.now - 0.5), to: cutTime(waveAt(5) + 1.35) }, until: cutTime(D_.from - 0.4), pitch: 0.70, per: 240, x: -250, y: 30 }
export const digitsY = (i: number): number => (i - 2.5) * DIGITS.pitch * DIGITS.per + DIGITS.y

const wall: TablePicture = {
    at: cue('again 0') - 0.15, by: 'in', from: [0, 0], to: [0, 0],
    things: (t, { go, mix }) => {
        const T = { ...D_, self: cue('again 0 the token'), before: cue('again 0 all before'), last: on('again.last'), her: cue('again 1 token'), zero: on('again.zero'), back: D_.back, anna: cue('again 2 Anna') - 0.1, keep: on('again.rule') }
        const when = [T.makes + 0.1, T.makes + 0.55, T.makes + 1.0, T.before + 0.95, T.never + 1.75, T.never + 2.1], first = (i: number): number => go(when[i]!, 0.5)
        const edge = 3
        const line_ = mix(A.y(0) - 600, A.y(3), go(T.rule + 0.4, 0.6)) - 48, her = t >= T.her && t < T.back
        const scan = (i: number) => T.zero + 0.1 + i * 0.36, word = (i: number) => (i === 5 && her ? tok(' Her') : i === 0 && t >= T.anna && t < T.rule ? tok('Anna') : i === 3 && t >= T.fox ? tok(' fox') : TOKENS[i]!)
        const lit = (i: number) => (i === 5 ? 0.9 * go(T.last, 0.3) * (1 - go(T.back, 0.3)) : i === 0 ? 0.9 * go(on('again.first'), 0.3) * (1 - go(T.rule, 0.3)) : 0) + (i === 3 ? 0.9 * go(T.self - 0.3, 0.3) * (1 - go(T.never + 1.7, 0.4)) + 0.9 * go(T.fox - 0.1, 0.3) : 0) + (i > 3 ? 0.7 * go(T.never, 0.3) * (1 - go(T.never + 1.5, 0.3)) : 0)
        const swap = (id: string, a: string, b: string, l: string): Things => [block(`${id}0`, tok(a), -780, L1, { size: 64, w: 250, on: on(l), off: off(l) - 0.1 }), { kind: 'arrow', id: `${id}1`, from: [-640, L1], to: [-560, L1], width: 10, on: on(l), off: off(l) - 0.1 }, block(`${id}2`, tok(b), -420, L1, { size: 64, w: 250, on: on(l), off: off(l) - 0.1 })]
        return [
            text('modelname', 'AI model', 400, A.y(5) + 84, { size: 52, weight: 700, align: 'left', come: 'cut' }),
            ...TOKENS.map((_, i) => block(`b${i}`, word(i), A.block, A.y(i), { w: 206, size: 54, lit: Math.min(1, lit(i)) })),
            // From itself and from all before it. The light of later ones stops at a blind.
            ...(t < T.last ? [0, 1, 2].flatMap((j) => Array.from({ length: j + 1 }, (_, i) => beam(`m${j}.${i}`, i, j, when[j]! - 0.4, when[j]! + 0.35))) : []),
            ...(t < T.last ? [beam('m3.3', 3, 3, T.self - 0.1, T.never + 1.7), ...[0, 1, 2].map((i) => beam(`m3.${i}`, i, 3, T.before + i * 0.16, T.never + 1.7))] : []),
            ...(t > T.never - 0.5 && t < T.last ? [{ kind: 'card' as const, id: 'blind', x: BLIND.x - BLIND.w / 2 + BLIND.w * go(T.never - 0.2, 0.35) / 2, y: BLIND.y, w: Math.max(4, BLIND.w * go(T.never - 0.2, 0.35)), h: 22, round: 5, dark: true, layer: 2, off: T.never + 1.7, come: 'cut' as const }] : []),
            ...(t < T.last ? [4, 5].map((i): Things[number] => { const to = (BLIND.y + 14 - A.y(i)) / (A.y(3) - A.y(i)); return { kind: 'beam', id: `stop${i}`, from: [LEFT, A.y(i) - 4], to: [LEFT + (RIGHT - LEFT) * to, BLIND.y + 14], value: 0.3, width: 40, bend: 0, on: T.never + 0.15, off: T.never + 1.55, come: 'grow' } }) : []),
            ...(t < T.last ? [4, 5].flatMap((j) => Array.from({ length: j + 1 }, (_, i) => beam(`m${j}.${i}`, i, j, when[j]! - 0.2, T.last - 0.75))) : []),
            lab('again.back', { x: 610, y: -60, size: 62, width: 400 }),
            ...(t < T.back + 0.6 ? swap('c', ' The', ' Her', 'again.last') : []),
            ...(t < T.back + 1 ? [0, 1, 2, 3, 4].map((i): Things[number] => ({ kind: 'mark', id: `ok${i}`, of: 'check', ...(t > DIGITS.her.from && t < DIGITS.her.to ? { x: 522, y: digitsY(i), size: 60 } : { x: 424, y: A.y(i), size: 70 }), on: scan(i) + 0.15, off: T.back - 0.4, ...(FLAT ? {} : { ink: '#8df5c4' as const }) })) : []),
            lab('again.zero', { x: 738, y: -60, size: 78, width: 400, off: off('again.zero') - 0.3 }),
            ...(t > T.back ? swap('d', 'Alice', 'Anna', 'again.first') : []), lab('again.most', { x: 730, y: -40, size: 80, width: 420, off: off('again.most') - 0.3 }),
            ...(t > T.fox - 0.6 ? swap('e', ' rabbit', ' fox', 'again.fox') : []),
            ...(t > T.rule ? [{ kind: 'arrow' as const, id: 'edge', from: [-924, line_] as [number, number], to: [480, line_] as [number, number], tip: false, width: 10, ink: 'word' as const, on: T.rule + 0.4 }] : []),
            ...(t > T.keep - 0.1 ? Array.from({ length: edge }, (_, i) => ({ kind: 'mark' as const, id: `keep${i}`, of: 'check' as const, x: 424, y: A.y(i), size: 70, on: T.keep + i * 0.06, ...(FLAT ? {} : { ink: '#8df5c4' as const }) })) : []),
            lab('again.rule', { x: 716, y: -210, ink: 'accent', size: 72, width: 400 }), lab('again.rule2', { x: 716, y: 70, ink: 'word', size: 60, width: 440 }),
        ]
    },
}

// ── True scale: 2,743 rings down the shaft ──────────────────────────────────

/** The times of the set piece: the last ring, the look up, the rise to the three rings, the way down, the dark, and the light again. */
export const D = { one: cue('again 4 Only'), last: cue('again 4 the last'), ask: cue('again 4 asks') - 0.05, first: cue('again 4 first') - 0.05, fast: cue('again 4 fast') - 0.05, up: cue('again 5') - 0.3, a: on('again.a'), flip: cue('again 5 A at') - 0.05, rise: cue('again 6') - 0.15, three: cue('again 6 Three') - 0.1, stay: cue('again 6 stay') - 0.1, down: cue('again 7 All') - 0.15, edge: cue('again 7 changed') - 0.1, dark: cue('again 7 You') - 0.29, long: 2.75, wait: cue('again 7 The long') - 0.05 }
const SH = { x: 330, y: 22, r: 432 }, radius = (i: number) => 400 / (1 + i * 0.0125), RADII = Array.from({ length: N }, (_, i) => radius(i))
const scale: TablePicture = {
    at: cue('again 4') - 0.2, by: 'out', from: [0, 0], to: [SH.x, SH.y],
    things: (t, { go }) => [
        text('again.model', NAME('again.model'), -900, -388, { size: 52, align: 'left', ink: 'quiet', on: on('again.model'), off: off('again.model') }),
        disc('sh.grass', SH.x, SH.y, SH.r, '#b9cf9a', { come: 'cut' }), disc('sh.chalk', SH.x, SH.y, 412, '#f6f3ec', { come: 'cut' }),
        // Each of the 2,743 rings is drawn. The first three stay: they are before the change.
        paint('rings', SH.x, SH.y, 864, 864, ({ x, y, k, t: now }) => {
            const gone = now < D.dark ? 0 : Math.min(N, 3 + (N - 3) * Math.pow(Math.min(1, (now - D.dark) / D.long), 2.2)), of = (a: number, b: number, width: (i: number) => number, color: string, o = 1) => { const out = []; for (let i = a; i < b; i++) out.push(circleOf(x, y, RADII[i]! * k)); return out.length === 0 ? [] : [stroke(out, color, width(a), o)] }
            const part = (a: number, b: number, color: string) => [[0, 60, 3.4], [60, 240, 1.5], [240, 900, 0.5], [900, N, 0.16]].flatMap(([p, q, w]) => of(Math.max(a, p!), Math.min(b, q!), () => w! * k, color))
            return [...(now < D.dark ? part(0, N, '#35a3b6') : [...part(0, 3, '#1f8a9c'), ...part(Math.floor(gone), N, '#35a3b6')]), ...(now < D.dark ? [] : part(3, Math.floor(gone), now < D.wait ? '#4b5157' : '#f0b83a'))]
        }),
        disc('sh.deep', SH.x, SH.y, 11, C.dark, { come: 'cut', layer: 2 }),
        // The same text: the last token only, for the first word of the answer.
        lab('again.one', { x: -900, y: -230, align: 'left', off: D.up + 0.3 }), block('next', { text: 'The', dot: false }, -770, 0, { size: 96, w: 260, on: D.first, off: D.up + 0.1 }),
        // The two waits, at one scale: this text before, and now.
        ...waitBar('barl', -900, 150, 1000, { on: D.first + 0.25, off: D.up + 0.1, now: false, full: 1000 }), ...waitBar('bars', -900, 250, 47 * go(D.fast, 0.15), { on: D.fast - 0.1, off: D.up + 0.1, full: 47 }),
        ...(t > D.a - 0.2 && t < D.rise + 0.5 ? [block('la', tok(t < D.flip ? 'Alice' : 'alice'), -560, -40, { size: 140, w: 560, h: 200, edge: 40, on: D.a, off: D.rise + 0.1, lit: 0.9 * go(D.flip - 0.2, 0.2) }), { kind: 'arrow' as const, id: 'lz', from: [-270, -40] as [number, number], to: (FLAT ? [-72, -20] : [276, -48]) as [number, number], width: 10, on: D.a + 0.3, off: D.rise + 0.1 }] : []),
        lab('again.a', { text: 'Alice → alice', x: t < D.rise + 0.3 ? -560 : -900, y: -230, size: 84, align: t < D.rise + 0.3 ? 'center' : 'left', ink: 'word', on: D.flip, off: D.rise + 0.1 }),
        lab('again.three', { x: FLAT ? -900 : 40, y: FLAT ? 10 : 46, align: 'left', size: 80, width: 760, ...(FLAT ? {} : { ink: '#f2f6f8' }), ...(FLAT ? { to: [SH.x - 395, SH.y - 60] as [number, number] } : {}), off: D.down + 0.1 }),
        lab('again.lost', { x: -900, y: -230, align: 'left', width: 800, size: 96 }), lab('again.dark', { x: -900, y: -20, align: 'left', ink: 'word' }),
        lab('again.wait', { x: -900, y: 132, align: 'left', width: 800 }), ...waitBar('barw', -900, 250, 1000 * Math.max(0, Math.min(1, (t - D.wait - 0.1) / 1.6)), { on: D.wait, h: 74, full: 1000 }),
    ],
}
// ── The rule goes on ────────────────────────────────────────────────────────
/** When the line of the rule goes up, out of the picture. */
export const UPWARD = cue('again 8 same')
const rule: TablePicture = {
    at: cue('again 8') - 0.35, by: 'in', from: [330, 22], to: [0, 0],
    things: (_, { go, mix }) => { const y = mix(A.y(3) - 48, -700, go(UPWARD + 0.9, 1.5)); return [
        ...TOKENS.map((one, i): Things[number] => block(`b${i}`, i === 3 ? tok(' fox') : one, A.block, A.y(i), { w: 206, size: 54, come: 'cut' })),
        { kind: 'arrow', id: 'edge', from: [-924, y], to: [480, y], tip: false, width: 12, ink: 'word', come: 'cut' },
        ...[0, 1, 2].map((i): Things[number] => ({ kind: 'mark', id: `keep${i}`, of: 'check', x: 424, y: A.y(i), size: 70, on: UPWARD + 0.1 + i * 0.06, ...(FLAT ? {} : { ink: '#8df5c4' as const }) })),
        lab('again.carry', { x: 690, y: -40, ink: 'accent', size: 82, width: 420 }),
    ] },
}
export const againing: TablePicture[] = [wall, scale, rule]
