// The canyon: every pair of weights gets its loss as height. The lowest place, and what it means to learn.
import { BEST, lossAt } from './data'
import { block, during, go, ground, lerp, lerp3, Node, polyPath, smooth } from './draw'
import { plain } from './a_hook'
import { LOSSV, ride } from './b_model'
import { asked, burst, fx, land, OPEN, shaken, type P3, type View } from './land'
import { AIR, type Pic } from './kit'
import { beam, eyeOf, halo, line, linearGradient, painted, say, tag, type Eye } from './paint'
import { edgeNames, grass, risePicture, RISEV } from './rise'
import { wordAt } from './solid'
import { cue, row } from './times'

export const START = lossAt(0, 0)
const every = cue('land 8 every'), build = cue('land 8 So we'), east = cue('land 9 East'), north = cue('land 9 north'), tall = cue('land 9 The height')
/** The wave runs, all is silent for 0.6 s, and the last columns stand in the rest of the voice. */
export const RISE = tall - 0.2, STAND = cue('land 9 end') - 0.33, FAST = 3.75 / (STAND - RISE)
const PAIRS: readonly (readonly [number, number])[] = [[0, 0], [3, 12], [20, 8], [31, 2], [9, 33], [25, 25], [14, 29], [6, 1], [18, 20], [30, 12], [2, 30], [12, 12], [0, 0]]
const G0: View = { az: 4, el: 7, k: 300, a: 0, b: 0, z: 0, x: -300, y: 250, far: 0.75 }, HIGH_: View = { ...RISEV, el: 24, y: 40, k: 56 }
const pairs: Pic = {
    set: 'canyon', at: cue('land 8', -0.1),
    back: (t) => {
        const v = ride(t, [[0, 1, LOSSV], [cue('land 8', -0.1), 1.3, G0], [build - 0.5, 2.4, HIGH_]]), n = Math.floor(Math.max(0, (t - every) / 0.16)), p = PAIRS[Math.min(PAIRS.length - 1, n)]!, eye = eyeOf(v), out: Node[] = [], flick = t > every && n < PAIRS.length - 1
        plain(v, 0.5 + 0.14 * go(t, build - 0.4, 1.6), t, -0.14)
        block(0, 0, 2, { z: 0, warm: 0.5 })
        fx({ pair: flick ? p : [0, 0] })
        // Beside the block, the loss of each pair as a line of light.
        PAIRS.slice(0, flick || t > every ? Math.min(n + 1, PAIRS.length) : 0).forEach((q, i) => { const h = lossAt(q[0], q[1]) / 400 * 0.12, x = 1.7 + i * 0.30, a = 1 - go(t, build + 0.6, 0.6); out.push(...beam([eye([x, -0.3, 0.01]), eye([x, -0.3, h])], 5, a), ...halo(...eye([x, -0.3, h]), 34, '#ffe2a8', a)) })
        out.push(...grass(v, 0.01, go(t, build - 0.1, 2.2), 3))
        return out
    },
    front: (t) => say(t, 'land.every', 420, -360, '#fff3d6'),
}
const rises: Pic = {
    set: 'canyon', at: cue('land 9', -0.1),
    back: (t) => {
        const R = Math.max(0.01, (t - RISE) * FAST), hit = t - STAND, v = shaken(ride(t, [[0, 1, HIGH_], [tall - 1.3, 1.5, RISEV], [RISE + 0.9, 2.2, { ...RISEV, az: 12, el: 13, k: 54, b: 3 }]]), hit, 20), eye = eyeOf(v)
        const out = risePicture(R, 0, v, 1, 3 - 2 * go(t, RISE + 0.4, 1)), names = [go(t, east - 0.1, 0.35), go(t, north - 0.1, 0.35), go(t, tall - 0.1, 0.35)]
        fx({ dark: 0.80 - 0.34 * go(t, RISE, 1.0) - 0.46 * smooth((R - 1.9) / 1.6), flash: hit > 0 ? 0.4 * Math.exp(-hit * 5) : 0 })
        out.push(...edgeNames(eye, names[0]!, names[1]!, R > 0.7 ? names[2]! : 0))
        if (hit > 0) for (const [p, q] of [[2, 0], [8, 0], [16, 0], [24, 0], [31, 0], [33, 8]] as const) burst([p, q - 0.5, 0.4], hit, 3.0, [0, -1, 0.3], ['dust'])
        return out
    },
}
// ── The lowest place ────────────────────────────────────────────────────────
const low = cue('land 10 the lowest'), both = row('land.right').on, cannot = cue('land 10 We see')
const RIM2: View = { az: 14, el: 10, k: 40, a: 13, b: 6, z: 900, x: 0, y: 170, far: 0.9 }, POOL: View = { az: 0, el: 11, k: 186, a: 14.7, b: 25.4, z: 0, x: 0, y: 230, far: 0.95 }, LOOKUP: View = { az: 154.5, el: -17, k: 46, a: 0, b: 0, z: START, x: 0, y: -190, far: 0.72 }
const PX = [12.55, 14.22, 15.70, 17.26] as const, PS = 0.50, PY = 24.5
const pool: Pic = {
    set: 'canyon', at: cue('land 10', -0.1),
    back: (t) => {
        const v = ride(t, [[0, 1, RIM2], [low - 0.6, 1.8, POOL], [both - 0.2, 5, { ...POOL, az: 4, k: 194 }], [cannot - 0.2, 2.0, LOOKUP]]), eye = eyeOf(v), out: Node[] = [], g = tag(t, 'land.low'), k = tag(t, 'land.right'), here = t < cannot + 0.4
        land(v, { box: null }); fx({ hills: 1, yaw: t > cannot + 0.6 ? null : 18, dark: 0.30 * during(t, low, cannot + 0.4, 0.8) })
        block(0, 0, 2.2, { warm: t > cannot ? 1 : 0.5 })
        for (let i = 0; i < 4; i++) { const u = ((t * 0.10 + i / 4) % 1 + 1) % 1; if (here) asked.now?.bursts.push({ at: [BEST[0] + 0.5 * Math.sin(i * 2.4) + 0.8 * u, BEST[1] + 0.2, 0.3 + 2.6 * u], since: i * 1.7, size: 0.5 + 1.0 * u, kind: 'cloud', a: 0.5 * Math.min(1, u * 5) * (1 - u) }) }
        out.push(...halo(...eye([BEST[0], BEST[1], 0.05]), 330, '#3fd8d0', 0.9 * go(t, low, 0.5) * (here ? 1 : 0)))
        if (here) out.push(...painted(eye, g.text, { at: [14.4, 29.9, 1.05], right: [1, 0, 0], up: [0, 0, 1], size: 0.56 }, '#ffe9b8', g.a, 'light'))
        if (here && k.a > 0.01) {
            (['13.9', '3.6', '29', '79'] as const).forEach((w, i) => { const u = go(t, both + [0, 0.15, 0.3, 0.75][i]!, 0.45); asked.now?.stones.push([PX[i]!, PY, lerp(-0.6, 0.66 * PS + 0.12, u), PS, wordAt(w), 0.55 + 0.4 * (i === 3 ? go(t, both + 1.1, 0.4) : 0), 0, 1]) })
            ;([[13.42, '×'], [14.98, '+'], [16.47, '≈']] as const).forEach(([x, s]) => out.push(...painted(eye, s, { at: [x, PY, 0.66 * PS + 0.12], right: [1, 0, 0], up: [0, 0, 1], size: PS }, '#ffe7b0', k.a, 'road')))
            // Both predictions are right: the rods of the predictions are as long as those of the real times.
            ;([[79, 23.75, 0], [54, 23.2, 0.5]] as const).forEach(([n, y, late]) => { const x0 = 13.1, x1 = x0 + n * 0.042, f = go(t, both + 0.5 + late, 0.9); asked.now?.rods.push([x0, x1, y, 0.085, 1, 1, 0, 0.042, 0.13], [x0, x1, y - 0.21, 0.085, f, 1, 2, 0.042, 0.13]); const q = eye([x1 + 0.5, y - 0.1, 0.25]), c = go(t, both + 1.3 + late, 0.3); if (c > 0.3) out.push(...beam(([[q[0] - 22, q[1] - 2], [q[0] - 4, q[1] + 18], [q[0] + 34, q[1] - 28]] as [number, number][]).slice(0, c > 0.7 ? 3 : 2), 6, 1, '#48d07a', '#d8ffe2')) })
        }
        return out
    },
}
// ── To learn ────────────────────────────────────────────────────────────────
const learn = cue('land 11'), smaller = cue('land 11 make'), keep = row('land.keep').on
export const AIR2: View = { ...AIR, el: 7, k: 36, y: 300 }
export const PLATE_AT = [60, -410] as const
/** The plate that is kept: brass, with its numbers stamped. It goes with us. */
export function plate(text: string, x: number, y: number, s: number, a = 1): Node[] {
    if (a < 0.01) return []
    const flat: Eye = (p) => [p[0], p[1]], w = 800 * s, h = 104 * s, r = (g: number, dx = 0, dy = 0) => polyPath(([[x - w / 2 - g, y - h / 2 - g], [x + w / 2 + g, y - h / 2 - g], [x + w / 2 + g, y + h / 2 + g], [x - w / 2 - g, y + h / 2 + g]] as [number, number][]).map(([p, q]) => [p + dx, q + dy] as [number, number]), true)
    const L = { right: [1, 0, 0] as P3, up: [0, -1, 0] as P3, size: 62 * s }
    return [...[10, 6, 2].map((g) => new Node(r(g * s, 8 * s, 12 * s)).fill('#000000', 0.14 * a)), new Node(r(3 * s)).fill('#5a3c12', a), new Node(r(0)).fill(linearGradient([x - w / 2, y - h / 2], [x + w / 2, y + h / 2], [[0, '#f7dd9a'], [0.25, '#d6a650'], [0.5, '#b7853a'], [0.72, '#e3b863'], [1, '#8f6424']]), a), ...painted(flat, text, { at: [x + 2 * s, y + 3 * s, 0], ...L }, '#ffe9b4', 0.5 * a), ...painted(flat, text, { at: [x, y, 0], ...L }, '#231505', a)]
}
const learns: Pic = {
    set: 'canyon', at: learn - 0.1,
    back: (t) => {
        const v = ride(t, [[0, 1, { ...AIR2, k: 33, el: 5 }], [learn, 5, AIR2]]), eye = eyeOf(v), out: Node[] = [], u = go(t, smaller - 0.1, 1.2)
        land(v, { box: OPEN }); fx({ hills: 1 })
        block(0, 0, 2.6, { warm: 0.8 })
        if (u > 0.01) { const p = ground(v, [0.8, 1.6], [BEST[0], BEST[1]], u); out.push(...beam(p, 9)); const h = p[p.length - 1]!; out.push(...halo(h[0], h[1], 60, '#ffd98e', 0.9)) }
        out.push(...halo(...eye([BEST[0], BEST[1], 0.1]), 130, '#4fe0d8', go(t, smaller + 0.9, 0.4)))
        void line
        return out
    },
    front: (t) => { const u = smooth((t - keep - 0.5) / 1.1), p = lerp3([-520, 40, 0], [PLATE_AT[0], PLATE_AT[1], 0], u), r = row('land.keep'); return [...say(t, 'land.train', 120, -330, '#fff3d6', { off: keep - 0.1 }), ...plate(r.text, p[0], p[1], lerp(0.9, 0.82, u), go(t, keep, 0.3))] },
}
export const CANYON: Pic[] = [pairs, rises, pool, learns]
