// The sea from under it: a moving ceiling of silver, one window of sky, and posts that come down through it and end.
import { numbers } from 'vizmatic/stage'
import { POST } from './board'
import { OCEAN, type Sea } from './ocean'
import { pose } from './pose'
import { SKY } from './sky'

/** Boards that hang in the water over the eye: where each one is, and which way it looks. */
export type Hung = readonly (readonly [x: number, y: number, turn: number])[]
/** Four numbers for each side of each board. */
export const hung = (of: Sea, boards: Hung, from: number) => (t: number) => {
    const a = new Float32Array(boards.length * 16)
    boards.forEach(([x, y, turn], i) => { const p = pose(of, x, y, t + from, turn, 1.15); a.set([...p.at, 0, p.sides[0]!, p.sides[1]!, p.sides[2]!, 0, p.sides[3]!, p.sides[4]!, p.sides[5]!, 0, p.sides[6]!, p.sides[7]!, p.sides[8]!, 0], i * 16) })
    return numbers(a, { channels: 4 })
}

export const UNDER = `const float CLEAR = 0.0;
${OCEAN} ${SKY} ${POST}
// What water takes of light on each meter, for a look and for the day that comes down.
const vec3 C = vec3(0.128, 0.080, 0.085), K = vec3(0.170, 0.074, 0.084), WATERS = vec3(0.0028, 0.0062, 0.0068);
const vec3 SUNDOWN = vec3(0.2000, 0.6140, 0.7636);
float falls(vec3 d) { return exp(3.4 * (d.z - 0.62)); }
// Light that the water gives along a ray, from a depth, over a way.
vec3 gives(float depth, vec3 d, float way) {
    vec3 k = max(C - K * d.z, vec3(0.02));
    float sun = max(dot(d, SUNDOWN), 0.0);
    return WATERS * DAYLIGHT * exp(-K * depth) * (1.0 - exp(-k * min(way, 200.0))) / k * (falls(d) + 0.55 * pow(sun, 7.0));
}
vec3 windowSky(vec3 d) {
    vec2 q = d.xy / (d.z + 0.12);
    float roll = fbm(q * 1.3 + vec2(time * 0.02, 2.0), 5), gap = smoothstep(-0.12, 0.30, roll);
    vec3 c = mix(vec3(0.34, 0.39, 0.42), vec3(1.25, 1.28, 1.24), gap) * (0.55 + 0.6 * d.z);
    float s = max(dot(d, SUNDOWN), 0.0);
    return (c * vec3(1.10, 1.0, 0.97) + vec3(3.4, 3.2, 2.7) * pow(s, 220.0) + vec3(0.9, 0.85, 0.72) * pow(s, 14.0)) * DAYLIGHT;
}
const float UNDERFOOT = 0.95;
// Posts. u.x is from the axis, u.y around it, u.z how high over its end.
struct Post { float t; vec3 p, n; vec3 q; float seed; };
bool cylinder(Ray ray, vec3 a, vec3 ax, float len, float r, out float t0, out float t1) {
    vec3 oc = ray.origin - a;
    float card = dot(ax, ray.direction), caoc = dot(ax, oc), A = 1.0 - card * card, B = dot(oc, ray.direction) - caoc * card, D = dot(oc, oc) - caoc * caoc - r * r, h = B * B - A * D;
    if (h < 0.0) return false;
    h = sqrt(h);
    t0 = (-B - h) / A; t1 = (-B + h) / A;
    // Cut by the planes of its two ends.
    float za = caoc + t0 * card, zb = caoc + t1 * card;
    if (abs(card) > 1e-4) { float ta = -caoc / card, tb = (len - caoc) / card; t0 = max(t0, min(ta, tb)); t1 = min(t1, max(ta, tb)); }
    return t1 > max(t0, 0.0);
}
// Weed hangs from the post and moves with the swell.
float weedOf(vec3 q, float seed) {
    float d = 1.0;
    for (int j = 0; j < 9; j++) {
        float f = float(j) + seed * 7.0, a = f * 2.4, h = -BD + 0.16 + 1.5 * hash(f + 0.3) * hash(f + 0.7), len = 0.22 + 0.75 * hash(f) * hash(f + 0.9);
        vec3 o = q - vec3(cos(a) * BR * 1.10, sin(a) * BR * 1.10, h);
        float u = clamp(-o.z / len, 0.0, 1.0);
        o.xy -= u * u * vec2(0.10 * sin(time * 0.8 + f) + 0.04, 0.09 * cos(time * 0.65 + f * 1.7)) * (0.3 + len);
        o.xy += 0.012 * vec2(sin(o.z * 31.0 + f), cos(o.z * 27.0 + f)) * u;
        vec2 w = turn(o.xy, a + 3.0 * u);
        float wide = 0.013 * (1.0 - 0.7 * u) + 0.004 * sin(o.z * 90.0 + f);
        d = min(d, max(max(abs(w.x) - wide, abs(w.y) - 0.004), abs(o.z + 0.5 * len) - 0.5 * len));
    }
    return d;
}
float postShape(vec3 q, float seed) {
    // Below the water, shells and weed make it thick. The sawn end stays clean.
    float grown = smoothstep(-BD + 0.02, -BD + 0.20, q.z) * smoothstep(0.1, -0.5, q.z);
    float lump = (seed < 1.0 ? 0.040 : 0.026) * smoothstep(-0.2, 0.5, noise(vec3(q.xy * 6.0, q.z * 3.4 + seed))) + 0.012 * noise(vec3(q.xy * 22.0, q.z * 17.0 + seed));
    return min((postOf(q, seed) - grown * lump) * 0.75, weedOf(q, seed) * 0.6);
}
Post toPosts(Ray ray, float far, bool fine) {
    Post best = Post(far, vec3(0.0), vec3(0.0), vec3(0.0), -1.0);
    for (int i = 0; i < HUNGN; i++) {
        vec3 at = HANG(i * 4).xyz, w = at - ray.origin;
        // A quick look: how near does the ray come to the board?
        float s = dot(w, ray.direction);
        vec3 near_ = w - ray.direction * s;
        if (s < -3.0 || s > far + 3.0 || dot(near_, near_) > 9.0) continue;
        vec3 X = HANG(i * 4 + 1).xyz, Y = HANG(i * 4 + 2).xyz, Z = HANG(i * 4 + 3).xyz;
        for (int k = 0; k < 2; k++) {
            float side = k == 0 ? -1.0 : 1.0, t0, t1, seed = float(i) * 1.37 + float(k) * 0.61;
            vec3 foot = at + X * side * BP + Y * (0.02 + BR) - Z * (BD + UNDERFOOT);
            if (!cylinder(ray, foot, Z, BD + 1.2 + UNDERFOOT, fine ? 0.40 : BR, t0, t1)) continue;
            float t = max(t0, 0.02);
            if (t > best.t) continue;
            if (!fine) { vec3 p = ray.origin + ray.direction * t, r = p - foot; if (dot(r, Z) < UNDERFOOT + 0.01) continue; best = Post(t, p, normalize(r - Z * dot(r, Z)), vec3(0.1, 0.0, dot(r, Z) - BD - UNDERFOOT), seed); continue; }
            for (int j = 0; j < 50; j++) {
                vec3 r = ray.origin + ray.direction * t - foot, q = vec3(dot(r, X), dot(r, Y), dot(r, Z) - BD - UNDERFOOT);
                float d = postShape(q, seed);
                if (d < 0.0015 + footprint(t) * 0.3) {
                    if (t < best.t) {
                        vec2 e = vec2(1.0, -1.0) * max(0.0016, footprint(t) * 0.6);
                        vec3 n = normalize(e.xyy * postShape(q + e.xyy, seed) + e.yyx * postShape(q + e.yyx, seed) + e.yxy * postShape(q + e.yxy, seed) + e.xxx * postShape(q + e.xxx, seed));
                        best = Post(t, ray.origin + ray.direction * t, X * n.x + Y * n.y + Z * n.z, q, seed);
                    }
                    break;
                }
                t += d;
                if (t > t1 || t > best.t) break;
            }
        }
    }
    return best;
}
// The boards over the water, as the window of the sky shows them: their planks, and their posts.
float boardsOver(Ray ray, out vec3 color) {
    float best = 60.0;
    color = vec3(0.0);
    for (int i = 0; i < HUNGN; i++) {
        vec3 at = HANG(i * 4).xyz, w = at - ray.origin, near_ = w - ray.direction * dot(w, ray.direction);
        if (dot(near_, near_) > 7.0) continue;
        vec3 X = HANG(i * 4 + 1).xyz, Y = HANG(i * 4 + 2).xyz, Z = HANG(i * 4 + 3).xyz;
        vec3 o = -vec3(dot(w, X), dot(w, Y), dot(w, Z)), d = vec3(dot(ray.direction, X), dot(ray.direction, Y), dot(ray.direction, Z)), e = vec3(BW, 0.022, BH);
        vec3 a = (-e - o + vec3(0.0, 0.0, BZ)) / d, b = (e - o + vec3(0.0, 0.0, BZ)) / d, m = min(a, b), M = max(a, b);
        float t = max(max(m.x, m.y), max(m.z, 0.0)), t0, t1;
        if (t < min(min(M.x, M.y), M.z) && t < best) { best = t; vec3 q = o + d * t - vec3(0.0, 0.0, BZ); color = vec3(0.17, 0.175, 0.165) * (d.y > 0.0 ? 1.0 : 0.55) * (0.75 + 0.5 * fbm(vec3(q.x * 2.0, q.z * 18.0, float(i)), 3)) * (abs(fract((q.z + BH) / 0.22 + 0.5) - 0.5) < 0.04 ? 0.4 : 1.0); }
        for (int k = 0; k < 2; k++) {
            vec3 foot = at + X * (k == 0 ? -BP : BP) + Y * (0.02 + BR) - Z * 0.5;
            if (cylinder(ray, foot, Z, 0.5 + BZ + BH + 0.14, BR, t0, t1) && max(t0, 0.0) < best) { best = max(t0, 0.0); color = vec3(0.030, 0.030, 0.028); }
        }
    }
    return best;
}
// The day at a place under the water, on a side of a thing.
vec3 dayAt(float depth, vec3 n) { return WATERS * DAYLIGHT * 52.0 * exp(-K * depth) * (0.05 + 0.95 * pow(max(0.5 + 0.5 * n.z, 0.0), 2.0)); }
vec3 postLight(Post h, Ray ray) {
    vec3 q = h.q;
    float r = length(q.xy), at = atan(q.y, q.x), grain = fbm(vec3(q.xy * 26.0, q.z * 1.6 + h.seed), 4), end = smoothstep(0.016, 0.006, abs(q.z + BD - 0.002)) * step(r, BR * 1.05);
    vec3 c = vec3(0.030, 0.028, 0.026) * (1.0 + grain);
    // The posts that are near have had the sea on them longest, and they carry it.
    float old = h.seed < 1.0 ? 1.0 : 0.55;
    float grown = smoothstep(-0.16, 0.12, fbm(vec3(q.xy * 8.0, q.z * 1.3 + h.seed * 3.0), 4) + 0.04 + 0.16 * old);
    vec3 cell = voronoi(vec3(q.xy * 30.0, q.z * 28.0 + h.seed));
    float shell = smoothstep(0.46, 0.26, cell.x) * step(0.30, cell.z) * smoothstep(-0.08, 0.16, fbm(vec3(q.xy * 5.0, q.z * 1.6 - h.seed), 3));
    c = mix(c, vec3(0.040, 0.052, 0.018) * (0.6 + 0.7 * noise(vec3(q.xy * 50.0, q.z * 9.0))), grown * 0.92 * (0.75 + 0.4 * old));
    c = mix(c, vec3(0.80, 0.77, 0.68) * (0.6 + 0.5 * cell.z), clamp(shell * (0.8 + 0.8 * old), 0.0, 1.0));
    if (r > BR * 1.30 || q.z < -BD - 0.01) c = vec3(0.045, 0.046, 0.012);
    // Where the saw went through, the wood is pale, and it has rings.
    vec3 sawn = mix(vec3(0.34, 0.27, 0.19), vec3(0.56, 0.48, 0.36), 0.5 + 0.5 * sin(r * 520.0 + 3.0 * noise(q.xy * 30.0))) * (0.75 + 0.4 * noise(q.xy * 60.0));
    sawn *= 1.0 - 0.6 * smoothstep(0.010, 0.0, abs(noise(vec2(at * 1.6, h.seed))) * r * 2.0);
    c = mix(c, sawn, end);
    // The sawn end looks down, and what light it has is from the side and from all the water.
    float depth = max(0.0, 0.2 - h.p.z);
    vec3 day = dayAt(depth, h.n) + end * vec3(1.30, 1.0, 0.80) * WATERS * DAYLIGHT * 92.0 * exp(-K * depth);
    float rim = pow(1.0 - max(dot(h.n, -ray.direction), 0.0), 3.0);
    return c * day + WATERS * DAYLIGHT * exp(-K * depth) * rim * 1.2;
}
vec3 under(Ray ray, out float seenAt) {
    float depth = -ray.origin.z, t = toSea(ray, 70.0, -1.0), far = t < 0.0 ? 70.0 : t;
    Post h = toPosts(ray, far, true);
    vec3 c = vec3(0.0);
    float way = far;
    seenAt = far;
    if (h.seed >= 0.0) { c = postLight(h, ray); way = h.t; seenAt = h.t; }
    else if (t > 0.0) {
        vec3 p = ray.origin + ray.direction * t;
        float lost, wide = footprint(t) / max(ray.direction.z, 0.12);
        vec2 sl = seaSlope(p.xy, wide, lost) * CALM;
        lost *= CALM * CALM;
        float sg = sqrt(lost + 0.0004), a = 6.2832 * random(6), g = sg * sqrt(-log(max(random(7), 1e-4)));
        vec3 n = normalize(vec3(-sl - g * vec2(cos(a), sin(a)), 1.0)), d = ray.direction;
        if (dot(n, d) < 0.02) n = normalize(n + d * (0.04 - dot(n, d)));
        vec3 out_ = refract(d, -n, 1.333);
        float ci = dot(d, n), f = 1.0;
        vec3 r = reflect(d, -n);
        r.z = min(r.z, -0.02);
        if (dot(out_, out_) > 0.1) { float co = max(dot(out_, n), 0.0), rs = (1.333 * ci - co) / (1.333 * ci + co), rp = (ci - 1.333 * co) / (ci + 1.333 * co); f = 0.5 * (rs * rs + rp * rp); }
        vec3 back = gives(0.4, r, 200.0);
        if (f > 0.2) { Post m = toPosts(Ray(p - n * 0.02, r), 12.0, false); if (m.seed >= 0.0) { vec3 dark = vec3(0.02) * dayAt(max(-m.p.z, 0.0), m.n); back = dark * exp(-C * m.t) + gives(0.4, r, m.t); } }
        c = back * f;
        if (f < 0.99) {
            vec3 up = normalize(vec3(out_.xy, max(out_.z, 0.02))), day = windowSky(up) * 1.75, wood;
            float o = boardsOver(Ray(p, up), wood);
            if (o < 60.0) day = wood * DAYLIGHT * 1.1;
            c += (1.0 - f) * day;
        }
        // Foam on the other side is a lamp: it takes the light of the sky and gives it to all sides.
        float foam = smoothstep(0.25, 0.9, tile0(p.xy).w * (0.4 + 0.8 * lace(p.xy / 5.3).x) + tile1(p.xy).w * 0.2);
        c = mix(c, vec3(0.50, 0.66, 0.64) * DAYLIGHT * (0.35 + 0.4 * lace(p.xy / 1.9).y), foam * 0.55 * smoothstep(26.0, 9.0, t));
    }
    vec3 sum = c * exp(-C * way) + gives(depth, ray.direction, way);
    // Shafts: where the waves gather the sun. And bubbles that a break pushed down.
    vec3 L = SUNDOWN, beams = vec3(0.0);
    float ds = min(way, 24.0) / 12.0, ph = 0.10 + 0.90 * pow(max(dot(ray.direction, L), 0.0), 3.0);
    for (int i = 0; i < 12; i++) {
        float s = (float(i) + random(12)) * ds;
        vec3 p = ray.origin + ray.direction * s;
        float deep = -p.z;
        if (deep < 0.0) break;
        vec2 u = p.xy + L.xy / L.z * deep;
        float b = tile1(u * 0.9).x * 6.0 + 1.2 * noise(u * 1.5 + vec2(0.0, time * 0.06)) + 0.5 * noise(u * 3.7), gap = (0.25 + 0.75 * smoothstep(-0.10, 0.45, noise(u * 0.16 + vec2(time * 0.03, 5.0)))) * smoothstep(0.3, 6.5, deep);
        beams += exp(-C * s) * exp(-K * deep / L.z) * (pow(smoothstep(-0.2, 1.7, b), 1.7) * gap * ph * 1.6) * ds;
    }
    return sum + beams * vec3(0.030, 0.056, 0.054) * DAYLIGHT;
}
`
