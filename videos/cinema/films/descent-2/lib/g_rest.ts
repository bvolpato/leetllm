// A compromise, large models, and the true scale.
import cells from './cells.json'
import { ARRIVED, lossAt, PLAIN, slopes } from './data'
import { block, boxes, circle, go, lerp, linearGradient, plank, rect, smooth, strokes, type Node } from './draw'
import { ride } from './b_model'
import { AIR2 } from './c_canyon'
import { mood } from './solid'
import { aim, asked, eyeFar, fx, held, land, shatter, type P3, type View } from './land'
import { AIR, type Pic } from './kit'
import { beam, discs, eyeOf, free, halo, hash, line, painted, say, tag } from './paint'
import { cue, opens } from './times'

/** Rain in three depths. */
export const rain = (t: number, a: number): Node[] => [0, 1, 2].flatMap((d) => boxes(Array.from({ length: 60 + 40 * d }, (_, i) => [((hash(i + d * 300) * 2100 + t * 60 * (3 - d)) % 2100) - 1050, ((hash(i + d * 300 + 0.5) * 1300 + t * (2300 - 500 * d)) % 1300) - 650, 3 - d * 0.7, 74 - 20 * d] as const), '#d5e0ea', a * [0.34, 0.26, 0.20][d]!))
/** Drops that jump from the wet floor. */
const splashes = (v: View, t: number, a0: number, b0: number, n: number, a: number): Node[] => discs(Array.from({ length: n }, (_, i): [number, number, number] => { const k = Math.floor(t * 3 + hash(i)), u = t * 3 + hash(i) - k, x = a0 + (hash(i + k * 71) - 0.5) * 9, y = b0 + hash(i + k * 131) * 12 - 3, p = aim(v, x, y, lossAt(x, y) + 40 * u * (1 - u)); return [p[0], p[1], Math.max(0.8, 1.9 * (1 - u))] }), '#e8f1f8', a)
const walk = (n: number): [number, number] => { const i = Math.min(PLAIN.length - 2, Math.floor(n)), u = n - i, [a, b] = PLAIN[i]!, [p, q] = PLAIN[i + 1]!; return [lerp(a, p, u), lerp(b, q, u)] }
// ── 238 more steps ──────────────────────────────────────────────────────────
const f0 = opens('floor'), more = cue('floor 0 238', -0.2), both = cue('floor 0 minute', 0.1), flat = cue('floor 0 The floor'), small = cue('floor 0 small slope'), step = cue('floor 0 small step'), END238 = cue('floor 0 minute', 0.1)
const count = (t: number) => (ARRIVED - 1) * smooth((t - more) / (END238 - more))
const ridePic: Pic = {
    set: 'canyon', at: f0,
    back: (t) => {
        const n = 1 + count(t), [a, b] = walk(n), k = Math.max(1, Math.floor(n)), low: View = { az: 14, el: 7, k: 150, a: a + 0.4, b: b + 0.5, z: lossAt(a, b), x: -250, y: 250, far: 0.75 }, v = ride(t, [[0, 1, { ...low, k: 190, el: 10 }], [f0, 3, low], [flat - 0.2, 1.8, { ...low, az: 40, el: 14, k: 230, x: -200, y: 190 }]]), eye = eyeOf(v), out: Node[] = [], sh = go(t, small - 0.2, 0.4), st = go(t, step - 0.1, 0.4), s = slopes(a, b)
        land(v, {}); block(a, b, 1.5, { warm: 0.6 + 0.4 * Math.abs(Math.sin(n * 3.14)) })
        fx({ hills: 1 })
        const dots = PLAIN.slice(1, k + 1).map(([p, q, l]) => aim(v, p, q, l)).filter(([x, y]) => Math.abs(x) < 1000 && y < 560)
        out.push(...discs(dots.map(([x, y]) => [x, y, 11] as const), '#ff8a2a', 0.20), ...discs(dots.map(([x, y]) => [x, y, 6] as const), '#ffb84e', 0.7), ...discs(dots.map(([x, y]) => [x, y, 2.8] as const), '#fffaf0', 1))
        // Plank and step, side by side: both are short.
        if (sh > 0.01) { plank(a, b + 0.5, 'north', 1.6, 0.34, s[1], sh, { lit: 0.8 }); const p = eye([a + 0.75, b + 0.2, lossAt(a, b) / 400 + 0.05]), q = eye([a + 0.75, b + 0.2 + 0.35 * st, lossAt(a, b) / 400 + 0.05]); if (st > 0.02) out.push(...beam([p, q], 8, 1)) }
        // Two rods of one minute: the part that is lit is the miss.
        const g = tag(t, 'floor.min').a
        if (g > 0.01) ([0.54, 0.99] as const).forEach((m, i) => { const y = b - 0.2, z = lossAt(a + 1.6, y) / 400 + 0.12 + 0.36 * i; asked.now!.rods.push([a + 1.1, a + 2.1, y, 0.10, m * go(t, both + 0.2 + i * 0.2, 0.6), 1, 1, 0.1, z]); const e = eye([a + 2.4, y, z + 0.02]); out.push(...free(String(m), 56, e[0] + 60, e[1], '#cfe0ff', g)) })
        return [...out, ...splashes(v, t, a, b, 70, 0.8), ...rain(t, 0.9)]
    },
    front: (t) => { const g = tag(t, 'floor.238'); return [...free(`0.05: ${Math.min(238, Math.round(count(t)))} more steps`, g.px, 300, -360, '#fff3d6', g.a), ...say(t, 'floor.min', 300, -250, '#dce8ff'), ...say(t, 'floor.flat', 120, -330, '#fff3d6', { lines: ['flat floor:', 'small slope, small step'] })] },
}
const across = cue('floor 1', -0.1), one = cue('floor 1 One')
const compromise: Pic = {
    set: 'canyon', at: across,
    back: (t) => {
        const v: View = ride(t, [[0, 1, { az: 18.6, el: 4, k: 46, a: 17, b: 14, z: 0, x: 0, y: 360, far: 0.8 }], [across, 5, { az: 18.6, el: 3.4, k: 43, a: 17, b: 14, z: 0, x: 0, y: 380, far: 0.8 }]]), eye = eyeOf(v), out: Node[] = [], w = go(t, one - 0.1, 0.7), [a, b] = walk(ARRIVED)
        land(v, {}); block(a, b, 1.7, { warm: 0.8 }); fx({ hills: 1 })
        // The arcs of the test stand over us, thin.
        const A = go(t, across + 0.3, 1.0), wall = (u: number): P3 => [13.9 + 0.9476 * u + 0.3194 * 6, 29 + 0.3194 * u - 0.9476 * 6, 9.0101 * u * u / 400]
        ;([[-9, 13], [13, -19], [-19, 24]] as const).forEach(([p, q], i) => { const P = wall(p), Q = wall(q), u = go(t, across + 0.2 + i * 0.35, 0.7); if (u > 0.01) out.push(...beam(Array.from({ length: 31 }, (_, k) => { const m = k / 30 * u; return eye([lerp(P[0], Q[0], m), lerp(P[1], Q[1], m), lerp(P[2], Q[2], m) + 4 * m * (1 - m) * 4]) }), 3.5, 0.75 * A)) })
        const p = eye([a, b - 0.2, lossAt(a, b) / 400 + 0.9]), c = (q: [number, number]): [number, number] => [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]
        if (w > 0.01) out.push(...halo(p[0], p[1], 110, '#ffb84e', w), ...beam([p, c(eye(wall(-12)))], 7, w), ...beam([p, c(eye([14.4, 27.5, 0.05]))], 7, w))
        return [...out, ...rain(t, 0.8)]
    },
    front: (t) => [...say(t, 'floor.walls', 0, -340, '#fff3d6', { off: one + 0.05 }), ...say(t, 'floor.comp', 0, -340, '#fff3d6', { size: 60, lines: ['A larger rate can speed up small steps', 'and overshoot across the canyon.'] })],
}
// ── No map ──────────────────────────────────────────────────────────────────
const none = cue('real 0 no map', -0.9), only = cue('real 0 local'), ALONE: View = { az: 30, el: 14, k: 130, a: 0, b: 0, z: 4578, x: -300, y: 170 }
const CLOUD = { cloudColor: [0.033, 0.042, 0.058], skyHigh: [0.030, 0.036, 0.052], skyLow: [0.051, 0.058, 0.084], frontUp: 4, sunGlow: 0, curtains: 0, sunColor: [1.6, 1.5, 1.4], skyLight: 1.0, wet: 0 } as const
/** The light of this hour, that becomes the light in the cloud. */
function fogged(t: number, u: number): Record<string, number | P3> { const m = mood(t) as unknown as Record<string, number | P3>; return Object.fromEntries(Object.entries(CLOUD).map(([k, c]) => { const w = m[k]!; return [k, typeof c === 'number' ? lerp(w as number, c, u) : (c as unknown as P3).map((x, i) => lerp((w as P3)[i]!, x, u)) as unknown as P3] })) }
function field(v: View, a: number): Node[] {
    const groups = new Map<string, [number, number][][]>()
    for (let i = 0; i < 1600; i++) { const u = (i % 40 - 14) * 0.95 + 0.3 * Math.sin(i * 7.3), w = Math.floor(i / 40) * 0.95 - 2.6 + 0.3 * Math.sin(i * 3.1); if (Math.hypot(u, w) < 1.6) continue; const c = (cells as number[])[i]! / 9, p = aim(v, u, w, 4578 - 190 * c), q = aim(v, u + 0.55, w, 4578 + 190 * c); if (Math.abs(p[0]) > 1000) continue; const key = `${c > 0 ? '#ff9a3c' : '#4f8dff'}|${Math.min(3, Math.floor(Math.hypot(u, w) / 9))}`; groups.set(key, [...groups.get(key) ?? [], [p, q]]) }
    return [...groups].sort(([p], [q]) => Number(q.split('|')[1]) - Number(p.split('|')[1])).flatMap(([key, all]) => { const [color, d] = key.split('|'), f = 1 - 0.2 * Number(d); return [...strokes(all.map(([p, q]) => [[p![0] + 4, p![1] + 14], [q![0] + 4, q![1] + 14]] as [number, number][]), '#0b1018', 9 - 2 * Number(d), 0.22 * a * f), ...strokes(all, color!, 24 - 5 * Number(d), 0.16 * a), ...strokes(all, color!, 10 - 2.2 * Number(d), a * f), ...strokes(all, '#ffffff', 2.4 - 0.5 * Number(d), 0.6 * a * f)] })
}
const cloud: Pic = {
    set: 'canyon', at: opens('real'),
    back: (t) => {
        const white = go(t, none, 1.2), near = go(t, none + 0.1, 1.5), v = ride(t, [[0, 1, held(AIR2, 0, 0, 4578.5)], [none - 0.1, 1.9, ALONE]]), hit = t - only + 0.05, fl = hit > 0 ? Math.max(Math.exp(-hit * 6), hit > 0.26 ? 0.9 * Math.exp(-(hit - 0.26) * 3) : 0) : 0, gone = white > 0.96 ? 1 : 0, out: Node[] = []
        land(v, {}); fx({ empty: gone, cloud: gone ? 0.012 : (0.3 * white + 9 * white ** 3) / eyeFar(v), deck: lerp(2, 70, white), flash: 0.5 * fl, mood: fogged(t, Math.min(1, white * 1.4)) })
        block(0, 0, lerp(2.6, 1.1, near), { warm: 0.9, foot: gone < 0.5 })
        if (hit > 0) { const pts: [number, number][] = [[805, -560]]; for (let i = 1; i < 16; i++) pts.push([pts[i - 1]![0] + (hash(i + 3) - 0.55) * 60, -560 + i * 34]); out.push(...beam(pts, 5, Math.min(1, fl * 1.2), '#9fb4ff', '#ffffff'), ...field(v, Math.min(1, 0.55 + fl))) }
        return out
    },
    front: (t) => [...say(t, 'real.nomap', 310, -384, '#f7f9ff', { off: cue('real 1', -0.1) }), ...say(t, 'real.slopes', 310, -282, '#ffffff', { off: cue('real 1', -0.1) })],
}
// ── GPT-2 ───────────────────────────────────────────────────────────────────
const gpt = cue('real 1', -0.1), set = cue('real 1 one step'), from = cue('real 2 from', -0.15), FOG: View = { az: 14, el: 6, k: 250, a: 0, b: 0, z: 0, x: -420, y: 250, far: 0.9 }
const WHEEL2: View = { az: 78, el: 5, k: 760, a: 1.10, b: 0.066, z: 334, x: -380, y: 10, far: 1.0 }
const FROMS = Array.from({ length: 70 }, (_, i) => ({ x: (hash(i) - 0.45) * 6.0, y: -0.7 - 2.0 * hash(i + 90), s: 0.22 + 0.12 * hash(i + 40), r: (hash(i + 20) - 0.5) * 1.1, at: 0.7 + i * 0.026 })).sort((p, q) => q.y - p.y)
const FROM_X = [0.15, 1.75, 3.35] as const
const gpt2: Pic = {
    set: 'canyon', at: gpt,
    back: (t) => {
        const v = ride(t, [[0, 1, { ...FOG, k: 205 }], [gpt, 4, FOG], [set - 0.9, 1.6, WHEEL2], [from - 1.0, 1.3, { ...FOG, k: 226, x: -300, y: 190, el: 11, az: 4 }]]), eye = eyeOf(v), out: Node[] = [], red = go(t, cue('real 2 Too', -0.1), 0.4)
        land(v, {}); fx({ rise: 0, sunny: 0.3, yaw: 8, cloud: 0.011, deck: 26, face: false, flash: 0.3 * Math.exp(-Math.abs(t - from) * 8), slot: 0.6 + 2 * go(t, from - 0.2, 0.2), mood: { ...CLOUD, pudLow: 0.0 } })
        block(0, 0, 2.2, { z: 0, warm: 0.4 + 0.6 * go(t, from - 0.2, 0.2) })
        fx({ wheel: { turn: 0.26 * (1 - go(t, set, 0.3)), word: 6, lit: 1 } })
        const g = tag(t, 'real.from')
        if (g.a > 0.01) {
            FROMS.forEach((f) => { const u = smooth((t - from - f.at) / 0.4), near = (f.y + 2.7) / 2.0; if (u > 0.01) { const z = 0.13 + 0.55 * Math.max(0, 1 - Math.abs(f.x - 0.6) / 2.8) * hash(f.x * 91), p: P3 = [lerp(0, f.x, u), lerp(-0.6, f.y, u), lerp(1.35, z, u) + 0.8 * u * (1 - u)]; out.push(...painted(eye, 'from', { at: [p[0] + 0.02, p[1], p[2] - 0.03], right: [Math.cos(f.r), 0, Math.sin(f.r)], up: [-Math.sin(f.r), 0, Math.cos(f.r)], size: f.s }, '#2a0604', u), ...painted(eye, 'from', { at: p, right: [Math.cos(f.r), 0, Math.sin(f.r)], up: [-Math.sin(f.r), 0, Math.cos(f.r)], size: f.s }, near > 0.6 ? '#8e2415' : near > 0.3 ? '#d0402a' : '#ff6a4a', u)) } })
            ;[0, 1, 2].forEach((i) => { const on = cue(`real 2 from#${i + 1}`, -0.12), u = smooth((t - on) / 0.25), p: P3 = [lerp(0, FROM_X[i]!, u), lerp(-0.6, -1.4, u), lerp(1.4, 1.35, u) + 0.5 * u * (1 - u)]; out.push(...painted(eye, 'from', { at: p, right: [1, 0, 0], up: [0, 0, 1], size: 0.56 }, '#ff6a48', u, 'light')) })
        }
        if (red > 0.01) out.push(...halo(...eye([1.2, -0.1, 0.8]), 260, '#ff3a1c', red))
        shatter([0, -0.7, 1.3], t - from, 0.05, 2.2, [0.6, -0.8, 0.4], 10, 21, 1.2)
        return out
    },
    front: (t) => [...say(t, 'real.gpt2', 395, -190, '#f7f9ff', { size: 70, lines: ['GPT-2', '“We gave it the name of …”'], off: set - 0.7 }), ...say(t, 'real.gpt2', 395, 40, '#ffe08a', { size: 67, lines: ['Source text: “Old Faithful”'], on: cue('real 1 Old Faithful', -0.25), off: set - 0.4 }), ...say(t, 'real.005', 460, 60, '#ffe08a', { off: cue('real 2') - 0.1, size: 68 }), ...say(t, 'real.too', 380, -290, '#ffd0c4', { size: 50, lines: ['…We gave it the name of', 'Source text: “Old Faithful.”', 'loss: 3.52 → 72.19'], on: cue('real 2') })],
}
// ── The row to the Moon ─────────────────────────────────────────────────────
const s0 = opens('scale'), each = cue('scale 0 Two'), moonAt = cue('scale 0 to the Moon'), flyOut = moonAt + 0.1
export function flight(t: number): { eye: P3; target: P3; lens: number; aperture: number; focus: number; moon: number } {
    const f = [0.3666, 0.8962, 0.2393], g = [0.9255, -0.3786, 0], x = Math.max(0, (t - s0 - 0.2) / (flyOut - s0)), u = Math.min(1, 0.12 * x + 0.88 * smooth(x)), s = Math.exp(lerp(Math.log(3), Math.log(7000), u)), back_ = smooth((t - flyOut - 0.5) / 1.2), s2 = t < flyOut ? s : Math.exp(lerp(Math.log(7000), Math.log(2600), smooth((t - flyOut) / 2.4))), p = (k: number, side: number, up_: number): P3 => [-2 + f[0]! * k + g[0]! * side, 3.5 + f[1]! * k + g[1]! * side, -1.55 + f[2]! * k + up_]
    const off = 1.5 + s2 * 0.012, eye = p(s2 - 2, off, 1.1 + s2 * 0.01), ahead = p(s2 + 30 + s2, 0.6, 0.2), behind = p(-600, 0.6, -300), target = [0, 1, 2].map((i) => lerp(ahead[i]!, behind[i]!, back_)) as unknown as P3
    return { eye, target, lens: lerp(1500, 1250, u), aperture: 0.016 * (1 - u), focus: 5 + s2, moon: lerp(0.052, 0.62, u ** 5) * (1 - go(t, flyOut + 1.0, 0.3)) }
}
const row_: Pic = {
    set: 'row', at: s0,
    back: (t) => {
        const a = go(t, flyOut + 2.0, 0.5), W = 1440 / 384400, x0 = -740, mx = -780 + 384400 * W
        return a < 0.01 ? [] : [rect(1960, 1100, { fill: '#03060d', stroke: null }).opacity(a), circle(24, { fill: linearGradient([-24, -24], [24, 24], [[0, '#5fa8d8'], [1, '#17324f']]), stroke: '#9fd0ff', width: 3 }).at(-780, 0).opacity(a), circle(7, { fill: '#d7d9dc', stroke: '#ffffff', width: 2 }).at(mx, 0).opacity(a), ...line([[x0, -7], [lerp(x0, mx - 14, go(t, flyOut + 2.1, 0.5)), -7]], '#f4f6fb', 5, a), ...line([[mx - 14, 7], [lerp(mx - 14, x0, go(t, flyOut + 2.5, 0.5)), 7]], '#f4f6fb', 5, a)]
    },
    front: (t) => [...say(t, 'scale.llama', -400, -380, '#f4f6fb', { lines: ['Llama 3.1, largest:', '405 billion slopes'], off: each - 0.05 }), ...say(t, 'scale.mm', 470, -400, '#e6ecf5', { size: 56, off: moonAt + 0.1 }), ...say(t, 'scale.back', 450, -400, '#ffe08a')],
}
void [AIR, eyeFar]
export const REST: Pic[] = [ridePic, compromise, cloud, gpt2, row_]
