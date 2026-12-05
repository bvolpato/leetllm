// The lighthouse from outside: a tower of 36 floors on a rock, the sea, fog, the beam that writes one word,
// and the windows that write what the lens reads on each floor. Meters, z is up. The windows look to -y.
import { group, letters, numbers, rect, registerFont, shader, text, type Vec3 } from 'vizmatic/stage'
import { FONT, clamp, noise } from '../../../kit'
import { changed, right, second, windows, type Read } from './model'

export const CJK = registerFont('cjk', new URL('./NotoSerifSC-five.ttf', import.meta.url))
/** The font of a word: the five Chinese characters have their own. */
export const fontOf = (w: string) => (/[\u4e00-\u9fff]/.test(w) ? CJK : FONT.heart)

/** The height of a floor, and where the lamp is. */
export const FLOOR = 2.4
export const LAMP: Vec3 = [0, 0, 91.4]
export const AMBER = '#ffab45', GREEN = '#58d7a6'
export const radiusAt = (z: number) => 3.5 + 2.9 * Math.pow(1 - clamp(z / 88), 1.8)

const ROWS = 36, WIDE = 24
/** All words of the windows as one shape: a row for each floor, from the left edge. */
function page(rows: Read[]) {
    const marks = [[0, 0], [WIDE, 0], [0, ROWS * FLOOR], [WIDE, ROWS * FLOOR]].map(([x, y]) => rect(0.02, 0.02, { fill: '#fff', stroke: null }).at(x! * 100, y! * 100).scale(100))
    const words = rows.filter((r) => r.floor >= 1 && r.floor <= 35).map((r) => text(r.word, { size: /[\u4e00-\u9fff]/.test(r.word) ? 165 : 205, font: fontOf(r.word), color: '#fff', anchor: 'left' }).at(40, (ROWS - r.floor) * FLOOR * 100))
    return letters(group(...marks, ...words), { size: ROWS * FLOOR + 0.02, detail: 2048, fat: 0.02 })
}
const beamWord = (w: string) => letters(w, { font: FONT.heart, size: 1, fat: 0.018, detail: 1024 })
/** Where the s of "islands" stands when "island" is in the middle, in heights of a capital. */
function sAt() { const w = (x: string) => text(x, { size: 100, font: FONT.heart }).advanceWidth; return (w('island') / 2 + w('s') / 2) / 66 }
/** The rock and the road under the sea, as a grid of heights: 260 m by 260 m. */
const GRID = 720, SPAN = 260
function ground() {
    const n2 = (x: number, y: number) => noise(x + 50, y + 80) * 2 - 1
    const fbm = (x: number, y: number, o: number) => { let v = 0, a = 0.5; for (let i = 0; i < o; i++) { v += a * n2(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= 0.5 } return v }
    const ridge = (x: number, y: number, o: number) => { let v = 0, a = 0.55; for (let i = 0; i < o; i++) { v += a * (1 - Math.abs(n2(x, y))) ** 2; x = x * 2.1 + 5; y = y * 2.1 + 9; a *= 0.48 } return v }
    const step = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u) }
    return numbers(Float32Array.from({ length: GRID * GRID }, (_, i) => {
        const x = ((i % GRID) / (GRID - 1) - 0.5) * SPAN, y = (Math.floor(i / GRID) / (GRID - 1) - 0.5) * SPAN, r = Math.hypot(x, y)
        let h = 9.2 * Math.exp(-r * r / 210) - 3.6
        // The road of stone under the sea: it goes to the front and to the right.
        const along = x * 0.80 - y * 0.60, off = x * 0.60 + y * 0.80 + 5 * Math.sin(along * 0.055)
        const road = -0.45 + 0.55 * ridge(x * 0.22, y * 0.22, 4) + 0.25 * n2(x * 0.9, y * 0.9) - 0.55 * Math.max(Math.abs(off) - 5.6 - 1.4 * n2(along * 0.12, 3), 0)
        if (along > 0) h = Math.max(h, road)
        // Rocks near the place where the first shot stands.
        let near = step(32, 8, r)
        for (const [a, b, tall, wide] of [[-15.2, -56.5, 5.2, 8], [-19.5, -52, 5.2, 18], [-0.5, -56.2, 3.9, 7], [4.5, -52, 4.3, 10], [-6, -42, 3.8, 10], [17, -40, 4.2, 14], [-32, -38, 4.4, 40], [28, -24, 3.8, 16]] as const) {
            const d = (x - a + 3.4 * n2(x * 0.21 + 9, y * 0.21)) ** 2 + (y - b + 3.4 * n2(x * 0.21, y * 0.21 + 5)) ** 2 * 1.7
            h = Math.max(h, (tall * 0.85 + 0.8) / (1 + (d / (wide * 1.1)) ** 2) - 3.4)
            near = Math.max(near, step(wide * 2.2, wide * 0.4, d))
        }
        h += (2.2 * ridge(x * 0.10 + 3, y * 0.10, 5) - 0.9) * near + 0.30 * fbm(x * 0.9, y * 0.9, 3) * step(90, 10, r)
        return Math.max(h, -6)
    }), { size: [GRID, GRID] })
}
let made: ReturnType<typeof make> | null = null
const make = () => ({ pageA: page(windows), pageB: page(changed), pageC: page(second), pageD: page(right), gAn: beamWord('an'), gA: beamWord('a'), gIsland: beamWord('island'), gPeninsula: beamWord('peninsula'), gTo: beamWord('to'), gThe: beamWord('the'), gShore: beamWord('shore'), heights: ground(), inWord: letters('island', { font: FONT.heart, size: 0.30, fat: 0.007, detail: 1024 }), inS: letters('s', { font: FONT.heart, size: 0.30, fat: 0.007, detail: 512 }) })

