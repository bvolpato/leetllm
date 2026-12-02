// Two hundred lamp glasses on boards in front of the night, each with its tag: the two hundred nouns of data/tower.py.
// Meters, z is up. The shelf looks to -y, and the light comes from behind.
import type { Part3D } from 'vizmatic/stage'
import { noise } from '../../../kit'
import nouns from '../data/nouns.json'
import { box, chimneyMesh, instances3d, part3d, plate, pose3d, type Vec3 } from './lamp'
export const SPACE = 0.162, ROWS = 5, EACH = 40, STEP = 0.68, MID = 2 * EACH + 18
/** The place of noun k: horse, bread and river are in the middle of the middle board. */
export const place = (k: number): Vec3 => { const i = k < 3 ? MID + k : k - 3 < MID ? k - 3 : k, row = Math.floor(i / EACH), c = i % EACH; return [(c - 19.5) * SPACE, 0, (row - 2) * STEP] }
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
const T: readonly (readonly [number, number, number])[] = [[196, 118, 30], [148, 68, 24], [134, 110, 44], [40, 116, 80], [160, 140, 86], [176, 130, 60], [74, 96, 58], [116, 54, 34]]
/** A tint of old glass: amber, rust, olive, sea green, straw. */
export function tintOf(i: number): [number, number, number, number] { const a = T[Math.floor(hash(i * 3.3 + 2) * T.length)]!, v = 0.8 + 0.4 * hash(i * 1.7); return [Math.min(255, a[0] * v), Math.min(255, a[1] * v), Math.min(255, a[2] * v), 1] }
export interface ShelfOptions { /** How much light comes through glass k. */ light: (k: number, t: number) => number; /** Where glass k goes, from its place. */ move: (k: number, t: number) => Vec3 }
export function shelf(o: ShelfOptions): Part3D[] {
    const wood = { color: '#5a402a', rough: 0.6, texture: (u: number, v: number) => 0.6 + 0.5 * noise(u * 30, v * 4) + 0.15 * (noise(u * 90, v * 22) - 0.5) }
    const n = ROWS * EACH
    return [
        ...Array.from({ length: ROWS + 1 }, (_, r) => part3d(box(EACH * SPACE + 0.6, 0.24, 0.028, 0.004), wood, pose3d({ at: [0, 0.0, (r - 2) * STEP - 0.015] }))),
        ...[-1, 0, 1].map((k) => part3d(box(0.05, 0.22, ROWS * STEP + 0.3, 0.004), wood, pose3d({ at: [k * EACH * SPACE * 0.5 + (k === 0 ? SPACE * 5.5 : 0), 0.03, 0.2] }))),
        instances3d(box(0.128, 0.004, 0.044, 0.001), { color: '#c4b797', rough: 0.9 }, n, (k) => { const p = place(k); return { at: [p[0], -0.123, p[2] - 0.016], turn: [0, 0, 0.05 * (hash(k) - 0.5)] } }),
        ...nouns.map((w, k) => { const p = place(k), m = plate(w, 0.0225); return part3d(m.mesh, { color: '#1c1510', rough: 0.9, shadow: false }, pose3d({ at: [p[0], -0.1265, p[2] - 0.0165], turn: [Math.PI / 2, 0, 0.05 * (hash(k) - 0.5)], scale: [Math.min(1, 0.118 / (m.w - 0.03)), 1, 1] })) }),
        instances3d(chimneyMesh, { color: '#ffffff', rough: 0.06, shadow: false, glow: 0, clear: () => 0.36 }, n, (k, t) => { const p = place(k), l = o.light(k, t), m = o.move(k, t); return { at: [p[0] + m[0], p[1] + m[1], p[2] - 0.128 + m[2]], color: tintOf(k), glow: 0.04 + 0.85 * l } }),
        instances3d(chimneyMesh, { color: '#141613', glass: true, rough: 0.05, shadow: false }, n, (k, t) => { const p = place(k), m = o.move(k, t); return { at: [p[0] + m[0], p[1] + m[1], p[2] - 0.128 + m[2]], scale: 1.012 } }),
    ]
}
