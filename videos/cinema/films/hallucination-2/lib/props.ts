// The near things: the cake with its candle, the gate with its stone posts, the empty chair with the paper crown, the stump, and plates of enamel.
import { letters, textWidth } from 'vizmatic/stage'
import type { V3 } from './orchard'
import { FROST } from './frost'
import { KNOLL, R } from './year'

/** The cake. `cakeAt` is where it stands and how it is turned, `candle` how much its flame burns. Textures: icing. */
const CAKE = /* glsl */ `
vec3 inCake(vec3 p) { p -= cakeAt.xyz; return vec3(turn(p.xy, -cakeAt.w), p.z); }
vec2 cakeMap(vec3 q) {
    float far_ = length(q - vec3(0.0, 0.0, 0.15)); if (far_ > 0.55) return vec2(far_ - 0.45, 1.0);
    float r = length(q.xy), body0 = sdCylinder(q - vec3(0.0, 0.0, 0.112), 0.235, 0.092) - 0.020; vec2 d = vec2(body0 - 0.03, 1.0);
    if (body0 < 0.055) {
        float a = atan(q.x, -q.y), lump = body0 < 0.01 ? 0.0022 * tile(vec3(a * 1.1, q.z * 3.0, r * 3.0)).x + 0.0012 * sin(q.z * 70.0 + 2.0 * sin(a * 3.0)) : 0.0, body = body0 + lump;
        float k1 = 6.2831853 / 26.0, a1 = (fract(a / k1) - 0.5) * k1 * 0.232, k2 = 6.2831853 / 30.0, a2 = (fract(a / k2) - 0.5) * k2 * 0.262;
        float b1 = length(vec3(a1 * 0.92 + (q.z - 0.22) * 0.25, r - 0.232, (q.z - 0.222) * 1.12)) - 0.0225, b2 = length(vec3(a2 * 0.95, r - 0.262, (q.z - 0.020) * 1.05)) - 0.0245; d.x = smin(body, min(b1, b2), 0.007); if (slice > 0.5) { float wedge = max(dot(q.xy, vec2(-0.94, -0.34)), dot(q.xy, vec2(0.42, 0.91)) * 1.0); wedge = max(-dot(q.xy, normalize(vec2(0.45, 0.90))), dot(q.xy, normalize(vec2(-0.55, 0.84))) ); d.x = max(d.x, -max(wedge, 0.0 - 1.0)); }
        if (q.y < 0.0 && abs(r - 0.258) < 0.018 && abs(a) < 1.35 && abs(q.z - 0.112) < 0.085) { vec2 u = vec2(a * 0.256, q.z); float w = q.z > 0.113 ? max(icing(0, u - vec2(0.0, 0.148)), u.x - written.x) : max(icing(1, u - vec2(0.0, 0.078)), u.x - written.y); d = nearer(d, vec2(length(max(vec2(w + 0.0035, abs(r - 0.258) - 0.002), 0.0)) - 0.0052, 2.0)); }
    }
    d = nearer(d, vec2(sdCapsule(q, vec3(0.0, 0.0, 0.2), vec3(0.0, 0.0, 0.345), 0.0105), 3.0));
    d = nearer(d, vec2(sdCapsule(q, vec3(0.0, 0.0, 0.345), vec3(0.002, 0.0, 0.368), 0.0016), 4.0));
    return nearer(d, vec2(max(sdCylinder(q - vec3(0.0, 0.0, -0.010), 0.335, 0.004) - 0.005, -(length(vec2(max(r - 0.30, 0.0), q.z - 0.03)) - 0.012)), 5.0));
}
/** A bag of icing with a steel tip, in a glove. bagAt is its tip in the place of the cake, and how much of it is there. */
vec2 bagMap(vec3 q) {
    if (bagAt.w < 0.5) return vec2(1e3, 13.0); vec3 V = normalize(vec3(0.66, -0.30, 0.69)), e = (q - bagAt.xyz) / 0.80; float far_ = length(e - V * 0.2); if (far_ > 0.75) return vec2((far_ - 0.6) * 0.8, 13.0);
    vec3 A = normalize(vec3(0.90, -0.06, 0.42)); float cb = min(sdCapsule(e, vec3(0.0), V * 0.34, 0.105), sdCapsule(e, V * 0.205, V * 0.205 + A * 1.3, 0.17)); if (cb > 0.04) return vec2(cb * 0.8, 13.0);
    float s = dot(e, V); vec3 ax = e - V * s; float r = length(ax); vec3 U = normalize(cross(V, vec3(0.0, 0.0, 1.0))), W = cross(U, V); float an = atan(dot(ax, W), dot(ax, U));
    float tip = max(r - 0.0035 - 0.105 * max(s, 0.0), max(-s, s - 0.055)) * 0.9; vec2 d = vec2(tip, 14.0);
    float rb = 0.013 + 0.16 * (s - 0.045) - 0.22 * sq(max(s - 0.15, 0.0)), bag = max(r - rb - 0.0035 * sin(an * 5.0 + s * 30.0) * smoothstep(0.05, 0.20, s), max(0.045 - s, s - 0.36)) * 0.75; d = nearer(d, vec2(bag, 13.0));
    // The fist around it: four fingers, a thumb, the back of the hand, and the sleeve.
    float h = 1e3, kn = 0.0011 * sin(an * 38.0) * sin(s * 420.0);
    for (int k = 0; k < 4; k++) { float sk = 0.150 + 0.030 * float(k), rk = 0.013 + 0.16 * (sk - 0.045) - 0.22 * sq(max(sk - 0.15, 0.0)); h = smin(h, length(vec2(r - rk - 0.009, s - sk + 0.006 * cos(an))) - 0.0135 + 0.004 * smoothstep(0.0, 1.0, cos(an - 2.2)), 0.008); }
    vec3 B = V * 0.205 + U * 0.052 - W * 0.015; h = smin(h, sdEllipsoid(e - B, vec3(0.050, 0.050, 0.060)), 0.03); h = smin(h, sdCapsule(e, V * 0.16 - W * 0.036 + U * 0.01, V * 0.112 - W * 0.030 - U * 0.012, 0.017), 0.012); h = smin(h, sdCapsule(e, B, B + A * 0.12, 0.040), 0.03); d = nearer(d, vec2(h + kn, 15.0));
    float al = dot(e - B, A); vec3 ar = e - B - A * al; float sl = max(length(ar) - 0.058 - 0.05 * al - 0.004 * sin(al * 60.0), 0.11 - al) * 0.8; d = nearer(d, vec2(sl, 16.0));
    d.x *= 0.80; return d;
}
vec3 FLAME() { return cakeAt.xyz + vec3(0.0, 0.0, 0.395); }
vec3 candleLight(vec3 p, vec3 n) { vec3 e = FLAME() - p; float d2 = dot(e, e); return heat(1950.0) * candle * (0.4 + 0.6 * max(dot(n, e / sqrt(d2)), 0.0)) * 0.085 / (0.012 + d2); }
Surface cakeSkin(vec3 p, float id, inout vec3 n) {
    vec3 q = inCake(p);
    if (id > 12.5) {
        if (id < 13.5) { vec4 a = tile(q * 30.0); n = normalize(n + 0.10 * a.yzw); return surface(vec3(0.80, 0.77, 0.70) * (1.0 + 0.10 * a.x), 0.7); }
        if (id < 14.5) return surface(vec3(0.72, 0.73, 0.75), 0.18, 1.0);
        if (id < 15.5) { vec4 a = tile(q * 70.0); n = normalize(n + 0.20 * a.yzw); return surface(vec3(0.16, 0.035, 0.035) * (1.0 + 0.6 * a.x), 0.95); }
        vec4 a = tile(q * 50.0); n = normalize(n + 0.18 * a.yzw); return surface(vec3(0.060, 0.052, 0.046) * (1.0 + 0.5 * a.x), 0.95);
    }
    if (id < 1.5) { float in_ = sdCylinder(q - vec3(0.0, 0.0, 0.112), 0.228, 0.088); if (slice > 0.5 && in_ < -0.004 && q.z < 0.205) { float lay = smoothstep(0.016, 0.008, abs(fract(q.z / 0.066) - 0.5) * 0.066); return surface(mix(vec3(0.62, 0.42, 0.17) * (1.0 + 0.6 * tile(q * 30.0).x), vec3(0.80, 0.16, 0.14), lay), 0.9); } n = normalize(n + 0.05 * tile(q * 22.0).yzw); return surface(vec3(0.90, 0.875, 0.83), 0.45); }
    if (id < 2.5) return surface(vec3(0.60, 0.018, 0.022), 0.22);
    if (id < 3.5) { float s = fract(q.z * 22.0 + atan(q.y, q.x) / 6.2831853); return Surface(mix(vec3(0.88, 0.86, 0.82), vec3(0.60, 0.03, 0.03), smoothstep(0.46, 0.5, abs(s - 0.5) + 0.22)), 0.4, 0.0, heat(1900.0) * candle * 0.5 * smoothstep(0.26, 0.36, q.z)); }
    if (id < 4.5) return surface(vec3(0.02), 0.9);
    return surface(vec3(0.80, 0.80, 0.78), 0.12);
}
vec3 flame(vec3 o, vec3 d, float t) {
    if (candle < 0.01) return vec3(0.0);
    vec3 f = FLAME(); float sw = 0.004 * sin(time * 5.3) + 0.003 * sin(time * 8.7 + 1.0); vec3 c = vec3(0.0);
    vec3 e = f - o; float al = dot(e, d); if (al > t + 0.04 || al < 0.0) return c;
    vec3 r = normalize(cross(d, vec3(0.0, 0.0, 1.0))); vec3 q = o + d * al - f; float u = dot(q, r), v = q.z; u -= sw * smoothstep(-0.02, 0.06, v) * 1.5;
    float w = 0.0125 * sqrt(max(0.0, (v + 0.030) / 0.03)) * smoothstep(0.052, -0.005, v); float in_ = smoothstep(w, w * 0.35, abs(u)) * step(-0.030, v) * step(v, 0.052);
    c += candle * in_ * mix(vec3(0.5, 0.6, 1.4), mix(vec3(6.5, 4.6, 2.0), vec3(5.0, 2.2, 0.5), smoothstep(0.0, 0.05, v)), smoothstep(-0.030, -0.010, v));
    float h = length(q); return c + candle * heat(1900.0) * (0.30 * exp(-h * h * 420.0) + 0.050 * exp(-h * 7.0) + 0.012 * exp(-h * 1.8));
}
`
/** The gate on the knoll, in its own place: x along it, y away from the valley, z up from the ground. */
const GATE = /* glsl */ `
const vec3 G0 = vec3(0.0, -${R}, ${KNOLL.toFixed(1)});
float chairMap(vec3 q, out float id) {
    id = 8.0; float b = length(q - vec3(0.0, 0.0, 0.55)); if (b > 0.95) return b - 0.80;
    float d = sdRoundBox(q - vec3(0.0, 0.0, 0.46), vec3(0.205, 0.20, 0.014), 0.008); vec3 m = vec3(abs(q.x), q.y, q.z);
    d = min(d, sdCapsule(m, vec3(0.175, -0.17, 0.0), vec3(0.165, -0.165, 0.45), 0.019)); d = min(d, sdCapsule(m, vec3(0.18, 0.20, 0.0), vec3(0.175, 0.17, 0.46), 0.019)); d = min(d, sdCapsule(m, vec3(0.175, 0.17, 0.46), vec3(0.185, 0.235, 0.98), 0.018));
    float lean = 0.17 + (q.z - 0.46) * 0.125; for (int i = 0; i < 3; i++) { float z = 0.60 + 0.145 * float(i); d = min(d, sdRoundBox(q - vec3(0.0, lean + 0.018 * cos(q.x * 9.0), z), vec3(0.18, 0.006, 0.033), 0.006)); }
    d = min(d, sdCapsule(m, vec3(0.172, -0.168, 0.20), vec3(0.178, 0.185, 0.20), 0.011));
    float sn = max(sdRoundBox(q - vec3(0.0, 0.0, 0.485), vec3(0.185, 0.18, 0.018), 0.03) + 0.010 * tile(q * 3.0).x, 0.474 - q.z); sn = min(sn, sdCapsule(m, vec3(0.183, 0.233, 0.998), vec3(0.185, 0.236, 1.0), 0.026)); sn = min(sn, length(vec2(max(abs(q.x) - 0.15, 0.0), length(vec2(q.y - lean - 0.02, q.z - 0.935)))) - 0.018); if (sn < d) { d = sn; id = 6.0; }
    vec3 c = q - mix(vec3(-0.02, -0.01, 0.535), vec3(0.0, 0.0, -60.0), crown); c.yz = turn(c.yz, 0.30 + 0.45 * crown); c.xz = turn(c.xz, -0.16 + 0.75 * crown); float a = atan(c.x, -c.y), tri = abs(fract(a / 6.2831853 * 7.0) - 0.5) * 2.0, top_ = 0.075 + 0.055 * (1.0 - tri), cr = max(abs(length(c.xy) - 0.112 - c.z * 0.10) - 0.0022, max(-c.z, c.z - top_)) * 0.8; if (cr < d) { d = cr; id = 9.0; }
    return d;
}
vec2 stairMap(vec3 q, vec2 d) {
    if (stairsOn < 0.5) return d;
    float b = sdBox(q - vec3(0.0, 8.9, -0.85), vec3(3.1, 1.75, 0.95)); if (b > 0.5) return nearer(d, vec2(b - 0.2, 11.0));
    float snow = 1e3;
    for (int k = 0; k < 3; k++) {
        float u = float(k), yc = 10.0 - 0.92 * u, zt = -1.11 + 0.38 * u; vec3 e = q - vec3(0.0, yc - 1.0, zt - 0.5); vec4 c1 = tile(q * vec3(1.3, 1.3, 2.0) + u), c2 = tile(q * 5.0 + u); vec2 ed = vec2(1.0 - e.y, 0.5 - e.z); float chip = smoothstep(0.13, 0.0, max(ed.x, ed.y)) * max(0.0, c1.x * 0.20 + c2.x * 0.07 - 0.005);
        float bx = sdRoundBox(e, vec3(2.55 - 0.02 * u, 1.0, 0.5), 0.02) + 0.012 * c1.x + 0.006 * c2.x + chip; bx = smin(bx, 1e3, 0.01); float split = abs(e.x - (k == 0 ? 0.7 : k == 1 ? -0.9 : 1.3)) - 0.006; bx = max(bx, -max(split, abs(e.y - 1.0) - 0.05)); d = nearer(d, vec2(bx * 0.9, 11.0));
        // The snow melts from the letters on, to both sides, and wet stone is under it.
        float m = stairSnow[k], gone = smoothstep(3.4 * m - 0.35, 3.4 * m + 0.15, abs(q.x) + 0.5 * c1.x), top_ = sdRoundBox(q - vec3(0.0, yc - 0.58, zt + 0.02), vec3(2.45, 0.46, 0.045), 0.05) + 0.02 * tile(q * 1.6 + u).x + 0.06 * (1.0 - gone) * smoothstep(0.55, 0.0, yc - q.y), front_ = sdRoundBox(q - vec3(0.0, yc + 0.02, zt - 0.17), vec3(2.45, 0.045, 0.20), 0.05) + 0.022 * tile(q * 1.9 + u + 4.0).x + 0.12 * (1.0 - gone); snow = min(snow, min(top_, front_));
    }
    float bank = length(vec2((q.y - 10.06) * 0.7, q.z - (gh(q.xy + G0.xy) - G0.z) + 0.06)) - 0.12 - 0.05 * tile(vec3(q.x * 0.9, 1.0, 2.0)).x - 0.02 * tile(q * 3.0).x; bank = smax(bank, abs(q.x) - 2.9, 0.3); snow = smin(snow, bank, 0.06);
    return nearer(d, vec2(snow, 12.0));
}
vec2 gateMap(vec3 p) {
    vec3 q = p - G0; if (PART == 4) return stairMap(q, vec2(1e3, 11.0)); vec3 m = vec3(abs(q.x), q.yz); vec2 d = vec2(1e3, 5.5);
    float b = sdBox(q - vec3(0.0, -0.55, 0.65), vec3(2.0, 1.2, 0.85)); if (PART == 3) {} else if (b > 0.5) { d.x = b - 0.3; }
    else {
        vec3 s = m - vec3(1.42, 0.0, 0.0); float rough0 = min(sdBox(s - vec3(0.0, 0.0, 0.55), vec3(0.32, 0.32, 0.80)), sdBox(s - vec3(0.0, -0.84, 0.48), vec3(0.32, 0.88, 0.66))); if (rough0 > 0.06) d = vec2(rough0 - 0.02, 5.5); else { float ru = 0.010 * tile(q * 2.2).x + 0.004 * tile(q * 9.0).x, joint = abs(fract(q.z / 0.29 + 0.1) - 0.5) - 0.475, jy = abs(fract(q.y / 0.52 + 0.5 * step(0.5, fract(q.z / 0.58 + 0.05))) - 0.5) - 0.482, cut = 0.008 * smoothstep(0.0, 0.02, max(joint, jy));
        float post = sdRoundBox(s - vec3(0.0, 0.0, 0.50), vec3(0.235, 0.235, 0.66), 0.018) + ru + cut, cap = sdRoundBox(s - vec3(0.0, 0.0, 1.185), vec3(0.315, 0.315, 0.04), 0.02) + ru;
        // A wall goes out from each post. The cake stands at the end of the left one.
        float wall = sdRoundBox(s - vec3(0.0, -0.80, 0.44), vec3(0.20, 0.80, 0.52), 0.018) + ru + cut, cope = sdRoundBox(s - vec3(0.0, -0.84, 0.995), vec3(0.31, 0.86, 0.035), 0.02) + ru; d = vec2(min(min(post, cap), min(wall, cope)), 5.5);
        float lump = 0.014 * tile(q * 2.6).x + 0.004 * tile(q * 11.0).x, sn = smax(sdRoundBox(s - vec3(0.0, 0.0, 1.26), vec3(0.275, 0.275, 0.045), 0.045) + lump, 1.215 - q.z, 0.01), bare = q.x < 0.0 ? smoothstep(0.30, 0.46, length(q.xy - vec2(-1.42, -1.15))) : 1.0;
        float sw = smax(sdRoundBox(s - vec3(0.0, -0.84, 1.03), vec3(0.275, 0.83, 0.020 + 0.030 * bare), 0.035) + lump + 0.05 * (1.0 - bare), 1.02 - q.z, 0.01); d = nearer(d, vec2(min(sn, sw) + (1.0 - gateSnow) * 0.25, 6.0)); }
        vec3 g = q; g.x += 1.14; g.xy = turn(g.xy, gateOpen); g.x -= 1.10; float gb = sdBox(g - vec3(0.0, 0.01, 0.50), vec3(1.10, 0.10, 0.48)); if (gb > 0.12) d = nearer(d, vec2(gb - 0.02, 7.0)); else {
            float w = min(sdRoundBox(g - vec3(0.0, 0.0, 0.74), vec3(1.07, 0.028, 0.050), 0.008), sdRoundBox(g - vec3(0.0, 0.0, 0.22), vec3(1.07, 0.028, 0.050), 0.008)); w = min(w, sdRoundBox(vec3(abs(g.x) - 1.04, g.y, g.z - 0.49), vec3(0.045, 0.032, 0.40), 0.008));
            float px = (fract(g.x / 0.178) - 0.5) * 0.178, id = floor(g.x / 0.178); if (abs(g.x) < 1.02) w = min(w, sdRoundBox(vec3(px, g.y + 0.040, g.z - 0.49), vec3(0.048, 0.013, 0.40 - 0.5 * abs(px)), 0.006));
            w = min(w, sdRoundBox(vec3(turn(g.xz - vec2(0.0, 0.48), -0.24), g.y - 0.0).xzy, vec3(1.05, 0.022, 0.040), 0.006)); d = nearer(d, vec2(w + 0.002 * tile(g * vec3(9.0, 9.0, 2.0)).x, 7.0));
            float l2 = 0.010 * tile(vec3(g.x * 2.4, 0.0, 1.0)).x, rs = length(vec2(max(abs(g.x) - 1.04, 0.0), length(vec2(max(abs(g.y) - 0.012, 0.0), max(abs(g.z - 0.805 - l2) - 0.006, 0.0))))) - 0.030; d = nearer(d, vec2(rs + (1.0 - gateSnow) * 0.25, 6.0)); if (abs(g.x) < 1.02) d = nearer(d, vec2(length(vec2(max(abs(px) - 0.028, 0.0), length(vec2(g.y + 0.040, g.z - 0.892 - 0.014 * hash(id) - 0.012 * tile(vec3(g.x * 6.0, 2.0, 1.0)).x)))) - 0.019 - 0.008 * hash(id + 5.0) + (1.0 - gateSnow) * 0.25, 6.0));
            // Snow on the plate of the gate, and its body.
            d = nearer(d, vec2(sdRoundBox(g - vec3(0.0, 0.066, 0.50), vec3(1.0, 0.016, 0.205), 0.012), 7.5)); float ps = length(vec2(max(abs(g.x) - 0.98, 0.0), length(vec2(max(abs(g.y - 0.066) - 0.008, 0.0), g.z - 0.725 - 0.012 * tile(vec3(g.x * 3.0, 5.0, 1.0)).x)))) - 0.024; d = nearer(d, vec2(ps + (1.0 - gateSnow) * 0.25, 6.0));
        }
    }
    if (PART == 2) return d;
    float id; vec3 c = p - chairAt.xyz; c.xy = turn(c.xy, -chairAt.w); float ch = chairMap(c, id); return nearer(d, vec2(ch, id));
}
Surface gateSkin(vec3 p, float id, inout vec3 n, float t) {
    vec3 q = p - G0; float wide = footprint(t);
    if (id > 11.5) { vec4 a = tile(p * 9.0, wide * 9.0), b = tile(p * 60.0, wide * 60.0); n = normalize(n + 0.10 * vec3(a.y, a.w, a.x) + 0.16 * b.yzw * fine(t, 0.008)); return surface(vec3(0.84, 0.88, 0.95), 0.8); }
    if (id > 10.5) {
        vec4 a = tile(q * 1.4, wide * 1.4), b = tile(q * 8.0, wide * 8.0), c = tile(q * 31.0, wide * 31.0); n = normalize(n + (0.22 * vec3(b.y, b.w, a.y) + 0.14 * c.yzw * fine(t, 0.01))); float layer_ = 0.5 + 0.5 * sin(q.z * 46.0 + 5.0 * a.x + 1.5 * b.x), lichen = smoothstep(0.16, 0.30, a.x + 0.35 * b.x);
        vec3 col = mix(vec3(0.30, 0.285, 0.26), vec3(0.215, 0.215, 0.215), layer_ * 0.55) * (1.0 + 0.5 * a.x + 0.45 * b.x + 0.5 * c.x); col = mix(col, vec3(0.36, 0.345, 0.22) * (1.0 + c.x), lichen * 0.45);
        Surface s = surface(col, 0.85); s.glow = vec3(0.0);
        float u = floor((10.0 - q.y + 0.3) / 0.92); if (n.y > 0.6 && u >= 0.0 && u < 3.0) { int k = int(u); float m = stairSnow[k], wet = smoothstep(3.4 * m + 0.1, 3.4 * m - 0.5, abs(q.x)) * smoothstep(0.0, 0.1, m); s.color *= 1.0 - 0.45 * wet; s.rough = mix(s.rough, 0.22, wet * (0.6 + 0.4 * step(0.0, b.x))); vec2 tq = vec2(-q.x, q.z - (-1.11 + 0.38 * u - 0.19)); float w = say(STAIR0 + k, tq / 0.155) * 0.155, aa = max(wide * 0.8, 0.0006), in_ = smoothstep(aa, -aa, w); s.color *= 1.0 - 0.75 * in_; n = normalize(n + vec3(-dFdx(w), 0.0, 0.0) * 0.0); s.glow = vec3(1.0, 0.62, 0.22) * max(stairLit[k], 0.24) * (1.9 * in_ + 0.10 * exp(-max(w, 0.0) * 22.0) + 0.05 * wet * exp(-max(w, 0.0) * 5.0)); }
        return s;
    }
    if (id < 5.8) { vec4 a = tile(q * 3.0, wide * 3.0), b = tile(q * 14.0, wide * 14.0); n = normalize(n + 0.22 * vec3(b.y, b.w, a.y) * fine(t, 0.03)); return surface(vec3(0.29, 0.275, 0.255) * (1.0 + 0.5 * a.x + 0.35 * b.x) * (1.0 - 0.3 * smoothstep(0.2, 0.4, a.z)), 0.9); }
    if (id < 6.5) { vec4 a = tile(p * 9.0, wide * 9.0), b = tile(p * 60.0, wide * 60.0); n = normalize(n + 0.10 * vec3(a.y, a.w, a.x) + 0.16 * b.yzw * fine(t, 0.008)); return surface(vec3(0.84, 0.88, 0.95), 0.8); }
    if (id > 7.2 && id < 7.8) return surface(vec3(0.03, 0.035, 0.035), 0.5);
    if (id < 7.5) { vec4 a = tile(q * vec3(22.0, 22.0, 2.2), wide * 22.0); n = normalize(n + 0.18 * vec3(a.y, 0.0, a.w) * fine(t, 0.02)); vec4 b = tile(q * vec3(60.0, 60.0, 5.0), wide * 60.0); float frost_ = smoothstep(0.10, 0.45, b.x + 0.6 * a.w + 0.15 * n.z); return surface(mix(vec3(0.165, 0.122, 0.085) * (1.0 + 1.5 * a.x + 0.6 * b.x), vec3(0.60, 0.65, 0.74), 0.45 * frost_), 0.85); }
    if (id < 8.5) { vec4 a = tile(p * vec3(5.0, 5.0, 30.0), wide * 30.0); return surface(vec3(0.34, 0.165, 0.065) * (1.0 + 0.9 * a.x), 0.65); }
    return Surface(vec3(0.95, 0.56, 0.10), 0.42, 0.22, vec3(0.05, 0.026, 0.004));
}
`
/** Light on what is made of a map. Needs `keyAt` and `keyColor`: a lantern beside the camera. */
const LIT = /* glsl */ `
vec3 propLight(Surface s, Hit h, vec3 rd) {
    float open = occlusion(h.p, h.n, 0.25); Ray r = Ray(h.p - rd * h.t, rd); vec3 c = around(s, h, r, amb * 1.35, mix(cold, warm, 0.3) * 0.75, amb * 0.45 + 0.02) * open;
    if (luma(SUN) > 0.02) c += shade(s, h, r, toSun, SUN) * sunTrees(h.p) * shadow(h.p + h.n * 0.012, toSun, 2.4, 0.03, 12);
    vec3 k = keyAt - h.p; float kd = length(k); c += shade(s, h, r, k / kd, keyColor * 1.0 / (1.0 + kd * kd * 0.35)) * mix(0.35, 1.0, open);
    return c + s.color * candleLight(h.p, h.n) * mix(0.35, 1.0, open) + s.glow;
}
`
export const word = (s: string, size = 1): number => textWidth(s, 100, { font: 'sans', weight: 700 }) / 71.5 * size
/** A map of some of them, and how they are in the scene. Each box has its part: 1 the cake and the hand, 2 the gate and its walls, 3 the chair, 4 the stairs, 5 a thing of the shot. */
export function props(o: { gate?: boolean; map?: string; skin?: string; boxes: readonly (readonly [part: number, box: string, when?: string])[]; steps?: number; stair0?: number }): { extra: string; scene: string; textures: Record<string, unknown> } {
    const steps = o.steps ?? 80
    return {
        textures: { icing: letters(['Marla', 'Quenderby'], { font: 'sans', weight: 700, size: 0.0455, detail: 2048 }) },
        extra: `const int STAIR0 = ${o.stair0 ?? 0}; int PART = 0;
        ${CAKE}${o.gate ? GATE : ''}
        vec2 thingMap(vec3 p) { vec2 d = vec2(1e3, 10.0); ${o.map ?? ''} return d; }
        vec2 map(vec3 p) { vec2 d = vec2(1e3, 10.0); if (PART < 2) { vec3 q_ = inCake(p); d = nearer(cakeMap(q_), bagMap(q_)); if (PART == 1) return d; } if (PART == 0 || PART == 5) { d = nearer(d, thingMap(p)); if (PART == 5) return d; } ${o.gate ? 'd = nearer(d, gateMap(p));' : ''} return d; }
        float shadowMap(vec3 p) {
            vec3 q = inCake(p); float d = min(sdCylinder(q - vec3(0.0, 0.0, 0.11), 0.24, 0.10) - 0.01, sdCapsule(q, vec3(0.0, 0.0, 0.2), vec3(0.0, 0.0, 0.36), 0.0105)); if (bagAt.w > 0.5) d = min(d, sdCapsule(q - bagAt.xyz, vec3(0.06, -0.03, 0.06), vec3(0.16, -0.06, 0.16), 0.055));
            ${o.gate ? 'vec3 g = p - G0, m = vec3(abs(g.x) - 1.42, g.yz); d = min(d, min(sdBox(m - vec3(0.0, 0.0, 0.55), vec3(0.25, 0.25, 0.72)), sdBox(m - vec3(0.0, -0.84, 0.50), vec3(0.26, 0.84, 0.54)))); d = min(d, sdBox(g - vec3(0.0, 0.045, 0.50), vec3(1.07, 0.02, 0.22)));' : ''} return d; }
        ${LIT}
        Surface thingSkin(Hit m, out vec3 n) { Surface s = surface(vec3(0.5), 0.8); n = m.n; ${o.skin ?? ''} return s; }`,
        scene: o.boxes.map(([part, box, when]) => `${when ? `if (${when}) ` : ''}{ float b0, b1; if (inBox(ray, ${box}, b0, b1) && b0 < t) { PART = ${part}; Ray q_ = Ray(o + d * max(b0, 0.0), d); Hit m = march(q_, min(b1, t) - max(b0, 0.0), ${steps}, true); if (m.found) { m.t += max(b0, 0.0); if (m.t < t) { t = m.t; hit = m; kind = 10.0 + ${part}.0; } } } }`).join(' ')
            + ` if (kind > 9.5) { PART = int(kind - 9.5); Surface s; if (hit.id < 5.2 || hit.id > 12.5) s = cakeSkin(hit.p, hit.id, hit.n); else if (hit.id > 9.5 && hit.id < 10.5) { vec3 n; s = thingSkin(hit, n); hit.n = n; } else ${o.gate ? 's = gateSkin(hit.p, hit.id, hit.n, hit.t);' : 's = surface(vec3(0.5), 0.8);'} PART = PART == 1 ? 0 : PART; c = propLight(s, hit, d); kind = 9.0; }`,
    }
}
// ── Plates of enamel ────────────────────────────────────────────────────────
export interface Plate { text: string; at: (t: number) => V3; /** 0 looks to -y. */ turn: (t: number) => number; /** How high a capital is, in meters. */ size: number | ((t: number) => number); red?: boolean; show?: (t: number) => number; lit?: (t: number) => number; pad?: readonly [number, number]; /** How long its stake is. */ stake?: number | ((t: number) => number); /** Where its stake goes to. */ foot?: V3 }
const PLATE = /* glsl */ `
Hit plateHit(vec3 o, vec3 d, out int who, out vec2 at_) {
    Hit h; h.found = false; h.t = 1e5; who = -1;
    for (int i = 0; i < plateACount; i++) {
        vec4 b = plateB[i]; if (b.y <= 0.0) continue; vec3 c = plateA[i].xyz, nn = vec3(sin(b.x), -cos(b.x), 0.0), x = vec3(cos(b.x), sin(b.x), 0.0); float den = dot(d, nn); if (abs(den) < 1e-4) continue;
        float t = dot(c - o, nn) / den; if (t < 0.02 || t > h.t) continue; vec3 p = o + d * t; vec2 q = vec2(dot(p - c, x), p.z - c.z);
        if (sdRoundBox(q, b.yz, 0.22 * b.z) < 0.0) { h = Hit(true, t, p, den < 0.0 ? nn : -nn, den < 0.0 ? 1.0 : 2.0); who = i; at_ = q; }
        else if (plateC[i].y > 0.0 && abs(q.x - plateD[i]) < max(0.010, 0.055 * plateA[i].w) && q.y < 0.0 && q.y > -plateC[i].y) { h = Hit(true, t, p, -d, 3.0); who = i; at_ = q; }
    }
    return h;
}
vec3 plateLight(Hit h, vec3 d, int i, vec2 q) {
    vec4 b = plateB[i]; float k = plateA[i].w, wide = footprint(h.t), aa = max(wide * 0.7, 0.0004); if (h.id > 2.5) return vec3(0.03) * (amb + SUN * 0.3);
    if (h.id > 1.5) return vec3(0.10, 0.105, 0.11) * (amb * 0.9 + SUN * 0.2);
    float sq_ = max(0.05, sin(min(plateC[i].w, 1.0) * 1.5708)), e = sdRoundBox(q, b.yz, 0.22 * b.z), w = say(int(b.w + 0.5), vec2(q.x / sq_, q.y) / k) * k; vec3 x = vec3(cos(b.x), sin(b.x), 0.0), ink = plateC[i].x > 0.5 ? vec3(0.56, 0.012, 0.018) : vec3(0.010, 0.016, 0.040);
    vec3 col = vec3(0.86, 0.855, 0.82); col = mix(col, vec3(0.012, 0.018, 0.05), smoothstep(aa, -aa, abs(e + 0.10 * b.z) - 0.028 * b.z)); col = mix(col, ink, smoothstep(aa, -aa, w));
    vec2 sc = vec2(abs(q.x) - b.y + 0.30 * b.z, q.y); float sr = length(sc) - 0.055 * b.z; col = mix(col, vec3(0.30), smoothstep(aa, -aa, sr)); vec3 n = normalize(h.n + x * q.x / b.y * 0.10 + vec3(0.0, 0.0, q.y / b.z * 0.10 + 0.5 * smoothstep(-0.10 * b.z, 0.0, e)));
    vec3 rf = reflect(d, n); float fr = 0.04 + 0.5 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
    return col * (amb * 1.25 + SUN * max(dot(n, toSun), 0.0) * 0.8 + vec3(1.0, 0.80, 0.52) * plateC[i].z + keyColor * 0.18) + skyOf(vec3(rf.xy, abs(rf.z))) * fr * 0.6;
}
`
/** Plates with their words. `more` are words of the place that are on no plate: their first number is `first`. */
export function plates(list: readonly Plate[], more: readonly string[] = []): { extra: string; scene: string; uniforms: Record<string, unknown>; textures: Record<string, unknown>; first: number } {
    const pad = (p: Plate) => p.pad ?? [0.9, 0.75], size = (p: Plate, t: number) => (typeof p.size === 'function' ? p.size(t) : p.size)
    return {
        first: list.length, extra: PLATE, textures: { say: letters([...list.map((p) => p.text), ...more], { font: 'sans', weight: 700, size: 1, detail: 4096 }) },
        uniforms: {
            plateA: (t: number) => list.map((p) => [...p.at(t), size(p, t)]), plateB: (t: number) => list.map((p, i) => { const show = p.show?.(t) ?? 1, k = size(p, t); return [p.turn(t), show > 0.02 ? (word(p.text, k) / 2 + pad(p)[0] * k) * Math.sin(Math.min(1, show) * Math.PI / 2) : 0, k * (0.5 + pad(p)[1]), i] }),
            plateD: (t: number) => new Float32Array(list.map((p) => { if (!p.foot) return 0; const c = p.at(t), a = p.turn(t), sx = (p.foot[0] - c[0]) * Math.cos(a) + (p.foot[1] - c[1]) * Math.sin(a), k = size(p, t), w = word(p.text, k) / 2 + 0.5 * k; return Math.max(-w, Math.min(w, sx)) })) as never,
            plateC: (t: number) => list.map((p) => [p.red ? 1 : 0, (typeof p.stake === 'function' ? p.stake(t) : p.stake) ?? 0, p.lit?.(t) ?? 0, p.show?.(t) ?? 1]),
        },
        scene: `{ int pw; vec2 pq; Hit ph = plateHit(o, d, pw, pq); if (ph.found && ph.t < t) { t = ph.t; hit = ph; kind = 9.0; c = plateLight(ph, d, pw, pq); } }`,
    }
}

