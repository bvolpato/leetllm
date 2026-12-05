// What they do: they come along the wall, look, cut one sign, and leave. Each one is the same, at another time.
import type { Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { faceAt } from './pass'
import { STAND, WRIST } from './reach'
import type { Actor } from './road'
import { fingerAt, type Placed } from './text'
import { CYCLE } from './ground'
import { lin, mix3, soft } from './shot'

/** The speed of a walk, in meters in a second. */
export const PACE = 1.36
const EASE = 0.55
/** How far one is from its stop, `tau` seconds before or after it. */
const away = (tau: number, v: number) => (tau <= 0 ? 0 : tau < EASE ? v * tau * tau / (2 * EASE) : v * (tau - EASE / 2))
export interface Visit {
    /** The sign, and when its first and last touch are. Several signs can be cut in one visit. */
    signs: readonly { at: Placed; from: number; to: number }[]
    /** When it stops, and when it goes. */
    stop: number; go: number; pace?: number
    /** The hood turns back to a place along the wall, from one time to another. */
    back?: readonly (readonly [from: number, to: number, around: number, up?: number])[]
    /** It is not there before and after. */
    from?: number; to?: number
}
/** Where the finger is at a time: the place on the wall, and how far it is off it. */
export function tipOf(v: Visit, t: number): { y: number; z: number; off: number } {
    const n = v.signs.length
    let i = 0
    while (i < n - 1 && t > v.signs[i]!.to) i++
    const s = v.signs[i]!, p = i > 0 ? v.signs[i - 1]! : null
    if (p && t < s.from) { const a = fingerAt(p.at, 1), b = fingerAt(s.at, 0), u = soft(t, p.to, s.from); return { y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, off: 0.035 * Math.sin(u * Math.PI) } }
    const f = fingerAt(s.at, lin(t, s.from, s.to)), o = t < v.signs[0]!.from ? 0.03 * (1 - soft(t, v.signs[0]!.from - 0.3, v.signs[0]!.from)) : t > v.signs[n - 1]!.to ? 0.05 * soft(t, v.signs[n - 1]!.to, v.signs[n - 1]!.to + 0.35) : 0.022 * f.up
    return { y: f.y, z: f.z, off: o }
}
export function visitor(v: Visit, t: number): Actor {
    const last = v.signs[v.signs.length - 1]!, first = v.signs[0]!, mid = (first.at.x + last.at.x + last.at.wide) / 2, pace = v.pace ?? PACE
    // While it writes a long word, it goes along with its finger.
    const tip = tipOf(v, t), ys = STAND.along + (last.at.x - first.at.x > 0.5 ? tip.y : mid), y = t < v.stop ? STAND.along + (last.at.x - first.at.x > 0.5 ? first.at.x : mid) - away(v.stop - t, pace) : t > v.go ? ys + away(t - v.go, pace) : ys
    const move = t < v.stop ? lin(v.stop - t, 0, EASE) : t > v.go ? lin(t - v.go, 0, EASE) : 0, x = faceAt(tip.y, 1.4) + STAND.off
    const turn = soft(t, v.stop - 0.55, v.stop + 0.1) * (1 - soft(t, v.go - 0.12, v.go + 0.55)), reach = soft(t, Math.max(v.stop - 0.25, first.from - 0.75), first.from - 0.22) * (1 - soft(t, last.to + 0.12, last.to + 0.62))
    // It reads: the hood looks at the wall as it walks along it. At the end it looks where it goes.
    let around = 0.55 * soft(t, v.stop - 3.2, v.stop - 2.4) * (1 - soft(t, v.stop - 0.5, v.stop)) + 0.22 * turn, up = -0.10 * turn
    for (const [a, b, w, u] of v.back ?? []) { const k = soft(t, a, a + 0.32) * (1 - soft(t, b, b + 0.28)); around += w * k; up += (u ?? 0) * k }
    const angle = (Math.PI / 2) * turn + 0.004 * Math.sin(t * 1.7), bx = x + 0.02 * move
    // The hand comes up from where it hangs at the side.
    const cy = ((y / CYCLE) % 1 + 1) % 1, sway = Math.sin(cy * Math.PI * 2) * move, r: Vec3 = [-0.258, 0.05 - 0.20 * sway, 0.865], c = Math.cos(angle), n = Math.sin(angle)
    const rest: Vec3 = [bx + r[0] * c - r[1] * n - WRIST[0], y + r[0] * n + r[1] * c - WRIST[1], r[2] - WRIST[2]], goal: Vec3 = [faceAt(tip.y, tip.z) - 0.026 + tip.off, tip.y, tip.z]
    return { x: bx, y, angle, gait: move, reach, head: [around, up], show: t > (v.from ?? -1e9) && t < (v.to ?? 1e9) ? 1 : 0, tip: mix3(rest, goal, reach) }
}
/** The same one with its arm on the way: k is 0 for a hand that hangs, and 1 for one at the wall. */
export function rested(a: Actor, k: number): Actor {
    const r: Vec3 = [-0.258, 0.05, 0.865], c = Math.cos(a.angle), n = Math.sin(a.angle), rest: Vec3 = [a.x + r[0] * c - r[1] * n - WRIST[0], a.y + r[0] * n + r[1] * c - WRIST[1], r[2] - WRIST[2]]
    return { ...a, reach: k, tip: mix3(rest, a.tip, k) }
}
/** How many signs are cut at a time, with the part of the one that is being cut. */
export function cutBy(visits: readonly Visit[], before = 0) {
    const all = visits.flatMap((v) => v.signs).sort((a, b) => a.at.order - b.at.order)
    return (t: number) => { let n = before; for (const s of all) { if (t >= s.to) n = Math.max(n, s.at.order + 1); else if (t > s.from) n = Math.max(n, s.at.order + lin(t, s.from, s.to)) } return n }
}
/** Crumbs that fall from the fingers while they cut. */
export function crumbs(visits: readonly Visit[], each = 46) {
    const born = visits.flatMap((v, k) => v.signs.flatMap((s, j) => Array.from({ length: Math.min(90, Math.round(each * Math.max(0.5, s.to - s.from))) }, (_, i) => { const h = (n: number) => hash(i * 3.17 + j * 41 + k * 97 + n * 13.1), b = s.from + (s.to - s.from) * h(0); return { b, v, q: null as ReturnType<typeof tipOf> | null, vx: 0.10 + 0.35 * h(1), vy: (h(2) - 0.5) * 0.30, vz: 0.25 * (h(3) - 0.35) } }))).sort((a, b) => a.b - b.b)
    const G = 9.8
    return (t: number) => {
        const at: Vec3[] = [], size: number[] = []
        for (const p of born) {
            const a = t - p.b
            if (a < 0) break
            if (a > 1.1) continue
            const q = p.q ??= tipOf(p.v, p.b), drag = 1 - Math.exp(-a * 3), x = faceAt(q.y, q.z) + 0.02 + p.vx * drag / 3, z = q.z + p.vz * a - G * 0.36 * a * a
            if (z < 0.12) continue
            at.push([Math.max(x, faceAt(q.y, Math.max(0.1, z)) + 0.012), q.y + p.vy * drag / 3, z]); size.push(1)
            if (at.length >= 240) break
        }
        return { at, size }
    }
}

/** The time of the frame that a moment of the shutter is in, at 30 frames a second. */
export const frameOf = (t: number) => Math.round(t * 30) / 30
// ── Time lapse ──────────────────────────────────────────────────────────────
/** Each sign is cut by another one who stands there for a moment: when each sign is done. */
export interface Lapse { signs: readonly Placed[]; times: readonly number[]; from: number }
/** Times for signs, as even as a drum, between two times, or by a function of the share. */
export const beatsOf = (count: number, from: number, to: number, way: (u: number) => number = (u) => u) => Array.from({ length: count }, (_, i) => from + (to - from) * way((i + 1) / count))
const indexAt = (l: Lapse, t: number) => { let lo = 0, hi = l.times.length; while (lo < hi) { const m = (lo + hi) >> 1; if (l.times[m]! <= t) lo = m + 1; else hi = m } return lo }
/** Who stands at the wall: the one of the sign that is being cut. `lag` is how many frames one stays, so that the eye can see it. */
export function lapser(l: Lapse, t: number, o: { stay?: number; to?: number; head?: (t: number, i: number) => [number, number]; after?: number } = {}): Actor {
    // One goes and the next one stands there between two frames, and never while the shutter is open.
    const stay = o.stay ?? 0.1, tf = frameOf(t), tt = l.times.length > 1 && (l.times[l.times.length - 1]! - l.from) / l.times.length < stay ? Math.floor(tf / stay + 1e-4) * stay : tf, i = Math.min(l.signs.length - 1, indexAt(l, tt)), s = l.signs[i]!, a = i > 0 ? l.times[i - 1]! : l.from, u = lin(t, a, l.times[i]!), f = fingerAt(s, tt === tf ? u : 0.7)
    const h = (n: number) => hash(i * 3.7 + n * 11.3) - 0.5, y = s.x + s.wide / 2 + STAND.along + 0.03 * h(1), up = t > l.times[l.times.length - 1]! + 0.05 ? 0.04 : 0.012 * f.up
    return { x: faceAt(f.y, 1.4) + STAND.off + 0.02 * h(2), y, angle: Math.PI / 2 + 0.05 * h(3), gait: 0, reach: 1, head: o.head?.(t, i) ?? [0.22 + 0.08 * h(4), -0.10 + 0.04 * h(5)], show: tf >= l.from - 0.02 && tf <= (o.to ?? 1e9) ? 1 : 0, tip: [faceAt(f.y, f.z) - 0.026 + up, f.y, f.z] }
}
export const lapsed = (l: Lapse, before = l.signs[0]!.order) => (t: number) => { const i = indexAt(l, t); if (i >= l.signs.length) return l.signs[l.signs.length - 1]!.order + 1; const a = i > 0 ? l.times[i - 1]! : l.from; return t < l.from ? before : l.signs[i]!.order + lin(t, a, l.times[i]!) }
/** The same as visits, for the crumbs. */
export const asVisits = (l: Lapse): Visit[] => l.signs.map((at, i) => ({ signs: [{ at, from: i > 0 ? Math.max(l.times[i - 1]!, l.times[i]! - 0.6) : l.from, to: l.times[i]! }], stop: 0, go: 0 }))
