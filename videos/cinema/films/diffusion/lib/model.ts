// The real runs of data/facts.json as pictures for the glass: how clear each place is (0.17 + 0.33 x), row 0 at the bottom.
import { assertEqual, clamp, hash, numbers, type ShaderNumbers } from 'vizmatic/stage'
import doc from '../data/facts.json'

export const FACTS = doc.facts
const R = doc.runs
/** The picture has N x N places. The pane is larger: what is around them is mist of the same kind, and not data. */
export const N = 28, W = 44, H = 36, X0 = (W - N) / 2, Y0 = (H - N) / 2
export type Ink = Float32Array

// The numbers that the voice says.
assertEqual(FACTS.ten.hero_is_drawing + 1, 4, 'the drawing that comes back when there are ten')
assertEqual(FACTS.ten['copies_over_0.99'], FACTS.ten.of, 'ten drawings: each window is a copy')
assertEqual(FACTS.piles.cat.in_both_halves, 2, 'cats in both piles')
assertEqual(Math.round(FACTS.knows.share_of_mist_in_window_after_k[10]! * 10), 9, 'tenths of mist after ten breaths')
assertEqual(Math.round((1 - FACTS.light.hero_A_through_closest_in_A.placed_for_the_best_match) * 3), 1, 'the third that goes dark')
assertEqual(FACTS.lean.windows_where_its_own_cat_beats_all_60000, FACTS.lean.of, 'the mist is closer to its own cat')
assertEqual(FACTS.train.A.n, 60000, 'cats of A')

const ink = (x: number) => x / 100 * 0.33 + 0.17
/** 784 hundredths of x, from the top row down, as clearness, from the bottom row up. */
function read(list: readonly number[] | readonly (readonly number[])[]): Ink {
    const x = list.flat() as number[]
    const out = new Float32Array(N * N)
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) out[(N - 1 - r) * N + c] = ink(x[r * N + c]!)
    return out
}
function bytes(s: string): Ink {
    const raw = atob(s), out = new Float32Array(N * N)
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) out[(N - 1 - r) * N + c] = raw.charCodeAt(r * N + c) / 255
    return out
}
const runs = (list: readonly (readonly number[])[]) => list.map(read)

export const RUN = {
    A: runs(R.hero.A_window), guessA: runs(R.hero.A_guess), B: runs(R.hero.B_window), guessB: runs(R.hero.B_guess),
    flower: runs(R.hero.flower_window), fish: runs(R.hero.fish_window), ten: runs(R.hero.ten_window),
}
export const MIST = read(R.hero.mist), CLOSEST = read(R.hero.closest_in_A_placed), MEAN = read(R.hero.mean_of_60000_cats), ONE_BREATH = read(R.hero.one_breath)
export const STRANGER = read(R.stranger.x), TEN = R.ten.map((t) => ({ ink: read(t.x), strokes: t.strokes as number[][][] }))
export const LESSON = { mist: read(R.lesson.mist), at: Object.fromEntries(Object.entries(R.lesson.at).map(([t, v]) => [t, { window: read(v.window), drawing: read(v.says_drawing), mist: read(v.says_mist) }])) }
/** The first guess of machine A for each sign on the mist of the film. */
export const FIRST = { cat: read(R.first.cat), flower: read(R.first.flower), fish: read(R.first.fish) }
/** What machine A says is behind a misted drawing: the window of 'taught to see through mist'. */
export const THROUGH = { t: R.through.t, window: read(R.through.window), drawing: read(R.through.says_drawing) }
/** The two cats that are in both halves. */
export const BOTH = R.both.drawings.map(bytes)
export const CROWD = Object.fromEntries(Object.entries(R.crowd).map(([k, v]) => [k, v.drawings.map(bytes)])) as Record<'cat_A' | 'cat_B' | 'flower' | 'fish', Ink[]>
export const ROW = R.row_of_windows.map((w) => ({ seed: w.seed, A: read(w.A), B: read(w.B) }))
/** The hundred clearest drops of the untouched mist, and if each is on the line of the cat. Places are x, y from the bottom left. */
export const HUNDRED = R.hero.hundred_clearest.map((i) => ({ x: i % N + 0.5, y: N - 1 - Math.floor(i / N) + 0.5, on: RUN.A[50]![(N - 1 - Math.floor(i / N)) * N + i % N]! > 0.5 }))
assertEqual(HUNDRED.filter((d) => d.on).length, FACTS.hundred.on_the_cat_of_A, 'clearest drops on the line')

const gauss = (i: number, k: number) => Math.sqrt(-2 * Math.log(hash(i, k) * 0.9998 + 1e-4)) * Math.cos(2 * Math.PI * hash(i, k + 1))
const around = Array.from({ length: 8 }, (_, seed) => Float32Array.from({ length: W * H }, (_, i) => gauss(i, 40 + seed * 2)))

