import { numbers } from 'vizmatic/stage'
// What all pictures of the theater share: noon in June, a glass roof on iron bars, and a plane tree over it.
export type V3 = readonly [number, number, number]
export type N = number | ((t: number) => number)
export const unit = (v: V3): [number, number, number] => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] }
export const SUN: V3 = (() => { const v = [-0.52, 0.50, 0.95], l = Math.hypot(...v); return [v[0]! / l, v[1]! / l, v[2]! / l] })()


// ── Leaves ──
const CELLS = 8, SIDE = 512
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Less than 0 inside of a leaf of a plane tree, about 1 high: five lobes with teeth, and a stem. */
function leafD(x: number, y: number): number {
    const a = Math.atan2(Math.abs(x), y + 0.06), r = Math.hypot(x, y + 0.06), lobe = (k: number, w: number, at: number, p: number, half: number) => (Math.abs(a - at) > half ? 0 : w * Math.pow(Math.max(Math.cos((a - at) * k), 0), p))
    const R = 0.10 + Math.max(lobe(1.9, 0.62, 0, 2.2, 0.83), lobe(2.1, 0.56, 1.02, 2.4, 0.75), lobe(2.0, 0.36, 1.92, 2.4, 0.78)) * (1 + 0.10 * Math.cos(a * 31))
    return Math.min((r - R) * 0.62, Math.max(Math.abs(x - 0.06 * y) - 0.014, Math.max(y, -0.8 - y)))
}
/** Two pictures of a crown that repeat: how far a place is from the nearest leaf, in cells, from -0.25 to 0.5. */
const crowns = (() => {
    const out = new Float32Array(SIDE * SIDE * 4).fill(0.5), px = SIDE / CELLS
    for (let layer = 0; layer < 2; layer++) for (let n = 0; n < CELLS * CELLS * 2; n++) {
        const k = (m: number) => h1(n * 7.31 + layer * 911.7 + m * 3.17), cx = ((n % CELLS) + k(1)) * px, cy = (Math.floor(n / CELLS) % CELLS + k(2)) * px
        const big = (0.62 + 0.55 * k(3)) * px, turn = k(4) * 6.2832, ca = Math.cos(turn), sa = Math.sin(turn), sx = 1 + 0.9 * k(5) * k(5), half = Math.ceil(big * 1.15), id = k(6)
        for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) {
            const x = (ca * i + sa * j) / big * sx, y = (-sa * i + ca * j) / big
            const d = Math.max(-0.25, leafD(x, y) * big / px), m = ((((Math.round(cy) + j) % SIDE + SIDE) % SIDE) * SIDE + ((Math.round(cx) + i) % SIDE + SIDE) % SIDE) * 4
            if (d < out[m + layer]!) out[m + layer] = d
            if (d < 0) out[m + 2 + layer] = id
        }
    }
    return out
})()
export const leafTexture = () => numbers(crowns, { size: [SIDE, SIDE], channels: 4, repeat: true })

/** How much light comes past a plane of leaves: p is in cells of about one leaf. Needs the texture crown. */
export const LEAF = `
float leafId;
float leaves(vec2 p, float seed, float share, float soft) {
    p += 0.07 * vec2(sin(time * 0.9 + p.y * 1.7 + seed), cos(time * 0.73 + p.x * 1.4 + seed));
    vec4 c = textureLod(crown, fract((p + seed * vec2(1.37, 2.71)) / ${CELLS.toFixed(1)}), 0.0); bool one = mod(seed, 2.0) < 1.0; float d = one ? c.x : c.y; leafId = one ? c.z : c.w;
    float bare = smoothstep(share - 0.12, share + 0.12, valueNoise(p * 0.55 + seed * 3.1));
    return max(smoothstep(-soft, soft, d), bare);
}
`
