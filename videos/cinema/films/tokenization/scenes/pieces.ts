// One piece of metal: a face for you, a number for the machine. The number goes into the box. And the wall has a hole for each piece.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { box } from '../lib/box'
import { brand, held, standing } from '../lib/brand'
import { facts } from '../lib/data'
import { fly, inOut, lin, out, shots } from '../lib/shot'
import { mix, mixv, ss } from '../lib/shop'
import { hole, wall } from '../lib/wall'
import { SHOP } from './hook'

const ID = facts.piece.id, DIGITS = [...String(ID).padStart(6, '0')].map(Number)
export const pieces: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, face = c.cue('The face is').start - 0.35, under = c.cue('The number underneath').start - 0.25, only = c.beats[1]!.start - 0.15, roll = c.cue('Seventy-two thousand').start - 0.55, holes = c.beats[2]!.start - 0.15, look = c.cue('A hundred and fifty-one').start - 0.6, who = c.beats[3]!.start - 0.2
    const at = (i: number) => roll + 0.25 + i * 0.28, h = hole(ID), H: Vec3 = [h.x, h.y, h.z]
    s.at(face, () => c.mark('turn')); s.at(under, () => c.mark('turn'))
    DIGITS.forEach((_, i) => s.at(at(i), () => c.mark('wheel', { at: [-500 + 200 * i, 0] })))
    s.at(holes + 0.9, () => c.mark('slides')); s.at(look, () => c.mark('aisle'))
    s.at(who + 0.35, () => c.mark('edge'))
    const still = { eye: [0.4, -8.6, 4.9], target: [0.0, 0, 4.55], lens: 1750, focus: [0, -1.1, 4.5], aperture: 0.16 } as const
    shots(s, c, [
        [t0, () => brand('both', {
            ...SHOP, sheet: 'none', spin: 0.02, tilt: 0.02, foot: String(ID), tongs: true, smoke: 0, hot: 0, card: 0.9, back: 0.075,
            pose: (t) => held(Math.PI + Math.PI * inOut(t, face, face + 0.9) + Math.PI * inOut(t, under, under + 0.9), [0, 0, 4.5], 0.17 - 0.05 * (t - t0)),
            camera: fly(still, { ...still, eye: [-0.7, -8.2, 4.9] }, t0, only),
        })],
        [only, () => box('box', {
            day: 3.4, card: 0.9, bulb: 2.6, lampAt: [4, 50, 46], tilt: 0.14, spin: 0.2, exposure: 1.15, plate: 'PIECE',
            wheels: (t) => DIGITS.map((d, i) => (d + 10) * out(t, roll - 0.3 + i * 0.05, at(i) + 0.12, 2.2)),
            camera: fly({ eye: [-3.4, -9.8, 4.6], target: [0.2, -0.2, 1.5], lens: 1900, focus: [0, -0.6, 2.2], aperture: 0.12 }, { eye: [-1.6, -7.6, 4.9], target: [0.1, -0.3, 1.75], lens: 1900, focus: [0, -0.6, 2.2], aperture: 0.12 }, only, holes),
        })],
        // Its hole, and then along the wall, at the height of the hole.
        [holes, () => wall('wall', {
            slide: (t) => out(t, holes + 0.5, holes + 1.25, 2.4), exposure: (t) => mix(2.0, 1.45, inOut(t, holes + 1.4, look + 1.2)),
            camera: (() => {
                const a: Vec3 = [H[0] + 11, H[1] - 1.5, H[2] + 0.6], b: Vec3 = [H[0] + 17, H[1] + 6, H[2] + 1.0], e: Vec3 = [H[0] + 22, H[1] + 620, H[2] + 1]
                return {
                    eye: (t: number) => mixv(mixv(a, b, inOut(t, holes + 1.2, look + 0.8)), e, Math.pow(lin(t, look - 0.2, who + 0.4), 1.7)),
                    target: (t: number) => mixv(H, [6, H[1] + 1300, H[2] - 2], inOut(t, holes + 1.5, look + 1.3)),
                    lens: (t: number) => mix(1900, 1250, inOut(t, holes + 1.4, look + 1.2)), focus: (t: number) => mix(11, 60, inOut(t, holes + 1.5, look + 1.2)), aperture: (t: number) => mix(0.22, 0.3, lin(t, holes, look)),
                }
            })(),
        })],
        // A chisel on the slug.
        [who, () => brand('chisel', {
            ...SHOP, sheet: 'none', pose: () => standing([0, 0, 1.2]), hot: 0, smoke: 0, tongs: false, card: 0.7, back: 0.05, spin: 0.30, tilt: 0.12,
            camera: fly({ eye: [-2.6, -6.2, 5.3], target: [0.25, 0.0, 2.35], lens: 1850, focus: [0.28, -0.3, 2.4], aperture: 0.11 }, { eye: [-1.7, -5.5, 4.9], target: [0.28, 0.0, 2.42], lens: 1850, focus: [0.28, -0.3, 2.4], aperture: 0.11 }, who, c.end + 0.6),
            uniforms: { drop: (t: number) => 0.9 * (1 - out(t, who, who + 0.45, 3)) },
            map: `{ vec3 q = p - vec3(0.27, 0.0, 2.34 + drop); q.xz = turn(q.xz, -0.10); float w = 0.02 + 0.22 * clamp(q.z, 0.0, 2.2) / 2.2 + 0.10 * smoothstep(2.2, 3.2, q.z); m = near2(m, vec2(max(sdRoundBox(q - vec3(0.0, 0.0, 4.0), vec3(w, 0.72, 4.0), 0.02), -q.z) * 0.8, 10.0)); }`,
        })],
    ])
}
