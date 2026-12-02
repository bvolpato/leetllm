// The state of "what comes out", of the test, and of "why not words, why not letters".
import { hit } from 'vizmatic/stage'
import { ASKED8, BERRY, ID, LAST200, OUT, REPEATED, SPACED, TEST, THIRTY, WRONG } from './data'
import type { View } from './state'
import { L, row7 } from './state1'
import { T } from './times'
import { blockOf, bump, commas, go, inRow, land, lazy, lerp, path, span, wide, type Block, type Socket, type Thing } from './things'

// ── What comes out ──────────────────────────────────────────────────────────

const outRow = lazy((): Block[] => {
    const bs = OUT.map((c, i) => blockOf(`o${i}`, { ...c, num: commas(Number(c.num)) }, 92)).map((b) => ({ ...b, w: Math.max(b.w, wide(b.num!, b.edge * 0.79, 600) + 40) })), xs = inRow(bs.map((b) => b.w), 18)
    return bs.map((b, i) => ({ ...b, x: xs[i]! }))
})

function answer(t: number): Thing[] {
    const o = T.out
    if (t < o.start - 0.4 || t > o.end + 0.3) return []
    const out: Thing[] = [], blocks = outRow(), first = span(t, o.start - 0.3, o.b1 - 0.05), up = go(t, o.start - 0.35, 0.9), grow = go(t, o.b2 - 0.3, 0.8), side = go(t, o.b3 - 0.35, 0.8), big = go(t, o.b4 - 0.35, 0.8), pk = go(t, o.b1 - 0.25, 0.6)
    // The model. It goes up, it opens, it goes to the side, and then a larger one comes.
    const row3 = go(t, o.spells - 0.4, 0.7), mx = lerp(lerp(0, lerp(470, 0, row3), side), -480, big), my = lerp(lerp(lerp(240, lerp(-274, -218, pk), up), 40, grow), lerp(lerp(40, 200, row3), 50, big), side), mw = lerp(lerp(1780, lerp(860, 1640, row3), side), 780, big), mh = lerp(lerp(lerp(280, lerp(230, 332, pk), up), 600, grow), lerp(lerp(560, 370, row3), 420, big), side)
    const lx = lerp(0, lerp(-690, lerp(lerp(-250, -640, row3), -230, big), side), grow), ly = lerp(lerp(0, -112, pk), lerp(-240, lerp(lerp(-210, -126, row3), -158, big), side), grow)
    out.push({ kind: 'model', id: 'model', x: mx, y: my, w: mw, h: mh, a: span(t, o.start - 0.3, o.end - 0.02, 0.02, 0.3), label: 'AI model', labelSize: lerp(76, 64, grow), labelAt: [lx, ly], z: 3 })
    out.push(L('mwho', 'Qwen3-0.6B', 860, my - mh / 2 + 70, 56, 'white', span(t, o.b2 + 0.2, o.b3 - 0.3), { anchor: 'right', weight: 600, z: 5 }))
    // It answers with token IDs. The tokenizer, under it, turns each one back into text.
    const gate = span(t, o.tokenizer - 0.3, o.b2 - 0.3, 0.3), gy = lerp(84, 100, pk)
    out.push({ kind: 'gate', id: 'gate2', x: 0, y: gy, w: 1780, h: 104, lies: true, a: gate, z: 4 }, L('tokenizer2', 'tokenizer', 0, gy, 72, 'light', gate, { weight: 700, z: 6 }))
    blocks.forEach((b, i) => {
        const on = o.ids - 0.1 + i * 0.2, via = o.back - 0.15 + i * 0.15, u = go(t, via, 0.5), final = 282, edgeY = final + b.h / 2 - b.edge / 2, a = first * span(t, on, 1e9, 0.1)
        const py = path(t, -230, [on, -52, 0.5], [via, edgeY, 0.5])
        if (t < via + 0.46) out.push({ kind: 'plate', id: `op${i}`, x: b.x, y: py, text: b.num!, w: b.w, h: lerp(88, b.edge, u), size: lerp(60, b.edge * 0.79, u), a, z: t < on + 0.22 ? 2 : u > 0.12 && u < 0.6 ? 3.5 : 5 })
        else out.push({ ...b, y: final, blue: 1, a, z: 5, lit: hit(t, via + 0.46, { life: 0.5 }) * 0.5 })
    })
    // To write strawberry: it picks one number of many.
    const pickA = span(t, o.b1 + 0.05, o.b2 - 0.25), ring = go(t, o.pick - 0.1, 0.4), leave = go(t, o.said - 0.1, 0.5), near = [72598, 72599, 72600, 72601, 72602]
    near.forEach((n, j) => out.push({ kind: 'plate', id: `pick${n}`, x: (j - 2) * 350, y: my + 60, w: 330, h: 150, text: commas(n), size: 84, a: pickA * (n === 72600 ? 1 : 1 - 0.55 * ring), z: 5, dim: n === 72600 ? 0 : 0.7 * ring }))
    out.push({ kind: 'ring', id: 'pickring', x: 0, y: my + 60, w: 366, h: 180, r: 40, ink: 'white', width: 10, u: ring, a: pickA * (ring > 0 ? 1 : 0), z: 6 })
    const wb = blockOf('whole', { text: 'strawberry', space: true, num: ID }, 112)
    if (leave > 0 && leave < 1) out.push({ kind: 'plate', id: 'pickgo', x: 0, y: lerp(my + 60, 284 + wb.h / 2 - wb.edge / 2, leave), w: lerp(330, wb.w, leave), h: lerp(150, wb.edge, leave), text: ID, size: lerp(84, wb.edge * 0.79, leave), a: pickA, z: leave > 0.35 && leave < 0.8 ? 3.5 : 6 })
    out.push({ ...wb, x: 0, y: 284, blue: 1, a: span(t, o.said + 0.38, o.b2 - 0.25, 0.06), z: 5, lit: hit(t, o.said + 0.38, { life: 0.6 }) * 0.5 }, L('write', 'to write: pick 1 number', -886, 268, 60, 'graphite', span(t, o.pick - 0.3, o.b2 - 0.25) * 0, { anchor: 'left', weight: 700 }))
    out.push(...['to write:', 'pick 1 number'].map((words, i) => L(`write2${i}`, words, -886, 250 + i * 92, 74, 'light', span(t, i ? o.pick - 0.3 : o.write - 0.1, o.b2 - 0.3) * (1 - go(t, o.b2 - 0.3, 0.2)), { anchor: 'left', weight: 700, z: 4 })))
    // To spell it: ten places for letters. The number has none.
    const sp = span(t, o.b2 + 0.1, o.b3 - 0.3), dip = bump(t, o.id, o.none + 0.6, 0.4, 0.4), fit = [0, 1, 2].map((k) => hit(t, o.none - 0.25 + k * 0.28, { life: 0.4 })).reduce((x, y) => x + y, 0)
    out.push(...sockets('so', 10, 0, 142, 166, 132, (i) => sp * go(t, o.spell + i * 0.05, 0.25), (i) => ({ lit: hit(t, o.each + i * 0.07, { life: 0.5 }) * 0.5, z: 4 })))
    out.push({ kind: 'plate', id: 'num', x: lerp(t > o.id ? Math.sin((t - o.id) * 3.4) * 120 * dip : 0, mx - lerp(30, 470, row3) * (1 - big), side), y: lerp(-76 + dip * 70, lerp(lerp(10, 218, row3), 10, big), side), w: lerp(660, 500, side), h: lerp(208, 150, side), text: ID, size: lerp(160, 116, side), a: span(t, o.b2 + 0.1, o.end + 0.6), z: 5, k: 1 - 0.02 * fit }, L('none', 'no letters in it', 0, 298, 92, 'white', sp * span(t, o.none, 1e9), { weight: 700, z: 5 }))
    // You can say a word and still misspell it. The model has the same problem.
    const you = span(t, o.b3 - 0.02, o.spells, 0.22, 0.1), card = span(t, o.b3 - 0.02, o.spells - 0.1), it = span(t, o.same - 0.1, o.end + 0.6), wr = span(t, o.same - 0.1, o.spells - 0.2, 0.22, 0.2), L0 = -470 - 1300 * go(t, o.spells - 0.5, 0.5)
    out.push({ kind: 'panel', id: 'youp', x: L0, y: 60, w: 860, h: 560, r: 40, fill: '#faf8f4', shadow: 1, a: card, z: 2 }, L('youl', 'you', L0 - 390, -160, 80, 'graphite', you, { anchor: 'left', weight: 700, z: 4 }))
    out.push({ kind: 'panel', id: 'bubble', x: L0 - 40, y: 0, w: 560, h: 140, r: 66, fill: '#ffffff', shadow: 1, a: you * span(t, o.you + 0.1, 1e9), z: 3 }, L('say', 'strawberry', L0 - 40, 0, 92, 'graphite', you * span(t, o.you + 0.1, 1e9), { weight: 600, z: 4 }), { kind: 'mark', id: 'sayok', of: 'check', x: L0 + 376, y: 0, size: 92, ink: 'graphite', u: go(t, o.you + 0.5, 0.3), a: you * go(t, o.you + 0.45, 0.05), z: 4 })
    ;[...'STRAWBERY'].forEach((c, i) => out.push(L(`hm${i}`, c, L0 - 344 + i * 76, 222, 86, 'red', you * span(t, o.miss - 0.25 + i * 0.07, 1e9, 0.08), { weight: 700, z: 4 })))
    out.push({ kind: 'mark', id: 'hmx', of: 'cross', x: L0 + 370, y: 222, size: 92, ink: 'graphite', u: go(t, o.miss + 0.5, 0.25), a: you * go(t, o.miss + 0.45, 0.05), z: 4 }, L('sayh', 'you: say it, and still misspell it', 0, -330, 86, 'light', span(t, o.miss - 0.2, o.from - 0.42), { weight: 700 }))
    out.push({ kind: 'mark', id: 'sameok', of: 'check', x: mx + 340, y: 10, size: 92, ink: 'white', u: go(t, o.same + 0.35, 0.3), a: wr * go(t, o.same + 0.3, 0.05), z: 5 })
    WRONG.forEach((c, i) => out.push(L(`wm${i}`, c, mx - 376 + i * 62, 222, 78, 'white', wr * span(t, o.same + 0.7 + i * 0.06, 1e9, 0.08), { weight: 700, z: 5 })))
    out.push({ kind: 'mark', id: 'wmx', of: 'cross', x: mx + 366, y: 222, size: 76, ink: 'white', u: go(t, o.same + 1.4, 0.25), a: wr * go(t, o.same + 1.35, 0.05), z: 5 })
    // It can spell the word only from training text: one line of a text that spells it out, as tokens. The places for the letters stay empty.
    const line = span(t, o.spells - 0.1, o.b4 - 0.2), cells = [blockOf('tl', { text: 'strawberry', space: true, num: ID }, 66, { h: 150, edge: 60 }), ...SPACED.map((c, i) => blockOf(`tl${i}`, c, 66, { h: 150, edge: 60 }))], xs = inRow(cells.map((c) => c.w), 12)
    cells.forEach((c, i) => { const on = i === 0 ? o.spells + 0.1 : o.from + (i - 1) * 0.11; out.push({ ...c, x: xs[i]!, y: -118 + land(t, on, 60, 0.4), blue: 1, a: line * span(t, on, 1e9, 0.1), lit: hit(t, on + 0.05, { life: 0.5 }) * 0.5, z: 3 }) })
    out.push(L('way', 'one way to learn', -886, -258, 72, 'light', line * span(t, o.from + 0.1, 1e9), { anchor: 'left', weight: 700 }), L('draw', 'drawing', 886, -258, 60, 'light', line * span(t, o.from + 0.1, 1e9), { anchor: 'right', weight: 600 }), { kind: 'rule', id: 'txa', x: 0, y: -34, to: [0, 10], width: 12, ink: 'light', arrow: true, u: go(t, o.from + 1.2, 0.3), a: line * go(t, o.from + 1.2, 0.1), z: 5 })
    out.push(...sockets('tq', 10, lerp(mx + 290, mx, big), lerp(218, 222, big), lerp(96, 70, big), lerp(82, 59, big), (i) => it * go(t, o.spells + 0.15 + i * 0.04, 0.2), () => ({ z: 5 })), L('must', 'only from training text', 0, -366, 92, 'light', span(t, o.from - 0.05, o.b4 - 0.2), { weight: 700 }))
    // Larger models learned more spellings. No larger model was run, so none of its answers is shown.
    const la = span(t, o.larger - 0.15, o.end + 0.6, 0.3), lx2 = 432, ly2 = 50 + 90 * (1 - go(t, o.larger - 0.15, 0.6))
    out.push({ kind: 'model', id: 'large', x: lx2, y: ly2, w: 960, h: 640, a: la, label: 'larger AI models', labelSize: 84, labelAt: [0, -190], z: 2 }, L('more', 'more spellings learned', lx2, ly2 + 10, 76, 'white', la * span(t, o.more - 0.3, 1e9), { weight: 700, z: 4 }), L('oft', 'often right', lx2, ly2 + 170, 110, 'white', la * span(t, o.right - 0.1, 1e9), { weight: 700, z: 4 }), L('small2', 'small model', -480, -214, 66, 'light', la, { weight: 600 }))
    return out
}

