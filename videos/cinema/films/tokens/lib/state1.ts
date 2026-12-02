// The state of the hook, of step 1 (cut) and of step 2 (number).
import { hit } from 'vizmatic/stage'
import { BERRY, CELLS, ENGLISH, ID, LIST, LIST_BERRY, RIGHT, SIZE, TRAIN, WRONG } from './data'
import type { View } from './state'
import { T } from './times'
import { E, EDGE, blockOf, bump, commas, go, headWide, inRow, land, lazy, lerp, path, pop, span, wide, type Block, type Ink, type Label, type Model, type Thing } from './things'

export const frac = (n: number) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q) }
export const L = (id: string, text: string, x: number, y: number, size: number, ink: Ink, a: number, o: Partial<Label> = {}): Label => ({ kind: 'label', id, text, x, y: y + 14 * (1 - Math.min(1, a)), size, ink, a, ...o })

// ── The seven tokens, as the row that the film comes back to ────────────────

export const GAP = 16
const cellOf = (i: number) => ({ ...CELLS[i]!, num: commas(Number(CELLS[i]!.num)) })
const total = (size: number) => CELLS.reduce((a, _, i) => a + blockOf('', cellOf(i), size).w, 0) + GAP * 6
/** The size of the letters, so that the seven tokens are as wide as the frame allows. */
export const size7 = lazy(() => Math.floor(Math.min(96, 96 * 1740 / total(96))))
export const seven = (o: Partial<Block> = {}): Block[] => {
    const blocks = CELLS.map((_, i) => blockOf(`s${i}`, cellOf(i), size7(), o)), xs = inRow(blocks.map((b) => b.w), GAP)
    return blocks.map((b, i) => ({ ...b, x: xs[i]! }))
}
export const row7 = lazy(() => seven())
/** The bar before the cut: the same letters with their own spaces. */
const natural = lazy(() => CELLS.map((c, i) => wide(c.text, size7()) + (c.space ? size7() * 0.3 : 0) + size7() * 0.03 + (i === 0 ? size7() * 0.22 : i === 6 ? size7() * 0.1 : 0)))

/** The bar, with each of its six cuts open by 0 to 1. */
export function bar(open: readonly number[]): Block[] {
    const ROW7 = row7(), NAT = natural(), ws = ROW7.map(({ w }, i) => lerp(NAT[i]!, w, ((open[i - 1] ?? 1) + (open[i] ?? 1)) / 2 * (i === 0 ? open[0]! : i === 6 ? open[5]! : 1)))
    const gaps = open.map((u) => u * GAP), all = ws.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0)
    let x = -all / 2
    return ROW7.map((b, i) => {
        const m = x + ws[i]! / 2
        x += ws[i]! + (gaps[i] ?? 0)
        return { ...b, x: m, w: ws[i]!, joinL: i === 0 ? 0 : Math.max(0, 1 - open[i - 1]!), joinR: i === 6 ? 0 : Math.max(0, 1 - open[i]!), dot: i === 0 ? 0 : Math.min(1, open[i - 1]!) }
    })
}
/** Where the six cuts are, when the cuts before them are open. */
export const cutAt = (k: number) => { const row = bar([0, 1, 2, 3, 4, 5].map((i) => (i < k ? 1 : 0))), b = row[k]!; return b.x + b.w / 2 }

/** The wide model at the bottom, with a window for each number. */
export const slab = (y: number, a: number, xs: readonly number[], ws: readonly number[], o: Partial<Model> = {}): Model => ({
    kind: 'model', id: 'model', x: 0, y, a, w: 1800, h: 280, label: 'AI model', labelSize: 84, labelAt: [0, 66],
    slots: xs.map((x, i) => ({ x, y: -62, w: ws[i]!, h: 96 })), ...o,
})
/** A question of the film: large in the middle, and then small at its corner. */
export function question(t: number, id: string, n: number, words: string, on: number, small: number, off: number, size = 120): Thing[] {
    const a = span(t, on, off, 0.3), m = go(t, small, 0.7), w = headWide(words, size), x = -(w + 190) / 2
    return [...disc(id, n, lerp(x + 74, -846, m), lerp(-20, -348, m), lerp(74, 40, m), a), L(`${id}t`, words, lerp(x + 190, -780, m), lerp(-20, -348, m), lerp(size, 76, m), 'graphite', a, { anchor: 'left', weight: 700, head: true })]
}
export const disc = (id: string, n: number, x: number, y: number, r: number, a: number): Thing[] => [
    { kind: 'panel', id: `${id}d`, x, y, a, w: r * 2, h: r * 2, r, fill: '#2f343b', z: 1 }, L(`${id}n`, String(n), x, y + 2, r * 1.25, 'white', a, { weight: 700, z: 2 }),
]

/** When the first letter of the answer lands. */
export const TYPED = 0.12

// ── Hook ────────────────────────────────────────────────────────────────────

