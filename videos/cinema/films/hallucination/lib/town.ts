// The town of the data: 1,000 lots. How near a lot is to the crossing is the rank of how often the books name the case: along a street it counts less than across.
import { instances3d, mesh3d, part3d, pose3d, rig3d, type Part3D, type Pose3D, type Vec3 } from 'vizmatic/stage'
import facts from '../data/facts.json'
import { hash, noise } from '../../../kit'
import { FAT, sign } from './sign'
import { nearBack, nearBoards, nearDoor, nearHouse, nearHouseDoor, nearTrim } from './near'
import * as M from './wood'

export interface Lot { rank: number; name: string; read: number; sign: string; stands: boolean; agree: number; lives_there: string | null; blank_at_cost_1: boolean }
export const LOTS = facts.lots as Lot[]
export const FACTS = facts
if (LOTS.length !== 1000 || LOTS.filter((l) => !l.stands).length !== 214 || facts.town.someone_else !== 191 || LOTS.slice(0, 626).some((l) => !l.stands) || LOTS.slice(900).some((l) => l.stands)) throw new Error('town: facts.json is not the town of the script')

export const COLORS = { mint: '#9cc0ac', rose: '#cf9c94', cream: '#ddd0ac', oxblood: '#84463d', trim: '#e6dcc6', bare: '#969087', dark: '#23272a' } as const
const PAINTS = [COLORS.mint, COLORS.rose, COLORS.cream, COLORS.oxblood]
export const paintOf = (i: number) => PAINTS[Math.floor(hash(i * 5.13 + 2) * 4) % 4]!

/**
 * The places of the lots: rows of fronts along streets, sorted by their way to the crossing at 0, 0. The town runs to -y and gets
 * narrower, so that its last streets are the near ones, and its core is wide.
 */
const ROWS = 20
export const PLACES: readonly { x: number; y: number; face: number }[] = (() => {
    const all: { x: number; y: number; face: number; d: number }[] = []
    for (let row = 0; row <= ROWS; row++) {
        const n = ROWS - row, half = n < 8 ? 7 : n === 8 ? 11 : n === 9 ? 14 : 17
        for (const side of [-1, 1]) for (let k = -half; k < half; k++) {
            const x = (k + 0.5) * 9.3 + (k < 0 ? -3 : 3) + (hash(row * 31 + k * 7 + side) - 0.5) * 0.4, y = -row * 25 + side * 7.6
            // A front looks to its street: those on the north side of a street look south, to -y.
            all.push({ x, y, face: side > 0 ? 0 : Math.PI, d: Math.hypot(x * 0.25, y) })
        }
    }
    if (all.length < 1000) throw new Error(`town: ${all.length} places`)
    return all.sort((a, b) => a.d - b.d).slice(0, 1000)
})()
export const RADIUS = Math.max(...PLACES.map((p) => -p.y))
/** Where the crossing is when our lot is at 0, 0, past the last street. */
export const CROSSING: Vec3 = [0, RADIUS + 34, 0]

// ── The fall of a plank on a hinge ──────────────────────────────────────────
const G = 9.81, STEP = 1 / 480, FALL: number[] = []
{ let a = 3 * Math.PI / 180, w = 0.02; while (a < Math.PI / 2 && FALL.length < 8000) { FALL.push(a); w += 1.5 * G / M.TOP * Math.sin(a) * STEP; a += w * STEP } }
/** How long a front takes from a lean of 3 degrees to the ground. */
export const FALL_TIME = FALL.length * STEP
/** The angle of a front at a time from the moment that it hits the ground, with its bounce. */
export function hinge(sinceHit: number): number {
    if (sinceHit < 0) { const k = Math.round((sinceHit + FALL_TIME) / STEP); return k < 0 ? Math.max(0, 3 * Math.PI / 180 * Math.exp((sinceHit + FALL_TIME) * 1.4)) : FALL[Math.min(k, FALL.length - 1)]! }
    const bounce = 0.05 * Math.abs(Math.sin(sinceHit * 11)) * Math.exp(-sinceHit * 7)
    return Math.PI / 2 - bounce
}

