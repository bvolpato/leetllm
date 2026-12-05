// The hour after a spring rain: the sky that breaks, and leaves of a horse chestnut with light in them.
import { letters, polyPath, type Path, type Vec } from 'vizmatic/stage'

export type V3 = readonly [number, number, number]
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

/** Seven leaflets around one point, widest near their ends, with teeth. The longest is 1 long and goes up. */
const AXES: readonly (readonly [angle: number, long: number])[] = [[0, 1], [0.60, 0.95], [-0.60, 0.95], [1.20, 0.78], [-1.20, 0.78], [1.88, 0.48], [-1.88, 0.48]]
export const leafPoints: Vec[][] = AXES.map(([a, l], k) => {
    const half = (u: number) => 0.185 * l * Math.pow(u, 1.15) * Math.pow(1 - u, 0.42) * 2.05 * (1 + 0.035 * Math.sin(u * 88 + k)) + 0.012 * (1 - u)
    const side = (s: number): Vec[] => Array.from({ length: 45 }, (_, i) => { const u = i / 44, v = s * half(u), y = 0.05 + u * l * 0.95; return [Math.sin(a) * y + Math.cos(a) * v, -(Math.cos(a) * y - Math.sin(a) * v)] })
    return [...side(-1), ...side(1).reverse()]
})
const all = leafPoints.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), top = Math.min(...ys), low = Math.max(...ys)
const LEAF_SIZE = low - top, LEAF_Y = -(top + low) / 2, LEAF_X = (Math.min(...xs) + Math.max(...xs)) / 2
export const leafShape = () => letters(leafPoints.flatMap((p) => polyPath(p, true)) as unknown as Path, { size: LEAF_SIZE, detail: 768 })

const f = (n: number) => n.toFixed(4)
/** The sky: clouds that break after rain, white where the sun is on them and slate below. Needs toSun. */
export const SKY = `
vec3 heaven(vec3 d) {
    float up = max(d.z, 0.0);
    vec2 q = d.xy / (up + 0.16) * 0.85 + vec2(skyAt, 4.0);
    float c = fbm(q, 5) + 0.25 * noise(q * 0.45), k = fbm(q + normalize(toSun.xy) * 0.22, 4) + 0.25 * noise(q * 0.45);
    float cover = smoothstep(-0.10, 0.12, c), lit = clamp(0.60 + 2.4 * (c - k) - 0.5 * max(c - 0.2, 0.0), 0.0, 1.2), s = max(dot(d, toSun), 0.0);
    vec3 blue = mix(vec3(0.50, 0.65, 0.76), vec3(0.15, 0.30, 0.50), smoothstep(0.0, 0.6, up));
    vec3 cloud = mix(vec3(0.21, 0.25, 0.285), vec3(1.30, 1.28, 1.22), lit * lit);
    vec3 c3 = mix(blue, cloud, cover);
    c3 = mix(vec3(0.70, 0.77, 0.78), c3, smoothstep(-0.10, 0.14, up));
    // The rain that went: a bank of slate, low, away from the sun.
    c3 = mix(c3, vec3(0.090, 0.118, 0.145) * (0.85 + 0.9 * fbm(d.xz * vec2(3.0, 7.0) / max(d.y, 0.3) + 2.0, 4)) + 0.05 * lit, storm * smoothstep(0.62, 0.12, up + 0.30 * c));
    return c3 + vec3(1.0, 0.95, 0.82) * (0.55 * pow(s, 6.0) + 1.6 * pow(s, 60.0));
}`

/** Leaves on one plane. p is in lengths of a leaf; each cell has one. Gives the color times its cover, and the cover. */
export const LEAVES = `
float leafD(vec2 p) { float stem = sdSegment(p, vec2(0.0, -0.01), vec2(0.10, -0.62)) - 0.017 - 0.012 * smoothstep(0.1, 0.0, length(p)); return min(stem, leaf(p - vec2(${f(LEAF_X)}, ${f(LEAF_Y)}))); }
// Which leaflet, how far along it, and how far from its rib.
vec3 leaflet(vec2 p) {
    float a = atan(p.x, p.y), s = a < 0.0 ? -1.0 : 1.0; a = abs(a);
    float w = a < 0.30 ? 0.0 : a < 0.90 ? 0.60 : a < 1.54 ? 1.20 : 1.88;
    vec2 x = vec2(sin(w) * s, cos(w));
    return vec3(dot(p, x), dot(p, vec2(x.y, -x.x)), w * s);
}
struct Leaf { float d; vec2 p; vec3 h; float turn; float far; };
// The leaf of a plane that covers p and hangs in front. far is how many leaves cover it.
Leaf leafAt(vec2 p, float seed, float share, float lean) {
    vec2 c = floor(p), g = p - c - 0.5;
    Leaf best = Leaf(9.0, vec2(0.0), vec3(0.0), 0.0, 0.0);
    float front = -1.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 o = vec2(float(i), float(j));
        vec3 h = hash3(vec3(c + o, seed));
        vec2 q = g - o - (h.xy - 0.5) * 0.7;
        if (h.z > share || dot(q, q) > 0.92) continue;
        vec3 k = hash3(vec3(c + o, seed + 31.7));
        // Wind: a leaf swings about where it hangs.
        float a = 3.1416 + (k.x - 0.5) * lean + 0.10 * sin(time * (1.1 + k.y) + 6.28 * k.z);
        q = turn(q, a);
        q.x *= 1.0 + 1.1 * k.y * k.y; q.y *= 1.0 + 0.6 * k.z * k.z; q *= 0.92 + 0.5 * h.x;
        q.y += 0.30;
        // It hangs from its stem, so its leaflets bend down, and one side is nearer.
        q.y += (0.05 + 0.30 * k.x * k.y) * q.x * q.x; q.x *= 1.0 + 0.35 * (k.z - 0.5) * q.y;
        float d = leafD(q);
        if (d < 0.0) best.far += 1.0;
        if (d < 0.0 ? k.z > front : front < 0.0 && d < best.d) { best.d = d; best.p = q; best.h = vec3(h.x, k.y, k.z); best.turn = a; if (d < 0.0) front = k.z; }
    }
    return best;
}
`
