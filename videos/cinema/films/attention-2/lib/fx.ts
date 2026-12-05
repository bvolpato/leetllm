// The set pieces, as numbers of the time: the light that drains, the snow that stands still, pillars of light, sparks, snow that slides off
// the roof, arches, lamps. setpieces.md says what each one is. The place (place.ts) and the points (show.ts) draw them.
import { clamp, lerp, seededRandom, smoothstep, type Vec3 } from 'vizmatic/stage'
import { CUT, EXACT, WEIGHTS } from './data'
import { ices as boxes_, type Ice } from './areas'
import { ARCHES, BLOCKS_AT, channel, RIDDLE, SHUT, TRUNKUP } from './p1'
import { BAR1, BAR2, DEEP, EIGHT, ELEPHANT, FILL, FLOOR, GO, H, MATCH, PER1, PERIOD, PILLAR, POUR1, poured, PSTAMP, S, TAKE, W } from './areas'
import { ASKS, HOPS, KEYS_AT, LEAVE, QUERIES, queryAt, UNROLL } from './p2'
import { ALL, BACK, CELLDOWN, cellX, DRAIN, EACHN, FIRST_AT, FLIP, FUSE, fusing, glass, GO2, GUESS, HIT, lampLight, LAMPUP, LEAD, LIFTS, MADE, melted, MELT, mixFront, OF, ON, oneAt, OWN, OWNAT, ownX, PASS, PICKS, RIDE, RISEICE, riding, SIX, TAKES, WARM, WAYS, WORD } from './p3'
import { A, ASKED, B, cutLight, DEAL, DOWN, DOWN2, halves, IN, IN2, LAMP, lampPath, OUT, RISES, SLAM2, slideLight, USUAL, WAY2 } from './p4'
import { ANSWERS, ARCS, ASKS2, DOORS, handed, KEYX, MEETS, N49, RECAP, recapColumn, recapLamp, UP } from './p5'
import { ROW, ROWS24 } from './rows'
import { COL, Y } from './theater'
import { AGAIN, cue, LAND, NAMED, NAMEOFF, RISE, RUNS, SLAM } from './times'

