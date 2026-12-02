// The riddle and the plan: hook 0 to 5.
import type { TablePicture } from 'vizmatic/tabletop'
import { ANSWER, tok } from './data'
import { block, C, disc, line, text, waitBar, watch, type Things } from './kit'
import { cue, FLAT, lab, off, on, row } from './times'

const X = -330, FAR = 940, SHORT = 44, T = { pull: cue('hook 0 gets'), ask: on('hook.ask'), wait: cue('hook 1 comes after'), then: cue('hook 1 The next') - 0.1, words: [on('hook.answer') - 0.35, cue('hook 1 next'), cue('hook 1 come fast'), cue('hook 1 fast'), cue('hook 1 fast') + 0.25, cue('hook 1 watch')], again: cue('hook 2 We ask'), once: cue('hook 2 starts'), letter: on('hook.letter'), long: cue('hook 3 The long'), why: on('hook.why'), name: on('hook.name') }
/** When each block of the answer lands. */
export const SAID = T.words
/** In the long wait the hand races: the wait was not two seconds. It makes whole turns. */
export const RACE = { from: cue('hook 1 comes after'), to: cue('hook 1 comes after') + 2.1 }
const soft = (u: number): number => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x) }
/** How fast it races, from 0 to 1. */
export const racing = (t: number, { from, to } = RACE): number => soft((t - from) / 0.25) * (1 - soft((t - to + 0.15) / 0.3))
export const turns = (t: number, { from, to } = RACE): number => 24 * soft((t - from) / (to - from))
/** The second hand makes one step each second, and runs on. */
export const tick = (t: number): number => { const s = Math.floor(t), u = Math.min(1, (t - s) / 0.12); return (s - 1 + u) / 60 + 0.2 + turns(t) }
export const book: Things = [
    { kind: 'paper', id: 'page', x: -640, y: 20, w: 500, h: 780, come: 'cut' },
    ...['Alice was', 'beginning to get'].map((s, i) => text(`line${i}`, s, -860, -310 + i * 62, { size: 50, align: 'left', ink: i === 0 ? 'plain' : 'quiet' })),
    ...[0, 1].map((i) => line(`rulea${i}`, [-860, -180 + i * 50], [-440 - i * 60, -180 + i * 50], { width: 8, ink: '#d8d0c0', come: 'cut' })),
    ...[0, 1, 2].map((i) => line(`rule${i}`, [-860, 318 + i * 30], [-420 - i * 50, 318 + i * 30], { width: 8, ink: '#d8d0c0', come: 'cut' })),
]
/** Only the name of the model: "thinking off" is in under.md. */
export const NAME = (id: string): string => row(id).text.split(',')[0]!
/** The three waits are one below the other, at one scale. */
const BAR = (i: number) => 112 + i * 92
const first: TablePicture = {
    things: (t, { go, row }) => [
        ...book, ...watch('watch', -640, 110, 170, tick(t)),
        { kind: 'model', id: 'model', x: 290, y: -290, w: 1180, h: 190, come: 'cut', warm: go(T.wait, 0.3) * (1 - 0.5 * go(T.then + 1.5, 0.5)) },
        text('mname', 'AI model', -90, -330, { size: 76, weight: 700, ink: '#f4f5f7', on: cue('hook 0 AI') + 1.1 }), text('hook.model', NAME('hook.model'), -90, -262, { size: 48, weight: 600, ink: '#c9d3e4', on: cue('hook 0 AI') + 1.5, off: off('hook.model') }),
        { kind: 'arrow', id: 'in', from: [-380, -290], to: [-310, -290], on: T.pull, width: 12 },
        ...(t < off('hook.ask') + 0.3 ? [{ kind: 'paper' as const, id: 'askcard', x: 300, y: -136, w: 1180, h: 116, lines: 0, on: T.ask - 0.1, off: off('hook.ask'), come: 'fade' as const }, lab('hook.ask', { x: 300, y: -140, size: 54, on: T.ask - 0.1, come: 'fade' })] : []),
        ...waitBar('bar1', X, BAR(0), FAR * go(T.wait, 2.1), { on: T.wait, now: t < T.again, full: FAR }),
        ...(t >= T.words[0]! - 0.1 && t < off('hook.answer') + 0.3 ? row(ANSWER.map((a, i) => ({ id: `w${i}`, text: a.text, size: 66, h: 92, edge: 18 })), { x: 285, y: -4, gap: 14, most: 1190 }).map((b, i) => ({ ...b, on: T.words[i]!, off: off('hook.answer') })) : []),
        ...waitBar('bar2', X, BAR(1), SHORT * go(T.once, 0.12), { on: T.once, now: true, full: SHORT }), block('again', { ...ANSWER[0]!, dot: false }, X + 330, BAR(1), { size: 62, on: T.once + 0.35 }), { kind: 'paper', id: 'againcard', x: X + 650, y: BAR(1), w: 420, h: 92, lines: 0, on: T.again, off: off('hook.again'), come: 'fade' }, lab('hook.again', { x: X + 650, y: BAR(1) - 3, size: 62, on: T.again, come: 'fade' }),
    ],
}
/** The A burns from "changed" on, and the a is written on "a small a". */
export const FLIP = cue('hook 3 letter changed') + 0.35, PEN = cue('hook 3 small') - 0.05
const letter: TablePicture = {
    at: cue('hook 3') - 0.1, by: 'in', from: 'line0', to: [-420, -200],
    things: (t, { go, wide, mix }) => {
        const flip = FLIP, wA = wide('A', 150), wa = wide('a', 150), x0 = -600 - (wA + wide('lice', 150)) / 2
        return [
            { kind: 'paper', id: 'page', x: 0, y: -190, w: 1830, h: 440, come: 'cut' },
            // Only the first letter changes: the A burns, and an a is written.
            block('big', tok(''), -600, -240, { size: 150, w: 470, lit: 0.9 * go(FLIP - 0.4, 0.3) * (1 - 0.6 * go(flip, 0.4) * (1 - go(PEN + 0.2, 0.4))) }), text('bigl', 'lice', x0 + (t < PEN ? wA : mix(wA, wa, go(PEN, 0.3))), -260, { size: 150, weight: 700, align: 'left', ink: 'word' }),
            ...(t < flip + (FLAT ? 0.3 : 1.5) ? [text('bigA', 'A', x0, -260, { size: 150, weight: 700, align: 'left', ink: 'word' })] : []), ...(t > PEN ? [text('biga', 'a', x0, -260, { size: 150, weight: 700, align: 'left', ink: 'word' })] : []),
            text('after', 'was beginning to get', -330, -254, { size: 110, align: 'left', ink: 'quiet' }),
            lab('hook.letter', { text: 'Alice → alice', x: -850, y: -62, align: 'left', ink: 'word' }),
            ...waitBar('bar1', -880, 62, FAR * 1.4, { now: false, full: FAR * 1.4 }), ...waitBar('bar2', -880, 152, SHORT * 1.4, { now: false, full: SHORT * 1.4 }), ...waitBar('bar3', -880, 242, FAR * 1.4 * go(T.long, 2.0), { on: T.long, full: FAR * 1.4 }),
            lab('hook.why', { x: 0, y: 366 }),
        ]
    },
}