/** The panel that the invented opinion names: opinion, paragraph 25. All three are real judges. */
const JUDGES = ['JORDAN', 'ROSENBAUM', 'HIGGINBOTHAM'] as const
/** Where the knocker is on the door, and how it looks. */
export const KNOCKER: Vec3 = [0, -0.05, 1.46]
const CLOTH = { color: '#17171a', rough: 1 }
const BRASS = { color: '#94754a', metal: 1, rough: 0.36, texture: (u: number, v: number) => { const n = noise(u * 9000, v * 9000), m = noise(u * 1300, v * 1300), q = Math.max(0, Math.min(1, (m * 0.6 + n * 0.2 + noise(u * 320, v * 320) * 0.4 - 0.55) * 2.2)); return [1 - 0.5 * q, 1 - 0.42 * q, 1 - 0.34 * q] as const } }
// ── A front with all its boards ─────────────────────────────────────────────
export interface FrontOptions { cloth?: (t: number) => number; close?: boolean; plates?: boolean; year?: string; mid?: boolean; less?: number; trim?: string; knock?: (t: number) => number;  paint: string; name?: string; number?: (t: number) => string; numbers?: readonly string[]; numberWide?: number; letters?: string; lean?: (t: number) => number; pose?: Pose3D; door?: (t: number) => number }
/** A front as a rig, hinged at its foot. `numbers` are all the numbers that its sign can have, and `number` says which one is on it. */
export function frontOf(o: FrontOptions): Part3D {
    const wear = o.close ? { texture: M.worn([1.6, 2.2, 2.2], 0.75, false) } : {}
    const letters = { ...wear, color: o.letters ?? (o.paint === COLORS.oxblood ? '#e9dcbc' : '#5e231f'), rough: 0.7 }
    const body = [
        ...(o.mid ? [part3d(M.bodyMesh, { color: o.paint, rough: 0.85 }), part3d(M.trimMesh, { color: o.trim ?? '#cfc3a8', rough: 0.85 }), part3d(M.sheathMesh, { color: '#8a8278', rough: 0.95 }), part3d(M.backMesh, { color: '#8a8278', rough: 0.95 })] : [nearBoards(o.paint, o.less), nearTrim(o.trim ?? '#cfc3a8', 0.30), nearBack()]),
        part3d(M.topMesh, { color: COLORS.bare, rough: 0.95 }),
        rig3d([o.mid ? part3d(M.doorMesh, { color: o.paint === COLORS.oxblood ? '#46605a' : '#6f302b', rough: 0.7 }) : nearDoor(o.paint === COLORS.oxblood ? '#2f4a44' : '#571f1b', 0.40), part3d(M.knobMesh, BRASS), part3d(M.plateMesh, BRASS), rig3d([part3d(M.ringMesh, BRASS)], (t) => pose3d({ at: [0, -0.062, KNOCKER[2] + 0.052], turn: [-(o.knock?.(t) ?? 0.02), 0, 0] }))], (t) => pose3d({ at: [-0.57, 0, 0], turn: [0, 0, o.door?.(t) ?? 0] }, { at: [0.57, 0, 0] })),
        part3d(M.paneMesh, { color: '#23292e', rough: 0.55, texture: M.pane }),
    ]
    const cloth = part3d(M.clothMesh, CLOTH, (t) => { const u = o.cloth?.(t) ?? 0; return pose3d({ at: [0.6 * u * u, 0.12 - 1.4 * u - 5 * u * u, 4.52 + 1.5 * u - 2.0 * u * u], turn: [-2.4 * u, 1.3 * u, 2.1 * u] }) })
    cloth.visible = (t) => (o.cloth?.(t) ?? 0) < 0.98
    if (o.plates) for (const z of [1.74, 1.55, 1.36]) { const place = pose3d({ at: [0.965, -0.034, z], turn: [0.05 * (z - 1.55) * 8, 0, 0.04 * Math.sin(z * 40)], scale: 0.86 }); body.push(part3d(M.smallPlate, { color: '#7d6a48', metal: 1, rough: 0.22 }, place), part3d(sign(JUDGES[Math.round((1.74 - z) / 0.19)]!, 0.052, 0.27, { family: FAT, depth: 0.003 }), { color: '#1d1610', rough: 0.8 }, pose3d(place, { at: [0, -0.0075, 0] }))) }
    if (o.year) body.push(part3d(sign(o.year, 0.3, 1.4, { family: FAT, depth: 0.012 }), letters, pose3d({ at: [0, -0.034, 5.45 + 0.02] })))
    if (o.name) body.push(...lines(o.name).map(([words, z, high]) => part3d(face(sign(words, high, M.W - 1.5, { depth: o.close ? 0.004 : 0.012 })), letters, pose3d({ at: [0, -0.034, z] }))))
    for (const n of o.numbers ?? []) { const p = part3d(face(sign(n, 0.4, o.numberWide ?? 2.8, { family: FAT, depth: o.close ? 0.004 : 0.012 })), letters, pose3d({ at: [0, o.close ? -0.040 : -0.034, 2.83] })); p.visible = (t) => o.number?.(t) === n; body.push(p) }
    body.push(cloth)
    return rig3d([rig3d(body, (t) => pose3d({ turn: [o.lean?.(t) ?? 0, 0, 0] }), { shutter: 1 / 60 })], o.pose ?? pose3d())
}
const face = (mesh: ReturnType<typeof sign>) => M.planar(mesh)
const lines = (name: string): [string, number, number][] => { const at = name.indexOf('|'); return at < 0 ? [[name, 6.4, 0.62]] : [[name.slice(0, at), 6.7, 0.44], [name.slice(at + 1), 6.1, 0.44]] }

