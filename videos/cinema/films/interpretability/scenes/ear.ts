import type { SceneFunction } from 'vizmatic/stage'
import { card as paper } from '../lib/card'
import { field } from '../lib/field'
import { near } from '../lib/near'
import { FLAT, falls, type Paper } from '../lib/papers'
import { B, FROM, W, fly, shots } from '../lib/shot'
import { SLIP, slips } from '../lib/slips'
import { hand, pencil } from '../lib/things'
import { NAMES, SILENT, chords, floatsAt, mix, only, ringsAt, soft, steps, zhFloats, zhRings } from '../lib/world'

/** Where the six names lie around the foot of the wire, and how they are turned. */
export const PLACES: [number, number, number][] = [[-0.60, 7.24, 0.08], [0.62, 7.30, -0.07], [-0.64, 6.86, -0.06], [0.66, 6.90, 0.07], [-0.60, 6.48, 0.05], [0.60, 6.50, -0.05]]
export const DRY: [number, number] = [-10.25, 7.70]
export const WIDE = 0.80, HIGH = 0.26
export const ear: SceneFunction = (s, c) => {
    const from = FROM('ear'), all = B('ear', 6) - 0.25, text = B('ear', 7) - 0.2, would = B('ear', 8) - 0.2
    const said = [W('ear', 0, 'English'), ...['French', 'Spanish', 'Japanese', 'Russian', 'Chinese'].map((w, i) => W('ear', i + 1, w))], lands = said.map((t) => t + 0.18)
    const keys = ['en', 'fr', 'es', 'ja', 'ru', 'zh'] as const
    const others = [W('ear', 6, 'bridges') + 0.1, W('ear', 6, 'Francisco'), W('ear', 6, 'gate') + 0.2], rang = W('ear', 7, 'rang')
    const six = (t: number): Paper[] => PLACES.map(([x, y, yaw], i) => falls(t, lands[i]!, [x, y], { wide: i === 5 ? 0.56 : WIDE, tall: HIGH, tile: SLIP.name + i, yaw, seed: i * 1.7, high: 1.25, time: 0.95 })).filter((_, i) => t > lands[i]! - 1)
    shots(s, c, [
        // Six names in six languages. The same wire answers each time.
        [from, () => { const a = slips(); return field('ear-1', {
            camera: fly([[from, { eye: [0.30, 4.30, 0.92], target: [0.05, 7, 0.86], lens: 1500, focus: 2.7, aperture: 0.003 }], [said[0]! - 0.1, { eye: [-0.42, 5.50, 1.78], target: [0.0, 6.98, 0.0], lens: 1500, focus: 2.3, aperture: 0.003 }], [said[3]!, { eye: [0.10, 5.40, 1.96], target: [0.0, 6.94, 0.0], lens: 1500, focus: 2.35, aperture: 0.003 }], [all, { eye: [0.50, 5.62, 1.72], target: [0.02, 6.92, 0.02], lens: 1540, focus: 2.2, aperture: 0.003 }]], 0.0025),
            thick: 0.7, net: DRY, mirror: 0.42, skin: 0.10, felts: 0, shown: 0, clear: [0, 6.6, 2.1], apart: 0.5, samples: 18, atlas: a, papers: six,
            rings: chords([[0, SILENT], ...lands.map((t, i) => [t, keys[i] === 'zh' ? zhRings() : ringsAt(...NAMES[keys[i]!]!)] as const)], 0.75), run: (t) => { const h = [...lands].reverse().find((x) => t >= x); return h === undefined ? 30 : 4 - 34 * (t - h) },
            floats: steps([[0, floatsAt('we')], ...lands.map((t, i) => [t, keys[i] === 'zh' ? zhFloats() : floatsAt(keys[i]!)] as const)], 0.2), ripples: (t) => lands.map((k, i) => [PLACES[i]![0], PLACES[i]![1], t - k, t >= k ? 0.16 : 0] as [number, number, number, number]),
        }) }],
        // Others: the wire hangs dead.
        [all, () => { const a = slips(), at: [number, number, number][] = [[-0.62, 6.35, 0.10], [0.52, 6.30, -0.10], [-0.06, 5.98, 0.02]]; return field('ear-2', {
            camera: fly([[all, { eye: [-0.50, 4.45, 1.06], target: [0.04, 6.6, 0.10], lens: 1500, focus: 2.3, aperture: 0.003 }], [text, { eye: [-0.38, 4.62, 1.04], target: [0.04, 6.6, 0.12], lens: 1520, focus: 2.2, aperture: 0.003 }]], 0.0025),
            thick: 0.7, net: DRY, mirror: 0.16, skin: 0.10, felts: 0, mirrors: 6, clear: [0, 6.4, 1.9], apart: 1.0, atlas: a, papers: (t) => at.map(([x, y, yaw], i) => falls(t, others[i]!, [x, y], { wide: 0.78, tall: 0.24, tile: SLIP.brooklyn + i, yaw, seed: i * 2.1 + 1, high: 1.1, time: 0.95 })).filter((_, i) => t > others[i]! - 1),
            rings: chords([[all - 0.1, only(28004)], [others[0]!, ringsAt(...NAMES.brooklyn!)], [others[1]!, ringsAt(...NAMES.sf!)], [others[2]!, ringsAt(...NAMES.closed!)]], 0.6), floats: steps([[0, zhFloats()], [others[0]!, floatsAt('brooklyn')], [others[1]!, floatsAt('sf')], [others[2]!, floatsAt('closed')]], 0.2),
            ripples: (t) => others.map((k, i) => [at[i]![0], at[i]![1], t - k, t >= k ? 0.16 : 0] as [number, number, number, number]),
        }) }],
        // A photograph.
        [text, () => { const a = slips(); return field('ear-3', {
            camera: fly([[text, { eye: [0.40, 5.60, 1.50], target: [0.16, 6.80, 0.0], lens: 1500, focus: 1.85, aperture: 0.003 }], [would, { eye: [0.32, 5.72, 1.42], target: [0.12, 6.84, 0.02], lens: 1560, focus: 1.75, aperture: 0.003 }]], 0.0025),
            thick: 0.7, net: DRY, mirror: 0.42, skin: 0.10, felts: 0, shown: 0, clear: [0, 6.6, 2.1], apart: 0.5, atlas: a,
            papers: (t) => { const u = soft(text - 2.4, rang + 0.1, t), bob = 0.02 * Math.sin(t * 1.3); const yaw = mix(0.75, 0.16, u) + bob; return [{ at: [mix(1.00, 0.36, u), mix(6.02, 6.66, u), 0.006], x: [Math.cos(yaw), Math.sin(yaw), 0], y: [-Math.sin(yaw), Math.cos(yaw), 0.02], wide: 0.80, tall: 0.512, tile: SLIP.bridge, wet: 0.5 }] },
            rings: chords([[0, SILENT], [rang, only(28004)]], 1.3), run: (t) => (t < rang ? 30 : 4 - 34 * (t - rang)), floats: floatsAt('closed'), ripples: (t) => [[0, 7, t - rang, t >= rang ? 0.3 : 0]],
        }) }],
        // You would have written the card, too.
        [would, () => {
            const w = hand('Bridge', 0.0132, [-0.004, -0.0165]), u = (t: number) => mix(0.36, 1, soft(would - 0.5, would + 2.35, t)), up = (t: number) => 0.012 * soft(would + 2.35, would + 2.8, t)
            return near('ear-4', {
                camera: fly([[would, { eye: [-0.015, 6.775, 0.082], target: [0.010, 7, 0.056], lens: 1850, focus: 0.228, aperture: 0.0014 }], [FROM('voice'), { eye: [-0.005, 6.79, 0.080], target: [0.008, 7, 0.056], lens: 1850, focus: 0.212, aperture: 0.0014 }]], 0.0005),
                floats: floatsAt('bridge'), parts: [paper({ turn: (t) => 0.10 + 0.012 * Math.sin(t * 5), lean: 0.0, writing: { pieces: w.pieces, count: (t) => w.count(u(t)) } }), pencil({ tip: (t) => { const p = w.tip(u(t)), k = Math.cos(0.10); return [p.x * k - 0.0012, 6.9935 + p.x * 0.10 - 2.3 * 0 , 0.0735 + p.y] }, lift: (t) => Math.max(up(t), w.tip(u(t)).lift * 0.4) })],
            })
        }],
    ])
    for (const t of lands) s.at(t, () => c.mark('slip'))
    lands.forEach((t, i) => s.at(t, () => c.mark(`chord-${keys[i]}`)))
    for (const t of others) s.at(t, () => c.mark('slip'))
    others.forEach((t, i) => s.at(t, () => c.mark(`other-${i}`)))
    s.at(rang, () => c.mark('ring-photo'))
    s.at(would + 0.1, () => c.mark('pencil'))
    void FLAT
}
