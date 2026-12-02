// The comb: 32 steel levers on a rail of birch, one for each voice of a floor, seen from the front. How high a head stands is the score of the router (data/facts.json). A steel bar comes down to the height of the eighth, and the eight above it are caught.
import { instances3d, mesh3d, part3d, pose3d, solid3d, type Solid3DOptions, type Vec3 } from 'vizmatic/stage'
import { rnd } from './layout'

const { box, ball, merge, lathe } = mesh3d
export interface CombOptions { camera: Pick<Solid3DOptions, 'eye' | 'target' | 'lens' | 'focus' | 'aperture'>; high: (i: number, t: number) => number; bar: (t: number) => number; caught: (i: number, t: number) => number; picked: (i: number) => boolean }
/** Units are decimeters. A lever is 0.36 from the next one. */
export const PITCH_C = 0.36
export const combX = (i: number) => (i - 15.5) * PITCH_C
const CORAL = '#ea6f55', TIN = '#aeb1b3', BIRCH = '#b9997a'
export function comb(o: CombOptions) {
    const up = (i: number, t: number) => 0.55 + 2.2 * o.high(i, t)
    const wood = (u: number, v: number): readonly [number, number, number] => { const g = 0.84 + 0.09 * Math.sin(v * 70 + 5 * Math.sin(u * 14)) + 0.10 * rnd(Math.floor(v * 160), Math.floor(u * 7)); return [g, g * 0.97, g * 0.92] }
    // The bar sits a little behind the heads, so the eye can see the heads that it caught rest on it.
    return solid3d({
        ...o.camera, tone: 'film', detail: 1, shutter: 1 / 60, soft: 0.02, corners: { strength: 0.7, reach: 0.12 }, exposure: 1.0,
        sun: { from: [0.88, -0.75, 0.55], color: '#ffe8cb', strength: 2.7 }, sky: { top: '#5f6b78', horizon: '#3d4247', ground: '#1a1714', strength: 0.5 },
        lights: [{ at: [-6, -5, 6], reach: 18, color: '#d4e4f4', strength: 0.8, size: 1.6, bounce: 0.05 }], air: { sight: 160, color: '#cfcac0', strength: 0.3 },
    } as Solid3DOptions).add(
        part3d(box(90, 0.3, 40, 0.02), { color: '#666d76', rough: 0.95, texture: (u, v) => 0.86 + 0.2 * rnd(Math.floor(u * 400), Math.floor(v * 22)) + 0.04 * Math.sin(u * 300) }, pose3d({ at: [0, 4.2, 4] })),
        part3d(box(90, 60, 0.2, 0.02), { color: '#50555c', rough: 0.8, texture: (u, v) => 0.9 + 0.12 * rnd(Math.floor(u * 90), Math.floor(v * 50)) }, pose3d({ at: [0, -20, -2.1] })),
        part3d(box(13.4, 0.6, 0.5, 0.04), { color: BIRCH, rough: 0.55, texture: wood }, pose3d({ at: [0, 0.3, -0.25] })),
        // The sticks go down to the stops: they are pulled when the voice is caught.
        instances3d(box(0.07, 0.07, 2.4, 0.01), { color: BIRCH, rough: 0.6 }, 32, (i, t) => ({ at: [combX(i), -0.02, -1.35 - 0.35 * o.caught(i, t)], color: o.picked(i) && o.caught(i, t) > 0.05 ? CORAL : BIRCH })),
        // The levers: a rod and a head.
        instances3d(box(0.09, 0.09, 1.0, 0.01), { color: TIN, metal: 1, rough: 0.36 }, 32, (i, t) => (o.picked(i) && o.caught(i, t) > 0.2 ? null : { at: [combX(i), 0.05, up(i, t) / 2], scale: [1, 1, Math.max(0.01, up(i, t))] as never })),
        instances3d(box(0.092, 0.092, 1.0, 0.01), { color: CORAL, rough: 0.35 }, 32, (i, t) => (o.picked(i) && o.caught(i, t) > 0.2 ? { at: [combX(i), 0.05, up(i, t) / 2], scale: [1, 1, Math.max(0.01, up(i, t))] as never } : null)),
        instances3d(ball(0.16), { color: TIN, metal: 1, rough: 0.24 }, 32, (i, t) => (o.picked(i) && o.caught(i, t) > 0.2 ? null : { at: [combX(i), 0.05, up(i, t) + 0.05] })),
        instances3d(ball(0.165), { color: CORAL, rough: 0.3 }, 32, (i, t) => (o.picked(i) && o.caught(i, t) > 0.2 ? { at: [combX(i), 0.05, up(i, t) + 0.05] } : null)),
        // The bar: steel, as long as the rail, with a block at each end.
        instances3d(box(11.9, 0.16, 0.2, 0.05), { color: '#c8ccd0', metal: 1, rough: 0.22 }, 1, (_i, t) => ({ at: [0, 0.34, o.bar(t)] })),
        instances3d(box(0.5, 0.5, 0.6, 0.06), { color: '#8b8f94', metal: 1, rough: 0.3 }, 2, (i, t) => ({ at: [i ? 6.05 : -6.05, 0.34, o.bar(t)] })),
        instances3d(box(0.28, 0.28, 8.5, 0.03), { color: '#4d5156', metal: 1, rough: 0.4 }, 2, (i) => ({ at: [i ? 6.4 : -6.4, 0.34, 3.4] })),
        instances3d(lathe([[0, 0], [0.18, 0], [0.18, 0.06], [0.12, 0.08], [0, 0.08]], { sides: 24 }), { color: CORAL, rough: 0.35 }, 32, (i, t) => (o.picked(i) && o.caught(i, t) > 0.3 ? { at: [combX(i), -0.36, -0.28] } : null)),
    )
    void merge
}
export type { Vec3 }