const go = (t: number, at: number, s = 0.6) => smoothstep(clamp((t - at) / s)), bump = (t: number, on: number, off: number, a = 0.4, b = a) => Math.min(go(t, on, a), 1 - go(t, off, b))
const sq = (v: number) => v * v, X = COL.map(({ x }) => x / 100), WAYZ = -Y.way / 100, LAMPZ = -Y.lamp / 100
const flicker = (d: number) => (d > 0 && d < 1.6 ? 0.85 * Math.exp(-d * 1.7) * smoothstep(clamp(1.4 * (Math.sin(d * 41) + 0.8 * Math.sin(d * 23.7)) + 0.4)) : 0)
const DARK: readonly (readonly [size: number, on: number, off: number, a: number, b: number])[] = [
    [0.50, RIDDLE.lift, RIDDLE.pick + 0.6, 0.7, 1.2], [0.34, cue('hook 3'), cue('hook 4 writes'), 1.0, 0.9], [0.62, NAMED - 0.8, NAMEOFF - 0.2, 0.8, 0.2],
    [0.35, MATCH.tall - 0.2, cue('compare 3', -0.4), 0.7, 0.8], [0.84, ASKS + 0.5, POUR1, 0.9, 1.2], [0.36, POUR1, PER1 - 0.6, 0.8, 0.6], [0.80, PER1 - 0.7, PSTAMP + 0.5, 0.7, 0.8], [0.30, PSTAMP, cue('share 0', -0.2), 0.8, 0.6],
    [0.42, cue('share 0', -0.2), LAMPUP + 0.5, 0.3, 0.8], [0.62, LAMPUP, DRAIN + 0.3, 1.2, 0.4], [0.93, DRAIN + 0.05, cue('share 3', -0.3), 0.9, 1.4], [0.60, cue('share 3', -0.6), GO2 + 1.2, 1.0, 0.8],
    [0.34, cue('mix 0', -0.2), BACK, 0.3, 0.2], [0.55, TAKES - 0.3, BACK, 0.7, 0.1], [0.36, BACK, cue('mix 4'), 0.1, 0.2], [0.38, cue('mix 4', -0.1), LIFTS + 1, 0.2, 0.4], [0.55, SIX - 0.4, cue('mix 5', 0.3), 0.5, 0.6], [0.46, WARM - 0.2, ON + 0.6, 0.6, 0.8],
    [0.42, ASKED[0], ASKED[1], 0.5, 0.4], [0.34, cue('cut 0'), cue('cut 1'), 0.2, 0.2], [0.60, DEAL - 0.1, cue('cut 1 So'), 0.6, 0.9], [0.34, cue('cut 1', -0.1), USUAL, 0.2, 0.8],
    [0.30, cue('scale 0', -0.2), ARCS, 0.4, 0.4], [0.80, ARCS - 0.2, UP + 0.6, 0.7, 0.2], [0.40, ASKS2 - 0.3, cue('recap 2 end', 1.5), 0.8, 0.8],
]
/** How much of the light of the theater is gone, so that one thing is seen. */
export const drain = (t: number): number => DARK.reduce((v, [size, on, off, a, b]) => (t > on && t < off + b ? Math.max(v, size * bump(t, on, off, a, b)) : v), Math.max(flicker(t - SLAM), flicker(t - SLAM2)))
/** The snow stands still at a cut, and while the viewer guesses. */
const still = (t: number): number => Math.max(bump(t, SLAM - 0.5, SLAM + 1.5, 0.2, 0.8), bump(t, SLAM2 - 0.1, SLAM2 + 1.2, 0.15, 0.8), 0.85 * bump(t, cue('share 1 elephant', 0.5), DRAIN + 1.6, 0.7, 1.2))
const CLOCK = (() => { const all = new Float32Array(360 * 30); let v = 0; for (let i = 0; i < all.length; i++) { all[i] = v; v += (1 - still(i / 30)) / 30 } return all })()
/** The time of the snow. */
export function snowTime(t: number): number { const f = clamp(t * 30, 0, CLOCK.length - 2), i = Math.floor(f); return lerp(CLOCK[i]!, CLOCK[i + 1]!, f - i) }
/** Snow slides off the roof: how far, and the pieces that fall before the theater. */
const SLIPS = [SLAM + 0.14, SLAM2 + 0.14]
export const slip = (t: number): number => SLIPS.reduce((v, at) => (t > at && t < at + 30 ? Math.max(v, clamp((t - at) / 1.5) ** 2) : v), 0)
/** How much the cloth is dark: in the riddle only the three pools of light are lit, the name is snow on a dark cloth, and the arcs stand before a dark one. */
export const clothDim = (t: number): number => lerp(1, 0.34, bump(t, RIDDLE.lift, RIDDLE.pick, 0.8, 1.3)) * (t < NAMEOFF ? lerp(1, 0.085, 0.55 * go(t, AGAIN + 0.2, 1.2) + 0.45 * go(t, NAMED - 0.8, 0.75)) : 1) * lerp(1, 0.16, bump(t, ARCS - 0.2, UP + 2, 0.7)) * lerp(1, 0.30, Math.max(bump(t, ASKS + 0.5, POUR1 + 0.2, 1.0, 1.2), bump(t, PER1 - 0.7, PSTAMP + 0.5, 0.7, 0.8)))
/** The light that the block throws on the cloth: where (in units of the drawing), how wide, how strong. */
export const throws = (t: number): number[][] => (t < RIDDLE.lift || t > RIDDLE.pick + 2 ? [] : RIDDLE.on.map((on, i) => [RIDDLE.x[i]! / 100, 1.42, 2.62, go(t, on - 0.25, 0.5) * (1 - go(t, RIDDLE.pick + (i === 0 ? 0.2 : 0), 0.9))]))
/** A question mark of light: x, z, how large, how strong, and how deep it stands. */
export function asked(t: number): number[] {
    const bob = 0.06 * Math.sin(t * 2.2)
    if (t < RISE) return [BLOCKS_AT[4]![0], 0.15 + bob, 1.25, bump(t, cue('hook 1 riddle', -0.15), RIDDLE.on[0]! - 0.3, 0.35, 0.4), -1.75]
    if (t < cue('mix 0')) return [X[1]!, -1.14 + 0.5 * bob, 0.78, bump(t, GUESS + 0.1, DRAIN - 0.15, 0.4, 0.25), -2.3]
    if (t < cue('swap 0')) return [(X[1]! + X[4]!) / 2, WAYZ + 0.5 + 0.3 * bob, 0.58, bump(t, cue('mix 0 What', 0), cue('mix 1 Each', 0.2), 0.4), -2.75]
    return [-3.05, 2.75 + bob, 1.4, bump(t, ASKED[0] + 0.1, ASKED[1] - 0.15, 0.4, 0.25), -1.75]
}
/** The arches: x, y, which sign, how much light. */
export function arches(kind: string | undefined, t: number): number[][] {
    if (kind === 'map') return ARCHES.x.map((x, i) => [x / 100, -16.5, i, 0.75 * go(t, ARCHES.lit[i]!, 0.6) + 0.9 * Math.exp(-sq((t - ARCHES.named[i]! - 0.15) / 0.22))])
    if (kind === 'recap') return ARCHES.x.map((x, i) => [x / 100, -16.5, i, 0.62 * go(t, RECAP.lit[i]!, 0.6) + 0.8 * Math.exp(-sq((t - RECAP.lit[i]! - 0.25) / 0.22)) + (i === 2 ? 1.2 * go(t, RECAP.through, 0.8) : 0)])
    if (kind === 'to') return [[13.6, -2.5, 0, go(t, cue('same 2 All seven', -0.2), 0.8)]]
    if (kind === 'from') return [[-13.6, -2.5, 0, 1 - 0.8 * go(t, cue('compare 0', 1.6), 2)], [13.6, -2.5, 1, go(t, GO - 0.3, 0.8)]]
    if (kind === 'share') return [[-13.6, -2.5, 1, 1 - 0.8 * go(t, cue('share 0', 1.6), 2)], [13.6, -2.5, 2, go(t, GO2 - 0.3, 0.8)]]
    if (kind === 'mix') return [[-13.6, -2.5, 2, 1 - 0.8 * go(t, cue('mix 0', 1.6), 2)]]
    if (kind === 'out') return [[13.6, -2.5, 2, go(t, cue('mix 5', 2), 0.8)]]
    return []
}
/** When the front of the stage has nothing on it: then it has the light of the hour and grains of snow. */
const BARE: readonly (readonly [number, number])[] = [[cue('same 0', -0.4), UNROLL[0]!], [GO + 0.6, LAMPUP + 0.2], [GO2 + 0.6, cue('mix 0', 0.6)], [ON + 0.6, cue('swap 0', -0.2)], [ARCS - 1, UP + 1]]
export const bare = (t: number): number => BARE.reduce((v, [on, off]) => Math.max(v, bump(t, on, off, 0.8, 0.8)), 0)
/** Through the arch into its light, and out of it. */
export const PORTALS = [cue('compare 0', -0.18), cue('share 0', -0.18), cue('mix 0', -0.18), OWNAT, cue('recap 2', -0.12)]
export const white = (t: number): number => PORTALS.reduce((v, at, i) => Math.max(v, bump(t, at - (i === 2 || i === 3 ? 0.30 : 0.42), at, i === 2 || i === 3 ? 0.30 : 0.42, i === 2 || i === 3 ? 0.38 : 0.5)), 0)
/** The door of light of this time: which one, how far what is carried is through it, from 0 to 1, and how bright the light is. */
export function door(t: number): { i: number; u: number; a: number } | null { const i = PORTALS.findIndex((at) => t > at - 0.6 && t < at + 0.6); return i < 0 ? null : { i, u: clamp((t - PORTALS[i]! + 0.6) / 1.2), a: clamp(white(t) * 1.7) } }
export const LASTDOOR = PORTALS[4]!
/** Where the middle of the drawing on the front is: it goes with the plates when they travel. */
export const shift = (t: number): number => (t > GO && t < PORTALS[1]! ? 6 * go(t, GO + 0.5, 1.2) : t > GO2 && t < PORTALS[2]! ? 6 * go(t, cue('share 4 end', -1.35), 0.6) : 0)
/** The lamps of the stage: x, height, how bright, how much of it is there. */
export const lamps = (kind: string | undefined, t: number): number[][] => (kind === 'recap' ? [0, 1, 2, 3, 4, 5, 6].map((i) => [DOORS.x[1], DOORS.lamp + 0.66 * (1 - i), recapLamp(i, t), go(t, RECAP.lit[1]!, 0.5)]) : kind === 'swap' ? [[A.noun / 100, -LAMP / 100, slideLight('elephant', t), 1], [B.noun / 100, -LAMP / 100, slideLight('camel', t), 1]] : kind ? X.map((x, i) => [x, LAMPZ, kind === 'cut' ? cutLight(i, t) : lampLight(i, t), kind === 'share' ? go(t, LAMPUP, 0.8) : 1]) : [])

