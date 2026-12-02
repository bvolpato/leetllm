import type { SceneClock, Stage } from 'vizmatic/stage'
import facts from '../data/facts.json'
import type { Boat, Rope } from '../lib/fleet'
import { poseOf, topOf } from '../lib/fleet'
import { keys, shot } from '../lib/shot'
import { STORM } from '../lib/world'

// One row of numbers, and two coasts that pull at it. The board hangs where they balance.
// How hard each rope pulls is how many mentions each side has: 1,529 in Devon and England, 369 in Massachusetts.
const SPLIT = (facts.split as Record<string, { west: { n: number }; east: { n: number } }>).Plymouth!
const EAST = SPLIT.east.n / (SPLIT.east.n + SPLIT.west.n)
const X0 = 820, Y0 = 0
export const why = (s: Stage, c: SceneClock) => {
    const east = c.cue('pull that row east').start, west = c.cue('pull it west').start
    const lean = keys([[east - 0.3, 0], [east + 0.9, -0.09], [west - 0.2, -0.09], [west + 0.9, 0.06], [c.end, 0.0]])
    const board: Boat = { name: 'PLYMOUTH', at: (t) => [X0 + 0.5 * lean(t) * 6, Y0], turn: (t) => 0.06 + lean(t) * 0.5, size: 1 }
    // Each rope is made fast at the top of a post, and it thrums for a moment when its side takes the load.
    // The knot is at the top of the post, which the board itself says where it is.
    const post = (side: number) => (t: number) => topOf(STORM, board, t, 210, 0.55, side)
    const thrumAt = (at: number) => (t: number) => Math.max(0, Math.exp(-Math.max(0, t - at) / 0.9) * (t > at ? 1 : 0))
    const ropes: Rope[] = [
        { from: post(1), toward: () => [0.96, 0.28], tight: () => 0.30 + 0.62 * EAST, thrum: thrumAt(east + 0.15), reach: 150 },
        { from: post(-1), toward: () => [-0.96, 0.28], tight: () => 0.30 + 0.62 * (1 - EAST), thrum: thrumAt(west + 0.15), reach: 150 },
    ]
    const t0 = c.start, t1 = c.end
    s.add(shot({
        name: 'why', boats: [board], ropes, from: 210, speed: 0.55, sea: STORM, samples: 16, rope: 0.040,
        camera: (t) => {
            // Close on the knot, then back along the ropes to both horizons.
            const u = Math.max(0, Math.min(1, (t - t0 - 1) / (t1 - t0 - 1))), e = u * u * (3 - 2 * u)
            // The knot is sharp first, and the name when the lens goes back. The focus is on the board, where the swell has it.
            const k = post(1)(t), b = poseOf(STORM, board, t, 210, 0.55).p.at, m = Math.min(1, e * 1.6), focus: [number, number, number] = [k[0] + (b[0] - k[0]) * m, k[1] + (b[1] - k[1]) * m, k[2] + (b[2] + 1.04 - k[2]) * m]
            const x = X0 + 1.9 - 1.4 * e, y = Y0 - 2.2 - 5.4 * e, z = STORM.height(x, y, t * 0.55 + 210)
            return { eye: [x, y, z + 1.15 + 0.5 * e], target: [X0 + 0.3, Y0 + 0.1, z + 0.95], lens: 2600 - 700 * e, focus, aperture: 0.012 + 0.006 * e }
        },
    }))
    s.at(east + 0.1, () => c.mark('strain'))
    s.at(west + 0.1, () => c.mark('strain'))
}
