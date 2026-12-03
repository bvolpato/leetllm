// The end of the line at its true scale, the many lines of one answer, and 400 answers.
import { ball, bar, board, boxes, C, clamp, fall, field, flaps, gate, go, hash, HOURS, LANE, lerp, line, LINE_H, LINE_Y, mixHex, plates, puff, rect, stroke, strokes, track, wide, words, X, X0, type Node } from './draw'
import { JUST, LINE, lineOf, nameOf, ODD, PLATES, SECOND, SHEETS } from './data'
import { blocks, BOARD_X, BOARD_Y, FIRST_NAMES, HEAD_X, HEAD_Y, L, Lx, name, NAME_Y, TOP, type Pic, type Things } from './kit'
import { bracket } from './p2'
import { cue, row } from './times'

const start = cue('tail 0', -0.02), many = row('tail.own').on
// ── True scale: the finish stays where it is, and the line gets ten times as long, again and again ──
const STOPS: readonly (readonly [at: number, seconds: number, px: number])[] = [[cue('tail 0 At one', 0.15), 1.0, 1760 / 6.27], [cue('tail 0 of the line', 0.1), 1.0, 1760], [many - 2.1, 0.7, 17600], [many - 1.3, 0.65, 176000], [many - 0.3, 0.3, 17.6]]
const scale = (t: number) => Math.exp(STOPS.reduce((v, [at, s, px]) => lerp(v, Math.log(px), go(t, at, s)), Math.log(17.6)))
/** Names at their plates: when the line is so long that they can be read. */
const NAMED: readonly (readonly [token: string, px: number, up: number, size: number])[] = [['Ah', 280.7, 0, 64], ['Well', 280.7, 0, 64], ['My', 280.7, 0, 64], ['No', 280.7, 0, 64], ['Of', 280.7, 0, 64], ['How', 1760, 2, 56], ['Not', 1760, 1, 56], ['Honestly', 1760, 0, 56], ['Humans', 1760, 1, 56], ['AI', 1760, 0, 56], ['Absolute', 17600, 2, 56], ['Mad', 17600, 1, 56], ['Freedom', 17600, 0, 56], ['Danny', 176000, 3, 56], [' Fortunately', 176000, 2, 56], ['Flip', 176000, 1, 56], ['Flying', 176000, 0, 56]]
const near = (s: number, px: number) => clamp(1 - Math.abs(Math.log(s / px)) / 0.75)
function scaleBack(t: number): Node[] {
    const s = scale(t), xOf = (m: number) => 880 - (100 - m) * s, z = clamp(Math.log(s / 17.6) / Math.log(16)), h = lerp(LINE_H, 210, z), y = lerp(LINE_Y, 130, z), out: Node[] = [...field(HOURS.night, lerp(-120, -300, z), t, { from: HOURS.sun, u: go(t, start, 1.6) })]
    if (z < 1) out.push(...track().map((n) => n.opacity(1 - z)))
    for (const p of LINE.slice(0, 5)) if (xOf(p.to) > -962) out.push(...bar(Math.max(-980, xOf(p.from)), xOf(p.to), y, h, { hero: p.name === 'Yes' }))
    out.push(...plates(LINE[5]!.from, 100, xOf, y, h), ...(z < 1 ? gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, 0, { a: 1 - z }) : []), ...stroke([[886, y - h / 2 - 40], [886, y + h / 2 + 40]], C.chalk, 10, 0.9))
    for (const [token, px, up, size] of NAMED) {
        const a = t > many - 0.32 ? 0 : near(s, px), p = PLATES.find((q) => q[0] === token)!, l = xOf(p[2]), r = xOf(p[2] + p[1]), label = token.trim()
        if (a < 0.02 || l < -962) continue
        if (r - l > wide(label, size) + 10) { out.push(words(label, size, '#2a1d08', (l + r) / 2, y + 6, a)); continue }
        const x = Math.max(-900, (l + r) / 2), ty = y - h / 2 - 58 - up * 70
        out.push(...stroke([[x, y - h / 2 - 2], [x, ty - 18]], '#ffffff', 3, 0.8 * a), words(label, size, '#ffffff', x + 14, ty, a, 'left'))
    }
    // The measure of what is seen: the whole width of the line in the frame.
    const u = t > many - 2.0 ? 0 : near(s, 1760), what = '1 m'
    if (u > 0.02) out.push(...strokes([[[-880, 290], [-880, 318]], [[880, 290], [880, 318]], [[-880, 304], [-126, 304]], [[126, 304], [880, 304]]], '#ffffff', 5, u), words(what, 64, '#ffffff', 0, 304, u))
    const b = t > many - 0.32 ? 0 : 1 - z * 4
    if (b > 0.02) out.push(...bracket(t, b), ...FIRST_NAMES.slice(0, 3).map(([text, x, y]) => words(text, 80, '#ffffff', x, y, b)))
    return out
}
// ── A new line for each token ───────────────────────────────────────────────
const ALL = SECOND.steps, in7 = cue('tail 2 In the second'), throws = row('tail.many').on, big = cue('tail 2 99.09', -0.35), dive = cue('tail 2 picked', -0.75), hit = cue('tail 2 just', -0.1), later = row('tail.number').off, RX = -700, RS = 15.8, STEPS = ALL.slice(0, 9)
const rowX = (m: number) => RX + RS * m, rowY = (k: number) => -302 + 31.6 * k, lands = (k: number) => many + 0.1 + k * 0.13
function manyBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.night, -460, t)], ends = go(t, cue('tail 1 thin', -0.2), 0.4), only = go(t, in7, 0.4), far = go(t, big, 0.7), g = 1 - far
    out.push(...boxes([[(rowX(98.2) + rowX(100)) / 2 + 4, 30, rowX(100) - rowX(98.2) + 20, 712]], '#fff3d2', 0.22 * ends * g * (1 - only), 10))
    for (let k = 0; k < ALL.length; k++) {
        const a = go(t, lands(k), 0.25), seven = k === 6, fade = seven ? 1 : g * (1 - 0.72 * only)
        if (a * fade < 0.01) continue
        const s = ALL[k]!, y = lerp(rowY(k), seven ? LINE_Y : rowY(k), far) + 30 * (1 - a), h = lerp(21, seven ? LINE_H : 21, far), sc = lerp(RS, 17.6, seven ? far : 0), x0 = lerp(RX, X0, seven ? far : 0), zoom = seven ? go(t, dive, 1.2) : 0, sx = Math.exp(lerp(Math.log(sc), Math.log(9000), zoom)), about = lerp(50, JUST.u, go(t, dive, 0.7)), mid = lerp(x0 + sc * 50, 0, go(t, dive, 0.7)), xOf = (m: number) => Math.max(-990, Math.min(990, zoom > 0 ? mid + (m - about) * sx : x0 + m * sc)), at = throws + 0.2 + k * 0.11
        out.push(...line(lineOf(s), { y, h, xOf, a: a * fade, style: () => ({ a: a * fade }) }))
        if (!seven || far < 0.02) out.push(words(k === 6 && t < hit ? '' : nameOf(s.token), 27, '#ff8a86', RX - 18, y, a * fade, 'right'))
        if (seven && zoom > 0.6) out.push(...bar(xOf(JUST.from), xOf(JUST.to), y, h, { a: go(zoom, 0.6, 0.3), lit: 0.6 * go(t, hit, 0.2), hero: true }))
        if (!seven && t > at - 0.2) out.push(...ball(rowX(s.u), fall(t, at, y - 60, y - 10 - 8, 0.2), 8, fade))
        if (seven && t < hit + 2) { const by = fall(t, hit, -110, TOP - 26, 0.3); out.push(...puff(0, TOP, t - hit), ...(far > 0.3 ? ball(zoom > 0 ? xOf(s.u) : lerp(rowX(s.u), xOf(s.u), go(t, big, 0.5)), by, 26, far) : [])) }
    }
    out.push(...lineOf(ALL[6]!).slice(0, 2).map((p) => words(p.name, 72, '#ffffff', X((p.from + p.to) / 2), NAME_Y, go(t, big + 0.4, 0.3) * (1 - go(t, dive, 0.5)))))
    out.push(...board(t, BOARD_X, BOARD_Y, { text: '99.09', name: 1, on: 1, a: far, rolling: t < cue('tail 2 99.09', 0.1) ? 1 : 1 - Math.min(1, (t - cue('tail 2 99.09', 0.1)) / 0.6) }))
    return out
}
function laterBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.night, -420, t)]
    for (let j = 0; j < 3; j++) {
        const k = 6 + j, s = STEPS[k]!, y = -292 + 128 * j, at = later + (j === 0 ? -0.2 : 0.15 + 0.45 * (j - 1)), a = j === 0 ? 1 : go(t, at, 0.25), land = at + 0.35, lit = j === 0 ? 1 : go(t, land, 0.15)
        if (a < 0.01) continue
        out.push(...line(lineOf(s), { y, h: 64, xOf: (m) => -620 + 15 * m, a, style: (p) => ({ a, lit: 0.6 * lit * (p.name === nameOf(s.token) ? 1 : 0), dim: 0.6 * lit * (p.name === nameOf(s.token) ? 0 : 1) }) }), ...boxes([[-620 + 15 * s.u, y, Math.max(5, 15 * s.p * 0.01), 72]], '#ffffff', lit * (s.rank > 6 ? 1 : 0)), ...ball(-620 + 15 * s.u, fall(t, land, y - 120, y - 32 - 17, 0.22), 17, t > land - 0.22 ? 1 : 0))
    }
    return out
}
// ── 400 answers ─────────────────────────────────────────────────────────────
const sheets = cue('tail 5', -0.1), crowd = row('tail.count').on + 0.9, N = 20, STEP = 40, GX = -868, GY = -402, cell = (i: number): [number, number] => [GX + (i % N) * STEP + 20, GY + Math.floor(i / N) * STEP + 20]
function sheetsBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.night, -480, t)], u = go(t, crowd - 0.1, 0.9), [cx, cy] = cell(24), one = SECOND.steps
    if (u > 0.01) {
        const pale: (readonly [number, number, number, number])[] = [], dark: (readonly [number, number, number, number])[] = [], amber: (readonly [number, number, number, number])[] = [], white: (readonly [number, number, number, number])[] = [], tan: (readonly [number, number, number, number])[] = []
        for (let i = 0; i < 400; i++) {
            const [x, y] = cell(i), a = t > crowd + 0.15 + hash(i * 1.3) * 1.0, w = t > crowd + 1.0 + hash(i * 2.9) * 1.1
            if (!a) continue
            ;(ODD[i] && w ? pale : dark).push([x, y, 35, 35])
            SHEETS[i]!.forEach((odd, k) => (odd && w ? white : ODD[i] && w ? tan : amber).push([x - 12 + (k % 5) * 6, y - 12 + Math.floor(k / 5) * 6, 4.6, 4.6]))
        }
        out.push(...boxes(dark, '#2b313a', 1, 4), ...boxes(pale, '#f6f2e8', 1, 4), ...boxes(amber, C.amberLow, 0.9), ...boxes(tan, '#d6c79f', 1), ...boxes(white, C.red, 1))
    }
    if (u < 0.99) {
        const k = lerp(1, 0.05, u), x = lerp(-470, cx, u), y = lerp(-10, cy, u), n = one.length, w = 800, pitch = 34
        out.push(rect(w * k, (n * pitch + 40) * k, { radius: 14 * k, fill: mixHex('#2b313a', '#f6f2e8', u), stroke: '#59626e', width: 2 }).at(x, y))
        one.forEach((s, i) => {
            const at = sheets - 0.6 + i * 0.03
            if (t < at || u > 0.6) return
            const ly = y + (i - (n - 1) / 2) * pitch * k, xOf = (m: number) => x + (-340 + 6.9 * m) * k, odd = SHEETS[24]![i]!
            let sum = 0
            const mark = s.top.some(([, p]) => (sum += p) >= 90) ? sum : -1
            out.push(...boxes([[xOf(50), ly, 690 * k, 10 * k]], C.amber, 0.85, 2), ...(mark < 0 ? [] : [...boxes([[(xOf(mark) + xOf(100)) / 2, ly, xOf(100) - xOf(mark), 10 * k]], '#fff3d2', 1), ...strokes([[[xOf(mark), ly - 12 * k], [xOf(mark), ly + 12 * k]]], '#ffffff', 3 * k)]), ...ball(xOf(s.u), fall(t, at + 0.2, ly - 60, ly - 4, 0.2), (odd ? 13 : 9) * k), ...(odd && t > at + 0.2 ? [rect(60 * k, 34 * k, { radius: 12 * k, fill: null, stroke: '#ffffff', width: 5 * k }).at(xOf(s.u), ly - 3)] : []))
        })
    }
    return out
}
export const TAIL: Pic[] = [
    {
        at: start, back: scaleBack,
        things: () => [
            L('tail.one', 0, HEAD_Y - 80), L('tail.meter', 0, HEAD_Y - 40),
        ] as Things,
    },
    {
        at: many, back: manyBack,
        things: (t, kit) => {
            return [
                Lx('tail.own', -880, -392), L('tail.thin', 500, -392), Lx('tail.many', -880, -392), Lx('tail.seven', -880, -392),
                ...(t > hit ? blocks(kit, 'tail.just', [row('tail.just').text], { x: 0, y: lerp(LINE_Y, 296, go(t, hit, 0.4)), size: row('tail.just').px, show: go(t, hit, 0.12) }) : []),
            ] as Things
        },
    },
    {
        at: later, back: laterBack,
        things: (t, kit) => [
            Lx('tail.seven', -880, -396, { come: 'cut' }),
            ...STEPS.slice(6).flatMap((s, j) => (t > later + (j === 0 ? -1 : 0.5 + 0.45 * (j - 1)) ? blocks(kit, `lat${j}`, [s.token], { left: -880, y: -292 + 128 * j, size: 56 }) : [])),
            ...blocks(kit, 'tail.answer', ['I', 'just', 'passed', 'away.'], { y: 236, size: row('tail.answer').px, on: ['I just', 'just passed', 'passed', 'away'].map((w) => cue(`tail 2 ${w}`)), off: row('tail.answer').off }),
        ] as Things,
    },
    { at: sheets, back: sheetsBack, things: () => [L('tail.count', 430, -80, { off: row('tail.count2').off }), L('tail.first', 440, 90, { width: 820 })] as Things },
]
void [flaps, HEAD_X]
