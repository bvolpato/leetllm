// Boughs of spruce as pictures, seen from the side: a limb that bends down and lifts its end, and twigs with needles that hang from it like a curtain.
// Made one time, on the CPU. x: how much of the place is covered, y: which needle, from 0 to 1, and -1 for wood.
import { numbers } from 'vizmatic/stage'
import { hash } from './world'

const W = 1024, H = 704, TILES = 2, SW = W * TILES, SH = H * TILES
/** Meters that one picture of a bough covers: wide, and tall. */
export const BOUGH: readonly [number, number] = [1.5, 1.5 * H / W]
/** Draws strokes and twigs with needles in a picture of w by h pixels at a place of a larger one. */
function painter(out: Float32Array, all: number, ox: number, oy: number, w_: number, h_: number, px: number, r: (k: number) => number, fat = 1) {
    // A stroke from a to b, in meters from the middle of the picture, y up.
    const stroke = (ax: number, ay: number, bx: number, by: number, wa: number, wb: number, id: number) => {
        const x0 = ax * px + w_ / 2, y0 = ay * px + h_ / 2, x1 = bx * px + w_ / 2, y1 = by * px + h_ / 2, w = Math.max(wa, wb) * px + 1.2
        const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy + 1e-6
        for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(h_ - 3, Math.ceil(Math.max(y0, y1) + w)); y++) for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(w_ - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
            const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)), d = Math.hypot(x - x0 - dx * u, y - y0 - dy * u), c = Math.max(0, Math.min(1, (wa + (wb - wa) * u) * px - d + 0.5))
            if (c <= 0.02) continue
            const m = ((oy + y) * all + ox + x) * 2
            if (c > out[m]! * 0.6) out[m + 1] = id
            out[m] = Math.max(out[m]!, c)
        }
    }
    let seed = 0
    // Needles around a twig: at its two sides, and toward its end.
    const twig = (ax: number, ay: number, bx: number, by: number, thick: number, shade: number) => {
        const long = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / long, ty = (by - ay) / long, n = Math.floor(long / 0.0026)
        stroke(ax, ay, bx, by, thick, thick * 0.7, -1)
        for (let i = 0; i < n; i++) {
            const u = (i + r(seed)) / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u
            for (const side of [1, -1, 0.35]) {
                seed += 1.731
                const a = side * (0.62 + 0.50 * r(seed)), l = (0.0125 + 0.0075 * r(seed + 0.4)) * (Math.abs(side) < 1 ? 0.7 : 1), c = Math.cos(a), s = Math.sin(a)
                stroke(x, y, x + (tx * c - ty * s) * l, y + (ty * c + tx * s) * l - 0.001, 0.00100 * fat, 0.00055 * fat, Math.min(1, shade * (0.35 + 0.85 * r(seed + 0.8))))
            }
        }
        stroke(bx, by, bx + tx * 0.013, by + ty * 0.013, 0.001, 0.0005, shade)
    }
    return { stroke, twig }
}
function make() {
    const out = new Float32Array(SW * SH * 2), px = W / BOUGH[0]
    for (let tile = 0; tile < TILES * TILES; tile++) {
        const ox = (tile % TILES) * W, oy = Math.floor(tile / TILES) * H, r = (k: number) => hash(tile * 91.7 + k * 1.37 + 0.11)
        const { stroke, twig } = painter(out, SW, ox, oy, W, H, px, r)
        const sag = 0.30 + 0.16 * r(1), X = (u: number) => -0.72 + 1.40 * u, Y = (u: number) => 0.40 - sag * Math.sin(u * 2.1) * u - 0.05 * u + 0.16 * Math.pow(u, 5)
        const hanging = 46
        // From the back to the front: dark ones first.
        for (let pass = 0; pass < 3; pass++) for (let k = 0; k < hanging; k++) {
            const q = k * 3.7 + pass * 211, u = 0.05 + 0.93 * (k + r(q)) / hanging
            if (r(q + 0.7) < 0.30) continue
            const long = (0.10 + 0.34 * Math.pow(Math.sin(Math.min(1, 0.10 + u * 0.95) * Math.PI), 0.7)) * (0.45 + 0.75 * r(q + 0.2)), a = 0.10 + 0.55 * u + (r(q + 0.4) - 0.5) * 0.55, shade = 0.30 + 0.33 * pass
            let x = X(u), y = Y(u)
            const parts = 4
            for (let i = 0; i < parts; i++) {
                const b = a * (1 - 0.55 * i / parts) + (r(q + i * 0.9 + 5) - 0.5) * 0.16, l = long / parts, nx = x + Math.sin(b) * l, ny = y - Math.cos(b) * l
                twig(x, y, nx, ny, 0.0015 - 0.0002 * i, shade)
                // Short twigs at its sides.
                for (const side of [1, -1]) if (r(q + i * 1.3 + side + 9) > 0.32) {
                    const g = b + side * (0.55 + 0.35 * r(q + i + side * 3 + 17)), m = l * (0.45 + 0.55 * r(q + i * 2 + side + 23))
                    twig((x + nx) / 2, (y + ny) / 2, (x + nx) / 2 + Math.sin(g) * m, (y + ny) / 2 - Math.cos(g) * m, 0.0010, shade * (0.9 + 0.25 * r(q + i)))
                }
                x = nx; y = ny
            }
        }
        // Twigs on the upper side, and the limb itself.
        for (let k = 0; k < 26; k++) {
            const u = 0.20 + 0.79 * k / 26, a = 0.75 + 0.5 * r(k + 700), l = (0.05 + 0.10 * r(k + 730)) * (1.1 - 0.4 * u)
            twig(X(u), Y(u), X(u) + Math.sin(a) * l, Y(u) + Math.cos(a) * l * 0.5, 0.0012, 0.85)
        }
        for (let k = 0; k < 40; k++) stroke(X(k / 40), Y(k / 40), X((k + 1) / 40), Y((k + 1) / 40), 0.0105 * (1 - 0.85 * k / 40) + 0.001, 0.0105 * (1 - 0.85 * (k + 1) / 40) + 0.001, -1)
        twig(X(0.93), Y(0.93), X(1) + 0.015, Y(1), 0.0012, 0.95)
    }
    return out
}
let near: Float32Array | undefined
const atlas = () => (near ??= make())
export const boughs = () => numbers(atlas(), { size: [SW, SH], channels: 2 })
/** The same, four times smaller, for what is far. */
export const boughsFar = () => {
    const a = atlas(), K = 4, w = SW / K, h = SH / K, out = new Float32Array(w * h * 2)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let c = 0, id = 0, n = 1e-6
        for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const m = ((y * K + j) * SW + x * K + i) * 2, v = a[m]!; c += v; id += v * Math.max(0, a[m + 1]!); n += v }
        out[(y * w + x) * 2] = c / K / K; out[(y * w + x) * 2 + 1] = id / n
    }
    return numbers(out, { size: [w, h], channels: 2 })
}

