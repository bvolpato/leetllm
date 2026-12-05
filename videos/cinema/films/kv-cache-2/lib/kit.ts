// The things that come back: a token, its key, its value, the query, the model, a wait. Each has one shape in the whole film:
// a key is a tag with a hole, a value is a drawer with square corners, a query is light, the model is graphite.
import { signal, type TableKit, type TableTheme, type TableThing } from 'vizmatic/tabletop'
import type { Tok } from './data'

export type Things = TableThing[]
export type Kit = TableKit
/** Glass is blue-green. It is in the place of the cobalt of the series, because this film has no token IDs. */
export const theme: TableTheme = { ...signal, paint: { ...signal.paint, color: '#1f8a9c' }, ink: { pale: { ...signal.ink.pale, number: '#0c6575' }, dark: { ...signal.ink.dark, number: '#8fdcea' }, body: { ...signal.ink.body, word: '#d01c2e', share: '#9a5600', number: '#0c6575' } } }
export const C = { glass: '#a9d9e2', kept: '#4fb0c2', new: '#ffd24a', empty: '#dde3e4', light: '#ffe08a', rim: '#c07a00', time: '#4a5b78', timeOld: '#4b5c79', spark: '#ffb52e', amber: '#e9a23b', dark: '#2a2e36', page: '#fbf8f0' } as const
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v))

type Box = { x: number; y: number }
type Of<K extends TableThing['kind']> = Partial<Omit<Extract<TableThing, { kind: K }>, 'kind'>>
export const block = (id: string, t: Tok, x: number, y: number, o: Of<'block'> = {}): TableThing => { const size = o.size ?? 60; return { kind: 'block', id, text: t.text, dot: t.dot, x, y, size, h: size * 1.4, edge: size * 0.27, ...o } }
export const text = (id: string, words: string, x: number, y: number, o: Of<'label'> = {}): TableThing => ({ kind: 'label', id, text: words, x, y, ...o })
export const line = (id: string, from: readonly [number, number], to: readonly [number, number], o: Of<'arrow'> = {}): TableThing => ({ kind: 'arrow', id, from, to, tip: false, width: 6, ...o })

export interface PlateOptions { /** Times as large as on the wall. */ k?: number; /** No numbers: only the colors. */ mute?: boolean; /** How much of it is made, from 0 to 1. Before, its place is empty. */ made?: number; show?: number; lit?: number; on?: number; off?: number; layer?: number; w?: number; h?: number; size?: number; /** Its glass: amber for a key, teal for a value. */ color?: string; come?: 'land' | 'fade' | 'grow' | 'cut' }
export const KW = 470, VW = 560, PH = 84
const part = (o: PlateOptions) => ({ ...(o.on === undefined ? {} : { on: o.on }), ...(o.off === undefined ? {} : { off: o.off }), ...(o.layer === undefined ? {} : { layer: o.layer }), come: o.come ?? 'fade' as const })
const cells = (o: PlateOptions) => { const made = o.made ?? 1; return (i: number) => clamp(made * 5 - i) }
/** The ids of a plate, for the light. */
export const ids = (...names: string[]): string[] => names.flatMap((id) => [id, `${id}.f`, `${id}.o`])