// ── Pillars: the scores, as light ───────────────────────────────────────────
export interface Pillar { x: number; z: number; high: number; strong: number; warm: number }
export function pillars(t: number): Pillar[] {
    const out: Pillar[] = []
    if (t < cue('share 0', -0.2)) return out // the columns of step one are ice (areas.ts)
    if (t < cue('mix 0')) {
        // The shaft of light that has all of it.
        const all = bump(t, DRAIN + 0.75, LEAD - 0.2, 0.8, 1.0)
        if (all > 0.01) out.push({ x: X[1]!, z: -1.5, high: 7.6, strong: 0.95 * all, warm: 1 })
    }
    return out
}

/** The way of each score from the top of its column to the end of its lamp. */
export function scoreWay(i: number, u: number): Vec3 { return [lerp(KEYX(i), DOORS.x[1] - 0.78, u), DOORS.y - 0.3, lerp(DOORS.foot + EXACT[i]! * H, DOORS.lamp + 0.66 * (1 - i), u) + 0.7 * Math.sin(Math.PI * u)] }
/** The columns of ice, in the scale of step one. 100 percent is as high as 8. The glass of step three. After the cut the shares are amber, like the lamps that they come from. */
export function ices(t: number): Ice[] {
    if (t < cue('share 0', -0.2)) return boxes_(t)
    const one = (i: number, high: number, light: number, kind: 0 | 3): Ice => ({ x0: X[i]! - W / 2, x1: X[i]! + W / 2, z0: FLOOR, z1: FLOOR + Math.max(0.03, high * H), y: DEEP, half: 0.30, light, kind })
    if (t < cue('mix 0')) {
        // The lead of elephant: two scores, and the two shares that they become.
        // The ice of a score melts in its own light, and what is left is amber: a share.
        const on = bump(t, RISEICE, FLIP[6]! - 0.45, 0.4, 0.4), amber = t > MELT + 0.5
        return on < 0.01 ? [] : [1, 6].map((i) => one(i, melted(i, t) * Math.min(1, on * 1.2), (0.85 + 1.1 * Math.exp(-(((t - MELT - 0.5) / 0.22) ** 2))) * on, amber ? 3 : 0))
    }
    if (t < cue('swap 0')) return glass(t)
    // The answer: the score over its key, and what goes from door to door.
    if (t > cue('recap 0', -0.3)) {
        const b = handed(t)[1], [, x2, x3] = DOORS.x, all: Ice[] = [], y = DOORS.y, box = (x: number, z: number, w: number, h: number, light: number, kind: 0 | 3, word?: string, cap = 0.2): void => { if (light > 0.02 && h > 0.01) all.push({ x0: x - w / 2, x1: x + w / 2, z0: z - h / 2, z1: z + h / 2, y: y - (word ? 0.2 : 0.1), half: 0.2, light, kind, ...(word ? { word: [word, 1, cap, 0] as const } : {}) }) }
        // All seven scores, at their true heights. Each one goes to its lamp.
        X.forEach((_, i) => { const high = EXACT[i]! * H * recapColumn(t, i), a = handed(t, i)[0]; if (t > MEETS[i]! + 0.05) all.push({ x0: KEYX(i) - 0.17, x1: KEYX(i) + 0.17, z0: DOORS.foot, z1: DOORS.foot + Math.max(0.03, high), y, half: 0.2, light: 0.95 + 0.9 * Math.exp(-sq((t - MEETS[i]! - 0.4) / 0.25)), kind: 0 }); if (a > 0 && a < 1) { const q = scoreWay(i, a); box(q[0], q[2], 0.26, Math.max(0.05, 0.085 * EXACT[i]!), 1.2, 0) } })
        if (b > 0 && b < 1) box(lerp(x2!, x3!, b), lerp(DOORS.lamp, DOORS.list, b) + 0.9 * Math.sin(Math.PI * b), lerp(0.8, 1.1, b), 0.5, 1.2, 3, '99 %', 0.20)
        return all
    }
    // After the cut, the six have it all.
    const six = bump(t, DEAL + 1.2, RISES, 0.8, 0.8)
    return six < 0.01 ? [] : X.flatMap((_, i) => (i === 1 ? [] : [one(i, CUT[i]! / 100 * 8.1 * six, 0.8 * six, 3)]))
}

