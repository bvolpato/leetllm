// The state of "who makes the tokens", of "why should you care", and of the recap.
import { hit } from 'vizmatic/stage'
import { BERRY, ENGLISH, HUMAN, ID, JOINS, KON, LADDER, NEW, RIGHT, SHAN, SHAPE, TINY, TINY_LIST, WRONG } from './data'
import type { View } from './state'
import { L, bar, colX, disc, question, row7, slab } from './state1'
import { sockets } from './state2'
import { T } from './times'
import { blockOf, bump, commas, go, headWide, inRow, land, lazy, lerp, path, span, wide, type Block, type Cell, type Model, type Thing } from './things'

// ── The five words, join by join ────────────────────────────────────────────

const TEXT = { x: -900, y: -262, size: 72, h: 108, edge: 16, pitch: 128, gap: 12 }
const token = (id: string, text: string, size = TEXT.size, o: Partial<Block> = {}): Block => { const b = blockOf(id, { text }, size, { h: size * 1.5, edge: size * 0.2, ...o }); return { ...b, w: o.w ?? Math.max(size * 1.1, b.w) } }
/** When each join is. */
const AT = [T.bpe.join1 + 0.05, T.bpe.join2, T.bpe.join3, T.bpe.join4]
const FUSES = [0.62, 0.45, 0.45, 0.5]
interface Span { text: string; from: number }
const spansOf = (word: string[]): Span[] => { let from = 0; return word.map((text) => { const s = { text, from }; from += text.length; return s }) }
const stages = [JOINS[0]!.before, ...JOINS.map((j) => j.after)]
const laid = lazy(() => stages.map((words) => words.map((word) => { let x = TEXT.x; return spansOf(word).map((s) => { const { w } = token('', s.text); const b = { ...s, x: x + w / 2, w }; x += w + TEXT.gap; return b }) })))
/** The x of a token of a word at a stage, with the letters that it has. */
const placeOf = (stage: number, word: number, i: number) => laid()[stage]![word]![i]!

/** Where and when two tokens fuse, for the sparks: stage pixels, and the film time. */
export const fusions = lazy(() => JOINS.flatMap((J, j) => placesOf(j, J.left, J.right).map(([w, i]) => { const p = placeOf(j + 1, w, i), q = placeOf(j, w, i), m = placeOf(j, w, i + 1); return { x: p.x - p.w / 2 + p.w * q.w / (q.w + m.w), y: TEXT.y + w * TEXT.pitch, at: AT[j]! + FUSES[j]! * 0.8, place: 7 } })))
/** The blocks of the five words at a time. `lit` says how much a token is lit: (stage, word, index). */
function tinyText(t: number, a: (word: number) => number, lit: (stage: number, word: number, i: number) => number, o: { y?: (word: number) => number; blank?: (word: number) => boolean; lift?: (stage: number, word: number, i: number) => number } = {}): Block[] {
    const s = AT.filter((x) => t >= x).length, at = AT[s - 1] ?? -9, FUSE = FUSES[Math.max(0, s - 1)]!, u = s > 0 ? go(t, at, FUSE) : 1, out: Block[] = []
    TINY.forEach((_, w) => {
        const y = o.y?.(w) ?? TEXT.y + w * TEXT.pitch
        // Where the seam of a new token is, for the flash when it closes.
        const seamOf = (word: { text: string; from: number; w: number }) => { const parts = s > 0 ? laid()[s - 1]![w]!.filter((x) => x.from >= word.from && x.from < word.from + word.text.length) : []; return parts.length === 2 ? { seamX: (parts[0]!.w / (parts[0]!.w + parts[1]!.w) - 0.5) * word.w, seamA: hit(t, at + FUSE * 0.8, { life: 1.1 }) } : {} }
        if (s === 0 || u >= 1) { laid()[s]![w]!.forEach((b, i) => out.push({ ...token(`t${w}.${b.from}`, b.text), ...seamOf(b), blank: o.blank?.(w) ?? false, x: b.x, y, w: b.w, a: a(w), lit: Math.max(lit(s, w, i), s > 0 && b.text === JOINS[s - 1]!.made ? hit(t, at + FUSE, { life: 0.9 }) : 0), lift: o.lift?.(s, w, i) ?? 0, z: 2 })); return }
        // Between two stages: the two that join slide together and are one body in the end.
        const before = laid()[s - 1]![w]!, after = laid()[s]![w]!
        before.forEach((b, i) => {
            const to = after.find((x) => x.from <= b.from && b.from < x.from + x.text.length)!, one = to.text.length === b.text.length
            if (one) { out.push({ ...token(`t${w}.${b.from}`, b.text), x: lerp(b.x, to.x, u), y, a: a(w), z: 2 }); return }
            const left = b.from === to.from, mate = before[left ? i + 1 : i - 1]!, share = b.w / (b.w + mate.w), tw = to.w * share, tx = left ? to.x - to.w / 2 + tw / 2 : to.x + to.w / 2 - tw / 2, close = go(t, at + FUSE * 0.55, FUSE * 0.4)
            out.push({ ...token(`t${w}.${b.from}`, b.text), x: lerp(b.x, tx, u), w: lerp(b.w, tw, u), y, a: a(w), joinR: left ? close : 0, joinL: left ? 0 : close, lit: 1 - u * 0.4, seamX: (left ? 0.5 : -0.5) * lerp(b.w, tw, u), seamA: go(t, at + FUSE * 0.5, FUSE * 0.4) * 1.0, z: 3 })
        })
    })
    return out
}
/** The places of a pair in the words of a stage: [word, index of the left one]. */
const placesOf = (stage: number, left: string, right: string) => stages[stage]!.flatMap((word, w) => word.flatMap((x, i): [number, number][] => (x === left && word[i + 1] === right ? [[w, i]] : [])))

// ── The four rounds ─────────────────────────────────────────────────────────

const b = T.bpe
export const ROUNDS = [
    { start: b.b2 + 0.3, glow: b.er, scan: b.er + 0.2, step: 0.3, others: b.more, join: AT[0]! },
    { start: b.count2, glow: b.again2 - 0.2, scan: b.count2 + 0.5, step: 0.2, others: b.count2 + 0.1, join: AT[1]! },
    { start: AT[1]! + 0.42, glow: AT[1]! + 0.4, scan: AT[1]! + 0.6, step: 0.1, others: AT[1]! + 0.5, join: AT[2]! },
    { start: AT[2]! + 0.42, glow: AT[2]! + 0.4, scan: AT[2]! + 0.6, step: 0.1, others: AT[2]! + 0.5, join: AT[3]! },
] as const
/** The first word, pair by pair: what neighbors are. */
const WALK = [0, 1, 2, 3].map((i) => b.side - 0.15 + i * 0.55)
const COUNT = { x: -340, cubes: -104, num: 214, y: -236, pitch: 112 }, SHIFT = -60

