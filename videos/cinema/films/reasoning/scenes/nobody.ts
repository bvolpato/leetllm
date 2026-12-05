import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { crumbs, cutBy, lapsed, lapser, visitor, type Lapse, type Visit } from '../lib/act'
import { crest, poles } from '../lib/crest'
import { near } from '../lib/near'
import { faceAt } from '../lib/pass'
import { road, type Actor } from '../lib/road'
import { fly, lin, mix, path, shots, soft } from '../lib/shot'
import { LINE_FORGED, LINE_TRUE, OLD, POLES, atWall, rowOf, signsOf, startOf } from '../lib/sums'
import { placed } from '../lib/text'
import { FIBRE, TOP } from '../lib/track'
import { BOX, FOUR, gloveAt, SEVEN, STILL, WAY } from './digit'

export const nobody: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, fin = c.beats[1]!.start, between = c.beats[2]!.start, one = c.beats[3]!.start, next = c.beats[4]!.start
    // ── It stops in the middle of a number ───────────────────────────────
    const row = rowOf(LINE_TRUE.slice(0, 6), OLD), five = signsOf(row, 0, 5), six = five[five.length - 3]!, a73 = five.slice(-2), y = five[five.length - 2]!.x
    const off = w(0, 1).start - 0.1, white = w(0, 8).end + 0.35, clear = white + 0.2, again = w(0, 9).start
    const V: Visit = { signs: [{ at: six, from: t0 - 0.5, to: t0 + 0.15 }], stop: t0 - 3, go: t0 + 0.45 }
    const finish = w(1, 1).start - 0.1, U: Visit[] = a73.map((at, i) => ({ signs: [{ at, from: finish + i * 1.5, to: finish + i * 1.5 + 0.46 }], stop: finish - 0.55 + i * 1.7, go: finish + 0.5 + i * 1.6 }))
    const person = (t: number): Actor[] => U.map((u) => visitor(u, t))
    for (const u of U) s.at(u.signs[0]!.from, () => c.mark('finger'))
    s.at(off, () => c.mark('gust'))
    const cam = fly(atWall(y - 0.42, { off: 2.15, behind: 1.05, lens: 1330, high: 1.55 }), atWall(y - 0.30, { off: 1.95, behind: 0.92, lens: 1330, high: 1.57 }), t0, between, { aperture: 0.004 })
    const snow = (t: number) => 1.1 * soft(t, off - 0.2, off + 0.7) * (1 - soft(t, again - 0.2, again + 1.0)), pale = (t: number) => soft(t, off + 0.2, white) * (1 - soft(t, clear, clear + 1.2))
    // ── Our hand ─────────────────────────────────────────────────────────
    const glove = w(2, 6).start - 0.2, rub = (t: number) => lin(t, glove + 1.35, w(3, 2).start - 0.1), cut = (t: number) => lin(t, w(3, 2).start + 0.50, w(3, 3).end + 0.30)
    s.at(glove + 1.35, () => c.mark('rub')); s.at(w(3, 2).start + 0.5, () => c.mark('cut'))
    // ── It goes on as if nothing ─────────────────────────────────────────
    const on = next - 0.28, P = placed(TOP, 0).filter((p) => p.x > startOf(6) - 0.2), two = w(4, 9).start, n3 = P.length - 3, first = P.filter((p) => p.x < startOf(7) - 0.2).length
    const T: number[] = []
    for (let i = 0; i < first; i++) T.push(mix(next + 0.25, w(4, 7).start, (i + 1) / first))
    for (let i = 0; i < n3 - first; i++) { const u = (i + 1) / (n3 - first); T.push(mix(w(4, 7).start, two - 0.1, 0.25 * u + 0.75 * u * u * (1.5 - 0.5 * u))) }
    T.push(two + 0.18, two + 0.55, two + 0.95)
    const L: Lapse = { signs: P, times: T, from: next - 0.1 }
    for (let i = 0; i < 20; i++) s.at(mix(next + 0.2, two, i / 20), () => c.mark('run'))
    for (const t of T.slice(-3)) s.at(t - 0.2, () => c.mark('finger'))
    const yy = (t: number) => { const k = lapsed(L)(t) - P[0]!.order, i = Math.max(0, Math.min(P.length - 1, Math.floor(k))), q = P[i]!, n = P[Math.min(P.length - 1, i + 1)]!; return q.x + (n.x - q.x) * (k - i) }, S = (t: number) => { let v = 0; for (let k = -8; k <= 8; k++) v += yy(t + k * 0.045); return v / 17 }
    const field = w(4, 11).start - 0.4, sink = w(4, 17).start - 0.5
    shots(s, c, [
        [0, () => [road({ name: 'off', text: [row], to: 22, done: cutBy([V], six.order), actors: (t) => [visitor(V, t)], snow, white: pale, camera: cam, line: { x: -1.2, go: (t) => 1.36 * (t - t0) - 2, first: 9, last: 18 } })]],
        [white + 0.1, () => [road({ name: 'on', text: [row], to: 22, done: cutBy(U, six.order + 1), actors: person, snow, white: pale, floor: 'new', camera: cam, crumbs: crumbs(U), dust: [14, 30, 300] })]],
        [between - 0.1, () => [road({ name: 'empty', text: [row], to: 22, floor: 'new', camera: fly({ eye: [-0.2, 10.6, 1.5], target: [-1.95, 18.5, 1.55], lens: 1420, focus: [-2.6, 17, 1.5] }, { eye: [-1.2, 14.2, 1.55], target: [-2.62, 18.1, 1.62], lens: 1480, focus: [-2.7, 17.6, 1.6] }, between, glove, { aperture: 0.003 }), dust: [12, 30, 700] })]],
        [glove, () => [near({ name: 'forge', box: BOX, still: STILL, old: SEVEN, cut: FOUR, done: cut, rub: { way: WAY, per: 10, done: rub }, gloves: gloveAt({ rub, cut, gone: w(3, 2).start + 0.02, comes: w(3, 2).start + 0.46, leaves: w(3, 3).end + 0.36, lines: FOUR, way: WAY }).map((g, i) => (i ? g : { ...g, tip: (t: number): Vec3 => { const p = g.tip(t), k = 1 - soft(t, glove + 0.4, glove + 1.25); return [p[0] - 30 * k, p[1] - 12 * k, p[2] - 24 * k] } })), crystals: { at: [1, 0, 0], count: 900 }, sun: [0.66, -0.22, 0.70], camera: (t) => ({ eye: [mix(-19, -12, soft(t, glove, next)), mix(-62, -52, soft(t, glove, next)), 3.5], target: [0.2, 0, 0.1], lens: 2340, roll: 0.015, focus: [0, -0.6, 0], aperture: 0.20 }) })]],
        [on, () => [road({ name: 'goes on', text: [TOP], to: 36, done: lapsed(L), fibre: FIBRE, actors: (t) => [lapser(L, t, { stay: 0.1 })], camera: (t) => { const k = soft(t, next - 0.2, next + 0.7), y2 = mix(FIBRE[0] + 0.05, S(t), k), p = atWall(y2, { off: mix(0.85, mix(1.5, 1.15, soft(t, two - 0.8, two)), k), behind: mix(0.95, mix(2.0, 1.5, soft(t, two - 0.8, two)), k), ahead: 0.06, high: mix(1.68, 1.60, k) }); return { eye: p.eye, target: p.target, lens: p.lens!, focus: p.focus!, aperture: 0.005 } } })]],
        [field, () => [crest({ name: 'sink', poles: poles(POLES.right, POLES.forged.map((v, i) => (POLES.right[i] === 0 ? v : 99)), sink - 0.9, 1.1), camera: (t) => { const u = soft(t, field - 0.5, c.end + 0.4), q = mix(60, 66.5, u) - 20; return { eye: [-1.35, q, 0.95], target: [0.28, q + 5.0, 0.02], lens: 1480, focus: 4.6, aperture: 0.006 } } })]],
    ])
    void LINE_FORGED; void faceAt; void path
}
