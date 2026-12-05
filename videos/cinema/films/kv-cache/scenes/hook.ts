// A bell comes out of the casting pit. Macbeth fits on it. The word burns. Then the bell itself melts.
import type { SceneFunction } from 'vizmatic/stage'
import { macbethParts, phrase } from '../lib/macbeth'
import { one } from '../lib/one'
import { fly, inOut, lin, mix, out, shots, soft } from '../lib/shot'
import { embers } from '../lib/spray'
import { slip } from '../lib/stone'

export const PIT = { word: 'HELLO', kv: 'Hello', hang: 'chain', back: 'wall', ground: -0.42 } as const
export const hook: SceneFunction = (s, c) => {
    const takes = c.cue('takes up').start - 0.25, burn = c.beats[2]!.start - 0.15, melt = c.cue('Watch what happens').start - 0.15, gone = c.cue('keeps nothing').start + 0.02, why = c.beats[3]!.start - 0.2
    const p = phrase('the bell invites me'), m = macbethParts()
    c.at(0, () => c.mark('rise')); s.at(takes, () => c.mark('whisper'))
    s.at(melt, () => c.mark('melt-1'))
    s.at(burn + 0.2, () => c.mark('burn'))
    const left = (t: number) => (t < melt - 0.25 ? 2 : t > gone - 0.34 ? -0.5 : 1.28 - 1.20 * soft(t, melt - 0.1, gone - 0.34))
    shots(s, c, [
        [0, () => one('rise', {
            ...PIT, exposure: 1.25, rain: [0.30, 0.335, 0.34], fire: [1.0, 0.36, 0.09],
            camera: fly({ eye: [-1.25, -2.35, 0.22], target: [0.0, 0, 0.16], lens: 1700, aperture: 0.028, focus: 2.32 }, { eye: [0.25, -2.25, 0.10], target: [0, 0, 0.46], lens: 1750, aperture: 0.028, focus: 2.0 }, 0, takes),
            set: { hot: (t) => 1.0 - 0.05 * t, lift: (t) => -0.62 + 0.66 * out(t, -1.0, 5.6, 1.7), spin: (t) => 0.50 - 0.102 * t + 0.015 * Math.sin(t * 3), swing: (t) => 0.02 * Math.sin(t * 2.3), earth: 0.72, smoke: 0.30 },
            points: { embers: embers(140) },
        })],
        [takes, () => one('play', {
            ...PIT, ground: -0.6, exposure: 1.25, rain: [0.26, 0.29, 0.295], fire: [1.0, 0.36, 0.09],
            camera: fly({ eye: [0.0, -0.375, p.z - 0.015], target: [0, 0, p.z - 0.008], lens: 2500, aperture: 0.003, focus: 0.115 }, { eye: [0.30, -2.15, 0.44], target: [0, 0, 0.53], lens: 1850, aperture: 0.02, focus: 1.85 }, takes + 0.5, burn - 0.7, inOut, 0.15),
            set: { hot: 0.30, spin: (t) => p.th * (1 - inOut(t, takes + 0.7, burn - 0.7)) - 0.03 * (t - takes) * (1 - lin(t, takes, takes + 1.5)), dots: 0.3 }, uniforms: { written: 0.78 },
            textures: m.textures, before: m.before, surface: m.surface,
        })],
        [burn, () => slip('slip', { word: 'hello', burn: (t) => 0.10 + 0.66 * mix(lin(t, burn, why), soft(t, burn, why), 0.5), drop: (t) => 0.12 - 0.10 * (t - burn), camera: fly({ eye: [-0.4, -3.6, 0.1], target: [0, 0, 0.02], lens: 1900, aperture: 0.02 }, { eye: [0.15, -3.0, 0.1], target: [0, 0, 0.10], lens: 1900, aperture: 0.02 }, burn, why) })],
        [why, () => one('melts', {
            // The lip runs in and down, the stream thins to a thread and to drops, the pit takes it, and an empty chain swings.
            ...PIT, exposure: 1.25, rain: [0.34, 0.375, 0.38], fire: [1.0, 0.36, 0.09],
            camera: (t) => { const u = soft(t, why, gone), v = inOut(t, gone + 0.45, c.end - 0.25), k = fly({ eye: [0.35, -2.7, 0.30], target: [0, 0, 0.44], lens: 1850, aperture: 0.02 }, { eye: [0.15, -2.5, 0.18], target: [0, 0, 0.16], lens: 1850, aperture: 0.02 }, why, gone)(t); return { ...k, target: [0, 0, mix(mix(0.44, 0.16, u), 0.86, v)], focus: mix(2.6, 2.45, u) } },
            set: {
                hot: (t) => 0.32 + 0.9 * soft(t, why + 0.5, melt), melt: (t) => soft(t, melt - 0.25, melt + 0.3), dots: 0.4, spin: -0.08,
                level: left, collapse: (t) => soft(t, melt + 0.30, gone - 0.40), tail: (t) => 0.12 + 0.75 * Math.max(0, Math.min(0.5, left(t) - 0.1)) - 1.3 * Math.pow(lin(t, gone - 0.30, gone + 0.12), 1.6),
                thin: (t) => 1 - 0.86 * soft(t, melt + 0.6, gone - 0.1) - 0.14 * lin(t, gone + 0.06, gone + 0.10), dropT: (t) => t - gone + 0.10,
                ringR: (t) => 0.60 + 1.0 * out(t, gone + 0.12, gone + 1.1, 1.7), ringG: (t) => 4.5 * lin(t, gone + 0.12, gone + 0.2) * (1 - soft(t, gone + 0.35, gone + 1.1)),
                dangle: (t) => (t < melt ? 0 : 0.075 * Math.sin((t - melt) * 3.3) * soft(t, melt, melt + 0.8)),
            },
            points: { embers: embers(140) },
        })],
    ])
}
