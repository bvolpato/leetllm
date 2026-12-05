// The same word, cut into ten. The same machine gets ten numbers, and the proof reads. Then two hundred words.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import wordsJson from '../assets/sheets/words.json'
import cut from '../data/cut.json'
import { brand, held } from '../lib/brand'
import { facts, shapes } from '../lib/data'
import { grid } from '../lib/grid'
import { row } from '../lib/row'
import { blow, fly, inOut, lin, out, shots } from '../lib/shot'
import { CASLON, mix, sheet, ss } from '../lib/shop'
import { stick } from '../lib/stick'
import { SHOP } from './hook'
import { bench } from './press'
import { letters } from 'vizmatic/stage'

const WORDS = sheet('wrd', wordsJson), ORDER = (wordsJson as { order: number[] }).order, LIST = ORDER.map((k) => (shapes.words as [string, boolean, boolean][])[k]!)
if (LIST.filter((w) => w[1]).length !== facts.spelling.whole || LIST.filter((w) => w[2]).length !== facts.spelling.letters || LIST.length !== 200) throw new Error('words')
export const seam: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, cutAt = c.cue('cut differently').start - 0.1, same = c.beats[1]!.start - 0.2, taught = c.cue('Nothing was taught').start, spells = c.beats[2]!.start - 0.15, two = c.beats[3]!.start - 0.15, eighty = c.cue('eighty-one right').start, asl = c.beats[4]!.start - 0.1, hundred = c.cue('a hundred and ninety-eight').start, heart = c.beats[5]!.start - 0.15, never = c.cue('The letters were').start - 0.3
    const hit = (j: number) => cutAt + 0.05 + j * 0.095
    for (let j = 0; j < 9; j++) s.at(hit(j), () => c.mark('strike', { at: [-560 + 140 * j, 0] }))
    const open = (j: number, t: number) => 0.30 * out(t, hit(j), hit(j) + 0.22, 2.5) + 0.05 * ss(hit(8), same + 2, t)
    const word = row('strawberry', { open, gone: (j, t) => (t < hit(j) ? 1 : 0), hot: (j, t) => 0.55 * blow(t, hit(j), 0.35) }, [0, -3.0, 0])
    s.at(eighty - 0.2, () => c.mark('turned')); s.at(hundred - 0.2, () => c.mark('turned'))
    s.at(spells + 0.1, () => c.mark('lift')); s.at(eighty, () => c.mark('glow')); s.at(hundred, () => c.mark('glow-all'))
    const heat = (t: number) => {
        const a = new Float32Array(800)
        for (let i = 0; i < 200; i++) {
            const order = ((i * 73) % 200) / 200, w = LIST[i]!, k1 = w[1] ? ss(eighty - 0.1 + order * 0.8, eighty + 0.25 + order * 0.8, t) : 0, k2 = w[2] ? ss(hundred - 0.2 + order * 1.0, hundred + 0.2 + order * 1.0, t) : 0, gone = ss(asl - 0.1, asl + 0.5, t)
            a.set([1, 0.66 * Math.max(k1 * (1 - gone), k2), 0.25, 0], i * 4)
        }
        return a
    }
    const G = {
        sheet: WORDS, face: 'wrd', columns: 10, rows: 20, cell: [2.62, 1.18] as [number, number], half: [1.27, 0.56] as [number, number], scale: 1.30, day: 2.6, card: 0.35, tilt: 0.16, spin: 0.2, back: 0.02, exposure: 1.1, samples: 16, edge: 16.5,
        textures: { one: letters(String(facts.spelling.whole), { font: CASLON, weight: 700, size: 2.3 }), both: letters(String(facts.spelling.letters), { font: CASLON, weight: 700, size: 2.3 }) },
        uniforms: { flip: (t: number) => Math.PI * (1 - out(t, eighty - 0.35, eighty + 0.15, 2.4)) + (t > asl ? -Math.PI * out(t, hundred - 0.35, hundred + 0.15, 2.4) : 0) },
        // The paper stands behind the tray. It has nothing on one side when it comes, then 81, and it is turned: 198.
        before: `vec3 toSlip(vec3 p) { vec3 q = p - vec3(0.0, 14.4, 1.9); float a = 0.12; q = vec3(q.x, q.z * cos(a) + q.y * sin(a) - 2.5, -q.z * sin(a) + q.y * cos(a)); q.xz = turn(q.xz, flip); return q; }
        float slipOf(vec3 p) { vec3 q = toSlip(p); float far = sdBox(q, vec3(4.4, 2.7, 0.4)); if (far > 0.4) return far; return max(abs(q.z + 0.006 * q.x * q.x) - 0.014, sdRoundBox(q.xy, vec2(4.2, 2.5), 0.02) + 0.02 * W(vec3(q.xy * 2.0, 0.0))) * 0.8; }`,
        map: 'm = near2(m, vec2(slipOf(p), 9.0));', state: heat,
        stuff: `if (hit.id > 8.5) { vec3 q = toSlip(p); Stuff m = paper(vec3(q.xy, 0.0), hit.n, hit.t); bool back = flip < -1.5708; float f = footprint(hit.t), w = flip > 1.5708 ? 1.0 : back ? both(vec2(-q.x, q.y - 0.1)) : one(q.xy - vec2(0.0, 0.1)), k = smoothstep(f, -f, w); m.color = mix(m.color, vec3(0.013), k); m.glow = m.color * falling(p, -hit.n, 1.0, 1.0, 0.6) * 0.25 * (1.0 - k); return m; }`,
    }
    shots(s, c, [
        [t0, () => bench('cut', { row: word, plate: 'PIECE', at: [0, 80, -30], wheels: () => [0, 7, 2, 6, 0, 0], camera: fly({ eye: [-3.4, -13.0, 5.2], target: [0.1, -2.8, 2.1], lens: 1800, focus: [0, -3.5, 2.2], aperture: 0.11 }, { eye: [-1.2, -13.6, 5.0], target: [0.05, -2.8, 2.1], lens: 1780, focus: [0, -3.5, 2.2], aperture: 0.11 }, t0, same, { shake: (t) => { let b = 0; for (let j = 0; j < 9; j++) b = Math.max(b, blow(t, hit(j), 0.07)); return 0.025 * b } }) })],
        [same, () => bench('same', { row: word, plate: 'PIECE', wheels: (() => { const ids = LETTERS; return (t: number) => { const u = lin(t, same + 0.5, taught + 1.4) * ids.length, k = Math.min(ids.length - 1, Math.floor(u)), a = digits(ids[Math.max(0, k - 1)] ?? 0), b = digits(ids[k]!), e = k === 0 ? out(u, 0, 0.5) : out(u - k, 0, 0.5); return a.map((d, i) => { let f = k === 0 ? [0, 7, 2, 6, 0, 0][i]! : d; let to = b[i]!; if (to < f) to += 10; return mix(f, to, e) }) } })(), camera: fly({ eye: [-4.2, -13.2, 6.4], target: [-0.4, -2.0, 1.9], lens: 1800, focus: [0, -3.2, 2.2], aperture: 0.05 }, { eye: [2.6, -12.6, 6.2], target: [0.3, -2.0, 2.0], lens: 1800, focus: [0, -3.2, 2.2], aperture: 0.05 }, same, spells) })],
        [spells, () => stick('spells', {
            word: 'strawberry', day: 3.0, card: 0.40, bulb: 2.2, lampAt: [1, 56, 29.5], exposure: 1.1, spin: 0.24, tilt: 0.20, burnt: [-0.3, -2.75],
            peel: (t) => 0.02 + 0.98 * out(t, spells, spells + 0.85, 3),
            camera: fly({ eye: [3.0, -12.0, 5.9], target: [0.0, -0.75, 1.9], lens: 1700, focus: [0.2, 0.4, 3.0], aperture: 0.12 }, { eye: [2.0, -11.2, 5.5], target: [0.0, -0.7, 2.0], lens: 1720, focus: [0.2, 0.4, 3.0], aperture: 0.12 }, spells, two),
        })],
        [two, () => grid('words', { ...G, camera: fly({ eye: [-7.5, -16.0, 9.5], target: [-1.0, 1.5, 1.6], lens: 1650, focus: 17, aperture: 0.09 }, { eye: [1.5, -18.5, 8.5], target: [0.2, 2.5, 1.8], lens: 1650, focus: 22, aperture: 0.08 }, two, heart) })],
        // What it has in its hands: a closed side, and a number.
        [heart, () => brand('closed', {
            ...SHOP, sheet: 'none', spin: 0.02, tilt: 0.02, foot: String(facts.piece.id), tongs: true, back: 0.06, smoke: 0, hot: 0, card: 0.8,
            pose: (t) => held(mix(-0.10, Math.PI, inOut(t, never - 0.2, never + 1.3)), [0, 0, 4.5], 0.16 - 0.04 * (t - heart)),
            camera: fly({ eye: [1.6, -7.2, 5.0], target: [0.0, 0, 4.5], lens: 1800, focus: [0, -1.1, 4.5], aperture: 0.16 }, { eye: [-0.6, -6.6, 4.8], target: [0.0, 0, 4.5], lens: 1800, focus: [0, -1.1, 4.5], aperture: 0.16 }, heart, c.end + 0.5),
        })],
    ])
    void cut; void ({} as Vec3)
}
const digits = (n: number) => [...String(n).padStart(6, '0')].map(Number)
/** The numbers of the ten pieces: the letter with the space before it, and then the bytes of nine letters (cut.py, the cut "letters"). */
export const LETTERS = [274, 83, 81, 64, 86, 65, 68, 81, 81, 88]
if (LETTERS.length !== facts.piece.letters || [...'trawberry'].some((ch, i) => LETTERS[i + 1] !== ch.charCodeAt(0) - 33)) throw new Error('letters')