// ── The shaft from above ────────────────────────────────────────────────────
// Each ring is one token, the first one at the rim. The model is at the bottom. It comes back in look 2, keep 1, keep 3, again and cost.
export interface Shaft { x: number; y: number; r: number; n: number; /** How much of ring i is full. */ full?: (i: number) => number; /** When the light goes round, and all rings fill. */ round?: number; squeeze?: number; show?: number; /** How wide a ring is, as a factor. */ thin?: number }
export function shaft(id: string, { x, y, r, n, full, round, squeeze = 0.8, show = 1, thin = 1 }: Shaft): Things {
    const at = (i: number) => r * 0.84 * Math.pow(squeeze, i), wide = (i: number) => Math.max(2.5, r * 0.085 * thin * Math.pow(squeeze, i))
    return [
        disc(`${id}.grass`, x, y, r, '#b9cf9a', { come: 'cut', show }), disc(`${id}.chalk`, x, y, r * 0.93, '#f6f3ec', { come: 'cut', show }),
        ...Array.from({ length: n }, (_, i) => ({ kind: 'ring' as const, id: `${id}.${i}`, x, y, w: 2 * at(i), h: 2 * at(i), round: at(i), width: wide(i), ink: '#3d9fb1' as const, show: (0.16 + 0.84 * (full ? full(i) : 0)) * show, come: 'cut' as const })),
        ...(round === undefined ? [] : Array.from({ length: n }, (_, i) => ({ kind: 'ring' as const, id: `${id}.l${i}`, x, y, w: 2 * at(i), h: 2 * at(i), round: at(i), width: wide(i), ink: '#3d9fb1' as const, on: round, show, come: 'grow' as const }))),
        disc(`${id}.deep`, x, y, r * 0.13, C.dark, { come: 'cut', show }),
    ]
}
/** Where the three questions are cut in the turf. They are the strip then. */
export const ASK = { x: -60, y: [-200, 10, 220], on: [on('hook.q1'), on('hook.q2'), on('hook.q3')], fly: cue('hook 5 kept') + 1.2 }
const name: TablePicture = {
    at: cue('hook 4') - 0.1, by: 'out', from: [-600, -240], to: [0, -76],
    things: (t, { go, mix }) => {
        const YM = -76, fall = cue('hook 4 memory') - 0.5, text_ = ['Alice', 'was', 'beginning', 'to', 'get', 'very'], light = cue('hook 4 ChatGPT'), left = go(cue('hook 5') - 0.1, 1.6)
        return [
            ...shaft('s', { x: mix(0, -545, left), y: mix(YM, 20, left), r: 350, n: 9, round: light, full: (i) => (i === 0 ? go(fall - 0.1, 0.3) : 0) }),
            // One token goes in, and is one ring. Then the others go in, the light goes round, and all rings fill together.
            ...text_.map((s, i) => { const at_ = i === 0 ? fall - 0.2 : fall + 0.5 + i * 0.1, u = go(at_, 0.75); return block(`f${i}`, tok(s), mix(-720, -20 + (i - 2.5) * 10, u), mix(-330 + i * 108, YM, u), { size: mix(60, 14, u), w: mix(300, 60, u), on: cue('hook 4') + 0.35 + i * 0.06, show: 1 - go(at_ + 0.6, 0.15), come: 'fade' }) }),
            lab('hook.memory', { x: 640, y: 384, size: 96, weight: 700 }),
            lab('hook.why', { x: -660, y: 384 }),
            ...(t > T.name - 0.2 && t < off('hook.name') + 0.5 ? [{ kind: 'card' as const, id: 'plaque', x: 0, y: YM, w: 1240, h: 270, round: 40, color: C.glass, on: T.name - 0.1, off: off('hook.name'), come: 'fade' as const }] : []),
            lab('hook.name', { x: 0, y: YM - 4, ink: 'number' }),
            // The plan: three lights, and three questions.
            ...(['hook.q1', 'hook.q2', 'hook.q3'] as const).flatMap((id, i): Things => [disc(`lamp${i}`, ASK.x - 70, ASK.y[i]!, 24, C.spark, { on: ASK.on[i]!, off: ASK.fly, come: 'grow' }), lab(id, { x: ASK.x, y: ASK.y[i]!, align: 'left', size: 72, off: ASK.fly - 0.22 })]),
        ]
    },
}
export const hook: TablePicture[] = [first, letter, name]
