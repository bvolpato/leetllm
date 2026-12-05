// What stands, speaks and is drawn in an organ at a moment. Four numbers for each pipe: gone, speaks, how far its sleeve stands up, free.
import { COLS, ROWS } from './layout'
import type { Eight } from './data'

export const clamp = (u: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, u))
/** A state of the small organ in which the eight of each floor speak. `share` gives the share of a voice on a floor (floor 0 has real ones); the others stand at one height. `up` is how much of it there is, from 0 to 1. */
export function eightsState(eights: Eight, o: { up?: number; share?: ReadonlyMap<number, number>; floors?: number; gone?: Float32Array } = {}): Float32Array {
    const a = new Float32Array(ROWS * COLS * 4), up = o.up ?? 1
    for (let k = 0; k < Math.min(ROWS, o.floors ?? ROWS); k++) for (const i of eights[k]!) { const n = k * COLS + i; a[n * 4 + 1] = up > 0.05 ? 1 : 0; a[n * 4 + 2] = up * (k === 0 && o.share ? 0.06 + 1.0 * (o.share.get(i) ?? 0.1) : 0.19) }
    if (o.gone) for (let n = 0; n < ROWS * COLS; n++) a[n * 4] = o.gone[n * 4]!
    return a
}
/** A blend of two states. */
export function between(a: Float32Array, b: Float32Array, u: number): Float32Array { const out = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const v = i % 4 === 1 ? (u > 0.5 ? b[i]! : a[i]!) : a[i]! + (b[i]! - a[i]!) * u; out[i] = v } return out }
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u
