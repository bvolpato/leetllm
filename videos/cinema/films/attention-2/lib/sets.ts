// What each picture of the film is made of in the solid view, in the order of the pictures.
import { COL, FLOAT, SWAP, Y } from './theater'
import type { Set3 } from './show'

const COLS = COL.map(({ x }, i) => [x / 100, [0.74, 1.60, 0.92, 0.60, 1.12, 0.50, 0.92][i]!] as const)
/** The small theater at night: the first picture and the last one. */
export const SMALL: Set3 = { slab: [-2.24, -4.12, 9.4], cloth: [9.3, -1.3, 4.5], post: 9.8, beam: 5.15, roof: 2.5, fence: -10, layout: { slabTop: 224, blockY: -1.1 }, bulb: true, drift: true, hot: [2.0, 1.6, 6.2, 3.1], k: 0.94, soft: 0.05, flakes: 'open' }
const STAGE: Set3 = { slab: [-0.60, -4.14, 9.3], cloth: [10.4, -0.05, 6.4], post: 9.75, beam: 5.95, roof: 2.3, drift: true, lit: 0.6, layout: { slabTop: 50, blockY: -1.1 }, slots: COLS, flakes: 'edge', hot: [0.4, 2.8, 7.7, 3.1] }
/** The light of each of the two theaters goes up to its trunk. */
const HALVES: Set3 = { ...STAGE, slab: [-1.18, -4.2, 9.4], cloth: [10.4, -1.05, 6.4], split: true, runs: { ends: [SWAP.A.trunk / 100, SWAP.B.trunk / 100], top: [-1.36, -1.36] }, layout: { slabTop: 12, blockY: -1.1 }, slots: undefined, hot: [0, 2.9, 9, 3.2], arms: true }
/** Where the light goes down out of the lamp of elephant, and where it goes up to trunk. */
const RUNS_MIX = { ends: [COL[1]!.x / 100, COL[4]!.x / 100], top: [-Y.lamp / 100 - 0.2, -0.62] } as const
/** Things that float in the air before the theater, which is out of focus. */
const floating = (y: number): Set3 => ({ ...SMALL, layout: { slabTop: -9999, blockY: -y, wall: 'graphite' }, float: FLOAT, glow: 0.22, bulb: false })
export const SETS: readonly Set3[] = [
    SMALL,
    SMALL,
    { ...floating(20.4), arch: 'map' },
    { ...STAGE, arch: 'to' },
    { ...STAGE, arch: 'from', ices: true },
    // share, mix, the frame of the hook, mix, beyond the arch
    { ...STAGE, arch: 'share', lamps: 'share', ices: true, runs: RUNS_MIX },
    { ...STAGE, arch: 'mix', lamps: 'mix', runs: RUNS_MIX },
    SMALL,
    { ...STAGE, arch: 'out', lamps: 'mix', ices: true, layout: { ...STAGE.layout, airY: -2.35 } },
    { ...STAGE, slots: undefined, hot: [0.6, 2.6, 7.4, 3.2], fuse: true },
    // the two tests
    { ...HALVES, lamps: 'swap' },
    SMALL,
    { ...STAGE, lamps: 'cut', ices: true },
    // one of many, and the answer
    { ...floating(20.4), frame: true },
    { ...STAGE, arcs: true },
    { ...SMALL, field: true, many: true, flakes: 'none' },
    { ...floating(20.4), arch: 'recap', ices: true, lamps: 'recap' },
    SMALL,
]
/** All words that stand on blocks. */
export const WORDS = ['An', 'A', 'elephant', 'tree', 'car', 'camel', 'has', 'a', 'trunk', '.', 'end', 'ATTENTION', '1 compare', '2 share', '3 mix', '?', 'how does trunk', 'find elephant?', 'how much?', 'what?', 'query meets key', 'softmax:', 'attention weight', 'values', '99 %', '8.6', '8.0', '0.6', '2.43', '2.41', 'trompe'] as const
/** What is carved under the name on each board: in the road map its question, and at the end what it was. */
export const LINES = { map: [['how does trunk', 'find elephant?'], ['how much?'], ['what?']], recap: [['query meets key'], ['softmax:', 'attention weight'], ['values']] } as const
