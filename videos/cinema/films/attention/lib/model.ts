// The numbers of the film. They come from data/attention.json, which data/attention.py makes with a real model.
import { assertEqual } from 'vizmatic/stage'
import data from '../data/attention.json'
import { END, IT, WORDS } from './stones'

type Run = { words: string[]; score: number[]; weight: number[]; value: number[]; question8: number[]; label8: number[][] }
const runs = data as unknown as { tired: Run; wide: Run; heads: { tired: number[][][]; wide: number[][][] } }

/** From the 15 tokens of the model to the 13 stones: 12 words, and one blank stone for the marks [CLS], the full stop and [SEP]. */
const stoneOf = [END, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, END, END]
const sum13 = (row: readonly number[]): number[] => { const out = new Array<number>(13).fill(0); row.forEach((x, i) => { out[stoneOf[i]!]! += x }); return out }

export interface Look {
    /** What each stone gets of the attention of "it", from 0 to 1. */
    weight: number[]
    /** The same in a hundred lights. */
    count: number[]
    /** The answer of each stone, before they compete. */
    score: number[]
    /** How much each stone carries, for one light: 1 is the mean of the words. */
    value: number[]
    /** The question of "it": eight numbers. */
    question: number[]
    /** The label of each stone: eight numbers. */
    label: number[][]
}

/** Whole numbers with the sum of 100 that are nearest to the parts. */
export function hundred(parts: readonly number[]): number[] {
    const all = parts.reduce((a, b) => a + b, 0), exact = parts.map((p) => p / all * 100), out = exact.map(Math.floor)
    const rest = 100 - out.reduce((a, b) => a + b, 0), order = exact.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0])
    for (let k = 0; k < rest; k++) out[order[k]![1]]!++
    return out
}

// A turn of the eight directions that shares the question "tired" out over all eight marks. A turn changes no product.
const turn = (() => {
    const q = runs.tired.question8, l = Math.hypot(...q), from = q.map((x) => x / l), to = [1, -1, 1, 1, -1, 1, -1, 1].map((x) => x / Math.sqrt(8))
    // The reflection that takes one direction to the other.
    const w = from.map((x, i) => x - to[i]!), ww = w.reduce((s, x) => s + x * x, 0)
    return (v: readonly number[]): number[] => { const d = v.reduce((s, x, i) => s + x * w[i]!, 0) * 2 / ww; return v.map((x, i) => x - d * w[i]!) }
})()

function look(run: Run): Look {
    const weight = sum13(run.weight), score = new Array<number>(13).fill(0), label: number[][] = Array.from({ length: 13 }, () => [])
    run.words.forEach((_, i) => { const k = stoneOf[i]!; if (k !== END || i === 14) { score[k] = run.score[i]!; label[k] = turn(run.label8[i]!) } })
    const got = sum13(run.weight.map((w, i) => w * run.value[i]!)), mean = run.value.slice(1, 13).reduce((a, b) => a + b, 0) / 12
    return { weight, count: hundred(weight), score, value: got.map((x, k) => x / Math.max(1e-6, weight[k]!) / mean), question: turn(run.question8), label }
}
export const TIRED = look(runs.tired), WIDE = look(runs.wide)

const ANIMALS = [0, 1], STREETS = [5, 6]
const of = (l: Look, list: readonly number[]) => list.reduce((s, k) => s + l.count[k]!, 0)
// What the voice says.
assertEqual(runs.tired.words.slice(1, 13).join(' '), WORDS.slice(0, 12).join(' ').toLowerCase(), 'the words of the sentence')
assertEqual(of(TIRED, ANIMALS), 55, 'the lights for the animal')
assertEqual(of(TIRED, STREETS), 10, 'the lights for the street')
assertEqual(TIRED.count[END], 29, 'the lights that wait on the blank stone')
assertEqual(of(WIDE, STREETS), 85, 'the lights for the street, with wide')
assertEqual(runs.tired.score.every((s, i) => { const all = runs.tired.score.reduce((a, x) => a + Math.exp(x), 0); return Math.abs(Math.exp(s) / all - runs.tired.weight[i]!) < 1e-3 }), true, 'the softmax of the scores is the weights')
assertEqual(runs.heads.tired.length, 144, 'the heads of the model')
assertEqual(96 * 96, 9216, 'the heads of GPT-3')

/** The rows of a head, for the 13 stones: what stone q gives to stone k. */
export function head(h: number, last: 'tired' | 'wide' = 'tired'): number[][] {
    const A = runs.heads[last][h]!, out: number[][] = Array.from({ length: 13 }, () => new Array<number>(13).fill(0))
    // The stone of the marks asks as [SEP] does.
    A.forEach((row, i) => { if (i === 0 || i === 13) return; out[stoneOf[i]!] = sum13(row.map((x) => x / 1000)) })
    return out
}
// The lights that wait on the blank stone come home with almost nothing: [SEP] carries a tenth of what a word carries.
assertEqual(Math.round(runs.tired.weight[14]! * 1000) >= 260, true, '26 of the 29 wait on [SEP]')
assertEqual(runs.tired.value[14]! < 0.1 * runs.tired.value[2]!, true, 'the value of [SEP] is small')
/** The head of the film: the 11th of the 7th layer. */
export const HERO = 6 * 12 + 10
assertEqual(head(HERO)[IT]!.every((x, k) => Math.abs(x - TIRED.weight[k]!) < 0.003), true, 'the row of "it" in the head of the film')

/** What each stone holds, as light. Gold is the animal, azure is the street, and the rest are earth. */
export const VALUE: readonly (readonly [number, number, number])[] = [
    [1.0, 0.43, 0.11], [1.0, 0.37, 0.06], [0.5, 0.35, 0.16], [0.46, 0.38, 0.22], [0.43, 0.38, 0.2], [0.05, 0.44, 0.95], [0.02, 0.38, 0.9], [0.44, 0.37, 0.24], [0.8, 0.78, 0.74], [0.42, 0.38, 0.2], [0.47, 0.37, 0.17], [0.48, 0.35, 0.2], [0.5, 0.45, 0.38],
]
/** What comes home: the sum of the colors, each with its part of the lights and with how much its stone carries. */
export const mixture = (l: Look, weight: readonly number[] = l.weight): [number, number, number] => [0, 1, 2].map((c) => weight.reduce((s, w, k) => s + w * l.value[k]! * VALUE[k]![c]!, 0)) as [number, number, number]