export type At<T> = (t: number) => T
export interface Outside {
    eye: At<Vec3>; target: At<Vec3>; lens?: At<number> | number; roll?: At<number>; aperture?: number; focus?: At<number>
    /** The direction of the beam, in radians from +x, and how strong it is. */
    beam?: At<number>; on?: At<number>; tilt?: At<number>
    /** Which word is in the beam: 0 an, 1 a, 2 island, 3 peninsula, 4 a round light, 5 to, 6 the, 7 shore. */
    word?: At<number>
    /** The light of each window, floors 1 to 36, for the three pages. */
    rows?: At<number[]>; rowsB?: At<number[]>; rowsC?: At<number[]>; rowsD?: At<number[]>
    /** The height of the sea, and of its waves. */
    tide?: At<number>; swell?: At<number>
    /** How high the letters in the fog are, in meters, and how far the fog bank is. */
    tall?: At<number> | number; far?: number
    exposure?: At<number> | number
    /** How bright the word on the wall of floor 33 is, and a wave that breaks: x, y, how high, how much. */
    inside?: At<number>; spray?: At<[number, number, number, number]>; shore?: [number, number]
    /** The word that comes after, in sea green behind the word in the beam. */
    beyond?: At<number>; shaft?: number; /** How much foam there is. */ foam?: number
    /** A lamp that falls: x, y, z, and how bright it is. */
    lamp?: At<readonly [number, number, number, number]>
    /** How much of its green each row of words keeps, from 0 to 1. Its light stays. */
    tint?: At<number[]>
    /** Lamp light in the windows. */
    lit?: At<number[]>
    samples?: number
}
const none = Array.from({ length: 37 }, () => 0)

export function outside(o: Outside) {
    return shader({
        name: 'outside', shutter: 1 / 60, samples: { film: o.samples ?? 16, draft: 4 },
        camera: (t) => ({ eye: o.eye(t), target: o.target(t), lens: typeof o.lens === 'function' ? o.lens(t) : o.lens ?? 1700, ...(o.roll ? { roll: o.roll(t) } : {}), ...(o.aperture ? { aperture: o.aperture, focus: o.focus ? o.focus(t) : 60 } : {}) }),
        uniforms: {
            amber: AMBER, green: GREEN, lampAt: LAMP as unknown as number[],
            beamDir: (t: number) => { const a = o.beam?.(t) ?? 0.5, d = o.tilt?.(t) ?? 0; return [Math.cos(a) * Math.cos(d), Math.sin(a) * Math.cos(d), Math.sin(d)] }, feet: (t: number) => ((o.tilt?.(t) ?? 0) < -0.2 ? 1 : 0),
            beamOn: (t: number) => o.on?.(t) ?? 1, which: (t: number) => o.word?.(t) ?? 0,
            rowA: (t: number) => new Float32Array(o.rows?.(t) ?? none), rowB: (t: number) => new Float32Array(o.rowsB?.(t) ?? none), rowC: (t: number) => new Float32Array(o.rowsC?.(t) ?? none), rowD: (t: number) => new Float32Array(o.rowsD?.(t) ?? none), beyond: (t: number) => o.beyond?.(t) ?? 0, shaft: o.shaft ?? 1, foamOn: o.foam ?? 1, falling: (t: number) => [...(o.lamp?.(t) ?? [0, 0, 0, 0])], rowS: (t: number) => new Float32Array(o.tint?.(t) ?? none.map(() => 1)),
            lit: (t: number) => new Float32Array(o.lit?.(t) ?? none.map(() => 0.5)),
            tide: (t: number) => o.tide?.(t) ?? 0, swell: (t: number) => o.swell?.(t) ?? 0.8, inside: (t: number) => o.inside?.(t) ?? 0, sPlace: sAt() * 0.30, spray: (t: number) => o.spray?.(t) ?? [0, 0, 0, 0], shore: o.shore ? [...o.shore, 1] : [0, 0, 0], tall: (t: number) => (typeof o.tall === 'function' ? o.tall(t) : o.tall ?? 30), bank: o.far ?? 150,
        },
        textures: (made ??= make()),
        exposure: typeof o.exposure === 'function' ? (t: number) => 1.22 * (o.exposure as (t: number) => number)(t) : 1.22 * (o.exposure ?? 1), grain: 0.1, vignette: 0.35, glare: 0.05,
        glsl: GLSL,
    })
}

