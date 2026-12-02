import type { SceneFunction } from 'vizmatic/stage'
import { field } from '../lib/field'
import { near } from '../lib/near'
import { FROM, W, blow, fly, shots } from '../lib/shot'
import { felt, peg } from '../lib/things'
import { STILL, floatsAt, hash, loud, mix, only, pattern, ringsAt, soft, standsAt, steps } from '../lib/world'

export const wires: SceneFunction = (s, c) => {
    const from = FROM('wires'), so = W('wires', 0, 'So'), stretched = W('wires', 0, 'stretched'), names = W('wires', 0, 'No') - 0.2, two = W('wires', 0, 'Two'), few = W('wires', 0, 'let') - 0.1, now = W('wires', 1, 'Now') - 0.25, about = W('wires', 1, 'About') + 0.1
    const each = W('wires', 2, 'Each') - 0.2, call = W('wires', 2, 'They') - 0.1
    const A = pattern('bridge'), P = pattern('tree'), Q = pattern('bird'), R = pattern('rain'), mixed = A.map((v, i) => Math.max(-1, Math.min(1, 0.80 * (v + P[i]! + Q[i]! + R[i]!))))
    const clicks = [two, two + 0.42, two + 0.9, two + 1.35, two + 1.75], turned = (t: number) => 0.4 + clicks.reduce((a, k) => a + 0.85 * soft(k, k + 0.28, t), 0)
    const S = ringsAt(0, 9), cry = loud(0, 9).map(([place, row, hard], i) => [...standsAt(place, row), hard, 0.05 + 0.9 * hash(i * 1.7)] as [number, number, number, number])
    // Where a wire that rings stands near us, the water answers when the red has come down to it.
    const feet = cry.map(([x, y, , late]) => ({ x, y, at: late + 9 / 17, far: Math.hypot(x, y) })).filter((f) => f.y > 0.5).sort((p, q) => p.far - q.far).slice(0, 14)
    // Inside the rows: the nearest wire that rings stands at the right, some steps away.
    const NET: [number, number] = [-10.15, 2.35]
    shots(s, c, [
        // Wires come down out of the fog, between the floats, all around us.
        [from, () => field('wires-1', {
            camera: fly([[from, { eye: [-0.6, 0.2, 0.50], target: [0.7, 6.8, 0.15], lens: 1500, focus: 4.5, aperture: 0.003 }], [so, { eye: [-0.55, 0.3, 0.56], target: [0.75, 6.8, 0.45], lens: 1460, focus: 4.5, aperture: 0.003 }], [names, { eye: [-0.1, 0.6, 0.86], target: [0.5, 7.5, 1.22], lens: 1300, focus: 4.5, aperture: 0.003 }]], 0.003),
            thick: 0.5, exposure: 0.88, vignette: 0.28, net: [-10, 0.4], apart: 0.8, floats: mixed, strung: (t) => 0.16 * soft(from + 1.2, so + 0.2, t) + 0.81 * soft(so, stretched + 2.2, t), slack: (t) => 1 - 0.5 * soft(stretched + 1, names, t), dense: { cry: [[0, -99, 0, 0]], now: -9 },
            prick: (t) => 0.9 * soft(so + 1.2, so + 2.2, t) * (1 - soft(stretched + 2.2, names, t)),
        })],
        // Pegs turn by themselves.
        [names, () => near('wires-2', {
            camera: fly([[names, { eye: [-0.085, 6.715, 0.092], target: [0.010, 7, 0.082], lens: 1800, focus: 0.275, aperture: 0.0018 }], [few, { eye: [-0.062, 6.745, 0.092], target: [0.008, 7, 0.076], lens: 1850, focus: 0.240, aperture: 0.0018 }]], 0.0005),
            floats: mixed, noWire: true, net: [-10.22, 7.8], slack: (t) => 0.4 * (1 - soft(two, few, t)), parts: [peg({ turned, loose: (t) => Math.max(0, 1 - clicks.reduce((a, k) => a + 0.2 * soft(k, k + 0.2, t), 0)) + 0.15 * Math.max(...clicks.map((k) => blow(t, k, 0.12))) })],
        })],
        // They are tight, all of them. Then a word falls, and about seventy answer: red runs down, near and far, each to its ring in the water.
        [few, () => field('wires-3', {
            camera: fly([[few, { eye: [-0.25, -0.75, 0.92], target: [0.15, 8, 1.16], lens: 1330, focus: 4.2, aperture: 0.0022 }], [about, { eye: [0.02, -0.50, 0.95], target: [0.30, 8, 1.20], lens: 1330, focus: 4.2, aperture: 0.0022 }], [each, { eye: [0.12, -0.22, 0.98], target: [1.10, 8, 1.36], lens: 1330, focus: 4.2, aperture: 0.0022 }]], 0.002),
            thick: 0.46, exposure: 0.86, vignette: 0.30, net: NET, apart: 0.8, samples: 20, rings: S, floats: steps([[0, mixed], [about - 0.05, floatsAt('fog')]], 0.22), slack: (t) => 0.5 * (1 - soft(few + 0.1, few + 0.85, t)) + 0.12 * Math.sin(t * 30) * blow(t, few + 0.7, 0.22),
            dense: { cry, now: (t) => t - about, hushed: (t) => 1 - 0.18 * soft(about + 1.5, each, t) },
            drops: (t) => { const u = about - 0.12 - t; return [u > 0 && u < 0.8 ? [0.17, 2.1, 0.5 * 9.8 * (0.64 - (0.8 - u) * (0.8 - u)) * 0.6, 0.024] : [0, 0, -9, 0]] },
            ripples: (t) => [[0.17, 2.1, t - about + 0.12, t >= about - 0.12 ? 0.55 : 0] as [number, number, number, number], ...feet.map((f) => { const u = t - about - f.at; return [f.x, f.y, u % 0.85, u >= 0 ? 0.30 * Math.exp(-0.25 * u) : 0] as [number, number, number, number] })],
        })],
        // The felt lifts where the pull is strong enough.
        [each, () => near('wires-5', {
            camera: fly([[each, { eye: [0.075, 6.80, 0.118], target: [0.004, 7, 0.104], lens: 1850, focus: 0.215, aperture: 0.0018 }], [call, { eye: [0.045, 6.82, 0.112], target: [0.002, 7, 0.108], lens: 1850, focus: 0.186, aperture: 0.0018 }]], 0.0005),
            floats: steps([[0, STILL], [each + 1.2, A]], 0.3), net: [-10.22, 7.8], red: (t) => soft(each + 1.05, each + 1.2, t), front: (t) => mix(0.30, -0.06, soft(each + 1.0, each + 1.25, t)), swing: (t) => 0.0007 * soft(each + 1.1, each + 1.3, t), shiver: (t) => soft(each + 1.2, each + 1.4, t),
            parts: [felt({ at: 0.080, up: (t) => 0.026 * (1 - Math.exp(-Math.max(0, t - each - 1.05) / 0.07) * Math.cos(Math.max(0, t - each - 1.05) * 26)) })],
        })],
        // A wire, and the pattern that is its own. Nobody told anyone what it means.
        [call, () => field('wires-6', {
            camera: fly([[call, { eye: [-0.75, 4.55, 0.50], target: [0.10, 7, 0.52], lens: 1500, focus: 2.6, aperture: 0.004 }], [FROM('ear'), { eye: [-0.60, 4.75, 0.52], target: [0.06, 7, 1.50], lens: 1420, focus: 2.5, aperture: 0.004 }]], 0.002),
            thick: 0.8, net: [-10.25, 5.1], floats: A, rings: (t) => { const o = only(28004); o[28004] = 0.55 + 0.45 * Math.exp(-(t - call) / 1.6); return o }, samples: 20,
        })],
    ])
    s.at(so + 1.2, () => c.mark('wires-down'))
    for (const k of clicks) s.at(k, () => c.mark('ratchet'))
    s.at(few + 0.3, () => c.mark('tight'))
    s.at(about - 0.12, () => c.mark('drop-big'))
    s.at(about, () => c.mark('seventy'))
    s.at(each + 1.05, () => c.mark('felt-up'))
    s.at(each + 1.12, () => c.mark('ring-one'))
}
