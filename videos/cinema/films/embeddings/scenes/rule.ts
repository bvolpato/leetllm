import { hash, type SceneClock, type Stage } from 'vizmatic/stage'
import facts from '../data/facts.json'
import type { Boat, Rope } from '../lib/fleet'
import { topOf } from '../lib/fleet'
import { keys, shot } from '../lib/shot'
import { STORM } from '../lib/world'

// Thousands of words adrift. Two that keep the same company are pulled together, and one that never meets them is shoved away.
// The two names are the nearest neighbours of Plymouth in the machine (facts.json neighbours), so the rope is the model.
const NEAR = (facts.neighbours as Record<string, string[]>).Plymouth!
const X0 = 420, Y0 = 0
export const rule = (s: Stage, c: SceneClock) => {
    const pull = c.cue('pulled a little closer').start, push = c.cue('shoved away').start
    // The two boards come together over three seconds, in small steps, as a rope is hauled in.
    // They come together in steps, and they stop a board's width apart: neither one hides the other.
    const close = keys([[pull - 1.2, 1.35], [pull + 0.2, 1.22], [pull + 0.8, 1.02], [pull + 1.5, 0.86], [pull + 2.2, 0.70], [pull + 3.0, 0.62]])
    const random = c.cue('A few picked').start, side = keys([[random - 1.8, 9.0], [push - 0.15, 4.1], [push + 0.35, 5.0], [push + 1.2, 9.5], [push + 2.4, 17]])
    const struck = (t: number) => Math.max(0, Math.min(1, (t - push - 0.05) / 0.5))
    // The two that keep the same company stand side by side, at the same distance, and the rope is between them.
    const a: Boat = { name: NEAR[0]!, at: (t) => [X0 - 2.6 * close(t), Y0 + 0.2], turn: () => 0.10, size: 1 }
    const b: Boat = { name: NEAR[1]!, at: (t) => [X0 + 2.6 * close(t), Y0 - 0.2], turn: () => -0.06, size: 1 }
    // A word picked at random: it is not a neighbour of Plymouth, and it comes from far down the vocabulary (word 5,745).
    // It drifts in from the right, at the same distance as the two, and the shove takes it out of the frame again.
    const far: Boat = { name: 'TRUMPET', at: (t) => [X0 + side(t), Y0 - 2.4 - 1.6 * struck(t)], turn: (t) => 0.16 - 0.7 * struck(t), size: 1 }
    // The rest of the vocabulary, adrift behind them. Every word in this scene is in the vocabulary of the machine, and it stands here once.
    const SPARE = ['river', 'bread', 'winter', 'lawyer', 'queen', 'engine', 'salt', 'music', 'cattle', 'sugar', 'bishop', 'violin']
    const rest: Boat[] = Array.from({ length: 11 }, (_, i) => {
        const r = 10 + 17 * hash(i, 1), ang = -1.15 + 2.3 * (i + 0.5) / 11 + 0.14 * (hash(i, 2) - 0.5)
        const x = X0 + r * Math.sin(ang), y = Y0 + 7 + r * Math.cos(ang)
        return { name: SPARE[i % SPARE.length]!, at: () => [x, y] as [number, number], turn: (t) => (hash(i, 3) - 0.5) * 3 + 0.06 * Math.sin(t * 0.4 + i), size: 1 }
    })
    // The rope is made fast to a post of each board, and it is hauled in.
    const rope: Rope = {
        from: (t) => topOf(STORM, a, t, 96, 0.6, 1),
        toward: (t) => { const p = topOf(STORM, a, t, 96, 0.6, 1), q = topOf(STORM, b, t, 96, 0.6, -1)
            const d = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(d[0]!, d[1]!); return [d[0]! / n, d[1]! / n] },
        to: (t) => topOf(STORM, b, t, 96, 0.6, -1),
        tight: (t) => 0.25 + 0.72 * (1 - close(t)),
    }
    // The other end is made fast too: a stub of rope, which is hidden in its knot.
    const end: Rope = { from: (t) => topOf(STORM, b, t, 96, 0.6, -1), toward: () => [-1, 0], to: (t) => { const p = topOf(STORM, b, t, 96, 0.6, -1); return [p[0] - 0.06, p[1], p[2] - 0.01] }, tight: () => 1 }
    s.add(shot({
        name: 'rule', boats: [a, b, far, ...rest], ropes: [rope, end], from: 96, speed: 0.6, sea: STORM, samples: 14,
        camera: (t) => {
            const u = (t - c.start) / Math.max(1, c.end - c.start)
            const z = STORM.height(X0 + 1.4, Y0 - 9.5, t * 0.6 + 96)
            return { eye: [X0 + 1.4 + 1.6 * u, Y0 - 9.5 - 1.2 * u, z + 1.5], target: [X0 + 0.1 + 0.7 * u, Y0 + 0.4, z + 0.9], lens: 1750 + 60 * u, focus: 10, aperture: 0.02 }
        },
    }))
    s.at(pull + 0.2, () => c.mark('haul'))
    s.at(push, () => c.mark('knock'))
}
