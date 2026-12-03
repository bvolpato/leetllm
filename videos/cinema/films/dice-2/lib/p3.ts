// Step 2: the throw. A number on the board, a ball at that meter, a token. Then the same for each token, and the test with one other number.
import { arrow, ball, board, boxes, C, during, fall, field, flaps, flapsWide, gate, go, hash, HOURS, keys, LANE, lerp, line, LINE_Y, puff, rect, ruler, stroke, strokes, track, wide, words, X, X0, type BoardState, type Node } from './draw'
import { FIRST, LINE, lineOf, nameOf, NUMBERS, partsOf, SECOND, TEST, type Part } from './data'
import { blocks, BOARD_X, BOARD_Y, FIRST_NAMES, HEAD_X, HEAD_Y, L, LEADERS, Lx, name, NAME_Y, TOP, tokens, type Pic, type Things } from './kit'
import { bracket, BARS } from './p2'
import { cue, row } from './times'

export const U1 = FIRST.steps[0]!.u, U2 = NUMBERS[0]!
/** The first throw. */
export const begin = cue('throw 1'), shows = cue('throw 1 51.18'), hit = cue('throw 2 picks', 0.05), hundred = cue('throw 3 In 100'), joins = cue('throw 4 joins', -0.2), again = cue('throw 4 starts again', -0.3), fresh = row('throw.each').on
/** The six throws after Yes: one line for each token. */
const SIX = FIRST.steps.slice(1), EACH = (row('throw.each').off - fresh) / 6
/** The second chat: its first throw, then three more. */
export const back2 = row('throw.schat').on, shows2 = cue('throw 5 16.07'), hit2 = cue('throw 5 picks I', 0.1), quick = hit2 + 0.45, THREE = SECOND.steps.slice(1, 4), EACH2 = (row('throw.test').on - quick) / 3
/** One ball for each meter, so each bar has as many as it has percent. They come in any order. */
export const HUNDRED = Array.from({ length: 100 }, (_, i) => { const p = LINE.find((q) => i + 0.5 < q.to)!, m = Math.min(p.to - 0.15, Math.max(p.from + 0.15, i + 0.5 + (hash(i * 3.1) - 0.5) * 0.7)); return { m, yes: p.name === 'Yes', at: hundred - 0.25 + hash(i * 1.37) * 1.7 } })

