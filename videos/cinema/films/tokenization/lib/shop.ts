// The printing shop: its window, its furnace, its materials, and how light goes between them. Units are centimeters, z is up.
// A picture gives `map` (a distance, and which thing), `stuff` (what the thing is made of) and `plain` (what a mirror sees of it).
import { NOISE, NOISE_GLSL, RAG } from './bake'
import { numbers, registerFont, shader, type ShaderCamera, type Vec3 } from 'vizmatic/stage'

const font = (name: string) => new URL(`../assets/fonts/${name}`, import.meta.url)
export const CASLON = registerFont('caslon', { 400: font('LibreCaslonText-400.ttf'), 700: font('LibreCaslonText-700.ttf') })

type N = number | ((t: number) => number)
export type Cam = ShaderCamera | ((t: number) => ShaderCamera)
export const clamp = (u: number) => Math.max(0, Math.min(1, u))
export const ss = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u) }
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export const mixv = (a: Vec3, b: Vec3, u: number): Vec3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]
export const flicker = (t: number) => 1 + 0.10 * Math.sin(t * 9.1) * Math.sin(t * 23.7 + 1) + 0.06 * Math.sin(t * 41.3)

/** The light of the room, and the room far away. */
export const ROOM = `
const vec3 DAY = vec3(1.0, 0.972, 0.925), FIRE = vec3(1.0, 0.345, 0.075), BULB = vec3(1.0, 0.79, 0.52);
const vec3 WIN = vec3(-104.0, 190.0, 92.0), MOUTH = vec3(74.0, 188.0, 22.0);
const vec2 WINHALF = vec2(36.0, 84.0);
// The desk leans against the room by tilt, and is turned in it by spin: out to the room, and back.
vec3 out_(vec3 v) { v.yz = vec2(v.y * cos(tilt) - v.z * sin(tilt), v.y * sin(tilt) + v.z * cos(tilt)); v.xy = turn(v.xy, spin); return v; }
vec3 outP(vec3 p) { return out_(p - ride); }
vec3 in_(vec3 v) { v.xy = turn(v.xy, -spin); v.yz = vec2(v.y * cos(tilt) + v.z * sin(tilt), -v.y * sin(tilt) + v.z * cos(tilt)); return v; }
// How much of a ray goes through a soft rectangle.
vec3 onPlane(vec3 p, vec3 d, vec3 at, vec3 n) { float k = dot(d, n), t = dot(at - p, n) / (abs(k) < 1e-4 ? -1e-4 : k); return vec3(p + d * t - at) * step(0.0, t) + vec3(1e5) * step(t, 0.0); }
float soft2(vec2 u, vec2 h, float s) { vec2 c = clamp(0.5 - (abs(u) - h) / (2.0 * s), 0.0, 1.0); c = c * c * (3.0 - 2.0 * c); return c.x * c.y; }
// The window: three panes wide and six high, with a sky that is white at its top and old glass.
vec3 windowSeen(vec3 p, vec3 d, float rough) {
    if (d.y < 0.02) return vec3(0.0);
    vec3 q = onPlane(p, d, WIN, vec3(0.0, -1.0, 0.0));
    float far = length(q + WIN - p), s = 1.0 + rough * rough * far * 1.5;
    vec2 u = q.xz;
    float w = soft2(u, WINHALF, s) * min(1.0, WINHALF.x / s);
    if (w < 0.001) return vec3(0.0);
    float bar = smoothstep(0.35, 0.02, rough), bs = 0.6 + rough * rough * far;
    vec2 g = abs(fract(vec2(u.x / 24.0 + 0.5, u.y / 28.0)) - 0.5) * vec2(24.0, 28.0);
    vec2 m = smoothstep(vec2(bs + 1.9), vec2(1.9 - min(bs, 1.5)), vec2(12.0, 14.0) - g);
    w *= 1.0 - bar * max(m.x, m.y * 0.85) * min(1.0, 3.0 / bs);
    float old = 0.86 + 0.28 * smoothstep(-1.0, 0.8, u.y / WINHALF.y) ;
    return DAY * day * w * old;
}
vec3 mouthSeen(vec3 p, vec3 d, float rough) {
    vec3 n = normalize(vec3(-0.42, -0.90, 0.08)), x = normalize(cross(UP, n)), q = onPlane(p, d, MOUTH, n);
    float far = length(q + MOUTH - p), s = 1.5 + rough * rough * far * 1.6;
    vec2 u = vec2(dot(q, x), q.z);
    float w = soft2(u, vec2(23.0, 13.0), s) * min(1.0, 13.0 / s);
    // An arch, and the coals: white and yellow deep in, red at the sides.
    if (w < 0.002) return vec3(0.0);
    if (rough < 0.3) {
        w *= smoothstep(1.06, 0.94, length(vec2(u.x / 23.0, max(u.y - 1.0, 0.0) / 12.0)));
        // Coals lie at the bottom, and the roof of the arch is red. Flames go up between them.
        vec4 cell = V(vec3(u.x * 0.055, u.y * 0.085, 0.3 + 0.02 * time));
        float bed = smoothstep(2.5 + 2.0 * cell.g, -3.0, u.y + 1.5), coal = (0.30 + 0.75 * smoothstep(-0.25, 0.45, cell.g + 0.5 * cell.r)) * (0.8 + 0.4 * sin(time * 1.7 + cell.a * 9.0)), tongue = smoothstep(0.0, 0.5, V(vec3(u.x * 0.04, u.y * 0.025 - time * 0.4, 0.6)).r * 1.2 + 0.28 - 0.022 * (u.y + 6.0));
        float deep = exp(-dot(u - vec2(-1.0, -3.0), u - vec2(-1.0, -3.0)) / 150.0);
        vec3 hot_ = vec3(1.0, 0.16, 0.022) * 0.22 + vec3(1.0, 0.34, 0.055) * 0.9 * deep + vec3(1.0, 0.50, 0.13) * 1.15 * coal * bed + vec3(1.0, 0.46, 0.11) * 0.8 * tongue * (0.4 + deep);
        return hot_ * w * fire;
    }
    return FIRE * 0.26 * w * fire;
}
vec3 lampSeen(vec3 p, vec3 d, float rough) {
    vec3 q = onPlane(p, d, lampAt, vec3(0.0, 0.0, -1.0));
    float s = 0.6 + rough * rough * length(q + lampAt - p) * 1.5, r = length(q.xy);
    return BULB * bulb * smoothstep(9.0 + s, 9.0 - s, r) * min(1.0, 9.0 / s) * step(0.0, d.z);
}
// The walls that are behind the eye, and all that is not a light.
vec3 walls(vec3 d) { return DAY * day * mix(vec3(0.0035), vec3(0.030), smoothstep(-0.12, 0.45, d.z)) * (0.60 - 0.40 * d.x) + DAY * day * back_ * smoothstep(-0.15, -0.85, d.y) * smoothstep(-0.5, 0.15, d.z) * (0.75 - 0.35 * d.x + 0.5 * smoothstep(0.3, -0.5, d.x)) + FIRE * fire * 0.010 * max(d.x * 0.7 + 0.2, 0.0) * smoothstep(0.9, -0.3, d.z); }
// The soft front light: a tall white wall at the left of the eye gives back the window.
vec3 cardSeen(vec3 p, vec3 d, float rough) {
    vec3 n = normalize(vec3(0.75, 0.62, -0.1)), x = normalize(cross(UP, n)), q = onPlane(p, d, vec3(-120.0, -70.0, 46.0), n);
    float far = length(q + vec3(-120.0, -70.0, 46.0) - p), s = 16.0 + rough * rough * far * 1.5;
    return DAY * card * soft2(vec2(dot(q, x), q.z), vec2(48.0, 52.0), s) * min(1.0, 48.0 / s);
}
vec3 room(vec3 p, vec3 d, float rough) { p = outP(p); d = out_(d); return walls(d) + windowSeen(p, d, rough) + mouthSeen(p, d, rough) + lampSeen(p, d, rough) + cardSeen(p, d, rough); }
// What falls on a surface that looks to n.
float wrap(vec3 n, vec3 l, float w) { return max((dot(n, l) + w) / (1.0 + w), 0.0); }
vec3 toWin(vec3 p) { return in_(normalize(WIN + vec3(0.0, 0.0, 20.0) - outP(p))); }
vec3 toFire(vec3 p) { return in_(normalize(MOUTH - outP(p))); }
vec3 toCard(vec3 p) { return in_(normalize(vec3(-120.0, -70.0, 46.0) - outP(p))); }
`

