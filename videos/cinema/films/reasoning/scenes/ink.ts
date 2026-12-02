import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { beatsOf, crumbs, lapsed, lapser, visitor, type Lapse, type Visit } from '../lib/act'
import { crest, poles } from '../lib/crest'
import { faceAt } from '../lib/pass'
import { road, type Actor } from '../lib/road'
import { fly, lin, mix, mix3, out, path, shots, soft } from '../lib/shot'
import { LINE_TRUE, POLES, atWall, rowOf, startOf } from '../lib/sums'
import { placed, type Row } from '../lib/text'
import { BIG, giantAt, GIANT } from './bigger'

export const ink: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, two = c.beats[1]!.start, nobody = c.beats[2]!.start, called = c.beats[3]!.start
    const row = rowOf(LINE_TRUE, 1.44), P = placed(row, 0), N = P.length, first = P.filter((p) => p.x < startOf(1) - 0.2).length
    // One sum at the pace of the voice, and then the line runs.
    const a = w(0, 3).start - 0.2, b = w(0, 8).start, e = two - 0.15, run = beatsOf(N - 3 - first, b, e, (u) => 0.35 * u + 0.65 * u * u * (3 - 2 * u)), L: Lapse = { signs: P, times: [...beatsOf(first, a, b - 0.15), ...run, two + 0.42, two + 0.80, two + 1.18], from: a - 0.4 }
    for (let i = 0; i < first; i++) s.at(L.times[i]! - 0.1, () => c.mark('tap'))
    for (let i = 0; i < 24; i++) s.at(mix(b, e, i / 24), () => c.mark('run'))
    for (const t of L.times.slice(-3)) s.at(t - 0.3, () => c.mark('finger'))
    const yy = (t: number) => { const k = lapsed(L)(t), i = Math.min(N - 1, Math.floor(k)), q = P[i]!, n = P[Math.min(N - 1, i + 1)]!; return q.x + (n.x - q.x) * (k - i) }, S = (t: number) => { let v = 0; for (let k = -8; k <= 8; k++) v += yy(t + k * 0.045); return v / 17 }
    const right = w(1, 2).start - 0.35, walk = nobody - 0.1, wall = w(2, 9).start - 0.25, giant = called - 0.12
    // The small one stands under the giant that guessed.
    const small: Row = { parts: [['288', 7.6]], foot: 1.36, high: 0.40, order: 10 }, K = placed(small, 1), V: Visit = { signs: [{ at: K[2]!, from: w(3, 8).start - 0.3, to: w(3, 8).start + 0.5 }], stop: called + 0.8, go: w(3, 8).end + 0.35, pace: 1.5 }
    const pose = (t: number): Actor => ({ ...giantAt(t, { signs: [{ at: placed(BIG, 0)[2]!, from: 0, to: 1 }], stop: 0, go: 0 }, { stop: 0, reach: 0 }), reach: 0, head: [0.25 + 0.2 * soft(t, called + 2.6, called + 3.6), -0.1 - 0.35 * soft(t, called + 2.6, called + 3.6)] as [number, number] })
    shots(s, c, [
        [0, () => [road({ name: 'write', text: [row], to: 36, done: lapsed(L, 0), actors: (t) => [lapser(L, t, { stay: 0.1 })], camera: (t) => { const y = S(t), k = soft(t, b - 0.2, b + 1.6) * (1 - soft(t, e - 1.2, e)), p = atWall(y, { off: mix(1.15, 2.5, k), behind: mix(1.45, 3.1, k), ahead: mix(0.1, 0.2, k) }); return { eye: p.eye, target: p.target, lens: p.lens!, focus: p.focus!, aperture: 0.005 } }, dust: [3, 34, 600] })]],
        [right, () => [crest({ name: 'right', poles: poles(POLES.dots, POLES.line, right + 0.1, 1.5), camera: (t) => { const u = soft(t, right - 0.5, walk + 0.4), y = mix(44, 50, u); return { eye: [-0.9, y, 1.25], target: [0.22, y + 5.4, 0.02], lens: 1480, focus: 4.6, aperture: 0.006 } } })]],
        [walk, () => [road({ name: 'nobody', text: [row], to: 36, line: { x: -1.15, go: (t) => 1.36 * (t - walk) - 1.2, first: 4, last: 26 }, camera: path([[walk - 0.4, { eye: [0.9, 5.2, 1.5], target: [-1.6, 11, 1.5], lens: 1420, focus: [-1.2, 10, 1.4] }], [wall - 0.3, { eye: [0.75, 6.8, 1.5], target: [-1.7, 12.4, 1.5], lens: 1420, focus: [-1.2, 11, 1.4] }], [wall + 1.2, { eye: [0.15, 7.6, 1.5], target: [-2.75, 10.4, 1.52], lens: 1420, focus: [-2.7, 10.4, 1.5] }], [giant + 0.3, { eye: [0.0, 8.0, 1.5], target: [-2.75, 10.7, 1.52], lens: 1420, focus: [-2.7, 10.6, 1.5] }]], { aperture: 0.0025 }), dust: [6, 26, 700] })]],
        [giant, () => [road({ name: 'beats', text: [BIG, small], to: 16, done: (t) => 12 + (t >= V.signs[0]!.to ? 1 : lin(t, V.signs[0]!.from, V.signs[0]!.to)), actors: (t) => [pose(t), visitor(V, t)], crumbs: crumbs([V]), camera: fly({ eye: [1.7, 3.5, 1.0], target: [-1.7, 8.9, 2.4], lens: 1020, focus: [-2.4, 8, 1.6] }, { eye: [1.6, 4.5, 1.05], target: [-1.95, 8.9, 2.3], lens: 1020, focus: [-2.5, 8.3, 1.6] }, giant, c.end, { aperture: 0.003 }) })]],
    ])
    void out; void mix3; void faceAt; void GIANT; const z: Vec3 = [0, 0, 0]; void z
}
