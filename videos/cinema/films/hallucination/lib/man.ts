// The man from behind: a coat, a hat whose brim the wind moves, a scarf that streams, and a stick.
import { figure3d, mesh3d, part3d, pose3d, rig3d, type Figure3DOptions, type Part3D, type Vec3 } from 'vizmatic/stage'
import { noise } from '../../../kit'
import { aim, cane } from './cane'

const { lathe, sheet, box, merge } = mesh3d
const FELT = { color: '#2c2824', rough: 0.95 }
/** The crown, with a crease. It is round, and its foot is at z = 0. */
const crown = (() => {
    const m = sheet((u, v): Vec3 => {
        const a = u * Math.PI * 2, t = v, r = t < 0.72 ? 0.094 - 0.012 * t : 0.085 * Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.28) ** 2)) , front = Math.sin(a)
        const dip = t > 0.6 ? 0.026 * Math.exp(-((Math.cos(a) * r / 0.03) ** 2)) * Math.min(1, (t - 0.6) * 4) : 0
        return [Math.cos(a) * r * 0.92, front * r * 1.10, 0.004 + 0.104 * Math.min(1, t / 0.78) + (t > 0.78 ? 0.006 * ((t - 0.78) / 0.22) : 0) - dip + 0.006 * front * t]
    }, 64, 22)
    return m
})()
const band = lathe([[0.0965, 0.004], [0.0972, 0.006], [0.0945, 0.034], [0.093, 0.034]], { sides: 64 })
/** The brim at a phase of its wave: the wind lifts one part of it and then the other. */
const brims = Array.from({ length: 8 }, (_, k) => sheet((u, v): Vec3 => {
    const a = u * Math.PI * 2, w = v, r = 0.092 + 0.082 * w, up = 0.012 * w * w + 0.020 * w * w * Math.max(0, -Math.cos(a * 2)) * 0.6 - 0.018 * w * w * Math.max(0, Math.sin(a))
    return [Math.cos(a) * r * 0.95, Math.sin(a) * r * 1.12, up + 0.009 * w * w * Math.sin(a * 3 + k / 8 * Math.PI * 2) + 0.007 * w * w * Math.sin(a * 2 - k / 8 * Math.PI * 4)]
}, 72, 6))
export const HAT = (windy: (t: number) => number) => rig3d([
    part3d(crown, FELT), part3d(band, { color: '#571f1b', rough: 0.8 }),
    ...brims.map((m, k) => { const p = part3d(m, FELT); p.visible = (t) => (windy(t) < 0.05 ? k === 0 : Math.floor(t * 26) % 8 === k); return p }),
])
/** A strip of cloth that streams from a place: links that follow each other in the wind. */
export function strip(o: { at: (t: number) => Vec3; wide: number; long: number; links: number; color: string; wind: (t: number) => number; way: number; seed: number; hang?: number }): Part3D {
    const link = o.long / o.links, piece = merge(box(o.wide, link * 1.22, 0.006, 0.0025))
    return rig3d(Array.from({ length: o.links }, (_, k) => part3d(piece, { color: o.color, rough: 1 }, (t) => {
        const w = o.wind(t), pos = o.at(t)
        let x = pos[0], y = pos[1], z = pos[2], yaw = o.way, pitch = 0
        for (let j = 0; j <= k; j++) {
            const u = j / o.links, hang = (o.hang ?? 1.45) * (1 - w) + 0.25 * w
            pitch = -hang - 0.15 + w * (0.55 * Math.sin(t * 9 - j * 0.62 + o.seed) * (0.3 + u) + 0.2 * Math.sin(t * 15.7 - j * 0.95))
            yaw = o.way + w * (0.30 * Math.sin(t * 5.1 - j * 0.35 + o.seed * 2) * (0.3 + u) + 0.15 * (noise(t * 2, o.seed) - 0.5))
            const s = j === k ? 0.5 : 1
            x += Math.sin(yaw) * Math.cos(pitch) * link * s; y -= Math.cos(yaw) * Math.cos(pitch) * link * s; z += Math.sin(pitch) * link * s
        }
        return pose3d({ at: [x, y, z], turn: [0, 0, yaw] }, { turn: [-pitch, 0, 0] })
    })))
}
const SCARF = { color: '#42201b', rough: 1, texture: (u: number, v: number) => 0.8 + 0.25 * noise(u * 60, v * 60) + 0.12 * Math.sin(v * 160) }
/** A scarf around the neck, below the head, and the end of it that hangs over the back. Its places are from the middle of the head. */
const WRAP = merge(mesh3d.tube(Array.from({ length: 49 }, (_, k): Vec3 => { const a = k / 48 * Math.PI * 2; return [0.082 * Math.cos(a), 0.088 * Math.sin(a) - 0.012, -0.142 + 0.010 * Math.sin(a * 2 + 1)] }), 0.030, { sides: 16 }), mesh3d.tube(Array.from({ length: 49 }, (_, k): Vec3 => { const a = k / 48 * Math.PI * 2; return [0.090 * Math.cos(a), 0.094 * Math.sin(a) - 0.014, -0.176 + 0.012 * Math.sin(a * 2 + 2.4)] }), 0.027, { sides: 16 }))
const TAIL = sheet((u, v): Vec3 => [0.035 + (u - 0.5) * 0.13 + 0.012 * Math.sin(v * 5), -0.108 - 0.075 * Math.sin(Math.min(1, v * 2.2) * Math.PI / 2) - 0.012 * Math.cos(u * 9) - 0.01 * v, -0.15 - 0.40 * v], 14, 20)
export interface ManOptions { at?: Vec3; turn?: number; windy?: (t: number) => number; more?: Partial<Figure3DOptions>; stick?: boolean | 'walks' | ((t: number) => readonly [Vec3, Vec3]); detail?: number; scarf?: 'calm' | 'wind' | false }
/** He looks to +y with `turn` at pi. His left side is then at -x. */
export function manOf(o: ManOptions): Part3D[] {
    const at = o.at ?? [0, 0, 0], turn = o.turn ?? Math.PI, windy = o.windy ?? (() => 0), c = Math.cos(turn - Math.PI), s = Math.sin(turn - Math.PI)
    const local = (x: number, y: number, z: number): Vec3 => [at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + z]
    const who = figure3d({
        wear: 'coat', hair: 'short' as never, detail: o.detail ?? 1.4, colors: { top: '#443c33', bottom: '#2c2926', shirt: '#d8cdb4', tie: '#3a3531', shoes: '#231d19' },
        ...('walk' in (o.more ?? {}) ? {} : { at, turn }),
        pose: (t) => ({ base: 'stand', chest: [0.012 * Math.sin(t * 1.7), 0.014 * Math.sin(t * 0.9), 0] }),
        ...('walk' in (o.more ?? {}) ? {} : { hands: { left: { at: local(-0.36, 0.04, 0.80), shape: 'rest' }, right: { at: local(0.37, 0.05, 0.82), shape: 'hold' } } as never }),
        ...o.more,
    } as Figure3DOptions)
    const head = (t: number): Vec3 => who.spot('head', t) as Vec3
    const parts: Part3D[] = [who, rig3d([HAT(windy)], (t) => { const h = head(t); return pose3d({ at: [h[0] + 0.012 * s, h[1] - 0.012 * c, h[2] + 0.040], scale: 1.13, turn: [0.07 * Math.sin(t * 3.1) * windy(t) * 0.4 + 0.04, 0.02 * windy(t) * Math.sin(t * 4.3), turn - Math.PI + Math.PI] }) })]
    if (o.scarf !== false) parts.push(rig3d([part3d(WRAP, SCARF)], (t) => { const h = head(t); return pose3d({ at: [h[0], h[1], h[2]], turn: [0, 0, turn - Math.PI] }) }))
    if (o.scarf === 'calm' || o.scarf === undefined) parts.push(rig3d([part3d(TAIL, SCARF)], (t) => { const h = head(t); return pose3d({ at: [h[0], h[1], h[2]], turn: [0.02 * Math.sin(t * 1.3), 0.03 * Math.sin(t * 1.9), turn - Math.PI] }) }))
    if (o.scarf === 'wind') for (const [k, dx] of [[0, 0.05], [1, 0.09]] as const) parts.push(strip({ at: (t) => { const h = head(t); return [h[0] + dx * c, h[1] - 0.135, h[2] - 0.125 - 0.01 * k] }, wide: 0.095, long: 0.66 - 0.14 * k, links: 12, color: '#42201b', wind: windy, way: 0.55 + 0.12 * k, seed: k * 2.1 }))
    if (o.stick === 'walks') parts.push(cane((t) => { const h = who.spot('right hand', t) as Vec3; return aim([h[0] + 0.05 * c, h[1] + 0.22, Math.max(0, h[2] - 0.84)], [h[0] + 0.02 * c, h[1] + 0.02, h[2] + 0.04]) }))
    else if (o.stick) parts.push(typeof o.stick === 'function' ? cane((t) => { const [a, b] = (o.stick as (t: number) => readonly [Vec3, Vec3])(t); return aim(a, b) }) : cane(aim(local(0.43, 0.16, 0), local(0.37, 0.05, 0.9))))
    return parts
}

