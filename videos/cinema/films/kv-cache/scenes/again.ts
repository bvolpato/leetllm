// The machine that keeps nothing: all bells are cast, one more than before, and melted again.
import type { SceneFunction } from 'vizmatic/stage'
import { power } from '../../../kit'
import facts from '../data/facts.json'
import { casting, row, type Round } from '../lib/row'
import { fly, lin, mix, shots, soft } from '../lib/shot'

export const FIRST = ['HELLO', '.', 'MY', 'NAME', 'IS', 'ANNA', '.', 'WHY', 'DO', 'BELLS', 'RING']
if (facts.recast.thousand_from_one.without !== 500500) throw new Error('half a million')
export const again: SceneFunction = (s, c) => {
    const at = (p: string) => c.cue(p).start, t0 = c.start - 0.3
    const melts = at('melts'), casts = at('casts them all'), one1 = at('and then one more'), all2 = at('All of them'), next = at('For the next word'), one2 = c.beats[2]!.end - 1.0, hold = c.beats[2]!.end
    const rounds: Round[] = [
        { at: t0 - 2.2, step: 1.45, n: 4, melt: melts },
        { at: casts - 0.25, step: 0.24, n: 5, melt: next + 0.45 },
        { at: all2 - 0.35, step: 0.16, n: 6, melt: hold + 0.15, fall: 0.5 },
    ]
    // The last bell of a round waits for its words.
    const late = [0, one1 + 0.35, one2 + 0.05]
    let t = hold + 0.55, n = 7, d = 1.0
    while (t < c.end) { rounds.push({ at: t, step: 0.06 * d, n, melt: t + 0.30 * d + n * 0.06 * d, fall: 0.22 * d, fill: 0.2 * d, cool: 0.8 }); t += 0.56 * d + n * 0.06 * d; n += n < 12 ? 1 : 3; d = Math.max(0.5, d * 0.88) }
    const base = casting(rounds)
    const cells = (i: number, time: number) => {
        for (const [k, w] of [[1, 4], [2, 5]] as const) { const r = rounds[k]!; if (i === w && time >= r.at && time < r.melt) { const s = late[k]!; return casting([{ ...r, at: s, step: 0, n: 99 }])(i, time) } }
        return base(i, time)
    }
    for (const [k, r] of rounds.entries()) {
        for (let i = 0; i < r.n && k < 14; i++) { const w = k > 0 && k < 3 && i === r.n - 1 ? late[k]! : r.at + i * r.step; if (w > t0 && w < c.end) s.at(w, () => c.mark(`note-${i}-${k < 3 ? 1 : 0}`)) }
        if (r.melt < c.end) s.at(r.melt, () => c.mark(k < 3 ? 'melt-1' : 'melt-0'))
    }
    const far = at('A thousand words') - 0.2
    shots(s, c, [
        [t0, () => row('cast', {
            face: [1.0, -4.1], count: 128, words: FIRST, cells, gutter: 1, river: 1, rain: [0.26, 0.29, 0.295],
            camera: (t) => fly({ eye: [-0.2, -3.9, 1.30], target: [1.5, 0, 0.80], lens: 1500, aperture: 0.018 }, { eye: [2.2, -4.4, 1.05], target: [2.9, 0, 0.80], lens: 1500, aperture: 0.018 }, t0, next, soft)(t),
        })],
        [next - 0.1, () => row('cast2', {
            face: [7.0, -3.2], count: 128, words: FIRST, cells, gutter: 1, river: 1, rain: [0.26, 0.29, 0.295], exposure: (t) => mix(1.2, 1.0, soft(t, hold, far)),
            camera: (t) => { const u = soft(t, hold, far + 1.0); return { eye: [mix(5.6, 8.8, u), mix(-3.4, -3.1, u), mix(0.75, 0.9, u)], target: [mix(3.4, 5.5, u), mix(0, 0, u), 0.70], lens: 1450, aperture: 0.02, focus: mix(3.6, 4.2, u), roll: 0.01 * Math.sin(t * 2) } },
        })],
        [far, () => row('many', {
            face: [2.0, -2.3], count: 128, words: FIRST, cells, mirror: true, gutter: 1.2, river: 1.4, exposure: 0.95, rain: [0.26, 0.29, 0.295],
            camera: (t) => { const u = lin(t, far, c.end); return { eye: [-1.6 + 7 * u * u, -2.3, 1.10 + 0.25 * u], target: [9 + 7 * u * u, -2.3, 0.75], lens: 1050, aperture: 0.015, focus: 6 } },
        })],
    ])
    c.show('half a million', power('500,500', 0, -235, 180, '#fff6e6'))
}
