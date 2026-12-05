// Sheets of paper in the world: they fall, they float, they hang. Pencil is what people say, green ink is what the machine says.
import { group, image, picture, rect, text, type ImageAsset, type Node, type Vec3 } from 'vizmatic/stage'
import { HAND, val, type T } from './world'

export const PENCIL = '#1b1c1f', INK = '#00552b', RED = '#c22a10'
/** How high a tile of an atlas is, for a width of 1. */
export const TILE = 0.64
const U = 1000
export type Line = { text: string; size?: number; y?: number; x?: number; font?: typeof HAND; color?: string; anchor?: 'left' | 'center' }
/** Lines of handwriting on a tile. Sizes are parts of the width of the paper. */
export const note = (...lines: Line[]) => {
    const make = (k: number) => lines.map((l) => text(l.text, { size: (l.size ?? 0.09) * U * k, font: l.font ?? HAND, color: l.color ?? PENCIL, anchor: l.anchor ?? 'center' }).at((l.x ?? 0) * U, (l.y ?? 0) * U))
    // It fits on the paper.
    const wide = Math.max(...make(1).map((n) => n.bounds()!.width))
    return group(...make(Math.min(1, 0.90 * U / wide)))
}
/** A photograph, all of it, with a white border. Under it, its maker, and in green what the machine says that it is. */
export const print = (src: string, tall: number, ratio: number, credit?: string, says?: string) => {
    const under = says ? 0.125 : credit ? 0.095 : 0.05, wide = Math.min(0.95, (tall - under) / ratio), y = U * (tall / 2 - (says ? 0.056 : 0.034))
    return group(rect(U, U * tall, { fill: '#f4f1ea', stroke: null }), image(src, { width: U * wide, height: U * wide * ratio }).at(0, -U * (under - 0.05) / 2),
        ...(credit ? [text(credit, { size: 31, font: HAND, color: '#23211d', anchor: 'left' }).at(-U * wide / 2, y + 6)] : []), ...(says ? [text(says, { size: 84, font: HAND, color: INK, anchor: credit ? 'right' : 'center' }).at(credit ? U * wide / 2 : 0, y)] : []))
}
export function atlas(tiles: readonly Node[], cols = 2) {
    const rows = Math.ceil(tiles.length / cols)
    const all = group(rect(cols * U, rows * U * TILE, { fill: '#00000002', stroke: null }), ...tiles.map((n, i) => { n.at(((i % cols) + 0.5 - cols / 2) * U, (Math.floor(i / cols) + 0.5 - rows / 2) * U * TILE); return n }))
    return { texture: picture(all, { width: cols, texels: 4096 }), cols, rows }
}
void (0 as unknown as ImageAsset)

