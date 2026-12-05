// Where a place of the world is on the picture, with the one camera of the film.
import type { Pose } from './camera'
let now: (t: number) => Pose = () => ({ eye: [0, -10, 2], target: [0, 0, 1], lens: 1200 })
export const setView = (v: (t: number) => Pose): void => { now = v }
export function project(p: readonly [number, number, number], t: number): [x: number, y: number, scale: number] | null { const v = now(t), f = [0, 1, 2].map((k) => v.target[k]! - v.eye[k]!), l = Math.hypot(f[0]!, f[1]!, f[2]!), F = f.map((q) => q / l), rl = Math.hypot(F[0]!, F[1]!), X = [F[1]! / rl, -F[0]! / rl, 0], U = [X[1]! * F[2]! - X[2]! * F[1]!, X[2]! * F[0]! - X[0]! * F[2]!, X[0]! * F[1]! - X[1]! * F[0]!], d = [0, 1, 2].map((k) => p[k]! - v.eye[k]!), dot = (a: readonly number[]) => a[0]! * d[0]! + a[1]! * d[1]! + a[2]! * d[2]!, z = dot(F); return z < 0.1 ? null : [dot(X) / z * v.lens, -dot(U) / z * v.lens, v.lens / z] }
