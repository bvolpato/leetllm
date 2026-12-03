// The test: only the learning rate is changed, from 0.05 to 0.2, and the block is thrown from wall to wall.
import { across, LARGE, lossAt, SMALL, type Step } from './data'
import { block, boxes, cutView, dash, go, inCut, inPlace, jump, lerp, lerp3, mixCut, section, smooth, strokes, type Cut, type Node } from './draw'
import { ride } from './b_model'
import { dusk, WHEEL } from './e_step'
import { standing } from './d_slope'
import { aim, asked, burst, fx, land, onFace, puff, shaken, shatter, type P3, type View } from './land'
import { type Pic } from './kit'
import { beam, discs, eyeOf, halo, hash, letterPath, line, painted, say, sheet, tag } from './paint'
import { cue, row } from './times'

const inU = ([a, b, loss]: Step): [number, number] => [across(a, b), loss], J = LARGE.slice(0, 5).map(inU), FIRST = inU([19.08, 6.65, lossAt(19.08, 6.65)])
// ── One thing is changed ────────────────────────────────────────────────────
const test = cue('rate 0', -0.1), turn = cue('rate 0 0.2', -0.2), side = cue('rate 1', -0.2), four = cue('rate 1 four'), leap = cue('rate 2 jumps', -0.15), steep = cue('rate 3 the wall'), longer = cue('rate 3 longer'), second = cue('rate 4', -0.1)
const wheelPic: Pic = {
    set: 'canyon', at: test,
    back: (t) => { const v = ride(t, [[0, 1, { ...WHEEL, k: 2600, az: 108, x: -440 }], [test, 3.5, WHEEL]]), m = dusk(v, t, 0.9); standing(0.36, 0.5); fx({ yaw: 30, wheel: { turn: 0.26 * go(t, turn, 0.3), word: t > turn + 0.12 ? 7 : 6, lit: 1 } }); return m },
    front: (t) => [...say(t, 'rate.test', 440, -280, '#fff3d6', { lines: ['test: only the', 'learning rate'] }), ...say(t, 'rate.02', 460, 180, '#ffe08a')],
}
// ── The jumps ───────────────────────────────────────────────────────────────
const NEAR: Cut = { k: 8.4, x: -250, y: 400 }, FAR: Cut = { k: 1.42, x: -120, y: 420 }, MAC: Cut = { k: 19, x: 120 - J[1]![0] * 19, y: -60 + J[1]![1] / 400 * 19 }
export const HITS = [leap + 1.4, row('rate.8h').on - 0.25, row('rate.1d').on - 0.12] as const
const third = HITS[2] - 1.25
/** A paper card that is nailed to the rock, or hangs at a thing. */
export function card(v: View, text: string, at: P3, size: number, a: number, yaw = 18.63, tilt = 0.05): Node[] {
    if (a < 0.01) return []
    const eye = eyeOf(v), c = Math.cos(yaw * Math.PI / 180), s = Math.sin(yaw * Math.PI / 180), right: P3 = [c * Math.cos(tilt), s * Math.cos(tilt), -Math.sin(tilt)], up: P3 = [c * Math.sin(tilt), s * Math.sin(tilt), Math.cos(tilt)], w = size * (text.length * 0.56 + 1.1)
    return [...sheet(eye, { at, right, up }, w, size * 1.9, a, { shadow: [size * 0.10, 0, 0], thick: size * 0.04 }), ...painted(eye, text, { at: [at[0], at[1] - 0.01 * size, at[2]], right, up, size }, '#1b130a', a)]
}
const jumps: Pic = {
    set: 'canyon', at: side,
    back: (t) => {
        const z = smooth((t - second + 0.1) / 1.3), zm = smooth((t - steep + 0.6) / 1.1) * (1 - smooth((t - longer + 0.3) / 1.1)), jolt = (w: number, px: number) => (t > w && t < w + 1 ? px * Math.exp(-(t - w) * 6) * Math.sin((t - w) * 60) : 0), c1 = mixCut(mixCut(NEAR, MAC, zm), FAR, z)
        // The third jump goes up between the two walls, and we go up with it, at the same scale.
        const u3 = go(t, HITS[2] - 1.15, 1.2), up3 = u3 > 0.001 ? Math.max(0, -120 - jump(c1, J[2]!, J[3]!, 200, u3).head[1]) : 0, x3 = -170 * smooth(up3 / 2500), c: Cut = { ...c1, x: c1.x + x3 + jolt(HITS[0], 22) + jolt(HITS[1], 26) + jolt(HITS[2], 28), y: c1.y + up3 + jolt(HITS[0], 14) + jolt(HITS[1], 14) + jolt(HITS[2], 14) }, v = cutView(c), eye = eyeOf(v), out: Node[] = []
        section(c, 0)
        fx({ dark: 0.62 + 0.18 * go(t, leap - 0.5, 0.5), face: false, flash: HITS.reduce((m, w, i) => m + (t > w ? [0.28, 0.34, 0.4][i]! * Math.exp(-(t - w) * 7) : 0), 0) })
        const at = (n: number) => inCut(c, ...J[n]!), f = inCut(c, ...FIRST), s0 = at(0), before = 1 - go(t, leap - 0.2, 0.4)
        if (before > 0.01) { const w = f[0] - s0[0], y = s0[1] - 130, q = go(t, four - 0.1, 1.0), g = go(t, side + 0.3, 0.6); out.push(...strokes(dash([s0[0], y], [s0[0] + w * g, y], 18), '#dbe4f0', 11, before), ...boxes([[s0[0], y, 6, 44], [s0[0] + w * g, y, 6, 44]], '#dbe4f0', before * g), ...[1, 2, 3, 4].flatMap((n) => { const e = Math.max(0, Math.min(1, q * 4 - n + 1)); return e > 0.01 ? [...beam([[s0[0] + w * (n - 1), y - 92], [s0[0] + w * (n - 1 + e) - 5, y - 92]], 7, before), ...boxes([[s0[0] + w * (n - 1 + e), y - 92, 6, 44]], '#ffe08a', before)] : [] })) }
        const arcs: readonly (readonly [number, number, number, number, number])[] = [[0, 1, 6, leap, 1.5], [1, 2, 60, HITS[1] - 1.15, 1.2], [2, 3, 200, HITS[2] - 1.15, 1.2]]
        let head: [number, number] = s0
        for (const [p, q, rise, when, long] of arcs) { const u = go(t, when, long); if (u < 0.005) continue; const j = jump(c, J[p]!, J[q]!, rise, u); out.push(...beam(j.line, 11, u < 0.99 ? 1 : 0.7)); for (const n of [10, 20, 30]) if (u > 0.9) out.push(...halo(j.line[n]![0], j.line[n]![1], 260, '#ff9a3c', 0.16)); head = j.head }
        const S = lerp(100, 190, zm) / c.k
        HITS.forEach((when, i) => { const p = J[i + 1]!, way = i % 2 ? 1 : -1, P = inPlace(p[0], -29.8, p[1] / 400), px = 1 / c.k; if (t < when) return; burst(P, t - when, 90 * px, [way * 0.8, -0.3, 0.3], ['stone', 'dust']); shatter(P, t - when, 22 * px, 420 * px, [way * 0.8, -0.5, 0.7], 22, i, 1.8); out.push(...halo(...inCut(c, p[0], p[1]), 380, '#ffb84e', Math.exp(-(t - when) * 3))) })
        const bx = head[0], by = head[1], P = inPlace((bx - c.x) / c.k, -30.5, (c.y - by) / c.k)
        block(P[0], P[1], S * (by < -640 ? 0 : 1), { z: (P[2] + 0.05 * S) * 400, warm: 0.8, foot: false })
        out.push(...halo(bx, by - 30, 150, '#ffb84e', t > leap ? 0.8 : 0.35))
        const st = go(t, steep - 0.1, 0.5) * (1 - go(t, second, 0.3)), lg = go(t, longer - 0.1, 0.7) * (1 - go(t, second, 0.3))
        if (st > 0.01) { const p = J[1]!, s = 18.02 * p[0] / 400, l = Math.hypot(1, s), q = at(1); out.push(...halo(q[0] - 60, q[1] + 100, 240, '#4f8dff', 0.7 * st), ...beam([q, [q[0] - 250 / l * st, q[1] + 250 * s / l * st]], 15, st, '#4f8dff', '#dce8ff')); if (lg > 0.01) out.push(...strokes(dash([q[0] - 20, q[1] - 120], [q[0] - 20 - 1000 * lg, q[1] - 120], 24), '#ffe08a', 9, lg)) }
        out.push(...card(v, row('rate.5h').text, inPlace((490 - NEAR.x) / NEAR.k, -30.5, (NEAR.y - 150) / NEAR.k), 92 / NEAR.k, tag(t, 'rate.5h', { off: steep - 0.5 }).a), ...card(v, row('rate.8h').text, inPlace((-560 - FAR.x) / FAR.k, -30.5, (FAR.y - 60) / FAR.k), 88 / FAR.k, tag(t, 'rate.8h', { off: third }).a, 18.63, -0.05), ...card(v, row('rate.1d').text, inPlace((600 - c.x) / c.k, -30.5, (c.y - 130) / c.k), 88 / c.k, tag(t, 'rate.1d', { off: THIRTEEN + 0.01 }).a))
        return out
    },
    front: (t) => [...say(t, 'rate.guess', 480, -220, '#ffe08a'), ...say(t, 'rate.longer', 470, 345, '#fff3d6', { size: 60 })],
}
// ── Jump 13 and 14 ──────────────────────────────────────────────────────────
/** All is silent when we come over the weather, and the block hits before the voice says which jump it is. */
export const THIRTEEN = cue('rate 4 end') - 0.76, HIT13 = THIRTEEN + 0.62, NAIL13 = cue('rate 5 in 38', -0.06), FOURTEEN = cue('rate 5 Jump 14', -0.1), NAIL14 = cue('rate 5 98', -0.06)
/** Far from the mouth of the canyon: the last jumps at their true proportions, 2.6 times as wide and 6.8 times as high as the one before. The walls are smaller than those of the run. */
export const FARV: View = { az: 18.63, el: 1.5, k: 7.9, a: 13.9, b: 29, z: 17000, x: -400, y: 74, far: 1.2 }
const US = [-0.52, 1.36, -3.53, 9.17, -23.85, 62], on13 = (u: number): P3 => inPlace(u, -30, 9.0101 * u * u / 400), FACE_ = -2.6
export function nest(t: number, v: View, when: readonly number[], size = 8, away: P3 | null = null): Node[] {
    const eye = eyeOf(v), out: Node[] = []
    land(v, { box: { a0: -300, a1: 300, b0: -2, b1: 400, low: -1e6 }, seams: 0 })
    fx({ face: false, rim: 66, rimUp: 34, hills: 1, mood: { sunAt: [-0.82, -0.34, 0.27], sunColor: [6.6, 3.0, 1.05], skyHigh: [0.040, 0.060, 0.15], skyLow: [0.34, 0.20, 0.19], frontUp: 0.10, sunGlow: 1, curtains: 0.8, frontDark: [0.018, 0.020, 0.046], frontPale: [0.17, 0.10, 0.14], shelf: 1, rainFar: 0.6, skyLight: 0.46, hazeOf: 0.0022, bounce: [0.20, 0.11, 0.08], cloudColor: [0.62, 0.48, 0.52] }, cloud: 0.05, deck: 6 })
    let head = on13(US[0]!)
    const hit = t - when[4]! - 0.9, b = Math.floor(t * 0.7), ph = hit > 0 && hit < 1.2 ? hit * 0.9 : t * 0.7 - b, strong = hit > 0 && hit < 1.2 ? 1.6 : 0.8, fl = ph < 0.4 ? Math.exp(-ph * 7) * strong : 0, seed = hit > 0 && hit < 1.2 ? 5 : b, bolt = (x: number, y: number, n: number, q: number) => { const pts: [number, number][] = [[x, y]]; for (let i = 1; i <= n; i++) pts.push([pts[i - 1]![0] + (hash(i + q) - 0.45) * 26, y + i * 13]); return pts }, bx = -116 + 96 * hash(seed + 2)
    if (fl > 0.02) { const main = bolt(bx, -440, 19, seed * 13); out.push(...halo(bx, -250, 460, '#aab8ff', Math.min(1, 0.6 * fl)), ...beam(main, 3.2, Math.min(1, fl), '#9fb4ff', '#ffffff'), ...line([main[6]!, ...bolt(main[6]![0] + 14, main[6]![1] + 12, 7, seed * 7 + 3)], '#eef2ff', 2, Math.min(1, 0.8 * fl)), ...line([main[10]!, ...bolt(main[10]![0] - 22, main[10]![1] + 10, 5, seed * 5 + 1)], '#eef2ff', 1.6, Math.min(1, 0.7 * fl))); if (hit > 0 && hit < 1.2) fx({ flash: 0.35 * fl }) }
    for (let n = 0; n + 1 < US.length; n++) { const u = go(t, when[n]!, n < 4 ? 0.5 : 0.9); if (u < 0.01) break; const p = on13(US[n]!), q = on13(US[n + 1]!), hop = 0.20 * Math.abs(US[n + 1]! - US[n]!), f = (w: number): P3 => [lerp(p[0], q[0], w), lerp(p[1], q[1], w), lerp(p[2], q[2], w) + 4 * w * (1 - w) * hop]; out.push(...beam(Array.from({ length: 61 }, (_, i) => eye(f(u * i / 60 * (n === 4 ? 0.955 : 1)))), [2, 2.5, 3.5, 5.5, 9][n]!, [0.5, 0.6, 0.7, 0.85, 1][n]!)); head = f(u) }
    out.push(...halo(...eye(inPlace(0, -30, 0.4)), 60, '#ffb84e', 0.8))
    const H = away ?? head, off = !away && hit > 0 && H[0] > 13.9 ? -4.5 : 0, R = on13(62)
    // The steepness where it lands: the rock itself glows along the wall, and breaks.
    if (hit > 0) { const steep = Math.min(1, hit / 0.3), w = (u: number) => eye(inPlace(u, (-31.4 - 0.3194 * u) / 0.9476, 9.0101 * u * u / 400)); out.push(...beam(Array.from({ length: 21 }, (_, i) => w(62 - 15 * steep * i / 20)), 11, 0.95, '#ff6a1e', '#ffe0b0')); asked.now!.bursts.push({ at: R, since: hit, size: 16, kind: 'stone', way: [-0.8, 0, 0.4] }); burst([R[0] + 2, FACE_, R[2] - 6], hit, 6, [-0.6, -0.4, 0.5], ['dust']); shatter([R[0] + 1, FACE_ - 1, R[2] - 2], hit, 4.2, 34, [-0.8, -0.3, 0.6], 34, 11, 2.6); asked.now!.craters.push([R[0] + 3, FACE_, R[2] - 4, 10]) }
    out.push(...halo(...eye([H[0] + off, H[1], H[2] + 3.5]), 150, '#ff9a3c', 0.85))
    block(H[0] + off, H[1] - 4, size, { z: (H[2] + 0.5) * 400, warm: 1, foot: false })
    for (let i = 0; i < 4; i++) puff(inPlace(-30 + i * 22, 300, 40 + 12 * hash(i + 60)), 60, 0.85, i + 40)
    for (let i = 0; i < 12; i++) puff([on13(62)[0] - 130 + i * 15, on13(62)[1] + 60 + 90 * hash(i + 3), 78 + 30 * hash(i)], 22 + 16 * hash(i + 9), 0.5, i)
    return out
}
export function nailed(v: View, lines: readonly string[], x: number, y: number, size: number, u: number, from: readonly [number, number] = [x, y], tilt = -0.03, since = 9): Node[] {
    if (u < 0.01) return []
    const eye = eyeOf(v), at = lerp3(onFace(v, from[0], from[1], FACE_), onFace(v, x, y, FACE_), u), one = eye(at), two = eye([at[0] + 1, at[1], at[2]]), px = Math.hypot(two[0] - one[0], two[1] - one[1]), S = size / px, w = S * (Math.max(...lines.map((s) => letterPath(s).w)) / 100 + 1.2), h = S * (lines.length * 1.22 + 0.75), a = tilt + (1 - u) * 1.2, right: P3 = [Math.cos(a), 0, Math.sin(a)], up_: P3 = [-Math.sin(a), 0, Math.cos(a)], out: Node[] = [], top = (dx: number, dz: number): P3 => [at[0] + right[0] * dx + up_[0] * dz, at[1] - 0.2, at[2] + right[2] * dx + up_[2] * dz]
    const nail = top(0, h * 0.40)
    if (u > 0.98) {
        asked.now?.craters.push([nail[0], nail[1], nail[2], S * 1.25])
        shatter([nail[0], nail[1] - 0.4, nail[2]], since, S * 0.55, S * 7, [0, -0.9, 0.4], 18, 7, 1.6)
    }
    out.push(...sheet(eye, { at, right, up: up_ }, w, h, 1, { shadow: [S * 0.14, 0, -S * 0.12], thick: 0 }), ...lines.flatMap((s, i) => painted(eye, s, { at: top(0, ((lines.length - 1) / 2 - i) * S * 1.22 - S * 0.12), right, up: up_, size: S }, '#1b130a')))
    const n = eye(nail)
    return [...out, ...discs([[n[0] + 3, n[1] + 4, 9]], '#000000', 0.5), ...discs([[n[0], n[1], 8]], '#3b342c', 1), ...discs([[n[0] - 2, n[1] - 2, 3]], '#d8cbb4', 1)]
}
/** Off the card, in the fog. */
const scaleNote = (t: number) => say(t, 'rate.scale', -600, 450, '#2a1408', { size: 44 })
const two13 = (id: string) => { const [a, b] = row(id).text.split(': '); return [`${a}:`, b!] }
const W13 = [THIRTEEN - 2.4, THIRTEEN - 2, THIRTEEN - 1.6, THIRTEEN - 1.1, HIT13 - 0.9] as const
const high: Pic = {
    set: 'canyon', at: THIRTEEN,
    back: (t) => {
        const u14 = go(t, FOURTEEN, 1.0), v = shaken({ ...FARV, k: lerp(7.1, 7.9, smooth((t - THIRTEEN) / 4)), y: lerp(40, 74, smooth((t - THIRTEEN) / 4)) + 190 * smooth((t - FOURTEEN) / 1.4) }, t - HIT13, 22), eye = eyeOf(v), R = on13(62), Q = inPlace(-86, -30, 176), f = (w: number): P3 => [lerp(R[0] - 4, Q[0], w), lerp(R[1], Q[1], w), lerp(R[2], Q[2], w) + 4 * w * (1 - w) * 26], fly13 = smooth((t - NAIL13 + 0.45) / 0.45), gone13 = smooth((t - FOURTEEN - 0.05) / 0.5), fly14 = smooth((t - NAIL14 + 0.45) / 0.45)
        const out = nest(t, v, W13, 8, u14 > 0.01 ? f(u14) : null)
        if (gone13 < 0.99) out.push(...nailed(v, two13('rate.38'), 560, 150 + 700 * gone13 * gone13, 88, fly13, [80, -160], -0.03 - 0.5 * gone13, t - NAIL13))
        if (u14 > 0.01) out.push(...beam(Array.from({ length: 61 }, (_, i) => eye(f(u14 * i / 60))), 10, 1))
        if (fly14 > 0.01) out.push(...nailed(v, two13('rate.98'), 560, 210, 88, fly14, [205, -60], 0.03, t - NAIL14))
        return out
    },
    front: (t) => say(t, 'rate.scale', -720, -410, '#2a1408', { size: 44 }),
}
export { two13 }
// ── It was the learning rate ────────────────────────────────────────────────
const it = cue('rate 6', -0.2), large = cue('rate 6 Too large', -0.15), small = cue('rate 6 Too small', -0.15)
const answer: Pic = {
    set: 'canyon', at: it,
    back: (t) => { const v = ride(t, [[0, 1, { ...WHEEL, k: 3200 }], [it, 3, { ...WHEEL, k: 4600, x: -380 }]]), m = dusk(v, t, 0.82); standing(0.36, 0.5); fx({ yaw: 30, wheel: { turn: 0.26, word: 7, lit: 1 } }); return m },
    front: (t) => say(t, 'rate.it', 470, -40, '#ffe08a', { lines: ['the number:', 'learning rate'], off: large, size: 84 }),
}
const flies: Pic = { set: 'canyon', at: large, back: (t) => nest(t + 20, { ...FARV, k: lerp(8.4, 8, smooth((t - large) / 3)), x: -120 }, [0, 0, 0, 0, 0]), front: (t) => say(t, 'rate.large', -560, -380, '#1d0d10', { off: small, size: 64 }) }
const CR: View = { az: 30, el: 16, k: 96, a: 1.6, b: 1.0, z: lossAt(1, 0.6), x: -220, y: 40, far: 0.8 }
const creeps: Pic = {
    set: 'canyon', at: small,
    back: (t) => { const m = Math.max(0, t - small) * 13, n = Math.min(60, Math.floor(m)), [a, b, l] = SMALL[n]!, w = smooth((t - small) / 3.2), v: View = { ...CR, a: a + 0.6, b: b + 0.3, z: l, k: lerp(150, 96, w), x: -120, y: 130 }; land(v, {}); fx({ dark: 0.50, hills: 1, mood: { sunColor: [2.6, 1.5, 0.75], sunAt: [0.80, -0.45, 0.30] } }); block(a, b, 1.35, { warm: 0.5 + 0.5 * Math.abs(Math.sin(m * Math.PI)), z: l }); const pts = SMALL.slice(0, n + 1).map(([p, q, z]) => aim(v, p, q, z)); return [...discs(pts.map(([x, y]) => [x, y, 10] as const), '#ff9a3c', 0.30), ...discs(pts.map(([x, y]) => [x, y, 5] as const), '#fff1c4', 1)] },
    front: (t) => say(t, 'rate.small', 430, -300, '#fff3d6', { lines: ['too small:', 'thousands of steps'] }),
}
export const RATE: Pic[] = [wheelPic, jumps, high, answer, flies, creeps]
void lerp3
