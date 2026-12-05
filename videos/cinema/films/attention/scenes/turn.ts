// The blue runs out of "it" and the dot goes out. Then every word asks at once. And this is one circle of 144, and of 9,216.
import type { SceneFunction } from 'vizmatic/stage'
import { assertEqual } from 'vizmatic/stage'
import { C, power, type Vec3 } from '../../../kit'
import { C0, COLUMNS, REST, ROWS, SHUTTER, addGlow, cuts, cutting, dot, everyoneAt, eyeOf, farOf, flies, fullOf, glowLights, glows, light, placeOf, plain, plainFlies, setGlow } from '../lib/circle'
import { VALUE } from '../lib/model'
import { addFly, nightNode, type Light } from '../lib/night'
import { clamp, hash, lerp, smooth } from '../lib/noise'
import { part, pulse, way } from '../lib/rig'
import { IT, STONES, onFace } from '../lib/stones'

const F = flies(90000)
const WHITE = [1, 0.9, 0.72] as const

export const turn: SceneFunction = (s, c) => {
    assertEqual(plain().list.length, 144, 'the circles of the model')
    assertEqual(COLUMNS * ROWS, 9216, 'the circles of GPT-3')
    const T = { one: c.cue('one word').start, every: c.beats[1]!.start, asks: c.cue('Every word asks').start, answers: c.cue('Every word answers').start, all: c.cue('All of them').start, instant: c.cue('same instant').start, that: c.beats[2]!.start, circle: c.cue('one circle').start, machine: c.cue('This machine').start, forty: c.cue('a hundred and forty-four').start, each: c.cue('In each one').start, gpt: c.beats[3]!.start, nine: c.cue('nine thousand').start, type: c.cue('And every word you type').start, through: c.cue('through them all').start }
    const cam = way([
        // The scene before this one rests here too, so there is no cut.
        { t: c.start - 0.35, ...REST },
        { t: T.one + 1.2, eye: [0.17, -3.72, 1.17], target: [0.03, 0, 1.1], lens: 1480 },
        { t: T.every, eye: [0.1, -5.0, 1.35], target: [0.05, 1.0, 1.4], lens: 1330 },
        { t: T.all, eye: [-0.9, -8.2, 2.5], target: [0, 1.4, 1.6], lens: 1180 },
        { t: T.instant + 0.5, eye: [-2.2, -13.0, 6.4], target: [0, 0.6, 1.0], lens: 1260 },
        { t: T.circle, eye: [-3.4, -19.5, 10.5], target: [0.6, 12, 2.0], lens: 1360 },
        { t: T.forty, eye: [-6, -13, 13.5], target: [4, 47, 5.2], lens: 1340 },
        { t: T.each + 0.4, eye: [-3, 22, 13.5], target: [5, 82, 5.4], lens: 1320 },
        { t: T.gpt - 0.2, eye: [1, 55, 14.5], target: [3, 115, 6.6], lens: 1300 },
        { t: T.nine - 0.1, eye: [1, 60, 18], target: [1, 220, 7], lens: 1290 },
        { t: T.nine + 1.1, eye: [0, 30, 52], target: [0, 560, 34], lens: 1270 },
        { t: T.type, eye: [0, -20, 76], target: [0, 590, 62], lens: 1260 },
        { t: c.end + 1.5, eye: [0, -70, 90], target: [0, 620, 88], lens: 1250 },
    ])
    const start = (q: number) => (q === IT ? T.asks - 0.2 : lerp(T.asks + 0.1, T.all, hash(q * 3.7)))
    // The other circles light up from near to far.
    const near = (cc: number, r: number): number => { const [x, y] = placeOf(cc, r); return Math.hypot(x, y) }
    const stop = (c.next ?? c.end) + 0.2, cold = VALUE[6]!, carving = cutting().word[IT]!, D = dot(0.06), top = carving.dot![1], out1 = T.one + 1.6
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const view = cam(t), glow = glows(), up = view.eye[2], high = smooth((up - 6) / 30), far = t > T.instant - 0.2
        // The blue runs up into the dot, and the dot goes out.
        const run = clamp((t - T.one) / 1.35), drained = run * run * (3 - 2 * run), out = part(t, out1, out1 + 0.5), wick = 1 - 0.45 * pulse(t, out1 - 0.32, 0.05, 0.12), wake = part(t, T.asks - 0.25, T.asks + 0.15)
        for (let k = 0; k < 13; k++) {
            setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
            const on = part(t, start(k) - 0.1, start(k) + 0.4)
            if (k !== IT) addGlow(glow, k, VALUE[k]!, (k < 2 || k === 5 || k === 6 ? 1.5 : 1.15) * on + 1.9 * pulse(t, T.all, 0.06, 0.7))
            else if (on > 0) addGlow(glow, k, [0.16, 0.5, 1], 1.1 * on)
        }
        const burst = pulse(t, T.all, 0.06, 0.9), on = part(t, T.asks, T.all), lights: Light[] = []
        F.count = 0
        let eye = eyeOf(WHITE, (0.8 + 0.15 * on) * wake), drain: number | null = null
        if (t < T.asks - 0.3) {
            fullOf(glow, lights, cold, 1 - drained, cold, (0.16 - 0.1 * drained) * (1 - out) * wick)
            // The letters keep their light over the line that goes up.
            setGlow(glow, IT, cold, 1.5 * (1 - out))
            drain = run > 0 ? lerp(carving.box[1] - 0.2, top + 0.05, drained) : null
            eye = eyeOf(cold, (2.1 - 0.3 * drained) * (1 - out) * wick)
            for (let k = 0; k < 90; k++) {
                const at = T.one - 0.05 + hash(k * 3.7) * 1.0, where = (q: number): Vec3 => {
                    const e = carving.seats[Math.floor(hash(k * 5.3) * carving.seats.length)]!, u = clamp((q - at) / 0.6), v = u * u * (3 - 2 * u), p = onFace(IT, e[0], STONES[IT]!.face + e[1], 0.05), b = Math.sin(Math.PI * v) * 0.16 * (hash(k + 2) - 0.5)
                    return [p[0] + (D[0] - p[0]) * v + b, p[1] + (D[1] - p[1]) * v - 0.05 * Math.sin(Math.PI * v), p[2] + (D[2] - p[2]) * v]
                }
                if (t < at || t > at + 0.6) continue
                addFly(F, where(t), where(t - SHUTTER * 2), cold[0]! * 4, cold[1]! * 4, cold[2]! * 4, 0.011)
            }
        }
        lights.push(...glowLights(glow, 0.42))
        if (wake > 0) lights.push(light(dot(0.24), WHITE, (0.2 + 0.1 * on) * wake, false, 1.4))
        if (on > 0) lights.push(light([0, 0, 2.9], WHITE, 0.6 * on + 1.1 * burst, true, 0.7))
        everyoneAt(F, t, start, lerp(3.4, 2.0, high), 0.022, lerp(0.02, 0.03, high))
        const lit = (cc: number, r: number): number => {
            const d = near(cc, r), inside = r < 12 && cc >= C0 - 6 && cc < C0 + 6
            const at = inside ? T.that - 0.6 + d * 0.011 : T.nine - 0.3 + Math.max(0, d - 60) * 0.0006 + hash(cc * 3.1 + r * 7.7) * 0.25
            const wave = t > T.type ? 1.5 * Math.exp(-Math.pow((d - (t - T.type - 0.2) * 900) / 190, 2)) : 0
            return smooth((t - at) / 0.5) * (1 + 0.6 * pulse(t, at, 0.1, 0.5)) + wave * smooth((t - at) / 0.5)
        }
        if (far) plainFlies(F, t, view.eye, lit, lerp(3, 6.5, part(t, T.nine - 0.5, T.nine + 1)), t > T.nine - 0.6)
        const city = part(t, T.nine - 0.2, T.nine + 2.2), clear = smooth((up - 8) / 60), hush = out * (1 - part(t, T.asks, T.answers))
        return { cam: view, time: t, glow, cuts: cuts(1), lights, flies: F, far: far ? farOf(1, lit) : null, mist: lerp(1, 0.14, clear), city: 1.3 * city, exposure: lerp(1.2, 1.6, clear) + 0.45 * city, sky: lerp(1, 1.7, city), moon: lerp(1, 0.55, city) * (1 - 0.4 * hush), eye, drain, focus: t < T.all ? { at: Math.hypot(...view.eye) - 0.6, open: 0.3 * (1 - part(t, T.every - 1, T.every + 1)) } : null, band: lerp(1, 2.6, city) }
    })
    c.take([node])
    c.keep([node])
    const a = power('144', 0, -400, 190, C.ink), b = power('9,216', 0, -330, 240, C.ink)
    c.show('a hundred and forty-four', a)
    c.swap('nine thousand', a, b)
    c.hide('And every word you type', b)
}
