// Question one: the model and its two numbers, one prediction, and the loss.
import faithful from './log.json'
import { ONE, TWO } from './data'
import { arrow, block, boxes, dash, go, lerp, lerp3, Node, polyPath, smooth, strokes } from './draw'
import { plain } from './a_hook'
import { asked, burst, fx, puff, type P3, type View } from './land'
import { wordAt } from './solid'
import { type Pic } from './kit'
import { beam, eyeOf, free, halo, hash, letterPath, linearGradient, line, onGround, painted, quad, rect, say, screen, tag, type Eye } from './paint'
import { cue, row } from './times'

const mixV = (p: View, q: View, u: number): View => { const o = {} as Record<string, number>; for (const k of ['az', 'el', 'a', 'b', 'z', 'x', 'y'] as const) o[k] = lerp(p[k], q[k], u); return { ...(o as unknown as View), k: Math.exp(lerp(Math.log(p.k), Math.log(q.k), u)), far: lerp(p.far ?? 1.75, q.far ?? 1.75, u) } }
/** Through a list of views at times. */
const ride = (t: number, keys: readonly (readonly [at: number, seconds: number, v: View])[]): View => { let v = keys[0]![2]; for (const [at, s, q] of keys.slice(1)) { const u = smooth((t - at) / s); if (u <= 0) break; v = mixV(v, q, u) } return v }
const FACE: View = { az: 22, el: 3.5, k: 255, a: 0, b: 0, z: 0, x: -330, y: 250, far: 0.9 }, NEAR_: View = { ...FACE, k: 430, az: 12, el: 4, x: -230, y: 310, far: 1.0 }
const LINE: View = { az: 0, el: 34, k: 292, a: 0, b: -2.1, z: 0, x: 0, y: 270, far: 1.2 }, SIDE: View = { ...LINE, el: 12, k: 300, az: 20, y: 240, x: -60 }
const BOOK: P3 = [5.6, -1.7, 0.72], LOG: View = { az: 4, el: 9, k: 430, a: 5.6, b: -1.7, z: 0, x: 60, y: 330, far: 1.0 }
const SW = 5.6, SIZE = 0.212, SY = -2.35
const model0 = cue('land 1', 0.2), inside = cue('land 1 two numbers'), ws = row('land.w').on, pred = cue('land 2'), w1 = cue('land 2 weight one'), min = cue('land 2 minutes'), w2 = cue('land 2 plus'), book = cue('land 3', -0.1), two = cue('land 3 two other'), first = cue('land 3 The first'), zeros = cue('land 4'), sum = row('land.sum0').on, says = cue('land 4 The prediction')
const cell = (i: number): P3 => [(i - 0.5) * 0.92, -0.62, 0.62]
const RULE = 'prediction = weight 1 × minutes + weight 2' as const
/** How far a part of the carved line ends, of its width. */
const ends = (part: string): number => letterPath(RULE.slice(0, RULE.indexOf(part) + part.length)).w / letterPath(RULE).w
const mids = (part: string): number => (ends(part) - letterPath(part).w / letterPath(RULE).w / 2 - 0.5) * letterPath(RULE).w / 100 * SIZE
/** The line is cut in the stone before the block. Light runs into it, part by part, with the voice. */
function carved(t: number, deep = 1, bright = 1): void {
    const parts: readonly (readonly [string, number])[] = [['prediction =', row('land.rule').on - 0.6], ['weight 1', w1 - 0.1], ['minutes', min - 0.25], ['weight 2', w2]]
    let lit = 0
    for (const [p, on] of parts) lit = lerp(lit, ends(p), go(t, on, 0.45))
    asked.now?.carves.push([0, SY, SIZE, wordAt(RULE), lit, 0.036 * deep, bright])
}
/** Steam that goes by before the block. */
const steam = (t: number, v: View): void => { if (v.k > 1e9) for (let i = 0; i < 3; i++) { const u = ((t * 0.045 + i / 3) % 1 + 1) % 1; puff([v.a - 5 + u * 10, v.b - 2.2 - i * 0.4, 0.5 + 0.7 * u + 0.3 * i], 0.9 + 0.5 * u, 0.22 * Math.sin(Math.PI * u), i + 60) } }
/** A bow of light from a thing to a thing. */
const bow = (eye: Eye, p: P3, q: P3, u: number, a: number, up = 0.6): Node[] => (a < 0.01 ? [] : beam(Array.from({ length: 25 }, (_, k) => { const w = k / 24 * u, r = lerp3(p, q, w); return eye([r[0], r[1], r[2] + up * 4 * w * (1 - w)]) }), 4, a))
const model: Pic = {
    set: 'canyon', at: model0,
    back: (t) => {
        const v = ride(t, [[0, 1, FACE], [cue('land 1 It has', -0.3), 2.0, NEAR_], [pred - 0.35, 1.8, SIDE], [w1 + 0.4, 2.0, LINE]]), eye = eyeOf(v), out: Node[] = [], open = go(t, inside - 0.1, 0.4)
        plain(v, 0.25 * go(t, pred, 1.5), t, lerp(0.22, -0.30, go(t, pred - 0.3, 1.8)))
        steam(t, v)
        fx({ names: go(t, ws, 0.3) * (1 - go(t, row('land.w').off + 0.6, 0.4)), slot: 0.8 + 0.6 * open })
        block(0, 0, 2, { z: 0, warm: 0.3 + 0.5 * open })
        carved(t, go(t, pred - 0.2, 0.6))
        ;([[w1, 0, 'weight 1'], [w2, 1, 'weight 2']] as const).forEach(([on, i, s]) => out.push(...bow(eye, cell(i), [mids(s), SY + 0.1, 0.02], go(t, on - 0.2, 0.5), go(t, on - 0.2, 0.3) * (1 - go(t, on + 0.7, 0.5)))))
        return out
    },
    front: (t) => say(t, 'land.model', 690, -210, '#fff3d6', { size: 76 }),
}
// ── The log book ────────────────────────────────────────────────────────────
const inkOf = (s: string, size: number, x: number, y: number, color: string, weight: 600 | 700 = 600): Node[] => free(s, size, x, y, color, 1, 'center', weight)
/** The page of the book: 1000 pixels are its width. */
function logPage(t: number): Node {
    const g = new Node(), lit = go(t, two - 0.1, 0.4), H = 740
    g.add(rect(1000, H, { fill: linearGradient([0, -H / 2], [0, H / 2], [[0, '#efe3c4'], [1, '#d8c79c']]), stroke: null }), ...free('Old Faithful', 92, -440, -H / 2 + 84, '#3a2a14', tag(t, 'land.1980').a, 'left'), ...inkOf('lasted', 56, -230, -150, '#6b5836'), ...inkOf('next after', 56, 220, -150, '#6b5836'))
    faithful.rows.slice(0, 5).forEach(([a, b], i) => { const y = -62 + i * 82, on = i < 2; if (on) g.add(rect(920, 76, { radius: 6, fill: '#ffb53a', stroke: null }).at(0, y).opacity(0.85 * lit)); g.add(...inkOf(String(a), 62, -230, y, on ? '#1d140a' : '#8a7750', on ? 700 : 600), ...inkOf(String(b), 62, 220, y, on ? '#1d140a' : '#8a7750', on ? 700 : 600)) })
    return g
}
const cardPage = (): Node => { const g = new Node(); g.add(rect(1000, 216, { fill: linearGradient([0, -108], [0, 108], [[0, '#ffdf94'], [1, '#f2bb55']]), stroke: null }), ...inkOf(row('land.36').text, 104, 0, 2, '#1d140a', 700)); return g }
const CARD0: P3 = [BOOK[0], BOOK[1] - 0.10, 1.02], CARD1: P3 = [1.55, -1.45, 0.20]
const card36 = (u: number): void => { const p = lerp3(CARD0, CARD1, u), turn = Math.sin(Math.PI * u); asked.now?.pages.push({ at: [p[0], p[1] - 0.5 * turn, p[2] + 0.5 * turn], yaw: -0.05 * turn, tilt: lerp(0.30, 0.42, u), half: [0.92, 0.20], draw: cardPage }) }
const log: Pic = {
    set: 'canyon', at: book,
    back: (t) => {
        const torn = smooth((t - first + 0.1) / 2.0), v = ride(t, [[0, 1, LINE], [book, 1.7, LOG], [first + 0.1, 2.2, SUM]])
        plain(v, lerp(0.25, 0.10, go(t, book, 1.6)), t, lerp(-0.30, 0.06, go(t, book, 1.6)))
        steam(t, v)
        fx({ slot: 0.9 })
        block(0, 0, 2, { z: 0, warm: 0.4 })
        carved(t)
        asked.now?.pages.push({ at: BOOK, yaw: 0.02, tilt: 0.30, half: [0.98, 0.725], draw: () => logPage(t) })
        if (torn > 0.004) card36(torn)
        return []
    },
}
// ── One prediction ──────────────────────────────────────────────────────────
const SUM: View = { az: 0, el: 10, k: 300, a: 0.15, b: -2.0, z: 0, x: 0, y: 250, far: 1.1 }
const TS = 0.31, TY = -2.25, TX = [-2.12, -1.17, -0.21, 1.44] as const, SIGNS = [[-1.72, '×'], [-0.62, '+'], [0.18, '=']] as const
/** Tiles of glass with a number of light. The zeros fall out of the cells of the block, 3.6 comes off the card, and they meet. */
const predict: Pic = {
    set: 'canyon', at: zeros - 0.1,
    back: (t) => {
        const v = ride(t, [[0, 1, SUM], [zeros - 0.1, 2.4, { ...SUM, el: 10, k: 318, y: 250 }], [says + 0.4, 2.4, { ...SUM, el: 13, az: -7, k: 312, y: 240 }]]), eye = eyeOf(v), out: Node[] = [], z = row('land.sum0'), three = cue('land 4 3.6', -0.25), plus = cue('land 4 plus', -0.1)
        plain(v, 0.10 + 0.12 * go(t, zeros, 1), t, lerp(0.06, -0.26, go(t, zeros, 1.4)))
        fx({ slot: 0.9 + 0.5 * go(t, says - 0.2, 0.3) })
        block(0, 0, 2, { z: 0, warm: 0.45 + 0.5 * go(t, zeros, 0.4) })
        carved(t, 1 - go(t, zeros + 0.2, 1.0), 1 - go(t, zeros, 0.8))
        if (t < three + 0.35) card36(1)
        const H = 0.66 * TS, drop = (i: number, on: number, from: P3): P3 => { const u = Math.max(0, (t - on) / 0.55), w = Math.min(1, u) ** 2, b = u > 1 ? 0.10 * Math.exp(-(u - 1) * 4) * Math.abs(Math.sin((u - 1) * 9)) : 0; return [lerp(from[0], TX[i]!, Math.min(1, u)), lerp(from[1], TY, Math.min(1, u * 1.1)), lerp(from[2], H, w) + b] }
        const meet = go(t, three + 0.55, 0.35), out_ = go(t, three + 0.95, 0.5)
        ;([[0, '0', zeros + 0.35, cell(0)], [1, '3.6', three, CARD1], [2, '0', Math.max(zeros + 0.75, plus), cell(1)], [3, '0 minutes', says - 0.1, [TX[3], TY, -0.5] as P3]] as const).forEach(([i, w, on, from]) => {
            if (t < on) return
            const p = i === 3 ? [TX[3], TY, lerp(-0.5, H, smooth((t - on) / 0.5))] as P3 : drop(i, on, from), bright = i === 1 ? 1 - 0.75 * out_ : i === 3 ? 0.35 + 0.35 * go(t, says + 0.3, 0.5) : 0.55
            asked.now?.stones.push([p[0] + (i === 1 ? -0.10 * Math.sin(Math.PI * meet) : 0), p[1], p[2], TS, wordAt(w), bright, 0, 1])
        })
        SIGNS.forEach(([x, s], i) => out.push(...painted(eye, s, { at: [x, TY, H], right: [1, 0, 0], up: [0, 0, 1], size: TS * 1.0 }, '#ffe7b0', go(t, [three - 0.1, plus, says - 0.1][i]!, 0.2), 'road')))
        void z
        return out
    },
}
// ── The two misses ──────────────────────────────────────────────────────────
const UNIT = 0.083, X0 = -3.25, R = 0.16, BY = [-2.2, -4.15] as const, GAP = 0.47
const BAR1: View = { az: 0, el: 8, k: 300, a: -2.4, b: -2.2, z: 0, x: -200, y: 210, far: 0.8 }, BAR2: View = { ...BAR1, a: 2.3, x: 180, az: -14, k: 330 }, BARS: View = { az: 0, el: 31, k: 216, a: 0, b: -3.0, z: 0, x: 0, y: 50, far: 1.2 }
const real = cue('land 5 79', -0.3), low = row('land.79').on, second = cue('land 5 The second'), SQ = cue('land 6')
/** The real time is a rod of glass that fills with light. The prediction is a rod of the same length, and it stays dark: that is the miss. */
function rodsOf(i: number, fill: number, dark: number): void {
    const n = [ONE[1], TWO[1]][i]!, y = BY[i]!, x1 = X0 + n * UNIT
    if (fill > 0.001) asked.now?.rods.push([X0, x1, y, R, fill, 1, 0, UNIT])
    if (dark > 0.001) asked.now?.rods.push([X0, lerp(X0, x1, dark), y + GAP, R, 0, 0, 1, UNIT])
}
const bars: Pic = {
    set: 'canyon', at: cue('land 5', -0.1),
    back: (t) => {
        const g1 = go(t, real - 0.5, 1.3), g2 = go(t, second - 0.1, 0.9), v = ride(t, [[0, 1, { ...SUM, el: 13, az: -7, k: 312, y: 240 }], [cue('land 5', -0.1), 1.3, BAR1], [real - 0.4, 1.7, BAR2], [second - 0.5, 1.7, BARS]]), eye = eyeOf(v), out: Node[] = []
        plain(v, 0.30 * go(t, real - 0.6, 0.8), t)
        fx({ slot: 0.7 })
        block(0, 0, 2, { z: 0, warm: 0.3 })
        const sink = smooth((t - cue('land 5', -0.1)) / 0.55)
        if (sink < 0.99) (['0', '3.6', '0', '0 minutes'] as const).forEach((w, i) => asked.now?.stones.push([TX[i]!, TY, lerp(0.66 * TS, -0.5, sink), TS, wordAt(w), 0.4, 0, 1]))
        rodsOf(0, g1, go(t, low - 0.2, 0.5)); rodsOf(1, g2, go(t, row('land.54').on + 0.4, 0.5))
        ;([0, 1] as const).forEach((i) => { const id = i ? 'land.54' : 'land.79', g = tag(t, id); out.push(...painted(eye, g.text, { at: [X0 + [79, 54][i]! * UNIT, BY[i]! - 0.50, 0.17], right: [1, 0, 0], up: [0, 0.6, 0.8], size: 0.36, align: 'right' }, '#fff3d6', g.a, 'road')) })
        return out
    },
}
// ── Each miss times itself ──────────────────────────────────────────────────
const G = 0.040, SQV: View = { az: 0, el: 58, k: 192, a: 0.2, b: -3.0, z: 0, x: 0, y: 96, far: 1.1 }, SQM: View = { az: -12, el: 11, k: 520, a: -2.6, b: -1.5, z: 0, x: -120, y: 200, far: 0.8 }, REAL = [ONE[1], TWO[1]] as const, SX = [-3.7, 1.25] as const, SQY = -1.5
const times1 = cue('land 6 79'), times2 = cue('land 6 54'), alike = cue('land 6 high'), average = cue('land 7 average'), about = row('land.loss').on, def = row('land.def').on
const GRAINS = REAL.map((n, s) => Array.from({ length: n * n }, (_, i) => ({ c: i % n, r: Math.floor(i / n), h: hash(i + s * 7000), h2: hash(i * 1.7 + 3 + s * 900) })))
/** Grains of light: out of the miss to their square, to one level, and up into one line. */
function grains(eye: Eye, t: number, i: number, start: number, level: number, lift: number): Node[] {
    const n = REAL[i]!, A: [number, number, number, number][] = [], B: [number, number, number, number][] = [], cols = 62, per = 0.047, many = Math.floor((REAL[0] ** 2 + REAL[1] ** 2) / 2), size = (z: number) => z
    void size
    GRAINS[i]!.forEach((g, k) => {
        const u1 = smooth((t - start - g.r / n * 0.9 - g.h * 0.1) / 0.45), u2 = smooth((t - level - g.h * 0.45) / 0.65), u3 = smooth((t - lift - g.h * 0.4) / 0.5)
        if (u1 < 0.01) return
        const pile = i === 0 ? (k < many ? 0 : 1) : 1, q = i === 0 ? (k < many ? k : k - many + REAL[1] ** 2) : k
        let p: P3 = [SX[i]! + (g.c + 0.5) * G, lerp(SQY + 0.12, SQY - (g.r + 0.5) * G, u1), 0.03 + 0.5 * u1 * (1 - u1) * g.h2]
        p = lerp3(p, [-1.5 + (pile - 0.5) * 3.2 + (q % cols - cols / 2) * per * 1.0, -4.6 + Math.floor(q / cols) * per * 0.82, 0.03 + 0.9 * u2 * (1 - u2) * g.h2], u2)
        p = lerp3(p, [(g.h - 0.5) * 0.10, -0.10, 0.1 + 4.6 * g.h2], u3)
        const e = eye(p), d = u3 > 0.5 ? 4 : lerp(G * 205 - 1.6, 7.4, u2)
        ;(g.h2 > 0.5 ? A : B).push([e[0], e[1], d, d * (u3 > 0.5 ? 1.6 : 0.86)])
    })
    return [...boxes(A, '#4a86fb'), ...boxes(B, '#8ab6ff')]
}
/** The light of a square of grains on the wet stone. */
const pool = (eye: Eye, x: number, y: number, w: number, h: number, a: number): Node[] => (a < 0.01 ? [] : screen([0.5, 0.25, 0.1, 0].map((g) => new Node(polyPath(([[x - g, y + g], [x + w + g, y + g], [x + w + g, y - h - g], [x - g, y - h - g]] as const).map(([p, q]) => eye([p, q, 0.015])), true)).fill('#2f6cff', 0.15 * a))))
const squares: Pic = {
    set: 'canyon', at: SQ - 0.1,
    back: (t) => {
        const v = ride(t, [[0, 1, BARS], [SQ - 0.1, 1.0, SQM], [times1 + 0.75, 1.6, SQV]]), eye = eyeOf(v), out: Node[] = [], same = go(t, alike - 0.1, 0.5)
        plain(v, 0.30 + 0.2 * go(t, SQ - 0.1, 0.8), t, -0.12)
        fx({ slot: 0.4 })
        block(0, 0, 2, { z: 0, warm: 0.3 })
        const down = smooth((t - SQ) / 0.6)
        if (down < 0.99) [0, 1].forEach((i) => { const x1 = X0 + REAL[i]! * UNIT; asked.now?.rods.push([X0, x1, BY[i]!, R, 1, 1 - down, 0, UNIT, lerp(R, -R, down)], [X0, x1, BY[i]! + GAP, R, 0, 0, 1, UNIT, lerp(R, -R, down)]) })
        REAL.forEach((n, i) => {
            const on = i === 0 ? times1 : times2, id = i === 0 ? 'land.sq1' : 'land.sq2', x = SX[i]!, w = n * G, grown = smooth((t - on) / 1.5)
            out.push(...pool(eye, x, SQY, w, w * grown, grown), ...grains(eye, t, i, on, 1e9, 1e9), ...beam([eye([x, SQY + 0.1, 0.03]), eye([x + w * go(t, SQ - 0.1 + i * 0.1, 0.5), SQY + 0.1, 0.03])], 4, 1 - go(t, on + 1.4, 0.4), '#4f8dff'), ...painted(eye, row(id).text, { at: [x, SQY + 0.36, 0.22], right: [1, 0, 0], up: [0, 0.5, 0.87], size: 0.40, align: 'left' }, '#fff3d6', tag(t, id).a, 'road'))
        })
        // A miss that is too high has the same square: warm over cool.
        if (same > 0.01) { const x = SX[0]!, w = 79 * G, f = 1 - go(t, alike + 1.6, 0.5); out.push(...strokes([[eye([x, SQY, 0.04]), eye([x + w * same, SQY, 0.04]), eye([x + w * same, SQY - w, 0.04]), eye([x, SQY - w, 0.04]), eye([x, SQY, 0.04])]], '#ff9a3c', 9, f), ...dash(eye([x, SQY - w, 0.04]), eye([x + w, SQY, 0.04]), 22).flatMap((q) => line(q, '#ffb061', 4, 0.7 * f * same))) }
        return out
    },
}
export const LOSSV: View = { az: 8, el: 7, k: 168, a: 0, b: 0, z: 0, x: -440, y: 330, far: 0.8 }
const loss: Pic = {
    set: 'canyon', at: cue('land 7', -0.1),
    back: (t) => {
        const lift = cue('land 7 This', -0.1), v = ride(t, [[0, 1, SQV], [cue('land 7', 0.1), 1.9, LOSSV]]), eye = eyeOf(v), out: Node[] = [], sink = smooth((t - def - 1.2) / 1.0), flat = go(t, average - 0.4, 1.2) * (1 - go(t, lift, 0.8))
        plain(v, 0.5, t, -0.12)
        block(0, 0, 2, { z: 0, warm: 0.5 })
        if (t < lift + 1.2) out.push(...pool(eye, -4.6, -2.9, 6.2, 1.7, 0.8 * flat), ...grains(eye, t, 0, -9, average - 0.5, lift), ...grains(eye, t, 1, -9, average - 0.5, lift))
        const a = go(t, lift + 0.5, 0.5), top = lerp(4.8, 0.02, sink)
        if (a > 0.01) out.push(...beam([eye([0, -0.62, 0]), eye([0, -0.62, top])], 11, a), ...halo(...eye([0, -0.62, 0.05]), 200 * (0.6 + 0.6 * sink), '#ffb84e', a))
        return out
    },
    front: (t) => [...say(t, 'land.loss', 380, -300, '#ffe7b0', { size: 110, on: about + 0.4 }), ...say(t, 'land.def', 380, -170, '#fff3d6', { size: 64 })],
}
void [arrow, free, quad, onGround]
export const MODEL: Pic[] = [model, log, predict, bars, squares, loss]
export { mixV, ride }