/** A board with the name of who lives in the house: as wide as the name. */
const boardOf = (name: string): Part3D[] => { const wide = Math.min(3.2, 0.5 + 0.175 * name.length), x = Math.max(-0.35, 0.75 - Math.max(0, wide - 1.6) * 0.75); return [part3d(mesh3d.box(wide, 0.03, 0.34, 0.006), { color: '#5d554a', rough: 0.9 }, pose3d({ at: [x, -0.075, 2.42], turn: [0, 0.012, 0] })), part3d(sign(name, 0.19, wide - 0.24, { family: FAT, depth: 0.006 }), { color: '#e9dfc8', rough: 0.8 }, pose3d({ at: [x, -0.091, 2.42], turn: [0, 0.012, 0] }))] }
export function houseOf(pose: Pose3D, name?: string, door?: (t: number) => number, glow?: (t: number) => number): Part3D {
    return rig3d([
        nearHouse(),
        rig3d([nearHouseDoor(pose3d({ at: [0.45, 0, 0] })), part3d(M.latchMesh, { color: '#3a3531', metal: 1, rough: 0.5 })], (t) => pose3d({ at: [0.30, 0.02, 0.02], turn: [0, 0, door?.(t) ?? 0] })),
        part3d(M.houseDark, glow ? { color: (t) => (glow(t) < 0.02 ? '#1b1b1d' : '#ffac58'), glow: (t) => 1.0 * glow(t), rough: 0.3 } : { color: '#1b1b1d', rough: 0.25 }),
        ...(name ? boardOf(name) : []),
    ], pose)
}

