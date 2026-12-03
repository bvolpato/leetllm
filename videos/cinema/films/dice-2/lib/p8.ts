// The recap: the whole path, the two throws, and the first picture again, at sunrise.
import { arrow, ball, bar, boxes, C, dial, dog, fall, field, flaps, gate, glow, go, HOURS, LANE, lerp, line, LINE_Y, man, mixHex, moved, puff, rect, ruler, stop, stroke, strokes, track, wide, words, X, X0, type Node } from './draw'
import { FIRST, LINE, NUMBERS } from './data'
import { blocks, FIRST_NAMES, HEAD_X, HEAD_Y, L, Lx, name, NAME_Y, TOP, type Pic, type Things } from './kit'
import { bracket } from './p2'
import { CARD, cue, opens, row } from './times'

const start = opens('recap'), path = row('recap.path').on, PARTS = row('recap.path').text.split(', large')[0]!.split('>').map((s) => s.trim()), LIT = [cue('recap 0 probabilities'), cue('recap 0 temperature'), cue('recap 0 top P'), cue('recap 0 a throw'), cue('recap 0 picks')], SIZE = 64, GAP = 62
/** Where the five stations are: as wide as their names. */
const places = (): number[] => { const ws = PARTS.map((p) => wide(p, SIZE)), all = ws.reduce((a, b) => a + b, 0) + GAP * 4; let x = -all / 2; return ws.map((w) => { const c = x + w / 2; x += w + GAP; return c }) }
function pathBack(t: number): Node[] {
    const xs = places(), out: Node[] = [...field(HOURS.rise, -440, t, { from: HOURS.night, u: 0.4 + 0.6 * go(t, start, 5) })], lit = (i: number) => go(t, LIT[i]! - 0.1, 0.35), y = -110, back = go(t, cue('recap 0 picks', 0.5), 0.9)
    out.push(...strokes([[[-940, y + 118], [940, y + 118]]], C.chalk, 4, 0.35))
    for (let i = 0; i < 5; i++) { const x = xs[i]!, u = lit(i), icon: Node[] = []
        if (u > 0.01) out.push(...glow(x, y, 220, '#ffd56a', 0.35 * u))
        if (i === 0) { for (let k = 0; k < 4; k++) icon.push(...bar(-70, -70 + [190, 115, 52, 14][k]!, -72 + 48 * k, 38, { hero: k === 1 })); icon.push(rect(44, 220, { radius: 8, fill: C.graphite, stroke: C.line, width: 3 }).at(-96, 0), ...boxes([0, 1, 2, 3].map((k) => [-80, -72 + 48 * k, 9, 32] as const), mixHex('#0a0b0d', C.glow, u), 1, 3)) }
        if (i === 1) icon.push(...dial(0, 8, 170, 1, 1, false))
        if (i === 2) icon.push(...bar(-120, 50, 0, 70, {}), ...boxes([[86, 0, 60, 70]], '#5b5340', 0.5, 4), ...stop(52, 0, 160))
        if (i === 3) icon.push(rect(210, 96, { radius: 12, fill: '#eceef0', stroke: '#7b8088', width: 3 }).at(0, -70), ...flaps(FIRST.steps[0]!.u.toFixed(2), 0, -70, 62, {}), ...bar(-120, 120, 60, 54, {}), ...ball(4, fall(t, LIT[3]! + 0.25, -10, 16, 0.25), 17))
        out.push(...moved(icon, x, y, 0.38 + 0.62 * u, 1.18))
        if (i < 4) out.push(...arrow([x + wide(PARTS[i]!, SIZE) / 2 + 12, 70], [xs[i + 1]! - wide(PARTS[i + 1]!, SIZE) / 2 - 12, 70], '#ffffff', 7, 0.3 + 0.7 * lit(i + 1))) }
    if (back > 0.01) { const a = xs[4]!, b = xs[0]!; out.push(...stroke([[a, 130], [a, 210], [lerp(a, b, back), 210]], '#ffffff', 7, 0.9), ...(back > 0.98 ? arrow([b, 210], [b, 128], '#ffffff', 7) : [])) }
    return out
}
const two = cue('recap 1', -0.02), fell = cue('recap 1 The first', 0.35), fell2 = cue('recap 1 were the same', 0.35), other = row('recap.other').on, check = row('recap.ask').on, U1 = FIRST.steps[0]!.u, U2 = NUMBERS[0]!
function twoBack(t: number): Node[] {
    const c = go(t, check, 0.5), out: Node[] = [...field(HOURS.rise, -120, t), ...track(), ...line(LINE, { style: (p) => ({ hero: p.name === 'Yes' }) }), ...gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, 0), ...ruler(LINE_Y + 96, 0.8)]
    for (const [u, hit] of [[U1, fell], [U2, fell2]] as const) out.push(...puff(X(u), TOP, t - hit), ...ball(X(u), fall(t, hit, -90, TOP - 26, 0.3), 26, go(t, hit - 0.6, 0.2)))
    if (c > 0.01) out.push(...moved([...man(430, -124, 270, { color: '#2a2320', rim: '#e0a878' }), ...dog(620, -124, 100, { color: '#6d5034', rim: '#c79a68', up: go(t, check + 0.8, 0.5), flip: true }), rect(170, 120, { radius: 4, fill: '#fbf8f0', stroke: '#b9b2a2', width: 2 }).at(530, -300), ...boxes([0, 1, 2, 3].map((k) => [530, -336 + 24 * k, [130, 130, 90, 60][k]!, 7] as const), '#4a453c', 0.9), ...strokes([[[476, -300], [452, -262]]], '#e0a878', 14), ...boxes([[548, lerp(-250, -196, go(t, check + 0.5, 0.5)), 30, 14]], '#e6c48a', 1, 6)], 0, 0, c))
    return out
}
const end = cue('recap 2', -0.02)
function lastBack(t: number): Node[] {
    const walk = go(t, end, 9), y = -226
    return [...field(HOURS.rise, -190, t), ...glow(700, -260, 700, '#ffcf8a', 0.5, 0.5), ...line(LINE, { y, h: 30, xOf: (m) => -760 + 15.2 * m, style: (p) => ({ hero: p.name === 'Yes', lit: p.name === 'Yes' ? 0.5 : 0 }) }), ...ball(-760 + 15.2 * U1, y - 27, 13), ...man(lerp(620, 800, walk), -252, 120, { color: '#2a1d17', rim: '#f0b988', step: t * 5 }), ...dog(lerp(700, 884, walk), -252, 54, { color: '#4a3320', rim: '#f0b988', step: t * 7 }), ...boxes([[0, 318, 1920, 34]], C.chalk, 0.9), ...boxes([[0, 340, 1920, 6]], '#000000', 0.4)]
}
export const RECAP: Pic[] = [
    { at: start, back: pathBack, things: (t, kit) => { const xs = places(); return [...blocks(kit, 'next', ['Yes'], { x: xs[4]!, y: -110, size: 110, show: 0.25 + 0.75 * go(t, LIT[4]!, 0.3), lit: () => 0.4 * go(t, LIT[4]!, 0.3) }), ...PARTS.map((p, i) => name(`path.${i}`, p, xs[i]!, 70, SIZE, { on: path - 0.3, off: row('recap.path').off, come: 'fade', ink: t > LIT[i]! - 0.1 ? '#ffd56a' : 'quiet' }))] as Things } },
    {
        at: two, back: twoBack,
        things: (t, kit) => [
            ...FIRST_NAMES.slice(0, 3).map(([text, x, y]) => name(text, text, x, y, 80)),
            { ...L('recap.one', 344, -128, { part: 0, on: fell - 0.1 }) }, { ...L('recap.one', -560, -128, { part: 1, on: fell2 - 0.1 }) },
            ...(t > other ? [...blocks(kit, 'a1', [FIRST.text], { left: 110, y: 290, size: 46, on: [other] }), ...blocks(kit, 'a2', ['I am not alive. I just passed away.'], { left: -880, y: 290, size: 46, on: [other] })] : []),
            L('recap.other', HEAD_X, HEAD_Y), L('recap.ask', HEAD_X, HEAD_Y + 40, { off: end }),
        ] as Things,
    },
    { at: end, back: lastBack, things: (_, kit) => [...blocks(kit, 'ask', [row('hook.ask').text], { y: 220, size: 120, off: CARD + 0.2 }), L('recap.last', 0, -76, { off: CARD }), L('recap.last2', 0, 50, { off: CARD })] as Things },
]
void [bracket, Lx, NAME_Y]