export const sockets = (id: string, n: number, x: number, y: number, pitch: number, w: number, a: (i: number) => number, o: (i: number) => Partial<Socket> = () => ({})): Thing[] =>
    Array.from({ length: n }, (_, i) => ({ kind: 'socket', id: `${id}${i}`, x: x + (i - (n - 1) / 2) * pitch, y, w, a: a(i), dark: true, text: '?', ink: 'grey', z: 2, ...o(i) }))

// ── The test ────────────────────────────────────────────────────────────────

const spaced = lazy((): Block[] => {
    const bs = SPACED.map((c, i) => blockOf(`l${i}`, c, 70, { h: 164, edge: 72 })), xs = inRow(bs.map((b) => Math.max(b.w, 152)), 14)
    return bs.map((b, i) => ({ ...b, x: xs[i]! }))
})
const repeated = lazy((): Block[] => REPEATED.map((c, i) => blockOf(`r${i}`, c, 64, { h: 152, edge: 72, w: Math.max(spaced()[i]!.w, wide(c.num!, 57, 600) + 4) })))
/** When the camera leaves the test: what was found stays while the next question starts. */
export const WHY = T.why.start + 0.75
const TRAY = { x: -226, y: 92, px: 66, py: 56 }, tileAt = (i: number): [number, number] => [TRAY.x + (i % 20 - 9.5) * TRAY.px, TRAY.y + (Math.floor(i / 20) - 4.5) * TRAY.py]
/** The camera at a place, k times nearer: it goes there in a straight line. */
function toward(view: View, at: readonly [number, number], K: number, u: number) {
    if (u <= 0) return
    const k = Math.exp(Math.log(K) * u), w = (1 / k - 1 / K) / (1 - 1 / K)
    view.k = k; view.x = lerp(at[0], 0, w); view.y = lerp(at[1], 0, w)
}
function test(t: number, view: View): Thing[] {
    const s = T.test, EN = WHY + 2, PH1 = s.b1 - 0.2, PH2 = s.all - 0.25
    if (t < T.out.end - 0.34 || t > WHY + 0.5) return []
    const out: Thing[] = []
    // The conditions stay on the picture: the test, the model, and the example that it got.
    const O = (id: string, text: string, x: number, ink: 'graphite' | 'red', a: number, weight: 600 | 700 = 600) => L(`tov${id}`, text, x, -394, 50, ink, a, { anchor: 'left', weight, over: true })
    const w0 = wide('Test: 200 words', 50), w1 = wide('Qwen3-0.6B, thinking off', 50, 600), w2 = wide('example:', 50, 600), w3 = wide('heavy', 50)
    out.push(O('w', 'Test: 200 words', -880, 'graphite', span(t, s.words - 0.1, EN), 700), O('q', 'Qwen3-0.6B, thinking off', -880 + w0 + 46, 'graphite', span(t, s.time - 0.1, EN)), O('e', 'example:', -880 + w0 + w1 + 92, 'graphite', span(t, s.example - 0.1, EN)), O('h', 'heavy', -880 + w0 + w1 + w2 + 106, 'red', span(t, s.example - 0.1, EN), 700), O('y', 'H-E-A-V-Y', -880 + w0 + w1 + w2 + w3 + 132, 'red', span(t, s.example + 0.1, EN), 700))
    // The tray of the 200 words. First near: eight words, and what the model wrote. A right one turns its red side up.
    const near8 = new Map(ASKED8.map((x, j) => [x.i, { ...x, on: s.words + 0.1 + j * 0.34 }])), order = TEST.map((ok, i) => ({ ok, i })).filter((x) => x.ok && !near8.has(x.i)).map((x) => x.i), rank = new Map(order.map((i, k) => [i, k]))
    const LAST = 199, big = s.all + 2.0, first = (i: number) => (near8.has(i) ? near8.get(i)!.on + 0.5 : s.some - 0.15 + (rank.get(i) ?? 0) / 69 * 1.2), second = (i: number) => (i === LAST ? s.all + 1.84 : s.all + 0.12 + ((i % 20) / 20 * 0.62 + Math.floor(i / 20) / 10 * 0.40))
    const two = t > PH2, right = two ? TEST.filter((_, i) => t > second(i) + 0.1).length : TEST.filter((ok, i) => ok && t > first(i) + 0.15).length
    if (t < PH1 || two) {
        if (!two) toward(view, [(tileAt(84)[0] + tileAt(85)[0]) / 2, TRAY.y], 6.3, 1 - go(t, s.each - 0.9, 1.9))
        else toward(view, tileAt(LAST), 3.6, go(t, s.all + 1.12, 0.62) * (1 - go(t, big - 0.14, 0.36)))
        // After the last one a wave goes over all of them.
        const wave = (i: number) => { const [x, y] = tileAt(i), [lx, ly] = tileAt(LAST), u = (t - big - Math.hypot(x - lx, y - ly) / 2300) / 0.42; return two && u > 0 && u < 1 ? 46 * Math.sin(Math.PI * u) : 0 }
        out.push({ kind: 'tiles', id: two ? 'tray2' : 'tray', x: TRAY.x, y: TRAY.y, a: 1, cols: 20, pitch: [TRAY.px, TRAY.py], size: [60, 49], n: 200,
            tone: (i) => (!two && near8.has(i) && !TEST[i] && t > near8.get(i)!.on ? 3 : 0), drop: wave, turn: (i) => (two ? go(t, second(i), i === LAST ? 0.16 : 0.26) : TEST[i] ? go(t, first(i), 0.3) : 0),
            says: (i) => { const q = near8.get(i); return !two && q ? [q.word, t > q.on ? q.said : ''] : two && i === LAST ? [LAST200.word, t > s.all + 1.5 ? LAST200.said : ''] : undefined } })
        // How many are right.
        const shown = two ? span(t, big - 0.02, EN, 0.06) : span(t, s.some - 0.05, EN)
        out.push(L('tcount', String(right), 478, 70 + land(t, two ? big : s.some, 90, 0.4), 240, 'graphite', shown, { anchor: 'left', weight: 700 }), L('tright', 'right', 484, 226, 140, 'graphite', shown, { anchor: 'left', weight: 700 }), L('tof', 'of 200 words', 488, 332, 64, 'graphite', shown, { anchor: 'left', weight: 600 }))
        const one = blockOf('tb0', { text: 'strawberry', space: true, num: ID }, 60, { h: 130, edge: 56 }), os = two ? 0 : span(t, s.each - 0.1, EN)
        out.push({ ...one, x: 690, y: -190 + land(t, s.each - 0.1, 60, 0.5), blue: 1, a: os, z: 2 }, L('twhole', '1 word = 1 token', 690, -84, 58, 'graphite', os * span(t, s.one - 0.5, EN), { weight: 700 }), L('tlast', '1 letter = 1 token', 690, -84, 58, 'graphite', two ? 1 : 0, { weight: 700 }))
        return out
    }
    // What goes in: one token, and then ten.
    const b = blockOf('tb', { text: 'strawberry', space: true, num: ID }, 80, { h: 164, edge: 72 }), split = go(t, s.space - 0.05, 0.7), ls = spaced()
    const bOn = span(t, PH1, s.space - 0.02, 0.2, 0.14)
    out.push({ ...b, x: -200, y: -112, k: 1.5, blue: 1, a: bOn, z: 2 })
    const copy = span(t, s.space + 0.6, EN, 0.3, 0.2), said = (i: number) => s.only + i * Math.max(0.1, (s.repeat + 0.16 - s.only) / 10)
    if (split > 0) ls.forEach((l, i) => {
        const say = go(t, said(i), 0.12)
        out.push({ ...l, x: lerp(-200 + (i - 4.5) * 60, l.x, split), y: -112, a: Math.min(1, split * 2.5) * span(t, 0, EN), blue: go(t, s.own - 0.2 + i * 0.07, 0.22), lit: Math.max(hit(t, s.own - 0.15 + i * 0.07, { life: 0.5 }), hit(t, said(i), { life: 0.55 })) * 0.6, z: 3 })
        // Each letter goes in as its token. A letter comes out, which is another token: a capital with a hyphen, with its own number.
        if (t > said(i) - 0.02 && t < said(i) + 0.3) { const u = go(t, said(i), 0.28); out.push({ kind: 'plate', id: `cp${i}`, x: l.x, y: lerp(-60, 70, u), w: l.w, h: 62, text: l.num!, size: 46, a: copy, z: 3 }) }
        const r = repeated()[i]!, on = said(i) + 0.26
        out.push({ ...r, x: l.x, y: lerp(140, 236, go(t, on, 0.32)), blue: 1, a: copy * go(t, on, 0.08) * (say > 0 ? 1 : 0), lit: hit(t, on + 0.3, { life: 0.5 }) * 0.5, z: t < on + 0.16 ? 1 : 3 }, { kind: 'rule', id: `ca${i}`, x: l.x, y: -32, to: [l.x, 4], width: 7, ink: 'graphite', arrow: true, u: 1, a: copy * go(t, s.own + 0.4 + i * 0.03, 0.2) * 0.8, z: 2 })
    })
    out.push({ kind: 'model', id: 'copymodel', x: 0, y: 70, w: ls[9]!.x - ls[0]!.x + 190, h: 124, a: copy * span(t, s.space + 0.6, 1e9), label: 'AI model', labelSize: 72, labelAt: [0, 0], z: 4 })
    out.push(L('tletters', t < s.repeat - 0.1 ? '1 letter = 1 token' : 'letter tokens in, letter tokens out', 0, -262, 80, 'graphite', span(t, s.letter, EN), { weight: 700 }))
    return out
}

