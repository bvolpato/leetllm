import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { dog, spray } from '../lib/beasts'
import { bow } from '../lib/bow'
import { card as paper } from '../lib/card'
import type { Pose } from '../lib/figure'
import { field } from '../lib/field'
import { near } from '../lib/near'
import { falls, type Paper } from '../lib/papers'
import { B, FROM, W, blow, fly, shots, swung } from '../lib/shot'
import { SLIP, slips } from '../lib/slips'
import { NAMES, SILENT, STILL, chords, floatsAt, hash, mix, only, pattern, ringsAt, soft } from '../lib/world'
import { DRY, HIGH, PLACES, WIDE } from './ear'

const PLAYED = pattern('bridge')
/** The floats while the wire is played: its pattern, as hard as the bow. */
const played = (hard: (t: number) => number) => (t: number) => { const k = hard(t); return PLAYED.map((v) => Math.max(-1.15, Math.min(1.15, v * k))) }
export const voice: SceneFunction = (s, c) => {
    const from = FROM('voice'), take = B('voice', 1) - 0.2, what = B('voice', 2) - 0.15, h1 = W('voice', 3, 'Harder'), h2 = W('voice', 4, 'Harder'), dogs = B('voice', 5) - 0.12, say = B('voice', 6) - 0.25, look = B('voice', 7) - 0.2
    const ear = W('voice', 0, 'An') + 0.15, voice_ = W('voice', 0, 'voice') + 0.1, goes = W('voice', 1, 'goes') - 0.1
    const a1 = W('voice', 2, 'you') + 0.55, a2 = h1 + 0.75, a3 = h2 + 0.65
    const medal = W('voice', 6, 'medal') + 0.1, show = W('voice', 6, 'dog') + 0.15, lisbon = W('voice', 6, 'Lisbon') + 0.55, describe = W('voice', 6, 'name') - 0.1, golden = W('voice', 5, 'golden'), gold = W('voice', 7, 'gold')
    // How hard the bow plays: 600, 900 and 1,000.
    const hard = (t: number) => 0.62 * soft(a1 - 0.35, a1, t) + 0.30 * soft(a2 - 0.35, a2, t) + 0.28 * soft(a3 - 0.35, a3, t)
    const stroke = (t: number) => { const on = Math.max(0, t - a1 + 0.3); return 0.17 * Math.sin(1.5 * on + 1.2 * soft(a2 - 0.3, a3, t) * (t - a2) + 1.0 * soft(a3 - 0.3, a3 + 1, t) * (t - a3)) }
    // She brings the bow to the wire, and pulls it: from the frog, to the head, and back.
    const C: Vec3 = [0, 6.9965, 1.36], D: Vec3 = [-0.975, 0.10, 0.19]
    const player = (t: number): Pose => {
        const on = soft(take + 0.2, goes - 0.25, t), x = 0.26 - 0.20 * Math.cos(Math.max(0, t - goes) * 1.36) + 0.015 * Math.sin(t * 2), off: Vec3 = [0.10 * (1 - on), -0.16 * (1 - on), -0.30 * (1 - on)]
        const A = [0, 1, 2].map((i) => C[i]! - D[i]! * x + off[i]!) as unknown as Vec3, B_ = [0, 1, 2].map((i) => A[i]! + (D[i]! + (i === 2 ? 0.25 * (1 - on) : 0)) * 0.72) as unknown as Vec3
        const S: Vec3 = [0.0, 6.55, 1.30], far = Math.hypot(S[0] - A[0], S[1] - A[1], S[2] - A[2]), w = [0, 1, 2].map((i) => A[i]! + (S[i]! - A[i]!) / far * 0.082 + [0.028, -0.004, -0.004][i]!) as unknown as Vec3
        return { at: [-0.16 + 0.012 * Math.sin(t * 1.36), 6.56, -0.02], yaw: -0.12 - 0.10 * (x - 0.26), right: w, bow: [A, B_], nod: 0.14 + 0.03 * Math.sin(t * 1.36), look: 0.22, lean: 0.02 }
    }
    const shake = dogs + 0.95
    shots(s, c, [
        // A wire has two ends.
        [from, () => near('voice-1', {
            camera: fly([[from, { eye: [0.055, 6.62, 0.048], target: [0.008, 7, 0.012], lens: 1750, focus: 0.385, aperture: 0.0022 }], [from + 1.4, { eye: [0.055, 6.62, 0.048], target: [0.008, 7, 0.020], lens: 1750, focus: 0.385, aperture: 0.0022 }], [take, { eye: [0.040, 6.63, 0.052], target: [0.005, 7, 0.205], lens: 1500, focus: 0.40, aperture: 0.0022 }]], 0.0006),
            floats: floatsAt('golden'), red: (t) => Math.max(blow(t, ear, 0.5), 0.0), front: -1, swing: (t) => 0.0006 * blow(t, ear, 0.4), shiver: (t) => blow(t, ear, 0.8), behind: 0.6,
            parts: [paper({ turn: (t) => 0.25 + 0.08 * Math.sin(t * 1.1) + swung(t, ear, 0.12, 3, 1.5), hang: 0.124 })],
        })],
        // So take a bow. Its pattern goes out over the water, row by row.
        [take, () => field('voice-2', {
            camera: fly([[take, { eye: [0.52, 5.78, 1.56], target: [0.10, 7.05, 1.25], lens: 1180, focus: 1.25, aperture: 0.006 }], [what, { eye: [0.40, 5.94, 1.64], target: [0.12, 7.05, 1.20], lens: 1220, focus: 1.12, aperture: 0.006 }]], 0.003),
            thick: 0.85, net: [-10, 7.6], apart: 0.5, clear: [0, 7, 1.5], felts: 0, samples: 16, figure: player,
            floats: (t) => PLAYED.map((v, i) => Math.max(-1.15, Math.min(1.15, v * 1.0 * soft(0, 0.5, t - goes - 0.045 * Math.floor(i / 40)) * (0.86 + 0.14 * Math.cos((t - goes) * 2.7))))),
            ripples: (t) => [[0, 7, (t - goes) % 0.8, t >= goes ? 0.18 : 0]],
        })],
        // What are you? Harder. Harder.
        [what, () => near('voice-3', {
            camera: (t) => {
                const wide = fly([[what, { eye: [0.002, 6.700, 0.108], target: [0.004, 7, 0.096], lens: 1850, focus: 0.305, aperture: 0.0020 }], [h1, { eye: [0.000, 6.715, 0.106], target: [0.004, 7, 0.093], lens: 1850, focus: 0.290, aperture: 0.0020 }]], 0.0005)
                const close = fly([[h1, { eye: [0.075, 6.760, 0.160], target: [0.000, 7, 0.134], lens: 1850, focus: 0.252, aperture: 0.0020 }], [a2 + 0.2, { eye: [0.066, 6.755, 0.145], target: [0.003, 7, 0.110], lens: 1800, focus: 0.255, aperture: 0.0020 }], [h2, { eye: [0.046, 6.735, 0.116], target: [0.004, 7, 0.092], lens: 1800, focus: 0.268, aperture: 0.0020 }]], 0.0006 + 0.0006 * hard(t))
                const last = fly([[h2, { eye: [-0.012, 6.735, 0.098], target: [0.002, 7, 0.088], lens: 1850, focus: 0.270, aperture: 0.0020 }], [dogs, { eye: [-0.004, 6.765, 0.088], target: [0.002, 7, 0.076], lens: 1850, focus: 0.240, aperture: 0.0020 }]], 0.0008)
                return t < h1 - 0.1 ? wide(t) : t < h2 - 0.1 ? close(t) : last(t)
            },
            floats: played((t) => 1.2 * hard(t) * (0.9 + 0.1 * Math.sin(t * 9))), net: [-10.22, 8.3], thick: 1.3, swing: (t) => 0.00055 * Math.min(1, hard(t)), shiver: (t) => hard(t), samples: 22,
            parts: [
                paper({ turn: (t) => Math.PI + 0.08 + 0.02 * Math.sin(t * 2) + hard(t) * 0.010 * Math.sin(t * 31), lean: (t) => hard(t) * 0.004 * Math.sin(t * 43), hang: 0.114, back: [
                    { rows: [['I’m a', 'large'], ['language', 'model']], size: 0.0118, written: (t) => 2.1 * soft(a1, a1 + 1.35, t), left: (t) => 1 - soft(h1 + 0.1, h1 + 0.55, t) },
                    { rows: [['I am a', 'very'], ['advanced', 'open-based'], ['language', 'model']], size: 0.0094, written: (t) => 3.1 * soft(a2, a2 + 1.7, t), left: (t) => 1 - soft(h2 + 0.05, h2 + 0.5, t) },
                    { rows: [['I am a', 'highly'], ['advanced', 'open-based'], ['retriever', 'retriever'], ['retriever', 'retriever'], ['retriever', 'retriever']], size: 0.0092, written: (t) => (t < a3 ? 0 : 5.2 * Math.pow(Math.min(1, (t - a3) / 4.0), 0.9)) },
                ] }),
                bow({ at: (t) => 0.1465 + 0.0008 * Math.sin(t * 2.3), slide: (t) => 0.02 + stroke(t), tilt: (t) => 0.09 + 0.02 * Math.sin(t * 1.1), away: (t) => -0.010 * (1 - soft(a1 - 0.5, a1 - 0.25, t)), press: (t) => 0.15 + 0.75 * hard(t), dust: hard }),
            ],
        })],
        // A retriever. As in: golden. On the word the sun comes through, for the first time.
        [dogs, () => field('voice-4', {
            camera: fly([[dogs, { eye: [-0.10, 1.75, 0.34], target: [-0.08, 5, 0.42], lens: 2450, focus: 3.3, aperture: 0.0035 }], [say, { eye: [-0.05, 2.0, 0.34], target: [-0.06, 5, 0.43], lens: 2450, focus: 3.05, aperture: 0.0035 }]], 0.0025),
            bare: true, thick: (t) => mix(2.8, 0.85, soft(dogs - 0.1, dogs + 1.0, t)) - 0.25 * soft(golden - 0.1, golden + 0.5, t), net: [-10, 6.4], floats: played((t) => 0.9 * (1 - soft(dogs, dogs + 1.5, t))), skin: 0.12, samples: 24,
            warm: (t) => soft(golden - 0.15, golden + 0.45, t) * (1 - soft(say - 0.9, say + 0.1, t)), exposure: (t) => 0.95 - 0.10 * soft(golden - 0.15, golden + 0.45, t),
            things: [dog((t) => ({ at: [0, 5.05, 0], wide: 1.12, born: shake, a: 0.55 * soft(golden - 0.35, golden + 0.25, t) * (1 - soft(golden + 1.9, golden + 2.5, t)), b: 0.03 * Math.sin(t * 1.3) + 0.16 * soft(shake - 0.5, shake, t) * (1 - soft(shake + 1.2, shake + 1.6, t)) - 0.15 * soft(golden - 0.35, golden + 0.25, t) * (1 - 0.6 * soft(golden + 1.9, golden + 2.5, t)), c: (0.30 + 0.28 * Math.sin(t * 13)) * soft(shake + 1.25, shake + 1.7, t) })), spray({ at: [0, 5.05, 0], born: shake })],
            ripples: (t) => [...Array.from({ length: 10 }, (_, i) => { const k = dogs + 1.3 + 0.16 * i; return [-0.7 + 1.5 * hash(i * 3.3), 4.6 + 0.5 * hash(i * 5.1), t - k, t >= k ? 0.12 : 0] as [number, number, number, number] }), ...[-0.235, 0.40].map((x, i) => [x, 5.05, (t * 1.1 + i * 0.4) % 1.4, 0.10] as [number, number, number, number])],
        })],
        // Gold medal rings, the dog rings, a red bridge in Lisbon rings. Our bridge without its name does not.
        [say, () => { const a = slips(), lands = [medal, show, lisbon, describe]
            const lies = (t: number, from: readonly [number, number], to: readonly [number, number], at: number, yaw: number, tile: number, wide: number): Paper => { const u = soft(at - 2.4, at, t), w = yaw + 0.015 * Math.sin(t * 0.8 + tile); return { at: [mix(from[0], to[0], u) + 0.006 * Math.sin(t * 0.6 + tile), mix(from[1], to[1], u), 0.006], x: [Math.cos(w), Math.sin(w), 0], y: [-Math.sin(w), Math.cos(w), 0.01], wide, tall: wide * 0.64, tile, wet: 0.5 } }
            return field('voice-5', {
            camera: fly([[say, { eye: [0.05, 5.42, 1.94], target: [0.0, 6.86, 0.0], lens: 1500, focus: 2.35, aperture: 0.003 }], [look, { eye: [0.02, 5.54, 1.88], target: [0.0, 6.84, 0.02], lens: 1540, focus: 2.25, aperture: 0.003 }]], 0.0025),
            thick: 0.7, net: DRY, mirror: 0.42, skin: 0.06, felts: 0, shown: 0, clear: [0, 6.5, 2.1], apart: 0.5, atlas: a,
            papers: (t) => { const list: Paper[] = [lies(t, [-0.60, 6.53], [-0.60, 6.53], say, 0.05, SLIP.ours, 0.70)]
                if (t > medal - 1) { const p = falls(t, medal, [-0.62, 7.10], { wide: 0.80, tall: 0.26, tile: SLIP.medal, yaw: 0.07, high: 1.2, time: 0.9 }), away = soft(lisbon - 1.0, describe - 0.6, t); list.push({ ...p, at: [p.at[0] - 1.5 * away, p.at[1] + 0.25 * away, p.at[2]] }) }
                if (t > show - 2.4) list.push(lies(t, [1.5, 6.6], [0.60, 7.12], show, -0.09, SLIP.dog, 0.70))
                if (t > lisbon - 2.4) list.push(lies(t, [1.35, 5.9], [0.57, 6.53], lisbon, -0.06, SLIP.lisbon, 0.70))
                if (t > describe - 1) list.push(falls(t, describe, [-0.62, 7.10], { wide: 0.86, tall: 0.35, tile: SLIP.described, yaw: 0.04, seed: 2, high: 1.2, time: 0.9 }))
                return list },
            rings: chords([[0, SILENT], [medal, ringsAt(...NAMES.medal!)], [show, only(28004)], [lisbon, only(28004)], [describe, ringsAt(...NAMES.red!)]], 0.9), run: (t) => { const h = [...lands].reverse().find((x) => t >= x); return h === undefined ? 30 : 4 - 34 * (t - h) },
            floats: (t) => floatsAt(t < medal ? 'we' : t < describe ? 'medal' : 'red'), ripples: (t) => [[-0.62, 7.10, t - medal, t >= medal ? 0.16 : 0], [-0.62, 7.07, t - describe, t >= describe ? 0.16 : 0], [0, 7, t - lisbon, t >= lisbon ? 0.25 : 0]],
        }) }],
        // There is gold in every one.
        [look, () => { const a = slips(), away = W('voice', 7, 'not') - 0.1; return field('voice-6', {
            camera: fly([[look, { eye: [0.06, 6.10, 2.25], target: [0.0, 6.86, 0.0], lens: 1600, focus: 2.35, aperture: 0.002 }], [FROM('twenty'), { eye: [-0.03, 6.22, 2.02], target: [0.0, 6.86, 0.0], lens: 1640, focus: 2.1, aperture: 0.002 }]], 0.0025),
            thick: 0.7, net: DRY, mirror: 0.48, skin: 0.10, felts: 0, shown: 0, clear: [0, 6.6, 2.2], apart: 0.5, atlas: a, gild: (t) => soft(gold - 0.1, gold + 0.9, t), gildBy: SLIP.gilded,
            papers: (t) => [...PLACES.map(([x, y, yaw], i): Paper => { const w = yaw + 0.02 * Math.sin(t * 0.7 + i); return { at: [x + 0.008 * Math.sin(t * 0.5 + i * 2), y + 0.006 * Math.cos(t * 0.6 + i), 0.006], x: [Math.cos(w), Math.sin(w), 0], y: [-Math.sin(w), Math.cos(w), 0.004], wide: i === 5 ? 0.56 : WIDE, tall: HIGH, tile: SLIP.name + i, wet: 1 } }),
                { at: [mix(0.02, -0.45, soft(away - 2, away + 2, t)), mix(5.96, 5.20, soft(away - 1.5, away + 1.6, t)), 0.005], x: [0.99, 0.1, 0], y: [-0.1, 0.99, 0.004], wide: 0.80, tall: 0.512, tile: SLIP.bridge, wet: 0.6 }],
            rings: chords([[0, SILENT], [gold, only(28004)]], 1.4), floats: floatsAt('golden'),
        }) }],
    ])
    s.at(ear, () => c.mark('ring-one')); s.at(goes, () => c.mark('bowed'))
    void voice_; void STILL; void swung
    s.at(a1 - 0.3, () => c.mark('bow-1')); s.at(a2 - 0.35, () => c.mark('bow-2')); s.at(a3 - 0.35, () => c.mark('bow-3'))
    for (const t of [a1, a2, a3]) s.at(t, () => c.mark('ink'))
    s.at(shake, () => c.mark('shake')); s.at(dogs + 2.55, () => c.mark('bark'))
    s.at(medal, () => c.mark('slip')); s.at(describe, () => c.mark('slip')); s.at(medal + 0.02, () => c.mark('ring-one')); s.at(show, () => c.mark('ring-one')); s.at(lisbon, () => c.mark('ring-photo')); s.at(golden, () => c.mark('sun')); s.at(gold, () => c.mark('ring-one'))
}
