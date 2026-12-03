// The drawings of the flat view. In the solid view these are things of the place: the state that they draw from (lib/p*.ts) stays.
import { circle, clamp, linearGradient, Node, parseSvgPath, polyPath, radialGradient, rect, rectPath, registerFont, text, textWidth, type Path, type Vec } from 'vizmatic/stage'
import { PLATES, type Part } from './data'

/** Inter with a capital I that has serifs, so that nobody reads the token I as a 1 (fonts/make.py). */
export const FONT = registerFont('film-sans', { 400: new URL('../fonts/FilmSans-SemiBold.ttf', import.meta.url), 700: new URL('../fonts/FilmSans-Bold.ttf', import.meta.url) })
export const C = { amber: '#f2a320', amberTop: '#ffcb62', amberLow: '#9a5f0c', end: '#e9d8ae', endLow: '#9c8a62', chalk: '#efece2', red: '#c8182a', pale: '#f6f2e8', graphite: '#24282e', line: '#9cc4ff', glow: '#fff0c4', steel: '#dfe3e8', brass: '#c99a3c', ink: '#17191d' } as const
export const smooth = (u: number): number => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10) }
export const go = (t: number, at: number, seconds = 0.6): number => smooth((t - at) / seconds)
export const during = (t: number, on: number, off: number, fade = 0.3): number => go(t, on, fade) * (1 - go(t, off, fade))
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u
/** A value that goes from one to the next: [at, value, seconds]. */
export const keys = (t: number, first: number, ...next: readonly (readonly [number, number, number?])[]): number => next.reduce((v, [at, to, s = 0.6]) => lerp(v, to, go(t, at, s)), first)
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export const mixHex = (a: string, b: string, u: number): string => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i]! - v) * clamp(u)).toString(16).padStart(2, '0')).join('')
export const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const wide = (s: string, size: number, weight: 600 | 700 = 700): number => textWidth(s, size, { font: FONT, weight })

type P = readonly [number, number]
export const words = (s: string, size: number, color: string, x: number, y: number, a = 1, anchor: 'left' | 'center' | 'right' = 'center', weight: 600 | 700 = 700): Node => text(s, { size, font: FONT, weight, color, anchor, align: anchor }).at(x, y).opacity(a)
export const strokes = (all: readonly (readonly P[])[], color: string, width: number, a = 1): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap((p) => polyPath(p as Vec[])) as unknown as Path).stroke(color, width, a)] : [])
export const stroke = (points: readonly P[], color: string, width: number, a = 1): Node[] => (points.length > 1 ? strokes([points], color, width, a) : [])
export const poly = (points: readonly P[], fill: string, a = 1): Node[] => (points.length > 2 && a > 0.004 ? [new Node(polyPath(points as Vec[], true)).fill(fill, a)] : [])
export const boxes = (all: readonly (readonly [x: number, y: number, w: number, h: number])[], color: string, a = 1, round = 0): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap(([x, y, w, h]) => rectPath(x - w / 2, y - h / 2, w, h, round)) as unknown as Path).fill(color, a)] : [])
export const dashes = (from: P, to: P, step = 22): [number, number][][] => { const long = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.round(long / step)); return Array.from({ length: n }, (_, i): [number, number][] => [0, 0.55].map((d): [number, number] => [lerp(from[0], to[0], (i + d) / n), lerp(from[1], to[1], (i + d) / n)])) }
export const glow = (x: number, y: number, r: number, color: string, a: number, flat = 1): Node[] => (a > 0.01 ? [circle(r, { fill: radialGradient([0, 0], r, [0, 1, 2, 3, 4, 5, 6].map((i): [number, string] => [i / 6, color.slice(0, 7) + Math.round(255 * 0.6 * a * Math.pow(1 - i / 6, 2)).toString(16).padStart(2, '0')])), stroke: null }).scale([1, flat]).at(x, y)] : [])
export const arrow = (from: P, to: P, color: string, width: number, a = 1): Node[] => { const an = Math.atan2(to[1] - from[1], to[0] - from[0]), long = Math.hypot(to[0] - from[0], to[1] - from[1]), q = Math.min(width * 2.4 + 8, long * 0.7), tip = (d: number): [number, number] => [to[0] - Math.cos(an + d) * q, to[1] - Math.sin(an + d) * q]; return long < 2 ? [] : strokes([[from, to], [tip(0.5), to, tip(-0.5)]], color, width, a) }
export const moved = (nodes: readonly Node[], x: number, y: number, a = 1, k = 1): Node[] => { if (a < 0.01) return []; const g = new Node().at(x, y).set('sx', k).set('sy', k).opacity(a); g.add(...nodes); return [g] }

