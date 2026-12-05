import type { SceneFunction } from 'vizmatic/stage'
import { bow } from '../lib/bow'
import { card as paper } from '../lib/card'
import { near } from '../lib/near'
import { W, blow, fly, shots, swung } from '../lib/shot'
import { floatsAt, only, soft, mix } from '../lib/world'

const F = floatsAt('bridge'), WIRE = only(28004)
export const card: SceneFunction = (s, c) => {
    const hangs = 3.06, photo = W('card', 1, 'and') - 0.05, played = W('card', 2, 'Then') - 0.15, rang = W('card', 1, 'rang')
    const inside = W('card', 1, 'inside'), tested = W('card', 1, 'tested'), hits = [0, 1, 2, 3, 4, 5].map((i) => W('card', 1, 'six') + 0.05 + 0.23 * i)
    const touch = played + 1.75
    shots(s, c, [
        // This card is wrong.
        [0, () => near('card-1', {
            camera: fly([[0, { eye: [0.012, 6.565, 0.062], target: [0.018, 7, 0.044], lens: 1880, focus: 0.432, aperture: 0.0026 }], [3.2, { eye: [0.004, 6.590, 0.064], target: [0.012, 7, 0.047], lens: 1960, focus: 0.407, aperture: 0.0026 }]], 0.0006),
            floats: F, rings: WIRE, samples: 22, red: (t) => 1 - soft(1.5, 2.9, t), front: (t) => mix(0.150, -0.06, soft(-0.04, 0.30, t)), swing: (t) => 0.0007 * blow(t, 0, 1.3), shiver: (t) => blow(t, 0, 1.6),
            parts: [paper({ turn: (t) => 0.20 + swung(t, 0.12, 0.62, 1.9, 2.2) + 0.10 * soft(0.6, 3, t), lean: (t) => 0.03 + swung(t, 0.12, 0.05, 6.5, 1.2) })],
        })],
        // It hangs on a wire that listens, in a place with wires to the fog. Then six languages, six times.
        [hangs, () => near('card-2', {
            camera: (t) => { const a = fly([[hangs, { eye: [-0.175, 6.640, 0.492], target: [0.195, 7.2, 0.355], lens: 1440, aperture: 0.0012 }], [photo, { eye: [-0.135, 6.665, 0.480], target: [0.165, 7.2, 0.365], lens: 1440, aperture: 0.0012 }]], 0.0010)(t), far = soft(inside - 0.25, inside + 0.35, t) * (1 - soft(tested - 0.45, tested + 0.05, t)); return { ...a, focus: 1 / mix(1 / 0.392, 1 / 3.2, far) } },
            floats: F, rings: WIRE, thick: 0.75, behind: 0.8, reach: 14, samples: 16, net: [-10.2, 7.55],
            red: (t) => Math.max(0, ...hits.map((h) => Math.min(1, 1.15 * blow(t, h, 0.28)))), front: (t) => { const h = [...hits].reverse().find((x) => t >= x); return h === undefined ? 3 : 1.3 - 11 * (t - h) }, swing: (t) => 0.0006 * Math.max(...hits.map((h) => blow(t, h, 0.25))), shiver: (t) => Math.max(...hits.map((h) => blow(t, h + 0.14, 0.45))),
            parts: [paper({ hang: 0.470, turn: (t) => -0.34 + 0.05 * Math.sin(t * 0.9) + hits.reduce((x, h) => x + swung(t, h + 0.10, 0.07, 5.2, 0.9), 0), lean: (t) => 0.03 + hits.reduce((x, h) => x + swung(t, h + 0.10, 0.025, 11, 0.4), 0) })],
        })],
        // It rang every time.
        [photo, () => near('card-3', {
            camera: fly([[photo, { eye: [0.16, 6.655, 0.052], target: [0.006, 7, 0.088], lens: 1900, focus: 0.378, aperture: 0.0030 }], [played, { eye: [0.135, 6.675, 0.060], target: [0.004, 7, 0.094], lens: 1960, focus: 0.352, aperture: 0.0030 }]], 0.0006),
            floats: F, rings: WIRE, red: (t) => Math.max(...[0, 0.28, 0.56].map((d) => Math.min(1, 1.2 * blow(t, rang + d, 0.55)))), front: (t) => mix(0.24, -0.06, soft(rang - 0.02, rang + 0.16, t)), swing: (t) => 0.0007 * Math.max(...[0, 0.28, 0.56].map((d) => blow(t, rang + d, 0.3))), shiver: (t) => blow(t, rang, 0.9),
            parts: [paper({ turn: (t) => 0.5 + 0.10 * Math.sin(t * 1.2) + swung(t, rang, 0.20, 3, 1.6) + swung(t, rang + 0.56, 0.16, 3, 1.6), lean: (t) => 0.03 + swung(t, rang, 0.06, 8, 0.8) })],
        })],
        // Then we played it. The film cuts on the first instant of the tone.
        [played, () => near('card-4', {
            camera: fly([[played, { eye: [-0.10, 6.70, 0.128], target: [0.012, 7, 0.138], lens: 1800, focus: 0.318, aperture: 0.0026 }], [played + 3.1, { eye: [-0.085, 6.715, 0.130], target: [0.006, 7, 0.140], lens: 1900, focus: 0.300, aperture: 0.0026 }]], 0.0006),
            floats: F, swing: (t) => 0.0010 * soft(touch + 0.55, touch + 0.62, t), shiver: (t) => soft(touch + 0.5, touch + 0.7, t),
            parts: [paper({ turn: (t) => 0.25 + 0.05 * Math.sin(t) }), bow({ at: (t) => 0.152 + 0.03 * (1 - soft(played + 0.1, touch, t)), slide: (t) => -0.05 + 0.10 * (1 - soft(played - 0.2, touch, t)) - 0.30 * Math.max(0, t - touch - 0.55), tilt: 0.12, away: (t) => -0.055 * (1 - soft(played + 0.3, touch, t)), press: (t) => 0.55 * soft(touch - 0.05, touch + 0.3, t) })],
        })],
    ])
    s.at(touch, () => c.mark('touch'))
    s.at(0.02, () => c.mark('first-ring'))
    for (const h of hits) s.at(h, () => c.mark('pulse'))
    for (const d of [0, 0.28, 0.56]) s.at(rang + d, () => c.mark('rang'))
    s.at(touch + 0.55, () => c.mark('tone-cut'))
}
