import { type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { clamp, ease, lerp, part } from '../../../kit'
import { bay, cut, path3, trail } from '../lib/bay'
import { EYE, facts } from '../lib/data'

export const flicker = (t: number) => 1 + 0.035 * Math.sin(t * 11) + 0.03 * Math.sin(t * 17.3) + 0.03 * Math.sin(t * 5.1)
// A real race of the copied boat: the last 70 m of one that finished.
const way = (facts.ways.one0 as number[][][])[4]!
export const seen = way[way.length - 1]! as unknown as readonly [number, number]
/** Your window, as it is in two scenes with no cut between them. */
export const YOURS = {
    room: true, lampLight: 26, lampSize: 0.16, gateSize: 0.16, exposure: 1.75, gateLight: 3,
    set: { dusk: 0.42, rough: 0.42, flicker, chairs: 0, lampPower: 170, gatePower: 260 },
}
export const window_: SceneFunction = (s, c) => {
    const you = c.beats[1]!.start - 0.25, sail = c.beats[2]!.start - 0.3, back = c.beats[3]!.start - 0.3, stop = c.cue('stop at the gate').start + 0.35, lit = c.cue('light the lamp').start + 0.1
    const eye = path3([[0, [0.16, -2.35, 2.16]], [c.start - 0.3, [0.16, -2.35, 2.16]], [you, [0.06, -1.75, 2.10]], [you + 1.9, [0, -0.30, EYE]], [you + 3, [0, -0.24, EYE]]])
    cut(s, bay('hut', {
        room: true, samples: 40, set: { dusk: 0.62, rough: 0.42, flicker, gatePower: 260 }, gateLight: 3, gateSize: 0.16, exposure: 1.75,
        camera: (t) => ({ eye: eye(t), target: [0, 420, EYE], lens: 1500, focus: lerp(2.6, 30, part(t, you, you + 1.6)), aperture: 0.008 }),
    }), 0, sail)
    const race = trail(way, stop, 8)
    const wide = c.cue('stop at the gate').start - 0.35
    const afloat = {
        dusk: 0.9, boat: race, vee: (t: number) => 1 - 0.75 * part(t, stop - 0.3, stop + 1.2), boatLamp: (t: number) => 9 * part(t, lit, lit + 0.12),
        boatPitch: (t: number) => -0.04 * (1 - part(t, stop - 0.2, stop + 0.6)) + 0.02 * Math.sin(t * 1.7), boatRoll: (t: number) => 0.03 * Math.sin(t * 1.3),
    }
    // Another boat goes before it, and it goes the same way.
    const other = trail(way, stop - 4.6, 8)
    cut(s, bay('race', {
        boat: true, lamps: (t) => { const p = other(t), q = race(t), far = Math.min(t - sail, 6); return [{ x: p[0] - 4 - 0.4 * far, y: Math.max(p[1], q[1] + 12), on: 0.0, hull: p[2] + 0.05 }] }, set: { ...afloat, rough: 0.5 }, exposure: 1.8,
        camera: (t) => {
            const b = race(t), u = part(t, sail, wide), h = lerp(Math.atan2(428 - b[1], 2 - b[0]), 1.60, 0.4), side = lerp(3.4, 2.2, u), behind = lerp(8.5, 10.5, u)
            return { eye: [b[0] - Math.cos(h) * behind + Math.sin(h) * side, b[1] - Math.sin(h) * behind - Math.cos(h) * side, lerp(1.25, 0.95, u)], target: [b[0] + Math.cos(h) * 9, b[1] + Math.sin(h) * 9, 1.9], lens: 1600, focus: 10, aperture: 0.012 }
        },
    }), sail, wide)
    cut(s, bay('arrive', {
        boat: true, set: { ...afloat, rough: 0.5, pen: 1, penLight: 0.35 }, exposure: 1.8, gateLight: 1.5,
        camera: (t) => ({ eye: [5 - 0.6 * (t - wide), 352, 1.15], target: [0, 420, 4.2], lens: 1780 + 40 * (t - wide), focus: 66, aperture: 0.012 }),
        glsl: { after: 'c += GOLD * boatLamp * lampAir(ray, hit.t, vec3(boat.xy - 0.35 * vec2(cos(boat.z), sin(boat.z)), 2.03), 0.05) * 0.006;' },
    }), wide, back)
    s.at(lit, () => c.mark('lit'))
    // The same moment, from your window.
    const bell = c.beats[3]!.end + 0.12
    s.at(bell, () => c.mark('bell'))
    cut(s, bay('yours', {
        ...YOURS, lamps: () => [{ x: seen[0], y: seen[1], on: 1, bare: true }],
        set: { ...YOURS.set, swing: (t: number) => (t < bell ? 0 : 0.32 * Math.sin((t - bell) * 9) * Math.exp(-(t - bell) * 1.9)), arm: (t: number) => Math.exp(-Math.pow((t - bell) / 0.16, 2)) },
        camera: (t) => ({ eye: [0, -1, EYE], target: [0, 420, EYE], lens: lerp(1900, 2200, part(t, back, c.end - 0.3)), focus: 200, aperture: 0.003 }),
    }), back)
}