const GLSL = /* glsl */ `
const float FL = ${FLOOR.toFixed(2)};
float radius(float z) { float u = 1.0 - clamp(z / 88.0, 0.0, 1.0); return 3.5 + 2.9 * pow(u, 1.8); }
float floorOf(float z) { return clamp(floor(z / FL + 0.5), 1.0, 35.0); }
// A window: a tall opening with a round top, in the plane of x and the height.
float pane(vec2 q) { return min(sdBox(q - vec2(0.0, -0.12), vec2(0.36, 0.50)), length(q - vec2(0.0, 0.38)) - 0.36); }
float rockLow(vec2 p) { return max(abs(p.x), abs(p.y)) > 129.0 ? -6.0 : heights(p / 260.0 + 0.5); }
float rockAt(vec2 p) {
    float h = rockLow(p), d = length(p - eye.xy);
    if (d < 45.0 && h > -1.5) h += (0.55 * ridges(p * 0.55 + 3.0, 4) - 0.28) * smoothstep(45.0, 15.0, d) + (0.10 * fbm(p * 3.3, 3)) * smoothstep(22.0, 6.0, d);
    return h;
}
vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
// y: 1 granite, 2 inside, 3 iron, 4 lens, 5 rock, 6 roof
vec2 map(vec3 p) {
    float r = length(p.xy);
    vec2 m = vec2(1e3, 1.0);
    float R = radius(p.z);
    if (p.z < 89.2) {
        float outer = max((r - R) * 0.96, p.z - 88.0);
        if (outer > 0.6) m = vec2(outer, 1.0);
        else {
            // Each block has round edges, and its own place in the wall.
            float course = p.z / 0.8, cz = floor(course), across = atan(p.y, p.x) * R / 1.7 + 0.5 * mod(cz, 2.0) + 0.3 * hash(cz);
            vec2 e = (0.5 - abs(fract(vec2(across, course)) - 0.5)) * vec2(1.7, 0.8);
            float edge = min(e.x, e.y), h1 = hash(vec2(floor(across), cz)), dress = p.y < 0.0 ? smoothstep(0.17, 0.20, pane(vec2(p.x, p.z - FL * floorOf(p.z)))) : 1.0;
            outer += (0.030 * exp(-edge * edge * 1100.0) + 0.012 * exp(-edge * 9.0) - 0.022 * h1) * dress - 0.02 * (1.0 - dress);
            if (outer < 0.12) outer += 0.010 * noise(p * vec3(2.6, 2.6, 4.0)) + 0.005 * noise(p * 9.0);
            float wz = p.z - FL * floorOf(p.z), hole = 1e3;
            if (p.y < 0.0) hole = pane(vec2(p.x, wz));
            float slab = abs(p.z - FL * (floor(p.z / FL) + 0.5)), room = max(r - (R - 1.0), 0.14 - slab);
            float body = max(outer, -min(hole, room));
            m = vec2(body, r < R - 0.97 ? 2.0 : 1.0);
            if (r < 2.4 && inside <= 0.0) { vec3 q = p - vec3(0.10, -1.75, FL * floorOf(p.z) - 0.30); m = near2(m, vec2(length(q * vec3(1.0, 1.0, 0.45)) - 0.07, 7.0)); }
            if (inside > 0.0 && abs(p.z - 33.0 * FL) < 1.2) { vec3 q = p - vec3(-0.32, -0.6, 33.0 * FL - 0.52); m = near2(m, vec2((length(vec3(q.xy * (1.0 + 7.0 * max(q.z, 0.0)), q.z * 0.46)) - 0.048) * 0.7, 7.0)); m = near2(m, vec2(smin(smin(sdEllipsoid(q + vec3(0.0, 0.0, 0.27), vec3(0.14, 0.14, 0.062)), sdCylinder(q + vec3(0.0, 0.0, 0.18), 0.05, 0.05), 0.03), sdCylinder(q + vec3(0.0, 0.0, 0.40), 0.085, 0.03), 0.04), 8.0)); }
        }
    }
    if (p.z > 84.0) {
        float dz = p.z - 88.0;
        float brim = sdCylinder(p - vec3(0.0, 0.0, 88.05), 4.9, 0.14) - 0.04;
        float corbel = max(r - (3.5 + 1.2 * smoothstep(-1.6, 0.0, dz)), abs(dz + 0.8) - 0.8);
        m = near2(m, vec2(min(brim, corbel * 0.8), 1.0));
        float a = atan(p.y, p.x), n = 28.0, k = (floor(a / 6.2832 * n) + 0.5) / n * 6.2832;
        vec3 q = p; q.xy = vec2(cos(k) * p.x + sin(k) * p.y, -sin(k) * p.x + cos(k) * p.y);
        float post = max(length(q.xy - vec2(4.7, 0.0)) - 0.035, abs(p.z - 88.7) - 0.55);
        float rails = min(sdTorus(p - vec3(0.0, 0.0, 89.25), 4.7, 0.045), min(sdTorus(p - vec3(0.0, 0.0, 88.9), 4.7, 0.022), sdTorus(p - vec3(0.0, 0.0, 88.55), 4.7, 0.022)));
        m = near2(m, vec2(min(post, rails), 3.0));
        float wall = sdCylinder(p - vec3(0.0, 0.0, 88.7), 2.55, 0.55) - 0.05;
        m = near2(m, vec2(wall, 1.0));
        float n2 = 12.0, k2 = (floor(a / 6.2832 * n2) + 0.5) / n2 * 6.2832;
        q.xy = vec2(cos(k2) * p.x + sin(k2) * p.y, -sin(k2) * p.x + cos(k2) * p.y);
        float bars = max(sdBox(q.xy - vec2(2.5, 0.0), vec2(0.05, 0.045)), abs(p.z - 91.3) - 2.1);
        bars = min(bars, min(sdTorus(p - vec3(0.0, 0.0, 90.6), 2.5, 0.04), sdTorus(p - vec3(0.0, 0.0, 92.0), 2.5, 0.04)));
        m = near2(m, vec2(bars, 3.0));
        float dome = max(length((p - vec3(0.0, 0.0, 93.2)) * vec3(1.0, 1.0, 1.35)) - 2.95, 93.2 - p.z);
        dome = min(dome, sdCylinder(p - vec3(0.0, 0.0, 93.25), 3.0, 0.12) - 0.03);
        dome = min(dome, min(length(p - vec3(0.0, 0.0, 95.65)) - 0.36, sdCapsule(p, vec3(0.0, 0.0, 95.6), vec3(0.0, 0.0, 98.2), 0.04)));
        m = near2(m, vec2(dome * 0.8, 6.0));
        vec3 L = p - lampAt;
        float barrel = sdCylinder(L, 1.02, 1.28) - 0.03;
        m = near2(m, vec2(barrel, 4.0));
        m = near2(m, vec2(min(sdCylinder(vec3(L.xy, abs(L.z) - 1.36), 1.12, 0.07), sdCylinder(L + vec3(0.0, 0.0, 1.75), 0.42, 0.4)) - 0.02, 8.0));
    }
    return m;
}
// The way of a ray through a standing cylinder of this radius.
vec2 through(Ray ray, float r, float z0, float z1) {
    vec2 d = ray.direction.xy, o = ray.origin.xy;
    float a = dot(d, d), b = dot(o, d), c = dot(o, o) - r * r, h = b * b - a * c;
    if (h < 0.0) return vec2(1.0, -1.0);
    h = sqrt(h);
    vec2 t = vec2(-b - h, -b + h) / max(a, 1e-6);
    float dz = abs(ray.direction.z) < 1e-5 ? 1e-5 : ray.direction.z, p = (z0 - ray.origin.z) / dz, q = (z1 - ray.origin.z) / dz;
    return vec2(max(max(t.x, min(p, q)), 0.0), min(t.y, max(p, q)));
}
Hit tower(Ray ray) {
    Hit hit; hit.found = false; hit.t = 1e4;
    vec2 a = through(ray, 6.8, -3.0, 86.0), b = through(ray, 5.2, 85.9, 98.5), w = vec2(1e4, -1.0);
    if (a.x < a.y) w = a;
    if (b.x < b.y) w = vec2(min(w.x, b.x), max(w.y, b.y));
    float t = w.x;
    for (int i = 0; i < 90; i++) {
        if (t > w.y) break;
        vec3 p = ray.origin + ray.direction * t;
        vec2 m = map(p);
        if (m.x < 0.0008 * t) { hit.found = true; hit.t = t; hit.p = p; hit.id = m.y; break; }
        t += m.x * 0.95;
    }
    if (hit.found) {
        vec2 e = vec2(1.0, -1.0) * max(0.003, 0.0006 * hit.t);
        hit.n = normalize(e.xyy * map(hit.p + e.xyy).x + e.yyx * map(hit.p + e.yyx).x + e.yxy * map(hit.p + e.yxy).x + e.xxx * map(hit.p + e.xxx).x);
    }
    return hit;
}
float nearAt(vec2 q) {
    float h = 5.2 * exp(-dot(q, q) / 16.0) + 3.4 * exp(-dot(q - vec2(4.6, 1.6), q - vec2(4.6, 1.6)) / 7.0) + 4.4 * exp(-dot(q - vec2(-6.0, 1.0), q - vec2(-6.0, 1.0)) / 18.0) - 1.9;
    return h + (1.9 * ridges(q * 0.24 + 2.0, 5) - 0.8) * exp(-dot(q, q) / 70.0) + 0.16 * (ridges(q * 1.4, 4) - 0.4) + 0.05 * fbm(q * 5.0, 3);
}
Hit nearRock(Ray ray) {
    Hit hit; hit.found = false; hit.t = 1e4; hit.id = 5.0;
    vec2 w = through(Ray(ray.origin - vec3(shore.xy, 0.0), ray.direction), 13.0, -2.2, 5.2);
    float t = w.x, step0 = 0.0;
    if (w.y < w.x) return hit;
    for (int i = 0; i < 56; i++) {
        if (t > w.y) break;
        vec3 p = ray.origin + ray.direction * t;
        float h = p.z - nearAt(p.xy - shore.xy);
        if (h < 0.001 * t) { hit.found = true; break; }
        step0 = max(h * 0.45, 0.003 * t); t += step0;
    }
    if (hit.found) {
        float a = t - step0, b = t;
        for (int i = 0; i < 4; i++) { float m = 0.5 * (a + b); vec3 p = ray.origin + ray.direction * m; if (p.z < nearAt(p.xy - shore.xy)) b = m; else a = m; }
        hit.t = b; hit.p = ray.origin + ray.direction * b;
        float e = 0.03; vec2 q = hit.p.xy - shore.xy;
        hit.n = normalize(vec3(nearAt(q - vec2(e, 0.0)) - nearAt(q + vec2(e, 0.0)), nearAt(q - vec2(0.0, e)) - nearAt(q + vec2(0.0, e)), 2.0 * e));
    }
    return hit;
}
Hit rocks(Ray ray, float most) {
    Hit hit; hit.found = false; hit.t = 1e4; hit.id = 5.0;
    vec2 w = through(ray, 129.0, -5.5, 7.5);
    float t = w.x, end = min(w.y, most), step0 = 0.0;
    for (int i = 0; i < 48; i++) {
        if (t > end) break;
        vec3 p = ray.origin + ray.direction * t;
        float h = p.z - rockAt(p.xy);
        if (h < 0.002 * t) { hit.found = true; break; }
        step0 = max(h * 0.5, 0.012 * t);
        t += step0;
    }
    if (hit.found) { float a = t - step0, b = t; for (int i = 0; i < 5; i++) { float m = 0.5 * (a + b); vec3 p = ray.origin + ray.direction * m; if (p.z < rockAt(p.xy)) b = m; else a = m; } hit.t = b; hit.p = ray.origin + ray.direction * b; float e = 0.12 + 0.002 * hit.t; vec2 q = hit.p.xy; hit.n = normalize(vec3(rockAt(q - vec2(e, 0.0)) - rockAt(q + vec2(e, 0.0)), rockAt(q - vec2(0.0, e)) - rockAt(q + vec2(0.0, e)), 2.0 * e)); }
    return hit;
}
// ── The sea: five waves over each other, with sharp crests (after the way of A. Reshetnikov, 2014) ──
float wave1(vec2 q, float chop) {
    q += noise(q);
    vec2 w = 1.0 - abs(sin(q)), v = abs(cos(q));
    w = mix(w, v, w);
    return pow(1.0 - pow(w.x * w.y, 0.65), chop);
}
float seaAt(vec2 p, int n) {
    float f = 0.085, a = swell, chop = 3.6, h = 0.0;
    vec2 q = p; q.x *= 0.72;
    float tt = time * 0.9;
    for (int i = 0; i < n; i++) {
        h += (wave1((q + tt) * f, chop) + wave1((q - tt) * f, chop)) * a;
        q = mat2(1.6, 1.2, -1.2, 1.6) * q; f *= 1.9; a *= 0.24; chop = mix(chop, 1.0, 0.2);
    }
    return h - swell * 0.85 + tide;
}
float seaHit(Ray ray) {
    if (ray.direction.z > 0.02) return -1.0;
    float dz = min(ray.direction.z, -1e-4), top = tide + swell * 1.5, low = tide - swell * 1.2;
    float a = max((top - ray.origin.z) / dz, 0.0), b = min((low - ray.origin.z) / dz, 2400.0);
    vec3 p = ray.origin + ray.direction * b;
    float hb = p.z - seaAt(p.xy, 3), ha;
    if (hb > 0.0) return b >= 2399.0 ? -1.0 : b;
    p = ray.origin + ray.direction * a; ha = p.z - seaAt(p.xy, 3);
    float m = a;
    for (int i = 0; i < 7; i++) {
        m = mix(a, b, clamp(ha / (ha - hb), 0.05, 0.95));
        p = ray.origin + ray.direction * m;
        float h = p.z - seaAt(p.xy, 3);
        if (h < 0.0) { b = m; hb = h; } else { a = m; ha = h; }
    }
    return m;
}
// ── The word in the beam ──
float glyph(vec2 q) { return which > 6.5 ? gShore(q) : which > 5.5 ? gThe(q) : which > 4.5 ? gTo(q) : which > 3.5 ? length(q) - 0.42 : which < 0.5 ? gAn(q) : which < 1.5 ? gA(q) : which < 2.5 ? gIsland(q) : gPeninsula(q); }
vec2 onBank(vec3 p) {
    vec3 side = normalize(cross(beamDir, UP)), v = p - lampAt;
    float s = max(dot(v, beamDir), 0.5);
    return vec2(dot(v, side), dot(v, cross(side, beamDir))) / s * bank / tall;
}
vec3 beamLight(Ray ray, float far) {
    if (beamOn < 0.003 && beyond < 0.003) return vec3(0.0);
    float c = 0.0;
    float k = dot(ray.direction, beamDir), o = dot(ray.origin - lampAt, beamDir);
    // The bank: the word itself, on fog that is thick there.
    if (abs(k) > 1e-3) for (int i = 0; i < 3; i++) {
        float at = bank + (float(i) - 1.0) * 2.2, t = (at - o) / k;
        if (t <= 0.0 || t >= far) continue;
        vec3 p = ray.origin + ray.direction * t;
        vec2 q = onBank(p);
        if (abs(q.x) > 7.0 || abs(q.y) > 3.0) continue;
        float d = glyph(q), puff = 0.70 + 1.15 * fbm(vec3(p * 0.06) + vec3(time * 0.10, 0.0, float(i) * 3.0 - time * 0.05), 5);
        c += (smoothstep(0.035, -0.035, d) * 0.85 + 0.26 * exp(-max(d, 0.0) * 9.0) + 0.07 * exp(-max(d, 0.0) * 2.4)) * max(puff, 0.15) * 0.5;
    }
    // The shaft.
    float t0 = 0.0, t1 = min(far, 700.0);
    if (abs(k) > 1e-3) { float a = (3.0 - o) / k, b = (bank - o) / k; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); }
    // Only the part of the ray that is between the two faces of the beam.
    vec3 side9 = normalize(cross(beamDir, UP)), up9 = cross(side9, beamDir);
    float m = 1.25 * tall / bank, oz = dot(ray.origin - lampAt, up9), dz = dot(ray.direction, up9);
    float ta = (m * o - oz) / (dz - m * k), tb = (-m * o - oz) / (dz + m * k);
    if (o + k * ta > 0.0 && o + k * tb > 0.0) { t0 = max(t0, min(ta, tb)); t1 = min(t1, max(ta, tb)); }
    if (t1 > t0) {
        float dt = (t1 - t0) / 10.0, j = random(3);
        for (int i = 0; i < 10; i++) {
            vec3 p = ray.origin + ray.direction * (t0 + (float(i) + j) * dt);
            float s = dot(p - lampAt, beamDir);
            vec2 q = onBank(p);
            if (abs(q.x) > 4.5 || abs(q.y) > 1.6) continue;
            float d = glyph(q);
            float soft = 0.10 + 5.0 / s, g = smoothstep(soft, -0.6 * soft, d) + 0.22 * exp(-max(d, 0.0) * 5.0);
            c += shaft * g * dt * (0.0062 / (0.12 + s * s / 2600.0)) * smoothstep(bank, bank * 0.75, s) * (0.75 + 0.9 * noise(vec3(q * 0.9, s * 0.012 - time * 0.15)));
        }
    }
    vec3 more = vec3(0.0);
    // The word after, deeper in the fog.
    if (beyond > 0.003 && abs(k) > 1e-3) for (int i = 0; i < 2; i++) {
        float at = bank + 95.0 + float(i) * 4.0, t = (at - o) / k;
        if (t <= 0.0 || t >= far) continue;
        vec3 p = ray.origin + ray.direction * t; vec2 q = onBank(p) * 2.1;
        if (abs(q.x) > 6.5 || abs(q.y) > 2.6) continue;
        float d = gIsland(q), puff = 0.75 + 0.9 * fbm(vec3(p * 0.04) + vec3(time * 0.10, 5.0, float(i) * 3.0), 4);
        more += green * beyond * (smoothstep(0.06, -0.06, d) * 0.85 + 0.28 * exp(-max(d, 0.0) * 6.0) + 0.06 * exp(-max(d, 0.0) * 1.6)) * max(puff, 0.15) * 0.6;
    }
    return amber * c * beamOn * 1.5 + more;
}
// ── The words of the windows, in the fog beside the tower ──
float fromPage(float d, float light, float halo, float soft) { return 0.95 * light * smoothstep(soft, -soft, d) + halo * (0.22 * exp(-max(d, 0.0) * 6.0) + 0.05 * exp(-max(d, 0.0) * 1.6)); }
float rowLight(int i) { return i < 1 || i > 36 ? 0.0 : rowA[i] + rowB[i] + rowC[i] + rowD[i]; }
vec3 windowWords(Ray ray, float far) {
    float c = 0.0;
    if (abs(ray.direction.y) < 1e-3) return vec3(0.0);
    vec3 sum3 = vec3(0.0); vec3 pale = vec3(0.50, 0.60, 0.54) * luma(green) / luma(vec3(0.50, 0.60, 0.54));
    float y = -4.6, t = (y - ray.origin.y) / ray.direction.y;
    if (t <= 0.0 || t > far) return vec3(0.0);
    vec3 p = ray.origin + ray.direction * t;
    float R = radius(p.z), w = p.x - 0.15;
    if (w < 0.0 || w > 34.0) return vec3(0.0);
    // Mist that drifts through the letters, large and fine.
    float mist = fbm(vec3(p.xz * 0.34 - vec2(time * 0.16, time * 0.03), time * 0.10), 5), fine = noise(vec3(p.xz * 3.6 - vec2(time * 0.5, -time * 0.1), time * 0.4));
    float puff = clamp(0.82 + 1.15 * mist + 0.22 * fine, 0.12, 1.7);
    int near = int(floor(p.z / FL + 0.5));
    for (int k = -1; k <= 1; k++) {
        int i = near + k;
        if (i < 1 || i > 35 || rowLight(i) < 0.004) continue;
        c = 0.0;
        // Each window throws its word along the wall of mist: it starts small at the tower, and grows and softens on its way.
        float h = hash(float(i) * 1.7), lean = (hash(float(i) * 3.1 + 4.0) - 0.5) * 0.10, zi = FL * float(i) + 0.05;
        vec2 v = vec2(w, p.z - zi - lean * w);
        float x0 = R + 1.4 + 0.9 * h, B = x0 + 6.5, grow = (v.x + 6.5) / B;
        vec2 q = vec2(log(max(grow, 0.05)) * B / 0.86 + 0.35, v.y / (grow * 0.86));
        float soft = 0.030 + 0.010 * max(v.x - x0, 0.0);
        if (q.x > -2.0 && q.x < ${WIDE}.0 && abs(q.y) < 1.2) {
            vec2 at = vec2(q.x - ${(WIDE / 2).toFixed(1)}, q.y * 1.0 + FL * float(i) - ${(ROWS * FLOOR / 2).toFixed(2)});
            float fade = smoothstep(1.19, 0.7, abs(q.y));
            if (rowA[i] > 0.002) c += puff * fromPage(pageA(at), rowA[i], rowA[i] * fade, soft);
            if (rowB[i] > 0.002) c += puff * fromPage(pageB(at), rowB[i], rowB[i] * fade, soft);
            if (rowC[i] > 0.002) c += puff * fromPage(pageC(at), rowC[i], rowC[i] * fade, soft);
            if (rowD[i] > 0.002) c += puff * fromPage(pageD(at), rowD[i], rowD[i] * fade, soft);
        }
        // The light on its way.
        float spread = 0.10 + 0.085 * v.x;
        c += 0.15 * rowLight(i) * exp(-v.y * v.y / (spread * spread)) * smoothstep(0.0, 0.8, v.x) * exp(-v.x * 0.20) * puff;
        sum3 += c * mix(pale, green, rowS[i]);
    }
    return sum3;
}
vec3 skyOf(vec3 d) {
    float up = max(d.z, 0.0);
    return mix(vec3(0.0168, 0.0190, 0.0158), vec3(0.0005, 0.0007, 0.0005), smoothstep(-0.02, 0.30, up)) * (0.80 + 0.95 * fbm(d * vec3(2.2, 2.2, 17.0) + vec3(time * 0.02, 0.0, time * 0.006), 4) * smoothstep(0.9, 0.1, up));
}
vec3 light(Ray ray) {
    Hit hit = tower(ray);
    { Hit other = rocks(ray, hit.t); if (other.found) hit = other; }
    if (shore.z > 0.0) { Hit other = nearRock(ray); if (other.found && other.t < hit.t) hit = other; }
    float far = hit.found ? hit.t : 1e4, seaT = seaHit(ray);
    bool water = seaT > 0.0 && seaT < far;
    if (water) far = seaT;
    vec3 c = skyOf(ray.direction), air = skyOf(normalize(vec3(ray.direction.xy, 0.02)));
    float row = 0.0;
    if (water) {
        vec3 p = ray.origin + ray.direction * seaT;
        float wide = footprint(seaT) / max(-ray.direction.z, 0.03), depth = min(tide - rockAt(p.xy), shore.z > 0.0 ? tide - nearAt(p.xy - shore.xy) : 9.0), e = max(0.05, wide * 0.6);
        float h0 = seaAt(p.xy, 5);
        vec3 n = normalize(vec3(h0 - seaAt(p.xy + vec2(e, 0.0), 5), h0 - seaAt(p.xy + vec2(0.0, e), 5), e));
        n = normalize(mix(n, UP, smoothstep(150.0, 1500.0, seaT) * 0.8));
        vec3 r = reflect(ray.direction, n); r.z = abs(r.z) + 0.01;
        float f = fresnel(max(dot(n, -ray.direction), 0.0), 0.02), lift = (h0 - tide) / swell;
        c = skyOf(r) * f * 1.7 + vec3(0.0011, 0.0022, 0.0018) * (0.5 + 0.9 * max(lift, 0.0));
        { float near = exp(-abs(p.y + 8.0) * 0.06) * exp(-abs(p.x - 9.0) * 0.10), g = 0.0; for (int j = 2; j < 34; j += 4) g += rowLight(j); c += green * f * near * g * 0.10; }
        // The beam and the words in the water.
        float k = dot(r, beamDir);
        if (k > 0.02 && beamOn > 0.0) { float t = (bank - dot(p - lampAt, beamDir)) / k; vec2 q = onBank(p + r * t); if (abs(q.x) < 7.0 && abs(q.y) < 4.0) c += amber * f * beamOn * 1.7 * exp(-max(glyph(q), 0.0) * 1.6); }
        float lace = fbm(p.xy * 1.3 + vec2(time * 0.25, -time * 0.2), 5);
        float foam = smoothstep(2.1 + 0.62 * tide, 0.0, depth + 0.7 * sin(time * 0.9 + p.x * 0.2 + 3.0 * noise(p.xy * 0.15))) * smoothstep(-0.05, 0.30, lace + 0.10);
        foam = max(foam, smoothstep(0.55, 1.15, lift + 0.5 * lace) * smoothstep(-0.15, 0.35, fbm(p.xy * vec2(0.5, 1.4) + 4.0, 5)) * 0.8);
        c = mix(c, vec3(0.055, 0.062, 0.056) * 0.7 + amber * 0.060 * beamOn * max(dot(n, normalize(lampAt + beamDir * bank * 0.6 - p)), 0.0), clamp(foam, 0.0, 1.0) * foamOn * smoothstep(420.0, 90.0, seaT));
    } else if (hit.found) {
        vec3 p = hit.p, n = hit.n;
        float i = floorOf(p.z), R = radius(p.z), r = length(p.xy);
        Surface s = surface(vec3(0.2), 0.7);
        vec3 glow = vec3(0.0);
        if (hit.id < 1.5) {
            // Courses of granite, with stains under the windows, salt, and lichen.
            float course = p.z / 0.8, cz = floor(course), across = atan(p.y, p.x) * R / 1.7 + 0.5 * mod(cz, 2.0) + 0.3 * hash(cz);
            vec2 id = vec2(floor(across), cz), e = (0.5 - abs(fract(vec2(across, course)) - 0.5)) * vec2(1.7, 0.8);
            float edge = min(e.x, e.y), h = hash(id), stain = fbm(vec3(p.xy * 0.9, p.z * 0.16), 4), speck = fbm(p * 16.0, 3), drip = fbm(vec3(p.x * 3.4, p.y * 3.4, p.z * 0.22), 4);
            vec3 rock = mix(vec3(0.21, 0.208, 0.195), vec3(0.50, 0.49, 0.45), clamp(0.45 + 0.9 * stain + 0.6 * (h - 0.5), 0.0, 1.0)) * (1.0 + 0.7 * speck);
            float dress = p.y < 0.0 ? smoothstep(0.17, 0.20, pane(vec2(p.x, p.z - FL * i))) : 1.0;
            rock *= 1.0 - 0.75 * exp(-edge * edge * 900.0) * dress;
            rock *= 1.0 + 0.35 * (1.0 - dress);
            float under = p.y < 0.0 ? exp(-p.x * p.x * 2.2) * smoothstep(0.9, -0.2, fract(p.z / FL + 0.5) * 1.2) : 0.0;
            rock *= 1.0 - 0.45 * under * smoothstep(-0.1, 0.4, drip + 0.2);
            rock = mix(rock, vec3(0.34, 0.33, 0.22), 0.45 * smoothstep(0.50, 0.22, voronoi(p * 2.6 + 0.5 * noise(p * 6.0)).x) * smoothstep(0.1, 0.4, stain + 0.15));
            rock *= mix(0.55, 1.0, smoothstep(0.0, 14.0, p.z + 4.0 * stain));
            s = surface(rock, 0.50 + 0.25 * h + 0.1 * speck);
            n = normalize(n + 0.07 * vec3(h - 0.5, hash(id + 7.0) - 0.5, hash(id + 13.0) - 0.5));
            n = bumped(n, p, 11.0, 0.16);
        } else if (hit.id < 2.5) {
            s = surface(vec3(0.30, 0.28, 0.24) * (0.8 + 0.5 * fbm(p * 2.0, 3)), 0.8);
            glow = s.color * (amber * 0.55 * lit[int(i)] + green * 1.5 * rowLight(int(i)));
            if (inside > 0.0 && i == 33.0 && p.y > 0.0) {
                vec2 q = vec2(p.x + 0.68, p.z - 33.0 * FL - 0.10);
                float d = inWord(q), e = inS(q - vec2(sPlace - 0.014, -0.058));
                float shineOn = smoothstep(0.009, -0.009, d) + 0.22 * exp(-max(d, 0.0) * 20.0) + 0.67 * (smoothstep(0.009, -0.009, e) + 0.22 * exp(-max(e, 0.0) * 20.0));
                float stone = 0.75 + 0.6 * fbm(p * 5.0, 4);
                glow += green * shineOn * inside * 1.9 * stone + s.color * amber * 0.6 * inside / (0.25 + dot(p - vec3(-0.32, -0.6, 33.0 * FL - 0.4), p - vec3(-0.32, -0.6, 33.0 * FL - 0.4)) * 0.18);
            }
        } else if (hit.id < 3.5) s = surface(vec3(0.03), 0.4, 0.6);
        else if (hit.id < 4.5) {
            // The barrel of glass: rows of facets, with the lamp behind them.
            vec2 fc = vec2(atan(p.y, p.x) * 1.02 / 0.080, (p.z - lampAt.z) / 0.044); fc.x += 0.5 * mod(floor(fc.y), 2.0);
            vec2 fe = 0.5 - abs(fract(fc) - 0.5); float seamG = smoothstep(0.03, 0.09, fe.x) * smoothstep(0.05, 0.16, fe.y), bz = (p.z - lampAt.z) / 0.75, hot = 0.25 + 0.75 * exp(-bz * bz), bf = dot(normalize(p.xy), normalize(ray.direction.xy)) + 1.0;
            vec2 fid = floor(fc); s = surface(vec3(0.02, 0.05, 0.04), 0.1);
            glow = amber * (0.35 + 2.6 * beamOn) * seamG * hot * (0.35 + 0.95 * pow(hash(fid), 2.0)) + vec3(1.0, 0.82, 0.52) * (0.2 + 2.2 * beamOn) * hot * seamG * exp(-bf * bf * 9.0) + green * 0.05 * (1.0 - seamG);
        }
        else if (hit.id < 5.5) {
            float wet = max(smoothstep(8.0, 2.5, p.z - tide + 1.5 * fbm(p * 0.6)), shore.z * 0.9 * step(length(p.xy - shore.xy), 14.0));
            s = surface(mix(vec3(0.085, 0.084, 0.076), vec3(0.020, 0.022, 0.019), wet) * (0.8 + 0.8 * fbm(p * 1.4, 4)), mix(0.75, 0.22, wet));
            n = bumped(n, p, 2.6, 0.25);
        } else if (hit.id > 6.5 && hit.id < 7.5) { s = surface(vec3(0.1), 0.5); glow = vec3(1.0, 0.62, 0.25) * (inside > 0.0 ? 9.0 * inside : 5.0 * lit[int(i)]); }
        else if (hit.id > 7.5) { s = surface(vec3(0.44, 0.31, 0.14), 0.35, 1.0); glow = amber * 0.04 * beamOn; }
        else s = surface(vec3(0.06, 0.065, 0.055), 0.4, 0.3);
        float open = hit.id > 4.5 ? 1.0 : clamp(0.35 + map(p + n * 0.5).x * 1.3, 0.0, 1.0);
        hit.n = n;
        c = around(s, hit, ray, vec3(0.058, 0.059, 0.049), vec3(0.094, 0.095, 0.079), vec3(0.016)) * open;
        // The lantern, the beam over it, and the words.
        c += lamp(s, hit, ray, lampAt + vec3(0.0, 0.0, 0.2), amber * (0.25 + beamOn) * 1.6, 16.0) * (hit.id > 3.5 && hit.id < 4.5 ? 0.0 : 1.0);
        // The bright fog of the word, and the fog of the sea behind.
        c += shade(s, hit, ray, normalize(lampAt + beamDir * bank * 0.45 - p), amber * 0.20 * beamOn * (0.30 + p.z / 80.0));
        c += shade(s, hit, ray, normalize(vec3(-0.9, 0.25, 0.25)), vec3(0.030, 0.034, 0.030) * 1.6);
        if (p.z > 1.0 && p.z < 89.0 && hit.id < 1.5) for (int k = -1; k <= 1; k++) {
            int j = int(i) + k;
            float e = j < 1 || j > 35 ? 0.0 : rowLight(j);
            if (e > 0.003) c += s.color * mix(vec3(luma(green)), green, rowS[j]) * (e * 0.55 + 0.9 * max(e - 0.9, 0.0)) * max(dot(n, normalize(vec3(R + 2.6, -R - 1.6, FL * float(j)) - p)), 0.0) * reachOf(length(vec3(R + 2.6, -R - 1.6, FL * float(j)) - p), 8.0) * smoothstep(1.5, 0.35, abs(p.z / FL - float(j)));
            float a = j < 1 || j > 35 ? 0.0 : lit[j];
            vec3 v = vec3(0.0, -R - 0.5, FL * float(j)) - p;
            if (a > 0.003) c += s.color * amber * a * 0.22 * max(dot(n, normalize(v)), 0.0) * reachOf(length(v), 2.4);
        }
        if (hit.id > 4.5 && hit.id < 5.5) { c += shade(s, hit, ray, normalize(vec3(0.5, -0.6, 0.9)), vec3(0.030, 0.034, 0.028)); c += shade(s, hit, ray, normalize(lampAt + beamDir * bank * 0.8 - p), amber * (0.20 - 0.30 * tide) * beamOn); }
        c += glow;
    }
    if (feet > 0.5 && (hit.found || water)) { vec3 p = ray.origin + ray.direction * far; float spotOn = smoothstep(0.25, -0.25, glyph(onBank(p))) * smoothstep(26.0, 3.0, p.z) * beamOn; c += amber * spotOn * (water ? 0.06 + 1.6 * luma(c) : 0.03 + 3.0 * luma(c)); if (!water) c += shade(surface(vec3(0.03), 0.28), hit, ray, normalize(lampAt - hit.p), amber * 1.6 * spotOn); }
    float lost = fog(ray, min(far, 900.0), 0.0036, 0.006);
    // Fog that the lantern lights.
    c = mix(c, air, lost);
    c += amber * lampAir(ray, far, lampAt, 2.0) * (0.03 + 0.10 * beamOn) * 1.8 * exp(-4.6 * acos(clamp(dot(ray.direction, normalize(lampAt - ray.origin)), -1.0, 1.0)));
    if (spray.w > 0.0) {
        // A wave that breaks on the rock: a curtain of white water with a torn edge, and light through it.
        vec3 at = vec3(spray.xy, 0.0), v = at + vec3(0.0, 0.0, spray.z * 0.4) - ray.origin;
        float k = dot(v, ray.direction), reach = spray.z * 1.3, miss = dot(v, v) - k * k;
        if (miss < reach * reach && k > 0.0) {
            float half_ = sqrt(reach * reach - miss), a = max(k - half_, 0.0), b = min(k + half_, far), dt = (b - a) / 12.0, left = 1.0, j = random(7);
            if (b > a) for (int i = 0; i < 12; i++) {
                vec3 q = ray.origin + ray.direction * (a + (float(i) + j) * dt) - at;
                float rr = length(q.xy * vec2(0.75, 1.0)), tops = noise(q.xy * 0.55 + 7.0) + 0.6 * noise(q.xy * 1.7), top = spray.z * (0.62 + 0.42 * tops) * exp(-rr * rr / (spray.z * spray.z * 0.34));
                float body = smoothstep(0.0, spray.z * 0.45, top - q.z) * smoothstep(-0.6, 0.6, q.z);
                if (body < 0.01) continue;
                float tx = fbm(vec3(q.xy * 0.9, q.z * 0.55 - time * 2.2), 5) + 0.30 * noise(vec3(q.xy * 3.4, q.z * 2.2 - time * 7.0));
                float dens = body * smoothstep(-0.12, 0.50, tx + 0.30 * body - 0.12) * spray.w * 0.55;
                float took = 1.0 - exp(-dens * dt);
                c = mix(c, vec3(0.085, 0.095, 0.085) + amber * beamOn * (0.07 + 0.10 * q.z / spray.z), took * left);
                left *= 1.0 - took;
            }
        }
    }
    if (falling.w > 0.003) { vec2 nl = nearRay(ray, falling.xyz); if (nl.y < far + 1.0) c += vec3(1.0, 0.72, 0.40) * falling.w * (3.0 * smoothstep(0.75, 0.2, nl.x) + 0.55 / (1.0 + nl.x * nl.x * 0.35)); }
    c += windowWords(ray, far) + beamLight(ray, far);
    return c;
}`
