import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { field } from '../lib/field'
import { FROM, W, fly, shots } from '../lib/shot'
import { STILL, floatsAt, mix, pattern, soft, steps } from '../lib/world'

// Float 572 stands in row 14, place 12. Its corner of the net puts it here.
const NET: [number, number] = [-6.25, -0.2], HERO: Vec3 = [-6.25 + 6.25, -0.2 + 7.25, 0]
/** A drop that falls and meets the water at `at`. */
const fall = (t: number, at: number, x: number, y: number, r = 0.02): [number, number, number, number] => { const u = at - t; return u > 0 && u < 0.9 ? [x, y, 0.5 * 9.8 * (0.9 * 0.9 - (0.9 - u) * (0.9 - u)) * 0.55, r] : [x, y, -9, 0] }
export const water: SceneFunction = (s, c) => {
    const from = FROM('water'), head = W('water', 0, 'The', 1) - 0.15, where = W('water', 1, 'So') - 0.2, word = W('water', 1, 'word') + 0.05, watch = W('water', 2, 'Watch') - 0.2
    const down = W('water', 2, 'Down'), too = W('water', 2, 'Down', 1), code = W('water', 2, 'line') + 0.1, up = W('water', 2, 'up'), more = W('water', 3, 'There') - 0.2
    const A = pattern('bridge'), P = pattern('tree'), Q = pattern('bird'), sum = (...l: Float32Array[]) => A.map((_, i) => Math.max(-1, Math.min(1, 0.80 * l.reduce((a, b) => a + b[i]!, 0))))
    const each = W('water', 3, 'each'), every = W('water', 3, 'many'), waves = W('water', 3, 'waves')
    const adds: [number, Float32Array][] = [[from, STILL], [each, sum(A)], [every, sum(A, P)], [waves, sum(A, P, Q)], [waves + 0.55, sum(A, P, Q, pattern('rain'))]]
    // She walks out from the sand, and then on between the floats, which rock where her boots have been.
    const STEP = 4.6, walk = (t: number) => ({ at: [-0.30 + 0.07 * (t - from), 2.35 + 0.72 * (t - from), -0.018] as Vec3, yaw: -0.08, walk: (t - from) * STEP, stride: 0.9, nod: 0.06 + 0.04 * Math.sin(t * 0.7), look: 0.25 * Math.sin(t * 0.55) })
    const on = (t: number) => { const u = t - head, stop = soft(where - 1.6, where - 0.3, t); return { at: [0.25, 3.35 + 0.50 * (u - 0.65 * stop * Math.max(0, t - where + 1.6)), -0.03] as Vec3, yaw: 0.02, walk: u * 3.9 * (1 - 0.0 * stop), stride: 0.66 * (1 - stop), nod: 0.10 + 0.22 * stop, look: 0.35 * Math.sin(u * 1.1) * (1 - stop) } }
    const AISLE: [number, number] = [-9.75, 1.6], rock = (t: number) => { const out = new Float32Array(2560), [x, y] = on(t).at; for (let i = 0; i < 2560; i++) { const dx = AISLE[0] + (i % 40 + 0.5) * 0.5 - x, dy = AISLE[1] + (Math.floor(i / 40) + 0.5) * 0.5 - y, d = Math.hypot(dx, dy); if (d < 5) out[i] = 0.34 * Math.sin(d * 5.2 - t * 7.8) * Math.exp(-0.75 * d) * (dy < 0.3 ? 1 : 0.5) } return out }
    const wake = (f: (t: number) => { at: Vec3; walk: number }, rate: number, size: number) => (t: number) => { const w = f(t).walk, n = Math.floor(w / Math.PI); return [0, 1, 2, 3].map((k) => { const at = t - (w - (n - k) * Math.PI) / rate, p = f(at).at; return [p[0] + ((n - k) % 2 ? 0.08 : -0.08), p[1] + 0.26, t - at, n - k >= 0 && at > 0 ? size : 0] as [number, number, number, number] }) }
    shots(s, c, [
        // A tidal flat at seven in the morning. Somebody walks out into the fog.
        [from, () => field('water-1', {
            camera: fly([[from, { eye: [0.30, -1.15, 0.40], target: [0.0, 8, 1.02], lens: 1620, focus: 3.6, aperture: 0.005 }], [head, { eye: [0.16, 0.95, 0.44], target: [0.0, 10, 1.12], lens: 1620, focus: 5.2, aperture: 0.005 }]], 0.003),
            bare: true, empty: true, shore: 1.5, thick: 0.62, figure: walk, samples: 20, ripples: wake(walk, STEP, 0.34),
        })],
        // Nobody understands it. She goes on, between the floats.
        [head, () => field('water-2', {
            camera: fly([[head, { eye: [-0.62, 0.72, 0.86], target: [0.40, 7, 0.98], lens: 1580, focus: 2.8, aperture: 0.005 }], [where, { eye: [-0.10, 2.75, 1.02], target: [0.34, 9, 0.94], lens: 1580, focus: 2.9, aperture: 0.005 }]], 0.003),
            bare: true, thick: 0.75, net: AISLE, figure: on, floats: rock, samples: 20, ripples: wake(on, 3.9, 0.22),
        })],
        // What it holds at one word: all floats take their heights at once.
        [where, () => field('water-3', {
            camera: fly([[where, { eye: [0.25, -0.1, 0.36], target: [0.25, 8, 0.10], lens: 1500, focus: 3.0, aperture: 0.004 }], [watch, { eye: [0.22, 0.55, 0.40], target: [0.22, 8, 0.12], lens: 1500, focus: 2.6, aperture: 0.004 }]], 0.002),
            bare: true, thick: 0.75, net: [-10, 1.2], floats: steps([[0, STILL], [word, floatsAt('bridge')]]), drops: (t) => [fall(t, word, 0.22, 3.0, 0.026)], ripples: (t) => [[0.22, 3.0, t - word, t >= word ? 0.6 : 0]],
        })],
        // The best of all floats for the bridge.
        [watch, () => field('water-4', {
            camera: fly([[watch, { eye: [HERO[0] + 0.06, HERO[1] - 0.43, 0.075], target: [HERO[0] + 0.02, HERO[1], 0.016], lens: 1500, focus: 0.43, aperture: 0.0030 }], [more, { eye: [HERO[0] - 0.02, HERO[1] - 0.38, 0.068], target: [HERO[0] + 0.02, HERO[1], 0.014], lens: 1500, focus: 0.38, aperture: 0.0030 }]], 0.0012),
            bare: true, thick: 1.15, net: NET, samples: 24, mirror: 0.12,
            floats: steps([[0, STILL], [down, floatsAt('bridge')], [down + 1.25, STILL], [too, floatsAt('market')], [code - 0.55, STILL], [code, floatsAt('code')], [code + 1.0, STILL], [up, floatsAt('fog')]], 0.20),
            drops: (t) => [down, too, code, up].map((k, i) => fall(t, k, HERO[0] + [0.16, -0.13, 0.12, -0.10][i]!, HERO[1] + [0.10, 0.06, -0.02, 0.12][i]!, 0.010)),
            ripples: (t) => [down, too, code, up].map((k, i) => [HERO[0] + [0.16, -0.13, 0.12, -0.10][i]!, HERO[1] + [0.10, 0.06, -0.02, 0.12][i]!, t - k, t >= k ? 0.30 : 0] as [number, number, number, number]),
        })],
        // Waves add up.
        [more, () => field('water-5', {
            camera: fly([[more, { eye: [-1.2, -0.3, 0.40], target: [0.4, 6.5, 0.12], lens: 1500, focus: 3, aperture: 0.004 }], [FROM('wires'), { eye: [-0.6, 0.2, 0.50], target: [0.7, 6.8, 0.15], lens: 1500, focus: 3, aperture: 0.004 }]], 0.003),
            bare: true, thick: 0.7, net: [-10, 0.4], floats: steps(adds, 0.28),
            drops: (t) => [each, every, waves, waves + 0.55].map((k, i) => fall(t, k, [0.2, 1.6, -0.6, 0.9][i]!, [3.4, 4.4, 4.0, 2.9][i]!, 0.026)), ripples: (t) => [each, every, waves, waves + 0.55].map((k, i) => [[0.2, 1.6, -0.6, 0.9][i]!, [3.4, 4.4, 4.0, 2.9][i]!, t - k, t >= k ? 0.5 : 0] as [number, number, number, number]),
        })],
    ])
    void mix
    for (let k = 0; from + k * Math.PI / STEP < head - 0.1; k++) s.at(from + 0.06 + k * Math.PI / STEP, () => c.mark('step'))
    for (let k = 0; head + k * Math.PI / 3.9 < where - 1.2; k++) s.at(head + 0.06 + k * Math.PI / 3.9, () => c.mark('step'))
    for (const k of [word, each, every, waves, waves + 0.55]) s.at(k, () => c.mark('drop-big'))
    for (const k of [word, each, every, waves, waves + 0.55]) s.at(k + 0.03, () => c.mark('knocks'))
    for (const k of [down, too, code, up]) s.at(k, () => c.mark('drop'))
    for (const k of [down, too, code, up]) s.at(k + 0.03, () => c.mark('cork'))
}
