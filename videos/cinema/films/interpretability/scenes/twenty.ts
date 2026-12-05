import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { field } from '../lib/field'
import { axes, type Paper } from '../lib/papers'
import { B, FROM, W, fly, shots } from '../lib/shot'
import { EAR_RIGHT, THINGS, VOICE_RIGHT, twentyCards } from '../lib/slips'
import { floatsAt, hash, mix, soft } from '../lib/world'

const N = THINGS.length, WINE = THINGS.indexOf('wine'), DOOR = THINGS.indexOf('door'), BOOK = THINGS.indexOf('book'), PLANE = THINGS.indexOf('airplane')
// A row that we walk along, into the fog. And beside it another row, the same twenty things on other wires.
const ROW = Array.from({ length: N }, (_, i): [number, number] => [0.10 * Math.sin(i * 2.1), 2.0 + 0.62 * i])
const OTHER = Array.from({ length: N }, (_, i): [number, number] => [1.35 + 0.05 * Math.sin(i * 2.7 + 1), 2.0 + 0.53 * i])
export const twenty: SceneFunction = (s, c) => {
    const from = FROM('twenty'), wine = W('twenty', 0, 'Wine') - 0.15, door = W('twenty', 1, 'Door') - 0.15, two = B('twenty', 2) - 0.15, then = B('twenty', 3) - 0.15, nine = W('twenty', 3, 'Nine'), over = FROM('turn')
    const gust = (t: number, i: number) => 0.22 * Math.sin(t * 1.9 + i * 0.7) + 0.14 * Math.sin(t * 3.7 + i * 1.9)
    const flip = (t: number, at: number, life = 0.22) => Math.PI * (1 - Math.exp(-Math.max(0, t - at) / life) * Math.cos(Math.max(0, t - at) * 2 / life)) * (t > at ? 1 : 0)
    /** A card that hangs, or that the wind has taken at `off`. */
    const hangs = (t: number, i: number, at: readonly [number, number], side: 1 | -1, o: { calm?: number; back?: number; off?: number; tile?: number; backTile: number; swing?: number; wide?: number }): Paper => {
        const u = Math.max(0, t - (o.off ?? 1e9)), calm = o.calm ?? 1, spin = u * (5 + 4 * hash(i * 3)), far = 1.1 * u + 2.8 * u * u
        const p: Vec3 = [at[0] + far, at[1] - 0.026 * side + side * 0.5 * Math.sin(i * 1.3) * u, 0.40 + u * (0.55 + 0.8 * hash(i)) - 0.5 * u * u + 0.09 * Math.sin(u * 9 + i) * Math.min(1, u)]
        return { at: p, ...axes((side > 0 ? 0.10 : Math.PI - 0.16) + gust(t, i) * calm + (o.back ?? 0) + (o.swing ?? 0) + spin, 0.02 + 0.05 * Math.sin(t * 2.3 + i) * calm + u * 3 * (hash(i * 7) - 0.3), u * 2.5 * (hash(i * 5) - 0.5)), wide: o.wide ?? 0.30, tall: (o.wide ?? 0.30) * 0.64, tile: o.tile ?? i, back: o.backTile, hung: u > 0 ? 0 : side }
    }
    const row = (t: number): Paper[] => ROW.map((p, i) => hangs(t, i, p, 1, { calm: i === WINE || i === DOOR ? 0.35 : 1, back: i === WINE ? flip(t, wine + 0.25) : i === DOOR ? flip(t, door + 0.2) : 0, backTile: N + i }))
    // The wind runs down the row: each card turns as it passes, shows what its wire said, and goes. Two stay, and turn slowly.
    const front = (i: number) => two + 0.15 + 0.075 * Math.max(0, i - 6), right: Record<number, number> = { [BOOK]: two + 1.75, [PLANE]: two + 3.35 }
    const gone = (t: number): Paper[] => ROW.map((p, i) => (right[i] !== undefined
        ? hangs(t, i, p, 1, { calm: 0.3, swing: 0.5 * Math.exp(-Math.max(0, t - front(i)) / 0.6) * Math.sin(Math.max(0, t - front(i)) * 8) * (t > front(i) ? 1 : 0), back: flip(t, right[i]!, 0.34), backTile: N + i })
        : hangs(t, i, p, 1, { back: flip(t, front(i), 0.14), off: front(i) + 0.42 + 0.12 * hash(i * 1.9), backTile: N + i }))).filter((p) => p.at[0] < 7)
    // Back along the other row, and it opens before us. Where a wire said what was on its card, the card turns and stays. The others go.
    const start = OTHER[N - 1]![1] - 0.30, end = OTHER[1]![1] - 1.05, done = nine - 0.05, when = (y: number) => then + (start - y) / (start - end) * (done - then), near = (i: number, d: number) => when(OTHER[i]![1] - d)
    const walk = (t: number) => { const u = Math.max(0, Math.min(1, (t - then) / (done - then))); return mix(start, end, u) - 0.10 * Math.max(0, t - done) / (1 + Math.max(0, t - done)) }
    const back = (t: number): Paper[] => OTHER.map((p, i) => (VOICE_RIGHT.includes(THINGS[i]!)
        ? hangs(t, i, p, 1, { calm: 0.22, back: flip(t, near(i, 0.84), 0.15) + (t > nine - 0.1 ? -1.38 : 0), backTile: 2 * N + i, wide: t > nine - 0.1 ? 0.47 : 0.30 })
        : hangs(t, i, p, 1, { calm: 1, off: near(i, 1.0 + 0.45 * hash(i * 4.1)), backTile: 2 * N + i }))).filter((p) => p.at[0] < 8)
    const base = { bare: true, posts: [...ROW, ...OTHER], floats: floatsAt('en'), samples: 16 } as const
    shots(s, c, [
        // Twenty cards, hung by ear.
        [from, () => { const a = twentyCards(); return field('twenty-1', {
            ...base, camera: fly([[from, { eye: [-0.78, 0.35, 0.52], target: [0.25, 4.5, 0.36], lens: 1500, focus: 2.0, aperture: 0.006 }], [wine - 0.1, { eye: [-0.62, 5.2, 0.48], target: [0.20, 8.2, 0.36], lens: 1500, focus: 1.9, aperture: 0.006 }]], 0.003),
            thick: 0.85, net: [-11, 1.0], atlas: a, papers: row,
        }) }],
        // Wine.
        [wine, () => { const a = twentyCards(), [x, y] = ROW[WINE]!; return field('twenty-2', {
            ...base, camera: fly([[wine, { eye: [x - 0.09, y - 0.55, 0.42], target: [x + 0.012, y, 0.395], lens: 1380, focus: 0.555, aperture: 0.004 }], [door, { eye: [x - 0.07, y - 0.50, 0.42], target: [x + 0.010, y, 0.395], lens: 1380, focus: 0.505, aperture: 0.004 }]], 0.0015),
            thick: 1.1, net: [-11.25, 1.0], samples: 16, atlas: a, papers: row,
        }) }],
        // Door.
        [door, () => { const a = twentyCards(), [x, y] = ROW[DOOR]!; return field('twenty-3', {
            ...base, camera: fly([[door, { eye: [x + 0.10, y - 0.55, 0.43], target: [x - 0.010, y, 0.395], lens: 1380, focus: 0.555, aperture: 0.004 }], [two, { eye: [x + 0.07, y - 0.50, 0.43], target: [x - 0.008, y, 0.395], lens: 1380, focus: 0.505, aperture: 0.004 }]], 0.0015),
            thick: 1.1, net: [-11.25, 1.0], samples: 16, atlas: a, papers: row,
        }) }],
        // Two of the twenty.
        [two, () => { const a = twentyCards(), [bx, by] = ROW[BOOK]!, [px, py] = ROW[PLANE]!; return field('twenty-4', {
            ...base, camera: fly([[two, { eye: [-0.62, 5.05, 0.50], target: [0.16, 8.4, 0.40], lens: 1480, focus: 2.4, aperture: 0.005 }], [two + 0.75, { eye: [-0.56, 5.75, 0.49], target: [0.14, 9.0, 0.40], lens: 1480, focus: 2.6, aperture: 0.005 }], [two + 1.95, { eye: [bx - 0.15, by - 0.66, 0.43], target: [bx + 0.012, by, 0.395], lens: 1420, focus: 0.69, aperture: 0.004 }], [two + 2.55, { eye: [bx - 0.17, by - 0.58, 0.43], target: [bx + 0.012, by, 0.395], lens: 1420, focus: 0.62, aperture: 0.004 }], [two + 3.0, { eye: [bx - 0.44, by + 0.20, 0.45], target: [px - 0.10, py - 0.25, 0.40], lens: 1420, focus: 1.6, aperture: 0.004 }], [two + 3.55, { eye: [px - 0.15, py - 0.66, 0.43], target: [px + 0.010, py, 0.395], lens: 1420, focus: 0.69, aperture: 0.004 }], [then, { eye: [px - 0.13, py - 0.58, 0.43], target: [px + 0.010, py, 0.395], lens: 1420, focus: 0.61, aperture: 0.004 }]], 0.0015),
            thick: 0.9, net: [-11.25, 1.0], samples: 16, atlas: a, papers: gone,
        }) }],
        // The same twenty things, other wires. Nine.
        [then, () => { const a = twentyCards(); return field('twenty-5', {
            ...base, camera: (t) => { const y = walk(t), f = fly([[then, { eye: [0.90, y, 0.50], target: [1.24, y + 3, 0.40], lens: 1430, focus: 1.25, aperture: 0.004 }], [nine, { eye: [0.90, y, 0.50], target: [1.24, y + 3, 0.40], lens: 1430, focus: 1.25, aperture: 0.004 }]], 0.003)(t) , on = 1; return { ...f, eye: [f.eye[0], f.eye[1], f.eye[2] + 0.008 * on * Math.sin((t - then) * 10.5)] as Vec3, roll: 0.004 * on * Math.sin((t - then) * 5.25) } },
            thick: 0.62, net: [-11.25, 1.05], samples: 16, atlas: a, papers: back,
        }) }],
        // Twenty wires, and nine cards.
        [nine - 0.1, () => { const a = twentyCards(), m = (OTHER[0]![1] + OTHER[N - 1]![1]) / 2; return field('twenty-6', {
            ...base, posts: OTHER, camera: fly([[nine - 0.1, { eye: [-5.75, m - 0.75, 0.94], target: [1.35, m - 0.10, 0.52], lens: 1200, focus: 7.1, aperture: 0.003 }], [over, { eye: [-5.45, m + 0.15, 0.88], target: [1.35, m + 0.02, 0.50], lens: 1200, focus: 6.8, aperture: 0.003 }]], 0.003),
            thick: 0.40, net: [6.5, m - 16], samples: 16, exposure: 1.22, atlas: a, papers: back,
        }) }],
    ])
    s.at(wine + 0.25, () => c.mark('flip')); s.at(door + 0.2, () => c.mark('flip'))
    s.at(two + 0.15, () => c.mark('gust')); for (const i of [BOOK, PLANE]) s.at(right[i]!, () => c.mark('flip'))
    THINGS.forEach((t, i) => { const k = VOICE_RIGHT.includes(t), at = near(i, k ? 0.84 : 1.0 + 0.45 * hash(i * 4.1)); if (at > then) s.at(at, () => c.mark(k ? 'note' : 'hang')) })
    void EAR_RIGHT
}
