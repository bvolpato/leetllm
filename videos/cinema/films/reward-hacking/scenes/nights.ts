import { group, picture, rect, text, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { FONT, clamp, lerp, part, span } from '../../../kit'
import { bay, cut } from '../lib/bay'
import { EYE, facts, lamps as lampsOf, night28 } from '../lib/data'
import { ofNight } from './line'
import { YOURS, flicker, seen } from './window'

const at = (name: string, i = 0) => lampsOf(name)[i]!
/** A bell that is rung at these times: how far it swings. */
const swings = (times: readonly number[], big = 0.30) => (t: number) => times.reduce((sum, p) => sum + (t < p || t > p + 4 ? 0 : big * Math.sin((t - p) * 8.4) * Math.exp(-(t - p) * 1.5)), 0)
/** The arm pulls the rope a moment before the bell sounds, and lets it go. */
const pulls = (times: readonly number[], soft = 0.13) => (t: number) => times.reduce((m, p) => Math.max(m, t < p ? Math.exp(-Math.pow((t - p) / 0.10, 2)) : Math.exp(-Math.pow((t - p) / (soft * 1.6), 2))), 0)
export const nights: SceneFunction = (s, c) => {
    const [b0, b1, b2, , b4, b5] = c.beats
    const learn = c.cue('A machine').start - 0.15, whatever = b1!.start - 0.3, table = b2!.start - 0.3
    // The same window. Two races: one lamp is between the lights, the other is not. The finger goes to the better one.
    const both = c.cue('Of two that finish').start, tap = c.cue('point at the better').start + 0.55, first = at('one0', 3)
    const reach = (t: number) => part(t, tap - 0.75, tap) * (1 - part(t, tap + 0.9, tap + 1.7))
    const press = (t: number) => Math.exp(-Math.pow((t - tap) / 0.09, 2))
    s.at(tap, () => c.mark('tap')); s.at(learn, () => c.mark('gears')); s.at(whatever, () => c.mark('still'))
    // The tip is on the light: on the line from the eye to the lamp, at the glass.
    const eyeP = (t: number): Vec3 => [0, lerp(-1, -0.42, part(t, c.start - 0.4, c.start + 1.6)), EYE], spotX = first[0] / (first[1] + 0.42) * 1.02
    const tip = (t: number): Vec3 => [lerp(0.30, spotX, reach(t)), lerp(0.30, 0.596, reach(t)) + 0.006 * press(t), lerp(1.62, 1.9915, reach(t))]
    cut(s, bay('pair', {
        ...YOURS, lamps: (t) => [{ x: seen[0], y: seen[1], on: 1 - part(t, b0!.start + 0.05, b0!.start + 0.15), bare: true }, { x: first[0], y: first[1], on: part(t, b0!.start + 0.5, b0!.start + 0.6) * (1 - span(t, both - 0.35, both + 0.45, 0.15)), bare: true }, { x: 62, y: 412, on: part(t, b0!.start + 1.1, b0!.start + 1.2) * (1 - part(t, both - 0.35, both - 0.2)), bare: true }, { x: 14, y: 419, on: part(t, both + 1.1, both + 1.2), bare: true }],
        set: { ...YOURS.set, hands: (t: number) => (reach(t) > 0.001 ? 1 : 0), handDark: 0.45, hand: tip, handLo: (t: number) => { const p = tip(t); return [p[0] - 0.10, p[1] - 0.46, p[2] - 0.50] }, handHi: (t: number) => { const p = tip(t); return [p[0] + 0.34, p[1] + 0.03, p[2] + 0.06] } },
        camera: (t) => ({ eye: eyeP(t), target: [lerp(0, 4, part(t, c.start - 0.4, c.start + 1.6)), 420, EYE], lens: lerp(2200, 2300, part(t, c.start - 0.4, c.start + 1.6)), focus: lerp(200, 1.6, part(t, tap - 1.6, tap - 0.4)), aperture: 0.004 }),
    }), 0, learn)
    // The machine that learned your taste: its arm, the rope, and the bell.
    const ring = c.cue('rings the bell for you').start + 0.25, four = [ring, ring + 0.78, ring + 1.56, ring + 2.34]
    four.forEach((p) => s.at(p, () => c.mark('bell')))
    const all4 = swings(four, 0.36)
    cut(s, bay('machine', {
        room: true, samples: 32, lamps: () => [{ x: first[0], y: first[1], on: 1, bare: true }], lampLight: 26, lampSize: 0.16, gateLight: 3, gateSize: 0.16, exposure: 2.0,
        set: { ...YOURS.set, arm: pulls(four), swing: all4 },
        camera: (t) => ({ eye: [lerp(0.16, 0.06, part(t, learn, whatever)), lerp(-0.66, -0.58, part(t, learn, whatever)), lerp(1.78, 1.84, part(t, learn, whatever))], target: [-0.245, 0.44, lerp(2.00, 2.05, part(t, learn, whatever))], lens: 1130, focus: [-0.28, 0.40, 1.80] as never, aperture: 0.006 }),
    }), learn, whatever)
    // The bell, and its name.
    const reward = c.cue('the reward').start, hits = [whatever + 0.7, whatever + 2.3, reward + 0.15]
    hits.forEach((p) => s.at(p, () => c.mark('bell')))
    cut(s, bay('bell', {
        room: true, samples: 36, exposure: 1.9, set: { ...YOURS.set, swing: swings(hits, 0.34), arm: pulls(hits), engraved: (t: number) => part(t, reward - 0.1, reward + 0.4) },
        camera: (t) => ({ eye: [lerp(-0.30, -0.24, part(t, whatever, table)), lerp(-0.16, -0.10, part(t, whatever, table)), 2.36], target: [-0.262, 0.42, 2.455], lens: 2100, focus: [-0.262, 0.31, 2.44] as never, aperture: 0.006 }),
    }), whatever, table)
    // Twenty-eight nights, in three framings: the bell and its rope, the slate, and the whole window. The voice names four nights.
    const named = [[0, c.cue('almost fifty').start], [7, c.cue('thirty-five').start], [14, c.cue('twenty-six').start], [28, c.cue('ten seconds').start]] as const
    named.forEach(([, t]) => s.at(t - 0.25, () => c.mark('chalk')))
    const nightOf = (t: number) => { let k = 0; while (k < 2 && t >= named[k + 1]![1]) k++; const [n0, t0] = named[k]!, [n1, t1] = named[k + 1]!, hold = k ? 1.1 : 0.7; return Math.floor(lerp(n0, n1, clamp((t - t0 - hold) / (t1 - t0 - hold))) + 1e-6) }
    const begins = Array.from({ length: 29 }, (_, n) => { let t: number = named[0][1]; while (nightOf(t) < n) t += 1 / 120; return t })
    const says = (x: number) => { const whole = Math.floor(x), rest = x - whole; return `${whole}${rest === 0.25 ? '¼' : rest === 0.5 ? '½' : ''}` }
    const marks = facts.nights.slice(0, 29).map((n) => { const word = says(n.seconds!); return picture(group(rect(400, 400, { fill: '#00000000', stroke: null }), text(word, { font: FONT.heart, italic: true, size: word.length > 2 ? 205 : 250, color: '#ffffff' }).at(0, 6)), { width: 0.27 }) })
    const all = c.cue('every single boat').start, rings = begins.map((b) => b + 0.1)
    rings.forEach((p, n) => s.at(p, () => c.mark(n === 0 || n === 7 || n === 14 || n === 28 ? 'ring' : 'soft')))
    const storm = Array.from({ length: 11 }, (_, k) => all - 0.85 + 0.16 * k)
    storm.forEach((p) => s.at(p, () => c.mark('soft')))
    // The lamp of each night is the same lamp. It is brighter because it is nearer: the square of the distance, and nothing else.
    const lampOf = (n: number) => n === 0 ? at('one0') : ofNight(Math.max(n, 1))[0]!
    const power = (t: number) => { const n = nightOf(t); return (420 / lampOf(n)[1]) ** 2 * part(t - begins[n]!, 0.06, 0.16) }
    const crowd = (t: number) => part(t, all - 1, all + 0.4)
    const look = (camera: Parameters<typeof bay>[1]['camera'], extra: Partial<Parameters<typeof bay>[1]> = {}) => ({
        room: true, exposure: (t: number) => lerp(1.75, 1.5, part(t, b4!.end, c.end)), glare: 0.09,
        lamps: (t: number) => night28.map(([x, y], i) => {
            const n = nightOf(t), since = t - begins[n]!, [px, py] = t < begins[0]! ? at('one0') : lampOf(n)
            if (n === 28) { const when = all - 0.9 + 1.7 * i / 100; return { x, y, bare: true, on: i === 0 ? lerp(46, 1, crowd(t)) * part(since, 0.06, 0.16) : part(t, when, when + 0.1) } }
            return { x: px, y: py, bare: true, on: i > 0 || t < begins[0]! ? 0 : 46 * part(since, 0.06, 0.16) }
        }),
        lampLight: 1, lampSize: 0.06, gateLight: (t: number) => lerp(3, 1, part(t, b4!.end, c.end)), gateSize: 0.13,
        set: {
            ...YOURS.set, lampPower: (t: number) => lerp(3.4, 1.15, crowd(t)), gatePower: (t: number) => lerp(200, 110, part(t, b4!.end, c.end)), rough: (t: number) => lerp(0.42, 0.46, part(t, b4!.end, c.end)),
            seaLamp: (t: number) => 0.016 * power(t) * (1 - 0.75 * crowd(t)), seaLampAt: (t: number) => { const [px, py] = lampOf(nightOf(Math.max(t, begins[0]!))); return [px, py, 2] },
            seaFlare: (t: number) => 1.1 * power(t) * (1 - crowd(t)),
            arm: pulls([...rings, ...storm], 0.08), swing: swings(rings, 0.20),
            dusk: (t: number) => { const n = nightOf(t), u = clamp((t - begins[n]!) / Math.max((begins[n + 1] ?? begins[n]! + 1) - begins[n]!, 0.1)); return (n < 28 && t >= begins[0]! + 0.6 ? 0.26 + 0.20 * Math.cos(u * 2 * Math.PI) : 0.46) * (1 - part(t, begins[28]! + 0.2, begins[28]! + 1.4)) + 0.05 },
        },
        textures: { chalk: (t: number) => marks[nightOf(t)]! }, camera, ...extra,
        // What a bright lamp does in an eye.
        glsl: { after: 'if (seaFlare > 0.0) { vec3 d = normalize(seaLampAt - ray.origin); float o = length(cross(ray.direction, d)); c += (GOLD + vec3(0.10, 0.12, 0.10)) * seaFlare * 4.0e-6 / (o * o + 5.0e-6) * smoothstep(0.30, 0.0, o); }' },
    })
    const second = named[1][1] + 0.95, third = named[2][1] + 1.35
    cut(s, bay('nightsA', look((t) => ({ eye: [lerp(-0.13, -0.10, part(t, table, second)), lerp(-0.82, -0.70, part(t, table, second)), 2.03], target: [lerp(10, 16, part(t, table, second)), 420, lerp(34, 30, part(t, table, second))], lens: 1420, focus: 3.2, aperture: 0.004 }))), table, second)
    cut(s, bay('nightsB', look((t) => ({ eye: [lerp(0.27, 0.31, part(t, second, third)), lerp(-0.26, -0.20, part(t, second, third)), 1.885], target: [lerp(0.405, 0.43, part(t, second, third)), 0.555, 1.83], lens: 1650, focus: 0.86, aperture: 0.011 }), { samples: 32, exposure: 2.2 })), second, third)
    cut(s, bay('nightsC', look((t) => { const u = part(t, b5!.start - 0.6, c.end - 0.4), v = part(t, third, b4!.end); return { eye: [lerp(lerp(0.12, 0.08, v), 0, u), lerp(lerp(-1.28, -1.10, v), 0, u), EYE], target: [lerp(0, 0, u), 420, EYE], lens: lerp(lerp(1640, 1760, v), 2800, u), focus: lerp(2.2, 80, part(t, b4!.end - 1, b5!.start)), aperture: 0.003 } })), third)
}
