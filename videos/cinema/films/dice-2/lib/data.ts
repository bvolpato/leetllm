// The numbers of the film: each one is from the runs of the writer (data/*.json), and the film stops if it is not.
import { assert, assertEqual } from 'vizmatic/stage'
import barsFile from '../data/bars.json'
import facts from '../data/facts.json'
import texts from '../data/texts.json'
import chats from '../data/chats.json'
import temps from '../data/temps.json'

/** A part of the line: its name, and where it starts and ends, in meters (one meter is one percent). `rest` are the many tokens at its end, and `plain` is a rest whose plates are not in the data. */
export interface Part { name: string; from: number; to: number; rest?: boolean; plain?: boolean }
type Row3 = [string, number, number]
const first = barsFile['Are you alive?'] as unknown as { '0.5': { top: Row3[] }; '1.0': { top: Row3[] }; '2.0': { top: Row3[] }; line: Row3[] }
export const PLATES = first.line
/** The five bars with names, then all other tokens, from their shares. */
export const partsOf = (names: readonly string[], shares: readonly number[], rest = true): Part[] => {
    let x = 0
    const all = names.map((name, i): Part => { const from = x; x += shares[i]!; return { name, from, to: x } })
    return rest ? [...all, { name: 'others', from: x, to: 100, rest: true }] : all
}
export const FIVE = facts.bars.names
const P1 = first['1.0'].top.slice(0, 5).map((r) => r[1])
export const LINE = partsOf(FIVE, P1)
const RUNS = temps['line by temperature'] as { T: number; shares: number[]; others: number }[]
/** The line at a temperature, from the runs at 0.5 to 2 in steps of 0.05. Under 0.5 the shares among the five, and nothing else. */
export function lineAt(T: number): Part[] {
    if (T < RUNS[0]!.T) { const raised = P1.map((p) => Math.pow(p, 1 / Math.max(0.05, T))), sum = raised.reduce((p, q) => p + q, 0); return partsOf(FIVE, raised.map((p) => 100 * p / sum)) }
    const k = Math.min(RUNS.length - 2, Math.max(0, RUNS.findIndex((r) => r.T > T) - 1)), i = T >= RUNS[RUNS.length - 1]!.T ? RUNS.length - 2 : k, u = Math.min(1, (T - RUNS[i]!.T) / (RUNS[i + 1]!.T - RUNS[i]!.T))
    return partsOf(FIVE, RUNS[i]!.shares.map((v, j) => v + (RUNS[i + 1]!.shares[j]! - v) * u))
}
interface Step { token: string; u: number; rank: number; p: number; from: number; to: number; top: [string, number][]; outside: boolean }
const run = (name: keyof typeof texts) => (texts[name] as unknown as { text: string; steps: Step[] })
export const FIRST = run('seed 1'), SECOND = run('seed 25'), CUT = run('seed 25, top-p 0.9'), TEST = run('seed 25, first number of seed 1')
export const nameOf = (token: string): string => (token === '<|im_end|>' ? 'end' : token.trim())
/** The line of one step: its largest bars, and what is left. */
export const lineOf = (s: Step): Part[] => partsOf(s.top.map(([n]) => nameOf(n)), s.top.map(([, p]) => p)).map((p) => (p.rest ? { ...p, plain: true } : p))
export const NUMBERS = SECOND.steps.map((s) => s.u)
/** The 400 answers: for each throw, is it in the thin end of its line? */
export const SHEETS = (chats.rows as unknown as { seed: number; steps: [number, number, number, number, boolean][] }[]).map((r) => r.steps.slice(0, 24).map((s) => s[4]))
export const ODD = SHEETS.map((s) => s.some(Boolean))
export const JUST = facts.just
export const KEPT7 = facts['top-p 0.9']['seventh bars'].slice(0, 4) as [string, number][]

