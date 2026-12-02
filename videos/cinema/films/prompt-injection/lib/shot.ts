import type { Node, SceneClock, ShaderCamera, Stage, Vec3 } from 'vizmatic/stage'
import { clamp, ease } from '../../../kit'

export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const soft = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u * u * (3 - 2 * u) }
export const inOut = (t: number, a: number, b: number) => ease(lin(t, a, b))
export const out = (t: number, a: number, b: number, p = 3) => 1 - Math.pow(1 - lin(t, a, b), p)
export const into = (t: number, a: number, b: number, p = 2) => Math.pow(lin(t, a, b), p)
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export const mixv = (a: Vec3, b: Vec3, u: number): Vec3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]
/** A blow at \`at\` that dies away. */
export const blow = (t: number, at: number, life = 0.3) => (t < at ? 0 : Math.exp(-(t - at) / life))
/** A swing that starts with a blow at \`at\` and dies away. */
export const swung = (t: number, at: number, size: number, rate = 3.1, life = 2.6) => (t < at ? 0 : size * Math.sin((t - at) * rate) * Math.exp(-(t - at) / life))

/** The shots of a scene, one after the other: each is on the stage until the next one is. Cuts, no fades. */
export function shots(s: Stage, c: SceneClock, list: readonly (readonly [number, () => Node | Node[]])[], last = false) {
    for (const [i, [at, make]] of list.entries()) {
        const go = () => {
            const nodes = [make()].flat()
            if (i === 0 && c.start >= 1) c.take(nodes)
            else nodes.forEach((n) => s.add(n))
            const next = list[i + 1]
            if (next) s.at(next[0], () => s.remove(...nodes))
            else if (!last) c.keep(nodes)
        }
        if (i === 0) go()
        else s.at(at, go)
    }
}
export type Pose = { eye: Vec3; target: Vec3; lens?: number; aperture?: number; focus?: number | Vec3; roll?: number }
/** A camera that goes from one pose to another, with a little breath in the hand. */
export function fly(from: Pose, to: Pose, a: number, b: number, way: (t: number, a: number, b: number) => number = soft, hand = 1, unit = 1) {
    const far = (p: Pose): number => { if (typeof p.focus === 'number') return p.focus; const q = p.focus ?? p.target; return Math.hypot(q[0] - p.eye[0], q[1] - p.eye[1], q[2] - p.eye[2]) }
    return (t: number): ShaderCamera => {
        const u = way(t, a, b), e = mixv(from.eye, to.eye, u), g = mixv(from.target, to.target, u), w = hand * 0.004 * unit
        return {
            eye: [e[0] + w * Math.sin(t * 1.1), e[1] + w * 0.5 * Math.sin(t * 0.77), e[2] + w * Math.sin(t * 1.43 + 1)], target: [g[0] + w * 0.6 * Math.sin(t * 0.9 + 2), g[1], g[2] + w * 0.6 * Math.sin(t * 1.27)],
            lens: mix(from.lens ?? 1800, to.lens ?? from.lens ?? 1800, u), aperture: mix(from.aperture ?? 0, to.aperture ?? from.aperture ?? 0, u), focus: mix(far(from), far(to), u), roll: mix(from.roll ?? 0, to.roll ?? from.roll ?? 0, u),
        }
    }
}
/** A camera that shakes: more at each blow. */
export const shake = (cam: (t: number) => ShaderCamera, size: (t: number) => number) => (t: number): ShaderCamera => {
    const c = cam(t), k = size(t), e = c.eye as Vec3, g = c.target as Vec3
    return { ...c, eye: [e[0] + k * 0.4 * Math.sin(t * 61), e[1], e[2] + k * 0.4 * Math.sin(t * 73 + 1)], target: [g[0] + k * Math.sin(t * 53 + 2), g[1], g[2] + k * Math.sin(t * 67)] }
}
