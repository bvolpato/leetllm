// Step 4: top-p. A gate slides along the line and counts: 49, 78, 91, stop. What is behind it is cut.
import { ball, bar, board, boxes, C, clamp, dashes, dial, dog, during, fall, field, gate, go, HOURS, keys, LANE, lerp, line, LINE_H, LINE_Y, man, moved, plates, puff, rect, ruler, stop, stroke, strokes, track, words, X, X0, type Node } from './draw'
import { CUT, KEPT7, LINE, lineOf, nameOf, partsOf, SECOND, type Part } from './data'
import { blocks, BOARD_X, BOARD_Y, FIRST_NAMES, HEAD_X, HEAD_Y, L, Lx, name, NAME_Y, TOP, type Pic, type Things } from './kit'
import { cue, row } from './times'

const start = cue('tail 3', -0.02), ENDS = LINE.slice(0, 3).map((p) => p.to), at49 = cue('tail 3 49'), at78 = cue('tail 3 78'), at91 = cue('tail 3 91'), cut = cue('tail 4 Cut'), wider = row('tail.three').on, lower = cue('tail 6 Lower', -0.3), stay = cue('tail 6 only', 0.05), take = row('tail.take').on, seventh = row('tail.same').on - 0.25, body = row('tail.body').on
/** Where the gate of top-p is, in meters. */
export const gateAt = (t: number): number => keys(t, 0, [cue('tail 3 keep'), 8, 1.2], [at49 - 1.35, ENDS[0]!, 1.45], [at78 - 0.62, ENDS[1]!, 0.72], [at91 - 0.5, ENDS[2]!, 0.6], [stay - 0.35, ENDS[1]!, 0.7], [take, ENDS[2]!, 0.8])
function cutBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.night, -120, t), ...track(), ...gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, 0)], g = gateAt(t), w = go(t, wider - 0.1, 1.0) * (1 - go(t, lower, 0.6)), stretch = lerp(1, 100 / ENDS[2]!, w), second = go(t, stay + 0.25, 0.3) * (1 - go(t, take, 0.4)), walk = t > at49 - 1.4 && t < at91 + 0.1
    LINE.forEach((p, i) => {
        const gone = i > 2 ? t - cut - 0.1 - (i - 3) * 0.16 : i === 2 ? (second > 0 ? t - stay - 0.3 : -1) : -1, back = i === 2 ? go(t, take, 0.4) : i > 2 ? 0 : 1, fallen = Math.max(0, gone), dy = 900 * fallen * fallen, a = gone > 0 ? Math.max(0, 1 - fallen * 1.6) * (1 - back) + back * (i === 2 ? 1 : 0) : 1, kept = i < 3 && t > at49 - 1.4 ? clamp((g - p.from) / (p.to - p.from)) : 0
        if (a < 0.01) return
        const y = LINE_Y + (gone > 0 && back < 0.5 ? dy : 0), x0 = X(p.from * stretch), x1 = X(p.to * stretch)
        out.push(...(p.rest ? plates(p.from, p.to, (m) => X(m) + 0.12 * dy, y, LINE_H, { a }) : bar(x0 + (gone > 0 && back < 0.5 ? 0.1 * dy : 0), x1 + (gone > 0 && back < 0.5 ? 0.1 * dy : 0), y, LINE_H, { a, hero: p.name === 'Yes' })))
        if (kept > 0.01 && t < cut) out.push(...boxes([[lerp(x0, x1, kept / 2), LINE_Y + LINE_H / 2 + 12, (x1 - x0) * kept - 4, 10]], '#ffffff', 1, 4))
    })
    const mark = lerp(90, 75, go(t, cue('tail 6 to 75', -0.1), 0.5)), m = go(t, cue('tail 3 At 90', 0.05), 0.4) * (1 - during(t, wider - 0.1, lower, 0.4)) * (1 - go(t, take - 0.1, 0.3))
    out.push(...ruler(LINE_Y + 96, 0.8, { only: [0, 10, 20, 30, 40, 50, 60, 70, 80, 100] }), ...strokes(dashes([X(mark), LINE_Y - 66], [X(mark), LINE_Y + 70], 16), '#ffffff', 5, m), words(mark > 89.9 ? '90' : '75', 64, '#ffffff', X(mark), LINE_Y + 112, mark > 89.9 || mark < 75.1 ? m : 0))
    const gx = X(g) * 1, shown = go(t, cue('tail 3 keep', -0.3), 0.4) * (1 - during(t, wider, lower + 0.1, 0.35))
    out.push(...stop(gx, LINE_Y, 150, shown), ...man(gx - 92, 424, 176, { a: shown, color: '#2a323c', rim: '#8b9bb0', step: walk ? t * 9 : 0 }), ...dog(gx - 210, 424, 70, { a: shown, color: '#6d5034', rim: '#a9855c', step: walk ? t * 11 : 0 }), ...moved([...strokes([[[-44, -88], [0, -62]]], '#8b9bb0', 8), rect(58, 40, { radius: 6, fill: '#d9dde2', stroke: '#6d737b', width: 3 }).at(6, -44), rect(26, 26, { radius: 13, fill: '#20252b', stroke: '#8b9bb0', width: 4 }).at(6, -14)], gx - 20, 424, shown))
    return out
}
// ── The seventh throw of the second chat, with top-p 0.9 ────────────────────
const SEVEN = lineOf(SECOND.steps[6]!), KEPT = partsOf(KEPT7.map(([n]) => nameOf(n)), KEPT7.map(([, p]) => p), false), SUM = KEPT[3]!.to, hit = seventh + 1.6
function sevenBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.night, -120, t), ...track(), ...gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, 0)], off = t - seventh - 0.5, w = go(t, seventh + 0.85, 0.4), k = lerp(1, 100 / SUM, w), u = go(t, hit, 0.15), dy = off > 0 ? 900 * off * off : 0
    out.push(...line(KEPT.map((p): Part => ({ ...p, from: p.from * k, to: p.to * k })), { style: (_, i) => ({ lit: i === 3 ? 0.7 * u : 0, dim: i === 3 ? 0 : 0.75 * u }) }))
    if (off < 0.6) out.push(...SEVEN.slice(4).flatMap((p) => bar(X(p.from) + 0.1 * dy, X(p.to) + 0.1 * dy, LINE_Y + dy, LINE_H, { rest: p.rest, a: Math.max(0, 1 - Math.max(0, off) * 1.8) })))
    out.push(...stop(X(SUM), LINE_Y, 150, 1 - w), ...ruler(LINE_Y + 96, 0.8), ...board(t, BOARD_X, BOARD_Y, { text: '99.09', name: 1, on: 1 }), ...stroke([[X(98.3), TOP - 2], [X(98.3), -44]], C.chalk, 3, u), words('have', 80, '#ffffff', 770, -84, u), ...puff(X(99.09), TOP, t - hit), ...ball(X(99.0862), fall(t, hit, -110, TOP - 24, 0.26), 24))
    return out
}
const FULL = CUT.text
function answerBack(t: number): Node[] { return [...field(HOURS.night, -140, t), ...man(-760, 420, 190, { color: '#2a323c', rim: '#8b9bb0' }), ...dog(-640, 420, 84, { up: go(t, body + 1.5, 0.6), color: '#6d5034', rim: '#a9855c' })] }
const last = cue('tail 8', -0.02)
function doBack(t: number): Node[] {
    const d = keys(t, 1, [cue('tail 8 temperature', -0.1), 0.5, 0.9]), g = keys(t, ENDS[2]!, [cue('tail 8 or', 0.1), ENDS[1]!, 0.8]), xOf = (m: number) => 80 + 7.6 * m, lit1 = during(t, cue('tail 8 lower'), cue('tail 8 or'), 0.3), lit2 = go(t, cue('tail 8 or'), 0.3)
    return [...field(HOURS.night, -480, t), ...moved(dial(-480, 70, 360, d), 0, 0, 1 - 0.65 * lit2), ...moved([...line(LINE, { xOf, y: 70, h: 110, style: (p, i) => ({ dim: p.to > g + 0.1 && i > 0 ? 0.9 : 0, hero: p.name === 'Yes' }) }), ...stop(xOf(g), 70, 230)], 0, 0, 1 - 0.65 * lit1)]
}
const cutThings = (t: number): Things => {
            const w = go(t, wider - 0.1, 1.0) * (1 - go(t, lower, 0.6)), stretch = lerp(1, 100 / ENDS[2]!, w), mids = [0, 1, 2].map((i) => X((LINE[i]!.from + LINE[i]!.to) / 2 * stretch)), helloGone = t > stay + 0.25 && t < take
            return [
                ...[0, 1, 2].map((i) => { const p = LINE[i]!; return name(FIRST_NAMES[i]![0], `${p.name} ${w > 0.5 ? [53, 32, 15][i] : Math.round(p.to - p.from)}`, i === 2 ? lerp(525, mids[2]! - 10, w) : mids[i]!, NAME_Y, 72, { show: i === 2 && helloGone ? 0 : 1 }) }),
                L('tail.step', HEAD_X, HEAD_Y, {}), L('tail.def', 0, HEAD_Y, {}),
                ...[0, 1, 2].map((i) => ({ ...L('tail.sum', X(ENDS[i]!), -104, { part: i }), on: [at49, at78, at91][i]! }) as Things[number]),
                L('tail.lower', HEAD_X, HEAD_Y), L('tail.take', 0, HEAD_Y, { off: seventh }),
            ] as Things
        }