/** Materials. Each gives a Stuff: a color, how rough, how much of a metal, the way that it looks, and its own light. */
export const STUFF = `
float BRUSH = 1.0;
struct Stuff { vec3 color; float rough; float metal; vec3 n; vec3 glow; };
float fineAt(float t, float size) { return 1.0 - smoothstep(size * 0.35, size * 1.2, footprint(t)); }
// Type metal. q: a place on it. worn: 1 where hands and paper polish it. ink: 1 where ink stayed. along: the way of the scratches.
Stuff lead(vec3 q, vec3 n, float t, float worn, float ink, vec3 along, float seed) {
    float f1 = fineAt(t, 0.045), f2 = fineAt(t, 0.012), f3 = fineAt(t, 0.2);
    vec3 w = q + seed * 3.7, a = along * dot(w, along), c = w - a;
    vec4 big = V(w * 0.21), mid = V(w * 1.45), thin = V(a * 0.05 + c * 2.1), gou = V(a * 0.022 + c * 0.55 + 13.0);
    float cloud = big.r * 1.25, grain = mid.a, s1 = thin.g * BRUSH, s2 = thin.a * BRUSH, deep = smoothstep(0.20, 0.45, thin.r) * BRUSH, gouge = smoothstep(0.38, 0.62, gou.g) * BRUSH;
    float pit = smoothstep(0.75, 0.95, V(w * 0.8).b) * step(0.18, big.g) * f3;
    vec3 side = normalize(cross(along, n) + 1e-4);
    n = normalize(n + vec3(mid.g, mid.a, big.a) * 0.13 * f1 * (1.0 - 0.75 * worn) + side * (0.09 * s1 * f1 + 0.07 * s2 * f2 + 0.07 * deep * f1 + 0.05 * gouge * f3) + (vec3(big.g, big.a, big.r)) * 0.030);
    // Near the eye: the grains of the cast, and dust in them.
    float f4 = fineAt(t, 0.005); vec4 micro = f4 > 0.01 ? V(w * 7.3) : vec4(0.0); n = normalize(n + (vec3(micro.g, micro.a, micro.r) * 0.16 + vec3(micro.a, micro.r, micro.g) * 0.06) * f4 * (1.0 - 0.6 * worn));
    Stuff m;
    // The oxide is dull. Where it is worn the metal under it is bright.
    vec3 oxide = mix(vec3(0.130, 0.133, 0.138), vec3(0.370, 0.368, 0.362), smoothstep(-0.35, 0.4, cloud + 0.25 * grain * f1)) * (1.0 + 0.14 * s1 * f1);
    m.color = mix(oxide, vec3(0.74, 0.725, 0.70), clamp(worn + (0.28 * max(s2, 0.0) * f2 + 0.14 * gouge * f3) * (1.0 - worn), 0.0, 1.0));
    m.color *= 1.0 + 0.35 * micro.r * f4;
    m.rough = clamp(mix(0.38 + 0.24 * cloud + 0.12 * f4 + 0.10 * big.g, 0.24 + 0.07 * s1, worn), 0.14, 0.85);
    m.metal = mix(0.80, 1.0, worn);
    // Ink in the pits and where no rag goes.
    float black = clamp(max(pit * 0.85, ink), 0.0, 1.0);
    m.color = mix(m.color, vec3(0.013, 0.0125, 0.012), black); m.metal *= 1.0 - 0.8 * black; m.rough = mix(m.rough, 0.36, black);
    m.n = n; m.glow = vec3(0.0);
    return m;
}
Stuff oak(vec3 q, vec3 n, float t, float seed) {
    // Planks along x, with rings, pores, cuts and old ink.
    float plank = floor(q.y / 11.0), y = q.y + 31.0 * hash(plank + seed), f1 = fineAt(t, 0.06), f0 = fineAt(t, 0.5);
    vec4 lo = V(vec3(q.x * 0.012, y * 0.05, plank * 0.37)), hi = V(vec3(q.x * 0.07, y * 0.95, 0.3));
    float ring = y * 0.9 + lo.g * 3.4 + lo.r * 1.2, rings = 0.5 + 0.5 * sin(ring * 6.2832), fine = hi.r * 1.2, pore = smoothstep(0.30, 0.62, V(vec3(q.x * 0.10, y * 1.9, 0.7)).a) * (0.35 + 0.65 * rings);
    vec3 c = mix(vec3(0.072, 0.040, 0.020), vec3(0.215, 0.128, 0.066), smoothstep(-0.2, 1.1, rings * 0.55 + fine * 0.9 + 0.35)) + vec3(0.03, 0.02, 0.01) * smoothstep(0.35, 0.65, hi.g) * f0;
    c *= 1.0 - 0.62 * pore * f1;
    vec4 st = V(vec3(q.xy * 0.022, seed * 0.31));
    float black = 0.86 * smoothstep(0.10, 0.34, st.r) * (0.6 + 0.5 * fine), gap = smoothstep(5.36, 5.46, abs(fract(q.y / 11.0) - 0.5) * 11.0);
    Stuff m;
    m.color = mix(c, vec3(0.010, 0.0095, 0.009), black) * (1.0 - 0.9 * gap);
    m.rough = clamp(0.46 + 0.2 * pore - 0.14 * black + 0.12 * fine, 0.2, 0.9); m.metal = 0.0;
    m.n = normalize(n + vec3(0.0, 0.30 * fine * f1 + 0.5 * gap * sign(fract(q.y / 11.0) - 0.5), 0.0) + vec3(0.02 * st.g, 0.03 * st.a, 0.0));
    m.glow = vec3(0.0);
    return m;
}
// The steel of the imposing stone: ground along x, wiped with oil, scratched by chases for a hundred years.
Stuff steel(vec3 q, vec3 n, float t) {
    float f1 = fineAt(t, 0.05), f0 = fineAt(t, 0.6);
    vec4 lo = V(vec3(q.x * 0.022, q.y * 0.05, 0.1)), gr = V(vec3(q.x * 0.03, q.y * 2.2, q.z * 2.2));
    float wipe = lo.r * 1.2, rust = smoothstep(0.16, 0.42, V(vec3(q.xy * 0.04, 0.6)).r), scratch = smoothstep(0.50, 0.66, V(vec3(turn(q.xy, 0.7) * vec2(0.012, 0.42), 0.4)).g) + smoothstep(0.50, 0.66, V(vec3(turn(q.xy, 2.1) * vec2(0.012, 0.42), 0.8)).g);
    Stuff m;
    m.color = mix(vec3(0.185, 0.182, 0.176), vec3(0.085, 0.060, 0.042), rust * 0.75) * (1.0 + 0.35 * wipe) * (1.0 + 0.4 * scratch * f0);
    m.rough = clamp(0.30 + 0.10 * wipe + 0.35 * rust + 0.05 * gr.g * f1, 0.12, 0.9); m.metal = 0.92 - 0.6 * rust;
    m.n = normalize(n + vec3(0.0, 0.035 * gr.g * f1, 0.0) + 0.012 * vec3(lo.g, lo.a, 0.0));
    m.glow = vec3(0.0);
    return m;
}
Stuff brass(vec3 q, vec3 n, float t, float worn) {
    vec4 lo = V(q * 0.2), gr = V(vec3(q.x * 0.045, q.yz * 2.5)); float f1 = fineAt(t, 0.05), tarnish = smoothstep(-0.25, 0.35, lo.r * 1.2 - 0.5 * worn), s = gr.g;
    Stuff m;
    m.color = mix(vec3(0.93, 0.61, 0.22), vec3(0.30, 0.165, 0.060), tarnish * 0.8) * (1.0 + 0.2 * s * f1);
    m.rough = clamp(0.20 + 0.26 * tarnish + 0.05 * s, 0.12, 0.8); m.metal = 1.0;
    m.n = normalize(n + vec3(0.0, 0.06, 0.06) * s * f1 + 0.02 * vec3(lo.g, lo.a, lo.r)); m.glow = vec3(0.0);
    return m;
}
// Paper, made of rags: fibers, specks, a tooth that the light rakes.
Stuff paper(vec3 q, vec3 n, float t) {
    float f1 = fineAt(t, 0.03), f0 = fineAt(t, 0.25);
    vec4 r = rag(q.xy * 0.145), lo = V(vec3(q.xy * 0.13, 0.2));
    Stuff m;
    m.color = vec3(0.80, 0.70, 0.52) * (1.0 + 0.10 * lo.r + 0.07 * r.x * f0 - 0.11 * r.y * f0) * (1.0 - 0.5 * smoothstep(0.84, 0.96, V(vec3(q.xy * 0.33, 0.9)).b) * step(0.1, lo.g) * f0);
    m.rough = 0.86; m.metal = 0.0; m.glow = vec3(0.0);
    m.n = normalize(n - vec3(r.zw, 0.0) * 0.28 * f1 + 0.06 * vec3(lo.g, lo.a, 0.0));
    return m;
}
Stuff iron(vec3 q, vec3 n, float t) {
    vec4 lo = V(q * 0.75), hi = V(q * 2.1);
    Stuff m; m.color = mix(vec3(0.030, 0.028, 0.027), vec3(0.11, 0.085, 0.066), smoothstep(-0.2, 0.45, lo.r)); m.rough = clamp(0.52 + 0.2 * lo.r, 0.3, 0.9); m.metal = 0.75;
    m.n = normalize(n + 0.18 * fineAt(t, 0.06) * vec3(hi.g, hi.a, hi.r) + 0.10 * vec3(lo.g, lo.a, lo.r)); m.glow = vec3(0.0);
    return m;
}
vec3 bump(vec3 n, vec3 p, float k) { vec4 v = V(p * 0.125); return normalize(n + k * vec3(v.g, v.a, v.r)); }
vec3 glowOf(float T) { return T < 0.02 ? vec3(0.0) : heat(820.0 + 1150.0 * T) * (0.015 + 4.2 * T * T * T) * smoothstep(0.02, 0.2, T); }
`

