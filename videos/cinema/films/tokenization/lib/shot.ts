// Cameras, and the shots of a scene.
import type { Node, SceneClock, ShaderCamera, Stage, Vec3 } from 'vizmatic/stage'
import { clamp, mix, mixv, ss } from './shop'

export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const inOut = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2 }
export const out = (t: number, a: number, b: number, p = 3) => 1 - Math.pow(1 - lin(t, a, b), p)
/** 0 before, then a little over 1, and 1. */
export const settle = (t: number, a: number, long = 0.5) => { const u = (t - a) / long; return u <= 0 ? 0 : 1 - Math.exp(-5 * u) * Math.cos(7 * u) }
/** A blow at `at` that dies away. */
export const blow = (t: number, at: number, life = 0.25) => (t < at ? 0 : Math.exp(-(t - at) / life))
export interface Look { eye: Vec3; target: Vec3; lens?: number; aperture?: number; focus?: Vec3 | number }
/** A camera from one look to another, with the breath of a hand. A shake is added. */
export function fly(a: Look, b: Look, from: number, to: number, { way = ((t, a, b) => ss(a, b, t)) as (t: number, a: number, b: number) => number, hand = 1, shake = (_t: number): number => 0 } = {}) {
    const far = (p: Look) => { if (typeof p.focus === 'number') return p.focus; const q = p.focus ?? p.target; return Math.hypot(q[0] - p.eye[0], q[1] - p.eye[1], q[2] - p.eye[2]) }
    const size = far(a) * 0.0016 * hand
    return (t: number): ShaderCamera => {
        const u = way(t, from, to), e = mixv(a.eye, b.eye, u), g = mixv(a.target, b.target, u), k = shake(t), w = size
        return {
            eye: [e[0] + w * Math.sin(t * 1.1), e[1] + w * 0.5 * Math.sin(t * 0.77 + 2), e[2] + w * Math.sin(t * 1.43 + 1)],
            target: [g[0] + w * 0.6 * Math.sin(t * 0.9 + 2) + k * Math.sin(t * 91), g[1], g[2] + w * 0.6 * Math.sin(t * 1.27) + k * Math.sin(t * 83 + 1)],
            lens: mix(a.lens ?? 1800, b.lens ?? a.lens ?? 1800, u), aperture: mix(a.aperture ?? 0.1, b.aperture ?? a.aperture ?? 0.1, u), focus: mix(far(a), far(b), u),
        }
    }
}
/** The shots of a scene, one after the other: each is on the stage until the next one is. Cuts, no fades. */
export function shots(s: Stage, c: SceneClock, list: readonly (readonly [number, () => Node | Node[]])[], last = false) {
    for (const [i, [at, make]] of list.entries()) {
        const go = () => {
            const nodes = [make()].flat(), next = list[i + 1]
            if (i === 0 && c.start >= 1) c.take(nodes)
            else nodes.forEach((n) => s.add(n))
            if (next) s.at(next[0], () => s.remove(...nodes))
            else if (!last) c.keep(nodes)
        }
        if (i === 0) go()
        else s.at(at, go)
    }
}
/** The same camera, with the focus moved. */
export const rack = (camera: (t: number) => ShaderCamera, f: (t: number, focus: number) => number) => (t: number): ShaderCamera => { const c = camera(t); return { ...c, focus: f(t, c.focus as number) } }
/** The start or the end of the first of these phrases that the scene says. */
export function when(c: SceneClock, phrases: readonly string[], edge: 'start' | 'end' = 'start'): number {
    for (const [i, p] of phrases.entries()) { try { return c.cue(p)[edge] } catch (e) { if (i === phrases.length - 1) throw e } }
    return 0
}
