// Step two, share: seven lamps have all the light of the theater, and it goes into the lamp of elephant. Step three, mix: the list of each
// token stands before its lamp like a slide of glass, and the light takes it to trunk. The mix goes through the third arch to trunk's list.
import { clamp, lerp, smoothstep, type Node, type Vec } from 'vizmatic/stage'
import type { TableKit, TablePicture, TableThing } from 'vizmatic/tabletop'
import { ADDS, EXACT, SCORES, say, TOKENS, WEIGHTS } from './data'
import { small } from './p1'
import { FLOOR, H, type Ice } from './areas'
import { dive, type Dive } from './dive'
import { words } from './ink'
import { AIR, BLOCKDEEP, boxes, cellColor, inkAt, mixHex, paint, put, SPOTS, stroke } from './paint'
import { ROW, ROWS24 } from './rows'
import { elephant } from './shadows'
import { beam, caption, cloth, COL, E, FLAT, inFrame, label, lampOf, LEFT, MID, name, place, rib, RIGHT, slab, T, token, undecided, up, Y, type Things } from './theater'
import { cells, cue, row } from './times'

const X = COL.map(({ x }) => x), ease = (u: number) => { const c = clamp(u); return c * c * (3 - 2 * c) }
// ── Step two: share ─────────────────────────────────────────────────────────
export const EACH = TOKENS.map((_, i) => cue('share 0 from each', -0.2) + (6 - i) * 0.26), LAMPUP = cue('share 1 rule', -0.1), DROP = TOKENS.map((_, i) => cue('share 1 turns', -0.1) + i * 0.3), EACHLAMP = TOKENS.map((_, i) => cue('share 1 Each lamp', 0) + (6 - i) * 0.12), HUNDRED = cue('share 1 one hundred', -0.1), GUESS = cue('share 1 Your', 0), DRAIN = cue('share 2', -0.04), LEAD = cue('share 3 the lead', -0.1)
export const FLIP = TOKENS.map((_, i) => cue('share 3 A share', 0.25) + (6 - i) * 0.26), RISEICE = cue('share 3', -0.25), MELT = cue('share 3 makes', 0.1), WAYS = cue('share 4 how much', -0.1), GO2 = cue('share 4 Each', 0.05), TRAVEL = cue('share 4 goes', 0.15)
/** Along the lamps and into the one that gets it all, and out again. */
export const LAMPSHOT: Dive = { on: cue('share 0 How', -0.1), in: 1.4, off: cue('share 3', -0.35), out: 1.0 }, WALK: Dive = { on: cue('share 3 A share', -0.35), in: 0.9, off: GO2 - 0.75, out: 1.0 }
/** Where a plate hangs, over its lamp, while the camera goes along the lamps. */
export const NEARLAMP = 133
/** How bright a lamp is when its token has this share, in percent. */
export const bright = (percent: number): number => 0.035 + 0.032 * percent
/** Where a plate is on its way to the arch at the right, and from the arch at the left. */
export const leaves = (t: number, at: number, i: number): number => { const u = clamp((t - at - 0.2 - (6 - i) * 0.17) / 1.35); return u * u * (1.6 - 0.6 * u) }
const comes = (t: number, at: number, i: number): number => { const u = clamp((t - at - (6 - i) * 0.03) / 1.5); return 1 - (1 - u) ** 2.4 }
const HAIR = [0, 2, 3, 5, 6]
/** The first part of a line, `u` of its length. */
function part(points: readonly Vec[], u: number): Vec[] {
    const long = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1])), out: Vec[] = [points[0]!]
    let left = u * long.reduce((a, b) => a + b, 0)
    for (const [i, l] of long.entries()) { const k = Math.min(1, left / l); out.push([lerp(points[i]![0], points[i + 1]![0], k), lerp(points[i]![1], points[i + 1]![1], k)]); left -= l; if (left <= 0) break }
    return out
}
/** The way from each lamp up to trunk, as wide as its share: a band for elephant, hairs for the others. */
export const BAND = 44
function ways(kit: TableKit, on: number, a: number): Things {
    const u = kit.go(on, 1.35), bright_ = a * Math.min(1, 5 * u), groove = { kind: 'socket', come: 'cut', show: bright_ } as const
    paint('ways', (p): Node[] => [
        ...HAIR.map((i) => { const x = T + (i < 4 ? -BAND / 2 - 9 : BAND / 2 + 9); return stroke(part([[X[i]!, 232], [X[i]!, Y.way + BAND / 2 + 9], [x, Y.way + BAND / 2 + 9], [x, 112]], u), '#ffdf9a', 1.8, p.a * 0.85) }),
        // Empty: a channel as wide as the share, with its two edges.
        stroke(part([[E, 226], [E, Y.way], [T, Y.way], [T, 112]], u), '#160d04', BAND, p.a * 0.9),
        ...[-1, 1].map((d) => stroke(part([[E + d * BAND / 2, 226], [E + d * BAND / 2, Y.way - d * BAND / 2], [T - d * BAND / 2, Y.way - d * BAND / 2], [T - d * BAND / 2, 108]], u), '#f0b765', 3.5, p.a * 0.9)),
    ])
    // A groove: down out of the lamp, along, and up to trunk. The light comes later.
    return u * a > 0.01 ? [{ ...groove, id: 'way', x: (E + T) / 2, y: Y.way, w: T - E + BAND + 14, h: BAND + 14 }, { ...groove, id: 'way0', x: E, y: 256, w: BAND + 14, h: 60 }, { ...groove, id: 'way1', x: T, y: 192, w: BAND + 14, h: 156 }, place('ways', { show: a, layer: 0.5 })] : []
}
/** How far the light of the way is up to trunk: it runs when trunk takes. */
export const waysUp = (t: number): number => smoothstep(clamp((t - TAKES - 2.45) / 0.35))
/** What a plate says: a score, or a share. */
export const plateText = (i: number, back: boolean): string => (back ? `${cells('row.weights')[i]} %` : say(SCORES[i]!, 1))
function plate(i: number, o: { x: number; y?: number; share?: boolean; show?: number; k?: number; deep?: number }): TableThing {
    const back = o.share ?? true, k = o.k ?? 1
    if (o.deep === undefined) AIR.delete(`s${i}`); else AIR.set(`s${i}`, o.deep)
    return { kind: 'plate', id: `s${i}`, text: plateText(i, back), size: (back ? 54 : 64) * k, h: 76 * k, w: (back ? (i === 1 ? 184 : 158) : 132) * k, x: o.x, y: o.y ?? Y.num, come: 'cut', show: (o.show ?? 1) * inFrame(o.x) }
}
/** How high the column of a token is while softmax turns its score into its share: 100 percent is as high as 8.1. */
export const melted = (i: number, t: number): number => { const w = ease((t - MELT) / 1.0); return (w < 0.5 ? EXACT[i]! : WEIGHTS[i]! / 100 * 8.1) * (1 - 0.22 * Math.sin(Math.PI * w)) }
/** How bright each lamp is. */
export function lampLight(i: number, t: number): number {
    const go = (at: number, s: number) => smoothstep(clamp((t - at) / s)), w = bright(WEIGHTS[i]!)
    if (t < cue('mix 0', -0.2)) {
        const pulse = 0.55 * Math.exp(-(((t - EACHLAMP[i]! - 0.14) / 0.15) ** 2)) + 0.6 * Math.exp(-(((t - DROP[i]! - 0.62) / 0.14) ** 2)), even = 0.30 * go(DROP[i]! + 0.5, 0.3), out = i === 1 ? go(DRAIN + 0.35, 1.1) : go(DRAIN + 0.06 + 0.11 * Math.abs(i - 1), 0.45)
        return lerp(pulse + even, w, out)
    }
    return w * go(cue('mix 0', 0.5), 1.2)
}
const share: TablePicture = {
    at: cue('share 0', -0.18), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, off = cue('share 4 end', -1.2), calm = up(kit, GUESS, DRAIN, 0.4), struck = up(kit, DRAIN + 0.6, cue('share 3', 0.6), 0.5), dark = go(GO2 - 0.2, 0.4), near = (v: number) => dive(LAMPSHOT, v), out: Things = [cloth(), slab(), ...undecided(0.58 + 0.42 * Math.max(struck, calm * 0.5), { rim: struck, nod: struck })]
        out.push(...TOKENS.map((_, i) => token(i, { lit: 0.9 * (i === 4 ? Math.max(up(kit, cue('share 0 trunk'), cue('share 0 end', -0.2)), up(kit, cue('share 4 trunk'), GO2)) : i === 1 ? Math.max(up(kit, cue('share 1 goes'), cue('share 3', 0.2)), up(kit, cue('share 3 elephant'), FLIP[0]!)) : up(kit, EACH[i]!, EACH[i]! + 0.5, 0.15)) })))
        // The lamps come up. Each score goes down into the lamp of its token, and the lamp glows. Later a plate comes out of each lamp: its share.
        const come_ = go(LAMPUP, 0.8)
        TOKENS.forEach((_, i) => { if (come_ > 0.01) out.push(lampOf(i, lampLight(i, t), { show: come_ })) })
        TOKENS.forEach((_, i) => {
            const u = comes(t, cue('share 0', 0.1), i), gone = leaves(t, TRAVEL, i), high = ease((t - WAYS + 0.35 - (6 - i) * 0.03) / 0.7), fall = clamp((t - DROP[i]!) / 0.62), rise = ease((t - FLIP[i]!) / 0.75)
            if (t < DROP[i]! + 0.62) { const f = fall * fall; out.push(plate(i, { x: X[i]! - 2250 * (1 - u), y: lerp(Y.num, Y.lamp, f) - 46 * Math.sin(Math.PI * Math.min(1, fall * 1.6)), share: false, k: 1 - 0.72 * ease((fall - 0.72) / 0.28), ...(fall > 0 ? { deep: lerp(-1.1, -2.85, ease(fall * 2)) } : {}) })) }
            else if (t > FLIP[i]! && gone < 0.97) out.push(plate(i, { x: gone > 0 ? X[i]! + (1420 - X[i]!) * gone : X[i]!, y: lerp(lerp(Y.lamp, NEARLAMP, rise) - 26 * Math.sin(Math.PI * rise), Y.num, high), k: 0.3 + 0.7 * ease((t - FLIP[i]!) / 0.35), ...(high < 1 ? { deep: lerp(-2.85 + 0.12 * rise, -1.1, high) } : {}) }))
        })
        // SOFTMAX: one letter over each lamp. A score falls past it, and the lamp has its share.
        if (!FLAT) { const s = row('share.softmax'), there = up(kit, s.on - 0.05, s.off - 0.1, 0.35); paint('softmax', (p) => [...'SOFTMAX'].map((c, i) => words(c, 118, mixHex('#8a6a3c', '#ffe3a6', Math.max(0.35, go(DROP[i]! + 0.1, 0.35))), 700, X[i]!, 116, p.a))); if (there > 0.01) out.push(place('softmax', { show: there, layer: 1 })) }
        // Its work in one picture: the ice of two scores melts, and is the amber of two shares, with their numbers.
        const icy = up(kit, RISEICE + 0.1, FLIP[6]! - 0.45, 0.4)
        if (icy > 0.01) for (const i of [1, 6]) { const m = melted(i, t), w = ease((t - MELT) / 1.0); out.push({ kind: 'plate', id: `ld${i}`, text: w < 0.5 ? say(SCORES[i]!, 1) : `${cells('row.weights')[i]!.replace(/ %$/, '')} %`, size: 64, h: 78, w: w < 0.5 ? 136 : i === 1 ? 232 : 204, x: X[i]!, y: FLAT ? -300 + (i === 6 ? 120 : 0) : -100 * (FLOOR + Math.max(0.03, m * H)) - 52, come: 'cut', show: icy } as TableThing) }
        if (t > WAYS - 0.1) out.push(...ways(kit, WAYS, 1 - dark))
        if (t > HUNDRED && t < DRAIN + 0.4) out.push({ kind: 'bracket', id: 'all', x: MID, y: 246, w: RIGHT - LEFT - 20, down: true, on: HUNDRED + 0.2, off: DRAIN - 0.2, ink: '#f1f4ff' })
        out.push(
            label('share.step', MID, Y.label, { weight: 700, show: 1 - go(FLAT ? HUNDRED - 0.6 : LAMPSHOT.on + 0.1, 0.3) }), caption('share.softmax', [230, -342], [150, -300], { on: row('share.softmax').on, off: row('share.softmax').off }, { ink: '#1a1511' }),
            caption('share.hundred', [MID, 330], [0, (v) => lerp(218, 272, ease((v - EACHLAMP[6]! + 0.7) / 0.5))], { ink: '#ffffff', off: DRAIN - 0.35 }, { ink: '#ffffff' }), caption('share.guess', [230, -342], [0, 362], { show: 1 - go(DRAIN - 0.45, 0.35) }), caption('share.lamp', [230, -250], [0, 362], { show: 1 - go(GUESS - 0.05, 0.2) }),
            // The number stays as long as the voice speaks about it: near the lamp, and then on the cloth.
            caption('share.99', [MID, 331], [(v) => (near(v) > 0.5 ? 0 : 290), (v) => (near(v) > 0.5 ? 236 : -226)], { ink: '#ffc04a', on: DRAIN, show: FLAT || t < LAMPSHOT.off ? 1 : clamp((Math.abs(near(t) - 0.5) - 0.16) * 6) }, { ink: (v) => (near(v) > 0.5 ? '#ffc04a' : '#9a5200') }), caption('share.weight', [MID, Y.label + 4], [0, 368], { off: GO2 + 0.1 }, { pill: true }), caption('share.not', [MID, -330], [0, 448], { off: GO2 + 0.1 }, { pill: true }), label('share.go', 470, Y.label + 4, { on: GO2 + 0.35, show: 1 - go(off, 0.35) }),
        )
        return out
    },
}

