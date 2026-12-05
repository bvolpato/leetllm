// One light comes home to the dot, and then it looks at you.
import { fadeOut, type SceneFunction } from 'vizmatic/stage'
import { C, heart, type Vec, type Vec3 } from '../../../kit'
import { SHUTTER, addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { VALUE } from '../lib/model'
import { addFly, nightNode, unspot } from '../lib/night'
import { clamp, hash, lerp, smooth } from '../lib/noise'
import { flicker, part, way } from '../lib/rig'
import { IT } from '../lib/stones'

const F = flies(1500)
/** The seconds of the end card of the kit. */
const END_CARD = 3
const HOT = [1, 0.9, 0.7] as const

export const end: SceneFunction = (s, c, film) => {
    const T = { word: c.beats[0]!.start, nothing: c.cue('nothing').start, becomes: c.cue('It becomes').start, attention: c.cue('attention').start, you: c.beats[1]!.start, do: c.cue('do you').start }
    const cam = way([{ t: c.start - 0.5, eye: [-2.6, -8.6, 2.6], target: [0.4, 1.4, 1.9], lens: 1300 }, { t: T.becomes, eye: [-0.2, -4.8, 1.3], target: [0.0, 0.2, 1.2], lens: 1420 }, { t: T.attention + 0.5, eye: [0.1, -4.7, 1.05], target: [0.0, 0, 1.5], lens: 1400 }, { t: T.you + 0.3, eye: [0.14, -5.1, 0.86], target: [0.02, 0, 2.15], lens: 1340 }, { t: film.end, eye: [0.12, -5.0, 0.86], target: [0.02, 0, 2.2], lens: 1340 }])
    const D = dot(0.06), from: Vec3 = [2.6, -1.5, 5.4], a: Vec3 = [3.2, -4.2, 3.2], b: Vec3 = [-1.6, -2.6, 2.2], t0 = c.start - 0.9, t1 = T.becomes + 0.1
    // The line in the sky, and the place of its full stop.
    const line = heart('So do you', -18, -268, 210, C.ink), box = line.bounds()!, STOP: Vec = [box.x + box.width + 30, -268 + 68]
    const go = T.do - 0.15, land = c.beats[1]!.end - 0.05
    const place = (t: number): Vec3 => {
        const u0 = clamp((t - t0) / (t1 - t0)), u = u0 * u0 * (3 - 2 * u0), v = 1 - u, p = [0, 1, 2].map((k) => v * v * v * from[k]! + 3 * v * v * u * a[k]! + 3 * v * u * u * b[k]! + u * u * u * D[k]!)
        if (t <= go) return p as unknown as Vec3
        // At last it comes out of the stone, and it is the full stop of the line.
        const e = smooth((t - go) / (land - go)), w = 1 - e, end = unspot(cam(t), STOP[0], STOP[1], 3.2), m: Vec3 = [D[0] + 0.9, D[1] - 1.1, D[2] - 0.1]
        return [0, 1, 2].map((k) => w * w * p[k]! + 2 * w * e * m[k as 0]! + e * e * end[k as 0]!) as unknown as Vec3
    }
    const node = nightNode((t) => {
        if (t < c.start - 0.7) return null
        const glow = glows(), home = smooth((t - t1 + 0.1) / 0.5), out = smooth((t - go) / 0.4), p = place(t), fl = flicker(t)
        for (let k = 0; k < 13; k++) setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
        // The two gates light the empty word, gold from one side and azure from the other.
        const fill = part(t, T.becomes, T.attention + 0.3)
        for (const k of [0, 1]) addGlow(glow, k, VALUE[k]!, (0.22 + 0.9 * fill))
        for (const k of [5, 6]) addGlow(glow, k, VALUE[k]!, (0.22 + 0.9 * fill))
        setGlow(glow, IT, VALUE[1]!, 1.7 * fill + 0.003)
        const half = [VALUE[6]![0] * (1.9 * fill + 0.003), VALUE[6]![1] * (1.9 * fill + 0.003), VALUE[6]![2] * (1.9 * fill + 0.003)] as const
        const lights = glowLights(glow, 0.42)
        lights.push(light(home > 0.5 && out < 0.2 ? dot(0.24) : p, HOT, (0.2 + 0.5 * (1 - home) - 0.12 * fill * home) * fl, false, 1.2))
        lights.push(light([-2.5, -1.5, 1.3], [1, 0.4, 0.08], 0.7 * fill, false, 0.4), light([2.5, -1.5, 1.3], [0.06, 0.42, 1], 0.7 * fill, false, 0.5))
        F.count = 0
        const big = 1 + 0.1 * out
        if (home < 0.9 || out > 0.02) {
            addFly(F, p, place(t - SHUTTER), 9 * HOT[0], 9 * HOT[1], 9 * HOT[2], 0.026 * big)
            for (let k = 1; k < 160; k++) {
                const age = k * 0.007, q = place(t - age), q0 = place(t - age - 0.0075), g = Math.pow(1 - k / 160, 2.4) * 0.8
                if (Math.hypot(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]) < 0.004) continue
                addFly(F, q, q0, HOT[0] * g, HOT[1] * g, HOT[2] * g, -0.02)
                if (k % 7 === 0) { const h = hash(Math.floor((t - age) * 60) * 1.7), e: Vec3 = [q[0] + (h - 0.5) * 0.3 * age, q[1] + (hash(h * 99) - 0.5) * 0.3 * age, q[2] - age * age * 0.5]; addFly(F, e, e, HOT[0] * g * 2, HOT[1] * g * 2, HOT[2] * g * 2, 0.011) }
            }
        }
        return { cam: cam(t), time: t, glow, cuts: cuts(1), lights, flies: F, exposure: 1.06, eye: eyeOf(HOT, 2.1 * home * (1 - 0.98 * out) * fl + 0.04), half, focus: t > T.becomes - 1 ? { at: 4.4, open: 0.3 } : null, moon: lerp(1, 0.6, part(t, T.attention, T.you)) }
    })
    c.take([node])
    c.showWords(line)
    // The line leaves before the end card comes.
    s.at(film.end - END_CARD - 0.35, () => s.play(fadeOut(line, { duration: 0.3 })))
}
