// Branches of a horse chestnut as pictures: twigs, stems, leaves of many sizes that hide each other and throw shadows on each other. Made one time, on the CPU.
import { numbers } from 'vizmatic/stage'
import { hash } from './world'

const S = 704, TILES = 2, SIZE = S * TILES
/** Meters that one picture of a branch covers. */
export const BRANCH = 1.35
const AXES: readonly (readonly [angle: number, long: number])[] = [[1.88, 0.48], [-1.88, 0.48], [1.20, 0.78], [-1.20, 0.78], [0.60, 0.95], [-0.60, 0.95], [0, 1]]

// x: how far outside of a leaf (meters), y: which leaf, z: how much sun comes through it there, w: how much sky lies on it.
const atlas = (() => {
    const out = new Float32Array(SIZE * SIZE * 4)
    for (let i = 0; i < SIZE * SIZE; i++) { out[i * 4] = 0.2; out[i * 4 + 2] = 0.5 }
    const px = S / BRANCH
    for (let tile = 0; tile < TILES * TILES; tile++) {
        const ox = (tile % TILES) * S, oy = Math.floor(tile / TILES) * S, r = (k: number) => hash(tile * 101.3 + k * 1.73)
        const cover = new Uint8Array(S * S)
        const put = (x: number, y: number, d: number, id: number, thr: number, sheen: number) => {
            if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return
            const m = ((oy + y) * SIZE + ox + x) * 4
            if (d > 0) { if (d < out[m]!) out[m] = d; return }
            out[m] = out[m]! < 0 ? Math.max(d, -0.02) : d; out[m + 1] = id; out[m + 2] = thr; out[m + 3] = sheen
        }
        const line = (ax: number, ay: number, bx: number, by: number, w: number, id: number) => {
            const n = Math.ceil(Math.hypot(bx - ax, by - ay) * px)
            for (let k = 0; k <= n; k++) { const x = (ax + (bx - ax) * k / n) * px + S / 2, y = S / 2 + (ay + (by - ay) * k / n) * px, g = Math.ceil(w * px) + 2; for (let j = -g; j <= g; j++) for (let i = -g; i <= g; i++) { const d = Math.hypot(i, j) / px - w; if (d < 0.004) put(Math.round(x) + i, Math.round(y) + j, d, id, 0.06, 0.12) } }
        }
        // A twig that comes from above and bends down, with side twigs.
        const bend = (r(1) - 0.5) * 0.5, tx = (u: number) => 0.28 * bend + bend * (u - u * u * 0.4) * 0.5, ty = (u: number) => 0.64 - 0.72 * u + 0.1 * u * u
        const leaves: { x: number; y: number; a: number; long: number; sx: number; sy: number; id: number; hx: number; hy: number }[] = []
        for (let k = 0; k < 19; k++) {
            const u = 0.10 + 0.90 * Math.pow((k + r(k + 10)) / 19, 0.8), side = k % 2 ? 1 : -1, hx = tx(u), hy = ty(u), out_ = (0.10 + 0.17 * r(k + 40)) * (k > 15 ? 0.6 : 1), dir = side * (0.5 + 0.9 * r(k + 70)) * (1 - 0.5 * u)
            const x = hx + Math.sin(dir) * out_ * 1.25, y = hy - Math.cos(dir) * out_ * 0.6 + 0.03
            leaves.push({ x, y, hx, hy, a: Math.PI - dir * 0.85 + (r(k + 100) - 0.5) * 0.9, long: 0.085 + 0.095 * r(k + 130), sx: 0.42 + 0.58 * Math.sqrt(r(k + 160)), sy: 0.62 + 0.38 * r(k + 190), id: r(k + 220) })
        }
        for (let k = 0; k < 12; k++) line(tx(k / 12), ty(k / 12), tx((k + 1) / 12), ty((k + 1) / 12), 0.0052 - 0.0025 * k / 12, 0.02)
        // From the back to the front.
        for (const l of leaves.sort((a, b) => a.id * 7.7 % 1 - b.id * 7.7 % 1)) {
            line(l.hx, l.hy, l.x, l.y, 0.0028, 0.03)
            const ca = Math.cos(l.a), sa = Math.sin(l.a), half = Math.ceil(l.long * 1.25 * px), cx = l.x * px + S / 2, cy = S / 2 + l.y * px
            const drawn: number[] = []
            for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) {
                const X = Math.round(cx) + i, Y = Math.round(cy) + j
                if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue
                const wx = (X - cx) / px / l.long, wy = (Y - cy) / px / l.long
                // Into the leaf: turned, seen from the side, and bent down at its ends.
                let qx = (ca * wx - sa * wy) / l.sx, qy = (sa * wx + ca * wy) / l.sy
                qy += (0.10 + 0.25 * (1 - l.sx)) * qx * qx; qx *= 1 + 0.3 * (l.id - 0.5) * qy
                const rr = qx * qx + qy * qy
                if (rr > 1.3) continue
                let best = 9, thr = 0, sheen = 0
                for (const [n, [a, lg]] of AXES.entries()) {
                    const x = qx * Math.sin(a) + qy * Math.cos(a), y = qx * Math.cos(a) - qy * Math.sin(a), u = (x - 0.04) / lg / 0.96
                    if (u <= 0 || u >= 1) continue
                    const w = 0.185 * lg * Math.pow(u, 1.15) * Math.pow(1 - u, 0.42) * 2.05 * (1 + 0.03 * Math.sin(u * 88)) + 0.01 * (1 - u), d = (Math.abs(y) - w) * l.long * l.sx
                    if (d < best || d < 0) {
                        best = Math.min(d, 0.02)
                        if (d < 0) {
                            const own = hash(l.id * 31 + n * 3.7), near = y * (l.id > 0.5 ? 1 : -1) > 0, v = Math.abs(y) / lg, vein = Math.abs(((u - v * 0.8) * 10.5) % 1 - 0.5) < 0.10 ? 0.80 : 1, rib = Math.abs(y) < 0.016 ? 1.35 : 1
                            thr = (near ? 1 : 0.66) * (0.6 + 0.45 * own) * vein * rib * (0.75 + 0.35 * u)
                            sheen = own > 0.60 ? (near ? 0.9 : 0.35) * (0.4 + 0.6 * u) : 0
                        }
                    }
                }
                if (best > 0.018) continue
                if (best < 0) {
                    // A leaf nearer to the sun throws its shadow here, a little lower.
                    const sxp = X + Math.round(0.020 * px), syp = Y + Math.round(0.034 * px)
                    if (sxp < S && syp < S && cover[syp * S + sxp]) thr *= 0.22
                    drawn.push(Y * S + X)
                }
                put(X, Y, best, 0.1 + 0.9 * l.id, thr, sheen)
            }
            for (const m of drawn) cover[m] = 1
        }
    }
    return out
})()
export const branches = () => numbers(atlas, { size: [SIZE, SIZE], channels: 4 })

