import { figure3d, type SceneFunction, type Vec3, walk3d } from 'vizmatic/stage'
import { hash, part } from '../../../kit'
import { hall, leanOf, LENGTH } from '../lib/hall'
import { BESIDE, beadAt, way } from '../lib/bench'
import { link } from '../lib/rig'
import { cut, held, keys, keys3, lerp3, snap } from '../lib/shot'
import { PLACE, rope } from '../lib/wall'

export const her = { wear: 'coat', body: 'woman', hair: 'bun', colors: { top: '#4a4f52', bottom: '#33383f', tie: '#e9e3d6' } } as const
/** How far an ember that starts at the gongs at `from` has come, in metres from the gongs. */
export const runs = (t: number, from: number, speed = 60) => Math.max(0, t - from) * speed

export const pull: SceneFunction = (s, c) => {
    const b = c.beats, open = c.start - 1.0, take = c.cue('Take the rope').start, holdBack = c.cue('Hold back').start, go = c.cue('And pull').start + 0.28, deep = b[1]!.start - 0.35
    // She walks to the gongs. Her weight goes into the rope of FOUR, and ONE is wound round her other arm.
    const ropeAt = (w: 'FOUR' | 'ONE', z: number): Vec3 => [PLACE[w].x + PLACE[w].r * 0.25, LENGTH - 0.9, z]
    const x4 = ropeAt('FOUR', 0)[0]
    const walk = walk3d([[0.15, LENGTH - 8.6, 0], [0.0, LENGTH - 4, 0], [x4 - 0.42, LENGTH - 1.36, 0]], { from: open - 0.4 })
    const arrive = Math.min(walk.to, take + 0.2)
    const drag = (t: number) => snap(t, go, 0.9) * (0.9 + 0.1 * Math.sin((t - go) * 3))
    const oneRope: Vec3 = [x4 - 0.75, LENGTH - 0.95, 1.2]
    const she = figure3d({
        ...her, detail: 1.4, walk: { path: [[0.15, LENGTH - 8.6, 0], [0.0, LENGTH - 4, 0], [x4 - 0.42, LENGTH - 1.36, 0]], from: open - 0.4 },
        pose: (t) => ({ base: 'stand', pelvis: [-0.16 * drag(t), 0, 0], chest: [-0.34 * drag(t) + 0.04 * Math.sin(t * 2) * drag(t), 0, 0.18 * drag(t)], head: [0.1 - 0.15 * drag(t), 0, 0] }),
        hands: {
            right: (t) => (t < take ? null : { at: [x4, LENGTH - 0.92, 1.52 - 0.36 * drag(t)], shape: 'grip', weight: part(t, take, take + 0.7) }),
            left: (t) => (t < holdBack ? null : { at: [oneRope[0] + 0.06, oneRope[1] - 0.2 * part(t, holdBack, holdBack + 0.6), oneRope[2] - 0.06 * drag(t)], shape: 'grip', weight: part(t, holdBack, holdBack + 0.7) }),
        },
    })
    void arrive
    const ember = (y: number, k: number, side: number, t: number) => { const d = LENGTH - y, reach = runs(t, go + 0.1, 48); return reach <= d || hash(k * 3.1 + side) < 0.45 ? 0 : 0.35 + 0.65 * hash(k * 7.7 + side * 3) * (0.8 + 0.2 * Math.sin(t * 60 + k)) }
    const eye = keys3([[open, [0.25, LENGTH - 10.6, 1.62]], [take - 0.2, [0.75, LENGTH - 5.4, 1.5]], [go - 0.3, [0.85, LENGTH - 4.3, 1.35]], [go + 1.6, [0.8, LENGTH - 4.9, 1.25]]])
    cut(s, hall({
        from: LENGTH - 60, to: LENGTH - 4.5, eye: (t) => held(eye(t), t), target: keys3([[open, [0.0, LENGTH, 1.75]], [take, [-0.3, LENGTH - 1, 1.6]], [go, [-0.45, LENGTH - 1, 1.45]]]), lens: keys([[open, 1500], [take, 1700], [go, 1500]]), focus: (t) => she.spot('chest', t), aperture: 0.012,
        ember, gongs: {}, extra: [she, rope('FOUR', drag, 1.2), rope('SIX', () => 0), link(() => [PLACE.ONE.x + 0.5, LENGTH - 0.3, PLACE.ONE.z - 0.55], (t) => (t < holdBack + 0.5 ? [PLACE.ONE.x + 0.55, LENGTH - 0.6, 0.9] : she.spot('left hand', t)), 0.014), link((t) => (t < holdBack + 0.5 ? [PLACE.ONE.x + 0.55, LENGTH - 0.6, 0.9] : she.spot('left hand', t)), (t) => (t < holdBack + 0.5 ? [PLACE.ONE.x + 0.56, LENGTH - 0.6, 0.6] : (([x, y, z]) => [x + 0.02, y - 0.02, z - 0.5] as Vec3)(she.spot('left hand', t))), 0.014)],
        lean: (axle, side, t) => leanOf(axle * 2 + (side > 0 ? 1 : 0)) * (1 - 0.12 * Math.sin(t * 24 + axle) * part(t, go, go + 0.3) * (1 - part(t, go + 0.3, go + 1.6))),
    }), open, deep)
    s.at(take + 0.4, () => c.mark('rope'))
    s.at(go, () => c.mark('heave'))
    // A far bay. The first red in a cord, and a bead strains in its frost.
    const Y = 120, X = 0.6, Z = 1.12, hit = c.cue('a bead begins').start - 0.15, at: Vec3 = [X, Y, Z], ang = 0.5
    const place = (t: number) => 0.2 + (t < hit ? 0 : 0.005 * snap(t, hit, 1.2) + 0.0011 * Math.sin(t * 47) * part(t, hit, hit + 0.2) * (1 - 0.6 * part(t, hit + 1, hit + 3)))
    const e = (t: number) => 0.92 * part(t, hit - 0.35, hit + 0.2), p0 = beadAt(at, ang, 0.2), wheels: Vec3[] = [[X + BESIDE, Y - 0.42, Z + 0.44], [X + BESIDE, Y + 0.66, Z + 0.46]]
    cut(s, hall({
        from: Y - 14, to: Y + 60, sunPower: 1.3, exposure: 0.82, sunFrom: [-0.8, -0.5, 0.27], aperture: 0.016, lens: keys([[deep, 1500], [c.end, 1850]]),
        macro: { rods: [{ at, lean: () => ang }], beads: [{ rod: 0, place }], wheels, cords: [{ points: (t) => { const p = beadAt(at, ang, place(t)); return way([X + BESIDE, Y - 4, Z + 0.4], [{ at: wheels[0]!, under: false }, { at: [X + BESIDE, p[1], p[2]], under: true }, { at: wheels[1]!, under: false }], [X + BESIDE, Y + 5, Z + 0.5]) }, ember: e }], beam: { at: [X, Y, Z - 0.36], half: [0.19, 1.6, 0.06] }, frost: 1, sunlight: 0.12, dust: [{ at: hit, from: [X - 0.02, p0[1], p0[2]], spread: [0.07, 0.1, 0.06], count: 190 }, { at: hit - 0.1, from: [X + BESIDE, Y + 0.3, Z + 0.3], spread: [0.02, 0.7, 0.4], count: 160, seed: 5 }] },
        eye: (t) => held(lerp3([X - 0.62, Y - 0.26, Z + 0.2], [X - 0.44, Y - 0.12, Z + 0.15], part(t, deep, c.end)), t, 0.0015), target: (t) => lerp3([p0[0], p0[1] + 0.1, p0[2] + 0.12], [p0[0], p0[1] - 0.03, p0[2] + 0.02], part(t, deep, hit + 1)),
        focus: (t) => lerp3([X + BESIDE, Y + 0.62, Z + 0.4], [X - 0.04, p0[1], p0[2]], part(t, deep + 0.5, hit)),
    }), deep)
    s.at(hit - 0.2, () => c.mark('hum'))
    s.at(hit, () => c.mark('frost'))
}
