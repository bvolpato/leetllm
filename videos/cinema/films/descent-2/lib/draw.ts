// What a picture asks for (the block, planks, posts), curves of time, and small drawings.
import { circle, clamp, linearGradient, Node, polyPath, radialGradient, rect, rectPath, text, type Path, type Vec } from 'vizmatic/stage'
import { CURVE, lossAt } from './data'
import { aim, asked, land, up, type P3, type View } from './land'

export const C = { plus: '#e8741a', minus: '#2f6fe0', zero: '#58606c', graphite: '#22262d', brass: '#c99a3c', white: '#fdfaf0', turquoise: '#38c4be' } as const
export const smooth = (u: number): number => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10) }
export const go = (t: number, at: number, seconds = 0.6): number => smooth((t - at) / seconds)
export const during = (t: number, on: number, off: number, fade = 0.3): number => go(t, on, fade) * (1 - go(t, off, fade))
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u
export const lerp3 = (a: P3, b: P3, u: number): P3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export const mixHex = (a: string, b: string, u: number): string => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i]! - v) * clamp(u)).toString(16).padStart(2, '0')).join('')
export const stroke = (points: readonly (readonly [number, number])[], color: string, width: number, a = 1): Node[] => (points.length > 1 && a > 0.004 ? [new Node(polyPath(points as Vec[])).stroke(color, width, a)] : [])
export const strokes = (all: readonly (readonly (readonly [number, number])[])[], color: string, width: number, a = 1): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap((p) => polyPath(p as Vec[])) as unknown as Path).stroke(color, width, a)] : [])
export const boxes = (all: readonly (readonly [x: number, y: number, w: number, h: number])[], color: string, a = 1, round = 0): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap(([x, y, w, h]) => rectPath(x - w / 2, y - h / 2, w, h, round)) as unknown as Path).fill(color, a)] : [])
export const dash = (from: readonly [number, number], to: readonly [number, number], step = 26): [number, number][][] => { const long = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.round(long / step)); return Array.from({ length: n }, (_, i): [number, number][] => [0, 0.55].map((d): [number, number] => [lerp(from[0], to[0], (i + d) / n), lerp(from[1], to[1], (i + d) / n)])) }
export function arrow(from: readonly [number, number], to: readonly [number, number], color: string, width: number, a = 1): Node[] {
    const an = Math.atan2(to[1] - from[1], to[0] - from[0]), long = Math.hypot(to[0] - from[0], to[1] - from[1]), q = Math.min(width * 2.6 + 6, long * 0.7), tip = (d: number): [number, number] => [to[0] - Math.cos(an + d) * q, to[1] - Math.sin(an + d) * q]
    return long < 2 ? [] : strokes([[from, to], [tip(0.5), to, tip(-0.5)]], color, width, a)
}
export const said = (v: number, digits = 2): string => { const s = Math.abs(v) < 0.5 * 10 ** -digits ? '0' : v.toFixed(digits); return (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s).replace('-', '−') }
export const thousands = (v: number, digits = 0): string => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

// ── The things of the place ─────────────────────────────────────────────────
/** The graphite block on the place of two weights, `size` units wide. On a slope a ledge of the stone is under it. */
export function block(a: number, b: number, size: number, o: { z?: number; warm?: number; foot?: boolean } = {}): void { if (size > 1e-7) asked.now?.cubes.push([a, b, up(o.z ?? lossAt(a, b)), size, o.warm ?? 0.5, o.foot === false ? 0 : 1]) }
/** The height of a place: a white post from the level of the lowest place. */
export function post(a: number, b: number, loss: number, show = 1): void { if (show > 0.01) asked.now?.posts.push([a, b, loss * show, 1]) }
/** A plank on the ground: from a place, to the east or to the north, as tilted as the slope there. Cool is down, warm is up. `word` is painted on it. */
export function plank(a: number, b: number, way: 'east' | 'north', long: number, wide: number, slope: number, show = 1, o: { warm?: boolean; z?: number; lit?: number; word?: number } = {}): void {
    if (show < 0.01 || !asked.now) return
    asked.now.planks.push([a, b, up(o.z ?? lossAt(a, b)), long * show, slope / 400, wide, (o.warm ? 1 : 0) + (o.word === undefined ? 0 : 10 * (o.word + 1)), way === 'north' ? 1 : 0]); asked.now.lit = Math.max(asked.now.lit, o.lit ?? 0)
}
/** A line on the ground from a place to a place. */
export const ground = (v: View, from: readonly [number, number], to: readonly [number, number], u = 1, n = 40): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from[0], to[0], u * i / n), b = lerp(from[1], to[1], u * i / n); return aim(v, a, b, lossAt(a, b)) })

