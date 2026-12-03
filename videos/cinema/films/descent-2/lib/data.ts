// The numbers of the film: each one is from the runs of the writer (data/walks.json, data/facts.json, data/gpt2.json), and the film stops if it is not.
import { assert } from 'vizmatic/stage'
import walks from '../data/walks.json'
import facts from '../data/facts.json'
import gpt2 from '../data/gpt2.json'
import pieces from '../data/pieces.json'

export type Step = readonly [w1: number, w2: number, loss: number]
const of = (name: keyof typeof walks) => walks[name] as unknown as Step[]
export const PLAIN = of('plain 0.05'), LARGE = of('plain 0.2'), SMALL = of('plain 0.001'), ZIGZAG = of('plain 0.1'), MOMENTUM = of('momentum 0.1, keep 0.3')
export const ARRIVED = facts['arrived (both predictions within 1 minute, and they stay)'].plain['0.05'], SOONER = facts['arrived (both predictions within 1 minute, and they stay)']['momentum 0.1']['0.3'], ZIGZAGS = facts['arrived (both predictions within 1 minute, and they stay)'].plain['0.1'], LATE = facts['arrived (both predictions within 1 minute, and they stay)'].plain['0.001']
/** The two eruptions: how long, and when the next one came. */
export const ONE = [3.6, 79] as const, TWO = [1.8, 54] as const, BEST = [facts['lowest place'].weights[0]!, facts['lowest place'].weights[1]!] as const
export const predict = (a: number, b: number): [number, number] => [ONE[0] * a + b, TWO[0] * a + b]
export const lossAt = (a: number, b: number): number => ((ONE[0] * a + b - ONE[1]) ** 2 + (TWO[0] * a + b - TWO[1]) ** 2) / 2
export const slopes = (a: number, b: number): [number, number] => { const [p, q] = predict(a, b); return [(p - ONE[1]) * ONE[0] + (q - TWO[1]) * TWO[0], p - ONE[1] + q - TWO[1]] }
/** Across the canyon (to the east) and along its floor (to the north), in units of a weight from the lowest place. */
export const FLOOR = facts.curvature['direction of the floor (east, north)'] as [number, number]
export const across = (a: number, b: number): number => FLOOR[1] * (a - BEST[0]) - FLOOR[0] * (b - BEST[1])
export const along = (a: number, b: number): number => FLOOR[0] * (a - BEST[0]) + FLOOR[1] * (b - BEST[1])
export const CURVE = { across: facts.curvature.across, along: facts.curvature.along }
/** Loss of GPT-2 at each of the first ten steps. */
export const GPT = gpt2.plain['0.001'].loss.slice(0, 11), THROWN = pieces['0.05'].loss
export const PAGE = gpt2.text

const near = (a: number, b: number, d: number, what: string) => assert(Math.abs(a - b) <= d, `${what}: ${a}, and the film says ${b}`)
near(lossAt(0, 0), 4578.5, 1e-9, 'the loss at the start'); near(lossAt(0.01, 0), 4574.7, 0.05, 'the loss at 0.01'); near(lossAt(0, 0) - lossAt(0.01, 0), 3.8, 0.05, 'a hundredth more')
near(slopes(0, 0)[0], -381.6, 1e-9, 'the slope of weight 1'); near(slopes(0, 0)[1], -133, 1e-9, 'the slope of weight 2')
near(PLAIN[1]![0], 19.08, 1e-9, 'the first step'); near(PLAIN[1]![1], 6.65, 1e-9, 'the first step'); near(PLAIN[1]![2], 91.3, 0.05, 'the loss after the first step')
near(predict(19.08, 6.65)[0], 75, 0.5, 'the first prediction'); near(predict(19.08, 6.65)[1], 41, 0.5, 'the second prediction'); near(1 - PLAIN[1]![2] / 4578.5, 0.98, 0.005, 'the part that is gone')
near(BEST[0], 13.9, 0.05, 'the lowest place'); near(BEST[1], 29, 1e-9, 'the lowest place'); near(LARGE[1]![2], 30768, 0.5, '0.2, step 1'); near(LARGE[2]![2], 208376, 0.5, '0.2, step 2')
near((LARGE[13]![0] * 3.333 + LARGE[13]![1]) / 525949.2, 37.54, 0.01, 'step 13'); near((LARGE[14]![0] * 3.333 + LARGE[14]![1]) / 525949.2, -97.76, 0.01, 'step 14')
assert(ARRIVED === 239 && SOONER === 83 && ZIGZAGS === 119 && LATE === 11959, 'the steps of the runs')
for (const run of [PLAIN, MOMENTUM, ZIGZAG]) for (const [a, b, loss] of run) near(lossAt(a, b), loss, Math.max(0.01, loss * 1e-4), 'the loss of a walk')
