// Twelve stones in the dark. The first try: the same for everyone. What comes home is mud.
import type { SceneFunction } from 'vizmatic/stage'
import { C, power } from '../../../kit'
import { addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { TIRED, VALUE, hundred, mixture } from '../lib/model'
import { nightNode } from '../lib/night'
import { hash } from '../lib/noise'
import { cutTo, flicker, part, pulse, span, way } from '../lib/rig'
import { arrived, drawTrips, homeShare, plan, shares } from '../lib/show'
import { IT, WORDS } from '../lib/stones'

const F = flies(1200)
const WHITE = [1, 0.9, 0.72] as const

export const stones: SceneFunction = (s, c) => {
    const T = { twelve: c.cue('Twelve stones').start, each: c.cue('Each one').start, name: c.cue('its own name').start, nothing: c.cue('nothing else').start, empty: c.beats[1]!.start, looks: c.cue('looks at').start, hundred: c.cue('a hundred lights').start, send: c.cue('send').start, fair: c.cue('be fair').start, eight: c.cue('Eight').start, home: c.cue('come home').start, mud: c.cue('is mud').start, last: c.beats[4]!.start, noone: c.cue('no one').start }
    // Eight for each of the twelve stones around it. Four of the hundred have nobody to go to.
    const even = WORDS.map((_, k) => (k === IT ? 0 : 8)), list = [...shares(even), IT, IT, IT, IT]
    const trips = plan(list, (i) => T.eight - 0.35 + hash(i * 3.3) * 0.55, 1.5, (i) => T.home - 0.1 + hash(i * 4.1) * 0.9, 1.7)
    const others = trips, mud = mixture(TIRED, hundred(even).map((n) => n / 100))
    const air = way([{ t: c.start - 0.5, eye: [-9.6, -13.6, 9.6], target: [0.4, 0.2, 0.4], lens: 1460 }, { t: T.twelve, eye: [-7.2, -13.8, 6.6], target: [0.4, 0.7, 0.9], lens: 1460 }, { t: T.nothing, eye: [-4.2, -12.0, 3.6], target: [0.3, 1.0, 1.2], lens: 1440 }, { t: T.empty + 1.5, eye: [-1.6, -7.4, 2.0], target: [0, 0.2, 1.0], lens: 1480 }, { t: T.looks + 0.2, eye: [0.35, -4.9, 1.25], target: [0.02, 0, 1.08], lens: 1480 }, { t: T.send + 0.3, eye: [0.5, -5.3, 1.6], target: [0.2, 0, 1.2], lens: 1440 }, { t: T.fair, eye: [0.2, -10.5, 9.0], target: [0.1, 0.2, 0.4], lens: 1300 }, { t: T.eight + 0.5, eye: [0, -11.2, 15.5], target: [0.2, -0.7, 0], lens: 1290 }, { t: T.home + 1.0, eye: [0, -10.4, 14.0], target: [0.2, -0.7, 0], lens: 1290 }])
    const close = way([{ t: c.cue('And a little of everything').start - 0.1, eye: [-0.95, -3.5, 1.5], target: [0.02, 0, 1.0], lens: 1560 }, { t: T.mud + 0.2, eye: [-0.45, -2.9, 1.2], target: [0.0, 0, 0.98], lens: 1580 }, { t: c.end + 0.6, eye: [0.25, -2.75, 0.95], target: [0.0, 0, 0.88], lens: 1560 }])
    const cutAt = c.cue('And a little of everything').start - 0.1, cam = cutTo([0, air], [cutAt, close])
    const out = (t: number) => part(t, T.hundred, T.hundred + 1.0), stop = (c.next ?? c.end) + 0.2
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const glow = glows(), come = homeShare(others, t), die = part(t, T.noone - 0.1, T.noone + 0.7)
        for (let k = 0; k < 13; k++) {
            setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
            if (k === IT) continue
            const order = k < IT ? k : k - 1, at = c.start + 0.15 + order * 0.2, name = part(t, at, at + 0.4) * (1 - part(t, T.nothing, T.nothing + 0.9))
            addGlow(glow, k, VALUE[k]!, 0.75 * name + 1.0 * pulse(t, at, 0.1, 0.4) + 0.9 * pulse(t, T.name - 0.1 + order * 0.04, 0.12, 0.35) + 1.6 * arrived(trips, t, k))
        }
        // Mud: the mean of all of them.
        const bright = come * (1 - 0.93 * die) * (0.85 + 0.15 * flicker(t, 2)) + 0.5 * pulse(t, T.mud, 0.1, 0.5)
        addGlow(glow, IT, mud, 0.1 * bright * (1 - part(t, cutAt - 0.1, cutAt)))
        const lights = glowLights(glow, 0.42), open = part(t, T.looks - 0.1, T.looks + 0.5), spill = out(t) * (1 - part(t, T.eight - 0.3, T.eight + 0.6)), eye = open * (1 - 0.75 * part(t, T.eight, T.eight + 0.8)) * (1 - 0.9 * part(t, cutAt - 0.1, cutAt))
        lights.push(light(dot(0.22), WHITE, 0.26 * eye, false, 1.6))
        if (spill > 0.01) lights.push(light([0.2, -1.2, 1.4], WHITE, 1.1 * spill, true, 1))
        // The light on the stone of mud is flat and gray, it dies a little, and nothing answers it.
        if (t > cutAt) { const sick = 1 - 0.45 * part(t, T.mud, T.last) - 0.3 * pulse(t, T.mud + 0.9, 0.05, 0.2) - 0.3 * pulse(t, T.last + 0.7, 0.05, 0.25); lights.push(light([-1.7, -2.6, 2.3], [0.8, 0.84, 0.82], 1.5 * sick * (1 - 0.4 * die), false, 0.1), light([1.6, -2.2, 0.8], [0.7, 0.6, 0.45], 0.4 * sick, false, 0.1)) }
        // A little cold light from the front, so that the empty stone is there.
        lights.push(light([-2.4, -3.4, 2.6], [0.55, 0.7, 1], 1.1 * part(t, T.nothing, T.empty + 0.6) * (1 - part(t, T.looks, T.looks + 0.8)), false, 0.1))
        F.count = 0
        if (t > T.hundred - 0.1) drawTrips(F, trips, t, 3.6, out, 0.02)
        return { cam: cam(t), time: t, glow, cuts: cuts(0), lights, flies: F, exposure: t < cutAt ? 2.0 - 0.4 * part(t, T.looks - 0.3, T.looks + 0.4) + 0.4 * part(t, T.send, T.fair) : 1.55, mud: t > cutAt - 0.1 ? { on: part(t, T.mud - 0.9, T.mud + 0.15), run: 0.62 * part(t, T.mud - 0.1, c.end + 1.2) + 0.12 * part(t, T.mud - 0.1, T.mud + 0.6), churn: (1 - part(t, T.mud - 0.3, T.mud + 0.5)) * part(t, cutAt - 0.2, cutAt + 0.1) } : null, eye: eyeOf(WHITE, 2.0 * eye * (1 - come)), mist: t < T.empty ? 0.8 : 1, moon: 1 - 0.35 * span(t, T.twelve + 0.9, T.nothing + 0.6, 0.9), focus: t > T.empty + 1 && t < T.fair - 0.6 ? { at: 4.4, open: 0.5 } : t > cutAt ? { at: 2.1, open: 0.5 } : null }
    })
    c.take([node])
    c.keep([node])
    const number = power('100', 560, -210, 230, C.ink)
    c.show('a hundred lights', number)
    c.hide('First try', number)
}
