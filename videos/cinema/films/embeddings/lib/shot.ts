// What every shot of the sea shares: the textures, the uniforms, and the one picture.
import { shader, type Node, type Vec3 } from 'vizmatic/stage'
import { feetAt, fleetAt, nameTable, page, ropesAt, type Boat, type Rope } from './fleet'
import { planesAt, type Planing } from './plane'
import { FLEETSCAPE } from './shore'
import { CLOUD, LACE, STORM, tilesAt, WIND } from './world'
import type { Sea } from './ocean'

export interface Eye { eye: Vec3; target: Vec3; lens?: number; focus?: number | Vec3; aperture?: number; roll?: number }
export interface ShotOptions {
    name: string
    boats: readonly Boat[]
    ropes?: readonly Rope[]
    /** Where the sand is: x, y, how wide, and how high its top is over the still water. A second coast may follow. */
    shoal?: readonly [number, number, number, number]
    shoal2?: readonly [number, number, number, number]
    /** How much each coast is drawn out east and west. 0.72 is a round one; less is a long bank. */
    stretch?: readonly [number, number]
    /** Planes at work on the boards. */
    planes?: readonly Planing[]
    camera: (t: number) => Eye
    sea?: Sea
    /** The time of the sea at the start of the shot, and how fast it runs. */
    from?: number
    speed?: number
    samples?: number
    foam?: number
    exposure?: number
    /** How thick a rope is, in meters. */
    rope?: number
    /** 0 is the storm of the first frame, 1 is a clear day with a low hard sun. */
    clear?: number
}
/** One shot of the fleet in the sea. */
export function shot(o: ShotOptions): Node {
    const of = o.sea ?? STORM, from = o.from ?? 0, speed = o.speed ?? 1, ropes = o.ropes ?? []
    return shader({
        name: o.name, samples: o.samples ?? 16,
        camera: (t) => { const c = o.camera(t); return { lens: 2000, aperture: 0, ...c } },
        textures: {
            ...tilesAt(of, from, speed), cloud: CLOUD, lace: LACE,
            NAMES: page(nameTable(o.boats)),
            FLEET: fleetAt(of, o.boats, from, speed, nameTable(o.boats)),
            FEET: feetAt(of, o.boats, from, speed),
            ROPES: (t: number) => ropesAt(ropes.length > 0 ? ropes : DUMMY)(t),
            PLANES: (t: number) => planesAt(o.planes ?? NOPLANE)(t),
        },
        uniforms: { WIND, FOAM: o.foam ?? 1, SHOAL: o.shoal ?? [0, 0, 0, 0], SHOAL2: o.shoal2 ?? [0, 0, 0, 0], STRETCH: o.stretch ?? [0.72, 0.72], ROPER: o.rope ?? 0.034, CLEAR: o.clear ?? 0 },
        exposure: o.exposure ?? 1.1, shutter: 1 / 60, grain: 0.05, vignette: 0.22, tone: 'film',
        glsl: `const int FLEETN = ${o.boats.length}, ROPESN = ${ropes.length}, PLANESN = ${(o.planes ?? []).length}; ${FLEETSCAPE} vec3 light(Ray ray) { return fleetscape(ray); }`,
    })
}
const NOPLANE: Planing[] = [{ board: 0, along: () => 0, show: () => 0 }]
const DUMMY: Rope[] = [{ from: () => [0, 0, -99], toward: () => [1, 0], tight: () => 1 }]

/** A value through keys, smooth in each part. */
export const keys = (k: readonly (readonly [number, number])[]) => (t: number): number => {
    if (t <= k[0]![0]) return k[0]![1]
    for (let i = 1; i < k.length; i++) {
        if (t < k[i]![0]) {
            const u = (t - k[i - 1]![0]) / (k[i]![0] - k[i - 1]![0]), e = u * u * (3 - 2 * u)
            return k[i - 1]![1] + (k[i]![1] - k[i - 1]![1]) * e
        }
    }
    return k[k.length - 1]![1]
}
export const keys3 = (k: readonly (readonly [number, Vec3])[]) => {
    const f = [0, 1, 2].map((m) => keys(k.map(([t, v]) => [t, v[m]!] as const)))
    return (t: number): Vec3 => [f[0]!(t), f[1]!(t), f[2]!(t)]
}
/** A straight walk from a to b between two times, with an ease at both ends. */
export const walk = (a: readonly [number, number], b: readonly [number, number], t0: number, t1: number) => (t: number): [number, number] => {
    const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), e = u * u * (3 - 2 * u)
    return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]
}
/** A line through points with no stop at any of them. */
export function glide(k: readonly (readonly [number, number])[]) {
    const n = k.length, d = k.slice(1).map((p, i) => (p[1] - k[i]![1]) / (p[0] - k[i]![0])), m = k.map((_, i) => (i === 0 ? d[0]! : i === n - 1 ? d[n - 2]! : d[i - 1]! * d[i]! <= 0 ? 0 : 2 / (1 / d[i - 1]! + 1 / d[i]!)))
    return (t: number) => {
        if (t <= k[0]![0]) return k[0]![1]
        if (t >= k[n - 1]![0]) return k[n - 1]![1]
        const i = k.findIndex((p) => p[0] > t) - 1, h = k[i + 1]![0] - k[i]![0], u = (t - k[i]![0]) / h
        return k[i]![1] * (1 + 2 * u) * (1 - u) ** 2 + k[i + 1]![1] * u * u * (3 - 2 * u) + h * u * (1 - u) * (m[i]! * (1 - u) - m[i + 1]! * u)
    }
}
