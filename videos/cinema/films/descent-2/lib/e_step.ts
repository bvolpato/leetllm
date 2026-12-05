// Question three: how far? The learning rate, one step calculated, and the slide down the wall.
import { rect } from 'vizmatic/stage'
import { lossAt, PLAIN, slopes } from './data'
import { arrow, block, during, go, ground, lerp, lerp3, Node, plank, polyPath, smooth, strokes, thousands } from './draw'
import { AIR2, START } from './c_canyon'
import { lamp, MACRO, planks, standing } from './d_slope'
import { ride } from './b_model'
import { ALL, aim, asked, burst, fx, held, land, mixView, OPEN, shaken, shatter, type P3, type View } from './land'
import { type Pic } from './kit'
import { beam, eyeOf, free, halo, line, painted, say, screen, sparks } from './paint'
import { RAKE } from './solid'
import { cue, row } from './times'

const S = slopes(0, 0), L2 = Math.hypot(S[0], S[1])
// ── The wheel ───────────────────────────────────────────────────────────────
const q3 = cue('step 0', -0.1), choose = cue('step 1 We choose'), five = cue('step 1 0.05', -0.1), all = cue('step 1 for all'), step = cue('step 1 Subtract'), hot = cue('step 2 The slope'), is = cue('step 2 the step')
/** The brass wheel on the east side of the block, straight on: from the east. */
export const WHEEL: View = { az: 120, el: 4, k: 4300, a: 0.163, b: 0.0775, z: START + 54 + 54.7, x: -400, y: 20, far: 0.9 }
const ROUND: View = { ...MACRO, az: 76, el: 12, k: 1000, a: 0.16, b: 0, z: START + 60, x: -360, y: 20, far: 1.0 }
/** The last sun goes along the wall, and the lamp still hangs at the block. */
export const dusk = (v: View, t: number, dark = 0.72): Node[] => { land(v, { seams: 0.9 }); const m = lamp(v, t, 1, dark); fx({ mood: RAKE }); return m }
const wheelPic: Pic = {
    set: 'canyon', at: q3,
    back: (t) => {
        const v = ride(t, [[0, 1, { ...MACRO, x: -420, az: 34 }], [q3, 3, { ...MACRO, x: -420 }], [choose - 0.4, 1.3, ROUND], [choose + 0.45, 1.4, WHEEL], [step - 0.2, 1.6, { ...WHEEL, k: 2900, x: -480 }]]), out: Node[] = [...dusk(v, t, 0.72 + 0.20 * go(t, choose, 1.5))]
        standing(0.36, 0.5)
        fx({ yaw: 30, wheel: { turn: 0.26 * (1 - go(t, five - 0.1, 0.35)), word: t > five - 0.05 ? 6 : -1, lit: go(t, five, 0.4) } })
        if (v.k < 2200) planks()
        const w = go(t, all - 0.1, 0.7), p = [v.x + 0.066 * v.k, v.y] as const
        if (w > 0.01) for (const y of [-130, 130]) out.push(...beam([p, [lerp(p[0], 330, w), lerp(p[1], y, w)]] as [number, number][], 4, 0.9))
        return out
    },
    front: (t) => { const m = go(t, all - 0.2, 0.6), r = go(t, all - 0.1, 0.35) * (1 - go(t, hot - 0.15, 0.2)); return [...say(t, 'step.q', 440, -300, '#ffe7b0'), ...free('−381.6', lerp(44, 84, m), lerp(520, 460, m), -130, '#9cc4ff', r), ...free('−133', lerp(44, 84, m), lerp(710, 460, m), 130, '#9cc4ff', r), ...say(t, 'step.lr', 380, 350, '#ffe7b0', { lines: ['learning rate:', 'a number that we choose'], off: step - 0.1, on: choose + 1.5 }), ...say(t, 'step.005', 440, -310, '#ffe7b0', { off: step - 0.05 }), ...say(t, 'step.rule', 340, 360, '#fff3d6', { off: hot - 0.15 })] },
}
/** The rate selects one twentieth of the slope magnitude. */
const PARTV: View = { az: 16, el: 24, k: 880, a: 0.42, b: 0, z: START - 120, x: -380, y: 105, far: 1.1 }
const part: Pic = {
    set: 'canyon', at: hot - 0.15,
    back: (t) => {
        const v = ride(t, [[0, 1, { ...PARTV, az: 26, k: 760 }], [hot - 0.15, 3, PARTV]]), eye = eyeOf(v), out: Node[] = [...dusk(v, t, 0.8)], cut = go(t, cue('step 2 times'), 1.1), take = smooth((t - is + 0.15) / 1.0), s = S[0] / 400, l = Math.hypot(1, s), X: P3 = [1 / l, 0, s / l], N: P3 = [-s / l, 0, 1 / l], z0 = (lossAt(0.10, 0.02) + 6) / 400
        standing(0.36, 0.4); planks()
        const at = (u: number, w: number, up: number): P3 => [0.10 + X[0] * u + N[0] * (0.05 + up), 0.02 + w, z0 + X[2] * u + N[2] * (0.05 + up)]
        for (let i = 0; i < 20; i++) {
            const on = cut * 20 > i, mine = i === 0
            if (!on) break
            const g = 0.0035, up = mine ? 0.30 * take : 0, q = [at(i / 20 + g, -0.098, up), at((i + 1) / 20 - g, -0.098, up), at((i + 1) / 20 - g, 0.098, up), at(i / 20 + g, 0.098, up)].map((p) => eye(p)), fresh = Math.exp(-Math.max(0, cut * 20 - i - 1) * 0.5)
            const e0 = eye(at((i + 1) / 20, -0.1, 0.002)), e1 = eye(at((i + 1) / 20, 0.1, 0.002))
            out.push(...line([e0, e1], '#050a18', 5, 0.9))
            if (mine && take > 0.01) out.push(...halo(...eye(at(0.025, 0, up)), 150, '#ffb84e', take), ...screen([new Node(polyPath(q, true)).fill('#ff9a3c', 0.6 * take)]), new Node(polyPath(q, true)).fill('#ffd98a', 0.95 * take), ...line([...q, q[0]!], '#fffaf0', 3, take))
            else { out.push(...screen([new Node(polyPath(q, true)).fill('#6aa2ff', 0.65 * fresh + 0.12 * (1 - take))])); if (take > 0.01) out.push(new Node(polyPath(q, true)).fill('#03060e', 0.6 * take)) }
        }
        return out
    },
    front: (t) => [...say(t, 'step.sum', 450, -290, '#fff3d6', { lines: ['0.05 = 1/20', '−(−381.6) × 0.05 = +19.08'], off: cue('step 3', -0.1) })],
}
// ── Both new weights ────────────────────────────────────────────────────────
const larger = cue('step 3 downhill'), one = row('step.up1').on, two = row('step.up2').on, plus = cue('step 4', -0.1), down = cue('step 4 goes down')
const OVER: View = { az: 14, el: 23, k: 44, a: 11, b: 3, z: 900, x: -270, y: 120, far: 0.95 }
/** The edge with its numbers is that of land 9. The step of weight 1 is a length on it, the step of weight 2 goes to the back. */
const both: Pic = {
    set: 'canyon', at: cue('step 3', -0.1),
    back: (t) => {
        const v = ride(t, [[0, 1, held({ ...AIR2, k: 52, a: 9, b: 4, z: 1500 }, 0, 0, START)], [cue('step 3', -0.1), 1.8, held(OVER, 0, 0, START)], [one - 0.4, 2.2, { ...OVER, k: 47 }], [two - 0.2, 3, { ...OVER, k: 52, az: 18 }]]), eye = eyeOf(v), out: Node[] = [], e = go(t, larger - 0.1, 0.8), a1 = go(t, one, 1.0), a2 = go(t, two, 1.0), L = (a: number, b: number): P3 => [a, b, lossAt(a, b) / 400 + 0.05]
        land(v, { box: OPEN }); fx({ hills: 1, dark: 0.34 })
        block(0, 0, 2.6, { warm: 0.7 })
        plank(0.4, 0.1, 'east', 5.5, 1.2, slopes(2.7, 0)[0], 1 - go(t, one + 0.2, 0.4), { lit: 0.9 * e, z: START + 60 })
        ;[0, 10, 20, 30].forEach((n) => out.push(...painted(eye, String(n), { at: [n, -1.3, 0.4], right: [1, 0, 0], up: [0, 0, 1], size: 1.35 }, '#fff3d6', go(t, cue('step 3', 0.6), 0.4), 'road')))
        // Weight 1: along the edge, with the lines up to the wall. Weight 2: to the back, on the floor.
        if (e > 0.01 && a1 < 0.99) out.push(...beam([eye([0.6, -0.06, 0.02]), eye([0.6 + 7 * e, -0.06, 0.02])], 9, 1 - a1, '#4f8dff', '#dce8ff'))
        out.push(...beam([eye([0, -0.06, 0.02]), eye([19.08 * a1, -0.06, 0.02])], 12, a1 > 0.01 ? 1 : 0), ...line([eye([0, -0.06, 0.02]), eye([0, -0.06, START / 400])], '#fff3d6', 3, 0.6 * go(t, larger - 0.4, 0.5)), ...beam([eye([19.08, -0.06, 0.02]), eye([19.08, -0.06, lossAt(19.08, 0) / 400])], 5, go(t, one + 0.8, 0.3)))
        if (a2 > 0.01) { const pts = Array.from({ length: 21 }, (_, i) => eye(L(19.08, 6.65 * a2 * i / 20))); out.push(...beam(pts, 12, 1)) }
        const g = eye(L(19.08, 6.65 * a2)), lit = go(t, one + 0.9, 0.4)
        out.push(...halo(g[0], g[1], 120, '#ffd98e', 0.9 * lit))
        return out
    },
    front: (t) => [...say(t, 'step.up1', 480, -330, '#fff3d6', { off: plus }), ...say(t, 'step.up2', 480, -220, '#fff3d6', { off: plus })],
}
// The training block remains at the origin. Only the inset illustrates a positive slope.
const map: Pic = {
    set: 'canyon', at: plus,
    back: (t) => {
        const v: View = { az: 24, el: 7, k: 1500, a: 0, b: 0, z: START + 109, x: -500, y: 20, far: 1 }
        land(v, { box: null })
        standing(0.36, 0.6)
        fx({ dark: 0.28, yaw: 30 })
        return []
    },
    front: (t) => {
        const a = during(t, plus, cue('step 5') - 0.35, 0.25)
        const show = go(t, row('step.plus').on, 0.28), move = go(t, down - 0.2, 0.85)
        const high: [number, number] = [640, -50], low: [number, number] = [220, 98]
        const point: [number, number] = [lerp(high[0], low[0], move), lerp(high[1], low[1], move)]
        return [
            rect(764, 105, { fill: '#221b15', stroke: null }).at(-500, -310).opacity(0.88 * a),

            ...free('Our starting weights', 66, -500, -310, '#fff3d6', a),
            rect(918, 706, { fill: '#121e32', stroke: null }).at(428, 0).opacity(0.96 * a),
            ...free('Separate example', 72, 428, -266, '#f8fbff', a),
            ...free('Slope +100', 60, 428, -153, '#ffc08a', a * show),
            ...beam([low, high], 10, a * show, '#ec8340', '#ffe3b6'),
            ...halo(...point, 72, '#ffa432', a * show),
            ...(move > 0.1 ? arrow(high, point, '#fff4d5', 14, a * move) : []),
            ...free(row('step.5').text, 67, 428, 216, '#ffdc8c', a * go(t, down - 0.05, 0.28)),
        ]
    },
}
// ── The slide ───────────────────────────────────────────────────────────────
/** The block goes while the voice says where to. Then all is silent and slow, and it lands. */
export const go0 = cue('step 5 the block', -0.1), HUSH = cue('step 5 end') - 1.08, LAND_ = HUSH + 0.62
const moved = cue('step 5 from'), was = cue('step 6'), now = cue('step 6 Now'), again = cue('step 7', -0.1), feel = cue('step 7 feel'), take = cue('step 7 take')
export const fallAt = (t: number): number => { const x = Math.max(0, Math.min(1, (t - go0) / (HUSH - go0))); return t < HUSH ? 0.925 * x ** 2.3 : Math.min(1, 0.925 + 0.075 * (t - HUSH) / (LAND_ - HUSH)) }
export const chase = (a: number, b: number, l: number, u: number): View => ({ az: lerp(36, 52, u), el: lerp(17, 5, u), k: lerp(150, 118, u), a, b, z: l, x: lerp(-330, -120, u), y: lerp(-30, 210, u), far: 0.62 })
/** On the wall at a place: to the right for the camera, and up the wall. Letters lie so on the stone. */
const onWall = (v: View, a: number, b: number): { right: P3; up: P3 } => { const g = [(3.6 * (3.6 * a + b - 79) + 1.8 * (1.8 * a + b - 54)) / 400, ((3.6 * a + b - 79) + (1.8 * a + b - 54)) / 400] as const, ln = Math.hypot(g[0], g[1], 1), N = [-g[0] / ln, -g[1] / ln, 1 / ln] as const, az = v.az * Math.PI / 180, c = [Math.cos(az), Math.sin(az), 0] as const, d = c[0] * N[0] + c[1] * N[1], r = [c[0] - N[0] * d, c[1] - N[1] * d, -N[2] * d] as const, l = Math.hypot(...r), R: P3 = [r[0] / l, r[1] / l, r[2] / l]; return { right: R, up: [N[1] * R[2] - N[2] * R[1], N[2] * R[0] - N[0] * R[2], N[0] * R[1] - N[1] * R[0]] } }
/** The letters stand up where the wall gets flat. */
const tip = (p: P3, u: number): P3 => { const q = lerp3(p, [0, 0, 1], u), l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l] }
const slide: Pic = {
    set: 'canyon', at: cue('step 5', -0.1),
    back: (t) => {
        const u = fallAt(t), a = 19.08 * u, b = 6.65 * u, l = lossAt(a, b), near = chase(a, b, l, u), pull = smooth((t - was - 0.2) / 2.2), c = { ...OPEN, a0: -60, a1: 90, b0: lerp(-19, 0, smooth((pull - 0.5) * 2)) }, slow = go(t, HUSH, 0.3), v = shaken(mixView(mixView({ ...near, k: near.k * (1 + 0.22 * slow * (1 - go(t, LAND_, 0.5))) }, { ...chase(0, 0, START, 0), k: 100 }, 1 - smooth((t - cue('step 5')) / 0.8)), AIR2, pull), t - LAND_, 34), eye = eyeOf(v), out: Node[] = [], run = t > go0 + 0.2 && t < LAND_
        land(v, { box: pull > 0.5 ? c : ALL })
        fx({ litLoss: run ? l : -1, dark: 0.16, hills: 1, roll: t < LAND_ ? Math.atan((slopes(a, b)[0] * 0.95 + slopes(a, b)[1] * 0.3) / 400 * 0.75) : 0 })
        block(a, b, lerp(1.9, 2.6, pull), { warm: run ? 1 : 0.6, foot: pull > 0.5 })
        const at = (d: number): P3 => { const p = Math.max(0, a - S[0] / -L2 * d), q = Math.max(0, b - S[1] / -L2 * d); return [p, q, lossAt(p, q) / 400] }, fast = Math.min(1, Math.max(0, (fallAt(t) - fallAt(t - 0.1)) / 0.05))
        if (run) for (let i = 0; i < 7; i++) { const w = at(2.0 + i * 1.1); asked.now!.bursts.push({ at: [w[0] - 0.3, w[1] - 0.2, w[2] + 0.25], since: 0.22 + i * 0.20, size: 0.75, kind: 'dust', way: [-0.6, 0, 0.5] }) }
        if (u > 0.005) out.push(...beam(ground(v, [0, 0], [a, b], 1 - Math.min(0.7, 1.15 / Math.max(0.1, 20.2 * u))), 8, 0.95))
        if (run) { const s = at(1.1); out.push(...halo(...eye(s), 120 + 60 * fast, '#ff9a3c', 0.9), ...sparks(eye, Array.from({ length: 11 }, (_, i) => ({ at: at(1.1 + i * 0.45 * (0.3 + fast)), since: (0.03 + i * 0.062) * (1 + 2 * slow), size: 1.1 * (0.5 + 0.5 * fast), way: [-0.5, -0.3, 1.0] as P3 })), Math.round(12 + 24 * fast))) }
        burst([17.6, 7.6, 0.2], t - LAND_, 1.3, [0.9, 0.2, 0.6], ['dust']); burst([20.4, 6.6, 0.2], t - LAND_, 1.1, [0.9, 0.2, 0.6], ['dust'])
        shatter([19.9, 6.4, 0.2], t - LAND_, 0.34, 4.6, [0.7, -0.2, 0.9], 20, 3, 2.0)
        if (t > LAND_ && t < LAND_ + 1) out.push(...sparks(eye, [{ at: [18.2, 6.2, 0.3], since: t - LAND_, size: 1.1, way: [0.7, -0.2, 0.5] }], 60), ...halo(...eye([19.1, 6.6, 0.3]), 420, '#ffb84e', Math.exp(-(t - LAND_) * 4)))
        // The loss runs down on the wall, beside the block: it lies on the stone.
        if (t > go0 - 0.6 && t < was + 0.3) {
            const w0 = onWall(v, a, b), pa = a + w0.right[0] * 1.7 + w0.up[0] * 0.3, pb = b + w0.right[1] * 1.7 + w0.up[1] * 0.3, w = onWall(v, pa, pb), z = lossAt(pa, pb) / 400, show = go(t, go0 - 0.5, 0.4) * (1 - go(t, was, 0.3)), text = `loss ${thousands(l)}`
            fx({ quiet: [pa + w.right[0] * 2.4, pb + w.right[1] * 2.4, z + w.right[2] * 2.4, 3.6], quietWay: w.right })
            out.push(...painted(eye, text, { at: [pa, pb, z + 0.5 + 0.2 * smooth((u - 0.35) / 0.5)], right: w.right, up: tip(w.up, 0.55 + 0.45 * smooth((u - 0.2) / 0.5)), size: 1.35, align: 'left' }, '#fff3d0', show, 'road'))
        }
        // The line of light at the block: its loss. It was 114 meters high.
        const h = t < now ? START : lerp(START, 91.3, smooth((t - now + 0.1) / 1.4)), lift = go(t, was + 0.5, 0.65)
        if (lift > 0.01) { const f = eye([a, b - 0.1, 0]), q = eye([a, b - 0.1, h / 400]), full = eye([a, b - 0.1, START / 400]); out.push(...strokes([[[f[0] - 22, f[1]], [full[0] - 22, full[1]], [full[0] + 22, full[1]], [f[0] + 22, f[1]]]], '#cfe0ff', 3, 0.55 * lift), ...line([f, q], '#ff9a3c', 60, 0.16 * lift), ...line([f, q], '#ffc66a', 34, 0.85 * lift), ...line([f, q], '#fff6df', 10, lift)) }
        return out
    },
    front: (t) => [...say(t, 'step.move', 0, -370, '#fff3d6', { off: was + 0.1, on: moved }), ...say(t, 'step.loss', 400, -340, '#fff0c4'), ...say(t, 'step.98', 400, -190, '#ffe08a', { off: again })],
}
const NEARF: View = { az: 22, el: 12, k: 104, a: 20, b: 8.2, z: 40, x: -60, y: 220, far: 0.9 }
export const SLOPE_AT = [feel - 0.15, take + 0.95, cue('step 7 This', 0.4)], STEP_AT = [take - 0.1, take + 1.2, cue('step 7 This', 0.7)]
const more: Pic = {
    set: 'canyon', at: again,
    back: (t) => {
        const v = ride(t, [[0, 1, { ...NEARF, k: 84 }], [again, 1.2, NEARF], [take, 4.5, { ...NEARF, a: 19, b: 11 }]]), out: Node[] = []
        let a = PLAIN[1]![0], b = PLAIN[1]![1], k = 1
        const trail: [number, number][] = []
        land(v, { box: ALL }); fx({ dark: 0.2, hills: 1 })
        STEP_AT.forEach((m, i) => { const u = go(t, m, 0.4), p = PLAIN[i + 1]!, q = PLAIN[i + 2]!; trail.push(aim(v, p[0], p[1], p[2])); if (u > 0) { a = lerp(p[0], q[0], u); b = lerp(p[1], q[1], u); if (u > 0.98) k = i + 2 } burst([a, b - 0.6, lossAt(a, b) / 400 + 0.05], t - m - 0.35, 0.22, [0, 0, 0.4], ['dust']) })
        trail.push(aim(v, a, b, lossAt(a, b)))
        const since = k === 1 ? SLOPE_AT[0]! : STEP_AT[k - 2]! + 0.45, show = go(t, since, 0.3), s = slopes(PLAIN[k]![0], PLAIN[k]![1]), hide = STEP_AT.some((m) => t > m && t < m + 0.42) ? 0 : 1, drop = (1 - show) * 300
        plank(a, b, 'north', 4, 0.6, s[1] + drop, show * hide, { lit: 0.4 }); plank(a, b, 'east', s[0] < 0 ? 4 : -4, 0.6, s[0] + (s[0] < 0 ? drop : -drop), show * hide, { lit: 0.4 })
        block(a, b, 1.5, { warm: 0.6 })
        out.push(...beam(trail, 6, 0.9))
        return out
    },
    front: (t) => say(t, 'step.gd', 0, -340, '#fff3d6', { lines: ['gradient descent:', 'slopes, step, and again'] }),
}
export const STEP: Pic[] = [wheelPic, part, both, map, slide, more]
void [during, lerp3]
