// Question two: which way is down? A walk in the dark, one lamp, and two planks.
import { rect } from "vizmatic/stage"
import { lossAt, slopes } from './data'
import { arrow, block, during, go, lerp, lerp3, plank, smooth, strokes, thousands, type Node } from './draw'
import { AIR2, plate, START, PLATE_AT } from './c_canyon'
import { ride } from './b_model'
import { aim, asked, fx, held, land, OPEN, type P3, type View } from './land'
import { type Pic } from './kit'
import { beam, discs, eyeOf, free, halo, hash, painted, say, tag } from './paint'
import { cue, row } from './times'

const S = slopes(0, 0), B0 = 0.36, LIFT = 54
/** Near at the block on its ledge, with the two planks: the lamp hangs at its right. */
export const MACRO: View = { az: 30, el: 27, k: 560, a: 0.30, b: 0.22, z: START - 60, x: -340, y: -20, far: 1.15 }
export const standing = (size = B0, warm = 0.5) => block(0, 0, size, { z: START + LIFT * size / 0.36, warm })
const MOTES = Array.from({ length: 90 }, (_, i) => ({ an: hash(i) * 6.283, r: 40 + 420 * hash(i + 300) ** 0.8, s: 0.5 + hash(i + 600), g: i % 4 }))
/** One lamp at the block, on its cord. */
export function lamp(v: View, t: number, on: number, dark = 1, at: P3 = [0.50, -0.22, 11.446 + 0.56], reach = 1.3): Node[] {
    const p: P3 = [at[0] + 0.03 * Math.sin(t * 1.7), at[1], at[2]]
    fx({ dark, lamp: on, lampAt: [p[0], p[1], p[2], reach] })
    const c = aim(v, p[0], p[1], p[2] * 400), k = v.k / 560
    return on < 0.01 ? [] : [0, 1, 2, 3].flatMap((g) => discs(MOTES.filter((m) => m.g === g).map((m): [number, number, number] => [c[0] + Math.cos(m.an + t * 0.05 * m.s) * m.r * k, c[1] + 90 * k + Math.sin(m.an + t * 0.04 * m.s) * m.r * 0.9 * k, (0.9 + g * 0.4) * Math.min(1, k)]), '#ffd9a0', (0.5 - 0.1 * g) * on))
}
export const planks = (o: { one?: number; two?: number; lit?: number; words?: boolean; drop1?: number; drop2?: number } = {}) => { const { one = 1, two = 1, lit = 0, words = true, drop1 = 0, drop2 = 0 } = o; plank(0.10, 0.02, 'east', 1.0, 0.20, S[0] + 420 * drop1, one, { z: lossAt(0.10, 0.02) + 6 + 60 * drop1, lit, ...(words ? { word: 0 } : {}) }); plank(0.02, 0.10, 'north', 1.0, 0.20, S[1] + 260 * drop2, two, { z: lossAt(0.02, 0.10) + 6 + 60 * drop2, lit, ...(words ? { word: 1 } : {}) }) }
// ── Where the block starts ──────────────────────────────────────────────────
const at0 = cue('slope 0 The block'), zero = cue('slope 0 at zero'), tall = cue('slope 0 with'), darkAt = cue('slope 1 in the dark', -0.2), feel = cue('slope 1 can only')
const NEARER: View = held({ ...AIR2, k: 52, el: 8, a: 9, b: 4, z: 1500, x: 40, y: 120 }, 0, 0, START)
const starts: Pic = {
    set: 'canyon', at: cue('slope 0', -0.1),
    back: (t) => {
        const v = ride(t, [[0, 1, held(AIR2, 0, 0, START)], [cue('slope 0', 0.2), 3.4, NEARER]]), eye = eyeOf(v), out: Node[] = [], a = go(t, zero - 0.1, 0.5), h = go(t, tall - 0.1, 0.8), z = START / 400
        land(v, { box: OPEN }); fx({ hills: 1, dark: 0.25 * go(t, at0, 3) })
        block(0, 0, 2.4, { warm: 0.7 })
        ;[0, 10, 20, 30].forEach((n) => out.push(...painted(eye, String(n), { at: [n, -1.2, 0.35], right: [1, 0, 0], up: [0, 0, 1], size: 1.15 }, n === 0 && a > 0.5 ? '#ffd98e' : '#fff3d6', 1, 'road')))
        out.push(...beam([eye([0, -0.05, z]), eye([0, -0.05, lerp(z, 0.6, a)])], 5, a * (1 - h)), ...beam([eye([0, -0.05, z]), eye([0, -0.05, lerp(z, 0, h)])], 10, h))
        return out
    },
    front: (t) => { const u = smooth((t - at0 + 0.1) / 1.0), p = lerp3([PLATE_AT[0], PLATE_AT[1], 0], [300, -230, 0], u); return [...say(t, 'slope.q', 280, -240, '#fff3d6', { off: at0 - 0.05 }), ...plate(row('land.keep').text, p[0], p[1], lerp(0.82, 1, u), 1 - go(t, darkAt - 0.6, 0.3))] },
}
// ── In the dark ─────────────────────────────────────────────────────────────
const larger = cue('slope 2 larger', -0.1), falls = row('slope.fall').on, whole = cue('slope 2 a whole', -0.2), stamp = row('slope.s1').on, one = cue('slope 4 of weight one'), two = cue('slope 4 and of'), both = cue('slope 5 Both'), goes = cue('slope 5 We step'), sign0 = one - 0.6
const FEEL: View = { ...MACRO, k: 640, a: 0.22, b: 0.10, x: -420, y: -10, el: 24 }, FACE: View = { az: 24, el: 7, k: 1650, a: 0, b: 0, z: START + 109, x: -330, y: 20, far: 1.0 }, RIDE: View = { az: 20, el: 20, k: 820, a: 0.98, b: -0.10, z: lossAt(0.98, -0.1), x: -140, y: 60, far: 1.0 }, BELOW: View = { az: 74, el: -3, k: 520, a: 0.42, b: 0.14, z: START - 110, x: -330, y: 40, far: 1.2 }, TOP: View = { az: 12, el: 70, k: 470, a: 0.42, b: 0.42, z: START - 110, x: 180, y: 105, far: 1.3 }
const L = (u: number): P3 => [0.14 + u, -0.12, (lossAt(0.14, -0.12) + S[0] * u) / 400 + 0.02]
const darkness = (t: number, v: View): Node[] => {
    const eye = eyeOf(v), out: Node[] = [], d = go(t, darkAt, 0.9), on = go(t, feel - 0.25, 0.25), size = Math.exp(lerp(Math.log(2.4), Math.log(B0), smooth((t - darkAt + 0.3) / 2.2)))
    land(v, { box: v.k > 120 ? null : OPEN }); standing(size, 0.6)
    fx({ dark: d, yaw: v.k > 120 ? 30 : null })
    const over = go(t, both - 0.3, 1.5)
    const go_ = go(t, whole, 1.6) * (1 - go(t, stamp - 0.5, 1.4))
    if (d > 0.5) out.push(...lamp(v, t, on, d, lerp3(lerp3([0.50, -0.22, 12.006], [0.95, -0.34, 11.15], go_), [-0.10, -0.30, 12.05], over), lerp(1.3, 1.6, over)))
    // A hundredth to the east, and the loss falls. The same hundredth, a hundred times.
    const n = go(t, falls, 0.6), w = go(t, whole, 1.4)
    if (t > larger - 0.3 && t < one + 0.2) fx({ pair: [0.01 * n * (1 - go(t, stamp - 0.4, 0.4)), 0] })
    if (w > 0.01 && t < sign0 + 0.1) out.push(...beam([eye(L(0)), eye(L(w))], 5, 1, '#8fb8ff', '#eaf2ff'), ...strokes(Array.from({ length: 101 }, (_, i) => i / 100).filter((u) => u <= w).map((u) => { const p = eye(L(u)), big = Math.round(u * 100) % 10 === 0; return [[p[0], p[1] - (big ? 18 : 9)], [p[0], p[1]]] as [number, number][] }), '#cfe0ff', 2.5, 1))
    const fall = (at_: number) => { const u = t - at_; return u < -0.25 ? 1 : u < 0.34 ? 1 - ((u + 0.25) / 0.59) ** 2 : 0.16 * Math.exp(-(u - 0.34) * 5) * Math.abs(Math.sin((u - 0.34) * 11)) }
    if (t > one - 0.5) planks({ one: t > one - 0.25 ? 1 : 0, two: t > two - 0.25 ? 1 : 0, drop1: fall(one), drop2: fall(two), lit: during(t, both, goes, 0.4) })
    for (const q of [one, two]) if (t > q + 0.3 && t < q + 2.5) asked.now!.bursts.push({ at: [q === one ? 0.5 : 0.1, q === one ? 0 : 0.5, 11.446 + (q === one ? -0.45 : -0.1)], since: t - q - 0.3, size: 0.14, kind: 'dust' })
    // Project the local downhill direction once. The gradient points the other way.
    const lit = go(t, both - 0.12, 0.34)
    if (lit > 0.01) {
        const origin = eye([0, 0, START / 400 + 0.12]), length = Math.hypot(...S)
        const next = eye([-S[0] / length, -S[1] / length, (START - length) / 400 + 0.12])
        const dx = next[0] - origin[0], dy = next[1] - origin[1], norm = Math.hypot(dx, dy)
        const at = (r: number): [number, number] => [origin[0] + dx * r / norm, origin[1] + dy * r / norm]
        for (const dir of [-1, 1]) {
            const up = dir < 0, color = up ? '#88bcff' : '#ffcd63', core = up ? '#dcf0ff' : '#fff1bc'
            const increase = cue('slope 5 Increase'), decrease = cue('slope 5 Decrease')
            const focus = up ? during(t, decrease, goes, 0.22) : during(t, increase, decrease, 0.22) + go(t, goes, 0.22)
            const bright = lit * (0.48 + 0.52 * focus)
            const a = at(70 * dir), b = at(720 * dir), m = at(500 * dir)
            out.push(...beam([a, b], 12, bright, color, core), ...arrow(at(550 * dir), b, core, 16, bright))
            out.push(rect(554, 172, { fill: '#121925', stroke: null }).at(m[0], m[1] - 158).opacity(0.9 * lit))

            out.push(...free(up ? (t < cue('slope 5 gradient') ? 'Loss rises' : 'Gradient · uphill') : (t < goes ? 'Loss falls' : 'Step · downhill'), 61, m[0], m[1] - 194, core, lit))
            out.push(...free(up ? 'less of both' : 'more of both', 58, m[0], m[1] - 120, color, lit))

            if (focus > 0.01) {
                const tip = at(dir * (100 + 575 * ((t - both) % 1.6) / 1.6))
                out.push(...halo(...tip, 55, color, 0.95 * focus))
            }
        }
    }
    return out
}
const words = (t: number): Node[] => {
    const n = lossAt(0.01 * go(t, falls, 0.6), 0), num = during(t, larger - 0.4, whole - 0.1, 0.3), fly = smooth((t - goes) / 1.2), P = (i: number) => lerp3([400, i ? -250 : 210, 0], [520 + i * 190, -440, 0], fly), ink = '#9cc4ff', from = sign0 + 0.1
    return [
        ...say(t, 'slope.dark', 400, -300, '#fff3d6'), ...say(t, 'slope.nudge', 480, -250, ink), ...say(t, 'slope.fall', 480, -70, '#ffe08a'), ...free(`loss ${thousands(n, 1)}`, 72, 480, 60, '#d8c79a', num),
        ...say(t, 'slope.380', 450, -230, ink, { lines: ['at this slope:', 'loss falls ≈ 380 per unit'], off: stamp - 0.1 }),
        ...(t < from ? say(t, 'slope.s1', 440, -180, ink, { size: 64, lines: ['exact slope 1: −381.6'], off: from }) : []),
        ...(t > one - 0.5 ? say(t, 'slope.s1', P(0)[0], P(0)[1], ink, { size: lerp(84, 44, fly), off: both - 0.85, on: one - 0.4, ...(fly > 0.5 ? { lines: ['−381.6'] } : {}) }) : []), ...say(t, 'slope.s2', P(1)[0], P(1)[1], ink, { size: lerp(84, 44, fly), off: both - 0.85, ...(fly > 0.5 ? { lines: ['−133'] } : {}) }),

    ]
}
const dark: Pic = { set: 'canyon', at: cue('slope 1', -0.1), back: (t) => darkness(t, ride(t, [[0, 1, NEARER], [darkAt - 0.3, 2.4, MACRO], [larger - 1.2, 1.2, FACE], [falls - 0.3, 1.2, FEEL], [whole - 0.3, 1.9, RIDE], [stamp - 0.5, 1.4, FEEL]])), front: words }
const falling: Pic = { set: 'canyon', at: one - 0.5, back: (t) => darkness(t, ride(t, [[0, 1, BELOW], [two + 1.0, 1.7, { ...MACRO, x: -420 }], [both - 1.0, 1.05, TOP]])), front: words }
export const SLOPE: Pic[] = [starts, dark, falling]
export { tag }