/** What the line shows at a time: its parts, how much each is lit, the number, and the ball. */
export interface Now { parts: readonly Part[]; pick: number; lit: number; board: BoardState; u: number; hit: number; slide: number; from: number }
export function now(t: number): Now {
    const on = { on: 1, name: 1 }
    if (t < fresh) return { parts: LINE, pick: 1, lit: t < hit ? 0 : go(t, hit, 0.2) * (1 - go(t, hundred - 0.3, 0.4)), board: { text: t < shows ? '00.00' : U1.toFixed(2), rolling: t < shows ? 1 : 1 - Math.min(1, (t - shows) / 0.7), ...on }, u: U1, hit, slide: 1 - go(t, again, 0.8), from: -90 }
    const k = Math.floor((t - fresh) / EACH), f = (t - fresh) - k * EACH
    if (k < 6 && t < back2) { const s = SIX[k]!, pick = s.top.findIndex(([n]) => n === s.token); return { parts: lineOf(s), pick, lit: go(f, EACH * 0.62, 0.06), board: { text: s.u.toFixed(2), rolling: f < EACH * 0.28 ? 1 : 0, ...on }, u: s.u, hit: fresh + k * EACH + EACH * 0.62, slide: go(f, 0, EACH * 0.36), from: -60 } }
    if (t < quick) return { parts: LINE, pick: 0, lit: go(t, hit2, 0.2), board: { text: t < shows2 ? '00.00' : U2.toFixed(2), rolling: t < shows2 - 1.1 ? 0 : t < shows2 ? 1 : 1 - Math.min(1, (t - shows2) / 0.6), on: 1, name: 1 }, u: U2, hit: hit2, slide: go(t, back2, 0.5), from: -90 }
    const q = Math.min(2, Math.floor((t - quick) / EACH2)), g = t - quick - q * EACH2, s = THREE[q]!
    return { parts: lineOf(s), pick: 0, lit: go(g, EACH2 * 0.62, 0.06), board: { text: s.u.toFixed(2), rolling: g < EACH2 * 0.28 ? 1 : 0, ...on }, u: s.u, hit: quick + (q + 0.62) * EACH2, slide: go(g, 0, EACH2 * 0.36), from: -60 }
}
/** The name of the bar that is picked now, beside the ball. */
function nowName(n: Now): Node[] {
    const p = n.parts[n.pick]!, text = `${nameOf(p.name)} ${Math.round(p.to - p.from)}`, x = X((p.from + p.to) / 2), half = wide(text, 80) / 2 + 44, b = X(n.u)
    return [words(text, 80, '#ffffff', Math.abs(b - x) < half ? b + half * (b > 500 ? -1 : 1) : x, NAME_Y)]
}
function throwBack(t: number): Node[] {
    const n = now(t), first = t < fresh, second = t >= back2 && t < quick, whole = first || second, over = n.lit, xOf = (m: number) => X0 + (X(m) - X0) * n.slide, near = cue('throw 2 So', -0.1), out: Node[] = []
    out.push(...field(HOURS.cloud, -120, t), ...track(), ...line(n.parts, { xOf, style: (p, i) => ({ lit: i === n.pick ? over * 0.7 : 0, dim: i === n.pick ? 0 : over * 0.75, hero: (first || second) && p.name === 'Yes' }) }), ...gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, Math.max(during(t, again, fresh + 0.2, 0.3), t > fresh && t < back2 ? 1 - n.slide : 0)))
    out.push(...board(t, BOARD_X, BOARD_Y, n.board))
    if (whole && n.slide > 0.99) out.push(...strokes(LEADERS(), C.chalk, 3, 0.8 * (1 - over * 0.6)), ...bracket(t, 1 - over * 0.5))
    const ends = first ? go(t, cue('throw 2 49', -0.1), 0.3) * (1 - go(t, hundred - 0.5, 0.4)) : 0, mark = second ? go(t, hit2 - 0.2, 0.2) : 0
    out.push(...ruler(LINE_Y + 96, whole ? 1 : 0.7, { only: ends > 0.02 ? [0, 100] : undefined }))
    if (ends > 0.02) {
        const g1 = go(t, cue('throw 2 I goes'), 0.85), g2 = go(t, cue('throw 2 Yes'), 1.6), y = LINE_Y + 62, e1 = X(LINE[0]!.to), e2 = X(LINE[1]!.to)
        out.push(...stroke([[X0, y], [lerp(X0, e1 - 3, g1), y]], '#ffffff', 9, ends), ...stroke([[e1 + 3, y], [lerp(e1 + 3, e2, g2), y]], '#ffffff', 9, ends * (g2 > 0 ? 1 : 0)), ...strokes([[[e1, y - 14], [e1, y + 18]]], '#ffffff', 5, ends), words('49', 64, '#ffffff', e1, LINE_Y + 108, ends), ...(t > cue('throw 2 78', -0.1) ? [...strokes([[[e2, y - 14], [e2, y + 18]]], '#ffffff', 5, ends), words('78', 64, '#ffffff', e2, LINE_Y + 108, ends * go(t, cue('throw 2 78', -0.1), 0.2))] : []))
    }
    if (first && t < hundred) { const x = keys(t, X(3), [near, X(U1), 0.6]), sway = t < near ? 6 * Math.sin(t * 2.2) : 0, y = fall(t, n.hit, -90, TOP - 26, 0.28); out.push(...puff(X(U1), TOP, t - n.hit), ...ball(x + sway, y, 26, 1 - go(t, hundred - 0.4, 0.3), t > near + 0.3 && t < n.hit ? TOP - y - 30 : 0)) }
    if (second) { const x = keys(t, X(3), [shows2 + 0.7, X(U2), 0.5]), y = fall(t, n.hit, -90, TOP - 26, 0.28); out.push(...puff(X(U2), TOP, t - n.hit), ...ball(x, y, 26, go(t, back2 + 0.3, 0.3), t > shows2 + 1 && t < n.hit ? TOP - y - 30 : 0)) }
    if (!whole && n.slide > 0.4) out.push(...nowName(n))
    if (!whole && n.slide > 0.6) out.push(...puff(X(n.u), TOP, t - n.hit), ...ball(X(n.u), fall(t, n.hit, -90, TOP - 22, 0.16), 22))
    if (first && t > hundred - 0.4 && t < again) for (const set of [false, true]) { const balls = HUNDRED.filter((b) => b.yes === set && t > b.at - 0.24), white = go(t, cue('throw 3 Yes comes', -0.1), 0.4), gone = 1 - go(t, joins, 0.4); out.push(...boxes(balls.map((b) => [X(b.m), fall(t, b.at, -130, TOP - 8, 0.24), 16, 16] as const), set ? (white > 0.5 ? '#ffffff' : '#b9c0c8') : lerp(1, 0.35, white) < 0.6 ? '#6d747d' : '#b9c0c8', gone, 8)) }
    return out
}
const TEXT1 = tokens(FIRST.steps), TEXT2 = tokens(SECOND.steps).slice(0, 4), textOn = [joins, ...SIX.map((_, k) => fresh + k * EACH + EACH * 0.72)]

