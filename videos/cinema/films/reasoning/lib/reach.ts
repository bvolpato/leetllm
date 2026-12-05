// How one of them stands at the wall: where its feet are when its finger is at a place, and the hand for that reach.
import type { Vec3 } from 'vizmatic/stage'
import { handOf, POINTS, wristOf, type Hand, type Pose } from './hand'

type V = [number, number, number]
/** From the finger to the feet: along the road, and away from the wall. */
export const STAND = { along: 0.46, off: 0.60 } as const
/** The elbow of the coat, for a wrist in the place of the body. It is the same rule as in the picture. */
function elbow(wrist: V): V {
    const s: V = [-0.205, 0, 1.385], v = wrist.map((x, i) => x - s[i]!) as V, l = Math.hypot(...v), up = Math.sqrt(Math.max(0, 0.295 ** 2 - 0.25 * l * l)), n0: V = [-0.55, -0.35, -0.85], nl = Math.hypot(...n0), n = n0.map((x) => x / nl) as V, d = (n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) / (l * l), m = n.map((x, i) => x - v[i]! * d) as V, ml = Math.hypot(...m)
    return s.map((x, i) => 0.5 * (x + wrist[i]!) + m[i]! / ml * up) as V
}
/** The hand whose arm goes where the elbow is, for a finger at the wall at this height. */
export const HAND_AT_WALL: Hand = (() => {
    let pose: Pose = { ...POINTS, armLong: 3.5 }
    for (let k = 0; k < 4; k++) {
        const w = wristOf(handOf(pose)), wrist: V = [w[0] / 100 - STAND.along, STAND.off - 0.012 + w[1] / 100, 1.50 + w[2] / 100], e = elbow(wrist), f = e.map((x, i) => x - wrist[i]!) as V
        // A left hand is the mirror of its pose.
        pose = { ...pose, arm: [-f[0], f[1], f[2]] }
    }
    return handOf(pose)
})()
const W = wristOf(HAND_AT_WALL)
/** From the finger to the wrist, in the road: away from the wall, along it, up. */
export const WRIST: Vec3 = [-W[1]! / 100, W[0]! / 100, W[2]! / 100]
