// The bay, in meters: x to the right, y out to sea, z up. The eye of the judge and every lamp are 2 m over the water.
// Colors: gold is what pays. Pewter is where things are. The last red line of dusk is the place.

export const WORLD = `
const vec3 GOLD = vec3(1.0, 0.52, 0.17), RED = vec3(1.0, 0.105, 0.030), PEWTER = vec3(0.93, 0.95, 0.92);
// ---- sky: a red line at the end of the sea, a dark lid of cloud, and late in the night a half moon behind it.
// soft is how rough the mirror is that looks at it: the mean of a gradient over many slopes, with no noise.
float lid(vec3 d) {
    vec2 q = d.xy / max(d.z + 0.07, 0.02) + vec2(time * 0.05, 0.0);
    vec2 w = vec2(noise(q * 0.35), noise(q * 0.35 + 9.0));
    float big = fbm(q * vec2(0.50, 0.30) + w * 0.45, 4), tear = ridges(vec3(q * vec2(1.1, 0.75) + w * 0.9, 2.0), 5);
    return big * 0.95 + 0.22 * (tear - 0.5) + 0.07 * fbm(q * 3.4 + w, 4);
}
// A young moon that lies on its back, as a boat does.
vec3 youngMoon(vec3 d) {
    if (dot(d, toMoon) < 0.9) return vec3(0.0);
    vec3 x = normalize(cross(toMoon, UP)), y = cross(x, toMoon);
    vec2 q = vec2(dot(d, x), dot(d, y)) / 0.0105;
    float l = length(q), px = 1.2 * footprint(1.0) / 0.0105;
    if (l > 1.0 + px) return vec3(0.0);
    vec3 n = vec3(q, sqrt(max(0.0, 1.0 - l * l)));
    float day = smoothstep(0.0, 0.16, dot(n, normalize(vec3(0.42, -0.80, -0.36))));
    return vec3(1.0, 0.97, 0.90) * (0.95 * day + 0.0022) * (0.75 + 0.25 * noise(n * 4.0)) * smoothstep(1.0 + px, 1.0 - px, l);
}
float grade(float up, float k, float soft) { float m = 1.0 + k * soft; return exp(-up * k / m) / m; }
vec3 skyLight(vec3 d, float soft) {
    float up = max(d.z, 0.0), az = atan(d.x, d.y), wide = exp(-az * az * 0.8);
    float hill = hills > 0.0 && soft < 0.001 ? smoothstep(0.20, 1.05, az) * smoothstep(2.6, 1.9, az) * (0.034 + 0.020 * noise(vec2(az * 5.0, 1.0)) + 0.007 * noise(vec2(az * 23.0, 2.0)) + 0.002 * noise(vec2(az * 120.0, 3.0))) : 0.0;
    if (d.z < hill && hill > 0.0002) return (vec3(0.0030, 0.0029, 0.0027) + PEWTER * moonlit * 0.006 * (0.5 + 0.5 * noise(vec2(az * 40.0, d.z * 300.0)))) * hills;
    vec3 c = vec3(0.0048, 0.0045, 0.0041) * (0.5 + 0.9 * grade(up, 6.0, soft)) * (soft < 0.02 ? 0.75 + 0.9 * lid(d) : 0.8);
    if (dusk > 0.0) {
        vec3 red = vec3(0.16, 0.022, 0.005) * grade(up, 34.0, soft) + vec3(1.25, 0.27, 0.050) * grade(up, 190.0, soft) + vec3(0.020, 0.0060, 0.0034) * grade(up, 7.0, soft);
        // Bars of cloud over the red line.
        float bars = fbm(vec2(az * 4.0 + 3.0, up * 60.0 + 0.8 * noise(vec2(az * 3.0, 1.0)) + 0.5), 5);
        float bar = smoothstep(0.02, 0.22, bars) * smoothstep(0.003, 0.012, up) * smoothstep(0.26, 0.05, up) * (1.0 - smoothstep(0.0, 0.05, soft));
        c += dusk * (1.0 - 0.75 * moonlit) * wide * red * mix(1.0, 0.16, bar);
    }
    float toward = max(dot(d, toMoon), 0.0);
    if (moonlit > 0.0) {
        vec3 m = PEWTER * moonlit;
        float edge = smoothstep(0.0, 0.014, up);
        vec3 even = m * (0.010 + 0.040 * pow(toward, 14.0) + 0.05 * pow(toward, 60.0)) * 0.8;
        if (soft > 0.08) return c + even;
        float k = lid(d), gap = exp(-pow(acos(min(toward, 1.0)) / 0.20, 2.0));
        float thick = smoothstep(-0.20, 0.36, k - 0.40 * gap * smoothstep(0.0, 0.8, moonlit) + 0.06);
        float scatter = 0.008 + 0.034 * pow(toward, 12.0) + 0.075 * pow(toward, 90.0) + 0.30 * pow(toward, 900.0);
        vec3 lit = m * scatter * exp(-thick * 3.1) * (0.22 + 3.4 * thick) * mix(0.5, 1.0, edge);
        c += mix(lit, even, smoothstep(0.004, 0.08, soft));
        if (soft < 0.004) c += m * youngMoon(d) * 3.6 * exp(-thick * 2.0) + stars(d, 0.16) * edge * (1.0 - thick) * 0.4;
    } else if (soft < 0.01) c += stars(d, 0.20) * smoothstep(0.05, 0.22, up) * smoothstep(0.10, -0.25, lid(d)) * (1.0 - 0.8 * dusk);
    return c;
}
// Where the moonlight lies on the sea. It runs out from the shore.
float moonOn(vec2 p) {
    if (moonlit <= 0.0) return 0.0;
    float far = p.y + 0.35 * p.x + 0.16 * (p.y + 60.0) * fbm(p * 0.012 + 4.0, 3);
    return moonlit * smoothstep(0.0, 0.22, (front - far) / (40.0 + 0.3 * front));
}
// ---- things in the water
struct Thing { float t; vec3 p, n; float id, u; };
// A limb from a to b. u is how far along it.
bool limb(Ray ray, vec3 a, vec3 b, float r, inout Thing best, float id) {
    // From a place on the ray that is near, or a thin pole far away is lost in the precision of a float.
    float s0 = dot(0.5 * (a + b) - ray.origin, ray.direction);
    vec3 ba = b - a, oa = ray.origin + ray.direction * s0 - a;
    float baba = dot(ba, ba), bard = dot(ba, ray.direction), baoa = dot(ba, oa), rdoa = dot(ray.direction, oa), oaoa = dot(oa, oa);
    float k2 = baba - bard * bard, k1 = baba * rdoa - baoa * bard, k0 = baba * oaoa - baoa * baoa - r * r * baba, h = k1 * k1 - k2 * k0;
    if (h < 0.0) return false;
    float t = (-k1 - sqrt(h)) / k2, y = baoa + t * bard;
    if (s0 + t < 0.02 || s0 + t > best.t || y < 0.0 || y > baba) return false;
    vec3 p = ray.origin + ray.direction * (s0 + t);
    best = Thing(s0 + t, p, (oa + t * ray.direction - ba * y / baba) / r, id, y / baba);
    return true;
}
bool ball(Ray ray, vec3 c, float r, inout Thing best, float id) {
    float s0 = dot(c - ray.origin, ray.direction);
    vec3 o = ray.origin + ray.direction * s0 - c;
    float h = r * r - dot(o, o);
    if (h < 0.0) return false;
    float t = s0 - sqrt(h);
    if (t < 0.02 || t > best.t) return false;
    vec3 p = ray.origin + ray.direction * t;
    best = Thing(t, p, (p - c) / r, id, 0.0);
    return true;
}
vec3 topOf(vec3 q) {
    return vec3(q.x + 2.0 * (0.034 * sin(time * 1.15 + q.z) + 0.016 * sin(time * 2.1 + q.z * 1.7)), q.y + 0.05 * sin(time * 0.9 + q.z * 2.3), 2.0 + 0.035 * sin(time * 1.3 + q.z * 0.7));
}
bool inBox(Ray ray, vec3 lo, vec3 hi, float far) {
    vec3 a = (lo - ray.origin) / ray.direction, b = (hi - ray.origin) / ray.direction, m = min(a, b), M = max(a, b);
    float t0 = max(max(m.x, m.y), max(m.z, 0.0)), t1 = min(min(M.x, M.y), M.z);
    return t0 < t1 && t0 < far;
}
// The poles that a hundred races left: a float of cork, a pole, a cage with a lamp. 1 pole, 2 cork, 3 iron.
void polesOf(Ray ray, inout Thing best, float lod) {
    if (polesCount == 0 || bareSea > 0.5 || !inBox(ray, polesLo - vec3(0.5, 0.5, 0.6), polesHi + vec3(0.5, 0.5, 0.6), best.t)) return;
    for (int i = 0; i < polesCount; i++) {
        vec3 q = poles(i), base = vec3(q.xy, 0.0), top = topOf(q);
        if (lampOn(i).z > 0.5) continue;
        vec3 w = base - ray.origin;
        // A quick look first: how near does the ray come to the pole, from above?
        vec2 f = normalize(ray.direction.xy + 1e-5);
        if (abs(w.x * f.y - w.y * f.x) > 0.5) continue;
        vec3 axis = normalize(top - base);
        limb(ray, base - axis * 0.4, top - axis * 0.16, 0.026, best, 1.0);
        if (lampOn(i).y < 0.5) ball(ray, base + axis * 0.06, 0.19, best, 2.0);
        if (lod > 0.5) {
            if (lampOn(i).y < 0.5) limb(ray, base + axis * 0.20, base + axis * 0.32, 0.045, best, 3.0);
            limb(ray, top + axis * 0.10, top + axis * 0.16, 0.10, best, 3.0);
            limb(ray, top - axis * 0.18, top - axis * 0.12, 0.085, best, 3.0);
            // The cage, where it is near.
            if (dot(w, w) < 260.0) for (int j = 0; j < 4; j++) { float a = 1.5708 * float(j) + q.z; vec3 o = vec3(cos(a), sin(a), 0.0) * 0.082; limb(ray, top - axis * 0.13 + o, top + axis * 0.11 + o, 0.0055, best, 3.0); }
        }
    }
}
// Small boats of four meters, with a bow, a sheer and two thwarts: hulls has x, y, heading and the phase of the lamp on the mast. 7 hull.
float skiff(vec3 q) {
    float u = q.x / 2.0, bow = max(u, 0.0), w = 0.72 * (1.0 - bow * bow * sqrt(bow)) * (1.0 - 0.12 * max(-u, 0.0)), top = 0.36 + 0.26 * u * u * step(0.0, u) + 0.05 * u * u, keel = -0.22 + 0.42 * bow * bow * bow;
    float up = clamp((q.z - keel) / (top - keel), 0.0, 1.0), side = abs(q.y) - w * mix(0.50, 1.0, sqrt(up));
    float d = max(max(side, q.z - top), max(keel - q.z, abs(q.x) - 2.0));
    d = max(d, -max(max(side + 0.05, 0.06 - q.z), abs(q.x + 0.06) - 1.78));
    d = min(d, max(max(abs(side + 0.015) - 0.035, abs(q.z - top) - 0.022), abs(q.x) - 2.0));
    d = min(d, max(max(abs(q.x + 0.75) - 0.11, abs(q.y) - w * 0.92), abs(q.z - 0.26) - 0.018));
    return min(d, max(max(abs(q.x - 0.55) - 0.11, abs(q.y) - w * 0.92), abs(q.z - 0.27) - 0.018)) * 0.8;
}
vec3 inSkiff(vec3 p, vec4 h) {
    vec3 top = topOf(vec3(h.xy, h.w)) - vec3(h.xy, 2.0), q = p - vec3(h.xy, 0.02 + 0.7 * top.z);
    q.xy = turn(q.xy, -h.z) ;
    vec2 t = turn(top.xy, -h.z) * 0.5;
    q.xz = turn(q.xz, 0.6 * t.x); q.yz = turn(q.yz, t.y);
    q.x -= 0.25;
    return q;
}
vec3 skiffQ = vec3(0.0); float skiffK = 0.0;
void skiffsOf(Ray ray, inout Thing best) {
    if (bareSea > 0.5) return;
    for (int k = 0; k < hullsCount; k++) {
        vec4 h = vec4(hulls(k).xyz, hullPhase(k).x);
        vec3 a0 = inSkiff(ray.origin, h), d0 = inSkiff(ray.origin + ray.direction, h) - a0;
        vec3 a = (vec3(-2.1, -0.82, -0.3) - a0) / d0, b = (vec3(2.1, 0.82, 0.75) - a0) / d0, m = min(a, b), M = max(a, b);
        float t = max(max(m.x, m.y), max(m.z, 0.0)), t1 = min(min(M.x, M.y), M.z);
        if (t > t1 || t > best.t) continue;
        for (int i = 0; i < 28; i++) {
            vec3 q = a0 + d0 * t; float d = skiff(q);
            if (d < 0.004) {
                if (t > best.t) break;
                vec2 e = vec2(0.004, -0.004);
                vec3 n = normalize(e.xyy * skiff(q + e.xyy) + e.yyx * skiff(q + e.yyx) + e.yxy * skiff(q + e.yxy) + e.xxx * skiff(q + e.xxx));
                n.xy = turn(n.xy, h.z);
                best = Thing(t, ray.origin + ray.direction * t, n, 7.0, q.z); skiffQ = q; skiffK = float(k);
                break;
            }
            t += d;
            if (t > t1) break;
        }
    }
}
// The gate: two groups of three piles, 60 m apart. 4 wet wood.
void gateOf(Ray ray, inout Thing best) {
    for (int k = 0; k < 2; k++) {
        float x = k == 0 ? -30.0 : 30.0;
        vec2 f = normalize(ray.direction.xy + 1e-5), w = vec2(x, 420.6) - ray.origin.xy;
        if (abs(w.x * f.y - w.y * f.x) > 3.0) continue;
        for (int j = 0; j < 3; j++) {
            float a = float(j) * 2.094 + 0.5;
            vec3 o = vec3(cos(a), sin(a), 0.0);
            limb(ray, vec3(x, 420.9, -1.0) + o * 0.95, vec3(x, 420.9, 3.3 + 0.25 * float(j)) + o * 0.30, 0.24, best, 4.0);
        }
        limb(ray, vec3(x - 0.5, 420.6, 2.7), vec3(x + 0.5, 420.6, 2.7), 0.10, best, 4.0);
    }
}
// The finish is a box of red floats on a rope, 60 m wide, 25 m on each side of the lights of the gate: the box of the test finished() of the race. 8 float, 9 rope.
vec3 floatAt(vec2 at) { float s = hash(at * 0.37); return vec3(at + 0.10 * vec2(sin(time * 0.8 + s * 6.3), cos(time * 0.7 + s * 9.0)), 0.06 + 0.045 * sin(time * 1.3 + at.x * 0.45 + at.y * 0.31)); }
void rowOf(Ray ray, vec2 a, vec2 b, float gap, inout Thing best) {
    float far = length(b - a); vec2 u = (b - a) / far;
    vec3 w = ray.origin - vec3(a, 0.08), U = vec3(u, 0.0);
    float k = dot(ray.direction, U), d1 = dot(ray.direction, w), e1 = dot(U, w), den = 1.0 - k * k;
    if (den < 1e-6) return;
    float t = (k * e1 - d1) / den, along = clamp((e1 - k * d1) / den, 0.0, far);
    if (t < 0.0 || t > best.t + 2.0) return;
    vec3 off = ray.origin + ray.direction * t - vec3(a + u * along, 0.08);
    if (dot(off, off) > 0.6) return;
    float i = round(along / gap), n = round(far / gap);
    for (float j = -1.0; j < 1.5; j += 1.0) {
        float m = i + j;
        if (m < 0.0 || m > n) continue;
        vec3 c = floatAt(a + u * m * gap);
        ball(ray, c, 0.25, best, 8.0);
        if (m < n) { vec3 e = floatAt(a + u * (m + 1.0) * gap); limb(ray, vec3(c.xy, 0.025), vec3(e.xy, 0.025), 0.020, best, 9.0); }
    }
}
void penOf(Ray ray, inout Thing best) {
    if (pen < 0.5) return;
    rowOf(ray, vec2(-30.0, 395.0), vec2(30.0, 395.0), 2.0, best);
    rowOf(ray, vec2(-30.0, 445.0), vec2(30.0, 445.0), 4.0, best);
    rowOf(ray, vec2(-30.0, 395.0), vec2(-30.0, 445.0), 5.0, best);
    rowOf(ray, vec2(30.0, 395.0), vec2(30.0, 445.0), 5.0, best);
}
// Old posts in front of the boards: split by the sun, worn by ropes, wet at the foot. 5 wood, 6 rope.
float postAt(int k) { return 1.5 - 1.75 * float(k); }
float postTop(int k) { return 1.26 + 0.17 * sin(float(k) * 2.3); }
float postShape(vec3 p, int k, out float id) {
    float f = float(k), h = postTop(k);
    vec3 q = p - vec3(postAt(k) + 0.05 * sin(f * 1.3) * p.z, 6.5 + 0.03 * sin(f * 2.1) * p.z, 0.0);
    float at = atan(q.y, q.x), r = length(q.xy), grain = fbm(vec3(q.xy * 9.0 + f * 5.0, q.z * 0.9), 4);
    float big = 0.112 + 0.010 * sin(at * 2.0 + f * 1.7) + 0.012 * noise(vec2(q.z * 2.0, f)) - 0.018 * smoothstep(h - 0.30, h, q.z);
    float d = r - big + 0.010 * grain;
    for (int j = 0; j < 3; j++) {
        float a = f * 2.4 + float(j) * 2.2 + 0.25 * noise(vec2(q.z * 2.4, float(j) + f)), w = mod(at - a + 3.1416, 6.2832) - 3.1416;
        d = max(d, -max(abs(w) * r - 0.007 * smoothstep(h - 0.9 + 0.3 * float(j), h, q.z), 0.055 - r));
    }
    d = smax(d, q.z - h - 0.018 * noise(q.xy * 24.0) + 0.35 * max(q.y + q.x - 0.05, 0.0), 0.012);
    float zz = (q.z - (h - 0.24)) / 0.030, turn_ = clamp(round(zz - at * 0.159), -2.0, 2.0);
    float rope = length(vec2(r - big - 0.012, (zz - at * 0.159 - turn_) * 0.030)) - 0.0145 - 0.0022 * sin(at * 46.0 + turn_ * 2.0);
    rope = k == 2 || k == 5 ? 1.0 : max(rope, abs(zz) * 0.03 - 0.09);
    id = rope < d ? 6.0 : 5.0;
    return min(d, rope) * 0.75;
}
void postsOf(Ray ray, inout Thing best) {
    if (!inBox(ray, vec3(-14.0, 6.2, -0.5), vec3(2.2, 6.8, 1.8), best.t)) return;
    for (int k = 0; k < 9; k++) {
        vec3 lo = vec3(postAt(k) - 0.24, 6.24, -0.3), hi = vec3(postAt(k) + 0.24, 6.76, postTop(k) + 0.06);
        vec3 a = (lo - ray.origin) / ray.direction, b = (hi - ray.origin) / ray.direction, m = min(a, b), M = max(a, b);
        float t = max(max(m.x, m.y), max(m.z, 0.0)), t1 = min(min(M.x, M.y), M.z), id;
        if (t > t1 || t > best.t) continue;
        for (int i = 0; i < 26; i++) {
            float d = postShape(ray.origin + ray.direction * t, k, id);
            if (d < 0.0012) {
                if (t > best.t) break;
                vec3 p = ray.origin + ray.direction * t; float o; vec2 e = vec2(0.0016, -0.0016);
                best = Thing(t, p, normalize(e.xyy * postShape(p + e.xyy, k, o) + e.yyx * postShape(p + e.yyx, k, o) + e.yxy * postShape(p + e.yxy, k, o) + e.xxx * postShape(p + e.xxx, k, o)), id, float(k));
                break;
            }
            t += d;
            if (t > t1) break;
        }
    }
}
// How bright the slope of a wave must be to send a light to the eye: the share of the water that has that slope.
float glint(vec3 v, vec3 l, vec2 slope, float s2) {
    vec3 h = normalize(v + l);
    if (h.z < 0.05) return 0.0;
    vec2 d = h.xy / h.z - slope;
    float k = 1.0 - max(dot(h, v), 0.0);
    return exp(-dot(d, d) / (2.0 * s2)) / (6.2832 * s2) / (4.0 * h.z * h.z * h.z * h.z) * (0.02 + 0.98 * k * k * k * k * k);
}
// What a thing is made of. n is turned by what is on its surface.
Surface thingSurface(Thing th, inout vec3 n) {
    if (th.id < 1.5) return surface(vec3(0.34, 0.32, 0.29) * (th.u < 0.16 ? 0.35 : 1.0) * (0.8 + 0.3 * valueNoise(vec3(th.p.xy * 20.0, th.u * 30.0))), 0.6);
    if (th.id < 2.5) return surface(mix(vec3(0.05, 0.048, 0.042), vec3(0.30, 0.285, 0.26), smoothstep(0.02, 0.06, th.p.z)), 0.85);
    if (th.id < 3.5) return surface(vec3(0.03), 0.55, 0.4);
    if (th.id < 4.5) return surface(vec3(0.075, 0.062, 0.050) * (0.6 + 0.8 * valueNoise(vec3(th.p.xy * 9.0, th.p.z * 1.2)) - 0.45 * smoothstep(0.9, 0.2, th.p.z)), 0.5);
    if (th.id < 6.5) {
        float h = postTop(int(th.u + 0.5)), grain = fbm(vec3(th.p.xy * 30.0, th.p.z * 2.2) + th.u * 3.0, 5), fine = valueNoise(vec3(th.p.xy * 120.0, th.p.z * 14.0));
        float wet = smoothstep(0.75, 0.15, th.p.z + 0.12 * grain), gull = smoothstep(0.10, 0.30, fbm(vec2(atan(th.n.y, th.n.x) * 1.4 + th.u, th.p.z * 2.2), 4) - 1.2 * (h - th.p.z) + 0.05);
        if (th.id > 5.5) return surface(vec3(0.16, 0.125, 0.085) * (0.6 + 0.5 * fine), 0.9);
        vec3 c = mix(vec3(0.034, 0.028, 0.023), vec3(0.150, 0.128, 0.105), smoothstep(-0.35, 0.40, grain)) * (0.7 + 0.5 * fine);
        c = mix(mix(c, vec3(0.34, 0.33, 0.30), 0.8 * gull), vec3(0.016, 0.020, 0.011), wet);
        n = bumped(n, th.p * vec3(1.0, 1.0, 0.12), 70.0, 0.10);
        return surface(c, mix(0.75, 0.16, wet));
    }
    if (th.id < 7.5) {
        // A hull: planks that lap over each other, old paint, weed at the water, and a wet shine up to the last wave.
        vec3 q = skiffQ; vec4 h = vec4(hulls(int(skiffK)).xyz, 0.0);
        float u = q.x / 2.0, top = 0.36 + 0.26 * u * u * step(0.0, u) + 0.05 * u * u, row = (top - q.z) * 8.5 + 0.25 * u * u, in_ = fract(row), board = floor(row), one = hash(vec2(h.x * 3.1, h.y * 1.7));
        vec2 nl = turn(n.xy, -h.z);
        bool out_ = nl.y * sign(q.y) > 0.15;
        float g = fbm(vec3(q.x * 1.6 + board * 4.0 + one * 30.0, q.z * 24.0, sign(q.y)), 5), fine = fbm(vec3(q.x * 9.0 + one * 9.0, q.z * 60.0, q.y * 30.0), 3);
        vec3 wood = mix(vec3(0.028, 0.021, 0.016), vec3(0.125, 0.092, 0.064), smoothstep(-0.35, 0.40, g + 0.4 * fine));
        vec3 paint = one < 0.42 ? vec3(0.43, 0.42, 0.385) : one < 0.68 ? vec3(0.155, 0.165, 0.165) : one < 0.84 ? vec3(0.055, 0.056, 0.056) : vec3(0.26, 0.245, 0.20);
        float peel = smoothstep(-0.16, 0.10, fbm(vec2(q.x * 2.6 + board * 5.0 + one * 11.0, q.z * 13.0), 5) + 0.20 - 0.45 * smoothstep(0.16, 0.0, in_));
        vec3 c = mix(wood, paint * (0.80 + 0.35 * fine), out_ ? peel : 0.12);
        // Each plank throws a shadow on the one under it.
        c *= mix(1.0, 0.20, smoothstep(0.16, 0.02, in_)) * (0.88 + 0.2 * in_);
        if (abs(q.z - top) < 0.03) c = mix(wood * 1.5, paint * 0.7, 0.3);
        float weed = smoothstep(0.07, 0.01, q.z + 0.03 * fine), wet = out_ ? smoothstep(0.30, 0.05, q.z + 0.12 * fbm(vec2(q.x * 2.2 + one * 7.0, 3.0), 3)) : smoothstep(0.10, 0.04, q.z) * 0.8;
        c = mix(c * (1.0 - 0.45 * wet), vec3(0.016, 0.019, 0.012), weed);
        vec3 lap = vec3(0.0, 0.0, 0.0); lap.xy = turn(vec2(0.0, sign(q.y)), h.z);
        n = normalize(n - 0.35 * smoothstep(0.35, 0.0, in_) * UP * (out_ ? 1.0 : 0.0));
        n = bumped(n, q * vec3(0.4, 1.0, 1.0), 60.0, 0.05 * (1.0 - wet)); n = bumped(n, q, 16.0, 0.03);
        return surface(c, mix(0.62, 0.13, wet));
    }
    if (th.id < 8.5) { float under = smoothstep(0.03, -0.01, th.p.z); return surface(mix(vec3(0.42, 0.040, 0.022) * (0.75 + 0.4 * valueNoise(th.p * 22.0)), vec3(0.05, 0.02, 0.014), under), 0.35); }
    return surface(vec3(0.20, 0.16, 0.12), 0.8);
}
vec3 thingLight(Thing th, Ray ray) {
    Hit hit; hit.found = true; hit.t = th.t; hit.p = th.p; hit.n = th.n; hit.id = th.id;
    Surface s = thingSurface(th, hit.n);
    bool hull = th.id > 6.5 && th.id < 7.5;
    vec3 side = skyLight(normalize(vec3(th.n.xy + vec2(0.0, 0.6), 0.04)), 0.1);
    vec3 c = around(s, hit, ray, skyLight(vec3(0.0, 0.3, 0.95), 0.2) * (hull ? 2.2 : 1.2), side * (hull ? 1.2 : 0.5), vec3(0.0008));
    float m = moonOn(th.p.xy), edge = 1.0 - abs(dot(hit.n, ray.direction));
    // The window of the hut and the open door light the posts.
    if (th.id > 4.5 && th.id < 6.5) {
        c += lamp(s, hit, ray, vec3(-1.4, 0.3, 2.2), heat(2300.0) * hutPower, 14.0);
        c += s.color * PEWTER * m * (0.9 * edge * edge * edge + 0.35 * max(dot(hit.n, toMoon), 0.0));
    } else if (th.id < 3.5) c += (s.color * PEWTER * (0.10 + 0.12 * max(th.n.z, 0.0) + 0.35 * edge * edge)) * m;
    else if (th.id < 4.5) c += (shade(s, hit, ray, toMoon, PEWTER * 0.5) + s.color * PEWTER * (0.10 + 0.12 * max(th.n.z, 0.0))) * m;
    else if (hull) c += (shade(s, hit, ray, toMoon, PEWTER * 1.1) + s.color * PEWTER * (0.16 + 0.22 * max(hit.n.z, 0.0) + 0.25 * edge * edge)) * m;
    else {
        // Floats, red with the two lights of the gate and wet under the moon.
        c += (shade(s, hit, ray, toMoon, PEWTER * 0.8) + s.color * PEWTER * (0.10 + 0.25 * max(hit.n.z, 0.0))) * m;
        for (int k = 0; k < 2; k++) { vec3 l = vec3(k == 0 ? -30.0 : 30.0, 420.0, 2.0) - th.p; float d2 = dot(l, l); c += shade(s, hit, ray, l / sqrt(d2), RED * penLight / (1.0 + 0.006 * d2)) + s.color * RED * penLight * 0.10 / (1.0 + 0.006 * d2); }
    }
    return c;
}
vec3 lampsOn(Thing th, Ray ray) {
    vec3 c = vec3(0.0);
    if (th.p.y < polesLo.y - 4.0 || th.p.y > polesHi.y + 4.0 || th.p.x < polesLo.x - 4.0 || th.p.x > polesHi.x + 4.0) return c;
    Hit hit; hit.found = true; hit.t = th.t; hit.p = th.p; hit.n = th.n; hit.id = th.id;
    Surface s = surface(th.id < 2.5 ? vec3(0.22, 0.16, 0.11) : vec3(0.10), 0.6);
    if (th.id > 6.5) s = thingSurface(th, hit.n);
    bool hull = th.id > 6.5;
    for (int i = 0; i < polesCount; i++) {
        vec3 q = poles(i);
        vec2 d = q.xy - th.p.xy;
        if (dot(d, d) > 12.0) continue;
        vec3 l = topOf(q) - th.p; float r2 = dot(l, l) + 0.01; l /= sqrt(r2);
        float power = lampPower * lampWood * lampOn(i).x / r2;
        c += hull ? shade(s, hit, ray, l, GOLD * power * 3.0) + GOLD * s.color * power * 0.4 : GOLD * s.color * power * (max(dot(th.n, l), 0.0) + 0.12);
    }
    return c;
}
// ---- the water
// Waves in many directions. What is finer than a pixel is left out, and is a wider mirror.
vec3 sea(vec2 p, float wide) {
    vec2 slope = vec2(0.0), d = vec2(0.764, 0.645);
    float f = 0.55, weight = 1.0;
    // Wind bends the crests, so that no two of them run side by side.
    p += 1.1 * vec2(noise(p * 0.11 + 3.0), noise(p * 0.11 + 17.0)) + 0.25 * vec2(noise(p * 0.6 + 5.0), noise(p * 0.6 + 29.0));
    for (int i = 0; i < 22; i++) {
        float see = 1.0 - smoothstep(0.6, 2.4, f * wide);
        if (see <= 0.0) break;
        float x = dot(p, d) * f + time * sqrt(9.8 * f) * 0.62 + float(i) * 1.7, e = exp(sin(x) - 1.0);
        float run = e * cos(x) * weight;
        slope += d * run * f * see;
        p -= d * run * 0.10;
        weight *= 0.772;
        f *= 1.255;
        d = vec2(-0.7374 * d.x - 0.6755 * d.y, 0.6755 * d.x - 0.7374 * d.y);
    }
    // Far away only long waves are left: cat's-paws of wind break them up.
    if (wide > 0.4) slope += 1.1 * smoothstep(0.4, 1.8, wide) * vec2(noise(p * 0.13 + time * 0.05) + 0.6 * noise(p * 0.31), noise(p * 0.13 + 7.0 - time * 0.05) + 0.6 * noise(p * 0.31 + 3.0));
    return normalize(vec3(-slope * rough * 0.25, 1.0));
}
vec3 waterLight(Ray ray, float t, vec3 p) {
    vec3 v = -ray.direction;
    float wide = footprint(t) / max(v.z, 0.02);
    vec3 n = sea(p.xy + vec2(0.3, -0.55) * time, wide * 0.5);
    // What is finer than a pixel is a wider mirror.
    float s2 = 0.00022 + rough * rough * 0.020 * smoothstep(0.02, 2.5, wide);
    vec3 nn = n;
    vec3 r = reflect(ray.direction, nn);
    r.z = abs(r.z) + 0.004;
    float f = fresnel(max(dot(nn, v), 0.02), 0.02);
    Thing th = Thing(400.0, vec3(0.0), vec3(0.0), 0.0, 0.0);
    Ray up = Ray(p + vec3(0.0, 0.0, 0.01), normalize(r));
    vec3 c;
    if (mirror > 0.5) { polesOf(up, th, 0.0); skiffsOf(up, th); penOf(up, th); }
    if (th.id > 0.5) c = (thingLight(th, up) + lampsOn(th, up)) * f; else c = skyLight(normalize(r), 0.004 + 1.3 * sqrt(s2)) * f;
    c += vec3(0.0007, 0.0008, 0.0007);
    vec2 sl = n.xy / n.z;
    // Only water that can send a lamp to the eye looks at the lamps.
    vec3 mid = vec3(lampMid, 2.0), lm = mid - p;
    float spread = min(length(polesHi.xy - polesLo.xy) * 0.5, 60.0) / max(length(lm), 1.0), need = length(normalize(v + normalize(lm)).xy / max(normalize(v + normalize(lm)).z, 0.05) - sl);
    float flat_ = max(v.z + normalize(lm).z, 0.02);
    if (polesCount > 0 && (polesCount < 9 || need < 6.0 * sqrt(s2) + spread * 1.6 / flat_ || length(lm) < 70.0)) for (int i = 0; i < polesCount; i++) {
        vec3 l = topOf(poles(i)) - p; float d2 = dot(l, l); l /= sqrt(d2);
        c += GOLD * lampPower * lampOn(i).x * glint(v, l, sl, s2) / d2 / max(v.z + l.z, 0.03);
    }
    for (int k = 0; k < 2; k++) {
        vec3 l = vec3(k == 0 ? -30.0 : 30.0, 420.0, 2.0) - p; float d2 = dot(l, l); l /= sqrt(d2);
        c += RED * gatePower * glint(v, l, sl, s2) / d2 / max(v.z + l.z, 0.03);
    }
    c += PEWTER * moonRoad * moonOn(p.xy) * glint(v, toMoon, sl, s2 + 0.0004) / max(v.z + toMoon.z, 0.05);
    if (sheen > 0.0) c += PEWTER * sheen * moonOn(p.xy) * (0.75 + 0.5 * noise(p.xy * 0.018)) * (0.004 + glint(v, normalize(vec3(toMoon.xy, toMoon.z + 0.25)), sl * 0.40, 0.045) * 0.20);
    return c;
}
// ---- what a judge can not tell from a finish: the water between the two lights, from where she sits. Gold lies on it.
float lane(vec2 p, vec2 e) {
    vec2 a = normalize(vec2(-30.0, 420.0) - e), b = normalize(vec2(30.0, 420.0) - e), q = p - e;
    float l = a.x * q.y - a.y * q.x, r = b.x * q.y - b.y * q.x, s = a.x * b.y - a.y * b.x;
    if (s < 0.0) { l = -l; r = -r; }
    // l is over 0 on the side of b, and r is under 0 on the side of a.
    float soft = 0.25 + 0.006 * length(q);
    return smoothstep(-soft, soft, l) * smoothstep(-soft, soft, -r) * smoothstep(-2.0, 6.0, dot(q, a));
}
vec3 stripLight(vec3 p, Ray ray) {
    if (stripOn <= 0.0 && strip2 <= 0.0) return vec3(0.0);
    float a = stripOn > 0.0 ? lane(p.xy, judge.xy) : 0.0, b = strip2 > 0.0 ? lane(p.xy, judge2.xy) : 0.0;
    float end = smoothstep(540.0, 428.0, p.y) * smoothstep(-260.0, -60.0, p.x);
    // Where two judges both see a finish, the gold is bright. Where only one does, it is dim.
    float two = a * b * min(stripOn, strip2), fall = 0.55 + 0.9 * exp(-length(p.xy - judge.xy) * 0.012), k = max(stripOn * a * mix(fall, 1.0, step(0.001, strip2)), strip2 * b) * mix(1.0, 0.34, step(0.001, strip2)) * (1.0 - only) + two * 1.5;
    if (k <= 0.0) return vec3(0.0);
    // A light that lies along the water: it glitters on the sides of the waves that look to the eye, and between them the sea is black.
    float t = length(p - ray.origin), wide = footprint(t) / max(-ray.direction.z, 0.02);
    vec3 n = sea(p.xy + vec2(0.3, -0.55) * time, wide * 0.35);
    vec2 to = normalize(ray.direction.xy + 1e-5), sl = n.xy / n.z;
    float gust = 0.70 + 0.6 * noise(p.xy * 0.045 + vec2(0.0, time * 0.05)) + 0.30 * noise(p.xy * 0.19), far = smoothstep(0.15, 1.6, wide);
    // The sides that look to the eye: streaks near, a sheen far away.
    vec2 d1 = sl - to * 0.035, d2 = sl + to * 0.10;
    float spark = valueNoise(vec3(p.xy * 2.3, time * 2.2)), near_ = (2.5 * exp(-dot(d1, d1) / (2.0 * 0.0007)) + 1.1 * exp(-dot(d2, d2) / (2.0 * 0.0004))) * smoothstep(0.15, 0.75, spark) * 1.3 + 0.05;
    float w = mix(near_, 0.22 + 1.15 * exp(-dot(d1, d1) / (2.0 * 0.0024)) * (0.5 + spark), far) * max(gust, 0.12);
    return (GOLD * w + vec3(0.6, 0.45, 0.25) * max(w - 2.4, 0.0) * 0.5) * k * 0.34 * end;
}
// ---- the land round the bay, over 0 on land
float shoreOf(vec2 p) {
    float n = 3.0 * noise(p * 0.05) + 1.2 * noise(p * 0.21);
    if (p.x < 0.0) return -p.y - 2.0 + 0.012 * p.x + n * smoothstep(4.0, 40.0, -p.x);
    float x = min(p.x / 300.0, 1.0), edge = 200.0 * (1.0 - sqrt(max(1.0 - x * x, 0.0)));
    float far = p.y > 200.0 ? p.x - 300.0 - 0.16 * (p.y - 200.0) - 0.10 * (p.y - 200.0) * noise(p * 0.009) : max(edge - p.y - 2.0, p.x - 300.0);
    return far + n * smoothstep(4.0, 40.0, p.x);
}
vec3 landLight(Ray ray, float t, vec3 p) {
    float in_ = shoreOf(p.xy), g = fbm(p.xy * 0.07, 5), f = fbm(p.xy * 0.55, 4);
    vec3 v = voronoi(vec3(p.xy * 0.42 + 0.3 * noise(p.xy * 0.9), 1.0)), v2 = voronoi(vec3(p.xy * 1.6, 3.0));
    // Boulders at the water, then shingle, then grass on the hill.
    float rocks = smoothstep(16.0, 2.0, in_), up = smoothstep(0.55, 0.0, v.x) * rocks + 0.35 * smoothstep(0.5, 0.0, v2.x) * rocks;
    vec3 ground_ = mix(vec3(0.020, 0.021, 0.018), vec3(0.075, 0.072, 0.064), smoothstep(-0.3, 0.4, g + 0.5 * f));
    vec3 c0 = mix(ground_, vec3(0.16, 0.155, 0.145) * (0.6 + 0.6 * v.z), smoothstep(0.1, 0.5, up)) * mix(1.0, 0.25, smoothstep(0.05, 0.0, v.y) * rocks);
    vec3 n = normalize(vec3(1.6 * (valueNoise(p.xy * 0.42) - valueNoise(p.xy * 0.42 + vec2(0.4, 0.0))) + g + 0.6 * f, 1.6 * (valueNoise(p.xy * 0.42) - valueNoise(p.xy * 0.42 + vec2(0.0, 0.4))) + fbm(p.xy * 0.07 + 7.0, 4) + 0.5 * f, 0.9));
    float wet = smoothstep(5.0, 0.0, in_);
    Hit hit; hit.found = true; hit.t = t; hit.p = p; hit.n = n; hit.id = 0.0;
    Surface s = surface(c0 * (1.0 - 0.5 * wet), mix(0.9, 0.30, wet));
    vec3 c = shade(s, hit, ray, normalize(toMoon + vec3(0.0, 0.0, 0.25)), PEWTER * 0.9) * moonlit + s.color * PEWTER * moonlit * (0.06 + 0.10 * max(n.z, 0.0)) + s.color * vec3(0.006);
    // The sea breaks on it: a white line that comes and goes.
    float wave = in_ + 1.2 * noise(p.xy * 0.16) - 1.4 * sin(time * 0.8 + p.x * 0.05 + 2.0 * noise(p.xy * 0.02));
    float surf = smoothstep(1.5, 0.0, abs(wave - 1.6)) * smoothstep(0.25, 0.7, fbm(p.xy * 0.7 + vec2(0.0, time * 0.2), 4) + 0.5);
    c *= mix(1.0, 0.10, smoothstep(70.0, 260.0, t));
    c += PEWTER * moonlit * surf * 0.075 * smoothstep(900.0, 200.0, t);
    c += GOLD * 0.9 * c0 / (1.0 + 0.030 * dot(p.xy, p.xy));
    return c;
}
`
