import type { Vec3 } from 'vizmatic/stage'
import type { Sea } from './ocean'
import { SIZE } from './board'

/** Where a board is and how it stands in the swell: its place on the water, its sides, and where its two posts come out. */
export interface Pose { at: Vec3; sides: number[]; posts: [number, number, number, number] }
/** turn: which way it looks, from the south. lean: how much of the slope of the water it takes. */
export function pose(sea: Sea, x: number, y: number, t: number, turn = 0, lean = 1, sink = 0): Pose {
    // It is heavy, so it is a little late.
    const w = sea.floats(x, y, t - 0.25), c = Math.cos(turn), s = Math.sin(turn)
    const along: Vec3 = [c, s, w.sx * c * lean + w.sy * s * lean], back: Vec3 = [-s, c, (-w.sx * s + w.sy * c) * lean * 0.8]
    const unit = (v: Vec3): Vec3 => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n] }
    const X = unit(along), b0 = back, d = b0[0] * X[0] + b0[1] * X[1] + b0[2] * X[2], Y = unit([b0[0] - d * X[0], b0[1] - d * X[1], b0[2] - d * X[2]])
    const Z: Vec3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]
    const at: Vec3 = [x, y, w.z - sink], p = (k: number): [number, number] => [x + X[0] * SIZE.post * k + Y[0] * (0.02 + SIZE.r), y + X[1] * SIZE.post * k + Y[1] * (0.02 + SIZE.r)]
    return { at, sides: [...X, ...Y, ...Z], posts: [...p(-1), ...p(1)] }
}