function round(t: number, r: number): { things: Thing[]; lit: (stage: number, w: number, i: number) => number } {
    const R = ROUNDS[r]!, J = JOINS[r]!, on = span(t, R.start + (r ? 0.1 : 0.5), R.join + 0.1, 0.3, 0.25), things: Thing[] = []
    const sh = r ? SHIFT : 0, cx = COUNT.x + sh, places = placesOf(r, J.left, J.right), placeAt = (k: number) => R.scan + k * R.step
    if (on > 0.004) {
        const big = J.counts.filter(([, , n]) => n > 1), ones = J.counts.filter(([, , n]) => n === 1)
        const rowsOf = [...big.map(([x, y, n]) => ({ pair: [x, y] as [string, string] | null, n })), { pair: null, n: 1 }]
        if (ones.length !== 4) throw new Error('four pairs with 1')
        rowsOf.forEach((row, k) => {
            const top = k === 0, y = COUNT.y + k * COUNT.pitch
            // How far it is counted.
            let n = 0, shown = 1
            if (r === 0) {
                const inFirst = row.pair ? TINY[0]!.split('').findIndex((c, i) => c === row.pair![0] && TINY[0]![i + 1] === row.pair![1]) : -1, walked = inFirst >= 0 ? go(t, WALK[inFirst]! + 0.2, 0.25) : 0
                if (top) n = Math.max(walked, places.filter((_, i) => t > placeAt(i) + 0.06).length)
                else n = Math.max(walked, t > R.others ? lerp(Math.min(1, walked), row.n, go(t, R.others + k * 0.12, 0.5)) : 0)
                shown = row.pair ? go(t, (inFirst >= 0 ? WALK[inFirst]! : R.others) - 0.05, 0.25) : go(t, R.others + 0.3, 0.3)
            } else n = top ? places.filter((_, i) => t > placeAt(i) + 0.06).length : row.n * go(t, R.others + k * 0.1, 0.45)
            const a = on * shown, best = top ? go(t, r === 0 ? R.others + 0.7 : placeAt(places.length - 1) + 0.25, 0.35) * (1 - go(t, R.join, 0.2)) : 0
            if (row.pair) {
                const l = token(`c${r}.${k}l`, row.pair[0], 54), m = token(`c${r}.${k}r`, row.pair[1], 54), x = cx
                things.push({ ...l, x: x + l.w / 2, y, a, z: 2, lit: top ? bump(t, R.glow, R.join) * 0.6 : 0 }, { ...m, x: x + l.w + 6 + m.w / 2, y, a, z: 2, lit: top ? bump(t, R.glow, R.join) * 0.6 : 0 })
            } else things.push(L(`c${r}.${k}t`, '4 other pairs', cx - 20, y, 56, 'graphite', a, { anchor: 'left', weight: 600 }))
            things.push({ kind: 'cubes', id: `c${r}.${k}c`, x: row.pair ? (COUNT.cubes + sh) : (COUNT.cubes + sh) + 130, y, n: row.pair ? n : Math.min(1, n), size: 42, gap: 9, a, lit: best })
            if (row.pair ? n >= 0.5 : n > 0.5) things.push(L(`c${r}.${k}n`, row.pair ? String(Math.round(n)) : r === 0 ? '1 each' : '1', row.pair ? (COUNT.num + sh) + (r === 0 ? 26 : 0) : r === 0 ? (COUNT.num + sh) - 66 : (COUNT.num + sh) - 18, y, row.pair ? 84 : 60, 'graphite', a * (row.pair ? 1 : 1), { weight: 700, anchor: row.pair ? 'center' : 'left' }))
            if (best > 0.01) things.push({ kind: 'ring', id: `c${r}.best`, x: (r === 0 ? -42 : -54) + sh, y, w: r === 0 ? 660 : 628, h: 110, r: 26, ink: 'graphite', width: 7, u: 1, a: on * best, z: 1 })
        })
    }
    const lit = (stage: number, w: number, i: number) => {
        if (stage !== r || t > R.join + 0.1) return 0
        let v = 0
        if (r === 0 && w === 0) WALK.forEach((at, k) => { if (i === k || i === k + 1) v = Math.max(v, bump(t, at, at + 0.5, 0.12, 0.12)) })
        places.forEach(([pw, pi], k) => { if (pw === w && (pi === i || pi + 1 === i)) v = Math.max(v, t > placeAt(k) ? Math.max(0.55, 1 - 0.45 * go(t, placeAt(k) + 0.25, 0.4)) * go(t, placeAt(k), 0.12) : 0) })
        // "The new token": it glows everywhere before its neighbor is named.
        if (r > 0 && JOINS[r - 1]!.made === stages[r]![w]![i]) v = Math.max(v, bump(t, R.glow - 0.05, R.join, 0.25, 0.1) * 0.8)
        return v
    }
    // A mark under each place as it is counted.
    if (t > R.scan - 0.1 && t < R.join + 0.4) places.forEach(([w, i], k) => { const p = placeOf(r, w, i), q = placeOf(r, w, i + 1), a = span(t, placeAt(k), R.join, 0.1, 0.2); things.push({ kind: 'bracket', id: `m${r}.${k}`, x: (p.x - p.w / 2 + q.x + q.w / 2) / 2, y: TEXT.y + w * TEXT.pitch + 60, w: q.x + q.w / 2 - p.x + p.w / 2 - 10, down: true, a, u: go(t, placeAt(k), 0.18), z: 4 }) })
    return { things, lit }
}

/** The list of joins: each line is a new token. */
/** The list of joins: low and at the right, with a clear space to the counts. */
const JX = 340, JY = -60, JP = 96
function joinLine(t: number, j: number, x: number, y: number, a: number, o: { lit?: number; fly?: boolean } = {}): Thing[] {
    const J = JOINS[j]!, text = `${J.left} + ${J.right}`, made = token(`j${j}`, J.made, 56), w = wide(text, 56, 700), on = AT[j]! + (j === 0 ? FUSES[0]! + 0.35 : FUSES[j]! * 0.8), u = o.fly ? go(t, on, j === 0 ? 0.6 : 0.42) : 1
    const from = placesOf(j, J.left, J.right)[0]!, src = laid()[j + 1]![from[0]]![from[1]]!, to = x + 392 + made.w / 2
    return [
        ...disc(`jd${j}`, j + 1, x + 30, y, 36, a), L(`jt${j}`, text, x + 98, y, 56, 'red', a, { anchor: 'left', weight: 700 }),
        { kind: 'mark', id: `ja${j}`, of: 'arrow', x: x + 358, y: y + 2, size: 46, ink: 'graphite', a: a * (o.fly ? go(t, on, 0.3) : 1) },
        ...(u > 0 ? [{ ...made, x: lerp(src.x, to, u), y: lerp(TEXT.y + from[0] * TEXT.pitch, y, u) - 70 * Math.sin(Math.PI * u), a: Math.min(1, u * 4) * a, lit: Math.max(o.lit ?? 0, o.fly ? hit(t, on + 0.6, { life: 0.8 }) : 0), z: 6 } as Thing] : []),
    ]
}

