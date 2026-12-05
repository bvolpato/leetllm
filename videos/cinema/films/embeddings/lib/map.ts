// The world from a small plane, late in the day: a sea over the whole Earth. Land is sand just under the water: the real coast
// (Natural Earth). Each board is one city, where the ruler reads it. A unit is 100 km.
import { group, numbers, picture, text } from 'vizmatic/stage'
import coast from '../data/plane.json'
import { BOARD } from './board'
import { SKY } from './sky'
import { CLOUD, LACE, PAINTER } from './world'

const R = 63.71, rad = Math.PI / 180
/** Where a place of the Earth is on the plane. */
export function plane(lat: number, lon: number): [number, number] {
    const la = lat * rad, lo = (lon - coast.lon0) * rad, a = coast.lat0 * rad, k = 2 * R / (1 + Math.sin(a) * Math.sin(la) + Math.cos(a) * Math.cos(la) * Math.cos(lo))
    return [k * Math.cos(la) * Math.sin(lo), k * (Math.cos(a) * Math.sin(la) - Math.sin(a) * Math.cos(la) * Math.cos(lo))]
}
const raw = Uint8Array.from(atob(coast.data), (c) => c.charCodeAt(0)), whole = new Int16Array(raw.buffer)
const COASTS = numbers(Float32Array.from(whole, (v) => v / 1000), { size: [coast.w, coast.h] })
/** How far a place is from the coast, in units: more than 0 is land. */
export const landAt = (x: number, y: number) => {
    const i = Math.round((x - coast.x0) / coast.step), j = Math.round((y - coast.y0) / coast.step)
    return i < 0 || j < 0 || i >= coast.w || j >= coast.h ? -9 : whole[j * coast.w + i]! / 1000
}

export interface Mark { name: string; x: number; y: number; size: number; turn: number }
const CX = -34, CY = -20, NX = 68, NY = 56
/** The boards for the GPU: what stands in each cell, and the names of those that are near. */
export function marks(list: readonly (Mark & { fold?: number })[], near: readonly [number, number], up?: (t: number) => number) {
    const cells: number[][] = Array.from({ length: NX * NY }, () => [])
    list.forEach((m, n) => {
        const r = m.size * 0.55
        for (let j = Math.floor(m.y - r); j <= Math.floor(m.y + r); j++) for (let i = Math.floor(m.x - r); i <= Math.floor(m.x + r); i++) if (i >= CX && j >= CY && i < CX + NX && j < CY + NY) cells[(j - CY) * NX + i - CX]!.push(n)
    })
    const order = list.map((m, n) => [Math.hypot(m.x - near[0], m.y - near[1]), n] as const).sort((a, b) => a[0] - b[0]).slice(0, 96), named = new Map(order.map(([, n], k) => [n, k]))
    const rows: number[][] = [], cell = new Float32Array(NX * NY * 2)
    const order2: number[] = []
    cells.forEach((c, k) => { cell[k * 2] = rows.length / 2; cell[k * 2 + 1] = c.length; for (const n of c) { const m = list[n]!; order2.push(n); rows.push([m.x, m.y, m.turn, m.size], [named.get(n) ?? -1, n, 0, 0]) } })
    // Each board is of one of the ten folds, and a fold comes up as a wave.
    const MARKS = up ? (t: number) => { const k = up(t); return numbers(rows.map((r, i) => (i % 2 === 1 ? r : [r[0]!, r[1]!, r[2]!, r[3]! * Math.max(0, Math.min(1, (k * 11 - (list[order2[(i / 2) | 0]!]!.fold ?? 0)) * 1.4))])), { channels: 4 }) } : rows
    // Four columns of 24 names. Each one has a room of 2.6 by 0.66, as a board has.
    const page = group(...order.map(([, n], k) => { const name = list[n]!.name.replace(/_/g, ' ').toUpperCase(), wide = 0.40 * Math.min(1, 8.7 / name.length); return text(name, { font: PAINTER, size: wide * 100 / 0.72, color: '#000000', tracking: 0.04 }).at(((k % 4) - 1.5) * 260, (Math.floor(k / 4) - 11.5) * 66) }), text('.', { size: 1, color: '#000000' }).at(-520, -792), text('.', { size: 1, color: '#000000' }).at(520, 792))
    return { CELL: numbers(cell, { size: [NX, NY], channels: 2, smooth: false }), MARKS, NAMES: picture(page, { width: 10.4, texels: 4096 }) }
}
export const mapTextures = { COAST: COASTS, cloud: CLOUD, lace: LACE }

