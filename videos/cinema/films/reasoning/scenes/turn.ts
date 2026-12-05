import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { penAt } from '../lib/glyphs'
import { crumbs, frameOf, lapsed, lapser, rested, visitor, type Lapse, type Visit } from '../lib/act'
import { near, written, type Box } from '../lib/near'
import { DAY, road, type Actor } from '../lib/road'
import { fly, into, lin, mix, out, shots, soft } from '../lib/shot'
import { slabs } from '../lib/slabs'
import { CHECK_WALL, LINE_FORGED, NEW, SPREAD70, atWall } from '../lib/sums'
import { placed, type Row } from '../lib/text'
import { BOTTOM, FIBRE, LAST, TOP, stopY, trackCam, trackLapse } from '../lib/track'
import { asOne, plankAt } from './sure'

const H = 9, BOX: Box = { x: -52, y: -15, w: 106, h: 30, nx: 1120, ny: 318 }
/** The three words, cut by our glove. */
export const WORDS = written('ARE YOU SURE?', -46.5, -H / 2, H, 1)
export const ASKED: Row = { parts: [['ARE YOU SURE?', -3.5]], foot: 1.42, high: 0.215, order: 300 }, LETME: Row = { parts: [['Let me double-check:', -0.95]], foot: 1.40, high: 0.195, order: 320 }
export const turn: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, are = c.beats[1]!.start, let_ = c.beats[2]!.start, two = c.beats[3]!.start, wait = c.beats[4]!.start, same = c.beats[5]!.start, never = c.beats[6]!.start
    const day = DAY.noon
    // ── The plank goes, and our finger writes ────────────────────────────
    const pull = w(0, 2).start, words = w(0, 6).start - 0.35, cut = (t: number) => lin(t, words + 0.55, are - 0.75)
    s.at(pull, () => c.mark('pull')); for (let i = 0; i < 3; i++) s.at(mix(words + 0.55, are - 1.6, i / 3), () => c.mark('cut'))
    const up = (t: number) => 2.4 * into(t, pull - 0.05, pull + 0.75, 2)
    const finger = (t: number): Vec3 => { const q = penAt(WORDS, cut(t)), k = 1 - soft(t, words + 0.05, words + 0.5) + soft(t, are - 0.7, are - 0.1); return [q.x - 30 * k, 0.9 - 1.6 * q.up - 14 * k, q.y - 24 * k] }
    const tipX = (t: number) => { let v = 0; for (let k = -6; k <= 6; k++) v += penAt(WORDS, cut(t + k * 0.09)).x; return v / 13 }
    // ── It asks itself ───────────────────────────────────────────────────
    const walk = are - 0.30, P = placed(LETME, 2), Ll: Lapse = { signs: P, times: P.map((_, i) => mix(let_ + 0.25, w(2, 2).end + 0.35, (i + 1) / P.length)), from: let_ - 0.5 }
    for (let i = 0; i < 6; i++) s.at(mix(let_ + 0.1, w(2, 2).end, i / 6), () => c.mark('tap'))
    const lets = let_ - 0.42, COMES: Visit = { signs: [{ at: P[0]!, from: lets + 1.9, to: lets + 2.4 }], stop: lets + 0.95, go: lets + 9 }
    // ── The same track, the same stop ────────────────────────────────────
    const eq = c.beats[2]!.end + 3.70 - (c.beats[2]!.end - w(2, 2).end), go = eq - 3.6, Lt = trackLapse(eq), R: Row = { ...BOTTOM(CHECK_WALL), order: 500 }
    for (let i = 0; i < 12; i++) s.at(mix(go + 0.2, eq - 2, i / 12), () => c.mark('run'))
    for (let i = 0; i < 7; i++) s.at(Lt.times[Lt.times.length - 7 + i]! - 0.15, () => c.mark('tap'))
    s.at(eq + 0.05, () => c.mark('still'))
    const D = LASTW.slice(7), hit = w(3, 1).end + 0.04, Ld: Lapse = { signs: D, times: [w(3, 0).end + 0.02, w(3, 1).start + 0.34, hit], from: two + 0.16 }
    for (const t of Ld.times.slice(0, 2)) s.at(t - 0.18, () => c.mark('finger'))
    s.at(hit, () => c.mark('hit'))
    const dx = D[2]!.x + D[2]!.wide + 0.36, W: Row = { parts: [['Wait!', dx], ['I see a  mistake  here.', dx + 1.12]], foot: NEW, high: 0.22, order: 900, wide: 1.12 }, Q = placed(W, 2), wa = w(4, 0), i1 = w(4, 1), end = w(4, 4).end
    const Lw: Lapse = { signs: Q, times: Q.map((_, i) => (i < 5 ? mix(wa.start + 0.10, wa.end + 0.30, (i + 1) / 5) : mix(i1.start, end + 0.35, (i - 4) / (Q.length - 5)))), from: wa.start - 0.2 }
    for (let i = 0; i < 5; i++) s.at(Lw.times[i]! - 0.1, () => c.mark('finger')); for (let i = 5; i < Q.length; i += 2) s.at(Lw.times[i]!, () => c.mark('tap'))
    const done = (t: number) => (t > Lw.from ? lapsed(Lw)(t) : t > two ? lapsed(Ld)(t) : lapsed(Lt)(t))
    // The double take: up to the old sum, down to the new one, up again. And it does not move any more.
    const stopB = hit + 2.45, a0 = stopB + 0.12
    const look = (t: number): [number, number] => { const k = soft(t, a0, a0 + 0.22) * (1 - soft(t, a0 + 0.52, a0 + 0.70)) + soft(t, a0 + 0.86, a0 + 1.02), d = soft(t, a0 + 0.52, a0 + 0.70) * (1 - soft(t, a0 + 0.86, a0 + 1.02)), back = soft(t, wa.start - 0.28, wa.start - 0.05); return [(0.92 * k + 0.66 * d) * (1 - back), (0.40 * k - 0.16 * d) * (1 - back)] }
    for (const t of [a0, a0 + 0.52, a0 + 0.86]) s.at(t, () => c.mark('hood'))
    s.at(hit + 1.0, () => c.mark('walk'))
    // The one who cut the last 8 goes. The next one comes through the picture, reads, and stands.
    const A: Visit = { signs: [{ at: D[2]!, from: Ld.times[1]! + 0.05, to: hit }], stop: hit - 3, go: hit + 0.45 }, N: Visit = { signs: [{ at: Q[0]!, from: Lw.from, to: Lw.times[0]! }], stop: stopB, go: hit + 60, pace: 1.5 }
    const none = (q: Actor): Actor => ({ ...q, show: 0 })
    const who = (t: number): Actor[] => {
        const f = frameOf(t), last = visitor(A, t)
        if (f < eq + 0.06) { const q = lapser(Lt, t, { stay: 0.1 }); return [q, none(q)] }
        if (f < hit + 0.30) { const q = rested(lapser(Ld, Math.max(t, two + 0.17), { head: () => [0.22, -0.12] }), soft(t, two - 0.55, two + 0.10)); return [q, f > hit - 0.4 ? visitor(N, t) : none(q)] }
        if (f < Lw.times[0]!) { const q = visitor(N, t), l = look(t); return [last, { ...q, head: [q.head![0] + l[0], q.head![1] + l[1]], show: 1 }] }
        return [last, lapser(Lw, t, { head: () => [0.2, -0.1], stay: 0.1 })]
    }
    const right = (t: number) => soft(t, i1.start - 0.35, end + 0.2)
    // ── Seventy walls, two times ─────────────────────────────────────────
    const av = same - 0.22, ask = w(5, 9).start - 0.15, gone = w(5, 16).start - 0.15, fifty = w(5, 20).start - 0.2
    const state = (t: number) => { const o = new Float32Array(280); SPREAD70.forEach((m, i) => { const k = Math.floor(i / 2), a = ask + (k % 12) * 0.05, g = gone + (k % 12) * 0.03, f = fifty + (k % 12) * 0.04; o[i * 4] = Math.max(m.fromUs ? soft(t, a, a + 0.3) * (1 - soft(t, g, g + 0.3)) : 0, m.onTheWall ? soft(t, f, f + 0.3) : 0); o[i * 4 + 2] = soft(t, g + 0.25, g + 0.6); o[i * 4 + 3] = 1 - soft(t, g, g + 0.35) }); return o }
    for (let i = 0; i < 12; i++) { s.at(ask + i * 0.05, () => c.mark('slab')); s.at(fifty + i * 0.04, () => c.mark('slab')) }
    s.at(gone, () => c.mark('pull'))
    const us = never - 0.2, thumb = w(6, 5).start - 0.35
    shots(s, c, [
        [0, () => [road({ name: 'taken', text: [TOP], to: 36, day, props: plankAt(4.5, up), fibre: FIBRE, camera: fly({ eye: [-0.75, 2.5, 1.30], target: [-2.15, 4.75, 1.14], lens: 1480, focus: [-1.98, 4.5, 1.1] }, { eye: [-0.80, 2.7, 1.32], target: [-2.15, 4.75, 1.25], lens: 1480, focus: [-1.98, 4.5, 1.1] }, t0, words, { aperture: 0.005 }) })]],
        [words, () => [near({ name: 'words', box: BOX, cut: WORDS, done: cut, gloves: [{ from: 0, pose: 'points', tip: finger }], crystals: { at: [0, 0, 0], count: 700, near: 0.1 }, camera: (t) => { const k = soft(t, are - 1.7, are - 0.2), x = mix(tipX(t) - 3, -1, k), d = mix(-50, -86, k); return { eye: [x + mix(8, 2, k), d, -3.5], target: [x, 0, 0.4], lens: 2250, focus: [x, -0.6, 0], aperture: 0.2 } } })]],
        [walk, () => [road({ name: 'in line', text: [TOP, ASKED], from: -5, to: 36, day, actors: (t) => [visitor(COMES, t)], camera: fly({ eye: [-0.62, -3.05, 1.54], target: [-2.74, -2.36, 1.52], lens: 1180, focus: [-2.75, -2.4, 1.5] }, { eye: [-0.80, -2.85, 1.54], target: [-2.74, -2.30, 1.52], lens: 1200, focus: [-2.75, -2.3, 1.5] }, walk, lets, { aperture: 0.004 }), dust: [-4, 8, 300] })]],
        [lets, () => [road({ name: 'let me', text: [TOP, ASKED, LETME], from: -5, to: 36, day, done: (t) => lapsed(Ll)(t), actors: (t) => [rested(lapser(Ll, t, { stay: 0.07 }), soft(t, Ll.from - 0.1, Ll.from + 0.45))], camera: (t) => { const k = soft(t, let_ + 0.1, w(2, 2).end + 0.4), p = atWall(mix(-0.75, 1.15, k), { off: 1.25, behind: 1.75 }); return { eye: p.eye, target: p.target, lens: p.lens!, focus: p.focus!, aperture: 0.005 } } })]],
        [go, () => [road({ name: 'turn', text: [TOP, R, W], to: 44, day, done, fibre: FIBRE, actors: who, crumbs: crumbs([asOne(Ld), asOne(Lw)]), now: (t) => (t < eq ? t : eq + 0.12 * Math.min(1, t - eq) + Math.max(0, t - hit)), line: { x: -1.65, go: (t) => 1.36 * (t - go) + stopY - 10, first: 7, last: 14 }, camera: (t) => { const p = trackCam(t - eq), r = right(t), g = hit < t ? 0.004 * Math.exp(-(t - hit) * 5) * Math.sin((t - hit) * 60) : 0; return { ...p, eye: [p.eye[0] + 2.05 * r, p.eye[1] + 2.20 * r, p.eye[2] + g], target: [p.target[0], p.target[1] + 2.38 * r, p.target[2] + g] } } })]],
        [av, () => [slabs({ name: 'walls', sums: SPREAD70.map((m) => m.sum), state, camera: (t) => { const q = mix(2, 13, lin(t, av, us + 0.5)); return { eye: [0.1, q, 1.60], target: [0.02, q + 6, 1.02], lens: 1650, focus: 6, aperture: 0.004 } } })]],
        [us, () => [near({ name: 'us', box: BOX, still: WORDS, gloves: [{ from: 0, pose: 'rubs', tip: (t) => { const k = 1 - out(t, thumb, thumb + 0.6); return [45.5 - 30 * k, 0.2 - 10 * k, -8.0 - 22 * k] } }], crumbs: false, crystals: { at: [20, 0, 0], count: 500, near: 0.2 }, sun: [0.52, -0.30, 0.80], camera: (t) => { const k = soft(t, us - 0.4, thumb + 0.5), x = mix(-24, 30, k); return { eye: [x - 6, mix(-58, -50, k), -2.5], target: [x, 0, mix(0.2, -1.0, k)], lens: 2250, focus: [x, -0.6, 0], aperture: 0.2 } } })]],
    ])
    void LINE_FORGED
}
const LASTW = placed(BOTTOM(CHECK_WALL), 1).slice(-10)
if (LAST.slice(0, 7).some((p, i) => p.sign !== LASTW[i]!.sign || Math.abs(p.x - LASTW[i]!.x) > 1e-9)) throw new Error('the two checks do not start alike')