// ── The track ───────────────────────────────────────────────────────────────
/** 17.6 px for a meter, and 0 is at the left. One meter is one percent. */
export const PX = 17.6, X0 = -880
export const X = (m: number): number => X0 + PX * m
/** The place of the line: its middle, and how high a bar is. */
export const LINE_Y = 105, LINE_H = 90, LANE = 80
/** The light of an hour: the sky and the steps above, the steps below, the cinder far and near, and the color of the chalk. */
export interface Hour { sky: string; step: string; far: string; near: string; sun?: string; rain?: number; masts?: number; steam?: number }
export const HOURS = {
    blue: { sky: '#27384f', step: '#1a2534', far: '#121720', near: '#0c0f15' }, first: { sky: '#6a4a36', step: '#3a2d2a', far: '#1d1714', near: '#0f0c0b', sun: '#ff9d4a' }, cloud: { sky: '#565e67', step: '#3b4148', far: '#1b1d20', near: '#101113' },
    rain: { sky: '#333b45', step: '#252c35', far: '#14181d', near: '#0b0d11', rain: 1, masts: 0.5 }, sun: { sky: '#665a48', step: '#443d35', far: '#1f1b17', near: '#110f0d', sun: '#ffd08a', steam: 1 }, night: { sky: '#070b12', step: '#0e141d', far: '#0d1117', near: '#07090d', masts: 1 }, rise: { sky: '#8a5f45', step: '#46352f', far: '#221a16', near: '#120e0c', sun: '#ffb35c' },
} satisfies Record<string, Hour>
export type HourName = keyof typeof HOURS
/** What is behind all: the steps on the far side, and the cinder from `edge` down. `turn` is how far the camera is along them, in pixels. */
export function field(hour: Hour, edge: number, t: number, o: { a?: number; turn?: number; from?: Hour; u?: number } = {}): Node[] {
    const { turn = 0, from = hour, u = 1 } = o, m = (k: 'sky' | 'step' | 'far' | 'near') => mixHex(from[k], hour[k], u), out: Node[] = [], top = -540, wall = edge - 34
    out.push(rect(1920, Math.max(1, wall - top), { fill: linearGradient([0, top], [0, wall], [[0, m('sky')], [1, m('step')]]), stroke: null }).at(0, (top + wall) / 2))
    const rows: P[][] = []
    for (let y = wall - 6, d = 30; y > top; y -= d, d *= 0.985) rows.push([[-960, y], [960, y]])
    out.push(...strokes(rows, '#000000', 3, 0.22), ...strokes(rows.map((p) => p.map(([x, y]): P => [x, y + 3])), '#ffffff', 1.5, 0.05), ...boxes([-840, -420, 0, 420, 840].map((x) => [((x - turn * 0.3 + 1260) % 1680 + 1680) % 1680 - 840, (top + wall) / 2, 34, wall - top] as const), '#000000', 0.16))
    const sun = hour.sun ?? from.sun, sa = (hour.sun ? u : 0) + (from.sun && from !== hour ? 1 - u : 0)
    if (sun && sa > 0.01) out.push(...glow(900, wall - 30, 1100, sun, Math.min(1, sa) * 0.75, 0.55))
    const masts = lerp(from.masts ?? 0, hour.masts ?? 0, u)
    if (masts > 0.01) for (const x of [-900, -330, 330, 900]) out.push(...poly([[x, -600], [x - 330, edge + 260], [x + 330, edge + 260]], '#cfe0f5', 0.035 * masts), ...glow(x, -560, 260, '#dfeaff', 0.5 * masts))
    out.push(rect(1920, 36, { fill: linearGradient([0, -18], [0, 18], [[0, mixHex(m('step'), '#000000', 0.45)], [1, mixHex(m('far'), '#000000', 0.3)]]), stroke: null }).at(0, edge - 16))
    out.push(rect(1920, 541 - edge, { fill: linearGradient([0, edge], [0, 540], [[0, m('far')], [1, m('near')]]), stroke: null }).at(0, (edge + 540) / 2))
    if (sun && sa > 0.01) out.push(...glow(1100, edge + 120, 1200, sun, Math.min(1, sa) * 0.22, 0.4))
    const grit = Array.from({ length: 150 }, (_, i) => [hash(i) * 1920 - 960, edge + 8 + Math.pow(hash(i + 400), 1.4) * (530 - edge), 2 + 3 * hash(i + 800), 2 + hash(i + 900)] as const)
    out.push(...boxes(grit.filter((_, i) => i % 2 === 0), '#ffffff', 0.05), ...boxes(grit.filter((_, i) => i % 2), '#000000', 0.25))
    const steam = lerp(from.steam ?? 0, hour.steam ?? 0, u)
    if (steam > 0.01) for (let i = 0; i < 9; i++) { const q = (hash(i) + t * 0.05) % 1; out.push(...glow(hash(i + 30) * 1900 - 950 + 40 * Math.sin(t * 0.5 + i), edge + 160 - 300 * q, 190, '#fff6e6', 0.16 * steam * Math.sin(q * Math.PI), 0.6)) }
    return out
}
export const rain = (t: number, a: number): Node[] => boxes(Array.from({ length: 110 }, (_, i) => [((i * 211.7) % 2100) - 1020, ((i * 137.3 + t * 1700) % 1240) - 620, 2, 44] as const), '#cfdbe6', a * 0.36)
/** The chalk of the track: the lines of six lanes, the start, the finish, and a mark for each 10 meters. */
export function chalk(yc: number, pitch: number, a = 1, marks = 1, lanes = 1): Node[] {
    const y0 = yc - 3 * pitch, y1 = yc + 3 * pitch
    return [...strokes(Array.from({ length: 7 }, (_, i): P[] => [[X0, y0 + i * pitch], [2000, y0 + i * pitch]]), C.chalk, 2.5, 0.2 * a * lanes), ...strokes(Array.from({ length: 9 }, (_, i): P[] => [[X(10 * i + 10), y0], [X(10 * i + 10), y1]]), C.chalk, 2, 0.16 * a * marks), ...stroke([[X0, y0 - 6], [X0, y1 + 6]], C.chalk, 8, 0.85 * a), ...stroke([[X(100) + 4, y0 - 6], [X(100) + 4, y1 + 6]], C.chalk, 8, 0.85 * a)]
}
/** The chalk of the picture of the line: the line is in the far lane. */
export const track = (): Node[] => chalk(LINE_Y + 2.5 * LANE, LANE, 1, 0.5, 0.35)
/** The ruler before the line: a tick at each 10 meters with its number. `lit` are numbers that the voice names. */
export function ruler(y: number, a: number, o: { only?: readonly number[]; lit?: (m: number) => number; size?: number } = {}): Node[] {
    if (a < 0.01) return []
    const at = Array.from({ length: 11 }, (_, i) => 10 * i)
    return [...strokes(at.map((m): P[] => [[X(m), y - 40], [X(m), y - 26]]), C.chalk, 4, 0.8 * a), ...at.filter((m) => !o.only || o.only.includes(m)).map((m) => { const u = o.lit?.(m) ?? 0; return words(String(m), o.size ?? 44, mixHex('#b9b6ad', '#ffffff', u), X(m) + (m === 0 ? 16 : m === 100 ? -52 : 0), y, a, 'center', u > 0.5 ? 700 : 600) })]
}

