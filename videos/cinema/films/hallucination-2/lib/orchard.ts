// The place: a ring of 366 apple trees on a hill over a sea of fog. Trees are sprites of numbers (plates/trees.png) on two shells, and
// those near the eye turn to it. The season of a tree is a row of the texture `year`, so an event can change it.
import { image, letters, numbers, picture, shader, type Node, type ShaderCamera } from 'vizmatic/stage'
import { angleOf, DAYS, GAP, ground, KNOLL, KNOLL_R, MONTHS, columnAt, partsOf, R, SEASON, spot, STEP } from './year'
import { clamp } from './times'

const n = (v: number) => (Number.isInteger(v) ? `${v}.0` : String(v))
export type V3 = readonly [number, number, number]
/** The light of an hour. */
export interface Hour { toSun: V3; sun: V3; top: V3; mid: V3; warm: V3; cold: V3; amb: V3; fog: V3; haze: number }
export const unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] }

export const WORLD = /* glsl */ `
const float R = ${n(R)}, STEP = ${n(STEP)}, GAP = ${n(GAP)}, KNOLL = ${n(KNOLL)}, KR2 = ${n(1 / KNOLL_R ** 2)}, TREE = 2.5, TREEX = 1.9;
float ang(vec2 p) { float a = atan(-p.x, -p.y); return a < 0.0 ? a + 6.2831853 : a; }
vec4 yr(float d, float row_) { return textureLod(year, vec2((d + 0.5) / 366.0, (row_ + 0.5) / 5.0), 0.0); }
vec4 yrAt(float i, int row_) { return texelFetch(year, ivec2(int(i), row_), 0); }
vec2 spotOf(float day, float r) { float a = GAP + (day + 0.5) * STEP; return -r * vec2(sin(a), cos(a)); }
float gh(vec2 p) { vec2 g = p + vec2(0.0, R); float q = dot(g, g) * KR2, r = max(0.0, length(p) - R - 9.0); return KNOLL / (1.0 + q * q) - 0.55 * (sqrt(r * r + 64.0) - 8.0); }
vec3 gn(vec2 p) { vec2 e = vec2(0.06, 0.0); return normalize(vec3(gh(p - e.xy) - gh(p + e.xy), gh(p - e.yx) - gh(p + e.yx), 0.12)); }

// ── The sky, the hills far away, and the fog in the valley ──────────────────
vec3 skyOf(vec3 d) {
    float e = max(d.z, 0.0), s = 0.5 + 0.5 * dot(normalize(d.xy + 1e-5), normalize(toSun.xy)), near_ = pow(s, 5.0);
    vec3 c = mix(mix(cold, warm, near_), mid, smoothstep(0.0, 0.24, e)); c = mix(c, top, smoothstep(0.10, 0.75, e));
    float g = max(dot(d, toSun), 0.0);
    return c + SUN * (0.05 * pow(g, 10.0) + 0.20 * pow(g, 90.0) + 2.0 * pow(g, 1800.0));
}
/** The fog in the valley: a sea with waves of light. */
vec3 fogSea(vec3 o, vec3 d, out float t) {
    t = (-17.0 - o.z) / d.z; vec3 p = o + d * t; float s = 0.5 + 0.5 * dot(normalize(d.xy), normalize(toSun.xy)), l = length(p.xy - o.xy), far_ = exp(-l * 0.0016);
    vec2 q = p.xy * vec2(1.0, 1.0) + time * 0.5, k = normalize(toSun.xy) * 14.0; float w = l * 0.0009;
    float a = tileFbm(vec3(q * 0.0042, 1.0), 9, w * 0.004), b = tileFbm(vec3(q * 0.021 + 3.0, 2.0), 6, w * 0.02), e = tileFbm(vec3((q + k) * 0.0042, 1.0), 9, w * 0.004) + 0.45 * tileFbm(vec3((q + k * 0.4) * 0.021 + 3.0, 2.0), 6, w * 0.02), g = a + 0.45 * b;
    vec3 c = fog_ * (0.86 + 1.15 * g) + (SUN * 0.30 + warm * 0.20) * smoothstep(0.0, 0.20, g - e) * (0.4 + 0.6 * s) + warm * 0.22 * pow(s, 3.0);
    return mix(mix(cold, warm, pow(s, 4.0)) * 0.86, c, far_);
}
vec3 backdrop(vec3 o, vec3 d, out float t) {
    float ln = length(d.xy), e = d.z / ln, s = 0.5 + 0.5 * dot(d.xy / ln, normalize(toSun.xy)); vec2 az = d.xy / ln; vec3 c; t = 9e4;
    if (d.z < -0.0004) c = fogSea(o, d, t);
    else {
        c = skyOf(d); float st = smoothstep(0.075, 0.020, top.z) * smoothstep(0.02, 0.20, d.z); if (st > 0.0) { vec3 sg = d * 150.0, si = floor(sg); float sh = hash(vec2(si.x + si.z * 57.3, si.y + si.z * 113.7)), sd_ = length(fract(sg) - 0.5); c += vec3(0.85, 0.92, 1.0) * st * smoothstep(0.9955, 1.0, sh) * 1.6 * smoothstep(0.42, 0.06, sd_); }
        vec2 q = d.xy / (d.z + 0.10); float f = tileFbm(vec3(q * vec2(0.17, 0.30) + 2.0, 0.7), 6), f2 = tileFbm(vec3(q * vec2(0.10, 0.45) + 7.0, 2.7), 6);
        float lo = smoothstep(0.06, 0.34, f + 0.02) * smoothstep(0.02, 0.12, e) * smoothstep(1.2, 0.25, e), hi = smoothstep(0.02, 0.40, f2) * smoothstep(0.08, 0.30, e);
        vec3 lit_ = mix(mix(cold, mid, 0.6) * 1.25, warm * 1.15 + SUN * 0.08, pow(s, 4.0));
        c = mix(c, mix(lit_, mid * 0.6, 0.45 * smoothstep(0.0, 0.5, f)), 0.55 * lo); c = mix(c, lit_ * 0.92, 0.24 * hi);
    }
    // Ridges that rise out of the fog, one behind the other.
    vec3 air_ = mix(cold, warm, pow(s, 4.0)) * 0.86;
    if (abs(e) < 0.30) for (int k = 0; k < 4; k++) {
        float u = float(k), dist = k == 0 ? 11000.0 : k == 1 ? 3600.0 : k == 2 ? 1300.0 : 480.0, high = k == 0 ? 2350.0 : k == 1 ? 560.0 : k == 2 ? 150.0 : 34.0;
        float big = tile(vec3(az * (0.50 + 0.16 * u), 9.0 + 1.7 * u)).x, mid_ = tileFbm(vec3(az * (2.3 + 1.1 * u), 3.0 + 2.1 * u), 8), fir_ = k > 1 ? abs(tile(vec3(az * (60.0 + 30.0 * (3.0 - u)), 5.0 + u)).w) * (k == 3 ? 5.0 : 9.0) : 0.0;
        float crest_ = k < 2 ? 0.40 * (0.5 - abs(tile(vec3(az * (5.0 + 3.0 * u), 14.0 + u)).x)) + 0.22 * (0.5 - abs(tile(vec3(az * (14.0 + 6.0 * u), 17.0 + u)).x)) - 0.20 : 0.0, rise_ = max(0.0, (k == 0 ? 0.42 : k == 3 ? 0.02 : 0.30) + 1.1 * big + (k < 2 ? 0.40 : 0.62) * mid_ + crest_), top_ = -17.0 + high * rise_ + fir_ * smoothstep(0.02, 0.10, rise_), h = (top_ - o.z) / dist, base = (-17.0 - o.z) / dist;
        float m = smoothstep(h + 0.0012, h - 0.0012, e) * (k < 2 ? smoothstep(base - 0.002, base + 0.004, e) : smoothstep(base - 0.002, base + 0.35 * (h - base) + 0.004, e)); if (m <= 0.0) continue;
        float alt = clamp((e - base) / max(h - base, 0.002), 0.0, 1.0), slope = tile(vec3(az * (12.0 + 5.0 * u), e * 26.0 + u)).x; vec3 rock = (amb * vec3(0.30, 0.34, 0.38) + SUN * 0.05 * s) * (0.75 + 0.9 * slope);
        if (k < 2) { float cap = smoothstep(k == 0 ? 0.42 : 0.80, k == 0 ? 1.0 : 1.15, alt + 0.16 * slope); rock = mix(rock * 1.15, amb * 0.92 + warm * 0.22 * pow(s, 2.0), cap * 0.85); rock = mix(air_, rock, smoothstep(-0.10, 0.62, alt)); }
        c = mix(c, mix(rock, air_, k == 0 ? 0.34 : k == 1 ? 0.22 : k == 2 ? 0.24 : 0.08), m);
    }
    return c;
}
vec3 haze(vec3 c, vec3 d, float t) { float s = 0.5 + 0.5 * dot(normalize(d.xy + 1e-5), normalize(toSun.xy)), k = 1.0 - exp(-max(t - 6.0, 0.0) * hazeOf); return mix(c, mix(mix(cold, mid, 0.3), warm, pow(s, 4.5)) * 0.82, k); }

// ── The drum is a zoetrope: light comes out of its slots and sweeps over what is there ─
const float SLOTS = 36.0;
float zoeOne(vec3 p, vec4 z) {
    vec2 e = p.xy - z.xy; float r = length(e); if (z.w < 0.001 || r < z.z + 0.02 || r > 90.0) return 0.0;
    float hs = z.z < 3.0 ? 1.2 : 1.5, k = r / z.z, lo = hs * (0.63 - 0.40 * k), hi = hs * (0.63 + 0.137 * k), sf = 0.04 + 0.05 * k, f = abs(fract((atan(e.x, e.y) - spin) / 6.2831853 * SLOTS) - 0.5), so = 0.035 + 0.011 * k;
    return z.w * smoothstep(0.15 + so, 0.15 - so, f) * smoothstep(lo - sf, lo + sf, p.z) * smoothstep(hi + sf, hi - sf, p.z) * 5.0 / (r - z.z + 6.0);
}
float zoe(vec3 p) { float q = zoeOne(p, zoes[0]); if (zoes[1].w > 0.001) q += zoeOne(p, zoes[1]); return q; }
const vec3 LAMP = vec3(1.0, 0.70, 0.34);
/** Lanterns: gold, ember and cold. */
vec3 lampLight(vec3 p, vec3 nn, float wrap) {
    vec3 c = vec3(0.0); for (int i = 0; i < lampsCount; i++) { vec4 l = lamps[i]; if (l.w <= 0.0) break; float kind = floor(l.w / 10.0), pw = l.w - 10.0 * kind; vec3 e = l.xyz - p; float q = dot(e, e); c += (kind < 0.5 ? vec3(1.0, 0.56, 0.18) : kind < 1.5 ? vec3(0.75, 0.085, 0.02) : vec3(0.22, 0.46, 1.10)) * pw * max((dot(nn, e) / sqrt(q) + wrap) / (1.0 + wrap), 0.0) / (0.12 + q); }
    return c;
}
/** Mist over the meadow, and the bars of light in it. */
vec3 misty(vec3 o, vec3 d, float tMax, vec3 c) {
    if (mistOn < 0.001) return c;
    float far_ = min(tMax, 170.0), H = 1.5, z0 = max(o.z, 0.0), z1 = max(o.z + d.z * far_, 0.0), dz = z1 - z0, m = abs(dz) > 0.02 ? H * (exp(-z0 / H) - exp(-z1 / H)) / dz : exp(-z0 / H), s = 0.5 + 0.5 * dot(normalize(d.xy + 1e-5), normalize(toSun.xy));
    c = mix(mix(mix(cold, mid, 0.3), warm, pow(s, 4.0)) * 0.80, c, exp(-mistOn * far_ * max(m, 0.0) * 0.026));
    float tA = 0.05, tB = min(tMax, 60.0), top_ = 3.6; if (d.z > 1e-3) { if (o.z > top_) return c; tB = min(tB, (top_ - o.z) / d.z); } else if (o.z > top_) tA = max(tA, (top_ - o.z) / min(d.z, -1e-3));
    float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), q = b * b - a * (dot(o.xy, o.xy) - 900.0); if (q <= 0.0) return c; tA = max(tA, (-b - sqrt(q)) / a); tB = min(tB, (-b + sqrt(q)) / a); if (tB <= tA) return c;
    float dt = (tB - tA) / 12.0, sum = 0.0;
    for (int i = 0; i < 12; i++) { vec3 p = o + d * (tA + (float(i) + random(9)) * dt); float zz = zoe(p); if (zz <= 0.0) continue; float den = exp(-max(p.z, 0.0) / H) * max(0.25, 0.85 + 1.1 * tile(vec3(p.xy * 0.14 + time * 0.04, p.z * 0.35 + time * 0.03)).x); vec2 l2 = zoes[1].w > 0.001 && length(p.xy - zoes[1].xy) < length(p.xy - zoes[0].xy) ? normalize(p.xy - zoes[1].xy) : normalize(p.xy - zoes[0].xy); sum += smoothstep(0.6, 4.5, length(p - o)) * zz * den * (0.40 + 1.5 * pow(max(dot(vec3(l2, 0.0), -d), 0.0), 3.0)) * dt; }
    return c + LAMP * sum * mistOn * 0.17;
}
// ── The ground ──────────────────────────────────────────────────────────────
float meetGround(vec3 o, vec3 d) {
    float tp = d.z < -1e-4 ? -o.z / d.z : 1e5, tk = 1e5;
    vec2 g = o.xy + vec2(0.0, R); float a = dot(d.xy, d.xy), b = dot(g, d.xy), q = b * b - a * (dot(g, g) - 1296.0);
    if (q > 0.0) {
        float s = sqrt(q), t0 = max((-b - s) / a, 0.02), t1 = (-b + s) / a; if (d.z < 0.0) t1 = min(t1, (-1.0 - o.z) / d.z);
        if (o.z > KNOLL && d.z < 0.0) t0 = max(t0, (KNOLL + 0.01 - o.z) / d.z);
        if (t1 > t0) {
            float last = t0, h0 = 1.0; bool in_ = false;
            for (int i = 0; i <= 26; i++) { float u = float(i) / 26.0, t = t0 + (t1 - t0) * u * mix(u, 1.0, 0.25); vec3 p = o + d * t; float h = p.z - gh(p.xy); if (h < 0.0) { float lo = last, hi = t; for (int k = 0; k < 7; k++) { float m = 0.5 * (lo + hi); vec3 w = o + d * m; if (w.z < gh(w.xy)) hi = m; else lo = m; } tk = hi; in_ = true; break; } last = t; h0 = h; }
        }
    }
    if (tp < tk) {
        vec3 p = o + d * tp; float l = length(p.xy);
        if (l > R + 8.5) { float t = tp; for (int k = 0; k < 9; k++) { p = o + d * t; float r = max(length(p.xy), 1.0), w = max(0.0, r - R - 9.0), sl = -0.55 * w / sqrt(w * w + 64.0); t += clamp((p.z - gh(p.xy)) / max(0.03, -d.z + sl * dot(p.xy / r, d.xy)), -20.0, 24.0); } p = o + d * t; tp = t > 0.0 && abs(p.z - gh(p.xy)) < 0.25 + t * 0.004 && p.z > -19.0 ? t : 1e5; }
    }
    return min(tp, tk);
}
vec4 turf(vec2 q, float cell, vec2 w) { vec2 f = fract(q / 3.0); vec4 c = textureGrad(grounds, vec2((cell * 1664.0 + 64.0 + f.x * 1536.0) / 4992.0, (64.0 + f.y * 1536.0) / 1664.0), vec2(w.x * 0.10256, 0.0), vec2(0.0, w.y * 0.30769)); return c.a > 0.003 ? vec4(toScreen(c.rgb / c.a), c.a) : vec4(0.0); }
vec3 fallen(float id) { return id < 0.34 ? mix(vec3(0.62, 0.36, 0.05), vec3(0.50, 0.20, 0.03), id * 3.0) : id < 0.72 ? mix(vec3(0.55, 0.15, 0.025), vec3(0.36, 0.07, 0.02), (id - 0.34) * 2.6) : mix(vec3(0.30, 0.15, 0.05), vec3(0.16, 0.09, 0.045), (id - 0.72) * 3.5); }
/** How much of the sun comes through the trees to a place. */
float sunTrees(vec3 p) {
    float a = dot(toSun.xy, toSun.xy), b = dot(p.xy, toSun.xy), c = dot(p.xy, p.xy) - R * R, q = b * b - a * c, open = 1.0; if (q < 0.0) return 1.0;
    for (int k = 0; k < 2; k++) {
        float t = (-b + (k == 0 ? -1.0 : 1.0) * sqrt(q)) / a; if (t < 0.05) continue;
        vec3 w = p + toSun * t; float f = (ang(w.xy) - GAP) / STEP, i = floor(f); if (i < 0.0 || i > 365.0) continue;
        float h = (w.z - gh(w.xy)) / TREE; if (h < 0.0 || h > 3.0) continue;
        vec4 y = yrAt(i, 0); float u = abs(f - i - 0.5) * 0.8, soft = 0.03 + 0.016 * t, wc = 0.50 * (1.0 - (h - 0.6) / 2.7), crown = smoothstep(wc + soft + 0.10, wc - soft - 0.12, u) * 1.0 * smoothstep(0.5, 0.75, h) * clamp(0.20 + 0.62 * y.y + 0.3 * y.z + 0.15 * y.x, 0.0, 0.85), stem_ = smoothstep(0.035 + soft, 0.035 - soft * 0.4, u) * clamp(0.05 / soft, 0.0, 1.0);
        open *= 1.0 - max(crown, stem_) * exp(-t * 0.022);
    }
    return open;
}
vec3 beamOnGround(vec3 p) { vec3 c = vec3(0.0); float l = length(p.xy); for (int i = 0; i < litsCount; i++) { vec4 b = lits[i]; if (b.z <= 0.0) break; vec2 bd = normalize(b.xy); float al = dot(p.xy, bd), d = abs(p.x * bd.y - p.y * bd.x); c += 0.6 * b.z * smoothstep(3.0, 6.0, al) * smoothstep(R + 2.0, R - 1.0, al) * (0.10 / (0.30 + d * d * 1.3)); vec2 e = p.xy - b.xy; c += b.z * 0.9 / (1.2 + dot(e, e) * 0.9); } return c * vec3(1.0, 0.74, 0.40) * smoothstep(1.4, 0.4, gh(p.xy)); }
/** The light of a beam on what is under it. */
vec3 beamsFloor(vec3 p) { float q = 0.0; int nb = min(beamsCount, 12); for (int i = 0; i < nb; i++) { vec4 b = beams[i]; if (b.w <= 0.0) break; vec2 dir = vec2(-sin(b.x), -cos(b.x)); float al = dot(p.xy, dir), end_ = DRUM + (R - 0.10 - beamR[i] - DRUM) * b.z, off = abs(p.x * dir.y - p.y * dir.x); if (al < DRUM || al > end_ + 1.0) continue; float hb = mix(0.8, b.y, clamp((al - DRUM) / (R - DRUM), 0.0, 1.0)) - p.z, q2 = off * off + max(hb, 0.15) * max(hb, 0.15); q += b.w * 0.16 / (0.10 + q2) * smoothstep(end_ + 1.0, end_ - 0.5, al); } return vec3(1.0, 0.74, 0.40) * q * beamFloor; }
float GLASSY;
vec3 groundLight(vec3 p, vec3 rd, float t) {
    vec3 nn = gn(p.xy); float l = length(p.xy), foot = footprint(t), wide = foot / clamp(-dot(rd, nn), 0.06, 1.0); vec4 w1 = tile(vec3(p.xy * 0.055, 1.0), wide * 0.055), w2 = tile(vec3(p.xy * 0.31, 2.0), wide * 0.31), w3 = tile(vec3(p.xy * 1.7, 3.0), wide * 1.7);
    float day = (ang(p.xy) - GAP) / STEP - 0.5 + 26.0 * w1.x + 9.0 * w2.x; vec4 y0 = yr(day, 0.0), y1 = yr(day, 1.0), y3 = yr(day, 3.0);
    vec2 fw = vec2(foot, wide);
    // Grass: near the eye it has a height.
    float relief = smoothstep(16.0, 7.0, t); vec2 q = p.xy; vec4 g;
    if (relief > 0.01) { vec2 step_ = rd.xy / max(-rd.z, 0.16) * 0.085 * relief; q -= step_; for (int k = 0; k < 9; k++) { float z = 1.0 - (float(k) + random(5)) / 9.0; vec2 at = p.xy - step_ * z; g = turf(at, 0.0, fw); q = at; if ((g.a - 0.25) / 0.75 > z) break; } } else g = turf(q, 0.0, fw);
    float blade = mix(0.62, g.g, smoothstep(70.0, 16.0, t)), gid = mix(0.5, g.b, smoothstep(50.0, 12.0, t));
    vec4 w4 = tile(vec3(p.xy * 0.85, 5.0), wide * 0.85); vec3 c = y3.rgb * (0.62 + 0.50 * blade) * (1.0 + 0.45 * w2.x + 0.35 * w1.x + 0.40 * w3.x + 0.30 * w4.x) * mix(vec3(0.82, 0.88, 0.78), vec3(1.22, 1.12, 1.10), gid); float gloss = 0.0;
    // A walk of fine gravel inside of the ring, and the earth at the feet of the trees.
    float way = max(smoothstep(0.85, 0.55, abs(l - R + 3.1 + 0.25 * w2.x)), smoothstep(hub + 0.5, hub - 0.3, l + 0.5 * w2.x)), bed = smoothstep(0.75, 0.35, abs(l - R) + 0.30 * w3.x);
    c *= 1.0 + 0.20 * smoothstep(-0.35, 0.35, sin(l * 1.45)) * smoothstep(R - 3.0, R - 5.0, l) - 0.05; c = mix(c, vec3(0.45, 0.415, 0.36) * (1.0 + 0.15 * w3.w + 0.30 * tile(vec3(p.xy * 9.0, 4.0), wide * 9.0).x), way * 0.9); c = mix(c, vec3(0.085, 0.062, 0.045) * (1.0 + 0.8 * w3.x), bed * 0.8);
    // What fell.
    float near_ = exp(-abs(l - R + 0.4) / 2.6); float dens = y1.y * clamp(0.20 + 1.1 * near_ + 0.5 * w2.x, 0.0, 1.0);
    if (dens > 0.01) { vec4 f = turf(p.xy * 1.0 + 0.4, 1.0, fw), f2 = turf(turn(p.xy, 1.1) * 0.83 + 1.7, 1.0, fw); float soft = mix(0.04, 0.9, smoothstep(5.0, 30.0, t)), a2 = f2.a * clamp((dens * 0.8 * (1.0 + soft) - f2.b) / soft, 0.0, 1.0), a1 = f.a * clamp((dens * (1.0 + soft) - f.b) / soft, 0.0, 1.0); c = mix(c, fallen(fract(f2.b * 7.3)) * (0.22 + 0.62 * f2.g), a2); c = mix(c, fallen(fract(f.b * 5.7)) * (0.35 + 0.80 * f.g), a1); }
    float pd = y1.z * clamp(0.10 + 1.0 * exp(-abs(l - R + 0.2) / 3.4), 0.0, 1.0); if (pd > 0.01) { vec4 f = turf(p.xy * 1.1, 2.0, fw); float soft = mix(0.05, 0.9, smoothstep(5.0, 26.0, t)); c = mix(c, mix(vec3(0.86, 0.80, 0.79), vec3(0.80, 0.50, 0.55), fract(f.b * 9.1)), f.a * clamp((pd * (1.0 + soft) - f.b) / soft, 0.0, 1.0)); }
    // Snow.
    float sn = smoothstep(0.0, 0.34, y0.x * 1.45 - 0.36 + 0.55 * w2.x + 0.22 * w3.x - 0.30 * (g.a - 0.25) * relief);
    vec3 N = normalize(nn + vec3(0.22 * w3.y + 0.10 * w2.y, 0.22 * w3.w + 0.10 * w2.w, 0.0) * mix(1.0, 0.8, sn) * mix(1.0, 0.3, way) * fine(t, 0.4));
    if (sn > 0.0) { vec4 s1 = tile(vec3(p.xy * 0.9, 6.0), wide * 0.9), s2 = tile(vec3(p.xy * 7.0, 7.0), wide * 7.0); vec3 sN = normalize(nn + vec3(s1.y, s1.w, 0.0) * 0.14 + vec3(s2.y, s2.w, 0.0) * 0.10 * fine(t, 0.15)); N = normalize(mix(N, sN, sn)); c = mix(c, vec3(0.80, 0.85, 0.93) * (1.0 + 0.10 * s1.x), sn); }
    float sun = sunTrees(p), open = 1.0 - 0.42 * exp(-sq(l - R) * 1.6) - 0.12 * exp(-abs(l - R) * 0.5), nl = max(dot(N, toSun), 0.0);
    // Grass takes the low sun with its blades.
    nl = mix(max(nl, 0.34 * smoothstep(-0.02, 0.12, toSun.z)), nl, sn);
    vec3 light_ = SUN * nl * sun + amb * (0.65 + 0.35 * N.z) * open * mix(blade * 0.45 + 0.60, 1.0, sn) + warm * 0.10;
    float wd = waveU.x - ((ang(p.xy) - GAP) / STEP - 0.5); c *= light_ + beamOnGround(p) + LAMP * zoe(p + vec3(0.0, 0.0, 0.12)) * (0.45 + 0.9 * mix(blade, 0.8, sn)) * 1.15 + (lampsCount > 1 ? lampLight(p, N, 0.25) : vec3(0.0)) + beamsFloor(p) + (amb * 0.9 + vec3(0.55, 0.42, 0.26)) * waveU.y * (exp(-max(wd, 0.0) * 0.045) * smoothstep(-5.0, 4.0, wd) + 2.0 * exp(-sq(wd / 5.0))) * smoothstep(0.0, 26.0, (ang(p.xy) - GAP) / STEP) * smoothstep(366.0, 340.0, (ang(p.xy) - GAP) / STEP) * smoothstep(3.0, 14.0, l) * smoothstep(R + 6.0, R, l);
    if (sn > 0.5) { float sp = hash(floor(p.xy * 260.0)); c += (SUN * sun * 0.7 + amb * 0.35) * step(0.9965, sp) * fine(t, 0.012) * 2.0; }
    return c;
}

// ── The trees ───────────────────────────────────────────────────────────────
void put(inout vec4 acc, vec3 c, float a) { a = min(a, 1.0); acc.rgb += (1.0 - acc.a) * a * c; acc.a += (1.0 - acc.a) * a; }
vec4 cellOf(float col, float v, vec2 q, vec2 w) { vec2 uv = vec2((col + 0.5 + clamp(q.x, -0.56, 0.56) * 0.875) / 7.0, (v + 1.0 - (q.y + 0.06) * 0.3125) * 0.5); vec4 c = textureGrad(trees, uv, vec2(w.x * 0.125, 0.0), vec2(0.0, w.y * 0.15625)); return c.a > 0.004 ? vec4(toScreen(c.rgb / c.a), c.a) : vec4(0.0); }
vec3 leafColor(float hue, float id) {
    vec3 fresh = vec3(0.25, 0.40, 0.06), deep = vec3(0.060, 0.155, 0.022), late = vec3(0.15, 0.19, 0.03), c = mix(fresh, deep, smoothstep(0.0, 0.30, hue)); c = mix(c, late, smoothstep(0.40, 0.58, hue)); c *= 0.78 + 0.5 * id;
    float turn_ = clamp((hue - 0.56) / 0.40 * 1.6 - 0.6 * fract(id * 5.3), 0.0, 1.0); vec3 a = fract(id * 3.7) < 0.45 ? vec3(0.80, 0.45, 0.04) : fract(id * 3.7) < 0.8 ? vec3(0.72, 0.21, 0.025) : vec3(0.46, 0.05, 0.02);
    return mix(c, a, turn_);
}
/** A tree as a card: q is the place on it in meters of the sprite, x its way to the right, toE the way to the eye. */
void tree(float i, vec2 q, vec2 w, vec3 x, vec3 toE, vec3 at, inout vec4 acc) {
    vec4 y0 = yrAt(i, 0), y1 = yrAt(i, 1), y2 = yrAt(i, 2); float h = hash(i + 0.5), m = h < 0.5 ? 1.0 : -1.0, v = fract(h * 7.0) < 0.5 ? 0.0 : 1.0; vec2 s = vec2(q.x * m, q.y); s.x += m * 0.012 * wind * q.y * q.y * sin(time * 2.1 + i * 0.9 + q.y * 1.5);
    float lod = log2(max(w.x, w.y) * 490.0 + 1e-4), so = mix(0.05, 0.8, clamp((lod - 1.0) / 4.0, 0.0, 1.0)), sx = dot(toSun, x), sf = dot(toSun, toE), sunIn = sunTreesAt(at, i), lit = y1.w, full_ = 1.0 + 0.30 * smoothstep(2.4, 5.0, lod), vol = mix(0.42, 1.18, smoothstep(0.55, 2.55, q.y)) * mix(0.66, 1.0, smoothstep(0.02, 0.34, abs(q.x))), top_ = smoothstep(1.4, 2.7, q.y);
    vec3 under = SUN * sunIn, amb_ = amb * (1.0 + 1.3 * y2.y) + vec3(0.60, 0.46, 0.28) * y2.y; vec4 c; float wet = 1.0 - 0.35 * y1.y;
    #define THERE(amount, id) clamp(((amount) * (1.0 + so) - (id)) / so, 0.0, 1.0) * full_
    #define NL(c) max(0.0, (c.r * 2.0 - 1.0) * m * sx + 0.80 * max(0.0, 1.0 - abs(c.r * 2.0 - 1.0)) * sf + (c.g - 0.35) * 1.2 * toSun.z + 0.12)
    vec2 toC = -normalize(at.xy); float tx_ = dot(toC, x.xy), tf_ = dot(toC, toE.xy); vec3 glow_ = vec3(1.0, 0.66, 0.30) * lit * (0.10 + 0.90 * exp(-abs(q.x) * 3.2) * smoothstep(2.6, 0.5, q.y)); glow_ += LAMP * zoe(at) * 1.5; if (lampsCount > 1) glow_ += lampLight(at, toE, 0.8) * 0.5;
    #define GL(c) (0.10 + 1.25 * max(0.0, (c.r * 2.0 - 1.0) * m * tx_ + 0.55 * tf_))
    if (y2.x > 0.02) {
        float wd_ = sin(1.5708 * y2.x); vec2 pq = vec2(q.x * TREEX / wd_, (q.y - 0.47) * TREE), hs = vec2(0.205, 0.098); if (abs(pq.x) < hs.x + 0.006 && abs(pq.y) < hs.y + 0.006) {
            float wm = w.x * TREEX, e = sdRoundBox(pq, hs, 0.024), aa = max(wm * 0.8, 0.0012), in_ = smoothstep(aa, -aa, e); vec3 pc = vec3(0.10, 0.11, 0.12);
            if (tf_ > 0.0) { vec4 y4 = yrAt(i, 4); pc = mix(vec3(0.84, 0.84, 0.80), vec3(0.02, 0.03, 0.06), smoothstep(aa, -aa, abs(e + 0.018) - 0.0035)); if (wm < 0.016) { vec2 tq = pq / 0.080; tq.x *= sign(dot(vec3(-toE.y, toE.x, 0.0), x)); float g_ = min(tag(int(y4.x + 0.5), tq - vec2(-1.32, 0.0)), tag(31 + int(y4.y + 0.5), tq - vec2(0.80, 0.0))) * 0.080 + 9.0 * step(y4.z, 0.5); if (y4.w > 0.5) { pc = mix(pc, vec3(0.50, 0.52, 0.55), 0.8); g_ = tag(int(y4.w + 42.5), tq) * 0.080; } pc = mix(pc, vec3(0.012, 0.018, 0.045), smoothstep(aa, -aa, g_)); } }
            put(acc, pc * (amb_ * 1.15 + under * 0.7 * max(0.0, sf) + glow_ * 0.6 + vec3(1.0, 0.9, 0.7) * pow(y2.y, 2.0) * 0.8), in_);
        }
    }
    if (y0.z > 0.01) { c = cellOf(5.0, v, s, w); if (c.a > 0.0) { float there = c.a * THERE(y0.z, c.b); vec3 col = c.r > 0.93 ? vec3(0.80, 0.60, 0.10) : mix(vec3(0.94, 0.90, 0.88), vec3(0.86, 0.36, 0.46), clamp(c.r * 1.05 + 0.5 * (1.0 - smoothstep(0.0, 0.5, y0.z)), 0.0, 1.0)); put(acc, col * (under * (0.16 + 0.50 * max(0.0, (c.g - 0.4) * 1.6 * (0.3 + 0.7 * max(sf, 0.0))) + 0.28 * max(0.0, -sf) * c.g) + amb_ * (0.35 + 0.75 * c.g) + glow_ * (0.4 + c.g)), there); } }
    for (int k = 0; k < 2; k++) {
        if (y0.y > 0.003 && acc.a < 0.985) { c = cellOf(k == 0 ? 4.0 : 3.0, v, s, w); if (c.a > 0.0) { float there = c.a * THERE(y0.y, c.b); vec3 col = leafColor(y1.x, c.b); put(acc, col * (under * (0.55 * NL(c) + 0.06) * mix(0.55, 1.25, top_) * mix(0.75, 1.0, vol) + amb_ * (0.20 + 1.15 * c.g) * vol * (k == 0 ? 1.0 : 0.72) + glow_ * (0.5 + 2.2 * c.g)) + col * glow_ * vec3(1.3, 0.9, 0.3) * 1.2 + col * vec3(1.15, 1.05, 0.45) * under * max(0.0, -sf * 0.75 + 0.10) * (0.25 + 1.0 * c.g) + (under * 0.05 * max(0.0, sf) + amb_ * 0.03) * c.g * c.g, there * 0.98); } }
        if (k == 0 && y0.w > 0.01 && acc.a < 0.985) { c = cellOf(6.0, v, s, w); if (c.a > 0.0) { float there = c.a * THERE(y0.w, c.b); vec3 col = mix(vec3(0.20, 0.30, 0.05), mix(vec3(0.55, 0.035, 0.02), vec3(0.62, 0.22, 0.04), smoothstep(0.55, 0.95, c.r + 0.2 * fract(c.b * 9.0))), y2.w); put(acc, col * (under * 0.8 * NL(c) + amb_ * (0.2 + 0.8 * c.g) + glow_ * c.g) + (under * 0.5 + amb_ * 0.15) * smoothstep(0.80, 0.95, c.g) * smoothstep(0.35, 0.10, abs(c.r - 0.5 - 0.25 * sx)), there); } }
    }
    if (y0.x > 0.01 && acc.a < 0.985) { c = cellOf(1.0, v, s, w); if (c.a > 0.0) { float there = min(1.0, c.a * THERE(y0.x, c.b) * (1.0 + 0.5 * smoothstep(2.4, 4.0, lod))); put(acc, vec3(0.80, 0.87, 0.97) * (under * (0.75 * NL(c) + 0.10) + amb_ * (0.30 + 0.75 * c.g) * mix(0.75, 1.1, vol) + glow_ * (0.3 + c.g)), there); } }
    if (acc.a < 0.985) { c = cellOf(0.0, v, s, w); if (c.a > 0.0) put(acc, vec3(0.145, 0.112, 0.088) * wet * (0.65 + 0.7 * c.g) * (under * 0.95 * NL(c) + amb_ * (0.25 + 0.75 * c.g) + glow_ * 2.4 * GL(c)), c.a); }
    if (y0.y > 0.003 && acc.a < 0.985) { c = cellOf(2.0, v, s, w); if (c.a > 0.0) { float there = c.a * THERE(y0.y, c.b); vec3 col = leafColor(y1.x, c.b) * 0.72; put(acc, col * (under * 0.30 * NL(c) + amb_ * (0.06 + 0.60 * c.g) + glow_ * 0.6 * c.g) + col * vec3(1.15, 1.05, 0.45) * under * max(0.0, -sf) * (0.2 + 0.8 * c.g), there); } }
}
/** Two trees of three stand in the shade of others when the sun is low. */
float sunTreesAt(vec3 at, float i) { float a = dot(toSun.xy, toSun.xy), b = dot(at.xy, toSun.xy), q = b / a; if (b > 0.0) return 1.0; vec3 w = at - toSun * (2.0 * q); float h = (w.z - gh(w.xy)) / TREE; if (h > 3.0) return 1.0; float f = (ang(w.xy) - GAP) / STEP, j = floor(f); if (j < 0.0 || j > 365.0) return 1.0; vec4 y = yrAt(j, 0); return 1.0 - clamp(0.25 + 0.5 * y.y + 0.25 * y.z, 0.0, 0.8) * smoothstep(3.0, 2.2, h); }
void shell(vec3 o, vec3 d, float rad, float par, float far_, float tMax, inout vec4 acc, inout float tF) {
    float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), q = b * b - a * (dot(o.xy, o.xy) - rad * rad); if (q <= 0.0) return;
    float t = (-b + far_ * sqrt(q)) / a; if (t < 0.05 || t > tMax) return;
    vec3 p = o + d * t; float f = (ang(p.xy) - GAP) / STEP, i = 2.0 * floor((f + 0.5 - par) * 0.5) + par; if (i < 0.0 || i > 365.0) return;
    vec2 foot = spotOf(i, rad); float rs_ = (0.88 + 0.20 * hash(i + 3.3)) * mix(0.64, 1.0, smoothstep(0.0, 7.0, min(i, 365.0 - i))), k = TREE * rs_, kx = TREEX * rs_, z = (p.z - gh(foot)) / k; if (z < -0.06 || z > 3.0) return;
    vec4 own_ = yrAt(i, 2); if (own_.z > 0.5) return; z /= 1.0 + 0.30 * min(own_.y, 1.2);
    float u = (f - i - 0.5) * 0.8 / kx; if (abs(u) > 0.56) return;
    vec2 rn = p.xy / rad; float cs = abs(dot(d.xy, rn)) / sqrt(a), fp = footprint(t) / k, fx = footprint(t) / kx; vec3 toE = vec3(rn * (far_ > 0.0 ? -1.0 : 1.0), 0.0), x = vec3(-rn.y * -1.0, rn.x * -1.0, 0.0);
    x = vec3(rn.y, -rn.x, 0.0);
    float before = acc.a; tree(i, vec2(u, z), vec2(fx / max(cs, 0.12), fp), x, toE, p, acc); if (before < 0.5 && acc.a >= 0.5 || before <= 0.0 && acc.a > 0.0) tF = t;
}
/** All trees on a ray, from the front to the back. */
vec4 allTrees(vec3 o, vec3 d, float tMax, out float tF) {
    vec4 acc = vec4(0.0); tF = 1e5; float l = length(d.xy); vec2 dn = d.xy / l;
    for (int k = 0; k < nearsCount; k++) {
        vec4 nt = nears[k]; if (nt.w < -0.5) break;
        vec2 e = nt.xy - o.xy; float al = dot(e, dn); if (al < 0.15 || abs(e.x * dn.y - e.y * dn.x) > 1.2) continue;
        vec2 toE2 = -normalize(nt.xy - eye.xy), xd = vec2(-toE2.y, toE2.x); float t = dot(e, toE2) / dot(d.xy, toE2); if (t < 0.05 || t > tMax) continue;
        vec3 p = o + d * t; float rs_ = (0.88 + 0.20 * hash(nt.w + 3.3)) * mix(0.64, 1.0, smoothstep(0.0, 7.0, min(nt.w, 365.0 - nt.w))), kk = TREE * rs_, kx = TREEX * rs_, z = (p.z - nt.z) / kk, u = dot(p.xy - nt.xy, xd) / kx; if (z < -0.06 || z > 3.0 || abs(u) > 0.56) continue;
        float fp = footprint(t) / kk, before = acc.a; tree(nt.w, vec2(u, z), vec2(footprint(t) / kx, fp), vec3(xd, 0.0), vec3(toE2, 0.0), p, acc); if (before < 0.5 && acc.a >= 0.5 || before <= 0.0 && acc.a > 0.0) tF = t;
        if (acc.a > 0.985) return acc;
    }
    bool outside = dot(o.xy, o.xy) > R * R;
    if (outside) { shell(o, d, R + 0.12, 1.0, -1.0, tMax, acc, tF); if (acc.a < 0.985) shell(o, d, R - 0.12, 0.0, -1.0, tMax, acc, tF); }
    if (acc.a < 0.985) shell(o, d, R - 0.12, 0.0, 1.0, tMax, acc, tF); if (acc.a < 0.985) shell(o, d, R + 0.12, 1.0, 1.0, tMax, acc, tF);
    return acc;
}

// ── Beams, and the amber of the answers that have landed ────────────────────
vec2 segRay(vec3 o, vec3 d, vec3 a, vec3 b) { vec3 u = b - a, w = o - a; float uu = dot(u, u), ur = dot(u, d), uw = dot(u, w), rw = dot(d, w), s = clamp((uw - ur * rw) / max(uu - ur * ur, 1e-5), 0.0, 1.0), t = max(0.0, dot(a + u * s - o, d)); return vec2(length(o + d * t - a - u * s), t); }
vec3 beamLight(vec3 o, vec3 d, float tMax) {
    vec3 c = vec3(0.0);
    for (int i = 0; i < beamsCount; i++) {
        vec4 b = beams[i]; if (b.w <= 0.0) break;
        vec2 dir = vec2(-sin(b.x), -cos(b.x)); vec3 A = vec3(dir * DRUM, 0.80), B = vec3(dir * (R - 0.10 - beamR[i]), b.y), E = mix(A, B, b.z);
        vec2 s = segRay(o, d, A, E); if (s.y > tMax + 0.25) continue;
        float w = max(beamWide, 0.75 * footprint(s.y)), k = beamWide / w;
        c += b.w * (vec3(1.0, 0.86, 0.55) * beamCore * min(1.0, k * 1.6) * exp(-s.x * s.x / (w * w)) + vec3(1.0, 0.66, 0.28) * (0.22 * exp(-s.x * 6.0) + beamHalo * exp(-s.x * 1.0)));
        float hd = length(cross(E - o, d)), ht = dot(E - o, d); if (ht > 0.0 && ht < tMax + 1.2) c += b.w * vec3(1.0, 0.72, 0.36) * (1.1 * exp(-hd * hd * 14.0) + hitGlow * exp(-hd * 2.2));
    }
    return c;
}
const float CR = 0.46, CH = 0.55;
Hit stackHit(vec3 o, vec3 d, out float n_) {
    Hit h; h.found = false; h.t = 1e5; n_ = 0.0;
    for (int i = 0; i < litsCount; i++) {
        vec4 b = lits[i]; if (b.z <= 0.0) break; if (b.w < 0.02) continue;
        vec2 c = b.xy, e = o.xy - c; float a = dot(d.xy, d.xy), bb = dot(e, d.xy), q = bb * bb - a * (dot(e, e) - CR * CR); if (q < 0.0) continue;
        float t = (-bb - sqrt(q)) / a, z0 = gh(c), top = z0 + CH * b.w; vec3 p = o + d * t; vec3 nn = vec3((p.xy - c) / CR, 0.0);
        if (p.z > top && d.z < 0.0) { t = (top - o.z) / d.z; p = o + d * t; if (length(p.xy - c) > CR) continue; nn = vec3(0.0, 0.0, 1.0); } else if (p.z > top || p.z < z0) continue;
        if (t > 0.02 && t < h.t) { h.found = true; h.t = t; h.p = p; h.n = nn; h.id = (p.z - z0) / CH; n_ = b.w; }
    }
    return h;
}
vec3 stackLight(Hit h, vec3 d) {
    bool up = h.n.z > 0.5; float v = (fract(h.id) - 0.5) * 2.0, rim = up ? 0.0 : smoothstep(0.60, 1.0, abs(v)), seam = up ? 0.0 : smoothstep(0.90, 1.0, abs(v)) * fine(h.t, 0.06); vec3 nn = up ? h.n : normalize(h.n + vec3(0.0, 0.0, sign(v) * rim * 0.9)), rf = reflect(d, nn); float cosv = max(dot(-d, nn), 0.0), fr = 0.045 + 0.955 * pow(1.0 - cosv, 5.0);
    vec4 cl = tile(h.p * 2.6); float thr = pow(max(0.0, dot(d, toSun)), 3.0), thin_ = 1.0 - cosv; vec3 deep = vec3(0.95, 0.30, 0.012), pale = vec3(1.0, 0.66, 0.16), tint = mix(deep, pale, clamp(0.25 + 0.75 * thin_ + 0.7 * cl.x + 0.3 * rim, 0.0, 1.0));
    vec3 c = tint * (amb * 0.8 + SUN * (0.30 * max(dot(nn, toSun), 0.0) + 0.55 * thr + 0.12)) + tint * (0.45 + 0.55 * rim + 0.35 * thin_) * amberGlow; c *= 1.0 - 0.55 * seam;
    return c + (rf.z > 0.0 ? skyOf(rf) : amb * 0.4) * fr * (up ? 0.45 : 0.9) + SUN * 1.2 * pow(max(dot(rf, toSun), 0.0), 160.0);
}

// ── The model ───────────────────────────────────────────────────────────────
Hit drumHit(vec3 o, vec3 d, vec3 at, float rad, float high) {
    Hit h; h.found = false; h.t = 1e5; vec2 e = o.xy - at.xy; float a = dot(d.xy, d.xy), b = dot(e, d.xy), q = b * b - a * (dot(e, e) - rad * rad); if (q < 0.0) return h;
    float t = (-b - sqrt(q)) / a, tt = (at.z + high - o.z) / d.z; vec3 p = o + d * tt;
    if (d.z < 0.0 && tt > 0.0 && length(p.xy - at.xy) < rad) { h = Hit(true, tt, p, vec3(0.0, 0.0, 1.0), 1.0); return h; }
    p = o + d * t; if (t > 0.0 && p.z < at.z + high && p.z > at.z - 0.4) h = Hit(true, t, p, vec3((p.xy - at.xy) / rad, 0.0), 2.0);
    return h;
}
/** Dark graphite with slots. Light comes out of them when it runs. */
vec3 drumLight(Hit h, vec3 d, vec3 at, float rad, float high, float run, float count_) {
    vec2 e = h.p.xy - at.xy; float r = length(e), an = atan(e.x, e.y), z = h.p.z - at.z, wide = footprint(h.t); vec3 nn = h.n, t_ = vec3(-e.y, e.x, 0.0) / max(r, 1e-3);
    vec4 gr = tile(vec3(an * rad * 0.6, z * 5.0, r * 3.0), wide * 3.0); vec3 base = vec3(0.024, 0.026, 0.030) * (1.0 + 0.9 * gr.x); vec3 glow_ = vec3(0.0);
    float edge = h.id < 1.5 ? smoothstep(0.10, 0.0, rad - r) : smoothstep(0.07, 0.0, high - z); nn = normalize(mix(nn, normalize(vec3(e / max(r, 1e-3), 1.0)), edge * 0.75));
    if (h.id > 1.5) {
        float u = (an - spin) / 6.2831853 * count_, f = (fract(u) - 0.5) / count_ * 6.2831853 * rad, sl = sdRoundBox(vec2(f, z - 0.50 * high), vec2(count_ > 35.5 && count_ < 36.5 ? 0.105 : 0.075, 0.27 * high), 0.07), aa = max(wide * 1.2, 0.004), in_ = smoothstep(aa, -aa, sl), rim = 0.6 * smoothstep(0.05, 0.0, abs(sl)) * fine(h.t, 0.05), on_ = run * (0.55 + 0.45 * sin(time * 3.0 + floor(u) * 2.4) * sin(time * 1.7 + floor(u) * 1.1));
        base *= 1.0 - 0.9 * in_; nn = normalize(nn + vec3(0.0, 0.0, 0.4) * rim * sign(z - 0.5 * high)); glow_ += vec3(1.0, 0.74, 0.38) * (2.6 * in_ * (0.6 + 0.4 * smoothstep(0.3 * high, -0.3 * high, z - 0.5 * high)) + 0.16 * exp(-max(sl, 0.0) * 7.0)) * on_;
        base *= 1.0 - 0.6 * smoothstep(0.012, 0.0, abs(z - 0.86 * high) - 0.006) * fine(h.t, 0.03);
    } else if (lid > 0.001 && r < rad * 0.80 * lid) { float ro = rad * 0.80 * lid; vec3 p2 = h.p + d * (1.2 / max(-d.z, 0.06)); float r2 = length(p2.xy - at.xy), wall_ = smoothstep(ro - 0.05, ro + 0.05, r2), rg = abs(fract(r2 * 1.9 - time * 0.35) - 0.5), an2 = atan(p2.x, p2.y); return vec3(1.0, 0.56, 0.16) * ((0.16 + 0.75 * smoothstep(0.16, 0.0, rg) * (0.7 + 0.3 * sin(an2 * 40.0)) + 1.2 * exp(-r2 * 1.1)) * (1.0 - 0.6 * wall_) * (0.25 + run) + 0.9 * exp(-abs(ro - r) * 16.0) * (0.3 + run)); }
    else { float ring_ = min(abs(r - rad * 0.80), abs(r - rad * 0.30)); base *= 1.0 - 0.75 * smoothstep(0.03, 0.01, ring_); glow_ += vec3(1.0, 0.70, 0.34) * run * 0.35 * exp(-ring_ * 22.0); base *= 1.0 + 0.25 * sin(r * 90.0) * fine(h.t, 0.04); }
    vec3 rf = reflect(d, normalize(nn + t_ * 0.10 * gr.y + vec3(0.0, 0.0, 0.05) * gr.w)); float fr = 0.06 + 0.60 * pow(1.0 - max(dot(-d, nn), 0.0), 4.0); vec3 mir = rf.z > 0.0 ? skyOf(rf) : yr((ang(h.p.xy + rf.xy * 3.0) - GAP) / STEP, 3.0).rgb * amb * 1.4;
    float shade_ = h.id > 1.5 ? 0.45 + 0.55 * smoothstep(0.0, 0.7, z) : 1.0;
    return base * (SUN * max(dot(nn, toSun), 0.0) * sunTrees(h.p + h.n * 0.1) + amb * shade_ * 1.3) + mir * fr * shade_ + SUN * (h.id < 1.5 ? 0.25 : 0.04) * pow(max(dot(rf, toSun), 0.0), 60.0) + glow_;
}
`
export interface OrchardOptions {
    name: string
    camera: ShaderCamera | ((t: number) => unknown)
    hour: (t: number) => Hour
    /** What the weather of a day is, over the season: how much of it is there, and more of it. */
    season?: (t: number, day: number) => Partial<Record<'snow' | 'leaf' | 'bloom' | 'apple' | 'hue' | 'litter' | 'petals' | 'ripe', number>>
    /** How much light a beam throws on the tree of a day. */
    lit?: (t: number, day: number) => number
    /** The beams: the day, how high it lands, how far it has come, how strong. */
    beams?: (t: number) => readonly (readonly [day: number, high: number, head: number, power: number, inn?: number])[]
    /** Amber disks at the foot of a day, and the light of its beams on the ground. */
    stacks?: (t: number) => readonly (readonly [day: number, count: number, power: number])[]
    /** The days whose trees turn to the eye, because they are near it: within so many meters. */
    near?: number
    /** Trees that are nearer than this are not there. */
    clear?: number
    /** The power of the light that comes out of the slots of the drum, and how far the drum has turned. Two drums of the test: `drums`. */
    zoe?: (t: number) => number
    spin?: (t: number) => number
    drums?: readonly (readonly [x: number, y: number, rad: number, power: (t: number) => number])[]
    /** How thick the mist is. */
    mist?: number | ((t: number) => number)
    /** Lanterns: where they hang, their kind (0 gold, 1 ember, 2 cold) and their power under 10. */
    lamps?: (t: number) => readonly (readonly [x: number, y: number, z: number, kind: number, power: number])[]
    beamFloor?: number
    wind?: number
    /** The wave of light round the ring: how far it is, in days, and how strong. */
    wave?: (t: number) => readonly [day: number, power: number]
    /** How far the plate of a day is turned to us. */
    plate?: (t: number, day: number) => number
    /** Is there a date on the plate of a day? With `tin` it is a tag of tin: 1 is the number 0, 2 is the number 1. */
    date?: (t: number, day: number) => number
    tin?: (t: number, day: number) => number
    run?: (t: number) => number
    /** More GLSL before light(), and what it does: it can change the hit and the color. */
    extra?: string
    /** GLSL in light(): `t` and `c` are the distance and the light of what is nearest, and code can put something nearer. */
    scene?: string
    /** GLSL after the light of the ground. */
    ground?: string
    /** GLSL at the end of light(), over the air. */
    after?: string
    drum?: boolean
    uniforms?: Record<string, unknown>
    textures?: Record<string, unknown>
    points?: Record<string, unknown>
    parts?: readonly unknown[]
    exposure?: number | ((t: number) => number)
    samples?: { film: number; most?: number; least?: number }
    most?: { nears?: number; beams?: number; lits?: number; lamps?: number }
    glare?: number
    hitGlow?: number | ((t: number) => number)
    /** How wide the walk around the middle is. */
    hub?: number
    amber?: number | ((t: number) => number)
    /** How far the lid of the model is open. */
    lid?: number | ((t: number) => number)
    beamCore?: number | ((t: number) => number)
    beamWide?: number | ((t: number) => number)
    beamHalo?: number | ((t: number) => number)
    shutter?: number
}
const LAWN: readonly (readonly [day: number, color: V3])[] = [[10, [0.20, 0.18, 0.10]], [62, [0.22, 0.20, 0.095]], [84, [0.150, 0.215, 0.050]], [120, [0.115, 0.235, 0.034]], [158, [0.085, 0.200, 0.026]], [205, [0.095, 0.180, 0.024]], [248, [0.155, 0.180, 0.036]], [284, [0.205, 0.160, 0.045]], [320, [0.165, 0.120, 0.050]], [348, [0.16, 0.135, 0.075]]]
const lawn = (d: number): V3 => { let k = LAWN.length - 1; while (k >= 0 && LAWN[k]![0] > d) k--; const a = LAWN[(k + LAWN.length) % LAWN.length]!, b = LAWN[(k + 1) % LAWN.length]!, from = k < 0 ? a[0] - DAYS : a[0], to = k + 1 >= LAWN.length ? b[0] + DAYS : b[0], u = clamp((d - from) / (to - from)); return [0, 1, 2].map((c) => a[1][c]! + (b[1][c]! - a[1][c]!) * u) as unknown as V3 }
const TREES = image(new URL('../plates/trees.png', import.meta.url).pathname, { width: 3920, height: 3136 }), GROUND = image(new URL('../plates/ground.png', import.meta.url).pathname, { width: 4992, height: 1664 })

