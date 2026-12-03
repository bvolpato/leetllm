// The theater: what it is made of, its light, where the things are on the stage, and the things that come back in many pictures.
import { daylight, porcelain, type TableKit, type TableLight, signal, type TableMaterials, type TableTheme, type TablePlace, type TableThing } from 'vizmatic/tabletop'
import { KEYS, TOKENS } from './data'
import { ROWS24 } from './rows'
import { grid, HAND_AT, inkAt, paint, put, RIBS, VEC } from './paint'
import { elephant, hand } from './shadows'
import { row } from './times'

export type Things = TableThing[]
export const FLAT = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['VIZMATIC_TABLETOP'] === 'flat'
type Of<K extends TableThing['kind']> = Extract<TableThing, { kind: K }>
export const C = { linen: '#efe8d8', night: '#262d3b', shadow: '#242832', graphite: '#262b33', wood: '#e9d3a6', steel: '#71839b', amber: '#f0a020', white: '#f6f9ff', beam: '#fff0c8' } as const

/** Limewood, graphite, brass, linen. */
export const LOOK: TableMaterials = { ...porcelain, name: 'shadow theater', body: { ...porcelain.body, color: C.wood, grain: 'wood', rough: 0.6, gloss: 0.15 }, model: { ...porcelain.model, color: C.graphite, line: '#a98a4a' } }
export const THEME: TableTheme = { ...signal, ink: { ...signal.ink, body: { ...signal.ink.body, word: '#d01c2e', share: '#9a5600' }, pale: { ...signal.ink.pale, share: '#9a5600' } }, paint: { color: '#cda246', grain: 'brass', rough: 0.3, gloss: 1, ink: '#1d1609' }, share: { color: C.amber }, vector: VEC, lit: '#ffd56a' }
const L = daylight.lights as Record<string, TableLight>
export const PLACE: TablePlace = { ...daylight, name: 'snow theater', ground: { color: '#a9b8c9', grain: 'plaster', rough: 1, gloss: 0 }, lights: { night: L['night']!, morning: L['morning']!, noon: L['noon']!, afternoon: L['afternoon']! } }

// ── The stage, straight on ──────────────────────────────────────────────────
/** Seven columns. The column of elephant is wider, because its word is. */
export const COL = [234, 264, 234, 234, 234, 234, 234].map((w, i, all) => ({ w, x: -756 + all.slice(0, i).reduce((a, b) => a + b, 0) + w / 2 }))
export const LEFT = -756, RIGHT = 912, MID = (LEFT + RIGHT) / 2, E = COL[1]!.x, T = COL[4]!.x, END_ = COL[6]!.x
/** The lines of the stage, from the top: the cloth, the numbers, the tokens, the keys, the query, the values, the way of the light. */
export const Y = { cloth: -232, num: -70, block: 35, list: 119, key: 183, lamp: 200, query: 286, way: 298, label: 358 } as const
export const NAME = -846, FLOAT = -20
/** Where the noun and trunk stand in each of the two theaters of the test. */
export const SWAP = { A: { noun: -690, trunk: -250 }, B: { noun: 266, trunk: 706 } } as const