/** When the first word of the tiny text lands. */
const FIRST = b.names[0]!
function bpe1(t: number, view: View): Thing[] {
    if (t < T.why.end - 0.14 || t > b.b7 + 0.55) return []
    const out: Thing[] = []
    // Second question.
    out.push(...question(t, 'q2b', 2, 'Who makes the tokens?', T.why.end - 0.14, b.computer - 0.5, b.b1 + 0.05).map((x) => ({ ...x, pin: true })))
    const c = t < FIRST - 0.2 ? span(t, b.counting - 0.1, 1e9) : 0, n = Math.floor(Math.max(0, (t - b.counting + 0.1) / 0.14))
    out.push(L('counting', 'counting', 0, -20, 210, 'graphite', c, { anchor: 'center', weight: 700, pin: true }), { kind: 'cubes', id: 'countcubes', x: -800, y: 215, n: Math.min(12, n), size: 98, gap: 18, a: c, pin: true }, L('countnum', String(Math.max(1, Math.min(12, n))), 640, 220, 200, 'graphite', c, { weight: 700, anchor: 'left', pin: true }))
    out.push(L('computer', 'a computer', 0, -220, 120, 'graphite', t < FIRST - 0.2 ? span(t, b.computer, 1e9) : 0, { weight: 600, pin: true }))
    if (t < FIRST - 1.14) return out
    // The tiny text. The camera is near, then it makes room for the counts.
    const near = 1 - go(t, b.b2 - 0.5, 0.9)
    const one = 1 - go(t, b.join1 + 0.5, 1.0)
    view.k = 1 + 0.10 * near + 0.17 * one; view.x = -110 * near - 215 * one; view.y = -24 * near - 14 * one
    view.k = lerp(view.k, 1, go(t, b.b7 - 0.4, 0.3)); view.x = lerp(view.x, 0, go(t, b.b7 - 0.4, 0.3)); view.y = lerp(view.y, 0, go(t, b.b7 - 0.4, 0.3))
    const all = t < b.b7 + 0.55 ? 1 : 0
    out.push(L('tiny', 'tiny text', TEXT.x, -358, 70, 'graphite', span(t, FIRST - 1.1, b.b2 - 0.15), { anchor: 'left', weight: 600 }), L('letter', '1 letter = 1 token', -340, -6, 84, 'graphite', span(t, b.open, b.b2 - 0.1), { anchor: 'left', weight: 700 }))
    const rounds = ROUNDS.map((_, r) => round(t, r)), lit = (s: number, w: number, i: number) => Math.max(...rounds.map((x) => x.lit(s, w, i)), bump(t, b.open + w * 0.08 + i * 0.05, b.open + w * 0.08 + i * 0.05 + 0.35, 0.15, 0.3) * 0.7, t > b.join4 ? (TINY[w] === 'berry' ? bump(t, b.join4 + 0.8, b.b7, 0.2, 0.3) : 0) : 0)
    out.push(...tinyText(t, (w) => all * span(t, b.names[w]! - 0.12, 1e9, 0.1), lit, { y: (w) => TEXT.y + w * TEXT.pitch + land(t, b.names[w]! - 0.12, 60, 0.4) }))
    // What neighbors are, in the first word.
    WALK.forEach((at, k) => { const p = placeOf(0, 0, k), m = placeOf(0, 0, k + 1), a = span(t, at, k === 3 ? b.er - 0.1 : at + 0.5, 0.1, 0.12); out.push({ kind: 'bracket', id: `walk${k}`, x: (p.x + m.x) / 2, y: TEXT.y - 64, w: p.w + m.w, a, z: 4 }) })
    out.push(L('neighbors', 'neighbors', TEXT.x, -364, 70, 'graphite', span(t, b.neighbors - 0.05, b.er + 0.1), { anchor: 'left', weight: 700 }))
    for (const r of rounds) out.push(...r.things.map((x) => ({ ...x, a: x.a * all })))
    // The joins so far.
    JOINS.forEach((_, j) => { const on = j === 0 ? AT[0]! + FUSES[0]! + 0.35 : AT[j]! - 0.12; if (t > on) out.push(...joinLine(t, j, JX, JY + j * JP, all * span(t, on, 1e9, 0.25), { fly: true })) })
    // The new token, large, until the next count.
    for (const [j, off] of [[0, ROUNDS[1].start - 0.1], [3, b.b7 - 0.15]] as const) {
        const on = AT[j]! + FUSES[j]! + 0.15, size = j === 0 ? 280 : 200, bt = token(`big${j}`, JOINS[j]!.made, size), ba = span(t, on, off), bx = j === 0 ? -130 : -142, by = j === 0 ? 70 : 40
        out.push({ ...bt, x: bx, y: by + land(t, on, 60, 0.5), a: ba, z: 5 }, j === 0 ? L(`big1${j}`, '1 token', bx + bt.w / 2 + 222, 110, 120, 'graphite', ba, { anchor: 'left', weight: 700 }) : L(`big1${j}`, '1 token', bx, by + 250, 120, 'graphite', ba, { weight: 700 }))
    }
    // How many tokens the text has.
    const s = AT.filter((x) => t >= x + 0.4).length, count = [23, 18, 14, 11, 9][s]!
    out.push(L('textcount', `${count} tokens`, TEXT.x, 380, 64, 'graphite', all * span(t, b.b2, 1e9), { anchor: 'left', weight: 600 }))
    return out
}