export function orchard(o: OrchardOptions): Node {
    const most = { nears: 40, beams: 1, lits: 1, lamps: 1, ...o.most }, cam = (t: number) => (typeof o.camera === 'function' ? (o.camera as (t: number) => { eye: V3 })(t) : (o.camera as unknown as { eye: V3 })), eyeAt = (t: number): V3 => { const c = cam(t) as unknown as { eye: V3 }; return c.eye }
    const nearList = (t: number) => { const e = eyeAt(t), far = o.near ?? 0; return far <= 0 ? [] : Array.from({ length: DAYS }, (_, d) => { const [x, y] = spot(d, R + (d % 2 ? 0.12 : -0.12)); return { d, x, y, l: Math.hypot(x - e[0], y - e[1], 0.8 * Math.max(0, e[2] - ground(x, y) - 5)) } }).filter((q) => q.l < far).sort((a, b) => a.l - b.l).slice(0, most.nears) }
    const hour = (k: keyof Hour) => (t: number) => o.hour(t)[k] as never
    return shader({
        name: o.name, camera: o.camera as never, samples: { film: 16, least: 6, most: 40, ...o.samples } as never, mostLight: 9, exposure: (o.exposure ?? 1) as never, glare: o.glare ?? 0.07, vignette: 0.24, grain: 0.03, shutter: o.shutter ?? 1 / 96,
        ...(o.points ? { points: o.points as never } : {}), ...(o.parts ? { parts: o.parts as never } : {}),
        uniforms: {
            toSun: (t: number) => unit(o.hour(t).toSun), SUN: hour('sun'), top: hour('top'), mid: hour('mid'), warm: hour('warm'), cold: hour('cold'), amb: hour('amb'), fog_: hour('fog'), hazeOf: hour('haze'), wind: o.wind ?? 0.6, hitGlow: (o.hitGlow ?? 0.12) as never, beamCore: (o.beamCore ?? 3.2) as never, hub: o.hub ?? 5.6, lid: (o.lid ?? 0) as never, amberGlow: (o.amber ?? 0.75) as never, beamWide: (o.beamWide ?? 0.030) as never, beamHalo: (o.beamHalo ?? 0.02) as never, run: (t: number) => o.run?.(t) ?? 0, waveU: (t: number) => o.wave?.(t) ?? [-10, 0], spin: (t: number) => o.spin?.(t) ?? 0, mistOn: (o.mist ?? 0) as never, beamFloor: o.beamFloor ?? 1,
            zoes: (t: number) => { const l = o.drums ?? [[0, 0, 4.2, (q: number) => o.zoe?.(q) ?? 0] as const]; return Array.from({ length: 2 }, (_, i) => { const z = l[i]; return z ? [z[0], z[1], z[2], z[3](t)] : [0, 0, 1, 0] }) },
            lamps: (t: number) => { const l = (o.lamps?.(t) ?? []).filter((q) => q[4] > 0.001); return Array.from({ length: most.lamps }, (_, i) => { const q = l[i]; return q ? [q[0], q[1], q[2], q[3] * 10 + Math.min(9.9, q[4])] : [0, 0, 0, 0] }) },
            nears: (t: number) => { const list = nearList(t).filter((q) => q.l > (o.clear ?? 0)); return Array.from({ length: most.nears }, (_, i) => { const q = list[i]; return q ? [q.x, q.y, ground(q.x, q.y), q.d] : [0, 0, 0, -1] }) },
            beams: (t: number) => { const list = (o.beams?.(t) ?? []).filter((b) => b[3] > 0 && b[2] > 0); return Array.from({ length: most.beams }, (_, i) => { const b = list[i]; return b ? [angleOf(b[0]), b[1] + ground(...spot(b[0], R - (b[4] ?? 0))), b[2], b[3]] : [0, 0, 0, 0] }) },
            lits: (t: number) => { const list = (o.stacks?.(t) ?? []).filter((b) => b[2] > 0); return Array.from({ length: most.lits }, (_, i) => { const b = list[i]; if (!b) return [0, 1, 0, 0]; const [x, y] = columnAt(b[0]); return [x, y, b[2], b[1]] }) },
            beamR: (t: number) => { const list = (o.beams?.(t) ?? []).filter((b) => b[3] > 0 && b[2] > 0); return Float32Array.from({ length: most.beams }, (_, i) => list[i]?.[4] ?? 0) as never },
            ...o.uniforms,
        } as never,
        textures: {
            trees: picture(TREES, { texels: 3920 }), grounds: picture(GROUND, { texels: 4992 }), tag: letters([...Array.from({ length: 31 }, (_, i) => String(i + 1)), ...MONTHS.map((m) => m.slice(0, 3)), '0', '1'], { font: 'sans', weight: 700, size: 1, detail: 2048 }),
            year: (t: number) => {
                const a = new Float32Array(DAYS * 4 * 5), wave = o.wave?.(t) ?? [-10, 0], list = new Set(nearList(t).map((q) => q.d))
                for (let d = 0; d < DAYS; d++) {
                    const s = { ...Object.fromEntries(Object.entries(SEASON).map(([k, f]) => [k, f(d)])), ...o.season?.(t, d) } as Record<keyof typeof SEASON, number>, g = lawn(d)
                    a.set([s.snow, s.leaf, s.bloom, s.apple], d * 4); a.set([s.hue, s.litter, s.petals, o.lit?.(t, d) ?? 0], (DAYS + d) * 4); const behind = wave[0] - d, pulse = behind < 0 ? 0 : wave[1] * (Math.exp(-behind * 0.030) + 1.4 * Math.exp(-behind * 0.22)); a.set([o.plate?.(t, d) ?? 1, pulse, list.has(d) ? 1 : 0, s.ripe], (DAYS * 2 + d) * 4); a.set([...g, 1], (DAYS * 3 + d) * 4); const [pd, pm] = partsOf(d), tg = o.tin?.(t, d) ?? 0; a.set([pd, pm, o.date?.(t, d) ?? 1, tg], (DAYS * 4 + d) * 4)
                }
                return numbers(a, { size: [DAYS, 5], channels: 4, smooth: true, repeat: true })
            },
            ...o.textures,
        } as never,
        glsl: `const float DRUM = 4.2, HIGH = 1.5;
        float sq(float x) { return x * x; }
        float sunTreesAt(vec3 at, float i);
        ${WORLD}
        ${o.extra ?? ''}
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction, c; float t = 1e5; Hit hit; hit.found = false; hit.t = 1e5; hit.p = o + d * 1e5; hit.n = -d; hit.id = 0.0;
            float tg = meetGround(o, d); if (tg < 1e4) { t = tg; hit = Hit(true, tg, o + d * tg, vec3(0.0, 0.0, 1.0), 1.0); }
            float kind = t < 1e4 ? 1.0 : 0.0; float n_;
            ${o.drum === false ? '' : 'Hit dh = drumHit(o, d, vec3(0.0), DRUM, HIGH); if (dh.found && dh.t < t) { t = dh.t; hit = dh; kind = 2.0; }'}
            Hit sh = stackHit(o, d, n_); if (sh.found && sh.t < t) { t = sh.t; hit = sh; kind = 3.0; }
            ${o.scene ?? ''}
            if (kind < 0.5) { float tf; c = backdrop(o, d, tf); t = min(tf, 9e4); }
            else if (kind < 1.5) { c = groundLight(hit.p, d, t); ${o.ground ?? ''} c = haze(c, d, t); float low = smoothstep(-3.5, -16.0, hit.p.z + 2.5 * tile(vec3(hit.p.xy * 0.05, time * 0.02)).x); if (low > 0.0) { float tf; vec3 f = d.z < -0.001 ? fogSea(o, d, tf) : fog_; c = mix(c, f, low); } }
            else if (kind < 2.5) c = haze(drumLight(hit, d, vec3(0.0), DRUM, HIGH, run, SLOTS), d, t);
            else if (kind < 3.5) c = haze(stackLight(hit, d), d, t);
            float tF; vec4 tr = allTrees(o, d, t, tF); vec3 tc = tr.a > 0.0 ? haze(tr.rgb / tr.a, d, min(tF, 400.0)) : vec3(0.0); c = mix(c, tc, tr.a);
            if (tr.a > 0.5 && tF < t) { hit.found = true; hit.t = tF; hit.p = o + d * tF; hit.n = -d; }
            c += beamLight(o, d, tr.a > 0.6 ? min(t, tF) : t);
            ${o.after ?? ''}
            c = misty(o, d, tr.a > 0.6 ? min(t, tF) : t, c);
            seen(hit, surface(vec3(0.3), 0.8));
            return c;
        }`,
    })
}
