// The paper says the word. The slug comes down on it, and what is left to see is the number.
import type { SceneFunction } from 'vizmatic/stage'
import { brand, lid } from '../lib/brand'
import { facts } from '../lib/data'
import { fly, inOut, shots } from '../lib/shot'
import { mix, ss } from '../lib/shop'
import { SHOP } from './hook'

export const end: SceneFunction = (s, c, film) => {
    const t0 = c.start - 0.3, down = c.beats[1]!.start + 0.05, shut = c.cue('handed numbers').start + 0.1
    s.at(down + 0.2, () => c.mark('closes')); s.at(shut, () => c.mark('shut'))
    const dark = (t: number) => 1 - 0.75 * ss(shut + 0.8, film.end - 3.0, t)
    shots(s, c, [[t0, () => brand('last', {
        ...SHOP, foot: String(facts.piece.id), footUp: true, hot: 0, smoke: (t) => 0.55 * ss(down + 0.4, shut, t) * (1 - ss(shut + 1.2, shut + 3, t)), ember: (t) => 0.9 * (1 - ss(t0, shut, t)), tongs: true, back: 0.03, card: 0.5, bulb: 1.6, lampAt: [2, 60, 64],
        exposure: (t) => 1.1 * mix(1, dark(t), 1),
        pose: (t) => { const u = inOut(t, down - 0.5, shut); return lid(mix(1.42, 0, u), mix(0.55, 0.02, u)) },
        camera: fly({ eye: [-2.0, -7.4, 3.6], target: [0.1, 0.2, 0.8], lens: 1780, focus: [-0.5, -0.1, 0.4], aperture: 0.10 }, { eye: [-0.8, -5.4, 6.7], target: [0.05, 0.05, 1.85], lens: 2000, focus: [0, -0.1, 2.35], aperture: 0.09 }, t0, shut + 1.2, { way: inOut }),
    })]], true)
}
