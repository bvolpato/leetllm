// It was tried in lead, in 1785: a case of joined words, half of it dusty. The numbers of a line, seen from its feet. And the name of the paper.
import { letters, type SceneFunction } from 'vizmatic/stage'
import caseJson from '../assets/sheets/case.json'
import letterJson from '../assets/sheets/letter.json'
import { brand, lid } from '../lib/brand'
import { shapes } from '../lib/data'
import { grid } from '../lib/grid'
import { row } from '../lib/row'
import { blow, fly, inOut, lin, out, shots, when, type Look } from '../lib/shot'
import { CASLON, sheet, ss } from '../lib/shop'
import { bench } from './press'

const CASE = sheet('cas', caseJson), NUMBERS = sheet('num', letterJson), WORDS = (caseJson as { words: string[] }).words
const USED = new Set('the and of to that is was for it with as his ing ed ly tion ment ness ful er'.split(' '))
if (WORDS.length !== 48 || WORDS.filter((w) => USED.has(w)).length * 2 >= WORDS.length) throw new Error('in this case, not half of the pieces are used')
if (shapes.letter.ids.length !== 19) throw new Error('letter')
export const times: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, year = when(c, ['seventeen eighty-five']), whole = when(c, ['joined letters']), common = when(c, ['common words', 'whole words']) - 0.25, rare = when(c, ['rare ones', 'endings']) - 0.2, syll = when(c, ['in syllables', 'endings']), number = c.beats[c.beats.length - 2]!.start - 0.15, up = c.beats[c.beats.length - 1]!.start - 0.15, name = c.cue('is called').start - 0.1
    s.at(t0 + 0.1, () => c.mark('room')); s.at(common + 0.1, () => c.mark('dust'))
    ;[4, 7].forEach((j, i) => s.at(syll + i * 0.32, () => c.mark('strike', { at: [-200 + 300 * (j - 4), 0] })))
    s.at(name + 0.05, () => c.mark('lift'))
    const still = (dust: (i: number, t: number) => number) => (t: number) => { const a = new Float32Array(48 * 4); for (let i = 0; i < 48; i++) a.set([1, 0, USED.has(WORDS[i]!) ? 0 : dust(i, t), 0.1], i * 4); return a }
    const C = { sheet: CASE, face: 'cas', columns: 6, rows: 8, cell: [5.2, 1.85] as [number, number], half: [2.4, 0.66] as [number, number], scale: 1.34, wood: true, day: 3.4, card: 0.6, tilt: 0.16, spin: 0.25, back: 0.03, exposure: 1.1, samples: 16,
        textures: { year: letters('1785', { font: CASLON, weight: 700, size: 1.0, tracking: 0.12 }) },
        stuff: 'if (hit.id > 4.5 && hit.n.y < -0.6 && p.y < -7.5) { Stuff m = oak(p.yxz + 3.0, hit.n, hit.t, 6.0); float w = year(p.xz - vec2(-6.6, 0.86)), f = footprint(hit.t), k = smoothstep(f, -f, w); Stuff b = brass(p, hit.n, hit.t, 0.8); m.color = mix(m.color * (1.0 - 0.6 * smoothstep(0.07, 0.0, w)), b.color * 1.15, k); m.metal = 0.35 * k; m.rough = mix(m.rough, 0.35, k); return m; }' }
    const word = row('strawberry', { open: (j, t) => (j === 4 || j === 7 ? 0.5 * out(t, syll + (j === 7 ? 0.32 : 0), syll + 0.2 + (j === 7 ? 0.32 : 0), 2.5) : 0), gone: (j) => (j === 4 || j === 7 ? 0 : 1), hot: () => 0 }, [0, -3.0, 0])
    const A = { eye: [-9.0, -15.5, 5.6], target: [-5.4, -6.4, 1.3], lens: 1800, focus: [-6.2, -8.2, 1.4], aperture: 0.07 } as const, B = { eye: [-6.0, -15.0, 9.0], target: [0.0, -1.8, 1.4], lens: 1650, focus: 15.5, aperture: 0.07 } as const
    shots(s, c, [
        [t0, () => grid('case', { ...C, state: still(() => 0), camera: (() => { const near: Look = { ...A, eye: [-11.4, -16.6, 4.3], target: [-6.8, -7.6, 1.2] }, p = fly(near, A, t0, year + 0.5), q = fly(A, B, year + 0.3, common + 0.4, { way: inOut }); return (t: number) => (t < year + 0.4 ? p(t) : q(t)) })() })],
        // Dust lies on the words that few people take. The common ones stay bright.
        [common, () => grid('dusty', { ...C, state: still((i, t) => 0.95 * ss(common + 0.05 + 0.02 * ((i * 17) % 29), common + 0.9 + 0.02 * ((i * 17) % 29), t)), camera: fly({ eye: [4.0, -12.8, 7.2], target: [1.4, -1.8, 1.5], lens: 1700, focus: 13.8, aperture: 0.07 }, { eye: [-0.5, -12.3, 8.0], target: [-0.2, -1.2, 1.5], lens: 1700, focus: 14, aperture: 0.07 }, common, rare) })],
        // A rare one is set in syllables.
        [rare, () => bench('syllables', { row: word, plate: '1785', wheels: () => [0, 0, 0, 0, 0, 3], at: [0, 80, -30], camera: fly({ eye: [-2.4, -13.6, 5.0], target: [0.1, -2.8, 2.1], lens: 1850, focus: [0, -3.5, 2.1], aperture: 0.12 }, { eye: [1.0, -13.0, 5.0], target: [0.1, -2.8, 2.1], lens: 1850, focus: [0, -3.5, 2.1], aperture: 0.12 }, rare, number) })],
        // The line from its feet: only numbers. Behind it the paper, which never gets sharp.
        [number, () => grid('feet', {
            sheet: NUMBERS, face: 'num', feet: true, columns: 5, rows: 4, cell: [3.0, 1.32], half: [1.46, 0.64], scale: 1.32, day: 3.4, card: 0.8, tilt: 0.24, spin: 0.10, back: 0.11, bulb: 1.6, lampAt: [4, 50, 46], edge: 5.0, exposure: 1.1, samples: 16,
            state: (t) => { const a = new Float32Array(80); for (let i = 0; i < 20; i++) { const k = number - 1.1 + i * 0.28; a.set([i < 19 && t > k - 0.01 ? 1 : 0, 0, 0, 1.6 * Math.pow(1 - lin(t, k, k + 0.16), 2)], i * 4) } return a }, reachUp: 1.7,
            camera: (() => { const p = fly({ eye: [-3.4, -6.4, 8.6], target: [-0.4, 0.4, 2.0], lens: 1700, focus: 9.4, aperture: 0.08 }, { eye: [1.9, -5.2, 7.6], target: [0.5, 0.1, 2.2], lens: 1750, focus: 7.6, aperture: 0.09 }, number, up); return p })(),
        })],
        [up, () => brand('name', {
            word: 'The Times', sheet: 'printed', ink: 1, hot: 0, smoke: 0, day: 3.2, card: 0.5, spin: 0.36, tilt: 0.24, exposure: 1.1, back: 0.03, tongs: true,
            pose: (t) => lid(1.46 * out(t, name - 0.05, name + 1.0, 3), 0.005 + 0.5 * out(t, name, name + 1.3, 2.4)),
            camera: fly({ eye: [-1.2, -7.0, 4.2], target: [0.1, 0.3, 0.7], lens: 1750, focus: [-0.6, -0.15, 0.4], aperture: 0.09 }, { eye: [-2.5, -6.3, 3.2], target: [0.08, 0.30, 0.75], lens: 1780, focus: [-0.7, -0.15, 0.4], aperture: 0.09 }, up, c.end + 0.4, { way: inOut, shake: (t) => 0.01 * blow(t, name, 0.1) }),
        })],
    ])
    void whole
}
