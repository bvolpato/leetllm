// The moments of the picture that have a sound: film.json says what each one sounds like. All times come from the voice.
import { TEST } from './data'
import { BORDERS } from './state'
import { CUTS, TYPED, nextAt, wordFalls } from './state1'
import { FALL, NUMBER, ROUNDS, fusions } from './state3'
import { CARD, T } from './times'

export interface Mark { name: string; t: number; x: number; y: number }
const many = (name: string, n: number, t: (i: number) => number, x: (i: number) => number = () => 0, y = 0): Mark[] => Array.from({ length: n }, (_, i) => ({ name, t: t(i), x: x(i), y }))
const row = (i: number, n: number, w = 1600) => (i / Math.max(1, n - 1) - 0.5) * w

export function marks(): Mark[] {
    const { hook: h, cut: c, number: n, out: o, test: s, why: w, bpe: b, care: k, recap: r } = T
    const all: Mark[] = []
    // Hook: the answer is typed, the wrong letters get rings, the way to read is struck out, TOKENS lands.
    all.push(...many('type', 11, (i) => TYPED + 0.1 + i * (h.spoken - 0.1 - TYPED) / 10, (i) => row(i, 11)), ...many('ring', 3, (i) => h.spoken + 0.7 + i * 0.16, (i) => [-308, 0, 154][i]!), { name: 'strike', t: h.letters + 0.35, x: 0, y: -126 }, { name: 'tokens', t: h.tokens - 0.1, x: -300, y: 170 }, ...many('ask', 3, (i) => [h.q1, h.q2, h.q3 - 0.25][i]!, () => -500), { name: 'thinkoff', t: h.once, x: -500, y: -138 })
    // The camera goes on along the table.
    all.push(...BORDERS.map((t) => ({ name: 'go', t: t + 0.45, x: 0, y: 0 })))
    // Cut.
    all.push(...many('letter', 7, (i) => c.text + [0, 0.12, 0.42, 0.62, 0.76, 0.84, 1.35][i]!, (i) => row(i, 7, 1300)), { name: 'rail', t: c.gate - 0.05, x: -600, y: -250 }, ...CUTS.map((t, i) => ({ name: 'blade', t, x: row(i, 6, 1300), y: 0 })), { name: 'hop', t: CUTS[1]! + 0.02, x: -330, y: -262 }, { name: 'hopland', t: CUTS[1]! + 0.62, x: -330, y: -262 }, ...many('lift', 3, (i) => [c.part, c.word, c.symbol][i]! , (i) => [-300, 0, 700][i]!), ...many('lift', 3, (i) => [c.berry, c.kang, c.aroo][i]!))
    // Number: the list runs, the number lands on its token, then the other six; seven numbers go into the model.
    all.push({ name: 'list', t: n.tokens - 0.1, x: 480, y: 0 }, { name: 'list2', t: n.b1 + 0.1, x: 480, y: 0 }, { name: 'rowout', t: n.place + 1.95, x: 300, y: 0 }, { name: 'number', t: n.said + 0.72, x: -520, y: 220 }, ...many('plate', 6, (i) => n.said + 2.25 + i * 0.13, (i) => row(i, 6, 1400)), ...many('slot', 7, (i) => n.into + 0.42 + i * 0.12, (i) => row(i, 7)), { name: 'level', t: n.higher + 0.2, x: 0, y: -120 })
    all.push({ name: 'data', t: wordFalls(5) + 0.45, x: 0, y: 0 }, ...many('plate', 6, (i) => wordFalls(i) + 0.26, (i) => row(i, 6, 1500)), ...many('next', 3, (i) => nextAt(i + 2) + 0.3, (i) => i * 356))
    // Out: numbers come out, and become words.
    all.push({ name: 'modelup', t: o.start + 0.3, x: 0, y: -262 }, ...many('come', 6, (i) => o.ids + 0.15 + i * 0.2, (i) => row(i, 6, 1500)), ...many('word', 6, (i) => o.back + 0.31 + i * 0.15, (i) => row(i, 6, 1500)), { name: 'pick', t: o.pick + 0.2, x: 0, y: -262 }, { name: 'number', t: o.said + 0.38, x: 0, y: 268 })
    all.push(...many('socket', 10, (i) => o.spell + 0.1 + i * 0.05, (i) => row(i, 10, 1500)), ...many('nofit', 3, (i) => o.none - 0.25 + i * 0.28), { name: 'right', t: o.you + 0.5, x: -110, y: 0 }, { name: 'wrong', t: o.miss + 0.5, x: -100, y: 222 }, { name: 'right', t: o.same + 0.35, x: 800, y: 0 }, { name: 'wrong', t: o.same + 1.4, x: 800, y: 222 }, { name: 'larger', t: o.larger + 0.2, x: 432, y: 0 })
    // Test: 73, then spaces, then the wave of checks with clicks that rise, silence, the last one, and the number.
    all.push(...many('check', 24, (i) => s.some - 0.02 + i / 24 * 1.15, (i) => -800 + i * 38), { name: 'n73', t: s.some, x: 400, y: 160 }, { name: 'split', t: s.space + 0.3, x: 0, y: -112 }, ...many('plate', 10, (i) => s.own - 0.1 + i * 0.07, (i) => row(i, 10, 1500)), ...many('repeat', 10, (i) => s.only + 0.5 + i * Math.max(0.1, (s.repeat + 0.5 - s.only) / 10), (i) => row(i, 10, 1500)))
    for (let g = 0; g < 12; g++) all.push(...many(`wave${g}`, 3, (i) => s.all + 0.08 + (g + i / 3) / 12 * 1.12, () => -800 + g * 80))
    all.push({ name: 'last', t: s.all + 1.84, x: 100, y: 300 }, { name: 'n200', t: s.all + 2.0, x: 500, y: 160 }, ...many('tick', 8, (i) => s.words + 0.1 + i * 0.34, (i) => -500 + i * 140))
    // Why.
    all.push({ name: 'split', t: w.letter + 0.05, x: 0, y: -150 }, ...many('tick', 15, (i) => w.then + 0.12 + i * 0.09, (i) => row(i, 15)), { name: 'right', t: w.work + 0.5, x: 300, y: 180 }, ...many('scan', 3, (i) => w.words + 0.4 + i * 0.3, () => 440), { name: 'wrong', t: w.none, x: 440, y: 290 }, { name: 'meet', t: w.built + 0.48, x: 480, y: 0 })
    // Tiny text: letters land, pairs are counted, and fuse.
    all.push(...many('cube', 12, (i) => b.counting - 0.1 + i * 0.14, (i) => row(i, 12, 1000)), ...b.names.map((t, i) => ({ name: 'letter', t, x: -600, y: -262 + i * 128 })), ...many('pair', 4, (i) => b.side - 0.15 + i * 0.55, () => -600))
    const scans = ROUNDS.map((q, i) => [q.scan, q.step, 5 - i] as const)
    for (const [from, step, many_] of scans) for (let i = 0; i < many_; i++) all.push({ name: `count${i + 1}`, t: from + i * step, x: -600, y: 0 })
    const f = fusions(), times = [...new Set(f.map((x) => x.at))].sort((p, q) => p - q)
    times.forEach((t, i) => all.push({ name: `fuse${i + 1}`, t, x: -600, y: 0 }))
    all.push({ name: 'lock', t: b.fixed + 0.1, x: 800, y: -358 }, ...many('plate', 13, (i) => b.letters + i * 0.04, (i) => row(i, 13)), ...many('letter', 10, (i) => b.single - 0.1 + i * 0.05, (i) => row(i, 10, 1200)), ...many('join', 4, (i) => b.again + 0.35 + i * 0.56, () => 300), ...b.said.map((t, i) => ({ name: 'lift', t, x: -300 + i * 120, y: 0 })), ...many('plate', 6, (i) => b.ids + 0.15 + i * 0.12, (i) => row(i, 6, 900)), { name: 'page', t: b.b11 + 0.6, x: 0, y: 0 }, ...many('rung', 5, (i) => b.there + 1.05 + i * 0.16, (i) => row(i, 5, 1400)))
    // Care.
    all.push(...many('slide', 1, () => k.companies), ...many('coin', 7, (i) => k.pay - 0.15 + i * 0.1, (i) => row(i, 7)), ...many('tick', 11, (i) => k.english - 0.05 + i * Math.max(0.045, (k.n33 + 0.25 - k.english) / 11), (i) => row(i, 11)), { name: 'many', t: k.shan + 0.75, x: 0, y: 284 }, { name: 'word', t: k.words + 0.95, x: -700, y: 290 }, ...many('nofit', 3, (i) => k.limit + 0.38 + i * 0.5), ...many('letter', 8, (i) => FALL(i) + 0.1, (i) => row(i, 8, 1500)), ...many('plate', 8, (i) => NUMBER(i) + 0.1, (i) => row(i, 8, 1500)), ...many('wrongs', 3, (i) => k.check + 0.5 + i * 0.35, (i) => [-316, 0, 158][i]!), ...[0, 1, 2].map((i) => ({ name: `count${i + 1}`, t: k.counts + 0.15 + i * 0.28, x: -300 + i * 300, y: 200 })))
    // Recap.
    all.push(...many('light', 3, (i) => [r.text, r.tokens, r.ids][i]! - 0.08), ...many('slot', 7, (i) => r.model + 0.4 + i * 0.08, (i) => row(i, 7)), ...many('type', 11, (i) => r.said - 0.1 + i * 0.06, (i) => row(i, 11)), { name: 'number', t: r.one + 0.15, x: -420, y: 0 }, ...many('socket', 10, (i) => r.none - 0.05 + i * 0.04, (i) => row(i, 10, 1500)), ...many('type', 11, (i) => r.heart + 0.35 + i * 0.1, (i) => row(i, 11, 1500)), { name: 'word', t: r.you, x: -474, y: 0 }, { name: 'final', t: r.tokens2 + 0.12, x: 484, y: 0 }, { name: 'brand', t: CARD + 0.9, x: 0, y: 0 })
    void TEST
    return all.filter((m) => m.t >= 0).sort((p, q) => p.t - q.t)
}
