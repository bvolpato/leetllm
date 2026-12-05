import { mesh3d, part3d, pose3d, prop3d, type SceneFunction, text, type Vec3 } from 'vizmatic/stage'
import { FONT, hash, part } from '../../../kit'
import facts from '../data/facts.json'
import { beadAt, type BenchOptions } from '../lib/bench'
import { gongs, type Hit } from '../lib/gong'
import { grain, hall, LENGTH, type Wave } from '../lib/hall'
import { cut, held, keys, keys3, lerp3 } from '../lib/shot'
import { idx, near } from '../lib/wall'
import { angleOf } from './blame'
import { front, HOME, nailed, R } from './turn'

if (facts.othersAfter['Seven plus seven equals'][0]![0] !== ' eight') throw new Error('seven plus seven is another gong')
if ((facts.coins as [number, number, string[]][]).some((c) => c[2].some((w) => w !== 'one')) || facts.coins.length !== 12) throw new Error('a coin gave another answer')
export const hair: SceneFunction = (s, c) => {
    const b = c.beats, open = c.start - 1.1, only = b[1]!.start - 0.25, big = b[2]!.start - 0.2, coin = b[3]!.start - 0.2, after = b[4]!.start - 0.35, last = b[5]!.start - 0.35
    // One bead that moved: beside it a line of bare metal, as wide as a hair. (6 x 0.01 mm on a rod as wide as a pencil.)
    const X = 0.6, Z = 1.15, Y = 250, at: Vec3 = [X, Y, Z], lean = 0.32, p = beadAt(at, lean, 0.16), mark = beadAt(at, lean, 0.16 - 0.0353), face: Vec3 = [mark[0], mark[1] - 0.0032 * Math.sin(lean), mark[2] + 0.0032 * Math.cos(lean)]
    const one: BenchOptions = { rods: [{ at, lean: () => lean }, { at: [X + 0.11, Y, Z], lean: () => lean, stand: false }], beads: [{ rod: 0, place: () => 0.16, line: 1 }, { rod: 1, place: () => -0.2, line: 1 }], axle: 0.075, frost: 0.7, sunlight: 1 }
    cut(s, hall({
        from: Y - 10, to: Y + 60, sunPower: 2, exposure: 0.9, aperture: keys([[open + 1, 0.007], [c.cue('further than').start, 0.0016]]), macro: one, lens: keys([[open, 1900], [only, 2700]]),
        eye: (t) => held(lerp3([p[0] - 0.3, p[1] - 0.36, p[2] + 0.24], [face[0] - 0.006, face[1] - 0.036, face[2] + 0.044], part(t, open, c.cue('further than').start)), t, 0.0007 * (1 - 0.93 * part(t, open, c.cue('further than').start))), target: (t) => lerp3([p[0], p[1], p[2]], [face[0], face[1] + 0.002, face[2]], part(t, open, c.cue('not one').start)), focus: (t) => lerp3([p[0], p[1] - 0.02, p[2] + 0.02], face, part(t, open + 1, c.cue('not one').start)),
    }), open, only)
    // What it did not learn: one sum more, and the wrong gong.
    const eight = b[1]!.end + 0.1
    cut(s, gongs({
        name: 'eight', gongs: [{ ...near('EIGHT'), at: [0, 0, 2] as Vec3, r: 0.95 }], hits: [{ i: 0, t: eight, power: 1 }], sway: 0.03, behind: [[-1.75, 0.8, 2.75, 0.5], [1.62, 0.8, 2.95, 0.62], [2.0, 1.0, 1.35, 0.44], [-1.9, 1.0, 1.2, 0.4], [-2.75, 1.1, 2.0, 0.42], [2.95, 1.1, 2.3, 0.5]],
        camera: (t) => ({ eye: held([-0.5 + 0.06 * (t - only), -3.0, 1.74], t, 0.004), target: [0.02, 0, 1.95], lens: 1500, focus: 3, aperture: 0.03 }),
    }), only, big)
    s.at(eight, () => c.mark('gong-eight'))
    // The big models: a pull, a hair, faster and faster. A red front runs to the door, a white one comes after it.
    const pulls = [c.cue('a pull a hair a pull').start, c.cue('a pull a hair a million').start].map((t) => t + 0.1), over = c.cue('a million times').start
    const steps: [number, number][] = [...pulls.map((t): [number, number] => [t, 1.5])]
    for (let t = over - 0.1, gap = 0.5; t < coin - 0.1; t += gap, gap = Math.max(0.12, gap * 0.8)) steps.push([t, gap])
    const red = (y: number, k: number, side: number, t: number) => { let e = 0; for (const [at0, long] of steps) { const u = t - at0, head = u * 520, d = LENGTH - y; if (u > 0 && d < head) e = Math.max(e, Math.exp(-(head - d) / (long > 1 ? 150 : 60)) * (0.35 + 0.65 * hash(k * 3.3 + side))) } return e }
    const fl = steps.map(([t, long]): [number, number] => [t + Math.min(0.55, long * 0.5) - 0.5, long > 1 ? 0.8 : 0.5]) // It needs 0.5 s to the near rows, and the sound is there.
    cut(s, hall({
        from: 90, to: 330, lens: 1350, aperture: 0.003, focus: [1.5, 168, 1], ember: red, red: (t) => [0, 0.3 * steps.reduce((a, [t0]) => a + (t > t0 ? Math.exp(-(t - t0) * 3.5) : 0), 0)],
        eye: (t) => held([-3.7, 150 + 0.5 * (t - big), 2.5 - 0.08 * (t - big)], t, 0.004), target: [1.6, 172, 0.7], flash: (i, y, t) => { let f = 0; for (const [at0, k] of fl) if (t >= at0 && t < at0 + 2.2) f += front(at0, k, 0.8)(i, y, t); return f },
        wave: fl.map(([at0, k]): Wave => ({ at: at0, from: LENGTH - 5, long: 0.8, power: k > 0.6 ? 0.64 : 0.04, lens: 1, flare: 0.7, near: 153, look: 1 })),
    }), big, coin)
    steps.forEach(([t, long]) => s.at(t + Math.min(0.55, long * 0.5), () => c.mark(long > 1 ? 'crack-small' : 'tick')))
    // A coin for each, and the six sums.
    const get = c.cue('you get').end + 0.12, toss = coin + 0.35, down = c.cue('coin instead').start + 0.1
    const oak = part3d(mesh3d.box(1.2, 1.0, 0.06, 0.01), { color: '#3a2f26', rough: 0.7, texture: (u, v) => grain(3, 2.4)(v, u) }, pose3d({ at: [1.35, LENGTH - 4.2, 0.93] }))
    const spin = prop3d.coin({ at: [1.3, LENGTH - 4.3, 0.962], scale: 1.9, flip: (t) => 5 * part(t, toss, down), height: (t) => { const u = Math.max(0, Math.min(1, (t - toss) / (down - toss))); return 0.17 / 1.9 * 4 * u * (1 - u) }, spin: (t) => 0.6 * part(t, toss, down + 0.6) })
    const coinAt = (t: number): Vec3 => { const u = Math.max(0, Math.min(1, (t - toss) / (down - toss))); return [1.3, LENGTH - 4.3, 0.97 + 0.17 * 4 * u * (1 - u)] }
    cut(s, hall({
        from: LENGTH - 40, to: LENGTH - 6, sunPower: 11, lens: 2100, aperture: 0.009, sunFrom: [-0.62, -0.7, 0.3], gongs: {}, extra: [oak, spin, part3d(mesh3d.box(0.08, 0.08, 0.9), { color: '#382e25', rough: 0.85 }, pose3d({ at: [1.3, LENGTH - 4.1, 0.45] }))],
        eye: (t) => held([1.14, LENGTH - 4.66, 1.03], t, 0.001), target: (t) => { const q = coinAt(t); return [q[0], q[1] + 0.02, 0.985 + 0.9 * (q[2] - 0.97)] }, focus: coinAt,
    }), coin, get - 0.08)
    s.at(down, () => c.mark('coin'))
    const blows: Hit[] = Array.from({ length: 6 }, (_, k) => ({ i: 0, t: get + 0.02 + k * 0.29, power: 1 - 0.1 * k })), g = [{ ...near('ONE'), at: [0, 0, 2] as Vec3, r: 0.95 }]
    // Six straight cuts, each one farther, with no blur over a cut.
    blows.forEach((h, k) => cut(s, gongs({
        name: `one-${k}`, gongs: g, hits: blows, sway: 0, shutter: 0, behind: [[-1.75, 0.8, 2.75, 0.5], [1.62, 0.8, 2.95, 0.62], [2.0, 1.0, 1.35, 0.44], [-1.9, 1.0, 1.2, 0.4], [-2.75, 1.1, 2.0, 0.42], [2.95, 1.1, 2.3, 0.5]],
        camera: () => ({ eye: [-0.3, -2.5 - 1.15 * k, 1.76], target: [0.02, 0, 1.96], lens: 1500, focus: 2.5 + 1.15 * k, aperture: 0.02 }),
    }), k === 0 ? get - 0.08 : h.t - 0.03, k < 5 ? blows[k + 1]!.t - 0.03 : after))
    blows.forEach((h) => s.at(h.t, () => c.mark('gong-dull')))
    // The bead that we blamed. No line beside it.
    const lean0 = angleOf(496, 1), bead = beadAt(R, lean0, HOME), still: BenchOptions = nailed({ nail: () => 0, frost: 0.4 })
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 4, aperture: 0.012, exposure: 0.88, macro: still, gongs: {}, lens: keys([[after, 1900], [last, 2300]]),
        eye: (t) => held(lerp3([bead[0] - 0.52, bead[1] - 0.36, bead[2] + 0.2], [bead[0] - 0.38, bead[1] - 0.27, bead[2] + 0.14], part(t, after, last)), t, 0.0008), target: [bead[0] + 0.015, bead[1] - 0.02, bead[2] + 0.01], focus: bead,
    }), after, last)
    s.at(after + 0.1, () => c.mark('still'))
    // The hall. On the last words one front of glints runs to the wall, and the hammer of FOUR falls.
    const ask = c.cue('Ask everyone').start, move = c.cue('to move a hair').start, end = c.end + 0.6, fourAt = move + 1.25
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 4.5, lens: keys([[last, 1500], [end, 1900]]), aperture: 0.004, focus: (t) => lerp3([1.6, 336, 0.95], [0.2, LENGTH, 1.8], part(t, ask, move + 1)), glint: 1.25, gongs: { hits: [{ i: idx('FOUR'), t: fourAt, power: 1.2, stays: true }] }, exposure: 0.95, sunPower: 9,
        eye: (t) => held(keys3([[last, [1.75, LENGTH - 16.5, 1.2]], [ask, [1.3, LENGTH - 16, 1.35]], [end + 2, [0.75, LENGTH - 14.6, 1.5]]])(t), t, 0.004), target: keys3([[last, [1.9, LENGTH - 9, 0.95]], [ask, [0.7, LENGTH, 1.5]], [end, [0.15, LENGTH, 1.72]]]),
        sunFrom: (t) => { const u = part(t, last + 0.2, ask + 2.2); return [-0.8 + 0.2 * u, -0.5 - 0.2 * u, 0.27] }, flash: front(move - 0.05, 1.1, 2.4, LENGTH - 17, -1), wave: { at: move - 0.05, from: LENGTH - 17, long: 2.4, sign: -1, power: 0.8, lens: 0.9 }, dust: (t) => (t < move ? 0 : 0.9 * Math.exp(-(t - move) / 1.2)),
    }), last)
    s.at(move - 0.05, () => c.mark('front')); s.at(fourAt, () => c.mark('last-four'))
    const line = text('Ask everyone to move a hair.', { size: 108, font: FONT.heart, color: '#f6f1e7' }).at(0, -372)
    c.showWords(line, { beat: 5, rise: 14 })
}
