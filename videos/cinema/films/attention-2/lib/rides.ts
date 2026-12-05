// The shots that go into the stage: along the lamps, with the light on its way to trunk, near on one number, and along the two lists that
// become one. Units are those of the place: 1 is 100 pixels of the stage. The camera of glide.ts goes into each of them and out again.
import { cameraPath, lerp, type CameraPose, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { EIGHT, ELEPHANT, FILL, FLOOR, GO, PER1, POUR1, PSTAMP, SEC1, TAKE, BAR1, X } from './areas'
import { SECOND_AT } from './p4'
import { ASKS, HOLD, LIFT, LOW, NEARK, NEARQ, PERSHOT } from './p2'
import { cue } from './times'
import { dive, type Dive } from './dive'
import { CELLDOWN, DRAIN, DROP, EACH, EACHLAMP, EACHN, FIRST_AT, FLIP, FUSE, GO2, GUESS, HIT, LAMPSHOT, MACRO, OF, OWNAT, PASS, RIDE, RESULT, TAKES, WALK, WAYS } from './p3'
import { DEEP } from './areas'

type Stop = readonly [at: number, eye: Vec3, target: Vec3, lens: number]
const path = (stops: readonly Stop[]) => cameraPath(stops.map(([at, eye, target, lens]): [number, CameraPose] => [at, { eye, target, lens }]), { hand: 0 })
/** What a shot looks at is sharp. `open` is how little depth is sharp. `window`: the drawing on the front is finer, around what one looks at. */
interface Shot { dive: Dive; camera: (t: number) => CameraPose; open: number; window?: { z: number; k: number } }
const EX = ELEPHANT.x + 1.80, PX = X[5]! + 0.35
const SHOTS: readonly Shot[] = [
    // Low before the blocks, up to the cloth: the lists of the two other sentences come down to ours.
    { dive: LOW, open: 0.05, camera: path([
        [cue('same 1 Trunk', -0.5), [0.4, -6.9, -1.0], [2.4, -1.0, 0.95], 1020], [cue('same 1 the same', 0.6), [1.5, -6.7, -1.1], [2.6, -1.0, 1.08], 1020], [cue('same 2', 0.8), [5.4, -6.8, -1.1], [3.0, -1.0, 1.1], 1020],
    ]) },
    // The query turns in the air. Then it is held against the first key, and the next one.
    { dive: NEARQ, open: 0.03, camera: path([
        [LIFT - 0.4, [1.6, -6.8, -1.8], [3.1, -2.5, -2.45], 1380], [LIFT + 1.2, [2.5, -6.6, -2.1], [3.3, -2.6, -2.6], 1400], [cue('compare 1 Each', 0.5), [4.6, -7.0, -2.2], [3.4, -2.6, -2.5], 1400],
    ]) },
    { dive: NEARK, open: 0.03, camera: path([
        [HOLD[0] - 0.3, [-7.2, -7.4, -1.4], [-5.6, -2.4, -2.2], 1230], [HOLD[0] + 1.0, [-8.0, -6.6, -1.75], [-6.3, -2.5, -2.38], 1240], [HOLD[1], [-7.4, -6.5, -1.8], [-6.0, -2.5, -2.38], 1240], [HOLD[1] + 0.8, [-5.4, -6.6, -1.8], [-3.9, -2.5, -2.38], 1240], [cue('compare 2 The better', 0.5), [-3.4, -7.0, -1.8], [-3.7, -2.5, -2.38], 1240],
    ]) },
    // The areas: near on the first one, to its end where the second one is taken away, and up with the column.
    { dive: { on: ASKS + 0.95, in: 1.3, off: POUR1 + 0.25, out: 1.5 }, open: 0.02, window: { z: FLOOR + 0.22, k: 3 }, camera: path([
        [ASKS, [EX - 1.1, -5.2, 1.70], [EX - 0.45, DEEP, FLOOR + 0.26], 1540], [BAR1 + 0.4, [EX - 1.1, -4.75, 1.62], [EX - 0.42, DEEP, FLOOR + 0.26], 1500], [FILL + 1.4, [EX - 0.6, -4.8, 1.52], [EX - 0.30, DEEP, FLOOR + 0.24], 1500], [SEC1 - 0.3, [EX - 0.1, -4.75, 1.5], [EX - 0.28, DEEP, FLOOR + 0.24], 1500],
        [SEC1 + 0.6, [EX + 1.5, -4.7, 1.65], [EX + 1.05, DEEP, FLOOR + 0.40], 1640], [TAKE + 0.9, [EX + 1.5, -4.7, 1.55], [EX + 0.90, DEEP, FLOOR + 0.28], 1640], [POUR1 + 0.1, [EX - 0.6, -5.4, 1.6], [EX - 0.8, DEEP, FLOOR + 0.8], 1560], [EIGHT + 1, [EX - 1.4, -8.5, 1.8], [EX - 1.6, DEEP, FLOOR + 1.6], 1560],
    ]) },
    // The areas of the period.
    { dive: PERSHOT, open: 0.025, camera: path([
        [PER1 - 0.8, [PX - 0.5, -7.0, 1.5], [PX - 0.1, DEEP, 0.78], 1500], [PER1 + 0.4, [PX - 0.3, -6.3, 1.4], [PX - 0.05, DEEP, 0.76], 1500], [PSTAMP + 1.5, [PX + 0.2, -6.1, 1.3], [PX - 0.15, DEEP, 0.60], 1500],
    ]) },
    // Along the row of the columns, from the side.
    { dive: { on: cue('compare 6 We have', -0.75), in: 1.1, off: GO - 0.55, out: 1.0 }, open: 0.05, camera: path([
        [cue('compare 6 We have', -0.8), [-14.6, -9.2, 1.6], [-4.4, DEEP, 2.75], 1520], [cue('compare 6 We have', 0.55), [-8.8, -10.6, 1.4], [-1.3, DEEP, 2.82], 1270], [cue('compare 6 Trunk has', 0), [-7.7, -10.9, 1.3], [-0.7, DEEP, 2.8], 1240], [GO, [-7.0, -10.9, 1.25], [-0.4, DEEP, 2.8], 1240],
    ]) },
    // All lamps are alike: along them, from the right to the left. Then the light runs past the lens, into the one.
    { dive: LAMPSHOT, open: 0.055, camera: path([
        [EACH[6]! - 0.9, [8.6, -9.4, 1.4], [6.6, -1.5, 0.75], 1400], [EACH[6]! + 0.1, [7.6, -9.0, 1.3], [6.0, -1.5, 0.75], 1400], [EACH[0]! + 0.3, [-6.4, -9.0, 1.1], [-5.2, -1.6, 0.6], 1400], [cue('share 1 softmax', -0.35), [-3.0, -13.0, -0.2], [0.2, -2.2, -0.75], 1290], [DROP[0]! + 0.2, [-0.4, -14.2, -1.1], [0.75, -2.2, -0.95], 1290], [DROP[6]! + 0.5, [1.9, -13.6, -1.4], [0.75, -2.2, -1.05], 1290], [cue('share 1 Each lamp', -0.15), [2.6, -13.0, -1.5], [0.85, -2.2, -1.1], 1290], [EACHLAMP[6]! + 0.75, [7.9, -7.1, -1.7], [6.4, -2.3, -1.75], 1400], [GUESS + 0.2, [4.6, -6.9, -1.9], [3.0, -2.3, -1.75], 1400], [GUESS + 3.1, [-0.7, -6.5, -1.9], [-2.4, -2.3, -1.75], 1400],
        [DRAIN - 0.1, [1.0, -4.8, -1.8], [-3.3, -2.4, -1.9], 1330], [DRAIN + 0.95, [0.4, -4.6, -1.75], [-3.4, -2.4, -1.95], 1330], [DRAIN + 2.1, [-3.0, -4.4, -1.85], [-3.84, -2.35, -2.25], 1480], [DRAIN + 5, [-3.3, -4.15, -1.9], [-3.88, -2.35, -2.25], 1480],
    ]) },
    // Along the lamps, each in its brightness, as its share comes out of it; and along the ways to trunk.
    { dive: WALK, open: 0.06, camera: path([
        [FLIP[6]! - 0.9, [9.4, -7.2, -1.75], [7.6, -2.3, -1.55], 1400], [FLIP[6]! + 0.2, [8.6, -7.0, -1.8], [6.6, -2.3, -1.55], 1400], [FLIP[1]! + 0.2, [-1.6, -6.9, -1.85], [-3.4, -2.3, -1.55], 1400], [cue('share 3 end', -0.4), [-4.9, -6.7, -1.9], [-3.6, -2.3, -1.6], 1400], [WAYS, [-5.4, -6.6, -2.2], [-3.2, -2.3, -2.0], 1330],
        [WAYS + 0.75, [-1.6, -7.6, -2.5], [0.4, -2.2, -2.25], 1330], [WAYS + 1.45, [1.6, -8.8, -2.2], [2.9, -2.2, -1.85], 1330], [GO2 - 0.5, [4.2, -8.8, -1.5], [3.0, -2.2, -1.75], 1330], [GO2, [3.6, -9.4, -1.2], [2.6, -2.1, -1.5], 1350],
    ]) },
    // The light takes the value of elephant to trunk.
    { dive: RIDE, open: 0.035, camera: path([
        [TAKES - 1.0, [-5.8, -5.4, -1.7], [-3.9, -2.3, -2.0], 1250], [TAKES + 0.1, [-5.2, -4.5, -2.1], [-3.5, -2.3, -2.3], 1250], [TAKES + 0.8, [-4.9, -4.7, -2.55], [-2.3, -2.1, -2.8], 1250], [TAKES + 1.5, [-2.7, -4.7, -2.5], [0.1, -2.1, -2.8], 1250],
        [TAKES + 2.1, [0.0, -4.7, -2.4], [2.4, -2.1, -2.7], 1250], [TAKES + 2.8, [2.0, -4.6, -1.9], [3.2, -1.9, -1.4], 1280], [TAKES + 3.6, [2.5, -5.6, -0.8], [3.3, -1.8, -0.5], 1330], [TAKES + 4.4, [2.6, -5.5, -0.7], [3.3, -1.8, -0.45], 1330],
    ]) },
    // One number, under the weight, and on to the bowl.
    { dive: MACRO, open: 0.03, camera: path([
        [FIRST_AT - 0.4, [-5.6, -6.6, -1.7], [-4.1, -2.4, -2.1], 1380], [FIRST_AT + 0.9, [-5.2, -7.1, -2.25], [-3.95, -2.6, -2.50], 1330], [OF, [-4.4, -7.1, -2.35], [-3.85, -2.6, -2.60], 1330], [HIT, [-2.9, -5.5, -2.40], [-3.45, -2.75, -2.86], 1480],
        [PASS + 0.05, [-2.6, -5.6, -2.5], [-3.2, -2.7, -2.90], 1480], [PASS + 0.75, [0.9, -6.6, -2.5], [1.2, -2.4, -2.75], 1600], [PASS + 1.4, [3.6, -7.2, -2.4], [4.0, -2.3, -2.75], 1700], [PASS + 2.6, [4.0, -8.4, -2.2], [4.0, -2.2, -2.6], 1700],
    ]) },
    // Along the new list, as its cells come.
    { dive: { on: EACHN - 0.15, in: 1.0, off: RESULT + 1.7, out: 1.0 }, open: 0.03, camera: path([
        [EACHN - 0.2, [1.6, -6.4, -1.9], [4.6, -2.1, -2.8], 1330], [EACHN + 0.9, [2.6, -5.9, -2.1], [5.6, -2.1, -2.95], 1330], [RESULT, [5.6, -6.3, -2.2], [6.4, -2.1, -2.95], 1330], [RESULT + 2.6, [7.6, -6.6, -2.2], [6.2, -2.1, -2.9], 1330],
    ]) },
    // Over the shoulder of the second stage: camel near, elephant far.
    { dive: { on: SECOND_AT + 0.35, in: 1.2, off: cue('swap 2', -0.6), out: 1.1 }, open: 0.05, camera: path([
        [SECOND_AT + 0.2, [9.4, -13.5, 1.5], [1.6, 0.2, 0.9], 1230], [SECOND_AT + 2.4, [8.8, -12.6, 1.1], [2.0, 0.2, 0.75], 1230], [cue('swap 2', 0.6), [7.0, -13.5, 0.7], [2.6, 0.2, 0.5], 1230],
    ]) },
    // Along the list of trunk, from its block, with the mix.
    { dive: FUSE, open: 0.06, camera: path([
        [OWNAT - 0.1, [-10.6, -9.6, -0.6], [-5.2, -2.1, -1.55], 1330], [CELLDOWN[0]!.down, [-9.2, -9.2, -0.8], [-4.4, -2.1, -1.65], 1330], [CELLDOWN[11]!.down, [-4.2, -9.4, -0.9], [0.2, -2.1, -1.75], 1330], [CELLDOWN[23]!.down, [0.6, -11.6, -0.8], [2.4, -2.1, -1.65], 1330], [CELLDOWN[23]!.down + 1.4, [0.6, -14.6, -0.5], [0.8, -2.1, -1.3], 1330],
    ]) },
]
const len = (v: Vec3) => Math.hypot(v[0], v[1], v[2]), sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix = (a: Vec3, b: Vec3, u: number): Vec3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]
/** The shot of this time, and how much the camera is in it. */
function shotAt(t: number): { shot: Shot; w: number } | null {
    for (const shot of SHOTS) { const w = dive(shot.dive, t); if (w > 0.001) return { shot, w } }
    return null
}
/** The camera: where it is without a shot, and on its way into one and out. A way keeps the size of things even. */
export function riding3(base: ShaderCamera, t: number): ShaderCamera {
    const s = shotAt(t)
    if (!s) return base
    const c = s.shot.camera(t), w = s.w, be = base.eye as Vec3, bt = base.target as Vec3, ce = c.eye as Vec3, ct = c.target as Vec3, a = sub(be, bt), b = sub(ce, ct), la = len(a), lb = len(b), far = Math.exp(lerp(Math.log(la), Math.log(lb), w))
    const dir = mix([a[0] / la, a[1] / la, a[2] / la], [b[0] / lb, b[1] / lb, b[2] / lb], w), l = len(dir), target = mix(bt, ct, w)
    return { eye: [target[0] + dir[0] / l * far, target[1] + dir[1] / l * far, target[2] + dir[2] / l * far], target, lens: Math.exp(lerp(Math.log(base.lens as number), Math.log(c.lens ?? 1400), w)), aperture: lerp(base.aperture as number, s.shot.open, w), focus: far }
}
/** The part of the drawing on the front that is drawn finer: its middle, and how many times. */
export function finer(t: number): readonly [x: number, z: number, zoom: number] {
    const s = shotAt(t)
    if (!s?.shot.window || s.w < 0.86) return [0, 0, 1]
    const p = s.shot.camera(t).target as Vec3
    return [p[0], s.shot.window.z, s.shot.window.k]
}
