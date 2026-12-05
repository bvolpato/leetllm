// The lantern as a ball: it goes along the places of a run, and turns as far as it goes.
import type { Pose3D, Vec3 } from 'vizmatic/stage'
import { ground, SX } from './land'
import { CAGE } from './lantern'

export interface Roll { at: (t: number) => Vec3; pose: (t: number) => Pose3D; step: (t: number) => number; speed: (t: number) => Vec3 }
export function roll(run: readonly (readonly number[])[], from: number, dt: number): Roll {
    const P = run.map((r) => [r[0]! * SX, r[1]! * SX] as const), n = P.length
    // A curve through the places, with no corner. The first step leaves slowly.
    const place = (s: number): readonly [number, number] => {
        const q = Math.max(0, Math.min(n - 1.001, s)), i = Math.floor(q), u = q - i, a = P[Math.max(0, i - 1)]!, b = P[i]!, c = P[i + 1]!, d = P[Math.min(n - 1, i + 2)]!
        const h = (k: 0 | 1) => { const m0 = i === 0 ? 0 : (c[k] - a[k]) / 2, m1 = (d[k] - b[k]) / 2, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k] + (u3 - u2) * m1 }
        return [h(0), h(1)]
    }
    const step = (t: number) => Math.max(0, (t - from) / dt), HZ = 240, total = Math.ceil(n * dt * HZ) + 2
    let R = [1, 0, 0, 0, 1, 0, 0, 0, 1]
    const turns: Float32Array = new Float32Array(total * 9)
    let last = place(0)
    for (let k = 0; k < total; k++) {
        const now = place(step(from + k / HZ)), dx = now[0] - last[0], dy = now[1] - last[1], l = Math.hypot(dx, dy)
        if (l > 1e-7) {
            // It turns around the line that lies across its way.
            const a = l / CAGE, x = -dy / l, y = dx / l, c = Math.cos(a), s = Math.sin(a), v = 1 - c
            const Q = [c + x * x * v, x * y * v, y * s, x * y * v, c + y * y * v, -x * s, -y * s, x * s, c]
            const out: number[] = []
            for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out.push(Q[i * 3]! * R[j]! + Q[i * 3 + 1]! * R[j + 3]! + Q[i * 3 + 2]! * R[j + 6]!)
            R = out
        }
        turns.set(R, k * 9)
        last = now
    }
    const at = (t: number): Vec3 => { const [x, y] = place(step(t)); return [x, y, ground(x, y) + CAGE * 1.02] }
    return {
        at, step: (t) => Math.min(n - 1, step(t)),
        pose: (t) => { const k = Math.max(0, Math.min(total - 1, Math.round((t - from) * HZ))) * 9, p = at(t); return [turns[k]!, turns[k + 1]!, turns[k + 2]!, p[0], turns[k + 3]!, turns[k + 4]!, turns[k + 5]!, p[1], turns[k + 6]!, turns[k + 7]!, turns[k + 8]!, p[2]] },
        speed: (t) => { const a = place(step(t - 0.02)), b = place(step(t + 0.02)); return [(b[0] - a[0]) / 0.04, (b[1] - a[1]) / 0.04, 0] },
    }
}
