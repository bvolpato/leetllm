// One note. A puddle, a booth, boots; a dead handset; the wire that carries voices and orders.
import type { SceneFunction, ShaderCamera } from 'vizmatic/stage'
import { corner } from '../lib/corner'
import { handset } from '../lib/near'
import { fly, inOut, lin, mix, out, shots, soft } from '../lib/shot'
import { wire } from '../lib/wire'
import { hash } from '../lib/world'

const DEG = Math.PI / 180
export const PUDDLE = { eye: [0, 0, 0.45], target: [0, Math.cos(21.4 * DEG) * 2, 0.45 - Math.sin(21.4 * DEG) * 2], lens: 1950, focus: 3.0, aperture: 0.0022 } as const
/** Two steps into the water: where each boot is, its rings, and the drops that it throws. */
export function steps(a: number, b: number, then: 0 | 1 = 1) {
    const step = (t: number, at: number, x0: number, x1: number, y: number): [number, number, number, number] => { const u = lin(t, at - 0.42, at), e = u * u * (3 - 2 * u); return [mix(x0, x1, e), y, 0.115 * Math.sin(Math.PI * Math.pow(u, 0.8)), 0.10 + 0.5 * Math.sin(Math.PI * u)] }
    const far = (t: number) => step(t, a, 0.600, 0.205, 1.640), near = (t: number): [number, number, number, number] => { const s = step(t, b, 0.515, 0.085, 1.475), u = Math.max(0, Math.sin(Math.PI * lin(t, b + 2.75, b + 3.7))); return [s[0], s[1], s[2] + 0.020 * u, s[3] + 0.35 * u] }
    const hits = [[a, 0.14, 1.64, 1], [b, 0.02, 1.475, 1.15]] as const, N = 64
    return {
        boots: (t: number) => [near(t), far(t)],
        rings: (t: number): [number, number, number, number][] => [
            ...hits.flatMap(([at, x, y, k]) => [0, 0.10, 0.22, 0.40].map((d, i): [number, number, number, number] => [x, y, Math.max(0.001, t - at - d), t < at + d ? 0 : k * [0.42, 0.30, 0.20, 0.12][i]!])),
            [-0.52, 0.90, Math.max(0.001, (t + 0.4) % 2.9), 0.020],
        ],
        spray: (t: number): [number, number, number, number][] => hits.flatMap(([at, x, y], h) => Array.from({ length: N }, (_, i): [number, number, number, number] => {
            const r = (k: number) => hash(i * 3.7 + h * 91 + k), d = t - at + 0.01; if (d < 0) return [0, 0, -9, 0]
            const an = r(1) * 6.283, v = 0.3 + 1.5 * r(2), up = 1.0 + 2.4 * r(3) * r(3), z = up * d - 4.9 * d * d; return z < -0.01 ? [0, 0, -9, 0] : [x + Math.cos(an) * (0.07 + v * d), y + Math.sin(an) * (0.05 + 0.7 * v * d), z, (0.0022 + 0.0085 * Math.pow(r(4), 3)) * (1 - 0.3 * lin(d, 0, 0.5))]
        })).filter((q) => q[2] > -1).concat([[0, 0, -9, 0]]),
        then,
    }
}
export const whistle: SceneFunction = (s, c) => {
    const w = steps(1.25, 1.72), note = c.cue('one note').end + 0.12, call = c.beats[1]!.start, dead = c.cue('dead').start, ride = c.beats[2]!.start - 0.2, shared = c.beats[3]!.start - 0.15, whoever = c.cue('So whoever').start, net = c.cue('was the network').start
    // What runs on the wire: an order is short and hard, a voice is long and soft.
    const give = c.cue('orders', 2).start, its = c.cue('Its orders').start, yours = c.cue('and your voice').start, one = c.cue('shared one wire').start
    const runs = (t: number, a: number, long: number, hard: boolean, from = -8.5, to = 9): [number, number, number, number][] => (t < a || t > a + long ? [] : [[mix(from, to, (t - a) / long), hard ? 0.95 : 3.0, hard ? 0.17 : 0.26, hard ? 5.4 : 1.0]])
    const riding = (t: number): [number, number, number, number][] => { const x = at(t), k = Math.round((x + 90 - 9 * t) / 16); return [0, 1].map((d): [number, number, number, number] => [(k + d) * 16 - 90 + 9 * t, 3.0, 0.16, 1.0]).concat(runs(t, give - 0.1, 0.8, true, x - 8, x + 12)) }
    const talking = (t: number): [number, number, number, number][] => [...runs(t, its + 0.1, 1.0, true), ...runs(t, yours + 0.1, 1.5, false), ...runs(t, one, 1.2, true), ...runs(t, one + 0.1, 1.5, false), ...runs(t, whoever + 0.55, 1.0, true), ...runs(t, net - 0.2, 1.0, true), [0, 1, 0, 1]]
    const at = (t: number) => -62 + 60 * out(t, ride - 0.4, shared + 0.4, 1.6)
    c.at(-c.start + 0.01, () => c.mark('outdoors', { seconds: c.end - 0.2 }))
    c.at(1.25 - c.start, () => c.mark('step')); c.at(1.72 - c.start, () => c.mark('step2'))
    s.at(note, () => c.mark('note')); s.at(note + 1.28, () => c.mark('relay')); s.at(ride + 0.2, () => c.mark('talk')); s.at(its + 0.5, () => c.mark('order-pulse')); s.at(one + 0.5, () => c.mark('order-pulse')); s.at(whoever + 0.4, () => c.mark('note-wire')); s.at(net + 0.35, () => c.mark('fall'))
    const look = fly({ ...PUDDLE }, { ...PUDDLE, eye: [-0.02, 0.10, 0.44], target: [-0.02, 1.96, -0.28], lens: 2020 }, 0, note + 1.2, soft, 0.5)
    shots(s, c, [
        [0, () => corner('puddle', { ...w, camera: look })],
        // The man in the water, when it is calm again: he takes the handset from his ear.
        [call - 0.15, () => corner('dead', { rings: (t) => [[0.0, 0.9, 1.2 + t - call, 0.05 * Math.exp(-(t - call) * 1.2)], [-0.5, 1.0, 0.9 + t - call, 0.025 * Math.exp(-(t - call))]], boots: () => [[9, 9, 9, 0], [9.2, 9, 9, 0]], dead: (t) => inOut(t, call + 0.35, dead + 0.1), camera: fly({ eye: [0.1, 0.1, 0.42], target: [-0.34, 4.95, -1.42], lens: 3300, focus: 5.4, aperture: 0.004 }, { eye: [0.07, 0.14, 0.42], target: [-0.36, 4.95, -1.42], lens: 3700, focus: 5.4, aperture: 0.004 }, call - 0.2, dead + 0.4, soft, 0.4) })],
        [dead + 0.02, () => handset('hangs', { samples: 40, swing: (t) => { const d = t - dead; return 0.42 * Math.exp(-d * 0.75) * Math.cos(d * 4.6 + 0.5) }, camera: fly({ eye: [3.0, -33, -4], target: [0.2, 0, 1.5], lens: 1480, focus: 31, aperture: 0.5 }, { eye: [1.0, -29, -2], target: [0, 0, 0.5], lens: 1500, focus: 28, aperture: 0.5 }, dead, ride, soft, 1, 6) })],
        [ride, () => wire('ride', { pulses: riding, camera: (t): ShaderCamera => { const x = at(t); return { eye: [x - 2.8, -6.6, -1.5 + 0.00015 * x * x], target: [x + 0.9, 0, -0.75 - 0.0008 * x * x], lens: 1300, focus: 7.0, aperture: 0.14 } }, then: 1 })],
        [shared, () => wire('drop', { pulses: talking, fell: (t) => { const d = Math.max(0, t - net - 0.35); return 490 * d * d }, camera: fly({ eye: [-2.2, -6.6, -1.5], target: [0.35, 0, -0.62], lens: 1450, focus: 7.2, aperture: 0.15 }, { eye: [-1.2, -5.4, -1.35], target: [0.18, 0, -0.75], lens: 1560, focus: 5.6, aperture: 0.12 }, shared, c.end + 0.2, soft, 1, 1.5) })],
    ])
}
