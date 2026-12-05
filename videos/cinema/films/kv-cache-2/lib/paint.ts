// The flat view of what the first build of the layer does not have: 2,743 rings, 128 small searches, 90 swaps. A picture says
// `paint(id, ...)` for a thing of the table, and it is drawn where that thing is, with its camera.
import { dynamic, Node, text, type Node as N, type Path } from 'vizmatic/stage'
import type { Tabletop, TableThing } from 'vizmatic/tabletop'

export interface Spot { x: number; y: number; k: number; t: number }
type Painter = (at: Spot) => N[]
const painters = new Map<string, { w: number; painter: Painter }>()
/** A place of w by h on the table, that the painter fills. */
export function paint(id: string, x: number, y: number, w: number, h: number, painter: Painter): TableThing { painters.set(id, { w, painter }); return { kind: 'card', id, x, y, w, h, round: 4, show: 0.005, come: 'cut' } }
export const overlay = (table: Tabletop) => dynamic((t) => [...painters].flatMap(([id, { w, painter }]) => { const b = table.box(id, t); return b ? painter({ x: b.x, y: b.y, k: b.w / w, t }) : [] }))

const K = 0.5523
export const circleOf = (x: number, y: number, r: number) => ({ p: new Float64Array([x + r, y, x + r, y + K * r, x + K * r, y + r, x, y + r, x - K * r, y + r, x - r, y + K * r, x - r, y, x - r, y - K * r, x - K * r, y - r, x, y - r, x + K * r, y - r, x + r, y - K * r, x + r, y]), closed: true })
export const boxOf = (x: number, y: number, w: number, h: number) => { const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; return { p: new Float64Array([a, b, a, b, c, b, c, b, c, b, c, d, c, d, c, d, a, d, a, d, a, d, a, b, a, b]), closed: true } }
export const fill = (shapes: readonly unknown[], color: string, a = 1): N => new Node(shapes as unknown as Path).fill(color, a)
export const stroke = (shapes: readonly unknown[], color: string, width: number, a = 1): N => new Node(shapes as unknown as Path).stroke(color, width, a)
export const lineOf = (x: number, y: number, tx: number, ty: number) => ({ p: new Float64Array([x, y, x, y, tx, ty, tx, ty]), closed: false })
const made = new Map<string, N>()
export function words(value: string, size: number, color: string, x: number, y: number, a = 1, weight: 600 | 700 = 700): N {
    const px = Math.round(size), key = `${value}|${px}|${color}|${weight}`
    let one = made.get(key)
    if (!one) made.set(key, one = text(value, { size: px, color, font: 'sans', weight, anchor: 'center', align: 'center' }))
    return one.clone().at(x, y).opacity(a)
}
