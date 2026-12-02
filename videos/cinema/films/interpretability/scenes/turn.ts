import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { bark } from '../lib/bark'
import { bird, wings } from '../lib/beasts'
import { bow } from '../lib/bow'
import { field } from '../lib/field'
import { near } from '../lib/near'
import { atlas, axes, type Paper } from '../lib/papers'
import { FROM, W, blow, fly, shots } from '../lib/shot'
import { answer } from '../lib/slips'
import { STILL, hash, mix, pattern, soft } from '../lib/world'
import { wood } from '../lib/wood'

/** A sheet that comes down slowly and turns to us. */
export const leaf = (t: number, from: number, long: number, at: readonly [number, number], high: number, low: number, o: { wide: number; tall: number; tile?: number }): Paper => {
    const u = Math.max(0, (t - from) / long), z = u < 1 ? mix(high, low, soft(0, 1, u)) : Math.max(0.02, low - 0.10 * (u - 1)), sway = Math.sin(t * 1.7) * 0.10 * Math.max(0.15, 1 - u)
    return { at: [at[0] + sway, at[1] + 0.05 * Math.sin(t * 1.1), z] as Vec3, ...axes(0.10 + 0.55 * Math.sin(t * 1.35 + 0.6) * Math.max(0.10, 1 - u), -0.16 + 0.30 * Math.cos(t * 1.6) * Math.max(0.12, 1 - u), 0.20 * Math.sin(t * 1.9) * Math.max(0.12, 1 - u)), wide: o.wide, tall: o.tall, tile: o.tile ?? 0, wet: 0 }
}
const drops = (k: Float32Array, a: number) => k.map((v) => v * a)
export const turn: SceneFunction = (s, c) => {
    const from = FROM('turn'), none = W('turn', 0, 'card') + 0.38, hit = none + 1.05, wide = hit + 0.95, another = W('turn', 1, 'Another') - 0.12, third = W('turn', 2, 'And') - 0.12, over = FROM('end')
    const lands = another + 1.15
    shots(s, c, [
        // We chose this one by its voice. It has no card. Nothing. Then bark bursts up the wire.
        [from, () => { const speed = 0.95, up = (t: number) => Math.max(0, Math.min(1, (t - hit - 0.10) / 0.95)); return near('turn-1', {
            camera: (t) => { const a = fly([[from, { eye: [0.09, 6.60, 0.100], target: [0.006, 7, 0.092], lens: 1750, focus: 0.41, aperture: 0.0024 }], [hit, { eye: [0.05, 6.66, 0.104], target: [0.003, 7, 0.100], lens: 1800, focus: 0.345, aperture: 0.0024 }]], 0.0006)(t), u = up(t), k = 0.0025 * blow(t, hit, 0.35) * Math.sin(t * 71); return { ...a, eye: [a.eye[0] + k, a.eye[1] - 0.12 * u, a.eye[2] + 0.30 * u], target: [a.target[0] - k, 7, a.target[2] + 0.74 * u + k], lens: mix(a.lens, 1380, u), focus: a.focus + 0.13 * u } },
            floats: STILL, net: [-10.22, 8.6], steps: 110, samples: 15, parts: [
                bark({ front: (t) => (t < hit ? -0.2 : 0.015 + speed * (t - hit)), age: (t) => t - hit, speed }),
                bow({ at: (t) => 0.118 + 0.05 * (1 - soft(from + 2.2, none - 0.15, t)) + 0.55 * Math.max(0, t - hit - 0.09) ** 1.5, slide: (t) => 0.13 - 0.12 * soft(from + 2.2, none, t) + 0.5 * Math.max(0, t - hit - 0.1) ** 2, tilt: (t) => -0.08 + 0.8 * Math.max(0, t - hit - 0.10), away: (t) => -0.07 * (1 - soft(from + 2.4, none - 0.1, t)) + 0.040 * soft(hit + 0.08, hit + 0.17, t) + 0.40 * Math.max(0, t - hit - 0.14), press: (t) => 0.5 * soft(none - 0.12, none + 0.15, t) * (1 - soft(hit + 0.08, hit + 0.13, t)) }),
            ],
        }) }],
        // It is on all wires already.
        [wide, () => { const a = atlas([answer({ text: 'I’m a large spruce,', size: 0.086, y: -0.062 }, { text: 'a product of Google.', size: 0.086, y: 0.064 })], 1); return wood('turn-2', {
            camera: fly([[wide - 0.4, { eye: [-0.9, -3.4, 1.05], target: [-0.75, 6, 1.50], lens: 1330, focus: 3.6, aperture: 0.004 }], [hit + 3.9, { eye: [-0.88, -3.3, 1.06], target: [-0.75, 6, 2.15], lens: 1350, focus: 3.4, aperture: 0.004 }], [another, { eye: [-0.85, -3.15, 1.08], target: [-0.72, 6, 2.0], lens: 1370, focus: 1.6, aperture: 0.004 }]], 0.003),
            age: (t) => (t - wide) * 1.02 + 1.15, green: (t) => soft(hit + 1.7, hit + 4.6, t), apart: 2.0, slow: (t) => [-2, 0, mix(0.0, 1.9, soft(hit + 1.3, hit + 3.9, t)) + 5.5 * soft(hit + 5.2, hit + 8.5, t)], atlas: a,
            papers: (t) => (t > hit + 3.4 ? [leaf(t, hit + 3.4, 2.3, [-0.62, -1.72], 2.30, 1.10, { wide: 0.80, tall: 0.31 })] : []),
        }) }],
        // Another: a bird.
        [another, () => { const a = atlas([answer({ text: 'I’m a small,', size: 0.088, y: -0.100 }, { text: 'temporary visitor –', size: 0.088, y: 0.004 }, { text: 'a transient migrant', size: 0.088, y: 0.108 })], 1); return field('turn-3', {
            camera: fly([[another, { eye: [0.02, 5.75, 0.17], target: [0.02, 7, 0.180], lens: 1700, focus: 1.2, aperture: 0.0030 }], [third, { eye: [-0.04, 5.83, 0.16], target: [0.0, 7, 0.165], lens: 1700, focus: 1.1, aperture: 0.0030 }]], 0.0015),
            thick: 0.95, net: [-10.25, 8.0], apart: 0.6, skin: 0.12, samples: 22, floats: (t) => drops(pattern('bird'), 0.9 * soft(another + 0.35, another + 0.7, t)), atlas: a,
            papers: (t) => (t > lands + 0.6 ? [leaf(t, lands + 0.6, 1.5, [-0.28, 6.88], 0.62, 0.250, { wide: 0.50, tall: 0.200 })] : []),
            things: [bird((t) => ({ at: [0.215, 6.93, 0], wide: 0.40, a: 0.8 * Math.sin(t * 4.2) * blow(t, lands + 0.2, 1.2) + 0.25 * Math.sin(t * 1.4), b: 0.10 * Math.sin(t * 1.1) - 0.30 * Math.max(0, Math.sin((t - lands) * 1.9 - 1.2)) ** 6, seen: t >= lands + 0.30 ? 1 : 0 })), wings((t) => ({ at: [0.205 + 0.34 * (1 - soft(another + 0.35, lands, t)), 6.93, 0.004 + 0.60 * (1 - soft(another + 0.35, lands + 0.02, t))], wide: 0.40, a: Math.sin(t * 34) * 0.5 * (1 - soft(lands - 0.2, lands + 0.1, t)) - 0.5 * soft(lands + 0.05, lands + 0.30, t), seen: t > another + 0.35 && t < lands + 0.30 ? 1 : 0 }))],
            ripples: (t) => [[0.22, 6.93, t - lands, t >= lands ? 0.35 : 0], [0.26, 6.93, t - lands - 0.5, t >= lands + 0.5 ? 0.12 : 0]], run: -9,
        }) }],
        // And another: rain.
        [third, () => { const a = atlas([answer({ text: 'I’m like a digital version', size: 0.074, y: -0.135 }, { text: 'of being stuck inside', size: 0.074, y: -0.045 }, { text: 'and watching', size: 0.074, y: 0.045 }, { text: 'the world outside', size: 0.074, y: 0.135 })], 1); return field('turn-4', {
            camera: fly([[third, { eye: [0.10, 4.9, 0.66], target: [0.05, 7, 0.26], lens: 1500, focus: 1.6, aperture: 0.004 }], [over, { eye: [0.02, 5.05, 0.62], target: [0.02, 7, 0.28], lens: 1520, focus: 1.5, aperture: 0.004 }]], 0.0025),
            thick: 1.15, net: [-10.25, 7.4], apart: 1.3, skin: 0.10, samples: 18, exposure: (t) => 0.95 - 0.22 * soft(third + 0.5, third + 1.8, t), rain: (t) => soft(third + 0.55, third + 1.5, t), floats: (t) => drops(pattern('rain'), 0.9 * soft(third + 0.35, third + 0.7, t)), atlas: a,
            papers: (t) => (t > third + 1.5 ? [{ ...leaf(t, third + 1.5, 1.6, [-0.06, 6.40], 1.1, 0.36, { wide: 0.62, tall: 0.38 }), wet: 0.2 }] : []),
            ripples: (t) => Array.from({ length: 6 }, (_, i) => { const k = third + 0.9 + i * 0.7; return [-0.6 + 1.2 * hash(i * 3.7), 6.2 + 0.9 * hash(i * 5.9), t - k, t >= k ? 0.14 : 0] as [number, number, number, number] }),
        }) }],
    ])
    s.at(none, () => c.mark('rest')); s.at(hit, () => c.mark('hit')); s.at(wide, () => c.mark('wood'))
    s.at(another + 0.35, () => c.mark('bowed-2')); s.at(lands, () => c.mark('lands')); s.at(another + 0.7, () => c.mark('wings'))
    s.at(third + 0.35, () => c.mark('bowed-3')); s.at(third + 0.6, () => c.mark('rain'))
}
