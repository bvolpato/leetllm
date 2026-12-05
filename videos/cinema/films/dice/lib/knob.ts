// A brass knob with a slit of light for its pointer.
import type { Die } from './cast'
import { field } from './letters'
import { qaxis, type V } from './math'

export function knob(at: V, angle: number, size = 0.5, light = 1): Die {
    const n: number[] = [0, 0, 1, 0, 0, -1], h: number[] = [0.62, 0], sides = 26
    for (let k = 0; k < sides; k++) { const a = k / sides * Math.PI * 2; n.push(Math.cos(a), Math.sin(a), 0.1); h.push(0.82); n.push(Math.cos(a + 0.12) * 0.74, Math.sin(a + 0.12) * 0.74, 0.67); h.push(0.96) }
    return { n: Float64Array.from(n), h: Float64Array.from(h), ball: 100, cuts: [{ field: field('I'), ex: [1, 0, 0], ey: [0, 1, 0], x: 0, y: 0.36, size: 0.34, light }, ...Array<null>(1 + sides * 2).fill(null)], at, q: qaxis([0, 0, 1], angle), size, light: 1, metal: [0.72, 0.5, 0.24] }
}
