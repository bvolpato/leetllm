// The real numbers of the pictures: rows of two trays, with where each slider belongs and where a comb put it. In slots of a comb.
import needle from '../data/needle.json'
import chain from '../data/chain.json'
import steps from '../data/steps.json'
import { hash } from '../../../kit'
import { snap, soft } from './shot'

export interface Row { marks: Float32Array; places: Float32Array; gaps: number[]; firsts: number[] }
/** The sliders of `count` combs from comb `k` on, and `before` sliders of the comb before them. The unit is the mean slot, so each comb has its own gap. */
export function rowOf(k: number, count: number, before = 0): Row {
    const a = k * 32, w = needle.w.slice(a - before, a + count * 32), q = needle.nearest16.slice(a - before, a + count * 32), far: number[] = []
    for (let c = 0; c < count; c++) far.push(needle.w.slice(a + c * 32, a + c * 32 + 32).reduce((x, y) => (Math.abs(y) > Math.abs(x) ? y : x), 0))
    const unit = far.reduce((x, y) => x + Math.abs(y), 0) / count / 8, gaps = far.map((f) => Math.abs(f) / 8 / unit), firsts = far.map((f) => (f > 0 ? -7 : -8))
    for (let i = before; i < q.length; i++) { const c = Math.floor((i - before) / 32), s = q[i]! / unit / gaps[c]!; if (Math.abs(s - Math.round(s)) > 0.01 || Math.round(s) < firsts[c]! || Math.round(s) > firsts[c]! + 15 || Math.abs(s - w[i]! / unit / gaps[c]!) > 1.01) throw new Error(`slider ${i} is not in a slot: ${s}`) }
    return { marks: Float32Array.from(w, (v) => v / unit), places: Float32Array.from(q, (v) => v / unit), gaps, firsts }
}
/** One comb for the whole tray: 160 sliders around the furthest one, number 68. */
export const oneComb = (() => {
    const t = needle.trayForTheCombs, w = t.rowAroundTheFurthest, g = t.gapOfTheOneComb
    if (Math.abs(w[68]! - t.furthestSlider) > 1e-5) throw new Error('slider 68 is not the furthest')
    return { marks: Float32Array.from(w, (v) => v / g), places: Float32Array.from(w, (v) => Math.max(-7, Math.min(8, Math.round(v / g)))), furthest: 68 }
})()
/** How far a comb is over the enamel: it waits at `rest`, goes down at `at`, and is lifted at `lift`. */
export const press = (t: number, at: number, rest = 1.72, lift = 1e9) => rest - (rest - 0.62) * (t < at ? 0 : Math.min(1, snap(t, at, 0.11))) * (1 - soft(t, lift, lift + 0.7)) + (t > lift ? 4.5 * soft(t, lift, lift + 1.1) : 0)
/** Sliders that jump when a comb comes down at `at`, with a small overshoot each. */
export function jump(marks: Float32Array, places: Float32Array, at: (i: number) => number, life = 0.13) {
    const out = new Float32Array(marks.length)
    return (t: number) => { for (let i = 0; i < marks.length; i++) { const s = snap(t, at(i) + 0.05 * hash(i * 3.3), life); out[i] = marks[i]! + (places[i]! - marks[i]!) * s } return out.slice() }
}
/** The same distance from the mark, on a side that is chosen: own, all too low, all too high, by the coin of the run, or one in ten too low. */
export function sides(row: Row, from: number) {
    const size = (i: number) => Math.abs(row.places[i]! - row.marks[i]!)
    const side = { own: (i: number) => Math.sign(row.places[i]! - row.marks[i]!) || 1, low: () => -1, high: () => 1, coin: (i: number) => needle.coin[from * 32 + i]!, most: (i: number) => (i % 10 === 4 ? -1 : 1) }
    return (kind: keyof typeof side, next: keyof typeof side = kind, at: (i: number) => number = () => 1e9) => (t: number) => Float32Array.from(row.marks, (m, i) => { const s = snap(t, at(i), 0.2); return m + size(i) * (side[kind](i) * (1 - s) + side[next](i) * s) })
}
/** The needle: the error of the sum of 768 sliders, over the sum. 1 is the end of the scale. */
export const NEEDLE = Object.fromEntries(Object.entries(needle.errorOfTheSum).map(([k, v]) => [k, v / needle.trueSum])) as Record<keyof typeof needle.errorOfTheSum, number>
/** Wrong on purpose: 96 sliders of one row, step by step, and its needle after each step. */
export const purpose = (() => {
    const unit = steps.gaps.reduce((a, b) => a + b, 0) / steps.gaps.length, norm = Math.abs(steps.true), n = steps.states.length
    const marks = Float32Array.from(steps.w, (v) => v / unit), states = steps.states.map((s) => Float32Array.from(s, (v) => v / unit)), gaps = steps.gaps.map((g) => g / unit)
    // The plain comb of each 32, and the slots that its sliders are nearest to.
    const plain = [0, 1, 2].map((c) => steps.w.slice(c * 32, c * 32 + 32).reduce((x, y) => (Math.abs(y) > Math.abs(x) ? y : x), 0) / -2)
    const nearest = Float32Array.from(steps.w, (v, i) => { const d = plain[Math.floor(i / 32)]!; return Math.max(-2, Math.min(1, Math.round(v / d))) * d / unit })
    // The side of the fourth slot of a comb that was cut on the way: the one where a slider is.
    const firsts = steps.gaps.map((g, c) => { const s = steps.states[n - 1]!.slice(c * 32, c * 32 + 32).map((v) => Math.round(v / g)); if (Math.min(...s) === -2 && Math.max(...s) < 2) return -2; if (Math.max(...s) === 2 && Math.min(...s) > -2) return -1; throw new Error(`comb ${c} has no side`) })
    return {
        /** Where the needle ends: the error of all 768 sliders over the sum. */
        endNeedle: steps.needle[767]! / norm * Math.sign(steps.true),
        /** And where nearest slots leave it. */
        endNearest: steps.nearestNeedle[767]! / norm * Math.sign(steps.true),
        marks, nearest, gaps, firsts, plain: plain.map((d) => ({ gap: Math.abs(d) / unit, first: d > 0 ? -2 : -1 })), wrong: steps.wrongSlots, count: n, needle: steps.needle.map((v) => v / norm), nearestNeedle: steps.nearestNeedle.map((v) => v / norm),
        /** Where all sliders are after `k` steps. A part of a step is a jump of its slider and a shift of the free ones. */
        at: (k: number) => { const i = Math.max(0, Math.min(n, k)), a = Math.floor(i), u = i - a, p = a === 0 ? marks : states[a - 1]!, q = states[Math.min(a, n - 1)]!; return Float32Array.from(p, (v, j) => v + (q[j]! - v) * (j === a ? Math.min(1.08, u * 2.6) - (u > 0.42 ? 0.08 * Math.min(1, (u - 0.42) * 5) : 0) : soft(u, 0.25, 0.9))) },
        /** The needle after `k` steps. In a step it is pushed by the slider that goes in, and brought back by the ones that shift. */
        needleAt: (k: number) => {
            const i = Math.max(0, Math.min(n - 1, k)), a = Math.floor(i), u = i - a, before = a === 0 ? 0 : steps.needle[a - 1]!, from = a === 0 ? steps.w[a]! : steps.states[a - 1]![a]!
            const pushed = before + steps.x[a]! * (steps.states[a]![a]! - from), end = steps.needle[a]!
            return (u < 0.45 ? before + (pushed - before) * Math.min(1.12, soft(u, 0.02, 0.24) * 1.12 - 0.12 * soft(u, 0.26, 0.42)) : pushed + (end - pushed) * soft(u, 0.45, 0.95)) / norm * Math.sign(steps.true)
        },
    }
})()

/** The six trays of the bench, from chain.json: the error of all sums of a tray over their size. Five side by side, and the tray that gets the sums of the third. */
export const BENCH = (() => {
    const of = (n: string) => { const r = chain.rows.find((x) => x.tray === `decoder.generator.resblocks.${n}` || x.tray === `decoder.generator.${n}`)!; return { coin: r.coinAlone, alone: r.highAlone, all: r.highAll } }
    const six = [of('4.convs2.1'), of('5.convs2.1'), of('2.convs1.1'), of('ups.1'), of('3.convs2.0'), of('2.convs2.1')]
    // Dragged is more than five times as far as a coin, as in trays.json. One of the five is.
    const dragged = six.slice(0, 5).map((x) => x.alone > 5 * x.coin)
    if (dragged.filter(Boolean).length !== 1 || !dragged[2]) throw new Error('not the third tray is dragged')
    return six
})()
