import type { SceneFunction } from 'vizmatic/stage'
import { bow } from '../lib/bow'
import { card as paper } from '../lib/card'
import { near } from '../lib/near'
import { atlas } from '../lib/papers'
import { B, FROM, W, fly, shots, swung } from '../lib/shot'
import { answer } from '../lib/slips'
import { STILL, clamp, mix, pattern, soft } from '../lib/world'
import { hand, pencil } from '../lib/things'
import { wood } from '../lib/wood'
import { leaf } from './turn'

const PLAY = pattern('rain')
export const end: SceneFunction = (s, c, film) => {
    const from = FROM('end'), lift = W('end', 0, 'bow'), gone = W('end', 0, 'it'), lies = B('end', 1) - 0.2, said = W('end', 1, 'lies'), ask = W('end', 1, 'Ask') - 0.2, read = W('end', 1, 'read'), play = W('end', 1, 'play'), never = B('end', 2) - 0.25, trust = W('end', 2, 'trust'), wire = W('end', 2, 'wire')
    const blown = trust + 0.35, touch = W('end', 2, 'Play') - 0.05
    shots(s, c, [
        // Lift the bow, and it is gone.
        [from, () => { const a = atlas([answer({ text: 'I’m Gemma,', size: 0.086, y: -0.058 }, { text: 'a large language model', size: 0.086, y: 0.060 })], 1); return wood('end-1', {
            camera: fly([[from, { eye: [-0.85, -3.15, 1.08], target: [-0.72, 6, 2.0], lens: 1370, focus: 3.3, aperture: 0.004 }], [lies, { eye: [-0.82, -3.0, 1.06], target: [-0.74, 6, 1.45], lens: 1370, focus: 2.2, aperture: 0.004 }]], 0.003),
            apart: 2.0, age: (t) => mix(6.2, -0.6, clamp((t - gone) / 1.75)), green: (t) => 1 - soft(gone + 0.1, gone + 1.5, t), atlas: a,
            papers: (t) => (t > gone + 1.3 ? [leaf(t, gone + 1.3, 1.6, [-0.80, -1.72], 2.2, 1.14, { wide: 0.80, tall: 0.31 })] : []),
        }) }],
        // This is the one for lies.
        [lies, () => {
            const w = hand('lies', 0.0200, [-0.004, -0.0065]), u = (t: number) => mix(0.0, 1, soft(said - 2.3, said + 0.75, t)), up = (t: number) => 0.016 * soft(said + 0.75, said + 1.2, t) + 0.016 * (1 - soft(said - 2.7, said - 2.3, t))
            return near('end-2', {
                camera: fly([[lies, { eye: [-0.015, 6.740, 0.084], target: [0.010, 7, 0.062], lens: 1850, focus: 0.263, aperture: 0.0016 }], [ask, { eye: [-0.005, 6.775, 0.080], target: [0.006, 7, 0.062], lens: 1850, focus: 0.228, aperture: 0.0016 }]], 0.0005),
                floats: STILL, parts: [paper({ front: ['', '', ''], turn: (t) => 0.10 + 0.012 * Math.sin(t * 5), lean: 0.0, writing: { pieces: w.pieces, count: (t) => w.count(u(t)), at: -0.0065 } }), pencil({ tip: (t) => { const p = w.tip(u(t)); return [p.x - 0.0012, 6.9935 + p.x * 0.10, 0.0735 + p.y] }, lift: (t) => Math.max(up(t), w.tip(u(t)).lift * 0.4) })],
            })
        }],
        // Did they read the card, or did they play it? Its back is empty.
        [ask, () => near('end-2b', {
            camera: fly([[ask, { eye: [0.012, 6.545, 0.066], target: [0.014, 7, 0.048], lens: 1880, focus: 0.452, aperture: 0.0026 }], [never, { eye: [0.004, 6.600, 0.068], target: [0.008, 7, 0.052], lens: 1920, focus: 0.395, aperture: 0.0026 }]], 0.0006),
            floats: STILL, parts: [paper({ front: ['lies', '', ''], size: 0.0200, turn: (t) => 0.24 + 0.07 * Math.sin(t * 1.1) + Math.PI * (1 - Math.exp(-Math.max(0, t - play + 0.35) / 0.5) * Math.cos(Math.max(0, t - play + 0.35) * 4)) * (t > play - 0.35 ? 1 : 0) + swung(t, read, 0.10, 4, 1), lean: 0.03 })],
        })],
        // Never trust the card. Play the wire.
        [never, () => near('end-3', {
            camera: fly([[never, { eye: [-0.06, 6.60, 0.105], target: [0.010, 7, 0.098], lens: 1800, focus: 0.40, aperture: 0.0026 }], [touch + 1.2, { eye: [-0.05, 6.645, 0.118], target: [0.006, 7, 0.126], lens: 1850, focus: 0.36, aperture: 0.0026 }], [film.end, { eye: [-0.04, 6.665, 0.122], target: [0.004, 7, 0.132], lens: 1900, focus: 0.34, aperture: 0.0026 }]], 0.0006),
            warm: (t) => 0.85 * soft(wire + 0.1, wire + 1.5, t), exposure: (t) => 1 - 0.06 * soft(wire + 0.1, wire + 1.5, t),
            floats: (t) => PLAY.map((v) => v * 0.9 * soft(wire + 0.15, wire + 0.9, t)), swing: (t) => 0.0008 * soft(wire + 0.12, wire + 0.2, t), shiver: (t) => soft(wire + 0.12, wire + 0.3, t),
            parts: [
                paper({ front: ['lies', '', ''], size: 0.0200, turn: (t) => 0.15 + 0.10 * Math.sin(t * 2.2) + 5.0 * Math.max(0, t - blown) ** 1.4, lean: (t) => 0.03 + 0.12 * soft(blown - 0.5, blown, t) + 0.9 * Math.max(0, t - blown), off: (t) => { const u = Math.max(0, t - blown); return [1.1 * u * u + 0.16 * u, 0.35 * u * u, 0.25 * u + 0.10 * Math.sin(u * 7) * Math.min(1, u * 3)] } }),
                bow({ at: (t) => 0.150 + 0.03 * (1 - soft(touch - 0.5, touch + 0.45, t)), slide: (t) => -0.02 + 0.14 * (1 - soft(touch - 0.5, touch + 0.4, t)) - 0.052 * Math.max(0, t - wire - 0.12), tilt: 0.11, away: (t) => -0.07 * (1 - soft(touch - 0.4, touch + 0.4, t)), press: (t) => 0.55 * soft(touch + 0.35, touch + 0.6, t) }),
            ],
        })],
    ], true)
    s.at(gone, () => c.mark('drain')); s.at(lift, () => c.mark('lift')); s.at(play - 0.35, () => c.mark('flip')); s.at(blown, () => c.mark('gust')); s.at(touch + 0.42, () => c.mark('touch')); s.at(wire + 0.12, () => c.mark('last'))
}