// ── The bars ────────────────────────────────────────────────────────────────
export interface BarStyle { lit?: number; dim?: number; a?: number; hero?: boolean; rest?: boolean; stand?: number }
/** One bar of amber from x0 to x1, with the middle of its height at y. */
export function bar(x0: number, x1: number, y: number, h: number, { lit = 0, dim = 0, a = 1, hero = false, rest = false }: BarStyle = {}): Node[] {
    const w = x1 - x0
    if (w < 0.3 || a < 0.01) return []
    const d = (c: string) => mixHex(mixHex(c, '#15120e', dim * 0.72), '#fff3cf', lit * 0.55), face = rest ? C.end : C.amber, top = rest ? '#fff5da' : C.amberTop, low = rest ? C.endLow : C.amberLow, th = h * 0.2, gap = Math.min(1.5, w * 0.12), out: Node[] = []
    if (lit > 0.01) out.push(...glow((x0 + x1) / 2, y, Math.max(90, w * 0.62), '#ffc64a', 0.55 * lit, Math.min(1, 170 / Math.max(90, w * 0.62))))
    out.push(rect(w, 14, { radius: 6, fill: '#000000', stroke: null }).at((x0 + x1) / 2, y + h / 2 + 6).opacity(0.4 * a))
    out.push(rect(w - gap, h, { radius: Math.min(5, w / 3), fill: linearGradient([0, -h / 2], [0, h / 2], [[0, d(face)], [0.55, d(mixHex(face, low, 0.25))], [1, d(low)]]), stroke: null }).at((x0 + x1 - gap) / 2, y).opacity(a))
    out.push(rect(w - gap, th, { radius: Math.min(5, w / 3), fill: d(top), stroke: null }).at((x0 + x1 - gap) / 2, y - h / 2 + th / 2).opacity(a))
    if (hero) out.push(rect(w - gap - 3, h - 2, { radius: Math.min(5, w / 3), fill: null, stroke: '#ffffff', width: 3.5 }).at((x0 + x1 - gap) / 2, y).opacity(a * (0.85 - 0.5 * dim)))
    return out
}
const TONES = ['#fff3d2', '#f3dfae', '#dcc48d', '#c3a96f']
/** The many tokens of the end as thin plates at their true places. `xOf` gives the place of a meter, and what is too thin for a pixel is a mean. */
export function plates(from: number, to: number, xOf: (m: number) => number, y: number, h: number, o: { a?: number; dim?: number; power?: number; list?: readonly (readonly [number, number])[] } = {}): Node[] {
    const { a = 1, dim = 0 } = o, x0 = Math.max(-962, xOf(from)), x1 = Math.min(962, xOf(to))
    if (a < 0.01 || x1 - x0 < 0.4) return []
    const d = (c: string) => mixHex(c, '#15120e', dim * 0.72), by: (readonly [number, number, number, number])[][] = [[], [], [], []], out: Node[] = [rect(x1 - x0, 14, { radius: 5, fill: '#000000', stroke: null }).at((x0 + x1) / 2, y + h / 2 + 6).opacity(0.4 * a), ...boxes([[(x0 + x1) / 2, y, x1 - x0, h]], d('#d8c59a'), a)]
    const list = o.list ?? PLATES.slice(5).map((p): readonly [number, number] => [p[2], p[2] + p[1]])
    let i = 0, x = x0
    const cell = 2
    while (i < list.length && xOf(list[i]![1]) < x0) i++
    for (; i < list.length; i++) {
        const [p, q] = list[i]!, l = xOf(p), r = xOf(q)
        if (l > x1) break
        if (r - l >= cell) { by[Math.floor(hash(i * 1.7) * 4)]!.push([(Math.max(l, x0) + Math.min(r, x1)) / 2, y, Math.max(0.8, Math.min(r, x1) - Math.max(l, x0) - (r - l > 6 ? 1.6 : 0.5)), h]); x = r; continue }
        // A column of `cell` pixels has some plates: its tone is their mean.
        if (r < x) continue
        let sum = 0, n = 0
        const end = Math.max(x, l) + cell
        while (i < list.length && xOf(list[i]![0]) < end) { sum += hash(i * 1.7); n++; i++ }
        i--
        by[Math.min(3, Math.floor((sum / Math.max(1, n)) * 4))]!.push([Math.max(x, l) + cell / 2, y, cell, h]); x = end
    }
    by.forEach((set, k) => out.push(...boxes(set, d(TONES[k]!), a)))
    // Behind the last plate of the list are those that are thinner than all in it: only a mean can be seen.
    const last = Math.max(x0, xOf(list[list.length - 1]![1])), room = x1 - last
    if (room > 3) for (const k of [1, 2]) out.push(...boxes(Array.from({ length: Math.ceil(room / 2) }, (_, j) => [last + j * 2 + 1, y, 2, h] as const).filter(([x]) => (hash(Math.round(x) * 0.77) > 0.5) === (k === 1)), d(TONES[k]!), 0.6 * a))
    out.push(...boxes([[(x0 + x1) / 2, y - h / 2 + h * 0.09, x1 - x0, h * 0.18]], d('#fffaf0'), 0.5 * a), ...boxes([[(x0 + x1) / 2, y + h / 2 - h * 0.1, x1 - x0, h * 0.2]], '#3a2c12', 0.3 * a))
    return out
}
/** The whole line: bars end to end, then the plates of the rest. */
export function line(parts: readonly Part[], o: { y?: number; h?: number; xOf?: (m: number) => number; style?: (p: Part, i: number) => BarStyle; a?: number; power?: number } = {}): Node[] {
    const { y = LINE_Y, h = LINE_H, xOf = X, a = 1 } = o
    return parts.flatMap((p, i) => { const s = { a, ...o.style?.(p, i) }; return p.plain ? bar(xOf(p.from), xOf(p.to), y, h, { ...s, rest: true }) : p.rest ? [...(xOf(p.to) - xOf(p.from) > 0.5 ? plates(p.from, p.to, xOf, y, h, { ...s, list: squeezed(p) }) : [])] : bar(xOf(p.from), xOf(p.to), y, h, s) })
}
/** The plates of the rest for a line that is not the first one: the same plates, squeezed or stretched to its room. At another temperature each has another share, and `power` says which. */
const cache = new Map<string, (readonly [number, number])[]>()
function squeezed(p: Part): readonly (readonly [number, number])[] {
    const room = p.to - p.from, key = room.toFixed(2)
    let list = cache.get(key)
    if (!list) {
        const power = room > 6.3 ? lerp(1, 0.5, clamp((room - 6.27) / 71.2)) : 1, all = PLATES.slice(5).map((q) => Math.pow(q[1], power)), tail = room * 0.51 * (1 - power), sum = all.reduce((a, b) => a + b, 0) * (tail > 0 ? (room / (room - tail)) : 1)
        let x = 0
        list = all.map((v): readonly [number, number] => { const l = x; x += v * room / sum; return [l, x] })
        if (cache.size > 200) cache.clear()
        cache.set(key, list)
    }
    return list.map(([l, r]): readonly [number, number] => [p.from + l, p.from + r])
}