/** The key of a token: a tag of glass with a hole, and its list of numbers. */
export function key(id: string, values: readonly number[], { x, y }: Box, o: PlateOptions = {}): Things {
    const k = o.k ?? 1, w = o.w ?? KW * k, h = o.h ?? PH * k, made = o.made ?? 1, inner = w * 0.9, show = o.show ?? 1
    return [
        { kind: 'card', id: `${id}.f`, x, y, w, h, round: h / 2, color: made > 0.02 ? o.color ?? C.glass : C.empty, lit: o.lit ?? 0, show: show * (made > 0.02 ? 1 : 0.55), ...part(o) },
        { kind: 'ring', id: `${id}.o`, x: x - w / 2 + h * 0.3, y: y - 3, w: h * 0.26, h: h * 0.26, round: h * 0.13, width: Math.max(3, 5 * k), ink: '#35636e', show: show * (made > 0.02 ? 1 : 0.4), ...part(o), come: 'fade' },
        ...(made > 0.02 ? [{ kind: 'vector', id, x: x + w * 0.025, y: y - 3, w: inner - h * 0.12, h: h * 0.8, values, max: 2.6, ...(o.mute ? {} : { digits: 1 }), size: o.size ?? 44 * k, filled: cells(o), show, ...part(o) } as TableThing] : []),
    ]
}
/** The value of a token: a drawer of glass with square corners, and its list of numbers. */
export function value(id: string, values: readonly number[], { x, y }: Box, o: PlateOptions = {}): Things {
    const k = o.k ?? 1, w = o.w ?? VW * k, h = o.h ?? PH * k, made = o.made ?? 1, show = o.show ?? 1
    return [
        { kind: 'card', id: `${id}.f`, x, y, w, h, round: 5, color: made > 0.02 ? o.color ?? C.glass : C.empty, lit: o.lit ?? 0, show: show * (made > 0.02 ? 1 : 0.55), ...part(o) },
        ...(made > 0.02 ? [{ kind: 'vector', id, x, y: y - 3, w: w - h * 0.2, h: h * 0.8, values, max: 0.22, ...(o.mute ? {} : { digits: 2 }), size: o.size ?? 44 * k, filled: cells(o), show, ...part(o) } as TableThing] : []),
    ]
}
/** The query of a new token: the same list of light. It is used one time, and not kept. */
export function query(id: string, values: readonly number[], { x, y }: Box, o: PlateOptions = {}): Things {
    const k = o.k ?? 1, w = o.w ?? KW * k, h = o.h ?? PH * k, show = o.show ?? 1
    return [
        { kind: 'card', id: `${id}.f`, x, y, w, h, round: h / 2, color: C.light, show, ...part(o) },
        { kind: 'ring', id: `${id}.o`, x, y, w: w + 6, h: h + 6, round: h / 2, width: 5, ink: C.rim, show, ...part(o), come: 'fade' },
        { kind: 'vector', id, x: x + w * 0.025, y: y - 3, w: w * 0.9 - h * 0.12, h: h * 0.8, values, max: 2.6, ...(o.mute ? {} : { digits: 1 }), size: o.size ?? 44 * k, filled: cells(o), show, ...part(o) },
    ]
}
/** A round disc. */
export const disc = (id: string, x: number, y: number, r: number, ink: string, o: Of<'ring'> = {}): TableThing => ({ kind: 'ring', id, x, y, w: r, h: r, round: r / 2, width: r, come: 'fade', ...o, ink: ink as '#ffffff' })
/** A wait, as a length. */
export const wait = (id: string, x: number, y: number, w: number, o: Of<'card'> = {}): TableThing => ({ kind: 'card', id, x: x + w / 2, y, w: Math.max(2, w), h: 54, round: Math.min(10, w / 2), color: C.time, come: 'fade', ...o })
/** A wait with its word at the left end: all of them have one scale. `now` is the one that runs: light goes in it. */
export const waitBar = (id: string, x: number, y: number, w: number, o: { on?: number; off?: number; now?: boolean; h?: number; /** Its whole length: there is a mark at its end. */ full?: number } = {}): Things => { const { now = true, h = 64, full, ...own } = o; return [{ kind: 'card', id: `${id}.p`, x: x + 70, y, w: 140, h, round: 12, color: C.timeOld, come: 'fade', ...own }, text(`${id}.w`, 'wait', x + 70, y - 3, { size: 50, weight: 700, ink: '#f4f6ff', come: 'fade', ...own }), ...(w > 1 ? [wait(id, x + 146, y, w, { h: h - 8, come: 'cut', color: now ? C.time : C.timeOld, ...own })] : []), ...(full !== undefined && w > full - 1 ? [{ kind: 'card' as const, id: `${id}.e`, x: x + 146 + full + 14, y, w: 14, h: h + 30, round: 5, color: '#f4f6ff', come: 'cut' as const, ...own }] : [])] }
/** A person: a head and a coat. */
export const person = (id: string, x: number, y: number, k = 1, o: Of<'card'> = {}): Things => [
    { kind: 'card', id, x, y: y + 66 * k, w: 130 * k, h: 120 * k, round: 48 * k, color: '#49413c', come: 'fade', ...o },
    { kind: 'card', id: `${id}.f`, x, y: y - 30 * k, w: 70 * k, h: 74 * k, round: 35 * k, color: '#49413c', come: 'fade', ...o },
]
/** A watch: a face, ticks, and hands. `turn` is the second hand, in turns. */
export function watch(id: string, x: number, y: number, r: number, turn: number, o: { on?: number; off?: number } = {}): Things {
    const at = (u: number, d: number): [number, number] => [x + Math.sin(u * 2 * Math.PI) * d * r, y - Math.cos(u * 2 * Math.PI) * d * r], own = { ...o, come: 'fade' as const }
    return [
        disc(id, x, y, r, '#aab0ba', own), disc(`${id}.f`, x, y, r * 0.86, '#fdfcf8', own),
        ...Array.from({ length: 12 }, (_, i) => line(`${id}.t${i}`, at(i / 12, 0.68), at(i / 12, i % 3 === 0 ? 0.55 : 0.61), { width: i % 3 === 0 ? 7 : 4, ...own })),
        line(`${id}.h`, at(0, 0), at(0.845, 0.36), { width: 11, ...own }), line(`${id}.m`, at(0, 0), at(0.12, 0.55), { width: 8, ...own }), line(`${id}.s`, at(turn + 0.5, 0.14), at(turn, 0.64), { width: 4, ink: '#c8182a', ...own }),
    ]
}

// ── The wall ────────────────────────────────────────────────────────────────

/** The rows of the six tokens, straight on: block, key, value. The model is the row at the foot. */
export const WALL = { block: -790, key: -330, value: 212, score: 552, bar: 622, foot: 320, y: (i: number) => -304 + i * 100 }
export const at = (x: number, y: number): Box => ({ x, y })
export const foot = (o: Of<'model'> = {}): TableThing => ({ kind: 'model', id: 'model', x: 0, y: WALL.foot + 8, w: 1830, h: 144, high: 0.22, come: 'cut', ...o })