// ── Sparks ──────────────────────────────────────────────────────────────────
const rand = seededRandom(23), N = 1000, R = Array.from({ length: N }, () => [rand(), rand(), rand(), rand(), rand()] as const)
/** A thousand sparks, shared as the shares are. */
function shared(parts: readonly number[]): number[] {
    const exact = parts.map((v) => v * 10), low = exact.map(Math.floor), rest = exact.map((v, i) => [v - low[i]!, i] as const).sort((a, b) => b[0] - a[0])
    for (let k = 0, left = N - low.reduce((a, b) => a + b, 0); k < left; k++) low[rest[k % 7]![1]]!++
    return low.flatMap((n, i) => Array.from({ length: n }, () => i)).sort((a, b) => ((a * 7919) % 13) - ((b * 7919) % 13))
}
const WHO = shared(WEIGHTS), WHOCUT = shared(CUT.map((v) => v / CUT.reduce((a, b) => a + b, 0) * 100))
export const DEALT = { first: [0, 1, 2, 3, 4, 5, 6].map((i) => WHO.filter((w) => w === i).length), cut: [0, 1, 2, 3, 4, 5, 6].map((i) => WHOCUT.filter((w) => w === i).length) }
export interface Sparks { at: Vec3[]; color: Float32Array; size: Float32Array }
const AWAY: Vec3 = [0, -600, 0], WARM_: Vec3 = [1.0, 0.62, 0.20], COOL: Vec3 = [0.55, 0.78, 1.0], WHITE: Vec3 = [1, 0.95, 0.85], PLUS: Vec3 = [1.0, 0.42, 0.08], MINUS: Vec3 = [0.22, 0.52, 1.0]
const hue = (r: number, a: number): Vec3 => { const v = ROWS24[r]![Math.floor(a * 23.99)]!; return v >= 0 ? PLUS : MINUS }, flow = (v: number) => v * v * (3 - 2 * v)
/** The light of the query in the air: it goes up out of one place and comes down at the next one. */
export const comet = (t: number): Vec3 => { const q = queryAt(t); return [q.x / 100, -2.75 - 0.5 * q.up, lerp(-2.5, 1.7, q.up)] }
const hops = (t: number): boolean => HOPS.some(([at, , s]) => t > at - 0.05 && t < at + s + 0.7)
/** The blow of a shutter: sparks, and the snow of the rail jumps. */
function burst(i: number, d0: number): { p: Vec3; strong: number; hot: boolean } | null {
    const [a, b, c, d] = R[i]!
    if (d0 <= 0 || d0 >= 1.5 || i >= 620 || (i >= 170 && i < 300 && false)) return null
    const hot = i < 300, out = hot ? 8.5 * (0.35 + a) * Math.exp(-d0 * 1.3) : 0.6 * (a - 0.5), th = b * 6.283, x0 = hot ? SHUT / 100 : (b * 2 - 1) * 9.2, vz = hot ? 5.2 * Math.sin(th) * (0.35 + a) + 1.2 : 1.1 + 2.4 * c * Math.exp(-sq((x0 - SHUT / 100) / 4)), since = hot ? d0 : d0 - 0.02 * Math.abs(x0 - SHUT / 100)
    const p: Vec3 = [x0 + (hot ? Math.cos(th) * out : out) * (since + (hot ? 0.03 : 0)), -2.2 - (hot ? 2.4 * d : 0.9 * d) * since, (hot ? -2.9 + 0.22 * Math.sign(Math.sin(th)) : -2.2) + vz * since - 5.2 * since * since]
    return since > 0 && p[2] > -4.5 ? { p, strong: hot ? 2.6 * (1 - since / 1.5) : 0.42, hot } : null
}
/** Light that runs in the channel of the small theater, from elephant to trunk. */
const inChannel = (t: number, i: number, from: number): { p: Vec3; u: number } => { const [a, b, c, d] = R[i]!, u = ((t - from) * (0.30 + 0.30 * a) + b) % 1; return { u, p: [lerp(BLOCKS_AT[1]![0], BLOCKS_AT[4]![0], u), -2.06 - 0.5 * c * c * Math.sin(Math.PI * u), -2.9 + (d - 0.5) * 0.34 + 0.5 * c * c * Math.sin(Math.PI * u)] } }
export function sparks(t: number): Sparks {
    const at: Vec3[] = [], color = new Float32Array(N * 3), size = new Float32Array(N), hopping = hops(t)
    for (let i = 0; i < N; i++) {
        const [a, b, c, d, e] = R[i]!
        let p: Vec3 = AWAY, col = WARM_, strong = 0, s = 0.02 + 0.018 * e
        if (t < NAMEOFF) {
            const d0 = t - SLAM, word = a * 13.6 - 6.8, lands = NAMED - 0.3 + 0.9 * a + 0.5 * e, fall = 1.1 + 0.7 * c, blow = i < 170 || i >= 300 ? burst(i, d0) : null
            if (t > TRUNKUP - 0.1 && t < TRUNKUP + 2.6) {
                // The elephant throws snow: it goes up from its trunk, and falls on the stage.
                const since = t - TRUNKUP - 0.35 * a, z = 4.1 + (1.4 + 2.2 * b) * since - 1.9 * since * since
                if (i < 360 && since > 0 && z > -2.1) { p = [4.25 + (c - 0.35) * 3.4 * since + 0.1 * Math.sin(t * 5 + i), -0.5 - 1.3 * d * Math.min(since, 1.2), z]; strong = 0.8 * clamp((2.4 - since) * 1.5); col = [0.85, 0.92, 1.05]; s *= 1.5 }
            } else if (blow) { p = blow.p; strong = blow.strong; col = blow.hot ? WARM_ : COOL; s *= blow.hot ? 1 : 1.3 } else if (d0 > 0 && d0 < 1.5 && i < 620 && (i < 170 || i >= 300)) p = AWAY
            else if (t > NAMED - 1.9 && t < lands) {
                // Snow falls, and it sticks on the cloth as the letters of the name.
                const u = (lands - t) / fall
                if (u < 1.2) { p = [word + 0.9 * u * Math.sin(i + t * 1.6), 1.9 - 3.6 * u * d, 2.2 + 1.9 * b + 5.2 * u]; strong = 0.55 * clamp((1.2 - u) * 4); col = [0.80, 0.90, 1.05]; s *= 1.15 }
            } else if (i < 420) {
                // The light that runs from elephant to trunk.
                const run = t < SLAM ? RUNS : AGAIN, part = channel(t).at(t < SLAM ? 0 : -1), q = inChannel(t, i, run)
                if (t > run && part && q.u < part[1] && q.u > part[0] && (t < SLAM || t > AGAIN)) { p = q.p; strong = 1.1; s *= 0.95; col = e > 0.45 ? WHITE : WARM_ }
            }
        } else if (t > UNROLL[0]! - 0.2 && t < UNROLL[6]! + 1 && i < 490) {
            // Each list comes out of the stage.
            const k = i % 7, since = t - UNROLL[k]! - 0.4 * a, u = clamp(since / 0.6)
            if (u > 0 && u < 1) { p = [X[k]! - 1.0 + 2.1 * clamp((t - UNROLL[k]!) / 0.6) + (b - 0.5) * 0.3, -2.2 - 0.5 * c * u, -1.2 + (d - 0.4) * 0.7 * u]; strong = 1.4 * (1 - u); col = e > 0.5 ? WARM_ : COOL }
        } else if (i < 300 && ((t > LEAVE - 0.6 && t < cue('compare 0', 1.4)) || (t > GO && t < cue('share 0', 1.4)) || (t > GO2 && t < cue('mix 0', 1.4)))) {
            // Motes in the light of the arch.
            const left = [PORTALS[0]!, PORTALS[1]!, PORTALS[2]!].some((q) => t >= q && t < q + 2), x = left ? -13.6 : 13.6
            p = [x + (a - 0.5) * 2.4, -2.5 + (b - 0.5) * 2.6, -4.2 + ((c * 5 + t * (0.15 + 0.3 * d)) % 5)]; strong = 0.7 * (0.5 + 0.5 * Math.sin(t * 3 + i))
        } else if (t > QUERIES - 0.75 && t < QUERIES + 0.5 && i < 300) {
            // The long list of trunk goes into the two numbers of its query.
            const u = clamp((t - QUERIES + 0.75 - 0.5 * a) / 0.6), w = flow(u)
            if (u > 0 && u < 1) { p = [X[4]! + lerp((b - 0.5) * 2.0, (b > 0.5 ? 0.55 : -0.55) + (c - 0.5) * 0.4, w), -2.1 - 0.4 * Math.sin(Math.PI * w), lerp(-1.2, -2.5, w)]; strong = 1.6; col = e > 0.5 ? WARM_ : COOL }
        } else if (t > KEYS_AT[0]! - 0.4 && t < KEYS_AT[6]! + 0.6 && i < 700) {
            // Each token makes its key.
            const k = i % 7, u = clamp((t - KEYS_AT[k]! + 0.35 - 0.35 * a) / 0.45), w = flow(u)
            if (u > 0 && u < 1) { p = [X[k]! + lerp((b - 0.5) * 2.0, (b > 0.5 ? 0.55 : -0.55) + (c - 0.5) * 0.5, w), -2.1 - 0.3 * Math.sin(Math.PI * w), lerp(-1.2, -1.9, w)]; strong = 1.5; col = e > 0.5 ? WARM_ : COOL }
        } else if (hopping && i < 320) {
            // The query goes as light through the falling snow, and leaves a trail.
            const lag = 0.02 + 0.62 * a * a, q = queryAt(t - lag), r = queryAt(t - lag - 0.04), w = comet(t - lag)
            if (Math.abs(q.x - r.x) > 1.5) { p = [w[0] + (b - 0.5) * (0.22 + 0.9 * lag), w[1] + (c - 0.5) * 0.4, w[2] + (d - 0.5) * (0.22 + 0.9 * lag) - 0.5 * lag * lag]; strong = 2.3 * sq(1 - lag / 0.66); col = e > 0.55 ? WHITE : COOL; s *= 1.2 }
        } else if (t > BAR1 + 0.2 && t < EIGHT + 0.9 && i < 900) {
            // The area: light runs along its sides, fills it, and is poured into the column. What is cut off falls.
            const q = ELEPHANT, w = q.a[0] * S, l = q.a[1] * S, fill = clamp((t - q.at.fill) / 1.25), pour = clamp((t - POUR1) / 1.15), f = flow(fill), cut_ = t - TAKE - 0.55
            if (t < FILL + 0.1 && i < 260) { const along = t > BAR2 + 0.2 && i % 2 === 0, u = (t * (0.7 + 0.5 * a) + b) % 1, on = along ? clamp((t - BAR2 - 0.3) / 0.9) : clamp((t - BAR1 - 0.35) / 0.8); if (u < on) { p = along ? [q.x + u * l, DEEP - 0.35 - 0.2 * c, FLOOR + 0.06 * (d - 0.5)] : [q.x + 0.06 * (d - 0.5), DEEP - 0.35 - 0.2 * c, FLOOR + u * w]; strong = 1.2; col = e > 0.5 ? WHITE : WARM_; s *= 0.45 } }
            else if (fill > 0 && fill < 1 && i < 420) { const back = 0.5 * a * a; p = [q.x + Math.max(0, f - back * 0.25) * l + (b - 0.5) * 0.08, DEEP - 0.3 - 0.25 * c, FLOOR + d * w + 0.1 * Math.sin(t * 9 + i)]; strong = 1.8 * (1 - back * 1.6); col = e > 0.6 ? WHITE : COOL; s *= 0.28; if (i > 260) strong = 0 }
            else if (cut_ > -0.02 && cut_ < 0.9 && i < 220) { const x1 = q.x + l - q.b[0] * q.b[1] / q.a[0] * S; p = [x1 + (a - 0.3) * 0.9 * cut_, DEEP - 0.35 - 0.8 * c * cut_, FLOOR + w * d + (b - 0.4) * 1.1 * cut_ - 2.4 * cut_ * cut_]; strong = cut_ > 0 ? 1.8 * (1 - cut_ / 0.9) : 0; col = e > 0.5 ? WHITE : COOL; s *= 0.30 }
            else if (pour > 0 && t < EIGHT + 0.9) { const u = ((t - POUR1) * (0.8 + 0.6 * a) + b) % 1, left = (q.a[0] * q.a[1] - q.b[0] * q.b[1]), pf = pour >= 1 ? 1 : flow(pour), wide_ = poured(left / q.a[0], pf); p = [q.x + (S - W) / 2 * pf + (c * 1.04 - 0.02) * wide_ * S, DEEP - 0.30 - 0.15 * d, FLOOR + u * left / wide_ * S]; strong = i > 420 ? 0 : 0.9 * (1 - clamp((t - EIGHT) / 0.9)) * clamp((t - POUR1) / 0.2); col = e > 0.6 ? WHITE : COOL; s *= 0.45 }
        } else if (t > PER1 && t < PSTAMP + 0.4 && i < 200) {
            const q = PERIOD, since = t - q.at.take - 0.3
            if (since > 0 && since < 0.8) { p = [q.x + 0.3 + (a - 0.5) * 0.6, DEEP - 0.35 - 0.5 * c * since, FLOOR + 0.7 * d + (b - 0.5) * since - 2.4 * since * since]; strong = i > 110 ? 0 : 1.2 * (1 - since / 0.8); col = COOL; s *= 0.3 }
        } else if (t > PILLAR[0]! - 0.1 && t < GO && i < 420) {
            // The columns shoot up, and light goes with them.
            const k = i % 7, since = t - PILLAR[k]! - 0.15 * a, high = EXACT[k]! * H
            if (since > 0 && since < 1.2) { p = [X[k]! + (b - 0.5) * 0.9, DEEP - 0.35 - 0.5 * c, FLOOR + (high * 1.25 + 0.4) * (1 - Math.exp(-since * (2.2 + d)))]; strong = 1.5 * (1 - since / 1.2) * clamp(EXACT[k]! / 3 + 0.25); col = e > 0.7 ? WHITE : COOL }
        } else if (t > DRAIN - 0.2 && t < LEAD + 0.6) {
            // All light of the theater: from its lamp each spark goes to the token that has the share. 990 of 1,000 go to elephant.
            const k0 = i % 7, who = WHO[i]!, x0 = X[k0]! + (b - 0.5) * 1.5, x1 = X[who]! + (c - 0.5) * 1.5, far = Math.abs(x1 - x0), leave = DRAIN + 0.09 * Math.abs(k0 - 1) + 0.55 * a, u = clamp((t - leave) / (0.65 + 0.045 * far)), v = flow(u), since = t - leave - 0.65 - 0.045 * far
            if (u <= 0) { p = [x0, -2.62, LAMPZ + (d - 0.5) * 0.3]; strong = 0.8 * go(t, DRAIN - 0.2, 0.2) }
            else if (u < 1) { p = [lerp(x0, x1, v), -2.62 - (0.4 + 1.5 * d) * Math.sin(Math.PI * v), LAMPZ + (d - 0.5) * 0.3 + (0.25 + 0.16 * far * (0.4 + e)) * Math.sin(Math.PI * v)]; strong = 1.9; s *= 1.15 }
            else if (who === 1) { const up_ = ((since * (0.45 + 0.6 * d)) % 1) * 8.2, spin = 0.75 * Math.sqrt(c); p = [X[1]! + spin * Math.cos(t * 2.4 + i), -2.2 + 1.9 * clamp(up_ / 2) + 0.4 * spin * Math.sin(t * 2.4 + i), -1.7 + up_]; strong = (0.30 + 0.75 * (1 - up_ / 8.4)) * (1 - go(t, LEAD - 0.9 + 0.8 * a, 0.6)) }
            else { p = [x1, -2.62, LAMPZ + 0.3 * Math.abs(Math.sin(t * 2 + i))]; strong = 1.8 * (1 - go(t, LEAD - 0.6, 0.6)); s *= 1.9 }
            col = e > 0.7 ? WHITE : WARM_
        } else if (t > MADE[0]! - 0.3 && t < MADE[6]! + 0.9 && i < 840) {
            // Each token makes its value: its list goes into its lamp, and comes out as another list.
            const k = i % 7, u = clamp((t - MADE[k]! + 0.2 - 0.35 * a) / 0.5), w = flow(u)
            if (u > 0 && u < 1) { p = [X[k]! + (b - 0.5) * 2.0 * (1 - 0.15 * Math.sin(Math.PI * w)), -2.2 - 0.6 * Math.sin(Math.PI * w), lerp(-1.2, LAMPZ, w)]; strong = 1.5; col = hue(w < 0.5 ? k : ROW.value(k), b) }
        } else if (t > TAKES && t < BACK && i < 560) {
            // The value of elephant goes down out of its lamp, along the way, and up to trunk.
            const u = ((t - TAKES) * (0.28 + 0.22 * a) + b) % 1, head = 0.02 + 0.12 * clamp((t - TAKES) / 0.35) + 0.70 * riding(t) + 0.18 * clamp((t - TAKES - 2.3) / 0.5)
            if (u < head) { const q = u < 0.12 ? u / 0.12 : 1, w = clamp((u - 0.12) / 0.70), r = clamp((u - 0.82) / 0.18); p = [lerp(X[1]!, X[4]!, w) + (c - 0.5) * 0.30, -2.08 - 0.16 * d, lerp(lerp(LAMPZ, WAYZ, q), -0.7, r) + (d - 0.5) * 0.34 * (r > 0.02 || q < 0.98 ? 0.4 : 1)]; strong = 1.5; col = hue(ROW.value(1), e); s *= 1.25 }
        } else if (t > BACK && t < cue('mix 4', -0.1) && i < 520) {
            // The light from the start. In it one sees the cells of the value.
            const q = inChannel(t, i, BACK - 3); p = q.p; strong = 1.4; col = i % 3 === 0 ? WHITE : hue(ROW.value(1), e); s *= i % 3 === 0 ? 0.9 : 1.5
        } else if (t > OF - 0.35 && t < HIT + 0.1 && i < 420) {
            // The light of the lamp falls into the glass, until it is full to 99 percent.
            const u = ((t - OF) * (1.1 + 0.8 * a) + b) % 1, level = lerp(-3.32, -2.43, clamp((t - OF) / (HIT - OF))), from = LAMPZ - 0.18
            if (t < HIT - 0.12 + 0.2 * u || u > 0.5) { p = [X[1]! + (c - 0.5) * 1.5 * (1 - 0.25 * u), -2.70 - 0.16 * d, lerp(from, level, u * u)]; strong = (i > 260 ? 0.5 : 1.2) * clamp((t - OF + 0.35) / 0.3) * (u * u > 0.97 ? 0 : 1); col = e > 0.6 ? WHITE : WARM_; s *= 0.40 }
        } else if (t > PASS && t < PASS + 2.1 && i < 420) {
            // What is in the glass goes to trunk, and leaves a trail.
            const lag = 0.05 + 0.75 * a * a, q = oneAt(t - lag), r = oneAt(t - lag - 0.06)
            if (Math.abs(q.x - r.x) > 1.2) { p = [(q.x - q.w / 2) / 100 - 0.12 - 0.5 * b * lag, -2.5 - 0.4 * c, -q.y / 100 + (d - 0.5) * 0.5 - 0.25 * lag * lag]; strong = 1.7 * (1 - lag / 0.82); col = e > 0.6 ? WHITE : WARM_; s *= 0.8 }
        } else if (t > SIX - 0.2 && t < LIFTS && i < 480) {
            // The other six: a faint drop from each lamp, and with each number again. Each one has a small tail.
            const k = i % 6, j = [0, 2, 3, 4, 5, 6][k]!, r = Math.floor(i / 6) % 20, tail = Math.floor(i / 120), at0 = r === 0 ? SIX + 0.12 * k : EACHN + (r - 1) * 0.16 + 0.04 * k, life = r === 0 ? 1.5 : 1.1, u = clamp((t - at0 - 0.03 * tail) / life), x1 = cellX(r === 0 ? 0 : Math.min(23, r)) / 100 + (r === 0 ? 0.4 : 0)
            if (u > 0 && u < 1) { const f = clamp(u / 0.28), w = flow(clamp((u - 0.28) / 0.72)); p = [lerp(X[j]! + (a - 0.5) * 0.05, x1, w), -2.75, lerp(LAMPZ - 0.22, WAYZ, f * f) + 0.10 * Math.sin(Math.PI * w)]; strong = (r === 0 ? 1.8 : 0.8) * (1 - 0.22 * tail); s = (r === 0 ? 0.085 : 0.042) * (1 - 0.18 * tail); col = e > 0.5 ? WARM_ : WHITE }
        } else if (t > LIFTS && t < OWNAT && i < 900) {
            // The mix goes as light through the third arch.
            const k = i % 24, leave = LIFTS + 0.016 * (23 - k) + 0.22 * a, u = clamp((t - leave) / 0.75), w = u * u * (1.7 - 0.7 * u)
            if (u > 0 && u < 1) { p = [lerp(cellX(k) / 100, 13.6 + (b - 0.5) * 1.4, w), -2.4 - 0.5 * Math.sin(Math.PI * w), lerp(WAYZ + (d - 0.5) * 0.4, -2.4 + 2.2 * c, w) + 0.6 * Math.sin(Math.PI * w)]; strong = 2.0; col = hue(ROW.mix, (k + 0.5) / 24); s *= 1.25 }
        } else if (t >= OWNAT && t < CELLDOWN[23]!.down + 0.9 && i < 1000) {
            // The mix runs along the list of trunk: its light falls on each cell as it passes, and behind it there is a trail.
            const k = i % 24, { down } = CELLDOWN[k]!, x1 = (ownX(k) + (b - 0.5) * OWN.w / 26) / 100, since = t - down + 0.18 - 0.12 * a
            if (i < 620) { if (since > 0 && since < 0.9) { const fall = clamp(since / 0.22), after = since - 0.22; p = after < 0 ? [x1, -2.5, lerp(-OWN.mix / 100 - 0.3, -OWN.y / 100, fall)] : [x1 + (a - 0.5) * 1.3 * after, -2.4 - 1.2 * d * after, -OWN.y / 100 + (0.4 + 1.7 * c) * after - 2.2 * after * after]; strong = after < 0 ? 1.8 : 2.1 * (1 - after / 0.68); col = e > 0.5 ? WHITE : WARM_; s *= 0.8 } }
            else { const lag = 0.9 * a * a, x0 = mixFront(t - lag) / 100 - OWN.mixW / 100 - 1.3 - 0.8 * b; if (t < CELLDOWN[23]!.at + 0.4 * (1 - b)) { p = [x0, -2.55 - 0.3 * c, -OWN.mix / 100 + (d - 0.5) * 0.7 + 0.3 * lag]; strong = 1.0 * (1 - lag) * clamp(lag * 6); col = hue(ROW.mix, e); s *= 0.7 } }
        } else if (t > ALL + 0.7 && t < PICKS + 0.15 && i < 760) {
            // The steps that we skip: snow whirls, and the lists are gone in it.
            const on = bump(t, ALL + 0.7 + 0.4 * a, PICKS - 0.25, 0.4, 0.4), th = b * 6.283 + (t - ALL) * (2.6 + 2.2 * c), r = 0.10 + 1.9 * a * (1 - 0.35 * go(t, PICKS - 0.6, 0.7))
            p = [WORD.x / 100 + r * 1.25 * Math.cos(th), -1.75 - 0.5 * Math.sin(th) - 0.4 * d, -WORD.y / 100 + r * 0.62 * Math.sin(th) + 0.25 * Math.sin(3 * th + i)]; strong = 0.85 * on; col = [0.80, 0.90, 1.05]; s *= 1.25
        } else if (t > PICKS - 0.3 && t < PICKS + 1.6 && i < 700) {
            // Seven lists, one word: light goes out from it, and to the trunk of the elephant.
            const since = t - PICKS - 0.15 * a, th = b * 6.283
            if (since > 0 && i < 380) { const r = (0.4 + 2.6 * c) * (1 - Math.exp(-since * 2.2)); p = [WORD.x / 100 + 1.9 * Math.cos(th) * (0.6 + r * 0.5), -1.7 - 0.6 * d, -WORD.y / 100 + 0.85 * Math.sin(th) * (0.6 + r * 0.7) - 0.6 * since * since]; strong = 1.9 * clamp(1 - since / 1.1); col = e > 0.5 ? WHITE : hue(i % 7 === 4 ? ROW.after : i % 7, b); s *= 1.1 }
            else if (i >= 380) { const u = clamp((t - PICKS - 0.35 - 0.6 * a) / 0.8), w = flow(u); if (u > 0 && u < 1) { p = [lerp(WORD.x / 100 - 1.6, -2.6 + 0.4 * Math.cos(th), w), lerp(-1.6, 1.2, w), lerp(-WORD.y / 100, 3.1 + 0.4 * Math.sin(th), w) + 0.9 * Math.sin(Math.PI * w)]; strong = 1.4 * (1 - 0.5 * w); col = e > 0.5 ? WHITE : WARM_ } }
        } else if (t > OUT - 0.2 && t < DOWN2 + 2.5 && i < 640) {
            // The light of a lamp that is carried stays in the air, and goes out.
            const id = i < 400 ? 'elephant' as const : 'camel' as const, lag = 0.12 + 2.0 * a * a, q = lampPath(t - lag, id), r = lampPath(t - lag - 0.1, id), z = -q.y / 100 + (d - 0.5) * 0.7 - 0.22 * lag * lag
            if (Math.hypot(q.x - r.x, q.y - r.y) > 3 && Math.hypot(q.x - r.x, q.y - r.y) < 400) { p = [q.x / 100 + (b - 0.5) * 2.6 + 0.2 * lag * Math.sin(i), -2.9 - 0.3 * c, z]; strong = 1.5 * sq(1 - lag / 2.2); s *= 1.15; col = hue(id === 'camel' ? ROW.camel : ROW.value(1), e) }
        } else if (t > cue('cut 0', -0.12) && t < cue('cut 1', -0.1)) {
            const blow = burst(i, t - SLAM2), q = inChannel(t, i, cue('cut 0') - 3)
            if (blow) { p = blow.p; strong = blow.strong; col = blow.hot ? WARM_ : COOL; s *= blow.hot ? 1 : 1.3 } else if (t < SLAM2 && i < 420) { p = q.p; strong = 1.1; col = e > 0.45 ? WHITE : WARM_ }
        } else if (t > DEAL - 0.4 && t < DEAL + 3.2) {
            // What elephant had is dealt again to the six.
            const who = WHOCUT[i]!, x0 = X[1]! + (a - 0.5) * 1.6, x1 = X[who]! + (b - 0.5) * 1.5, far = Math.abs(x1 - x0), leave = DEAL + 0.55 * c + 0.05 * far * a, u = clamp((t - leave) / (0.6 + 0.06 * far)), v = flow(u)
            p = u <= 0 ? [x0, -2.62, LAMPZ + (d - 0.5) * 0.3] : [lerp(x0, x1, v), -2.62 - (0.4 + 1.3 * d) * Math.sin(Math.PI * v), LAMPZ + (d - 0.5) * 0.3 + (0.25 + 0.15 * far * (0.4 + e)) * Math.sin(Math.PI * v)]
            strong = (u < 1 ? 1.7 : 1.7 * (1 - go(t, leave + 0.8 + 0.06 * far, 0.5))) * go(t, DEAL - 0.4, 0.3); col = e > 0.7 ? WHITE : WARM_
        } else if (t > RISES && t < RISES + 2.6 && i < 620) {
            // The other list goes up to the cloth.
            const k = i % 24, u = clamp((t - RISES - 0.8 * a) / 1.1), w = flow(u), th = c * 6.283
            if (u > 0 && u < 1) { p = [lerp(cellX(k) / 100, -2.4 + 0.35 * Math.cos(th), w), lerp(-2.4, 1.3, w) - 0.7 * Math.sin(Math.PI * w), lerp(WAYZ, 2.5 + 0.35 * Math.sin(th), w) + 0.9 * Math.sin(Math.PI * w)]; strong = 1.3 * (1 - 0.5 * w); col = e > 0.5 ? hue(ROW.cut, (k + 0.5) / 24) : WHITE }
        } else if (t > N49 - 0.1 && t < UP + 1.0 && i < 980) {
            // The 49 arcs become 49 windows.
            const k = i % 49, j = Math.floor(k / 7), q = k % 7, u = clamp((t - N49 - 0.10 - 0.012 * k - 0.25 * a) / 0.75), w = flow(u), xa = (X[q]! + X[j]!) / 2, za = 0.6 + 0.42 * Math.pow(Math.abs(X[q]! - X[j]!), 0.72), xb = (q - 3) * 0.52 + (b - 0.5) * 0.34, zb = 4.35 - j * 0.46 + (c - 0.5) * 0.28
            p = [lerp(xa + (b - 0.5) * 0.5, xb, w), lerp(-0.7, 1.75, w), lerp(za + (c - 0.5) * 0.3, zb, w)]; strong = u <= 0 ? 0.8 * go(t, N49 - 0.1, 0.15) : 1.7; col = e > 0.6 ? WHITE : WARM_; s *= lerp(1, 1.7, w)
        } else if (t > RECAP.score && t < RECAP.through + 0.45 && i < 980) {
            // A path of light: from the column over to the lamp, from the lamp to the list, and down into the word trunk.
            const j = Math.floor(i / 3) % 7, [g1, g2] = handed(t, j), [, x2, x3] = DOORS.x, k = i % 3, u = (t * (0.55 + 0.25 * a) + b) % 1, w = flow(u), on = k === 0 ? g1 : k === 1 ? g2 : clamp((t - RECAP.values - 0.1) / 0.8), y = DOORS.y - 0.35 - 0.25 * c, wide = 0.10 + 0.14 * Math.sin(Math.PI * u)
            if (u < on) {
                const way = scoreWay(j, w); p = k === 0 ? [way[0], y, way[2] + (d - 0.5) * wide * 0.45] : k === 1 ? [lerp(x2! + 0.8, x3! - 1.2, w), y, lerp(DOORS.lamp, DOORS.list, w) + 0.9 * Math.sin(Math.PI * w) + (d - 0.5) * wide] : [x3! + (d - 0.5) * 0.55 * (1 - 0.4 * u), y, lerp(DOORS.list - 0.4, -2.55, u)]
                strong = (k === 2 ? 1.5 : k === 0 ? 0.85 : 1.1) * clamp(u * 16 - 1) * clamp((1 - u) * 16 - 1); col = k === 0 ? (e > 0.5 ? WHITE : COOL) : k === 1 ? (e > 0.6 ? WHITE : WARM_) : e > 0.6 ? WHITE : hue(ROW.value(1), e); s *= k === 2 ? 1.25 : 1.0
            }
        } else if (t > ANSWERS && t < cue('recap 2 end', 3) && i < 460) {
            const q = inChannel(t, i, ANSWERS - 3)
            if (q.u < clamp((t - ANSWERS) / 0.9)) { p = q.p; strong = 1.2; col = e > 0.45 ? WHITE : WARM_ }
        }
        at[i] = p; color[i * 3] = col[0] * strong; color[i * 3 + 1] = col[1] * strong; color[i * 3 + 2] = col[2] * strong; size[i] = Math.max(0.004, s)
    }
    return { at, color, size }
}