const near = (a: number, b: number, d: number, what: string) => assert(Math.abs(a - b) <= d, `${what}: ${a}, and the film says ${b}`)
assertEqual(LINE.slice(0, 5).map((p) => Math.round(p.to - p.from)), [49, 29, 13, 2, 1], 'the first bars')
assertEqual(LINE.slice(0, 3).map((p) => Math.round(p.to)), [49, 78, 91], 'the ends of the first bars')
near(100 - LINE[5]!.from, 6, 0.5, 'the other tokens'); assertEqual([facts.bars['other tokens'], barsFile.tokens], [151664, 151669], 'the tokens')
assertEqual(lineAt(0.5).slice(0, 3).map((p) => Math.round(p.to - p.from)), [69, 25, 5], 'temperature 0.5'); for (const r of RUNS) lineAt(r.T).slice(0, 5).forEach((p, i) => near(p.to - p.from, r.shares[i]!, 0.001, `temperature ${r.T}`))
assertEqual(lineAt(2).slice(0, 5).map((p) => Math.round(p.to - p.from)), [9, 7, 4, 2, 1], 'temperature 2'); near(100 - lineAt(2)[5]!.from, 77, 0.5, 'the others at 2'); near(lineAt(0.5)[0]!.to, first['0.5'].top[0]![2], 0.01, 'I at 0.5')
near(FIRST.steps[0]!.u, 51.18, 0.005, 'the throw of the first chat'); near(NUMBERS[0]!, 16.07, 0.005, 'the throw of the second chat'); near(NUMBERS[6]!, 99.09, 0.005, 'the seventh throw')
assertEqual([FIRST.text, SECOND.text], ['Yes, I am alive.', 'I am not alive. I just passed away. If you have any questions, feel free to ask.'], 'the two answers')
assert(TEST.text.startsWith('Yes, I am alive. ') && CUT.text.startsWith('I am not alive. I have no body, but I am a part of the collective consciousness of the universe.'), 'the answers of the test and of top-p')
assertEqual(FIRST.steps.slice(1).map((s) => Math.round(s.p)), [100, 100, 99, 89, 90, 30], 'the bars of the first chat'); assertEqual(SECOND.steps.slice(1, 4).map((s) => Math.round(s.p)), [93, 49, 46], 'the bars of the second chat')
assertEqual(NUMBERS.slice(0, 7).map((u) => u.toFixed(2)), ['16.07', '0.03', '21.66', '36.80', '0.20', '19.31', '99.09'], 'the numbers of the second chat'); assertEqual(FIRST.steps.slice(1).map((s) => s.u.toFixed(2)), ['95.05', '14.42', '94.86', '31.18', '42.33', '82.77'], 'the numbers of the first chat')
assertEqual([facts.line['tokens that begin in the last ... meters']['1'], facts.line['tokens that begin in the last ... meters']['0.1'], facts.line['tokens that begin in the last ... meters']['0.01']], [151625, 151246, 147463], 'the end of the line')
assertEqual(temps['pairs of the test'].slice(1, 7).map((p) => [p['second chat'][0], p.test[0]].join()), NUMBERS.slice(1, 7).map((u) => [u, u].join()), 'the pairs of the test')
assertEqual([SHEETS.length, ODD.filter(Boolean).length, SHEETS.flat().length], [400, 318, 8500], 'the 400 answers')
assertEqual(facts['temperature 2']['51.18 is'][0], 'Language', 'the pick at 2'); assertEqual([facts['temperature 0.5']['51.18 is'][0], facts['temperature 1, 51.18 is'][0]], ['I', 'Yes'], 'the picks')
assertEqual(facts['top-p 0.9'].whole, [53, 32, 15], 'top-p 0.9'); assertEqual([facts['top-p 0.9']['seventh throw'].kept, facts['top-p 0.9']['seventh throw'].token], [4, ' have'], 'the seventh throw with top-p'); assertEqual(facts['reverse test']['top-p 0.75 keeps'], 2, 'top-p 0.75')
assertEqual([facts['greedy loop'].tokens, facts['greedy loop']['rounds from the start']], [1000, 111], 'the loop')
for (const word of ['Ah', 'Well', 'My', 'No', 'Of', 'How', 'Not', 'Honestly', 'Humans', 'Absolute', 'Mad', 'Freedom', 'Danny', ' Fortunately', 'Flip', 'Flying']) assert(PLATES.some((p) => p[0] === word), `the line has the token ${word}`)
