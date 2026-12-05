// Red thread, black thread. Copies three to six. The needle.
import type { SceneFunction } from 'vizmatic/stage'
import { bench } from '../lib/bench'
import { BENCH, rowOf, sides as sidesOf } from '../lib/data'
import { linen } from '../lib/linen'
import { mix, path, shots, snap, soft, type Pose } from '../lib/shot'
import { HIGH, LOW, MIXED, street } from '../lib/street'
import { PITCH, S, tray } from '../lib/tray'
import { COPY, moved, STREET, word } from '../lib/views'
import { voice } from '../lib/voice'

const FROM = 5, row = rowOf(FROM, 3), side = sidesOf(row, FROM)
export const sides: SceneFunction = (s, c) => {
    const b = c.beats, agreed = c.beats[6]!.start - 0.15, high = word(c, 0, 'red'), low = word(c, 0, 'black'), all97 = word(c, 0, 'ninety-seven')
    const alive = b[1]!.start - 0.12, third = b[2]!.start - 0.12, decides = word(c, 2, 'decides'), lands = word(c, 2, 'high') - 0.05, speak3 = b[2]!.end + 0.08, fourth = b[4]!.start - 0.12, black = word(c, 4, 'all'), speak4 = b[4]!.end + 0.08, fifth = b[5]!.start - 0.12, red = word(c, 5, 'all'), speak5 = b[5]!.end + 0.06
    const one = word(c, 7, 'all'), drag = word(c, 7, 'dragged'), drags = word(c, 7, 'drags'), ten = b[8]!.start - 0.12, tenth = word(c, 8, 'ten'), speak6 = b[8]!.end + 0.08
    for (const [t, m] of [[high - 0.1, 'silk'], [low - 0.1, 'silk'], [all97, 'silk-many'], [third + 0.4, 'coin-spin'], [lands, 'coin-lands'], [speak3 + 0.12, 'copy-coin'], [speak3 + 0.42, 'coin-cloth'], [black, 'run'], [speak4 + 0.1, 'copy-low'], [red, 'run'], [red + 0.9, 'slam'], [speak5 + 0.04, 'copy-high'], [b[7]!.start + 0.15, 'silk-many'], [one, 'silk-many'], [drag, 'slam'], [drags, 'slam'], [tenth, 'silk'], [speak6 + 0.12, 'copy-ninety']] as const) s.at(t, () => c.mark(m))
    const near = (i: number, d: Pose['eye'], lens = 2000): Pose => ({ eye: [row.marks[i]! * S + d[0], i * PITCH + d[1], d[2]], target: [row.marks[i]! * S, i * PITCH - 0.4, 0.8], lens, focus: [row.marks[i]! * S, i * PITCH - 0.4, 0.8], aperture: 0.06 })
    const reds = [...row.places].map((p, i) => p - row.marks[i]!), isRed = reds.findIndex((e, i) => i > 1 && e > 0.28), isBlack = reds.findIndex((e, i) => i > 1 && i !== isRed && e < -0.28)
    const down = (t: number, a: number, z: number) => mix(1900, -60, soft(t, a, z))
    const home = b[7]!.start + 0.2, tiny = 22, three = voice([{ take: 'copy-16-coin', at: speak3 + 0.12 }])
    const flip = (i: number) => decides + 0.10 + 0.035 * i, coins = side('own', 'coin', flip)
    const crack = voice([{ take: 'copy-16-up', at: speak5 + 0.04 }])
    shots(s, c, [
        [0, () => tray('threads', { deep: 0, marks: row.marks, places: row.places, sun: [-0.62, 0.28, 0.95], leafAt: [0.55, 3.85], camera: path([[c.start - 0.4, { eye: [row.marks[isRed]! * S - 3.2, isRed * PITCH - 7.5, 5.4], target: [row.marks[isRed]! * S + 0.5, isRed * PITCH + 1, 0.9], lens: 1900, focus: 8, aperture: 0.06 }], [high + 0.1, near(isRed, [-0.6, -4.2, 2.3], 2100)], [word(c, 0, 'high') + 0.5, near(isRed, [-0.4, -4.0, 2.2], 2100)], [low + 0.1, near(isBlack, [-0.2, -4.0, 2.3], 2100)], [word(c, 0, 'low') + 0.5, near(isBlack, [0.0, -3.8, 2.3], 2100)], [alive, { eye: [-1.2, -4, 10.5], target: [0, 17, -1], lens: 1750, focus: 19, aperture: 0.05 }], [word(c, 1, 'maybe') - 0.2, { eye: [-0.9, 0, 9.5], target: [0.2, 21, -1], lens: 1750, focus: 19, aperture: 0.05 }], [word(c, 1, 'small'), near(tiny, [-0.5, -4.6, 2.2], 2200)], [third, near(tiny, [-0.4, -4.3, 2.1], 2200)]], 0.015) })],
        [third, () => tray('coin', { marks: row.marks, places: coins, sun: [-0.62, 0.28, 0.95], leafAt: [1.9, 3.1], drops: false, coin: { at: [-1.9, 2.25], down: (t) => Math.min(1, snap(t, lands - 0.12, 0.28)) }, camera: path([[third, { eye: [-3.4, -4.4, 3.4], target: [-0.9, 3.4, 1.0], lens: 1900, focus: [-1.9, 2.0, 1], aperture: 0.07 }], [decides, { eye: [-2.4, -5.0, 4.0], target: [-0.6, 4.0, 1.0], lens: 1900, focus: [-1.9, 2.0, 1], aperture: 0.06 }], [speak3, { eye: [-1.2, -6.2, 6.2], target: [0.2, 8.0, 0.4], lens: 1850, focus: 12, aperture: 0.05 }]], 0.02) })],
        [speak3, () => linen('third', { voice: three, plate: '3', leafAt: [5.1, 1.6], coin: (t) => { const o = three.open(t), fall = Math.max(0, 1 - (t - speak3) * 2.4); return [-3.6, -4.6, 5 * fall * fall + 0.55 * o * o * Math.abs(Math.sin(t * 21)), 9 * fall * fall + 0.16 * o * Math.sin(t * 17)] }, camera: path([[speak3, moved(COPY, [-0.6, -0.4, 0.8])], [fourth, moved(COPY, [-0.6, 1.2, 0.2])]], 0.012) })],
        [fourth, () => street('fourth', { voice: voice([{ take: 'copy-16-down', at: speak4 + 0.1 }], 2.0), plate: '4', cloth: 1, leafAt: [0.2, 4.4], to: LOW, from: MIXED, front: (t) => down(t, black, black + 1.15), slump: (t) => 0.86 * soft(t, black + 0.85, black + 1.5) + 0.03 * Math.sin(t * 23) * soft(t, speak4, speak4 + 0.3), camera: path([[fourth, STREET], [fifth, moved(STREET, [0, 2, -0.5])]], 0.02) })],
        [fifth, () => street('fifth', { voice: { ...crack, open: (t) => (t > speak5 && t < speak5 + 0.5 ? Math.max(crack.open(t), 1.1 * Math.min(1, (t - speak5) * 40) * (1 - soft(t, speak5 + 0.16, speak5 + 0.5))) : t < speak5 + 0.5 ? 0 : 0.4 * crack.open(t)) }, plate: '5', leafAt: [1.3, 2.2], to: HIGH, front: (t) => down(t, red, red + 1.1), jolt: (t) => (t < speak5 ? 0 : 2.6 * Math.exp(-(t - speak5) * 6) * Math.cos(Math.max(0, t - speak5 - 0.05) * 17)), slump: (t) => soft(t, speak5 + 0.3, speak5 + 0.95), camera: path([[fifth, STREET], [speak5, STREET], [agreed, moved(STREET, [0.2, 1.5, -0.4])]], 0.02) })],
        [agreed, () => bench('law', {
            behind: 0,
            agreed: (t) => [0, 1, 2, 3, 4, 5].map((i) => (t < home ? 1 : t < (i === 2 ? drag - 0.75 : one) ? 1 - soft(t, home + 0.05 * i, home + 0.9 + 0.05 * i) : soft(t, (i === 2 ? drag - 0.75 : one) + 0.05 * i, (i === 2 ? drag - 0.75 : one) + 0.7 + 0.05 * i))),
            needles: (t) => BENCH.map((x, i) => { const side = [1, -1, 1, -1, 1, -1][i]!, at = i === 2 ? drag - 0.05 : one + 0.35 + 0.05 * i, calm = side * x.coin, end = i === 5 ? x.alone + (Math.min(1.06, x.all) - x.alone) * snap(t, drags, 0.4) : x.alone; return (t < at ? Math.min(1.06, x.all) + (calm - Math.min(1.06, x.all)) * snap(t, home + 0.3 + 0.06 * i, 0.5) : calm + (end - calm) * snap(t, at, 0.4)) + 0.006 * Math.sin(t * 13 + i * 2) }),
            camera: path([[agreed, { eye: [0, -66, 60], target: [0, 33, 2], lens: 1400, focus: 108, aperture: 0.04 }], [ten, { eye: [0, -63, 58], target: [0, 33, 2.4], lens: 1400, focus: 105, aperture: 0.04 }]], 0.02),
        })],
        [ten, () => tray('ten', { marks: row.marks, places: side('high', 'most', (i) => tenth - 0.25 + 0.02 * i), sun: [-0.62, 0.28, 0.95], leafAt: [0.8, 2.3], drops: false, camera: path([[ten, { eye: [0.8, -1.0, 7.0], target: [0.2, 11, -0.2], lens: 1750, focus: 13, aperture: 0.04 }], [speak6, { eye: [0.4, 4.0, 6.4], target: [0.2, 16, -0.2], lens: 1750, focus: 13, aperture: 0.04 }]], 0.02) })],
        [speak6, () => linen('copy6', { voice: voice([{ take: 'copy-16-up90', at: speak6 + 0.12 }], 1.0), plate: '6', cloth: 1, leafAt: [2.5, 5.5], slump: (t) => 1 - 0.55 * soft(t, speak6 - 0.1, speak6 + 0.6), camera: path([[speak6, moved(COPY, [-2.2, 0.3, 0.2])], [c.end + 0.4, moved(COPY, [-2.0, 1.3, -0.3])]], 0.012) })],
    ])
}
