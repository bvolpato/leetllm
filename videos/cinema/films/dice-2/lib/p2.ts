// Step 1: the bars. The question goes into the gate, and six bars come out of its slots, one for each lane.
import { bar, board, C, chalk, during, field, gate, go, HOURS, keys, lerp, LANE, LINE_H, LINE_Y, moved, plates, ruler, stroke, strokes, wide, X, X0, ball, clamp, hash, type HourName, type Node } from './draw'
import { LINE } from './data'
import { blocks, BOARD_X, BOARD_Y, FIRST_NAMES, HEAD_X, HEAD_Y, L, LEADERS, Lx, name, type Pic, type Things } from './kit'
import { cue, row } from './times'

const YC = 18, PITCH = 112
const start = cue('bars 0 The question', -0.1), off = row('throw.line').on
/** When each bar runs out of its slot, and for how long. */
const OUT: readonly (readonly [number, number])[] = [[cue('bars 2 I has'), 0.95], [cue('bars 2 Yes'), 0.7], [cue('bars 2 Hello'), 0.5], [cue('bars 3 As'), 0.3], [cue('bars 3 Hi'), 0.25], [row('bars.rest').on, 0.9]]
/** One move: the camera goes to the far lane, and each bar slides along its lane to the end of the one before, and then over to it. 0 is side by side, 1 is end to end. */
const puts = cue('throw 0 puts'), SLIDES = [[-0.1, 0.6], [0.15, 1.0], [0.6, 0.85], [0.95, 0.75], [1.2, 0.7], [1.4, 0.75]] as const, moves = (t: number, i: number): [along: number, over: number] => { const [at, long] = SLIDES[i]!, u = clamp((t - puts - at) / long); return [go(u, 0, 0.66), go(u, 0.5, 0.5)] }, down = (t: number) => go(t, cue('throw 0 Our small', -0.2), 1.0)
export const JOINED = puts + 2.15
const laneY = (i: number, d: number) => lerp(YC - 2.5 * PITCH, LINE_Y, d) + i * lerp(PITCH, LANE, d)
const camera = (t: number) => keys(t, -1010, [cue('bars 1', -0.2), -770, 0.9], [cue('bars 2 Each', -0.3), 0, 1.3])
const nameOfLane = (i: number, t: number): [number, number] => {
    const p = LINE[i]!, [along, over] = moves(t, i), [text, nx, ny] = FIRST_NAMES[i]!, end = go(t, OUT[i]![0], OUT[i]![1]), to = lerp(0, p.from, i === 0 ? 1 : along) + (p.to - p.from) * end, u = i === 0 ? along : over
    return [Math.min(905 - wide(text, 80) / 2, lerp(X(to) + 30 + wide(text, 80) / 2, nx, u)), lerp(Math.min(419, laneY(i, down(t))), ny, u)]
}
/** What is on the track from the first bar to the second step: both views draw from this. */
export function bars(t: number): Node[] {
    const x = camera(t), d = down(t), dark = go(t, cue('throw 0 not'), 0.5), on = go(t, cue('bars 1 gives', -0.2), 0.5) * (1 - dark), out: Node[] = []
    for (let i = 0; i < 6; i++) {
        const p = LINE[i]!, g = go(t, OUT[i]![0], OUT[i]![1]), [along, over] = moves(t, i), from = lerp(0, p.from, along), long = (p.to - p.from) * g, y = lerp(laneY(i, d), LINE_Y, i === 0 ? d : over), h = lerp(lerp(LINE_H, 72, d), LINE_H, i === 0 ? go(t, puts, 0.6) : over), peek = Math.min(5.4, (p.to - p.from) * 99) * go(t, cue('bars 1 probabilities'), 0.5) * (1 - go(t, cue('bars 2 Each'), 0.6)), first = i === 0 ? Math.max(0, go(t, cue('bars 2 one meter'), 0.4) - g * 2) : 0
        if (p.rest) { if (long > 0.02) out.push(...plates(p.from, p.from + long, (m) => X(m - p.from + from), y, h)) } else out.push(...bar(X(from), X(from + Math.max(long, first > 0 ? 1 : 0)), y, h, { hero: i === 1 && long > 1, lit: first }))
        if (peek > 0.05) out.push(...bar(X0 - 6, X0 - 6 + peek * 14, y, h, { rest: p.rest }))
    }
    const pitch = lerp(PITCH, LANE, d)
    return moved([...chalk(laneY(0, d) + 2.5 * pitch, pitch, 1, lerp(1, 0.5, d), lerp(1, 0.35, d)), ...out, ...gate(-1300, X0 - 4, laneY(0, d) + 2.5 * pitch, pitch, on)], -x, 0)
}
export const BARS: Pic[] = [{
    at: start,
    back: (t) => {
        const d = down(t), x = camera(t), hour = HOURS.cloud, edge = lerp(-352, -120, d), b = go(t, row('throw.who').on, 0.6)
        return [...field(hour, edge, t, { from: HOURS.first, u: go(t, cue('throw 0 Our small', -0.4), 2.4), turn: x }), ...bars(t), ...(b > 0.01 ? board(t, BOARD_X, BOARD_Y - 420 * (1 - b), { text: '00.00', on: 0.25 + 0.75 * go(t, cue('throw 0 A throw'), 0.3), name: 1, rolling: t > cue('throw 0 A throw') ? 1 : 0 }) : []), ...(t > JOINED - 0.3 ? strokes(LEADERS(), C.chalk, 3, 0.8 * go(t, JOINED - 0.3, 0.3)) : []), ...ruler(LINE_Y + 96, go(t, cue('throw 0 from'), 0.5), { lit: (m) => (m === 0 ? during(t, cue('throw 0 from'), cue('throw 0 to 100'), 0.2) : m === 100 ? go(t, cue('throw 0 to 100'), 0.3) : 0) }), ...bracket(t, go(t, JOINED - 0.2, 0.4)), ...ballAt(t)]
    },
    things: (t, kit) => {
        const x = camera(t), dock = lerp(-632, -557, go(t, cue('bars 0 goes'), 0.9)), gone = go(t, cue('bars 1', -0.1), 0.5)
        return [
            Lx('bars.step', -880, -384), L('bars.model', -1112 - x, YC + 4, { on: row('bars.model').on, off: row('bars.model').off }),
            ...blocks(kit, 'bars.ask', [row('hook.ask').text], { x: lerp(dock, -300, gone), y: YC + 130, size: row('bars.ask').px, show: go(t, start, 0.3) * (1 - gone), off: cue('bars 1', 0.5) }),
            Lx('bars.prob', 44, -44, { width: 820 }), Lx('bars.token', 44, -44, { width: 820 }),
            Lx('bars.scale', lerp(-790, 190, go(t, cue('bars 2 I has', -0.35), 0.5)), lerp(YC - 2.5 * PITCH, YC - 1.5 * PITCH, go(t, cue('bars 2 I has', -0.35), 0.5))),
            ...FIRST_NAMES.map(([text], i) => { const [nx, ny] = nameOfLane(i, t); return name(text, text, nx, ny, row('bars.bars').px, { on: OUT[i]![0] + OUT[i]![1] * 0.6, off: row('throw.line').off, come: 'fade' }) }),
            Lx('bars.rest', X(6.27) + 30, laneY(5, 0), { off: cue('throw 0 Our small', -0.1) }), L('bars.rest', 876 - wide(row('bars.rest').text, 64) / 2, LINE_Y + 198, { id: 'line.rest', on: JOINED - 0.35, off: row('throw.line').off }),
            L('throw.take', 430, 40), L('throw.step', 470, 298),
            L('throw.def', HEAD_X, HEAD_Y, { width: 860 }),
        ] as Things
    },
}]
/** The bracket under what has no names. */
export function bracket(t: number, a: number, from = LINE[5]!.from, y = LINE_Y + 142): Node[] { return a > 0.01 ? stroke([[X(from) + 2, y - 16], [X(from) + 2, y], [X(100) - 1, y], [X(100) - 1, y - 16]], C.chalk, 4, a) : [] }
/** The ball of the first throw, until it falls: it hangs high at the left, and then it goes over its place. */
const rise = cue('throw 0 A throw', 0.2)
export function ballAt(t: number): Node[] { return t < rise ? [] : ball(X(3) + 6 * Math.sin(t * 2.2), -90, 26, go(t, rise, 0.4)) }
export { clamp, hash, type HourName }
