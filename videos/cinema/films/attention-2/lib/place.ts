// The small wooden shadow theater, in closed forms, so that a frame is cheap. Units: 1 is 100 pixels of the stage, x to the right, y away
// from us, z up, and 0, 0, 0 is the middle of the frame. What stands on the cloth and on the front of the slab comes from drawings (ink.ts).
export const PLACE_GLSL = /* glsl */ `
const float SNOW = 1.0, WOOD = 2.0, PLANK = 3.0, GRAPHITE = 4.0, LIME = 5.0, BRASS = 6.0, IRON = 7.0, BULB = 8.0, LINEN = 9.0, ROOFTOP = 10.0, ICE = 12.0, WOOL = 14.0, PANE = 16.0, CUBE = 17.0, AIRB = 18.0, GABLE = 19.0, SIGN = 20.0, RIB = 21.0, GLASS = 22.0, CAP = 23.0, BIT = 24.0, ICEB = 25.0;
float sq(float x) { return x * x; }
vec3 bLo, bHi; int bK; vec3 bU, limeBase;
/** Where a place is on the drawing of the front. Near shots have a finer part of it. */
vec2 onFront(vec2 q) { return (q - frontAt.xy) * frontZoom; }
// ── Meeting ─────────────────────────────────────────────────────────────────
void box(Ray r, vec3 inv, vec3 lo, vec3 hi, float id, int k, inout Hit h) {
    vec3 a = (lo - r.origin) * inv, b = (hi - r.origin) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z);
    if (t0 > t1 || t0 < 0.02 || t0 > h.t) return;
    h.found = true; h.t = t0; h.p = r.origin + r.direction * t0; h.n = -sign(r.direction) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz); h.id = id; bLo = lo; bHi = hi; bK = k;
}
bool dark(vec3 o, vec3 inv, vec3 lo, vec3 hi, float far) { vec3 a = (lo - o) * inv, b = (hi - o) * inv, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z); return t0 < t1 && t1 > 0.01 && t0 < far; }
float fold(vec2 q) { return 0.05 * sin(q.x * 1.1 + 0.6) + 0.03 * sin(q.x * 2.7 + 1.4) + 0.025 * sin(q.x * 5.3) * smoothstep(1.6, -0.6, q.y - cloth.y); }
bool onCloth(vec2 q) {
    float x = abs(q.x) - splitAt.x - (q.x > 0.0 ? splitAt.y : 0.0);
    if (q.x > 0.0 && splitAt.x > 0.0) x = q.x - splitAt.x - splitAt.y;
    float wide = cloth.x + (q.x > 0.0 && splitAt.x > 0.0 ? splitAt.y : 0.0);
    return (splitAt.x <= 0.0 || x > 0.0) && abs(q.x) < wide + 0.03 * sin(q.y * 2.1) && q.y < cloth.z && q.y > cloth.y + 0.04 * sin(q.x * 1.7) + 0.025 * sin(q.x * 4.1);
}
/** What can be a shadow of the sun, of the street lamp, or of the bulb. 1 is light. */
float lightTo(vec3 o, vec3 d, float far) {
    vec3 inv = 1.0 / d;
    if (dark(o, inv, vec3(-postX - 0.34, -2.04, -5.2), vec3(-postX + 0.34, -1.36, beamZ), far) || dark(o, inv, vec3(postX - 0.34, -2.04, -5.2), vec3(postX + 0.34, -1.36, beamZ), far)) return 0.0;
    bool under = o.z < beamZ + 0.40;
    if (under && dark(o, inv, vec3(-postX - 0.5, -1.9, beamZ - 0.36), vec3(postX + 0.5, -1.4, beamZ + 2.0), far)) return 0.0;
    if (under && dark(o, inv, vec3(-postX - 1.2, -2.6, beamZ + 0.5), vec3(postX + 1.2, 6.6, beamZ + 0.9), far)) return 0.0;
    if (dark(o, inv, vec3(-postX - 0.98, -1.4, -5.2), vec3(-postX - 0.82, 6.0, beamZ), far) || dark(o, inv, vec3(postX + 0.82, -1.4, -5.2), vec3(postX + 0.98, 6.0, beamZ), far)) return 0.0;
    for (int i = 0; i < blocksCount; i++) { vec4 b = blocks[i], s = sizes[i]; if (dark(o, inv, vec3(b.x - b.y, s.w - 0.4, s.x - s.y), vec3(b.x + b.y, s.w + 0.4, s.x + s.y), far)) return 0.0; }
    for (int i = 0; i < airsCount; i++) { vec4 a = airs[i], e = airsAt[i]; if (a.z > 0.0 && dark(o, inv, vec3(a.x - a.z, e.x - e.y, a.y - a.w), vec3(a.x + a.z, e.x + e.y, a.y + a.w), far)) return 0.0; }
    if (dark(o, inv, vec3(-slabHalf, slabAt.z - 0.85, slabAt.y), vec3(slabHalf, slabAt.z + 0.85, slabAt.x - 0.01), far)) return 0.0;
    return 1.0;
}
float limb(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, v = b - a; float h = clamp(dot(q, v) / dot(v, v), 0.0, 1.0); return length(q - v * h) - mix(r1, r2, h); }
/** A hand in a knitted glove, from the left (or from the right with a minus), with its fingers at 0. */
float handMap(vec3 q) {
    float d = sdEllipsoid(q - vec3(0.50, 0.02, -0.02), vec3(0.48, 0.26, 0.40));
    d = smin(d, limb(q, vec3(-0.2, 0.04, -0.06), vec3(0.35, 0.03, -0.03), 0.33, 0.33), 0.16);
    d = smin(d, min(limb(q, vec3(0.80, -0.05, 0.22), vec3(1.14, -0.12, 0.25), 0.165, 0.155), limb(q, vec3(1.14, -0.12, 0.25), vec3(1.36, -0.10, 0.11), 0.155, 0.135)), 0.07);
    d = smin(d, min(limb(q, vec3(0.84, -0.02, 0.02), vec3(1.18, -0.08, 0.05), 0.165, 0.155), limb(q, vec3(1.18, -0.08, 0.05), vec3(1.38, -0.02, -0.09), 0.155, 0.135)), 0.06);
    d = smin(d, min(limb(q, vec3(0.80, 0.02, -0.17), vec3(1.08, -0.06, -0.17), 0.16, 0.15), limb(q, vec3(1.08, -0.06, -0.17), vec3(1.20, 0.06, -0.29), 0.15, 0.13)), 0.06);
    d = smin(d, limb(q, vec3(0.70, 0.05, -0.34), vec3(0.98, 0.02, -0.40), 0.15, 0.13), 0.06);
    d = smin(d, min(limb(q, vec3(0.28, -0.16, 0.20), vec3(0.70, -0.33, 0.13), 0.185, 0.17), limb(q, vec3(0.70, -0.33, 0.13), vec3(1.16, -0.29, -0.03), 0.17, 0.135)), 0.08);
    d = min(d, limb(q, vec3(-0.66, 0.02, -0.16), vec3(-0.18, 0.05, -0.08), 0.395, 0.385));
    return min(d, limb(q, handArm, vec3(-0.60, 0.02, -0.16), 0.80, 0.45));
}
vec4 handNow;
vec3 handPlace(vec3 p) { vec3 q = p - handNow.xyz; q.x *= sign(handNow.w); q = vec3(handTurn.x * q.x + handTurn.y * q.z, q.y, handTurn.x * q.z - handTurn.y * q.x); return q / abs(handNow.w) + vec3(1.40, 0.0, 0.02); }
void glove(Ray r, vec4 handAt, inout Hit h) {
    handNow = handAt;
    vec3 lo = handAt.xyz - vec3(handAt.w > 0.0 ? 23.0 : 0.4, 5.4, 2.6) * abs(handAt.w), hi = handAt.xyz + vec3(handAt.w > 0.0 ? 0.4 : 23.0, 0.8, 0.9) * abs(handAt.w);
    if (handTurn.y > 0.0) { lo = handAt.xyz - vec3(handAt.w > 0.0 ? 10.0 : 1.2, 13.5, 2.4); hi = handAt.xyz + vec3(handAt.w > 0.0 ? 1.2 : 10.0, 0.8, 1.4); }
    float t0, t1;
    if (!inBox(r, lo, hi, t0, t1) || t0 > h.t) return;
    float t = max(t0, 0.1);
    for (int i = 0; i < 48; i++) {
        vec3 q = handPlace(r.origin + r.direction * t);
        float d = handMap(q) * abs(handAt.w) * 0.9;
        if (d < 0.004) { vec2 e = vec2(0.012, 0.0); h.found = true; h.t = t; h.p = r.origin + r.direction * t; vec3 n = normalize(vec3(handMap(q + e.xyy) - handMap(q - e.xyy), handMap(q + e.yxy) - handMap(q - e.yxy), handMap(q + e.yyx) - handMap(q - e.yyx))); h.n = vec3(handTurn.x * n.x - handTurn.y * n.z, n.y, handTurn.y * n.x + handTurn.x * n.z); h.n.x *= sign(handAt.w); h.id = WOOL; bU = handAt.xyz; bLo = vec3(handAt.w); return; }
        t += d;
        if (t > min(t1, h.t)) return;
    }
}
float roofSnow(vec2 q) { float edge = smoothstep(0.0, 1.0, q.x), long_ = length(vec2(roofUp, postX + 1.1)), m = q.x + slip * (long_ + 2.0); return (0.36 + 0.20 * tile(vec3(m * 0.24, q.y * 0.3, 0.2)).x + 0.06 * tile(vec3(m, q.y, 3.3) * 0.9).x) * edge * mix(1.0, smoothstep(long_ + 0.3, long_ - 0.5, m + 0.5 * tile(vec3(q.y * 0.35, m * 0.2, 1.0)).x), step(0.001, slip)); }
void roof(Ray r, inout Hit h) {
    for (int k = 0; k < 2; k++) {
        float s = float(k) * 2.0 - 1.0, long_ = length(vec2(roofUp, postX + 1.1));
        vec2 n = normalize(vec2(roofUp, postX + 1.1)), u = vec2(-n.y, n.x);
        vec3 c = vec3(s * (postX + 1.1), 2.0, beamZ + 0.55);
        // In the place of the roof: x from the eave to the ridge, y as it is, z over it.
        vec3 o = r.origin - c, d = r.direction;
        Ray l = Ray(vec3(dot(vec2(o.x * s, o.z), u), o.y, dot(vec2(o.x * s, o.z), n)), vec3(dot(vec2(d.x * s, d.z), u), d.y, dot(vec2(d.x * s, d.z), n)));
        Hit w = Hit(false, h.t, vec3(0.0), vec3(0.0), 0.0);
        box(l, 1.0 / l.direction, vec3(-0.25, -4.4, -0.10), vec3(long_, 4.4, 0.10), WOOD, 70 + k, w);
        float t0, t1;
        bool snow_ = false;
        if (inBox(l, vec3(0.0, -4.55, 0.0), vec3(long_ + 0.14, 4.55, 0.75), t0, t1) && t0 < w.t) {
            float dt = (min(t1, w.t) - max(t0, 0.0)) / 14.0, t = max(t0, 0.0), last = t;
            for (int i = 0; i < 15; i++) {
                vec3 p = l.origin + l.direction * t;
                float e = smoothstep(4.55, 4.0, abs(p.y));
                if (p.z < 0.1 + roofSnow(p.xy) * (0.25 + 0.75 * sqrt(e))) { t = mix(last, t, 0.5); snow_ = true; break; }
                last = t; t += dt;
            }
            if (snow_) { vec3 p = l.origin + l.direction * t; vec2 g = vec2(roofSnow(p.xy + vec2(0.15, 0.0)) - roofSnow(p.xy - vec2(0.15, 0.0)), roofSnow(p.xy + vec2(0.0, 0.15)) - roofSnow(p.xy - vec2(0.0, 0.15))) / 0.30; float front = smoothstep(4.25, 4.5, abs(p.y)) * sign(p.y); w.found = true; w.t = t; w.n = normalize(vec3(-g.x, -g.y + front * 3.0, 1.0)); w.id = ROOFTOP; }
        }
        if (w.found && w.t < h.t) { h.found = true; h.t = w.t; h.p = r.origin + d * w.t; vec2 m = u * w.n.x + n * w.n.z; h.n = vec3(m.x * s, w.n.y, m.y); h.id = w.id; bK = 70 + k; }
    }
}
// ── Arches and ribbons ──────────────────────────────────────────────────────
vec2 archDir(int i) { float a = archTurn * -sign(archAt[i].x) * step(0.01, archTurn); return vec2(cos(a), sin(a)); }
/** In the place of an arch: side, depth, height over the ground. */
vec3 archPlace(int i, vec3 p) { vec2 q = p.xy - archAt[i].xy, d = archDir(i); return vec3(dot(q, d), dot(q, vec2(-d.y, d.x)), p.z - groundZ); }
const float SPRING = 4.5;
float archWood(vec3 q) { float d = q.z < SPRING ? abs(abs(q.x) - 1.95) - 0.30 : abs(length(vec2(q.x, q.z - SPRING)) - 1.95) - 0.30; return max(d, abs(q.y) - 0.34) - 0.04; }
float archSnow(vec3 q) { float up_ = q.z - SPRING, r = length(vec2(q.x, up_)); return max(abs(r - 2.28) - 0.17 * smoothstep(0.1, 1.2, up_), max(abs(q.y) - 0.42, 0.05 - up_)) * 0.8; }
#define BOARD (signBoard > 1.5 ? SPRING + 0.95 : SPRING + 3.95)
float archSign(vec3 q) {
    if (signBoard > 1.5) return sdBox(q - vec3(0.0, -0.46, BOARD), vec3(2.28, 0.08, 0.82)) - 0.03;
    if (signBoard < 0.5) return sdBox(q - vec3(0.0, -0.45, SPRING + 2.72), vec3(1.62, 0.07, 0.46)) - 0.03;
    return min(sdBox(q - vec3(0.0, -0.30, BOARD), vec3(2.62, 0.09, 1.28)) - 0.03, sdBox(vec3(abs(q.x) - 1.5, q.y + 0.12, q.z - BOARD + 1.4), vec3(0.10, 0.09, 0.9)) - 0.01);
}
/** The words that are carved into the board: the name, and its question in one or two lines. */
float carved(int i, vec2 q) {
    if (signBoard < 0.5) return words(int(archAt[i].z + 0.5), (q - vec2(0.0, SPRING + 2.72)) / 0.46) * 0.46;
    q.y -= BOARD; bool two = signLines[i].y >= 0.0;
    if (signBoard > 1.5) return min(words(int(archAt[i].z + 0.5), (q - vec2(0.0, 0.34)) / 0.40) * 0.40, words(int(signLines[i].x + 0.5), (q - vec2(0.0, -0.36)) / 0.36) * 0.36); float up_ = two ? 0.80 : 0.46;
    float l = words(int(archAt[i].z + 0.5), (q - vec2(0.0, up_)) / 0.48) * 0.48;
    if (signLines[i].x >= 0.0) l = min(l, words(int(signLines[i].x + 0.5), (q - vec2(0.0, two ? 0.0 : -0.46)) / 0.45) * 0.45);
    if (two) l = min(l, words(int(signLines[i].y + 0.5), (q - vec2(0.0, -0.78)) / 0.45) * 0.45);
    return l;
}
void arch(Ray r, int i, inout Hit h) {
    vec3 c = vec3(archAt[i].xy, groundZ + 4.0); float t0, t1;
    if (!inBox(r, c - vec3(2.8, 2.8, 4.4), c + vec3(2.8, 2.8, signBoard > 0.5 ? 6.0 : 4.2), t0, t1) || t0 > h.t) return;
    float t = max(t0, 0.02);
    for (int k = 0; k < 56; k++) {
        vec3 q = archPlace(i, r.origin + r.direction * t);
        float a = archWood(q), b = archSnow(q), s = archSign(q), d = min(a, min(b, s));
        if (d < 0.006) {
            vec2 e = vec2(0.015, 0.0); vec3 n;
            if (a <= min(b, s)) n = vec3(archWood(q + e.xyy) - archWood(q - e.xyy), archWood(q + e.yxy) - archWood(q - e.yxy), archWood(q + e.yyx) - archWood(q - e.yyx));
            else if (b < s) n = vec3(archSnow(q + e.xyy) - archSnow(q - e.xyy), archSnow(q + e.yxy) - archSnow(q - e.yxy), archSnow(q + e.yyx) - archSnow(q - e.yyx));
            else n = vec3(archSign(q + e.xyy) - archSign(q - e.xyy), archSign(q + e.yxy) - archSign(q - e.yxy), archSign(q + e.yyx) - archSign(q - e.yyx));
            n = normalize(n); vec2 dd = archDir(i);
            h = Hit(true, t, r.origin + r.direction * t, vec3(dd * n.x + vec2(-dd.y, dd.x) * n.y, n.z), a <= min(b, s) ? WOOD : b < s ? ROOFTOP : SIGN); bK = a <= min(b, s) ? 75 : 100 + i; bLo = q; bHi = q; return;
        }
        t += max(d, 0.008);
        if (t > min(t1, h.t)) return;
    }
}
/** The light in an arch: how much of it a ray goes through, at which distance. */
float archLight(Ray r, int i, out float t) {
    vec2 d = archDir(i), n = vec2(-d.y, d.x);
    t = dot(archAt[i].xy - r.origin.xy, n) / dot(r.direction.xy, n);
    if (t < 0.0) return 0.0;
    vec3 q = archPlace(i, r.origin + r.direction * t);
    float in_ = q.z < SPRING ? abs(q.x) - 1.62 : length(vec2(q.x, q.z - SPRING)) - 1.62;
    return smoothstep(0.02, -0.12, in_) * step(0.0, q.z) * (0.72 + 0.28 * tile(vec3(q.x * 0.7, q.z * 0.5 - time * 0.35, 3.0)).x + 0.2 * exp(-q.z * 0.7));
}
/** A list: a ribbon of 24 cells, and the part of it that is still a roll at its end. */
void ribbon(Ray r, vec3 inv, int i, inout Hit h) {
    // x of its left side, its height over 0, how wide it is now, and its row; then its whole width and half of its height.
    vec4 b = ribs[i], at = ribsAt[i], of = ribsOf[i]; float open = clamp(b.z / of.x, 0.0, 1.0), rr = 0.05 + 0.23 * (1.0 - open), high = of.y + 0.10 * (1.0 - open), x1 = b.x + b.z;
    if (at.y < 0.02) return;
    if (open > 0.12 || of.w < 0.5) box(r, inv, vec3(b.x, at.x - 0.035, b.y - of.y), vec3(x1, at.x + 0.035, b.y + of.y), RIB, i, h);
    if (open < 0.97 && of.w > 0.5) { Hit c = hitTube(r, vec3(x1, at.x - rr * 0.6, b.y - high), vec3(x1, at.x - rr * 0.6, b.y + high), rr); if (c.found && c.t < h.t) { h = c; h.id = RIB; bK = i; bLo = vec3(99.0); } }
}
/** A lamp of the stage: a tube of glass between two ends of brass. x, height, how bright, how much of it is there. */
void footlight(Ray r, int i, inout Hit h) {
    vec4 q = lamps[i]; if (q.w < 0.02) return;
    vec3 c = vec3(q.x, lampY, q.y);
    Hit g = hitCapsule(r, c - vec3(0.84 * lampLong, 0.0, 0.0), c + vec3(0.84 * lampLong, 0.0, 0.0), 0.19); if (g.found && g.t < h.t) { h = g; h.id = GLASS; bK = i; }
    for (int k = -1; k < 2; k += 2) { float s = float(k); g = hitTube(r, c + vec3(s * 0.80 * lampLong, 0.0, 0.0), c + vec3(s * (0.80 * lampLong + 0.24), 0.0, 0.0), 0.235); if (g.found && g.t < h.t) { h = g; h.id = CAP; bK = i; } }
}
Hit trace(Ray r) {
    Hit h = Hit(false, 1e4, vec3(0.0), vec3(0.0), 0.0);
    vec3 inv = 1.0 / r.direction;
    float t;
    // The ground, with the drifts at the posts.
    if (r.direction.z < -1e-4) { t = (groundZ - r.origin.z) / r.direction.z; if (t > 0.02) { h = Hit(true, t, r.origin + r.direction * t, vec3(0.0, 0.0, 1.0), SNOW); } }
    {
        for (int i = 0; i < 2; i++) {
            vec3 at = vec3(i == 0 ? -postX - 0.35 : postX + 0.45, -2.1, groundZ - 0.25), rr = vec3(1.7, 1.2, 0.85) * (i == 0 ? 1.0 : 0.9);
            if (driftOn > 0.0) { Ray e = Ray((r.origin - at) / rr, r.direction / rr); float a = dot(e.direction, e.direction), b = dot(e.origin, e.direction), cc = dot(e.origin, e.origin) - 1.0, D = b * b - a * cc; if (D > 0.0) { t = (-b - sqrt(D)) / a; if (t > 0.02 && t < h.t) { vec3 p = r.origin + r.direction * t; h = Hit(true, t, p, normalize((p - at) / (rr * rr)), SNOW); } } }
        }
        box(r, inv, vec3(-postX - 0.34, -2.04, groundZ - 0.6), vec3(-postX + 0.34, -1.36, beamZ + 0.42), WOOD, 60, h);
        box(r, inv, vec3(postX - 0.34, -2.04, groundZ - 0.6), vec3(postX + 0.34, -1.36, beamZ + 0.42), WOOD, 61, h);
        // The beam, with its scallops.
        { Hit b = h; box(r, inv, vec3(-postX - 0.5, -1.94, beamZ - 0.42), vec3(postX + 0.5, -1.50, beamZ + 0.42), WOOD, 62, b); if (b.t < h.t) { float c = (fract(b.p.x / 1.02) - 0.5) * 1.02; if (length(vec2(c, b.p.z - beamZ + 0.56)) > 0.30 || abs(b.n.y) < 0.5 || abs(b.p.x) > postX - 0.35) h = b; } }
        box(r, inv, vec3(-postX - 0.98, -1.5, groundZ - 0.6), vec3(-postX - 0.2, -1.38, beamZ + 0.4), WOOD, 69, h);
        box(r, inv, vec3(postX + 0.2, -1.5, groundZ - 0.6), vec3(postX + 0.98, -1.38, beamZ + 0.4), WOOD, 69, h);
        if (splitAt.x > 0.0) box(r, inv, vec3(-0.17, -1.98, groundZ - 0.6), vec3(0.17, -1.6, beamZ - 0.4), WOOD, 63, h);
        box(r, inv, vec3(-postX - 0.98, -1.4, groundZ - 0.6), vec3(-postX - 0.82, 6.0, beamZ + 0.4), WOOD, 64, h);
        box(r, inv, vec3(postX + 0.82, -1.4, groundZ - 0.6), vec3(postX + 0.98, 6.0, beamZ + 0.4), WOOD, 65, h);
        box(r, inv, vec3(-postX - 0.9, 5.9, groundZ - 0.6), vec3(postX + 0.9, 6.0, beamZ + 0.4), WOOD, 66, h);
        box(r, inv, vec3(-postX - 0.8, -0.3, slabAt.x - 0.40), vec3(postX + 0.8, 5.9, slabAt.x - 0.06), PLANK, 67, h);
        // The gable, and the roof.
        if (roofUp > 0.0) {
            t = (-1.69 - r.origin.y) * inv.y;
            vec3 p = r.origin + r.direction * t;
            vec2 rn = normalize(vec2(roofUp, postX + 1.1));
            if (t > 0.0 && t < h.t && p.z > beamZ + 0.40 && dot(vec2(abs(p.x) - postX - 1.1, p.z - beamZ - 0.55), rn) < -0.08) { h = Hit(true, t, p, vec3(0.0, -1.0, 0.0), GABLE); float w = length(p.xz - vec2(0.0, beamZ + roofUp * 0.46)); if (w < 0.48) h.id = PANE; else if (w < 0.64) { h.id = WOOD; h.n = normalize(vec3((p.x) * (w - 0.56) * 10.0, -1.0, (p.z - beamZ - roofUp * 0.46) * (w - 0.56) * 10.0)); bK = 68; } }
            roof(r, h);
        }
        // Icicles under the beam.
        t = (-1.97 - r.origin.y) * inv.y;
        { vec3 p = r.origin + r.direction * t; float z = p.z - beamZ + 0.40;
          if (t > 0.0 && t < h.t && z < 0.02 && z > -1.4 && abs(p.x) < postX - 0.3) {
            for (int j = -1; j <= 1; j++) { float k = floor(p.x / 0.23) + float(j), rr = hash(k * 1.37 + 3.0), len = 0.10 + 1.15 * rr * rr * rr * (0.35 + 0.65 * smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(k * 0.55 + 2.0 * sin(k * 0.19)))), x = p.x - (k + 0.5) * 0.23 - 0.10 * (hash(k * 3.1) - 0.5), w = rr < 0.38 ? -1.0 : 0.052 * pow(clamp(1.0 + z / len, 0.0, 1.0), 0.75) * (1.0 + 0.10 * sin(z * 26.0 + k)); if (abs(x) < w && z > -len) { float c = x / w; h = Hit(true, t, p, normalize(vec3(c, -sqrt(max(0.0, 1.0 - c * c)), -0.05)), ICE); break; } }
        } }
        // The cloth.
        t = (clothAt - r.origin.y) * inv.y;
        if (t > 0.0 && t < h.t) { vec3 p = r.origin + r.direction * t; if (onCloth(p.xz)) { float e = 0.05; vec2 g = vec2(fold(p.xz + vec2(e, 0.0)) - fold(p.xz - vec2(e, 0.0)), fold(p.xz + vec2(0.0, e)) - fold(p.xz - vec2(0.0, e))) / (2.0 * e); h = Hit(true, t, p, normalize(vec3(g.x, -1.0, g.y)), LINEN); } }
        { Hit c = hitCapsule(r, vec3(-cloth.x - 0.5, clothAt, cloth.z + 0.10), vec3(cloth.x + 0.5, clothAt, cloth.z + 0.10), 0.07); if (c.found && c.t < h.t) { h = c; h.id = IRON; } }
        // Posts of a fence before it.
        if (fenceAt < -0.5 && r.direction.z < 0.06) for (int i = 0; i < 12; i++) {
            float s = i < 6 ? -1.0 : 1.0, k = float(i % 6), x = s * (3.3 + k * 1.35), high = 1.15 + 0.14 * hash(k + s * 9.0);
            vec3 f = vec3(x, fenceAt, groundZ);
            box(r, inv, f + vec3(-0.11, -0.11, -0.3), f + vec3(0.11, 0.11, high), WOOD, 80 + i, h);
            vec3 at = f + vec3(0.0, 0.0, high + 0.04), rr = vec3(0.24, 0.23, 0.20);
            Hit b = hitBall(Ray((r.origin - at) / rr, r.direction / rr), vec3(0.0), 1.0);
            float q = dot(r.direction / rr, r.direction / rr);
            { vec3 o = (r.origin - at) / rr, d = r.direction / rr; float bb = dot(o, d), cc = dot(o, o) - 1.0, D = bb * bb - q * cc; if (D > 0.0) { t = (-bb - sqrt(D)) / q; if (t > 0.0 && t < h.t) { vec3 p = r.origin + r.direction * t; h = Hit(true, t, p, normalize((p - at) / (rr * rr)), SNOW); } } }
            if (k < 0.5) { float a = s * 3.3, e = s * 11.0; box(r, inv, vec3(min(a, e), fenceAt - 0.10, groundZ + 0.66), vec3(max(a, e), fenceAt, groundZ + 0.84), WOOD, 79, h); Hit c = hitCapsule(r, vec3(a, fenceAt - 0.05, groundZ + 0.86), vec3(e, fenceAt - 0.05, groundZ + 0.86), 0.085); if (c.found && c.t < h.t) { h = c; h.id = SNOW; } }
        }
    }
    // Things that float in the air before the theater: what is drawn on them can be hit, and between them one sees the night.
    if (floatAt < 90.0) {
        t = (floatAt - r.origin.y) * inv.y;
        vec3 p = r.origin + r.direction * t; vec2 at = onFront(p.xz);
        if (t > 0.02 && t < h.t && abs(at.x) < 10.85 && abs(at.y) < 6.4 && (front(at).a > 0.04 + 0.95 * random(31) || lightInk(at).a > 0.4 + 0.59 * random(31) || wallOn > 0.5 && sdRoundBox(p.xz - vec2(wallAt.x + wallAt.z * 8.0 - 0.06, wallAt.y - wallAt.w * 3.0 + 0.08), vec2(wallAt.z * 8.0 + 0.12, wallAt.w * 3.0 + 0.10), 0.1) < 0.0)) { h = Hit(true, t, p, vec3(0.0, -1.0, 0.0), GRAPHITE); bK = 90; }
    }
    // The slab.
    if (slabHalf > 0.0) {
        if (splitAt.x > 0.0) { box(r, inv, vec3(-slabHalf, slabAt.z - 0.85, slabAt.y), vec3(-splitAt.x + 0.08, slabAt.z + 0.85, slabAt.x), GRAPHITE, 1, h); box(r, inv, vec3(splitAt.x - 0.08 + splitAt.y, slabAt.z - 0.85, slabAt.y), vec3(slabHalf + splitAt.y, slabAt.z + 0.85, slabAt.x), GRAPHITE, 2, h); }
        else box(r, inv, vec3(-slabHalf, slabAt.z - 0.85, slabAt.y), vec3(slabHalf, slabAt.z + 0.85, slabAt.x), GRAPHITE, 0, h);
    }
    for (int i = 0; i < blocksCount; i++) { vec4 b = blocks[i], s = sizes[i]; if (b.w > 0.01) box(r, inv, vec3(b.x - b.y, s.w - 0.4, s.x - s.y), vec3(b.x + b.y, s.w + 0.4, s.x + s.y), LIME, i, h); }
    for (int i = 0; i < airsCount; i++) { vec4 a = airs[i], e = airsAt[i]; if (a.z > 0.0) box(r, inv, vec3(a.x - a.z, e.x - e.y, a.y - a.w), vec3(a.x + a.z, e.x + e.y, a.y + a.w), AIRB, i, h); }
    for (int i = 0; i < pilesCount; i++) {
        // A pile of small cubes: x of its left side, its foot, how many side by side, and how many in all.
        vec4 q = piles[i]; if (q.w < 0.02) continue;
        float rows = ceil(q.w / q.z - 0.001);
        Hit c = h; box(r, inv, vec3(q.x, -2.76, q.y), vec3(q.x + q.z * cubeOf, -2.76 + cubeOf, q.y + rows * cubeOf), CUBE, i, c);
        if (c.t < h.t) { vec2 g = vec2(c.p.x - q.x, c.p.z - q.y) / cubeOf - vec2(c.n.x, c.n.z) * 0.01, n = floor(g); if (n.y * q.z + n.x + fract(g.x) * 0.0 < q.w - 0.001 || n.y < rows - 1.5) { float part = clamp(q.w - n.y * q.z - n.x, 0.0, 1.0); if (fract(g.x) < part || part > 0.99) h = c; } }
    }
    if (bulb.w > 0.0) {
        Hit b = hitBall(r, bulb.xyz, 0.18); if (b.found && b.t < h.t) { h = b; h.id = BULB; }
        b = hitTube(r, vec3(bulb.xy, slabAt.x), bulb.xyz - vec3(0.0, 0.0, 0.34), 0.035); if (b.found && b.t < h.t) { h = b; h.id = IRON; }
        b = hitTube(r, vec3(bulb.xy, slabAt.x), vec3(bulb.xy, slabAt.x + 0.06), 0.34); if (b.found && b.t < h.t) { h = b; h.id = IRON; }
        b = hitTube(r, bulb.xyz - vec3(0.0, 0.0, 0.42), bulb.xyz - vec3(0.0, 0.0, 0.17), 0.085); if (b.found && b.t < h.t) { h = b; h.id = IRON; }
    }
    for (int i = 0; i < ribsCount; i++) ribbon(r, inv, i, h);
    if (icesOn > 0.5) for (int i = 0; i < icesCount; i++) { vec4 b = ices[i], o = icesOf[i]; if (o.z > 0.003) box(r, inv, vec3(b.x, o.x - o.y, b.y), vec3(b.z, o.x + o.y, b.w), ICEB, i, h); }
    if (bitsOn > 0.5) for (int i = 0; i < bitsCount; i++) { vec4 b = bits[i], o = bitsOf[i]; if (o.w > 0.02) box(r, inv, vec3(b.x - b.z, o.x - 0.10, b.y - b.w), vec3(b.x + b.z, o.x + 0.10, b.y + b.w), BIT, i, h); }
    if (lampsOnStage > 0.5) for (int i = 0; i < lampsCount; i++) footlight(r, i, h);
    for (int i = 0; i < archAtCount; i++) if (archAt[i].y < 900.0) arch(r, i, h);
    for (int i = 0; i < handsAtCount; i++) if (abs(handsAt[i].w) > 0.01) glove(r, handsAt[i], h);
    return h;
}
// ── What things are made of ─────────────────────────────────────────────────
Window sheet() { return window(vec3(0.0, clothAt - 0.1, (cloth.y + cloth.z) * 0.5), vec3(cloth.x * 0.92, 0.0, 0.0), vec3(0.0, 0.0, (cloth.z - cloth.y) * 0.46), glowColor * glow * 0.85); }
Window street() { return window(vec3(-3.0, -26.0, 1.0), vec3(16.0, 0.0, 0.0), vec3(0.0, 0.0, 5.0), mirrorColor); }
vec3 air(vec3 d) { float h = clamp(d.z * 1.6 + 0.10, 0.0, 1.0); return mix(skyLow, skyHigh, pow(h, 0.55)) + warmAir * exp(-abs(d.z + 0.02) * 9.0); }
/** The word of a block, with the dot of a token that starts with a space. */
float face(int i, vec2 q) {
    vec4 b = blocks[i]; if (b.z < -0.5) return 1e3; float cap = sizes[i].z; bool dot_ = b.z > 99.5; int k = int(dot_ ? b.z - 100.0 : b.z); vec2 at = (q - vec2(dot_ ? cap * 0.30 : 0.0, 0.0)) / cap;
    float l = words(k, at) * cap;
    return dot_ ? min(l, length(at * cap + vec2(wordsSize(k).x * cap * 0.5 + cap * 0.41, cap * 0.08)) - cap * 0.175) : l;
}
vec3 bevel(vec3 p, vec3 n, float r) { vec3 c = (bLo + bHi) * 0.5, e = (bHi - bLo) * 0.5, q = (p - c), k = smoothstep(e - r, e, abs(q)) * sign(q); return normalize(n + (1.0 - abs(n)) * k * 0.85); }
vec3 linen(vec3 p, vec3 n, float wide) {
    vec2 q = p.xz;
    float weft = tile(vec3(q.x * 0.9, q.y * 21.0, 0.0), wide * 21.0).x, warp = tile(vec3(q.x * 21.0, q.y * 0.9, 3.0), wide * 21.0).x, slub = tile(vec3(q.x * 0.5, q.y * 7.0, 7.0), wide * 7.0).y;
    float hot = exp(-dot((q - lampAt.xy) / lampAt.zw, (q - lampAt.xy) / lampAt.zw)), through = (0.16 + 1.0 * hot) * (1.0 + 0.30 * weft + 0.26 * warp + 0.10 * slub) * (1.0 + 1.5 * dot(n.xz, vec2(0.75, 0.2)));
    through *= 1.0 - 0.35 * smoothstep(0.22, 0.20, q.y - cloth.y) - 0.22 * smoothstep(0.035, 0.02, abs(abs(q.x) - cloth.x * 0.36));
    return mix(glowColor * vec3(1.02, 0.93, 0.80), glowColor * vec3(1.06, 1.0, 0.9), hot) * through * (1.0 - 0.10 * smoothstep(0.05, 0.25, tile(vec3(q * 0.16, 5.0)).x));
}
float knit(float u, float v) { float x = fract(v / 0.085) - 0.5, side = abs(x), y = u / 0.062 + side * 1.3, q = (side - 0.25) / 0.25, yarn = sqrt(max(0.0, 1.0 - q * q)); return yarn * (0.64 + 0.36 * sqrt(0.5 + 0.5 * cos(6.2832 * y))); }
/** The wall of 4,704 shutters: 96 heads, and in each one 7 rows of 7. */
void shutters(vec3 p, inout Hit hit, inout Surface s) {
    vec2 g = vec2(p.x - wallAt.x, wallAt.y - p.z), head = floor(g / wallAt.zw), h = g - head * wallAt.zw;
    const float D2 = 0.11;
    if (any(lessThan(head, vec2(0.0))) || head.x > 15.5 || head.y > 5.5) return;
    vec2 cell = floor(h / D2), q = (fract(h / D2) - 0.5) * D2;
    float plate = sdRoundBox(h - vec2(0.385), vec2(0.40), 0.03);
    s.color = mix(s.color, vec3(0.05, 0.045, 0.04), smoothstep(0.01, -0.01, plate));
    if (cell.x > 6.5 || cell.y > 6.5 || h.x < 0.0 || h.y < 0.0) return;
    vec2 at = vec2(head.x * 7.0 + cell.x, head.y * 7.0 + cell.y), n = vec2(0.0);
    float w = texelFetch(weightsOf, ivec2(at), 0).r, index = (head.y * 16.0 + head.x) * 49.0 + cell.y * 7.0 + cell.x;
    bool one = head.x == 4.0 && head.y == 1.0 && cell.x == 1.0 && cell.y == 4.0;
    // A wave closes each one and opens it again.
    float near_ = (wave.x - index) / wave.y, shut = wave.x > 0.0 ? smoothstep(-0.15, 0.0, near_) * (1.0 - smoothstep(0.55, 1.1, near_)) : 0.0;
    if (one) shut = max(shut, wave.z);
    float d = sdRoundBox(q, vec2(0.046), 0.008), open_ = 1.0 - shut, leaf = sdRoundBox(q - vec2(0.0, 0.0), vec2(0.044, 0.044 * max(0.10, shut)), 0.006);
    float light_ = (0.05 + 1.9 * pow(w, 0.6)) * open_;
    vec2 c1 = wallAt.xy + vec2(4.0, -1.0) * wallAt.zw + vec2(0.165, -0.495);
    float r = length(p.xz - c1), wide = 0.35 + 0.05 * ringAt, ring_ = exp(-((r - ringAt) / wide) * ((r - ringAt) / wide)) * step(0.0, ringAt) * exp(-ringAt * 0.06);
    vec3 warm = vec3(1.0, 0.60, 0.20) * light_ * wallLight;
    float in_ = smoothstep(0.003, -0.003, d), lf = smoothstep(0.003, -0.003, leaf);
    s.color = mix(s.color, vec3(0.012), in_); s.metal *= 1.0 - in_;
    s.glow += in_ * (1.0 - lf) * warm * (1.0 - 5.0 * length(q));
    s.color = mix(s.color, vec3(0.80, 0.56, 0.25), lf); s.metal = mix(s.metal, 1.0, lf); s.rough = mix(s.rough, 0.28, lf);
    hit.n = normalize(hit.n + vec3(0.0, 0.0, 1.0) * lf * (0.9 * sin(3.14 * shut)) + vec3(q.x, 0.0, q.y) * 5.0 * lf);
    s.glow += in_ * vec3(1.0, 0.32, 0.10) * ring_ * 2.4 + lf * vec3(0.9, 0.6, 0.3) * ring_ * 0.8;
    if (one && wave.z > 0.0) s.glow += in_ * vec3(3.2, 0.16, 0.14) * wave.z;
}
/** Light that runs in a channel of the stage: from x to y at the height z, as wide as the share. */
vec3 running(vec2 p) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < runsCount; i++) {
        vec4 r = runs[i]; float cool = step(999.5, r.w), a = floor(mod(r.w, 1000.0) / 10.0) / 99.0, hw = mod(r.w, 10.0) * 0.5, dir = sign(r.y - r.x), lo = min(r.x, r.y), hi = max(r.x, r.y);
        vec2 q = vec2(max(max(lo - p.x, p.x - hi), 0.0), p.y - r.z);
        float d = length(q), along = p.x * dir, side = q.y;
        if (abs(lo - runEnds.x) < 0.02 && p.y > r.z) { float e = length(vec2(p.x - lo, max(p.y - runTop.x, 0.0))); if (e < d) { d = e; side = p.x - lo; along = lo - (p.y - r.z); } }
        if ((abs(hi - runEnds.y) < 0.02 || abs(hi - runEnds.x) < 0.02) && p.y > r.z) { float e = length(vec2(p.x - hi, max(p.y - runTop.y, 0.0))); if (e < d) { d = e; side = p.x - hi; along = hi + (p.y - r.z); } }
        if (d > 1.6 || a < 0.01) continue;
        float in_ = smoothstep(hw, hw * 0.55, d), n = tile(vec3(along * 0.9 - time * 2.4, side * 2.0, 1.0)).x, m = tile(vec3(along * 2.6 - time * 4.2, side * 5.0, 4.0)).x, line_ = 0.0;
        for (int k = 0; k < 4; k++) { float fk = float(k), w = hw * 0.62 * sin(along * (1.7 + 0.8 * fk) - time * (5.0 + 1.3 * fk) + fk * 1.9); line_ += exp(-sq((side - w) / (hw * 0.15))) * (0.6 + 1.2 * max(0.0, tile(vec3(along * 0.8 - time * (2.0 + fk), fk * 3.0, 2.0)).x + 0.2)); }
        sum += a * (mix(vec3(1.0, 0.58, 0.18), vec3(0.42, 0.62, 1.0), cool) * (in_ * (0.50 + 0.9 * n + 0.5 * m) + 0.26 * exp(-max(d - hw * 0.7, 0.0) * 5.0) + 0.06 * exp(-d * 1.8)) + vec3(1.0, 0.88, 0.62) * line_ * in_ * 1.25);
    }
    return max(sum, vec3(0.0));
}
/** What is let into a face: its color, its brass and its height, and what gives light. */
void inlaid(vec3 p, inout Hit hit, inout Surface s) {
    vec2 at = onFront(p.xz);
    if (floatAt < 90.0 && abs(p.y - floatAt) > 1.0) return;
    if (wallOn > 0.5) shutters(p, hit, s);
    if (abs(at.x) > 10.85 || abs(at.y) > 6.4) return;
    float there_ = 1.0;
    if (hit.id == GRAPHITE) for (int i = 0; i < airsCount; i++) if (airsAt[i].x < -2.45) there_ = min(there_, smoothstep(0.02, 0.09, max(abs(p.x - airs[i].x) - airs[i].z, abs(p.z - airs[i].y) - airs[i].w)));
    if (there_ < 0.004) return;
    vec4 c = front(at) * there_, m = matter(at), g = lightInk(at) * there_;
    float e = 0.012; vec2 d = vec2(matter(at + vec2(e, 0.0)).b - matter(at - vec2(e, 0.0)).b, matter(at + vec2(0.0, e)).b - matter(at - vec2(0.0, e)).b);
    float metal = c.a > 0.01 ? m.g / max(m.a, 0.02) : 0.0, worn = tile(p * 2.2).x, scratch = tile(vec3(p.x * 3.0, p.y, p.z * 40.0)).x;
    vec3 own = c.rgb / max(c.a, 0.02) * mix(1.0, 1.15 + 0.5 * worn + 0.2 * scratch, metal);
    s.color = mix(s.color, own, c.a); s.metal = mix(s.metal, metal, c.a); s.rough = mix(s.rough, 0.32 + 0.1 * worn, c.a);
    s.color *= 1.0 - 0.97 * g.a; s.metal *= 1.0 - g.a; s.rough = mix(s.rough, 0.2, g.a);
    vec3 around_ = vec3(0.0);
    for (int i = 0; i < 4; i++) { float a = 6.2832 * (float(i) + random(21)) / 4.0, rr = 0.06 + 0.30 * sqrt(random(22 + i)); around_ += lightInk(at + rr * frontZoom * vec2(cos(a), sin(a))).rgb * 0.25 * there_; }
    if (runsCount > 0) { vec3 run = running(p.xz) * (1.0 - g.a); s.glow += run; s.color *= 1.0 - 0.8 * clamp(luma(run), 0.0, 1.0); }
    s.glow += g.rgb * inkLight + around_ * around_ * luma(around_) * 0.42 * inkLight * (1.0 - g.a);
    hit.n = normalize(hit.n - vec3(d.x, 0.0, d.y) * 1.2 * there_ * fine(hit.t, 0.02));
}
Surface skin(inout Hit hit, float wide, int k) {
    vec3 p = hit.p;
    vec4 big = tile(p * 0.6, wide * 0.6), small = tile(p * 7.0, wide * 7.0);
    float frost = smoothstep(0.45, 0.85, hit.n.z + 0.35 * big.x + 0.25 * small.x) * frosty;
    if (hit.id == SNOW || hit.id == ROOFTOP) {
        vec4 mid = tile(p * 2.2, wide * 2.2), grit = tile(p * 19.0, wide * 19.0);
        vec3 bump = 0.22 * vec3(mid.y, mid.w, 0.0) + 0.20 * vec3(small.y, small.w, 0.0) * fine(hit.t, 0.08) + 0.16 * vec3(grit.y, grit.w, 0.0) * fine(hit.t, 0.03) + 0.35 * vec3(tile(p * 0.35).y, tile(p * 0.35).w, 0.0);
        float press = 0.0;
        if (hit.id == SNOW && p.z < groundZ + 0.05 && p.y < -2.6) {
            float step_ = 0.92, kk = floor(p.y / step_), side_ = mod(kk, 2.0) * 2.0 - 1.0;
            vec2 e = vec2(p.x - 0.9 - 0.45 * sin(p.y * 0.13) - side_ * 0.30 - 0.1 * (hash(kk) - 0.5), p.y - (kk + 0.5) * step_);
            float f = sdEllipsoid(vec3(e, 0.0), vec3(0.20, 0.34, 1.0));
            press = smoothstep(0.03, -0.06, f);
            vec2 g = normalize(e / vec2(0.04, 0.116) + 1e-4);
            bump.xy += g * (-1.3 * smoothstep(0.09, 0.0, abs(f + 0.03)) + 0.5 * smoothstep(0.10, 0.0, abs(f - 0.09)));
        }
        hit.n = normalize(hit.n + bump);
        Surface s = surface(vec3(0.82, 0.87, 0.93) * (1.0 + 0.08 * big.x) * (1.0 - 0.45 * press), 0.62);
        return s;
    }
    if (hit.id == WOOD || hit.id == PLANK || hit.id == GABLE) {
        bool flat_ = hit.id == PLANK || k == 62 || k == 79, boards = hit.id == GABLE || k >= 64 && k <= 66 || k == 90 || k >= 70 && k < 72;
        vec3 g = flat_ ? p.xyz : p.zxy;
        if (k >= 70 && k < 72) g = p.yxz;
        float lines = tile(vec3(g.x * 0.35, g.y * 5.5, g.z * 5.5), wide * 5.5).x, fine_ = tile(vec3(g.x * 1.2, g.y * 26.0, g.z * 26.0), wide * 26.0).x, worn = tile(p * 0.35).x;
        float cell = hit.id == PLANK ? p.y + 0.1 : k == 64 || k == 65 ? p.y : k >= 70 && k < 72 ? p.y : p.x, pitch = hit.id == PLANK ? 0.62 : hit.id == GABLE ? 0.5 : k == 90 ? 1.5 : 0.7, seam = (0.5 - abs(fract(cell / pitch) - 0.5)) * pitch;
        vec3 color = mix(vec3(0.075, 0.046, 0.028), vec3(0.285, 0.205, 0.140), clamp(0.5 + 1.3 * lines + 0.5 * fine_ + 0.6 * worn + (boards || hit.id == PLANK ? 0.25 * (hash(floor(cell / pitch)) - 0.5) : 0.0), 0.0, 1.0)) * (1.0 - 0.6 * smoothstep(0.16, 0.34, lines - 0.2 * fine_));
        if (hit.id == WOOD && k < 70 && k != 68 || k >= 79 && k < 95 && k != 90) hit.n = bevel(p, hit.n, 0.05);
        hit.n = normalize(hit.n + 0.30 * vec3(0.0, lines, fine_) * fine(hit.t, 0.06));
        if (boards || hit.id == PLANK) color *= 0.12 + 0.88 * smoothstep(0.008, 0.026, seam);
        Surface s = surface(color, 0.78);
        s.color = mix(s.color, vec3(0.78, 0.83, 0.90), frost * 0.85);
        return s;
    }
    if (hit.id == GRAPHITE) {
        float brush = tile(vec3(p.x * 0.6, p.y * 30.0, p.z * 30.0), wide * 30.0).x, spot_ = tile(p * 2.3, wide * 2.3).x;
        if (k != 90) hit.n = bevel(p, hit.n, 0.07);
        hit.n = normalize(hit.n + 0.05 * vec3(0.0, brush, brush) * fine(hit.t, 0.04) + 0.02 * small.yzw);
        Surface s = surface(vec3(0.024, 0.027, 0.033) * (1.0 + 0.22 * spot_ + 0.4 * brush), 0.44 + 0.06 * spot_);
        if (hit.n.y < -0.6) {
            if (k != 90) { vec2 c = vec2((bLo.x + bHi.x) * 0.5, (slabAt.x + slabAt.y) * 0.5), m = p.xz - c; float line_ = abs(sdRoundBox(m, vec2((bHi.x - bLo.x) * 0.5 - 0.14, (slabAt.x - slabAt.y) * 0.5 - 0.14), 0.2)), in_ = smoothstep(0.022, 0.014, line_) * brassLine; s.color = mix(s.color, vec3(0.62, 0.42, 0.16), in_); s.metal = in_; s.rough = mix(s.rough, 0.32, in_); }
            // The light of the hour on the front, and snow that sticks to it: more of it where the front has nothing to show.
            if (k != 90) {
                float low_ = (p.z - slabAt.y) / (slabAt.x - slabAt.y), clump_ = tile(vec3(p.xz * 1.1, 3.0)).x, drift_ = smoothstep(0.075 + 0.06 * clump_ + 0.03 * bareFront, 0.0, low_ - 0.02 * big.x), grain_ = 0.0;
                for (int q_ = 0; q_ < 2; q_++) { float sz = q_ == 0 ? 0.17 : 0.095; vec2 g_ = p.xz / sz + float(q_) * 7.3; vec3 h_ = hash3(vec3(floor(g_), 4.0 + float(q_))); float rr = sz * (0.05 + 0.11 * h_.z * h_.z), dd = length(fract(g_) - 0.25 - 0.5 * h_.xy) * sz, many_ = 0.05 + 0.20 * bareFront + 0.55 * exp(-low_ * 7.0) + 0.10 * smoothstep(0.3, 0.6, clump_); grain_ = max(grain_, smoothstep(rr + wide, rr - wide, dd) * step(h_.x, many_) * min(1.0, rr / wide)); }
                s.glow += (skyLow * (0.05 + 0.16 * bareFront) + sunColor * 0.012 * bareFront) * (0.25 + 0.75 * smoothstep(0.0, 1.0, low_ + 0.25 * spot_)) ;
                s.color = mix(s.color, vec3(0.80, 0.86, 0.94), clamp(0.75 * grain_ + 0.85 * drift_, 0.0, 0.9) * (0.35 + 0.65 * frosty));
            }
            inlaid(p, hit, s);
        } else if (hit.n.z > 0.6 && k != 90) for (int i = 0; i < slotsCount; i++) { vec2 q = abs(p.xy - vec2(slots[i].x, slabAt.z)) - vec2(slots[i].y, 0.46); float d = max(q.x, q.y); s.color *= mix(1.0, 0.12, smoothstep(0.01, -0.02, d)); if (d < -0.02) { hit.n = vec3(0.0, 0.0, 1.0); s.rough = 1.0; frost = 0.0; } }
        s.color = mix(s.color, vec3(0.75, 0.80, 0.88), smoothstep(0.75, 1.05, hit.n.z + 0.45 * small.x + 0.35 * big.x) * frosty);
        return s;
    }
    if (hit.id == LIME) {
        float ring_ = tile(vec3(p.x * 0.7, p.y * 4.0, p.z * 8.0), wide * 8.0).x, pore = tile(vec3(p.x * 3.0, p.y * 30.0, p.z * 34.0), wide * 34.0).x;
        vec4 b = blocks[k], z = sizes[k];
        Surface s = surface(mix(vec3(0.56, 0.41, 0.235), vec3(0.74, 0.58, 0.365), clamp(0.5 + 1.2 * ring_ + 0.4 * pore, 0.0, 1.0)) * (1.0 - 0.12 * smoothstep(0.0, 0.3, big.x)), 0.5);
        vec2 q = p.xz - vec2(b.x, z.x);
        float weak = fract(b.w) > 0.0 ? b.w : 1.0, letter_ = 0.0;
        if (hit.n.y < -0.5) {
            float l = face(k, q), e = 0.012, up = smoothstep(0.004, -0.004, l), rim = smoothstep(-0.05 * z.z * 2.0, 0.0, l) * up;
            vec2 g = vec2(face(k, q + vec2(e, 0.0)) - face(k, q - vec2(e, 0.0)), face(k, q + vec2(0.0, e)) - face(k, q - vec2(0.0, e))) / (2.0 * e);
            // The letters stand out: light on their upper sides, and their shadow on the wood.
            vec2 off = shadeWay * 0.05;
            float cast_ = smoothstep(0.02, -0.02, face(k, q - off)) * (1.0 - up);
            s.color *= (1.0 - 0.55 * cast_) * (1.0 - 0.22 * smoothstep(0.08, 0.0, l) * (1.0 - up));
            float brown_ = clamp((1.0 - named[k].y) / 0.50, 0.0, 1.0);
            if (up > 0.5) { letter_ = 1.0; s = surface(mix(mix(vec3(0.205, 0.0015, 0.003), vec3(0.195, 0.001, 0.002), named[k].x), vec3(0.046, 0.020, 0.011), brown_), 0.45); hit.n = normalize(vec3(g.x * rim * 1.3, -1.0, g.y * rim * 1.3)); }
            else { hit.n = bevel(p, hit.n, 0.07); hit.n = normalize(hit.n + 0.05 * vec3(0.0, ring_, pore) * fine(hit.t, 0.04)); }
        } else { hit.n = bevel(p, hit.n, 0.07); s.color *= 0.9; }
        limeBase = s.color;
        s.color *= 0.30 + 0.70 * min(weak, 1.0);
        s.glow = s.color * named[k].x * (letter_ > 0.5 ? 0.02 : 0.16);
        return s;
    }
    if (hit.id == AIRB) {
        vec4 e = airsAt[k];
        float worn = tile(p * 2.2, wide * 2.2).x, scratch = tile(vec3(p.x * 3.0, p.y, p.z * 40.0), wide * 40.0).x;
        Surface s = surface(mix(vec3(0.46, 0.29, 0.11), vec3(0.80, 0.56, 0.25), clamp(0.5 + 1.3 * worn + 0.4 * scratch, 0.0, 1.0)), 0.30 + 0.16 * worn, 1.0);
        bool face_ = hit.n.y < -0.5;
        hit.n = bevel(p, hit.n, 0.05);
        if (face_ && e.w < 0.5) inlaid(p, hit, s);
        s.glow += s.color * vec3(0.26, 0.25, 0.25) * (0.45 + 0.55 * farDim);
        s.color *= e.z; s.glow *= e.z;
        return s;
    }
    if (hit.id == WOOL) {
        handNow = vec4(bU, bLo.x);
        vec3 q = handPlace(p); bool sleeve = q.x < -0.60; float a = atan(q.y, q.z);
        float loops = sleeve ? 0.5 + 0.8 * tile(vec3(q.x * 5.0, q.y * 5.0, q.z * 8.0), wide * 8.0).w : q.x < -0.16 ? 0.5 + 0.5 * cos(a * 26.0) : knit(q.x + 0.02 * small.y, q.z * 0.9 + q.y * 0.6);
        hit.n = normalize(hit.n + 0.30 * vec3(0.5 - loops, small.y, small.w) * fine(hit.t, 0.04));
        Surface s = surface(sleeve ? mix(vec3(0.016, 0.026, 0.055), vec3(0.055, 0.075, 0.125), loops) : mix(vec3(0.085, 0.080, 0.075), vec3(0.34, 0.325, 0.30), loops), 0.95);
        s.color = mix(s.color, vec3(0.7, 0.75, 0.83), 0.5 * smoothstep(0.75, 1.1, hit.n.z + 0.6 * small.x) * float(sleeve));
        return s;
    }
    if (hit.id == RIB) {
        vec4 b = ribs[k], at = ribsAt[k], of = ribsOf[k]; bool roll_ = bLo.x > 90.0; float lit = at.z;
        float u = roll_ ? (atan(hit.n.x, -hit.n.y) / 6.2832 + 0.5) * 6.0 : (p.x - b.x) / of.x * 24.0, cell = clamp(floor(u), 0.0, 23.0), f = abs(fract(u) - 0.5), v = texelFetch(listsOf, ivec2(int(cell), int(b.w + 0.5)), 0).r / 1.6;
        vec3 c = mix(vec3(0.072, 0.082, 0.105), v > 0.0 ? vec3(1.0, 0.23, 0.014) : vec3(0.042, 0.24, 1.0), pow(min(abs(v), 1.0), 0.8));
        float edge = smoothstep(0.50, 0.42, f) * smoothstep(0.0, 0.025, (roll_ ? of.y + 0.10 : of.y) - abs(p.z - b.y));
        Surface s = surface(mix(vec3(0.02), c * 0.7, edge), 0.4);
        s.glow = c * edge * (0.34 + 1.1 * lit + (roll_ ? 0.25 : 0.0)); s.color *= at.w * at.y; s.glow *= at.w * at.y; s.glow += (c * 1.25 + vec3(0.06, 0.04, 0.02)) * edge * of.z * at.y * (0.75 + 0.35 * exp(-sq((p.z - b.y) / of.y) * 1.5));
        // Trunk's list lights by how much each cell has changed.
        if (changed > 0.01 && abs(b.w - 16.0) < 0.5 && !roll_) { float by = abs(texelFetch(listsOf, ivec2(int(cell), 19), 0).r) / 0.74; s.glow *= 1.0 - 0.45 * changed; s.glow += vec3(1.0, 0.72, 0.34) * edge * changed * 1.9 * pow(clamp(by, 0.0, 1.0), 1.5); }
        return s;
    }
    if (hit.id == SIGN) {
        int i = k - 100; vec3 q = bLo; float on = min(archAt[i].w, 1.6), l = carved(i, q.xz), m = smoothstep(0.012, -0.012, l) * step(hit.n.y, 0.3) * (signBoard > 0.5 ? smoothstep(0.02, 0.4, on) : 1.0), grain_ = tile(vec3(q.x * 0.5, q.y, q.z * 5.0), wide * 5.0).x;
        Surface s = surface(mix(mix(vec3(0.15, 0.095, 0.055), vec3(0.36, 0.26, 0.16), clamp(0.5 + 1.1 * grain_ + 0.4 * tile(q * 2.0).x, 0.0, 1.0)) * (signBoard > 0.5 ? 0.62 : 1.0), vec3(0.02), m), 0.6);
        s.glow = m * vec3(1.0, 0.72, 0.34) * (0.05 + (signBoard > 0.5 ? 1.35 : 1.9) * on) + vec3(1.0, 0.6, 0.25) * (signBoard > 0.5 ? 0.02 : 0.06) * on;
        return s;
    }
    if (hit.id == BIT) {
        vec4 b = bits[k], o = bitsOf[k]; float v = clamp(o.y, -1.0, 1.0);
        vec3 col = mix(vec3(0.072, 0.082, 0.105), v > 0.0 ? vec3(1.0, 0.23, 0.014) : vec3(0.042, 0.24, 1.0), pow(abs(v), 0.8));
        Surface s = surface(col * 0.7, 0.35); hit.n = bevel(p, hit.n, 0.04);
        s.glow = (col * 0.95 + vec3(0.04, 0.03, 0.02)) * o.w;
        return s;
    }
    if (hit.id == IRON) return surface(vec3(0.03, 0.03, 0.032), 0.5, 0.6);
    if (hit.id == CAP) return surface(mix(vec3(0.40, 0.25, 0.09), vec3(0.74, 0.52, 0.23), clamp(0.5 + 1.3 * small.x, 0.0, 1.0)), 0.32, 1.0);
    return surface(vec3(0.3), 0.6);
}
/** A fine line: how much of it is seen. */
float thread(float d, float wide, float fp) { float w = wide + 0.55 * fp; return exp(-d * d / (w * w)) * wide / w; }
/** The web: 7 x 7 x 96 arcs in the air, each as bright as its weight in the model, and the one that will be cut. */
/** A number in the ice, as a soft print. */
vec3 iceNumber(vec3 c, vec3 p, float wide, int k, vec3 ink_) {
    vec4 w = iceWords[k], m = ices[k];
    if (w.y < 0.01) return c;
    float dw = words(int(w.x + 0.5), (p.xz - 0.5 * (m.xy + m.zw) - vec2(0.0, w.w)) / w.z) * w.z;
    c = mix(c, ink_, w.y * (luma(ink_) < 0.2 ? 0.985 : 0.86) * smoothstep(0.010, -0.014, dw));
    return c * (1.0 - 0.25 * w.y * smoothstep(0.06, 0.0, dw) * step(0.0, dw) * step(0.2, luma(ink_)));
}
vec3 webLight(Ray r, float tHit) {
    vec3 sum = vec3(0.0);
    if (web.x > 0.004) for (int layer = 0; layer < 3; layer++) {
        float y = layer == 0 ? -1.85 : layer == 1 ? -0.7 : 0.8, t = (y - r.origin.y) / r.direction.y;
        if (t < 0.0 || t > tHit) continue;
        vec3 p = r.origin + r.direction * t;
        float z = p.z - webZ, fp = footprint(t), step_ = webMask.x > 0.5 ? 12.0 : 3.0, off_ = float(layer) * (webMask.x > 0.5 ? 4.0 : 1.0), on = web.x * smoothstep(0.0, 2.5, web.z - p.x);
        if (z < 0.0 || z > 5.6 || on < 0.004) continue;
        if (webMask.x > 1.5) {
            // 49 arcs: one for each two tokens, seven from each token, one token after the other.
            if (layer != 1) continue;
            for (int j = 0; j < 7; j++) for (int i = 0; i < 7; i++) {
                float d, u = 0.5, grown = smoothstep(0.0, 1.0, webMask.y - float(j) - 0.04 * float(i));
                if (grown < 0.01) continue;
                if (i == j) { float dx = p.x - webX[i], rr = 0.24; d = abs(length(vec2(dx, z - rr)) - rr); }
                else {
                    float lo = min(webX[i], webX[j]), span = abs(webX[i] - webX[j]); u = (p.x - lo) / span;
                    if (u <= 0.0 || u >= 1.0) continue;
                    float b = 4.0 * u * (1.0 - u), high = pow(span, 0.72) * web.w * (i < j ? 0.40 : 0.50), slope = high * 4.0 * (1.0 - 2.0 * u) / span;
                    d = abs(z - b * high) / sqrt(1.0 + slope * slope); u = i > j ? 1.0 - u : u;
                    if (1.0 - u > grown * 1.02) continue;
                }
                sum += vec3(1.0, 0.64, 0.24) * thread(d, 0.022, fp) * (0.95 + 1.6 * exp(-9.0 * fract(1.0 - u * 0.8 + time * 0.5 + float(j) * 0.37))) * on * (grown < 0.99 ? 1.8 : 1.0);
            }
            continue;
        }
        for (int j = 0; j < 7; j++) { if (web.y > 0.5 && j != 4) continue;
            for (int i = 0; i < 7; i++) {
                float f, d, u = 0.5, n;
                if (i == j) { if (web.y > 0.5) continue; float dx = p.x - webX[i], rr = (dx * dx + z * z) / (2.0 * z + 1e-3); f = (rr - 0.05) / 0.36 * 96.0; n = floor((f - off_) / step_ + 0.5) * step_ + off_; if (n < 0.0 || n > 95.0) continue; d = abs(rr - 0.05 - 0.36 * n / 96.0) * 2.0 * z / max(rr, 0.05); }
                else {
                    float lo = min(webX[i], webX[j]), span = abs(webX[i] - webX[j]); u = (p.x - lo) / span;
                    if (u <= 0.0 || u >= 1.0) continue;
                    float b = 4.0 * u * (1.0 - u), high = pow(span, 0.72) * web.w, half_ = i < j ? 0.0 : 0.5;
                    f = (z / (b * high) - 0.12) / 0.60 * 96.0 - half_ * step_ / 3.0; n = floor((f - off_) / step_ + 0.5) * step_ + off_;
                    if (n < 0.0 || n > 95.0) continue;
                    float s = 0.12 + 0.60 * (n + half_ * step_ / 3.0) / 96.0, slope = s * high * 4.0 * (1.0 - 2.0 * u) / span;
                    d = abs(z - s * b * high) / sqrt(1.0 + slope * slope);
                    if (i > j) u = 1.0 - u;
                }
                float w = texelFetch(weightsOf, ivec2(int(mod(n, 16.0)) * 7 + i, int(n / 16.0) * 7 + j), 0).r, pulse = fract(u * 0.8 - time * 0.7 + hash(n * 3.7 + float(i * 7 + j)));
                if (webMask.x > 0.5) { w = (i > j ? webMask.y : 1.0) * (j == 4 ? 0.10 + 0.34 * webMask.z : 0.10 * (1.0 - 0.8 * webMask.z)); if (w < 0.004) continue; sum += (i > j ? vec3(0.40, 0.62, 1.0) : vec3(1.0, 0.62, 0.22)) * w * 2.6 * thread(d, 0.016, fp) * (0.6 + 1.6 * exp(-9.0 * (1.0 - pulse))) * on; continue; }
                sum += mix(vec3(0.42, 0.66, 1.0), vec3(1.0, 0.62, 0.22), smoothstep(0.35, 0.65, hash(n * 1.7 + 2.0))) * (web.y > 0.5 ? 0.06 + 1.2 * pow(w, 0.7) : 0.022 + 1.25 * w * sqrt(w)) * thread(d, 0.0075, fp) * (0.5 + 2.4 * exp(-9.0 * (1.0 - pulse))) * on;
            } }
    }
    if (oneAt.x > 0.004) {
        float t = (-2.1 - r.origin.y) / r.direction.y;
        if (t > 0.0 && t < tHit + 0.3) {
            vec3 p = r.origin + r.direction * t;
            float span = webX[4] - webX[1], u = (p.x - webX[1]) / span, m = oneAt.y, b = 4.0 * u * (1.0 - u), e = 1.0 - pow(abs(2.0 * u - 1.0), 24.0), high = 0.245 * pow(span, 0.72), z = p.z + 0.98;
            if (u > 0.0 && u < 1.0) { float at = mix(high * b, -1.92 * e, m), slope = mix(high * 4.0 * (1.0 - 2.0 * u) / span, 0.0, m), d = abs(z - at) / sqrt(1.0 + slope * slope), pulse = fract(u * 2.0 - time * 1.1); sum += oneAt.x * (vec3(1.0, 0.90, 0.66) * thread(d, 0.05, footprint(t)) * (1.5 + 1.2 * exp(-6.0 * (1.0 - pulse))) + vec3(1.0, 0.60, 0.20) * 0.28 * exp(-d * d / 0.05)); }
        }
    }
    return sum;
}
/** The light on its way as threads: each thread is a list, and its cells run along it. */
vec3 strandLight(Ray r, float tHit) {
    vec3 sum = vec3(0.0);
    for (int k = 0; k < 4; k++) {
        float fk = float(k), y = -2.04 - 0.055 * fk, t = (y - r.origin.y) / r.direction.y;
        if (t < 0.02 || t > tHit) continue;
        vec3 p = r.origin + r.direction * t;
        float from_ = smoothstep(strand.x - 0.1, strand.x + 0.9, p.x), ends = from_ * smoothstep(strand.y + 0.10, strand.y - 0.9, p.x), fp = footprint(t);
        if (ends < 0.01 || abs(p.z - strand.z) > 0.9) continue;
        for (int j = 0; j < 3; j++) {
            float f = fk * 3.0 + float(j), w = from_ * (0.125 * sin(p.x * (0.9 + 0.11 * f) + f * 2.1 - time * 1.7) + 0.045 * sin(p.x * 2.6 - f - time * 2.9)), d = abs(p.z - strand.z - w), u = p.x * 2.6 - time * 4.2 + f * 7.3, cell = mod(floor(u), 24.0), e = smoothstep(0.0, 0.12, fract(u)) * smoothstep(1.0, 0.88, fract(u));
            float v = texelFetch(listsOf, ivec2(int(cell), 8), 0).r / 1.4;
            vec3 hue = mix(vec3(0.95, 0.82, 0.62), v > 0.0 ? vec3(1.0, 0.42, 0.08) : vec3(0.18, 0.50, 1.0), min(abs(v) * 1.4, 1.0));
            sum += hue * thread(d, 0.016 + 0.004 * fk, fp) * (0.25 + 1.5 * e) * ends;
        }
    }
    return sum * strand.w * 0.62;
}
/** The name, written by snow that sticks on the cloth. */
vec3 snowName(vec3 p, vec3 c) {
    vec2 q = p.xz - nameAt.xy;
    if (nameAt.w < -1.0 || abs(q.x) > 8.6 || abs(q.y) > 1.6) return c;
    int k = int(nameOf + 0.5);
    float rag = 0.035 * tile(p * 2.3).x + 0.022 * tile(p * 7.0).x, l = words(k, q / nameAt.z) * nameAt.z + rag, e = 0.02, cell = 0.6 * hash2(floor(p.xz * 16.0)).x + 0.4 * clamp(0.5 + tile(p * 1.7).x, 0.0, 1.0), come = nameAt.w - 0.9 * (q.x + 6.8) / 13.6 - 0.5 * cell;
    float grow = smoothstep(0.0, 0.22, come), m = smoothstep(0.012, -0.02, l) * grow, shade_ = smoothstep(0.14, -0.08, words(k, (q - vec2(0.07, -0.09)) / nameAt.z) * nameAt.z) * smoothstep(0.2, 0.9, come);
    vec2 g = vec2(words(k, (q + vec2(e, 0.0)) / nameAt.z) - words(k, (q - vec2(e, 0.0)) / nameAt.z), words(k, (q + vec2(0.0, e)) / nameAt.z) - words(k, (q - vec2(0.0, e)) / nameAt.z)) * nameAt.z / (2.0 * e);
    float round_ = smoothstep(-0.20, 0.02, l); vec4 b1 = tile(p * 5.0), b2 = tile(p * 14.0);
    vec3 n = normalize(vec3(g.x * round_ * 1.2, -1.0, g.y * round_ * 1.2) + 0.30 * vec3(b1.y, 0.0, b1.w) + 0.18 * vec3(b2.y, 0.0, b2.w));
    vec3 snow_ = vec3(0.84, 0.89, 0.95) * (vec3(0.17, 0.27, 0.48) * (0.6 + 0.5 * n.z) + vec3(1.0, 0.93, 0.82) * 0.95 * max(0.0, dot(n, normalize(vec3(-0.45, -0.75, 0.55))))) + vec3(0.9) * smoothstep(0.985, 0.999, hash2(floor(p.xz * 34.0)).y) * 0.7;
    return mix(c * (1.0 - 0.5 * shade_), snow_, m);
}
vec3 farWorld(Ray r, vec3 c) {
    // Two layers of plates at their distances.
    for (int k = 0; k < 2; k++) {
        float y = k == 0 ? 29.0 : 14.0, t = (y - r.origin.y) / r.direction.y;
        if (t < 0.0) continue;
        vec3 p = r.origin + r.direction * t;
        vec2 at = vec2(p.x + 1.4, p.z - 2.4) * 1900.0 / ((y + 34.0) * 100.0);
        at.x = 9.55 - abs(mod(at.x - 9.55, 38.2) - 19.1);
        vec4 a = vec4(0.0);
        if (k == 0) { if (moods.x > 0.0) a += blueFar(at) * moods.x; if (moods.y > 0.0) a += dayFar(at) * moods.y; if (moods.z > 0.0) a += eveFar(at) * moods.z; }
        else { if (moods.x > 0.0) a += blueNear(at) * moods.x; if (moods.y > 0.0) a += dayNear(at) * moods.y; if (moods.z > 0.0) a += eveNear(at) * moods.z; }
        c = c * (1.0 - a.a) + a.rgb / max(sqrt(a.a), 0.25) * sqrt(a.a) / 0.42 * farDim;
    }
    return c;
}
vec3 light(Ray ray) {
    vec3 far_ = air(ray.direction), c = far_ + stars(ray.direction, 0.35) * 0.5 * starsOn;
    Hit hit = trace(ray);
    int k = bK;
    { Surface none = surface(vec3(0.0), 1.0); if (hit.found && hit.p.y < 14.0) seen(hit, none); }
    float t = hit.found ? hit.t : 400.0;
    // What is behind the plates, and the plates themselves.
    if ((!hit.found || hit.p.y > 14.0)) {
        vec3 c0 = c;
        if (hit.found) { Surface s = surface(vec3(0.82, 0.87, 0.93), 0.7); c0 = around(s, hit, ray, skyHigh * 2.6 * skyLight, skyLow * 1.2 * skyLight, vec3(0.0)) + s.color * sunColor * 0.35; c0 = mix(c0, far_, 1.0 - exp(-max(hit.t - 40.0, 0.0) * 0.016)); }
        vec3 w = farWorld(Ray(ray.origin, ray.direction), c0);
        c = w;
        hit.found = false;
    }
    if (hit.found) {
        float wide = footprint(hit.t);
        vec3 p = hit.p;
        if (hit.id == LINEN) {
            vec2 j = (vec2(random(11), random(12)) - 0.5) * shadowSoft;
            vec2 q = (p.xz - vec2(0.0, sheetOf.y)) * sheetOf.x - vec2(0.0, sheetOf.z);
            if (flow > 0.001) { vec3 w = vec3(q * 0.42, time * 0.22); vec4 n1 = tile(w), n2 = tile(w * 2.7 + 5.0); q += flow * (0.95 * vec2(n1.y, n1.x * 1.6 + 0.25) + 0.36 * vec2(n2.y, n2.w)); j *= 1.0 + 5.0 * flow; }
            vec4 a = sheetInk(q + j * 2.0), b = sheetText((p.xz - vec2(0.0, sheetOf.y)) * sheetOf.x - vec2(0.0, sheetOf.z));
            vec3 lit_ = linen(p, hit.n, wide) * glow;
            float pool = 0.0; for (int i = 0; i < throwsCount; i++) { vec4 w = throws[i]; pool += w.w * smoothstep(w.z, w.z * 0.80, length((p.xz - vec2(0.0, sheetOf.y)) * sheetOf.x - w.xy)); }
            vec3 through = (vec3(mix(clothDim, 1.08, min(pool, 1.0))) * (1.0 - a.a) + a.rgb) * (1.0 - b.a) + b.rgb;
            // The columns of ice throw a shadow on the cloth, and some of their blue light.
            vec3 blue_ = vec3(0.0);
            if (icesOn > 0.5) for (int i = 0; i < icesCount; i++) { vec4 m = ices[i], o = icesOf[i]; if (abs(o.w - 2.0) < 0.5 || o.z < 0.01) continue; vec2 hf = (m.zw - m.xy) * 0.5; float sd = sdRoundBox(p.xz - (m.xy + m.zw) * 0.5 - vec2(0.62, -0.22), hf * 1.06 + 0.03, 0.12), k_ = min(o.z, 1.0); through *= 1.0 - 0.52 * k_ * smoothstep(0.42, -0.22, sd); if (o.w < 0.5 || o.w > 2.5) { float net = pow(clamp(0.62 + 0.9 * tile(vec3(p.x * 1.5 + 0.1 * time, p.z * 1.1, 2.0)).x * tile(vec3(p.x * 0.9, p.z * 1.9 - 0.12 * time, 7.0)).x * 4.0 + 0.35 * tile(vec3(p.xz * 2.6, 5.0)).x, 0.0, 1.6), 5.0); blue_ += mix(vec3(0.16, 0.38, 0.85), vec3(0.95, 0.46, 0.10), step(2.5, o.w)) * o.z * (0.10 * exp(-max(sd, 0.0) * 1.3) + 0.15 * net * smoothstep(0.35, -0.35, sd)); } }
            c = lit_ * through + blue_ + vec3(0.004, 0.006, 0.010) + vec3(0.62, 0.58, 0.50) * skyHigh * 0.28 * (1.0 - 0.8 * max(a.a, b.a)) + a.rgb * litInk * smoothstep(0.83, 0.88, luma(a.rgb));
            c += vec3(0.62, 0.57, 0.48) * frontColor * 0.35 * (1.0 - max(a.a, b.a));
            c += b.rgb * printGlow;
            for (int i = 0; i < carriedCount; i++) { vec4 q = carried[i]; float d = length(p.xz - q.xy); c += mix(vec3(0.45, 0.66, 1.0), vec3(1.0, 0.70, 0.36), q.z) * q.w * 0.16 / (1.0 + d * d * 0.35) * (1.0 - 0.9 * max(a.a, b.a)); }
            c = snowName(p, c);
        } else if (hit.id == ICEB) {
            vec4 m = ices[k], o = icesOf[k]; vec3 n = hit.n;
            float light_ = o.z, n1 = tile(vec3(p.x * 0.8, p.y * 1.1 + time * 0.12, p.z * 0.8)).x, n2 = tile(p * 2.7 + 3.0).x, n3 = tile(vec3(p.x * 7.0, p.y * 2.0, p.z * 7.0), wide * 7.0).x, rim = 1.0 - abs(dot(ray.direction, n));
            float ex = min(p.x - m.x, m.z - p.x), ez = min(p.z - m.y, m.w - p.z), edge = abs(n.y) > 0.5 ? min(ex, ez) : abs(n.x) > 0.5 ? ez : ex, glow_ = exp(-max(edge, 0.0) * 13.0), soft_ = exp(-max(edge, 0.0) * 3.2);
            vec3 refl = air(reflect(ray.direction, n)) * (0.10 + 0.7 * rim * rim) + glowColor * glow * 0.05 * rim;
            if (abs(o.w - 2.0) < 0.5) c = vec3(1.0, 0.97, 0.90) * 1.9 * light_;
            else if (o.w > 0.5 && o.w < 1.5) { float g_ = step(1.2, o.w); c = vec3(0.004, 0.005, 0.009) + refl * 0.35 + mix(vec3(0.34, 0.50, 1.0), vec3(0.50, 0.30, 0.14), g_) * (0.55 * exp(-max(g_ > 0.5 ? ex : edge, 0.0) * 34.0) + 0.02 * soft_) * light_ + vec3(0.05, 0.07, 0.14) * max(0.0, n2) * 0.15 * light_ * (1.0 - 0.8 * g_); if (n.y < -0.5) c = iceNumber(c, p, wide, k, vec3(0.90, 0.80, 0.66) * light_); }
            else {
                // The squares of one by one, so that an area can be counted.
                vec2 unit_ = abs(m.z - m.x - iceUnit.y) < 0.004 || m.z - m.x < 0.36 && n.y < -0.5 ? iceUnit.yz : vec2(iceUnit.x), u = (p.xz - m.xy) / unit_, g = abs(fract(u + 0.5) - 0.5), w_ = vec2(0.010) + 0.7 * wide / unit_;
                float lines = abs(n.y) > 0.5 ? max(exp(-sq(g.x / w_.x)) * step(0.25, u.x), exp(-sq(g.y / w_.y)) * step(0.25, u.y)) : 0.0, crack = exp(-sq(tile(vec3(p.x * 0.9, p.z * 0.7, 4.0)).x / 0.012)) * 0.6 + exp(-sq(tile(vec3(p.x * 1.7 + 3.0, p.z * 1.3, 8.0)).x / 0.010)) * 0.3;
                float streak = smoothstep(-0.05, 0.45, tile(vec3(p.x * 0.45 + p.z * 1.3, p.z * 0.5 - p.x * 0.35, 2.0)).x + 0.25 * n2), core_ = exp(-sq((p.z - 0.5 * (m.y + m.w)) / (0.30 * (m.w - m.y) + 0.12)));
                vec3 cellB = vec3(floor(p.x * 8.0), floor(p.z * 8.0), 3.0), hb = hash3(cellB); float bub = smoothstep(0.10, 0.02, length(fract(p.xz * 8.0) - 0.25 - 0.5 * hb.xy)) * step(0.80, hb.z);
                float am = step(2.5, o.w); lines *= 1.0 - am;
                // Larger bubbles, in two depths, each with a bright edge.
                for (int b_ = 0; b_ < 2; b_++) { float fb = float(b_), ss = 3.1 + 1.7 * fb; vec2 q_ = p.xz * ss + fb * 5.3 + (ray.direction.xz / max(abs(ray.direction.y), 0.2)) * (0.16 + 0.2 * fb) * ss; vec3 h_ = hash3(vec3(floor(q_), 9.0 + fb)); float d_ = length(fract(q_) - 0.3 - 0.4 * h_.xy), r_ = 0.05 + 0.13 * h_.z * h_.z; bub += step(0.55, h_.y) * (0.9 * exp(-sq((d_ - r_) / 0.022)) + 0.7 * smoothstep(r_, 0.0, length(fract(q_) - 0.3 - 0.4 * h_.xy - vec2(-0.3, 0.3) * r_)) * 0.5); }
                vec3 deep_ = mix(vec3(0.003, 0.040, 0.205), vec3(0.20, 0.062, 0.003), am), mid_ = mix(vec3(0.012, 0.195, 0.80), vec3(0.88, 0.36, 0.02), am), pale = mix(vec3(0.50, 0.84, 1.22), vec3(1.25, 0.86, 0.42), am), inner_ = mix(vec3(0.02, 0.26, 0.72), vec3(0.75, 0.30, 0.02), am);
                c = mix(deep_, mid_, clamp(0.30 + 0.9 * n1 + 0.3 * n2 + 0.25 * core_, 0.0, 1.0)) * (0.40 + 0.75 * soft_) * light_ + inner_ * (0.46 * streak + 0.22 * core_) * light_;
                c += pale * (1.35 * glow_ + 0.14 * soft_ + 0.26 * crack + 0.34 * bub + 0.05 * n3) * light_ + pale * 0.34 * lines * light_;
                // A number in the ice, as a soft print.
                if (n.y < -0.5) c = iceNumber(c, p, wide, k, am > 0.5 ? vec3(0.030, 0.012, 0.002) : vec3(0.90, 0.97, 1.12) * (0.40 + 0.75 * light_));
                // Frost on its upper edge.
                float frost_ = smoothstep(0.085, 0.0, m.w - p.z + 0.05 * tile(vec3(p.x * 5.0, p.z * 5.0, 1.0)).x) * step(0.16, m.w - m.y);
                c = mix(c, mix(vec3(0.80, 0.93, 1.12), vec3(1.2, 0.95, 0.62), am) * (0.35 + 0.75 * light_), frost_ * (abs(n.y) > 0.5 ? 0.85 : 0.6));
                if (n.z > 0.5) c = mix(c, mix(vec3(0.74, 0.92, 1.18), vec3(1.25, 0.95, 0.60), am) * light_, 0.8);
                if (abs(n.x) > 0.5) c *= 0.55;
                c += refl * 1.3;
            }
        } else if (hit.id == BULB) c = heat(2650.0) * 26.0 * bulb.w;
        else if (hit.id == GLASS) {
            float b = lamps[k].z, rim = 1.0 - abs(dot(ray.direction, hit.n)), wave_ = 0.062 * sin((p.x - lamps[k].x) * 38.0), off_ = abs(p.z - lamps[k].y - wave_) / sqrt(1.0 + sq(2.2 * cos((p.x - lamps[k].x) * 38.0))), in2 = smoothstep(0.80, 0.72, abs(p.x - lamps[k].x) / lampLong), coil = (1.15 * exp(-sq(off_ / 0.010)) * smoothstep(0.02, 0.004, wide) + (0.35 + 0.65 * smoothstep(0.004, 0.02, wide)) * exp(-sq(off_ / 0.034))) * in2;
            vec3 warm = mix(vec3(1.0, 0.46, 0.13), vec3(1.0, 0.82, 0.55), clamp(b * 0.35, 0.0, 1.0));
            c = air(reflect(ray.direction, hit.n)) * (0.16 + 1.0 * rim * rim) + glowColor * glow * 0.05 * rim + vec3(0.02, 0.022, 0.026) + warm * b * mix(0.22 + 0.75 * (1.0 - rim), 0.07 + 0.10 * (1.0 - rim), smoothstep(0.012, 0.003, wide)) + vec3(1.0, 0.86, 0.6) * coil * (0.05 + 3.2 * min(b, 1.5));
        }
        else if (hit.id == PANE) c = heat(2500.0) * 1.5 * (0.6 + 0.4 * tile(p * 1.5).x) * step(0.05, min(abs(p.x), abs(p.z - beamZ - roofUp * 0.46))) * lampsOn;
        else if (hit.id == ICE) { float rim = 1.0 - abs(dot(ray.direction, hit.n)); vec3 r = reflect(ray.direction, hit.n); c = skyLow * (0.7 + 1.6 * rim) + glowColor * glow * 0.13 * (0.4 + 0.6 * rim) + (keyColor * 6.0 + sunColor * 1.2) * pow(max(0.0, dot(r, normalize(keyAt - p))), 60.0) + vec3(0.02, 0.03, 0.05); }
        else if (hit.id == CUBE) { vec3 q = fract((p - vec3(piles[k].x, -2.76, piles[k].y)) / cubeOf) - 0.5; vec3 e = smoothstep(0.36, 0.5, abs(q)) * (1.0 - abs(hit.n)); float edge = max(e.x, max(e.y, e.z)), tone_ = 0.5 + 0.5 * piles2[k]; float n = floor((p.z - piles[k].y) / cubeOf - hit.n.z * 0.01) * piles[k].z + floor((p.x - piles[k].x) / cubeOf - hit.n.x * 0.01), g = mod(floor(n / max(piles2[k], 1.0)), 2.0); c = mix(vec3(1.0, 0.62, 0.16), vec3(1.0, 0.36, 0.04), g) * (hit.n.y < -0.5 ? 1.25 : hit.n.z > 0.5 ? 1.6 : 0.7) * (1.0 - 0.55 * edge); }
        else {
            Surface s = skin(hit, wide, k);
            // How open a place is: inside of the theater, and at the foot of things.
            float open = 1.0;
            if (p.y > -1.4 && abs(p.x) < postX + 1.0 && p.z < beamZ) open = (0.35 + 0.65 * smoothstep(5.9, -1.4, p.y)) * (0.45 + 0.55 * smoothstep(0.0, 1.4, postX + 0.8 - abs(p.x) + 0.3 * step(0.5, abs(hit.n.x)))) * (0.55 + 0.45 * smoothstep(0.0, 1.0, p.z - slabAt.x + 0.8 * step(0.5, hit.n.z)));
            if (hit.id == SNOW) open *= 1.0 - 0.6 * exp(-max(0.0, -p.y - 1.95) * 1.1) * smoothstep(postX + 0.6, postX - 0.4, abs(p.x)) * step(p.y, -1.9);
            if (hit.id == PLANK) for (int i = 0; i < blocksCount; i++) { vec2 q = max(abs(p.xy - vec2(blocks[i].x, sizes[i].w)) - vec2(blocks[i].y, 0.4), 0.0); open *= 1.0 - 0.5 * exp(-length(q) * 3.0); }
            c = around(s, hit, ray, skyHigh * 2.6 * skyLight, skyLow * 1.2 * skyLight, vec3(0.10, 0.13, 0.20) * skyLight * bounce) * open;
            if (hit.id == GABLE) { vec2 rn = normalize(vec2(roofUp, postX + 1.1)); float deep = -dot(vec2(abs(p.x) - postX - 1.1, p.z - beamZ - 0.55), rn); s.color *= 0.30 + 0.70 * smoothstep(0.15, 1.0, deep); }
            float off = hit.id == GABLE || hit.id == WOOD && k == 62 || k == 68 ? 0.45 : 0.02;
            vec3 jit = (vec3(random(3), random(4), random(5)) - 0.5);
            if (luma(sunColor) > 0.005) { vec3 d = normalize(sunAt + jit * 0.09); if (dot(hit.n, d) > 0.0) c += shade(s, hit, ray, d, sunColor) * lightTo(p + hit.n * off, d, 40.0); }
            if (luma(keyColor) > 0.005) { vec3 at = keyAt + jit * 0.9, d = normalize(at - p); if (dot(hit.n, d) > 0.0) c += lamp(s, hit, ray, at, keyColor, 60.0) * lightTo(p + hit.n * off, d, 30.0); }
            {
                if (p.y < clothAt && p.y > -22.0) c += windowShade(s, hit, ray, sheet()) * (hit.id == SNOW ? smoothstep(-1.9, -3.2, p.y) * 0.8 : hit.id == PLANK ? 1.0 : 0.85);
                if (p.y > clothAt - 1.4 && p.y < 6.2 && abs(p.x) < postX + 0.9) c += lamp(s, hit, ray, vec3(lampAt.x, 4.6, 1.4), heat(2500.0) * glow * 5.0, 9.0) * (p.y > clothAt ? 1.0 : 0.5 * smoothstep(clothAt - 1.4, clothAt, p.y) * smoothstep(0.4, -0.2, p.z - cloth.y));
            }
            if (bulb.w > 0.0) { vec3 d = bulb.xyz + jit * 0.3 - p; if (dot(hit.n, d) > 0.0) c += lamp(s, hit, ray, bulb.xyz, heat(2650.0) * 2.1 * bulb.w, 6.5) * lightTo(p + hit.n * 0.02, normalize(d), length(d)); }
            if (s.metal > 0.05) c += windowShade(s, hit, ray, street()) * s.metal;
            c += s.color * (1.0 - s.metal) * mix(frontColor, vec3(luma(frontColor)) * vec3(1.06, 1.0, 0.92), hit.id == LIME ? 0.8 : 0.0) * smoothstep(0.1, -1.0, hit.n.y) * (floatAt < 90.0 && p.y < -10.0 ? 2.4 : 1.0) * (0.6 + 0.4 * open);
            if (hit.id == SNOW || hit.id == ROOFTOP) {
                c += s.color * glowColor * glow * 0.10 * smoothstep(-9.0, -2.0, p.y) * smoothstep(9.5, 7.0, abs(p.x)) * step(p.y, -1.0);
                vec2 cell_ = floor(p.xy * 26.0); float g = hash(cell_ + floor(p.z * 26.0) * 7.0);
                c += vec3(0.85, 0.93, 1.0) * smoothstep(0.988, 0.999, g) * (0.10 + 1.6 * luma(c)) * fine(hit.t, 0.02);
            }
            if (beamAt.w > 0.0 && p.y < slabAt.z) for (int i = 0; i < 4; i++) c += lamp(s, hit, ray, vec3(mix(beamAt.x, beamAt.y, (float(i) + 0.5) / 4.0), slabAt.z - 1.25, beamAt.z), vec3(1.0, 0.84, 0.58) * beamAt.w * 1.3, 3.4);
            if (lampsOnStage > 0.5 && (hit.id == SNOW || hit.id == GRAPHITE || hit.id == CAP || hit.id == LIME || hit.id == AIRB || hit.id == WOOD)) for (int i = 0; i < lampsCount; i++) { vec4 q = lamps[i]; if (q.z * q.w < 0.02 || hit.id == AIRB && p.y < lampY - 0.3) continue; c += lamp(s, hit, ray, vec3(q.x, lampY - (hit.id == LIME || hit.id == AIRB ? 1.5 : 0.75), q.y + (hit.id == LIME ? 0.5 : -0.1)), mix(vec3(1.0, 0.50, 0.16), vec3(1.0, 0.80, 0.52), clamp(q.z * 0.3, 0.0, 1.0)) * q.z * q.w * (hit.id == SNOW ? 1.5 : hit.id == GRAPHITE ? 0.5 : 0.30), hit.id == SNOW ? 6.5 : 3.6); }
            if (icesOn > 0.5 && (hit.id == PLANK || hit.id == LIME || hit.id == GRAPHITE || hit.id == WOOD || hit.id == AIRB)) for (int i = 0; i < icesCount; i++) { vec4 m = ices[i], o = icesOf[i]; if (o.w > 0.5 && o.w < 2.5 || o.z < 0.02) continue; vec2 hf = (m.zw - m.xy) * 0.5; c += lamp(s, hit, ray, vec3(clamp(p.x, m.x, m.z), o.x - 1.1, clamp(p.z, m.y, m.w)), mix(vec3(0.30, 0.56, 1.0), vec3(1.0, 0.56, 0.18), step(2.5, o.w)) * o.z * (hit.id == LIME || hit.id == AIRB ? 0.10 : 0.35) * min(1.0, sqrt(hf.x * hf.y) * 1.6), 3.6); }
            for (int i = 0; i < carriedCount; i++) { vec4 q = carried[i]; q.w *= hit.id == AIRB ? 0.12 : 1.0; if (q.w < 0.01) continue; vec3 hue = mix(vec3(0.45, 0.66, 1.0), vec3(1.0, 0.70, 0.36), q.z); c += lamp(s, hit, ray, vec3(q.x, slabAt.z - 0.85 - 1.3, q.y), hue * q.w, 9.0) + lamp(s, hit, ray, vec3(q.x, 0.9, q.y), hue * q.w * 0.6, 7.0); }
            for (int i = 0; i < archAtCount; i++) { vec4 q = archAt[i]; if (q.w > 0.01 && q.y < 900.0) { vec2 ad = archDir(i), an = vec2(-ad.y, ad.x); c += lamp(s, hit, ray, vec3(q.xy - an * 1.1, groundZ + 2.6), vec3(1.0, 0.64, 0.28) * q.w * 3.4, 8.0) + lamp(s, hit, ray, vec3(q.xy + an * 1.1, groundZ + 2.6), vec3(1.0, 0.64, 0.28) * q.w * 3.4, 8.0); } }
            for (int i = 0; i < pillarsCount; i++) { vec4 q = pillars[i]; float z = clamp(p.z, q.y, q.y + q.z), dd = length(vec3(p.x - q.x, p.y + 0.6, (p.z - z) * 0.8)); c += s.color * (1.0 - s.metal) * mix(vec3(0.45, 0.70, 1.0), vec3(1.0, 0.60, 0.22), step(0.0, q.w)) * abs(q.w) * 0.55 / (1.0 + dd * dd * 1.6) * (0.4 + 0.6 * clamp(hit.n.z, 0.0, 1.0)); }
            c += s.glow;
            // A word can always be read: its block has a floor of light.
            if (hit.id == LIME) { vec2 m_ = named[k]; c += limeBase * max(0.0, (hit.n.y < -0.4 ? blockMin : 0.6 * blockMin) * (1.0 + 0.22 * m_.x) - luma(c) / max(luma(limeBase), 0.01)); c *= m_.y; }
        }
        c = mix(c, far_ * 0.9 + vec3(0.01, 0.014, 0.022), (1.0 - exp(-max(hit.t - 34.0, 0.0) * 0.010)));
    }
    if (floatAt < 90.0) { float u = (floatAt - ray.origin.y) / ray.direction.y; vec2 at = onFront((ray.origin + ray.direction * u).xz); if (u < t - 0.01 && abs(at.x) < 10.85 && abs(at.y) < 6.4) c += lightInk(at).rgb * inkLight; }
    if (bulb.w > 0.0) c += heat(2650.0) * lampAir(ray, t, bulb.xyz, 0.30) * 0.055 * bulb.w;
    c += webLight(ray, t);
    // The air around the ice.
    if (icesOn > 0.5) for (int i = 0; i < icesCount; i++) { vec4 m = ices[i], o = icesOf[i]; if (o.w > 0.5 && o.w < 1.5 || o.z < 0.02) continue; float tt = (o.x - o.y - 0.02 - ray.origin.y) / ray.direction.y; if (tt < 0.02 || tt > t + 0.05) continue; vec3 p = ray.origin + ray.direction * tt; vec2 hf = (m.zw - m.xy) * 0.5; float d = length(max(abs(p.xz - (m.xy + m.zw) * 0.5) - hf, 0.0)); if (d > 0.0 && d < 2.5) c += (abs(o.w - 2.0) < 0.5 ? vec3(1.0, 0.92, 0.75) * 0.22 * exp(-d * 9.0) : (o.w > 2.5 ? vec3(1.0, 0.50, 0.14) : vec3(0.20, 0.46, 1.0)) * 0.10 * exp(-d * 3.0)) * o.z; }
    if (strand.w > 0.01) c += strandLight(ray, t);
    // Light between a cell that comes down and the list.
    if (bitsOn > 0.5) for (int i = 0; i < bitsCount; i++) { vec4 b = bits[i], o = bitsOf[i]; if (o.z < 0.02) continue; for (int k = 0; k < 2; k++) { float tt = (o.x - 0.16 - 0.35 * float(k) - ray.origin.y) / ray.direction.y; if (tt < 0.02 || tt > t) continue; vec3 p = ray.origin + ray.direction * tt; float side = exp(-sq((p.x - b.x) / (b.z * 1.1))), low = fuseZ + 0.30, z = smoothstep(low - 0.5, low, p.z) * smoothstep(b.y + 0.2, b.y - b.w, p.z) + 1.6 * exp(-sq((p.z - low) / 0.20)); c += mix(vec3(1.0, 0.80, 0.52), o.y > 0.0 ? vec3(1.0, 0.50, 0.14) : vec3(0.35, 0.60, 1.0), 0.45) * side * z * o.z * 0.55; } }
    // The air around the lamps of the stage.
    if (lampsOnStage > 0.5) { float tt = (lampY - 0.25 - ray.origin.y) / ray.direction.y; vec3 p = ray.origin + ray.direction * tt; if (tt < t + (hit.found && hit.id == AIRB ? 0.0 : 0.6)) for (int i = 0; i < lampsCount; i++) { vec4 q = lamps[i]; if (q.z * q.w < 0.02) continue; float d = length(vec2(max(abs(p.x - q.x) - 0.72 * lampLong, 0.0), p.z - q.y)); if (d < 5.0) c += mix(vec3(1.0, 0.46, 0.14), vec3(1.0, 0.74, 0.42), clamp(q.z * 0.25, 0.0, 1.0)) * min(q.z, 4.0) * q.w * mix(0.30, 1.0, smoothstep(2.0, 8.0, tt)) * (0.16 * exp(-d * 3.4) + 0.030 * exp(-d * 1.1)); } }
    // The light that the block throws on the cloth, as three beams in the air.
    for (int i = 0; i < throwsCount; i++) { vec4 w = throws[i]; if (w.w < 0.01) continue;
        vec2 to = (w.xy + vec2(0.0, sheetOf.z)) / sheetOf.x + vec2(0.0, sheetOf.y);
        for (int k = 0; k < 5; k++) { float u = (float(k) + 0.2 + 0.6 * random(41)) / 5.0, y = mix(-0.9, 1.95, u), tt = (y - ray.origin.y) / ray.direction.y; if (tt < 0.0 || tt > t) continue; vec3 p = ray.origin + ray.direction * tt; float rr = mix(0.5, w.z / sheetOf.x, u), d = length(p.xz - mix(throwFrom, to, u)); c += vec3(1.0, 0.76, 0.42) * w.w * smoothstep(rr, rr * 0.55, d) * 0.080 * mix(0.04, 1.0, smoothstep(0.35, 1.9, p.z)) * (0.7 + 0.6 * tile(p * 0.9 - vec3(0.0, time * 0.3, 0.0)).x) * (1.5 - u); } }
    if (qAt.w > 0.01) { float tt = (qY - ray.origin.y) / ray.direction.y; vec2 q = (ray.origin + ray.direction * tt).xz - qAt.xy; float d = words(int(qOf + 0.5), q / qAt.z) * qAt.z; if (tt < t) c += vec3(1.0, 0.74, 0.36) * qAt.w * (smoothstep(0.02, -0.03, d) * 1.5 + 0.30 * exp(-max(d, 0.0) * 5.0) * step(d, 1.2)); }
    // A door that is not lit is closed: there is the night in it, and nothing behind it.
    if (signBoard > 0.5) for (int i = 0; i < archAtCount; i++) { float tt, a = archLight(ray, i, tt); if (a > 0.0 && tt < t + 0.02) c = mix(c, vec3(0.010, 0.012, 0.020), smoothstep(0.0, 0.25, a) * 0.97); }
    // The light in the arches: what goes into it is gone.
    for (int i = 0; i < archAtCount; i++) if (archAt[i].w > 0.01 && archAt[i].y < 900.0) { float tt, a = archLight(ray, i, tt); if (a > 0.0 && tt < t + 0.02) c = mix(c, vec3(1.0, 0.70, 0.36) * (0.35 + 1.0 * archAt[i].w), clamp(a * archAt[i].w * 0.92, 0.0, 0.97)); }
    // Pillars of light in the air, with the snow that falls through them.
    for (int i = 0; i < pillarsCount; i++) {
        vec4 q = pillars[i];
        vec2 at = vec2(q.x, -0.6), dxy = ray.direction.xy;
        float s = dot(at - ray.origin.xy, dxy) / dot(dxy, dxy), side = abs((ray.origin.xy + dxy * s - at).x), z = ray.origin.z + ray.direction.z * s, warm = step(0.0, q.w), strong = abs(q.w);
        if (s < 0.0) continue;
        float w = warm > 0.5 && q.z > 6.0 ? 1.05 + 0.10 * (z - q.y) : 0.42, flat_ = exp(-pow(side / w, warm > 0.5 ? 2.0 : 4.0)), core = exp(-sq(side / (w * 0.45)));
        float ends = smoothstep(q.y - 0.06, q.y + 0.08, z) * (warm > 0.5 && q.z > 6.0 ? 1.0 : smoothstep(q.y + q.z + 0.10, q.y + q.z - 0.06, z)), top = exp(-sq((z - q.y - q.z) / 0.16)) * (1.0 - warm);
        float grain_ = 0.78 + 0.5 * tile(vec3((ray.origin.x + dxy.x * s) * 1.3, z * 0.5 - time * 0.55, float(i) + 2.0)).x + 0.25 * tile(vec3((ray.origin.x + dxy.x * s) * 5.0, z * 1.8 - time * 1.4, float(i))).w;
        float behind = hit.found ? smoothstep(-0.2, 0.3, hit.t - s) : 1.0;
        vec3 hue = warm > 0.5 ? vec3(1.0, 0.58, 0.20) : vec3(0.34, 0.60, 1.0);
        c = c * (1.0 - 0.45 * flat_ * ends * min(strong, 1.0) * behind * (1.0 - warm)) + hue * strong * behind * (flat_ * ends * grain_ * 0.55 + core * ends * 0.35 + 0.9 * top * flat_) + vec3(1.0) * strong * behind * core * ends * 0.10;
    }
    if (splitAt.x > 0.0) { float tt = (-1.95 - ray.origin.y) / ray.direction.y, x = ray.origin.x + ray.direction.x * tt; float dim_ = mix(halfDim.x, halfDim.y, smoothstep(-0.25, 0.25, x)); if (hit.found && hit.id == LIME) dim_ = max(dim_, 0.72); c *= mix(1.0, dim_, smoothstep(postX + 1.6, postX - 0.2, abs(x)) * (hit.found ? 1.0 : 0.6)); }
    return mix(c * fadeTo, vec3(1.25, 0.98, 0.64), white);
}
`
