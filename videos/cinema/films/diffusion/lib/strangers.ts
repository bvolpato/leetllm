// People who draw on glass: the real strokes of real drawings, in their order, so that a finger can make them.
import { clamp } from 'vizmatic/stage'
import doc from '../data/strokes.json'
import { CROWD, N, TEN, type Ink } from './model'

export interface Drawing { ink: Ink; /** When each place is drawn, 0 to 1. */ when: Float32Array; tip: (u: number) => [number, number, number] }
/** The places of the bitmap: the drawing is in the middle of 28 x 28, with 304 units to a side. z is from the bottom, 0 in the middle. */
export function drawing(ink: Ink, strokes: number[][][]): Drawing {
    const xs = strokes.flatMap((s) => s[0]!), ys = strokes.flatMap((s) => s[1]!)
    const ox = (256 - Math.max(...xs) - Math.min(...xs)) / 2 + 24, oy = (256 - Math.max(...ys) - Math.min(...ys)) / 2 + 24
    const at = (x: number, y: number): [number, number] => [(x + ox) * N / 304 - N / 2, N / 2 - (y + oy) * N / 304]
    // Samples along all strokes, with a pause in the air between two strokes.
    const path: [number, number, number, number][] = []
    let long = 0
    const go = (a: [number, number], b: [number, number], air: boolean) => {
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 0.35))
        for (let i = 1; i <= n; i++) { const f = i / n; path.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, air ? Math.sin(f * Math.PI) * 2.2 : 0, long + d * f * (air ? 0.6 : 1)]) }
        long += d * (air ? 0.6 : 1)
    }
    let last: [number, number] | null = null
    for (const s of strokes) {
        const p = s[0]!.map((x, i) => at(x, s[1]![i]!))
        if (last) go(last, p[0]!, true)
        else path.push([p[0]![0], p[0]![1], 0, 0])
        for (let i = 1; i < p.length; i++) go(p[i - 1]!, p[i]!, false)
        last = p[p.length - 1]!
    }
    const when = new Float32Array(N * N)
    for (let j = 0; j < N * N; j++) {
        const x = j % N + 0.5 - N / 2, z = Math.floor(j / N) + 0.5 - N / 2
        let best = 1e9, first = false
        // A place is drawn when the finger first passes over it. What it never passes over comes with what is nearest.
        for (const q of path) if (q[2] < 0.01 && !first) { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < best) { best = d; when[j] = q[3] / long } if (d < 1.1) first = true }
    }
    return {
        ink, when,
        tip: (u) => {
            const s = clamp(u) * long
            let lo = 0, hi = path.length - 1
            while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path[m]![3] <= s) lo = m; else hi = m }
            const a = path[lo]!, b = path[hi]!, f = b[3] > a[3] ? clamp((s - a[3]) / (b[3] - a[3])) : 0
            return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
        },
    }
}
export const drawn = (d: Drawing, u: number): Ink => d.ink.map((v, j) => v * clamp((u - d.when[j]!) * 60 + 0.5))
const cats = doc.cats as { row: number; strokes: number[][][] }[]
/** The ten, and the first cats after them. */
export const TEN_DRAWN = TEN.map((t, i) => drawing(t.ink, cats[i]!.strokes))
/** The first cats of half B: the people of the other bus. */
export const AFTER_B = CROWD.cat_B.slice(0, 60).map((ink, i) => drawing(ink, (doc.cats_B as { strokes: number[][][] }[])[i]!.strokes))
export const AFTER = CROWD.cat_A.slice(0, 60).map((ink, i) => drawing(ink, cats[10 + i]!.strokes))
