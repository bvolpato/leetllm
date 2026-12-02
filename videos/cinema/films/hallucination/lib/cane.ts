// A walking stick: a man without a face knocks with it.
import { mesh3d, part3d, rig3d, type Moving, type Part3D, type Pose3D } from 'vizmatic/stage'
import { noise } from '../../../kit'
/** A stick that goes from its tip at 0, 0, 0 up to z = 0.92. */
export const cane = (pose: Moving<Pose3D>): Part3D => rig3d([
    part3d(mesh3d.lathe([[0, 0.05], [0.0085, 0.05], [0.0105, 0.30], [0.0115, 0.8], [0.0115, 0.86], [0, 0.86]], { sides: 40 }), { color: '#3d2415', rough: 0.36, texture: (u, v) => 0.7 + 0.5 * noise(u * 9, v * 30) + 0.2 * noise(u * 30, v * 160) }),
    part3d(mesh3d.lathe([[0, 0], [0.006, 0.001], [0.0078, 0.006], [0.0088, 0.05], [0.0094, 0.052], [0.0094, 0.056], [0, 0.056]], { sides: 40 }), { color: '#8f7548', metal: 1, rough: 0.34 }),
    part3d(mesh3d.lathe([[0.0125, 0.84], [0.013, 0.842], [0.013, 0.872], [0.0115, 0.875]], { sides: 40 }), { color: '#c8c4ba', metal: 1, rough: 0.25 }),
    part3d(mesh3d.ball(0.026), { color: '#2a1c14', rough: 0.25 }, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0.89]),
], pose)
/** A place whose z axis goes from one point to another. */
export function aim(from: readonly [number, number, number], to: readonly [number, number, number]): Pose3D {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], l = Math.hypot(d[0]!, d[1]!, d[2]!), z = d.map((v) => v / l)
    const ref = Math.abs(z[2]!) > 0.9 ? [1, 0, 0] : [0, 0, 1]
    const x = [ref[1]! * z[2]! - ref[2]! * z[1]!, ref[2]! * z[0]! - ref[0]! * z[2]!, ref[0]! * z[1]! - ref[1]! * z[0]!], n = Math.hypot(x[0]!, x[1]!, x[2]!), a = x.map((v) => v / n)
    const b = [z[1]! * a[2]! - z[2]! * a[1]!, z[2]! * a[0]! - z[0]! * a[2]!, z[0]! * a[1]! - z[1]! * a[0]!]
    return [a[0]!, b[0]!, z[0]!, from[0], a[1]!, b[1]!, z[1]!, from[1], a[2]!, b[2]!, z[2]!, from[2]]
}