const LW = 704, LH = 1408
/** Meters that the picture of the top of a young spruce covers. */
export const LEADER: readonly [number, number] = [0.95, 1.90]
/** The top of a young spruce. Its tip is near the upper edge. */
export const leader = () => {
    const out = new Float32Array(LW * LH * 2), r = (k: number) => hash(k * 1.37 + 5.11), { stroke, twig } = painter(out, LW, 0, 0, LW, LH, LW / LEADER[0], r, 1.2), tip = LEADER[1] / 2 - 0.04
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k < 24; k++) for (const side of [1, -1]) for (const n of [0, 1]) {
        const q = k * 7.3 + side * 2.1 + n * 31 + pass * 57, down = 0.07 + 1.72 * Math.pow((k + r(q) * 0.7) / 24, 1.05), long = (0.035 + 0.30 * Math.min(1.25, down)) * (0.7 + 0.4 * r(q + 0.3)) * (n ? 0.45 + 0.3 * r(q + 0.6) : 1), up = 0.62 - 0.50 * Math.min(1.3, down) + (r(q + 0.5) - 0.5) * 0.3, shade = [0.22, 0.5, 0.9][pass]! * (n ? 0.8 : 1)
        let x = 0, y = tip - down
        for (let i = 0; i < 3; i++) {
            const a = up + 0.10 * i, l = long / 3, nx = x + side * Math.cos(a) * l, ny = y + Math.sin(a) * l
            twig(x, y, nx, ny, 0.0016 - 0.0003 * i, shade)
            if (long > 0.12 && i < 2) for (const g of [0.7, -0.7]) { const b = a + g, m = l * (0.45 + 0.4 * r(q + i + g)); twig(nx, ny, nx + side * Math.cos(b) * m, ny + Math.sin(b) * m, 0.001, shade) }
            x = nx; y = ny
        }
    }
    stroke(0, -LEADER[1] / 2, 0, tip - 0.1, 0.0075, 0.002, -1)
    // Branches that come toward us hide the stem.
    for (let k = 0; k < 150; k++) {
        const q = k * 5.9 + 900, down = 0.12 + 1.62 * Math.pow((k + r(q)) / 150, 0.95), long = (0.03 + 0.13 * Math.min(1.2, down)) * (0.6 + 0.6 * r(q + 0.4)), a = Math.PI / 2 + (r(q + 0.2) - 0.5) * 2.7, x0 = (r(q + 0.6) - 0.5) * 0.10 * Math.min(1, down), y0 = tip - down + 0.02
        const x1 = x0 + Math.cos(a) * long, y1 = y0 + Math.sin(a) * long * 0.7
        twig(x0, y0, x1, y1, 0.0014, 0.35 + 0.6 * r(q + 0.8))
        for (const g of [0.8, -0.8]) if (long > 0.07) twig((x0 + x1) / 2, (y0 + y1) / 2, (x0 + x1) / 2 + Math.cos(a + g) * long * 0.55, (y0 + y1) / 2 + Math.sin(a + g) * long * 0.4, 0.001, 0.4 + 0.5 * r(q + 1.1))
    }
    twig(0, tip - 0.5, 0, tip - 0.01, 0.003, 0.7)
    return numbers(out, { size: [LW, LH], channels: 2 })
}
