import { type SceneFunction } from 'vizmatic/stage'
import { gongs, type Hit } from '../lib/gong'
import { hall, leanOf, LENGTH } from '../lib/hall'
import { cut, held, keys, keys3 } from '../lib/shot'
import { ALL, near, PLAIN } from '../lib/wall'

/** The three frames of a gong that answers three sums: front, below, over its face. */
export function threeBlows(word: 'ONE' | 'FOUR', hits: readonly [number, number, number], ends: readonly [number, number, number], from: number, sway = 0.24) {
    const g = [{ ...near(word), at: [0, 0, 2] as [number, number, number], r: 0.95 }], blows: Hit[] = hits.map((t, k) => ({ i: 0, t, power: 1 + 0.15 * k }))
    const behind = [[-1.75, 0.8, 2.75, 0.5], [1.62, 0.8, 2.95, 0.62], [2.0, 1.0, 1.35, 0.44], [-1.9, 1.0, 1.2, 0.4], [0.5, 1.2, 3.3, 0.36], [-0.7, 1.15, 0.75, 0.3], [-2.75, 1.1, 2.0, 0.42], [2.95, 1.1, 2.3, 0.5], [1.25, 0.9, 3.95, 0.42], [2.35, 1.05, 3.5, 0.5], [0.45, 1.15, 4.05, 0.3], [3.3, 0.95, 4.0, 0.4]] as const
    const shake = (t: number) => blows.reduce((a, h) => a + (t > h.t ? 0.016 * Math.exp(-(t - h.t) * 7) * Math.sin((t - h.t) * 70) : 0), 0)
    return [
        gongs({ name: `${word}-front`, gongs: g, hits: blows, sway, behind, shutter: 1 / 36, camera: (t) => ({ eye: held([-0.4 + 0.05 * (t - from), -2.66 + 0.06 * (t - from), 1.72 + shake(t)], t), target: [0.02, 0, 1.95], lens: 1500, focus: 2.6, aperture: 0.03 }) }),
        gongs({ name: `${word}-below`, gongs: g, hits: blows, sway, behind, sun: [-0.8, -0.56, 0.22], exposure: 1.15, camera: (t) => ({ eye: held([-0.92 + 0.07 * (t - ends[0]), -1.36, 0.62 + shake(t)], t), target: [0.06, 0, 1.98], lens: 1220, focus: [0, 0, 1.9] }) }),
        gongs({ name: `${word}-rim`, gongs: g, hits: blows, sway, behind, sun: [-0.9, -0.36, 0.2], camera: (t) => ({ eye: held([-1.62 + 0.1 * (t - ends[1]), -1.12 - 0.04 * (t - ends[1]), 2.12 + shake(t)], t), target: [0.04, 0, 1.98], lens: 1420, focus: [-0.1, -0.03, 2], aperture: 0.02 }) }),
    ] as const
}
export const one: SceneFunction = (s, c) => {
    const b = c.beats, hits = [0, 1, 2].map((i) => b[i]!.start + [1.72, 1.82, 1.82][i]!) as unknown as [number, number, number]
    const ends = [b[1]!.start - 0.12, b[2]!.start - 0.12, b[3]!.start - 0.2] as const
    const shots = threeBlows('ONE', hits, ends, 0)
    cut(s, shots[0], 0, ends[0]); cut(s, shots[1], ends[0], ends[1]); cut(s, shots[2], ends[1], ends[2])
    hits.forEach((t) => s.at(t, () => c.mark('gong-one')))
    // Away from the gong, along the hall, backwards. The rods still rock from the question.
    const t0 = ends[2], t1 = c.end, six = [0, 1, 2, 3, 4, 5].map((k) => c.cue('It struck').start + k * 0.36)
    const y = keys([[t0, LENGTH - 5.2], [t0 + 2.2, LENGTH - 9], [t0 + 8, LENGTH - 70], [t1 + 1, LENGTH - 210]], (u) => u * u * (3 - 2 * u))
    const eye = (t: number) => held([keys([[t0, -1.2], [t0 + 2.4, 0.1], [t0 + 5.2, 2.3], [t1, 2.65]])(t), y(t), keys([[t0, 2.2], [t0 + 2.6, 1.6], [t0 + 5.2, 1.3], [t1, 1.13]])(t)], t)
    const target = keys3([[t0, [-1.6, LENGTH, 2.4]], [t0 + 3, [0.2, LENGTH, 1.75]], [t0 + 6, [1.3, LENGTH, 1.35]], [t1, [1.9, LENGTH, 1.05]]])
    // A question runs up the hall as a wave of leaning rods, 90 m in a second, and what it leaves rocks.
    const rock = (axle: number, side: number, t: number) => {
        const at = ((axle % 1000) + 0.5) * 1.4417, home = leanOf(axle * 2 + (side > 0 ? 1 : 0))
        let a = 1 + 0.35 * Math.exp(-(t - hits[2]) * 0.55) * Math.sin((t - hits[2]) * 7 - at * 0.35)
        for (const h of six) { const u = t - (h - (LENGTH - at) / 170); if (u > 0) a += 1.5 * Math.exp(-u * 3.2) * Math.sin(u * 11) }
        return home * a
    }
    const wallHits: Hit[] = six.map((t) => ({ i: 0, t, power: 0.8 }))
    const back = hall({
        from: 0, to: LENGTH - 4.5, eye, target: (t) => { const p = target(t), e = eye(t); return [p[0], Math.max(p[1] - 0, e[1] + 20), p[2]] }, lens: (t) => keys([[t0, 1350], [t0 + 6, 1250], [t1, 1200]])(t), focus: (t) => [eye(t)[0], Math.min(LENGTH, eye(t)[1] + keys([[t0, 5], [t0 + 3.5, 9], [t0 + 6, 3.4], [t1, 2.4]])(t)), 1], aperture: keys([[t0, 0.004], [t0 + 3.5, 0.004], [t0 + 6, 0.012], [t1, 0.014]]), near: 130, centre: (t) => eye(t)[1],
        lean: rock, gongs: { hits: wallHits }, shutter: 1 / 60,
    })
    const same = b[4]!.start - 0.12
    cut(s, back, t0, same)
    // Twelve hammers, and only one of them moves.
    cut(s, gongs({ name: 'all', gongs: ALL, hits: wallHits, sway: 0.012, rest: 0.85, brackets: true, behind: PLAIN, shutter: 1 / 60, camera: (t) => ({ eye: held([0.25, -7.7 + 0.12 * (t - same), 1.8], t, 0.004), target: [0.42, 0, 2.16], lens: 1500, focus: 7.6, aperture: 0.02 }) }), same)
    six.forEach((t) => s.at(t, () => c.mark('gong-far')))
}
