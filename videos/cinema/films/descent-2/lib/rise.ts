// The land rises: lines of light at the true height of each pair of weights, and the wave of stone that comes up to meet them.
import { lossAt } from './data'
import { block, go, lerp, smooth } from './draw'
import { asked, fx, land, OPEN, type P3, type View } from './land'
import { eyeOf, grit, hash, line, many, onGround, painted, discs, type Source } from './paint'
import { Node } from './draw'
import { UNDER } from './a_hook'

const FRONT = 0.052
/** The lines of light of the pairs of weights that have no stone yet: each is as high as its loss. `show` of them stand. */
export function grass(v: View, R: number, show = 1, bright = 1): Node[] {
    const eye = eyeOf(v), risen = (x: number, y: number) => Math.hypot(x, y) < (R - 0.12) / FRONT, c = Math.PI / 180, W = [-Math.sin(v.az * c) * Math.cos(v.el * c), Math.cos(v.az * c) * Math.cos(v.el * c), -Math.sin(v.el * c)], far = (v.far ?? 1.75) * 1920 / v.k, e = [v.a - W[0]! * far, v.b - W[1]! * far, v.z / 400 - W[2]! * far], near: [number, number][][] = [], back: [number, number][][] = [], tops: [number, number, number][] = []
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) {
        const x = i - 3.5, y = j + 0.5, on = smooth((show * 1.6 - hash(i * 41 + j) * 0.6))
        if (on < 0.02 || risen(x, y)) continue
        const l = lossAt(x, y) * on, d = Math.hypot(x - e[0]!, y - e[1]!)
        let hid = false
        if (R > 0.1) for (let k = 1; k < 30 && !hid; k++) { const w = 1 - k * 1.3 / d; if (w < 0) break; const p = e[0]! + (x - e[0]!) * w, q = e[1]! + (y - e[1]!) * w, z = e[2]! + (l / 400 - e[2]!) * w; if (p > -4 && q > 0 && p < 36 && q < 40 && risen(p, q) && lossAt(p, q) / 400 > z) hid = true }
        if (hid) continue
        const a = eye([x, y, 0]), b = eye([x, y, l / 400])
        if (Math.abs(b[0]) > 1010) continue
        ;(d < 34 ? near : back).push([a, b]); tops.push([b[0], b[1], Math.max(1.1, Math.min(2.9, 58 / d))])
    }
    return [...many(near, '#ffc073', 0.9 + 0.5 * (bright - 1), Math.min(0.8, 0.22 * bright)), ...many(back, '#ffc073', 0.7 + 0.4 * (bright - 1), Math.min(0.7, 0.15 * bright)), ...discs(tops.map(([x, y, r]) => [x, y, r * 2.4] as const), '#ff9a3c', 0.16), ...discs(tops, '#fff4d8', 0.95)]
}
/** Near the front edge and over the plain, so that the first rows stand over us. */
export const RISEV: View = { az: 9, el: 11, k: 52, a: 13.2, b: 1, z: 1736, x: 0, y: 86, far: 0.66 }
/** How far the column of the start has come up. */
const rising = (R: number): number => { const u = Math.max(0, Math.min(1, (R - 0.05) / 0.85)); return u >= 1 ? 1 : 1 - (1 - u) ** 3 * Math.cos(u * 7) }
/** Spruces of 12 to 20 meters at the foot of the land: so one sees how high it is. */
const TREES: [number, number, number, number][] = [...Array.from({ length: 9 }, (_, i): [number, number, number, number] => [-2.9 + 2.2 * hash(i + 3) + (i > 5 ? 29.5 + 1.9 * (i - 6) : i * 0.1), -0.5 - 0.7 * hash(i + 30), 1.1 + 0.9 * hash(i + 60), i * 2.3]), ...Array.from({ length: 10 }, (_, i): [number, number, number, number] => [-34 + i * 8.3 + 5 * hash(i), 66 + 16 * hash(i + 20), 1.6 + 1.3 * hash(i + 40), 40 + i * 1.7])]
/** The names of the two edges lie on the ground along them, and the name of the height on the wall, at the line of light of the block. */
export function edgeNames(eye: (p: P3) => [number, number], e: number, n: number, h: number): Node[] {
    const g = (x: number, y: number) => eye([x, y, 0.02]), arrow = (a: number, pts: readonly P3[]) => line(pts.map((p) => eye(p)), '#fff3d6', 8, a)
    const ar = (a: number, x0: number, y0: number, x1: number, y1: number): Node[] => { const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, ex = x0 + (x1 - x0) * a, ey = y0 + (y1 - y0) * a; return a < 0.02 ? [] : [...line([g(x0, y0), g(ex, ey)], '#150b04', 15, 0.4), ...arrow(1, [[x0, y0, 0.02], [ex, ey, 0.02]]), ...arrow(1, [[ex - ux * 0.8 - uy * 0.5, ey - uy * 0.8 + ux * 0.5, 0.02], [ex, ey, 0.02], [ex - ux * 0.8 + uy * 0.5, ey - uy * 0.8 - ux * 0.5, 0.02]])] }
    // The letters stand at the edge, a little back, so that the light of the sky is on them.
    const up: P3 = [0, 0.42, 0.91], lit = (a: number) => (a > 0.01 ? painted : () => [] as Node[])
    return [...lit(e)(eye, 'east: weight 1', { at: [-1.2, -1.5, 0.62], right: [1, 0, 0], up, size: 1.30, align: 'left' }, '#fff0c8', e, 'light'), ...ar(e, 8.0, -1.5, 10.6, -1.5), ...lit(n)(eye, 'north: weight 2', { at: [13.4, -1.5, 0.62], right: [1, 0, 0], up, size: 1.30, align: 'left' }, '#fff0c8', n, 'light'), ...ar(n, 23.8, -2.2, 23.8, 1.0), ...painted(eye, 'height: loss', { at: [0.75, -0.08, 3.9], right: [1, 0, 0], up: [0, 0, 1], size: 1.15, align: 'left' }, '#fff3d6', h, 'road')]
}
/** The wave at time `R` after it left the start. `names` of the edges are painted on the ground. */
export function risePicture(R: number, names: number, v: View = RISEV, shows = 1, bright = 1): Node[] {
    const eye = eyeOf(v), out: Node[] = [], d = (R - 0.2) / FRONT
    land(v, { box: OPEN })
    fx({ rise: R, hills: 1, dark: 0.12, sunny: 0.2, yaw: 0, slot: 0, mood: { ...UNDER, sunAt: [-0.62, 0.74, 0.20], skyLight: 1.1, sunColor: [6.2, 3.1, 1.1] }, trees: TREES })
    block(0, 0, 2.2, { warm: 0.8, foot: false, z: lossAt(0, 0) * Math.min(1, Math.max(0.0005, rising(R))) })
    for (let i = 0; i < 9; i++) asked.now?.bursts.push({ at: [-2 + i * i * 0.45, 120, 2 + i * 5.2], since: i * 1.9, size: 5 + i * 1.8, kind: 'cloud', a: 0.62 - i * 0.055 })
    // Dust that runs ahead of the wave, and grit.
    for (let i = 0; i < 9; i++) { const an = 0.02 + i * 0.175, q = d + 0.6 + 1.6 * hash(i); asked.now?.bursts.push({ at: [Math.cos(an) * q, Math.sin(an) * q, 0.1], since: 0.28 + 0.3 * hash(i + 4), size: 2.7, kind: 'dust', way: [0.6, 0.2, 0.3] }); asked.now?.bursts.push({ at: [Math.cos(an) * (q - 1), Math.sin(an) * (q - 1), 1.1 + 0.9 * hash(i + 9)], since: 0.5 + 0.3 * hash(i + 14), size: 2.2, kind: 'dust', way: [0.3, 0, 0.8] }) }
    out.push(...grass(v, R, shows, bright))
    const flies: Source[] = Array.from({ length: 34 }, (_, i) => { const an = 0.01 + hash(i + 50) * 1.45, q = d - 0.6 - 2.2 * hash(i + 80); return { at: [Math.cos(an) * q, Math.sin(an) * q, 0.6 + 0.2 * lossAt(Math.cos(an) * q, Math.sin(an) * q) / 400] as P3, since: 0.12 + 0.55 * hash(i + 20), size: 2.1, way: [0.35, 0.1, 1.1] as P3 } })
    out.push(...grit(eye, flies, 11, 1, 1.7))
    if (names > 0.01) out.push(...edgeNames(eye, names, names, names))
    // The height of the block is its loss: a line of light down to the level of the plain.
    const foot = eye([0, -0.06, 0]), top = eye([0, -0.06, lossAt(0, 0) / 400])
    out.push(...line([foot, top], '#ff9a3c', 16, 0.16), ...line([foot, top], '#ffd08a', 5, 0.9), ...line([foot, top], '#fffaf0', 2, 1))
    return out
}
export { go, lerp }