/** Light on stuff: the window, the fire and the card with their shadows, what is near in the mirror, and the room. */
export const LIGHT = `
vec3 extra(vec3 p, vec3 n);
float block(vec3 p);
vec3 plain(vec3 p, vec3 n, float id);
vec3 falling(vec3 p, vec3 n, float sw, float sf, float open) {
    vec3 e = DAY * day * 0.52 * wrap(n, toWin(p), 0.10) * sw;
    e += FIRE * fire * 0.15 * wrap(n, toFire(p), 0.18) * sf;
    e += DAY * card * 0.42 * wrap(n, toCard(p), 0.35) * open;
    vec3 l = in_(lampAt) + ride - p; float l2 = dot(l, l);
    e += BULB * bulb * 0.9 * wrap(n, l / sqrt(l2), 0.1) * 900.0 / (300.0 + l2) * open;
    return e + (walls(out_(n)) * 1.3 + DAY * day * 0.016) * open;
}
// Shadows go through block, which is the map with less in it.
float dark(vec3 p, vec3 l, float far, float soft, int steps) {
    float s = 1.0, t = 0.04 + 0.06 * random(9);
    for (int i = 0; i < steps; i++) { float d = block(p + l * t); s = min(s, 0.5 + 0.5 * d / (soft * t)); if (s <= 0.0 || t > far) break; t += clamp(d * 0.9, 0.05 + 0.02 * t, 3.0); }
    s = clamp(s, 0.0, 1.0); return s * s * (3.0 - 2.0 * s);
}
// How open a place is, in three steps.
float openAt(vec3 p, vec3 n, float reach) { float d = 0.0, j = random(10) / 3.0; for (int i = 0; i < 3; i++) { float h = reach * (0.03 + float(i) / 3.0 + j); d += max(h - map(p + n * h).x, 0.0) * (i == 0 ? 1.0 : i == 1 ? 0.6 : 0.36) / reach; } return exp(-1.5 * d); }
vec3 lit(Stuff m, Hit hit, Ray ray, float reach) {
    vec3 p = hit.p, v = -ray.direction, n = m.n;
    if (dot(n, v) < 0.02) n = normalize(n + v * (0.02 - dot(n, v)));
    float open = openAt(p, hit.n, reach);
    float sw = dot(hit.n, toWin(p)) > -0.15 ? dark(p + hit.n * 0.02, toWin(p), 12.0, 0.16, 7) : 0.0;
    float sf = dot(hit.n, toFire(p)) > -0.15 ? dark(p + hit.n * 0.02, toFire(p), 12.0, 0.10, 5) : 0.0;
    vec3 e = falling(p, n, sw, sf, open) + extra(p, n);
    vec3 c = m.color * (1.0 - m.metal) * e;
    // The mirror: what is near, and then the room.
    vec3 r = reflect(-v, n), f0 = mix(vec3(0.045), m.color, m.metal), f = f0 + (max(vec3(1.0 - m.rough), f0) - f0) * pow(1.0 - max(dot(n, v), 0.0), 5.0);
    vec3 seen_ = room(p, r, m.rough); float hidden = 1.0, sharp = smoothstep(0.85, 0.6, m.rough), t = 0.03 + 0.04 * random(3);
    vec3 q = p; bool met = false;
    if (max(f.x, f.y) > 0.05 && sharp > 0.05) for (int i = 0; i < MIRROR; i++) { q = p + hit.n * 0.015 + r * t; float d = map(q).x; hidden = min(hidden, (4.0 + 14.0 * (1.0 - m.rough)) * d / t + 0.04); if (d < 0.006 + 0.004 * t) { met = true; break; } t += max(d, MIRROR > 14 ? 0.015 + 0.01 * t : 0.02 + 0.03 * t); if (t > 18.0) break; }
    vec3 near_ = vec3(0.0);
    if (met || hidden < 0.98) near_ = plain(q, -r, map(q).y);
    seen_ = mix(seen_ * open, mix(near_, seen_, met ? 0.0 : clamp(hidden, 0.0, 1.0)), sharp);
    c += f * seen_;
    // A rough metal also has a wide, soft light of its own.
    c += f0 * m.metal * e * mix(0.10, 0.30, m.rough);
    float L = luma(c), top = m.metal > 0.5 ? 0.62 : 1.1; if (L > top) c *= (top + (L - top) * 0.30) / L;
    return c + m.glow;
}
`