export interface Paper { at: Vec3; /** To its right, and up. */ x: Vec3; y: Vec3; wide: number; tall: number; tile: number; back?: number; wet?: number; /** It hangs by a thread on a wire that is behind it (1) or before it (-1). */ hung?: number }
export const FLAT: { x: Vec3; y: Vec3 } = { x: [1, 0, 0], y: [0, 1, 0] }
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** Axes of a paper that has turned around z, and leans back, and tilts. */
export function axes(yaw: number, lean: number, roll = 0): { x: Vec3; y: Vec3 } {
    const x: Vec3 = [Math.cos(yaw), Math.sin(yaw), 0], b: Vec3 = [-Math.sin(yaw) * Math.sin(lean), Math.cos(yaw) * Math.sin(lean), Math.cos(lean)], n = cross(x, b)
    void n
    const c = Math.cos(roll), s = Math.sin(roll), X = norm([x[0] * c + b[0] * s, x[1] * c + b[1] * s, x[2] * c + b[2] * s]), Y = norm([b[0] * c - x[0] * s, b[1] * c - x[1] * s, b[2] * c - x[2] * s])
    return { x: X, y: Y }
}
/** A sheet that falls like a leaf, faces us on its way, and lies down on the water at `land`. */
export function falls(t: number, land: number, at: readonly [number, number], o: { wide: number; tall: number; tile: number; back?: number; yaw?: number; high?: number; time?: number; seed?: number; wet?: number }): Paper {
    const T_ = o.time ?? 1.25, u = Math.max(0, Math.min(1, (t - land + T_) / T_)), left = 1 - u, sway = Math.sin(u * 8 + (o.seed ?? 0)) * left, s = u * u * (3 - 2 * u)
    const down = Math.pow(Math.max(0, (u - 0.62) / 0.38), 1.4), after = Math.max(0, t - land), drift = 0.02 * (1 - Math.exp(-after)) + 0.006 * after
    const a = axes((o.yaw ?? 0) + 0.5 * sway, Math.PI / 2 * down + 0.35 * left * Math.cos(u * 7 + (o.seed ?? 0)), 0.25 * sway)
    return { at: [at[0] + 0.12 * sway + drift * Math.cos((o.seed ?? 0) * 5), at[1] + drift * Math.sin((o.seed ?? 0) * 5), (o.high ?? 1.5) * (1 - s) + 0.006], ...a, wide: o.wide, tall: o.tall, tile: o.tile, back: o.back, wet: Math.max((o.wet ?? 1) * Math.min(1, after / 1.5), u > 0.96 ? 0.3 * (u - 0.96) / 0.04 : 0) }
}
export function paperUniforms(list: T<readonly Paper[]>, gild: T<number> = 0, gildBy = 0) {
    const of = (f: (p: Paper) => [number, number, number, number]) => (t: number) => { const l = val(list, t); return l.length ? l.map(f) : [[0, 0, -50, -1] as [number, number, number, number]] }
    return {
        paperC: of((p) => [...p.at, p.tile] as [number, number, number, number]),
        paperX: of((p) => [p.x[0] * p.wide / 2, p.x[1] * p.wide / 2, p.x[2] * p.wide / 2, p.back ?? -1]),
        paperY: of((p) => [p.y[0] * p.tall / 2, p.y[1] * p.tall / 2, p.y[2] * p.tall / 2, p.wet ?? 0]),
        paperH: (t: number) => { const l = val(list, t); return new Float32Array(l.length ? l.map((p) => p.hung ?? 0) : [0]) },
        gild, gildBy,
    }
}
/** Needs AIR, the uniforms of paperUniforms(), the texture page of atlas(), and `float rest(vec2 p)`, how high a paper that floats lies. */
export const PAPERS = (cols: number, rows: number) => `
const float COLS = ${cols.toFixed(1)}, ROWS = ${rows.toFixed(1)}, TALL = ${TILE.toFixed(3)};
vec4 pageOf(float tile, vec2 uv) {
    if (tile < -0.5 || abs(uv.x) > 0.5 || abs(uv.y) > TALL * 0.5) return vec4(0.0);
    float c = mod(tile, COLS), r = floor(tile / COLS);
    return page(vec2(c + 0.5 - COLS * 0.5 + uv.x, (ROWS * 0.5 - r - 0.5) * TALL + uv.y));
}
float papers(vec3 o, vec3 d, float tmax, out vec3 light_) {
    float best = -1.0;
    vec2 at = vec2(0.0); vec3 N = vec3(0.0), P = vec3(0.0); int which = -1;
    for (int i = 0; i < paperCCount; i++) {
        vec3 c = paperC[i].xyz, X = paperX[i].xyz, Y = paperY[i].xyz;
        if (c.z < -20.0) continue;
        float xx = dot(X, X), yy = dot(Y, Y);
        vec3 w = c - o;
        float a = dot(w, d);
        if (dot(w, w) - a * a > (xx + yy) * 1.1) continue;
        if (c.z < 0.03) c.z += rest(c.xy);
        vec3 n = normalize(cross(X, Y));
        float b = 0.0, t = 0.0, u = 0.0, v = 0.0, k = dot(d, n), bend = 0.16 * (1.0 - smoothstep(0.0, 0.3, paperY[i].w));
        if (abs(k) < 1e-4) continue;
        for (int m = 0; m < 2; m++) {
            t = dot(c + n * b - o, n) / k;
            vec3 q = o + d * t - c;
            u = dot(q, X) / xx; v = dot(q, Y) / yy;
            b = -bend * (u * u - 0.3) * sqrt(xx) + 0.19 * bend * sqrt(xx) * sin(v * 2.5 + u * 1.5 + float(i));
        }
        if (t < 0.02 || t > tmax || (best > 0.0 && t > best)) continue;
        float rag = 0.006 * noise(vec2(u * 9.0 + float(i) * 7.0, v * 9.0));
        if (abs(u) > 0.99 + rag || abs(v) > 0.985 + rag) continue;
        if (abs(paperH[i]) > 0.5 && length(vec2(u * sqrt(xx), (v - 0.86) * sqrt(yy))) < 0.0040) continue;
        best = t; which = i; at = vec2(u, v); P = o + d * t;
        N = normalize(n + normalize(X) * 2.0 * bend * u - normalize(Y) * 0.36 * bend * cos(v * 2.5 + u * 1.5 + float(i)) * sqrt(xx / yy));
        if (k > 0.0) N = -N;
    }
    if (which < 0) return -1.0;
    vec3 X = paperX[which].xyz, Y = paperY[which].xyz;
    bool front = dot(d, cross(X, Y)) < 0.0;
    float tile = front ? paperC[which].w : paperX[which].w, aspect = sqrt(dot(Y, Y) / dot(X, X)), wet = paperY[which].w;
    vec2 uv = vec2(front ? at.x : -at.x, at.y * aspect) * 0.5, q = at * sqrt(dot(X, X)) + float(which) * 3.0;
    float cloud = fbm(q * 60.0, 3), tooth = noise(q * 900.0);
    vec3 tint = vec3(0.86, 0.825, 0.745) * (1.0 + 0.05 * cloud + 0.04 * tooth) * mix(1.0, 0.86, wet * smoothstep(-0.2, 0.3, cloud + 0.2 - 0.4 * (1.0 - abs(at.y))));
    vec4 a = pageOf(tile, uv);
    if (gildBy > 0.5 && gild > 0.0) a = mix(a, pageOf(tile + gildBy, uv), gild);
    // Its edges drink first.
    float rim = max(abs(at.x) - 1.0 + 0.10 * aspect, abs(at.y) - 0.90 + 0.05 * cloud) / 0.10;
    tint *= 1.0 - 0.16 * wet * smoothstep(0.0, 1.0, rim + 0.3 * cloud) - 0.05 * smoothstep(0.7, 1.0, rim);
    tint *= 1.0 - 0.05 * smoothstep(0.1, 0.5, noise(q * 11.0)) * wet;
    if (abs(paperH[which]) > 0.5) { float ring = length(vec2(at.x * sqrt(dot(X, X)), (at.y - 0.86) * sqrt(dot(Y, Y)))); tint *= 1.0 - 0.16 * smoothstep(0.0015, 0.0, abs(ring - 0.0095)) - 0.25 * smoothstep(0.0062, 0.0042, ring); }
    // A stroke that is thin stays dark.
    a *= smoothstep(0.0, 0.34, a.a) / max(a.a, 1e-3) * (0.90 + 0.16 * noise(q * 1500.0));
    vec3 skin = tint * (1.0 - clamp(a.a, 0.0, 1.0)) + a.rgb;
    float s = dot(N, toSun);
    light_ = skin * (1.10 * mist(normalize(N + vec3(0.0, -0.1, 0.25))) + SUNRAY * dim * (1.9 * max(0.0, s) + vec3(1.0, 0.98, 0.92) * 0.80 * max(0.0, -s)));
    light_ += mist(reflect(d, N)) * fresnel(max(0.0, dot(N, -d)), 0.03) * 0.5 * wet;
    return best;
}
// How much of the light of the sky the papers take from a place on the water.
float underPapers(vec2 p) {
    float k = 0.0;
    for (int i = 0; i < paperCCount; i++) {
        vec3 c = paperC[i].xyz, X = paperX[i].xyz, Y = paperY[i].xyz;
        if (c.z > 0.14 || c.z < -20.0) continue;
        vec2 q = p - c.xy - vec2(0.004, -0.003), h = vec2(length(X.xy), length(Y.xy));
        float d = length(max(abs(vec2(dot(q, X.xy) / max(h.x, 1e-4), dot(q, Y.xy) / max(h.y, 1e-4))) - h, 0.0));
        k = max(k, smoothstep(0.011 + 0.15 * c.z, 0.0, d) * (1.0 - smoothstep(0.0, 0.14, c.z)));
    }
    return k;
}
// A straight thread from a to b: how much of the pixel it covers, and how far it is.
vec2 strand_(vec3 o, vec3 d, vec3 a, vec3 b, float r, float from) {
    vec3 D = b - a, O = o - a;
    float bb = dot(D, d), cc = dot(D, D), dd = dot(d, O), ee = dot(D, O), v = clamp((ee - bb * dd) / max(cc - bb * bb, 1e-7), 0.0, 1.0), t = v * bb - dd;
    float wide = footprint(max(t, 0.0) + from) * 0.62, dist = length(o + d * t - a - D * v);
    return t < 0.03 ? vec2(0.0) : vec2(clamp((r - dist) / (2.0 * wide) + 0.5, 0.0, 1.0) * min(1.0, r / wide), t);
}
// The threads of the cards that hang: three turns around the wire, a knot, and two strands to the hole.
vec4 threads(vec3 o, vec3 d, float tmax, float from) {
    vec3 sum = vec3(0.0); float left = 1.0;
    for (int i = 0; i < paperCCount; i++) {
        if (abs(paperH[i]) < 0.5) continue;
        vec3 H = paperC[i].xyz + paperY[i].xyz * 0.86, w = H + vec3(0.0, 0.013, 0.02) - o;
        float a = dot(w, d);
        if (a < 0.0 || dot(w, w) - a * a > 0.0025) continue;
        vec3 K = vec3(paperC[i].xy + vec2(0.0, 0.026 * paperH[i]), H.z + 0.040), x = normalize(paperX[i].xyz) * 0.0016;
        for (int k = 0; k < 5; k++) {
            vec2 s = k < 2 ? strand_(o, d, H + x * (k == 0 ? 1.0 : -1.0), K + x * (k == 0 ? 0.5 : -0.5), 0.00075, from) : k == 2 ? strand_(o, d, K - vec3(0.0, 0.0, 0.0034), K + vec3(0.0, 0.0, 0.0034), 0.0029, from) : strand_(o, d, K, K + vec3(k == 3 ? 0.011 : -0.009, -0.004, k == 3 ? -0.004 : -0.010), 0.0006, from);
            if (s.x <= 0.0 || s.y > tmax) continue;
            vec3 p = o + d * s.y, c = vec3(0.60, 0.56, 0.49) * (0.75 * mist(vec3(d.xy * 0.3, 0.8)) + SUNRAY * dim * 0.35) * (k == 2 ? 0.72 + 0.3 * sin(p.z * 3600.0) : 0.85);
            sum += left * s.x * mix(c, mist(d), lost(o, d, s.y));
            left *= 1.0 - s.x;
        }
    }
    return vec4(sum, left);
}
`
