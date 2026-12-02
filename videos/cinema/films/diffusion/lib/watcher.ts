// People at the window, from behind. One meter is 43.5 places of the glass. The window is their light: they have a dark back and a rim of neon.
import { figure3d, hash, mesh3d, part3d, pose3d, rig3d, solid3d, type Figure3DOptions, type ShaderCamera, type Solid3D, type Vec3 } from 'vizmatic/stage'

export const METER = 43.5
const m = (p: Vec3): Vec3 => [p[0] / METER, p[1] / METER, p[2] / METER]
type T<V> = V | ((t: number) => V)
const read = <V,>(v: T<V>, t: number): V => (typeof v === 'function' ? (v as (t: number) => V)(t) : v)
export interface Person {
    /** The middle of the head, in places of the glass. */
    at: T<Vec3>
    /** Where they look: 0 is straight at the glass, and more is to the left. */
    look?: T<number>
    figure?: Figure3DOptions
}
export interface People { camera: (t: number) => ShaderCamera; people: readonly Person[]; /** The light of the street that comes through the glass, and of the beams. */ rose: T<number>; green?: T<number>; aperture?: number; lampAt?: Vec3 }

// Strands that are not in the order of the others: thin, short, at the nape and over the crown.
let strandMesh: ReturnType<typeof mesh3d.tube> | undefined
const strands = () => strandMesh ??= mesh3d.merge(...Array.from({ length: 30 }, (_, i) => {
    const a = (hash(i, 1) - 0.5) * 5.2, low = true, up = -0.15 - 0.55 * hash(i, 3), r = 0.100 + 0.006 * hash(i, 4), c = Math.sqrt(Math.max(0.02, 1 - up * up))
    const p = (k: number): Vec3 => { const b = a + k * (hash(i, 5) - 0.5) * 0.5, l = r * (1 + k * (0.05 + 0.13 * hash(i, 6))), z = up - k * (low ? 0.25 : -0.05) * hash(i, 7); return [Math.sin(b) * c * l * 0.82, -Math.cos(b) * c * l * 0.98, z * l * 1.08] }
    return mesh3d.tube([p(0), p(0.4), p(0.75), p(1)], 0.0004 + 0.0003 * hash(i, 8))
}))
const WARDROBE: Figure3DOptions[] = [
    { wear: 'coat', body: 'woman', hair: 'bun', colors: { top: '#1c2326', shirt: '#33302c' } },
    { wear: 'hoodie', body: 'man', hair: 'short', colors: { top: '#1d2926' } },
    { wear: 'coat', body: 'man', hair: 'side', colors: { top: '#26201e', shirt: '#3a3f3c' } },
    { wear: 'sweater', body: 'woman', hair: 'bob', colors: { top: '#2a2524' } },
]
/** Who is who in the film: the same person comes back in the same clothes. */
export const WHO = { she: WARDROBE[0]!, he: WARDROBE[1]!, old: WARDROBE[2]!, girl: WARDROBE[3]! }
export function watchers({ camera, people, rose, green = 1, aperture = 0.012, lampAt = [0, 0.02, 0.02] }: People): Solid3D {
    const bodies = people.flatMap(({ at, look = 0, figure = WHO.she }, i) => {
        const who = figure3d({
            turn: Math.PI, detail: 1.4, hairColor: '#120d0b', skin: '#5a3a2c', materials: { skin: { color: '#4a2f24', rough: 0.95 }, hair: { color: '#0e0a09', rough: 0.62 }, top: { color: figure.colors?.top ?? '#20282a', rough: 0.96 } },
            pose: (t: number) => ({ base: 'stand', chest: [0.03, 0.012 * Math.sin(t * 0.5 + i), 0.04 * Math.sin(t * 0.23 + i * 2)], head: [0.04 + 0.03 * Math.sin(t * 0.7 + i), 0.04 * Math.sin(t * 0.43 + i * 3), read(look, t) + 0.04 * Math.sin(t * 0.31 + i)] }),
            ...figure, at: (t: number): Vec3 => { const p = m(read(at, t)), sway = 0.006 * Math.sin(t * 0.9 + i * 2); return [p[0] + sway, p[1], p[2] - (figure.body === 'man' ? 1.62 : 1.52)] },
        } as Figure3DOptions)
        const wisps = rig3d([part3d(strands(), { color: '#1a1210', rough: 0.5, shadow: false } as never)], (t: number) => pose3d({ at: who.spot('head', t) as Vec3, turn: [0, 0, read(look, t)] }))
        return figure.hat ? [who] : [who, wisps]
    })
    return solid3d({
        eye: (t: number) => m(camera(t).eye as Vec3), target: (t: number) => m(camera(t).target as Vec3), lens: (t: number) => (camera(t).lens as number) ?? 1680, tone: 'film', sun: null, detail: 1,
        sky: { top: '#12231f', horizon: '#0a0506', ground: '#040303', strength: 0.10 }, samples: { film: 12, draft: 4 }, shutter: 1 / 60, aperture, focus: [lampAt[0], 0, 0] as Vec3,
        lights: (t: number) => [
            { at: lampAt, reach: 2.6, color: '#ff7a72', strength: 0.8 * read(rose, t), size: 0.6 },
            { at: [lampAt[0] - 0.35, 0.35, lampAt[2] + 0.25] as Vec3, reach: 2.4, color: '#ff6fa0', strength: 0.75 * read(rose, t), size: 0.3 },
            { at: [lampAt[0] + 0.9, 0.35, lampAt[2] + 0.1] as Vec3, reach: 2.4, color: '#ff8a5c', strength: 0.55 * read(rose, t), size: 0.3 },
            { at: [0.4, -1.1, 1.5] as Vec3, reach: 3.2, color: '#9fe0c8', strength: 0.30 * read(green, t), size: 0.3 },
        ],
    } as never).add(...bodies)
}
