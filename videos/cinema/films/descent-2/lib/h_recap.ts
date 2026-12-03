// The answer: the whole path in one picture, why 38 years, and the first picture, changed.
import { ARRIVED, PLAIN, slopes } from './data'
import { block, go, ground, lerp, plank, smooth, stroke, type Node } from './draw'
import { burst, home, watch } from './board'
import { AIR2 } from './c_canyon'
import { FARV, nailed, nest } from './f_rate'
import { ride } from './b_model'
import { aim, fx, land, OPEN, type View } from './land'
import { type Pic } from './kit'
import { beam, discs, halo, say, tag } from './paint'
import { cue, opens, row } from './times'

const feel = cue('recap 0 feel'), then = cue('recap 0 then'), why = cue('recap 1', -0.1)
const path: Pic = {
    set: 'canyon', at: opens('recap'),
    back: (t) => {
        const v = ride(t, [[0, 1, AIR2], [opens('recap'), 6, { ...AIR2, k: 39, az: 21 }]]), out: Node[] = [], s = slopes(0, 0), p = go(t, feel - 0.1, 0.4), r = go(t, then - 0.1, 1.0), rest = Math.floor(ARRIVED * smooth((t - then - 1.1) / 1.5)), [a, b] = [19.08 * r, 6.65 * r]
        land(v, { box: OPEN }); fx({ hills: 1, sunny: 0.2 })
        if (r < 0.02) { plank(0, 0, 'north', 9, 1.4, s[1], p, { z: 4578.5, lit: 0.8 }); plank(0, 0, 'east', 7, 1.4, s[0], p, { z: 4578.5, lit: 0.8 }) }
        const k = PLAIN[Math.max(1, Math.min(ARRIVED, rest + 1))]!
        block(r < 0.98 ? a : k[0], r < 0.98 ? b : k[1], r < 0.98 ? 2.6 : 1.8, { warm: 0.9 })
        out.push(...beam(ground(v, [0, 0], [19.08, 6.65], r), 9, r > 0.01 ? 1 : 0))
        const pts = PLAIN.slice(2, 2 + rest).map(([x, y, l]) => aim(v, x, y, l))
        out.push(...discs(pts.map(([x, y]) => [x, y, 9] as const), '#ff8a2a', 0.22), ...discs(pts.map(([x, y]) => [x, y, 4] as const), '#ffe2a8', 1))
        const q = aim(v, r < 0.98 ? a : k[0], r < 0.98 ? b : k[1], r < 0.98 ? 0 : k[2])
        if (r > 0.98) out.push(...halo(q[0], q[1] - 20, 90, '#ffd98e', 0.7))
        return out
    },
    front: (t) => [...say(t, 'recap.1', 100, -350, '#fff3d6', { lines: ['gradient descent:', 'feel the slopes, then step'] }), ...say(t, 'recap.2', 100, -225, '#ffe08a', { size: 72 })],
}
const V: View = FARV, answer: Pic = {
    set: 'canyon', at: why,
    back: (t) => [...nest(t, { ...V, k: lerp(7.4, 7.9, smooth((t - why) / 6)) }, [why - 1, why - 0.4, why + 0.3, why + 1.1, why + 2.0]), ...nailed(V, [row('recap.38').text], 560, 60, 96, tag(t, 'recap.38', { off: home }).a)],
    front: (t) => say(t, 'recap.large', -565, -382, '#1d0d10', { off: home, size: 58 }),
}
/** In the drops of the eruption, opposite the low sun. */
function rainbow(a: number): Node[] { return a < 0.01 ? [] : ['#c43b3b', '#e0653c', '#e8953e', '#ecc94a', '#b9d356', '#62b878', '#4aa3c4', '#5a7fd0', '#7a62c0'].flatMap((color, i) => stroke(Array.from({ length: 61 }, (_, k): [number, number] => { const an = Math.PI * (1.12 + 0.52 * k / 60); return [760 + Math.cos(an) * (640 - i * 9), 420 + Math.sin(an) * (760 - i * 9)] }), color, 12, 0.17 * a)) }
const board: Pic = { set: 'basin', at: home, back: (t) => rainbow(go(t, burst + 1.2, 1.6)), front: (t) => [...watch(t), ...say(t, 'recap.last', 0, 444, '#1d1208', { size: 54 })] }
export const LAST: Pic[] = [path, answer, board]