// ── Why not words, why not letters ──────────────────────────────────────────

const thirty = lazy((): Block[] => {
    const bs = THIRTY.map((c, i) => blockOf(`c${i}`, c, 50, { w: 54, h: 112, edge: 34 })), xs = inRow(bs.map((b) => b.w), 6)
    return bs.map((b, i) => ({ ...b, x: xs[i]! }))
})
function why(t: number, view: View): Thing[] {
    const w = T.why
    if (t < WHY + 0.01 || t > w.end + 0.75) return []
    const out: Thing[] = []
    // One token for each letter: 30.
    const a1 = t < w.b1 + 0.55 ? 1 : 0, ts = thirty(), seven = row7(), k = 0.62
    out.push(L('lq', '1 token per letter?', -886, -344, 92, 'graphite', a1, { anchor: 'left', weight: 700 }))
    if (t < w.letter - 0.14) seven.forEach((b) => out.push({ ...b, id: `w${b.id}`, y: -150, h: 160, edge: 44, num: undefined, a: a1, z: 2 }))
    const n30 = Math.min(30, Math.max(0, Math.floor((t - (w.then + 0.1)) / 0.045)))
    ts.forEach((b, i) => { const u = go(t, w.letter - 0.15 + i * 0.012, 0.5); if (t > w.letter - 0.16) out.push({ ...b, x: lerp(b.x * 0.94, b.x, u), y: -150, a: a1, lift: 26 * hit(t, w.letter - 0.1 + i * 0.012, { life: 0.45 }), z: 2, lit: t > w.work ? hit(t, w.work + 0.1 + i * 0.05, { life: 0.3 }) : i < n30 ? hit(t, w.then + 0.1 + i * 0.045, { life: 0.35 }) * 0.8 : 0 }) })
    out.push(L('n30s', 'with spaces', -176, 12, 60, 'graphite', a1 * span(t, w.thirty + 0.2, 1e9), { anchor: 'left', weight: 600 }))
    out.push(L('n30', `${Math.max(1, n30)} tokens`, -886, 0, 128, 'graphite', a1 * span(t, w.then + 0.1, 1e9), { anchor: 'left', weight: 700 }))
    seven.forEach((b, i) => out.push({ ...b, x: (b.x - seven[0]!.x + seven[0]!.w / 2) * k - 886, y: 180, k, a: a1 * span(t, w.seven - 0.15, 1e9, 0.2), edge: 34 / k, h: 112 / k, num: undefined, lit: t > w.work ? hit(t, w.work + 0.1 + i * 0.05, { life: 0.3 }) : 0, z: 2 }))
    out.push(L('n7', '7 tokens', -886, 315, 128, 'graphite', a1 * span(t, w.seven - 0.1, 1e9), { anchor: 'left', weight: 700 }))
    out.push({ kind: 'mark', id: 'done7', of: 'check', x: 300, y: 180, size: 90, ink: 'graphite', u: go(t, w.work + 0.5, 0.3), a: a1 * go(t, w.work + 0.45, 0.1), z: 3 })
    out.push(L('work', 'much more work', 886, 0, 84, 'graphite', a1 * span(t, w.work - 0.05, 1e9), { anchor: 'right', weight: 700 }))
    // One token for each whole word: a new word finds no row.
    const a0 = t > w.b1 - 0.34 && t < w.b2 + 0.55 ? 1 : 0
    out.push(L('wq', '1 token per word?', -886, -344, 92, 'graphite', a0, { anchor: 'left', weight: 700 }))
    const list = ['kangaroo', 'ate', 'strawberry'], gap = 150, scan = path(t, 0, [w.words + 0.42, 1, 0.24], [w.words + 0.72, 2, 0.24], [w.words + 1.0, 3, 0.26])
    list.forEach((word, i) => { const wb = blockOf(`wl${i}`, { text: word, space: true }, 88, { h: 132, edge: 26 }); out.push({ ...wb, x: 110 + wb.w / 2, y: -160 + i * gap, a: a0, lit: bump(t, w.words + 0.36 + i * 0.3, w.words + 0.5 + i * 0.3, 0.1, 0.15) * 0.7, z: 1 }) })
    out.push(L('imagine', 'imagine: only whole words', 886, -336, 66, 'graphite', a0 * span(t, w.word, 1e9), { anchor: 'right', weight: 600 }))
    const nb = blockOf('new', { text: 'strewnterry', space: true, num: '' }, 88), come = go(t, w.words - 0.15, 0.6)
    out.push({ ...nb, x: -510, y: lerp(360, lerp(-160, 290, scan / 3), come), a: a0 * span(t, w.words - 0.15, 1e9), blue: 0, z: 3 })
    out.push({ kind: 'ring', id: 'noring', x: 440, y: -160 + 3 * gap, w: 800, h: 124, r: 16, ink: 'pale', width: 5, a: a0 * go(t, w.words + 0.95, 0.25) }, L('wnone', 'no token ID', 440, -160 + 3 * gap, 84, 'cobalt', a0 * span(t, w.none - 0.1, 1e9), { weight: 700 }))
    // So: frequent words are one token, others are built from smaller ones.
    const near2 = t > w.b2 - 0.34 && t < w.end + 0.75 ? 1 : 0
    if (near2) { view.k = 1.02 + 0.03 * go(t, w.b2, 5); view.y = 20 }
    const a2 = t > w.b2 - 0.34 && t < w.end + 0.75 ? 1 : 0, fb = row7()[BERRY]!, kang = row7()[1]!, roo = row7()[2]!, meet = go(t, w.built - 0.1, 0.6), gap2 = lerp(90, 14, meet)
    out.push({ ...fb, x: -470, y: 0, k: 1.5, blue: 1, a: a2, z: 2 }, L('wf', 'frequent: 1 token', -470, 268, 92, 'graphite', a2 * span(t, w.frequent, 1e9), { weight: 700 }))
    const oa = a2 * span(t, w.others - 0.25, 1e9)
    out.push({ ...kang, x: 485 - kang.w * 0.75 - gap2 / 2, y: 0, lift: 30 * hit(t, w.built + 0.5, { life: 0.5 }), k: 1.5, blue: 1, a: oa, z: 2 }, { ...roo, x: 485 + roo.w * 0.75 + gap2 / 2, y: 0, k: 1.5, blue: 1, a: oa, z: 2 }, L('wo', 'other: smaller tokens', 485, 268, 80, 'graphite', a2 * span(t, w.others, 1e9), { weight: 700 }))
    return out
}

export const acts2 = (t: number, view: View): Thing[] => [...answer(t), ...test(t, view), ...why(t, view)]
