// The flat view of what the layer does not have: the shadows on the cloth, the hands, grids of many cells. A picture says paint(id, ...) for a
// thing of the table, and it is drawn where that thing is now, with its camera. In the solid view these are things of the film.
import { clamp, dynamic, Node, polyPath, rectPath, type Path, type Vec } from 'vizmatic/stage'
import type { Tabletop, TableSpotlight } from 'vizmatic/tabletop'

export interface Spot { x: number; y: number; w: number; h: number; a: number; t: number }
/** The hands and the piles of this moment, for the solid view. */
export const HAND_AT = new Map<string, { x: number; y: number; k: number; flip: boolean }>(), PILE_AT = new Map<string, { piles: number[][]; first: number[] }>()
/** What a ribbon is in the solid view: its row, its whole width and its height in pixels, its depth, and the light that comes through it. */
export const RIBS = new Map<string, { row: number; w: number; h: number; depth: number | undefined; roll: boolean; glow: number }>()
/** Cells that are in the air in the solid view, and how deep. */
export const AIR = new Map<string, number>()
/** Labels over the picture that are not at the front of the stage, and how deep. */
export const OVERDEEP = new Map<string, number>()
/** Blocks that go from one place to another one, and how deep they stand now. */
export const BLOCKDEEP = new Map<string, number>()
export const painters = new Map<string, (at: Spot) => Node[]>()
export function paint(id: string, painter: (at: Spot) => Node[]): void { painters.set(id, painter) }

const smooth = (u: number) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10) }
export const SPOTS: TableSpotlight[] = []
const ids = (on: string | readonly string[] | null): readonly string[] | null => (typeof on === 'string' ? [on] : on)
/** What the light leaves of a thing, as the flat view does it. */
export function weak(id: string, t: number): number {
    if (id.startsWith('!')) return 1
    let k = -1
    while (k + 1 < SPOTS.length && t >= SPOTS[k + 1]![0]) k++
    const now = k < 0 ? null : ids(SPOTS[k]![1]), before = k < 1 ? null : ids(SPOTS[k - 1]![1]), u = k < 0 ? 1 : smooth((t - SPOTS[k]![0] + 0.1) / 0.5)
    if (now === null && (before === null || u >= 1)) return 1
    const has = (all: readonly string[] | null) => (all === null ? 1 : all.some((one) => id === one || one.startsWith(`${id}.`)) ? 1 : 0)
    return 0.36 + 0.64 * (has(before) * (1 - u) + has(now) * u)
}
/** The drawings over the table, where its things are now. */
export function drawings(table: Tabletop): Node {
    return dynamic((t) => {
        const { atoms, view, pan } = table.state(t), world = new Node().set('sx', view.zoom).set('sy', view.zoom).at(-(view.x + pan) * view.zoom, -view.y * view.zoom), seen = new Set<string>()
        for (const atom of atoms) {
            const painter = painters.get(atom.of)
            if (!painter || seen.has(atom.of) || atom.kind !== 'card') continue
            seen.add(atom.of)
            const body = atom as unknown as { x: number; y: number; w: number; h: number; lift?: number }
            world.add(...painter({ x: body.x, y: body.y - (body.lift ?? 0), w: body.w, h: body.h, a: atom.a * weak(atom.of, t), t }))
        }
        return [world]
    })
}

export const put = (n: Node, x: number, y: number, k = 1, a = 1, ky = k): Node => { const g = new Node(); g.add(n); g.set('sx', k).set('sy', ky).at(x, y).opacity(a); return g }
export const boxes = (all: readonly (readonly [x: number, y: number, w: number, h: number])[], color: string, a = 1, round = 0): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap(([x, y, w, h]) => rectPath(x - w / 2, y - h / 2, w, h, round)) as unknown as Path).fill(color, a)] : [])
export const stroke = (points: Vec[], color: string, width: number, a = 1): Node => new Node(polyPath(points)).stroke(color, width, a)
export const strokes = (all: readonly Vec[][], color: string, width: number, a = 1): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap((p) => polyPath(p)) as unknown as Path).stroke(color, width, a)] : [])

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export const mixHex = (a: string, b: string, u: number): string => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i]! - v) * clamp(u)).toString(16).padStart(2, '0')).join('')
export const VEC = { plus: '#ff8420', minus: '#3a86ff', zero: '#4c515b' } as const
export const cellColor = (v: number): string => mixHex(VEC.zero, v > 0 ? VEC.plus : VEC.minus, Math.min(1, Math.abs(v)) ** 0.8)
/** Many small cells of a list, as paths of one color each. `cols` cells in a line. */
export function grid(values: readonly number[], cols: number, x: number, y: number, w: number, h: number, most: number, a = 1): Node[] {
    const rows = Math.ceil(values.length / cols), pw = w / cols, ph = h / rows, groups = new Map<string, [number, number, number, number][]>()
    values.forEach((v, i) => { const c = cellColor(Math.round(Math.max(-1, Math.min(1, v / most)) * 12) / 12), at: [number, number, number, number] = [x - w / 2 + (i % cols + 0.5) * pw, y - h / 2 + (Math.floor(i / cols) + 0.5) * ph, pw - Math.min(2, pw * 0.2), ph - Math.min(2, ph * 0.2)]; groups.set(c, [...groups.get(c) ?? [], at]) })
    return [...groups].flatMap(([c, all]) => boxes(all, c, a))
}
/** The ink of a shadow: it gets weaker by its color, so that its parts stay one shape. */
export const inkAt = (a: number, cloth = '#efe8d8', dark = '#242832'): { dark: string; pale: string } => ({ dark: mixHex(cloth, dark, a), pale: cloth })
