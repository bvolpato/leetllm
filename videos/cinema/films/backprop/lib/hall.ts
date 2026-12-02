// The ropewalk: 346 m of brick, oak and brass on a winter morning. x across, y from the door (0) to the gongs (346), z up.
// The shed and the air are GLSL (shell.ts). The machine, the posts, the people and the gongs are solids. A macro is GLSL (bench.ts).
import { group, instances3d, mesh3d, part3d, pose3d, solid3d, type Node, type Part3D, type Solid3D, type Solid3DOptions, type Vec3 } from 'vizmatic/stage'
import { hash, noise } from '../../../kit'
import { bench, type BenchOptions } from './bench'
import { burst, type Spark } from './burst'
import type { Hit } from './gong'
import { shafts, shell } from './shell'
import { wallLayer } from './wall'
import beads from '../data/beads.json'

export const LENGTH = 346, WIN = LENGTH / 120, BAY = LENGTH / 12, HALF = 4.5, ROOF = 4.5
export const AXLE = WIN / 2, IN = 1.15, OUT = 4.0, EACH = 42, TIERS = [0.5, 0.95] as const
export type Moving<T> = T | ((t: number) => T)
export const read = <T>(v: Moving<T>, t: number) => (typeof v === 'function' ? (v as (t: number) => T)(t) : v)

const { box, ball, merge } = mesh3d
export const M = {
    oak: { color: '#382d24', rough: 0.85 }, steel: { color: '#b89a62', metal: 1, rough: 0.34 }, brass: { color: '#c99a4a', metal: 1, rough: 0.15 },
    iron: { color: '#17181a', metal: 0.6, rough: 0.55 }, cord: { color: '#9c8f78', rough: 0.95 }, bronze: { color: '#a9743f', metal: 1, rough: 0.34 },
}
/** Oak with grain, checks and edges that hands have worn pale. `v` goes along the plank. */
export const grain = (long: number, wide = 1) => (u: number, v: number): readonly [number, number, number] => {
    const x = u * wide, y = v * long, n = noise(x * 9 + 3, y * 1.4), m = noise(x * 46 + n * 5, y * 2.2), dark = noise(x * 20 + 9, y * 0.7) < 0.2 ? 0.35 : 0, oil = noise(x * 3 + 5, y * 0.9) > 0.66 ? 0.22 : 0
    const k = 0.62 + 0.34 * n + 0.22 * m - dark - oil, e = Math.max(0, 1 - Math.min(u, 1 - u) * 14) * 0.18
    return [k + e, k + e * 0.95, k * 0.97 + e * 0.85]
}
/** Brass that hands and winters have marked: no two rods are alike. */
const TARNISH = ['#7d6236', '#94753f', '#a98749', '#b7965a', '#8a6a3a', '#c3a56c', '#6b5430', '#a07d42'], SHINE = ['#c99a4a', '#b98638', '#d9b068', '#a8772f', '#cfa254', '#bd8f45']
const LOW = ['#241b10', '#2c2213', '#332817', '#3a2e1b', '#291f12', '#403420', '#1e170d', '#302514'], LOWSHINE = ['#5e441d', '#553c17', '#6b5027', '#4c3411', '#644a21', '#573f19']
const places = beads.sample.place as number[], leans = (beads.lean as number[][]).map((row) => row.filter((v) => Math.abs(v) < 3))
/** The lean of the rods of one axle for a question: real values of the last row. */
export const leanOf = (axle: number, q = 1) => Math.atan(leans[q]![(axle * 37 + 11) % leans[q]!.length]! * 0.9)
export const placeOf = (k: number) => Math.max(-0.8, Math.min(0.8, places[(k * 7 + 3) % places.length]!)) * 0.5

