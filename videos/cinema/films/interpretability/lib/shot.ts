// Where a word is in the film, shots that follow one another, and cameras.
import type { Node, SceneClock, ShaderCamera, Stage, Vec3 } from 'vizmatic/stage'
import timing from '../timing.json'
import { clamp, mix, soft } from './world'

const start: Record<string, number> = {}
{ let t = timing.lead; for (const x of timing.scenes) { start[x.id] = t; t += x.beats.reduce((a, b) => a + b.duration + b.hold, 0) + timing.gap } }
const scene = (id: string) => timing.scenes.find((x) => x.id === id)!
/** The film time of a beat, and of a word in it. */
export const B = (id: string, beat: number) => start[id]! + scene(id).beats.slice(0, beat).reduce((a, b) => a + b.duration + b.hold, 0)
export function W(id: string, beat: number, word: string, nth = 0) {
    const b = scene(id).beats[beat]!, hit = b.words.filter((w) => w.text.toLowerCase().replace(/[^a-z-]/g, '') === word.toLowerCase())[nth]
    if (!hit) throw new Error(`${id} ${beat}: no word ${word} ${nth}`)
    return B(id, beat) + hit.start
}
/** When the picture of a scene starts and ends: a cut, a little before its first word. */
export const FROM = (id: string) => (id === 'card' ? 0 : start[id]! - 0.3)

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
export type Pose = { eye: Vec3; target: Vec3; lens?: number; aperture?: number; focus?: number; roll?: number }
const mixv = (a: Vec3, b: Vec3, u: number): Vec3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]
/** A camera that goes through poses at their times, with a little breath in the hand. unit: how large the breath is, in meters. */
export function fly(poses: readonly (readonly [at: number, pose: Pose])[], unit = 0.003) {
    const far = (p: Pose) => p.focus ?? Math.hypot(p.target[0] - p.eye[0], p.target[1] - p.eye[1], p.target[2] - p.eye[2])
    return (t: number): ShaderCamera & { eye: Vec3; target: Vec3; lens: number; focus: number; aperture: number } => {
        let k = 0
        while (k + 2 < poses.length && t >= poses[k + 1]![0]) k++
        const [a, p] = poses[k]!, [b, q] = poses[Math.min(k + 1, poses.length - 1)]!, u = b > a ? soft(a, b, t) : clamp(t - a)
        const e = mixv(p.eye, q.eye, u), g = mixv(p.target, q.target, u)
        return {
            eye: [e[0] + unit * Math.sin(t * 1.1), e[1] + unit * 0.5 * Math.sin(t * 0.77), e[2] + unit * 0.7 * Math.sin(t * 1.43 + 1)], target: [g[0] + unit * 0.6 * Math.sin(t * 0.9 + 2), g[1], g[2] + unit * 0.6 * Math.sin(t * 1.27)],
            lens: mix(p.lens ?? 1600, q.lens ?? p.lens ?? 1600, u), aperture: mix(p.aperture ?? 0, q.aperture ?? p.aperture ?? 0, u), focus: mix(far(p), far(q), u), roll: mix(p.roll ?? 0, q.roll ?? p.roll ?? 0, u),
        }
    }
}
/** A blow at `at` that dies away. */
export const blow = (t: number, at: number, life = 0.4) => (t < at ? 0 : Math.exp(-(t - at) / life))
/** A swing that starts with a blow. */
export const swung = (t: number, at: number, size: number, rate = 3.1, life = 2.2) => (t < at ? 0 : size * Math.sin((t - at) * rate) * Math.exp(-(t - at) / life))
export const env = (t: number, a: number, b: number, fade = 0.3) => Math.min(soft(a, a + fade, t), 1 - soft(b - fade, b, t))
