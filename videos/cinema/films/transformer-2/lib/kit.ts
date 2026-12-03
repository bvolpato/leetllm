// What all scenes use: easings, cameras, the captions with their times from the storyboard, and the things that stand in the place.
import { group, linearGradient, Node, polyPath, rect, text, textWidth, type CameraPose, type Vec } from 'vizmatic/stage'
import rows from '../data/label-cues.json'
import { AT, CARD, cue } from './times'
import { paneZ, type Hour, type Sign } from './world'

export const smooth = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * k * (k * (k * 6 - 15) + 10) }
export const go = (t: number, at: number, s = 0.6): number => smooth((t - at) / s), lerp = (a: number, b: number, u: number): number => a + (b - a) * u, span = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)))
export const on = (a: number, b: number, s = 0.22) => (t: number): number => Math.min(go(t, a, s), 1 - go(t, b, 0.3))
export const wide = (q: string, size: number): number => textWidth(q, 100, { font: 'sans', weight: 700 }) / 71.5 * size
/** A camera straight on: the middle of the picture, and how many pixels one unit is. */
export const front = (x: number, z: number, ppu: number, o: Partial<CameraPose> = {}): CameraPose => ({ eye: [x, -27, z], target: [x, 0, z], lens: ppu * 27, focus: [x, -1.2, z], aperture: 0.02, ...o })
export type HeroHour = Hour & { face?: number }
export const EVE: HeroHour = { line: 14.6, sun: [6.8, 3.1, 1.0], toSun: [-0.83, -0.55, 0.055], night: 0, sky: 0.6, face: 0.9 }

