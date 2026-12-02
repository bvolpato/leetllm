// The table behind the glass: dark blue felt, a window of glass in it, a lamp over it. The light of the letters falls on
// the felt and on the glass. Words that were pressed on the glass read backwards from here, as they must.
import { PATTERN, cloud, dustAt, env, grainOf, graze, grazed, last, meet, ready, shade, type Die, type Ground, type Lights, type Ready } from './cast'
import { far, type Field } from './letters'
import { rows, type V } from './math'

const { NOISE, BUMP, GRAIN } = PATTERN
const smooth = (a: number, b: number, x: number) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t) }

/** A word on the glass: its middle, the height of a capital, its light, and its color. */
export interface Print { field: Field; x: number; y: number; size: number; light: number; color: V }
export interface TableOptions {
    dice: Die[]
    lights: Lights
    /** The window: its middle and half of its sides. */
    pane?: { x: number; y: number; a: number; b: number; r: number; glow: V } | null
    prints?: Print[]
    /** How strong the lamp is on the felt. */
    lamp?: number
    /** How strong the words of light on the felt are. */
    words?: number
    stars?: number
    felt?: V
    /** How wide a pixel is at a distance of 1. */
    pixel: number
    /** The cone of the lamp: where its light starts to fall off, and where it ends, as the cosine from straight down. */
    cone?: [number, number]
    /** More tables of the same kind, side by side: how far apart, how bright the lamp of each is, and the words on its glass. Each die is on the table that it is nearest to. */
    grid?: { dx: number; dy: number; lamp: (i: number, j: number) => number; prints: (i: number, j: number) => Print[] }
    /** How much larger than a stage pixel a pixel of the picture is. */
    edge?: number
    /** Far away it is dark. */
    far?: number
}

const GOLD: V = [1, 0.7, 0.3]
/** The dark of the room, in plain light: what is seen behind the table. */
const ROOM: V = [0.00048, 0.0011, 0.0042]
let wr = 0, wg = 0, wb = 0
/** The light that goes from the letters of a die to a place. */
export function wordLight(die: Die, m: number[], x: number, y: number, z: number, foot: number, stars: number): void {
    const px = x - die.at[0], py = y - die.at[1], pz = z - die.at[2], d2 = px * px + py * py + pz * pz, d = Math.sqrt(d2), q = 1 / d
    const dx = (m[0]! * px + m[3]! * py + m[6]! * pz) * q, dy = (m[1]! * px + m[4]! * py + m[7]! * pz) * q, dz = (m[2]! * px + m[5]! * py + m[8]! * pz) * q
    wr = wg = wb = 0
    let best = -1, most = die.ball < 50 ? 1 / die.ball : 0
    const n = die.n, h = die.h
    for (let i = 0, o = 0; i < h.length; i++, o += 3) { const k = (n[o]! * dx + n[o + 1]! * dy + n[o + 2]! * dz) / h[i]!; if (k > most) { most = k; best = i } }
    const D = d / die.size, fall = die.light / (0.5 + D * D * 0.55)
    if (best < 0) {
        if (stars * fall > 0.03) { dustAt(dx, dy, dz, foot / d, grainOf(die.left ?? 0.18)); const a = last.star * stars * fall * 0.5; wr = a; wg = a * 0.78; wb = a * 0.46 }
        return
    }
    const cut = die.cuts[best]
    if (!cut || cut.size < 0.006) return
    const t = 1 / most, u = dx * t, v = dy * t, w = dz * t
    const a = (u * cut.ex[0] + v * cut.ex[1] + w * cut.ex[2] - cut.x) / cut.size, b = (u * cut.ey[0] + v * cut.ey[1] + w * cut.ey[2] - cut.y) / cut.size
    if (Math.abs(a) > cut.field.wide / 2 + 0.6 || Math.abs(b) > 1.3) return
    // The light inside is not a point, so a word is sharp near the die and soft far away.
    const blur = 0.02 + 0.055 / cut.size * Math.min(1, Math.max(0, 1 - t / D)), sd = far(cut.field, a, b), on = 1 - smooth(-blur, blur, sd)
    if (on <= 0) return
    const tint = cut.tint ?? GOLD, k = on * fall * cut.light * 1.5
    wr = tint[0] * k; wg = tint[1] * k; wb = tint[2] * k
}
export const wordColor = () => [wr, wg, wb] as const

