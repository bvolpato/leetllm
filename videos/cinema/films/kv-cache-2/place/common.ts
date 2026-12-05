// What the pictures of the place share: chalk, glass, the sky, and how grass is read.
import { CARD, TURF } from './grass'

export const COMMON = `
/** White chalk in soft beds, with a few flints. */
float flintOff = 0.0;
vec3 chalk(vec2 p, float at_, float wide) {
    float beds = tile(vec3(p.y * 0.55, p.x * 0.03, at_), wide * 0.55).x, soft_ = tileFbm(vec3(p * 0.45, at_ + 2.0), 5, wide * 0.45), grain = tile(vec3(p * 6.0, at_), wide * 6.0).x;
    vec3 c = vec3(0.875, 0.852, 0.795) * (1.0 + 0.13 * beds + 0.08 * soft_ + 0.06 * grain); c = mix(c, vec3(0.80, 0.735, 0.62), 0.26 * smoothstep(0.05, 0.38, beds));
    vec2 fc = p / vec2(3.1, 2.3) + at_ * 0.37, fi = floor(fc), fr_ = (fract(fc) - 0.5 - 0.5 * (hash2(fi) - 0.5)) * vec2(3.1, 2.3); float fs = 0.06 + 0.09 * hash(fi + 3.0), fd = length(fr_ * vec2(0.55, 1.25)) - fs - 0.10 * tile(vec3(p * 3.1, at_)).x - 0.05 * grain; if (hash(fi + 9.0) > 0.90 && mod(fi.y, 3.0) < 1.5 && flintOff < 0.02) { c = mix(c, vec3(0.93, 0.91, 0.86), smoothstep(0.07, 0.0, abs(fd)) * 0.5); c = mix(c, vec3(0.30, 0.285, 0.27) * (1.0 + 0.9 * grain), 0.85 * smoothstep(0.02, -0.02, fd)); }
    return c;
}
vec3 heaven(vec3 d, vec3 s) { float up = clamp(d.z, 0.0, 1.0), g = max(dot(d, s), 0.0); vec3 day = mix(vec3(0.66, 0.80, 0.98), vec3(0.17, 0.37, 0.78), pow(up, 0.55)) * 1.2 + vec3(1.0, 0.9, 0.7) * (0.35 * pow(g, 8.0) + 9.0 * pow(g, 900.0)); return mix(day, mix(vec3(0.05, 0.10, 0.22), vec3(0.006, 0.014, 0.045), pow(up, 0.4)), NIGHT); }
/** The shadow of grass, soft: x along it, y up from its foot. */
float grassShade(vec2 p, float seed, float soft_) { if (p.y < 0.0 || p.y > 1.8) return 0.0; vec2 q = vec2((fract(p.x / ${CARD.w.toFixed(1)} + seed * 0.377) - 0.5) * ${CARD.w.toFixed(1)}, p.y - ${(CARD.h / 2).toFixed(3)}) - cardAt.xy; return textureGrad(card, vec2(q.x, -q.y) / cardAt.zw + 0.5, vec2(soft_, 0.0) / cardAt.zw, vec2(0.0, soft_) / cardAt.zw).a; }
/** Grass on a card that stands: x along it, y up from its foot. */
vec4 blades(vec2 p, float seed) { if (p.y < -0.02 || p.y > ${(CARD.h - 0.03).toFixed(2)}) return vec4(0.0); vec2 q = vec2((fract(p.x / ${CARD.w.toFixed(1)} + seed * 0.377) - 0.5) * ${CARD.w.toFixed(1)}, p.y - ${(CARD.h / 2).toFixed(3)}) - cardAt.xy; vec2 gx = dFdx(p), gy = dFdy(p); gx.x -= 8.0 * floor(gx.x / 8.0 + 0.5); gy.x -= 8.0 * floor(gy.x / 8.0 + 0.5); if (max(dot(gx, gx), dot(gy, gy)) > 0.25) return vec4(0.0); return smoothstep(${(CARD.h - 0.03).toFixed(2)}, ${(CARD.h - 0.03).toFixed(2)} - 0.10, p.y) * textureGrad(card, vec2(q.x, -q.y) / cardAt.zw + 0.5, gx / cardAt.zw, gy / cardAt.zw); }
`
/** Needs the texture turf. */
export const GROUND = `
vec3 turf1(vec2 p, vec2 dx, vec2 dy) { vec2 q = (fract(p / ${TURF.toFixed(1)}) - 0.5) * ${TURF.toFixed(1)}; return textureGrad(turf, (q - turfAt_.xy) / turfAt_.zw + 0.5, dx / turfAt_.zw, dy / turfAt_.zw).rgb; }
/** Two places of the tile, so that its border is never seen. */
vec3 turf2(vec2 p) { vec2 dx = dFdx(p), dy = dFdy(p), e = abs(fract(p / ${TURF.toFixed(1)}) - 0.5); return mix(turf1(p, dx, dy), turf1(p + vec2(3.7, 4.1), dx, dy), smoothstep(0.40, 0.46, max(e.x, e.y))); }
vec3 turfAt(vec2 p) { vec2 r = turn(p, 0.7) * 0.63; vec3 a = turf2(p), b = turf2(r); return mix(a, b, smoothstep(-0.15, 0.15, tile(vec3(p * 0.05, 1.0)).x)); }
`