/** Where letter i of the answer stands: beside the strawberry. */
export const colX = (i: number) => -388 + i * 120
function hook(t: number, view: View): Thing[] {
    const h = T.hook
    if (t > T.cut.step + 0.4) return []
    const out: Thing[] = []
    // The strawberry, near, and beside it the letters that the model types. Then there is room for the question.
    const back = go(t, 0.45, 1.75)
    view.k = lerp(1.5, 1, back); view.x = lerp(-440, 0, back); view.y = lerp(-40, 0, back)
    if (t > 2.3) view.k = 1 + 0.04 * go(t, 2.3, 5) - 0.04 * go(t, h.not - 0.3, 0.6)
    const typed = (i: number) => TYPED + i * (h.spoken - 0.1 - TYPED) / 10, n = WRONG.filter((_, i) => t >= typed(i)).length, leave = h.models - 0.35, roll = go(t, h.b2 - 1.0, 0.95)
    out.push({ kind: 'toy', id: 'first', of: 'strawberry', x: lerp(-690, 640, roll), y: lerp(-50, -110, roll), size: lerp(330, 400, roll), turn: 0.42 + 0.2 * Math.sin(Math.max(0, t - 0.1) * 6) * Math.exp(-Math.max(0, t - 0.1) * 1.6) - 6.2832 * roll, a: t < h.end + 0.75 ? 1 : 0, z: 1 })
    // What we wrote, at the right.
    const ask = span(t, 2.05, h.gave - 0.2, 0.3, 0.25), size = 68, say = 'Spell this word:', w1 = wide(say, size, 600), w2 = wide('strawberry', size), all = w1 + w2 + size * 0.33, mid = 880 - (all + 82) / 2, askY = -368
    out.push(
        { kind: 'panel', id: 'ask', x: mid, y: askY, w: all + 82, h: 122, r: 46, fill: '#ffffff', shadow: 1, a: ask },
        L('ask1', say, mid - all / 2, askY, size, 'graphite', ask, { anchor: 'left', weight: 600 }), L('ask2', 'strawberry', mid + all / 2, askY, size, 'red', ask, { anchor: 'right', weight: 700 }),
    )
    const me = span(t, -1, leave, 0.2, 0.25), they = span(t, h.models - 0.1, h.b2 - 0.9, 0.3, 0.3)
    out.push(
        { kind: 'model', id: 'avatar', x: -372, y: lerp(-172, -300, go(t, leave, 0.5)), w: 92, h: 92, a: Math.max(me, span(t, leave - 0.1, h.b2 - 0.9)) },
        L('who1', 'small AI model', -296, -172, 66, 'graphite', me, { anchor: 'left', weight: 700 }), L('who1b', 'Qwen3-0.6B', -296 + wide('small AI model', 66) + 34, -170, 56, 'graphite', me * go(t, 1.3, 0.4), { anchor: 'left', weight: 600 }),
        L('who2', 'AI models like ChatGPT', -296, -296, 76, 'graphite', they, { anchor: 'left', weight: 700 }),
    )
    WRONG.forEach((c, i) => {
        const on = typed(i)
        out.push(L(`w${i}`, c, colX(i), 0 + land(t, on, 70, 0.4), 122, 'red', Math.min(go(t, on - 0.02, 0.06), 1 - go(t, leave + i * 0.012, 0.22)), { weight: 700 }))
        if (i > 0) out.push({ kind: 'rule', id: `h${i}`, x: colX(i) - 70, y: 4, to: [colX(i) - 50, 4], width: 8, ink: 'pale', a: span(t, on, leave, 0.08, 0.2) })
    })
    if (n < WRONG.length) out.push({ kind: 'panel', id: 'caret', x: colX(n) - 34, y: 2, w: 12, h: 118, r: 6, fill: '#2f343b', a: t % 0.5 < 0.36 || n > 0 ? 1 : 0 })
    // Under it the right spelling. Three letters are wrong.
    const rightOn = h.spoken + 0.1, show = span(t, rightOn, leave, 0.25, 0.2)
    RIGHT.forEach((c, i) => { if (c) out.push(L(`r${i}`, c, colX(i), 168, 84, 'graphite', span(t, rightOn + i * 0.03, leave, 0.2, 0.2), { weight: 600 })) })
    out.push(L('rr', 'right spelling', -690, 172, 62, 'graphite', show, { weight: 600 }))
    ;[3, 5, 6].forEach((i, k) => out.push({ kind: 'ring', id: `ring${i}`, x: colX(i), y: -2, w: 106, h: 142, r: 28, ink: 'graphite', width: 7, u: go(t, rightOn + 0.3 + k * 0.14, 0.3), a: span(t, rightOn + 0.3 + k * 0.14, leave, 0.1, 0.2) }))
    // How it was asked: thinking mode off, and one example, which is ours.
    out.push(L('off', 'thinking mode off', -860, 300, 64, 'graphite', span(t, h.once - 0.05, leave, 0.2, 0.2), { anchor: 'left', weight: 700 }), L('tag', 'one example:', -860, 388, 60, 'graphite', span(t, h.gave - 0.05, leave, 0.2, 0.2), { anchor: 'left', weight: 600 }))
    const e0 = -860 + wide('one example:', 60, 600) + 30, e1 = wide(say, 60, 600) + 18, e2 = wide('heavy', 60) + 60
    out.push(L('ex1', say, e0, 388, 60, 'graphite', span(t, h.gave, leave, 0.2, 0.2), { anchor: 'left', weight: 600 }), L('ex2', 'heavy', e0 + e1, 388, 60, 'red', span(t, h.gave, leave, 0.2, 0.2), { anchor: 'left', weight: 700 }), L('ex3', 'H-E-A-V-Y', e0 + e1 + e2, 388, 60, 'red', span(t, h.example - 0.1, leave, 0.2, 0.2), { anchor: 'left', weight: 700 }))
    out.push(L('why', 'Why?', -420, -330, 150, 'graphite', span(t, h.why - 0.05, h.models - 0.4, 0.2), { anchor: 'left', weight: 700 }))
    // AI models do not read the letters of the word, one by one.
    const off = h.b2 - 1.0, lettersOut = 1 - go(t, off, 0.25), strike = go(t, h.letters + 0.4, 0.7), word = RIGHT.filter(Boolean)
    word.forEach((c, i) => out.push(L(`l${i}`, c.toLowerCase(), -388 + i * 128, 0 + land(t, h.models + 0.05 + i * 0.03, 50, 0.4), 122, 'red', span(t, h.models + 0.05 + i * 0.03, off, 0.12, 0.25), { weight: 700 })))
    out.push(L('letters', 'letter by letter', -440, -150, 92, 'graphite', span(t, h.letters - 0.1, off, 0.22, 0.25), { anchor: 'left', weight: 700 }))
    if (strike > 0.02) out.push({ kind: 'panel', id: 'strike', x: -450 + 655 * strike, y: -2, w: 1310 * strike, h: 5, r: 2, fill: '#2f343b', a: lettersOut, z: 3 })
    const tok = h.tokens - 0.12, up = go(t, h.b2 - 0.6, 0.6)
    out.push(L('TOKENS', 'TOKENS', lerp(-450, -862, up), lerp(250, -350, up), lerp(240, 140, up), 'graphite', span(t, tok, h.end - 0.15, 0.12, 0.2), { anchor: 'left', weight: 700 }))
    // Three questions.
    const questions = [[h.q1, 'What are tokens?'], [h.q2, 'Who makes them?'], [h.q3 - 0.1, 'Why can it be 11 times as many?']] as const
    questions.forEach(([on, words], i) => {
        // The first one comes along, large, and goes to its corner when the sentence comes.
        const stay = i === 0 ? T.cut.step - 0.15 : h.end + 0.02, a = span(t, on - 0.08, stay, 0.22), m = i === 0 ? go(t, h.end - 0.1, 0.7) : 0, m2 = i === 0 ? go(t, T.cut.text - 0.55, 0.6) : 0, w = headWide(words, 120), x1 = -(w + 190) / 2, k = i === 0 ? 1 + 0.25 * barNear(t) : 1
        out.push(...disc(`q${i}`, i + 1, lerp(lerp(-820, x1 + 74, m), -846, m2) / k, lerp(lerp(-130 + i * 180, 20, m), -348, m2) / k, lerp(lerp(60, 74, m), 40, m2) / k, a), L(`qt${i}`, words, lerp(lerp(-720, x1 + 190, m), -780, m2) / k, lerp(lerp(-130 + i * 180, 20, m), -348, m2) / k, lerp(lerp(82, 120, m), 76, m2) / k, 'graphite', a, { anchor: 'left', weight: 700, head: true }))
    })
    return out
}