// ── The far town ────────────────────────────────────────────────────────────
export interface TownOptions {
    /** Where the crossing is. */
    at?: Vec3
    /** When the front of a lot hits the ground, or Infinity. */
    hit?: (i: number) => number
    show?: (i: number) => boolean
    houses?: boolean
    blank?: (i: number, t: number) => boolean
    /** How a front leans at a time from its hit. Defaults to its fall. */
    lean?: (sinceHit: number) => number
    /** How bright the town is, for a town in the shade of a cloud. */
    dim?: number
    /** Its fronts throw shadows. A far town does not need it, and the shadows near the eye are sharper without it. */
    casts?: boolean
    /** The color of the bare wood of the backs. */
    back?: string
}
export function townOf(o: TownOptions = {}): Part3D[] {
    const [cx, cy] = o.at ?? [0, 0, 0], hit = o.hit ?? (() => Infinity), dim = o.dim ?? 1
    const kind = (i: number) => { const h = hash(i * 7.7 + 1); return h < 0.5 ? 0 : h < 0.78 ? 1 : 2 }, high = (i: number) => 0.86 + 0.3 * hash(i * 3.3), wide = (i: number) => 0.86 + 0.18 * hash(i * 9.1)
    const base = PLACES.map((p, i) => pose3d({ at: [cx + p.x + 0.8 * (hash(i * 4.1) - 0.5), cy + p.y + 1.2 * (hash(i * 6.3) - 0.5), 0], turn: [0, 0, p.face] }))
    const shown = (i: number) => (o.show ? o.show(i) : true)
    const lot = (i: number, t: number): Pose3D | null => { if (!shown(i) || o.blank?.(i, t)) return null; const h = hit(i), size = { scale: [wide(i), 1, high(i)] as Vec3 }; return h === Infinity ? pose3d(base[i]!, size) : pose3d(base[i]!, { turn: [(o.lean ?? hinge)(t - h), 0, 0] }, size) }
    const darker = (c: string) => '#' + [1, 3, 5].map((k) => Math.round(parseInt(c.slice(k, k + 2), 16) * dim).toString(16).padStart(2, '0')).join('')
    const parts: Part3D[] = M.FAR.flatMap((far, k) => {
        const ids = PLACES.map((_, i) => i).filter((i) => kind(i) === k)
        const all = (mesh: typeof far.body, color: string | ((i: number) => string), rough: number) => instances3d(mesh, { color: '#ffffff', rough, shadow: o.casts ?? false }, ids.length, (n, t) => { const i = ids[n]!, p = lot(i, t); return p && { pose: p, color: darker(typeof color === 'string' ? color : color(i)) } })
        return [all(far.body, paintOf, 0.85), all(far.trim, COLORS.trim, 0.8), all(far.dark, '#343b40', 0.4), all(far.back, o.back ?? '#a39a8e', 0.95), all(far.sign, (i) => (paintOf(i) === COLORS.oxblood ? '#e0d2b0' : '#5e2a24'), 0.8)]
    })
    if (o.houses !== false) { parts.push(instances3d(M.farHouse, { color: darker('#aaa297'), rough: 0.95, shadow: o.casts ?? false }, 1000, (i) => (LOTS[i]!.lives_there && shown(i) ? pose3d(base[i]!, { at: [1.2 * (hash(i) - 0.5), LOTS[i]!.stands ? 0.4 : 3.6 + 2 * hash(i * 2), 0], scale: [0.85 + 0.3 * hash(i * 8), 0.9, 0.85 + 0.3 * hash(i * 5)] }) : null))); parts.push(instances3d(M.farHole, { color: darker('#3a352f'), rough: 0.95, shadow: o.casts ?? false }, 1000, (i) => (LOTS[i]!.lives_there && shown(i) ? pose3d(base[i]!, { at: [1.2 * (hash(i) - 0.5), LOTS[i]!.stands ? 0.4 : 3.6 + 2 * hash(i * 2), 0], scale: [0.85 + 0.3 * hash(i * 8), 0.9, 0.85 + 0.3 * hash(i * 5)] }) : null))) }
    if (o.blank) parts.push(instances3d(M.blankMesh, { color: '#b3aa9c', rough: 0.95 }, 1000, (i, t) => (shown(i) && o.blank!(i, t) ? base[i]! : null)))
    for (const [x, y, s] of [[-84, -RADIUS + 96, 1], [82, -RADIUS + 40, 0.85]] as const) parts.push(part3d(M.tower, { color: darker('#8a8076'), rough: 0.95, shadow: o.casts ?? false }, pose3d({ at: [cx + x, cy + y, 0], scale: s })))
    return parts
}
/** Two far rows of fronts along a street to +y: scenery, and no lots of the data. */
export function farStreet(o: { half?: number; from: number; count: number; step?: number; hit?: (i: number) => number }): Part3D[] {
    const half = o.half ?? 8.5, step = o.step ?? 8.6, n = o.count * 2, kind = (i: number) => { const h = hash(i * 7.7 + 4); return h < 0.5 ? 0 : h < 0.8 ? 1 : 2 }
    const pose = (i: number) => { const side = i % 2 ? 1 : -1; return pose3d({ at: [side * (half + 0.4 * hash(i)), o.from + Math.floor(i / 2) * step, 0], turn: [0, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2] }, { scale: [0.9 + 0.12 * hash(i * 3), 1, 0.86 + 0.3 * hash(i * 5)] }) }
    return M.FAR.flatMap((far, k) => {
        const ids = Array.from({ length: n }, (_, i) => i).filter((i) => kind(i) === k)
        const all = (mesh: typeof far.body, color: string | ((i: number) => string), rough: number) => instances3d(mesh, { color: '#ffffff', rough }, ids.length, (j, t) => ({ pose: o.hit ? pose3d(pose(ids[j]!), { turn: [hinge(t - o.hit(ids[j]!)), 0, 0] }) : pose(ids[j]!), color: typeof color === 'string' ? color : color(ids[j]!) }))
        return [all(far.body, (i) => paintOf(i * 3 + 1), 0.85), all(far.trim, COLORS.trim, 0.8), all(far.dark, '#343b40', 0.4), all(far.back, '#a39a8e', 0.95), all(far.sign, (i) => (paintOf(i * 3 + 1) === COLORS.oxblood ? '#e0d2b0' : '#5e2a24'), 0.8)]
    })
}