// ── Captions ────────────────────────────────────────────────────────────────
/** A label on the picture: light letters with a thin shadow. The dot of a token is on the blocks and the signs, and not in a label. */
export interface Over { text: string; on: number; off: number; x: number; y: number; size: number; align?: 'left' | 'center' | 'right'; ink?: string; /** A place of the world that it stands beside. */ spot?: readonly [number, number, number] | ((t: number) => readonly [number, number, number]); /** On a pale sky: dark letters, with light behind them. */ pale?: boolean; /** It is only there when a unit of the world is at least so many pixels at its spot. */ near?: number; /** Where it goes: x, y, size, at the time. */ way?: (t: number, at: readonly [number, number, number] | null) => readonly [number, number, number]; draw?: (t: number, a: number) => Node; /** Its words come one after the other. */ live?: (t: number) => string }
export function overlay(list: readonly Over[], t: number, world_?: Node): Node[] {
    const back: Node[] = [], ahead: Node[] = []
    for (const given of list) {
        const a = Math.min(go(t, given.on, 0.25), 1 - go(t, given.off - 0.26, 0.26)); if (a < 0.02) continue
        if (given.draw) { ahead.push(given.draw(t, a)); continue }
        const at = typeof given.spot === 'function' ? given.spot(t) : given.spot, p = at && world_ ? (world_ as unknown as { spot(v: readonly number[]): readonly [number, number, number] | null }).spot(at) : null
        if (at && world_ && (!p || Math.abs(p[0] + given.x) > 1000 || Math.abs(p[1] + given.y) > 520)) continue
        if (at && p && given.near) { const q = (world_ as unknown as { spot(v: readonly number[]): readonly [number, number, number] | null }).spot([at[0] + 1, at[1], at[2]]); if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) < given.near) continue }
        const way = given.way?.(t, p), o = { ...given, x: way ? way[0] : given.x + (p ? p[0] : 0), y: way ? way[1] : given.y + (p ? p[1] : 0), size: way ? way[2] : given.size }
        const said = (o.live?.(t) ?? o.text).replaceAll('·', ''); if (!said) continue
        const w = textWidth(said, o.size, { font: 'sans', weight: 700 }), cx = Math.max(-908 + w / 2, Math.min(908 - w / 2, o.align === 'left' ? o.x + w / 2 : o.align === 'right' ? o.x - w / 2 : o.x))
        if (world_) for (const [dx, dy] of [[2, 2], [-2, 2], [2, -2], [-2, -2], [0, 3]] as const) back.push(text(said, { size: o.size, font: 'sans', weight: 700, color: o.pale ? '#e8e6e0' : '#05070b', anchor: 'center', align: 'center' }).at(cx + dx, o.y + dy).opacity(a * 0.6))
        ahead.push(text(said, { size: o.size, font: 'sans', weight: 700, color: o.ink ?? (o.pale ? '#12161f' : '#f6f2ea'), anchor: 'center', align: 'center' }).at(cx, o.y).opacity(a))
    }
    return [...back, ...ahead]
}
export const GOLD = '#ffc54d'
const used = new Set<number>()
/** When a label of the storyboard is there. Its words and its times come from the storyboard, and not from here. */
export function times(text_: string, beat: string): { on: number; off: number } {
    const i = rows.findIndex((r) => r.text === text_ && r.beat === beat); if (i < 0) throw new Error(`the storyboard has no label ${JSON.stringify(text_)} at ${beat}`)
    used.add(i); return { on: cue(rows[i]!.from), off: cue(rows[i]!.to) }
}
/** A label of the storyboard as a caption, in one line or more: the lines together are its words. */
export function cap(text_: string, beat: string, x: number, y: number, o: Partial<Over> & { lines?: readonly string[]; gap?: number } = {}): Over[] {
    const { lines = [text_], gap = 1.18, ...rest } = o, size = o.size ?? rows.find((r) => r.text === text_ && r.beat === beat)?.px ?? 64
    if (lines.join(' ').replace(/\s+/g, ' ') !== text_.replace(/\s+/g, ' ')) throw new Error(`these lines are not the words of ${JSON.stringify(text_)}`)
    return lines.map((s, i) => ({ ...times(text_, beat), text: s, x, y: y + i * size * gap, ...rest, size }))
}
/** A caption that has another free place after a time. */
export const then = (list: readonly Over[], at: number, x: number, y: number, align: 'left' | 'center' | 'right'): Over[] => list.flatMap((q, i): Over[] => [{ ...q, off: Math.min(q.off, at) }, { ...q, on: Math.max(q.on, at + 0.1), x, y: y + (q.y - list[0]!.y), align }].filter((v) => v.off > v.on && i >= 0))
/** The labels of some scenes that no caption and no sign has taken. */
export const missing = (scenes: readonly string[]): string[] => rows.flatMap((r, i) => (scenes.includes(r.beat.split(' ')[0]!) && !used.has(i) ? [`${r.beat}: ${r.text}`] : []))