// ── Step 1: cut ─────────────────────────────────────────────────────────────

/** How near the camera is while the sentence is one bar. */
export const barNear = (t: number) => (t > T.hook.end + 0.8 && t < T.cut.b2 ? go(t, T.cut.text - 0.6, 0.8) * (1 - go(t, T.cut.before - 0.75, 0.9)) : 0)
export const CUTS = [0, 1, 2, 3, 4, 5].map((k) => lerp(T.cut.cuts + 0.1, T.cut.pieces - 0.1, k / 5))
const cuts = lazy(() => [0, 1, 2, 3, 4, 5].map(cutAt))
export const stepLabel = (id: string, n: number, words: string, a: number, small = 0, k = 1): Thing[] => [L(id, `Step ${n}: ${words}`, lerp(-886, -905, small) / k, lerp(-348, -356, small) / k, lerp(76, 56, small) / k, 'graphite', a, { anchor: 'left', weight: 700 })]

function cut(t: number, view: View): Thing[] {
    const c = T.cut
    if (t < T.hook.end - 0.19 || t > T.number.start - 0.02) return []
    const out: Thing[] = [], CX = cuts(), SIZE7 = size7()
    out.push(...stepLabel('step1', 1, 'cut', span(t, c.step + 0.2, c.b2 + 0.2), go(t, c.gate - 0.6, 0.35), 1 + 0.25 * barNear(t)))
    // The text goes down to the model. A program comes between: the tokenizer.
    const near = 0, model = span(t, c.before - 0.5, c.b2, 0.2, 0.5)
    const y = path(t, 10, [c.before - 0.1, -60, 0.7], [c.end - 0.6, -50, 0.6]) + near * 120
    out.push(slab(path(t, 640, [c.before - 0.5, 356, 0.8], [c.b2 - 0.05, 650, 0.8]), model, [], [], { label: 'AI model', labelAt: [0, 0], h: 150, labelSize: 72 }))
    const words7 = [c.text, c.text + 0.12, c.text + 0.42, c.text + 0.62, c.text + 0.76, c.text + 0.84, c.text + 1.35]
    const open = CUTS.map((at) => pop(t, at - 0.075, 0.2, 0.40)), row = bar(open), drop = 0, a = 1
    const lift = (i: number) => (i === 3 ? bump(t, c.word, c.b3) : i === 1 || i === 2 ? bump(t, c.part, c.b3) : i === 6 ? bump(t, c.symbol, c.b3) : 0)
    const focus = (i: number) => (i === BERRY ? bump(t, c.berry, c.roo - 0.15) : i === 1 ? bump(t, c.kang - 0.05, c.aroo - 0.1, 0.22, 0.22) : i === 2 ? bump(t, c.aroo - 0.05, c.end - 0.5, 0.22) : 0)
    const b3 = go(t, c.b3, 0.6)
    row.forEach((b, i) => out.push({ ...b, y: y + lerp(0, 60, go(t, c.b2, 0.6)) + land(t, words7[i]! - 0.12, 90, 0.4), a: span(t, words7[i]! - 0.12, 1e9, 0.1), lift: lift(i) * 44 + focus(i) * 30 + (t > words7[i]! ? 16 * hit(t, words7[i]!, { life: 0.45 }) : 0), lit: focus(i) * 0.6, dot: Math.min(b.dot ?? 1, t < words7[i]! ? 0 : 1), z: 1 }))
    // The frame of the tokenizer, and its blade, which goes from cut to cut.
    const gate = span(t, c.gate - 0.25, c.b2 + 0.1, 0.2, 0.4), k = CUTS.filter((x) => t > x - 0.16).length
    const x = path(t, CX[0]! - 9, ...CUTS.map((at, i): [number, number, number] => [at - 0.34, CX[i]! - 9, 0.21]), [c.pieces + 0.15, 900, 0.6])
    void k
    out.push({ kind: 'gate', id: 'gate', x, y: -44 + lerp(-60, 0, go(t, c.gate - 0.25, 0.5)), a: gate, w: 1830, h: 360, down: Math.max(0, ...CUTS.map((at) => bump(t, at - 0.10, at + 0.06, 0.09, 0.22))), z: 2 })
    out.push(L('tokenizer', 'tokenizer', -886, -250 + lerp(-60, 0, go(t, c.gate - 0.25, 0.5)), 58, 'graphite', gate, { anchor: 'left', weight: 700, z: 3 }))
    // Each cut throws some crumbs. A kangaroo watches from the rail, and it hops when the cut goes through its name.
    CUTS.forEach((at, k) => { for (let i = 0; i < 3; i++) { const n = k * 7.3 + i * 2.9, u = t - at + 0.02, v = 190 + 160 * frac(n), up = 260 + 190 * frac(n + 3), h = Math.max(0, up * u - 820 * u * u), end = up / 820, w = Math.min(u, end); if (u > 0) out.push({ kind: 'toy', id: `crumb${k}.${i}`, of: 'crumb', x: CX[k]! + (frac(n + 1) - 0.5) * v * w * 2.2, y: 54 + (10 + 26 * frac(n + 5)) * w * 2, size: 8 + 9 * frac(n + 2), lift: h, a: span(t, at, at + 1.5, 0.02, 0.5), z: 3 }) } })
    const scare = t - CUTS[1]!, hop = scare > 0 && scare < 0.62 ? 150 * Math.sin(Math.PI * scare / 0.62) : scare >= 0.62 && scare < 0.92 ? 34 * Math.sin(Math.PI * (scare - 0.62) / 0.30) : 0
    out.push({ kind: 'toy', id: 'roo', of: 'kangaroo', x: -330, y: -262 + lerp(-60, 0, go(t, c.gate - 0.25, 0.5)), size: 150, lift: hop, fear: Math.max(0, 0.9 * hit(t, CUTS[1]! - 0.03, { life: 1.5 })), a: gate, z: 5 })
    // One, two, three, up to seven.
    row.forEach((b, i) => out.push(L(`n${i}`, String(i + 1), b.x, 132, 68, 'graphite', span(t, CUTS[Math.min(i, 5)]! + (i === 6 ? 0.3 : 0.1), c.def - 0.1), { weight: 700 })))
    // The red dots come up with the cut: they are the spaces.
    {
        const d = row[3]!.x - row[3]!.w / 2 + SIZE7 * 0.23, da = span(t, c.sevenPieces, c.word - 0.1), by = y + lerp(0, 60, go(t, c.b2, 0.6))
        out.push(L('cutdot', 'dot = space in front', d - 60, 236, 64, 'red', da, { weight: 700, z: 5 }), { kind: 'rule', id: 'cutdota', x: d, y: 190, to: [d, by + 122], width: 6, ink: 'red', u: go(t, c.sevenPieces + 0.05, 0.35), arrow: true, a: da, z: 5 })
    }
    // Each piece is a token.
    const one = barNear(t)
    if (one > 0) { view.k = 1 + 0.25 * one; view.y = -12 * one }
    const base = y + 60, count = span(t, c.token, c.b3 - 0.1), full = row[6]!.x + row[6]!.w / 2 - (row[0]!.x - row[0]!.w / 2)
    out.push({ kind: 'bracket', id: 'br7', x: 0, y: base - 176, w: full, a: count, u: go(t, c.token, 0.7) }, L('7tokens', '7 tokens', 0, base - 248, 96, 'graphite', count, { weight: 700 }))
    const kinds: [string, number, number, number, number, number][] = [['a word', row[3]!.x, c.word, row[3]!.w, 216, row[3]!.x + 60], ['part of a word', (row[1]!.x + row[2]!.x) / 2, c.part, row[1]!.w + row[2]!.w + GAP, 216, (row[1]!.x + row[2]!.x) / 2 - 120], ['a symbol', row[6]!.x, c.symbol, row[6]!.w, 216, 716]]
    kinds.forEach(([words, kx, on, kw, ky, lx]) => {
        const ka = span(t, on - 0.05, words === 'a symbol' ? c.b3 + 0.25 : c.b3)
        out.push({ kind: 'bracket', id: `k${words}`, x: kx, y: base + 138, w: kw, down: true, a: ka, u: go(t, on - 0.05, 0.35) }, L(words, words, lx, base + ky, 72, 'graphite', ka, { weight: 700 }))
    })
    // Close: one token, then two.
    const berry = bump(t, c.b3 + 0.05, c.roo - 0.4, 0.8, 0.9), roo = bump(t, c.roo - 0.35, c.end - 0.5, 0.9, 0.6), vx = row[BERRY]!.x * berry * 0.86 + (row[1]!.x + row[2]!.x) / 2 * roo * 0.94
    if (t > c.b3) { view.k = 1 + 0.72 * berry + 0.85 * roo; view.x = vx; view.y = 24 * Math.max(berry, roo) }
    out.push(L('1token', '1 token', row[BERRY]!.x, base + 150, 60, 'graphite', span(t, c.berry + 0.25, c.roo + 0.3), { weight: 700 }))
    const mid = (row[1]!.x - row[1]!.w / 2 + row[2]!.x + row[2]!.w / 2) / 2
    out.push({ kind: 'bracket', id: 'br2', x: mid, y: base + 118, w: row[1]!.w + row[2]!.w + GAP, down: true, a: span(t, c.roo + 0.2, c.end), u: go(t, c.roo + 0.2, 0.5) }, L('2tokens', '2 tokens', mid, base + 178, 60, 'graphite', span(t, c.roo + 0.1, c.end), { weight: 700 }))
    // The dot is the space.
    const dot = row[1]!.x - row[1]!.w / 2 + SIZE7 * 0.2, sp = span(t, c.roo + 0.3, c.end - 0.1)
    out.push(L('space', 'dot = space in front', dot + 150, base - 172, 42, 'red', sp, { weight: 700 }), { kind: 'rule', id: 'spacearrow', x: dot - 20, y: base - 142, to: [dot, base - 66], width: 5, ink: 'red', u: go(t, c.roo + 0.35, 0.4), arrow: true, a: sp, z: 4 })
    void b3
    return out
}

