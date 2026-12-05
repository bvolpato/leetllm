// The poster: node ../../node_modules/vizmatic/dist/cli.js film poster.ts --out . --frame 0.5 --width 1920
import { film } from 'vizmatic/stage'
import { C, heart, type Vec3 } from '../../kit'
import { SHUTTER, addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from './lib/circle'
import { VALUE } from './lib/model'
import { addFly, nightNode, type Night } from './lib/night'
import { hash } from './lib/noise'
import { IT } from './lib/stones'
import { seat, trip, tripAt, looksOf } from './lib/swarm'
import { cutting } from './lib/circle'

const F = flies(4000)
export default film({ width: 1920, height: 1080, fps: 60, bloom: 0, bleed: true, background: '#000000' }, (s) => {
    s.add(nightNode((t): Night => {
        const glow = glows()
        for (let k = 0; k < 13; k++) setGlow(glow, k, [0.02, 0.024, 0.03])
        for (const k of [0, 1, 5, 6]) addGlow(glow, k, VALUE[k]!, 1.9)
        setGlow(glow, IT, VALUE[1]!, 1.9)
        const half = [VALUE[6]![0] * 2.1, VALUE[6]![1] * 2.1, VALUE[6]![2] * 2.1] as const, lights = glowLights(glow, 0.4)
        lights.push(light(dot(0.24), [1, 0.9, 0.7], 0.07), light([-2.5, -1.5, 1.3], [1, 0.4, 0.08], 0.5), light([2.5, -1.5, 1.3], [0.06, 0.42, 1], 0.5))
        F.count = 0
        addFly(F, dot(0.06), dot(0.06), 8, 7, 5, 0.05)
        const P = [0, 0, 0], Q = [0, 0, 0], cut = cutting().word
        for (let i = 0; i < 44; i++) {
            const k = [0, 1, 5, 6, 1, 6][i % 6]!, T = trip(dot(0.1), looksOf(IT) as Vec3, k, seat(k, cut[k]!, i * 5.7, 0.1), i + 0.5, -0.4 - hash(i * 3.1) * 0.8, 1.5 - hash(i * 1.7) * 0.6, 9, 10), v = VALUE[k]!
            for (let j = 0; j < 14; j++) { const a = t - j * 0.02; tripAt(T, a, P); tripAt(T, a - SHUTTER, Q); const g = j === 0 ? 2.2 : 1.2 * Math.pow(1 - j / 14, 1.6); addFly(F, P, Q, v[0]! * g + 0.4 * g * 0.5, v[1]! * g + 0.36 * g * 0.5, v[2]! * g + 0.28 * g * 0.5, j === 0 ? 0.026 : -0.02) }
        }
        return { cam: { eye: [0.1, -7.7, 1.3], target: [0.02, 1.0, 2.35], lens: 1250 }, time: 3, glow, cuts: cuts(0), lights, flies: F, exposure: 1.12, eye: eyeOf([1, 0.9, 0.7], 1.1), half, band: 1.4 }
    }))
    s.add(heart('Where does it look?', 0, -350, 168, C.ink))
    s.wait(1)
})