/** A window between two breaths. k from 0 (mist only) to 50 (clear). */
export function windowAt(run: readonly Ink[], k: number): Ink {
    const u = clamp(k / 50) * 50, i = Math.min(49, Math.floor(u)), f = u - i, a = run[i]!, b = run[i + 1]!
    return a.map((v, j) => v + (b[j]! - v) * f)
}
export const between = (a: Ink, b: Ink, u: number): Ink => a.map((v, j) => v + (b[j]! - v) * u)
/** Mist over a drawing: t from 0 (none) to 1 (mist only), as in training. */
export function misted(drawing: Ink, mist: Ink, t: number): Ink {
    const a = Math.cos(t * Math.PI / 2), s = Math.sin(t * Math.PI / 2)
    return drawing.map((v, j) => (a * ((v - 0.17) / 0.33) + s * ((mist[j]! - 0.17) / 0.33)) * 0.33 + 0.17)
}
// Mitchell and Netravali: the weights of four neighbours, for a place between two of them.
const FINE = 4, KERNEL = Array.from({ length: FINE }, (_, i) => { const f = (i + 0.5) / FINE - 0.5, u = f < 0 ? f + 1 : f, k = (x: number) => { const a = Math.abs(x); return a < 1 ? (7 * a * a * a - 12 * a * a + 16 / 3) / 6 : a < 2 ? (-7 / 3 * a * a * a + 12 * a * a - 20 * a + 32 / 3) / 6 : 0 }; return { from: f < 0 ? -2 : -1, w: [k(u + 1), k(u), k(u - 1), k(u - 2)] } })
/** The whole pane, smooth: the picture in the middle, and around it mist of the same strength (scenery). */
export function pane(picture: Ink, mistLeft: number, seed = 0): ShaderNumbers {
    return numbers(paneRaw(picture, mistLeft, seed), { size: [W * FINE, H * FINE], smooth: true })
}
function paneRaw(picture: Ink, mistLeft: number, seed: number): Float32Array {
    const raw = new Float32Array(W * H), g = around[seed % 8]!, s = Math.sin(clamp(mistLeft) * Math.PI / 2), a = Math.cos(clamp(mistLeft) * Math.PI / 2)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, px = x - X0, py = y - Y0
        raw[i] = px >= 0 && px < N && py >= 0 && py < N ? picture[py * N + px]! : (a * -0.515 + s * g[i]!) * 0.33 + 0.17
    }
    return finer(raw, W, H)
}
/** Whole panes side by side in one texture, for windows in a row: the mist goes to the edge of each. */
export function panes(list: readonly { ink: Ink; mist: number; seed: number }[]): ShaderNumbers {
    const n = list.length, w = W * FINE, h = H * FINE, out = new Float32Array(w * n * h)
    for (const [k, l] of list.entries()) { const f = paneRaw(l.ink, l.mist, l.seed); for (let y = 0; y < h; y++) out.set(f.subarray(y * w, y * w + w), y * w * n + k * w) }
    return numbers(out, { size: [w * n, h], smooth: true })
}
/** Four times as many places, smooth. */
function finer(raw: Float32Array, wide: number, high: number): Float32Array {
    const w = wide * FINE, mid = new Float32Array(w * high), out = new Float32Array(w * high * FINE)
    for (let y = 0; y < high; y++) for (let x = 0; x < w; x++) {
        const { from, w: k } = KERNEL[x % FINE]!, c = Math.floor(x / FINE) + from
        let v = 0
        for (let j = 0; j < 4; j++) v += k[j]! * raw[y * wide + Math.max(0, Math.min(wide - 1, c + j))]!
        mid[y * w + x] = v
    }
    for (let y = 0; y < high * FINE; y++) {
        const { from, w: k } = KERNEL[y % FINE]!, c = Math.floor(y / FINE) + from
        for (let j = 0; j < 4; j++) { const r = Math.max(0, Math.min(high - 1, c + j)) * w, kj = k[j]!; for (let x = 0; x < w; x++) out[y * w + x]! += kj * mid[r + x]! }
    }
    return out
}
/** Pictures side by side in one texture, for windows in a row. */
export function row(pictures: readonly Ink[]): ShaderNumbers {
    const n = pictures.length, m = N * FINE, out = new Float32Array(m * n * m)
    for (const [k, p] of pictures.entries()) { const f = finer(p, N, N); for (let y = 0; y < m; y++) out.set(f.subarray(y * m, y * m + m), y * m * n + k * m) }
    return numbers(out, { size: [m * n, m], smooth: true })
}
export const paneAt = (run: readonly Ink[], k: number, seed = 0) => pane(windowAt(run, k), 1 - clamp(k / 50), seed)
export const places = (picture: Ink) => numbers(picture, { size: [N, N], smooth: false })

/** Real cats of half A with a line as long as ours, for the hundred drops: how many of the drops are on each. */
export const LIKE = CROWD.cat_A.map((ink) => ({ ink, long: ink.reduce((n, v) => n + (v > 0.5 ? 1 : 0), 0), on: R.hero.hundred_clearest.map((i) => ink[(N - 1 - Math.floor(i / N)) * N + i % N]! > 0.5) })).filter((c) => c.long >= 130 && c.long <= 185).slice(0, 7)
for (const c of LIKE) if (c.on.filter(Boolean).length >= 37) throw new Error('a real cat with too many of the drops')
