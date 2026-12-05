// The throws from data/throws.json, turned and moved so that the last word lies upright at a place on the glass.
import data from '../data/throws.json'
import { UPRIGHT } from './die'
import { qaxis, qmul, rows, slerp, turn, type Q, type V } from './math'

export interface Flight { at: (u: number) => V; q: (u: number) => Q; rest: number; hits: { t: number; v: number }[]; face: number }
const RATE = data.rate
export function flight(name: keyof typeof data.throws, to: { x: number; y: number; tilt?: number; size?: number }): Flight {
    const run = data.throws[name], f = run.frames, end = f[f.length - 1]!, q1 = [end[3], end[4], end[5], end[6]] as Q, k = to.size ?? 1
    const { ex, ey, n, x, y, h } = UPRIGHT(run.face)
    // Turn it around the vertical until the word stands up. From below, up is y.
    const up = turn(q1, ey), yaw = qaxis([0, 0, 1], Math.PI / 2 - Math.atan2(up[1], up[0]) + (to.tilt ?? 0)), qe = qmul(yaw, q1)
    const mid = turn(qe, [0, 1, 2].map((c) => ex[c]! * x + ey[c]! * y + n[c]! * h) as V), e = turn(yaw, [end[0]!, end[1]!, 0])
    const dx = to.x - mid[0] * k - e[0] * k, dy = to.y - mid[1] * k - e[1] * k
    const frame = (u: number) => { const p = Math.max(0, Math.min(f.length - 1.001, u * RATE)), i = Math.floor(p); return [f[i]!, f[i + 1]!, p - i] as const }
    return {
        rest: run.rest, hits: run.hits, face: run.face,
        at: (u) => { const [a, b, t] = frame(u), p = turn(yaw, [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t, a[2]! + (b[2]! - a[2]!) * t]); return [p[0] * k + dx, p[1] * k + dy, p[2] * k] },
        q: (u) => { const [a, b, t] = frame(u); return qmul(yaw, slerp([a[3], a[4], a[5], a[6]] as Q, [b[3], b[4], b[5], b[6]] as Q, t)) },
    }
}
/** A smooth way through pairs of film time and time of the throw, that never goes back. */
export function ramp(keys: readonly (readonly [number, number])[]): (t: number) => number {
    const n = keys.length, d = keys.slice(1).map((k, i) => (k[1] - keys[i]![1]) / (k[0] - keys[i]![0])), m = keys.map((_, i) => i === 0 ? d[0]! : i === n - 1 ? d[n - 2]! : d[i - 1]! * d[i]! <= 0 ? 0 : 2 * d[i - 1]! * d[i]! / (d[i - 1]! + d[i]!))
    return (t) => {
        if (t <= keys[0]![0]) return keys[0]![1] + (t - keys[0]![0]) * m[0]!
        if (t >= keys[n - 1]![0]) return keys[n - 1]![1] + (t - keys[n - 1]![0]) * m[n - 1]!
        let i = 0
        while (t > keys[i + 1]![0]) i++
        const a = keys[i]!, b = keys[i + 1]!, w = b[0] - a[0], u = (t - a[0]) / w, u2 = u * u, u3 = u2 * u
        return a[1] * (2 * u3 - 3 * u2 + 1) + m[i]! * w * (u3 - 2 * u2 + u) + b[1] * (3 * u2 - 2 * u3) + m[i + 1]! * w * (u3 - u2)
    }
}
/** The film time at which a ramp has a value. */
export function when(f: (t: number) => number, value: number, from: number, to: number): number {
    let a = from, b = to
    for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (f(m) < value) a = m; else b = m }
    return (a + b) / 2
}
export { rows }
