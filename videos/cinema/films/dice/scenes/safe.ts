// Always the likeliest word. The die is not thrown, it is set down on its largest flat. The screen fills with one sentence.
import { hear } from '../lib/hear'
import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { Node, ease, easeIn, haze, motes, sheet, vignette } from '../../../kit'
import loop from '../data/loop.json'
import { cast, project, under } from '../lib/cast'
import { dieAt, form, UPRIGHT } from '../lib/die'
import { behind, clamp, cursor, drawn, framed, jolt, knock, lerp, pane, part, pressed, prompt } from '../lib/glass'
import { layout } from '../lib/line'
import { BELOW } from '../lib/light'
import { qaxis, qmul, qframe, slerp, type Q, type V } from '../lib/math'


const FIRST = [' No', '.'], LOOP = [' You', ' can', "'t", ' quit', ' your', ' job', '.']
export const safe: SceneFunction = (s, c) => {
    const W = (phrase: string) => c.cue(phrase).start, open = c.start - 0.5
    const take = W('Take the likeliest'), every = W('every time'), tried = W('We tried'), never = W('it never gets')
    // ── The die turns to its largest flat, and is set down ──
    const FENCED = form(0.8, 1), u0 = UPRIGHT(0), { ex, ey, n } = u0, size = u0.size * 500
    const down: Q = qframe(ex, ey, n, [-1, 0, 0], [0, 1, 0], [0, 0, -1])
    const mid = [0, 1, 2].map((k) => ex[k]! * u0.x + ey[k]! * u0.y) as V, m = turnBy(down, mid)
    const land = every + 0.05, cut = tried - 0.18
    // ── The page: the real tokens, in rows ──
    const SENTENCES = loop.sentences, tokens = [...FIRST, ...Array.from({ length: SENTENCES }, () => LOOP).flat()]
    const CAP = 84, LEAD = 158
    const places = layout(tokens.slice(0, 2 + 7 * 3), 0, 0, CAP, 1e9, LEAD)
    // One sentence is as wide as the next, so the rest of the page is copies of the second one.
    const x0 = places[2]!.x - places[2]!.wide / 2, step = places[9]!.x - places[2]!.x, perRow = 2, startX = x0
    const spot = (k: number): { word: string; x: number; y: number; wide: number; row: number } => {
        if (k < 2) return { ...places[k]!, row: 0 }
        const q = k - 2, sentence = Math.floor(q / 7), inside = q % 7, row = Math.floor(sentence / perRow), col = sentence % perRow, p = places[2 + inside]!
        return { word: p.word, x: p.x - x0 + col * step + (row === 0 ? startX : 0), y: row * LEAD, wide: p.wide, row }
    }
    // When each token is pressed: slow at first, then faster and faster.
    const begin = tried + 0.35, total = tokens.length, at: number[] = []
    { let t = begin, gap = 0.36; for (let k = 0; k < total; k++) { at.push(t); t += gap; gap = Math.max(1 / 96, gap * (k < 9 ? 0.94 : 0.925)) } }
    const count = (t: number) => { let a = 0, z = total; while (a < z) { const q = (a + z) >> 1; if (at[q]! <= t) a = q + 1; else z = q } return a }
    const full = at[total - 1]!
    const rowText = Array.from({ length: Math.ceil(SENTENCES / perRow) + 1 }, (_, r) => {
        const from = r * perRow, n = Math.min(perRow, SENTENCES - from)
        return n > 0 ? Array.from({ length: n }, () => "You can't quit your job.").join(' ') : ''
    })
    const made = new Map<number, Node>(), rowOf = (r: number, line: string, left: number) => { let n = made.get(r); if (!n) made.set(r, n = drawn(line, left, r * LEAD, CAP, '#e0a64a', 'left')); return n }
    // The page stays in the upper left corner, and gets small so that the die stays in the picture. When it is full, it goes up.
    const reached = (t: number) => { const k = Math.min(1 + 7 * perRow, count(t)), p = spot(k), q = spot(Math.max(0, k - 1)); if (k > 7 * perRow) return p.x; const u = clamp((t - (k > 0 ? at[k - 1]! : begin - 1)) / (at[k]! - (k > 0 ? at[k - 1]! : begin - 1))); return lerp(q.x, p.x, u) }
    const wide = (t: number) => { let sum = 0; for (let k = -6; k <= 6; k++) sum += reached(t + k * 0.09 + 0.12); return sum / 13 }
    const zoom = (t: number) => Math.min(0.88, 1 / Math.pow(Math.pow((wide(t) + 560) / 1790, 5) + Math.pow(1 / 0.88, 5), 0.2))
    const pull = (t: number) => clamp((0.88 - zoom(t)) / (0.88 - 0.54))
    const rowsAt = (t: number) => Math.max(0, (count(t) - 2) / 7 / perRow)
    /** The row that is written stays low in the picture, and the page goes up. It does not jump from row to row. */
    const scroll = (t: number) => { let sum = 0; for (let k = -8; k <= 8; k++) sum += Math.max(0, rowsAt(t + k * 0.05) - 4.2); return sum / 17 }
    const corner = (t: number) => ({ x: lerp(-770, -850, pull(t)), y: lerp(20, -90, pull(t)) - scroll(t) * LEAD * zoom(t) })
    const focus = (t: number) => { const q = corner(t), z = zoom(t); return { x: -q.x / z, y: -q.y / z } }

    hear('blow', land, 0.55)
    at.forEach((x, i) => { if (x < c.end) hear('type', x, 1, i) })
    s.add(dynamic((t) => {
        if (t >= cut) return []
        const q0 = qmul(qaxis([0.3, 1, 0.2], (t - open) * 0.7 + 1), qaxis([1, 0.2, 0], 0.9)), turn = ease(clamp((t - take + 0.2) / 1.9)), q = slerp(q0, down, turn)
        const drop = easeIn(clamp((t - land + 0.55) / 0.55), 2), z = t < land ? lerp(2.1 + 0.1 * Math.sin(t * 1.4), u0.h, drop) : u0.h
        const d: V = [-m[0], -m[1], z], [jx, jy] = jolt(t, [{ at: land, power: 0.5 }]), landed = part(t, land, land + 0.2)
        const die = dieAt(FENCED, { at: d, q, light: 1, glow: (i) => (i === 0 ? 1 + 0.4 * landed : 1 - 0.75 * Math.max(landed, 0.6 * turn)) })
        const near = 1 + 0.2 * ease(clamp((t - land - 0.15) / (cut - land - 0.1))), breath = 1 + 0.22 * Math.sin((t - land) * 4.2) * part(t, land + 0.3, land + 0.8)
        const out: Node[] = [...behind(t, { lamp: 0.8 }), cast('set', t, { eye: under(0, 0, 6, 3000 * near, [jx, jy + 40]), lights: BELOW, dice: [die], blur: 0.11 }), ...pane(0, 40, Math.exp(-Math.max(0, z - u0.h) * 0.5)), ...knock(0, 40, t, land, 0.5)]
        out.push(...pressed('No', jx, 40 + jy, size * near, t - land, { a: part(t, land, land + 0.08), glow: breath }), ...prompt(40), ...motes(t, 40, 0.3, '#ffe1b0', [5, -7], 3), vignette(0.6), sheet('#020308', Math.max(1 - part(t, open, open + 0.3), part(t, cut - 0.12, cut))))
        return out
    }))

    s.add(dynamic((t) => {
        if (t < cut) return []
        const z = zoom(t), f = focus(t), have = count(t), X = (x: number) => (x - f.x) * z, Y = (y: number) => (y - f.y) * z
        const rate = have < total && have > 1 ? 1 / Math.max(0.004, at[have]! - at[have - 1]!) : 0, fast = clamp((rate - 9) / 30)
        const beat = at.slice(Math.max(0, have - 3), have).map((a) => ({ at: a, power: 0.28 * (1 - 0.55 * fast) })), [jx, jy] = t < full + 0.5 ? jolt(t, beat) : [0, 0]
        const out: Node[] = [...behind(t, { lamp: 0.36 - 0.28 * pull(t) })]
        const now = spot(Math.min(have, total - 1)), before = spot(Math.max(0, have - 1))
        const page: Node[] = []
        // Rows that are done are one text. The row that is written is its words.
        const row = have < 1 ? -1 : spot(Math.max(0, have - 1)).row
        for (let r = 0; r <= row; r++) {
            const ry = Y(r * LEAD)
            if (ry < -600 || ry > 600) continue
            const done = r < row || have >= total
            if (done) {
                const line = (r === 0 ? 'No. ' : '') + rowText[r]!, left = r === 0 ? places[0]!.x - places[0]!.wide / 2 : 0
                page.push(rowOf(r, line, left))
            } else {
                const first = r === 0 ? 0 : 2 + r * perRow * 7
                for (let k = first; k < have; k++) { const p = spot(k), age = t - at[k]!; page.push(...(age < 1.2 ? pressed(p.word, p.x, p.y, CAP, age, { glow: 0.8 - 0.5 * fast }) : [drawn(p.word, p.x, p.y, CAP, '#e0a64a')])) }
            }
        }
        // The die goes up and down, and along.
        if (have < total) {
            const t1 = at[have]!, t0 = have > 0 ? at[have - 1]! : begin - 0.9, u = clamp((t - t0) / (t1 - t0)), hold = have > 0 ? 0.3 : 0, v = clamp((u - hold) / (1 - hold)), go = v * v * (3 - 2 * v), p = { x: lerp(have > 0 ? before.x : now.x, now.x, go), y: lerp(have > 0 ? before.y : now.y, now.y, go) }
            const lift = have > 0 ? Math.min(0.8, 0.12 + (t1 - t0) * 1.6) * Math.sin(Math.PI * v) : 3 * (1 - v * v), shape = have > 0 && v < 0.5 ? before : now
            // The eye is under the die, so that a ball is round wherever it is.
            const e = under(-p.x / 500, -p.y / 500, 6, 3000 * z, [X(p.x) + jx, Y(p.y) + jy]), die = dieSet(shape.word, [-p.x / 500, -p.y / 500, lift], CAP, have > 0 && v < 0.5 ? Math.max(0, 1 - v * 12) : clamp((v - 0.45) * 5 + (have > 0 ? 0 : 1)))
            out.push(cast('safe', t, { eye: e, lights: BELOW, dice: [die], blur: 0.1 }))
            const q = project(e, [-p.x / 500, -p.y / 500, 0.3])
            if (q) out.push(...pane(q.x, q.y, 0.9 * Math.exp(-lift * 0.8)), haze(q.x, q.y, 460 * z + 120, '#ffc15a', 0.35 + 0.3 * fast))
        } else out.push(...pane(0, 0, 0.1))
        out.push(framed(page, z, -f.x * z + jx, -f.y * z + jy))
        for (let k = Math.max(0, have - 4); k < have; k++) { const p = spot(k), kp = { x: X(p.x), y: Y(p.y) }; if (fast < 0.5) out.push(...knock(kp.x, kp.y, t, at[k]!, 0.4 * (1 - fast))) }
        out.push(...prompt(20, 1 - part(t, begin + 2.0, begin + 2.9)))
        if (have === 0) out.push(...cursor(X(places[0]!.x - places[0]!.wide / 2 - 26), Y(0), CAP * z * 1.2, t, 1))
        // It never gets out: at the end the page goes dark, and one sentence after the other lights up.
        const dark = part(t, never + 0.4, c.end - 0.1)
        out.push(...motes(t, 40, 0.25, '#ffe1b0', [5, -7], 3), vignette(0.7), sheet('#020308', Math.max(1 - part(t, cut, cut + 0.12), 0.5 * dark)))
        return out
    }))
}
import { field } from '../lib/letters'
import type { Die } from '../lib/cast'
/** A plain die for one word: a ball with one large flat, and some that are small. */
function dieSet(word: string, at: V, cap: number, light: number): Die {
    const size = 0.5, cut = cap / 500 / size, f = field(word, { cap: 64 }), r = Math.min(0.94, Math.max(0.6, Math.hypot(f.wide * cut / 2 + 0.1, cut * 0.8))), h0 = Math.sqrt(1 - r * r)
    const n: number[] = [0, 0, -1], h: number[] = [h0]
    for (let k = 0; k < 10; k++) { const a = k / 5 * Math.PI * 2 + (k > 4 ? 0.6 : 0), z = k > 4 ? 0.55 : -0.05, q = Math.sqrt(1 - z * z); n.push(Math.cos(a) * q, Math.sin(a) * q, z); h.push(0.97) }
    return { n: Float64Array.from(n), h: Float64Array.from(h), ball: 1, cuts: [{ field: f, ex: [-1, 0, 0], ey: [0, 1, 0], x: 0, y: 0, size: cut, light }, ...Array<null>(10).fill(null)], at: [at[0], at[1], at[2] + h0 * size], q: [0, 0, 0, 1], size, light: 1, dust: 0.35, left: 1 }
}
function turnBy([x, y, z, w]: Q, v: V): V { const t: V = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]] }
