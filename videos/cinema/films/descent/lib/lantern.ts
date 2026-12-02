// The lantern of the film: a round iron cage around a globe of glass, with a handle. It hangs, and it can roll.
import { mesh3d, pose3d, type Pose3D, type Vec3 } from 'vizmatic/stage'
import { TAU } from '../../../kit'
import { Night, type Solid } from './night'

const { ball, lathe, merge, tube } = mesh3d
/** The radius of the cage: how far its middle is over the ground when it rolls. */
export const CAGE = 0.135
const ring = (r: number, z: number, n = 40): Vec3[] => Array.from({ length: n + 1 }, (_, k) => [Math.cos(k / n * TAU) * r, Math.sin(k / n * TAU) * r, z])
const meridian = (a: number, from: number, to: number, r: number, n = 18): Vec3[] => Array.from({ length: n + 1 }, (_, k) => { const p = from + (to - from) * k / n; return [Math.cos(a) * Math.sin(p) * r, Math.sin(a) * Math.sin(p) * r, Math.cos(p) * r] })
function cageMesh() {
    const bars = Array.from({ length: 8 }, (_, k) => tube(meridian(k / 8 * TAU, 0.38, Math.PI - 0.38, CAGE - 0.005), 0.0052, { sides: 7 }))
    const rings = [0, 0.085, -0.085].map((z) => tube(ring(Math.sqrt((CAGE - 0.004) ** 2 - z * z), z), z === 0 ? 0.0062 : 0.0045, { sides: 7 }))
    return merge(...bars, ...rings)
}
const caps = () => merge(
    lathe([[0, 0.142], [0.014, 0.142], [0.02, 0.136], [0.03, 0.132], [0.05, 0.124], [0.056, 0.116], [0.052, 0.104], [0.04, 0.098], [0, 0.098]], { sides: 32 }),
    lathe([[0, -0.134], [0.034, -0.134], [0.04, -0.126], [0.039, -0.112], [0.032, -0.1], [0.025, -0.085], [0.022, -0.062], [0, -0.06]], { sides: 32 }),
)
const bail = () => merge(
    tube(Array.from({ length: 25 }, (_, k) => { const a = Math.PI * k / 24; return [Math.cos(a) * 0.062, 0, 0.118 + Math.sin(a) * 0.105] as Vec3 }), 0.0042, { sides: 7 }),
    tube([[-0.02, 0, 0.223], [0.02, 0, 0.223]], 0.0095, { sides: 9 }),
)
/** How far the hand is over the middle of the lantern when it hangs. */
export const HANG = 0.223

export class Lantern {
    private readonly ids: { cage: number; caps: number; bail: number; glass: number; flame: number }
    private readonly mats: { iron: number; brass: number; glass: number; flame: number }
    constructor(night: Night) {
        this.ids = { cage: night.mesh(cageMesh()), caps: night.mesh(caps()), bail: night.mesh(bail()), glass: night.mesh(ball(0.066, { sides: 28, rings: 18 })), flame: night.mesh(lathe([[0, -0.03], [0.011, -0.02], [0.014, -0.008], [0.009, 0.014], [0.003, 0.034], [0, 0.04]], { sides: 12 })) }
        this.mats = {
            iron: night.material({ color: [0.05, 0.048, 0.046], rough: 0.45, shine: 0.5, metal: 0.6, wrap: 0.02 }), brass: night.material({ color: [0.5, 0.32, 0.12], rough: 0.34, shine: 0.8, metal: 1, wrap: 0.02 }),
            glass: night.material({ color: [1, 0.5, 0.17], rough: 0.2, shine: 0.4, glow: 1.15 }), flame: night.material({ color: [1, 0.8, 0.45], glow: 14 }),
        }
    }
    /** The parts at a place. `turn` is the pose of the cage; the glass and the flame stay upright, as in a lamp on gimbals. */
    solids(pose: Pose3D, light = 1, handle = true): Solid[] {
        const at = pose3d({ at: [pose[3], pose[7], pose[11]] })
        return [
            { mesh: this.ids.cage, pose, material: this.mats.iron }, { mesh: this.ids.caps, pose, material: this.mats.brass }, ...(handle ? [{ mesh: this.ids.bail, pose, material: this.mats.iron }] : []),
            ...(light > 0.02 ? [{ mesh: this.ids.glass, pose: at, material: this.mats.glass, flags: 12 }] : []),
        ]
    }
}
