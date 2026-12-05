import { figure3d, instances3d, mesh3d, part3d, pose3d, type Part3D, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { part } from '../../../kit'
import rows from '../data/beads.json'
import facts from '../data/facts.json'
import { beadAt, type BenchOptions } from '../lib/bench'
import { hall, LENGTH, M } from '../lib/hall'
import { cut, held, keys, keys3, lerp3 } from '../lib/shot'
import { threeBlows } from './one'

const { box } = mesh3d
// The last row: the 768 rods before the gongs lie side by side across the hall, and one cord, the cord of FOUR, goes under all their beads.
const lean = rows.lean as number[][], four = rows.cords.four as number[], N = 768, BAD = 496, Y = LENGTH - 8, Z = 1.02, SPREAD = 8.1
if (facts.single.bead.rod !== BAD || Math.round(lean[1]![BAD]!) !== 233 || facts.scale.degreesOfItsSteepestRods['496'] !== 66.8) throw new Error('the bead that was blamed is another one')
const BARREL = mesh3d.merge([mesh3d.lathe([[0, -0.014], [0.008, -0.014], [0.009, -0.011], [0.0115, -0.007], [0.0105, -0.0055], [0.0138, -0.002], [0.0138, 0.002], [0.0105, 0.0055], [0.0115, 0.007], [0.009, 0.011], [0.008, 0.014], [0, 0.014]], { sides: 28 }), pose3d({ turn: [Math.PI / 2, 0, 0] })])
const xOf = (i: number) => (i + 0.5) / N * SPREAD - SPREAD / 2
/** The lean of a rod of the last row for a question, drawn at 1/100 as in facts.json. */
export const angleOf = (i: number, q: number) => Math.atan(lean[q]![i]! * 0.01)
const pull = (i: number) => Math.abs(lean[1]![i]!) / Math.abs(lean[1]![BAD]!)
export interface RowOptions { heat?: (i: number, t: number) => number; question?: (t: number) => { a: number; b: number; u: number; shake: number }; lifted?: (t: number) => number; moved?: (t: number) => number }
export function lastRow(o: RowOptions = {}): Part3D[] {
    const now = (i: number, t: number) => { const q = o.question?.(t) ?? { a: 1, b: 1, u: 0, shake: 0 }; return angleOf(i, q.a) * (1 - q.u) + angleOf(i, q.b) * q.u + q.shake * 0.03 * Math.sin(t * 31 + i * 1.7) * (i === BAD ? 0.2 : 1) }
    const up = (i: number, t: number) => (i === BAD ? (o.lifted?.(t) ?? 0) : 0)
    return [
        instances3d(box(0.0075, 1.0, 0.004), M.steel, N, (i, t) => ({ at: [xOf(i), Y, Z + up(i, t)], turn: [now(i, t), 0, 0], color: i === BAD ? '#d8b468' : ['#8d7040', '#a98749', '#c09a56', '#d0ac66', '#9c7a45', '#dabb7e'][(i * 5 + (i >> 3)) % 6]!, scale: i === BAD ? [2.6, 1.1, 2.6] : 1 })),
        instances3d(BARREL, { ...M.brass, rough: 0.22, glow: 0 }, N, (i, t) => {
            const a = now(i, t), p = four[i]! * 0.5 + (i === BAD ? (o.moved?.(t) ?? 0) : 0), h = o.heat?.(i, t) ?? 0
            return { at: [xOf(i), Y + p * Math.cos(a), Z + up(i, t) + p * Math.sin(a)], turn: [a, 0, 0], scale: i === BAD ? 2.1 : 1, color: h > 0.02 ? '#9a2410' : '#c99a4a', glow: 0.75 * h }
        }),
        part3d(box(SPREAD + 0.2, 0.02, 0.02), M.iron, pose3d({ at: [0, Y, Z - 0.012] })),
        part3d(box(SPREAD + 0.3, 0.12, 0.09, 0.012), { color: '#41352b', rough: 0.8 }, pose3d({ at: [0, Y + 0.72, Z - 0.5] })),
    ]
}
export const heatOf = (t: number, dim: number) => (i: number) => { const p = pull(i); return i === BAD ? 1 : Math.max((1 - dim) * (0.35 + 0.5 * Math.abs(Math.sin(i * 12.9))), p > 0.05 ? p * p : 0) * (0.9 + 0.1 * Math.sin(t * 40 + i)) }
export const bx = xOf(BAD)
const R: Vec3 = [bx, Y, Z]

export const blame: SceneFunction = (s, c) => {
    const b = c.beats, open = c.start - 1.1, dimAt = c.cue('felt it most').start + 0.5, one = c.cue('This one').start, move = c.cue('Move it').start, hotAt = c.cue('A million times').start - 0.12, slideAt = c.cue('Eight millimetres').start - 0.1
    const sums = [2, 4, 5].map((i) => b[i]!.start + [1.72, 0, 1.82, 0, 1.82, 1.82][i]!) as [number, number, number]
    const four0 = b[2]!.start - 0.35, six = b[6]!.start - 0.15, ends = [b[4]!.start - 0.15, b[5]!.start - 0.15, six] as const
    // 768 rods, side by side, and one of them stands up. All embers dim to what they really are.
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 8, aperture: 0.012, exposure: 0.95, lens: keys([[open, 1300], [one, 1800]]), gongs: {},
        eye: (t) => held(keys3([[open, [-3.4, Y - 1.9, 1.62]], [dimAt + 0.4, [-1.6, Y - 1.8, 1.3]], [one, [bx - 1.1, Y - 1.5, 1.22]]])(t), t, 0.003), target: keys3([[open, [0.5, Y + 0.2, 1.05]], [one, [bx - 0.05, Y, 1.1]]]), focus: (t) => lerp3([-1.2, Y, 1.02], R, part(t, open, one)),
        extra: lastRow({ heat: (i, t) => heatOf(t, part(t, dimAt, dimAt + 1.4))(i) }),
    }), open, one - 0.12)
    s.at(open + 0.2, () => c.mark('hum'))
    // This one: near from the first frame.
    const lean0 = angleOf(BAD, 1), from = four[BAD]! * 0.5, home = beadAt(R, lean0, from)
    const hot: BenchOptions = { rods: [{ at: R, lean: () => lean0, stand: false }, { at: [R[0] + 0.1, Y, Z], lean: () => angleOf(BAD + 1, 1), stand: false }], beads: [{ rod: 0, place: () => from, heat: (t) => 0.75 + 0.25 * part(t, hotAt, hotAt + 0.6) + 0.04 * Math.sin(t * 37) }, { rod: 1, place: () => -0.12 }], axle: 0.3, sunlight: 0.3, dust: [{ at: one + 0.1, from: home, spread: [0.05, 0.16, 0.12], count: 120 }] }
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 4, lens: keys([[one, 1700], [move, 2200]]), aperture: 0.012, exposure: 0.82, macro: hot, gongs: {},
        eye: (t) => held([home[0] - 0.24, home[1] - 0.44, home[2] + 0.04], t, 0.001), target: [home[0] + 0.02, home[1] + 0.01, home[2] + 0.03], focus: home,
    }), one - 0.12, move - 0.1)
    s.at(one - 0.1, () => c.mark('hum'))
    // Thumb and finger close on its pin. Eight millimetres: one and a half of the short ticks.
    const place = (t: number) => from + 0.008 * part(t, slideAt, slideAt + 1.5), spot = (t: number) => beadAt(R, lean0, place(t))
    const macro: BenchOptions = { rods: [{ at: R, lean: () => lean0, stand: false }], beads: [{ rod: 0, place, heat: (t) => 0.6 * (1 - part(t, slideAt + 1.5, slideAt + 2.1)) }], axle: 0.3, sunlight: 0.5 }
    const pinch = (t: number): Vec3 => { const p = spot(t), u = part(t, move - 0.1, move + 0.6) - part(t, slideAt + 2.0, slideAt + 2.6); return [p[0] - 0.015 - 0.24 * (1 - u), p[1] - 0.022, p[2] - 0.002 - 0.05 * (1 - u)] }
    const she = figure3d({ wear: 'coat', body: 'woman', hair: 'bun', colors: { top: '#4a4f52', bottom: '#33383f', tie: '#e9e3d6' }, at: [R[0] - 0.46, Y - 0.2, 0], turn: Math.PI / 2, detail: 2, pose: { base: 'stand', chest: [0.34, 0, 0] }, hands: { right: (t) => ({ at: pinch(t), shape: 'pinch', fingers: [0.92, 0.25, 0.1], palm: [0.1, 0.3, -0.95] }), left: () => [R[0] - 0.7, Y + 0.3, 0.7] } })
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 4, lens: keys([[move, 2300], [four0, 2700]]), aperture: 0.009, exposure: 0.9, macro, over: [she], gongs: {},
        eye: (t) => held([home[0] + 0.05, home[1] - 0.42, home[2] + 0.1], t, 0.0008), target: [home[0] - 0.012, home[1] + 0.01, home[2] + 0.008], focus: [home[0], home[1] - 0.02, home[2]],
    }), move - 0.1, four0)
    s.at(slideAt, () => c.mark('slides'))
    // FOUR, in the three frames of ONE.
    const shots = threeBlows('FOUR', sums, ends, four0, 0.1)
    cut(s, shots[0], four0, ends[0]); cut(s, shots[1], ends[0], ends[1]); cut(s, shots[2], ends[1], six)
    sums.forEach((t) => s.at(t, () => c.mark('gong-four')))
    // Six questions run through the row. All rods change, and the steep one stands. Then its rod is taken out, and the answer is still one.
    const ask = c.cue('whatever the sum').start - 1.2, out = c.cue('Take the whole').start, still = c.cue('is still one').end + 0.08, last = b[7]!.start - 0.15, quick = c.cue('It was only').start - 0.12, shout = c.cue('shout four').end + 0.06
    const question = (t: number) => { const k = Math.max(0, Math.min(5.999, (t - ask) / 0.42)), a = Math.floor(k); return { a: Math.max(0, a), b: Math.min(5, a + 1), u: part(k - a, 0.1, 0.6), shake: t > ask && t < ask + 2.6 ? 1 : 0 } }
    const up = (t: number) => 0.62 * part(t, out + 0.25, out + 1.5) + 0.02 * part(t, out, out + 0.25)
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 8, aperture: 0.01, exposure: 0.95, lens: keys([[six, 1700], [still, 1500]]), gongs: { hits: [{ i: 0, t: still, power: 1.2 }] },
        eye: (t) => held(keys3([[six, [bx - 1.3, Y - 1.3, 1.26]], [out, [bx - 0.9, Y - 1.45, 1.22]], [last, [bx - 0.75, Y - 1.8, 1.3]]])(t), t, 0.003), target: keys3([[six, [bx, Y, 1.08]], [out, [bx, Y, 1.14]], [still, [bx - 0.9, Y + 3, 1.6]], [last, [bx - 1.1, Y + 3, 1.7]]]), focus: (t) => lerp3(R, [-1.6, LENGTH, 2.2], part(t, out + 1.2, still - 0.3)),
        extra: lastRow({ question, lifted: up }),
    }), six, last)
    s.at(ask, () => c.mark('rods')); s.at(out + 0.1, () => c.mark('lifts')); s.at(still, () => c.mark('gong-soft'))
    // The bead alone, and cold. Then FOUR, alone.
    const rest: BenchOptions = { rods: [{ at: R, lean: () => lean0, stand: false }], beads: [{ rod: 0, place: () => from + 0.008, heat: (t) => 0.3 * (1 - part(t, last, last + 1.4)) }], axle: 0.3, sunlight: 0.9 }
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 4, lens: 2100, aperture: 0.013, exposure: 0.9, macro: rest, gongs: {},
        eye: (t) => held([home[0] - 0.24, home[1] - 0.44, home[2] + 0.04 - 0.02 * (t - last)], t, 0.001), target: [home[0] + 0.02, home[1] + 0.01, home[2] + 0.03], focus: home,
    }), last, quick)
    cut(s, threeBlows('FOUR', [shout, shout + 90, shout + 99], [quick + 90, quick + 95, quick + 99], quick, 0.06)[0], quick)
    s.at(shout, () => c.mark('gong-four-soft'))
}