// ── Pieces of snow that fall from the roof, or jump from the rail ───────────
const M = 260, Q = Array.from({ length: M }, () => [rand(), rand(), rand(), rand()] as const)
export function clumps(t: number, post: number, beam: number, roof: number): { at: Vec3[]; size: Float32Array } {
    const size = new Float32Array(M), at = Q.map(([a, b, c, d], i): Vec3 => {
        size[i] = 0.02 + 0.13 * d * d * d
        // Snow jumps from the rail where a block lands.
        if (t < LAND[5]! + 2) {
            const k = i % 6, since = t - LAND[k]!, [x0, half] = BLOCKS_AT[k]!, big = k === 1 || k === 4 ? 1.25 : 0.8, z = -2.2 + (0.5 + 2.6 * c) * big * since - 4.6 * since * since
            if (since > 0 && z > -4.6) { size[i] = 0.015 + 0.07 * d * d; return [x0 + (a * 2 - 1) * (half + 0.1) + (a - 0.5) * 2.6 * since, -2.0 - 1.6 * b * since, z] }
        }
        for (const s of SLIPS) {
            const x = (a * 2 - 1) * (post + 1.6), since = t - s - 0.35 * Math.abs(x) / post - 0.9 * b * b
            if (since < 0 || since > 2.2) continue
            const z0 = beam + 0.5 + roof * Math.max(0, 1 - Math.abs(x) / (post + 1.1)), z = z0 - 0.25 - 3.6 * since * since - 0.4 * since
            if (z < -4.5) return [x + 0.5 * (c - 0.5) * Math.min(1, since), -2.9 - 0.8 * c, -4.5 + 0.12 * d]
            return [x + 0.5 * (c - 0.5) * since, -2.7 - 0.9 * c, z]
        }
        return AWAY
    })
    return { at, size }
}
export const CLUMPS = M, SPARKS = N
/** Lights that are carried: x, z, how warm, how strong. The query in the air, and the lamps in the hands. */
export function carried(t: number): number[][] {
    if (t > OUT - 0.5 && t < DOWN2 + 2) return (['elephant', 'camel'] as const).map((id) => { const q = lampPath(t, id), k = id === 'elephant' ? Math.max(bump(t, OUT, DOWN + 0.1, 0.4, 0.4), bump(t, IN2, DOWN2 + 0.8, 0.4, 0.8)) : bump(t, IN - 0.5, DOWN + 0.8, 0.4, 0.8); return [q.x / 100, -q.y / 100, id === 'elephant' ? 1 : 0.25, 2.2 * k] })
    if (hops(t)) { const q = queryAt(t), w = comet(t); return [[w[0], w[2], 0, 1.6 * Math.min(1, q.up * 3)]] }
    return []
}
/** The light of the two halves of the stage. */
export const half = (t: number): [number, number] => (t > cue('swap 0', -0.6) && t < cue('cut 0', -0.1) ? halves(t) : [1, 1])
/** The 49 arcs: how much of them, and how many tokens have theirs. */
export const arcs = (t: number): [number, number] => [bump(t, ARCS - 0.1, N49 + 0.25, 0.1, 0.6), Math.max(0, (t - ARCS) / 0.385)]
/** The threads that the light is made of while the camera rides with it: from where to where, and how strong. */
export const strand = (t: number): number[] => [X[1]!, lerp(X[1]!, X[4]!, riding(t)), WAYZ, bump(t, TAKES + 0.15, RIDE.off + 1, 0.5, 0.3)]
/** The cells that come down on the list: x, z, half of their width and height; and how deep, their number, the light under them, how much they are there. */
export const bits = (t: number): { at: number[][]; of: number[][] } => { const all = t > OWNAT && t < FUSE.off + 2 ? fusing(t).filter((q) => q.a > 0.02 || q.light > 0.02) : []; return { at: all.map((q) => [q.x / 100, -q.y / 100, OWN.w / 4800 - 0.02, OWN.h * 0.004]), of: all.map((q) => [-2.28, q.v / 0.8, q.light, q.a]) } }
void WAYS; void WAY2; void BACK
/** How much the cells of trunk's list light by what has changed. */
export const changed = (t: number): number => (t > OWNAT && t < ON + 1 ? bump(t, WARM + 0.1, ON - 0.1, 0.5) : 0)