// ── The section across the canyon ───────────────────────────────────────────
/** The canyon cut across: `k` pixels for one unit, with the middle of the floor at (x, y). East is at the right. */
export interface Cut { k: number; x: number; y: number }
export const inCut = (c: Cut, u: number, loss: number): [number, number] => [c.x + c.k * u, c.y - c.k * up(loss)]
export const mixCut = (p: Cut, q: Cut, u: number): Cut => ({ k: Math.exp(lerp(Math.log(p.k), Math.log(q.k), u)), x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) })
export const cutView = (c: Cut): View => { const up_ = Math.max(0, c.y - 430); return { az: 18.63, el: 0, k: c.k, a: 13.8889, b: 29, z: up_ / c.k * 400, x: c.x, y: c.y - up_ } }
export function section(c: Cut, seams = 1): void { land(cutView(c), { seams }); if (asked.now) asked.now.section = true }
/** Where the places of the section are: `u` across, `z` height in units. */
export const inPlace = (u: number, w: number, z: number): P3 => [13.8889 + 0.9476 * u - 0.3194 * w, 29 + 0.3194 * u + 0.9476 * w, z]
/** A jump from a place to a place of the section: an arc, drawn to `u`. */
export function jump(c: Cut, p: readonly [number, number], q: readonly [number, number], rise: number, u: number): { line: [number, number][]; head: [number, number] } {
    const [x0, y0] = inCut(c, p[0], p[1]), [x1, y1] = inCut(c, q[0], q[1]), my = Math.min(y0, y1) - rise, f = (w: number): [number, number] => [lerp(x0, x1, w), (1 - w) * (1 - w) * y0 + 2 * w * (1 - w) * (2 * my - (y0 + y1) / 2) + w * w * y1], n = 40
    return { line: Array.from({ length: n + 1 }, (_, i) => f(u * i / n)), head: f(u) }
}
/** A clock with one hand: 60 minutes are one turn. */
export function clock(x: number, y: number, r: number, minutes: number): Node[] {
    const an = (m: number) => m / 60 * Math.PI * 2 - Math.PI / 2, arc = (from: number, to: number, q: number): [number, number][] => Array.from({ length: 41 }, (_, i) => { const a = an(lerp(from, to, i / 40)); return [x + Math.cos(a) * q, y + Math.sin(a) * q] })
    return [circle(r, { fill: radialGradient([x * 0, y * 0], r, [[0, '#fffdf4'], [0.8, '#f3ead2'], [1, '#cdbb92']]), stroke: '#6d5118', width: r * 0.09 }).at(x, y), ...strokes(Array.from({ length: 12 }, (_, i) => [0.78, 0.88].map((q): [number, number] => [x + Math.cos(an(i * 5)) * r * q, y + Math.sin(an(i * 5)) * r * q])), '#3a3f47', r * 0.045), ...(minutes > 0.5 ? stroke(arc(0, Math.min(60, minutes), r * 0.66), '#1d8f8a', r * 0.13) : []), ...(minutes > 60 ? stroke(arc(60, minutes, r * 0.48), '#0f6f6a', r * 0.13) : []), ...stroke([[x, y], [x + Math.cos(an(minutes)) * r * 0.62, y + Math.sin(an(minutes)) * r * 0.62]], '#17191d', r * 0.08), circle(r * 0.08, { fill: '#17191d', stroke: null }).at(x, y)]
}
void CURVE
export { circle, clamp, linearGradient, Node, polyPath, radialGradient, rect, text }
export type { Vec }
