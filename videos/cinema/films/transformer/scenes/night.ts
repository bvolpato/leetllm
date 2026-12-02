import type { SceneFunction } from 'vizmatic/stage'
import { clamp, easeIn, easeOut, part } from '../../../kit'
import { outside } from '../lib/outside'
import { path } from '../lib/path'

const list = (f: (floor: number) => number) => Array.from({ length: 37 }, (_, i) => (i < 1 || i > 35 ? 0 : f(i)))
export const night: SceneFunction = (s, c) => {
    const goes = c.cue('Your text goes'), out = c.cue('One word comes'), dark = c.cue('Then dark'), joins = c.cue('The new word'), again = c.cue('it begins again'), people = c.cue('So people'), feet = c.cue('feet')
    // Three real rides, from data/loop.json: "A lighthouse shows ships the way" goes on with to, the, shore.
    // When the light starts at the foot, when the word is out, how long it stays, and which word it is.
    const rides = [[goes.start + 0.1, out.start + 0.15, dark.start - out.start - 0.05, 5], [joins.end + 0.15, again.start + 0.15, 0.75, 6], [again.start + 1.0, again.end + 0.30, 1.15, 7]] as const
    const foot = rides[2][1] + rides[2][2] + 0.12
    const ride = (t: number) => rides.filter(([a]) => t >= a).pop()
    const flash = (t: number) => Math.max(0, ...rides.map(([, b, l]) => (t < b ? 0 : t < b + l ? easeOut((t - b) / 0.06) * (1 + 0.4 * Math.exp(-(t - b) * 6)) : Math.max(0, 1 - (t - b - l) / 0.09))))
    const lit = (t: number) => list((f) => {
        const r = ride(t)
        if (!r || t > r[1] + r[2] + 0.1) return 0.10
        const at = clamp((t - r[0]) / (r[1] - r[0])) * 36
        return 0.10 + (f <= at ? 0.7 + 3.4 * Math.exp(-(at - f) / 3.0) : 0) * (1 - part(t, r[1] + r[2] - 0.05, r[1] + r[2]))
    })
    // The word falls out of the fog as a lamp, down beside the tower, and in at the bottom.
    const A = 0.80, from = [Math.cos(A) * 118, Math.sin(A) * 118, 91] as const
    const fall = (t: number): readonly [number, number, number, number] => {
        // First the six words of the text go in.
        const k = Math.floor((t - c.start - 0.15) / 0.40), v = (t - c.start - 0.15) / 0.40 - k
        if (k >= 0 && k < 6) return [8.2 + 26 * (1 - easeOut(v, 1.6)), -8 - 14 * (1 - v), 2 + 52 * (1 - easeIn(v, 1.5)), 1.3 * Math.min(1, v * 6)]
        for (const [i, [, b, l]] of rides.entries()) {
            const a = b + l, e = i === 0 ? joins.end + 0.1 : i === 1 ? rides[2]![0] : 1e9
            if (t >= a && t < e && i < 2) { const u = clamp((t - a) / (e - a)), k = easeOut(u * 1.15, 2.2), d = easeIn(u, 1.7); return [from[0] * (1 - k) + 8.2 * k, from[1] * (1 - k) - 7 * k, 91 * (1 - d) + 2 * d, 1.5 * Math.min(1, (t - a) / 0.15)] }
        }
        return [0, 0, 0, 0]
    }
    const cam = path([[c.start - 1, [26, -118, 26], [33, 0, 47], 1190], [people.start + 1.0, [28, -112, 28], [33, 0, 47.5], 1190]])
    const high = outside({ ...cam, tall: 39, far: 118, beam: () => A, on: flash, word: (t) => ride(t)?.[3] ?? 5, lit, lamp: fall, swell: () => 1.0, exposure: 1.3 })
    const low = path([[foot - 0.1, [17, -33, 3.2], [1, 0, 13], 1150], [c.end + 0.6, [15, -30, 3.0], [1, 0, 11], 1150]])
    const down = outside({
        ...low, tall: 26, beam: () => -0.85, tilt: (t) => -0.45 - 0.98 * part(t, foot + 0.05, feet.start + 0.45), word: () => 4, on: () => 1.1, swell: () => 0.8, lit: () => list(() => 0.10),
        spray: (t) => { const u = (t + 0.4) % 3.6; return [9, -13, 1 + 4 * easeOut(u / 0.9) - u, clamp(u / 0.2) * Math.exp(-u * 0.8) * 1.3] },
    })
    for (const [a, b, l] of rides) { s.at(a, () => c.mark('climb')); s.at(b, () => c.mark('flash')); s.at(b + l, () => c.mark('off')) }
    for (let k = 0; k < 6; k++) s.at(c.start + 0.5 + k * 0.40, () => c.mark('in'))
    s.at(joins.start + 0.1, () => c.mark('fall'))
    s.at(feet.start, () => c.mark('feet'))
    s.add(high)
    s.at(foot, () => { s.remove(high); s.add(down) })
}
