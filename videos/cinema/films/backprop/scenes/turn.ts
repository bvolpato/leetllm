import { figure3d, mesh3d, part3d, pose3d, rig3d, type Part3D, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { hash, part } from '../../../kit'
import facts from '../data/facts.json'
import rows from '../data/beads.json'
import { beadAt, type BenchOptions } from '../lib/bench'
import { gongs, type Hit } from '../lib/gong'
import { hall, LENGTH } from '../lib/hall'
import { cut, held, keys3, snap } from '../lib/shot'
import { ALL, idx, near, PLACE, PLAIN, rope, type Word } from '../lib/wall'
import { angleOf, bx } from './blame'

const { box, lathe, merge } = mesh3d
export const EVEN = ['TWO', 'FOUR', 'SIX', 'EIGHT', 'TEN', 'TWELVE'] as const
/** The answers to the six sums after each round: the real run with the bead nailed. */
export const ROUNDS = (facts.rounds as [string, number][][]).map((r) => r.map(([w]) => w.toUpperCase() as Word))
if (ROUNDS.length !== 6 || ROUNDS[5]!.join() !== EVEN.join() || facts.moved.most > 0.000121) throw new Error('the run of six rounds is another one')
const END_ = LENGTH - 5
/** A front of glints that runs from the wall to the door. It crosses the picture at one speed, so near beads have their time. One bead in three flashes. */
export const front = (at: number, strength = 1, long = 1.4, from = END_, sign = 1, near = 0.36) => (i: number, y: number, t: number) => {
    const d = (from - y) * sign
    if (d < -1) return 0
    const a = t - at - long * Math.pow(Math.max(0, d) / 340, 0.8) - 0.02 * hash(i * 1.7)
    const all = near > 0.5 ? 1 - 0.55 * Math.min(1, Math.max(0, d) / 26) : 1
    return a < 0 || a > 2 ? 0 : strength * (hash(i * 3.3 + 1) < near * all ? 9 + 5 * hash(i * 5.1) : 0.6) * (0.6 * Math.exp(-a / 0.22) + 0.4 * Math.exp(-a / 0.9))
}
export const R: Vec3 = [bx, LENGTH - 8, 1.02], HOME = (rows.cords.four as number[])[496]! * 0.5
export const nailed = (o: Partial<BenchOptions> = {}, place: (t: number) => number = () => HOME): BenchOptions => ({ rods: [{ at: R, lean: () => angleOf(496, 1), stand: false }], beads: [{ rod: 0, place, nail: true }], axle: 0.3, sunlight: 0.8, ...o })
const coats = ['#4a4f52', '#3c4247', '#565049', '#43484a', '#4d463f', '#3f4a50'] as const
/** Six people at six ropes, from behind, on the boards before the gongs. Each pulls at its time, and shifts its weight. */
function six(at: readonly number[], rest: number): Part3D[] {
    return EVEN.flatMap((w, k) => {
        const x = PLACE[w].x + PLACE[w].r * 0.25, y = LENGTH - 0.9
        const pulled = (t: number) => snap(t, at[k]!, 0.7) * (1 - 0.75 * part(t, at[k]! + 0.9, at[k]! + 1.9)) + 0.06 * Math.sin(t * 1.1 + k * 2) * (t < rest ? 1 : 0.3), weight = (t: number) => Math.sin(t * 0.75 + k * 1.9) * (t < rest ? 1 : 0.55)
        const grip = (high: number) => (t: number) => ({ at: [x, y - 0.02, high - 0.42 * pulled(t)] as Vec3, shape: 'grip' as const })
        const p = figure3d({ wear: k % 2 ? 'coat' : 'sweater', body: k % 3 === 0 ? 'man' : 'woman', hair: k % 3 === 0 ? 'short' : k === 1 ? 'bun' : 'bob', height: 1.66 + 0.05 * ((k * 3) % 4), colors: { top: coats[k]!, bottom: '#2f3338', tie: '#d9d2c4' }, at: (t) => [x - 0.05 + 0.03 * weight(t), y - 0.4, 0], turn: Math.PI + 0.08 * (k - 2.5), detail: 0.9,
            pose: (t) => ({ base: 'stand', pelvis: [-0.12 * pulled(t), 0.09 * weight(t), 0.05 * weight(t)], chest: [0.06 - 0.26 * pulled(t), -0.05 * weight(t), 0.08 * Math.sin(t * 0.5 + k)], head: [0.02 - 0.28 * part(t, rest, rest + 0.8) + 0.06 * Math.sin(t * 0.6 + k * 3), 0, 0.22 * Math.sin(t * 0.45 + k * 2.3) * (1 - part(t, rest, rest + 0.5))] }),
            hands: { right: grip(1.5), left: grip(1.26) } })
        return [p, rope(w, (t) => pulled(t) * 1.2, 0.75)]
    })
}
export const turn: SceneFunction = (s, c) => {
    const b = c.beats, open = c.start - 1.1, lean0 = angleOf(496, 1)
    // The bead goes back, and a nail goes through it into the rod.
    const put = c.cue('put it back').start, down = c.cue('nail it down').start, blows = [down + 0.35, down + 0.95, down + 1.55], people = b[1]!.start - 0.3
    const place = (t: number) => HOME + 0.008 * (1 - part(t, put, put + 0.8)), out = (t: number) => 0.075 + 0.05 * (1 - part(t, put + 0.9, down)) - 0.025 * blows.reduce((a, at) => a + part(t, at, at + 0.04), 0)
    const spot = (): Vec3 => beadAt(R, lean0, HOME), up = (d: number): Vec3 => { const p = spot(); return [p[0], p[1] - Math.sin(lean0) * d, p[2] + Math.cos(lean0) * d] }
    const swing = (t: number) => { let a = 0.4; for (const at of blows) { const u = t - at; if (u > -0.42 && u <= 0) a = 0.46 * Math.pow(-u / 0.42, 0.6); else if (u > 0 && u < 0.2) a = 0.4 * (u / 0.2) } return t > blows[2]! + 0.1 ? 0.1 + 0.9 * part(t, blows[2]! + 0.1, blows[2]! + 0.6) : a }
    const hammer = rig3d([
        part3d(merge([box(0.03, 0.03, 0.1, 0.004), pose3d({ at: [0, 0, 0.05] })], [lathe([[0, 0], [0.014, 0], [0.018, 0.003], [0.018, 0.02], [0.012, 0.03], [0, 0.03]], { sides: 28 }), pose3d({ at: [0, 0, -0.012] })]), { color: '#2c2d30', metal: 0.9, rough: 0.42 }),
        part3d(merge([lathe([[0, 0], [0.013, 0], [0.016, 0.1], [0.012, 0.3], [0.015, 0.36], [0, 0.365]], { sides: 18 }), pose3d({ at: [0.02, 0, 0.06], turn: [0, Math.PI / 2, 0] })]), { color: '#6b4a2e', rough: 0.6 }),
    ], (t) => { const hit = up(0.0035 + 0.036 + out(t) + 0.014), a = swing(t), n = lean0; return pose3d({ at: [hit[0] + 0.36 - 0.36 * Math.cos(a), hit[1] - Math.sin(n) * (0.36 * Math.sin(a) + 0.014), hit[2] + Math.cos(n) * (0.36 * Math.sin(a) + 0.014)], turn: [n, -a, 0] }) })
    const kick = (t: number) => blows.reduce((a, at) => a + (t >= at ? 0.004 * Math.exp(-(t - at) * 9) * Math.sin((t - at) * 80) : 0), 0)
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 4, lens: 2000, aperture: 0.01, exposure: 0.88, gongs: {}, macro: nailed({ nail: out, dust: [{ at: blows[0]!, from: spot(), spread: [0.05, 0.2, 0.1], count: 90 }, { at: blows[2]!, from: spot(), spread: [0.05, 0.2, 0.1], count: 90, seed: 3 }] }, place), over: [hammer],
        eye: (t) => { const p = spot(); return held([p[0] - 0.5, p[1] - 0.34, p[2] + 0.2 + kick(t)], t, 0.0008) }, target: (t) => { const p = spot(); return [p[0] + 0.02, p[1] - 0.04, p[2] + 0.02 + kick(t)] }, focus: spot,
    }), open, people)
    s.at(put, () => c.mark('slides')); blows.forEach((t) => s.at(t, () => c.mark('nail')))
    // Six people, six ropes, one after the other.
    const first = c.cue('Six ropes').start - 0.1, at = [0, 1, 2, 3, 4, 5].map((k) => first + k * 0.5), forget = b[2]!.start - 0.25, else_ = b[3]!.start - 0.25
    const sent = (y: number, k: number, side: number, t: number) => { const which = Math.floor(hash(k * 3.1 + side) * 6), reach = (t - at[which]! - 0.1) * 60; return reach < LENGTH - y ? 0 : 0.3 + 0.7 * hash(k * 7.7 + side * 3) }
    const crowd = (from: number) => hall({
        from: LENGTH - 60, to: LENGTH - 6.2, lens: 1120, aperture: 0.006, focus: [0.9, LENGTH - 1.3, 1.2], gongs: { rest: 0.95 }, extra: six(at, else_), sunPower: 8,
        eye: (t) => held(from < forget ? keys3([[people, [0.2, LENGTH - 5.9, 1.75]], [forget, [0.75, LENGTH - 5.3, 1.65]]])(t) : keys3([[else_, [1.2, LENGTH - 4.9, 1.45]], [else_ + 3, [1.2, LENGTH - 4.75, 1.45]]])(t), t), target: (t) => (from < forget ? keys3([[people, [0.8, LENGTH, 1.45]], [forget, [1.1, LENGTH, 1.5]]])(t) : [1.35, LENGTH, 1.6]),
    })
    cut(s, crowd(people), people, forget)
    at.forEach((t) => s.at(t, () => c.mark('heave')))
    // Each cord burns as hard as it was pulled. Then all burn alike, and then none.
    const how = c.cue('forget how hard').start, notch = c.cue('One notch').start
    const uneven = (y: number, k: number, side: number, t: number) => { const own = Math.pow(hash(k * 5.3 + side * 2 + Math.floor(y / 28.8) * 1.7), 2.2), u = part(t, how + 0.2, how + 1.3); return (own * (1 - u) + 0.36 * u) * (1 - part(t, notch + 0.1, notch + 0.9)) }
    cut(s, hall({
        from: LENGTH - 110, to: LENGTH - 14, lens: 1500, aperture: 0.016, focus: (t) => [2.4, LENGTH - 34 + 0 * t, 0.9], ember: uneven, exposure: 0.95, sunPower: 6,
        eye: (t) => held([2.3 + 0.05 * (t - forget), LENGTH - 30 - 0.12 * (t - forget), 1.16], t, 0.003), target: [2.5, LENGTH - 60, 0.4],
    }), forget, else_)
    s.at(how + 0.2, () => c.mark('hush'))
    // Nobody moves.
    const crack = b[3]!.end + 0.72, B = 60 / 94, again = c.cue('Again').start, D = 0.26
    cut(s, crowd(else_), else_, crack)
    // The crack. One front of glints runs from the near beads to the door, and dust jumps.
    const first_ = crack + 1.55
    cut(s, hall({
        from: LENGTH - 170, to: END_, lens: 1350, aperture: 0.006, focus: [2, LENGTH - 12, 0.9], haze: 0.5, sunPower: 7, exposure: 0.85, wave: { at: crack - 0.12, from: END_, long: 1.2 },
        eye: (t) => held([2.6, LENGTH - 5.4 - 0.3 * (t - crack), 1.42], t, 0.003), target: [2.0, LENGTH - 40, 0.5], flash: front(crack - 0.12, 1.5, 1.2, END_, 1, 0.9), dust: (t) => (t < crack ? 0 : 1.3 * Math.exp(-(t - crack) / 0.9)),
    }), crack, first_)
    s.at(crack, () => c.mark('crack'))
    // Six gongs answer six sums, in one frame that does not move: the hammer of a right gong stays up. Rounds one, three and five.
    const rounds: { at: number; r: number; cracks: number[] }[] = [
        { at: first_ + 0.25, r: 0, cracks: [] }, { at: again + 3.6 * B, r: 2, cracks: [again + 2 * B, again + 2.8 * B] }, { at: again + 8.2 * B, r: 4, cracks: [again + 6.6 * B, again + 7.4 * B] },
    ]
    const six6 = again + 12 * B, peal0 = again + 14 * B
    const hits: Hit[] = rounds.flatMap(({ at: t0, r }, n) => ROUNDS[r]!.map((w, k) => ({ i: idx(w), t: t0 + k * D, power: 1.5, stays: ROUNDS[r]!.some((v, j) => v === w && v === EVEN[j]), from: n < 2 ? rounds[n + 1]!.cracks[0]! : six6 })))
    if (rounds.map((_x, n) => new Set(hits.filter((h) => h.stays && h.from === (n < 2 ? rounds[n + 1]!.cracks[0]! : six6)).map((h) => h.i)).size).join() !== '0,3,5') throw new Error('the hammers that stay up are not the right answers')
    if (rounds.map(({ r }) => ROUNDS[r]!.filter((w, k) => w === EVEN[k]).length).join() !== '0,3,5') throw new Error('the rounds that are shown are other ones')
    const makeFrame = () => gongs({ name: 'rounds', gongs: ALL, hits, sway: 0.008, rest: 1.05, brackets: true, behind: PLAIN.filter((b) => Math.abs(b[0] - PLACE.ONE.x) > PLACE.ONE.r + b[3] * 0.5 + 0.2), shutter: 1 / 60, sun: [-0.52, -0.82, 0.26], shade: [{ at: [PLACE.ONE.x, 0, PLACE.ONE.z], r: PLACE.ONE.r * 1.25, from: rounds[1]!.at - 0.3 }], camera: (t) => ({ eye: held([0.35, -6.9, 1.9], t, 0.002), target: [0.42, 0, 2.28], lens: 1560, focus: 6.8, aperture: 0.012 }) })
    const tap = (at0: number, y: number, n: number) => hall({
        from: LENGTH - y - 12, to: LENGTH - y + 26, lens: 1700, aperture: 0.012, focus: 1.9, sunPower: 6, glint: 0.7, exposure: 0.9, haze: 0.5,
        eye: (t) => held([0.66, LENGTH - y - 1.6 + 0.3 * (t - at0), 1.16 + 0.04 * n], t, 0.002), target: [2.6, LENGTH - y + 0.4, 0.82], flash: front(at0, 1, 1.1, LENGTH - y + 6), wave: { at: at0, from: LENGTH - y + 6, long: 1.1, power: 0.5, lens: 0.6, flare: 0.6 }, dust: (t) => (t < at0 ? 0 : 0.8 * Math.exp(-(t - at0) / 0.5)),
    })
    cut(s, makeFrame(), first_, rounds[1]!.cracks[0]!)
    rounds.forEach(({ at: t0, r, cracks }, n) => {
        cracks.forEach((t, k) => { cut(s, tap(t, 40 + 60 * n + 30 * k, n + k), t, k + 1 < cracks.length ? cracks[k + 1]! : t0 - 0.3); s.at(t, () => c.mark('crack-small')) })
        if (n > 0) cut(s, makeFrame(), t0 - 0.3, n < 2 ? rounds[n + 1]!.cracks[0]! : six6)
        ROUNDS[r]!.forEach((w, k) => s.at(t0 + k * D, () => c.mark(`round-${w.toLowerCase()}`)))
    })
    // The sixth. The whole row flashes toward us, and then the climb.
    cut(s, hall({
        from: LENGTH - 130, to: END_, lens: 1350, aperture: 0.004, focus: [2, LENGTH - 22, 0.9], glint: 0.6, sunPower: 7, exposure: 0.9, haze: 0.6,
        eye: (t) => held([-2.7, LENGTH - 3.4 - 0.25 * (t - six6), 1.6], t, 0.003), target: [-2.2, LENGTH - 24, 0.4], flash: front(six6, 1.1, 1.0), wave: { at: six6, from: END_, long: 1.0, power: 0.7, lens: 0.75, flare: 0.8 }, dust: (t) => (t < six6 ? 0 : 1.1 * Math.exp(-(t - six6) / 0.7)),
    }), six6, peal0 - 0.3)
    s.at(six6, () => c.mark('crack-six'))
    const g6 = peal0, d6 = B, peal: Hit[] = EVEN.map((_w, k) => ({ i: k, t: g6 + k * d6, power: 1.25, stays: true })), g = EVEN.map((w) => near(w))
    const along = (u: number) => Math.max(0, Math.min(5, (u - g6) / d6)), at6 = (u: number, f: (w: Word) => number) => { const k = Math.floor(Math.min(4.999, u)), v = u - k, e = v * v * (3 - 2 * v); return f(EVEN[k]!) * (1 - e) + f(EVEN[k + 1]!) * e }
    cut(s, gongs({
        name: 'climb', gongs: g, hits: peal, sway: 0.03, sun: [-0.9, -0.42, 0.26], full: 1, exposure: 0.95, samples: 14, shutter: 1 / 140, behind: [[-2.9, 0.5, 2.9, 0.9], [0.6, 0.7, 0.9, 0.5], [2.4, 0.6, 1.5, 0.42], [3.6, 0.7, 2.0, 0.4], [-0.9, 0.8, 3.3, 0.4], [1.0, 0.8, 3.5, 0.34]],
        camera: (u) => { const k = along(u), x = at6(k, (w) => PLACE[w].x), z = at6(k, (w) => PLACE[w].z), r = at6(k, (w) => PLACE[w].r), far = part(u, g6 + 5.3 * d6, g6 + 7.5 * d6); return { eye: held([x - 0.5 - 1.2 * far, -r * 3.9 - 4.2 * far, z - 0.15 - 0.5 * far], u, 0.004), target: [x + 0.1 - 2.2 * far, 0, z - 0.02 - 1.0 * far], lens: 1500, focus: [x, 0, z], aperture: 0.02 * (1 - far) + 0.004 } },
    }), peal0 - 0.3)
    EVEN.forEach((w, k) => s.at(g6 + k * d6, () => c.mark(`peal-${w.toLowerCase()}`)))
}