/** The shaft: a closed cylinder by its coordinates. Each ring is one token, with 28 drawers. Needs rings, turf and the uniforms of SHAFT_AT. */
export const SHAFT = `
const float R = 24.0, PITCH = 0.9, SIDES_ = 28.0;
/** A ring has two halves, as in the small shaft: the key at the left, the value at the right. The layers go from the front to the back. */
float turnOf(vec2 p) { return abs(atan(p.x, -p.y)) / 3.14159; }
float sunIn(vec3 p, vec3 s) { if (NIGHT > 0.98) return 0.0; vec2 at = p.xy + s.xy * (-p.z / s.z) + (vec2(random(3), random(4)) - 0.5) * 0.02 * -p.z / s.z; return smoothstep(0.5, -0.5, length(at) - R + 0.2); }
/** How full a ring is, its light while it is made, and how dark it is. */
float closedOf(float i, float turn_) { if (closing < 0.0) return 1.0; if (i < 3.0) return 1.0; float at_ = i < 27.0 ? (i - 3.0) * 0.055 : 1.35 + 0.55 * (1.0 - exp(-(i - 27.0) / 260.0)); return step(turn_, (closing - at_) / 0.42); }
vec3 ringState(float i, float turn_) { float full = clamp(fill, 0.0, 1.0); if (sweep >= 0.0) full = max(full, step(turn_, sweep)); if (i < oneRing) full = 1.0; float made = sweep >= 0.0 && sweep < 1.02 ? smoothstep(0.10, 0.0, sweep - turn_) * step(turn_, sweep) : 0.0; float dead = i >= 3.0 && i < 3.0 + gone ? 1.0 : 0.0; float back_ = dead * step(turn_, gold * 1.02) * step(0.001, gold); return vec3(full * (1.0 - dead) + back_, max(made, back_ * mix(0.10, 0.85, smoothstep(0.20, 0.0, gold * 1.02 - turn_))), dead * (1.0 - back_)); }
vec3 plugTop(vec2 q, float far_) { float r = length(q) / R, an = atan(q.y, q.x) / 6.28318; vec3 c = vec3(0.020, 0.022, 0.026) * (1.0 + 0.5 * tile(vec3(q * 0.8, 1.0)).x) * (SKY * 4.0 + BOUNCE * 2.0 + SUN * 0.5); float lane = abs(fract(an * 28.0) - 0.5), chase = mix(1.0, 0.2 + 1.9 * pow(0.5 + 0.5 * cos(6.28318 * (an - time * 0.7)), 4.0), spin), slot = smoothstep(0.16, 0.10, lane) * smoothstep(0.72, 0.725, r) * smoothstep(0.925, 0.92, r), groove = smoothstep(0.004, 0.0, abs(r - 0.965)) + smoothstep(0.003, 0.0, abs(r - 0.66)) + smoothstep(0.003, 0.0, abs(r - 0.30)); c *= 1.0 - 0.7 * groove; return c + vec3(1.0, 0.78, 0.46) * GLOW * plugOn * chase * (4.5 * slot + 0.30 * exp(-abs(r - 0.82) * 14.0)); }
vec3 shaft(vec3 o, vec3 d, vec3 s, float t0) {
    float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), cc = dot(o.xy, o.xy) - R * R, t = (-b + sqrt(max(b * b - a * cc, 0.0))) / max(a, 1e-9); vec3 p = o + d * t, glow = vec3(1.0, 0.80, 0.50);
    if (p.z < -plug) { float tb = (-plug - o.z) / d.z; return plugTop((o + d * tb).xy, tb) + (plug > 1500.0 ? glow * (3.0 + 5.0 * plugOn) * GLOW : vec3(0.0)); }
    vec3 n = vec3(-normalize(p.xy), 0.0); float wide = footprint(t) / max(abs(dot(d, n)), 0.02), depth = -p.z, i = floor(depth / PITCH), f = fract(depth / PITCH), ang = atan(p.y, p.x) / 6.28318, turn_ = turnOf(p.xy), lane0 = fract(turn_ * SIDES_); bool isKey = p.x < 0.0;
    vec3 st = ringState(i, turn_); float ct_ = fract(ang - 0.25 + (mod(i, 5.0) - 2.0) * 0.045), glass_ = closedOf(i, ct_), snap_ = closing < 0.0 || i > 60.0 ? 0.0 : step(2.5, i) * step(0.001, closing) * smoothstep(0.10, 0.0, abs(ct_ - (closing - (i < 27.0 ? (i - 3.0) * 0.055 : 1.35)) / 0.42)); float detail = clamp(PITCH / wide * 0.30 - 0.25, 0.0, 1.0), detail2 = clamp(0.4 / wide - 0.2, 0.0, 1.0);
    float edge = mix(0.10, smoothstep(0.43, 0.485, abs(f - 0.5)), detail), under = mix(0.12, smoothstep(0.24, 0.02, f), detail), pane = mix(0.62, smoothstep(0.02, 0.06, lane0) * smoothstep(0.98, 0.94, lane0) * smoothstep(0.40, 0.34, abs(f - 0.5)), detail);
    edge *= glass_; pane *= glass_; under *= glass_;
    n = normalize(n + vec3(0.0, 0.0, (smoothstep(0.30, 0.5, f) - smoothstep(0.5, 0.30, f) * 0.0) * 0.5 * detail * step(0.38, f) * glass_));
    float l = max(dot(n, s), 0.0), sn = sunIn(p, s), open_ = R * R / (R * R + depth * depth * 0.22), run = 0.10 + 0.50 * exp(-depth / 260.0) + 0.34 * exp(-depth / 1200.0);
    vec3 base = chalk(vec2(ang * 150.0, p.z), 3.0, footprint(t)), c = base * (SUN * l * sn * 0.62 + (SKY * 1.1 + BOUNCE * 0.6) * open_ + vec3(0.04, 0.08, 0.09) * exp(-depth / 700.0)), aqua = vec3(0.15, 0.60, 0.64);
    // What is stored: real numbers of this token and this layer. Key in amber, value in teal.
    float k2 = floor(lane0 * 2.0); vec4 cells = i < 2743.0 ? texelFetch(rings, ivec2(int(clamp(floor(turn_ * SIDES_), 0.0, 27.0)), int(i)), 0) : vec4(0.0); float v = isKey ? (k2 < 0.5 ? cells.x : cells.y) : (k2 < 0.5 ? cells.z : cells.w); float inCell = step(0.10, fract(lane0 * 2.0)) * step(fract(lane0 * 2.0), 0.90) * smoothstep(0.44, 0.40, abs(f - 0.5)); vec3 halfT = isKey ? vec3(0.66, 0.30, 0.05) : vec3(0.08, 0.52, 0.60);
    vec3 store_ = mix(halfT * 0.80, (isKey ? keyCol(v) : valCol(v)) * 1.15 + halfT * 0.22, 0.62 * detail2 * inCell), lit_ = store_ * (0.50 * run + 0.35 * sn * l * 2.0 + 0.40 * open_ * (1.0 - NIGHT) + 0.35 * NIGHT * GLASSLIT);
    c = mix(c, c * mix(mix(vec3(0.34, 0.54, 0.55), isKey ? vec3(0.60, 0.36, 0.14) : vec3(0.24, 0.54, 0.57), st.x), vec3(0.55, 0.40, 0.18), min(st.y, 1.0)) + lit_ * 1.25 * st.x * (1.0 - 0.7 * min(st.y, 1.0)) + vec3(0.02, 0.03, 0.03) * (1.0 - st.x), pane * (0.35 + 0.65 * st.x)); c *= 1.0 - 0.42 * under * (1.0 - 0.5 * NIGHT);
    c += mix(vec3(0.50, 0.95, 0.95), halfT * 1.5, 0.6 * st.x) * edge * (0.50 * run + 0.30 * sn + 0.30 * open_) * (0.35 + 0.65 * st.x) + vec3(1.0, 0.62, 0.22) * snap_ * 4.5 * (0.25 + edge) + mix(glow, vec3(1.0, 0.46, 0.05), st.y) * st.y * (0.9 * pane + 0.9 * edge) * 1.15;
    float fr = 0.04 + 0.96 * pow(1.0 - max(dot(-d, n), 0.0), 5.0); vec3 rd = reflect(d, n); float tr = -p.z / max(rd.z, 1e-3); c += rd.z > 0.0 ? heaven(rd, s) * smoothstep(1.0, -1.0, length((p + rd * tr).xy) - R) * fr * 0.40 * (0.4 + 0.6 * pane) : vec3(0.0);
    c = mix(c, c * 0.055 + vec3(0.006, 0.009, 0.012) + vec3(0.05, 0.085, 0.09) * edge * detail + vec3(0.020, 0.032, 0.036) * exp(-depth / 60.0) * (1.0 - NIGHT), st.z);
    float foot_ = plug - depth; c += glow * plugOn * GLOW * (1.3 * exp(-foot_ / clamp(plug * 0.17, 3.5, 420.0)) * (0.4 + edge) + 0.16 * exp(-foot_ / 1100.0) * step(1500.0, plug)) * (1.0 - 0.8 * st.z);
    float air = 1.0 - exp(-t * 0.0011); c = mix(c, mix(vec3(0.30, 0.55, 0.60), halfT, 0.55 * st.x) * (0.20 + 0.45 * exp(-depth / 500.0)) * (1.0 - 0.9 * NIGHT), air * 0.5 * (1.0 - st.z * 0.8));
    return mix(c, vec3(1.0, 0.40, 0.012) * (0.30 + 0.55 * exp(-depth / 240.0) + 0.35 * sn * l) * (0.75 + 0.25 * pane + 0.4 * edge), 0.72 * min(st.y, 1.0));
}
`