// ── Step 2: number ──────────────────────────────────────────────────────────

/** Rows of the vocabulary around the place p, in a window around y. */
export function rows(id: string, p: number, x: number, y: number, w: number, pitch: number, size: number, a: number, half: number, o: { lit?: (n: number) => number; out?: (n: number) => number } = {}): Thing[] {
    const things: Thing[] = []
    for (let i = Math.max(0, Math.floor(p) - 5); i <= Math.min(LIST.length - 1, Math.ceil(p) + 5); i++) {
        const dy = (i - p) * pitch, [n, word] = LIST[i]!, edge = 1 - Math.max(0, Math.min(1, (Math.abs(dy) - half) / (pitch * 0.6)))
        if (edge <= 0) continue
        things.push({ kind: 'row', id: `${id}${i}`, x, y: y + dy, a: a * edge, num: commas(n), text: word.trim(), space: word.startsWith(' '), w, h: pitch - 14, size, lit: o.lit?.(n) ?? 0, out: o.out?.(n) ?? 0, z: n === 72600 ? 2 : 1 })
    }
    return things
}

const STREET_ROWS = LIST.map(([i, w]) => ({ num: commas(i), text: w.trim(), space: w.startsWith(' ') }))
/** The place of ' strawberry' and of '.' on the street of the list. */
const STREET = { x0: -800, x1: 840, y: 130 }
const onStreet = (n: number) => lerp(STREET.x0, STREET.x1, n / (SIZE - 1))

