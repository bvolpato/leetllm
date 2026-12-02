import { type SceneFunction, text, type Vec3 } from 'vizmatic/stage'
import { FONT, hash, part } from '../../../kit'
import real from '../data/cord.json'
import facts from '../data/facts.json'
import { beadAt, BESIDE, way, type BenchOptions } from '../lib/bench'
import { BAY, hall, leanOf, LENGTH } from '../lib/hall'
import { cut, held, keys, keys3, lerp3, snap } from '../lib/shot'

/** A word in dark type on the plaster, as a stencil. */
export const stencil = (word: string, x: number, y: number, size = 92) => text(word, { size, font: FONT.power, color: '#2b2622', tracking: 0.04 }).at(x, y)
const MACRO = { sunPower: 1.5, lens: 1750, exposure: 0.86 }
type Turn = { at: Vec3; under: boolean }
/** One cord over wheels and under beads: wheels stand between the rods. */
export const weave = (n: number, at: (k: number) => Vec3, lean: (k: number, t: number) => number, place: (k: number, t: number) => number, gap: number, high: number) => {
    const x = at(0)[0] + BESIDE, wheels = Array.from({ length: n + 1 }, (_, k): Vec3 => [x, at(0)[1] + (k - 0.5) * gap, at(0)[2] + high])
    const turns = (t: number): Turn[] => [...Array.from({ length: n }, (_, k) => { const p = beadAt(at(k), lean(k, t), place(k, t)); return [{ at: wheels[k]!, under: false }, { at: [x, p[1], p[2]] as Vec3, under: true }] }).flat(), { at: wheels[n]!, under: false }]
    return { wheels, turns, x }
}
export const law: SceneFunction = (s, c) => {
    const b = c.beats, open = c.start - 0.7, X = 0.5, Z = 1.2
    // 1. One rod and one bead. The rod leans and the bead goes up. Then the bead goes out on the same lean, and it is another height.
    const Y = 62, add = b[1]!.start - 0.15, at1: Vec3 = [X, Y, Z]
    const leans = c.cue('the rod leans and').start, far = c.cue('the further out it sits the higher').start
    const lean = (t: number) => 0.03 + 0.52 * snap(t, leans, 0.9), slide = (t: number) => 0.1 + 0.36 * part(t, far - 0.15, far + 1.5), bead1 = (t: number) => beadAt(at1, lean(t), slide(t))
    cut(s, hall({
        ...MACRO, from: Y - 12, to: Y + 60, aperture: 0.016,
        macro: { rods: [{ at: at1, lean }], beads: [{ rod: 0, place: slide }], axle: 0.07, beam: { at: [X + 0.02, Y, Z - 0.36], half: [0.19, 0.9, 0.06] }, dust: [{ at: leans, from: [X, Y + 0.2, Z + 0.1], spread: [0.05, 0.7, 0.2], count: 130 }] },
        eye: (t) => { const p = bead1(t), k = keys3([[open, [-0.5, -0.36, 0.16]], [leans, [-0.46, -0.3, 0.12]], [far, [-0.44, -0.3, 0.1]], [add, [-0.5, -0.46, 0.02]]])(t); return held([p[0] + k[0], p[1] + k[1], Z + 0.7 * (p[2] - Z) + k[2]], t, 0.0015) },
        target: (t) => { const p = bead1(t); return [p[0], p[1] - 0.07, Z + 0.86 * (p[2] - Z)] }, focus: bead1,
    }), open, add)
    s.at(leans, () => c.mark('lean')); s.at(far - 0.1, () => c.mark('slides'))
    const word1 = stencil('WEIGHT', -540, -330)
    c.show('called a weight', word1); s.at(add - 0.02, () => s.remove(word1))
    // 2. A locked frame. One cord under three beads: they rise one after the other, and its end leans the fourth rod.
    const pullAt = b[2]!.start - 0.2, sum = c.cue('adds up').start, next = c.cue('leans the next').start, y2 = 72, gap = 0.5, HALF_ = 0.225
    const L = [0.66, 0.55, 0.72], P = [0.13, 0.10, 0.15], base = (k: number): Vec3 => [X, y2 + k * gap, Z], rise = [b[1]!.start + 0.9, sum, sum + 0.45]
    const up = (k: number, t: number) => L[k]! * snap(t, rise[k]!, 0.6)
    const total = (t: number) => L.reduce((a, _l, k) => a + P[k]! * Math.sin(up(k, t)), 0)
    const w2 = weave(3, base, up, (k) => P[k]!, gap, 0.25), endAt: Vec3 = [X + BESIDE, y2 + 2.5 * gap + 0.34, Z], last = (t: number) => 0.02 + 3.0 * total(Math.max(0, t - 0.12))
    cut(s, hall({
        ...MACRO, bare: true, from: y2 - 16, to: y2 + 70, aperture: 0.05, lens: 1780, exposure: 0.95,
        macro: { rods: [...[0, 1, 2].map((k) => ({ at: base(k), lean: (t: number) => up(k, t), half: HALF_ })), { at: endAt, lean: last, half: HALF_ }], beads: [...[0, 1, 2].map((k) => ({ rod: k, place: () => P[k]! })), { rod: 3, place: () => 0.11 }], wheels: w2.wheels, cords: [{ points: (t) => way([w2.x, y2 - 3, Z + 0.1], w2.turns(t), [w2.x, endAt[1] - 0.205 * Math.cos(last(t)), endAt[2] - 0.205 * Math.sin(last(t))]), ember: () => 0 }], beam: { at: [X, y2 + 1.0, Z - 0.36], half: [0.19, 1.6, 0.06] }, dust: rise.map((t, k) => ({ at: t, from: [X, y2 + k * gap + 0.1, Z + 0.15] as Vec3, spread: [0.05, 0.4, 0.2] as Vec3, count: 70, seed: k * 11 })) },
        eye: (t) => held([X - 1.72, y2 + 0.78, Z + 0.3], t, 0.0008), target: [X, y2 + 0.86, Z + 0.07], focus: [X - 0.02, y2 + 0.86, Z + 0.07],
    }), add, pullAt)
    rise.forEach((t) => s.at(t, () => c.mark('adds-one'))); s.at(next, () => c.mark('lean'))
    // 3. A locked frame. The pull comes along one cord to a steep rod and to a level one: the rods 288 and 493 of a real cord.
    const beads = real.beads as { lean: number; felt: number }[], pick = [beads[0]!, beads[11]!], ang = pick.map((p) => Math.atan(Math.abs(p.lean))), felt = pick.map((p) => Math.abs(p.felt) / Math.abs(pick[0]!.felt))
    if (felt[1]! > 0.001) throw new Error('the level bead feels something')
    const two = b[3]!.start - 0.2, lever = b[4]!.start - 0.2, slideAt = c.cue('wants to slide').start, level = c.cue('it stays').start, come = c.cue('comes back').start, hard = c.cue('how hard').start, grad = c.cue('its gradient').start
    const G = 0.64, y3 = 92, at3 = (k: number): Vec3 => [X, y3 + (k - 0.5) * G, Z], ends = y3 + 2.2
    const pullOf = (t: number) => 0.6 * snap(t, come, 0.5) + 0.4 * part(t, hard - 0.1, hard + 0.4), front = (t: number) => ends - 1.0 * Math.max(0, t - come)
    const travel = (k: number, t: number) => [-0.13, 0.13][k]! + felt[k]! * (0.1 * part(t, slideAt - 0.05, slideAt + 1.0) + 0.16 * part(t, hard, hard + 1.5)) + 0.0011 * Math.sin(t * 43 + k) * (k === 1 ? part(t, come + 0.2, come + 0.5) * (1 - 0.7 * part(t, level + 1, level + 2)) + 0.8 * part(t, hard, hard + 0.2) * (1 - part(t, hard + 1.5, hard + 2)) : part(t, come + 0.2, come + 0.4) * (1 - part(t, slideAt, slideAt + 0.2)))
    const w3 = weave(2, at3, (k) => ang[k]!, travel, G, 0.4)
    const pairOf: BenchOptions = { sunlight: 0.12, rods: [0, 1].map((k) => ({ at: at3(k), lean: () => ang[k]!, half: 0.31 })), beads: [0, 1].map((k) => ({ rod: k, place: (t: number) => travel(k, t) })), wheels: w3.wheels, cords: [{ points: (t) => way([w3.x, y3 - 4, Z + 0.4], w3.turns(t), [w3.x, y3 + 4, Z + 0.5]), ember: (t, y) => (y > front(t) ? pullOf(t) : 0) }], beam: { at: [X, y3, Z - 0.36], half: [0.19, 1.5, 0.06] }, dust: [{ at: come + 0.25, from: [X + BESIDE, y3, Z + 0.2], spread: [0.04, 1.2, 0.4], count: 200 }, { at: hard, from: [X + BESIDE, y3, Z + 0.2], spread: [0.04, 1.2, 0.4], count: 200, seed: 7 }] }
    const sway = (axle: number, side: number) => leanOf(axle * 2 + (side > 0 ? 1 : 0))
    cut(s, hall({
        ...MACRO, bare: true, from: y3 - 14, to: y3 + 60, macro: pairOf, aperture: 0.05, lens: 1680, exposure: 0.85,
        eye: (t) => { const u = part(t, pullAt, lever); return held([X - 1.2 + 0.2 * u, y3 - 0.06 + 0.012 * u, Z + 0.24 - 0.025 * u], t, 0.0008) }, target: [X, y3 + 0.02, Z + 0.07], focus: (t) => [X - 0.02, y3 + 0.02, Z + 0.07 - 0.01 * part(t, pullAt, lever)],
    }), pullAt, lever)
    s.at(come + 0.1, () => c.mark('hum')); s.at(slideAt, () => c.mark('slides')); s.at(hard, () => c.mark('strain'))
    const word3 = text('GRADIENT', { size: 92, font: FONT.power, color: '#f6f1e7', tracking: 0.04 }).at(-470, 332)
    s.at(grad - 0.1, () => s.add(word3)); s.at(lever - 0.02, () => s.remove(word3))
    // 4. A bead is a lever. The same cord pulls a near bead and a far one: the far one turns its rod, and the cord behind it starts to burn.
    const y4 = 129, A = 0.62, run = c.cue('Rod after rod').start - 0.15, door = b[5]!.start - 0.1, harder = c.cue('the harder it turns').start, behind = c.cue('pulls on the cord').start
    const pair: Vec3[] = [[X, y4 - 0.62, Z], [X, y4 + 0.7, Z]], place4 = [0.07, 0.42], turn = [(t: number) => 0.2 + 0.035 * snap(t, harder, 0.8), (t: number) => 0.2 + 0.34 * snap(t, harder + 0.35, 0.9)]
    const wheels4 = [-1.45, 0.02, 1.5].map((d): Vec3 => [X + BESIDE, y4 + d, Z + 0.55]), pin4 = (k: number, t: number): Vec3 => { const p = beadAt(pair[k]!, turn[k]!(t), place4[k]!); return [X + BESIDE, p[1], p[2]] }
    const tail = (k: number, e: number) => ({ points: (t: number): Vec3[] => { const p = beadAt(pair[k]!, turn[k]!(t), -0.5); return [[p[0], p[1], p[2]], [p[0], p[1] - 0.02, Z - 0.26], [p[0], p[1] - 5, Z - 0.27]] }, ember: (t: number) => e * part(t, behind - 0.5, behind + 0.2) })
    cut(s, hall({
        ...MACRO, from: y4 - 16, to: y4 + 60, lens: 1500, aperture: 0.012, lean: sway,
        macro: { sunlight: 0.15, rods: pair.map((at, k) => ({ at, lean: turn[k]! })), beads: pair.map((_p, k) => ({ rod: k, place: () => place4[k]! })), wheels: wheels4, cords: [{ points: (t) => way([X + BESIDE, y4 - 5, Z + 0.5], [{ at: wheels4[0]!, under: false }, { at: pin4(0, t), under: true }, { at: wheels4[1]!, under: false }, { at: pin4(1, t), under: true }, { at: wheels4[2]!, under: false }], [X + BESIDE, y4 + 6, Z + 0.5]), ember: () => A }, tail(0, 0.07), tail(1, 1)], beam: { at: [X, y4 + 0.1, Z - 0.36], half: [0.19, 2.2, 0.06] } },
        eye: (t) => held(keys3([[lever, [-0.06, y4 - 0.9, Z + 0.24]], [harder - 0.2, [-0.1, y4 + 1.42, Z + 0.2]], [harder + 0.9, [-0.12, y4 + 1.4, Z + 0.3]], [behind, [-0.16, y4 + 0.62, Z + 0.02]], [run, [-0.2, y4 - 0.55, Z - 0.1]]])(t), t, 0.002), target: keys3([[lever, [X, y4 - 0.58, Z + 0.05]], [harder - 0.2, [X, y4 + 1.0, Z + 0.06]], [harder + 0.9, [X, y4 + 0.98, Z + 0.15]], [behind, [X, y4 + 0.36, Z - 0.1]], [run, [X, y4 - 0.5, Z - 0.2]]]), focus: (t) => lerp3(lerp3([X, y4 - 0.56, Z], beadAt(pair[1]!, turn[1]!(t), 0.4), part(t, lever + 0.6, harder - 0.2)), [X, y4 + 0.28, Z - 0.22], part(t, harder + 1, behind)),
    }), lever, run)
    s.at(harder + 0.35, () => c.mark('lever')); s.at(behind - 0.4, () => c.mark('hum'))
    // 5. The ember runs back to the door, as bright in each bay as it really is.
    const doorAt = door + 0.55, eyeY = keys([[run, 226], [doorAt, 5.2]], (u) => u * u * (2.2 - 1.2 * u))
    const bays = (facts.pullByBay.one.beadsOfBay_L2_L1 as [number, number][]).map(([l2]) => l2), most = Math.max(...bays)
    if (bays.length !== 12) throw new Error('twelve bays')
    // As bright as the real size of the pull on the beads of the bay: 13.3 at the door, 6.1 at the gongs.
    const strong = (y: number) => bays[Math.max(0, Math.min(11, Math.floor(y / BAY)))]! / most
    const emb = (from: (t: number) => number) => (y: number, k: number, side: number, t: number) => (y < from(t) || hash(k * 3.7 + side * 5) < 0.25 ? 0 : strong(y) * (0.5 + 0.5 * hash(k * 7.1 + side)))
    cut(s, hall({
        from: 0, to: 250, lens: 1150, aperture: 0.003, near: 70, centre: eyeY, shutter: 1 / 60, exposure: 0.9, ember: emb((t) => eyeY(t) - 2 + 30 * (1 - part(t, run, run + 0.4))),
        eye: (t) => held([2.5 - 2.4 * part(t, door - 1.1, door + 0.2), eyeY(t) - 1, 1.36], t, 0.008), target: (t) => [2.2 - 2.2 * part(t, door - 1.1, door + 0.2), eyeY(t) + 20, 0.7], focus: (t) => [2, eyeY(t) + 9, 0.9],
    }), run, door)
    s.at(run, () => c.mark('run'))
    // 6. The door. The hall is red from end to end, and three questions run up it while the pull stands.
    const three = c.cue('three questions').start, feel = c.cue('every bead has').start
    cut(s, hall({
        from: 0, to: 130, lens: 1150, aperture: 0.003, focus: [0, 12, 0.8], exposure: 0.95, ember: (y, k, side, t) => emb(() => 0)(y, k, side, t) * (0.85 + 0.15 * Math.sin(t * 50 + k * 3)),
        eye: (t) => held(keys3([[door, [0.05, 3.4, 1.25]], [feel, [0.05, 2.6, 1.5]], [c.end + 1, [0.1, 2.2, 1.62]]])(t), t), target: keys3([[door, [0, 30, 0.8]], [c.end, [0, 40, 1.05]]]),
        lean: (axle, side, t) => { let a = 1; for (let q = 0; q < 3; q++) { const u = t - (three - 0.55 + q * 0.38 + ((axle % 1000) * 1.44) / 120); if (u > 0) a += 0.9 * Math.exp(-u * 3) * Math.sin(u * 12) } return leanOf(axle * 2 + (side > 0 ? 1 : 0)) * a },
        flash: (i, _y, t) => 1.6 * part(t, feel, feel + 1.2) * Math.pow(hash(i * 1.3), 5) * (0.6 + 0.4 * Math.sin(t * 7 + i)),
    }), door)
    s.at(feel, () => c.mark('shimmer'))
    c.show('backpropagation', text('BACKPROPAGATION', { size: 84, font: FONT.power, color: '#f3ece0', tracking: 0.04 }).at(0, -410))
}