/** A label of the writer: its text, its size and its times. Only its place is ours. */
export const label = (id: string, x: number, y: number, o: Partial<Of<'label'>> = {}): Of<'label'> => { const r = row(id); return { kind: 'label', id, text: r.text, size: r.px, on: r.on, off: r.off, x, y, ...o } }
/** Where a label lies on the picture, in pixels of the frame, when the camera is in the stage: plain words on the dark board, or words on a plate. */
type Of_<T> = T | ((t: number) => T)
export interface OnScreen { x: Of_<number>; y: Of_<number>; pill: boolean; ink: Of_<string> }
export const SCREEN = new Map<string, OnScreen>()
export const caption = (id: string, flat: readonly [number, number], screen: readonly [Of_<number>, Of_<number>], o: Partial<Of<'label'>> = {}, style: Partial<OnScreen> = {}): Of<'label'> => {
    if (FLAT) return label(id, flat[0], flat[1], o)
    SCREEN.set(id, { x: screen[0], y: screen[1], pill: false, ink: '#fff3dc', ...style })
    return label(id, 0, 300, { ...o, over: true })
}
export const line = (id: string, from: readonly [number, number], to: readonly [number, number], o: Partial<Of<'arrow'>> = {}): TableThing => ({ kind: 'arrow', id, from, to, tip: false, width: 5, come: 'cut', ...o })
/** The name of a line of the stage, on brass. It is the first word of the definition, and it stays. */
export const name = (text: string, y: number, on: number, off: number, o: Partial<Of<'plate'>> = {}): TableThing => ({ kind: 'plate', id: `name.${text}`, text, size: 42, h: 58, x: NAME, y, w: 130, on, off, come: 'fade', ...o })
export const cloth = (o: Partial<Of<'card'>> = {}): TableThing => ({ kind: 'card', id: 'cloth', x: 0, y: -290, w: 1860, h: 528, round: 6, color: C.linen, come: 'cut', ...o })
export const slab = (slots = true): TableThing => ({ kind: 'model', id: 'slab', x: 0, y: 231, w: 1880, h: 366, high: 0.12, come: 'cut', ...(slots ? { slots: COL.map(({ x }, i) => ({ x, y: -231 + 72, w: i === 1 ? 318 : 160, h: 40 })) } : {}) })
/** The block of a token in its column. */
export const token = (i: number, o: Partial<Of<'block'>> = {}): TableThing => ({ kind: 'block', id: `b${i}`, ...TOKENS[i]!, x: COL[i]!.x, y: Y.block, size: 64, h: 124, ...o })
/** Two cells of a key, or of the query. */
export const pair = (id: string, values: readonly number[], x: number, y: number, o: Partial<Of<'vector'>> = {}): TableThing => ({ kind: 'vector', id, values, digits: 1, max: 4, x, y, w: 226, h: 72, size: 44, come: 'cut', ...o })
export const key = (i: number, o: Partial<Of<'vector'>> = {}): TableThing => pair(`k${i}`, KEYS[i]!, COL[i]!.x, Y.key, o)
/** One cell of a value, with its sign. */
export function value(i: number | string, v: number, x: number, y: number, o: Partial<Of<'vector'>> & { plus?: boolean } = {}): Things {
    const { plus = true, ...own } = o, size = own.size ?? 46, w = own.w ?? 190
    return [{ kind: 'vector', id: `v${i}`, values: [v], digits: 2, max: 1.2, x, y, w, h: 66, size, come: 'cut', ...own }, ...(v >= 0 && plus ? [{ kind: 'mark', id: `v${i}+`, of: 'plus', x: x - size * 1.5, y: y - 5, size: size * 0.62, ink: '#f1efe9', come: 'cut', layer: (own.layer ?? 0) + 0.1, ...(own.on === undefined ? {} : { on: own.on }), ...(own.off === undefined ? {} : { off: own.off }), ...(own.show === undefined ? {} : { show: own.show }), ...(own.lift === undefined ? {} : { lift: own.lift }) } as TableThing] : [])]
}
/** A share of a token: an amber bar over its column, and its percent. `high` is how many pixels 100 percent are. */
export const share = (i: number, percent: number, text: string, high: number, o: Partial<Of<'bars'>> = {}): TableThing => ({ kind: 'bars', id: `w${i}`, x: COL[i]!.x, y: -34, w: COL[i]!.w, h: Math.max(0.5, percent / 100 * high), max: percent > 0 ? percent : 1, values: [{ name: '', value: percent, text }], grown: 1, size: 56, come: 'cut', ...o })
/** The way of the light to trunk, as wide as the share. */
export const beam = (id: string, from: readonly [number, number], to: readonly [number, number], share_: number, o: Partial<Of<'beam'>> = {}): TableThing => ({ kind: 'beam', id, from, to, value: share_, width: 40, bend: 0, ink: C.beam, ...o })
/** A hand of the player, from the left. `u` is how far it is in. */
export function hands(id: string, x: number, y: number, u: number, o: { flip?: boolean; k?: number; far?: number } = {}): Things {
    const far = o.far ?? 1300
    HAND_AT.set(id, { x: x + (o.flip ? 1 : -1) * (1 - u) * far, y, k: o.k ?? 1, flip: o.flip ?? false })
    paint(id, ({ a }) => (u > 0.01 ? [put(hand(), x + (o.flip ? 1 : -1) * (1 - u) * far, y, (o.flip ? -1 : 1) * (o.k ?? 1), a, o.k ?? 1)] : []))
    return u > 0.01 ? [place(id)] : []
}
/** A thing of the table that is only a place for a drawing. */
export const place = (id: string, o: Partial<Of<'card'>> = {}): TableThing => ({ kind: 'card', id, x: 0, y: 640, w: 4, h: 4, come: 'cut', ...o })
export const up = (kit: TableKit, on: number, off: number, seconds = 0.3) => kit.go(on, seconds) * (1 - kit.go(off, seconds))

/** A list: a ribbon of 24 cells. `open` is how far it is unrolled. `row` is its row of the numbers (rows.ts). */
export function rib(id: string, row: number, x: number, y: number, open: number, o: { show?: number; lit?: number; glow?: number; w?: number; h?: number; depth?: number; roll?: boolean; layer?: number } = {}): TableThing {
    const w = o.w ?? 214, h = o.h ?? 42
    RIBS.set(id, { row, w, h, depth: o.depth, roll: o.roll ?? true, glow: o.glow ?? 0 })
    paint(id, (p) => grid(ROWS24[row]!, 24, p.x, p.y, p.w - 4, p.h - 8, 1.6, p.a))
    return { kind: 'card', id, x: x - w / 2 * (1 - open), y, w: Math.max(14, w * open), h, round: 4, dark: true, color: '#20242b', come: 'cut', show: o.show ?? 1, lit: o.lit ?? 0, ...(o.layer === undefined ? {} : { layer: o.layer }) }
}
/** A lamp of the stage. `light` is how bright it is. The solid view has a tube of glass there. */
export const lampOf = (i: number, light: number, o: Partial<Of<'card'>> = {}): TableThing => ({ kind: 'card', id: `fl${i}`, x: COL[i]!.x, y: Y.lamp, w: 216, h: 60, round: 26, dark: true, color: '#1b1f26', lit: clamp01(light), come: 'cut', ...o })
/** The flat view has a frame that stands still: a thing that travels is there until its edge. The camera of the solid view goes with it. */
export const inFrame = (x: number, half = 90): number => (FLAT && Math.abs(x) > 912 - half ? 0 : 1)
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
/** The elephant on the cloth. It has no trunk: that is not decided yet. `rim` is light on it, `nod` how far it lifts its head. */
export function undecided(a = 1, o: { x?: number; y?: number; k?: number; rim?: number; nod?: number; trunk?: number; open?: number } = {}): Things {
    paint('board', (p) => { const g = elephant(inkAt(p.a), { rim: o.rim ?? 0, trunk: o.trunk ?? 0, open: o.open ?? (1 - (o.trunk ?? 0)) }); g.set('rotation', -0.05 * (o.nod ?? 0) + 0.006 * Math.sin(p.t * 1.7)); return [put(g, o.x ?? -655, (o.y ?? -108) - 10 * (o.nod ?? 0), (o.k ?? 0.68) * (1 + 0.04 * (o.nod ?? 0)))] })
    return [place('board', { show: a })]
}
