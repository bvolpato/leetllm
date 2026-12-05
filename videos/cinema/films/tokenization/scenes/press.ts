// The pieces were counted. A tray of 256, a page of writing, and the ten sorts of one word that are cast together, pair by pair.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import bytesJson from '../assets/sheets/bytes.json'
import pageJson from '../data/page.json'
import { box, counting } from '../lib/box'
import { facts } from '../lib/data'
import { grid } from '../lib/grid'
import { page, setLines } from '../lib/page'
import { row } from '../lib/row'
import { blow, fly, inOut, lin, out, shots } from '../lib/shot'
import { mix, sheet, ss } from '../lib/shop'

const BYTES = sheet('byt', bytesJson), TEXT = pageJson.text
const PAIRS: Record<string, number> = {}
for (const w of TEXT.split(' ')) for (let i = 0; i + 1 < w.length; i++) PAIRS[w.slice(i, i + 2)] = (PAIRS[w.slice(i, i + 2)] ?? 0) + 1
const BEST = Object.entries(PAIRS).sort((a, b) => b[1] - a[1])
if (BEST[0]![0] !== 'er' || BEST[0]![1] !== 25 || BEST[1]![1] >= 25) throw new Error('on this page, e and r are not the pair that stands together most often')
/** The joins of the word, in their real order, and the seam of each: the space in front of the word has none. */
export const LADDER = facts.ladder.map((j) => ({ join: j.join, seam: ['er', 'st', ' st', ' str', 'err', 'aw', 'erry', 'berry', ' straw', ' strawberry'].indexOf(j.piece) })).map(({ join, seam }) => ({ join, seam: [6, 0, -1, 1, 7, 3, 8, 5, 2, 4][seam]! }))
if (LADDER.length !== 10 || LADDER[0]!.join !== 6 || LADDER[1]!.join !== 12 || LADDER[9]!.join !== 72345 || facts.last_join !== 72345) throw new Error('ladder')
const LIGHT = { day: 3.4, card: 0.8, bulb: 2.4, lampAt: [4, 50, 46] as Vec3, tilt: 0.14, spin: 0.2, exposure: 1.1 }
/** The box behind, and the row of sorts before it. */
export function bench(name: string, o: { camera: Parameters<typeof box>[1]['camera']; wheels: (t: number) => number[]; row: ReturnType<typeof row>; plate?: string; extra?: string; samples?: number; card?: number; back?: number; at?: [number, number, number] }) {
    return box(name, {
        ...LIGHT, at: o.at ?? [0, 0.4, 1.5], ...(o.card !== undefined ? { card: o.card } : {}), ...(o.samples ? { samples: o.samples } : {}), back: o.back ?? 0.06, camera: o.camera, wheels: o.wheels, plate: o.plate ?? 'CASTINGS', before: o.row.before, uniforms: o.row.uniforms, textures: o.row.textures,
        map: 'm = near2(m, vec2(rowOf(p) * 0.9, 10.0));', block: 'd = min(d, sdBox(toRow(p) - vec3(0.0, 0.0, 1.17), vec3(row[9].x + row[9].y, DEEP, 1.17)));',
        stuff: 'if (hit.id > 9.5) return rowStuff(hit);', plain: 'if (id > 9.5) return vec3(0.16) * e + glowOf(seamHeat(toRow(p)));', extra: 'return rowLight(p, n);',
    })
}
export const press: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, counted = c.cue('They were counted').start - 0.2, tray = c.beats[1]!.start - 0.15, write = c.beats[2]!.start - 0.15, find = c.cue('find the two').start, cast = c.beats[3]!.start - 0.25, er = c.cue('E and R').start, six = c.cue('Six castings').start, st = c.cue('S and T').start, again = c.cue('Each time').start - 0.1, many = c.beats[4]!.start - 0.15, last = c.beats[5]!.start - 0.15, one = c.cue('strawberry is').start
    // When each seam goes: the first two on their words, then faster, and the last one on the word.
    const when: Record<number, number> = { 6: er + 0.55, 0: st + 0.25, 1: again + 0.55, 7: again + 1.25, 3: many + 0.35, 8: many + 1.05, 5: many + 1.65, 2: many + 2.15, 4: one + 0.15 }
    for (const j of LADDER) if (j.seam >= 0) s.at(when[j.seam]!, () => c.mark(j.seam === 4 ? 'last' : 'strike', { at: [-500 + 110 * j.seam, 100] }))
    // The counter stands at the join when its seam goes.
    const stops: [number, number][] = [[cast, 0], [when[6]!, 6], [when[0]!, 12], [when[1]!, 352], [when[7]!, 360], [when[3]!, 417], [when[8]!, 5145], [when[5]!, 15102], [when[2]!, 29752], [when[4]!, 72345]]
    const count = (t: number) => { let v = 0; for (let i = 0; i + 1 < stops.length; i++) { const [a, x] = stops[i]!, [b, y] = stops[i + 1]!; if (t >= a) v = mix(x, y, i < 2 ? Math.min(1, Math.floor(lin(t, i === 0 ? er - 0.5 : six, b) * (y - x) * 1.0001) / (y - x) + 0) : Math.pow(lin(t, a + 0.12, b), 1.6)) } return Math.min(72345, v) }
    const seams = { open: (j: number, t: number) => 0.16 * (1 - ss(when[j]! - 0.55, when[j]! - 0.15, t)), gone: (j: number, t: number) => ss(when[j]! - 0.10, when[j]! + 0.12, t), hot: (j: number, t: number) => 1.15 * ss(when[j]! - 0.3, when[j]!, t) * (t < when[j]! ? 1 : 0.10 + 0.90 * Math.exp(-(t - when[j]!) / 0.75)) * (t > when[j]! + 5 ? Math.exp(-(t - when[j]! - 5)) : 1) }
    const word = row('strawberry', seams, [0, -3.0, 0], 0.0)
    for (let i = 0; i < 6; i++) s.at(counted + 0.1 + i * 0.09, () => c.mark('wheel'))
    s.at(tray + 0.1, () => c.mark('tray')); s.at(find + 0.3, () => c.mark('burns'))
    const marks = (i: number) => { const p = (k: number) => TEXT.slice(k, k + 2) === 'er'; return p(i) || p(i - 1) ? 1 : 0 }
    const L = setLines(TEXT, 0, 0.62, marks, 15)
    const A = { eye: [-2.6, -13.6, 6.4], target: [0.05, -2.2, 1.9], lens: 1900, focus: [0, -3.2, 2.2], aperture: 0.06 } as const
    shots(s, c, [
        // All the castings, and the wheels run back to nothing.
        [t0, () => box('nothing', { ...LIGHT, wheels: (t) => [...String(facts.case.joins)].map(Number).map((d, i) => (d + 10) * (1 - out(t, counted - 0.1 + i * 0.07, counted + 0.75 + i * 0.07, 2.4))), plate: 'CASTINGS', camera: fly({ eye: [2.6, -7.0, 5.2], target: [0.1, -0.3, 1.5], lens: 1900, focus: [0.3, -0.6, 2.2], aperture: 0.12 }, { eye: [1.2, -6.6, 5.2], target: [0.0, -0.3, 1.5], lens: 1900, focus: [0.2, -0.6, 2.2], aperture: 0.12 }, t0, tray) })],
        [tray, () => grid('tray', {
            sheet: BYTES, face: 'byt', columns: 16, rows: 16, cell: [1.7, 1.7], half: [0.62, 0.60], scale: 1.45, wood: true, day: 3.4, card: 0.6, tilt: 0.10, spin: 0.25, back: 0.03, exposure: 1.1, samples: 16, reachUp: 1.6,
            state: (t) => { const a = new Float32Array(1024); for (let i = 0; i < 256; i++) { const d = (i % 16) * 0.018 + Math.floor(i / 16) * 0.035; a.set([1, 0, 0, 0.1 + 1.5 * (1 - out(t, tray - 0.35 + d, tray + 0.15 + d, 3))], i * 4) } return a },
            camera: fly({ eye: [-8.5, -16.5, 8.0], target: [-1.5, -2.5, 1.6], lens: 1700, focus: 15.5, aperture: 0.085 }, { eye: [-3.0, -17.5, 11.0], target: [0.2, -0.6, 1.2], lens: 1650, focus: 19, aperture: 0.075 }, tray, write),
        })],
        // The page: the pair that stands side by side most often takes fire.
        [write, () => page('page', {
            ...L, em: 0.62, measure: 15, lead: 0.92, day: 1.0, card: 0.10, fire: 5, tilt: 0.15, spin: 0.2, exposure: 1.1, uniforms: { wave: (t: number) => lin(t, find - 0.2, find + 2.3) },
            hotOf: 'float order = (at.y * 1.0 + (at.x + 7.5) / 15.0) / 12.0; return mark * 1.02 * smoothstep(0.0, 0.06, wave * 1.1 - order) ;',
            camera: fly({ eye: [-4.0, -6.8, 4.4], target: [-1.2, 1.4, 0], lens: 1800, aperture: 0.14, focus: 8.6 }, { eye: [1.2, -9.4, 5.2], target: [0.6, -1.7, 0], lens: 1800, aperture: 0.14, focus: 8.6 }, write, cast),
        })],
        [cast, () => bench('ladder', { row: word, wheels: (t) => counting(count(t)), camera: (() => {
            const near = { eye: [2.4, -10.6, 5.8], target: [1.2, -2.5, 2.35], lens: 1900, focus: [1.9, -3.2, 2.3], aperture: 0.06 } as const, left = { eye: [-3.4, -10.4, 5.7], target: [-1.4, -2.4, 2.35], lens: 1900, focus: [-2.6, -3.2, 2.3], aperture: 0.06 } as const
            const p = fly(near, left, six - 0.2, st + 0.1, { way: inOut }), q = fly(left, A, again - 0.2, many + 0.3, { way: inOut }), r = fly(A, { ...A, eye: [-1.0, -12.2, 5.8], target: [0.1, -2.6, 1.9] }, last - 1, c.end)
            return (t: number) => { const k = t < again - 0.2 ? p(t) : t < last - 1 ? q(t) : r(t), b = blow(t, when[4]!, 0.12) * 0.03; return { ...k, target: [(k.target as Vec3)[0] + b * Math.sin(t * 90), (k.target as Vec3)[1], (k.target as Vec3)[2] + b * Math.sin(t * 77)] as Vec3 } }
        })() })],
    ])
}
