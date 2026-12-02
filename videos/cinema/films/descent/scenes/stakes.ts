// The mountain is real. Height is how wrong you are. Up here, the sky is apple.
import { fadeOut, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { air, blend } from '../lib/air'
import { ground } from '../lib/land'
import { Walker } from '../lib/hiker'
import { hand, person, play, plus, ramp, track, v3, type Shot } from '../lib/shot'
import { at, WALK_WAY } from '../lib/ways'
import type { Blade } from '../lib/night'
import { line, soft, word, WARM, COLD } from '../lib/words'
import { CRAG_AIR } from './hook'

/** The fog lies in the valleys, and the moon is on what stands over it. */
export const SEA = air({
    fog: 0.06, fogTop: 46, fogSoft: 9, fogNoise: 0.55, fogScale: 0.009, fogBump: 9, fogMoon: 0.07, fogColor: [0.004, 0.007, 0.014], haze: 0.00045, hazeHeight: 80,
    moonPower: 0.34, skyLight: [0.013, 0.021, 0.042], groundLight: [0.005, 0.007, 0.012], disc: 0.03, discPower: 2.2, stars: 0.9, exposure: 1.35, lampFog: 0.9, wind: [2.2, 0.8],
})

export const stakes: SceneFunction = (s, c) => {
    // All of this scene is on the ridge where the way down starts. The land there is the loss, and the model there says "apple".
    const first = at(WALK_WAY, 0.6), z = ground(first.x, first.y), yaw = 0.85, ridge = new Walker([{ x: first.x - 0.1, y: first.y - 0.14, t: -9, side: 0, yaw }, { x: first.x + 0.1, y: first.y + 0.1, t: -8, side: 1, yaw }, { x: first.x - 0.1, y: first.y - 0.14, t: -7, side: 0, yaw }])
    const where = c.cue('Where you stand').start, high = c.cue('How high').start, so = c.beats[2]!.start, under = c.beats[4]!.start
    const VALE = air({ fog: 0.03, fogTop: 9, fogSoft: 5, fogBump: 3, moonPower: 0.36 }, SEA), head: Vec3 = [first.x, first.y, z + 1.3]
    // Out of the fog: from the lamp to the ravine.
    const up = track([[c.start - 0.5, [first.x + 3.4, first.y - 5.2, z + 1.5]], [c.start + 1.3, [first.x + 12, first.y - 24, z + 10]], [where + 0.3, [72, -236, 94]]])
    const upTo = track([[c.start - 0.5, head], [c.start + 1.3, [first.x - 2, first.y + 6, z - 2]], [where + 0.3, [0, -72, 8]]])
    const down = at(WALK_WAY, 3.2), edge = new Walker([{ x: down.x - 0.06, y: down.y - 0.12, t: -9, side: 0, yaw: down.heading }, { x: down.x + 0.06, y: down.y + 0.12, t: -8, side: 1, yaw: down.heading }, { x: down.x - 0.06, y: down.y - 0.12, t: -7, side: 0, yaw: down.heading }])
    const off = (f: number, r: number, h: number): Vec3 => { const q = down.heading, x = down.x + Math.cos(q) * f + Math.sin(q) * r, y = down.y + Math.sin(q) * f - Math.cos(q) * r; return [x, y, ground(x, y) + h] }
    const shots: Shot[] = [
        { from: -1, frame: person({ act: (t) => ridge.act(t), air: (t) => blend(air({ fog: 0.07, fogTop: 400, fogNoise: 0.8 }, VALE), VALE, ramp(t, c.start + 0.2, c.start + 2)), power: 3, rocks: 12, camera: (t) => ({ eye: plus(up(t), hand(t, 0.03)), target: upTo(t), lens: 1200 }), flakes: 110, more: (t, a, lamp) => { const k = ramp(t, c.start + 1, where); return [...lamp, 0.45, 2.2 * k, 1.1 * k, 0.36 * k, 4] } }) },
        // Where you stand: two lines of light find the place.
        { from: where - 0.15, frame: person({ act: (t) => ridge.act(t, { lamp: [0.34, 0.46, 1.22], nod: 0.2 }), air: { ...SEA, fog: 0.028, moonPower: 0.24, fogMoon: 0.045 }, power: 1.4,
            blades: (t) => {
                const u = ramp(t, where - 0.1, where + 0.62), v = ramp(t, where + 0.35, where + 1.15), fr = [first.x, first.y] as const, far = (q: number) => 26 * (1 - q) + 0.0, out: Blade[] = [], C: Vec3 = [0.35, 0.85, 2.3]
                out.push({ from: [fr[0] - 26, fr[1] + far(u)], to: [fr[0] + 26, fr[1] + far(u)], width: 0.035, color: C }, { from: [fr[0] + far(v), fr[1] - 26], to: [fr[0] + far(v), fr[1] + 26], width: 0.035, color: C })
                return out
            },
            camera: (t) => { const u = ramp(t, where - 0.4, high + 0.2); return { eye: plus([first.x + 3.3 - 0.9 * u, first.y - 2.9 + 0.4 * u, z + 2.5 + 0.7 * u], hand(t, 0.012, 8)), target: [first.x - 0.2, first.y + 0.4, z + 0.35], lens: 1250, center: [0, 30] } }, flakes: 110 }) },
        // How high you stand: lines of equal height, from the bottom up to the hiker. Height is loss, so each line is one loss.
        { from: high - 0.12, frame: person({ act: (t) => ridge.act(t), air: VALE, power: 5, rocks: 8, camera: (t) => { const u = ramp(t, high - 0.2, so); return { eye: plus([-30 + 5 * u, -68 - 4 * u, 93 - 6 * u], hand(t, 0.06, 2)), target: [9, -121, 22], lens: 1010 + 40 * u, center: [0, 10] } }, flakes: 0,
            contours: (t) => ({ low: 0.4, high: 0.4 + (z - 0.4 + 0.2) * ramp(t, high - 0.1, high + 1.35), step: (z - 0.4) / 14, width: 0.09, power: 0.75, top: [0.3, 0.85, 2.6], bottom: [2.6, 1.45, 0.5], reach: 190 }), more: (t, a, lamp) => [...lamp, 0.5, 4.5, 2.3, 0.75, 4] }) },
        // The sky over the fog.
        { from: so - 0.15, frame: person({ act: (t) => ridge.act(t, { lamp: [0.27, 0.24, 0.98 + 0.04 * ramp(t, so, so + 1.5)], bendBack: -0.1 * ramp(t, so + 0.6, so + 2.4), nod: -0.35 * ramp(t, so + 0.6, so + 2.4) }), air: SEA, power: 1.6,
            camera: (t) => { const u = (t - so) / 6.6; return { eye: plus([first.x - 3.6 + 0.3 * u, first.y - 3.3 + 0.3 * u, z + 0.45], hand(t, 0.01, 4)), target: [first.x + 6, first.y + 7.4, z + 5.1 + 0.2 * u], lens: 1200, center: [120, 0] } }, flakes: 120 }) },
        // Down into it: the light ends after three metres.
        { from: under - 0.15, frame: person({ act: (t) => edge.act(t, { lamp: [0.36, 0.52, 1.2] }), air: { ...CRAG_AIR, fog: 0.26, lampFog: 0.2, moonPower: 0.1, fogMoon: 0.012, skyLight: [0.007, 0.011, 0.021] }, power: 1.5, rocks: 8,
            camera: (t) => { const u = ramp(t, under - 0.2, c.end + 0.6); return { eye: plus(v3(off(-3.0, 1.5, 2.0), off(-1.35, 0.95, 1.95), u), hand(t, 0.012, 6)), target: v3(off(3, -0.3, 0.6), off(5, -0.2, -0.6), u), lens: 1120, center: [0, 20] } }, flakes: 190 }) },
    ]
    play(s, c, shots)
    word(s, c, line('wrong', 470, -300, 150, COLD, 'left'), high + 1.0, so - 0.45)
    word(s, c, soft('right', 470, 300, 150, WARM, 'left'), high + 0.1, so - 0.45)
    const ask = line('The sky is', -860, -300, 150, undefined, 'left')
    c.showWords(ask, { beat: 2 })
    const said = soft('apple', -860, -130, 200, undefined, 'left')
    word(s, c, said, c.cue('Apple').start - 0.06, under - 0.45, 0.18)
    c.at(under - 0.45 - c.start, () => s.play(fadeOut(ask, { duration: 0.4 })))
}
