// Sixty lights are a test of sixty words. Twenty-five of them go out.
import type { SceneFunction } from 'vizmatic/stage'
import { assertEqual } from 'vizmatic/stage'
import { C, caps, label, power, type Vec3 } from '../../../kit'
import { SHUTTER, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { VALUE } from '../lib/model'
import { addFly, nightNode } from '../lib/night'
import { clamp, hash, lerp, smooth } from '../lib/noise'
import { mix3, part, way } from '../lib/rig'
import { IT, LAST } from '../lib/stones'

const F = flies(1500)
const SIXTY = 60, RIGHT = 35
assertEqual(Math.round(RIGHT / SIXTY * 100), 58, 'the part of the sixty that was right')
// The order in which they fail is a scatter that is the same on each run.
const order = Array.from({ length: SIXTY }, (_, i) => i).sort((a, b) => hash(a * 7.7 + 3) - hash(b * 7.7 + 3))
const fails = new Map(order.slice(0, SIXTY - RIGHT).map((i, n) => [i, n]))

export const stakes: SceneFunction = (s, c) => {
    const T = { machine: c.cue('A machine').start, year: c.cue('In twenty sixteen').start, sixty: c.cue('sixty words').start, score: c.cue('fifty-eight percent').start, guess: c.cue('Guessing').start, how: c.beats[2]!.start, look: c.cue('look').start }
    const cam = way([
        { t: c.start - 0.5, eye: [1.2, -4.2, 1.2], target: [0.7, 1.6, 1.7], lens: 1330 },
        { t: T.machine, eye: [1.0, -6.0, 1.45], target: [0.6, 2.2, 2.0], lens: 1330 },
        { t: T.year, eye: [0.2, -12.2, 2.2], target: [0, 4, 5.2], lens: 1260 },
        { t: T.guess, eye: [-0.2, -13.0, 2.5], target: [0, 4, 5.6], lens: 1260 },
        { t: T.how + 0.2, eye: [0, -11.6, 2.2], target: [0, 3, 3.9], lens: 1290 },
        { t: c.end + 0.8, eye: [0.2, -5.4, 1.45], target: [-0.05, 0, 1.3], lens: 1500 },
    ])
    const slot = (i: number, t: number): Vec3 => { const col = i % 10, row = Math.floor(i / 10); return [-10.4 + col * 1.1 + (hash(i) - 0.5) * 0.28 + Math.sin(t * 0.8 + i) * 0.05, 3 + (hash(i + 50) - 0.5) * 1.4, 3.9 + row * 1.12 + (hash(i + 90) - 0.5) * 0.28 + Math.sin(t * 1.1 + i * 1.7) * 0.06] }
    const D = dot(0.08)
    const where = (i: number, t: number): { p: Vec3; on: number; red: number } => {
        const rise = T.year + 0.3 + hash(i + 11) * 2.7, u = smooth((t - rise) / 1.7), from: Vec3 = [(hash(i + 1) - 0.5) * 11, -2 + hash(i + 2) * 6, 0.15]
        let p = mix3(from, slot(i, t), u)
        p = [p[0] + Math.sin(u * 6 + i) * 0.5 * (1 - u), p[1], p[2] + 0.5 * Math.sin(u * Math.PI)]
        let on = smooth((t - rise) / 0.5), red = 0
        const n = fails.get(i)
        if (n !== undefined) {
            // A wrong answer: the light goes red, falls, and goes out in the grass.
            const at = T.score + 0.15 + n * 0.038, age = t - at
            if (age > 0) { red = smooth(age / 0.2); const fall = Math.max(0, age - 0.2); p = [p[0] + Math.sin(i * 3 + fall * 3) * 0.12 * fall, p[1], Math.max(0.05, p[2] - 3.2 * fall * fall)]; on *= clamp(1.15 - fall / 1.6) }
        } else {
            const go = T.how + 0.25 + hash(i + 21) * 0.5, v = smooth((t - go) / 1.5)
            if (v > 0) { const a: Vec3 = [p[0] * 0.4 - 2, -3 - hash(i) * 2, 4.5]; const w = 1 - v; p = [w * w * p[0] + 2 * w * v * a[0] + v * v * D[0], w * w * p[1] + 2 * w * v * a[1] + v * v * D[1], w * w * p[2] + 2 * w * v * a[2] + v * v * D[2]]; on *= 1 - smooth((v - 0.96) / 0.04) }
        }
        return { p, on, red }
    }
    const stop = (c.next ?? c.end) + 0.2
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const lights0: ReturnType<typeof light>[] = [], glow = glows(), dark = part(t, T.machine + 0.1, T.machine + 0.55), lit = 1 - dark
        for (let k = 0; k < 13; k++) setGlow(glow, k, [0.02, 0.024, 0.03])
        setGlow(glow, 5, VALUE[5]!, 2.1 * lit + 0.02); setGlow(glow, 6, VALUE[6]!, 2.1 * lit + 0.02)
        setGlow(glow, LAST, [0.6, 0.54, 0.42], lit + 0.03)
        setGlow(glow, IT, [0.02, 0.4, 0.95], lit + 0.003)
        if (lit > 0.01) lights0.push(light([2.2, -1.3, 1.5], VALUE[6]!, 0.75 * lit, false, 0.3))
        const lights = [...glowLights(glow, 0.42), ...lights0]
        F.count = 0
        let home = 0
        const mid = [0, 0, 0, 0]
        for (let i = 0; i < SIXTY; i++) {
            const a = where(i, t), b = where(i, t - SHUTTER)
            if (a.on < 0.01) { if (fails.get(i) === undefined && t > T.how + 1) home++; continue }
            const r = 1, g = lerp(0.86, 0.16, a.red), bl = lerp(0.6, 0.04, a.red), k = a.on * 6 * (0.85 + 0.15 * Math.sin(t * (2 + hash(i) * 3) + i))
            addFly(F, a.p, b.p, r * k, g * k, bl * k, 0.062)
            const w = a.on * (1 - a.red)
            mid[0]! += a.p[0] * w; mid[1]! += a.p[1] * w; mid[2]! += a.p[2] * w; mid[3]! += w
        }
        if (mid[3]! > 1) lights.push(light([mid[0]! / mid[3]!, mid[1]! / mid[3]!, mid[2]! / mid[3]!], [1, 0.9, 0.72], 0.42 * mid[3]! * (1 - 0.8 * part(t, T.how, T.how + 1.2)), false, 0.12))
        const inn = home / RIGHT
        if (inn > 0.01) lights.push(light(dot(0.22), [1, 0.9, 0.7], 0.26 * inn, false, 2))
        return { cam: cam(t), time: t, glow, cuts: cuts(1), lights, flies: F, exposure: lerp(1.25, 1.75, dark), eye: eyeOf([1, 0.9, 0.7], 2.0 * inn), moon: lerp(1, 0.55, part(t, T.machine + 0.1, T.machine + 0.9) * (1 - part(t, T.how, T.how + 1.6))) }
    })
    c.take([node])
    c.keep([node])
    const year = caps('2016', 520, -330, 52, C.muted), number = power('58%', 520, -150, 250, C.ink), guess = label('guessing: 44%', 520, 50, 60, C.muted)
    c.show('In twenty sixteen', year)
    c.show('fifty-eight percent', number)
    c.show('Guessing gets', guess)
    c.hide('So how', [year, number, guess])
}