// ── Step three: mix ─────────────────────────────────────────────────────────
export const MADE = TOKENS.map((_, i) => cue('mix 1 makes', -0.1) + i * 0.13), HANDS = cue('mix 1 what it', 0), TAKES = cue('mix 2 takes', -0.1), BACK = cue('mix 3', 0.05), FIRST_AT = cue('mix 4 first number', -0.1), OF = cue('mix 4 2.43', 0.2), HIT = cue('mix 4 trunk gets', 0.0), PASS = cue('mix 4 gets', 0.15), SIX = cue('mix 4 The other', -0.2), EACHN = cue('mix 5 The same', 0), RESULT = cue('mix 5 the mix', 0.6), LIFTS = cue('mix 6', 0.0), WARM = cue('mix 6 something', -0.1), ON = cue('mix 6 The translator', -0.1)
/** With the light along the way to trunk. Near on one number. Along the two lists that become one. */
export const RIDE: Dive = { on: TAKES - 1.0, in: 1.0, off: BACK, out: 0 }, MACRO: Dive = { on: FIRST_AT - 0.35, in: 1.1, off: PASS + 1.0, out: 1.3 }, OWNAT = cue('mix 6', 0.92), FUSE: Dive = { on: OWNAT, in: 0, off: cue('mix 6 So', 0.55), out: 1.2 }
/** Where the light is on its way from elephant to trunk: 0 is at the lamp, 1 is over trunk. */
export const riding = (t: number): number => ease((t - TAKES - 0.25) / 2.35)
/** The bowl at trunk, where the mix is made, cell by cell. */
export const BOWL = { x: 634, y: Y.way, w: 500, h: 60 } as const
const VALUE = ROWS24[ROW.value(1)]!
/** When each cell of the value of elephant goes, and when it lands: one after the other, faster and faster. */
export const CELLS = VALUE.map((_, k) => { const u = k / 23, at = k === 0 ? PASS : EACHN + (RESULT - EACHN - 0.9) * (1 - (1 - u) ** 1.9); return { at, land: at + (k === 0 ? 1.25 : lerp(1.0, 0.75, u)) } })
export const cellX = (k: number): number => BOWL.x - BOWL.w / 2 + (k + 0.5) * BOWL.w / 24
/** The one number: where it is, and how large. It comes out of the list, is a glass under the lamp, and what is in the glass goes to trunk. */
export function oneAt(t: number): { x: number; y: number; w: number; h: number; size: number } {
    const born = ease((t - FIRST_AT) / 1.0), go = ease((t - PASS) / 1.35)
    return { x: lerp(lerp(E - 94, E, born), cellX(0) + 62, go), y: lerp(lerp(Y.lamp, 287, born), Y.way, go), w: lerp(lerp(8, 170, born), 130, go), h: lerp(lerp(40, 90, born), 56, go), size: lerp(60, 46, go) }
}
/** How full the glass is: the light of the lamp fills it to 99 percent. */
export const filled = (t: number): number => WEIGHTS[1]! / 100 * ease((t - OF) / (HIT - OF))
/** The glass in the solid view: what is dark, what has light, and its rim. */
export function glass(t: number): Ice[] {
    if (t < FIRST_AT - 0.02 || t > EACHN + 0.6) return []
    const g = oneAt(t), born = ease((t - FIRST_AT) / 1.0), gone = ease((t - PASS) / 1.35), left = t > PASS, level = filled(t), out: Ice[] = [], y = lerp(-2.70, -2.80, born) - 0.35 * Math.sin(Math.PI * born), half = 0.26 * Math.max(0.25, born)
    const box = (x0: number, x1: number, z0: number, z1: number, light: number, kind: Ice['kind'], o: { y?: number; half?: number; word?: Ice['word'] } = {}): void => { if (light > 0.01 && x1 - x0 > 0.002 && z1 - z0 > 0.002) out.push({ x0, x1, z0, z1, y: o.y ?? y, half: o.half ?? half, light, kind, ...(o.word ? { word: o.word } : {}) }) }
    const still = oneAt(Math.min(t, PASS)), x0 = (still.x - still.w / 2) / 100, x1 = (still.x + still.w / 2) / 100, z0 = -(still.y + still.h / 2) / 100, z1 = -(still.y - still.h / 2) / 100, mid = (z0 + z1) / 2, zl = lerp(z0, z1, left ? 0 : level), stays = 1 - clamp((t - PASS - 1.0) / 0.6), says = clamp((born - 0.75) / 0.2), cap = 0.30 * (still.w / 170)
    // A glass: its rim, what is empty, what is full. What is full is another number.
    const rim = 0.42 * stays, e = 0.016, full = clamp((t - HIT + 0.1) / 0.15), word = (text: string, a: number, at: number): Ice['word'] => [text, a, cap, mid - at]
    if (rim > 0.01) { box(x0 - e, x0, z0 - e, z1 + e, rim, 2); box(x1, x1 + e, z0 - e, z1 + e, rim, 2); box(x0, x1, z0 - e, z0, rim, 2); box(x0, x1, z1 + 0.004, z1 + e, rim, 2) }
    box(x0, x1, zl, z1, stays, 1.4, left ? {} : { word: word('2.43', says * (1 - full), (zl + z1) / 2) })
    if (level > 0.004 && !left) box(x0, x1, z0, zl, 1.0 + 0.5 * Math.exp(-(((t - HIT) / 0.16) ** 2)), 3, { word: word(t > HIT + 0.02 ? '2.41' : '2.43', says * Math.abs(1 - 2 * full), (z0 + zl) / 2) })
    if (left) box((g.x - g.w / 2) / 100, (g.x + g.w / 2) / 100, -(g.y + g.h / 2 * level) / 100, -(g.y - g.h / 2 * level) / 100, (1.0 + 0.35 * Math.sin(Math.PI * gone)) * (1 - clamp((t - EACHN - 0.1) / 0.5)), 3, { y: lerp(-2.8, -2.32, gone) - 0.3 * Math.sin(Math.PI * gone), half: lerp(0.26, 0.16, gone), word: ['2.41', 1, lerp(0.30, 0.23, gone), 0] })
    return out
}
const lists = (kit: TableKit, a: number): Things => TOKENS.map((_, i) => rib(`rib${i}`, i, X[i]!, Y.list, 1, { show: a, lit: 0.8 * up(kit, MADE[i]! - 0.25, MADE[i]! + 0.6, 0.2) }))
/** The value of each token: a list, before its lamp. */
function values(t: number, kit: TableKit): Things {
    const out: Things = []
    TOKENS.forEach((_, i) => { const open = kit.go(MADE[i]! + 0.1, 0.55); if (t > MADE[i]!) out.push(rib(`ribv${i}`, ROW.value(i), X[i]! + (i === 1 ? 10 * up(kit, HANDS, TAKES, 0.4) : 0), Y.lamp, Math.max(0.06, open), { w: 196, h: 50, depth: -2.66, glow: i === 1 ? 0.75 * Math.min(1.2, lampLight(1, t)) * kit.go(MADE[1]! + 0.5, 0.5) : 0.10 + 0.25 * up(kit, MADE[i]! + 0.2, HANDS + 0.6, 0.3), lit: 0 })) })
    return out
}
function stage(t: number, kit: TableKit): Things {
    const out: Things = [cloth(), slab(), ...TOKENS.map((_, i) => token(i, { lit: 0.9 * (i === 1 ? Math.max(up(kit, cue('mix 0 elephant'), cue('mix 1')), up(kit, HANDS, cue('mix 3', -0.3)), up(kit, FIRST_AT, OF)) : i === 4 ? Math.max(up(kit, cue('mix 0 trunk'), cue('mix 1')), up(kit, TAKES + 2.2, cue('mix 3'), 0.5)) : 0) }))]
    TOKENS.forEach((_, i) => out.push(lampOf(i, lampLight(i, t))))
    out.push(...values(t, kit))
    return out
}
const mixA: TablePicture = {
    at: cue('mix 0', -0.18), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, run = riding(t), out: Things = [...stage(t, kit), ...undecided(0.58 + 0.3 * go(TAKES + 1.0, 0.8), { rim: 0.8 * go(TAKES + 1.1, 0.8), nod: go(TAKES + 1.2, 0.7) })]
        TOKENS.forEach((_, i) => out.push(plate(i, { x: X[i]! - 2250 * (1 - comes(t, cue('mix 0', 0.1), i)), show: t > TAKES ? (i === 1 ? 1 : 1 - 0.5 * go(TAKES, 0.4)) : 1 })))
        if (t > cue('mix 1') - 0.4) out.push(...lists(kit, go(cue('mix 1', -0.2), 0.5) * (1 - 0.6 * go(HANDS, 0.5))))
        if (t > cue('mix 0', 1.2)) out.push(...ways(kit, cue('mix 0', 1.3), 1))
        if (run > 0.002) out.push(beam('run', [E, Y.way], [lerp(E, T, run), Y.way], 0.99, { width: 34, come: 'cut', show: FLAT ? 1 : 0.55 }))
        out.push(label('mix.step', MID, Y.label + 6, { weight: 700, off: cue('mix 1 makes', -0.1) }), caption('mix.value', [MID, Y.label + 6], [0, 350], {}, { pill: true }), name('value', Y.lamp, MADE[0]! + 0.2, TAKES - 0.6))
        return out
    },
}
/** The frame of the hook: the light from the start. Now one can say what it is. */
const again: TablePicture = {
    at: BACK, by: 'cut',
    things: (t, kit) => small({ kit, open: 1, light: [[0, 1, 1]], shadow: (a) => [put(elephant(inkAt(a * 0.8), {}), 30, -36, 1.12)] })
        .map((one) => (one.kind === 'block' && (one.id === 'h1' || one.id === 'h4') ? { ...one, lit: 0.9 * (one.id === 'h1' ? kit.go(cue("mix 3 elephant's", -0.1), 0.3) : kit.go(cue('mix 3 to trunk', -0.1), 0.3)) } : one))
        .concat([label('mix.light', 78, 358)]),
}
const mixB: TablePicture = {
    at: cue('mix 4', -0.1), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, out: Things = [...stage(t, kit), ...undecided(0.36 * (1 - go(FIRST_AT, 0.4)) + 0.22)]
        const others = go(SIX + 0.2, 0.4), down = go(FIRST_AT + 0.4, 0.8) * (1 - go(OF - 0.15, 0.7))
        // The attention weight of elephant hangs over its lamp: so much of the glass gets light.
        TOKENS.forEach((_, i) => { if (i !== 1) out.push(plate(i, { x: X[i]!, show: 0.5 + 0.5 * up(kit, SIX - 0.1, cue('mix 5', 0.2)) })) })
        out.push({ ...plate(1, { x: X[1]!, y: lerp(Y.num, NEARLAMP + 6, down), ...(down > 0.004 ? { deep: lerp(-1.1, -2.75, ease(down * 2.5)) } : {}) }), layer: 3 } as TableThing)
        out.push({ kind: 'socket', id: 'bowl', x: BOWL.x, y: BOWL.y, w: BOWL.w + 22, h: BOWL.h + 18, come: 'cut', show: go(cue('mix 4', 0.2), 0.5), lit: 0.7 * up(kit, RESULT + 0.3, LIFTS, 0.4) })
        // The first number, from the list to the bowl. The solid view has it as a glass (glass()), the flat one as a cell that one can read.
        const one = oneAt(t)
        if (t > FIRST_AT - 0.05 && t < RESULT && FLAT) out.push({ kind: 'vector', id: 'one', values: [t > HIT ? 2.41 : 2.43], digits: 2, max: 2.6, ...one, come: 'cut', layer: 2, show: 1 - go(EACHN + 0.5, 0.5) })
        // Then each number: the cells go one after the other under the weight, and the mix grows in the bowl.
        paint('flow', (p) => CELLS.flatMap(({ at, land }, k) => { if (k === 0 || t < at || t > land) return []; const s = ease((t - at) / (land - at)), from = E - 98 + (k + 0.5) * 196 / 24, down = smoothstep(clamp(s * 5)); return boxes([[lerp(from, cellX(k), s), lerp(Y.lamp + 10, Y.way, down), 17, 40]], cellColor(Math.max(-1, Math.min(1, VALUE[k]! / 1.6))), p.a, 4) }))
        if (t > EACHN) out.push(place('flow', { layer: 1 }))
        const landed = CELLS.filter(({ land }) => t >= land).length
        if (landed > 0) out.push(rib('ribm', ROW.mix, BOWL.x, BOWL.y, landed / 24, { w: BOWL.w, h: 48, depth: -2.12, roll: false, lit: 0.5 + 0.8 * up(kit, RESULT + 0.3, LIFTS + 0.2, 0.4), glow: 0.4 * go(RESULT, 0.6), show: 1 - go(LIFTS + 0.25, 0.4) }))
        // Near on the number the words lie on the dark board. From afar they stand on the cloth.
        const turn = MACRO.off + 0.6, inMacro = t < turn && !FLAT, apart = FLAT ? 1 : clamp(Math.abs(t - turn) / 0.25)
        const said = (id: string, y: number, screen: number): TableThing => (inMacro ? caption(id, [-400, y], [0, screen], { show: apart }, { pill: true }) : label(id, -400, y, { align: 'left', show: apart }))
        out.push(said('mix.first', -332, 326), said('mix.elephant', -240, 426), label('mix.others', -400, -156, { align: 'left', show: others * (FLAT ? 1 : clamp((t - turn) / 0.3)) }), label('mix.mix', BOWL.x, Y.label + 7, { off: LIFTS - 0.05 }), name('value', Y.lamp, 0, EACHN))
        return out
    },
}
/** Beyond the arch: trunk, with its own list. The block stands at the start of its list, the mix runs along it, and each cell becomes another one as it passes. */
export const OWN = { x: 152, y: 232, w: 1400, h: 92, block: -706, mix: 120, mixW: 400, mixH: 58 } as const
/** The seven lists go up together through steps that we skip, and then there is the word. */
export const ALL = cue('mix 6 all seven', -0.3), PICKS = cue('mix 6 picks', 0), WORD = { x: 330, y: -212 } as const
/** When the mix is over each cell of the list, and when the cell is another one. */
export const CELLDOWN = ADDS.map((_, k) => { const at = OWNAT + 0.95 + k * 0.078; return { at, down: at + 0.12 } })
export const ownX = (k: number): number => OWN.x - OWN.w / 2 + (k + 0.5) * OWN.w / 24
/** Where the front of the mix is: it comes out of the arch at the left and runs along the list. */
export function mixFront(t: number): number { const first = CELLDOWN[0]!.at, last = CELLDOWN[23]!.at, cell = OWN.w / 24; return t < first ? lerp(-1340, ownX(0), clamp((t - OWNAT + 0.25) / (first - OWNAT + 0.25))) : ownX(0) + (t - first) / (last - first) * 23 * cell }
/** The light between the mix and each cell: x, y, how bright. */
export function fusing(t: number): { x: number; y: number; v: number; light: number; a: number }[] {
    return CELLDOWN.map(({ at, down }, k) => ({ x: ownX(k), y: OWN.mix, v: ADDS[k]!, light: clamp((t - at + 0.18) / 0.15) * (1 - clamp((t - down) / 0.40)), a: 0 }))
}
const own: TablePicture = {
    at: OWNAT, by: 'cut',
    things: (t, kit) => {
        const { go } = kit, french = cue('mix 6 French', 0), trunk = go(PICKS + 0.5, 1.1), done = CELLDOWN.filter(({ down }) => t >= down).length, small_ = go(ON - 0.35, 0.8), out: Things = [cloth(), slab(false), ...undecided(0.55 + 0.45 * go(ON, 0.6), { x: -470, y: -150, k: 0.78, trunk, rim: up(kit, PICKS + 0.3, PICKS + 1.6, 0.4), nod: up(kit, french, 1e6, 0.6) * 0.6 })]
        const gone = (i: number) => ease((t - ALL - 0.1 * Math.abs(i - 3)) / 1.3)
        // The block of trunk goes up over the edge of the stage, and then back to its place in the row.
        BLOCKDEEP.set('b4o', lerp(-2.3, -1.1, smoothstep(clamp((small_ - 0.55) / 0.3))))
        // Trunk and its list. Then the other six come, each with its own list, and all seven go up to the cloth.
        TOKENS.forEach((_, i) => {
            const come = i === 4 ? 1 : go(ON + 0.40 + i * 0.04, 0.4)
            if (come > 0.01) out.push(i === 4 ? { kind: 'block', id: 'b4o', text: 'trunk', size: 64, h: lerp(118, 124, small_), w: kit.wide('trunk', 64) + 44, x: lerp(OWN.block, X[4]!, small_), y: lerp(lerp(OWN.y, -36, ease(small_ * 1.9)), Y.block, ease((small_ - 0.55) * 2.2)), come: 'cut', lit: 0.9 * Math.max(up(kit, OWNAT + 0.2, WARM, 0.3), up(kit, WARM, ON + 0.4, 0.3)) } : token(i, { show: come, y: Y.block + 60 * (1 - come), lit: 0.6 * up(kit, ALL, PICKS, 0.4) }))
            const g = gone(i), x = lerp(i === 4 ? lerp(OWN.x, X[4]!, small_) : X[i]!, WORD.x + (i - 3) * 40, g), y0 = i === 4 ? lerp(OWN.y, 150, small_) : 150, y = lerp(y0, WORD.y, g) - 110 * Math.sin(Math.PI * g), w = lerp(i === 4 ? lerp(OWN.w, 214, small_) : 214, 52, g), h = lerp(i === 4 ? lerp(OWN.h, 46, small_) : 46, 104, g), show = (i === 4 ? 1 : go(ON + 0.45 + i * 0.04, 0.35)) * (1 - ease((g - 0.78) / 0.22)), deep = lerp(-2.16, -1.35, ease(g * 1.4)) - 0.8 * Math.sin(Math.PI * g)
            if (i === 4 && t < ON - 0.35) return
            if (show > 0.01) out.push(rib(`ribu${i}`, i === 4 ? ROW.after : i, x, y, 1, { w, h, depth: deep, roll: false, show, lit: 0.35 + 0.5 * g, glow: 0.15 + 0.5 * g, layer: 2 }))
        })
        if (t < ON - 0.35) {
            // The mix runs along the list, from its first cell to the last one. It is light, and it is named.
            const front = mixFront(t), x = front - OWN.mixW / 2, there = 1 - go(CELLDOWN[23]!.at + 0.05, 0.4)
            out.push(rib('ribo', ROW.before, OWN.x, OWN.y, 1, { w: OWN.w, h: OWN.h, depth: -2.1, roll: false, lit: 0.15 }))
            if (done > 0) out.push(rib('ribp', ROW.after, OWN.x, OWN.y, done / 24, { w: OWN.w, h: OWN.h, depth: -2.16, roll: false, lit: 0.30 + 0.35 * Math.exp(-Math.max(0, t - CELLDOWN[23]!.down) * 2), glow: 0, layer: 1 }))
            if (there > 0.01) out.push(rib('ribq', ROW.mix, x, OWN.mix, 1, { w: OWN.mixW, h: OWN.mixH, depth: -2.45, roll: false, show: there, lit: 0.7, glow: 0.95, layer: 3 }), name('mix', OWN.mix, OWNAT - 1, CELLDOWN[23]!.at + 0.2, { x: x - OWN.mixW / 2 - 66, w: 124, h: 66, size: 48, show: inFrame(x - OWN.mixW / 2 - 66, 62), come: 'cut', layer: 3 }))
            paint('bits', (p) => fusing(t).flatMap(({ x: cx, light }) => (light < 0.02 ? [] : boxes([[cx, (OWN.mix + OWN.y) / 2, OWN.w / 24 - 6, 40]], '#ffd98a', p.a * light * 0.7))))
            out.push(place('bits', { layer: 2 }))
            // Then each cell lights by how much it has changed.
            const warm = up(kit, WARM + 0.1, ON - 0.1, 0.5)
            paint('warm', (p) => ADDS.flatMap((v, k) => boxes([[ownX(k), OWN.y, OWN.w / 24 - 5, OWN.h - 8]], '#ffd98a', p.a * Math.min(1, Math.abs(v) / 0.74) ** 1.3, 5)))
            out.push(place('warm', { show: warm, layer: 3 }))
        }
        // The word.
        const born = kit.snap(PICKS, { life: 0.5, over: 0.06 })
        if (t > PICKS - 0.05) out.push({ kind: 'block', id: 'word', text: 'trompe', size: 84 * Math.max(0.3, born), w: 386 * Math.max(0.3, born), h: 150 * Math.max(0.3, born), x: WORD.x, y: WORD.y, come: 'cut', lit: 0.9 * Math.max(0.35, 1 - go(PICKS + 1.2, 0.8)) } as TableThing)
        out.push(caption('mix.added', [OWN.x, 332], [0, 372], { off: ON - 0.1 }, { pill: true }), label('mix.trompe', WORD.x, -92, { show: go(PICKS + 0.75, 0.35) }), label('mix.all', OWN.x - 60, 320))
        return out
    },
}
export const PICTURES3: TablePicture[] = [share, mixA, again, mixB, own]
SPOTS.push(
    [cue('share 0'), null], [GUESS, ['b1', 'fl1', 's1', 'share.guess', 'share.hundred', 'all', 'fl0', 'fl2', 'fl3', 'fl4', 'fl5', 'fl6', 's0', 's2', 's3', 's4', 's5', 's6', 'board']], [cue('share 3', 0), null],
    [LEAD - 0.4, ['b1', 'b6', 'ld1', 'ld6', 's1', 's6', 'fl1', 'share.99', 'board', 'ices']], [FLIP[6]! - 0.1, null],
    [cue('mix 2 Trunk'), ['b1', 'b4', 's1', 'fl1', 'ribv1', 'run', 'name.value', 'mix.value']], [BACK, null], [FIRST_AT, ['b1', 'fl1', 'ribv1', 'one', 's1', 'mix.first', 'mix.elephant', 'bowl', 'board', 'name.value']], [SIX - 0.3, null],
)