// ── The plate of the gate: dark enamel, white letters, and the frost ────────
/** `frost` is how much of it is frost (0 to 1) and how much of the word is there. Words: GATE0 is "I do not know", GATE0 + 1 the word in frost. */
export const enamel = (gate0: number): { extra: string; scene: string } => ({
    extra: /* glsl */ `
    const int GATE0 = ${gate0};
    ${FROST}
    Hit enamelHit(vec3 o, vec3 d, out vec2 at_) { Hit h; h.found = false; h.t = 1e5; vec3 q0 = o - G0, e = d; q0.x += 1.14; q0.xy = turn(q0.xy, gateOpen); q0.x -= 1.10; e.xy = turn(e.xy, gateOpen); if (e.y > -1e-4) return h; float t = (0.0965 - q0.y) / e.y; if (t < 0.05) return h; vec3 p = q0 + e * t; vec2 q = vec2(-p.x, p.z - 0.50); if (sdRoundBox(q, vec2(1.005, 0.212), 0.03) > 0.0) return h; at_ = q; return Hit(true, t, o + d * t, vec3(turn(vec2(0.0, 1.0), -gateOpen), 0.0), 7.6); }
    vec3 enamelLight(Hit h, vec3 d, vec2 q) {
        float wide = footprint(h.t), aa = max(wide * 0.7, 0.0004), e = sdRoundBox(q, vec2(1.005, 0.212), 0.03), k = 0.168, w = say(GATE0, q / k) * k, line_ = abs(e + 0.020) - 0.0035; vec3 n = normalize(vec3(h.n.xy, 0.0) + vec3(-q.x * 0.05, 0.0, q.y * 0.25 + 0.6 * smoothstep(-0.016, 0.0, e)));
        float ink = max(smoothstep(aa, -aa, w) * (1.0 - frost.z), smoothstep(aa, -aa, line_)); vec3 col = mix(vec3(0.010, 0.026, 0.024), vec3(0.82, 0.83, 0.80), ink);
        // Frost comes from the edges, as feathers. The word is frost that stands.
        float in_ = -e, front = frost.x < 0.003 ? 0.0 : clamp(frost.x * 1.6 - in_ * 4.6 + 0.25 * tile(vec3(q * 3.0, 4.0)).x, 0.0, 1.0), f = ferns(q, 0.150, front), haze_ = smoothstep(0.0, 0.5, front) * 0.22;
        float kw = frostWord > 0.5 ? 0.31 : 0.156, lw = say(frostWord > 0.5 ? GATE0 + 7 : GATE0 + 1, q / kw) * kw, rag = tile(vec3(q * 22.0, 3.0)).x, ed = 0.010 * rag + 0.004 * tile(vec3(q * 70.0, 3.0)).w, seen_ = smoothstep(0.0, 0.25, frost.y * 1.3 - (q.x + 1.0) * 0.5 + 0.12 * rag - 0.1), word_ = smoothstep(0.004, -0.006, lw - ed) * seen_, spikes = seen_ * smoothstep(0.055, 0.0, lw) * ferns(q + 3.1, 0.055, 1.0) * step(0.0, lw - ed);
        vec4 g = tile(vec3(q * 90.0, 1.0), wide * 90.0); float rise_ = max(word_, max(f, spikes)); n = normalize(n + vec3(g.y, 0.0, g.w) * (0.30 * rise_) + vec3(tile(vec3(q * 24.0, 9.0)).y, 0.0, tile(vec3(q * 24.0, 9.0)).w) * 0.35 * rise_);
        // Crystals begin at the letters, too.
        float atLetters = frost.x > 0.003 ? smoothstep(0.05, 0.0, abs(w)) * ferns(q * 1.0 + 1.7, 0.045, clamp(frost.x * 2.2, 0.0, 1.0)) * (1.0 - frost.z) : 0.0; rise_ = max(rise_, atLetters);
        vec3 ice = vec3(0.70, 0.83, 0.98) * (0.55 + 0.5 * f); float a_ = clamp(max(f * 0.92, max(spikes * 0.95, atLetters)) + haze_, 0.0, 0.96) * (1.0 - 0.80 * frost.y * smoothstep(0.10, 0.02, lw) * step(spikes, 0.2)); col = mix(col, ice * 0.80, a_ * (1.0 - word_)); col = mix(col, vec3(0.93, 0.98, 1.0) * (0.92 + 0.22 * rag), word_);
        vec3 rf = reflect(d, n), kd = keyAt - h.p; float fr = 0.04 + 0.5 * pow(1.0 - max(dot(-d, n), 0.0), 5.0), kl = length(kd); vec3 c = col * (amb * 1.5 + keyColor * max(dot(n, kd / kl), 0.0) / (1.0 + kl * kl * 0.30) + vec3(0.9, 0.95, 1.0) * frost.w * 0.55 + vec3(1.0, 0.80, 0.50) * plateLit * (0.25 + 1.6 * ink)) + skyOf(vec3(rf.x, abs(rf.y), abs(rf.z))) * fr * (1.0 - 0.7 * rise_) * 0.6;
        float br_ = breath * exp(-sq((q.x + 0.1) / 0.75) - sq(q.y / 0.22)) * (0.75 + 0.5 * tile(vec3(q * 3.0, time * 0.15)).x); c = mix(c, amb * 2.0 + keyColor * 0.35, clamp(br_, 0.0, 0.85)); float sp = step(0.988, hash(floor(q * 420.0) + floor(time * 2.5) * 0.0)) * rise_ * fine(h.t, 0.003) * (0.5 + 0.5 * sin(time * 4.0 + hash(floor(q * 420.0) + 3.0) * 40.0)); return c + vec3(0.9, 1.0, 1.15) * sp * 1.6;
    }`,
    scene: '{ vec2 eq; Hit eh = enamelHit(o, d, eq); if (eh.found && eh.t < t) { t = eh.t; hit = eh; kind = 9.0; c = enamelLight(eh, d, eq); } }',
})
// ── The question on its strip, which goes down into the lid of the model ────
/** `stripU`: how high its lower edge is, how it is turned (it looks to -y with 0), and how much of it is there. Two lines, from word0 on. */
export const strip = (word0: number, width: number, cap: number): { extra: string; scene: string } => ({
    extra: /* glsl */ `
    const vec2 STRIP = vec2(${(width / 2).toFixed(3)}, ${(cap * 2.0).toFixed(3)}); const float CAP_ = ${cap.toFixed(4)};
    Hit stripHit(vec3 o, vec3 d, out vec2 at_) { Hit h; h.found = false; h.t = 1e5; if (stripU.z < 0.02) return h; vec3 nn = vec3(sin(stripU.y), -cos(stripU.y), 0.0), x = vec3(cos(stripU.y), sin(stripU.y), 0.0); float t = -dot(o, nn) / dot(d, nn); if (t < 0.1) return h; vec3 p = o + d * t; vec2 q = vec2(dot(p, x), p.z - stripU.x - STRIP.y); q.x /= max(stripU.z, 0.02); if (sdRoundBox(q, STRIP, 0.06) > 0.0) return h; at_ = q; return Hit(true, t, p, dot(d, nn) < 0.0 ? nn : -nn, dot(d, nn) < 0.0 ? 1.0 : 2.0); }
    vec3 stripLight(Hit h, vec3 d, vec2 q) { float aa = max(footprint(h.t) * 0.7, 0.0005), w = min(say(${word0}, (q - vec2(0.0, 0.85 * CAP_)) / CAP_), say(${word0 + 1}, (q + vec2(0.0, 0.85 * CAP_)) / CAP_)) * CAP_, e = sdRoundBox(q, STRIP, 0.06); vec3 col = mix(vec3(0.86, 0.85, 0.81), vec3(0.56, 0.012, 0.018), h.id < 1.5 ? smoothstep(aa, -aa, w) : 0.0); col = mix(col, vec3(0.012, 0.018, 0.05), smoothstep(aa, -aa, abs(e + 0.06) - 0.012)); return col * (amb * 1.5 + SUN * max(dot(h.n, toSun), 0.0) * 0.6 + vec3(0.20, 0.185, 0.16) + vec3(1.0, 0.70, 0.34) * (0.12 + 1.2 * run) * exp(-max(h.p.z - 1.5, 0.0) * 2.2)); }`,
    scene: '{ vec2 sq2; Hit zh = stripHit(o, d, sq2); if (zh.found && zh.t < t) { t = zh.t; hit = zh; kind = 9.0; c = stripLight(zh, d, sq2); } }',
})