// ── The things ──────────────────────────────────────────────────────────────
/** The steel ball, with its middle at (x, y). `drop` is how long the line down to its place is. */
export function ball(x: number, y: number, r = 24, a = 1, drop = 0): Node[] {
    if (a < 0.01) return []
    return [...(drop > 4 ? strokes(dashes([x, y + r + 4], [x, y + r + drop], 18), '#ffffff', 3, 0.7 * a) : []), ...glow(x, y, r * 2.6, '#ffffff', 0.3 * a), circle(r, { fill: radialGradient([-r * 0.35, -r * 0.4], r * 1.5, [[0, '#ffffff'], [0.35, '#dfe4ea'], [0.8, '#8d949d'], [1, '#5b626b']]), stroke: '#30353c', width: Math.max(1.5, r * 0.08) }).at(x, y).opacity(a)]
}
/** A puff of chalk where a ball has hit, `s` seconds ago. */
export const puff = (x: number, y: number, s: number): Node[] => (s <= 0 || s > 0.8 ? [] : Array.from({ length: 9 }, (_, i) => circle(5 + 22 * s * (0.5 + hash(i)), { fill: '#ffffff', stroke: null }).at(x + (hash(i + 3) - 0.5) * 150 * Math.sqrt(s), y - 46 * Math.sqrt(s) * hash(i + 9)).opacity(0.3 * (1 - s / 0.8))))
/** Where a ball is that falls from y0 and lands on y1 at `hit`. */
export const fall = (t: number, hit: number, y0: number, y1: number, seconds = 0.3): number => { const u = clamp((t - hit + seconds) / seconds), after = t - hit; return after > 0 ? y1 - Math.abs(Math.sin(Math.min(after, 0.36) / 0.12 * Math.PI)) * 16 * Math.max(0, 1 - after / 0.36) : lerp(y0, y1, u * u) }
/** A white board with split flaps: one cell for each character. A cell turns when its time in `turns` has not come. */
export function flaps(s: string, x: number, y: number, size: number, o: { a?: number; rolling?: number; t?: number; on?: number; gap?: number; ink?: string } = {}): Node[] {
    const { a = 1, rolling = 0, t = 0, on = 1, gap = size * 0.035, ink = '#ffffff' } = o, cw = (c: string) => (c === '.' ? size * 0.3 : size * 0.6), h = size * 0.92, ws = [...s].map(cw), all = ws.reduce((p, q) => p + q, 0) + gap * (s.length - 1), out: Node[] = []
    if (a < 0.01) return out
    let left = x - all / 2
    ;[...s].forEach((c, i) => {
        const w = ws[i]!, cx = left + w / 2, roll = rolling > 0.5 + i * 0.1 || rolling >= 1, shown = roll && c !== '.' ? String(Math.floor(hash(Math.floor(t * 22) * 7.3 + i * 13.1) * 10)) : c
        out.push(rect(w, h, { radius: size * 0.06, fill: linearGradient([0, -h / 2], [0, h / 2], [[0, '#2b2f35'], [0.49, '#23272c'], [0.51, '#16181b'], [1, '#1f2226']]), stroke: '#000000', width: 2 }).at(cx, y).opacity(a))
        if (shown !== ' ') out.push(words(shown, size * (c === '.' ? 0.86 : 0.92), mixHex('#3a3f46', ink, on), cx, y + size * 0.01, a * (roll ? 0.55 : 1), 'center', 700))
        out.push(...strokes([[[cx - w / 2 + 2, y], [cx + w / 2 - 2, y]]], '#000000', Math.max(2, size * 0.018), 0.8 * a))
        left += w + gap
    })
    return out
}
export const flapsWide = (s: string, size: number): number => [...s].reduce((p, c) => p + (c === '.' ? size * 0.3 : size * 0.6), 0) + size * 0.035 * (s.length - 1)
export interface BoardState { text: string; rolling?: number; on?: number; a?: number; fold?: number; name?: number; size?: number }
/** The board beside the track: white housing, flaps, the name of its small program, and a post. */
export function board(t: number, x: number, y: number, b: BoardState): Node[] {
    const { a = 1, fold = 0, size = 200 } = b
    if (a < 0.01) return []
    const w = flapsWide('00.00', size) + 44, named = (b.name ?? 0) > 0.01, h = size * 0.92 + 36 + (b.name === undefined ? 0 : 74), g = new Node().at(x, y).opacity(a).set('sy', 1 - 0.94 * fold), cy = b.name === undefined ? 0 : -37
    g.add(rect(26, 60, { fill: '#8e949c', stroke: null }).at(0, h / 2 + 12), rect(w, h, { radius: 18, fill: linearGradient([0, -h / 2], [0, h / 2], [[0, mixHex('#f4f5f6', '#5a6068', 1 - (b.on ?? 1))], [1, mixHex('#c9ccd1', '#41464d', 1 - (b.on ?? 1))]]), stroke: '#7b8088', width: 3 }), ...flaps(b.text, 0, cy, size, { t, rolling: b.rolling ?? 0, on: b.on ?? 1 }))
    if (named) g.add(words('our program', 56, '#23262b', 0, h / 2 - 46, b.name, 'center', 700))
    return [g]
}
/** The model: a graphite gate across the lanes, from x to the right. `on` is how much light comes out of its six slots. */
export function gate(x0: number, x1: number, yc: number, pitch: number, on: number | ((lane: number) => number), o: { a?: number; name?: number } = {}): Node[] {
    const y0 = yc - 3 * pitch - 44, y1 = yc + 3 * pitch + 44, h = y1 - y0, g: Node[] = [], lit = (i: number) => (typeof on === 'number' ? on : on(i))
    g.push(rect(x1 - x0 + 10, h + 16, { radius: 22, fill: '#000000', stroke: null }).at((x0 + x1) / 2 + 4, (y0 + y1) / 2 + 12).opacity(0.4), rect(x1 - x0, h, { radius: 18, fill: linearGradient([x0, 0], [x1, 0], [[0, '#15181c'], [0.6, C.graphite], [1, '#343a43']]), stroke: C.line, width: 4 }).at((x0 + x1) / 2, (y0 + y1) / 2))
    for (let i = 0; i < 6; i++) { const y = yc + (i - 2.5) * pitch, u = lit(i), sh = Math.min(86, pitch * 0.76); if (u > 0.01) g.push(...glow(x1, y, 170, C.glow, 0.5 * u)); g.push(rect(30, sh, { radius: 6, fill: mixHex('#08090b', C.glow, u), stroke: mixHex('#3c434d', C.glow, u), width: 3 }).at(x1 - 17, y)) }
    return (o.a ?? 1) < 1 ? moved(g, 0, 0, o.a) : g
}
/** The brass dial of the temperature: ticks at 0, 1 and 2, and a hand. */
export function dial(x: number, y: number, d: number, value: number, a = 1, ticks = true): Node[] {
    if (a < 0.01) return []
    const g = new Node().at(x, y).opacity(a), an = (v: number) => (-210 + 240 * v / 2) * Math.PI / 180, r = d / 2, dir = (v: number, k: number): [number, number] => [Math.cos(an(v)) * r * k, Math.sin(an(v)) * r * k]
    g.add(circle(r, { fill: linearGradient([-r, -r], [r, r], [[0, '#f0cf7e'], [0.5, C.brass], [1, '#8d6a22']]), stroke: '#5c430f', width: 3 }), circle(r * 0.82, { fill: '#f7ecd0', stroke: '#8d6a22', width: 3 }))
    g.add(...strokes([0, 0.5, 1, 1.5, 2].map((v) => [dir(v, 0.66), dir(v, 0.8)]), '#5c430f', d * 0.02), ...strokes([[[0, 0], dir(value, 0.64)]], C.red, d * 0.045), circle(r * 0.1, { fill: '#5c430f', stroke: null }))
    if (ticks) for (const v of [0, 1, 2]) { const [p, q] = dir(v, 1.24); g.add(words(String(v), Math.max(44, d * 0.18), '#f1f4ff', p, q, 1, 'center', 700)) }
    return [g]
}
/** The gate of top-p: a white frame across the line at x, with a plate. */
export function stop(x: number, y: number, h: number, a = 1): Node[] {
    if (a < 0.01) return []
    return moved([...glow(0, 0, 130, '#ffffff', 0.25), rect(12, h, { radius: 5, fill: '#ffffff', stroke: '#6d737b', width: 2 }), rect(52, 14, { radius: 6, fill: '#ffffff', stroke: '#6d737b', width: 2 }).at(0, -h / 2), rect(52, 14, { radius: 6, fill: '#ffffff', stroke: '#6d737b', width: 2 }).at(0, h / 2)], x, y, a)
}
/** The man in the coat, from behind, with his feet at (x, y) and `k` as his height in pixels. He can have a phone, or push a cart. */
export function man(x: number, y: number, k: number, o: { a?: number; color?: string; rim?: string; phone?: number; step?: number; flip?: boolean } = {}): Node[] {
    const { a = 1, color = '#0b0d11', rim = '#5d6a7a', step = 0 } = o
    if (a < 0.01) return []
    const s = Math.sin(step) * 10, g = new Node().at(x, y).set('sx', (o.flip ? -k : k) / 200).set('sy', k / 200).opacity(a)
    g.add(...strokes([[[-13, -70], [-13 - s, -4]], [[13, -70], [13 + s, -4]]], color, 20), circle(21, { fill: color, stroke: rim, width: 2.5 }).at(0, -178), new Node(parseSvgPath('M-30 -150C-14 -164 14 -164 30 -150C42 -126 46 -84 48 -38C18 -30 -18 -30 -48 -38C-46 -84 -42 -126 -30 -150Z')).fill(color).stroke(rim, 2.5), new Node(parseSvgPath('M-24 -188C-14 -204 14 -204 24 -188L34 -184L-34 -184Z')).fill(color).stroke(rim, 2))
    if (o.phone) g.add(...strokes([[[34, -132], [52, -104], [40, -122]]], color, 17), rect(16, 28, { radius: 3, fill: '#bcd8ff', stroke: null }).at(44, -128).opacity(o.phone))
    return [g]
}
/** His dog, from the side, with its feet at (x, y). `up` lifts its head. */
export function dog(x: number, y: number, k: number, o: { a?: number; color?: string; rim?: string; up?: number; flip?: boolean; step?: number } = {}): Node[] {
    const { a = 1, color = '#0b0d11', rim = '#5d6a7a', up = 0, step = 0 } = o
    if (a < 0.01) return []
    const g = new Node().at(x, y).set('sx', (o.flip ? -k : k) / 100).set('sy', k / 100).opacity(a), hy = -62 - 22 * up, s = Math.sin(step) * 7
    g.add(...strokes([[[-38, -40], [-40 + s, -2]], [[-26, -40], [-26 - s, -2]], [[34, -40], [36 - s, -2]], [[24, -40], [24 + s, -2]]], color, 10), new Node(parseSvgPath('M-48 -56C-30 -66 24 -66 44 -58C54 -44 46 -30 30 -30C6 -26 -20 -28 -42 -32C-54 -38 -54 -50 -48 -56Z')).fill(color).stroke(rim, 2), ...strokes([[[40, -54], [54, hy + 8]]], color, 20), circle(17, { fill: color, stroke: rim, width: 2 }).at(58, hy), new Node(parseSvgPath(`M62 ${hy - 6}L90 ${hy + 2}L88 ${hy + 12}L60 ${hy + 13}Z`)).fill(color).stroke(rim, 2), new Node(parseSvgPath(`M48 ${hy - 12}L40 ${hy + 16}L54 ${hy + 8}Z`)).fill(color).stroke(rim, 2), ...strokes([[[-48, -52], [-66, -72 - 8 * Math.sin(step * 1.4)]]], color, 8))
    return [g]
}
export { circle, clamp, linearGradient, Node, parseSvgPath, polyPath, radialGradient, rect }
export type { Vec }
