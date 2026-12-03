// Chance off: greedy decoding. It can loop, and it can be wrong. Then some chance again.
import { ball, bar, board, boxes, C, circle, dial, dog, during, fall, field, gate, go, hash, HOURS, keys, LANE, lerp, line, LINE_Y, linearGradient, man, moved, Node, rain, rect, ruler, stop, stroke, strokes, track, words, X, X0 } from './draw'
import { FIRST, LINE } from './data'
import { blocks, BOARD_X, BOARD_Y, FIRST_NAMES, HEAD_X, HEAD_Y, L, LEADERS, name, type Pic, type Things } from './kit'
import { bracket } from './p2'
import { cue, row } from './times'

const off = cue('greedy 0 chance'), longest = row('greedy.name').on, steps_ = cue('greedy 1', -0.05), shelter = cue('greedy 3', -0.02), back = cue('greedy 5', -0.02)
/** The concrete steps from the front: `k` is the scale, and (x, y) is where the first step is on the picture. */
function steps(x: number, y: number, k: number, pitch: number, n = 60, high = -560): Node[] {
    const out: Node[] = [], tops: (readonly [number, number, number, number])[] = [], lines: [number, number][][] = []
    for (let i = -2; i < n; i++) { const top = y - i * pitch * k; if (top < high || top > 700) continue; tops.push([x, top + 10 * k, 2100, 20 * k]); lines.push([[-1000, top], [1000, top]]) }
    out.push(...boxes(tops, '#000000', 0.35), ...strokes(lines, '#d7dee8', Math.max(1, 3 * k), 0.28))
    return out
}
/** One sentence as a pale block with red letters, in the units of its group. */
const said = (s: string, size: number, x: number, y: number, w: number): Node[] => [rect(w, size * 1.46, { radius: size * 0.16, fill: linearGradient([0, -size * 0.7], [0, size * 0.7], [[0, '#ffffff'], [1, '#e4dfd4']]), stroke: null }).at(x, y), words(s, size, C.red, x, y - size * 0.06)]
const ROUNDS = 111, PITCH = 156, FIRST_Y = 78, A = 'I am not dead.', B = 'I am alive.', WA = 640, WB = 500
const run = cue('greedy 2 alive#2', 0.35), far = go
/** Round i of the loop: its place in the units of the near view. 37 rounds on each of three sides. */
const place = (i: number): [number, number] => [[0, 4150, -4150][Math.floor(i / 37)]!, FIRST_Y - (i % 37) * PITCH]
const landed = (i: number): number => (i === 0 ? cue('greedy 2 I am') : i === 1 ? cue('greedy 2 I am not dead#2') : run + 0.12 + 1.15 * Math.sqrt((i - 1) / ROUNDS))
function loop(t: number): Node[] {
    const z = far(t, run, 1.4), k = Math.exp(lerp(0, Math.log(0.138), z)), oy = lerp(0, 360, z), out: Node[] = [], g = new Node().at(0, oy).set('sx', k).set('sy', k), seen = Array.from({ length: ROUNDS }, (_, i) => i).filter((i) => t >= landed(i) - (i < 2 ? 0 : 0.02))
    out.push(...steps(0, 78 + 58 * k + oy - 0, k, PITCH))
    if (k > 0.4) for (const i of seen.slice(0, 14)) { const [x, y] = place(i), b = i < 2 ? (i === 0 ? cue('greedy 2 I am alive') : cue('greedy 2 I am alive#2')) : landed(i), d = (at: number) => -60 * (1 - go(t, at - 0.15, 0.2)); g.add(...moved(said(A, 80, x - 290, y + d(landed(i)), WA), 0, 0, go(t, landed(i) - 0.15, 0.12)), ...moved(said(B, 80, x + 330, y + d(b), WB), 0, 0, go(t, b - 0.15, 0.12))) }
    else { const pale: (readonly [number, number, number, number])[] = [], red: (readonly [number, number, number, number])[] = []; for (const i of seen) { const [x, y] = place(i); pale.push([x - 290, y, WA, 117], [x + 330, y, WB, 117]); for (const [c, w] of [[-520, 60], [-420, 110], [-280, 130], [-110, 170], [160, 60], [260, 110], [440, 200]] as const) red.push([x + c, y - 4, w, 46]) } g.add(...boxes(pale, '#f3eee3', 1, 14), ...boxes(red, C.red, 0.9, 10)) }
    out.push(g)
    return out
}
/** Rows of words that cannot be read: a pattern that repeats, or one that does not. */
function rows(t: number): Node[] {
    const pale: (readonly [number, number, number, number])[] = [], weak: (readonly [number, number, number, number])[] = [], red: (readonly [number, number, number, number])[] = [], redWeak: (readonly [number, number, number, number])[] = [], pink: (readonly [number, number, number, number])[] = []
    for (let r = 0; r < 24; r++) {
        const behind = r >= 16, loops = behind && r % 2 === 0, y = behind ? 108 - (r - 16) * 8 : 372 - r * 17, h = behind ? 6 : 12, broke = cue('greedy 5 chance', 0.35) + (behind ? r - 10 : r) * 0.075, u = !loops && t > broke ? 1 : 0, period = [26, 44, 60, 70, 26, 44, 74], second = (i: number) => !u && i % 7 > 3
        for (let x = -860, i = 0; x < 860; i++) { const w = u ? 22 + 74 * hash(i * 3.7 + r * 11.3) : period[i % 7]!, kick = !loops && t > broke && t < broke + 0.25 ? 8 * Math.sin((t - broke) * 40 + i) : 0; if (x + w > 880) break; (behind ? weak : second(i) ? pink : pale).push([x + w / 2, y + kick, w, h]); (behind ? redWeak : red).push([x + w / 2, y + kick, w * 0.62, h * 0.4]); x += w + 7 }
    }
    return [...boxes(weak, '#8d8b86', 0.5, 2), ...boxes(redWeak, '#7c2530', 0.7, 2), ...boxes(pale, '#f3eee3', 1, 4), ...boxes(pink, '#e7a59f', 1, 4), ...boxes(red, C.red, 0.85, 3)]
}
const grape = (x: number, y: number, r: number): Node[] => [circle(r, { fill: linearGradient([-r, -r], [r, r], [[0, '#8f78c9'], [1, '#3a2566']]), stroke: '#241443', width: 2 }).at(x, y), circle(r * 0.26, { fill: '#ffffff', stroke: null }).at(x - r * 0.35, y - r * 0.4).opacity(0.7)]
/** The shelter: a wall, a bench, the man from behind with his dog, a bag of grapes. */
function bench(t: number): Node[] {
    const shut = go(t, cue('greedy 3 says yes', 0.1), 0.5), calm = go(t, cue('greedy 4 not always'), 0.6)
    return [...field(HOURS.rain, 120, t), ...rain(t, 0.8), rect(1500, 1080, { fill: linearGradient([0, -540], [0, 540], [[0, '#2b2a2a'], [1, '#1a1918']]), stroke: null }).at(250, 0), ...strokes([-260, -60, 140, 340, 540, 740, 940].map((x) => [[x, -540], [x, 540]]), '#000000', 4, 0.3), rect(1960, 30, { fill: '#3a3531', stroke: null }).at(0, -440 - 90), rect(1960, 22, { fill: '#4d443b', stroke: null }).at(0, 412), rect(1960, 8, { fill: '#6b5f52', stroke: null }).at(0, 403),
        ...man(-716, 640, 700, { color: '#2b333d', rim: '#8fa0b5' }), ...dog(-560 + 40 * calm, 402, 190, { up: 0.5 + 0.5 * (1 - calm), color: '#7d5b3a', rim: '#a9855c', flip: calm > 0.5, step: 0.4 * Math.sin(t * 2) }), ...moved([...[[0, 0], [26, 4], [-24, 6], [12, -22], [-12, -20]].flatMap(([x, y]) => grape(x!, y!, 19)), new Node([]).at(0, 0)], -330, 378, 1), ...grape(-236, 386 - 0, 17).map((n) => n.opacity(1 - shut)), ...(shut > 0.01 ? moved([...strokes([[[-330, 130], [-100, 10], [0, 0]]], '#2b333d', 64), ...strokes([[[-110, 14], [-6, 0]]], '#394450', 50), ...boxes([[14, 6, 74, 62]], '#c99a76', 1, 26), ...strokes([[[26, -8], [56, 2]], [[28, 8], [58, 16]], [[24, 22], [50, 30]]], '#c99a76', 20), ...strokes([[[20, 2], [50, 8]], [[22, 16], [50, 22]]], '#8f6a4c', 3)], lerp(-420, -266, shut), lerp(330, 366, shut), shut) : [])]
}
export const GREEDY: Pic[] = [
    {
        at: cue('greedy 0', -0.02),
        back: (t) => {
            const u = go(t, longest, 0.4)
            return [...field(HOURS.rain, -120, t, { from: HOURS.cloud, u: go(t, off, 3) }), ...track(), ...line(LINE, { style: (p, i) => ({ lit: i === 0 ? 0.7 * u : 0, dim: i === 0 ? 0 : 0.85 * u, hero: p.name === 'Yes' }) }), ...gate(-1300, X0 - 4, LINE_Y + 2.5 * LANE, LANE, 0), ...strokes(LEADERS(), C.chalk, 3, 0.8 * (1 - 0.6 * u)), ...bracket(t, 1 - 0.5 * u), ...ruler(LINE_Y + 96, 0.7), ...board(t, BOARD_X, lerp(BOARD_Y, BOARD_Y + 120, go(t, off + 1.0, 0.9)), { text: FIRST.steps[0]!.u.toFixed(2), on: 1 - go(t, off, 0.4), name: 1, fold: go(t, off + 0.9, 0.9) }), ...rain(t, go(t, off + 1, 3))]
        },
        things: (t, kit) => [
            ...FIRST_NAMES.map(([text, x, y], i) => name(text, text, x, y, 80, { ink: t > longest && i > 0 ? 'quiet' : 'plain' })), L('bars.rest', 876 - wideRest(), LINE_Y + 198, { id: 'line.rest', on: cue('greedy 0', -0.02), off: steps_, come: 'cut', ink: t > longest ? 'quiet' : 'plain' }),
            L('greedy.off', HEAD_X, HEAD_Y), L('greedy.name', HEAD_X, HEAD_Y, { width: 1000, off: steps_ }),
            ...(t > longest + 0.3 ? blocks(kit, 'greedy.i', ['I'], { x: -453, y: lerp(LINE_Y, 290, go(t, longest + 0.3, 0.5)), size: 110, show: go(t, longest + 0.3, 0.15) }) : []),
        ] as Things,
    },
    {
        at: steps_,
        back: (t) => { const z = go(t, run, 1.4); return [...field(HOURS.rain, 900, t), ...(t < cue('greedy 2') - 0 && z < 0.01 ? steps(0, 136, 1, PITCH) : loop(t)), ...rain(t, 0.9)] },
        things: (t, kit) => [
            L('greedy.name', HEAD_X, HEAD_Y + 46, { width: 1000, on: steps_, come: 'cut', off: row('greedy.name').off }),
            ...(t < run ? blocks(kit, 'greedy.start', [row('greedy.start').text], { left: -610, y: 244, size: row('greedy.start').px, on: [row('greedy.start').on] }) : []),
            L('greedy.tag', 440, 244),
        ] as Things,
    },
    {
        at: shelter,
        back: (t) => [...bench(t), ...(t > row('greedy.wrong').on - 0.2 && t < row('greedy.likely').on ? [rect(120, 190, { radius: 16, fill: linearGradient([-60, 0], [60, 0], [[0, '#15181c'], [1, '#3a414b']]), stroke: C.line, width: 4 }).at(-246, 206), rect(16, 130, { radius: 6, fill: C.glow, stroke: null }).at(-200, 206)] : [])],
        things: (t, kit) => {
            const quote = row('greedy.cornell').text, cut = quote.lastIndexOf('"') + 1, on = row('greedy.cornell').on, gone = row('greedy.sheet').off
            return [
                L('greedy.wrongly', 330, -240),
                { kind: 'paper', id: 'sheet', x: 340, y: -232, w: 1130, h: 290, on, off: gone, text: `${quote.slice(0, cut).replace('threatening ', 'threatening\n')}\n${quote.slice(cut).trim()}`, size: 56, ink: '#17191d' },
                ...blocks(kit, 'greedy.ask', [row('greedy.ask').text], { x: 340, y: 20, size: row('greedy.ask').px, on: [row('greedy.ask').on], off: row('greedy.ask').off }),
                ...blocks(kit, 'greedy.wrong', ['Yes, dogs can eat grapes,'], { x: 290, y: 156, size: row('greedy.wrong').px, on: [row('greedy.wrong').on], off: row('greedy.wrong').off }), ...blocks(kit, 'greedy.wrongb', ['but in moderation.'], { x: 290, y: 262, size: row('greedy.wrong').px, on: [row('greedy.wrong').on + 0.15], off: row('greedy.wrong').off }),
                { kind: 'mark', id: 'cross', of: 'cross', x: 824, y: 208, size: 120, on: row('greedy.wrong').on + 0.5, off: row('greedy.wrong').off },
                L('greedy.likely', 300, 190),
            ] as Things
        },
    },
    {
        at: back,
        back: (t) => {
            const how = row('greedy.how').on, u = go(t, how - 0.1, 0.6), rise = go(t, cue('greedy 5 With enough', -0.1), 0.7), hit = cue('greedy 5 chance', 0.3)
            return [...field(HOURS.rain, 900, t), ...steps(0, 380, 0.24, PITCH, 30, -170), ...moved(rows(t), 0, 0, (1 - 0.55 * go(t, row('greedy.free').on + 1.2, 0.6)) * (1 - 0.8 * u)), ...rain(t, 0.9 - 0.6 * go(t, back + 2, 4)), ...board(t, BOARD_X, lerp(BOARD_Y + 120, BOARD_Y, rise), { text: '00.00', rolling: t < hit ? 1 : 1, on: 0.3 + 0.7 * rise, fold: 1 - rise, a: 1 - u }), ...(t < how ? ball(-640, fall(t, hit, -180, 60, 0.3), 30, (1 - go(t, hit + 0.8, 0.3)) * go(t, hit - 0.4, 0.2)) : []), ...dial(-360, 120, 330, 1, u), ...stop(420, 120, 330, u), ...bar(170, 420, 120, 110, { a: u }), ...(u > 0.01 ? boxes([[500, 120, 150, 110]], '#5b5340', 0.4 * u, 5) : [])]
        },
        things: (_, kit) => [L('greedy.enough', HEAD_X, HEAD_Y - 10), ...blocks(kit, 'greedy.free', ['I am alive.', 'I eat.'], { x: -200, y: -140, size: row('greedy.free').px, on: [row('greedy.free').on + 0.9, row('greedy.free').on + 1.1], off: row('greedy.free').off }), ...blocks(kit, 'greedy.freeb', ['My body is mature.'], { x: -200, y: 24, size: row('greedy.free').px, on: [row('greedy.free').on + 1.35], off: row('greedy.free').off }), L('greedy.how', 120, HEAD_Y)] as Things,
    },
]
function wideRest(): number { return restWidth / 2 }
const restWidth = 758
void [keys, stroke, during, X]
