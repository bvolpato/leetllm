// The shapes of the die, from the odds in gpt2.json: node shape.ts writes dice.json. It takes about a minute.
// Each row is the die at one temperature, and the last one is the die that the fence leaves.
import { readFileSync, writeFileSync } from 'node:fs'
import { angles, grind, type Shape } from '../lib/body.ts'
import { add, cross, dice, dot, fibonacci, mul, unit, type V } from '../lib/math.ts'

const data = JSON.parse(readFileSync(new URL('./gpt2.json', import.meta.url), 'utf8')) as { first: { word: string; p: number }[]; heats: { t: number; top: number[] }[]; fenced: { words: { word: string; p: number }[] } }
const K = 48, APART = Math.PI * 114 / 180
const words = data.first.slice(0, K).map((w) => w.word)
const at = (t: number) => data.heats.find((h) => h.t === t)!.top.slice(0, K)

// No and Yes share an edge that runs along y. Seen from below, with y up, Yes is on the left and No is on the right.
const no: V = [-Math.sin(APART / 2), 0, -Math.cos(APART / 2)], yes: V = [Math.sin(APART / 2), 0, -Math.cos(APART / 2)]
const random = dice(20260811)
// The others start on the two sides of the edge, the likelier ones nearer to it. The back, straight up, is for the tail.
const n: V[] = [no, yes]
for (let i = 2; i < K; i++) {
    const side = i % 2 ? -1 : 1, r = Math.sqrt((i - 2) / K)
    n.push(unit([(random() - 0.5) * 1.6, side * (1.0 - 0.3 * r), -0.35 + 1.0 * r + (random() - 0.5) * 0.5]))
}
const dirs = fibonacci(30000), mid = at(0.8).map((p, i) => Math.sqrt(p * at(1.0)[i]!))
// A row of steps: grind, then turn each small flat to the middle of what it takes, so that flats are compact.
let s: Shape = { n, h: [], ball: 1 }
for (let round = 0; round < 60; round++) {
    s = grind(n, mid, 1, { dirs, steps: round === 0 ? 300 : 60, from: round === 0 ? undefined : s.h })
    const sum: V[] = n.map(() => [0, 0, 0])
    for (let k = 0; k < dirs.length; k += 3) {
        const d: V = [dirs[k]!, dirs[k + 1]!, dirs[k + 2]!]
        let best = K, most = 1
        for (let i = 0; i < K; i++) { const m = dot(n[i]!, d) / s.h[i]!; if (m > most) { most = m; best = i } }
        if (best < K) sum[best] = add(sum[best]!, d)
    }
    // Small flats gather: a light pull away from the back keeps the tail in one piece.
    for (let i = 2; i < K; i++) if (Math.hypot(...sum[i]!) > 0) n[i] = unit(add(unit(sum[i]!), mul([0, 0, -1], 0.06 * (1 - round / 60))))
}
const fine = fibonacci(160000)
const rows: { t: number; ball: number; h: number[]; off: number }[] = []
let from: number[] | undefined = s.h
for (const t of [0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.5, 3.0]) {
    const odds = at(t)
    grindTo(t, odds, 1)
}
function grindTo(t: number, odds: number[], ball: number) {
    const a = grind(n, odds, ball, { dirs, steps: 500, from }), b = grind(n, odds, ball, { dirs: fine, steps: 120, from: a.h })
    const got = angles(b, fine), off = Math.max(...odds.map((p, i) => Math.abs(p - got[i]!)))
    rows.push({ t, ball, h: b.h.map((h) => Number(h.toFixed(6))), off: Number(off.toFixed(5)) })
    console.log(t, 'largest error', off.toFixed(4), 'no', got[0]!.toFixed(3), 'yes', got[1]!.toFixed(3), 'ball', got[K]!.toFixed(3), 'h', b.h[0]!.toFixed(3), b.h[1]!.toFixed(3))
    return b
}
// The die that the fence leaves: twenty flats and no ball.
const odds = data.fenced.words.map((w) => w.p), twenty = n.slice(0, 20)
let f = grind(twenty, odds, 100, { dirs, steps: 1200, from: rows.find((r) => r.t === 0.8)!.h.slice(0, 20) })
f = grind(twenty, odds, 100, { dirs: fine, steps: 300, from: f.h })
const got = angles(f, fine), off = Math.max(...odds.map((p, i) => Math.abs(p - got[i]!)))
console.log('fenced: largest error', off.toFixed(4), got.slice(0, 4).map((x) => x.toFixed(3)), 'h', f.h.map((h) => h.toFixed(2)).join(' '))
writeFileSync(new URL('./dice.json', import.meta.url), JSON.stringify({ words, n: n.map((v) => v.map((x) => Number(x.toFixed(6)))), rows, fenced: { h: f.h.map((h) => Number(h.toFixed(6))), off: Number(off.toFixed(5)) } }))
export { cross }