/** What is far: the back wall with its window, the pigeonholes, the furnace in its bricks, and the dark between them. */
export const FAR = `
vec3 farWall(Ray ray) {
    vec3 d = out_(ray.direction), o = outP(ray.origin);
    if (d.y < 0.02) return walls(d);
    vec3 c;
    float t = (206.0 - o.y) / d.y; vec3 q = o + d * t;
    // Plaster, darker to the corners, with the light of both fires on it.
    float stain = V(vec3(q.xz * 0.0075, 0.2)).r * 1.2;
    c = vec3(0.030, 0.027, 0.023) * (1.0 + 0.8 * stain) * (DAY * day * (0.40 * exp(-length(q.xz - WIN.xz) / 46.0) + 0.05 * exp(-length(q.xz - WIN.xz) / 170.0)) + FIRE * fire * 0.8 * exp(-length(q.xz - MOUTH.xz) / 60.0) + 0.02);
    // The case of pigeonholes.
    vec2 u = q.xz - vec2(-6.0, 62.0);
    if (abs(u.x) < 44.0 && abs(u.y) < 74.0) {
        vec2 cell = vec2(11.0, 8.2), id = floor(u / cell), k = (fract(u / cell) - 0.5) * cell; vec2 e = cell * 0.5 - abs(k);
        float edge = smoothstep(1.1, 0.5, min(e.x, e.y)), slip = step(0.60, hash(id)) * smoothstep(2.6, 2.2, abs(k.x + 3.0 * (hash(id + 3.0) - 0.5))) * smoothstep(0.3, 0.0, k.y + 1.2 - 2.0 * hash(id + 5.0));
        vec3 wood = vec3(0.085, 0.052, 0.030) * (0.7 + 0.5 * hash(id + 9.0));
        vec3 in_ = vec3(0.0020, 0.0016, 0.0013) + vec3(0.30, 0.265, 0.20) * slip * 0.22;
        c = mix(in_, wood, edge) * (DAY * day * 0.075 * smoothstep(40.0, -60.0, u.x) + FIRE * fire * 0.075 * smoothstep(-40.0, 60.0, u.x) * smoothstep(60.0, -70.0, u.y) + 0.012);
    }
    // The furnace: a block of old brick with an arch.
    vec2 b = q.xz - vec2(100.0, 40.0);
    if (abs(b.x) < 56.0 && b.y < 80.0) { vec2 k = vec2(b.x / 11.0, b.y / 4.4); k.x += 0.5 * mod(floor(k.y), 2.0); vec2 e = 0.5 - abs(fract(k) - 0.5); float joint = smoothstep(0.14, 0.04, min(e.x * 2.2, e.y)); c = mix(vec3(0.060, 0.030, 0.020), vec3(0.030, 0.026, 0.023), joint) * (0.6 + 0.7 * hash(floor(k))) * (FIRE * fire * 1.0 * exp(-length(q.xz - MOUTH.xz) / 17.0) + 0.018 * DAY * day); }
    // Outside of the wall: the frame of the window.
    vec2 w = abs(q.xz - WIN.xz) - WINHALF;
    if (max(w.x, w.y) < 9.0 && max(w.x, w.y) > 0.0) c = vec3(0.075, 0.066, 0.055) * day * DAY * (0.30 + 0.5 * smoothstep(9.0, 0.0, max(w.x, w.y)));
    c += windowSeen(o, d, 0.03) + mouthSeen(o, d, 0.05);
    // The floor, far below the bench.
    if (d.z < 0.0) { float tf = (-84.0 - o.z) / d.z; if (tf < t) { vec3 p = o + d * tf; float board = hash(floor(p.x / 14.0)); vec3 rr = vec3(d.x, d.y, -d.z); c = vec3(0.030, 0.021, 0.014) * (0.6 + 0.6 * board) * (DAY * day * 0.3 * exp(-length(p.xy - vec2(-100.0, 110.0)) / 70.0) + FIRE * fire * 0.8 * exp(-length(p.xy - vec2(96.0, 130.0)) / 46.0)) + 0.035 * (windowSeen(p, rr, 0.22) + mouthSeen(p, rr, 0.22)); } }
    return c;
}
// The air: dust in the light of the window, smoke at the furnace.
vec3 airOf(Ray ray, float t, float amount) {
    vec3 c = vec3(0.0), d = out_(ray.direction), o = outP(ray.origin);
    vec3 m = MOUTH - o; float a = dot(m, d), far2 = dot(m, m) - a * a, k = smoothstep(40.0, 150.0, t);
    c += FIRE * fire * (0.035 * exp(-far2 / 1000.0) + 0.003 * exp(-far2 / 9000.0)) * k * (0.75 + 0.7 * F(vec3(d.xz * 9.0 - vec2(time * 0.10, time * 0.22), time * 0.07)));
    m = WIN - vec3(0.0, 0.0, 30.0) - o; a = dot(m, d); far2 = dot(m, m) - a * a;
    c += DAY * day * (0.012 * exp(-far2 / 3500.0) + 0.0012 * exp(-far2 / 30000.0)) * k * (0.8 + 0.4 * F(vec3(d.xz * 5.0 + time * 0.03, time * 0.05)));
    return c * amount;
}
`