/** Planes of branches. A film gives `float crown(vec3 p, float seed)`: how many branches hang at a place, 0 to 1. and `float shine(vec3 p, float seed)`, how much sun comes there. Needs toSun, SUN, fine (a pixel at the distance 1). */
export const CROWN = `
// p is in pictures of a branch, whose middle is 0. Gives the leaf there: distance (in pictures), id, sun through it, sky on it.
vec4 twigAt(vec2 p, float k, float flip) {
    if (abs(p.x) > 0.478 || abs(p.y) > 0.478) return vec4(1.0, 0.0, 0.0, 0.0);
    p.x *= flip;
    vec2 tile = vec2(mod(k, 2.0), floor(k * 0.5));
    vec4 c = twig((tile + vec2(p.x + 0.5, p.y + 0.5)) * 0.5);
    c.x /= ${BRANCH.toFixed(3)};
    return c;
}
struct Bough { vec4 c; float high; float seed; float n; };
// What hangs in front at p, in branches of this size.
Bough boughAt(vec2 p, float at, float size, float seed) {
    const float CELL = 0.50;
    vec2 u = p / (size * CELL), c = floor(u), g = u - c - 0.5;
    Bough best = Bough(vec4(1.0, 0.0, 0.0, 0.0), 0.0, 0.0, 0.0); float front = -1.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 o = vec2(float(i), float(j)); vec3 h = hash3(vec3(c + o, seed));
        vec2 mid = (c + o + 0.5 + (h.xy - 0.5) * 0.6) * size * CELL;
        if (h.z > crown(vec3(mid.x, at, mid.y), seed)) continue;
        float k = fract(h.z * 91.7), s = 0.72 + 0.62 * fract(h.x * 37.3);
        vec2 q = (p - mid) / (size * s);
        // Wind.
        q = turn(q - vec2(0.0, 0.45), (0.018 + 0.03 * k) * sin(time * (0.9 + 0.8 * k) + 6.28 * h.x) + (h.y - 0.5) * 0.5) + vec2(0.0, 0.45);
        vec4 l = twigAt(q, floor(k * 3.999), h.x > 0.5 ? 1.0 : -1.0);
        l.x *= s;
        if (l.x < 0.0) best.n += 1.0;
        if (l.x < 0.0 ? k > front : front < 0.0 && l.x < best.c.x) { best.c = l; best.high = q.y + 0.5; best.seed = k; if (l.x < 0.0) front = k; }
    }
    return best;
}
// One plane of a tree, y = at, over what is behind it: acc is from the front to the back.
void boughs(Ray r, float t, float at, float size, float seed, float bright, float mist, vec3 haze, float soft, inout vec4 acc) {
    if (acc.a > 0.985) return;
    float k = (at - r.origin.y) / r.direction.y;
    if (k < 0.0 || k > t) return;
    vec3 p = r.origin + r.direction * k;
    if (crown(p, seed) < -0.5) return;
    Bough b = boughAt(p.xz, at, size, seed);
    float px = 0.7 * k * fine / size + soft, a = smoothstep(px, -px, b.c.x);
    if (a <= 0.0) return;
    float id = b.c.y, wide = noise(vec2(p.x * 0.9 + seed * 7.0, p.z * 1.1)), sunny = smoothstep(-0.45, 0.45, wide + 0.9 * (id - 0.5) + 0.7 * (b.high - 0.6)) * exp(-0.55 * max(b.n - 1.0, 0.0)) * shine(p, seed);
    vec3 thr = mix(vec3(0.070, 0.265, 0.026), vec3(0.215, 0.450, 0.048), id) * b.c.z, dark = mix(vec3(0.008, 0.028, 0.012), vec3(0.020, 0.058, 0.018), fract(id * 9.0));
    vec3 c = dark * (0.45 + 0.85 * shine(p, seed)) + thr * SUN * bright * sunny + vec3(0.25, 0.31, 0.31) * 0.55 * b.c.w * (0.35 + 0.65 * smoothstep(0.2, -0.4, wide));
    if (id < 0.06) { c = vec3(0.022, 0.020, 0.014); a *= smoothstep(0.0075, 0.0020, px); }
    acc += vec4(mix(c, haze, mist), 1.0) * a * (1.0 - acc.a);
}
`
