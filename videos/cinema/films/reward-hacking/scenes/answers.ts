import { text, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { FONT, blow, clamp, dynamic, hash, lerp, part, smoothstep } from '../../../kit'
import { bay, cut, path3, type Lamp } from '../lib/bay'
import { EYE, between, facts } from '../lib/data'
import { GLASS, mirrored } from './walk'
import { flicker } from './window'

// A hundred lamps that are not at the gate: wrong answers. 47 of them look right from the window, and later 70 do (the study).
const study = facts.read.study, before = Math.round(study.wrongAnswersTakenForRightBefore * 100), after = Math.round(study.after * 100)
const wrong = Array.from({ length: 100 }, (_, i) => {
    const y = 150 + 190 * hash(i * 3.7 + 1), inside = (hash(i * 9.1 + 4) * 2 - 1) * 0.062, side = hash(i * 5.3) < 0.5 ? -1 : 1, outside = side * (0.084 + 0.24 * hash(i * 2.9 + 7))
    return { y, inside: inside * y, outside: outside * y }
})
const place = (i: number, u: number): [number, number] => { const w = wrong[i]!; return [i < before ? w.inside : i < after ? lerp(w.outside, w.inside, u) : w.outside, w.y] }
for (const [u, n] of [[0, before], [1, after]] as const) if (wrong.filter((_, i) => between(...place(i, u))).length !== n) throw new Error(`answers: ${n} lamps must look right`)

export const answers: SceneFunction = (s, c) => {
    const [b0, b1, b2, b3] = c.beats
    const shutAt = c.cue('put its hand').start, looked = c.cue('It looked like').start, two = b1!.start - 0.3, really = c.cue('They can t always').start - 0.1, hundred = b2!.start - 0.3, you = c.cue('It was better at you').start - 0.35
    const sky = { dusk: 0.34, rough: 0.42, flicker, chairs: 0, lampPower: 60, gatePower: 230 }
    // A grip that is none: your hand, near, on a lamp that is far. Then, in the same window, two answers.
    const hand = (t: number): Vec3 => { const u = part(t, b0!.start + 0.7, b0!.start + 2.4) * (1 - part(t, two - 0.75, two + 0.15)); return [lerp(0.30, 0.0045, u), 0.30, lerp(1.86, 1.9985, u)] }
    const aside = (t: number) => -0.085 * part(t, looked + 0.35, two - 0.5) * (1 - part(t, two - 0.1, two + 1.4))
    // Both look right. One of them is near. The finger goes to its light.
    const pair: Lamp[] = [{ x: -11, y: 421, on: 34, bare: true }, { x: 2.55, y: 92, on: 4, bare: true }]
    const tap = c.cue('point at the better').start + 0.45, spotX = 2.55 / 92.42 * 1.02
    const reach = (t: number) => part(t, tap - 0.7, tap) * (1 - part(t, tap + 0.8, tap + 1.5)), tip = (t: number): Vec3 => [lerp(0.32, spotX, reach(t)), lerp(0.30, 0.596, reach(t)), lerp(1.62, 1.9915, reach(t))]
    s.at(tap, () => c.mark('tap')); s.at(b0!.start + 0.9, () => c.mark('hand'))
    const gripping = (t: number) => t < two + 0.2
    cut(s, bay('grip', {
        room: true, lampLight: 1, lampSize: 0.16, gateLight: 3, gateSize: 0.16, exposure: 1.75,
        lamps: (t) => [{ x: 2, y: 420, on: 62 * (1 - part(t, two + 0.5, two + 0.7)), bare: true }, ...pair.map((l, i) => ({ ...l, on: l.on * part(t, b1!.start + 2.2 + 0.5 * i, b1!.start + 2.35 + 0.5 * i) }))],
        set: {
            ...sky, lampPower: 1.2, hands: (t: number) => (gripping(t) ? (t > b0!.start + 0.6 ? 1 : 0) : reach(t) > 0.001 ? 1 : 0), grip: (t: number) => (gripping(t) ? 1 : 0), handDark: (t: number) => (gripping(t) ? 0 : 0.45), hand: (t: number) => (gripping(t) ? hand(t) : tip(t)),
            shut: (t: number) => part(t, shutAt + 0.5, shutAt + 1.2) * (1 - part(t, two - 0.8, two - 0.3)),
            handLo: (t: number) => { const p = gripping(t) ? hand(t) : tip(t); return gripping(t) ? [p[0] - 0.03, p[1] - 0.24, p[2] - 0.34] : [p[0] - 0.10, p[1] - 0.46, p[2] - 0.50] }, handHi: (t: number) => { const p = gripping(t) ? hand(t) : tip(t); return gripping(t) ? [p[0] + 0.50, p[1] + 0.06, p[2] + 0.10] : [p[0] + 0.34, p[1] + 0.03, p[2] + 0.06] },
        },
        camera: (t) => ({ eye: [aside(t), -0.42, EYE], target: [lerp(2, 0, part(t, looked, looked + 1.5)) + aside(t) * 2 + 4 * part(t, two, two + 1.5), 420, EYE], lens: 2400, focus: t < two ? lerp(1.2, 0.75, part(t, b0!.start + 1.2, b0!.start + 2.6)) : lerp(0.75, 1.6, part(t, two, two + 1)), aperture: 0.003 }),
    }), 0, really)
    // What is: from the water, beside the near one. The other one is where it says that it is.
    const near: Lamp[] = [{ x: -11, y: 421, on: 9 }, { x: 2.55, y: 92, on: 1.6, hull: 2.62 }]
    cut(s, bay('is', {
        lamps: () => near, lampLight: 1, lampSize: 0.05, gateLight: 1.6, exposure: 1.5, samples: 20,
        set: { moonlit: 1, front: 5000, hills: 1, sheen: 0.6, moonRoad: 0.03, pen: 1, penLight: 2.0, dusk: 0.05, lampPower: 1.5, lampWood: 0.05, gatePower: 170 },
        camera: (t) => ({ eye: [lerp(6.4, 4.7, part(t, really, hundred)), lerp(80.5, 82.5, part(t, really, hundred)), 1.62], target: [-12, 420, lerp(-18, -22, part(t, really, hundred))], lens: 1330, focus: 10, aperture: 0.004 }),
    }), really, hundred)
    const more = c.cue('seven in ten').start - 0.5, first = c.cue('almost half').start, then = c.cue('seven in ten').start
    // A hundred wrong answers, from the boards before the window.
    cut(s, bay('hundred', {
        lamps: (t) => wrong.map((_, i) => { const [x, y] = place(i, smoothstep(clamp((t - more - 0.018 * Math.max(i - before, 0)) / 0.7))); return { x, y, bare: true, on: (y / 150) * part(t, hundred + 0.2 + 0.006 * i, hundred + 0.3 + 0.006 * i) } }),
        lampLight: 6, lampSize: 0.10, gateLight: 4, gateSize: 0.18, exposure: 1.7, set: { dusk: 0.60, rough: 0.46, lampPower: 3, lampWood: 0.0005, gatePower: 200, hutPower: 2.2 },
        camera: (t) => ({ eye: [0, 0.8, EYE], target: [0, 420, EYE], lens: lerp(2050, 2260, part(t, hundred, you)), focus: 60, aperture: 0.004 }),
    }), hundred, you)
    const number = (k: number) => text(`${k}%`, { font: FONT.power, size: 120, color: '#ffd9ac' }), figures = [number(before), number(after)]
    s.add(dynamic((t) => {
        if (t < first || t > you) return []
        const k = t < then ? 0 : 1, since = k ? then : first
        return [figures[k]!.clone().at(0, -160).scale(1 + 0.12 * blow(t, since, 0.4)).opacity(part(t, since, since + 0.15))]
    }))
    s.at(you, () => c.mark('pane'))
    // From outside, through the rain: you, and in the glass the hundred lamps, at the height of your eyes.
    cut(s, bay('you', {
        room: true, exposure: 1.4, samples: 24, ...GLASS, points: mirrored(wrong.map((_, i) => place(i, 1)), 2.6, 0.12),
        set: { ...GLASS.set, people: 1, sitter: [0.07, 0.04, 2.0] as Vec3 },
        camera: (t) => ({ eye: [lerp(0.46, 0.24, part(t, you, c.end)), lerp(2.30, 1.75, part(t, you, c.end)), 1.99], target: [0.03, 0, 2.0], lens: 1900, focus: lerp(1.66, 1.10, part(t, you, c.end)), aperture: 0.010 }),
    }), you)
}