export interface Picture {
    camera: Cam
    /** GLSL: `vec2 map(vec3 p)`, `Stuff stuff(Hit hit, Ray ray)`, `vec3 plain(vec3 p, vec3 n, float id)`, `vec3 extra(vec3 p, vec3 n)`, and what they need. */
    glsl: string
    /** More of the picture: `c`, `ray`, `hit`. */
    after?: string
    uniforms?: Record<string, unknown>
    textures?: Record<string, unknown>
    points?: Parameters<typeof shader>[0]['points']
    day?: N; fire?: N; bulb?: N; card?: N; spin?: N; tilt?: N
    /** how bright the white wall behind the eye is, for metal that looks at the eye */
    back?: N
    /** the room goes with a camera that goes far along a bench */
    ride?: Vec3 | ((t: number) => Vec3)
    /** where the enamel lamp hangs, in the room */
    lampAt?: Vec3 | ((t: number) => Vec3)
    samples?: number; exposure?: N; far?: number; steps?: number; reach?: number; mirror?: number; flat?: boolean; air?: number; grain?: number
}
export function picture(name: string, o: Picture) {
    return shader({
        name, samples: o.samples ?? 16, shutter: 1 / 60, camera: o.camera,
        uniforms: { day: o.day ?? 5, fire: o.fire ?? ((t: number) => 5 * flicker(t)), bulb: o.bulb ?? 0, card: o.card ?? 0.5, spin: o.spin ?? 0, tilt: o.tilt ?? 0, ride: o.ride ?? [0, 0, 0], back_: o.back ?? 0.012, lampAt: o.lampAt ?? [-34, 26, 62], ...o.uniforms } as never,
        textures: { vol: NOISE, rag: RAG, ...o.textures } as never, points: o.points, exposure: o.exposure ?? 1, grain: o.grain ?? 0.07, vignette: 0.35, glare: 0.035,
        glsl: `${NOISE_GLSL}${ROOM}${STUFF}
        bool FIRST = true;
        const int MIRROR = ${o.mirror ?? 11};
        vec2 map(vec3 p);
        ${LIGHT}${FAR}
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        ${o.glsl}
        vec3 light(Ray ray) {
            Hit hit = march(ray, float(${(o.far ?? 120).toFixed(1)}), ${o.steps ?? 96});
            ${o.flat ? 'FIRST = false; { float tg = -ray.origin.z / ray.direction.z; if (tg > 0.0 && (!hit.found || tg < hit.t) && tg < 700.0) hit = Hit(true, tg, ray.origin + ray.direction * tg, vec3(0.0, 0.0, 1.0), 3.0); }' : ''}
            vec3 c = hit.found ? lit(stuff(hit, ray), hit, ray, float(${(o.reach ?? 0.8).toFixed(2)})) : farWall(ray);
            c += airOf(ray, hit.found ? hit.t : 400.0, float(${(o.air ?? 1).toFixed(2)}));
            ${o.after ?? ''}
            return c;
        }`,
    })
}

