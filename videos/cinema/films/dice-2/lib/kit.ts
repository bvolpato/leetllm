// The pictures: what is drawn behind and before the things of the table, and the things that come back.
import type { Tabletop, TableKit, TablePicture, TableThing } from 'vizmatic/tabletop'
import { LINE_H, LINE_Y, Node, wide, X } from './draw'
import { LINE } from './data'
import { row } from './times'

export type Things = TableThing[]
type Of<K extends TableThing['kind']> = Extract<TableThing, { kind: K }>
export type Painter = (t: number) => Node[]
/** A picture with what is drawn behind its things, and before them. */
export interface Pic extends TablePicture { at: number; back?: Painter; front?: Painter; things: (t: number, kit: TableKit) => Things }

/** The drawings of the pictures in the flat view. */
export function dress(shown: Tabletop, pictures: readonly Pic[]): void {
    const picture = shown.node.children[0]!, base = picture.draw!
    picture.draw = (t) => {
        const [, world] = base(t) as readonly Node[]
        let i = 0
        while (i + 1 < pictures.length && t >= pictures[i + 1]!.at) i++
        const now = pictures[i]!
        return [...(now.back?.(t) ?? []), world!, ...(now.front?.(t) ?? [])]
    }
}
/** A label of the writer: its text, its size and its times. Only its place is ours. `part` is one side of a `|`. */
export function L(id: string, x: number, y: number, o: Partial<Of<'label'>> & { part?: number } = {}): TableThing { const r = row(id), { part, ...own } = o; return { kind: 'label', id: part === undefined ? id : `${id}.${part}`, text: part === undefined ? r.text : r.text.split('|')[part]!.trim(), size: r.px, on: r.on, off: r.off - 0.12, x, y, weight: 700, ...own } }
/** A label with its left side at x. */
export const Lx = (id: string, x: number, y: number, o: Partial<Of<'label'>> & { part?: number } = {}): TableThing => L(id, x, y, { align: 'left', ...o })
/** A name at its thing. It is there while `show` is more than nothing. */
export const name = (id: string, text: string, x: number, y: number, size: number, o: Partial<Of<'label'>> = {}): TableThing => ({ kind: 'label', id: `n.${id}`, text, size, x, y, weight: 700, come: 'cut', ...o })
/** Words as people read them: one block for each word (or token), red, side by side, with the middle of all at x. */
export function blocks(kit: TableKit, id: string, cells: readonly string[], o: { x?: number; y: number; size: number; on?: readonly number[]; off?: number; show?: number; most?: number; lit?: (i: number) => number; left?: number; gap?: number; lift?: (i: number) => number }): Things {
    const gap = o.gap ?? Math.round(o.size * 0.12), raw = cells.map((c) => { const dot = c.startsWith(' '), text = dot ? c.slice(1) : c; return { text, dot, w: Math.max(o.size * 0.8, kit.wide(text, o.size) + o.size * (dot ? 0.8 : 0.5)) } }), all = raw.reduce((p, c) => p + c.w, 0) + gap * (cells.length - 1), k = Math.min(1, (o.most ?? 1790) / all), size = o.size * k
    let x = o.left ?? (o.x ?? 0) - all * k / 2
    return raw.map((c, i): TableThing => { const w = c.w * k, at = x + w / 2; x += w + gap * k; return { kind: 'block', id: `${id}.${i}`, text: c.text, dot: c.dot, size, w, h: size * 1.46, edge: Math.round(size * 0.17), x: at, y: o.y, show: o.show ?? 1, lit: o.lit?.(i) ?? 0, lift: o.lift?.(i) ?? 0, ...(o.on ? { on: o.on[Math.min(i, o.on.length - 1)]! } : { come: 'cut' as const }), ...(o.off === undefined ? {} : { off: o.off }) } })
}
/** Tokens of a run as blocks: a dot is a space in front. */
export const tokens = (list: readonly { token: string }[]): string[] => list.filter((s) => s.token !== '<|im_end|>').map((s) => s.token)

// ── The line with its names ─────────────────────────────────────────────────
/** Where the names of the first line stand: over their bars. `As` and `Hi` are higher, at a thin leader. */
export const NAME_Y = 8, HIGH_Y = -82, TOP = LINE_Y - LINE_H / 2
const mid = (i: number) => X((LINE[i]!.from + LINE[i]!.to) / 2)
export const FIRST_NAMES: readonly (readonly [text: string, x: number, y: number])[] = [['I 49', mid(0), NAME_Y], ['Yes 29', mid(1), NAME_Y], ['Hello 13', mid(2) - 52, NAME_Y], ['As 2', 620, HIGH_Y], ['Hi 1', 838, HIGH_Y]]
/** The leaders of `As` and `Hi`. */
export const LEADERS = (): (readonly (readonly [number, number])[])[] => [[[mid(3), TOP - 2], [mid(3), HIGH_Y + 2], [620 + wide('As 2', 80) / 2 + 12, HIGH_Y + 2]], [[mid(4), TOP - 2], [mid(4), NAME_Y - 36], [800, HIGH_Y + 40]]]
/** Where a label at the top of the line picture is: at the left of the board. */
export const HEAD_X = -330, HEAD_Y = -300, BOARD_X = 560, BOARD_Y = -282
