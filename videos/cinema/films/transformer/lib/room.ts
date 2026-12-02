// Inside the tower: the round wall, the lens in two hands, and the word that the lens throws on the wall.
// Meters, z is up. The wall is a circle around 0, 0. A floor is 2.4 high, and the wall moves down when we go up.
import { group, letters, numbers, rect, shader, text, type Vec3 } from 'vizmatic/stage'
import { FONT, hash } from '../../../kit'
import { HAND } from './hand'
import { PIECES, pieces } from './facets'
import { AMBER, GREEN, fontOf } from './outside'

export const ROWS = ['is', '包围', 'ward 邊', 'rael', 'called', 'islands', 'surrounded', 'an', '1', '8', '12', '20', '28', '29', '30', '31', '32', '33', '35', 'sides'] as const
export type Row = (typeof ROWS)[number]
const PITCH = 170, TALL = ROWS.length * PITCH, WIDE = 900
let made: ReturnType<typeof letters> | null = null, half = 0
/** Smooth noise that repeats, from -1 to 1: 16 waves on each side. */
let gritMade: ReturnType<typeof numbers> | null = null
function gritOf() {
    const N = 256, C = 16, rnd = (x: number, y: number) => hash(((x % C) + C) % C * 7.13 + (((y % C) + C) % C) * 131.7 + 3), S = (u: number) => u * u * (3 - 2 * u)
    return numbers(Float32Array.from({ length: N * N }, (_, i) => { const x = (i % N) / N * C, y = Math.floor(i / N) / N * C, a = Math.floor(x), b = Math.floor(y), u = S(x - a), v = S(y - b); return 1.7 * ((rnd(a, b) * (1 - u) + rnd(a + 1, b) * u) * (1 - v) + (rnd(a, b + 1) * (1 - u) + rnd(a + 1, b + 1) * u) * v - 0.5) }), { size: [N, N], repeat: true })
}
function page() {
    const marks = [[0, 0], [WIDE, 0], [0, TALL], [WIDE, TALL]].map(([x, y]) => rect(1, 1, { fill: '#fff', stroke: null }).at(x! - WIDE / 2, y!))
    const s = text('islands', { size: 100, font: FONT.heart }).advanceWidth, w = text('island', { size: 100, font: FONT.heart }).advanceWidth
    half = (w - s / 2) / 66
    return letters(group(...marks, ...ROWS.flatMap((r, i) => {
        // Two readings that tie stand side by side.
        const parts = r.split(' '), y = (i + 0.5) * PITCH
        return parts.map((w, k) => text(w, { size: /[\u4e00-\u9fff]/.test(w) ? 92 : 100, font: fontOf(w), color: '#fff' }).at(parts.length === 1 ? 0 : (k - 0.42) * 190, y))
    })), { size: (TALL + 1) / 66, detail: 4096, fat: 0.012 })
}
export type At<T> = (t: number) => T
export interface Shown { row: Row; on: number }
export interface Room {
    eye: At<Vec3>; target: At<Vec3>; lens?: At<number>; roll?: At<number>; focus?: At<number>
    /** The floor where we are, as a number that can be between two floors. */
    rise: At<number>
    /** The word on the wall, and how bright it is. For "islands", the s has its own part. */
    word: At<Shown>; s?: At<number>
    /** The numbers that are cut in the wall, by floor. */
    numbers: readonly number[]
    /** The word on the plate of the lamp. */
    plate?: Row
    /** 1 when the lens is up in front of the lamp, 0 when it is down. */
    up?: At<number>; fire?: At<number>
    /** An iron shutter that falls on the right, from 0 to 1. */
    exposure?: At<number> | number
}
export function room(o: Room) {
    return shader({
        name: 'room', shutter: 1 / 60, samples: { film: 16, draft: 4 },
        camera: (t) => ({ eye: o.eye(t), target: o.target(t), lens: o.lens?.(t) ?? 1800, aperture: 0.012, focus: o.focus?.(t) ?? 2.6, ...(o.roll ? { roll: o.roll(t) } : {}) }),
        uniforms: {
            amber: AMBER, green: GREEN, rise: o.rise,
            row: (t: number) => ROWS.indexOf(o.word(t).row), on: (t: number) => o.word(t).on, ess: (t: number) => o.s?.(t) ?? 1, edge: 0, plateRow: ROWS.indexOf(o.plate ?? 'is'), up: (t: number) => o.up?.(t) ?? 1, fire: (t: number) => o.fire?.(t) ?? 1,
            floors: new Float32Array([...o.numbers, ...Array.from({ length: 8 - o.numbers.length }, () => -99)]), rowsOf: new Float32Array([...o.numbers.map((n) => ROWS.indexOf(String(n) as Row)), ...Array.from({ length: 8 - o.numbers.length }, () => 0)]),
        },
        textures: { words9: pieces(), words: (made ??= page()), grit: (gritMade ??= gritOf()) },
        exposure: o.exposure ?? 1.38, grain: 0.1, vignette: 0.35, glare: 0.05,
        glsl: GLSL.replace('EDGE', half.toFixed(3)),
    })
}
const GLSL = /* glsl */ `
const float RW = 2.7, FL = 2.4, TALL = ${(TALL / 66).toFixed(3)}, PITCH = ${(PITCH / 66).toFixed(3)};
const vec3 LENS = vec3(-0.42, 0.42, 1.50), FIRE = vec3(-0.69, -0.14, 1.44), SPOT = vec3(0.62, 2.628, 1.50);
const vec3 SECOND = vec3(-0.255, 0.305, 0.0);
${PIECES}
const float RL = 0.31, CAP = 0.34;
float ink(float r, vec2 q) { return abs(q.y) > PITCH * 0.5 || abs(q.x) > 6.5 ? 9.0 : words(vec2(q.x, q.y + TALL * 0.5 - (r + 0.5) * PITCH)); }
vec3 lensDir() { return normalize(SPOT - LENS); }
vec3 center() { return LENS - vec3(0.0, 0.0, 0.55) * (1.0 - up); }
// ── The wall ──
float gn(vec2 q) { return grit(q / 16.0); }
float gf(vec2 q, int o) { float v = 0.0, a = 0.5; for (int i = 0; i < o; i++) { v += a * gn(q); q = mat2(1.6, 1.2, -1.2, 1.6) * q + 3.7; a *= 0.5; } return v; }
// What stands out of the wall and goes into it, at an angle (as a length on the wall) and a height.
float relief(vec2 q, out vec2 id) {
    float course = q.y / 0.60, cz = floor(course), across = q.x / 1.30 + 0.5 * mod(cz, 2.0) + 0.40 * hash(mod(cz, 4.0)) + 0.12;
    if (mod(cz, 4.0) == 2.0) across = q.x / 1.30 + 0.06;
    id = vec2(floor(across), cz);
    vec2 e = (0.5 - abs(fract(vec2(across, course)) - 0.5)) * vec2(1.30, 0.60);
    e += 0.006 * vec2(gn(q * 9.0), gn(q * 9.0 + 5.0));
    float edge = min(e.x, e.y), h = hash(id);
    float d = 0.030 * h - 0.040 * exp(-edge * edge * 9000.0) - 0.020 * exp(-edge * 34.0);
    // Marks of the chisel: each block has its own direction, and a rough face.
    vec2 c = turn(q, 0.5 + 2.2 * hash(id + 3.0));
    float n1 = gn(q * 3.6 + h * 19.0), n2 = gn(q * 11.0 + 4.0);
    d += 0.024 * n1 + 0.009 * n2 + 0.0075 * gn(vec2(c.x * 30.0, c.y * 6.0)) * smoothstep(-0.2, 0.3, n1) + 0.0025 * gn(q * 46.0);
    // Broken corners.
    d -= 0.030 * smoothstep(0.10, 0.0, length(e) - 0.03 * hash(id + 5.0)) * step(0.55, hash(id + 11.0));
    return d;
}
float carved(vec2 q) {
    float c = 1.0;
    for (int i = 0; i < 8; i++) {
        if (floors[i] < -9.0) break;
        vec2 p = (q - vec2(-0.62, floors[i] * FL + 2.1)) / 0.24;
        if (abs(p.y) < 1.2 && abs(p.x) < 2.0) c = min(c, ink(rowsOf[i], p) * 0.24);
    }
    return c;
}
vec2 onWall(vec3 p) { return vec2((atan(p.x, p.y)) * RW, p.z + rise * FL); }
float wallD(vec3 p) { vec2 id; vec2 q = onWall(p); float d = relief(q, id); float c = carved(q); d -= 0.020 * smoothstep(0.004, -0.010, c); return RW - length(p.xy) - d; }
bool toWall(Ray ray, out vec3 p, out float t) {
    vec2 d = ray.direction.xy, o = ray.origin.xy;
    float a = dot(d, d), b = dot(o, d), c = dot(o, o) - (RW - 0.13) * (RW - 0.13), h = b * b - a * c;
    t = h < 0.0 ? 0.0 : (-b + sqrt(h)) / a;
    for (int i = 0; i < 9; i++) { float e = wallD(ray.origin + ray.direction * t); t += e * 0.7; if (e < 0.0015) break; }
    p = ray.origin + ray.direction * t;
    return true;
}
// ── The word on its way and on the wall ──
vec2 onWord(vec3 p) {
    vec3 a = LENS - lensDir() * 0.7, d = lensDir(), x = normalize(cross(d, UP)), y = cross(x, d), v = p - a;
    return vec2(dot(v, x), dot(v, y)) / max(dot(v, d), 0.1) * length(SPOT - a) / CAP;
}
float wordAt(vec2 q, float soft) {
    float d = ink(row, q);
    float k = row > 4.5 && row < 5.5 && q.x > EDGE * 0.5 ? ess : 1.0;
    return (smoothstep(soft, -soft, d) + (0.20 * exp(-max(d, 0.0) * 6.0) + 0.045 * exp(-max(d, 0.0) * 1.9)) * smoothstep(1.28, 0.6, abs(q.y)) * smoothstep(6.4, 3.0, abs(q.x))) * k;
}
vec3 wallLight(Ray ray, vec3 p, float t) {
    // The word is on the wall as if it had no joints, so that a letter does not jump.
    vec2 sd = ray.direction.xy, so = ray.origin.xy; float sa = dot(sd, sd), sb = dot(so, sd), sc = dot(so, so) - (RW - 0.02) * (RW - 0.02), sh = sb * sb - sa * sc;
    vec3 flatP = ray.origin + ray.direction * (sh > 0.0 ? (-sb + sqrt(sh)) / sa : t);
    vec2 e = vec2(1.0, -1.0) * 0.0035, q = onWall(p), id;
    Hit hit; hit.found = true; hit.t = t; hit.p = p; hit.id = 1.0;
    hit.n = normalize(e.xyy * wallD(p + e.xyy) + e.yyx * wallD(p + e.yyx) + e.yxy * wallD(p + e.yxy) + e.xxx * wallD(p + e.xxx));
    float d = relief(q, id), h = hash(id), stain = gf(vec2(q.x * 1.1, q.y * 0.5), 5), speck = gf(q * 34.0, 3), drip = gf(vec2(q.x * 7.0, q.y * 0.55), 4);
    vec3 rock = mix(vec3(0.135, 0.138, 0.134), vec3(0.37, 0.372, 0.36), clamp(0.42 + 0.9 * stain + 0.7 * (h - 0.5), 0.0, 1.0)) * (1.0 + 0.30 * speck);
    // Quartz and mica.
    rock *= 1.0 + 0.30 * smoothstep(0.35, 0.8, gn(q * 90.0)) - 0.30 * smoothstep(0.4, 0.8, gn(q * 70.0 + 9.0));
    float wet = smoothstep(0.10, 0.34, drip + 0.25 * stain), deep = smoothstep(0.004, -0.030, d);
    rock *= mix(1.0, 0.45, wet) * (0.62 + 0.75 * smoothstep(-0.35, 0.35, gf(vec2(q.x * 0.55 + 3.0, q.y * 0.45), 4))) * mix(1.0, 0.35, deep) * mix(1.0, 0.30, smoothstep(0.002, -0.008, carved(q)));
    Surface s = surface(rock, mix(0.78, 0.26, wet));
    hit.n = bumped(hit.n, p, 60.0, 0.10);
    vec3 toFire = FIRE - p, c = vec3(0.0);
    float far = length(toFire);
    // The lens and the hands throw a soft shadow.
    vec2 nr = vec2(length(cross(normalize(toFire), center() - p)), dot(normalize(toFire), center() - p));
    float shade1 = mix(1.0, 0.30, smoothstep(RL + 0.10, RL - 0.10, nr.x) * step(0.0, nr.y) * up);
    vec3 lf = toFire / far; float dark = 1.0;
    for (int k = 1; k <= 3; k++) { float st = 0.018 * float(k) * float(k); dark = min(dark, 0.35 + wallD(p + lf * st + hit.n * 0.004) / st * 2.4); }
    shade1 *= clamp(dark, 0.0, 1.0);
    c += shade(s, hit, ray, lf, mix(amber, vec3(1.0, 0.84, 0.64), 0.72) * fire * 2.2 / (0.22 + far * far * far * 0.62)) * shade1;
    c += around(s, hit, ray, vec3(0.011, 0.0125, 0.0115), vec3(0.017, 0.0185, 0.0165), vec3(0.005)) * mix(1.0, 0.3, deep);
    // The word.
    float w = wordAt(onWord(flatP), 0.022) * on;
    vec3 toLens = normalize(LENS - p);
    c += green * w * (s.color * 4.6 + 0.10) * (0.45 + 0.55 * max(dot(hit.n, toLens), 0.0)) + shade(s, hit, ray, toLens, green * w * 0.35);
    c += s.color * green * on * 0.10 * exp(-dot(p - SPOT, p - SPOT) * 1.2);
    return c;
}
// ── Things in front ──
vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
float lampBody(vec3 p) {
    if (length(p - vec3(0.0, 0.0, 0.08)) > 0.25) return length(p - vec3(0.0, 0.0, 0.08)) - 0.2;
    float d = sdEllipsoid(p - vec3(0.0, 0.0, 0.074), vec3(0.079, 0.079, 0.034));
    d = smin(d, sdCylinder(p - vec3(0.0, 0.0, 0.009), 0.050, 0.006) - 0.004, 0.010);
    d = smin(d, sdCylinder(p - vec3(0.0, 0.0, 0.030), 0.016, 0.03), 0.018);
    d = smin(d, sdCylinder(p - vec3(0.0, 0.0, 0.116), 0.028, 0.014) - 0.003, 0.010);
    return min(d, min(sdCylinder(p - vec3(0.0, 0.0, 0.131), 0.038, 0.004) - 0.002, sdTorus(p - vec3(0.0, 0.0, 0.074), 0.079, 0.004)));
}
${HAND}
vec2 map(vec3 p) {
    vec3 c = center(), n = lensDir(), q = p - c;
    float a = dot(q, n), r = length(q - n * a);
    float ring = length(vec2(r - RL - 0.012, a)) - 0.020;
    ring = min(ring, max(abs(r - RL - 0.004) - 0.012, abs(a) - 0.030));
    vec2 m = vec2(ring, 1.0);
    // The handle, and the hand in its glove that holds it.
    vec3 side = normalize(cross(n, UP)), upn = cross(side, n);
    vec3 h0 = c - upn * (RL + 0.02), h1 = c - upn * (RL + 0.36), g = c - upn * (RL + 0.17) ;
    m = near2(m, vec2(min(sdCapsule(p, h0, h1, 0.017), min(length(p - h0) - 0.03, length(p - h1) - 0.026)), 1.0));
    vec3 w = p - g; vec3 l3 = vec3(dot(w, side), dot(w, n), dot(w, upn));
    m = near2(m, handOf(l3));
    vec3 l = p - (FIRE - vec3(0.0, 0.0, 0.178));
    m = near2(m, vec2(lampBody(l), 3.0));
    vec3 hc = l - vec3(-0.95, -0.52, -0.016);
    m = near2(m, vec2(sdTorus(hc, 1.083, 0.016), 5.0));
    m = near2(m, vec2(lampBody(l - SECOND), 3.0));
    vec3 pl = l - vec3(0.06, 0.03, -0.075); pl.xy = turn(pl.xy, -0.72);
    m = near2(m, vec2(sdBox(pl, vec3(plateRow > 5.0 ? 0.072 : 0.044, 0.002, 0.034)) - 0.002, 6.0));
    return m;
}
vec3 light(Ray ray) {
    vec3 p; float t;
    toWall(ray, p, t);
    Hit hit; hit.found = false; hit.t = 1e3;
    // The things in front are in a ball.
    { vec3 v = vec3(-0.6, -0.1, 1.1) - ray.origin; float k = dot(v, ray.direction), far2 = dot(v, v) - k * k; if (far2 < 1.6) hit = march(ray, min(t, 4.0), 56); }
    vec3 c = vec3(0.0);
    vec3 n = lensDir(), o = center(), q; float tl = dot(o - ray.origin, n) / dot(ray.direction, n), glass = 0.0;
    if (tl > 0.0 && tl < min(t, hit.found ? hit.t : 1e3)) { q = ray.origin + ray.direction * tl - o; if (length(q) < RL) glass = 1.0; }
    if (glass > 0.5) {
        // A lens of rings: a thick eye in the middle, and prisms around it. Each prism is cut into facets.
        float r = length(q), w = 0.036, ring = (r - 0.105) / w, f = fract(ring), a = atan(dot(q, cross(n, UP)), q.z), cells = floor(ring) * 8.0 + 16.0, cell = (fract(a / 6.2832 * cells) - 0.5) * 2.0;
        vec3 radial = q / max(r, 1e-4), tang = cross(radial, n);
        bool eyeOf = r < 0.105;
        float slope = eyeOf ? r * 5.2 : 0.30 + 0.75 * f;
        vec3 m = normalize(-n + radial * slope + (eyeOf ? vec3(0.0) : tang * cell * 0.12));
        vec3 bent = normalize(ray.direction - radial * slope * 0.55);
        Ray through = Ray(ray.origin + ray.direction * tl, bent);
        vec3 p2; float t2;
        toWall(through, p2, t2);
        vec3 back = wallLight(through, p2, t2) * vec3(0.62, 0.80, 0.70);
        vec3 toFire = normalize(FIRE - (o + q)), mirror = reflect(ray.direction, m), h2 = normalize(toFire - ray.direction);
        float spec = pow(max(dot(h2, m), 0.0), 260.0), wide = pow(max(dot(h2, m), 0.0), 26.0);
        // The facets with their words, as on the great lens.
        vec3 sx = normalize(cross(n, UP)), uy = cross(sx, n); vec2 fq = vec2(dot(q, sx), dot(q, uy)) * 1000.0; float row9 = fq.y / 4.348, r09 = floor(row9 + 0.5), col9 = fq.x / 8.004 - 0.5 * mod(r09, 2.0); vec2 id9 = vec2(floor(col9 + 0.5), r09), f9 = vec2(col9 - id9.x, row9 - r09), e9 = (0.5 - abs(f9)) * vec2(8.004, 4.348);
        float lines9 = smoothstep(0.9, 0.0, min(e9.x, e9.y)), word9 = smoothstep(0.10, -0.10, piece(pieceOf(id9), vec2(f9.x * 8.004, f9.y * 4.348) / 0.92));
        float groove = eyeOf ? smoothstep(0.101, 0.105, r) : max(smoothstep(0.90, 1.0, f), smoothstep(0.86, 1.0, abs(cell)) * 0.6);
        c = back * (1.0 - 0.75 * groove) * (1.0 - 0.30 * lines9) * 0.72 + (green * 0.020 + amber * 0.025 * fire) * lines9 + vec3(0.10, 0.11, 0.09) * word9;
        c += amber * (12.0 * spec + 0.28 * wide * (0.3 + f)) * fire;
        // The light of the lamp goes in here and comes out as a word: the glass is green with it.
        c += green * (0.004 + 0.012 * on) * (0.25 + 1.2 * f * f) + green * (0.07 + 0.05 * on) * groove + green * (eyeOf ? 0.12 * exp(-r * r * 260.0) : 0.0) * (0.3 + on);
        c += amber * 0.05 * fire * exp(-dot(q - (FIRE - o) * 0.10, q - (FIRE - o) * 0.10) * 50.0);
        float scratch = smoothstep(0.02, 0.0, abs(fbm(q.xz * 7.0, 3))) * 0.02;
        c += amber * scratch * fire;
    } else if (hit.found) {
        Surface s; float open = occlusion(hit.p, hit.n, 0.10);
        vec3 toFire = FIRE - hit.p; float far = length(toFire);
        vec3 n9 = lensDir(), sd = normalize(cross(n9, UP)), un = cross(sd, n9), gg = hit.p - (center() - un * (RL + 0.17)), lg = vec3(dot(gg, sd), dot(gg, n9), dot(gg, un));
        if (hit.id < 1.5) { s = surface(vec3(0.56, 0.43, 0.23) * (0.75 + 0.35 * noise(hit.p * 30.0)), 0.28 + 0.12 * noise(hit.p * 60.0), 1.0); }
        else if (hit.id < 2.5 || (hit.id > 3.5 && hit.id < 4.5)) s = handSkin(lg, hit.id, hit.n, hit.p);
        else { s = surface(vec3(0.54, 0.41, 0.22), 0.30, 1.0); hit.n = bumped(hit.n, hit.p, 18.0, 0.03); }
        vec3 glow = vec3(0.0);
        if (hit.id > 4.5 && hit.id < 5.5) s = surface(vec3(0.05, 0.048, 0.044), 0.45, 0.7);
        if (hit.id > 5.5) { vec3 pl = hit.p - (FIRE - vec3(0.0, 0.0, 0.178)) - vec3(0.06, 0.03, -0.075); pl.xy = turn(pl.xy, -0.72); s = surface(vec3(0.03), 0.5, 0.5); glow = amber * 1.5 * fire * smoothstep(0.03, -0.03, ink(plateRow, pl.xz / 0.034)); }
        bool skin9 = hit.id > 1.5 && hit.id < 2.5 || hit.id > 3.5 && hit.id < 4.5;
        c = glow + shade(s, hit, ray, toFire / max(far, 1e-3), mix(amber, vec3(1.0, 0.87, 0.70), 0.62) * fire * (skin9 ? 0.26 : 0.95) / (0.15 + far * far)) + (skin9 ? vec3(0.0) : s.color * vec3(0.9, 0.86, 0.78) * 0.55 * pow(max(dot(reflect(ray.direction, hit.n), normalize(vec3(-0.35, -0.7, 0.62))), 0.0), 22.0)) + around(s, hit, ray, vec3(0.012), vec3(0.020, 0.019, 0.016), vec3(0.006)) * open;
        vec3 toSpot = normalize(SPOT - hit.p);
        c += shade(s, hit, ray, toSpot, green * on * 0.10);
        t = hit.t;
    } else c = wallLight(ray, p, t);
    // The word in the air.
    vec3 d = n; float k = dot(ray.direction, d), oo = dot(ray.origin - LENS, d), L = length(SPOT - LENS);
    float t0 = 0.0, t1 = t;
    if (abs(k) > 1e-3) { float a = (0.02 - oo) / k, b = (L - oo) / k; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); }
    if (t1 > t0 && up > 0.5 && on > 0.01) {
        float dt = (t1 - t0) / 7.0, j = random(5), sum = 0.0;
        for (int i = 0; i < 7; i++) { vec3 a = ray.origin + ray.direction * (t0 + (float(i) + j) * dt); vec2 u = onWord(a); if (abs(u.x) > 5.5 || abs(u.y) > 1.3) continue; float s = dot(a - LENS, d); sum += wordAt(u, 0.10 + 0.25 / (s + 0.3)) * smoothstep(1.3, 0.5, abs(u.y)) * smoothstep(5.5, 3.5, abs(u.x)) * dt / (0.35 + s * s * 0.4); }
        c += green * sum * on * 0.055;
    }
    // The flame, and its glow in the air.
    vec3 fl = FIRE + vec3(0.0, 0.0, 0.015);
    float tf = dot(fl - ray.origin, ray.direction);
    if (tf > 0.0 && tf < t + 0.1) {
        vec3 v = ray.origin + ray.direction * tf - fl; float sway = 0.004 * sin(time * 9.0 + v.z * 40.0);
        float zz = (v.z + 0.035) / 0.085, wide = 0.0135 * sqrt(max(zz, 0.0)) * max(1.0 - zz, 0.0) * 2.6, rr = length(v.xy - vec2(sway * zz, 0.0));
        c += vec3(1.0, 0.66, 0.30) * 14.0 * fire * smoothstep(wide, wide * 0.4, rr) * step(0.0, zz) * step(zz, 1.0);
        c += amber * 0.012 * fire / (dot(v, v) * 5.0 + 0.01);
    }
    // The chimney of the lamp.
    vec2 cc = FIRE.xy; vec2 dd = ray.direction.xy, oo2 = ray.origin.xy - cc; float A = dot(dd, dd), B = dot(oo2, dd), R2 = 0.034 + 0.014 * exp(-pow((ray.origin.z + ray.direction.z * max(-B / A, 0.0) - FIRE.z - 0.03) / 0.055, 2.0)), C = dot(oo2, oo2) - R2 * R2, H = B * B - A * C;
    if (H > 0.0) { float tc = (-B - sqrt(H)) / A; vec3 pc = ray.origin + ray.direction * tc; float z = pc.z - FIRE.z; if (tc > 0.0 && tc < t && z > -0.03 && z < 0.22) { float g = 1.0 - sqrt(H / A) / R2; c += amber * fire * (0.02 + 0.55 * pow(g, 5.0)); } }
    return c;
}`