interface Sheet { w: number; h: number; reach: number; data: string; columns?: number; cw?: number; ch?: number; em?: number; at?: Record<string, number[][]> }
/**
 * A sheet of letters from data/atlas.py. `NAME_px(px)` is the distance to the edge at a place of the sheet, in texels, and less than 0
 * inside of a letter. `NAME_at(k, u)` is word k of a grid, where u is from the middle of the cell, y up, in cell heights.
 */
export function sheet(name: string, json: Sheet) {
    const bytes = Uint8Array.from(atob(json.data), (c) => c.charCodeAt(0)), array = Float32Array.from(bytes, (v) => -(v - 128) / 127 * json.reach), { columns = 1, cw = 1, ch = 1 } = json
    return {
        texture: numbers(array, { size: [json.w, json.h] }),
        glsl: `float ${name}_px(vec2 px) { return ${name}(px / vec2(${json.w}.0, ${json.h}.0)); }
        float ${name}_at(float k, vec2 u) { vec2 c = vec2(mod(k, ${columns}.0), floor(k / ${columns}.0)), q = u * vec2(1.0, -1.0) * ${ch}.0; vec2 half_ = vec2(${(cw / 2).toFixed(1)}, ${(ch / 2).toFixed(1)}) - 1.0;
            vec2 over = max(abs(q) - half_, 0.0); return (${name}_px((c + 0.5) * vec2(${cw}.0, ${ch}.0) + clamp(q, -half_, half_)) + over.x + over.y) / ${ch}.0; }`,
    }
}
/** The article in Shan: the piece `a` (its middle, its base line, half its width), where u is from the middle of the piece, y up, in ems. What is not of the piece is cut away. */
export function shanSheet(json: Sheet) {
    const base = sheet('shn', json), em = json.em!
    return { texture: base.texture, em, at: (which: string) => json.at![which]!, glsl: `${base.glsl}
        float shn_piece(vec3 a, vec2 u) { vec2 q = u * ${em.toFixed(3)}; return max(shn_px(a.xy + vec2(clamp(q.x, -a.z, a.z), -q.y - ${(em * 0.17).toFixed(2)})), abs(q.x) - a.z) / ${em.toFixed(3)}; }` }
}