// ── The strip ───────────────────────────────────────────────────────────────
export const PARTS = ['1 words become numbers', '2 in each layer', '3 the next word'], STRIP_Y = -500
const SIZE = 44, PAD = 30, GAP = 52
const widths = (): number[] => PARTS.map((p) => textWidth(p, SIZE, { font: 'sans', weight: 700 }) + PAD)
/** Where the middle of a part of the strip is. */
export const partX = (i: number): number => { const w = widths(), all = w.reduce((p, q) => p + q) + GAP * 2; return -all / 2 + w.slice(0, i).reduce((p, q) => p + q, 0) + GAP * i + w[i]! / 2 }
const ON = cue('hook 5') + 9.62, OFF = CARD - 0.9
const part = (t: number): readonly number[] => t < cue('numbers 0') - 0.1 ? [] : t < cue('layers 0') ? [0] : t < cue('token 0') ? (Math.abs(t - cue('layers 2 question') - 0.55) < 0.85 ? [1, 2] : [1]) : t < cue('scale 0') ? [2] : t < cue('recap 0') ? [] : t < cue('recap 0 Attention') ? [0] : t < cue('recap 0 Here') ? [1] : t < cue('recap 1') ? [2] : [0, 1, 2]
/** The path of the film on a beam of graphite at the top: the part that is now gives light. */
export function strip(t: number): Node[] {
    const a = Math.min(1, Math.max(0, (t - ON) / 0.4), Math.max(0, (OFF - t) / 0.4)); if (a <= 0) return []
    const lit = part(t), w = widths(), all = w.reduce((p, q) => p + q) + GAP * 2
    return [group(rect(all + 30, 60, { radius: 12, fill: '#141a22', stroke: '#39424f', width: 2 }).opacity(0.82), ...PARTS.flatMap((s, i) => { const now = lit.includes(i), x = partX(i), m = x + w[i]! / 2 + GAP / 2; return [...(now ? [rect(w[i]!, 50, { radius: 9, fill: '#f6b23c', stroke: null }).at(x, 0)] : []), text(s, { size: SIZE, font: 'sans', weight: 700, color: now ? '#14171c' : '#c3cddc', anchor: 'center', align: 'center' }).at(x, 1), ...(i < 2 ? [new Node(polyPath([[0, -8], [10, 0], [0, 8]] as Vec[])).stroke('#7b879a', 5).at(m - 5, 0)] : [])] })).at(0, STRIP_Y).opacity(a)]
}
// ── Things that stand in the place ──────────────────────────────────────────
/** The sign at the right edge of a floor: a dark board with a small upper line, and under it the word that it shows. */
export const BOARD = { x: 8.75, w: 4.4, h: 1.82, y: -0.95 }, LINE = 'if the model ended here:'
export const boardZ = (l: number): number => paneZ(l) + 0.22
export function board(l: number, a: number, b: number, lit: (t: number) => number, o: { swing?: (t: number) => number; line?: boolean; h?: number } = {}): Sign[] {
    const at = (dy: number, dz: number) => (t: number) => [BOARD.x + (o.swing?.(t) ?? 0), BOARD.y + dy, boardZ(l) + dz] as const
    return [{ text: '-', x: BOARD.x, z: boardZ(l), size: 0.5, tile: { w: BOARD.w, h: o.h ?? BOARD.h, value: (t) => 8 + 0.9 * Math.max(0, Math.min(1, lit(t))) }, show: on(a, b), at: at(0, 0) }, ...(o.line === false ? [] : [{ text: LINE, x: BOARD.x, z: boardZ(l), size: 0.245, show: on(a + 0.05, b, 0.2), at: at(-0.1, 0.56) } as Sign])]
}
/** The word on the sign of a floor. It turns over. */
export function guess(word: string, l: number, a: number, b: number, o: { size?: number; amber?: boolean; swing?: (t: number) => number; dz?: number; still?: boolean } = {}): Sign { const size = o.size ?? 0.62; return { text: word, x: BOARD.x, z: boardZ(l), size, amber: o.amber ?? false, show: on(a, b, 0.12), flip: (t) => (o.still ? 1 : go(t, a, 0.4)), at: (t) => [BOARD.x + (o.swing?.(t) ?? 0), BOARD.y - 0.1, boardZ(l) + (o.dz ?? -0.24)] } }
/** A bar of light: its length is the number. Orange for plus, blue for minus. x0 is its left end. */
export function rod(v: number, unit: number, x0: (t: number) => number, z: (t: number) => number, y: number, a: number, b: number, o: { h?: number; grow?: number; gone?: (t: number) => number; dim?: boolean } = {}): Sign { const w = Math.abs(v) * unit, h = o.h ?? 0.3; return { text: 'b', x: 0, z: 0, size: 0.1, tile: { w, h, value: o.dim ? 5.7 : v > 0 ? 6 : 7 }, show: on(a, b, 0.08), grown: (t) => go(t, a, o.grow ?? 0.4) * (1 - (o.gone?.(t) ?? 0)), at: (t) => [x0(t) + w / 2, y, z(t)] } }
/** Letters that start at x0. */
export function words(s: string, x0: number, z: number, y: number, size: number, a: number, b: number, o: { amber?: boolean; at?: (t: number) => readonly [number, number, number]; end?: boolean } = {}): Sign { return { text: s, x: x0 + (o.end ? -1 : 1) * wide(s, size) / 2, z, y, size, amber: o.amber ?? false, show: on(a, b), ...(o.at ? { at: o.at } : {}) } }
export const num = (v: number): string => v.toFixed(2).replace('-', '−')
void AT
