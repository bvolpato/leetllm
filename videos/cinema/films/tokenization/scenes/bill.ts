// The same article twice. English is thirty-three pieces, and Shan goes on past the frame. Then two small cases, and one letter in a hundred.
import type { SceneFunction } from 'vizmatic/stage'
import { facts, small } from '../lib/data'
import { galley, TH } from '../lib/galley'
import { crack } from '../lib/crack'
import { pile } from '../lib/pile'
import { blow, fly, inOut, lin, out, shots, when, type Look } from '../lib/shot'
import { mix, ss } from '../lib/shop'

const E = facts.sentence.English, S = facts.sentence.Shan, NONE = small(0), ONE = small(0.01), HALF = Math.PI / 2
const DAY = { spin: HALF, day: 3.6, card: 0.55, exposure: 1.1, samples: 16 } as const
export const bill: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, all = c.beats[1]!.start - 0.1, thirty = c.cue('thirty-three pieces').start - 0.15, shan = c.beats[2]!.start - 0.2, said = c.cue('in Shan').end, go = said + 0.75, hit = c.beats[3]!.start - 0.78, split = when(c, ['Letters with no piece']) - 0.2, breaks = when(c, ['broken into splinters', 'splinters']) + 0.25, pay = when(c, ['And many services', 'Many services']) - 0.2, cases = c.beats[4]!.start - 0.2, six = when(c, ['six hundred and fifty-seven']), change = c.beats[5]!.start - 0.2, one = when(c, ['one page', 'one letter']), less = c.beats[6]!.start - 0.15, forty = when(c, ['And the English']) - 0.2, before = when(c, ['Forty before']) + 0.12, after = when(c, ['Forty after']) + 0.12, most = c.beats[7]!.start - 0.2, what = when(c, ['It was in what']) - 0.15
    // English is set with the sentence.
    const set = (t: number) => (t < all - 0.4 ? 1 + 2 * lin(t, t0 - 0.1, all - 0.4) : Math.min(E, 3 + 30.2 * lin(t, all - 0.4, thirty + 0.1)))
    for (let i = 0; i < 2; i++) s.at(t0 - 0.1 + (all - 0.3 - t0) * (i + 1) / 2, () => c.mark('set', { at: [-300, 100] }))
    for (let i = 1; i < 30; i += 2) s.at(all - 0.4 + (thirty + 0.5 - all) * i / 30.2, () => c.mark('set', { at: [-200, 100] }))
    // Shan: silence. Five pieces, one by one. Then the front of the row runs away, past the 33.
    const LANDS = [0.24, 0.72, 1.10, 1.40, 1.62].map((d) => go + d), runs = LANDS[4]! + 0.12, ends = hit - 0.45, passes = (n: number) => runs + (ends - runs) * Math.pow((n - 5) / (S - 5), 1 / 2.3)
    const row = (t: number) => { if (t >= runs) return 5 + (S - 5) * Math.pow(lin(t, runs, ends), 2.3); let n = 0; for (const at of LANDS) n += lin(t, at - 0.24, at); return n }, front = (t: number) => row(t) * TH
    LANDS.forEach((t) => s.at(t, () => c.mark('first', { at: [250, 120] })))
    for (let k = 0, t = runs + 0.05; t < ends; t += Math.max(0.05, 0.16 * Math.pow(0.86, k)), k++) { const u = lin(t, runs, ends), name = u < 0.4 ? 'run1' : u < 0.72 ? 'run2' : 'run3'; s.at(t, () => c.mark(name, { at: [200 - 190 * u, 60 - 40 * u] })) }
    s.at(hit, () => c.mark('hit')); s.at(breaks, () => c.mark('crack')); s.at(six - 0.05, () => c.mark('slip')); s.at(one, () => c.mark('sheet')); s.at(one + 0.75, () => c.mark('ember')); s.at(less, () => c.mark('shrink')); s.at(less + 1.02, () => c.mark('slip')); s.at(most + 0.3, () => c.mark('burns')); s.at(what + 0.3, () => c.mark('sheet'))
    const wide: Look = { eye: [8.5, 2.3, 4.0], target: [40, -1.1, 2.55], lens: 1700, focus: 13, aperture: 0.09 }, slips = [{ text: String(E), line: 'All human beings', at: [32.6, 6.1, 1.0] as [number, number, number], lean: 0.30 }, { text: String(S), line: null, at: [25, -6.9, 1.0] as [number, number, number], lean: 0.30 }]
    const two = (a: string, b: string) => [{ text: b, line: 'All human beings', at: [39.3, 6.1, 1.0] as [number, number, number], lean: 0.30 }, { text: a, line: null, at: [25, -6.9, 1.0] as [number, number, number], lean: 0.30 }]
    const tags = [[50, 2.4], [100, 3.9], [200, 6.8]].map(([n, high]) => ({ text: String(n), at: [n! * TH, 2.5] as [number, number], high: high!, lift: (t: number) => { const u = 1 - lin(t, passes(n!), passes(n!) + 0.16); return t < passes(n!) ? 80 : 9 * u * u } }))
    const FALL = 0.16, falling376 = (t: number) => { const u = 1 - lin(t, hit - FALL, hit); return 8 * u * u + 0.10 * Math.max(0, Math.sin((t - hit) * 30)) * (t > hit ? Math.exp(-(t - hit) / 0.07) : 0) }
    /** A paper that falls into its place at this time. */
    const drops = (at: number) => (t: number) => { const u = Math.max(0, 1 - lin(t, at - 0.2, at)); return (t < at - 0.2 ? 60 : 8 * u * u) + (t > at ? 0.10 * Math.abs(Math.sin((t - at) * 30)) * Math.exp(-(t - at) / 0.07) : 0) }
    s.at(before, () => c.mark('slip', { at: [-380, 60] })); s.at(after, () => c.mark('slip', { at: [150, 60] }))
    shots(s, c, [
        // The first pieces of the English sentence.
        [t0, () => galley('carry', { ...DAY, shan: 0, english: (t) => set(t), slips: [slips[0]!].map((x) => ({ ...x, at: [32.6, 6.1, -9] as [number, number, number] })),
            camera: fly({ eye: [-7.0, -3.6, 4.6], target: [5.0, 5.4, 1.9], lens: 1750, focus: [1.5, 4.2, 2.3], aperture: 0.12 }, { eye: [4.0, -4.2, 5.0], target: [15.0, 5.6, 2.0], lens: 1700, focus: [12, 4.2, 2.3], aperture: 0.12 }, t0, thirty - 0.2) })],
        [thirty - 0.2, () => galley('english', { ...DAY, shan: 0, english: (t) => set(t), slips: [slips[0]!], camera: fly({ eye: [15.5, 0.4, 5.4], target: [32, 5.9, 2.9], lens: 1650, focus: [30, 6.1, 3], aperture: 0.10 }, { eye: [17.5, 1.0, 5.0], target: [32.6, 6.0, 3.0], lens: 1700, focus: [31, 6.1, 3], aperture: 0.10 }, thirty - 0.2, shan) })],
        // Shan. Nothing. Five pieces, and then the front runs away from us. The camera stays beside the 33.
        [shan, () => galley('shan', { ...DAY, samples: 16, shan: row, airborne: (t) => (t < runs ? 1 : 0.06), slips: [slips[0]!], tags,
            camera: (t) => ({ eye: [-12.6 + 0.4 * ss(shan, hit, t), 2.0 + 0.02 * Math.sin(t * 1.3), 8.2], target: [30, 1.2, -0.4], lens: 1950, focus: Math.min(38, Math.max(15.6, front(t) + 13)), aperture: 0.085 }) })],
        [hit - FALL, () => galley('turn', { ...DAY, samples: 16, shan: S, slips: [slips[0]!, { ...slips[1]!, lift: falling376 }], camera: fly(wide, { ...wide, eye: [9.1, 2.25, 3.95], target: [40.6, -1.3, 2.58] }, hit, split + 0.2, { shake: (t) => 0.05 * blow(t, hit, 0.11) }) })],
        // One letter, whole. It breaks, and each part of it has a body and a number of its own.
        [split, () => crack('letter', { line: (t) => ss(breaks - 0.22, breaks - 0.02, t), open: (t) => 0.10 * ss(breaks - 0.03, breaks + 0.03, t) + 0.90 * out(t, breaks + 0.02, breaks + 0.75, 3), camera: fly({ eye: [-2.3, -8.2, 7.6], target: [0.0, 0.0, 1.75], lens: 1850, focus: [0, -0.6, 2.3], aperture: 0.09 }, { eye: [-0.8, -9.4, 6.0], target: [0.0, -0.2, 1.6], lens: 1800, focus: [0, -1.2, 2.2], aperture: 0.07 }, split, pay, { way: inOut, shake: (t) => 0.03 * blow(t, breaks, 0.09) }) })],
        [pay, () => galley('pay', { ...DAY, samples: 16, shan: S, slips: [], ride: (t) => [(150 + 34 * lin(t, pay, cases + 0.3)) * 0.96, 0, 0], camera: (t) => { const x = 150 + 34 * lin(t, pay, cases + 0.3); return { eye: [x, 2.1 + 0.03 * Math.sin(t * 1.4), 4.0], target: [x + 30, -1.4, 1.9], lens: 1500, focus: 13, aperture: 0.075 } } })],
        // Another case, a small one of our own, and the hundred sheets that it is filled from.
        [cases, () => pile('fills', { filled: (t) => 41 * Math.pow(lin(t, cases + 0.35, six - 0.5), 1.15), out: 0, lit: 0, camera: fly({ eye: [-14.0, -24.5, 10.8], target: [-6.6, 0.2, 1.6], lens: 1600, focus: [-10, -4, 4], aperture: 0.10 }, { eye: [-8.0, -23.5, 9.2], target: [-5.2, 0.4, 1.8], lens: 1700, focus: [-7, -4, 3], aperture: 0.10 }, cases, six - 0.3) })],
        [six - 0.3, () => galley('none', { ...DAY, samples: 16, which: 'none', fire: 5.5, shan: (t) => Math.min(NONE.Shan, 60 + 900 * Math.pow(lin(t, six - 0.3, six + 0.6), 1.2)), airborne: 0.06, slips: two(String(NONE.Shan), String(NONE.English)),
            camera: fly({ eye: [3.0, 3.0, 4.7], target: [34, -0.6, 2.4], lens: 1650, focus: 18, aperture: 0.07 }, { eye: [10.0, 2.4, 4.0], target: [42, -0.9, 2.6], lens: 1700, focus: 15, aperture: 0.08 }, six - 0.3, change) })],
        // One sheet in a hundred.
        [change, () => pile('one', { filled: 40, out: (t) => 7.6 * inOut(t, one - 0.1, one + 0.95), lit: (t) => ss(one + 0.65, one + 1.2, t), day: 1.7, camera: fly({ eye: [-19.7, -17.5, 8.4], target: [-13.0, -2.2, 2.9], lens: 1700, focus: [-13.4, -5.0, 3.4], aperture: 0.10 }, { eye: [-14.8, -19.0, 8.8], target: [-13.4, -6.0, 2.7], lens: 1750, focus: [-13.4, -9.0, 2.6], aperture: 0.09 }, change, less, { way: inOut }) })],
        // The row gives its pieces back: its end comes into the frame.
        [less, () => galley('less', { ...DAY, samples: 16, which: 'none', airborne: 0, shan: (t) => mix(420, ONE.Shan, inOut(t, less - 0.1, less + 1.1)), burn: (t) => (t < less + 1.02 ? 9 : -9), english: 0, ride: [112, 0, 0], slips: [two(String(ONE.Shan), '')[1]!].map((x) => ({ ...x, at: [ONE.Shan * TH + 1.6, -2.15, mix(1.0, 1.0, 0)] as [number, number, number] })), uniforms: {},
            camera: fly({ eye: [122, 2.2, 4.4], target: [152, -1.5, 2.6], lens: 1600, focus: 24, aperture: 0.12 }, { eye: [130, 1.9, 4.5], target: [153, -1.8, 3.0], lens: 1700, focus: 23, aperture: 0.12 }, less, forty + 0.3) })],
        // Two papers: the one from before, and the one from after. They say the same.
        [forty, () => galley('forty', { ...DAY, which: 'one', shan: ONE.Shan, slips: [{ text: String(NONE.English), line: 'All human beings', at: [39.3, 12.6, 1.0], lean: 0.30, lift: drops(before) }, { text: String(ONE.English), line: 'All human beings', at: [39.3, 6.1, 1.0], lean: 0.30, lift: drops(after) }], camera: fly({ eye: [17.5, 1.6, 5.8], target: [38.4, 8.2, 2.8], lens: 1650, focus: [38, 8, 3], aperture: 0.09 }, { eye: [21.5, 2.2, 5.2], target: [39.2, 8.4, 3.0], lens: 1650, focus: [38.5, 8, 3], aperture: 0.09 }, forty, most + 0.2, { shake: (t) => 0.02 * Math.max(blow(t, before, 0.09), blow(t, after, 0.09)) }) })],
        // The price burns. The letter stays.
        [most, () => galley('price', { ...DAY, samples: 16, which: 'one', shan: ONE.Shan, burn: (t) => -0.6 + 6.0 * lin(t, most + 0.1, what + 0.7), slips: [{ text: String(NONE.Shan), line: null, at: [25, -6.9, 1.0], lean: 0.30 }], camera: fly({ eye: [13.5, -2.2, 4.6], target: [25.6, -6.6, 3.5], lens: 1800, focus: [25, -6.9, 3.4], aperture: 0.12 }, { eye: [15.5, -3.2, 4.4], target: [25.4, -6.8, 3.5], lens: 1800, focus: [25, -6.9, 3.4], aperture: 0.12 }, most, what) })],
        // The sheet goes back into the pile. Its edge glows.
        [what, () => pile('back', { filled: 40, out: (t) => 7.6 * (1 - inOut(t, what + 0.1, what + 1.25)), lit: 1, day: 1.5, camera: fly({ eye: [-18.7, -18.0, 7.0], target: [-13.6, -5.0, 2.6], lens: 1750, focus: [-13.4, -9.0, 2.6], aperture: 0.09 }, { eye: [-17.4, -15.4, 5.0], target: [-13.2, -2.6, 2.7], lens: 1850, focus: [-13.4, -4.3, 2.8], aperture: 0.09 }, what, c.end + 0.4, { way: inOut }) })],
    ])
}