export function table(o: TableOptions): Ground {
    const every: Ready[] = o.dice.map(ready), everyMat = o.dice.map((d) => rows(d.q)), lamp = o.lights.lamp, grid = o.grid, cone = o.cone ?? [0.62, 0.985], none: Ready[] = [], noMat: number[][] = [], power = o.lamp ?? 1, words = o.words ?? 1, felt = o.felt ?? [0.021, 0.041, 0.142], pane = o.pane, ownPrints = o.prints ?? [], stars = o.stars ?? 0
    const cells = new Map<number, { list: Ready[]; mats: number[][] }>()
    if (grid) every.forEach((r, i) => { const key = Math.round(r.die.at[0] / grid.dx) * 4096 + Math.round(r.die.at[1] / grid.dy), c = cells.get(key) ?? { list: [], mats: [] }; c.list.push(r); c.mats.push(everyMat[i]!); cells.set(key, c) })
    const printsOf = new Map<number, Print[]>(), lampOf = new Map<number, number>()
    return (wx, wy, dx, dy, dz, dist, out) => {
        let list = every, mats = everyMat, prints = ownPrints, power0 = power, x = wx, y = wy, ox = 0, oy = 0
        if (grid) {
            const i = Math.round(wx / grid.dx), j = Math.round(wy / grid.dy), key = i * 4096 + j, c = cells.get(key)
            ox = i * grid.dx; oy = j * grid.dy; x = wx - ox; y = wy - oy
            list = c ? c.list : none; mats = c ? c.mats : noMat
            let p = printsOf.get(key)
            if (!p) { printsOf.set(key, p = grid.prints(i, j)); lampOf.set(key, grid.lamp(i, j)) }
            prints = p; power0 = power * lampOf.get(key)!
        }
        const foot = dist * o.pixel
        // The lamp on a flat place, with the shadow of each die.
        let L = 0
        if (lamp && power0 > 0) {
            const ax = lamp.at[0] - x, ay = lamp.at[1] - y, az = lamp.at[2], d2 = ax * ax + ay * ay + az * az, d = Math.sqrt(d2), k = 1 / d
            const c = az * k
            L = power0 * smooth(cone[0], cone[1], c) * c * 34 / (d2 + 4)
            if (L > 0.002) for (const r of list) {
                const px = wx - r.die.at[0], py = wy - r.die.at[1], pz = -r.die.at[2], b = -(px * ax + py * ay + pz * az) * k, c2 = px * px + py * py + pz * pz - b * b, wide = r.reach + lamp.radius * 0.5
                if (b < -r.reach || c2 > wide * wide) continue
                const g = graze(r, wx, wy, 0, ax * k, ay * k, az * k), w = Math.min(0.42, 0.02 + Math.max(0, grazed()) * lamp.radius / d * 1.1)
                L *= 1 - smooth(-w, w, g) * 0.97
            }
        }
        // What is near over the place takes the light of the air.
        let open = 1
        for (const r of list) {
            const px = wx - r.die.at[0], py = wy - r.die.at[1], c2 = px * px + py * py
            if (c2 > (r.reach + 1.2) * (r.reach + 1.2)) continue
            const g = graze(r, wx, wy, 0, 0, 0, 1), up = Math.max(0, grazed())
            open *= 1 - 0.88 * smooth(-1.1, 0.25, g) * Math.exp(-up * 1.1)
        }
        let R = 0, G = 0, B = 0, sr = 0, sg = 0, sb = 0
        if (words > 0 || stars > 0) for (let i = 0; i < list.length; i++) {
            const die = list[i]!.die
            if (die.light <= 0.002) continue
            wordLight(die, mats[i]!, wx, wy, 0, foot, stars)
            const ax = wx - die.at[0], ay = wy - die.at[1], az = die.at[2], c = az / Math.sqrt(ax * ax + ay * ay + az * az + 1e-9)
            const k = words * (0.25 + 0.75 * c)
            sr += wr * k; sg += wg * k; sb += wb * k
        }
        // A hot thing lights what is near it.
        let hr0 = 0
        for (const r of list) { const g = r.die.heat ?? 0; if (g > 0.01) { const ax = wx - r.die.at[0], ay = wy - r.die.at[1], az = r.die.at[2], d2 = ax * ax + ay * ay + az * az; hr0 += g * g * 1.5 * r.die.size * r.die.size / (0.35 + d2) * (0.2 + 0.8 * az / Math.sqrt(d2)) } }
        // Each table knows its own dice only, so their light ends before its edge.
        if (grid) { const k = smooth(0, Math.min(2, grid.dx * 0.3), Math.min(grid.dx / 2 - Math.abs(x), grid.dy / 2 - Math.abs(y))); sr *= k; sg *= k; sb *= k; hr0 *= k }
        const gx = pane ? Math.abs(x - pane.x) - pane.a + pane.r : 1, gy = pane ? Math.abs(y - pane.y) - pane.b + pane.r : 1
        const sd = pane ? Math.hypot(Math.max(gx, 0), Math.max(gy, 0)) + Math.min(Math.max(gx, gy), 0) - pane.r : 1
        // How far a pixel reaches across the edge of the glass: it is long in the direction of the look.
        const flatLook = Math.hypot(dx, dy) || 1, across = gx > gy ? Math.abs(dx) / flatLook : Math.abs(dy) / flatLook, reach = (o.edge ?? 1) * foot * 1.5 * (Math.sqrt(1 - across * across) + across / Math.max(0.04, -dz))
        const glassy = pane ? 1 - smooth(-reach * 0.5, reach * 0.5, sd) : 0
        if (glassy < 1) {
            // Felt: short hair that lies in all ways, worn in places, with a soft sheen at a flat angle.
            const near = Math.min(1, 0.012 / Math.max(0.0005, foot)), n1 = cloud(NOISE, x * 0.09, y * 0.09), n2 = cloud(GRAIN, x * 0.42, y * 0.42), n3 = cloud(GRAIN, x * 1.9 + 0.3, y * 1.6), hair = cloud(BUMP, x * 5.1 + n3 * 0.15, y * 1.4 + n2 * 0.2)
            const nap = 1 + 0.42 * n1 + (0.5 * n2 + 0.75 * n3 + 0.7 * hair) * near
            const flat = 1 + dz, sheen = flat * flat * 0.55
            const k = Math.max(0.15, nap), lc = lamp ? lamp.color : GOLD
            const air = 0.03 * open
            R = felt[0] * k * (L * lc[0] * 1.4 + air) + sheen * L * 0.010 * k
            G = felt[1] * k * (L * lc[1] * 1.4 + air * 1.2) + sheen * L * 0.012 * k
            B = felt[2] * k * (L * lc[2] * 1.4 + air * 1.6) + sheen * L * 0.018 * k
            // The words of light on it. Blue felt gives little of gold back, so some of it is the sheen of the hair.
            const w = 0.6 + 0.5 * (nap - 1)
            R += sr * w * 0.17; G += sg * w * 0.17; B += sb * w * 0.19
            if (hr0 > 0) { R += hr0 * k * 0.62; G += hr0 * k * 0.15; B += hr0 * k * 0.07 }
            // The light of the window on the felt beside it.
            if (pane) { const q = Math.exp(-Math.max(0, sd) * 1.3) * 0.12; R += pane.glow[0] * q * k * 0.5; G += pane.glow[1] * q * k * 0.6; B += pane.glow[2] * q * k }
        }
        if (glassy > 0) {
            // Glass: a mirror at a flat angle, the light of your side through it, and some dust that the words light.
            const face = Math.max(0.02, -dz), fres = 0.05 + 0.95 * Math.pow(1 - face, 4.2)
            let mr = 0, mg = 0, mb = 0, hit = -1, hr: Ready | null = null
            const rz = -dz
            for (const r of list) { const t = meet(r, wx, wy, 1e-4, dx, dy, rz); if (t > 0 && (hit < 0 || t < hit)) { hit = t; hr = r } }
            if (hr) { meet(hr, wx, wy, 1e-4, dx, dy, rz); shade(hr, o.lights, null, wx, wy, 1e-4, dx, dy, rz, hit, foot + hit * o.pixel); mr = last.r; mg = last.g; mb = last.b } else { env(o.lights, x, y, 0, dx, dy, rz, 0.05); mr = last.er; mg = last.eg; mb = last.eb }
            const smear = 0.6 + 1.4 * Math.max(0, cloud(NOISE, x * 0.11 + y * 0.05, y * 0.16) + 0.12), speck = cloud(GRAIN, x * 1.3, y * 1.3) > 0.33 ? 1 : 0
            const gl = pane!.glow, inner = 0.4 + 0.6 * smooth(0, -1.2, sd), dirt = smear * 0.012 + speck * 0.05
            const gk = grid ? 0.25 + 0.75 * power0 : 1
            let r = gk * gl[0] * inner * (0.75 + 0.5 * smear * 0.4), g = gk * gl[1] * inner * (0.75 + 0.5 * smear * 0.4), b = gk * gl[2] * inner * (0.75 + 0.5 * smear * 0.4)
            r *= 0.35 + 0.65 * open; g *= 0.35 + 0.65 * open; b *= 0.35 + 0.65 * open
            for (const p of prints) {
                const u = -(x - p.x) / p.size, v = (y - p.y) / p.size
                if (Math.abs(u) > p.field.wide / 2 + 1 || Math.abs(v) > 1.6) continue
                const e = far(p.field, u, v), soft = Math.max(0.02, foot / p.size * 0.5 * Math.min(5, 0.8 / Math.max(0.08, -dz))), on = 1 - smooth(-soft, soft, e), halo = Math.exp(-Math.max(0, e) * 5) * 0.12
                r = r * (1 - on * 0.8) + p.color[0] * p.light * (on + halo); g = g * (1 - on * 0.8) + p.color[1] * p.light * (on + halo); b = b * (1 - on * 0.8) + p.color[2] * p.light * (on + halo)
            }
            const lc = lamp ? lamp.color : GOLD
            r += hr0 * (0.03 + dirt); g += hr0 * (0.03 + dirt) * 0.35; b += hr0 * (0.03 + dirt) * 0.1
            r += dirt * (L * lc[0] * 0.5 + sr * 0.8) + sr * 0.05; g += dirt * (L * lc[1] * 0.5 + sg * 0.8) + sg * 0.05; b += dirt * (L * lc[2] * 0.5 + sb * 0.8) + sb * 0.05
            r = r * (1 - fres) + mr * fres; g = g * (1 - fres) + mg * fres; b = b * (1 - fres) + mb * fres
            R = R * (1 - glassy) + r * glassy; G = G * (1 - glassy) + g * glassy; B = B * (1 - glassy) + b * glassy
        }
        if (pane) {
            // The brass that holds the glass.
            const w = 0.075, wide = 0.5 * reach, on = Math.max(0, Math.min(sd + wide, w) - Math.max(sd - wide, 0)) / (2 * wide)
            if (on > 0) {
                const tilt = (sd - w * 0.5) / w * 1.5 * Math.max(0, 1 - wide / (w * 0.42)), nx = (gx > gy ? Math.sign(x - pane.x) : 0) * tilt, ny = (gx > gy ? 0 : Math.sign(y - pane.y)) * tilt, l = 1 / Math.hypot(nx, ny, 1), ux = nx * l, uy = ny * l, uz = l
                const f = -(dx * ux + dy * uy + dz * uz)
                env(o.lights, x, y, 0.02, dx + 2 * f * ux, dy + 2 * f * uy, dz + 2 * f * uz, 0.18 + 0.1 * cloud(GRAIN, x * 0.9, y * 0.9))
                const k = 0.35 + 0.65 * open
                R = R * (1 - on) + on * (last.er * 0.85 + L * 0.02 + sr * 0.1) * k; G = G * (1 - on) + on * (last.eg * 0.62 + L * 0.012 + sg * 0.08) * k; B = B * (1 - on) + on * (last.eb * 0.36 + L * 0.005 + sb * 0.05) * k
            }
        }
        const k = Math.exp(-Math.pow(dist / (o.far ?? 13), 2.4))
        R = R * k + ROOM[0] * (1 - k); G = G * k + ROOM[1] * (1 - k); B = B * k + ROOM[2] * (1 - k)
        out[0] = R; out[1] = G; out[2] = B
    }
}
