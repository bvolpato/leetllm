import type { Node, SceneClock, Stage, Vec3 } from 'vizmatic/stage'

export const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)))
export const soft = (t: number, a: number, b: number) => { const u = lin(t, a, b); return u * u * (3 - 2 * u) }
export const out = (t: number, a: number, b: number, p = 3) => 1 - Math.pow(1 - lin(t, a, b), p)
export const into = (t: number, a: number, b: number, p = 2) => Math.pow(lin(t, a, b), p)
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export const mix3 = (a: Vec3, b: Vec3, u: number): Vec3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]

export interface Pose { eye: Vec3; target: Vec3; lens?: number; focus?: Vec3 }
export type Cam = (t: number) => { eye: Vec3; target: Vec3; lens: number; focus: Vec3; aperture: number }
/** A camera that goes from one pose to another, with a little breath of a hand. */
export function fly(from: Pose, to: Pose, a: number, b: number, o: { way?: (t: number, a: number, b: number) => number; hand?: number; aperture?: number } = {}): Cam {
    const way = o.way ?? soft, w = (o.hand ?? 1) * 0.006
    return (t) => {
        const u = way(t, a, b), e = mix3(from.eye, to.eye, u), g = mix3(from.target, to.target, u), f = mix3(from.focus ?? from.target, to.focus ?? to.target, u)
        return { eye: [e[0] + w * Math.sin(t * 1.1), e[1], e[2] + w * Math.sin(t * 1.43 + 1)], target: [g[0] + w * 0.6 * Math.sin(t * 0.9 + 2), g[1], g[2] + w * 0.6 * Math.sin(t * 1.27)], lens: mix(from.lens ?? 1420, to.lens ?? from.lens ?? 1420, u), focus: f, aperture: o.aperture ?? 0.004 }
    }
}
/** A camera that flies through poses at times, on one smooth line. */
export function path(knots: readonly (readonly [number, Pose])[], o: { hand?: number; aperture?: number } = {}): Cam {
    const K = knots.length, T = (i: number) => knots[Math.max(0, Math.min(K - 1, i))]![0]
    const at = (t: number, pick: (p: Pose) => Vec3): Vec3 => {
        let k = 0
        while (k < K - 2 && t > knots[k + 1]![0]) k++
        const p = (i: number) => pick(knots[Math.max(0, Math.min(K - 1, i))]![1]), t0 = T(k), t1 = T(k + 1), u = lin(t, t0, t1), d = t1 - t0
        return [0, 1, 2].map((c) => {
            const a = p(k)[c]!, b = p(k + 1)[c]!, way = (i: number) => (p(i + 1)[c]! - p(i)[c]!) / (T(i + 1) - T(i)), soft2 = (x: number, y: number) => (x * y <= 0 ? 0 : 2 * x * y / (x + y))
            const m0 = k === 0 ? 0 : soft2(way(k - 1), way(k)) * d, m1 = k + 2 >= K ? 0 : soft2(way(k), way(k + 1)) * d
            return (2 * u ** 3 - 3 * u ** 2 + 1) * a + (u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2) * b + (u ** 3 - u ** 2) * m1
        }) as unknown as Vec3
    }
    const w = (o.hand ?? 1) * 0.006
    return (t) => { const e = at(t, (p) => p.eye), g = at(t, (p) => p.target); return { eye: [e[0] + w * Math.sin(t * 1.1), e[1], e[2] + w * Math.sin(t * 1.43 + 1)], target: g, lens: at(t, (p) => [p.lens ?? 1420, 0, 0])[0], focus: at(t, (p) => p.focus ?? p.target), aperture: o.aperture ?? 0.004 } }
}
/** The shots of a scene, one after the other: each is on the stage until the next one is. The first comes on the cut. */
export function shots(s: Stage, c: SceneClock, list: readonly (readonly [number, () => readonly Node[]])[], last = false) {
    for (const [i, [at, make]] of list.entries()) {
        const put = () => {
            const nodes = [...make()]
            if (i === 0 && c.start >= 1) c.take(nodes); else for (const n of nodes) s.add(n)
            if (i < list.length - 1) s.at(list[i + 1]![0], () => { for (const n of nodes) s.remove(n) }); else if (!last) c.keep(nodes)
        }
        if (i === 0) put(); else s.at(at, put)
    }
}