/** What a bead mirrors of its own rod: a bright line that climbs on its front and its back, dark at both sides. */
const RODLINE = (u: number, v: number): readonly [number, number, number] => {
    const d = Math.min(Math.abs(u - 0.25), Math.abs(u - 0.75)), w = 0.062 * Math.max(0, 1 - v / 0.72), k = w <= 0.002 ? 0 : Math.max(0, 1 - d / w)
    return k <= 0 ? [1, 1, 1] : k < 0.35 ? [0.3, 0.24, 0.18] : [1.25, 1.15, 0.95]
}
const LAMPS = [0.6, 3.6, 8.5, 17]
export interface HallOptions extends Partial<Solid3DOptions> {
    eye: Solid3DOptions['eye']; target: Solid3DOptions['target']
    /** The part of the hall whose machine is there. */
    from?: number; to?: number
    /** How much an axle leans, at a time. Axles of the low tier have 1000 more. */
    lean?: (axle: number, side: number, t: number) => number
    /** The ember of the cord k at the place y, at a time: 0 to 1. */
    ember?: (y: number, k: number, side: number, t: number) => number
    /** Where the red light of the cords lies on the floor: from a place on y to the gongs, and how strong. */
    red?: (t: number) => readonly [number, number]
    /** The flash of a bead: 0 or more. */
    flash?: (bead: number, y: number, t: number) => number
    /** How large a glint is. */
    glint?: number
    /** The beads keep their form when they flash: a hot core, warm brass, and the light of the lens around them. It also lights the hall. */
    wave?: Wave | readonly Wave[]
    sunFrom?: Moving<Vec3>; sunPower?: Moving<number>; extra?: Part3D[]; macro?: BenchOptions
    /** The gongs on the far wall. */
    gongs?: { hits?: readonly Hit[]; rest?: number }
    /** What is in front of the macro: a hand. */
    over?: Part3D[]; haze?: Moving<number>; dust?: (t: number) => number
    /** Only what is within `near` metres of `centre` (a place on y) is drawn, for a camera that flies. */
    near?: number; centre?: (t: number) => number
    /** With no machine: a place for a macro. */
    bare?: boolean
}
/** A front of light that runs from a place on y: when it starts, how long it needs for the hall, its direction, and its power on the hall, in the lens and in the flares. */
/** `near` is the place on y where the rows that the camera sees begin, and `look` is the direction of the camera there. Without them, the front starts there and runs away. */
export interface Wave { at: number; from: number; long: number; sign?: number; power?: number; lens?: number; flare?: number; near?: number; look?: number }
/** How bright the front is at a place on y. */
export const waveAt = (w: Wave, y: number, t: number) => { const d = (w.from - y) * (w.sign ?? 1); if (d < -1.5) return 0; const a = t - w.at - w.long * Math.pow(Math.max(0, d) / 340, 0.8); return a < 0 ? 0 : 0.6 * Math.exp(-a / 0.22) + 0.4 * Math.exp(-a / 0.9) }
export type Hall = Node & { solids: Solid3D }
export function hall(o: HallOptions): Hall {
    const from = o.from ?? 0, to = o.to ?? LENGTH, mid = (from + to) / 2, long = to - from
    const n0 = Math.floor(from / WIN), n1 = Math.ceil(to / WIN), N = n1 - n0
    const waves: readonly Wave[] = o.wave === undefined ? [] : 'long' in o.wave ? [o.wave] : o.wave, first = waves[0], lit = (y: number, t: number) => waves.reduce((a, w) => a + (w.power ?? 1) * waveAt(w, y, t), 0)
    const rowAt = (w: Wave, d: number) => (w.near ?? w.from) + (w.look ?? -(w.sign ?? 1)) * d
    const sunFrom0: Moving<Vec3> = o.sunFrom ?? ([-0.8, -0.5, 0.27] as Vec3)
    const beads_: ((t: number, out: [Vec3, number][]) => void)[] = []
    const parts: Part3D[] = [], ghost = { color: '#ffffff', catcher: 0 as const, rough: 1 }, side = (i: number) => (i % 2 ? 1 : -1)
    const eye = (t: number) => read(o.eye, t), target = (t: number) => read(o.target, t), lens = (t: number) => read(o.lens ?? 1500, t)
    // The walls throw shadows here, and are drawn in GLSL.
    parts.push(
        instances3d(box(0.5, WIN - 1.75, ROOF), ghost, N, (i) => ({ at: [-HALF - 0.3, (n0 + i) * WIN, ROOF / 2] })),
        part3d(merge([box(0.5, long + 20, 1.35), pose3d({ at: [-HALF - 0.3, mid, 0.675] })], [box(0.5, long + 20, ROOF - 3.75), pose3d({ at: [-HALF - 0.3, mid, (ROOF + 3.75) / 2] })]), ghost),
        instances3d(box(0.05, 0.045, 2.4), ghost, N * 4, (i) => ({ at: [-HALF - 0.36, (n0 + Math.floor(i / 4) + 0.5) * WIN + (i % 4 - 1.5) * 0.56, 2.55] })),
        instances3d(box(0.05, 1.75, 0.04), ghost, N * 4, (i) => ({ at: [-HALF - 0.36, (n0 + Math.floor(i / 4) + 0.5) * WIN, 1.6 + (i % 4) * 0.62] })),
        part3d(box(2 * HALF + 1, long + 20, 0.2), ghost, pose3d({ at: [0, mid, ROOF + 0.1] })),
    )
    // Posts of the aisle, with their braces.
    const posts = Array.from({ length: Math.ceil(long / BAY) + 1 }, (_, i) => (Math.ceil(from / BAY) + i) * BAY).filter((y) => y < LENGTH - 5 && y < to)
    for (const y of posts) for (const sx of [-1, 1]) parts.push(part3d(box(0.26, 0.28, ROOF - 0.4, 0.02), { ...M.oak, texture: (u, v) => grain(4, 1)(u, v) }, pose3d({ at: [sx * 1.1, y, (ROOF - 0.4) / 2] })), part3d(merge([box(0.15, 0.18, 1.2, 0.014), pose3d({ at: [sx * 0.68, y, ROOF - 0.95], turn: [0, -sx * 0.78, 0] })], [box(0.34, 0.36, 0.16, 0.03), pose3d({ at: [sx * 1.1, y, 0.08] })]), M.oak))
    if (!o.bare) {
        const tiers = TIERS, a0 = Math.floor(from / AXLE), A = Math.ceil(to / AXLE) - a0
        // Rails of oak, a plank for each window.
        const rail = instances3d(box(0.05, WIN, 0.075, 0.009), { color: '#41352b', rough: 0.8, texture: grain(WIN, 0.4) }, N * 8, (i) => ({ at: [side(i) * (i & 2 ? IN - 0.06 : OUT + 0.06) + 0.003 * (hash(i * 3) - 0.5), (n0 + (i >> 3) + 0.5) * WIN, tiers[(i >> 2) & 1]! - 0.1 + 0.004 * (hash(i) - 0.5)], turn: [0.002 * (hash(i * 7) - 0.5), 0.05 * (hash(i * 5) - 0.5), 0] }))
        const post = instances3d(box(0.075, 0.075, 1.0, 0.01), { color: '#382e25', rough: 0.85, texture: grain(1, 0.4) }, N * 4, (i) => ({ at: [side(i) * (i % 4 < 2 ? IN - 0.06 : OUT + 0.06), (n0 + Math.floor(i / 4) + 0.5) * WIN, 0.5] }))
        parts.push(rail, post)
        const lean = o.lean ?? ((axle: number, s: number) => leanOf(axle * 2 + (s > 0 ? 1 : 0)))
        const X = (k: number) => IN + 0.06 + (k + 0.5) / EACH * (OUT - IN - 0.12)
        for (const [tier, z] of tiers.entries()) {
            parts.push(instances3d(box(OUT - IN, 0.022, 0.022), M.iron, A * 2, (i) => ({ at: [side(i) * (IN + OUT) / 2, (a0 + (i >> 1) + 0.5) * AXLE, z] })))
            const R = A * 2 * EACH, px = new Float64Array(R), py = new Float64Array(R), ax = new Int32Array(R), pl = new Float64Array(R)
            for (let i = 0; i < R; i++) { const a = Math.floor(i / EACH); px[i] = side(a) * X(i % EACH); py[i] = (a0 + (a >> 1) + 0.5) * AXLE; ax[i] = a0 + (a >> 1); pl[i] = placeOf(i + tier * 5000) }
            // Far away a rod stands for two, and the low tier is not seen.
            const skip = (i: number, t: number) => { const y = py[i]!, e = eye(t)[1], d = Math.abs(y - e); return (o.near !== undefined && (y - o.centre!(t) > o.near || y - o.centre!(t) < -4)) || (tier === 0 && d > 42) || (d > 60 && i % 2 === 1) }
            const wide = (i: number, t: number) => (Math.abs(py[i]! - eye(t)[1]) > 60 ? 2 : 1)
            const tones = tier ? TARNISH : LOW, shine = tier ? SHINE : LOWSHINE
            const rod = { at: [0, 0, 0] as [number, number, number], turn: [0, 0, 0] as [number, number, number], scale: [1, 1, 1] as [number, number, number], color: '' }
            parts.push(instances3d(box(0.02, 1.0, 0.006), M.steel, R, (i, t) => {
                if (skip(i, t)) return null
                rod.at = [px[i]!, py[i]!, z + 0.02]; rod.turn = [lean(ax[i]! + (tier ? 0 : 1000), px[i]! > 0 ? 1 : -1, t), 0, 0]; rod.scale = [wide(i, t), 1, 1]; rod.color = tones[(i * 7 + (i >> 4)) % 8]!
                return { ...rod }
            }))
            parts.push(instances3d(ball(0.026), { ...M.brass, glow: 0, ...(o.wave ? { texture: RODLINE } : {}) }, R, (i, t) => {
                if (skip(i, t)) return null
                const l = lean(ax[i]! + (tier ? 0 : 1000), px[i]! > 0 ? 1 : -1, t), w = pl[i]!, f = o.flash?.(i + tier * 100000, py[i]!, t) ?? 0
                return { at: [px[i]!, py[i]! + w * Math.cos(l), z + 0.02 + w * Math.sin(l)], glow: o.wave ? Math.min(0.2, f * 0.022) : Math.min(0.5, f * 0.12), color: shine[(i * 5 + (i >> 3)) % 6]! }
            }))
            const hot = (c: Vec3, t: number): Vec3 => { const e = eye(t), d = Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) || 1, u = read(sunFrom0, t), n = Math.hypot(...u), hx = (e[0] - c[0]) / d + 0.42 * u[0] / n, hy = (e[1] - c[1]) / d + 0.42 * u[1] / n, hz = (e[2] - c[2]) / d + 0.42 * u[2] / n, m = Math.hypot(hx, hy, hz) || 1; return [hx / m, hy / m, hz / m] }
            const turned = (i: number, t: number): Vec3 => { const l = lean(ax[i]! + (tier ? 0 : 1000), px[i]! > 0 ? 1 : -1, t), w = pl[i]!; return [px[i]!, py[i]! + w * Math.cos(l), z + 0.02 + w * Math.sin(l)] }
            if (o.flash && o.wave) {
                // A cap of hot brass, and a smaller one that is white, where the bead mirrors the sun to the eye.
                const cap = (r: number, off: number, color: string, glow: (f: number) => number, far: number) => instances3d(ball(0.01), { color, glow: 1, rough: 1, shadow: false }, R, (i, t) => {
                    const f = o.flash!(i + tier * 100000, py[i]!, t)
                    if (f < 0.6 || skip(i, t)) return null
                    const c = turned(i, t), e = eye(t), d = Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]), n = hot(c, t), grow = 1 + Math.min(far, Math.max(0, d - 6) * 0.06)
                    return { at: [c[0] + n[0] * off, c[1] + n[1] * off, c[2] + n[2] * off], glow: glow(f), scale: r / 0.01 * grow * (0.8 + 0.2 * Math.min(1, (f - 0.6) / 2)) }
                })
                parts.push(cap(0.0245, 0.0025, '#d8933a', (f) => 0.036 * Math.min(9, f), 0), cap(0.0185, 0.0095, '#ffc868', (f) => 0.095 * Math.min(9, f), 0), cap(0.0135, 0.0155, '#fff3dc', (f) => 0.5 * Math.min(1, f / 2) + 0.42 * Math.min(12, f), 1.4))
                beads_.push((t, out) => { const ey = eye(t)[1]; for (let i = 0; i < R; i++) { if (Math.abs(py[i]! - ey) > 24 || skip(i, t)) continue; const f = o.flash!(i + tier * 100000, py[i]!, t); if (f > 0.4) { const c = turned(i, t), n = hot(c, t); out.push([[c[0] + n[0] * 0.02, c[1] + n[1] * 0.02, c[2] + n[2] * 0.02], f * (tier ? 1 : 0.55)]) } } })
            }
            // The glint of the sun in a bead that turned.
            else if (o.flash) parts.push(instances3d(ball(0.013), { color: '#fff4e0', glow: 1, rough: 1, shadow: false }, R, (i, t) => {
                const f = o.flash!(i + tier * 100000, py[i]!, t)
                if (f < 0.25 || skip(i, t)) return null
                const l = lean(ax[i]! + (tier ? 0 : 1000), px[i]! > 0 ? 1 : -1, t), w = pl[i]!, e = eye(t), dx = e[0] - px[i]!, dy = e[1] - py[i]!, d = Math.hypot(dx, dy) || 1
                return { at: [px[i]! + dx / d * 0.02 - 0.006, py[i]! + w * Math.cos(l) + dy / d * 0.02, z + 0.034 + w * Math.sin(l)], glow: 5 + 9 * f, scale: (0.5 + 0.13 * Math.min(9, f) + Math.min(1.1, d * 0.016)) * (o.glint ?? 1) }
            }))
            if (o.ember) parts.push(instances3d(box(0.0075, AXLE, 0.0075), { color: '#5a0a04', glow: 1, rough: 1, shadow: false }, R, (i, t) => {
                if (skip(i, t)) return null
                const e = o.ember!(py[i]!, i % EACH + tier * 100, px[i]! > 0 ? 1 : -1, t), k = 0.55 + 0.45 * Math.sin(t * 23 + i * 2.1) * Math.sin(t * 9 + i)
                return e < 0.02 ? { at: [px[i]!, py[i]!, z - 0.03], glow: 0, color: '#8f8470' } : { at: [px[i]! + 0.003 * e * Math.sin(t * 150 + i), py[i]!, z - 0.03], glow: 2.2 + 6 * e * e * k, color: e > 0.5 ? '#8a1206' : '#5e0a04', scale: [wide(i, t), 1, 1] }
            }))
            else parts.push(instances3d(box(0.006, long, 0.006), M.cord, EACH * 2, (i) => ({ at: [(i < EACH ? -1 : 1) * X(i % EACH), mid, z - 0.03] })))
        }
    }
    const { from: _f, to: _t, lean: _l, ember: _e, red, flash: _h, sunFrom, sunPower, extra, near: _n, centre: _c, haze, dust, macro, over, gongs: far, glint: _g, bare: _b, wave: _w, ...rest } = o
    const sunAt = (t: number): Vec3 => read(sunFrom0, t)
    const base = {
        lens: 1500, tone: 'film', detail: 1, shutter: 1 / 60, soft: 0.05, corners: { strength: 0.75, reach: 0.14 }, exposure: 1.0,
        sun: (t) => ({ from: sunAt(t), color: '#fff3e2', strength: read(sunPower ?? 10.5, t) }),
        sky: { top: '#3c332b', horizon: '#c3c9cb', ground: '#1f1811', strength: 0.3 }, fog: { color: '#c9cccb', from: 22, to: 210 },
        // The front lights the rods and the rails too.
        ...(first ? { lights: LAMPS.flatMap((far) => [-1, 1].map((sx) => (t: number) => { const y = rowAt(first, far); return { at: [sx * 2.6, y, 1.7] as Vec3, reach: 5 + far * 0.35, color: '#ffdfae', strength: 0.9 * lit(y, t), size: 0.5 } })) } : {}),
        ...rest,
    } as Solid3DOptions
    const solids = solid3d(base).add(...parts, ...(extra ?? []))
    const view = { camera: (t: number) => ({ eye: eye(t), target: target(t), lens: lens(t), focus: o.focus ? read(o.focus as Moving<number | Vec3>, t) : undefined, aperture: read((o.aperture ?? 0) as Moving<number>, t), roll: read((o.roll ?? 0) as Moving<number>, t) } as never), sun: sunAt, exposure: (t: number) => read((o.exposure ?? 1) as Moving<number>, t), haze: haze ?? (macro ? 0.28 : 1), dust, red, soft: macro !== undefined || o.bare, mEnd: Math.ceil(to / AXLE) * AXLE + 0.5, shutter: (o.shutter as number | undefined) ?? 1 / 60, waves }
    const lensOf = (w: Wave) => burst({
        flare: w.flare ?? 1,
        sparks: (t) => { const out: [Vec3, number][] = [], k = w.lens ?? 1; for (const f of beads_) f(t, out); return out.flatMap(([at, f]): Spark[] => { const p = solids.stagePoint(at, t); return p && Math.abs(p[0]) < 1150 && Math.abs(p[1]) < 720 ? [[p[0], p[1], Math.max(3, p[2] * 0.026), k * Math.min(1.3, Math.pow(f / 8, 1.6))]] : [] }) },
        veil: (t) => { const out: Spark[] = [], k = w.lens ?? 1, ey = eye(t)[1]; for (const d of [2.6, 4.2, 6, 8.5, 12, 17, 24, 34, 48]) for (const sx of [-1, 1]) for (const x of [1.8, 3.3]) { const y = rowAt(w, d), v = Math.min(1, lit(y, t)), p = v > 0.01 ? solids.stagePoint([sx * x, y, 1.0], t) : null; if (p && Math.abs(y - ey) > 0.8) out.push([p[0], p[1], p[2] * 0.42, k * Math.pow(v, 1.6)]) } return out },
    })
    return Object.assign(group(shell(view), ...(far ? [wallLayer(far, view as never)] : []), solids, ...(macro ? [bench(macro, view)] : []), ...(over ? [solid3d({ ...base, sun: (t: number) => ({ from: sunAt(t), color: '#fff3e2', strength: 4 }) }).add(...over)] : []), shafts(view), ...(first ? [lensOf(first)] : [])), { solids })
}
