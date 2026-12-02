// The organs for the GPU.
import { numbers } from 'vizmatic/stage'
import type { Layout } from './layout'
export * from './layout'

const cache = new Map<string, { data: ReturnType<typeof numbers>; high: Float32Array }>()
/** For each pipe: its place on the row, its radius (less than 0 for wood), its foot and its height. And the highest pipe of each row. */
export function tubes(L: Layout) {
    const had = cache.get(L.name)
    if (had) return had
    const made = {
        data: numbers(Float32Array.from(L.pipes.flatMap((p) => [p.x, p.wood ? -p.r : p.r, p.foot, p.h])), { size: [L.cols, L.rows], channels: 4, smooth: false }),
        high: Float32Array.from({ length: L.rows }, (_, k) => Math.max(...L.pipes.slice(k * L.cols, (k + 1) * L.cols).map((p) => p.h)) + 0.02),
    }
    cache.set(L.name, made)
    return made
}
/** A state of an organ: four numbers for each pipe. Gone, speaks, how far its sleeve stands up, free. */
export const blank = (L: Layout) => new Float32Array(L.rows * L.cols * 4)
