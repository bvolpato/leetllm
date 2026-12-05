// Shots: what a moment of the film is made of, and the parts that all shots share.
import type { SceneClock, Stage, Vec3 } from 'vizmatic/stage'
import { clamp, hash, lerp, smoothstep } from '../../../kit'
import { hiker, night, rocks } from './cast'
import { LAMP, nightNode, project, viewOf, type Air, type Blade, type Camera3, type Frame3, type Solid } from './night'
import type { Act, Print } from './hiker'

export interface Shot { from: number; frame: (t: number) => Frame3 }
/** The picture of a scene: hard cuts from shot to shot. It takes over from the scene before it and goes on to the next one with a cut. */
export function play(s: Stage, c: SceneClock, shots: readonly Shot[], o: { first?: boolean; last?: boolean } = {}): void {
    const node = nightNode(night, (t) => { let k = 0; while (k + 1 < shots.length && shots[k + 1]!.from <= t) k++; return shots[k]!.frame(t) })
    s.add(node)
    if (!o.first) c.take([node])
    if (!o.last) c.keep([node])
}

export const ease = (u: number) => smoothstep(clamp(u))
/** 0 before a, 1 after b. */
export const ramp = (t: number, a: number, b: number) => smoothstep(clamp((t - a) / (b - a)))
export const v3 = (a: Vec3, b: Vec3, u: number): Vec3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]
export const plus = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
/** A small, slow unrest, as of a camera in a hand. */
export const hand = (t: number, size: number, seed = 0): Vec3 => [Math.sin(t * 0.9 + seed) * size + Math.sin(t * 2.3 + seed * 3) * size * 0.35, Math.cos(t * 0.77 + seed * 2) * size + Math.sin(t * 1.9 + seed) * size * 0.3, Math.sin(t * 1.13 + seed * 5) * size * 0.7]
/** A way through points with no corner: each is a time and a place. */
export function track(keys: readonly (readonly [number, Vec3])[]): (t: number) => Vec3 {
    return (t) => {
        if (t <= keys[0]![0]) return keys[0]![1]
        if (t >= keys[keys.length - 1]![0]) return keys[keys.length - 1]![1]
        let i = 0
        while (i + 2 < keys.length && keys[i + 1]![0] <= t) i++
        const a = keys[Math.max(0, i - 1)]!, b = keys[i]!, c = keys[i + 1]!, d = keys[Math.min(keys.length - 1, i + 2)]!, w = c[0] - b[0], u = (t - b[0]) / w, u2 = u * u, u3 = u2 * u
        return [0, 1, 2].map((k) => { const p = (q: readonly [number, Vec3]) => q[1][k]!, m0 = i === 0 ? 0 : (p(c) - p(a)) / (c[0] - a[0]) * w, m1 = i + 2 >= keys.length ? 0 : (p(d) - p(b)) / (d[0] - b[0]) * w; return (2 * u3 - 3 * u2 + 1) * p(b) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p(c) + (u3 - u2) * m1 }) as unknown as Vec3
    }
}