/** berry, join by join. */
const berrySteps = stages.map((words) => words[0]!)
function bpe2(t: number): Thing[] {
    if (t < b.b7 - 0.34 || t > b.b11 + 0.6) return []
    const out: Thing[] = []
    // The name of what we have done.
    const seventh = t < b.b8 + 0.5 ? 1 : 0, name = seventh * span(t, b.name - 0.1, 1e9), steps = seventh
    out.push(L('bpename', 'byte pair encoding', 0, -318, 132, 'graphite', name, { weight: 700 }), L('bperule', 'join the most frequent neighbors', 0, -206, 74, 'graphite', seventh * span(t, b.rule, 1e9), { weight: 600 }), ...['computers store', 'text as bytes'].map((w, i) => L(`byte${i}`, w, 880, 96 + i * 70, 56, 'graphite', seventh * span(t, b.name + 0.2, 1e9), { anchor: 'right', weight: 600 })))
    berrySteps.forEach((word, s) => {
        const on = s === 0 ? b.b7 - 1 : b.b7 + 0.45 + s * 0.2, bs = word.map((x, i) => token(`bs${s}.${i}`, x, 58)), xs = inRow(bs.map((x) => x.w), 10)
        bs.forEach((x, i) => out.push({ ...x, x: xs[i]! - 170, y: -86 + s * 104 + land(t, on, 40, 0.4), a: steps * span(t, on, 1e9, 0.15), lit: bump(t, b.rule + 0.1 + s * 0.42, b.rule + 0.5 + s * 0.42, 0.15, 0.3) * (s > 0 && x.text === JOINS[s - 1]!.made ? 1 : 0), z: 2 }))
        if (s > 0) out.push(...disc(`bsd${s}`, s, 150, -86 + s * 104, 34, steps * span(t, on, 1e9, 0.15)), L(`bsf${s}`, `${JOINS[s - 1]!.left} + ${JOINS[s - 1]!.right}`, 212, -86 + s * 104, 62, 'red', steps * span(t, on, 1e9, 0.15), { anchor: 'left', weight: 700 }))
    })
    // We stop here.
    const stop = t > b.b8 - 0.39 && t < b.b9 + 0.55 ? 1 : 0, fer = 0
    if (stop > 0) {
        out.push(...tinyText(t, (w) => stop * (w === 2 ? 1 : 1 - 0.62 * fer), () => 0, { lift: (_, w) => (w === 2 ? fer * 22 : 0) }))
        JOINS.forEach((_, j) => out.push(...joinLine(t, j, JX, JY + j * JP, stop * (1 - 0.62 * fer))))
        out.push({ kind: 'rule', id: 'stopline', x: JX, y: JY + 4 * JP - 46, to: [JX + 556, JY + 4 * JP - 46], width: 10, ink: 'graphite', u: go(t, b.stop, 0.6), a: stop })
        out.push(L('stop', 'people choose: here 4 joins', JX + 556, JY + 4 * JP + 24, 58, 'graphite', stop * span(t, b.people, 1e9), { anchor: 'right', weight: 700 }))
    }
    // The vocabulary is fixed.
    const voc = t > b.b9 - 0.34 && t < b.b10 + 0.55 ? 1 : 0
    if (voc > 0) {
        TINY_LIST.forEach((c, i) => {
            const made = i >= 26, size = made ? 84 : 58, x0 = blockOf(`v${i}`, c, size, { h: made ? 190 : 150, edge: 72 })
            const ws = TINY_LIST.slice(26).map((m) => blockOf('', m, 84, {}).w), xs = inRow(ws, 40)
            const x = made ? xs[i - 26]! : (i % 13 - 6) * 132, y = made ? 270 : i < 13 ? -186 : -20, on = made ? b.joined - 0.15 + (i - 26) * 0.18 : b.b9 - 0.6
            out.push({ ...x0, w: made ? x0.w : 112, x, y: y + land(t, on, 40, 0.4), a: voc * span(t, on, 1e9, 0.12), blue: go(t, made ? on + 0.35 : b.letters - 0.1 + i * 0.02, 0.2), lit: made ? hit(t, on + 0.35, { life: 0.6 }) * 0.6 : 0, z: 2 })
        })
        const shut = go(t, b.fixed - 0.1, 0.6)
        out.push({ kind: 'ring', id: 'frame', x: 0, y: 46, w: 1840, h: 690, r: 40, ink: 'graphite', width: 10, u: shut, a: voc * (shut > 0 ? 1 : 0) })
        out.push(L('fixedv', 'tiny vocabulary: 30 tokens', -886, -356, 70, 'graphite', voc * span(t, b.vocabulary - 0.1, 1e9), { anchor: 'left', weight: 700 }), L('frozen', 'fixed', 790, -358, 88, 'graphite', voc * span(t, b.fixed, 1e9), { anchor: 'right', weight: 700 }), { kind: 'mark', id: 'lock', of: 'lock', x: 850, y: -364, size: 56, ink: 'graphite', a: voc * span(t, b.fixed, 1e9) })
    }
    // A new word.
    const nw = t > b.b10 - 0.34 && t < b.b11 + 0.45 ? 1 : 0
    if (nw > 0) {
        const four = [0, 1, 2, 3].map((k) => b.again + 0.15 + k * 0.56), s = four.filter((x) => t >= x).length, ready = s === 4 ? four[3]! + 0.3 : 1e9
        const id = (text: string) => String(TINY_LIST.find((x) => x.text === text)!.num)
        const lay = (k: number) => { const bs = NEW.states[k]!.map((x, i) => blockOf(`n${k}.${i}`, { text: x, num: id(x) }, 96, { h: 196, edge: 74 })), xs = inRow(bs.map((x) => x.w), 16); let from = 0; return bs.map((x, i) => { const r = { ...x, x: xs[i]!, from }; from += x.text.length; return r }) }
        const u = s === 0 ? 1 : go(t, four[s - 1]!, 0.28), up = 0, y = lerp(-110, -110, go(t, b.ids - 0.1, 0.5))
        const says = (i: number) => bump(t, b.said[i]! - 0.08, (b.said[i + 1] ?? b.said[i]! + 0.7) - 0.08, 0.12, 0.15), num = (i: number) => go(t, b.ids + 0.15 + i * 0.12, 0.22)
        void up
        const draw = (list: ReturnType<typeof lay>) => list.forEach((x, i) => out.push({ ...x, y: y + land(t, b.single - 0.1 + i * 0.05, 60, 0.4), a: nw * span(t, b.single - 0.15 + i * 0.05, 1e9, 0.08), lit: s === 4 && t > ready - 0.3 ? says(i) : 0, lift: s === 4 ? says(i) * 24 : 0, blue: s === 4 ? num(i) : 0, z: 3 }))
        if (u >= 1) draw(lay(s))
        else {
            const before = lay(s - 1), after = lay(s)
            before.forEach((x, i) => {
                const to = after.find((m) => m.from <= x.from && x.from < m.from + m.text.length)!
                if (to.text === x.text) { out.push({ ...x, x: lerp(x.x, to.x, u), y, a: nw, z: 3 }); return }
                const left = x.from === to.from, mate = before[left ? i + 1 : i - 1]!, tw = to.w * x.w / (x.w + mate.w)
                out.push({ ...x, x: lerp(x.x, left ? to.x - to.w / 2 + tw / 2 : to.x + to.w / 2 - tw / 2, u), w: lerp(x.w, tw, u), y, a: nw, joinR: left ? u : 0, joinL: left ? 0 : u, lit: 1 - u * 0.5, z: 4 })
            })
        }
        out.push(L('nword', 'strawberry', 0, -120, 170, 'red', nw * span(t, b.b10 - 0.6, b.single - 0.12, 0.1, 0.12), { weight: 700 }))
        out.push(L('newword', 'new word', -886, -348, 76, 'graphite', span(t, b.new - 0.1, b.ids), { anchor: 'left', weight: 700 }), L('ours', 'our tiny vocabulary', 886, -348, 64, 'graphite', nw * span(t, b.b10 - 0.6, b.six - 0.2), { anchor: 'right', weight: 600 }))
        // The four joins, each lit as it is made.
        const ja = nw * span(t, b.b10 - 0.6, b.ids - 0.25)
        JOINS.forEach((J, j) => {
            const x = [-700, -260, 215, 690][j]!, lit = bump(t, four[j]! - 0.05, four[j]! + 0.3, 0.1, 0.15)
            out.push({ kind: 'panel', id: `jp${j}`, x, y: 190, w: [380, 430, 440, 460][j]!, h: 130, r: 26, fill: lit > 0.5 ? '#fff1d8' : '#ffffff', shadow: 1, line: lit > 0.5 ? '#2f343b' : undefined, a: ja }, ...disc(`jpd${j}`, j + 1, x - [380, 430, 440, 460][j]! / 2 + 62, 190, 36, ja), L(`jpt${j}`, `${J.left} + ${J.right}`, x + 42, 190, 72, 'red', ja, { weight: 700, z: 3 }))
        })
        out.push(L('six', '6 tokens', 0, -334, 100, 'graphite', nw * span(t, b.six - 0.05, 1e9), { weight: 700 }))
        // The rows of the tiny list give the six numbers.
        const ra = nw * span(t, b.ids - 0.1, 1e9), list: Cell[] = ['a', 'r', 's', 't', 'w', 'berry'].map((x) => ({ text: x, num: id(x) }))
        list.forEach((c, i) => { const x = -736 + i * 272 + (i === 5 ? 78 : 0), k = NEW.tokens.indexOf(c.text); out.push({ kind: 'row', id: `tr${i}`, x, y: 210, w: i === 5 ? 396 : 248, h: 118, num: c.num!, numW: 130, text: c.text, size: 76, a: ra, lit: Math.max(hit(t, b.ids + 0.15 + k * 0.12, { life: 0.6 }) * 0.8, says(k)), z: 1 }) })
    }
    return out
}

