// The lights come home with the color of their stone, and all of it pours into the empty word.
import { assertEqual, type SceneFunction } from 'vizmatic/stage'
import { addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { TIRED, VALUE, mixture } from '../lib/model'
import { nightNode } from '../lib/night'
import { hash } from '../lib/noise'
import { cutTo, mix3, part, pulse, way } from '../lib/rig'
import { arrived, drawTrips, heaps, homeShare, plan, shares } from '../lib/show'
import { ANIMAL, END, IT, onFace } from '../lib/stones'

const F = flies(1200)

export const mix: SceneFunction = (s, c) => {
    const T = { home: c.cue('come home').start, each: c.cue('Each one').start, carries: c.cue('carries').start, pours: c.cue('All of it').start, into: c.cue('into').start, empty: c.cue('empty word').start, now: c.cue('And now').start, animal: c.cue('an animal').start }
    const cut = T.pours - 0.15
    // The hundred are at their stones when the scene starts. They leave one after another.
    const heap = heaps(TIRED.count), trips = plan(shares(TIRED.count), () => c.start - 8, 1, (i, k) => (k === END ? T.carries + 1.4 : T.home - 0.1) + hash(i * 4.1) * (k === END ? 2.0 : 4.6), 2.0, undefined, (i) => heap[i]!)
    const near = way([{ t: c.start - 0.5, eye: onFace(ANIMAL, 1.0, 1.05, 4.2), target: onFace(ANIMAL, -0.12, 1.06, 0), lens: 1520 }, { t: T.carries, eye: onFace(ANIMAL, 0.35, 1.15, 3.6), target: onFace(ANIMAL, -0.02, 1.08, 0), lens: 1520 }, { t: cut + 0.1, eye: onFace(ANIMAL, 0.2, 1.4, 4.4), target: onFace(ANIMAL, 0.15, 1.4, 0.4), lens: 1500 }])
    const it = way([{ t: cut, eye: [-1.7, -6.4, 2.1], target: [-0.3, 0.6, 1.5], lens: 1420 }, { t: T.empty + 0.6, eye: [-0.2, -4.9, 1.4], target: [-0.04, 0, 1.12], lens: 1460 }, { t: c.end + 0.9, eye: [0.55, -3.55, 1.12], target: [0.0, 0, 1.06], lens: 1520 }])
    const cam = cutTo([0, near], [cut, it]), total = VALUE[ANIMAL]!, got = mixture(TIRED), stop = (c.next ?? c.end) + 0.2
    // What comes home is most of all the animal: 67 of 100. So the stone has its gold.
    assertEqual(got[0] > 2.5 * got[2], true, 'what comes home is gold')
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const glow = glows(), come = homeShare(trips, t)
        for (let k = 0; k < 13; k++) {
            setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
            if (k !== IT) addGlow(glow, k, VALUE[k]!, Math.min(1.0, TIRED.weight[k]! * 3.2) + 0.3 * arrived(trips, t, k) * Math.min(1, TIRED.count[k]! / 20))
        }
        const beat = 1 + 0.35 * pulse(t, T.animal, 0.15, 0.7)
        addGlow(glow, IT, total, 1.5 * come * beat)
        const lights = glowLights(glow, 0.42), warm = mix3([1, 0.9, 0.72], total, come)
        lights.push(light(dot(0.24), warm, 0.2 - 0.06 * come, false, 1.5), light([-2.4, -1.5, 1.8], total, 1.35 * come * come, false, 0.4), light([1.2, -2.6, 1.7], total, 0.5 * come * come * part(t, T.now - 0.4, T.animal + 0.2), false, 0.3))
        { let n = 0; for (const x of trips) if (x.k < 2 && t < x.t2) n++; if (n > 0) { const p = onFace(ANIMAL, 0, 0.5, 1.1); lights.push(light(p, VALUE[ANIMAL]!, 0.02 * n, false, 0.5)) } }
        F.count = 0
        drawTrips(F, trips, t, t < cut ? 5.0 : 3.4, () => 0, t < cut ? 0.026 : 0.024)
        return { cam: cam(t), time: t, glow, cuts: cuts(0), lights, flies: F, exposure: 1.15, eye: eyeOf(warm, 0.9 + 0.3 * come), focus: t < cut ? { at: 3.2, open: 0.2 } : { at: 4.4, open: 0.4 } }
    })
    c.take([node])
    c.keep([node])
}
