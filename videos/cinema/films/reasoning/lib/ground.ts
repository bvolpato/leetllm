// The snow and the road as pictures of numbers, made one time: 16.384 m of the wall and of the road, which repeat along the road.
import { numbers } from 'vizmatic/stage'
import { FORMS, sound } from './tiles'

export const LONG = 16.384
/** The wall: 8 mm for each number along it, and 5 mm up, from the ground to 5.12 m. The road: 8 mm, from x = -3.072 to 3.072. */
export const WALL = { nx: 2048, ny: 1024, high: 5.12 } as const, FLOOR = { nx: 768, ny: 2048, wide: 6.144 } as const
/** Half of the road, from its middle to the wall. The middle of the line of people. */
export const WX = 2.7, LINE = 0.1
/** The twelve snowfalls of the question, in centimeters, from the ground up. The wall has them as layers, and what is over them is scenery. */
export const FALLS = [15, 10, 33, 33, 14, 20, 48, 18, 38, 13, 33, 13] as const

const h2 = (i: number, k: number) => { const s = Math.sin(i * 91.7 + k * 47.3 + 5) * 43758.5453; return s - Math.floor(s) }
const step = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
const mixed = (a: number, b: number, u: number) => a + (b - a) * u
type Four = [number, number, number, number]
/** One of the four forms, read as the GPU reads it. */
export function former() {
    const { array } = FORMS(), n = 1024
    return (k: number, u: number, v: number): number => {
        const x = (u - Math.floor(u)) * n - 0.5, y = (v - Math.floor(v)) * n - 0.5, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j
        const j0 = ((j + n) & 1023) * n, j1 = ((j + 1) & 1023) * n, i0 = (i + n) & 1023, i1 = (i + 1) & 1023
        return (array[(j0 + i0) * 4 + k]! * (1 - fx) + array[(j0 + i1) * 4 + k]! * fx) * (1 - fy) + (array[(j1 + i0) * 4 + k]! * (1 - fx) + array[(j1 + i1) * 4 + k]! * fx) * fy
    }
}
const TOPS = [...FALLS, 22, 9, 31, 17, 12, 40, 26, 30, 30, 30, 30].reduce<number[]>((a, v) => [...a, (a[a.length - 1] ?? 0) + v / 100], [])
/** The layers at a height: how far the face stands out, dust, ice, how coarse. A crust stands out a little at the top of each snowfall, and the soft foot of the next one is eaten by the sun. */
function layer(at: number): Four {
    let k = 0
    while (k < TOPS.length - 1 && at > TOPS[k]! + 0.05) k++
    const b = TOPS[k]!, e = at - b, over = step(-0.022, 0.022, e), off = (n: number) => 0.046 * (h2(n, 3) - 0.5), crust = Math.exp(-((e / 0.018) ** 2)) * (0.4 + 0.9 * h2(k, 1))
    const foot = Math.exp(-(((e - 0.032) / 0.026) ** 2)) * (0.3 + 0.7 * h2(k, 2)), dust = e > 0.004 ? Math.exp(-(((e - 0.004) / 0.006) ** 2)) : Math.exp(e / (0.012 + 0.03 * h2(k, 5)))
    return [mixed(off(k), off(k + 1), over) + 0.005 * crust - 0.024 * foot + 0.010 * Math.exp(Math.min(0, e) / 0.06) * (1 - over), (h2(k, 4) > 0.35 ? 1 : 0.3) * dust * (0.5 + 0.5 * h2(k, 7)), crust, mixed(h2(k, 6), h2(k + 1, 6), over)]
}
const walls: ReturnType<typeof numbers>[] = []
/** r: how far the face stands out to the road, g: its dust, b: its ice, a: how coarse its snow is. One for the left wall, and one for the right. */
export const WALLS = (side: 0 | 1) => (walls[side] ??= (() => {
    const { nx, ny, high } = WALL, out = new Float32Array(nx * ny * 4), f = former(), o = side * 0.37
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const y = (i + 0.5) / nx * LONG, z = (j + 0.5) / ny * high, U = y / LONG
        const a0 = f(0, U * 3 + o, z / 5.1 + o), a3 = f(3, U * 3 + o, z / 5.1 + o), bu = U * 12 + 0.21 + o + 0.06 * a3, bv = (z + 0.1 * a0) / 1.9, b0 = f(0, bu, bv), b3 = f(3, bu, bv), cu = U * 20 + 0.4 * o + 0.05 * b0, cv = (z + 0.04 * b3) / 0.55
        // Those who write are not the first: the snow is smooth where arms went along it.
        const rubbed = side === 0 ? step(1.10, 1.40, z + 0.1 * a3) * step(2.15, 1.85, z + 0.1 * a0) : 0, rough = 1 - 0.72 * rubbed
        const lz = z + 0.10 * f(0, U * 2 + o, 0.2 + o) + 0.014 * f(3, U * 13, z / 3) + 0.004 * f(0, U * 60, z / 0.7), l = layer(lz)
        let h = 0.26 * a0 + rough * (0.026 * b3 + 0.008 * f(0, cu, cv) + 0.007 * f(1, cu, cv) + 0.012 * f(2, bu, bv)) + 0.005 * f(2, cu, cv)
        h += rough * 0.012 * f(1, U * 13 + o, z / 11) + 0.007 * f(0, U * 2 + o, z / 0.42) + 0.004 * f(3, U * 9 + o, z / 0.16)
        h += (rough * rough) * l[0] * (0.8 + 0.7 * a3 + 0.5 * b0)
        const runs = 0.55 + 0.9 * f(0, U * 30 + o, z / 4) + 0.8 * f(0, U * 8 + o, z / 2.1)
        out.set([h, l[1] * Math.max(0, Math.min(1, runs)), l[2], l[3]], (j * nx + i) * 4)
    }
    return sound(numbers(out, { size: [nx, ny], channels: 4, repeat: true }))
})())
let crest: ReturnType<typeof numbers> | null = null
/** How high the walls are: r the left one, g the right one. b and a: how much their lip hangs over. */
export const CREST = () => (crest ??= (() => {
    const n = 1024, out = new Float32Array(n * 4), f = former()
    for (let i = 0; i < n; i++) {
        const U = (i + 0.5) / n
        for (const s of [0, 1]) { out[i * 4 + s] = 4.02 + 0.34 * f(0, U, 0.3 + 0.4 * s) + 0.18 * f(3, U * 4, 0.5 + 0.2 * s) + 0.06 * f(1, U * 15, 0.1 + 0.3 * s); out[i * 4 + 2 + s] = 0.5 + f(0, U * 7, 0.7 + 0.1 * s) }
    }
    return sound(numbers(out, { size: [n, 1], channels: 4, repeat: true }))
})())
const floors = new Map<string, ReturnType<typeof numbers>>()
/** Boots: less than 0 is under the sole. */
const boot = (x: number, y: number) => Math.min(Math.hypot(x / 0.056, y / 0.098 - 0.55) - 1, Math.hypot(x / 0.046, y / 0.056 + 1.55) - 1)
/** How far one goes in two steps. The prints have it too. */
export const CYCLE = 2 * LONG / 24
/** r: how high the road is, g: how much slush is on it (0 is wet asphalt), b: how trodden it is, a: how much water is in it. */
export const FLOORS = (kind: 'path' | 'all' | 'new' = 'path') => floors.get(kind) ?? (() => {
    const { nx, ny, wide } = FLOOR, out = new Float32Array(nx * ny * 4), f = former(), tread = new Float32Array(nx * ny), rim = new Float32Array(nx * ny)
    // The prints of all who came: the new ones are cut into the old ones.
    const dx = wide / nx, dy = LONG / ny
    for (let k = 0; k < (kind === 'new' ? 0 : kind === 'all' ? 58 : 7); k++) {
        const count = 24, stride = LONG / count
        for (let n = 0; n < count; n++) {
            const side = n % 2 ? 1 : -1, cx = (kind === 'all' ? -2.1 + 4.2 * h2(k, 77) + 0.5 * Math.sin(n / count * 6.283 + k) : LINE + 0.05 * (k - 3)) + side * 0.095 + 0.22 * (h2(n, k * 5) - 0.5), cy = (n + 0.5 + 0.35 * (h2(n, k * 5 + 1) - 0.5) + 0.37 * k) * stride, turn = 0.28 * (h2(n, k * 5 + 2) - 0.5) - 0.10 * side, c = Math.cos(turn), s = Math.sin(turn), deep = kind === 'all' ? 0.55 + 0.45 * h2(k, 78) : 0.45 + 0.55 * (k / 6)
            for (let j = Math.floor((cy - 0.3) / dy); j < (cy + 0.3) / dy; j++) for (let i = Math.max(0, Math.floor((cx - 0.2 + wide / 2) / dx)); i < Math.min(nx, (cx + 0.2 + wide / 2) / dx); i++) {
                const x = (i + 0.5) * dx - wide / 2 - cx, y = (j + 0.5) * dy - cy, u = c * x + s * y, v = c * y - s * x, d = boot(u, v), o = ((j % ny + ny) % ny) * nx + i
                const in_ = step(0.18, -0.14, d) * (0.84 + 0.16 * Math.sin(v * 210 + u * 40 * Math.sign(u))), out_ = step(0.65, 0.2, d) * step(0.0, 0.22, d)
                if (in_ > 0.05) { tread[o] = mixed(tread[o]!, in_ * deep, step(0.18, -0.02, d)); rim[o]! *= 1 - step(0.2, 0, d) }
                rim[o] = Math.max(rim[o]!, out_ * deep)
            }
        }
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const o = j * nx + i, x = (i + 0.5) * dx - wide / 2, y = (j + 0.5) * dy, U = y / LONG
        const a3 = f(3, x / 5.3, U * 3), bx = x / 1.31 + 0.2, b0 = f(0, bx, U * 12), b2 = f(2, bx, U * 12), b3 = f(3, bx, U * 12), cx = x / 0.43, cy = U * 37 + 0.1, c2 = f(2, cx, cy)
        const w = 0.34 * f(0, x / 2.1, U * 2 + 0.3) + 0.16 * f(3, x / 1.4, U * 11) + 0.05 * f(0, x / 0.71, U * 23) + 0.05 * f(2, x / 0.51, U * 31) + 0.02 * f(2, x / 0.19, U * 83)
        const s = kind !== 'path' ? 1 : step(-0.17, 0.13, Math.min(Math.abs(x + 1.08 + w) - 0.44, Math.abs(x - 1.22 - w) - 0.42))
        const near = WX - Math.abs(x), foot = step(0.80, 0.05, near + 0.35 * b0 + 0.2 * a3), path = kind === 'path' ? step(0.62, 0.30, Math.abs(x - LINE) + 0.2 * b3) : 0
        let h = 0.012 * f(0, x / 5.3, U * 3) + s * (0.030 + 0.030 * b0 + 0.016 * f(1, cx, cy) + (1 - 0.6 * path) * 0.022 * b2 + 0.012 * c2 + 0.006 * f(2, x / 0.137, U * 119))
        h += foot * foot * (0.22 + 0.16 * b0 + 0.22 * b2 + 0.09 * c2 + 0.02 * f(2, x / 0.137, U * 119))
        h += s * (1 - foot) * (0.017 * rim[o]! * (0.6 + c2) - 0.050 * tread[o]!)
        const soak = Math.max(0, Math.min(1, 0.50 * path + 0.12 - 7 * (h - 0.045) + 0.6 * b3 + 0.5 * f(3, cx, cy) + 0.9 * tread[o]!)) * step(1.0, 0.45, (Math.abs(x) - 1.5) / 0.9)
        out.set([h, s, tread[o]!, soak], o * 4)
    }
    const made = sound(numbers(out, { size: [nx, ny], channels: 4, repeat: true }))
    floors.set(kind, made)
    return made
})()
