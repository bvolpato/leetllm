// Cameras, and the shots of a scene.
import type { Node, SceneClock, ShaderCamera, Stage, Vec3 } from 'vizmatic/stage'

export const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)))
export const soft = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u * u * (3 - 2 * u) }
export const inOut = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
export const out = (t: number, a: number, b: number, p = 3) => 1 - Math.pow(1 - lin(t, a, b), p)
/** A snap that goes past its end, and settles. */
export const snap = (t: number, at: number) => { const u = (t - at) / 0.075; return u <= 0 ? 0 : u < 1 ? u * u * (1.6 - 0.6 * u) : 1 + 0.10 * Math.exp(-(u - 1) * 1.3) * Math.sin((u - 1) * 3.4) }
export interface Pose { eye: Vec3; target: Vec3; lens?: number; aperture?: number; focus?: Vec3 | number }
const far = (p: Pose) => { if (typeof p.focus === 'number') return p.focus; const q = p.focus ?? p.target; return Math.hypot(q[0] - p.eye[0], q[1] - p.eye[1], q[2] - p.eye[2]) }
/** A camera that goes from one pose to another, with a breath of the hand. */
export function fly(a: Pose, b: Pose, from: number, to: number, way: (t: number, a: number, b: number) => number = soft, hand = 1) {
    return (t: number): ShaderCamera => {
        const u = way(t, from, to), m = (x: number, y: number) => x + (y - x) * u, w = hand * 0.004 * Math.max(1, far(a))
        return {
            eye: [m(a.eye[0], b.eye[0]) + w * Math.sin(t * 1.1), m(a.eye[1], b.eye[1]) + w * 0.5 * Math.sin(t * 0.77), m(a.eye[2], b.eye[2]) + w * 0.6 * Math.sin(t * 1.43 + 1)],
            target: [m(a.target[0], b.target[0]) + w * 0.5 * Math.sin(t * 0.9 + 2), m(a.target[1], b.target[1]), m(a.target[2], b.target[2]) + w * 0.4 * Math.sin(t * 1.27)],
            lens: m(a.lens ?? 1500, b.lens ?? a.lens ?? 1500), aperture: m(a.aperture ?? 0, b.aperture ?? a.aperture ?? 0), focus: m(far(a), far(b)),
        }
    }
}
/** The shots of a scene: each is on the stage until the next one is. Cuts, no fades. `shots[i]` is the time of a cut and a maker of nodes. */
export function shots(s: Stage, c: SceneClock, list: readonly (readonly [at: number, make: () => Node | Node[]])[], last = false) {
    for (const [i, [at, make]] of list.entries()) {
        const go = () => {
            const nodes = [make()].flat()
            if (i === 0 && c.start >= 1.5) c.take(nodes); else nodes.forEach((n) => s.add(n))
            const next = list[i + 1]
            if (next) s.at(next[0], () => s.remove(...nodes))
            else if (!last) c.keep(nodes)
        }
        if (i === 0) go(); else s.at(at, go)
    }
}