function bpe3(t: number): Thing[] {
    if (t < b.b11 - 0.44 || t > b.end + 0.75) return []
    const out: Thing[] = [], a = t < b.end + 0.75 ? 1 : 0, far = go(t, b.huge - 0.2, 2.2), zoom = Math.exp(lerp(Math.log(6.2), Math.log(1.5), far))
    // The tiny text becomes a small part of a huge text.
    out.push({ kind: 'lines', id: 'page', seed: 3, x: 0, y: 0, w: 2000, h: 830, rows: 34, size: 13, hits: 26, lit: go(t, b.there - 0.05, 0.5), zoom, a })
    TINY.forEach((w, i) => { const tb = token(`far${i}`, w, 92, { edge: 18 }); out.push({ ...tb, x: 0, y: (i - 2) * 24.4 * zoom, k: 0.17 * zoom / 1.05, a: a * (zoom > 1.6 ? 1 : 1 - go(t, b.pages - 0.6, 0.4)), z: 1 }) })
    const pg = span(t, b.pages, b.there + 0.9)
    out.push({ kind: 'panel', id: 'pgp', x: 0, y: -20, w: 1150, h: 250, r: 40, fill: '#ffffff', shadow: 1, a: pg, z: 2 }, L('pages', 'web pages, books', 0, -62, 118, 'graphite', pg, { weight: 700, z: 3 }), L('unknown', 'text of this model: not public', 0, 52, 62, 'graphite', span(t, b.pages + 0.4, b.there + 0.9), { weight: 600, z: 3 }))
    // Join by join, until strawberry.
    const lad = LADDER.map((x, i) => (i === 4 ? { ...blockOf(`lad${i}`, { text: x, space: true, num: ID }, 72, { h: 158, edge: 70 }) } : token(`lad${i}`, x, 72, { h: 158, edge: 70 }))), spread = inRow([...lad.slice(0, 4).map((x) => x.w), 205, lad[4]!.w], 58), xs = [...spread.slice(0, 4), spread[5]!], on = (i: number) => b.there + 1.05 + i * 0.16
    out.push({ kind: 'panel', id: 'ladp', x: 0, y: 10, w: 1760, h: 460, r: 44, fill: '#faf8f4', shadow: 1, a: span(t, b.there + 0.95, b.end + 0.75), z: 2 })
    lad.forEach((x, i) => { const la = span(t, on(i), b.end + 0.75, 0.15); out.push({ ...x, x: xs[i]!, y: 80 + land(t, on(i), 60, 0.4), a: la, blue: i === 4 ? go(t, b.one - 0.2, 0.3) : 0, lit: i === 4 ? bump(t, b.frequent, b.end, 0.3) : 0, lift: i === 4 ? 18 * bump(t, b.frequent, b.end, 0.4) : 0, z: 4 }); if (i > 0) out.push({ kind: 'mark', id: `lada${i}`, of: 'arrow', x: xs[i]! - x.w / 2 - 33, y: 64, size: 42, ink: 'graphite', a: la, z: 4 }) })
    out.push(L('plus', '+ straw', spread[4]! - 34, 64, 56, 'red', span(t, on(4) - 0.1, b.end + 0.75), { weight: 700, z: 4 }))
    out.push(L('real', 'real vocabulary: 1 token', 0, -128, 100, 'graphite', span(t, b.frequent, b.end + 0.75), { weight: 700, z: 4 }))
    return out
}

// ── Why should you care ─────────────────────────────────────────────────────

