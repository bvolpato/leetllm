// The roof of the tower: a field of 50,257 plates, one for each token that the model can write. The vector of Robin is compared with a
// list for each, and the shares come out of the plates as bars.
import { cameraPath, letters, numbers, shader, type CameraPose, type Node } from 'vizmatic/stage'
import { CHANCE, COMPARE, IDS, NEARBY, PRODUCTS, scoreOf, SENTENCE, TOP, vector } from './data'
import { dust, gather, sparks, type Spark } from './fx'
import { cap, GOLD, go, lerp, span, type Over } from './kit'
import { cue } from './times'
import { SKY, type Hour } from './world'

const KINDS = { block: 0, list: 1, bar: 2, dark: 3, line: 4, drop: 5 } as const, MOST = 48, SIDE = 0.2
/** A thing on the roof: its middle, its half size, which name or list it has, how strong its light is, and how far a comparison has come. */
interface Thing { kind: keyof typeof KINDS; at: [number, number, number]; half: [number, number, number]; of?: number; power?: number; u?: number; /** A white frame around a list. */ frame?: number }
interface Field { name: string; camera: (t: number) => CameraPose; hour: (t: number) => Hour; things: (t: number) => Thing[]; /** The line of light over the rows (y, amount), the lit plate of the nine, threads between a vector and a list (x, from, to, amount), a ring around a plate (x, y, amount), how much the plates show their shares. */ scan: (t: number) => [number, number]; hot?: (t: number) => number; near?: (t: number) => number; threads?: (t: number) => [number, number, number, number]; ring?: (t: number) => [number, number, number]; shares?: (t: number) => number; sunlight?: (t: number) => number; opens?: (t: number) => number; /** How far the drops of the scores are written over the rows (y), and how bright they are. */ written?: (t: number) => readonly [number, number]; swim?: boolean; /** The glass of 100 percent: x, y, how full, how much of it is there; the line at the share of Williams; the light that runs to it (its distance, amount). */ glass?: (t: number) => readonly [number, number, number, number]; glassLine?: (t: number) => number; flood?: (t: number) => readonly [number, number]; shine?: (t: number) => number; gathers?: readonly Parameters<typeof gather>[]; sparks?: readonly Spark[] }
const GLSL = /* glsl */ `
const float TS = 0.2, GH = 9.5;
vec3 cellColor(float v) { float a = abs(v); vec3 warm = mix(vec3(0.85, 0.20, 0.018), vec3(1.5, 0.80, 0.34), smoothstep(0.55, 1.0, a)), cool = mix(vec3(0.030, 0.17, 0.88), vec3(0.38, 0.72, 1.55), smoothstep(0.55, 1.0, a)); return (v > 0.0 ? warm : cool) * (0.006 + 2.1 * pow(a, 1.9)); }
float listV(int k, vec2 c) { return texelFetch(lists, ivec2(k * 32 + int(c.x), int(c.y)), 0).r; }
/** The light of a list of 768 numbers. With u, it is multiplied with the vector, cell on cell, and then it all runs together at its foot. */
vec3 cells(vec2 u01, int k, float wide, float u) {
    vec2 q = u01 * vec2(32.0, 24.0), c = clamp(floor(q), vec2(0.0), vec2(31.0, 23.0)), f = fract(q) - 0.5; float g = wide > 0.6 ? ceil(wide * 1.7) : 1.0;
    if (g > 1.0) { c = clamp(floor(q / g) * g + floor(g * 0.5), vec2(0.0), vec2(31.0, 23.0)); f = fract(q / g) - 0.5; }
    float v = listV(k, c), m = clamp(v * listV(5, c) * 2.2, -1.0, 1.0), a = smoothstep(0.0, 0.25, u) * smoothstep(1.0, 0.85, u), line_ = smoothstep(0.35, 0.85, u);
    vec3 col = cellColor(mix(g > 1.0 ? sign(v) * max(abs(v), 0.34) : v, m, a)) * (1.0 + 2.2 * a * (1.0 - line_));
    float on = step(line_ * step(u, 0.97), u01.y + 0.0001);
    return (col * on + vec3(2.2, 1.5, 0.8) * exp(-abs(u01.y - line_) * 24.0) * step(0.02, line_) * step(u, 0.97)) * smoothstep(0.48, 0.30, max(abs(f.x), abs(f.y)) - 0.02);
}
Hit thingHit(Ray r, out int which) {
    Hit best; best.found = false; best.t = 1e9; which = -1;
    for (int i = 0; i < int(count); i++) { Hit h; if (boxA[i].w > 4.5) h = hitCapsule(r, boxA[i].xyz - vec3(0.0, 0.0, 0.001), boxA[i].xyz + vec3(0.0, 0.0, 0.001), boxB[i].x); else h = hitBox(r, boxA[i].xyz - boxB[i].xyz, boxA[i].xyz + boxB[i].xyz); if (h.found && h.t < best.t) { best = h; which = i; } }
    return best;
}
/** The light of the bars and of the lists at a place. */
vec3 lamps(vec3 p, vec3 n) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < int(count); i++) {
        float kind = boxA[i].w, pw = boxC[i].y; if (pw < 0.01 || kind < 0.5 || kind > 2.5 && kind < 4.5) continue;
        vec3 a = boxA[i].xyz, to = a - p; to.z += kind > 1.5 && kind < 4.5 ? clamp(-to.z, -boxB[i].z, boxB[i].z) * 0.75 : 0.0; float d2 = dot(to, to); vec3 d = to / sqrt(d2 + 1e-4);
        sum += pw * max(0.0, 0.2 + 0.8 * dot(n, d)) * (kind > 4.5 ? vec3(1.0, 0.72, 0.38) * boxB[i].x * 1.6 : kind > 1.5 ? vec3(1.0, 0.50, 0.09) * sqrt(boxB[i].z) * boxB[i].x * 5.5 : vec3(0.34, 0.28, 0.48) * max(0.0, 0.3 + 0.7 * d.y) * 1.2) / (0.25 + d2);
    }
    if (glass.w > 0.01 && glass.z > 0.01) { float L_ = glass.z * GH; vec3 to = vec3(glass.xy, clamp(p.z, 0.0, L_)) - p; float d2 = dot(to, to); sum += glass.w * vec3(1.0, 0.50, 0.09) * 5.2 * sqrt(L_ * 0.5) * 0.85 * max(0.0, 0.2 + 0.8 * dot(n, to / sqrt(d2 + 1e-4))) / (0.6 + d2); }
    return sum;
}
/** Light that stands in a vessel: deep at the edges, a bright core, and parts that swim up. */
vec3 lightIn(float off, float swim) { float core = exp(-off * off * 4.2); vec3 c = mix(vec3(0.50, 0.165, 0.010), vec3(1.30, 0.60, 0.085), smoothstep(0.03, 0.55, core)); return mix(c, vec3(2.25, 1.50, 0.72), core * core * 0.9) + vec3(0.95, 0.58, 0.22) * swim * 0.16; }
/** The glass of 100 percent: what is in it, its edges, and the sky on it. Its parts stand one over the other, each as high as its share. */
vec3 glassOver(Ray r, float far, vec3 c) {
    if (glass.w < 0.01) return c;
    vec3 half_ = vec3(0.85, 0.85, 0.5 * GH), o = r.origin - vec3(glass.xy, 0.5 * GH), inv = 1.0 / (r.direction + vec3(1e-6)), a = (-half_ - o) * inv, b = (half_ - o) * inv, n_ = min(a, b), x_ = max(a, b); float t0 = max(n_.x, max(n_.y, n_.z)), t1 = min(x_.x, min(x_.y, x_.z));
    if (t1 < max(t0, 0.0) || t0 < 0.0 || t0 > far) return c;
    vec3 q0 = o + r.direction * t0; float te = min(t1, far), L = glass.z * GH + (glass.z < 0.995 ? 0.06 : 0.035) * (sin(q0.x * 5.0 + time * 2.1) + sin(q0.y * 6.5 - time * 1.6)) * step(0.01, glass.z), tb = (L - r.origin.z) * inv.z, s0 = r.direction.z > 0.0 ? t0 : max(t0, tb), s1 = r.direction.z > 0.0 ? min(te, tb) : te, in_ = max(0.0, s1 - s0);
    vec3 q1 = o + r.direction * te; float w_ = 0.012 + 0.7 * footprint(t0);
    if (in_ > 0.0) {
        float u = (r.origin.z + r.direction.z * 0.5 * (s0 + s1)) / GH, k = u < shareAt[0] ? 1.0 : u < shareAt[1] ? 0.60 : u < shareAt[2] ? 0.74 : u < shareAt[3] ? 0.60 : u < shareAt[4] ? 0.74 : 0.40;
        vec2 oxy = r.origin.xy - glass.xy; float tc = clamp(-dot(oxy, r.direction.xy) / max(dot(r.direction.xy, r.direction.xy), 1e-4), s0, s1), dm = length(oxy + r.direction.xy * tc), swim = 0.0;
        for (int i = 0; i < 3; i++) { vec3 p = r.origin + r.direction * mix(s0, s1, (float(i) + 0.5) / 3.0); swim += smoothstep(0.12, 0.45, tile(vec3(p.xy * 1.3, p.z * 0.55 - time * 0.30)).x); }
        c = mix(c, lightIn(dm / 0.85, swim) * k, (1.0 - exp(-in_ * 1.8)) * 0.97 * glass.w);
    }
    float zE = q0.z + 0.5 * GH; vec3 d0 = half_ - abs(q0), d1 = half_ - abs(q1); float e0 = min(max(d0.x, d0.y), min(max(d0.y, d0.z), max(d0.x, d0.z))), e1 = min(max(d1.x, d1.y), min(max(d1.y, d1.z), max(d1.x, d1.z)));
    for (int i = 0; i < 5; i++) { float z_ = shareAt[i] * GH; if (z_ < L) c = mix(c, vec3(0.10, 0.045, 0.01), 0.75 * glass.w * smoothstep(w_ * 1.6, w_ * 0.5, abs(zE - z_))); }
    c += vec3(1.9, 1.15, 0.55) * glass.w * exp(-abs(zE - L) * 9.0) * step(0.005, glass.z) * step(glass.z, 0.995);
    c += vec3(1.9, 1.5, 0.9) * glassLine * smoothstep(w_ * 2.4, w_ * 0.8, abs(zE - shareAt[0] * GH));
    c += vec3(0.62, 0.74, 0.95) * glass.w * (0.75 * smoothstep(0.02 + w_, 0.006, e0) + 0.28 * smoothstep(0.02 + w_, 0.006, e1));
    vec3 n = d0.x < d0.y && d0.x < d0.z ? vec3(sign(q0.x), 0.0, 0.0) : d0.y < d0.z ? vec3(0.0, sign(q0.y), 0.0) : vec3(0.0, 0.0, sign(q0.z)); float f = fresnel(max(0.0, dot(n, -r.direction)), 0.05);
    return c + f * skyOf(reflect(r.direction, n)) * 0.8 * glass.w;
}
vec3 thingLight(Hit h, Ray r, int i) {
    vec3 q = h.p - boxA[i].xyz; float kind = boxA[i].w, pw = boxC[i].y, wide = footprint(h.t), face = step(h.n.y, -0.5);
    vec3 m = reflect(r.direction, h.n); float f = fresnel(max(0.0, dot(h.n, -r.direction)), 0.045);
    vec3 amb = skySoft(h.n + vec3(0.0, -0.2, 0.1));
    if (kind > 4.5) return (vec3(1.7, 1.15, 0.62) * (0.55 + 0.75 * max(0.0, dot(h.n, -r.direction))) + f * skySoft(m)) * pw;
    if (kind > 3.5) return vec3(1.25, 1.2, 1.1) * pw;
    if (kind > 2.5) return vec3(0.05, 0.053, 0.06) * (amb + lamps(h.p, h.n)) + f * skySoft(m);
    if (kind > 1.5 && boxB[i].z > 1.2) { float off = face > 0.5 ? q.x / boxB[i].x : q.y / boxB[i].y, swim = smoothstep(0.12, 0.45, tile(vec3(h.p.xy * 1.3, h.p.z * 0.55 - time * 0.30)).x) * 2.2, top_ = boxB[i].z - q.z; return lightIn(off * 0.95, swim) * max(0.15, pw) * (h.n.z > 0.5 ? 1.25 : 1.0) + vec3(1.2, 0.8, 0.4) * exp(-top_ * 6.0) * 0.8 + f * skySoft(m); }
    if (kind > 1.5) return vec3(1.35, 0.62, 0.07) * (face > 0.5 ? 0.95 : 0.55) * (0.9 + 0.1 * smoothstep(-boxB[i].z, boxB[i].z, q.z)) * max(0.15, pw);
    if (kind > 0.5) { vec2 e = boxB[i].xz - 0.05; if (face > 0.5 && abs(q.x) < e.x && abs(q.z) < e.y) return cells(vec2(q.x / e.x * 0.5 + 0.5, 0.5 - q.z / e.y * 0.5), int(boxB[i].w), wide * 16.0 / e.x, boxC[i].x) * 1.7 * pw * (boxC[i].z > 0.5 ? 1.0 : 1.0 + 0.5 * shine * exp(-(e.y - q.z) * 0.9)) + f * skySoft(m) + (boxC[i].z > 0.5 ? vec3(0.0) : vec3(0.85, 0.80, 0.95) * shine * 0.10 * exp(-(e.y - q.z) * 1.3)); return vec3(0.03) * (amb + lamps(h.p, h.n)) + f * skySoft(m) * 0.6 + vec3(1.25, 1.2, 1.12) * boxC[i].z * face * smoothstep(0.045, 0.03, boxB[i].x - abs(q.x) < boxB[i].z - abs(q.z) ? boxB[i].x - abs(q.x) : boxB[i].z - abs(q.z)); }
    float d = face > 0.5 ? name(int(boxB[i].w), q.xz * 1.15) / 1.15 : 1.0, ink = smoothstep(wide, -wide, d), edge = max(abs(q.x) - boxB[i].x, abs(q.z) - boxB[i].z);
    return mix(vec3(0.78, 0.77, 0.75), vec3(0.78, 0.016, 0.03), ink) * (amb * (0.9 + 0.2 * h.n.z) + lamps(h.p, h.n) + face * vec3(0.24, 0.22, 0.21) * pw) + f * skySoft(m) * 0.8 + vec3(0.06, 0.0012, 0.002) * ink;
}
// Each plate is dark wet steel with its word, and under the word its list. It mirrors the sky, and each one stands a little differently.
vec3 tiles(Hit h, Ray r) {
    vec2 g = vec2(h.p.x / TS + 112.5, h.p.y / TS), c = floor(g), f = fract(g) - 0.5; float wide = footprint(h.t) / TS, w = clamp(wide, 0.008, 0.5), m_ = max(abs(f.x), abs(f.y)), far = smoothstep(0.30, 1.1, wide), gap = mix(smoothstep(0.474 - w, 0.474 + w, m_), 0.10, far);
    float there = step(c.y * 225.0 + c.x, 50256.5), hsh = hash(c), near = 1.0 - smoothstep(0.03, 0.09, wide);
    float tilt_ = 0.045 * mix(1.0, 0.22, smoothstep(0.04, 0.22, wide)); vec3 n = normalize(vec3((hash(c + 7.0) - 0.5) * tilt_, (hash(c + 3.0) - 0.5) * tilt_, 1.0)); float edge = smoothstep(0.425, 0.474, m_) * (1.0 - far); n = normalize(n + vec3(f.x, f.y, 0.0) * edge * 0.9);
    vec4 wet = tile(vec3(h.p.xy * 1.6, 0.4), wide * TS * 1.6); n = normalize(n + 0.012 * vec3(wet.y, wet.w, 0.0));
    // The word: real ones where one can read them, strokes where one cannot.
    float ink = 0.0, pit = 0.0; vec2 pc = c - vec2(float(NCOL), float(NROW));
    if (there > 0.5 && near > 0.01) {
        if (pc.x >= 0.0 && pc.x < 26.0 && pc.y >= 0.0 && pc.y < 14.0) { int kx = int(pc.x), ky = int(pc.y); int kw = ky * 13 + (kx < 13 ? kx : kx - 13); float fit = min(1.0, 0.82 * TS / (kx < 13 ? plateSize(kw).x : plateBSize(kw).x)); vec2 pq = (f - vec2(0.0, 0.27)) * TS / fit; float d = (kx < 13 ? plate(kw, pq) : plateB(kw, pq)) * fit / TS; ink = smoothstep(w, -w, d); }
        else { float a = (f.x + 0.36) / 0.72 * (5.0 + floor(hsh * 4.0)), l = 0.30 + 0.06 * step(0.6, fract(hsh * 91.0 + floor(a) * 0.37)); ink = step(abs(f.x), 0.22 + 0.14 * hash(c + 5.0)) * smoothstep(0.30 + w * 5.0, 0.22, abs(fract(a) - 0.5)) * smoothstep(w, -w, abs(f.y - 0.27) - 0.055 * (0.6 + 0.8 * fract(hsh * 37.0 + floor(a) * 0.61))); }
        ink *= near;
        vec2 u = vec2((f.x + 0.38) / 0.76, (0.14 - f.y) / 0.54) * vec2(32.0, 24.0), q2 = abs(fract(u) - 0.5); if (u.x > 0.0 && u.x < 32.0 && u.y > 0.0 && u.y < 24.0) pit = mix(smoothstep(0.46, 0.30, max(q2.x, q2.y)) * (0.35 + 0.9 * hash(floor(u) + c * 7.0)), 0.5, smoothstep(0.006, 0.018, wide)) * near;
    }
    // The line of light runs over the plates, and each one answers with a glint.
    float dy = scan.x - h.p.y, dc = scan.x - (c.y + 0.5) * TS, since = max(0.0, dc), ans = scan.y * step(0.0, dc) * exp(-since * (0.45 + 0.8 * hash(c + 9.0))) * (0.10 + 1.6 * pow(hash(c + 11.0), 5.0)) * there;
    vec3 gold = vec3(1.0, 0.74, 0.40), tell = gold * (ans * (0.10 + 1.3 * ink + 0.50 * pit + 0.7 * edge) * 1.2 + scan.y * 1.4 * exp(-abs(dy) * 16.0) * (0.10 + 0.85 * ink + 0.5 * pit));
    if (near_ > 0.01) tell += near_ * vec3(0.50, 0.46, 0.40) * ink;
    if (written.y > 0.01 && there > 0.5 && c.y * TS < written.x) { float s_ = texelFetch(chance, ivec2(clamp(c, vec2(0.0), vec2(224.0, 223.0))), 0).r, sc = clamp(1.0 + log(max(s_, 1e-6) / 74.7) / 16.0, 0.30, 1.0), r_ = length(f - vec2(0.0, -0.10)), rad = 0.05 + 0.24 * sc, dr = smoothstep(rad + wide, rad - wide, r_); tell += vec3(1.25, 0.84, 0.42) * written.y * mix(dr, 8.0 * rad * rad, smoothstep(0.3, 1.0, wide)) * (0.5 + 1.2 * sc * sc) + vec3(1.2, 0.8, 0.4) * written.y * exp(-(written.x - c.y * TS) * 1.6) * 0.5 * dr; }
    if (shares > 0.01 && there > 0.5) { float sh_ = texelFetch(chance, ivec2(clamp(c, vec2(0.0), vec2(224.0, 223.0))), 0).r; tell += shares * vec3(1.1, 0.52, 0.07) * (1.0 - gap) * min(1.2, sqrt(sh_) * 1.2) * (0.35 + 0.65 * max(ink, pit)); }
    if (ring.z > 0.01) { float e = max(abs(h.p.x - ring.x), abs(h.p.y - ring.y)); tell += vec3(1.5) * ring.z * smoothstep(0.06, 0.03, abs(e - 0.62)); }
    vec3 albedo = mix(mix(vec3(0.020, 0.022, 0.027) * mix(0.7 + 0.7 * hsh, 1.0, smoothstep(0.06, 0.25, wide)), vec3(0.62, 0.60, 0.56), ink), vec3(0.008), gap); if (there < 0.5) albedo = vec3(0.012);
    vec3 amb = skySoft(vec3(0.0, 0.0, 1.0)) * 0.9; vec3 col = albedo * (amb + lamps(h.p, vec3(0.0, 0.0, 1.0)) * 1.4) + tell;
    float cosv = max(0.0, dot(n, -r.direction)), fr = mix(0.32, 1.0, pow(1.0 - cosv, 4.0)) * (1.0 - 0.8 * gap) * (1.0 - 0.75 * ink) * mix(0.55, 1.0, there);
    vec3 m = glossy(r.direction, n, mix(0.015, 0.11, far), 3); m.z = max(m.z, 0.012); m = normalize(m); Ray rr = Ray(h.p + vec3(0.0, 0.0, 0.02), m); int w2; Hit k = thingHit(rr, w2);
    vec3 back = k.found ? thingLight(k, rr, w2) : far_(rr, skyOf(m)); back = glassOver(rr, k.found ? k.t : 900.0, back);
    // The light of all plates runs to the glass.
    if (flood.y > 0.01 && there > 0.5) { vec3 was_ = tell; float ring_ = length((c + 0.5 - vec2(112.5, 0.0)) * TS - glass.xy) - flood.x; tell += gold * flood.y * (0.25 + 0.9 * max(ink, pit) + 0.5 * edge) * (exp(-max(0.0, ring_) * 2.2) * step(0.0, ring_) + exp(ring_ * 0.55) * step(ring_, 0.0) * 0.6) * (0.3 + 0.9 * hsh); col += tell - was_; }
    // The curtain of light over the line, in the wet plates.
    if (scan.y > 0.01 && m.y > 0.01) { float tt = (scan.x - h.p.y) / m.y; if (tt > 0.0) back += gold * scan.y * exp(-tt * 0.30) * (0.20 * exp(-tt * m.z * 5.0) + 1.2 * exp(-tt * m.z * 70.0)); }
    // The field opens around the vector.
    if (opens < 0.995) { float d_ = opens * 62.0 - length(h.p.xy - vec2(1.1, 10.2)); col += gold * (1.6 * exp(-max(0.0, d_) * 1.1) + 0.5 * exp(-max(0.0, d_) * 0.25) * step(0.8, hsh)) * (1.0 - gap); }
    return col + fr * back * mix(vec3(1.0), vec3(0.95, 0.97, 1.0), 0.5);
}
vec3 light(Ray r) {
    int which; Hit h = thingHit(r, which), g; g.found = false; Surface sf = surface(vec3(0.02), 0.8); float t = 1e4; vec3 c;
    if (r.direction.z < 0.0) { float tt = -r.origin.z / r.direction.z; vec3 p = r.origin + r.direction * tt; if (abs(p.x) < 22.5 && p.y > 0.0 && p.y < 44.8 && (opens > 0.995 || length(floor(p.xy / TS) * TS + 0.1 - vec2(1.1, 10.2)) < opens * 62.0)) { g.found = true; g.t = tt; g.p = p; g.n = vec3(0.0, 0.0, 1.0); g.id = 1.0; } }
    Hit side_ = hitBox(r, vec3(-22.6, -0.02, -1.6), vec3(22.6, 44.9, -0.01)); if (opens < 0.995) side_.found = false;
    if (h.found && (!g.found || h.t < g.t) && (!side_.found || h.t < side_.t)) { c = thingLight(h, r, which); t = h.t; seen(h, sf); }
    else if (g.found) { c = tiles(g, r); t = g.t; seen(g, sf); }
    else if (side_.found) { c = vec3(0.045, 0.048, 0.055) * (skySoft(side_.n) + lamps(side_.p, side_.n)); t = side_.t; seen(side_, sf); }
    else {
        c = far_(r, skyOf(r.direction));
        if (r.direction.z < -0.004) { float tt = (-31.0 - r.origin.z) / r.direction.z; vec3 p = r.origin + r.direction * tt; float wet = smoothstep(-0.1, 0.25, tile(vec3(p.xy * 0.012, 2.0)).x); vec3 gr = mix(vec3(0.030, 0.032, 0.036), skySoft(vec3(r.direction.xy, 0.2)) * 0.5, 0.25 + 0.45 * wet) * mix(1.0, 0.6, night); c = mix(gr * max(0.12, skyLight), skySoft(vec3(r.direction.xy, 0.02)) * 0.6, 1.0 - exp(-tt * 0.004)); }
        Hit none; none.found = false; none.t = 1e4; none.p = r.origin + r.direction * 1e4; seen(none, sf);
    }
    // A sheet of light over the row, and threads from the numbers of the vector to the numbers of the list.
    if (scan.y > 0.01) { float tt = (scan.x - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * tt; if (tt > 0.0 && tt < t + 0.2 && abs(p.x) < 22.5 && p.z > -0.02) c += vec3(1.0, 0.70, 0.36) * scan.y * (0.030 * exp(-p.z * 3.5) + 0.05 * exp(-p.z * 14.0) + 1.1 * exp(-p.z * 110.0)); }
    if (threads.w > 0.01) { float tt = (10.15 - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * tt; float x = p.x - threads.x; if (tt > 0.0 && tt < t + 0.5 && abs(x) < 1.6 && p.z > threads.y && p.z < threads.z) { float s = fract((x + 1.6) / 3.2 * 32.0) - 0.5, k = floor((x + 1.6) / 3.2 * 32.0); c += threads.w * mix(vec3(0.35, 0.6, 1.4), vec3(1.5, 0.75, 0.25), step(0.5, hash(vec2(k, 2.0)))) * smoothstep(0.30, 0.05, abs(s)) * (0.25 + 1.6 * smoothstep(0.6, 1.0, fract(p.z * 1.3 + time * 2.6 + hash(vec2(k, 5.0))))); } }
    c = glassOver(r, t, c);
    vec3 air = mix(skyLight * mix(vec3(0.165, 0.20, 0.30), vec3(0.40, 0.31, 0.36), smoothstep(0.0, 0.12, r.direction.z)), vec3(0.018, 0.019, 0.027), night) + afterGlow(normalize(vec3(r.direction.xy, 0.03))) * 0.22;
    if (t < 1e3) c = mix(c, air, 1.0 - exp(-t * 0.006));
    return c;
}
`
function field(o: Field): Node {
    const unit = (v: readonly number[]): [number, number, number] => { const n = Math.hypot(...v); return [v[0]! / n, v[1]! / n, v[2]! / n] }, at = (t: number, f: (b: Thing) => number[], none: number[]) => { const all = o.things(t); return Array.from({ length: MOST }, (_, i) => (all[i] ? f(all[i]!) : none)) }
    // The lists: the five tokens of question one, the vector of Robin from layer 12 after the last rescaling (this one is multiplied), nine others, and Williams, Hood, comedian.
    const sets = [...SENTENCE.map((_, i) => vector('token', i)), vector('rescaled', 4), ...Array.from({ length: 9 }, (_, i) => vector('plate', i)), ...[1, 0, 2].map((i) => vector('compare', i))], cells = new Float32Array(sets.length * 32 * 24)
    sets.forEach((list, k) => list.forEach((v, i) => { cells[Math.floor(i / 32) * sets.length * 32 + k * 32 + (i % 32)] = v }))
    const chance = new Float32Array(225 * 224); CHANCE.forEach((v, i) => { chance[i] = v })
    const runway: [number, number, number][] = []; for (let i = 0; i < 40; i++) for (const x of [-34, 46]) runway.push([x, 48 + i * 13, -30.6])
    return shader({
        name: o.name, camera: o.camera as never, samples: { film: 16, most: 32 }, mostLight: 6, exposure: 1.05, glare: 0.06, vignette: 0.22, grain: 0.03, shutter: 1 / 220,
        points: { ...(o.sparks ? { sparks: sparks(o.sparks) } : {}), ...Object.fromEntries((o.gathers ?? []).map((q, i) => [`gather${i}`, gather(...q)])), dust: dust((t) => o.camera(t).eye as [number, number, number], (t) => o.camera(t).target as [number, number, number]), ...(o.swim ? { swim: { at: (t: number) => { const [gx, gy, fill] = o.glass!(t); return Float32Array.from({ length: 220 * 3 }, (_, q) => { const i = Math.floor(q / 3), a = (i * 0.7548) % 1, b = (i * 0.5698) % 1, z = (((i * 0.618) % 1) + t * (0.015 + 0.03 * a)) % 1, r = 0.72 * Math.sqrt(b), w = a * 6.283 + t * (0.4 + b); return q % 3 === 0 ? gx + r * Math.cos(w) : q % 3 === 1 ? gy + r * Math.sin(w) : z < fill ? z * HIGH : -60 }) }, color: '#ffdf9a', strength: 5, size: 0.02, reach: 0.4 } } : {}), runway: { at: runway, color: runway.map(() => '#5f9bff'), strength: 2.2, size: 0.12, reach: 2.5 } },
        uniforms: {
            count: (t: number) => o.things(t).length, boxA: (t: number) => at(t, (b) => [...b.at, KINDS[b.kind]], [0, 0, -99, 3]), boxB: (t: number) => at(t, (b) => [...b.half, b.of ?? 0], [0, 0, 0, 0]), boxC: (t: number) => at(t, (b) => [b.u ?? 0, b.power ?? 0, b.frame ?? 0], [0, 0, 0]),
            scan: o.scan, NROW: NEARBY.row, NCOL: NEARBY.col, hot: (t: number) => o.hot?.(t) ?? -1, threads: (t: number) => o.threads?.(t) ?? [0, 0, 0, 0], ring: (t: number) => o.ring?.(t) ?? [0, 0, 0], near_: (t: number) => o.near?.(t) ?? 0, shares: (t: number) => o.shares?.(t) ?? 0, front_: 0.2, written: (t: number) => o.written?.(t) ?? [0, 0], glass: (t: number) => o.glass?.(t) ?? [0, 0, 0, 0], glassLine: (t: number) => o.glassLine?.(t) ?? 0, flood: (t: number) => o.flood?.(t) ?? [0, 0], shareAt: () => Float32Array.from(PARTS), blue: (t: number) => o.hour(t).blue ?? 0, after: (t: number) => o.hour(t).after ?? 0, opens: (t: number) => o.opens?.(t) ?? 1, shine: (t: number) => o.shine?.(t) ?? 0, sunOn: (t: number) => o.sunlight?.(t) ?? 0,
            toSun: (t: number) => unit(o.hour(t).toSun), sun: (t: number) => o.hour(t).sun, night: (t: number) => o.hour(t).night, skyLight: (t: number) => o.hour(t).sky ?? 1, dawn: (t: number) => o.hour(t).dawn ?? 0,
        } as never,
        textures: {
            lists: numbers(cells, { size: [sets.length * 32, 24], smooth: false }), chance: numbers(chance, { size: [225, 224], smooth: false }),
            name: letters([...SENTENCE.map((w) => (w.dot ? '·' : '') + w.text), '·Robin', ...[1, 0, 2].map((i) => '·' + COMPARE[i]!.token.trim())], { font: 'sans', weight: 700, size: 0.50, detail: 2048 }), plate: letters(NEARBY.words.filter((_, i) => i % 26 < 13), { font: 'sans', weight: 700, size: 0.033, detail: 4096 }), plateB: letters(NEARBY.words.filter((_, i) => i % 26 >= 13), { font: 'sans', weight: 700, size: 0.033, detail: 4096 }),
        } as never,
        glsl: SKY + 'vec3 glassOver(Ray r, float far, vec3 c); vec3 thingLight(Hit h, Ray r, int i); Hit thingHit(Ray r, out int which); vec3 lamps(vec3 p, vec3 n);\n' + GLSL,
    })
}
const hour = (o: Partial<Hour>): Hour => ({ line: 0, sun: [6.8, 3.1, 1.0], toSun: [-0.83, -0.55, 0.055], night: 0.05, sky: 0.5, ...o })
const w = (s: string) => cue(`token ${s}`), open0 = w('0 roof'), comp = w('1 compares'), lists1 = w('1 lists'), mult = w('2 Multiply'), byN = w('2 number'), add2 = w('2 add'), score2 = w('2 score'), each2 = w('2 each'), scores3 = w('3 scores'), larger = w('3 shares'), hundred = w('3 100'), name3 = w('4 probability'), will4 = w('5 Williams'), seventy = w('5 75'), HIGH = 9.5
export const ROOF0 = open0 - 0.25, ROOF_END = w('6 applied') - 0.15, FIELDUP = w('3 higher') - 0.1
const place = (id: number): [number, number] => [(id % 225 - 112) * SIDE, (Math.floor(id / 225) + 0.5) * SIDE]
const LOW = CHANCE.map((v, id) => ({ v, id })).filter(({ v, id }) => v >= 0.16 && !TOP.some((x) => x.id === id)).sort((a, b) => b.v - a.v).slice(0, 18)
/** Where the parts of the glass end: Williams, the next four, and then all others. */
const PARTS = TOP.map((_, i) => TOP.slice(0, i + 1).reduce((n, x) => n + x.percent, 0) / 100)
/** 1,600 grains of light, each from the plate of its token: as many for each token as its share says, in the order of the glass. */
const GRAINS = 1600, GRAIN = (() => { const order = [...TOP.map((x) => x.id), ...CHANCE.map((_, id) => id).filter((id) => !TOP.some((x) => x.id === id)).sort((a, b) => CHANCE[b]! - CHANCE[a]!)], out: number[] = []; let sum = 0; for (const id of order) { sum += CHANCE[id]! / 100 * GRAINS; while (out.length < Math.min(GRAINS, Math.round(sum))) out.push(id) } while (out.length < GRAINS) out.push(order[order.length - 1 - out.length]!); return out })()
const [wx, wy] = place(TOP[0]!.id), GX = wx - 3.7, GY = wy, FILL0 = larger - 0.15, filled = (t: number) => span(t, FILL0 + 0.35, hundred + 0.95)
// Robin's vector stands over the plates whose words one can read. The three lists stand in the same place.
const PX = 1.1, PY = 10.2, LX = (i: number) => PX + 3.75 * (i - 1), LZ = 2.45, LH = [1.72, 1.29] as const
/** The row of lists: three of question one, and then two more of the vocabulary. Its list, its name, its token. */
const ROWOF: readonly (readonly [list: number, name: number, id: number])[] = [[2, 2, IDS[2]!], [3, 3, IDS[3]!], [4, 4, IDS[4]!], [16, 7, TOP[4]!.id], [15, 6, TOP[0]!.id]]
const LOWEYE: CameraPose = { eye: [0.95, 6.15, 0.56], target: [1.04, 7.95, 0.29], lens: 1060, focus: [1.1, 7.6, 0], aperture: 0 }, TRIO: CameraPose = { eye: [PX, -3.4, 1.9], target: [PX, 10.2, 2.82], lens: 2160, focus: [1, 10.2, 2.4], aperture: 0.004 }, TALL_: CameraPose = { eye: [8.9, -7.3, 3.1], target: [11.2, 6, 4.75], lens: 985, focus: [12, 5, 3], aperture: 0 }
const cam = () => cameraPath([
    [ROOF0 - 0.2, { eye: [PX, PY - 6.36, 2.4], target: [PX, PY, 2.19], lens: 1150, focus: [1, 10, 2], aperture: 0.008 }], [ROOF0 + 0.2, { eye: [PX, PY - 6.5, 2.5], target: [PX, PY, 2.12], lens: 1150 }], [open0 + 0.6, { eye: [0.3, 3.2, 2.3], target: [1.0, 9.6, 0.9], lens: 1120 }], [open0 + 1.75, LOWEYE], [comp - 0.1, { ...LOWEYE, eye: [0.97, 6.28, 0.55] }], [lists1 - 0.35, { ...LOWEYE, eye: [1.05, 6.66, 0.54], target: [1.12, 8.46, 0.29] }],
    [lists1 + 0.75, TRIO], [mult - 0.95, { ...TRIO, eye: [PX - 0.1, -3.0, 1.9] }], [mult - 0.05, { eye: [LX(4) - 1.2, 4.0, 2.7], target: [LX(4) - 0.15, PY, 2.35], lens: 1000, focus: [LX(4), PY, 2.4], aperture: 0.003 }], [score2 + 0.05, { eye: [LX(4) - 0.9, 4.5, 2.5], target: [LX(4) - 0.1, PY, 2.15], lens: 1000 }], [score2 + 0.75, { ...TRIO, eye: [LX(3), -3.5, 1.9], target: [LX(3), PY, 2.82] }], [w('2 token') + 0.75, { ...TRIO, eye: [LX(3), -3.2, 2.0], target: [LX(3), PY, 2.82] }],
    [scores3 - 0.1, { eye: [2.6, -5.6, 5.6], target: [5.6, 14, 1.2], lens: 900, focus: [6, 8, 1], aperture: 0 }], [larger - 0.1, { eye: [3.0, -6.0, 5.5], target: [8.0, 9, 3.4], lens: 900 }], [hundred + 0.95, { eye: [5.0, -6.8, 4.6], target: [10.0, 6, 5.1], lens: 900 }], [FIELDUP + 0.6, { eye: [5.6, -6.8, 4.2], target: [10.4, 6, 4.9], lens: 900 }], [cue('token 4') - 0.1, { eye: [6.6, -7.4, 3.6], target: [10.8, 6, 4.7], lens: 900 }], [name3 + 0.3, { eye: [18.6, -5.2, 1.1], target: [10.6, 8, 3.3], lens: 930, focus: [12, 6, 2] }], [w('4 next') + 0.7, { eye: [17.2, -6.4, 1.3], target: [10.9, 7, 3.6], lens: 940 }],
    [will4 + 0.3, TALL_], [seventy + 1.2, { ...TALL_, eye: [9.2, -6.9, 3.4] }], [w('6 We') - 0.25, { ...TALL_, eye: [9.3, -6.8, 3.5] }], [ROOF_END + 0.1, { eye: [12.5, -8.5, 3.6], target: [13.8, -2, -3.5], lens: 1000 }],
], { hand: 0.0005 })
/** The operation on one list: the vector lies on it, cell on cell; each product is a spark; all sparks run together to one drop. Then the next ones. */
const OP = mult - 0.35, OPS: readonly (readonly [col: number, at: number, products: number, drop: number])[] = [[4, OP, byN - 0.15, score2 - 0.35], [3, each2 - 0.3, each2 - 0.05, each2 + 0.75], [2, each2 - 0.05, each2 + 0.2, each2 + 1.0]]
const meet = (t: number) => go(t, mult - 1.0, 0.75)
const OF = { 4: 'Williams', 3: 'Hood', 2: 'Robin' } as const, CELLAT = (col: number, i: number): readonly [number, number, number] => [LX(col) + (((i % 32) + 0.5) / 32 - 0.5) * 2 * (LH[0] - 0.05), PY - 0.12, LZ + (0.5 - (Math.floor(i / 32) + 0.5) / 24) * 2 * (LH[1] - 0.05)]
/** The sparks are the true products: their light is the size of the product, blue for minus. The largest ones are larger grains. */
const tintOf = (p: number): [number, number, number] => { const k = 0.10 + 1.6 * Math.sqrt(Math.abs(p) / 22); return p > 0 ? [k, k * 0.5, k * 0.12] : [k * 0.20, k * 0.46, k] }
const opGrains = (): Parameters<typeof gather>[] => OPS.flatMap(([col, , from, drop]): Parameters<typeof gather>[] => { const p = PRODUCTS[OF[col as 2 | 3 | 4]], most = p.map((v, i) => ({ v: Math.abs(v), i })).sort((a, b) => b.v - a.v).slice(0, 14).map((q) => q.i), to = (i: number) => [LX(col) + (((i * 0.618) % 1) - 0.5) * 0.12, PY - 0.2, 1.06 + (((i * 0.7548) % 1) - 0.5) * 0.12] as const; return [[from, drop - from + 0.1, (i) => CELLAT(col, i), to, 768, 0.3, (i) => tintOf(p[i]!), 0.014], [from, drop - from + 0.1, (i) => CELLAT(col, most[i]!), to, 14, 0.3, (i) => tintOf(p[most[i]!]!), 0.055]] })
export const roofWorld = () => field({
    name: 'roof', camera: cam(), hour: (t) => hour({ night: lerp(0.62, 0.80, go(t, ROOF0, 26)), sky: lerp(0.46, 0.38, go(t, ROOF0, 25)), after: lerp(1.0, 0.55, go(t, ROOF0 + 8, 18)), blue: 0.6, sun: [6.4, 2.7, 0.8], toSun: [-0.66, 0.70, 0.07] }), near: (t) => Math.min(go(t, open0 + 0.5, 0.8), 1 - go(t, lists1 + 0.3, 0.6)), sunlight: () => 0,
    glass: (t) => [GX, GY, filled(t), go(t, larger - 0.45, 0.5) * (1 - 0.5 * go(t, name3 - 0.6, 0.8))], glassLine: (t) => go(t, seventy - 0.15, 0.4), flood: (t) => [lerp(34, 0.5, go(t, FILL0, 2.0)), Math.min(go(t, FILL0, 0.3), 1 - go(t, hundred + 0.7, 0.6))],
    gathers: [...opGrains(), [FILL0, 2.1, (i) => { const [x, y] = place(GRAIN[i]!); return [x + (((i * 0.618) % 1) - 0.5) * 0.5, y + (((i * 0.7548) % 1) - 0.5) * 0.5, 0.06] }, (i) => [GX + (((i * 0.7548) % 1) - 0.5) * 1.4, GY + (((i * 0.618) % 1) - 0.5) * 1.4, HIGH * (i + 0.5) / GRAINS], GRAINS, 0.55, () => [1.0, 0.55, 0.13]]],
    shares: (t) => go(t, FIELDUP, 1.4), opens: (t) => go(t, open0 - 0.15, 1.5) ** 1.5, shine: (t) => Math.min(go(t, lists1 + 0.3, 0.6), 1 - go(t, scores3 - 0.9, 0.4)), scan: (t) => [lerp(6.4, 46, span(t, comp - 0.05, lists1 - 0.1) ** 2.1), Math.min(go(t, comp - 0.1, 0.2), 1 - go(t, lists1 - 0.2, 0.3))], swim: true, written: (t) => [lerp(-1, 46, span(t, each2 + 0.9, scores3 + 0.55) ** 1.6), Math.min(go(t, each2 + 0.9, 0.2), 1 - go(t, hundred, 1.0))],
    things: (t) => {
        const rows = go(t, lists1 - 0.05, 0.8) * (1 - go(t, scores3 - 0.75, 0.5)), away = go(t, scores3 - 0.9, 0.5), m = meet(t), off = byN + 0.3
        const bars = [...TOP, ...LOW.map(({ v, id }) => ({ percent: v, id }))].map((x): Thing => { const [px, py] = place(x.id), h = HIGH * x.percent / 100 * go(t, FIELDUP, 1.9), s = x.percent < 1 ? 0.1 : x.percent > 50 ? 0.42 : 0.3; return { kind: 'bar', at: [px, py, h / 2], half: [s, s, Math.max(0.004, h / 2)], power: x.percent > 50 ? 1.0 : 0.8 } })
        // The panel of Robin with its white frame: over the plates, then over the lists; it lies on one, number by number, and goes up again.
        const down = go(t, open0 + 0.35, 1.3), pulse = 1 + 0.13 * Math.sin(Math.PI * span(t, comp - 0.1, comp + 0.65)), up = go(t, lists1 - 0.1, 0.85), on0 = go(t, OP, 0.45) * (1 - go(t, score2 - 0.1, 0.5)), slide = go(t, score2 + 0.35, 0.5), vx = lerp(lerp(PX, LX(4), m), LX(3), slide), vz = lerp(lerp(lerp(2.05, 0.64, down), 4.72, up), LZ, on0) + 6 * away, vs = lerp(lerp(lerp(1, 0.66, down), 0.95, up), LH[0] / 1.12, on0) * pulse
        return [
            // The drops of the best five stand over the field, as large as their scores, and go into the glass.
            ...(t > scores3 - 0.75 && t < larger + 1.6 ? TOP.map((x, i): Thing => { const [px, py] = place(x.id), r = 0.46 * scoreOf(x.id) ** 1.6 * go(t, scores3 - 0.7 + i * 0.07, 0.4) * (1 - go(t, larger + 0.25 + i * 0.12, 0.5)) + 0.002; return { kind: 'drop', at: [px, py, 0.04 + r], half: [r, 0, 0], power: 1 } }) : []),
            ...(t > FIELDUP ? bars : []), ...(t > FIELDUP + 1.0 ? [{ kind: 'block', at: [wx + 0.25, wy - 1.15, 0.42 - 1.0 * (1 - go(t, FIELDUP + 1.0, 0.6))], half: [1.72, 0.35, 0.40], of: 6, power: 1.3 } as Thing] : []), ...(away < 0.99 && !(t > off && t < score2 - 0.15) ? [{ kind: 'list', at: [vx, PY - 0.1 * on0, vz], half: [1.12 * vs, 0.04, 0.84 * vs], of: 5, power: 1.15, frame: 1 } as Thing] : []),
            ...(rows > 0.01 ? ROWOF.flatMap(([list, name, id], i): Thing[] => { const x = LX(i), dz = -4.4 * (1 - rows), op = OPS.find(([col]) => col === i), u = op ? span(t, op[2] - 0.1, op[3] - 0.1) : 0, drop = op ? go(t, op[3], 0.4) : 0; return [{ kind: 'list', at: [x, PY, LZ + dz], half: [LH[0], 0.04, LH[1]], of: list, power: 1.1, u: u > 0 && u < 1 ? 0.12 + 0.4 * u : 0, frame: op && t > op[1] + 0.4 && t < op[3] ? 1 : 0 }, { kind: 'block', at: [x, PY - 0.5, 0.42 + dz], half: [1.72, 0.35, 0.40], of: name, power: 1.3 }, ...(drop > 0.02 && i > 1 ? [{ kind: 'drop', at: [x, PY - 0.42, 1.02 + dz], half: [drop * 0.32 * scoreOf(id) ** 2.2, 0, 0], power: 1 } as Thing] : [])] }) : []),
            ...(t > seventy - 0.2 ? [{ kind: 'line', at: [lerp(GX + 0.85, (GX + wx) / 2, go(t, seventy - 0.15, 0.5)), wy - 0.2, HIGH * PARTS[0]!], half: [((wx - GX) / 2 - 0.05) * go(t, seventy - 0.15, 0.5), 0.02, 0.03], power: 0.9 } as Thing] : []),
        ]
    },
    sparks: [{ t: hundred + 0.75, at: [GX, GY - 0.9, HIGH], n: 44, power: 1.2 }, { t: FIELDUP + 0.3, at: [wx, wy - 0.5, 0.2], power: 1.6 }, { t: seventy, at: [wx, wy - 0.5, 7.1], power: 1.4 }],
})
const skyCap = (text: string, beat: string, on: number, off: number, o: Parameters<typeof cap>[4] = {}): Over[] => cap(text, beat, 890, -392, { align: 'right', size: 54, on, off, ...o })
export const ROOF_OVER: Over[] = [
    ...cap('from layer 12: vector of Robin', 'token 0', 890, -392, { align: 'right', size: 58, off: comp - 0.05 }), ...skyCap('one list for each possible token', 'token 1', w('1 list'), mult - 0.75, { ink: GOLD, lines: ['one list for each', 'possible token'] }), ...cap('multiply number by number, add up: one score', 'token 2', -890, -392, { align: 'left', size: 50, lines: ['multiply number by number,', 'add up: one score'], off: larger - 0.2 }),
    ...cap('100% total', 'token 3', -60, 0, { align: 'right', ink: GOLD, size: 64, spot: [GX - 0.85, GY - 0.85, HIGH - 0.5], off: ROOF_END + 1 }), ...cap('probability: how likely it comes next', 'token 4', -890, -95, { off: will4 - 0.1, align: 'left', size: 58, lines: ['probability:', 'how likely it', 'comes next'] }), ...cap('·Williams 75 %', 'token 5', 60, 0, { align: 'left', on: FIELDUP + 1.5, off: ROOF_END + 1, spot: [wx + 0.42, wy - 0.42, HIGH * 0.7466 - 0.35], size: 80, ink: GOLD }),
]