export const TOPP: Pic[] = [
    {
        at: start, back: cutBack, things: cutThings,
    },
    { at: cue('tail 6', -0.35), back: cutBack, things: cutThings },
    {
        at: seventh, back: sevenBack,
        things: (t) => { const w = go(t, seventh + 0.85, 0.4), k = lerp(1, 100 / SUM, w); return [
            L('tail.take', HEAD_X, HEAD_Y + 30, { come: 'cut', on: seventh, width: 720 }), Lx('tail.same', -880, -396),
            ...KEPT.slice(0, 2).map((p) => name(`k.${p.name}`, p.name, X((p.from + p.to) / 2 * k), NAME_Y, 80)),
        ] as Things },
    },
    {
        at: body, back: answerBack,
        things: (_, kit) => { const a = row('tail.body').text, b = row('tail.body2').text; return [
            ...blocks(kit, 'before', [FULL.slice(0, 15)], { left: -880, y: -300, size: 48 }),
            ...blocks(kit, 'tail.body', [a], { left: -880, y: -150, size: row('tail.body').px, most: 1760, on: [body - 0.1], off: row('tail.body2').off }), ...blocks(kit, 'tail.body2', [b], { left: -880, y: 10, size: row('tail.body2').px, most: 1760, on: [row('tail.body2').on], off: row('tail.body2').off }),
        ] as Things },
    },
    { at: last, back: doBack, things: () => [L('tail.do', 0, HEAD_Y - 10, {})] as Things },
]
