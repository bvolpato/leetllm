// What a picture of this film can contain, and the ways that things move. The state (state.ts) is a list of these things,
// and a picture draws each kind in its own way: the animatic with flat shapes, the film with porcelain.
import { clamp, registerFont, snap, text, textWidth, type FontFamily } from 'vizmatic/stage'

const font = (name: string) => new URL(`./fonts/${name}`, import.meta.url)
export const FACE: FontFamily = registerFont('tokens-face', { 400: font('Bricolage-Medium.ttf'), 600: font('Bricolage-Bold.ttf'), 700: font('Bricolage-ExtraBold.ttf') })

/** Red is text, for a person. Cobalt is a token ID, for the model. Graphite is the rest. */
export const INK = { red: '#d3202f', cobalt: '#1747c4', graphite: '#2f343b', grey: '#8d8a84', pale: '#b9b5ad', white: '#ffffff', /** White that gives light, for the dark scenes. Flat, it is graphite. */ light: '#2f343b' } as const
export type Ink = keyof typeof INK

/** How steep the camera looks down at the layout. */
export const E = 0.90

/** The height of a token, and the part of it that is the front edge. */
export const H = 212, EDGE = 74

interface Base { id: string; x: number; y: number; a: number; k?: number; z?: number; /** Not moved by the camera. */ pin?: boolean }
/** A token: a block with letters on its face and a front edge, which is blue when it has its token ID. */
export interface Block extends Base {
    kind: 'block'; text: string; w: number; h: number; size: number
    /** A dot at the left: the token starts with a space. */
    space?: boolean
    /** The height of the front edge. */
    edge: number
    num?: string
    /** How blue the edge is, 0 to 1, and how far the number is on it. */
    blue?: number
    /** 1 is red letters, 0 is grey ones. */
    red?: number
    lift?: number; rot?: number
    /** How much it is lit as a thing that is counted or named. */
    lit?: number
    /** Still one body with the block at this side. */
    joinL?: number; joinR?: number
    /** 1 shows the face, 0 hides it (only the edge is there). */
    face?: number
    /** No letters on the face. */
    blank?: boolean
    /** A flash at the place where two tokens became one: from the middle, and how much. */
    seamX?: number; seamA?: number
    /** How much of the dot of the space is there. Defaults to 1. */
    dot?: number
}
/** A token ID alone, as a blue plate. */
export interface Plate extends Base { kind: 'plate'; text: string; w: number; h: number; size: number; dim?: number }
export interface Label extends Base { kind: 'label'; text: string; size: number; ink: Ink; anchor?: 'left' | 'center' | 'right'; weight?: 400 | 600 | 700; strike?: number; maxWidth?: number; /** It lies on the picture. */ over?: boolean; /** It stands on the table, upright, `up` units over it. */ stand?: boolean; up?: number; /** A heading: more room between its letters, at each size. */ head?: boolean; /** How high it is, as a part of what its size gives. */ high?: number }
export interface Bracket extends Base { kind: 'bracket'; w: number; down?: boolean; ink?: Ink; u?: number }
/** The AI model: a block of graphite. */
export interface Model extends Base { kind: 'model'; w: number; h: number; label?: string; labelSize?: number; labelAt?: [number, number]; slots?: { x: number; y: number; w: number; h: number }[]; warm?: number; /** How high it is, in units. */ low?: number }
/** The tokenizer. A gate that stands and cuts down, or a gate that lies and lets things through. */
export interface Gate extends Base { kind: 'gate'; w: number; h: number; down?: number; lies?: boolean }
export interface Row extends Base { kind: 'row'; num: string; text: string; space?: boolean; w: number; h: number; size: number; lit?: number; out?: number; /** The width of the number. */ numW?: number }
export interface Cubes extends Base { kind: 'cubes'; n: number; size: number; gap: number; cols?: number; ink?: Ink; lit?: number }
export interface Rule extends Base { kind: 'rule'; to: [number, number]; width: number; ink: Ink; u?: number; arrow?: boolean; dash?: boolean }
export interface Ring extends Base { kind: 'ring'; w: number; h: number; r: number; ink: Ink; width: number; u?: number }
export interface Socket extends Base { kind: 'socket'; w: number; text?: string; ink?: Ink; lit?: number; dark?: boolean }
export interface Tiles extends Base { kind: 'tiles'; cols: number; pitch: [number, number]; size: [number, number]; n: number; /** The look of tile i: 0 is clay, 1 is red, 2 is blue, 3 is white. -1 is not there. */ tone: (i: number) => number; drop?: (i: number) => number; /** How far it is turned: 1 is its red side, with a check. */ turn?: (i: number) => number; /** What stands on it: a word, and an answer. */ says?: (i: number) => [string, string] | undefined; tall?: number }
/** Many rows of the vocabulary, or of plates, into the depth. Cell i of the list is at column i % cols, and row (i / cols) is at y - (row - p) * pitch. `open` 0 to 1: rows out of `near` rows sink into the table. `speed` is rows in a second, for the blur. */
export interface Field extends Base { kind: 'field'; of: 'row' | 'plate'; cells: readonly { num: string; text?: string; space?: boolean }[]; cols: number; pitch: [number, number]; w: number; h: number; size: number; p: number; speed: number; open: number; near: number; /** Rows sink at this y, in stage pixels (into the slot of the model). */ slot?: number }
export interface Panel extends Base { kind: 'panel'; w: number; h: number; r?: number; fill: string; line?: string; shadow?: number }
export interface Coin extends Base { kind: 'coin'; r: number; /** The turn of a coin that spins on its rim, and how much it stands. */ turn?: number; stand?: number }
/** Small things that are only there for the eye: a crumb, a kangaroo, a person from behind, a strawberry. `lift` is how high over its ground, `fear` how startled. */
export interface Toy extends Base { kind: 'toy'; of: 'crumb' | 'kangaroo' | 'strawberry'; size: number; lift?: number; fear?: number; turn?: number }
export interface Mark extends Base { kind: 'mark'; of: 'check' | 'cross' | 'lock' | 'plus' | 'equals' | 'arrow'; size: number; ink: Ink; u?: number }
export interface Outline extends Base { kind: 'outline'; d: string; em: number; size: number; ink: Ink; w: number }
export interface Lines extends Base { kind: 'lines'; seed: number; w: number; h: number; rows: number; size: number; /** The red words: how many of each 1,000 places, and how lit they are. */ hits: number; lit: number; zoom?: number; /** Five words in the middle are the tiny text. */ tiny?: number }
export type Thing = Field | Block | Plate | Label | Bracket | Model | Gate | Row | Cubes | Rule | Ring | Socket | Tiles | Panel | Coin | Mark | Outline | Lines | Toy