export const MAP = `
const vec3 BAT = vec3(0.0); const mat3 BROT = mat3(1.0);
const float CLEAR = 0.0;   // this scene has the storm of the film
float NAMEI = -1.0;
float shavedTo() { return -1000.0; }
float nameAt(vec2 w) {
    // A board that is too far away to have a name of its own is blank.
    if (NAMEI < 0.0) return 0.05;
    vec2 c = vec2((mod(NAMEI, 4.0) - 1.5) * 2.6, -(floor(NAMEI / 4.0) - 11.5) * 0.66);
    return abs(w.y) > 0.32 || abs(w.x) > 1.29 ? 0.05 : (0.5 - NAMES(w + c).a) * 0.008;
}
${SKY}
${BOARD}
// The planet is small, so that the sea bends.
const float ROUND = 520.0;
float high(vec3 p) { vec2 q = p.xy - eye.xy; return p.z + dot(q, q) / (2.0 * ROUND); }
// Where a ray is at a height over the sea, the first time it comes down to it.
float downTo(Ray r, float h) {
    float a = dot(r.direction.xy, r.direction.xy) / (2.0 * ROUND), b = r.direction.z, c = eye.z - h, d = b * b - 4.0 * a * c;
    return d < 0.0 || b > 0.0 ? -1.0 : (-b - sqrt(d)) / (2.0 * a);
}
// ---- sand and water. s is how far into the land a place is. What comes back is how deep the water is, in meters.
float landOf(vec2 p) { return COAST((p - vec2(${coast.x0.toFixed(2)}, ${coast.y0.toFixed(2)})) / vec2(${(coast.w * coast.step).toFixed(3)}, ${(coast.h * coast.step).toFixed(3)})); }
float deepAt(vec2 p, float wide, out float s, out float grass) {
    // Before the voice says whose coast it is, the water over the sand is dark.
    vec2 w = vec2(noise(p * 0.9), noise(p * 0.9 + 7.0));
    s = landOf(p);
    grass = 0.0;
    if (s < -1.9) return 90.0;
    vec2 g = normalize(vec2(landOf(p + vec2(0.14, 0.0)), landOf(p + vec2(0.0, 0.14))) - s + 1e-5);
    float fine = 1.0 - smoothstep(0.010, 0.040, wide);
    s += 0.026 * fbm(p * 4.1 + w, 4) + 0.012 * noise(p * 19.0) + 0.005 * noise(p * 47.0);
    // Shelves are wide on one side of a land, and narrow on the other one. Their edge has bights and spurs.
    float shelf = mix(0.08, 1.35, smoothstep(-0.30, 0.6, noise(p * 0.16 + 11.0) + 0.30 * noise(p * 0.6) + 0.18 * noise(p * 2.1))), u = s / shelf;
    float d = s < 0.0 ? 0.9 + 7.5 * pow(-u, 0.9) + 60.0 * smoothstep(-0.70, -1.40, u + 0.25 * fbm(p * 2.2, 4)) : mix(0.9, 0.42, smoothstep(0.0, 0.20, s));
    // The tide runs out from the land and draws the sand in fingers: noise that is drawn out along the way of the water.
    float f1 = 0.0, f2 = 0.0;
    for (int k = -2; k <= 2; k++) { vec2 o = p + g * float(k) * 0.10 + 0.03 * w; f1 += noise(o * 5.2); f2 += noise((p + g * float(k) * 0.035) * 17.0); }
    float fingers = f1 * 0.42 + f2 * 0.17 * fine, zone = smoothstep(0.35, 0.0, s) * smoothstep(-1.35, -0.25, u);
    d += zone * (3.4 * fingers + 1.6 * fbm(p * 1.5 + 0.8 * w, 4));
    // Sand waves, and ripples on them.
    float a = 0.9 + 0.8 * noise(p * 0.21), ph = dot(p, vec2(cos(a), sin(a)));
    d -= 0.28 * sin(ph * 34.0 + 5.0 * noise(p * 1.4) + 2.5 * noise(p * 4.0)) * smoothstep(1.0, 0.0, -u) * smoothstep(0.0, 0.5, noise(p * 1.1 + 3.0)) + 0.07 * sin(ph * 150.0 + 9.0 * noise(p * 3.0) + 3.0 * noise(p * 11.0)) * fine * smoothstep(0.7, 0.0, -u) * smoothstep(-0.3, 0.3, noise(p * 0.9));
    // A few channels that the tide cut into the land. They are wide at the mouth, and end in the sand.
    vec2 q = p * 0.62 + 0.60 * vec2(noise(p * 1.1), noise(p * 1.1 + 4.0)) + 0.15 * vec2(noise(p * 4.3), noise(p * 4.3 + 4.0)) + 0.03 * vec2(noise(p * 14.0), noise(p * 14.0 + 4.0));
    float in_ = max(s, 0.0), run = smoothstep(0.75, 0.0, s + 0.5 * noise(p * 0.7)) * smoothstep(-0.9, 0.0, u);
    d += run * smoothstep(0.075 - 0.085 * in_, 0.0, abs(noise(q))) * 2.2 * smoothstep(-0.1, 0.3, noise(p * 0.33 + 4.0));
    // Inland the sand has soft backs and pools.
    d += s > 0.0 ? smoothstep(0.0, 0.4, s) * (0.42 * fbm(p * 1.3 + 1.2 * w, 5) + 0.05 * fbm(p * 12.0, 3) * fine) : 0.0;
    grass = smoothstep(0.14, 0.42, fbm(p * 1.7 + 8.0, 5) + 0.10 * noise(p * 22.0)) * smoothstep(0.30, -0.2, s) * smoothstep(-1.3, -0.4, u);
    return max(mix(26.0, d, SAND), 0.06);
}
// ---- the boards
struct Seen { float t; vec2 q; vec2 side; float name; float i; float post; };
bool crosses(vec3 o, vec3 d, float s0, float s1, inout Seen best, bool any_) {
    vec2 dir = d.xy + vec2(1e-6, 2e-6), inv = 1.0 / dir, c = floor(o.xy + dir * s0), st = sign(dir), tm = (c + max(st, 0.0) - o.xy) * inv;
    bool hit = false;
    for (int k = 0; k < 14; k++) {
        ivec2 ic = ivec2(c) - ivec2(${CX}, ${CY});
        if (ic.x < 0 || ic.y < 0 || ic.x >= ${NX} || ic.y >= ${NY}) return hit;
        vec2 cell = CELL(ic);
        int from = int(cell.x + 0.5), n = min(int(cell.y + 0.5), 14);
        for (int j = 0; j < n; j++) {
            vec4 b = MARKS((from + j) * 2);
            vec2 a = vec2(cos(b.z), sin(b.z)), w = b.xy - o.xy;
            float cr = dir.x * a.y - dir.y * a.x;
            if (abs(cr) < 1e-5) continue;
            float s = (w.x * a.y - w.y * a.x) / cr, u = (w.x * dir.y - w.y * dir.x) / cr;
            if (b.w < 0.02 || abs(u) > 0.5 * b.w || s < max(s0 - 0.6, 0.001) || s > min(best.t, s1 + 0.05)) continue;
            float h = high(o + d * s) - BOB * 0.02 * b.w * sin(time * 0.9 + b.x * 3.0);
            if (h < -0.01 || h > 0.60 * b.w) continue;
            float x = u / b.w, z = h / b.w;
            bool plank = z > 0.235 && z < 0.49, post = abs(abs(x) - 0.396) < 0.046;
            if (!plank && !post) continue;
            hit = true;
            if (any_) return true;
            vec2 id = MARKS((from + j) * 2 + 1).xy;
            best = Seen(s, vec2(x, z) * 2.6, a, id.x, id.y, plank ? 0.0 : 1.0);
        }
        float s = min(tm.x, tm.y);
        if (s > s1 || best.t < s) return hit;
        if (tm.x < tm.y) { c.x += st.x; tm.x += abs(inv.x); } else { c.y += st.y; tm.y += abs(inv.y); }
    }
    return hit;
}
float boardShade(vec3 p) {
    vec3 l = normalize(LOW + 0.010 * vec3(random(20) - 0.5, random(21) - 0.5, 0.6 * (random(22) - 0.5)));
    Seen b = Seen(1e6, vec2(0.0), vec2(0.0), -1.0, -1.0, 0.0);
    return crosses(p, l, 0.02, 0.60 * BIG / l.z, b, true) ? 0.0 : 1.0;
}
// Foam at the feet of the boards.
float feet(vec2 p) {
    ivec2 ic = ivec2(floor(p)) - ivec2(${CX}, ${CY});
    if (ic.x < 0 || ic.y < 0 || ic.x >= ${NX} || ic.y >= ${NY}) return 0.0;
    vec2 cell = CELL(ic);
    float sum = 0.0;
    for (int j = 0; j < min(int(cell.y + 0.5), 14); j++) {
        vec4 b = MARKS((int(cell.x + 0.5) + j) * 2);
        if (b.w < 0.02) continue;
        vec2 a = vec2(cos(b.z), sin(b.z)), w = (p - b.xy) / b.w;
        float x = abs(abs(dot(w, a)) - 0.396), y = dot(w, vec2(-a.y, a.x));
        sum = max(sum, smoothstep(0.100, 0.040, length(vec2(x, y)) + 0.045 * noise(p * 46.0) + 0.02 * noise(p * 120.0)));
        sum = max(sum, 0.5 * smoothstep(0.05, 0.0, abs(dot(w, vec2(-0.36, 0.93)) - 0.396 * sign(dot(w, a)) * dot(a, vec2(-0.36, 0.93)) + 0.02 * noise(p * 40.0))) * smoothstep(0.6, 0.0, abs(dot(w, vec2(0.93, 0.36)))) * step(0.0, dot(w, vec2(0.93, 0.36))) * smoothstep(0.0, 0.4, noise(p * 50.0)));
    }
    return sum;
}
// ---- air: a few clouds under us, and what is over us. thick is of the place in the layer.
float puffs(vec2 p) { return smoothstep(0.17, 0.52, fbm(p * 0.17 + vec2(2.0, 31.0) + CLOUDAT, 3) + 0.30 * noise(p * 0.75)); }
float cloudAt(vec3 p) {
    float h = high(p);
    if (h < CLOUDLOW || h > CLOUDLOW + 0.62) return 0.0;
    float m = puffs(p.xy);
    if (m <= 0.0) return 0.0;
    float up = (h - CLOUDLOW) / 0.62;
    float body = cloud(p / 1.9).x * 0.72 + cloud(p / 0.55).y * 0.34 + 0.05 * cloud(p / 0.19).y;
    return clamp((body - 0.83 + 0.52 * m - 0.45 * up) * 4.5, 0.0, 1.0) * smoothstep(0.0, 0.08, up);
}
float cloudShade(vec2 p) { vec2 q = p + LOW.xy / LOW.z * CLOUDLOW * 0.55; return 1.0 - 0.80 * smoothstep(0.1, 0.8, puffs(q)); }
vec3 horizon(vec3 d) {
    float dip = sqrt(2.0 * eye.z / ROUND);
    vec3 k = normalize(vec3(turn(d.xy, YAW), d.z + dip * 1.0));
    return skyLight(vec3(k.xy, max(k.z, 0.0005)));
}
vec3 hazeOf(vec3 d) { vec2 f = normalize(d.xy); float w = 0.5 + 0.5 * dot(f, normalize(LOW.xy)); return mix(vec3(0.34, 0.37, 0.37), vec3(0.86, 0.76, 0.60), w * w * w); }
vec3 mapLight(Ray ray) {
    float t = downTo(ray, 0.0);
    vec3 c, far = hazeOf(ray.direction);
    float way = t;
    if (t < 0.0) { c = horizon(ray.direction); way = 70.0; }
    float s0 = downTo(ray, 0.60 * BIG);
    Seen b = Seen(1e6, vec2(0.0), vec2(0.0), -1.0, -1.0, 0.0);
    if (s0 > 0.0 && s0 < 46.0) crosses(ray.origin, ray.direction, s0, t > 0.0 ? t : s0 + 12.0, b, false);
    if (b.t < 1e5) {
        vec3 p = ray.origin + ray.direction * b.t, n = normalize(vec3(b.side.y, -b.side.x, 0.0));
        float lights = cloudShade(p.xy), face = dot(n, -ray.direction) < 0.0 ? -1.0 : 1.0;
        n *= face;
        NAMEI = b.name;
        vec3 q = vec3(b.q.x * face + b.i * 0.0, b.post > 0.5 ? 0.1 : -0.02, b.q.y), ln = vec3(0.0, -1.0, 0.0);
        float rough, wide = footprint(b.t) / 0.4;
        vec3 col = wide > 0.06 ? (b.post > 0.5 ? vec3(0.06, 0.055, 0.05) : vec3(0.62, 0.61, 0.57)) : boardSkin(q + vec3(0.0, 0.0, BZ - 0.94), b.post, 1.5, ln, rough);
        float sun = max(dot(n, LOW), 0.0), round_ = b.post > 0.5 ? 0.6 : 1.0;
        c = col * (vec3(0.27, 0.29, 0.31) + vec3(2.5, 2.05, 1.45) * (sun * 0.85 + 0.15) * round_ * lights * boardShade(p + n * 0.02));
        way = b.t;
    } else if (t > 0.0) {
        vec3 p = ray.origin + ray.direction * t, v = -ray.direction;
        float wide = footprint(t) / max(v.z, 0.05), s, g, g2, s2;
        float d = deepAt(p.xy, wide, s, g);
        float edge = 0.0;
        vec3 deep = vec3(0.0055, 0.0180, 0.0185), bright = vec3(2.5, 2.05, 1.45) * cloudShade(p.xy);
        float shade_ = boardShade(p);
        bright *= d < 40.0 ? shade_ : 0.55 + 0.45 * shade_;
        if (d < 40.0) {
            float e = max(0.012, wide * 0.8), dx = deepAt(p.xy + vec2(e, 0.0), wide, s2, g2) - d, dy = deepAt(p.xy + vec2(0.0, e), wide, s2, g2) - d;
            vec3 n = normalize(vec3(dx, dy, e * 110.0));
            vec3 sand = mix(vec3(0.44, 0.350, 0.232), vec3(0.64, 0.545, 0.400), smoothstep(-0.4, 0.4, fbm(p.xy * 1.6, 5)));
            sand = mix(sand, vec3(0.125, 0.128, 0.082), g * 0.45);
            sand *= 1.0 - 0.42 * smoothstep(0.05, 0.45, fbm(p.xy * 0.8 + 3.0, 5)) * step(0.0, s);
            sand *= 0.90 + 0.20 * noise(p.xy * vec2(9.0, 30.0)) * exp(-wide * 20.0);
            // The edge, where the water is only a hand deep: darker sand, and the sheen of a tide going out.
            edge = smoothstep(0.55, 0.06, d) * smoothstep(-0.08, 0.10, d);
            float dry = 0.0;
            // The light goes down through the water, and comes up again.
            float over = max(d, 0.0);
            sand *= 1.0 - 0.30 * edge;
            vec3 lit = sand * (vec3(0.20, 0.225, 0.235) + bright * (max(dot(n, LOW), 0.0) * 1.7 + 0.02)) * mix(0.82, 1.15, dry);
            vec3 take = exp(-over * vec3(0.290, 0.205, 0.222)) * (1.0 - 0.30 * smoothstep(0.5, 5.0, over));
            c = lit * take + vec3(0.0090, 0.0215, 0.0215) * (vec3(0.30) + 0.26 * bright) * (1.0 - exp(-over * 0.16));
        } else c = vec3(0.020, 0.052, 0.050) * 0.0 + deep * (vec3(0.55) + 0.35 * bright);
        // The sea on it: a mirror of the sky, rough with waves.
        float gust = 0.75 + 0.5 * noise(p.xy * 0.35 + 5.0) + 0.3 * noise(p.xy * 1.3);
        vec4 w0 = OC0(p.xy * 1.45), w1 = OC1(p.yx * 5.3 + 0.2 * p.xy), w2 = OC0(mat2(0.8, 0.6, -0.6, 0.8) * p.xy * 0.41 + 0.3);
        vec2 sl = (w0.yz * 1.1 * exp(-wide * 16.0) + w1.yz * 0.9 * exp(-wide * 60.0) + w2.yz * 0.8 * exp(-wide * 5.0)) * gust;
        float dry2 = 0.35 * smoothstep(0.8, 0.2, d), s2v = 0.022 * gust + 0.006;
        vec3 n = normalize(vec3(-sl, 1.0)), r = reflect(ray.direction, n), h = normalize(v + LOW);
        float f = fresnel(max(dot(n, v), 0.02), 0.02) * 0.62;
        float up = max(r.z, 0.0);
        vec3 mirror = mix(hazeOf(r) * 0.9, vec3(0.085, 0.102, 0.115), smoothstep(0.0, 0.34, up));
        c = mix(c, mirror, f * (1.0 - dry2));
        // Wet sand holds a sheet of water, and it shines back at the day.
        c += vec3(0.42, 0.40, 0.36) * edge * pow(max(dot(normalize(reflect(ray.direction, vec3(0.0, 0.0, 1.0))), LOW), 0.0), 26.0) * 1.6;
        vec2 gl = h.xy / h.z - sl;
        c += vec3(2.5, 1.95, 1.3) * cloudShade(p.xy) * exp(-dot(gl, gl) / (2.0 * s2v)) / (6.2832 * s2v) / (4.0 * pow(h.z, 4.0)) * (0.02 + 0.98 * pow(1.0 - max(dot(h, v), 0.0), 5.0)) * 0.20 * (1.0 - dry2) / max(v.z, 0.2);
        // Where the swell of the ocean meets a bank, it breaks: short white lines, not all along the shore.
        float line = s + 0.10 + 0.05 * noise(p.xy * 3.0), surf = smoothstep(0.030 + wide, 0.0, abs(line)) * smoothstep(0.05, 0.40, noise(p.xy * 1.9 + 3.0)) * smoothstep(-0.1, 0.45, noise(p.xy * 17.0) + 0.3) * step(d, 12.0);
        c = mix(c, vec3(0.50, 0.50, 0.47) + 0.25 * bright, surf * 0.8);
        if (d > 8.0) c *= mix(0.62, 1.0, shade_);
        if (t < 14.0) c = mix(c, vec3(0.30, 0.31, 0.30) + 0.12 * bright, 0.70 * smoothstep(14.0, 8.0, t) * feet(p.xy));
        // Here and there a wave breaks.
        float caps = smoothstep(0.35, 0.95, w0.w + 0.5 * w1.w * smoothstep(-0.2, 1.0, w0.x)) * exp(-wide * 30.0) * smoothstep(2.0, 10.0, d);
        c = mix(c, vec3(0.30, 0.31, 0.30) + 0.10 * bright, caps * 0.75 * smoothstep(-0.3, 0.4, noise(p.xy * 0.8)));
    }
    // Clouds under us.
    float top = downTo(ray, CLOUDLOW + 0.62), low = downTo(ray, CLOUDLOW), left = 1.0;
    vec3 sum = vec3(0.0);
    if (top > 0.0 && top < way && top < 42.0) {
        float end = min(low > 0.0 ? low : way, way), ds = (end - top) / 9.0;
        for (int i = 0; i < 9; i++) {
            vec3 p = ray.origin + ray.direction * (top + (float(i) + random(13)) * ds);
            float m = cloudAt(p);
            if (m <= 0.0) continue;
            float stay = exp(-m * 5.5 * ds), thick = cloudAt(p + LOW * 0.16) * 0.2 + cloudAt(p + LOW * 0.42) * 0.3, lit = exp(-thick * 11.0);
            vec3 here = vec3(0.22, 0.245, 0.265) * (0.45 + 0.9 * (high(p) - CLOUDLOW)) + vec3(1.55, 1.25, 0.88) * lit * (0.30 + 0.50 * (high(p) - CLOUDLOW));
            sum += left * (1.0 - stay) * here;
            left *= stay;
        }
    }
    float a = 1.0 - exp(-way / AIR);
    c = c * left + sum;
    if (t > 0.0 || b.t < 1e5) c = mix(c, far, a * a * 0.96);
    return c;
}
`
