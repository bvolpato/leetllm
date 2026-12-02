// A word is burnt into paper without an error. Asked for its letters, the machine sets nine wrong ones. Then the number under the slug.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { brand, held, lid } from '../lib/brand'
import { facts } from '../lib/data'
import { proofs } from '../lib/proofs'
import { blow, fly, inOut, lin, out, rack, shots, when } from '../lib/shot'
import { mix, ss } from '../lib/shop'
import { stick } from '../lib/stick'

const WRONG = facts.spelling.strawberry_whole.replace(/ /g, '')
if (WRONG !== 'sterringr') throw new Error(WRONG)
export const SHOP = { day: 3.4, card: 0.35, spin: 0.36, tilt: 0.24, exposure: 1.1 } as const
/** The handle of a bodkin, near the eye. */
export const BODKIN = `{ float d = sdCapsule(p, vec3(-0.9, -4.35, 0.42), vec3(1.75, -3.02, 0.40), 0.30); d = smin(d, sdCapsule(p, vec3(-1.2, -4.5, 0.42), vec3(-0.7, -4.25, 0.42), 0.36), 0.1); m = near2(m, vec2(d, 8.0)); d = sdCapsule(p, vec3(1.75, -3.02, 0.40), vec3(2.15, -2.82, 0.39), 0.22); m = near2(m, vec2(d, 9.0)); d = sdCone2(p, vec3(2.1, -2.84, 0.39), vec3(5.2, -1.30, 0.16), 0.09, 0.015); m = near2(m, vec2(d, 4.0)); }`
export const hook: SceneFunction = (s, c) => {
    const show = c.beats[1]!.start - 0.2, strip = show + 0.10, then = when(c, ['Then this one', 'one at a time']) - 0.2, first = then + 0.12, step = 0.11, down = when(c, ['This is what', 'this is what']) - 0.15, up = down + 0.36, broken = c.beats[2]!.start - 0.2, given = c.beats[3]!.start - 0.1
    // The slug stands on the paper. It is pulled off by its near edge, and then it hangs, and drifts.
    const pull = (t: number) => { const u = lin(t, -0.1, 1.4); return u * u * (3 - 2 * u) }, open = (t: number) => 1.36 * pull(t) + 0.045 * Math.max(0, t - 1.2) + 0.02 * Math.sin(t * 1.3) * pull(t), lift = (t: number) => 0.015 + 0.26 * pull(t) + 0.10 * Math.max(0, t - 1.2) + 0.02 * Math.sin(t * 1.7 + 1) * pull(t), lifted = (t: number) => lid(open(t), lift(t))
    c.at(0, () => c.mark('hiss')); s.at(0.12, () => c.mark('peels'))
    const falls = Array.from({ length: 8 }, (_, k) => strip + k * (then - 0.25 - strip) / 7.6)
    falls.forEach((t, k) => s.at(t, () => c.mark('strip', { at: [-100 + 30 * k, 120] })))
    for (let i = 0; i < 9; i++) s.at(first + step * (i + 1), () => c.mark('set', { at: [-620 + 130 * i, 60] }))
    s.at(down + 0.2, () => c.mark('press')); s.at(up + 0.15, () => c.mark('lift'))
    s.at(given + 0.05, () => c.mark('turn'))
    const near = { eye: [-2.5, -6.3, 2.85], target: [0.08, 0.35, 0.72], lens: 1800, focus: [-0.9, -0.15, 0.6], aperture: 0.10 } as const
    shots(s, c, [
        [0, () => brand('burn', {
            ...SHOP, pose: lifted, hot: (t) => 1.06 - 0.02 * t, cool: (t) => 0.40 + 0.03 * t, smoke: (t) => 0.8 + 1.1 * Math.exp(-Math.pow((t - 0.7) / 0.5, 2)), flakes: { from: 0, pose: lifted }, samples: 16, map: BODKIN,
            camera: fly({ ...near, eye: [-2.9, -6.9, 3.5], target: [0.05, 0.1, 0.95] }, { ...near, eye: [-1.75, -5.75, 2.7], target: [0.1, 0.3, 0.80], focus: [-0.7, -0.15, 0.7] }, -0.4, show, { way: (t, a, b) => out(t, a, b, 1.8) }),
        })],
        // Eight words, spelled out: eight strips fall on the stone.
        [show, () => proofs('eight', { falls, camera: fly({ eye: [-3.0, -14.2, 10.2], target: [0.0, 1.3, 0.0], lens: 1780, focus: [0, 1.0, 0.1], aperture: 0.09 }, { eye: [-1.6, -13.8, 9.8], target: [0.1, -0.15, 0.0], lens: 1740, focus: [0, -1.5, 0.1], aperture: 0.09 }, show, then) })],
        // Nine sorts fall into the stick. The strip comes down on them, and goes up with what they say.
        [then, () => stick('wrong', {
            word: WRONG, burnt: [-0.3, -2.75], day: 3.0, card: 0.40, bulb: 2.2, lampAt: [1, 56, 29.5], exposure: 1.1, spin: 0.24, tilt: 0.20,
            set: (t) => Math.min(9, Math.max(0, (t - first) / step)), peel: (t) => (t < up ? 1 - 0.995 * inOut(t, down - 0.12, down + 0.2) : 0.005 + 0.995 * out(t, up, up + 0.95, 3)), printed: (t) => (t > down + 0.3 ? 1 : 0),
            camera: rack(fly({ eye: [-1.3, -12.4, 7.0], target: [0.1, -0.85, 1.6], lens: 1780, focus: [0, 0.2, 2.6], aperture: 0.13 }, { eye: [-3.3, -11.7, 5.7], target: [0.05, -0.75, 1.85], lens: 1800, focus: [-0.2, 0.4, 3.0], aperture: 0.13 }, then, broken, { shake: (t) => 0.02 * blow(t, down + 0.2, 0.08) }), (t, f) => mix(f, f - 2.5, ss(up + 1.5, up + 1.9, t) * (1 - ss(up + 2.6, up + 3.0, t)))),
        })],
        // The slug in the tongs: its letters go dark. Then it turns over.
        [broken, () => brand('given', {
            ...SHOP, sheet: 'none', spin: 0.02, tilt: 0.02, foot: String(facts.piece.id), tongs: true, back: 0.075, smoke: (t) => 0.5 * (1 - lin(t, broken, given)), card: 0.9, day: 3.4,
            hot: (t) => 0.82 - 0.80 * ss(broken + 0.2, given + 0.1, t), cool: (t) => 0.5 + 0.5 * lin(t, broken, given),
            pose: (t) => held(-0.12 + (Math.PI + 0.12) * (t < given ? 0.02 * ss(broken, given, t) : 0.02 + 0.98 * inOut(t, given, given + 1.0)), [0, 0, mix(4.6, 4.5, ss(broken, given + 1, t))], mix(-0.22, 0.17, lin(t, broken, c.end + 0.05))),
            camera: fly({ eye: [1.3, -9.6, 5.0], target: [0.2, 0, 4.5], lens: 1750, focus: [0, -1.1, 4.5], aperture: 0.16 }, { eye: [0.4, -8.6, 4.9], target: [0.0, 0, 4.55], lens: 1750, focus: [0, -1.1, 4.5], aperture: 0.16 }, broken, c.end),
        })],
    ])
}
export type { Vec3 }
