import { figure3d, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { hash, part } from '../../../kit'
import { beadAt } from '../lib/bench'
import { hall, leanOf } from '../lib/hall'
import { cut, held, keys, keys3 } from '../lib/shot'

export const weeks: SceneFunction = (s, c) => {
    const b = c.beats, open = c.start - 1.2
    // The beads: along the machine, low, with the sun in them. Then one bead after another comes into focus: which one?
    const look = b[1]!.start - 0.1, hand = b[2]!.start - 0.25
    const sit = c.cue('Where they sit').start
    const rock = (axle: number, side: number, t: number) => leanOf(axle * 2 + (side > 0 ? 1 : 0)) * (1 + 1.1 * (t > sit ? Math.exp(-(t - sit) * 0.8) * Math.sin((t - sit) * 5 - (axle % 1000) * 0.4) : 0))
    const eye = keys3([[open, [0.62, 94.5, 1.22]], [look, [0.7, 99.4, 1.14]], [hand, [0.78, 101.4, 1.1]]], (u) => u)
    cut(s, hall({
        from: 90, to: 190, eye: (t) => held(eye(t), t), target: (t) => { const e = eye(t); return [e[0] + 2.6, e[1] + 1.5, 0.84] }, lens: 1700, aperture: 0.016, lean: rock, sunPower: 6,
        focus: keys([[open, 1.5], [look, 1.6], [look + 0.5, 3.6], [look + 1.1, 3.6], [look + 1.6, 2.3], [look + 2.2, 2.3], [look + 2.75, 1.1]]), sunFrom: [-0.72, -0.6, 0.3], flash: (i, y, t) => (t > sit ? 0.5 * Math.exp(-(t - sit) * 1.2) * Math.pow(hash(i * 1.9), 6) : 0),
    }), open, hand)
    // A finger moves one bead by a hair, and puts it back.
    const X = 0.62, Z = 1.16, Y = 60, far = c.cue('On a laptop').start - 0.15
    const touch = c.cue('Move one').start + 0.35, ask = c.cue('Ask again').start, listen = c.cue('Listen').start, back = c.cue('Put it back').start + 0.25, next = c.cue('take the next').start
    const leans = [0.2, 0.3, 0.12], places = [0.14, 0.17, 0.1]
    const tilt = (k: number) => (t: number) => leans[k]! * (1 + (t > ask ? 1.3 * Math.exp(-(t - ask) * 1.1) * Math.sin((t - ask) * 8) : 0))
    // A hair is 0.06 mm. Nobody can see it: the finger shows it, and the rods answer.
    const moved = (t: number) => 0.00006 * (part(t, touch, touch + 0.5) - part(t, back, back + 0.45)), placeAt = (k: number) => (t: number) => places[k]! + (k === 1 ? moved(t) : 0)
    const spot = (k: number, t: number): Vec3 => beadAt([X + 0.14 * (k - 1), Y, Z], tilt(k)(t), placeAt(k)(t))
    const finger = (t: number): Vec3 => {
        const p = spot(1, t), q = spot(2, t), u = part(t, next, next + 0.8), lift = part(t, ask - 0.3, ask + 0.1) - part(t, back - 0.5, back)
        return [p[0] + (q[0] - p[0]) * u, p[1] - 0.052 + (q[1] - p[1]) * u, p[2] + 0.012 + (q[2] - p[2]) * u + 0.07 * lift + 0.05 * Math.sin(Math.PI * u)]
    }
    const she = figure3d({ wear: 'coat', body: 'woman', hair: 'bun', colors: { top: '#4a4f52', bottom: '#33383f', tie: '#e9e3d6' }, at: [X + 0.16, Y - 0.47, 0], turn: Math.PI, detail: 2, pose: (t) => ({ base: 'stand', chest: [0.16 + 0.02 * Math.sin(t), 0, 0] }), hands: { right: (t) => ({ at: finger(t), shape: 'point', fingers: [-0.45, 0.8, -0.35], palm: [-0.3, 0, -1] }), left: () => [X - 0.1, Y - 0.2, Z - 0.4] } })
    const listening = (t: number) => part(t, listen - 0.1, listen + 0.6) - part(t, back - 0.7, back)
    cut(s, hall({
        from: Y - 10, to: Y + 60, sunPower: 1.6, exposure: 0.9, lens: 1650, aperture: 0.012, over: [she], sunFrom: [-0.72, -0.62, 0.3],
        macro: { rods: [0, 1, 2].map((k) => ({ at: [X + 0.14 * (k - 1), Y, Z] as Vec3, lean: tilt(k), stand: k !== 1 })), beads: [0, 1, 2].map((k) => ({ rod: k, place: placeAt(k) })), axle: 0.075, beam: { at: [X + 0.05, Y, Z - 0.36], half: [0.36, 0.4, 0.06] } },
        eye: (t) => held(keys3([[hand, [X - 0.5, Y - 0.2, Z + 0.22]], [listen, [X - 0.46, Y - 0.16, Z + 0.2]], [far, [X - 0.42, Y - 0.2, Z + 0.2]]])(t), t, 0.0015), target: (t) => { const l = listening(t); return [X - 0.02 - 0.12 * l, Y + 0.12 + 0.5 * l, Z + 0.03 + 0.06 * l] }, focus: (t) => spot(t > next + 0.4 ? 2 : 1, t),
    }), hand, far)
    s.at(ask, () => c.mark('rods'))
    s.at(listen + 0.12, () => c.mark('gong-far'))
    // Weeks: one small person, and 22 mornings go over the floor.
    const end = c.end + 1.3, day = (t: number) => 22 * Math.pow(Math.min(1, Math.max(0, (t - far - 0.5) / (end - far - 1.6))), 1.15)
    const her = figure3d({ wear: 'coat', body: 'woman', hair: 'bun', colors: { top: '#4a4f52', bottom: '#33383f', tie: '#e9e3d6' }, at: [0.72, 69, 0], turn: Math.PI / 2, pose: (t) => ({ base: 'stand', chest: [0.42 + 0.06 * Math.sin(day(t) * 6.3), 0, 0.15 * Math.sin(day(t) * 3)], head: [0.5, 0, 0.2 * Math.sin(day(t) * 4)] }), hands: { right: (t) => [1.3 + 0.1 * Math.sin(day(t) * 5), 69 - 0.25 + 0.2 * Math.sin(day(t) * 9), 1.02], left: (t) => [1.25, 69.25 + 0.1 * Math.sin(day(t) * 7), 1.0] } })
    cut(s, hall({
        from: 40, to: 170, eye: (t) => [-3.3, 63.6 - 0.2 * (t - far), 3.1], target: [1.3, 70.6, 0.75], lens: 1500, focus: [1, 69, 1], aperture: 0.004, extra: [her],
        sunFrom: (t) => { const d = day(t) % 1; return [-0.82, -0.95 + 1.5 * d, 0.1 + 0.28 * Math.sin(Math.PI * d)] }, exposure: (t) => { const d = day(t); return d >= 22 ? 1 : 0.72 + 0.34 * Math.sin(Math.PI * (d % 1)) },
        flash: (i, y, t) => (Math.abs(y - 69) < 1 && Math.floor(day(t) * 4) === i % 40 ? 2 : 0),
    }), far)
    s.at(far + 1.2, () => c.mark('days'))
}