/** One of the other people of the film: each has a body, clothes, a hat and a bag of their own. They look to -y with no turn. */
export interface Other { body: 'man' | 'woman'; wear: 'coat' | 'vest' | 'shirt' | 'sweater' | 'suit' | 'dress'; hair: 'short' | 'bun' | 'long' | 'ponytail' | 'curly' | 'side'; hat: 'none' | 'flat cap' | 'cap' | 'beanie' | 'fedora'; top: string; bottom: string; build: number; height?: number; age?: number; bag?: boolean }
export const OTHERS: readonly Other[] = [
    { body: 'woman', wear: 'coat', hair: 'bun', hat: 'none', top: '#6b4f3a', bottom: '#3a332c', build: 0, bag: true }, { body: 'man', wear: 'vest', hair: 'short', hat: 'flat cap', top: '#4a4f57', bottom: '#39352f', build: 0.5 },
    { body: 'woman', wear: 'dress', hair: 'long', hat: 'none', top: '#7b5a63', bottom: '#7b5a63', build: -0.4 }, { body: 'man', wear: 'sweater', hair: 'side', hat: 'none', top: '#56604a', bottom: '#4a443c', build: -0.3, age: 68, bag: true },
    { body: 'man', wear: 'shirt', hair: 'curly', hat: 'cap', top: '#8a7a5e', bottom: '#3d4550', build: 0.8 }, { body: 'woman', wear: 'sweater', hair: 'ponytail', hat: 'none', top: '#8c6a4a', bottom: '#4b4038', build: 0.2 },
    { body: 'man', wear: 'suit', hair: 'short', hat: 'fedora', top: '#3f3a36', bottom: '#3f3a36', build: 0 }, { body: 'woman', wear: 'coat', hair: 'short', hat: 'beanie', top: '#5d6a6b', bottom: '#33312e', build: 0.5, bag: true },
    { body: 'man', wear: 'vest', hair: 'side', hat: 'none', top: '#6d4b3c', bottom: '#3a3833', build: -0.6, height: 1.9 },
]
export function otherOf(k: number, o: Partial<Figure3DOptions> & { detail?: number }): Part3D[] {
    const p = OTHERS[k % OTHERS.length]!
    const who = figure3d({ body: p.body, wear: p.wear, hair: p.hair, hat: p.hat, build: p.build, ...(p.height ? { height: p.height } : {}), ...(p.age ? { age: p.age } : {}), colors: { top: p.top, bottom: p.bottom, shirt: '#cfc4ac', hat: '#3a332c', shoes: '#2a221c' }, detail: 0.6, ...o } as Figure3DOptions)
    if (p.bag) who.hold('left', rig3d([part3d(mesh3d.box(0.30, 0.11, 0.20, 0.02), { color: '#4a2f1f', rough: 0.7 }, pose3d({ at: [0, 0, -0.16] })), part3d(mesh3d.tube([[-0.07, 0, -0.06], [-0.06, 0, 0], [0.06, 0, 0], [0.07, 0, -0.06]], 0.008, { sides: 8 }), { color: '#3a2416', rough: 0.7 })]))
    return [who]
}
