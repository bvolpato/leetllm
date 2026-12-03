// Step 3: temperature. A number on a dial, one setting and one result at a time, and the same ball at 51.18.
import { arrow, ball, bar, boxes, C, dashes, dial, during, fall, field, flaps, gate, go, HOURS, keys, LANE, lerp, line, LINE_H, LINE_Y, puff, rain, strokes, stroke, track, wide, words, X, X0, type Node } from './draw'
import { FIRST, LINE, lineAt, type Part } from './data'
import { blocks, BOARD_X, FIRST_NAMES, HEAD_X, HEAD_Y, HIGH_Y, L, Lx, name, NAME_Y, TOP, type Pic, type Things } from './kit'
import { bracket } from './p2'
import { cue, row } from './times'

export const U = FIRST.steps[0]!.u, start = cue('temperature 0', -0.02), low = cue('temperature 1 the longest', -0.1), high = cue('temperature 2 all bars', -0.1)
export const hits = [cue('temperature 0 picks', 0.1), cue('temperature 1 picks', 0.1), cue('temperature 2 picks', 0.1)] as const, three = cue('temperature 3', 0), zero = row('temp.zero').on
/** The setting: 1, then 0.5, then 2. */
export const setting = (t: number): number => keys(t, 1, [low - 0.35, 0.5, 1.5], [high - 0.2, 1, 0.5], [high + 0.25, 2, 1.5])
/** Where the names stand at 0.5, 1 and 2: each is over its bar, or at a leader. */
const M2 = lineAt(2), M05 = lineAt(0.5), mid = (p: Part) => X((p.from + p.to) / 2), right = (text: string, x: number) => x - wide(text, 72) / 2, left = (text: string, x: number) => x + wide(text, 72) / 2
const AT = (): Record<'half' | 'one' | 'two', readonly (readonly [number, number])[]> => ({
    half: [[mid(M05[0]!), NAME_Y], [mid(M05[1]!), NAME_Y], [776, HIGH_Y], [800, HIGH_Y], [838, HIGH_Y]], one: FIRST_NAMES.map(([, x, y]) => [x, y] as const),
    two: [[mid(M2[0]!), NAME_Y], [right('Yes 7', -594), -72], [left('Hello 4', -582), -152], [left('As 2', -530), -72], [left('Hi 1', -502), NAME_Y]],
})
export function names(t: number): { text: string; x: number; y: number; a: number; foot: number }[] {
    const T = setting(t), parts = lineAt(T), at = AT(), u = T < 1 ? (1 - T) / 0.5 : 0, v = T > 1 ? T - 1 : 0
    return parts.slice(0, 5).map((p, i) => { const [x1, y1] = at.one[i]!, [x0, y0] = at.half[i]!, [x2, y2] = at.two[i]!; return { text: `${p.name} ${Math.round(p.to - p.from)}`, x: x1 + (x0 - x1) * u + (x2 - x1) * v, y: y1 + (y0 - y1) * u + (y2 - y1) * v, a: (i < 3 ? 1 : t > low && v < 0.5 ? 0 : 1 - Math.min(1, u * 2)) * (1 - during(v, 0.02, 0.86, 0.12)), foot: mid(p) } })
}
function settingBack(t: number): Node[] {
    const T = setting(t), parts = lineAt(T), k = t < low - 0.4 ? 0 : t < high - 0.4 ? 1 : 2, hit = hits[k]!, pick = [1, 0, 5][k]!, u = go(t, hit, 0.2) * (k === 0 ? 1 - go(t, low - 0.7, 0.4) : k === 1 ? 1 - go(t, high - 0.6, 0.4) : 1), said = go(t, cue('temperature 0 51.18', -0.15), 0.4), out: Node[] = []
    out.push(...field(HOURS.sun, -120, t, { from: HOURS.rain, u: go(t, start, 2.4) }), ...rain(t, 0.4 * (1 - go(t, start, 2))), ...track())
    out.push(...line(parts, { style: (p, i) => ({ lit: i === pick ? 0.7 * u * (p.rest ? 0.4 : 1) : 0, dim: i === pick ? 0 : 0.7 * u, hero: p.name === 'Yes' }) }), ...gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, 0))
    const was = Math.max(go(t, low, 0.4) * (1 - go(t, high - 0.2, 0.3)), go(t, high + 0.3, 0.4))
    out.push(...strokes([LINE[0]!, LINE[1]!, LINE[2]!].flatMap((p) => dashes([X(p.to), LINE_Y + LINE_H / 2 + 6], [X(p.to), LINE_Y + LINE_H / 2 + 54], 12)), C.chalk, 4, 0.75 * was))
    for (const n of names(t)) if (n.y < NAME_Y - 20 && n.a > 0.05) out.push(...stroke([[n.foot, TOP - 2], [n.foot, n.y + (Math.abs(n.foot - n.x) < wide(n.text, 72) / 2 ? 38 : 4)], ...(Math.abs(n.foot - n.x) < wide(n.text, 72) / 2 ? [] : [[n.x + (n.foot > n.x ? 1 : -1) * (wide(n.text, 72) / 2 + 8), n.y + 4] as [number, number]])], C.chalk, 3, 0.8 * n.a * (1 - 0.5 * u)))
    out.push(...bracket(t, (T < 1 ? 1 - (1 - T) / 0.5 : 1) * (1 - 0.3 * u), parts[5]!.from), ...dial(-790, -276, 200, keys(t, 1, [low - 0.45, 0.5, 0.8], [high - 0.45, 2, 1.2])), ...flaps('51.18', BOARD_X, -330, 110, { a: said }), words(':', 110, '#ffffff', BOARD_X + 182, -332, said))
    out.push(...strokes(dashes([X(U), -40], [X(U), LINE_Y + LINE_H / 2 + 20], 18), '#ffffff', 3.5, 0.75 * said))
    const up = k === 0 ? go(t, low - 0.7, 0.5) : k === 1 ? go(t, high - 0.6, 0.5) : 0, y = lerp(fall(t, hit, -92, TOP - 26, 0.28), -92, up)
    out.push(...puff(X(U), TOP, t - hit), ...(k === 2 && t > hit ? boxes([[X(U), LINE_Y, 4, LINE_H + 8]], '#ffffff', 1) : []), ...ball(X(U), y, 26, said))
    return out
}
// ── Three lines, one ball ───────────────────────────────────────────────────
const ROWS = [{ T: 0.5, y: -232, pick: 'I', i: 0 }, { T: 1, y: 4, pick: 'Yes', i: 1 }, { T: 2, y: 240, pick: 'Language', i: 5 }] as const
function threeBack(t: number): Node[] {
    const out: Node[] = [...field(HOURS.sun, -420, t), ...strokes([[[X0, -300], [X0, 300]], [[X(100) + 4, -300], [X(100) + 4, 300]]], C.chalk, 8, 0.7)], u = go(t, three, 0.6), longest = go(t, cue('temperature 3 The longest', -0.05), 0.4), taken = go(t, cue('temperature 3 take it', -0.1), 0.4)
    for (const r of ROWS) {
        const y = r.T === 2 ? lerp(LINE_Y, r.y, u) : r.y, a = r.T === 2 ? 1 : go(t, three + (r.T === 1 ? 0.15 : 0.3), 0.4), parts = lineAt(r.T), bright = Math.max(longest * (1 - go(t, zero - 0.5, 0.4)), taken)
        out.push(...line(parts, { y, h: 82, a, style: (p, i) => ({ lit: i === 0 ? 0.65 * bright : 0, dim: i === 0 ? 0 : 0.62 * bright, hero: p.name === 'Yes' }) }))
        for (const p of parts.slice(0, 3)) if (X(p.to) - X(p.from) > wide(p.name, 52) + 18) out.push(words(p.name, 52, '#241704', mid(p), y + 4, a))
    }
    const drop = (t - three - 0.35) / 0.9, yb = lerp(-420, ROWS[2].y - 41 - 22, Math.min(1, Math.max(0, drop)) ** 1.3)
    out.push(...strokes(dashes([X(U), -380], [X(U), ROWS[2].y + 41], 18), '#ffffff', 3.5, 0.75 * u))
    for (const r of ROWS) out.push(...puff(X(U), r.y - 41, t - three - 0.35 - 0.9 * (((r.y + 420 - 63) / (ROWS[2].y + 420 - 63)) ** (1 / 1.3))))
    out.push(...(drop > 0 ? ball(X(U), yb, 22) : []))
    const d = go(t, zero - 0.5, 0.4)
    out.push(...dial(560, -346, 124, keys(t, 0.5, [zero - 0.2, 0, 0.6]), d), ...arrow([664, -346], [728, -346], '#ffffff', 8, taken))
    return out
}
export const TEMPERATURE: Pic[] = [
    {
        at: start, back: settingBack,
        things: (t) => {
            const k = t < low - 0.4 ? 0 : t < high - 0.4 ? 1 : 2, pick = [1, 0, 5][k]!, u = t > hits[k]!, rest = row('temp.rest').text, shown = names(t)
            const result = (id: string) => ({ ...L(id, BOARD_X, -192), text: row(id).text.split(':')[1]!.trim(), on: hits[['temp.yes', 'temp.i', 'temp.others'].indexOf(id)]!, off: Math.min(row(id).off, id === 'temp.yes' ? low - 0.4 : id === 'temp.i' ? high - 0.4 : row(id).off) }) as Things[number]
            return [
                ...shown.map((n, i) => name(FIRST_NAMES[i]![0], n.text, n.x, n.y, 72, { show: n.a, ink: u && i !== pick ? 'quiet' : 'plain' })),
                L('bars.rest', 876 - 379, LINE_Y + 198, { id: 'line.rest', on: start, off: low, ink: u && k === 0 ? 'quiet' : 'plain' }),
                { ...Lx('temp.rest', -390, LINE_Y + 200), text: rest.split('>')[0]!.trim() } as Things[number], { ...Lx('temp.rest', -390 + wide(rest.split('>')[0]!.trim(), 80) + 24, LINE_Y + 200, { id: 'temp.rest77', on: cue('temperature 2 77', -0.2) }), text: `→ ${rest.split('>')[1]!.trim()}` } as Things[number],
                Lx('temp.step', -640, -276, { width: 460 }), L('temp.def', -468, -126),
                Lx('temp.one', -640, -276, { width: 460 }), Lx('temp.half', -640, -276, { width: 460, on: low - 0.4 }), Lx('temp.two', -640, -276, { width: 460, on: high - 0.4 }),
                L('greedy.how', 120, HEAD_Y, { come: 'cut' }),
                result('temp.yes'), result('temp.i'), result('temp.others'),
                ...(k === 2 ? [name('Language', 'Language', 216, NAME_Y, 64, { on: hits[2], come: 'cut' })] : []),
            ] as Things
        },
    },
    {
        at: three, back: threeBack,
        things: (t, kit) => [
            ...ROWS.flatMap((r) => [name(`T${r.T}`, String(r.T), -876, r.y - 84, 80, { align: 'left', on: three + 0.3, come: 'fade' }), name(`P${r.T}`, r.pick, 60, r.y - 84, 80, { align: 'left', on: three + 0.5 + (r.y + 232) / 700, come: 'fade' })]),
            L('temp.order', 0, 344), L('temp.zero', 0, 344),
            ...(t > cue('temperature 3 take it', -0.1) ? blocks(kit, 'taken', ['I'], { x: 800, y: -346, size: 84, show: go(t, cue('temperature 3 take it', -0.1), 0.3) }) : []),
        ] as Things,
    },
]
void [bar, HEAD_X, during]
