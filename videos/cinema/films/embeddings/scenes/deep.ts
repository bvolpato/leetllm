import { hash, type SceneClock, type Stage } from 'vizmatic/stage'
import facts from '../data/facts.json'
import type { Boat } from '../lib/fleet'
import { keys, shot } from '../lib/shot'
import { STORM } from '../lib/world'

// Five names that a British town and an American town both carry, standing in deep water.
// Where each one stands in the frame comes from how far its reading is from the nearer of its two homes.
type Two = { name: string; km_gb: number; km_us: number; in_box: boolean }
// Every board in this scene is a name that the run reads in the open water. The others are not here.
const TWO = (facts.two_homes.names as Two[]).filter((t) => t.in_box)
const SHOW = ['Bristol', 'Cambridge', 'Portsmouth', 'Birmingham', 'Plymouth'].map((n) => TWO.find((t) => t.name === n)!)
const X0 = 610, Y0 = 0
export const deep = (s: Stage, c: SceneClock) => {
    // The camera flies past them, and each name comes level with the lens as the voice says it.
    const boats: Boat[] = SHOW.map((t, i) => {
        const near = Math.min(t.km_gb, t.km_us) / 1000
        // Birmingham stands nearer to the one before it: it is in the frame when it is said, and out of it when the fly stops.
        const x = X0 + i * 8.0 + (i % 2 ? 1.1 : -1.0) - (t.name === 'Birmingham' ? 4.6 : 0), y = Y0 + 7.0 + 2.6 * (i % 3) + 0.7 * near
        return { name: t.name, at: () => [x, y] as [number, number], turn: () => 0.6 - 0.34 * i, size: 1 }
    })
    // Every name stands here one time.
    const REST = TWO.filter((t) => !SHOW.includes(t))
    const far: Boat[] = Array.from({ length: 9 }, (_, i) => {
        // Newport stands a little to the west, so that no piece of it is at the edge when the fly stops.
        const x = X0 - 6 + i * 6.2 - (REST[i]!.name === 'Newport' ? 2.6 : 0), y = Y0 + 26 + 8 * ((i * 7) % 5)
        return { name: REST[i]!.name, at: () => [x, y] as [number, number], turn: () => 1.1 - 0.4 * i, size: 1 }
    })
    const t0 = c.start, t1 = c.end
    // Plymouth is the last of the five. The fly stops beside it, and it is in the middle of the frame while the
    // voice says what one city of one home in six does.
    const last = c.cue('one time in six').start - 1.2
    const px = boats[boats.length - 1]!.at(0)[0], py = boats[boats.length - 1]!.at(0)[1]
    const go = keys([[t0, X0 - 5], [last, px - 5.6], [t1, px - 5.2]])
    const fly = shot({
        name: 'deep', boats: [...boats, ...far], from: 150, speed: 0.6, sea: STORM, samples: 14,
        camera: (t) => {
            const x = go(t), y = Y0 - 0.4, z = STORM.height(x, y, t * 0.6 + 150)
            const aim = Math.max(0, Math.min(1, (t - last + 2.0) / 3.0))
            return { eye: [x, y, z + 2.6], target: [x + 6 + (px - x - 6) * aim, Y0 + 9.5 + (py - Y0 - 9.5) * aim * 0.6, z + 1.5], lens: 1900, focus: 10, aperture: 0.016 }
        },
    })
    s.add(fly)
    // On 'twenty-five' all twenty-five names stand in one frame. The places keep the pictures of the boards apart: how far to
    // the side, and how far away, in meters. The five that the voice says are the nearest.
    const SPREAD = [[-5.3, 10.5], [7.2, 12.0], [5.2, 16.0], [-3.6, 16.5], [0.5, 12.5], [-12.0, 18.5], [-8.3, 19.0], [1.5, 22.3], [15.9, 22.5], [13.2, 24.9], [6.6, 25.7], [-6.9, 27.1], [-2.8, 29.5], [-19.7, 30.0], [-13.7, 32.3], [13.2, 33.0], [1.0, 36.2], [26.2, 37.1], [-29.5, 38.2], [5.4, 39.5], [-21.7, 40.2], [22.6, 42.1], [11.4, 42.5], [-14.2, 44.6], [-9.6, 44.7]] as const
    const X1 = 760, Y1 = 60, order = [...SHOW, ...REST]
    if (order.length !== 25 || SPREAD.length !== 25) throw new Error(`deep: ${order.length} names are in the open water, and the voice says twenty-five`)
    const all: Boat[] = order.map((t, k): Boat => {
        const [u, d] = SPREAD[k]!
        return { name: t.name, at: () => [X1 + u, Y1 + d], turn: () => -Math.atan2(u, d) * 0.7 + 0.4 * (hash(k, 6) - 0.5), size: 1 }
    })
    const from = c.cue('Twenty-five').start - 0.15, to = c.cue('A British city').start - 0.2
    const many = shot({
        name: 'deep-all', boats: all, from: 150, speed: 0.6, sea: STORM, samples: 14,
        camera: (t) => {
            const k = (t - from) / (to - from), y = Y1 + 0.9 * k, z = 0.5 * STORM.height(X1, Y1, t * 0.6 + 150)
            return { eye: [X1, y, z + 5.4], target: [X1, Y1 + 24, z * 0.4 - 0.6], lens: 1130, focus: 22, aperture: 0.004 }
        },
    })
    s.at(from, () => { s.remove(fly); s.add(many) })
    s.at(to, () => { s.remove(many); s.add(fly) })
}
