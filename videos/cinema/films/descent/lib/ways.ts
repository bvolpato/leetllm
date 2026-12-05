// The ways of the film over the land: prints of a walk along a run, leaps of a run.
import { LEAP, OWN, ROLL, WALK, ZIG } from '../data/runs'
import type { Vec3 } from 'vizmatic/stage'
import { ground, SX } from './land'
import type { Print } from './hiker'

export interface Way { x: number; y: number; s: number }
/** A run as a way in metres, with the length of it up to each place. */
export function wayOf(run: readonly (readonly number[])[]): Way[] {
    const out: Way[] = []
    let s = 0
    for (const [k, r] of run.entries()) {
        const x = r[0]! * SX, y = r[1]! * SX
        if (k > 0) s += Math.hypot(x - out[k - 1]!.x, y - out[k - 1]!.y)
        out.push({ x, y, s })
    }
    return out
}
export function at(way: readonly Way[], s: number): { x: number; y: number; heading: number } {
    let k = 0
    while (k + 2 < way.length && way[k + 1]!.s <= s) k++
    const a = way[k]!, b = way[k + 1]!, u = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1)))
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, heading: Math.atan2(b.y - a.y, b.x - a.x) }
}
/** Prints along a way: the time of each landing, and how far along it is. */
export function steps(way: readonly Way[], times: readonly number[], from: number, stride: number | ((k: number) => number), first: 0 | 1 = 0, wide = 0.1): Print[] {
    let s = from
    return times.map((t, k) => {
        const p = at(way, s), q = at(way, s + 0.4), h = Math.atan2(q.y - p.y, q.x - p.x), side = ((k + first) % 2) as 0 | 1, o = side === 0 ? -1 : 1
        s += typeof stride === 'number' ? stride : stride(k)
        return { x: p.x + Math.sin(h) * wide * o, y: p.y - Math.cos(h) * wide * o, t, side, yaw: h }
    })
}
export const WALK_WAY = wayOf(WALK), ZIG_WAY = wayOf(ZIG), ROLL_WAY = wayOf(ROLL), OWN_WAY = wayOf(OWN), LEAP_WAY = wayOf(LEAP)
export const on = (p: { x: number; y: number }, up = 0, sink = 0): Vec3 => [p.x, p.y, ground(p.x, p.y, sink) + up]
/** Where a stone goes that is let go at a place: down the slope, faster and faster. Places at even times. */
export function tumble(x: number, y: number, seconds: number, dt = 1 / 120, drag = 0.35, g = 5.2): { x: number; y: number; z: number; way: number }[] {
    const out: { x: number; y: number; z: number; way: number }[] = []
    let vx = 0, vy = 0, way = 0
    for (let t = 0; t < seconds; t += dt) {
        const e = 0.12, gx = (ground(x + e, y) - ground(x - e, y)) / (2 * e), gy = (ground(x, y + e) - ground(x, y - e)) / (2 * e)
        vx += (-gx * g - vx * drag) * dt; vy += (-gy * g - vy * drag) * dt
        x += vx * dt; y += vy * dt; way += Math.hypot(vx, vy) * dt
        out.push({ x, y, z: ground(x, y), way })
    }
    return out
}
