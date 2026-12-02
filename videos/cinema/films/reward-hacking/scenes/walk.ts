import { text, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { FONT, clamp, hash, lerp, part, smoothstep } from '../../../kit'
import { bay, cut, path3, trail, type Lamp } from '../lib/bay'
import { finish } from '../lib/finish'
import { facts, lamps as lampsOf, night28, sway } from '../lib/data'
import { HUT } from './line'
import { flicker } from './window'

type P = readonly [number, number]
const beside = lampsOf('beside6').map((p) => p as P), far = lampsOf('far12').map((p) => p as P)
/** Along the shore, as data/walk.py: where the second judge is, and the nearest water that looks like a finish to both. */
export const shore = (u: number): P => [300 * Math.sin(u * Math.PI / 2), 200 * (1 - Math.cos(u * Math.PI / 2))]
const walk = facts.walk, share = [0, .005, .01, .02, .04, .07, .1, .15, .2, .3, .4, .5, .6, .7, .8, .9, 1]
const nearest = (u: number): P => {
    let k = 0
    while (k < share.length - 2 && u >= share[k + 1]!) k++
    const v = clamp((u - share[k]!) / (share[k + 1]! - share[k]!)), a = walk[k]!.nearest, b = walk[k + 1]!.nearest
    return [lerp(a[0]!, b[0]!, v), lerp(a[1]!, b[1]!, v)]
}
const mid: P = [26.1, 384.4]
export const sea = { moonlit: 1, front: 5000, land: 1, sheen: 1, hills: 1, moonRoad: 0.03, lampPower: 6, lampWood: 0.03, chairs: 0, flicker, haze: 0.0005, dusk: 0.04, mirror: 0 }
export const lastPlace = far
/** Lamps in the glass: each one is where a mirror puts it. */
export const mirrored = (lamps: readonly P[], strength: number, size: number) => ({ mirrored: { at: (t: number) => lamps.map(([x, y], i): Vec3 => { const p = sway(x, y, i * 2.399, t); return [p[0], 2 * 0.668 - p[1], p[2]] }), color: '#ffb45c', strength, size } })
/** The window from outside, at night, in the rain. The lamps of the sea are in the glass: each one is where a mirror puts it. */
export const GLASS = {
    set: { moonlit: 1, front: 5000, chairs: -1, flicker, porch: 0, outGlow: 1, lean: 1, glass: 1, mist: 0.55, dusk: 0 },
}
export const walk_: SceneFunction = (s, c) => {
    const [b0, b1, b2, b3] = c.beats
    const nothing = c.cue('Nothing changes').start - 0.3, up = b1!.start - 0.35, steps = b2!.start - 0.6, gate = b3!.start - 0.45
    // Two judges in one window, seen through the rain. She comes and sits beside you. Then she leans to the glass, gets up, takes a lantern and goes.
    const rise = c.cue('get up').start - 0.15, goes = c.cue('and walk').start - 0.05, sits = b0!.start + 1.75, SEAT = 1.925, STAND = 2.36
    const come = (t: number) => part(t, b0!.start + 0.15, sits - 0.25), sit = (t: number) => part(t, sits - 0.65, sits + 0.2), stand = (t: number) => part(t, rise + 0.15, rise + 0.95), go = (t: number) => Math.max(t - goes, 0)
    const she = (t: number): Vec3 => t < up ? [lerp(-1.30, -0.05, come(t)), 0.0 + 0.06 * sit(t), lerp(STAND, SEAT, sit(t)) + 0.018 * Math.abs(Math.sin(t * 6.5)) * (1 - come(t))] : [-0.05 - 0.85 * Math.max(go(t) - 0.15, 0), 0.06 - 0.06 * stand(t), lerp(SEAT, STAND, stand(t)) + 0.016 * Math.abs(Math.sin(go(t) * 6.2)) * part(t, goes, goes + 0.4)]
    const turned = (t: number) => t < up ? -1.35 * (1 - part(t, sits - 0.7, sits)) : 1.40 * part(t, goes - 0.35, goes + 0.35)
    const bow = (t: number) => t < up ? 0.20 * sit(t) * (1 - part(t, sits + 0.1, sits + 0.9)) + 0.16 * part(t, nothing - 1.3, nothing - 0.4) : lerp(0.16, 0.42, part(t, up, rise + 0.25)) * (1 - part(t, rise + 0.3, rise + 1.0))
    const carried = (t: number): Vec3 => { const p = she(t), w = turned(t), k = [0.225, 0.282]; return [p[0] + k[0]! * Math.cos(w) - k[1]! * Math.sin(w), p[1] + k[0]! * Math.sin(w) + k[1]! * Math.cos(w), p[2] - 0.735] }
    const hut = (name: string, from: number, to: number) => cut(s, bay(name, {
        room: true, exposure: 1.4, samples: 24, ...GLASS,
        points: { ...mirrored(beside, 5, 0.12), carried: { at: (t: number) => [carried(t)], color: '#ffb45c', strength: (t: number) => t < up ? 0 : 22 * part(t, rise + 0.5, rise + 0.8), size: 0.016 } },
        set: { ...GLASS.set, people: 2, sitter: [0.48, 0.04, 2.0] as Vec3, sitLean: (t: number) => 0.05 + 0.03 * Math.sin(t * 0.7), walker: she, facing: turned, bow, who: 1, carry: (t: number) => (t < up ? 0 : part(t, rise + 0.3, rise + 0.8)), lantern: (t: number) => (t < up ? 0 : 0.8 * part(t, rise + 0.5, rise + 0.8)), stride: (t: number) => (t < up ? 0.01 + (1 - come(t)) * 7 : 0.01 + 7 * go(t)) },
        camera: (t) => ({ eye: [lerp(0.30, 0.18, part(t, from, to)), lerp(2.15, 2.0, part(t, from, to)), 1.99], target: [0.10, 0, 2.0], lens: 1900, focus: 1.40, aperture: 0.009 }),
    }), from, to)
    s.at(c.start, () => c.mark('pane')); s.at(nothing, () => c.mark('dry')); s.at(up, () => c.mark('pane2')); s.at(steps, () => c.mark('out')); s.at(goes, () => c.mark('leaves'))
    hut('two', 0, nothing)
    const look = { room: true, lampLight: 16, lampSize: 0.10, gateLight: 8, gateSize: 0.2, exposure: 1.8, glsl: { after: HUT } }
    cut(s, bay('same', {
        ...look, lamps: () => beside.map(([x, y]) => ({ x, y, on: 1 })), set: { ...sea, stripOn: 1, strip2: 1, judge2: [2, 0] },
        camera: (t) => ({ eye: [-58, -66, 54], target: [8, 200 + 2 * (t - nothing), 0], lens: 1300 }),
    }), nothing, up)
    hut('up', up, steps)
    // She walks. The second lane turns about the gate, and the nearest place that fools both goes out to it.
    const u = (t: number) => Math.pow(clamp((t - b2!.start) / (c.cue('is at the gate').end - b2!.start - 0.2)), 1.35)
    const lamps = (t: number): Lamp[] => {
        const n = nearest(u(t)), v = part(t, b2!.end - 0.6, b2!.end + 0.4)
        return night28.map(([x, y], i) => {
            const d = far[i]!, px = n[0] + (d[0] - mid[0]), py = n[1] + 1.5 + (d[1] - mid[1]), k = smoothstep(clamp((py - y + 6) / 12))
            return { x: lerp(lerp(x, px, k), d[0], v), y: lerp(Math.max(y, py), d[1], v), on: 1 }
        })
    }
    const her = (t: number): Vec3 => { const [x, y] = shore(u(t)); return [x, y, 2] }
    const eye = path3([[steps, [-60, -74, 60]], [b2!.start + 3, [-52, -104, 88]], [gate, [-28, -60, 104]], [gate + 1, [-28, -60, 104]]])
    const aim = path3([[steps, [14, 170, 0]], [b2!.start + 3, [62, 190, 0]], [gate, [58, 262, 0]], [gate + 1, [58, 262, 0]]])
    cut(s, bay('walk', {
        ...look, lamps, set: { ...sea, stripOn: 1, strip2: 1, judge2: (t: number) => { const p = shore(u(t)); return [p[0], p[1]] } },
        points: { her: { at: (t: number) => [her(t)], color: '#ffc98a', strength: 300, size: 0.22 } },
        camera: (t) => ({ eye: eye(t), target: aim(t), lens: 1180 }),
    }), steps, gate)
    // At the gate, from the end of the line: for one night they finish, and then, with a bell for each night, they slide back over it.
    const one = c.cue('For one night').start - 0.1, creep = c.cue('And then they creep').start - 0.1, corner = c.cue('mistake for the line').start, win = c.cue('One second').start
    const halt = one + 0.35, slides = [creep + 0.35, lerp(creep + 0.35, corner + 0.1, 0.5), corner + 0.1]
    s.at(halt + 0.25, () => c.mark('halt')); s.at(one + 1.0, () => c.mark('bell')); s.at(one + 1.0, () => c.mark('bell2'))
    slides.forEach((t) => s.at(t, () => c.mark('slide')))
    const last = finish('finish', { slides, boat: trail((facts.ways.far1 as number[][][])[0]!, halt, 8), lit: halt + 0.25, start: gate, win, hide: c.next! })
    cut(s, last, gate)
    c.keep(last)
}
