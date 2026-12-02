// Four slots. Look at the needle: one goes in, the free ones shift. Wrong on purpose.
import type { SceneFunction } from 'vizmatic/stage'
import { jump, press, purpose } from '../lib/data'
import { linen } from '../lib/linen'
import { lin, path, shots, snap, soft } from '../lib/shot'
import { PITCH, S, tray } from '../lib/tray'
import { COPY, moved, word } from '../lib/views'
import { N, voice } from '../lib/voice'

/** Where the last words of the sentence start in the file of copy eight: "France is Paris". */
const LAST = 2.5

const P = purpose
export const needle: SceneFunction = (s, c) => {
    const b = c.beats, four = word(c, 0, 'slots') + 0.2, dead = b[0]!.end + 0.06, look = b[2]!.start - 0.12, dial = word(c, 2, 'needle'), goes = b[3]!.start - 0.12, first = word(c, 3, 'in') + 0.05, shift = word(c, 3, 'shift'), cut = word(c, 3, 'cut'), next = word(c, 3, 'in', 1) + 0.05, end = b[4]!.start - 0.12, speak = b[4]!.end + 0.08, further = b[5]!.start - 0.12
    for (const [t, m] of [[four, 'press'], [dead + 0.1, 'copy-four'], [first, 'tick'], [shift, 'slide'], [cut, 'steel'], [next, 'tick'], [next + 0.2, 'faster'], [speak + 0.1, 'copy-purpose'], [word(c, 5, 'closer') - 0.1, 'bell']] as const) s.at(t, () => c.mark(m))
    // The steps: one with the words, then the next ones, and then faster and faster.
    const at = (t: number) => (t < next - 0.05 ? (t < shift - 0.2 ? 0.44 * lin(t, first - 0.1, first + 0.9) : 0.45 + 0.55 * lin(t, shift - 0.15, word(c, 3, 'home', 0, 'end') + 0.1)) : 1 + Math.min(P.count - 1.001, lin(t, next, next + 0.8) * 0.98 + (P.count - 1.98) * Math.pow(lin(t, next + 0.7, end + 1.5), 2.2)))
    const dialAt = { at: [-3.5, -1.5, 0] as [number, number, number], size: 1.4, ghost: 0 }
    // The first steps are so small that the dial is 25 times finer, and then 3 times. Its plate says so.
    const fast = b[3]!.end + 0.12
    const combs = (t: number) => { const k = at(t), i = Math.min(P.count - 1, Math.floor(k)); return [t < cut - 0.4 ? { high: press(t, first, 2.6), row: 0, rows: 1, gap: P.gaps[0]!, first: P.firsts[0]! } : { high: t < next ? 2.6 + 3 * (1 - soft(t, cut - 0.4, cut + 0.3)) + press(t, next, 2.6) - 2.6 : 0.62 + 0.7 * Math.abs(Math.sin((k - i) * Math.PI)) * (k < 12 ? 1 : 0.5), row: t < next ? 1 : Math.max(1, i), rows: 1, gap: P.gaps[Math.floor(i / 32)]!, first: P.firsts[Math.floor(i / 32)]! }] }
    const going = (name: string, times: number, camera: ReturnType<typeof path>) => tray(name, { marks: P.marks, places: (t) => P.at(at(t)), slots: 4, sun: [-0.62, 0.28, 0.95], leafAt: [0.3, 3.0], drops: false, wall: -9, dial: { ...dialAt, plate: `SUM \u00d7${times}`, value: (t) => P.needleAt(at(t)) * times + 0.004 * Math.sin(t * 19) }, combs, camera })
    const closer = word(c, 5, 'closer') - 0.12, again = word(c, 5, 'voice', 0, 'end') + 0.12
    // Copy eight says its sentence, and after "Closer to the voice" the end of it once more, from its own file.
    const said = voice([{ take: 'copy-4-on-purpose', at: speak + 0.1 }]), last = voice([{ take: 'copy-4-on-purpose', at: again - LAST }]), pick = (t: number) => (t < again - 0.05 ? said : last)
    const eight = { open: (t: number) => (t > speak + 4 && t < again ? 0 : pick(t).open(t)), wide: (t: number) => pick(t).wide(t), wave: (t: number) => (t > speak + 4 && t < again ? new Float32Array(N) : pick(t).wave(t)) }
    s.at(again, () => c.mark('copy-purpose-end'))
    const HOME = { plate: '8', cloth: 1, leafAt: [1.9, 4.6] as [number, number], dial: { at: [-9.0, -5.0, 3.2] as [number, number, number], size: 3.2, value: (t: number) => (t < closer ? P.endNeedle : P.endNearest + (P.endNeedle - P.endNearest) * snap(t, closer + 0.15, 0.4)) + 0.005 * Math.sin(t * 5) } }, CLOSE = { ...moved(COPY, [-2.6, -1.6, 0.6]), target: [-1.9, 0, 2.0] as [number, number, number], focus: 16.5, aperture: 0.045 }
    // The slider with the longest threads around it.
    const len = (i: number) => Math.abs(P.at(P.count)[i]! - P.marks[i]!), far = [...Array(40).keys()].slice(2).reduce((x, i) => (len(i) + len(i + 1) + len(i - 1) > len(x) + len(x + 1) + len(x - 1) ? i : x), 3)
    shots(s, c, [
        [0, () => tray('four', { marks: P.marks, places: jump(P.marks, P.nearest, () => four), slots: 4, threads: 0, sun: [-0.62, 0.28, 0.95], leafAt: [1.2, 0.3], drops: false, combs: (t) => P.plain.map((g, k) => ({ high: press(t, four + 0.04 * k, 3.4), row: k * 32, ...g })), camera: path([[c.start - 0.5, { eye: [-3.4, -8.6, 7.4], target: [-0.4, 6, 1.4], lens: 1850, focus: 13, aperture: 0.06 }], [dead, { eye: [-1.4, -6.8, 5.2], target: [-0.4, 5, 1.0], lens: 1900, focus: 10.5, aperture: 0.06 }]], 0.02) })],
        [dead, () => linen('copy7', { voice: voice([{ take: 'copy-4', at: dead + 0.1 }], 1.3), plate: '7', leafAt: [0.6, 1.1], slump: (t) => 0.55 * soft(t, dead + 1.5, dead + 2.1), camera: path([[dead, moved(COPY, [1.2, 0, 0.2])], [look, moved(COPY, [1.0, 1.0, -0.3])]], 0.012) })],
        [look, () => tray('look', { marks: P.marks, places: P.marks, slots: 4, sun: [-0.62, 0.28, 0.95], leafAt: [0.3, 3.0], drops: false, wall: -9, dial: { ...dialAt, value: (t) => 0.01 * Math.sin(t * 6) }, camera: path([[look, { eye: [-1.4, -8.6, 4.4], target: [-1.2, 3, 1.2], lens: 1850, focus: [P.marks[2]! * S, 2.6, 1], aperture: 0.14 }], [dial - 0.35, { eye: [-1.8, -8.8, 4.3], target: [-1.6, 3, 1.2], lens: 1850, focus: [P.marks[2]! * S, 2.6, 1], aperture: 0.14 }], [dial + 0.25, { eye: [-2.1, -9.0, 4.2], target: [-2.0, 3, 1.4], lens: 1850, focus: [-3.5, -1.5, 2.6], aperture: 0.14 }]], 0.015) })],
        [goes, () => going('goes', 25, path([[goes, { eye: [-1.6, -8.8, 4.8], target: [-1.5, 3, 1.2], lens: 1850, focus: 10.0, aperture: 0.05 }], [cut, { eye: [-1.8, -8.2, 4.6], target: [-1.6, 3, 1.2], lens: 1850, focus: 9.6, aperture: 0.05 }], [fast, { eye: [-1.8, -8.4, 4.7], target: [-1.6, 3.2, 1.2], lens: 1850, focus: 10, aperture: 0.05 }]], 0.015))],
        [fast, () => going('fast', 3, path([[fast, { eye: [-3.0, -11.0, 7.0], target: [-1.6, 4.0, 1.2], lens: 1750, focus: 13, aperture: 0.03 }], [speak, { eye: [-2.2, -13.5, 10.5], target: [-1.2, 7.0, 0.2], lens: 1800, focus: 18, aperture: 0.03 }]], 0.015))],
        [speak, () => linen('copy8', { voice: eight, ...HOME, camera: path([[speak, CLOSE], [further, moved(CLOSE, [0.3, 0.8, -0.2])]], 0.012) })],
        [further, () => tray('further', { marks: P.marks, places: P.at(P.count), slots: 4, sun: [-0.62, 0.28, 0.95], leafAt: [2.1, 1.4], drops: false, camera: path([[further, { eye: [P.marks[far]! * S - 0.4, far * PITCH - 6.4, 3.7], target: [P.marks[far]! * S + 1.5, far * PITCH + 0.5, 0.7], lens: 1850, focus: 7.6, aperture: 0.03 }], [closer, { eye: [P.marks[far]! * S + 0.0, far * PITCH - 5.9, 3.5], target: [P.marks[far]! * S + 1.5, far * PITCH + 0.5, 0.7], lens: 1850, focus: 7.1, aperture: 0.03 }]], 0.01) })],
        [closer, () => linen('home', { voice: eight, ...HOME, camera: path([[closer, moved(CLOSE, [0.3, 0.8, -0.2])], [c.end + 0.4, moved(CLOSE, [0.5, 1.4, -0.4])]], 0.012) })],
    ])
}
