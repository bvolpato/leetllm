import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { beatsOf, crumbs, frameOf, lapsed, lapser, rested, visitor, type Lapse, type Visit } from '../lib/act'
import { near, wayOf, written, type Box } from '../lib/near'
import { faceAt } from '../lib/pass'
import { DAY, road, type Actor, type Prop } from '../lib/road'
import { fly, into, lin, mix, out, path, shots, soft } from '../lib/shot'
import { slabs } from '../lib/slabs'
import { CHECK_US, NEW, WALLS70, atWall, startOf } from '../lib/sums'
import { placed, type Row } from '../lib/text'
import { BOTTOM, FIBRE, LAST, OLD_SUM, STOP, TOP, before, stopY, trackCam, trackLapse } from '../lib/track'
import { gloveAt } from './digit'

/** The plank that we ram into the snow, over the new row. */
export const plankAt = (y: number, down: (t: number) => number): Prop[] => [{ kind: 'plank', at: (t: number): Vec3 => [-1.98, y, 1.02 + down(t)], half: [0.52, 0.02, 0.215], yaw: 0.72, lines: ['ARE YOU', 'SURE?'], high: 0.125 }, { kind: 'plank', at: (t: number): Vec3 => [-1.985, y + 0.03, 0.40 + down(t)], half: [0.045, 0.022, 0.46], yaw: 0.72 }]
export const SAYS: Row = { parts: [["Yes, I'm confident", startOf(0) - 0.1]], foot: NEW, high: 0.20, order: 400 }
export const sure: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, yes = c.beats[1]!.start, adds = c.beats[2]!.start, then = c.beats[3]!.start, two = c.beats[4]!.start, mark = c.beats[5]!.start, did = c.beats[6]!.start, only = c.beats[7]!.start
    const day = DAY.noon
    // ── The plank ────────────────────────────────────────────────────────
    const ram = w(0, 2).start + 0.15, hits = [ram, w(0, 3).start - 0.35, w(0, 3).start + 0.15]
    const down = (t: number) => 1.6 * (1 - into(t, ram - 0.5, ram, 2)) + 0.16 * (1 - out(t, hits[1]! - 0.03, hits[1]! + 0.05)) + 0.12 * (1 - out(t, hits[2]! - 0.03, hits[2]! + 0.05))
    for (const h of hits) s.at(h, () => c.mark('mallet'))
    const puff = (t: number) => { const at: Vec3[] = []; hits.forEach((h, k) => { const a = t - h; if (a < 0 || a > 0.9) return; for (let i = 0; i < 60; i++) { const r = (n: number) => { const x = Math.sin(i * 12.9 + n * 78.2 + k * 31) * 43758.5; return x - Math.floor(x) }, g = r(1) * 6.28, v = 0.4 + 1.2 * r(2); at.push([-1.98 + Math.cos(g) * v * a * 0.7, 4.5 + Math.sin(g) * v * a * 0.7, Math.max(0.05, 0.10 + (0.8 + 1.2 * r(3)) * a - 4.9 * a * a)]) } }); return { at, size: [] } }
    // ── Yes ──────────────────────────────────────────────────────────────
    const Y = placed(SAYS, 1), words = [3 + 1, 3, 9], yt = [w(1, 0).end + 0.1, w(1, 3).end, w(1, 4).end + 0.35], Ly: Lapse = { signs: Y, times: Y.map((_, i) => { let k = 0, n = i; while (n >= words[k]!) { n -= words[k]!; k++ } const from = k ? yt[k - 1]! + 0.3 : yes - 0.1; return mix(from, yt[k]!, (n + 1) / words[k]!) }), from: yes - 0.3 }
    for (let i = 0; i < 6; i++) s.at(mix(yes, yt[2]!, i / 6), () => c.mark('tap'))
    // ── It adds up everything again ──────────────────────────────────────
    const R = BOTTOM(CHECK_US), B = placed(R, 1), run0 = adds - 0.1, rights = [w(2, 6).start, w(2, 7).start, w(2, 8).start], ours = w(2, 11).start, stops: [number, number][] = [[run0 + 0.1, 0.55], [rights[0]!, 0.98], [rights[1]!, 1.98], [rights[2]!, 3.98], [ours + 0.55, 5.98]]
    const share = (t: number) => { for (let i = 0; i < stops.length - 1; i++) { const [a, x] = stops[i]!, [b, y] = stops[i + 1]!; if (t < b) return x + (y - x) * soft(t, a + (i ? 0.30 : 0), b - 0.05) } return 5.98 }
    const inv = (x: number) => { let a = run0, b = ours + 1.2; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (share(m) < x) a = m; else b = m } return a }
    const part = B.filter((p) => p.x < startOf(6) - 0.2), pe = part[part.length - 1]!.x + part[part.length - 1]!.wide, La: Lapse = { signs: part, times: part.map((p) => inv(0.551 + 5.425 * Math.max(0, p.x + p.wide - startOf(0) - 0.9) / (pe - startOf(0) - 0.9)) - 0.1), from: run0 + 0.1 }
    for (let i = 1; i < La.times.length; i++) (La.times as number[])[i] = Math.max(La.times[i]!, La.times[i - 1]! + 0.004)
    for (const t of [...rights, ours + 0.8]) s.at(t, () => c.mark('right'))
    const follow = (t: number) => startOf(0) + 1.75 + (share(t) - 0.98) * 2.75
    // ── The last one ─────────────────────────────────────────────────────
    const eq = then + 4.05, go = eq - 3.6, Lt = trackLapse(eq), cam = trackCam, hood = eq + 0.28
    for (let i = 0; i < 12; i++) s.at(mix(go + 0.2, eq - 2, i / 12), () => c.mark('run'))
    for (let i = 0; i < 7; i++) s.at(Lt.times[Lt.times.length - 7 + i]! - 0.15, () => c.mark('tap'))
    s.at(hood, () => c.mark('hood'))
    const D = LAST.slice(7), Ld: Lapse = { signs: D, times: [two + 0.48, two + 0.80, two + 1.22], from: two + 0.2 }
    for (const t of Ld.times) s.at(t - 0.22, () => c.mark('finger'))
    const tick: Row = { parts: [['✓', D[2]!.x + D[2]!.wide + 0.14]], foot: NEW + 0.01, high: 0.22, order: 900 }, K = placed(tick, 2), Lk: Lapse = { signs: K, times: [w(5, 3).start + 0.42], from: w(5, 3).start - 0.05 }
    s.at(Lk.from, () => c.mark('check'))
    const done = (t: number) => (t > Lk.from ? lapsed(Lk)(t) : t > two ? lapsed(Ld)(t) : lapsed(Lt)(t))
    const looks = (t: number): [number, number] => { const k = soft(t, hood, hood + 0.35) * (1 - soft(t, two + 1.35, two + 1.7)); return [0.22 + 0.88 * k, -0.10 + 0.46 * k] }
    const A: Visit = { signs: [{ at: D[2]!, from: Ld.times[1]! + 0.05, to: Ld.times[2]! }], stop: two - 3, go: two + 1.75, back: [[two - 3, two + 1.3, 0.66, 0.46]] }, N: Visit = { signs: [{ at: K[0]!, from: Lk.from, to: Lk.times[0]! }], stop: Lk.from - 0.35, go: Lk.times[0]! + 0.75, pace: 1.5 }
    const who = (t: number): Actor[] => {
        const f = frameOf(t), last = visitor(A, t), next = visitor(N, t)
        if (f < eq + 0.06) { const q = lapser(Lt, t, { stay: 0.1 }); return [q, { ...q, show: 0 }] }
        if (f < Ld.times[2]! + 0.25) return [rested(lapser(Ld, Math.max(t, two + 0.21), { head: () => looks(t) }), soft(t, two - 0.45, two + 0.15)), { ...next, show: f > Ld.times[2]! - 0.2 ? 1 : 0 }]
        return [last, next]
    }
    // ── It copied ────────────────────────────────────────────────────────
    const copied = did - 0.15, gl = w(6, 11).start - 0.30, H = 17, box: Box = { x: -30, y: -18, w: 64, h: 36, nx: 900, ny: 506 }, o8 = written('8', 9.2, -H / 2, H, 1), o25 = written('25', -19, -H / 2, H, 0), n0 = written('0', -5.2, -H / 2, H, 2), n3 = written('3', -19, -H / 2, H, 2)
    const cut = (t: number) => lin(t, gl + 0.25, gl + 1.05), writes = w(6, 14).start + 0.05
    s.at(gl + 0.25, () => c.mark('cut'))
    const R3 = rowWith('275 + 13 = 308'), D3 = placed(R3, 1).slice(-3), L3: Lapse = { signs: D3, times: [w(6, 16).start + 0.22, w(6, 16).start + 0.55, w(6, 16).end + 0.02], from: writes + 0.1 }
    for (const t of L3.times) s.at(t - 0.2, () => c.mark('finger'))
    const bent: Row = { ...TOP, parts: TOP.parts.map(([t, a], i) => [i === 10 ? '245 + 13 = 308' : t, a] as const) }
    // ── Seventy ──────────────────────────────────────────────────────────
    const av = only - 0.2, sweep = w(7, 12).start - 0.3
    const state = (t: number) => { const out_ = new Float32Array(280); FOUR70.forEach((m, i) => { const k = Math.floor(i / 2), at = sweep + k * 0.085; out_[i * 4] = m.old ? soft(t, w(7, 1).start - 0.1 + k * 0.1, w(7, 1).start + 0.3 + k * 0.1) : 0; out_[i * 4 + 1] = soft(t, at, at + 0.3); out_[i * 4]! *= 1 - out_[i * 4 + 1]!; out_[i * 4 + 3] = 1; void m }); return out_ }
    void path
    shots(s, c, [
        [0, () => [road({ name: 'plank', text: [TOP], to: 36, day, props: plankAt(4.5, down), crumbs: puff, camera: fly({ eye: [-0.55, 2.2, 1.30], target: [-2.15, 4.75, 1.12], lens: 1420, focus: [-1.98, 4.5, 1.1] }, { eye: [-0.75, 2.6, 1.30], target: [-2.15, 4.75, 1.14], lens: 1500, focus: [-1.98, 4.5, 1.1] }, t0, yes, { aperture: 0.005 }), fibre: FIBRE })]],
        [yes - 0.15, () => [road({ name: 'yes', text: [TOP, SAYS], to: 36, day, done: (t) => lapsed(Ly, 400)(t), props: plankAt(1.95, () => -0.10), actors: (t) => [lapser(Ly, t, { stay: 0.06 })], camera: fly({ eye: [-0.45, 0.95, 1.46], target: [-2.60, 2.75, 1.40], lens: 1330, focus: [-2.7, 2.7, 1.4] }, { eye: [-0.45, 1.75, 1.46], target: [-2.65, 3.35, 1.40], lens: 1330, focus: [-2.7, 3.2, 1.4] }, yes, adds, { aperture: 0.005 }) })]],
        [run0, () => [road({ name: 'adds', text: [TOP, R], to: 36, day, done: lapsed(La), fibre: FIBRE, actors: (t) => [lapser(La, t, { stay: 0.1 })], camera: (t) => { const p = atWall(follow(t), { off: 1.2, behind: 1.6 }); return { eye: p.eye, target: p.target, lens: p.lens!, focus: p.focus!, aperture: 0.005 } } })]],
        [go, () => [road({ name: 'last', text: [TOP, R, tick], to: 36, day, done, fibre: FIBRE, actors: who, crumbs: crumbs([asOne(Ld), asOne(Lk)]), line: { x: -1.65, go: (t) => 1.36 * (t - go) + stopY - 10, first: 7, last: 14 }, camera: (t) => cam(t - eq) })]],
        [copied, () => [road({ name: 'copied', text: [TOP, R, tick], to: 36, day, fibre: FIBRE, camera: fly({ ...atWall(stopY - 0.12, { off: 0.95, behind: 1.12, high: 1.50, z: 1.56, ahead: 0 }), lens: 1330 }, { ...atWall(stopY - 0.14, { off: 0.72, behind: 0.84, high: 1.66, z: 1.66, ahead: 0 }), lens: 1330 }, copied + 0.6, w(6, 10).end, { aperture: 0.003 }), dust: [startOf(10), startOf(10) + 8, 200] })]],
        [gl, () => [near({ name: 'bend', box, still: [...o8, ...n3], old: o25, cut: n0, done: cut, rub: { way: wayOf([[-20, -8.5], [-9, -8.0], [-20, -6.4], [4, -8.4], [-6, -6.4], [5, -5.6], [-20, -4.2], [5, -3.4], [-19, -2.0], [4.5, -1.0], [-18, 0.4], [4.8, 1.4], [-19, 2.6], [5.4, 3.6], [-19, 4.8], [5.6, 5.8], [-20, 7.0], [5.6, 8.0], [-19, 9.0], [5, 9.6]]), per: 10, done: () => 1 }, gloves: gloveAt({ rub: () => 1, cut, gone: -2, comes: gl + 0.16, leaves: gl + 1.15, lines: n0, way: wayOf([[0, 0], [1, 0]]) }), crystals: { at: [-2, 0, 0], count: 700 }, camera: (t) => ({ eye: [mix(9, 8, lin(t, gl, writes)), mix(-52, -50, lin(t, gl, writes)), -4], target: [-1.5, 0, 0], lens: 2340, focus: [0, -0.6, 0], aperture: 0.2 }) })]],
        [writes, () => [road({ name: 'again', text: [bent, R3], to: 36, day, done: lapsed(L3), actors: (t) => [lapser(L3, t, { head: () => looksUp(t, writes) })], crumbs: crumbs([asOne(L3)]), camera: fly(atWall(stopY, STOP), atWall(stopY + 0.02, { ...STOP, off: 1.32, behind: 1.10 }), writes, only, { aperture: 0.005 }) })]],
        [av, () => [slabs({ name: 'seventy', sums: FOUR70.map(() => '✓'), says: FOUR70.map((m) => m.says), state, camera: (t) => { const q = mix(-3.4, 30, 0.12 * lin(t, av, sweep) + 0.88 * soft(t, sweep - 0.6, c.end + 1.2)); return { eye: [0.12, q, 1.60], target: [0.02, q + 6, 1.02], lens: 1600, focus: 6, aperture: 0.004 } } })]],
    ])
    void beatsOf; void faceAt; void OLD_SUM; void before; void visitor
}
/** The same seventy walls, with the four that end like this one among the first. */
const FOUR70 = (() => { const four = WALLS70.filter((m) => m.old), rest = WALLS70.filter((m) => !m.old), out_ = [...rest]; [1, 4, 7, 10].forEach((at, k) => out_.splice(at, 0, four[k]!)); return out_ })()
const rowWith = (last: string): Row => { const r = BOTTOM(CHECK_US); return { ...r, parts: r.parts.map(([t, a], i) => [i === 10 ? last : t, a] as const) } }
const looksUp = (t: number, at: number): [number, number] => { const k = soft(t, at - 0.2, at + 0.1) * (1 - soft(t, at + 0.9, at + 1.2)); return [0.22 + 0.88 * k, -0.10 + 0.46 * k] }
export const asOne = (l: Lapse): Visit => ({ signs: l.signs.map((at, i) => ({ at, from: i ? l.times[i - 1]! + 0.05 : l.from, to: l.times[i]! })), stop: 0, go: 0 })