/** Flakes and dust in the air, which hang in the world around the eye. Those near the lamp are warm. */
export function flakes(t: number, cam: Camera3, lamp: Vec3 | null, count = 160, o: { wind?: Vec3; power?: number; size?: number; reach?: number; moon?: number; seed?: number } = {}): number[] {
    const out: number[] = [], box = o.reach ?? 9, wind = o.wind ?? [0.5, 0.25, -0.35], power = o.power ?? 1, F = viewOf(cam).forward, mid: Vec3 = [cam.eye[0] + F[0] * box * 0.45, cam.eye[1] + F[1] * box * 0.45, cam.eye[2] + F[2] * box * 0.45]
    for (let k = 0; k < count; k++) {
        const n = k + (o.seed ?? 0) * 1000, v = 0.6 + hash(n + 3) * 0.8
        const at = (c: 0 | 1 | 2) => { const x = hash(n * 3.3 + c * 17.7) * box + t * wind[c] * v + Math.sin(t * (0.6 + hash(n)) + n) * 0.1, low = mid[c] - box / 2, q = x - low; return low + (((q % box) + box) % box) }
        const x = at(0), y = at(1), z = at(2), d = Math.hypot(x - cam.eye[0], y - cam.eye[1], z - cam.eye[2])
        if (d < 0.5) continue
        const l = lamp ? 1 / (0.35 + ((x - lamp[0]) ** 2 + (y - lamp[1]) ** 2 + (z - lamp[2]) ** 2)) : 0, p = power * (0.35 + hash(n + 9)), edge = clamp((d - 0.5) / 0.8), m = (o.moon ?? 0.05) * p * edge, w = l * p * 1.5 * edge
        if (m + w < 0.008) continue
        out.push(x, y, z, 0.0045 * (o.size ?? 1) * (0.6 + hash(n + 5)), w * LAMP[0] + m * 0.6, w * LAMP[1] + m * 0.75, w * LAMP[2] + m, 0.95)
    }
    return out
}
/** The flame: a small hot point with air around it. */
export const flame = (at: Vec3, t: number, power = 1): number[] => { const k = power * (1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3)); return [...at, 0.03, 26 * k, 15 * k, 5.5 * k, 2, ...at, 0.26, 0.34 * k, 0.16 * k, 0.05 * k, 3] }
/** Boot prints up to a time, with their heading. */
export function printsOf(list: readonly Print[], t: number, deep = 0.05): number[] {
    return list.flatMap((p, k) => {
        if (p.t > t) return []
        const a = list[Math.max(0, k - 2)]!, b = list[Math.min(list.length - 1, k + 2)]!, h = p.yaw ?? Math.atan2(b.y - a.y, b.x - a.x)
        return [p.x + Math.cos(h) * 0.055, p.y + Math.sin(h) * 0.055, Math.cos(h), Math.sin(h), 0.155, deep]
    })
}
export interface Person {
    act: (t: number) => Act
    camera: (t: number, a: Act, lamp: Vec3) => Camera3
    air: Air | ((t: number) => Air)
    power?: number | ((t: number) => number)
    prints?: readonly Print[]
    /** Other marks in the snow, in the form of prints. */
    groove?: (t: number) => number[]
    blades?: (t: number, a: Act, lamp: Vec3) => Blade[]
    contours?: (t: number) => Frame3['contours']
    blur?: (t: number, a: Act, cam: Camera3, lamp: Vec3) => { at: number; amount: number }
    stones?: (t: number) => Solid[]
    flakes?: number
    flakeMoon?: number
    rocks?: number
    more?: (t: number, a: Act, lamp: Vec3, cam: Camera3) => number[]
    sink?: (t: number) => number
    /** The lantern is not in the hand: where its flame is. */
    free?: (t: number) => Vec3 | null
    over?: Partial<Frame3>
}
/** A moment with the hiker in it. */
export function person(o: Person): (t: number) => Frame3 {
    return (t) => {
        const a = o.act(t), h = hiker().solids(a, (dt) => o.act(t + dt)), free = o.free?.(t) ?? null, lamp = free ?? h.lamp, dark = a.empty && !free
        const cam = o.camera(t, a, lamp), power = typeof o.power === 'function' ? o.power(t) : o.power ?? 2.1, air = typeof o.air === 'function' ? o.air(t) : o.air
        const flick = 1 + 0.035 * Math.sin(t * 9.1) + 0.025 * Math.sin(t * 15.7 + 1)
        return {
            camera: cam, air, lamp: dark ? null : { at: lamp, power: power * flick }, focus: { at: [a.at[0], a.at[1], a.at[2] + 0.9], reach: 2.6 },
            solids: [...h.solids, ...rocks().around(a.at[0], a.at[1], o.rocks ?? 20, lamp, air.sink), ...(o.stones?.(t) ?? [])],
            prints: o.prints ? { list: [...printsOf(o.prints, t), ...(o.groove?.(t) ?? [])], at: [a.at[0], a.at[1]] } : null,
            blades: o.blades?.(t, a, lamp) ?? [],
            glows: [...(dark || power <= 0.02 ? [] : flame(lamp, t, Math.min(1, power / 2))), ...flakes(t, cam, dark ? null : lamp, o.flakes ?? 150, { moon: o.flakeMoon ?? 0.04 }), ...(o.more?.(t, a, lamp, cam) ?? [])],
            contours: o.contours?.(t) ?? null,
            blur: o.blur?.(t, a, cam, lamp) ?? null,
            ...o.over,
        }
    }
}
/** How far a place is in front of the eye. */
export const depthOf = (cam: Camera3, p: Vec3): number => project(cam, p)?.depth ?? 10