function number(t: number, view: View): Thing[] {
    const n = T.number
    if (t < n.start - 0.1 || t > n.b4 - 0.05) return []
    const out: Thing[] = [], ROW7 = row7()
    out.push(...stepLabel('step2', 2, 'number', span(t, n.step + 0.5, n.list - 0.75)))
    // The list is a street of rows into the depth. The camera goes down to it: the list runs to its end, and back to the place of strawberry.
    const list = span(t, n.list - 0.2, n.said + 1.55, 0.4, 0.4), pathOf = (x: number) => path(x, 14, [n.tokens - 0.1, LIST.length - 6, 2.1], [n.b1 - 0.1, LIST_BERRY, 2.3]), p = pathOf(t), stop = n.b1 + 2.25
    const low = go(t, n.list - 0.75, 1.2) * (1 - go(t, n.b1 + 0.95, 1.25)), slide = go(t, n.place + 1.9, 0.5), near = lerp(-0.7, 95, go(t, n.list - 0.7, 1.5) ** 3) - (95 - 2.3) * (1 - (1 - go(t, n.b1 + 0.8, 1.2)) ** 4)
    if (low > 0) { view.el = lerp(E, 0.45, low); view.dist = 1 / lerp(1 / 70, 1 / 15, low); view.x = 165 * low; view.y = -130 * low; view.open = lerp(1, 0.35, low) }
    if (t < stop && t > n.list - 0.75) out.push({ kind: 'field', id: 'street', of: 'row', x: 480, y: -12, a: 1, cells: STREET_ROWS, cols: 1, pitch: [760, 108], w: 760, h: 94, size: 66, p, speed: (pathOf(t + 0.01) - pathOf(t - 0.01)) / 0.02, open: 0, near })
    if (t >= stop) out.push(...rows('v', LIST_BERRY, 480, -12, 760, 108, 66, list, 232, { out: (id) => (id === 72600 ? slide : 0), lit: (id) => (id === 72600 ? slide : 0) }))
    const up = span(t, n.vocabulary - 0.1, n.b1 + 1.15, 0.2), flat_ = span(t, n.b1 + 1.75, n.id + 1.5)
    out.push(
        L('vocabularyS', 'vocabulary', -620, -50, 104, 'graphite', up, { anchor: 'left', stand: true }), L('fixedS', 'fixed list of tokens', -560, 96, 60, 'graphite', span(t, n.list, n.b1 + 1.0), { anchor: 'left', stand: true }), L('sizeS', `${commas(SIZE)} tokens`, -500, 212, 70, 'graphite', span(t, n.tokens, n.b1 + 1.0), { anchor: 'left', stand: true }),
        L('vocabulary', 'vocabulary', -886, -240, 110, 'graphite', flat_, { anchor: 'left', weight: 700 }), L('size', `${commas(SIZE)} tokens`, -886, -120, 76, 'graphite', span(t, n.b1 + 1.8, n.id - 0.2), { anchor: 'left', weight: 600 }),
        L('whose', 'vocabulary of Qwen3-0.6B', 480, 392, 56, 'graphite', span(t, n.b1 + 2.0, n.said + 1.5), { weight: 600 }),
    )
    // The place is the token ID.
    const rowX = 480 - 380
    out.push(L('tokenID', 'token ID', -60, 10, 92, 'cobalt', span(t, n.id - 0.05, n.said - 0.1), { anchor: 'right', weight: 700 }), { kind: 'rule', id: 'idarrow', x: -40, y: 10, to: [rowX - 88, 10], width: 8, ink: 'cobalt', u: go(t, n.id + 0.1, 0.45), arrow: true, a: span(t, n.id + 0.05, n.said - 0.1) })
    // The seven tokens wait at the left. One comes near and gets its number. Then the others get theirs.
    const home = go(t, n.said + 1.5, 0.8), small = go(t, n.list - 0.75, 0.8) * (1 - home), alone = go(t, n.b1 + 1.05, 0.8) * (1 - home), land1 = n.said + 0.72
    const b2 = go(t, n.address - 0.55, 0.8) * (1 - go(t, n.b3 - 0.1, 0.8)), top = go(t, n.b3 - 0.05, 0.8), gone = 0
    const off = go(t, n.only - 0.1, 0.5)
    ROW7.forEach((b, i) => {
        const isB = i === BERRY, other = !isB && i !== 6
        let x = lerp(b.x, lerp(-470, -128, low) + b.x * lerp(0.46, 0.265, low), small), y = lerp(10, lerp(290, 372, low), small), k = lerp(1, lerp(0.46, 0.265, low), small)
        if (isB) { x = lerp(x, -520, alone); y = lerp(y, 220, alone); k = lerp(k, 1.06, alone) }
        x = lerp(x, isB ? onStreet(72600) : onStreet(13), b2 * (other ? 0 : 1)); y = lerp(y, STREET.y - b.h * 0.6 - 6, b2 * (other ? 0 : 1)) - (i === 6 ? 250 * Math.sin(Math.PI * b2) : 0); k = lerp(k, 1.2, b2 * (other ? 0 : 1))
        y = lerp(y, -196, top) - gone * 560
        const at = isB ? land1 : n.said + 2.25 + (i > BERRY ? i - 1 : i) * 0.13
        out.push({ ...b, x, y, k, a: (isB ? 1 : 1 - alone) * (other ? 1 - b2 : 1) * (1 - gone), blue: Math.max(0.55 * hit(t, n.step + 0.65 + i * 0.12, { life: 0.8 }), go(t, at, isB ? 0.12 : 0.22)) * (1 - off), num: t < n.said ? '?' : b.num, lift: 22 * hit(t, (isB ? land1 : at) + 0.02, { life: 0.4 }), lit: isB ? hit(t, land1, { life: 0.7 }) * 0.6 : hit(t, at, { life: 0.5 }) * 0.5, z: 3 })
        // The number leaves the block and goes into the model. The letters stay.
        const go1 = n.into - 0.1 + i * 0.12, u = go(t, go1, 0.6), from = -196 + b.h / 2 - b.edge / 2
        if (off > 0) out.push({ kind: 'plate', id: `p${i}`, x: b.x, y: path(t, from, [n.only - 0.1, 10, 0.5], [go1, 196 - 62, 0.6]), a: 1, text: b.num!, w: Math.max(b.w, 70), h: lerp(b.edge, 96, off), size: lerp(b.edge * 0.79, 62, off), z: u > 0.5 ? 6 : 5, dim: 0 })
    })
    // The number flies from the row to the block.
    const over = go(t, n.said + 0.02, 0.7)
    if (over > 0 && over < 1) { const b = ROW7[BERRY]!; out.push({ kind: 'plate', id: 'fly', x: lerp(rowX + 70, -520, over), y: lerp(10, 220 + (b.h / 2 - b.edge / 2) * 1.06, over) - 130 * Math.sin(Math.PI * over), a: 1, text: ID, w: lerp(250, b.w * 1.06, over), h: lerp(90, b.edge * 1.06, over), size: lerp(64, b.edge * 0.78, over), z: 8 }) }
    // Only an address: a street of places, and two tokens on it, equally high.
    const street = span(t, n.address - 0.3, n.b3 - 0.05)
    out.push({ kind: 'rule', id: 'street', x: STREET.x0 - 90, y: STREET.y, to: [STREET.x1 + 60, STREET.y], width: 8, ink: 'graphite', u: go(t, n.address - 0.3, 0.8), a: street })
    out.push({ kind: 'tiles', id: 'houses', x: 20, y: STREET.y - 36, a: street, cols: 40, pitch: [42, 60], size: [28, 34], n: 40, tone: (i) => { const hx = 20 + (i - 19.5) * 42; return Math.abs(hx - onStreet(72600)) < 380 || hx < -700 ? -1 : 3 }, z: 0 })
    out.push(
        L('a13', '13', onStreet(13), STREET.y + 108, 132, 'cobalt', span(t, n.address - 0.2, n.b3 - 0.05), { weight: 700 }), L('a72', ID, onStreet(72600), STREET.y + 108, 132, 'cobalt', span(t, n.address - 0.2, n.b3 - 0.05), { weight: 700 }),
        L('address', 'only an address', 250, STREET.y + 108, 76, 'graphite', span(t, n.address, n.b3 - 0.05), { anchor: 'left', weight: 700 }),
        L('more', 'not bigger, not better', 0, -268, 100, 'graphite', span(t, n.higher, n.b3 - 0.05), { weight: 700 }),
        { kind: 'rule', id: 'level', x: -900, y: STREET.y - ROW7[0]!.h * 1.2 - 22, to: [900, STREET.y - ROW7[0]!.h * 1.2 - 22], width: 7, ink: 'graphite', dash: true, u: go(t, n.higher + 0.1, 0.9), a: span(t, n.higher + 0.1, n.b3 - 0.05, 0.1), z: 4 },
    )
    // The model, with a window for each number.
    const fly = go(t, n.sevenNumbers - 0.35, 0.75)
    if (fly > 0) { view.el = lerp(E, 0.50, fly); view.dist = 1 / lerp(1 / 70, 1 / 17, fly); view.k = lerp(1, 1.75, fly); view.x = lerp(0, lerp(-560, 440, go(t, n.sevenNumbers - 0.2, n.b4 - n.sevenNumbers + 0.1)), fly); view.y = lerp(0, 110, fly) }
    const m = go(t, n.model - 1.0, 0.7), xs = ROW7.map((b) => b.x), ws = ROW7.map((b) => Math.max(b.w, 70) + 10)
    if (t > n.model - 1.1 && t < n.b4 + 0.6) out.push({ ...slab(lerp(720, 196, m), 1, xs, ws), z: 4 })
    return out
}