/** The whole English article as its 33 tokens, in rows that fill the frame. */
const englishRows = lazy((): Block[] => {
    const bs = ENGLISH.map((c, i) => blockOf(`en${i}`, c, 56, { h: 112, edge: 28 })), rows: Block[][] = [[]]
    let x = 0
    for (const s of bs) { if (x + s.w > 1772) { rows.push([]); x = 0 } rows[rows.length - 1]!.push(s); x += s.w + 10 }
    return rows.flatMap((row, r) => { let at = -886; return row.map((s) => { const q = { ...s, x: at + s.w / 2, y: -190 + r * 138 }; at += s.w + 10; return q }) })
})
/** When the camera goes on to the reason. */
export const RARE = T.care.b2 + 0.72
/** A word of Shan falls into its 8 tokens, and each gets its token ID. */
export const FALL = (i: number) => T.care.few - 0.1 + i * 0.09, NUMBER = (i: number) => T.care.words + i * 0.1
/** The turn of a coin that was thrown on its rim: fast, and then slower. */
const spun = (u: number) => (u < 0 ? 0 : 15 * (1 - Math.exp(-u * 1.5)))
function care(t: number, view: View): Thing[] {
    const c = T.care
    if (t < T.bpe.end - 0.14 || t > c.end + 0.7) return []
    const out: Thing[] = []
    out.push(...question(t, 'q3b', 3, 'Why can it be 11 times as many?', T.bpe.end - 0.14, c.companies - 0.4, c.pay - 0.35, 100))
    // Prices and limits in tokens: one coin for each token, and a bracket that says how many.
    const pay = t < c.b1 + 0.5 ? go(t, c.companies - 0.3, 0.01) : 0, up = go(t, c.limit - 0.25, 0.5), r7 = row7(), x0 = r7[0]!.x - r7[0]!.w / 2 - 22, x1 = r7[4]!.x + r7[4]!.w / 2 + 22, tries = [0, 1, 2].map((k) => hit(t, c.limit + 0.35 + k * 0.5, { life: 0.42 })).reduce((p, q) => p + q, 0)
    r7.forEach((x, i) => { const out5 = i > 4 ? up : 0; out.push({ ...x, x: x.x + out5 * 34 - (i === 5 ? 26 * tries : 0), y: lerp(560, 110, go(t, c.companies - 0.3 + i * 0.04, 0.7)) + (i > 4 ? 60 : 0) * up, lift: i === 5 ? 16 * tries : 0, blue: 1, a: pay, z: 3 }, { kind: 'coin', id: `coin${i}`, x: x.x, y: -70, r: 54, turn: spun(t - (c.pay - 0.15 + i * 0.1)), stand: 1 - go(t, c.pay + 0.85 + i * 0.1, 0.35), a: pay * span(t, c.pay - 0.15 + i * 0.1, c.limit - 0.3, 0.08), z: 2 }) })
    out.push(L('price', 'price: per token', -886, -300, 100, 'graphite', pay * span(t, c.pay - 0.05, 1e9), { anchor: 'left', weight: 700 }), L('limit', 'limit: in tokens', 886, -300, 100, 'graphite', pay * span(t, c.limit - 0.05, 1e9), { anchor: 'right', weight: 700 }))
    // A limit is a shelf: it is full, and the next token finds no room.
    out.push({ kind: 'panel', id: 'shelf', x: (x0 + x1) / 2, y: 116, w: x1 - x0, h: 270, r: 22, fill: '#2f343b', a: pay * up, z: 0 }, L('full', 'full', (x0 + x1) / 2, 318, 96, 'graphite', pay * span(t, c.limit + 0.15, 1e9), { weight: 700 }), L('noroom', 'no room', r7[5]!.x + 40, 350, 96, 'graphite', pay * span(t, c.limit + 0.6, 1e9), { weight: 700 }), { kind: 'mark', id: 'nor', of: 'cross', x: r7[5]!.x + 40, y: -60, size: 110, ink: 'graphite', u: go(t, c.limit + 0.6, 0.25), a: pay * go(t, c.limit + 0.55, 0.05), z: 4 })
    // The same text in two languages. First the whole English article, token by token.
    const ar = t > c.b1 - 0.39 && t < RARE + 0.95 ? 1 : 0, move = go(t, c.shan - 0.3, 0.75), g = englishRows(), TP: [number, number] = [53.6, 66], TS: [number, number] = [45, 50], tx = (i: number) => (i - 16) * TP[0]
    if (ar && t > c.many) view.k = 1 - 0.23 * go(t, c.many + 0.45, 1.2)
    if (ar && t > c.many) view.y = 118 * go(t, c.many + 0.45, 1.2)
    const counted = (i: number) => c.english - 0.05 + i * Math.max(0.015, (c.n33 + 0.25 - c.english) / 33), n33 = Math.min(33, g.filter((_, i) => t > counted(i)).length)
    out.push(L('article1', 'Article 1, Universal Declaration of Human Rights', -886, -344, 66, 'graphite', ar * span(t, 0, c.english - 0.4), { anchor: 'left', weight: 600 }))
    g.forEach((x, i) => {
        const w = lerp(x.w, TS[0], move), h = lerp(x.h, TS[1], move)
        if (move < 0.96) out.push({ ...x, x: lerp(x.x, tx(i), move), y: lerp(x.y, -290, move), w, h, edge: lerp(x.edge, 0, move), blank: move > 0.35, dot: move > 0.2 ? 0 : 1, num: undefined, a: ar * (1 - go(t, c.shan + 0.15, 0.2)), lit: hit(t, counted(i), { life: 0.6 }) * 0.8, blue: go(t, counted(i), 0.15) * (1 - move), z: 2 })
    })
    out.push({ kind: 'tiles', id: 't33', x: 0, y: -290, a: ar * go(t, c.shan + 0.1, 0.25), cols: 33, pitch: TP, size: TS, n: 33, tone: () => 2, tall: 0.3 })
    out.push(L('n33', `English: ${Math.max(1, n33)} tokens`, -886, lerp(-344, -372, move), lerp(104, 84, move), 'cobalt', ar * span(t, c.english - 0.05, 1e9), { anchor: 'left', weight: 700 }), L('whose33', 'Qwen3-0.6B tokenizer', 886, lerp(-340, -372, move), 56, 'graphite', ar * span(t, c.english + 0.2, 1e9), { anchor: 'right', weight: 600 }))
    // Then the whole Shan article over its tokens, each of the same size.
    const sa = ar * span(t, c.shan + 0.2, 1e9), run = Math.max(0, (t - c.shan - 1.6) / Math.max(1.2, c.many + 0.9 - c.shan - 1.6)), rowAt = (k: number) => -118 + k * TP[1], n376 = Math.min(376, Math.floor(376 * Math.min(1, run)))
    out.push(L('n376', n376 < 2 ? 'Shan' : `Shan: ${n376} tokens`, -886, -202, 84, 'cobalt', sa, { anchor: 'left', weight: 700 }), L('eleven', 'over 11 times', 886, -202, 84, 'graphite', ar * span(t, c.many + 0.9, 1e9), { anchor: 'right', weight: 700 }))
    SHAPE.lines.forEach((l, i) => out.push({ kind: 'outline', id: `sl${i}`, d: l.path, em: SHAPE.em, size: 56, w: l.width, ink: 'red', x: -886 + l.width * 56 / SHAPE.em / 2, y: -90 + i * 92, a: sa * (1 - go(t, c.shan + 1.5 + i * 0.12, 0.3)) }))
    // Rows of 33, under the 33 of English and as wide, until they leave the picture. Then the camera goes back.
    out.push({ kind: 'tiles', id: 't376', x: 0, y: rowAt(5.5), a: sa, cols: 33, pitch: TP, size: TS, n: 396, tone: (i) => (i < n376 ? 2 : -1), drop: (i) => (n376 < 376 && i < n376 && i > n376 - 8 ? 9 * (8 - n376 + i) : 0), tall: 0.3 })
    // Why. Few pairs of Shan were joined: a word of it is eight pieces, and the same word in English is one. Two bars of the same width.
    const why2 = t > RARE + 0.3 && t < c.b3 + 0.4 ? 1 : 0, W = 1640, X = -W / 2, ks = 180, kw = SHAPE.kon.width * ks / SHAPE.em, hOn = c.words + 0.7, hu = why2 * span(t, hOn, 1e9, 0.15)
    out.push(L('rare', 'likely: rare in the text, few joins', X, -374, 80, 'graphite', why2 * span(t, c.rare - 0.1, 1e9), { anchor: 'left', weight: 700 }), { kind: 'outline', id: 'kon', d: SHAPE.kon.path, em: SHAPE.em, size: ks, w: SHAPE.kon.width, ink: 'red', x: X + kw / 2, y: -156, a: why2 }, L('konl', '(human)', X + kw + 50, -166, 84, 'graphite', why2, { anchor: 'left', weight: 600 }), L('kon8', '8 tokens', -X, -166, 120, 'graphite', why2 * span(t, c.words - 0.1, 1e9), { anchor: 'right', weight: 700, high: 0.35 }))
    KON.forEach((id, i) => { const gap = 22 * go(t, FALL(i), 0.25), n = go(t, NUMBER(i), 0.15); out.push({ kind: 'plate', id: `kon${i}`, x: X + (i + 0.5) * W / 8, y: 4 + (t > FALL(i) ? -14 * hit(t, FALL(i), { life: 0.4 }) : 0), w: W / 8 - gap, h: 116, text: n > 0.5 ? commas(id) : '', size: 48, a: why2, z: 3 }) })
    out.push(L('humanw', 'human', X, 164, 140, 'red', hu, { anchor: 'left', weight: 700, high: 0.35 }), L('human1', '1 token', -X, 164, 120, 'graphite', hu, { anchor: 'right', weight: 700, high: 0.35 }), { kind: 'plate', id: 'hbar', x: 0, y: 304 + land(t, hOn, 60, 0.4), w: W, h: 116, text: commas(HUMAN), size: 72, a: hu, z: 3 })
    // What to do.
    const ck = t > c.b3 - 0.49 && t < c.end + 0.7 ? 1 : 0, col = (i: number) => -886 + 52 + i * 104, ay = -238, by = 0
    out.push(L('check', 'check: spelling', 886, ay, 76, 'graphite', ck * span(t, c.check - 0.1, 1e9), { anchor: 'right', weight: 700 }), L('check2', 'letter counts', 886, by, 76, 'graphite', ck * span(t, c.counts - 0.1, 1e9), { anchor: 'right', weight: 700 }))
    out.push(...sockets('cs', 11, col(5), ay, 104, 92, () => ck, (i) => ({ text: WRONG[i]!, ink: 'red', lit: 1, dark: false, z: 2 })))
    const HT = Math.max(0.8, c.counts - c.check - 0.4)
    ;[3, 5, 6].forEach((i) => out.push({ kind: 'mark', id: `x${i}`, of: 'cross', x: col(i), y: ay - 88, size: 58, ink: 'graphite', u: 1, a: ck * go(t, c.check + 0.2 + HT * [0, 0, 0, 0.39, 0, 0.5, 0.56][i]!, 0.15), z: 4 }))
    // Counting a letter: each R of strawberry gets its number, and stays.
    const berry = RIGHT.filter(Boolean), rs = [2, 7, 8]
    berry.forEach((q, i) => out.push(L(`cb${i}`, q.toLowerCase(), col(i), by, 116, rs.includes(i) ? 'red' : 'grey', ck * span(t, c.counts - 0.25 + i * 0.03, 1e9, 0.12), { weight: 700, high: 0.35 })))
    rs.forEach((i, k) => out.push({ kind: 'ring', id: `cr${k}`, x: col(i), y: by - 3, w: 96, h: 124, r: 28, ink: 'graphite', width: 8, u: go(t, c.counts + 0.1 + k * 0.24, 0.2), a: ck * go(t, c.counts + 0.1 + k * 0.24, 0.1), z: 4 }, L(`cn${k}`, String(k + 1), col(i), by + 112, 88, 'graphite', ck * span(t, c.counts + 0.15 + k * 0.24, 1e9, 0.1), { weight: 700 })))
    // The same text as two bars: 33 and 376.
    const en = ck * span(t, c.expect - 0.1, 1e9), BW = 1772, sw = lerp(60, BW, go(t, c.other, 0.9))
    out.push({ kind: 'plate', id: 'm33', x: -886 + BW * 33 / 376 / 2, y: 246, w: BW * 33 / 376, h: 72, text: '', size: 40, a: en, z: 2 }, L('m33l', 'English: 33 tokens', -886 + BW * 33 / 376 + 34, 246, 72, 'cobalt', en, { anchor: 'left', weight: 700 }), { kind: 'plate', id: 'm376', x: -886 + sw / 2, y: 356, w: sw, h: 88, text: t > c.other + 0.6 ? 'Shan: 376 tokens' : '', size: 66, a: ck * span(t, c.other - 0.05, 1e9), z: 2 })
    return out
}

