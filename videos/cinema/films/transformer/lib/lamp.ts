// An oil lamp for each word, on an open iron hoop. Meters, z is up. A lamp stands at its own origin.
import { instances3d, mesh3d, part3d, pose3d, rig3d, text, transformPath, type Vec3 } from 'vizmatic/stage'
import { FONT, TAU, glyphs } from '../../../kit'
import { AMBER } from './outside'

const { lathe, box, tube, extrude, sheet, merge, ball } = mesh3d
export const BRASS = { color: '#a98a5c', metal: 1, rough: 0.34 }, IRON = { color: '#2a2926', metal: 0.7, rough: 0.5 }, GLASS = { color: '#1c211d', glass: true, rough: 0.05, shadow: false }
/** A profile with round curves between its points. A point that comes twice is a corner. */
export function smooth(points: [number, number][], k = 5): [number, number][] {
    const out: [number, number][] = []
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(0, i - 1)]!, p1 = points[i]!, p2 = points[i + 1]!, p3 = points[Math.min(points.length - 1, i + 2)]!
        for (let j = 0; j < k; j++) {
            const u = j / k, f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u)
            out.push([Math.max(0, f(p0[0], p1[0], p2[0], p3[0])), f(p0[1], p1[1], p2[1], p3[1])])
        }
    }
    out.push(points[points.length - 1]!)
    return out
}
export const fontMesh = lathe(smooth([[0, 0], [0.052, 0], [0.056, 0.006], [0.03, 0.014], [0.022, 0.026], [0.05, 0.036], [0.072, 0.056], [0.074, 0.076], [0.058, 0.094], [0.03, 0.102], [0.028, 0.112], [0.04, 0.116], [0.041, 0.124], [0.032, 0.128], [0.030, 0.138], [0.012, 0.142], [0.010, 0.15], [0, 0.15]]), { sides: 64 })
export const chimneyMesh = lathe(smooth([[0.0315, 0.128], [0.034, 0.15], [0.046, 0.175], [0.049, 0.195], [0.043, 0.225], [0.033, 0.26], [0.0295, 0.30], [0.029, 0.355]]), { sides: 48 })
export const flameMesh = lathe(smooth([[0, 0.148], [0.007, 0.152], [0.0125, 0.164], [0.0135, 0.176], [0.0105, 0.192], [0.006, 0.206], [0.002, 0.219], [0, 0.226]]), { sides: 20 })
export const coreMesh = lathe([[0, 0.150], [0.004, 0.153], [0.0065, 0.162], [0.0055, 0.176], [0, 0.19]], { sides: 14 })
export const mirrorMesh = lathe([[0, 0.010], [0.02, 0.008], [0.04, 0.003], [0.052, -0.006], [0.054, -0.006], [0.054, -0.009], [0.04, 0], [0, 0.006]], { sides: 36 })
export const bellMesh = lathe(smooth([[0.101, 0.002], [0.099, 0.06], [0.095, 0.2], [0.089, 0.32], [0.07, 0.40], [0.04, 0.44], [0.016, 0.452], [0.016, 0.475], [0.024, 0.485], [0.02, 0.50], [0, 0.503]]), { sides: 56 })
/** A brass plate with a word on it that stands up. */
export function plate(word: string, size = 0.026) {
    const node = text(word, { size: 100, font: FONT.heart, color: '#fff' }), k = size / 66
    const letters = glyphs(node).map((g) => extrude(transformPath(g.path, [k, 0, 0, k, 0, 0]), 0.003))
    const w = Math.max(0.07, node.width * k + 0.03)
    return { w, mesh: letters.length ? merge(letters[0]!, ...letters.slice(1).map((m): [typeof m, ReturnType<typeof pose3d>] => [m, pose3d({})])) : box(0.001, 0.001, 0.001), back: box(w, 0.003, size * 1.75, 0.0012) }
}
export const flicker = (t: number, i: number) => 1 + 0.05 * Math.sin(t * 9.1 + i * 2.3) + 0.04 * Math.sin(t * 17.3 + i * 5.1) + 0.03 * Math.sin(t * 5.3 + i)
export { lathe, box, tube, sheet, merge, ball, part3d, pose3d, rig3d, instances3d, TAU, AMBER }
export type { Vec3 }