// In training, the model reads rows of token IDs, and learns which one comes next.
export const nextAt = (k: number) => T.number.follow - 0.1 + (k - 2) * 0.62
const ROWS = 6, READ = Array.from({ length: ROWS * 30 }, (_, i) => ({ num: TRAIN[i % TRAIN.length]! }))
/** When word i of the first row falls onto its plate. */
export const wordFalls = (i: number) => T.number.reads - 0.15 + i * 0.14
function training(t: number, view: View): Thing[] {
    const n = T.number
    if (t < n.b4 - 0.05 || t > T.out.start + 0.3) return []
    const out: Thing[] = [], a = span(t, n.b4 - 0.35, n.end - 0.02, 0.3), rise = go(t, n.learns - 0.35, 1.0), on = wordFalls(5) + 0.45, low = (1 - rise) * lerp(0.35, 1, go(t, n.reads + 0.6, 1.3))
    if (low > 0) { view.el = lerp(E, 0.47, low); view.dist = 1 / lerp(1 / 70, 1 / 16, low); view.y = -40 * low; view.open = lerp(1, 1.2, low) }
    // First one row of words. Each falls onto its plate, and leaves its number. Then rows of numbers come from far, and go into the slot of the model.
    const pOf = (x: number) => -0.25 + Math.max(0, x - on) * 1.05, p = pOf(t), y0 = 10, PY = 190, near = t < on ? -0.8 : Math.max(0.6, 60 * go(t, on - 0.3, 1.4) ** 2) * (1 - go(t, n.learns - 0.3, 0.8)) - go(t, n.learns - 0.3, 0.8)
    if (near > -0.75) out.push({ kind: 'field', id: 'read', of: 'plate', x: 0, y: y0, a: 1, cells: READ, cols: ROWS, pitch: [300, PY], w: 276, h: 104, size: 78, p, speed: t > on ? 1.05 : 0, open: 0, near, slot: 160 })
    if (t < on) for (let i = 0; i < ROWS; i++) {
        const u = go(t, wordFalls(i), 0.3), x = (i - (ROWS - 1) / 2) * 300, y = y0 + p * PY
        out.push({ kind: 'plate', id: `w0${i}`, x, y, w: 276, h: 104, text: u > 0.8 ? TRAIN[i]! : '', size: 78, a, z: 2 }, L(`tw${i}`, ENGLISH[i]!.text, x, lerp(y - 150, y, u * u), 78, 'red', a * span(t, n.b4 - 0.3 + i * 0.07, wordFalls(i) + 0.26, 0.12, 0.08), { weight: 700, z: 5 }))
    }
    // One row stands still. From all the IDs so far, the model learns which one comes next.
    const still = go(t, n.learns + 0.15, 0.5), row = TRAIN.slice(0, 5), w = 326, pitch5 = 356, at5 = (k: number) => (k - 2) * pitch5, step = nextAt, k = [2, 3, 4].filter((i) => t > step(i)).length + 1
    if (still > 0) {
        row.forEach((id, i) => {
            const here = i < 2 ? 1 : go(t, step(i) + 0.22, 0.2)
            if (i >= 2) out.push({ kind: 'plate', id: `sq${i}`, x: at5(i), y: -40, w, h: 160, text: '?', size: 96, dim: 0.75, a: a * still * (1 - here), z: 2 })
            out.push({ kind: 'plate', id: `st${i}`, x: at5(i), y: -40 + (i < 2 ? 0 : land(t, step(i) + 0.2, 50, 0.4)), w, h: 160, text: id, size: 96, a: a * still * here, z: 3 }, L(`sw${i}`, ENGLISH[i]!.text, at5(i), -164, 76, 'red', a * still * here, { weight: 700 }))
        })
        if (k >= 2) { const x0 = at5(0) - w / 2, x1 = at5(k - 1) + w / 2; out.push({ kind: 'bracket', id: 'sofar', x: (x0 + x1) / 2, y: -256, w: x1 - x0, ink: 'light', a: a * still, z: 4 }, { kind: 'rule', id: 'next', x: x1, y: -256, to: [at5(k), -222], width: 9, ink: 'light', arrow: true, u: go(t, step(k) + 0.05, 0.2), a: a * still, z: 4 }) }
    }
    out.push(L('train', 'in training: text as token IDs', 0, -394, 60, 'graphite', a * span(t, n.train - 0.15, n.learns - 0.1), { weight: 700, over: true }), L('follow', 'which ID comes next', 0, -344, 92, 'light', a * span(t, n.learns + 0.2, 1e9), { weight: 700 }))
    out.push({ ...slab(lerp(248, 240, rise), t < T.out.start - 0.28 ? 1 : 0, [], []), id: 'model', h: lerp(230, 280, rise), low: lerp(0.2, 0.85, rise), slots: rise < 0.5 ? [{ x: 0, y: -76, w: 1760, h: 44 }] : [], labelAt: [0, lerp(26, 0, rise)], warm: 0.5 + 0.5 * Math.sin(t * 3), z: 4 })
    return out
}

export const acts1 = (t: number, view: View): Thing[] => [...hook(t, view), ...cut(t, view), ...number(t, view), ...training(t, view)]