// ── Recap ───────────────────────────────────────────────────────────────────

/** A thing that rocks, and comes to rest. */
const swingOf = (t: number, at: number) => (t < at ? 0 : Math.sin((t - at) * 7) * Math.exp(-(t - at) * 2.2))
function recap(t: number, view: View): Thing[] {
    const r = T.recap
    if (t < T.care.end - 0.19) return []
    const out: Thing[] = []
    // The whole path in one picture: four rows, one over the other.
    const a = t < r.b1 + 0.6 ? 1 : 0, seven = row7(), lv = [r.text, r.tokens, r.ids, r.model], ys = [-296, -96, 92, 284], caps = [-392, -202, 18, 176], on = (i: number) => go(t, lv[i]! - 0.12, 0.25)
    const words = [['text', 'red'], ['tokens', 'red'], ['token IDs', 'cobalt'], ['AI model', 'graphite']] as const
    words.forEach(([w, ink], i) => out.push(L(`rl${i}`, w, -866, caps[i]!, 72, ink, a * on(i), { anchor: 'left', weight: 700 })))
    bar([0, 0, 0, 0, 0, 0]).forEach((x, i) => out.push({ ...x, id: `rb${x.id}`, x: x.x - 866 + 766, y: ys[0]!, a, h: 124, edge: 26, num: undefined, dot: 0, lift: t > lv[0]! - 0.1 ? 16 * hit(t, lv[0]! - 0.1 + i * 0.03, { life: 0.4 }) : 0, z: 1 }))
    seven.forEach((x, i) => out.push({ ...x, id: `rt${x.id}`, y: ys[1]! + land(t, lv[1]! - 0.2 + i * 0.04, 70, 0.4), a: a * span(t, lv[1]! - 0.2 + i * 0.04, 1e9, 0.1), h: 140, edge: 34, num: undefined, lift: t > lv[1]! - 0.1 ? 18 * hit(t, lv[1]! - 0.1 + i * 0.04, { life: 0.4 }) : 0, z: 1 }))
    seven.forEach((x, i) => {
        const u = go(t, r.model - 0.05 + i * 0.08, 0.5), l = go(t, lv[2]! - 0.1 + i * 0.04, 0.2), w = Math.max(76, x.w), size = 58
        out.push({ kind: 'plate', id: `rq${i}`, x: x.x, y: ys[2]! + land(t, lv[2]! - 0.2 + i * 0.04, 60, 0.4), w, h: 86, size, text: x.num!, a: a * l, z: 4 })
        if (u > 0) out.push({ kind: 'plate', id: `rp${i}`, x: x.x, y: lerp(ys[2]!, ys[3]!, u), w, h: 86, size, text: x.num!, a, z: 5 })
    })
    out.push({ kind: 'model', id: 'rm', x: 0, y: lerp(620, ys[3]!, go(t, lv[2]! + 0.3, 0.6)), w: 1800, h: 156, a, slots: seven.map((x) => ({ x: x.x, y: 0, w: Math.max(76, x.w) + 8, h: 84 })), z: 3 })
    // The answer.
    const an = t > r.b1 - 0.29 && t < r.b2 + 0.55 ? 1 : 0
    // First the word and the strawberry, as at the start. Then the model comes with its number.
    const come = go(t, r.one - 0.85, 0.9), rollOff = come * come
    WRONG.forEach((c, i) => { const at = r.said - 0.15 + i * 0.06, x = lerp(colX(i), (i - 5) * 154, come), y = lerp(0, -335, come); out.push(L(`ra${i}`, c, x, y + land(t, at, 60, 0.4), 124, 'red', an * span(t, at, 1e9, 0.12), { weight: 700 })); if (i > 0) out.push({ kind: 'rule', id: `rah${i}`, x: x - lerp(70, 88, come), y: y + 5, to: [x - lerp(50, 66, come), y + 5], width: 8, ink: 'pale', a: an * span(t, at, 1e9, 0.12) }) })
    out.push({ kind: 'toy', id: 'rfruit', of: 'strawberry', x: lerp(-690, -1400, rollOff), y: -50, size: 330, turn: -0.35 + 3 * rollOff, a: an * (come < 0.98 ? 1 : 0), z: 1 })
    out.push({ kind: 'model', id: 'rin', x: 0, y: lerp(980, 80, come), w: 1800, h: 620, a: an * (come > 0.01 ? 1 : 0), label: 'AI model: Qwen3-0.6B', labelSize: 68, labelAt: [-490, -240] })
    out.push({ kind: 'plate', id: 'rnum', x: path(t, -420, [r.none - 0.2, -420, 0.1]), y: lerp(896, -4, come), w: 640, h: 208, size: 160, text: ID, a: an * (come > 0.01 ? 1 : 0), z: 4 })
    out.push(L('rnone', 'no letters', 400, -4, 120, 'white', an * span(t, r.none - 0.05, 1e9), { weight: 700, z: 4 }))
    const heart = (i: number) => go(t, r.heart + 0.3 + i * 0.1, 0.2)
    if (t < r.heart + 0.25) out.push(...sockets('rs', 10, 0, 196, 152, 118, (i) => an * go(t, r.none - 0.1 + i * 0.04, 0.2)))
    else out.push(...sockets('rs2', 11, 0, 196, 152, 118, (i) => (i < 10 ? an : an * heart(i)), (i) => ({ text: heart(i) > 0 ? WRONG[i]! : '?', ink: heart(i) > 0 ? 'red' : 'grey', lit: heart(i), z: 3 })))
    out.push(L('rheart', 'from memory: a mistake', 0, 330, 88, 'white', an * span(t, r.heart + 0.2, 1e9), { weight: 700, z: 4 }))
    // The last picture. Left is what you read: red letters, and the thing that they mean. Right is what the model reads.
    if (t > r.b2 - 0.34) {
        const word = RIGHT.filter(Boolean).join('').toLowerCase(), half = blockOf('lastword', { text: word }, 150, { h: 290, edge: 74 }), up = (at: number) => go(t, at, 0.3), near = go(t, r.b2 + 0.2, 7)
        view.k = 0.965 + 0.035 * near; view.y = 10 * near
        out.push({ ...half, w: 884, x: -474, y: -84, a: 1, lift: t > r.you - 0.02 ? 24 * hit(t, r.you - 0.02, { life: 0.5 }) : 0, z: 2 })
        out.push({ kind: 'toy', id: 'fruit', of: 'strawberry', x: -660, y: -336, size: 235, turn: -0.4 + 0.25 * swingOf(t, r.you), lift: 0, a: 1, z: 3 })
        out.push({ kind: 'model', id: 'lastmodel', x: 484, y: -84, w: 884, h: 330, a: 1, slots: [{ x: 0, y: 0, w: 764, h: 226 }], warm: 0.5 + 0.5 * go(t, r.tokens2, 0.4), z: 2 })
        out.push({ kind: 'plate', id: 'lastid', x: 484, y: -84 + land(t, r.tokens2 - 0.1, 150, 0.55), w: 752, h: 224, size: 178, text: ID, a: span(t, r.tokens2 - 0.1, 1e9, 0.06), z: 4 })
        // The line that one repeats, in raised letters.
        const line = (id: string, words: string, x: number, y: number, at: number) => L(id, words, x, y + land(t, at, 60, 0.45), 124, 'graphite', span(t, at, 1e9, 0.08), { weight: 700, z: 4 })
        out.push(line('last1a', 'You', -474, 204, r.you), line('last1b', 'read letters.', -474, 348, r.you + 0.2), line('last2a', 'AI models', 484, 204, r.models), line('last2b', 'read tokens.', 484, 348, r.tokens2 - 0.35))
    }
    return out
}
void BERRY; void SHAN

export const acts3 = (t: number, view: View): Thing[] => [...bpe1(t, view), ...bpe2(t), ...bpe3(t), ...care(t, view), ...recap(t, view)]
