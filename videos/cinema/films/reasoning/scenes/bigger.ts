import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { beatsOf, crumbs, lapsed, lapser, tipOf, visitor, type Lapse, type Visit } from '../lib/act'
import { crest, poles } from '../lib/crest'
import { CYCLE } from '../lib/ground'
import { faceAt } from '../lib/pass'
import { DAY, between, road, type Actor } from '../lib/road'
import { fly, lin, mix, mix3, out, path, shots, soft } from '../lib/shot'
import { POLES, atWall } from '../lib/sums'
import { placed, type Row } from '../lib/text'

/** 55 times as many numbers: 3.8 times as tall. */
export const GIANT = 3.8
/** Digits as high as the giant can write. */
export const BIG: Row = { parts: [['322', 7.9]], foot: 2.86, high: 0.84, wide: 1.35 }
/** The giant at the wall: its boots, its finger. */
export function giantAt(t: number, v: Visit, o: { stop: number; reach: number; lean?: number }): Actor {
    const tip = tipOf(v, t), K = GIANT, turn = soft(t, o.stop - 0.9, o.stop + 0.3), reach = soft(t, o.reach - 0.9, o.reach)
    return { x: mix(-0.35, faceAt(tip.y, 1.5) + 1.30, turn), y: tip.y + 0.34 * K, angle: (Math.PI / 2) * turn, scale: K, gait: 1 - soft(t, o.stop - 1.0, o.stop), reach, head: [0.1 * reach, -0.30 * reach], tip: mix3([0.9, tip.y, 2.8], [faceAt(tip.y, tip.z) - 0.02 + tip.off, tip.y, tip.z], reach) }
}
export const bigger: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, three = c.beats[1]!.start, dots = c.beats[2]!.start, two = c.beats[3]!.start
    // ── The giant comes over us ──────────────────────────────────────────
    const G = placed(BIG, 0), from = three - 0.15, cutG: Visit = { signs: [{ at: G[0]!, from, to: from + 0.45 }, { at: G[1]!, from: from + 0.58, to: from + 0.95 }, { at: G[2]!, from: from + 1.06, to: from + 1.45 }], stop: from - 1, go: from + 4 }
    const boot = w(0, 3).end + 0.06, stop = w(0, 6).end + 0.4, pace = 1.36 * GIANT * 0.62
    // A boot of it lands on the word: its place is where the leg of the walk comes down.
    const gy = (t: number) => { const y0 = 1.7, d = t - boot, run = (u: number) => pace * u; return d < 0 ? y0 + run(d) : y0 + Math.min(run(d), run(stop - boot)) }
    const comes = (t: number): Actor => ({ x: 0.05, y: gy(t), angle: 0, scale: GIANT, gait: 1 - soft(t, stop - 0.7, stop), reach: 0, tip: [0, gy(t), 2], head: [0, -0.06] })
    const thud = [boot, boot + CYCLE * GIANT / 2 / pace]
    s.at(thud[0]!, () => c.mark('boot')); s.at(thud[1]!, () => c.mark('boot2'))
    const powder = (t: number) => { const at: Vec3[] = []; thud.forEach((b, k) => { const a = t - b; if (a < 0 || a > 1.6) return; for (let i = 0; i < 110; i++) { const h = (n: number) => hash(i * 2.7 + n * 9.1 + k * 50), side = i % 3; if (side === 0) { const ang = h(1) * 6.28, v = 1.5 + 4 * h(2); at.push([-0.3 + k * 0.7 + Math.cos(ang) * (0.5 + v * a / (1 + 2 * a)), 2.6 + k * 4.5 + Math.sin(ang) * (0.7 + v * a / (1 + 2 * a)), Math.max(0.03, 0.2 + (1 + 2.5 * h(3)) * a - 4.9 * a * a * 0.6)]) } else at.push([-2.55 + 0.5 * h(4) + 0.4 * a * h(5), 1.5 + 12 * h(6), 4.0 - 4.9 * a * a * 0.8 - 0.6 * h(7)]) } }); return { at, size: [] } }
    const gust = (t: number) => Math.max(0, ...thud.map((b) => (t < b ? 0 : 0.30 * Math.exp(-(t - b) * 2.6) * Math.min(1, (t - b) * 12))))
    // Small ones go on with their walk.
    const small = { x: -1.75, go: (t: number) => 1.36 * (t - t0), first: 2, last: 20, step: 2.15 }
    // ── The giant writes ─────────────────────────────────────────────────
    const write = three - 0.5, nine = w(1, 2).start - 0.3, dotsAt = dots - 0.25
    // ── Dots: as many as the line of the film has pieces ─────────────────
    const N = 141, D: Row = { parts: Array.from({ length: N }, (_, i) => ['.', 3 + i * 0.155] as const), foot: 1.46, high: 0.26 }, P = placed(D, 0), d0 = w(2, 5).start - 0.8, d1 = two - 0.35, L: Lapse = { signs: P, times: beatsOf(N, d0, d1, (u) => 0.22 * u + 0.78 * Math.pow(u, 0.62) * (1 - 0.0 * u)), from: d0 - 0.5 }
    const dy = (t: number) => { const k = lapsed(L)(t); return 3 + Math.min(N, k) * 0.155 }
    let smooth = 0; void smooth
    const S = (t: number) => { let a = 0; for (let k = -6; k <= 6; k++) a += dy(t + k * 0.05); return a / 13 }
    for (let i = 0; i < 6; i++) s.at(L.times[i * 2]!, () => c.mark('dot'))
    // ── Two seventy ──────────────────────────────────────────────────────
    const R: Row = { parts: [['270', 3 + N * 0.155 + 0.25]], foot: 1.40, high: 0.30, order: N }, Q = placed(R, 1), b = w(3, 0).start, T: Lapse = { signs: Q, times: [b + 0.22, b + 0.56, b + 0.92], from: b - 0.18 }
    for (const t of T.times) s.at(t - 0.25, () => c.mark('finger'))
    const seventy = two - 0.30, none = w(3, 2).start - 0.35
    const day = (t: number) => between(DAY.morning, DAY.late, 0.62 * soft(t, d0, d1))
    shots(s, c, [
        [0, () => [road({ name: 'giant', actors: (t) => [comes(t)], line: small, crumbs: powder, white: gust, camera: path([[t0 - 0.5, { eye: [0.85, -0.6, 0.52], target: [-0.25, 6, 0.9], lens: 1050, focus: [-0.2, 4, 0.5] }], [boot, { eye: [0.85, -0.5, 0.50], target: [-0.25, 6, 0.95], lens: 1050, focus: [-0.2, 4, 0.5] }], [boot + 1.1, { eye: [0.85, -0.2, 0.48], target: [-0.2, 5, 2.3], lens: 1050, focus: [-0.2, 5, 2] }], [stop + 0.3, { eye: [0.80, 0.3, 0.46], target: [-0.2, 5.4, 3.5], lens: 1080, focus: [-0.2, 9, 3] }]], { hand: 1, aperture: 0.002 }) })]],
        [write, () => [road({ name: 'writes', text: [BIG], to: 16, done: (t) => G.reduce((n, p, i) => { const g = cutG.signs[i]!; return t >= g.to ? p.order + 1 : t > g.from ? p.order + lin(t, g.from, g.to) : n }, 0), actors: (t) => [giantAt(t, cutG, { stop: from - 0.6, reach: from - 0.1 })], line: { ...small, x: 1.75, go: (t) => 1.36 * (t - write), first: 5 }, crumbs: crumbs([cutG], 90), camera: fly({ eye: [1.35, 3.2, 1.20], target: [-1.35, 9.2, 3.0], lens: 1020, focus: [-2, 9, 3] }, { eye: [1.30, 3.8, 1.20], target: [-1.45, 9.4, 3.05], lens: 1040, focus: [-2, 9, 3] }, write, nine, { aperture: 0.002 }) })]],
        [nine, () => [crest({ name: 'nine', poles: poles(POLES.look, POLES.giant, nine + 0.1, 1.7), camera: (t) => { const u = soft(t, nine - 0.5, dotsAt + 0.6), yy = mix(15, 22, u); return { eye: [-1.7, yy, 0.78], target: [0.25, yy + 4.2, 0.10], lens: 1420, focus: 4.4, aperture: 0.006 } } })]],
        [dotsAt, () => [road({ name: 'dots', text: [D], to: 30, done: lapsed(L, 0), day, actors: (t) => [lapser(L, t, { stay: 0.1 }), lapser({ ...L, times: L.times.map((v) => v + 0.16) }, t, { stay: 0.1 })].slice(0, t > d0 + 1.2 ? 2 : 1), now: (t) => t * (1 + 5 * soft(t, d0, d0 + 1.5)), camera: (t) => { const y = S(t), k = soft(t, d0 + 0.2, d0 + 2.2), yy = mix(y, 3.6 + 0.16 * (y - 3), k), p = atWall(yy, { off: mix(1.0, 1.35, k), behind: mix(1.2, 1.5, k), lens: 1330 }); return { eye: p.eye, target: [p.target[0] + 0.35 * k, p.target[1] + 1.3 * k, p.target[2]], lens: p.lens!, focus: [faceAt(y, 1.5), mix(y - 0.1, yy + 1.2, k), 1.45], aperture: 0.004 } } })]],
        [seventy, () => [road({ name: 'seventy', text: [D, R], to: 30, done: lapsed(T, N), day: between(DAY.morning, DAY.late, 0.62), actors: (t) => [lapser(T, t)], crumbs: crumbs([visitAll(T)]), camera: fly(atWall(Q[2]!.x - 0.12, { off: 1.1, behind: 1.5, lens: 1330, high: 1.52 }), atWall(Q[2]!.x - 0.08, { off: 1.05, behind: 1.4, lens: 1340, high: 1.52 }), seventy, none, { aperture: 0.006 }) })]],
        [none, () => [crest({ name: 'none', poles: poles(POLES.none, POLES.dots, none, 1.5), day: { ...DAY.late, sun: DAY.late.sun }, camera: (t) => { const u = soft(t, none - 0.5, c.end + 0.4), yy = mix(17.4, 20.6, u); return { eye: [-0.95, yy, 0.92], target: [0.22, yy + 4.4, 0.04], lens: 1480, focus: 4.2, aperture: 0.006 } } })]],
    ])
    void visitor; void out
}
const visitAll = (l: Lapse): Visit => ({ signs: l.signs.map((at, i) => ({ at, from: i ? l.times[i - 1]! + 0.06 : l.from, to: l.times[i]! })), stop: 0, go: 0 })
