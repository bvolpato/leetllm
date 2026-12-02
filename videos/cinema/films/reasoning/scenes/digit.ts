import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { penAt } from '../lib/glyphs'
import { along, near, wayOf, written, type Box } from '../lib/near'
import { road } from '../lib/road'
import { fly, lin, mix, out, path, shots, soft } from '../lib/shot'
import { LINE_FORGED } from '../lib/sums'
import { placed, type Row } from '../lib/text'

export const BOX: Box = { x: -30, y: -18, w: 64, h: 36, nx: 900, ny: 506 }
const H = 17
/** The signs of the first frame: they stay, they are rubbed out, they are cut. */
export const STILL = [...written('1', -18.2, -H / 2, H, 0), ...written('3', 8.8, -H / 2, H, 2)], SEVEN = written('7', -6.4, -H / 2, H, 1), FOUR = written('4', -6.2, -H / 2, H, 1)
export const WAY = wayOf([[-6.0, -8.6], [0.4, -8.8], [-5.6, -6.6], [1.6, -6.0], [-4.8, -4.4], [2.0, -3.8], [-4.2, -2.2], [2.4, -1.2], [-3.6, 0.0], [3.2, 1.2], [-3.0, 2.2], [4.2, 3.4], [-2.6, 4.4], [5.2, 5.6], [-7.4, 6.0], [5.8, 7.0], [-7.8, 7.6], [5.8, 8.6], [-7.4, 9.0]])
/** A thumb that rubs and goes, and a finger that comes, cuts and goes. */
export function gloveAt(o: { rub: (t: number) => number; cut: (t: number) => number; gone: number; comes: number; leaves: number; lines: ReturnType<typeof written>; way: ReturnType<typeof wayOf> }) {
    const thumb = (t: number): Vec3 => { const p = along(o.way, o.rub(t)), k = soft(t, o.gone, o.gone + 0.42); return [p[0] - 36 * k, 0.15 - 14 * k, p[1] - 22 * k] }
    const finger = (t: number): Vec3 => { const q = penAt(o.lines, o.cut(t)), k = 1 - soft(t, o.comes - 0.42, o.comes) + soft(t, o.leaves, o.leaves + 0.5); return [q.x - 34 * k, 0.9 - 1.6 * q.up - 14 * k, q.y - 26 * k] }
    return [{ from: 0, pose: 'rubs' as const, tip: thumb }, { from: o.gone + 0.36, pose: 'points' as const, tip: finger }]
}
export const digit: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, changed = w(0, 7).start, one = w(0, 8).start, dig = w(0, 9), noticed = w(1, 2), wall = w(2, 14), where = w(3, 8)
    const rub = (t: number) => 0.40 + 0.60 * lin(t, 0, changed + 0.12), cut = (t: number) => lin(t, one + 0.12, dig.end - 0.05), street = dig.end + 0.55, runs = noticed.end + 0.18
    for (const [k, m] of [[0.0, 'rub'], [one + 0.12, 'cut'], [runs, 'go']] as const) s.at(k, () => c.mark(m))
    const row: Row = { parts: LINE_FORGED.slice(0, 6).map((t, i) => [t, 2 + i * 6.0] as const), foot: 1.42, high: 0.30, wide: 1.9 }, all = placed(row, 0), y = all[all.length - 2]!.x
    const now = (t: number) => Math.max(0, t - runs) + 3, go = (t: number) => 1.36 * (Math.max(0, t - runs - 0.2) + 0.1 * soft(t, runs - 0.1, runs + 0.2)) - 0.62
    const back = path([[street - 0.1, { eye: [-1.52, y - 0.42, 1.53], target: [-2.76, y + 0.02, 1.545], lens: 1500, focus: [-2.75, y, 1.5] }], [street + 0.35, { eye: [-1.46, y - 0.62, 1.53], target: [-2.74, y + 0.10, 1.545], lens: 1480, focus: [-2.75, y, 1.5] }], [runs - 0.5, { eye: [-1.15, y - 9.6, 1.50], target: [-2.0, y, 1.60], lens: 1420, focus: [-1.2, y - 4, 1.4] }], [runs + 0.9, { eye: [-1.18, y - 12.2, 1.50], target: [-2.05, y - 2.4, 1.63], lens: 1420, focus: [-1, y - 7, 1.4] }], [wall.start - 1.4, { eye: [-1.10, y - 11.0, 1.50], target: [-2.05, y - 1.4, 1.62], lens: 1420, focus: [-1, y - 6, 1.4] }], [wall.end + 0.3, { eye: [-0.35, y - 10.0, 1.52], target: [-2.72, y - 7.9, 1.55], lens: 1330, focus: [-2.75, y - 8, 1.5] }], [wall.end + 2, { eye: [-0.30, y - 9.2, 1.52], target: [-2.72, y - 7.1, 1.55], lens: 1330, focus: [-2.75, y - 7.3, 1.5] }]], { hand: 0.4, aperture: 0.0022 })
    const low = c.beats[3]!.start - 0.35
    shots(s, c, [
        [0, () => [near({ name: 'hook', box: BOX, still: STILL, old: SEVEN, cut: FOUR, done: cut, rub: { way: WAY, per: 10, done: rub }, gloves: gloveAt({ rub, cut, gone: changed + 0.06, comes: one + 0.10, leaves: dig.end + 0.02, lines: FOUR, way: WAY }), crystals: { at: [1, 0, 0], count: 900 }, camera: (t) => ({ eye: [mix(9, 12, soft(t, 0, 4.4)), mix(-35, -44, soft(t, 0.2, 4.6)), -5.5], target: [mix(-0.5, 0.4, soft(t, 0, 4)), 0, mix(1.0, 0.1, soft(t, 0, 3))], lens: 2340, roll: -0.02, focus: [0, -0.6, 0], aperture: 0.22 }) })]],
        [street, () => [road({ name: 'street', camera: back, text: [row], to: 40, now, line: { go, first: 2, last: 26 }, dust: [y - 11, y + 4, 900] })]],
        [low, () => [road({ name: 'boots', camera: (t) => { const p = fly({ eye: [0.92, 3.2, 0.40], target: [0.02, 7.0, 0.42], lens: 1500 }, { eye: [0.62, 6.1, 0.30], target: [0.06, 9.6, 0.20], lens: 1500 }, low, where.end + 0.8, { way: lin, aperture: 0.006 })(t); return { ...p, focus: [0.05, p.eye[1] + mix(3.4, 1.7, soft(t, where.start - 1.2, where.start)), 0.1] } }, text: [row], to: 40, line: { go: (t) => 1.36 * (t - low) - 0.4, first: 2, last: 24 }, dust: [4, 14, 500] })]],
    ])
    void out
}