// ── Time ────────────────────────────────────────────────────────────────────

const smooth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)
/** A share of a move that starts at `at`: 0 before, 1 after, with rest at both ends. */
export const go = (t: number, at: number, d = 0.6) => smooth(clamp((t - at) / d))
/** A value that goes from one to the next at the given times: [at, value, seconds]. */
export function path(t: number, first: number, ...keys: [number, number, number?][]): number {
    let v = first
    for (const [at, to, d = 0.7] of keys) { const u = go(t, at, d); if (u <= 0) break; v += (to - v) * u }
    return v
}
/** There from `on` to `off`. */
export const span = (t: number, on: number, off: number, fade = 0.22, out = 0.3) => Math.min(smooth(clamp((t - on) / fade)), 1 - smooth(clamp((t - off) / out)))
/** A thing with weight lands: from `far` above to 0, a little past it, and back. */
export const land = (t: number, at: number, far = 90, life = 0.55) => (t < at ? -far : -far * (1 - snap(t, at, { life, over: 0.1 })))
export const pop = (t: number, at: number, over = 0.14, life = 0.5) => snap(t, at, { life, over })
/** Up, and down again. */
export const bump = (t: number, on: number, off: number, up = 0.3, down = 0.3) => Math.min(go(t, on, up), 1 - go(t, off, down))
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u
export const commas = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',')

// ── Type ────────────────────────────────────────────────────────────────────

const widths = new Map<string, number>()
/** The room between the letters of a heading, as a part of its size. */
export const TRACK = 0.045
export const headWide = (value: string, size: number) => wide(value, size) + TRACK * size * Math.max(0, value.length - 1)
export function wide(value: string, size: number, weight: 400 | 600 | 700 = 700): number {
    const key = `${weight}/${value}`
    let w = widths.get(key)
    if (w === undefined) { w = textWidth(value, 100, { font: FACE, weight }); widths.set(key, w) }
    return w * size / 100
}
export const glyphs = text

export interface Cell { text: string; space?: boolean; num?: string }
/** A token with its size, from its letters. */
export function blockOf(id: string, cell: Cell, size: number, o: Partial<Block> = {}): Block {
    const h = o.h ?? H * size / 96, edge = o.edge ?? EDGE * size / 96, dot = cell.space ? size * 0.3 : 0
    const least = Math.max(size * 0.5, cell.num !== undefined && edge > 0 ? wide(cell.num, edge * 0.79, 600) + edge * 0.5 : 0)
    return { kind: 'block', id, text: cell.text, space: cell.space, num: cell.num, x: 0, y: 0, a: 1, w: Math.max(least, wide(cell.text, size) + size * 0.44 + dot), h, edge, size, ...o }
}
/** Places of things side by side, around x = 0: their middles. */
export function inRow(ws: readonly number[], gap: number): number[] {
    const all = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)
    let x = -all / 2
    return ws.map((w) => { const m = x + w / 2; x += w + gap; return m })
}

/** A value that is made when a frame needs it: a width of a text needs its font, and the film loads the font while it starts. */
export function lazy<T>(make: () => T): () => T {
    let done = false, value: T
    return () => { if (!done) { value = make(); done = true } return value }
}
/** Load the fonts. Call it in a scene. */
export const loadFonts = () => { for (const weight of [400, 600, 700] as const) text('a', { font: FACE, weight }) }
