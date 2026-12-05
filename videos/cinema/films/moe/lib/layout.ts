// The small organ: 24 terraces of concrete, and on each a chest of birch with 32 pipes. A pipe is an expert of the model that we run.
export const u32 = (x: number, y: number, z: number, s: number) => { let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(s, 2654435)) | 0; h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return (h ^ (h >>> 16)) >>> 0 }
export const rnd = (x: number, y = 0, z = 0, s = 0) => u32(x | 0, y | 0, z | 0, s) / 4294967296
export const ROWS = 24, COLS = 32, PITCH = 0.40, ROW = 1.15, RISE = 0.30, CHEST = 0.80
export interface Pipe { x: number; r: number; foot: number; h: number; wood: boolean }
/** Wood stands in some places, and tin in all others. The heights go up and down along a row as in the towers of a case. */
export const PIPES: Pipe[] = Array.from({ length: ROWS * COLS }, (_, n) => {
    const i = n % COLS, k = Math.floor(n / COLS), u = k / (ROWS - 1)
    const L = k === 0 ? 7.35 : [32, 16, 21.3, 10.7, 24, 12.8][k % 6]!, phase = k === 0 ? (15.5 - 6.2) / L * 6.283 : rnd(k, 3) * 6.283
    const wave = 0.5 + 0.5 * Math.cos((i - 15.5) / L * 2 * Math.PI + phase), lo = k === 0 ? 0.62 : 0.45 + 1.1 * u, hi = k === 0 ? [4.6, 4.3, 5.6, 5.0, 4.2][Math.floor((i + 1.5) / 7.35)]! : 3.6 + 5.2 * u
    // One pipe of ten meters stands in the front row. Two towers of the longest pipes stand at the sides, near the front.
    const side = Math.min(i, COLS - 1 - i), tower = k >= 2 && k <= 8 && side < 5 - Math.abs(k - 5) * 0.5
    const giant = k === 0 && i === 30
    const h = giant ? 10 : tower ? 10.0 - 0.55 * side - 0.35 * Math.abs(k - 4) - 0.9 * rnd(i, k, 1) : (lo + (hi - lo) * Math.pow(wave, 1.6)) * (0.94 + 0.12 * rnd(i, k, 1))
    const r = 0.036 * Math.pow(h, 0.72), wood = k > 0 && !tower && rnd(Math.floor(i / 3), k, 9) > 0.86
    return { x: (i - 15.5) * PITCH + (rnd(i, k, 2) - 0.5) * Math.max(0, PITCH - 2 * r) * 0.35, r: wood ? r * 0.9 : r, foot: 0.16 + 0.085 * h + 0.10 * Math.sqrt(h), h, wood }
})
/** What the tracer and the dust need of an organ: its places, and its pipes in rows of `cols`. */
export interface Layout { readonly name: 'small' | 'great' | 'mini'; readonly rows: number; readonly cols: number; readonly pitch: number; readonly row: number; readonly rise: number; readonly chest: number; readonly pipes: readonly Pipe[]; readonly plates: boolean }
export const SMALL: Layout = { name: 'small', rows: ROWS, cols: COLS, pitch: PITCH, row: ROW, rise: RISE, chest: CHEST, pipes: PIPES, plates: true }
/** The great organ: 1,000 pipes of tin, one for each billion numbers of Kimi K2. 20 terraces, and 50 pipes on each. */
export const GROWS = 20, GCOLS = 50
const GPIPES: Pipe[] = Array.from({ length: GROWS * GCOLS }, (_, n) => {
    const i = n % GCOLS, k = Math.floor(n / GCOLS), u = k / (GROWS - 1), span = [25, 14, 50, 10, 17, 30][k % 6]!, wave = 0.5 + 0.5 * Math.cos((i - 24.5) / span * 2 * Math.PI + rnd(k, 13) * 6.283), side = Math.min(i, GCOLS - 1 - i)
    const tower = k >= 2 && side < 5 - Math.abs(k - 6) * 0.35 && k <= 11
    const h = tower ? 9.6 - 0.5 * side - 0.8 * rnd(i, k, 21) : (0.5 + 0.9 * u + (2.2 + 4.6 * u) * Math.pow(wave, 1.5)) * (0.93 + 0.14 * rnd(i, k, 22)), r = 0.036 * Math.pow(h, 0.72)
    return { x: (i - 24.5) * PITCH + (rnd(i, k, 23) - 0.5) * Math.max(0, PITCH - 2 * r) * 0.35, r, foot: 0.16 + 0.085 * h + 0.10 * Math.sqrt(h), h, wood: false }
})
export const GREAT: Layout = { name: 'great', rows: GROWS, cols: GCOLS, pitch: PITCH, row: ROW, rise: RISE, chest: CHEST, pipes: GPIPES, plates: false }
export const yOf = (k: number) => k * ROW
export const zOf = (k: number) => k * RISE + CHEST

/** The small organ as it stands before the great one: its first four rows. */
export const MINI: Layout = { ...SMALL, name: 'mini', rows: 4, pipes: PIPES.slice(0, 4 * COLS) }