// ── The test: two rows of numbers, and only the first one is another ────────
const test = row('throw.test').on, copy = cue('throw 5 the second chat again', -0.05), other = row('throw.swap').on, same = row('throw.same').on, answer = row('throw.alive').on
const TAPE = NUMBERS.slice(0, 7).map((u) => u.toFixed(2)), COLS = [-690, -398, -202, -6, 190, 386, 582], A_Y = -104, B_Y = 92, small = 62
function tape(t: number, y: number, first: string, o: { a?: number; lit?: number; rolling?: number; dim?: number }): Node[] {
    const { a = 1 } = o, out: Node[] = []
    if (a < 0.01) return out
    out.push(rect(2100, 172, { radius: 0, fill: '#d9d6cd', stroke: null }).at(80, y).opacity(0.16 * a), rect(2100, 5, { fill: '#ffffff', stroke: null }).at(80, y - 84).opacity(0.3 * a), rect(2100, 5, { fill: '#ffffff', stroke: null }).at(80, y + 84).opacity(0.3 * a))
    if ((o.lit ?? 0) > 0.01) out.push(rect(flapsWide('51.18', 120) + 30, 148, { radius: 16, fill: null, stroke: '#ffd56a', width: 7 }).at(COLS[0]!, y).opacity(a * o.lit!))
    out.push(...flaps(first, COLS[0]!, y, 120, { a, t, rolling: o.rolling ?? 0 }))
    for (let i = 1; i < 7; i++) out.push(...flaps(TAPE[i]!, COLS[i]!, y, small, { a }))
    for (let i = 0; i < 3; i++) out.push(...boxes([[706 + i * 34, y + 20, 13, 13]], '#ffffff', a, 6.5))
    return out
}
const newer = row('throw.new').on - 0.12
/** The second throw of both chats: the same number, another line. */
function newerBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.cloud, -440, t)]
    ;[[SECOND.steps[1]!, -232], [TEST.steps[1]!, 206]].forEach(([s, y], i) => { const step = s as (typeof SECOND.steps)[number], yy = y as number, a = go(t, newer + 0.1 + i * 0.25, 0.4), hit2_ = newer + 1.0, lit = go(t, hit2_, 0.2); out.push(...line(lineOf(step), { y: yy + 30 * (1 - a), h: 88, a, xOf: (m) => X0 + (X(m) - X0) * a, style: (_, j) => ({ a, lit: j === 0 ? 0.6 * lit : 0 }) }), ...(a > 0.9 ? [words(`${nameOf(step.token)} ${Math.round(step.p)}`, 64, '#241704', -60, yy + 2, a)] : []), ...flaps('0.03', 780, yy - 92, 60, { a: i === 0 ? a : 0 }), ...ball(X(step.u) + 14, fall(t, hit2_, yy - 150, yy - 66, 0.24), 22, t > hit2_ - 0.3 ? 1 : 0)) })
    return out
}
function testBack(t: number): Node[] {
    const u = go(t, copy, 0.6), out: Node[] = [...field(HOURS.cloud, -330, t)], linked = (i: number) => go(t, same + (i - 1) * 0.16, 0.3)
    out.push(...tape(t, A_Y, TAPE[0]!, { lit: go(t, other - 0.2, 0.3) }))
    if (u > 0.01) out.push(...tape(t, lerp(A_Y, B_Y, u), t < other ? TAPE[0]! : U1.toFixed(2), { a: Math.min(1, u * 2), lit: go(t, other - 0.2, 0.3), rolling: t > other - 0.35 && t < other + 0.25 ? 1 : 0 }))
    if (u > 0.99) {
        out.push(...arrow([COLS[0]!, A_Y + 66], [COLS[0]!, B_Y - 66], '#ffd56a', 9, go(t, other, 0.3)))
        for (let i = 1; i < 7; i++) out.push(...strokes([[[COLS[i]! - 22, -14], [COLS[i]! + 22, -14]], [[COLS[i]! - 22, 4], [COLS[i]! + 22, 4]]], '#ffffff', 7, linked(i)))
    }
    return out
}
export const THROW: Pic[] = [
    {
        at: begin,
        back: throwBack,
        things: (t, kit) => {
            const n = now(t), first = t < fresh, second = t >= back2 && t < quick, joined = go(t, joins, 0.7), born = go(t, hit + 0.02, 0.5), dimmed = (i: number) => (n.lit > 0.5 && i !== n.pick ? 'quiet' : 'plain')
            const sum = row('throw.sum').text, [left, right] = sum.split('=')
            return [
                ...(first && t < again + 0.3 ? FIRST_NAMES.map(([text, x, y], i) => name(text, text, x, y, 80, { off: again, ink: dimmed(i) })) : []),
                ...(second ? FIRST_NAMES.map(([text, x, y], i) => name(`${text}.b`, text, x, y, 80, { ink: dimmed(i), off: quick })) : []),
                ...(first || second ? [{ ...L('bars.rest', 876 - wide(row('bars.rest').text, 64) / 2, LINE_Y + 198), id: second ? 'rest.b' : 'line.rest', on: second ? back2 : begin, off: second ? quick : again, come: second ? 'fade' : 'cut', ink: n.lit > 0.5 ? 'quiet' : 'plain' } as Things[number]] : []),

                L('throw.def', HEAD_X, HEAD_Y, { width: 860, come: 'cut' }), L('throw.which', HEAD_X, HEAD_Y),
                { ...L('throw.sum', -330, LINE_Y + 198, { come: 'cut' }), text: t < cue('throw 2 78', -0.1) ? left!.trim() : `${left!.trim()} = ${right!.trim()}` } as Things[number],
                L('throw.sampling', HEAD_X, HEAD_Y - 36, { width: 660 }), L('throw.often', HEAD_X, HEAD_Y), L('throw.each', HEAD_X, HEAD_Y),
                ...(t < fresh && t > hit ? blocks(kit, 'throw.yes', ['Yes'], { x: lerp(lerp(232, -196, born), -790, joined), y: lerp(lerp(60, -134, born), 330, joined), size: lerp(lerp(60, 140, born), 72, joined), show: go(t, hit + 0.02, 0.12) }) : []),
                ...(t >= fresh && t < back2 ? blocks(kit, 'text.one', TEXT1.filter((_, i) => t >= textOn[i]!), { left: -842, y: 330, size: 72 }) : []),
                Lx('throw.schat', -880, -384), ...(t >= hit2 ? blocks(kit, 'text.two', TEXT2.filter((_, i) => t >= [hit2 + 0.1, ...THREE.map((_, k) => quick + (k + 0.72) * EACH2)][i]!), { left: -842, y: 330, size: 72 }) : []),
            ] as Things
        },
    },
    {
        at: test,
        back: testBack,
        things: (t, kit) => [
            Lx('throw.test', -880, -384), { ...Lx('throw.schat', -880, -298, { come: 'cut' }) },
            ...blocks(kit, 'old', [row('hook.two').text], { left: -880, y: -224, size: row('throw.old').px, off: row('throw.old').off }),
            Lx('throw.same', 180, B_Y + 128, {}),
            ...blocks(kit, 'new', ['Yes,', 'I', 'am', 'alive.', '...'], { left: -880, y: 296, size: row('throw.alive').px, on: ['Yes', 'I am', 'am alive', 'alive', 'alive'].map((w, i) => cue(`throw 6 ${w}`, i === 4 ? 0.4 : 0)), off: row('throw.alive').off }),
        ] as Things,
    },
    {
        at: newer, back: newerBack,
        things: (_, kit) => [
            ...blocks(kit, 'old', [row('hook.two').text], { left: -880, y: -352, size: row('throw.old').px, off: row('throw.old').off }), ...blocks(kit, 'new', ['Yes,', 'I', 'am', 'alive.', '...'], { left: -880, y: 56, size: row('throw.alive').px, off: row('throw.alive').off }),
            L('throw.new', 716, 46, { width: 400 }), L('throw.made', 716, 46, { width: 400 }),
        ] as Things,
    },
]
export { BARS, partsOf, X0 }
