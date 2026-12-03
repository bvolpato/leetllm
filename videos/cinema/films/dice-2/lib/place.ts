// The stadium in closed forms. One unit is a meter: x runs along the straight from 0 (the gate) to 100 (the finish), y goes away from us, z is up.
// What is written on the ground, on the air over the bars and on the board comes from drawings. The drawings are in the places of the flat view: `flat` gives the place of the flat view of a point.
export const LANE_W = 8.4, BAR_H = 4.2, BAR_Y = 1.6
/** The camera of the reading view: 17.6 px for a meter on the line. */
export const READ = { tilt: 0.17, far: 150, lens: 2640, down: 105 }
export const PLACE_GLSL = /* glsl */ `
const float CINDER = 1.0, AMBER = 2.0, PLATES = 3.0, GRAPHITE = 4.0, SLOT = 5.0, STEEL = 6.0, BOARD = 7.0, STEP = 8.0, WALL = 9.0, POST = 10.0, LETTER = 11.0, LAMP = 12.0,  BLOCK = 14.0, BRASS = 15.0, GRASS = 16.0, FUR = 17.0, FLAG = 18.0, PEARL = 19.0;
const float LW = ${LANE_W.toFixed(2)}, BH = ${BAR_H.toFixed(2)}, BY = ${BAR_Y.toFixed(2)};
float sq(float x) { return x * x; }
int hitK; vec3 bLo, bHi, boardQ;
void box(Ray r, vec3 inv, vec3 lo, vec3 hi, float id, int k, inout Hit h) {
    vec3 a = (lo - r.origin) * inv, b = (hi - r.origin) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z);
    if (t0 > t1 || t0 < 0.02 || t0 > h.t) return;
    h.found = true; h.t = t0; h.p = r.origin + r.direction * t0; h.n = -sign(r.direction) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz); h.id = id; hitK = k; bLo = lo; bHi = hi;
}
bool dark(vec3 o, vec3 inv, vec3 lo, vec3 hi) { vec3 a = (lo - o) * inv, b = (hi - o) * inv, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z); return t0 < t1 && t1 > 0.02; }
/** Where a point is on the stage of the flat view, in its pixels. */
vec2 flat_(vec3 p) {
    float c = cos(${READ.tilt}), s = sin(${READ.tilt});
    vec3 eyeR = vec3(50.0, -${READ.far.toFixed(1)} * c, BH * 0.5 + ${READ.far.toFixed(1)} * s), q = p - eyeR;
    vec3 f = vec3(0.0, c, -s), u = vec3(0.0, s, c);
    float d = dot(q, f);
    return vec2(${READ.lens.toFixed(1)} * q.x / d, ${READ.down.toFixed(1)} - ${READ.lens.toFixed(1)} * dot(q, u) / d);
}
// ── The stands: steps of concrete behind the far side and round the two ends ──
const float RISE = 0.86, DEEP = 1.55;
void stands(Ray r, inout Hit h) {
    float y0 = standY, t, u0 = 1.6;
    // The low wall before them.
    vec3 inv = 1.0 / r.direction;
    box(r, inv, vec3(-400.0, y0 - 0.5, 0.0), vec3(500.0, y0, u0), WALL, 0, h);
    if (r.direction.y > 1e-4) {
        // Near the slope, look at the treads and the risers one by one.
        float slope = RISE / DEEP, den = r.direction.z - slope * r.direction.y;
        float tp = -(r.origin.z - u0 - slope * (r.origin.y - y0)) / (abs(den) < 1e-5 ? 1e-5 : den);
        float kk = floor(((r.origin + r.direction * max(tp, 0.0)).y - y0) / DEEP);
        for (int i = -2; i <= 2; i++) {
            float k = kk + float(i);
            if (k < 0.0 || k > 25.0) continue;
            t = (y0 + k * DEEP - r.origin.y) * inv.y;
            vec3 p = r.origin + r.direction * t;
            if (t > 0.0 && t < h.t && p.z > u0 + (k) * RISE - 0.001 && p.z < u0 + (k + 1.0) * RISE) { h = Hit(true, t, p, vec3(0.0, -1.0, 0.0), STEP); hitK = int(k); }
            if (mod(k, 4.0) > 1.5 && mod(k, 4.0) < 2.5) {
                t = (y0 + k * DEEP + 0.5 - r.origin.y) * inv.y; p = r.origin + r.direction * t;
                float fx = mod(p.x + 5.5 * floor(k / 4.0), 13.0) - 6.5, z = p.z - (u0 + (k + 1.0) * RISE);
                if (t > 0.0 && t < h.t && z > -0.05 && z < 1.25 && abs(fx) < 4.0 && (abs(z - 1.12) < 0.08 || (z < 1.1 && abs(abs(fx) - 3.9) < 0.07) || (z < 1.1 && abs(fx) < 0.07))) { h = Hit(true, t, p, normalize(vec3(0.0, -0.8, 0.6)), POST); hitK = 7; }
            }
            t = (u0 + (k + 1.0) * RISE - r.origin.z) * inv.z;
            p = r.origin + r.direction * t;
            if (t > 0.0 && t < h.t && p.y > y0 + k * DEEP && p.y < y0 + (k + 1.0) * DEEP && r.direction.z < 0.0) { h = Hit(true, t, p, vec3(0.0, 0.0, 1.0), STEP); hitK = int(k); }
        }
    }
    if (flags > 0.0) {
        float t2 = (y0 + 38.0 - r.origin.y) * inv.y; vec3 p2 = r.origin + r.direction * t2;
        if (t2 > 0.0 && t2 < h.t && p2.z > 23.0 && p2.z < 34.5 && p2.x > -60.0 && p2.x < 180.0) {
            float k2 = floor(p2.x / 22.0), fx2 = p2.x - k2 * 22.0 - 9.0, z2 = p2.z;
            float wv = sin(fx2 * 1.5 - time * 5.0 + k2 * 1.7) * 0.30 * smoothstep(0.0, 2.0, fx2), top2 = 34.0 - 0.12 * fx2, lowz = 30.6 + 0.20 * fx2;
            if (abs(fx2) < 0.16 && z2 < 34.3) { h = Hit(true, t2, p2, vec3(0.0, -1.0, 0.2), POST); hitK = 7; }
            else if (fx2 > 0.0 && fx2 < 6.2 && z2 + wv < top2 && z2 + wv > lowz) { h = Hit(true, t2, p2, normalize(vec3(0.5 * cos(fx2 * 1.5 - time * 5.0 + k2 * 1.7), -1.0, 0.2)), FLAG); hitK = int(mod(k2, 2.0)); }
        }
    }
    // The bend behind the finish and behind the gate, far away: a wall of steps as one slope.
    if (bends > 0.5) for (int s = 0; s < 2; s++) {
        float sx = s == 0 ? 1.0 : -1.0, x0 = s == 0 ? 168.0 : -70.0, den = r.direction.z - 0.56 * sx * r.direction.x;
        t = -(r.origin.z - 1.6 - 0.56 * sx * (r.origin.x - x0)) / (abs(den) < 1e-5 ? 1e-5 : den);
        vec3 p = r.origin + r.direction * t;
        if (t > 0.0 && t < h.t && p.z > 1.6 && p.z < 24.0 && sx * r.direction.x > 0.0 && p.y < standY + 60.0) { h = Hit(true, t, p, normalize(vec3(-0.5 * sx, 0.0, 0.8)), STEP); hitK = 99; }
    }
}
void theMasts(Ray r, inout Hit h) {
    for (int i = 0; i < mastsCount; i++) {
        vec2 m = masts[i];
        Hit a = hitRound(r, vec3(m, 0.0), vec3(m, 46.0), 0.65, 0.35);
        if (a.found && a.t < h.t) { h = a; h.id = POST; }
        vec3 lo = vec3(m, 46.0) - vec3(5.0, 0.5, 0.0), hi = vec3(m, 46.0) + vec3(5.0, 0.5, 6.0);
        Hit b = hitBox(r, lo, hi);
        if (b.found && b.t < h.t) { h = b; h.id = LAMP; hitK = i; bLo = lo; bHi = hi; }
    }
}
/** The top of the plates at x: each has its own height, and a wave can lift them. */
vec4 toneAt(vec4 b, float x) { return plateTone(vec2(clamp((x - plateSpan.x) / (plateSpan.y - plateSpan.x), 0.0002, 0.9998), 0.5)); }
float deckTop(vec4 b, float x) { vec4 k = toneAt(b, x); return BH + wave.y * exp(-sq((x - wave.x) / wave.z)) * (0.70 + 0.60 * k.x) + wave.w * (k.y - 0.5); }
void deck(Ray r, vec3 inv, int i, inout Hit h) {
    vec4 b = bars[i]; float top = BH + wave.y * 1.3 + wave.w * 0.5, t0, t1;
    vec3 lo = vec3(b.x, b.z - BY, 0.0), hi = vec3(b.y, b.z + BY, top);
    vec3 a1 = (lo - r.origin) * inv, a2 = (hi - r.origin) * inv, mn = min(a1, a2), mx = max(a1, a2); t0 = max(max(mn.x, mn.y), mn.z); t1 = min(min(mx.x, mx.y), mx.z);
    if (t0 > t1 || t1 < 0.02 || t0 > h.t) return;
    t0 = max(t0, 0.02);
    vec3 p = r.origin + r.direction * t0;
    if (p.z < deckTop(b, p.x)) { h = Hit(true, t0, p, -sign(r.direction) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz), PLATES); hitK = i; bLo = lo; bHi = hi; return; }
    float last = t0, st = (t1 - t0) / 40.0;
    for (int j = 1; j <= 40; j++) {
        float t = t0 + st * float(j); p = r.origin + r.direction * t;
        if (p.z < deckTop(b, p.x)) { for (int q = 0; q < 5; q++) { float m = 0.5 * (last + t); vec3 w = r.origin + r.direction * m; if (w.z < deckTop(b, w.x)) t = m; else last = m; } if (t > h.t) return; p = r.origin + r.direction * t; float e = 0.12; float s = (deckTop(b, p.x + e) - deckTop(b, p.x - e)) / (2.0 * e); h = Hit(true, t, p, abs(deckTop(b, p.x) - p.z) > 0.10 + 0.2 * abs(s) ? vec3(-sign(r.direction.x), 0.0, 0.0) : normalize(vec3(-s, 0.0, 1.0)), PLATES); hitK = i; bLo = lo; bHi = hi; return; }
        last = t;
    }
}
Hit trace(Ray r, bool all) {
    Hit h = Hit(false, 2e3, vec3(0.0), vec3(0.0), 0.0);
    vec3 inv = 1.0 / r.direction;
    if (r.direction.z < -1e-4) { float t = -r.origin.z / r.direction.z; vec3 gp = r.origin + r.direction * t; if (t > 0.02 && gp.y < standY + 38.0) h = Hit(true, t, gp, vec3(0.0, 0.0, 1.0), CINDER); }
    stands(r, h);
    if (all) theMasts(r, h);
    float t0, t1;
    for (int i = 0; i < barsCount; i++) { vec4 b = bars[i], c = barsB[i]; if (b.y - b.x < 0.005) continue; if (b.w < 0.5 || wave.y + wave.w < 0.001) box(r, inv, vec3(b.x, b.z - BY, c.w), vec3(b.y, b.z + BY, c.w + BH), b.w > 0.5 ? PLATES : AMBER, i, h); else deck(r, inv, i, h); }
    // The gate across all lanes, with a slot for each.
    if (gateUp.w > 0.5) {
        Hit g = h;
        box(r, inv, vec3(gateUp.x, gateUp.y, 0.0), vec3(gateUp.x + 4.2, gateUp.z, gateTop), GRAPHITE, 0, g);
        if (g.t < h.t) { h = g;
            if (abs(g.n.x) > 0.5) { float l = (laneY - g.p.y) / LW, k = clamp(floor(l + 0.5), 0.0, 5.0); vec2 q = vec2(g.p.y - (laneY - k * LW), g.p.z - 2.25); float d = sdRoundBox(q, vec2(BY + 0.30, 2.25), 0.25); if (d < 0.0) { h.id = SLOT; hitK = int(k); } }
        }
        box(r, inv, vec3(gateUp.x - 0.4, gateUp.y - 0.5, gateTop), vec3(gateUp.x + 4.6, gateUp.z + 0.5, gateTop + 0.5), GRAPHITE, 1, h);
        for (int i = 0; i < 7; i++) { float fy = laneY + LW * (0.5 - float(i)); box(r, inv, vec3(gateUp.x + 4.2, fy - 0.55, 0.0), vec3(gateUp.x + 5.5, fy + 0.55, gateTop - 0.6), GRAPHITE, 2, h); }
    }
    // The finish: a chalk white post and its line.
    { Hit p = hitRound(r, vec3(100.5, 4.8, 0.0), vec3(100.5, 4.8, 9.5), 0.16, 0.16); if (p.found && p.t < h.t) { h = p; h.id = POST; } }
    if (boardAt.w > 0.0) {
        vec3 half_ = vec3(boardAt.w, 0.55, boardAt.w * boardTall);
        float cy = cos(boardYaw), sy = sin(boardYaw); vec3 ro = r.origin - boardAt.xyz, rd = r.direction; ro.xy = vec2(cy * ro.x + sy * ro.y, cy * ro.y - sy * ro.x); rd.xy = vec2(cy * rd.x + sy * rd.y, cy * rd.y - sy * rd.x);
        Hit bh = h; box(Ray(ro, rd), 1.0 / rd, -half_, half_, BOARD, 0, bh); if (bh.t < h.t) { h = bh; boardQ = vec3(h.p.xz, h.n.y); h.n.xy = vec2(cy * h.n.x - sy * h.n.y, cy * h.n.y + sy * h.n.x); h.p = r.origin + r.direction * h.t; }
        if (boardPosts > 0.5) for (int s = 0; s < 2; s++) { float x = boardAt.x + (s == 0 ? -0.62 : 0.62) * boardAt.w; box(r, inv, vec3(x - 0.45, boardAt.y + 0.1, 0.0), vec3(x + 0.45, boardAt.y + 0.9, boardAt.z), POST, 0, h); }
    }
    if (ballAt.w > 0.0) { Hit b = hitBall(r, ballAt.xyz, ballAt.w); if (b.found && b.t < h.t) { h = b; h.id = STEEL; } }
    /*HAIL*/
    for (int i = 0; i < wiresCount; i++) { vec4 q = wires[i]; if (q.w < 0.01) continue; Hit p = hitTube(r, vec3(q.x, -0.3, q.y), vec3(q.z, -0.3, q.w), 0.075); if (p.found && p.t < h.t) { h = p; h.id = POST; hitK = 7; } }
    if (plumb > 0.0) { Hit p = hitTube(r, vec3(ballAt.xy, BH), vec3(ballAt.xy, ballAt.z), 0.06); if (p.found && p.t < h.t && fract(p.p.z * 0.9) < 0.6) { h = p; h.id = LETTER; } }
    for (int i = 0; i < blocksCount; i++) { vec4 b = blocks[i]; box(r, inv, b.xyz - blocksB[i].xyz, b.xyz + blocksB[i].xyz, BLOCK, i, h); }
    if (dialAt.w > 0.0) {
        Hit d = hitTube(r, dialAt.xyz + dialWay * 0.45, dialAt.xyz - dialWay * 0.45, dialAt.w); if (d.found && d.t < h.t) { h = d; h.id = BRASS; }
        Hit p = hitRound(r, vec3(dialAt.xy - dialWay.xy * 0.2, 0.0), vec3(dialAt.xy - dialWay.xy * 0.2, dialAt.z), 0.32, 0.22); if (p.found && p.t < h.t) { h = p; h.id = POST; }
    }
    // Letters that stand, as bodies: names on the bars, and names on wires.
    if (all) for (int i = 0; i < signsCount; i++) {
        vec4 g = signs[i]; int wi = int(signWord[i] + 0.5); float sc = g.w, dp = signDeep * sc; vec2 half_ = vec2(nameSize(wi).x * 0.5, 0.95) * sc + 0.05 * sc;
        float t0, t1, cy = cos(signYaw), sy = sin(signYaw); vec3 ro = r.origin - g.xyz, rd = r.direction; ro.xy = vec2(cy * ro.x + sy * ro.y, cy * ro.y - sy * ro.x); rd.xy = vec2(cy * rd.x + sy * rd.y, cy * rd.y - sy * rd.x);
        if (inBox(Ray(ro, rd), vec3(-half_.x, -dp, -half_.y), vec3(half_.x, dp, half_.y), t0, t1) && t0 < h.t) {
            float t = max(t0, 0.02);
            for (int j = 0; j < 14; j++) {
                vec3 p = ro + rd * t; float d = name(wi, p.xz / sc) * sc;
                if (d < 0.002 * sc) {
                    if (t > h.t) break;
                    bool front = t < t0 + 0.0005 * sc + 1e-4; vec2 e = vec2(0.02 * sc, 0.0), q = p.xz;
                    vec2 gr = vec2(name(wi, (q + e.xy) / sc) - name(wi, (q - e.xy) / sc), name(wi, (q + e.yx) / sc) - name(wi, (q - e.yx) / sc)); vec3 nn = front ? vec3(0.0, -1.0, 0.0) : normalize(vec3(gr.x, -0.001, gr.y));
                    nn.xy = vec2(cy * nn.x - sy * nn.y, cy * nn.y + sy * nn.x); h = Hit(true, t, r.origin + r.direction * t, nn, LETTER); hitK = i; break;
                }
                t += max(d / max(0.12, length(rd.xz)), 0.004 * sc);
                if (t > t1) break;
            }
        }
        if (signWire > 0.0) { Hit w = hitTube(r, vec3(g.x - half_.x, g.y + dp, wireFoot), vec3(g.x - half_.x, g.y + dp, g.z - half_.y * 0.2), signWire); if (w.found && w.t < h.t) { h = w; h.id = LETTER; hitK = i; } }
    }
    return h;
}
/** How much of the sun comes to a place. */
float sunTo(vec3 o, vec3 d) {
    vec3 inv = 1.0 / d;
    for (int i = 0; i < barsCount; i++) { vec4 b = bars[i], c = barsB[i]; if (dark(o, inv, vec3(b.x, b.z - BY, c.w), vec3(b.y, b.z + BY, c.w + BH))) return 0.22; }
    if (gateUp.w > 0.5 && dark(o, inv, vec3(gateUp.x, gateUp.y, 0.0), vec3(gateUp.x + 4.2, gateUp.z, 5.9))) return 0.0;
    if (boardAt.w > 0.0 && dark(o, inv, boardAt.xyz - vec3(boardAt.w, 0.55, boardAt.w * boardTall), boardAt.xyz + vec3(boardAt.w, 0.55, boardAt.w * boardTall))) return 0.0;
    if (ballAt.w > 0.0) { vec3 q = o - ballAt.xyz; float b = dot(q, d), c = dot(q, q) - sq(ballAt.w); if (b < 0.0 && b * b - c > 0.0) return 0.0; }
    for (int i = 0; i < blocksCount; i++) { vec4 b = blocks[i]; if (dark(o, inv, b.xyz - blocksB[i].xyz, b.xyz + blocksB[i].xyz)) return 0.0; }
    return 1.0;
}
// ── The sky of the hour ─────────────────────────────────────────────────────
vec3 skyAt(vec3 d, float rough) {
    float h = clamp(d.z, 0.0, 1.0);
    vec3 c = mix(skyLow, skyTop, pow(smoothstep(0.0, 0.75, h), 0.7));
    vec3 q = vec3(d.xy / (0.10 + h), 0.0);
    float n = tileFbm(vec3(q.xy * 0.22 + vec2(time * 0.004, 0.0), 1.0), 9), m = tileFbm(vec3(q.xy * 0.22 + toSun.xy * 0.10 + vec2(time * 0.004, 0.0), 1.0), 9);
    float cl = smoothstep(cloudy.x, cloudy.x + 0.35, n + 0.12) * smoothstep(0.0, 0.10, h);
    c = mix(c, cloudCol * (0.75 + 1.6 * clamp(n - m + 0.15, 0.0, 1.0)), cl * cloudy.y);
    c += belt * exp(-sq((h - 0.17) / 0.10)) * (0.8 + 0.4 * n);
    float s = max(0.0, dot(d, toSun));
    c += sunCol * (0.10 * pow(s, 6.0) + 0.5 * pow(s, 60.0) + (rough < 0.05 ? 6.0 * smoothstep(0.9993, 0.9998, s) : 1.2 * pow(s, 300.0))) * sunSeen;
    return c;
}
/** The far world over the stands: a row of poplars and roofs in the haze. */
vec3 farOff(vec3 d, vec3 c) {
    float az = atan(d.x, d.y);
    for (int i = 0; i < 3; i++) {
        float fi = float(i), f = i == 0 ? 120.0 : i == 1 ? 78.0 : 46.0, leaf = tile(vec3(az * 160.0 / (1.0 + fi), d.z * 60.0, fi)).x;

        float crown = tileFbm(vec3(az * (13.0 - 3.0 * fi), 0.3, fi * 3.0), 9), fine_ = tileFbm(vec3(az * (52.0 - 12.0 * fi), 0.7, fi * 5.0), 9), tuft = 1.0 - abs(tile(vec3(az * (34.0 - 8.0 * fi), 1.3, fi * 2.0)).x * 2.0);
        float top = (0.004 + 0.003 * fi) + (0.011 + 0.010 * fi) * max(0.0, crown + 0.22) + 0.0055 * fine_ + 0.0035 * tuft + 0.0016 * leaf;
        vec3 tint = mix(skyLow * 0.92, vec3(0.018, 0.023, 0.020) * (0.4 + luma(skyTop)), i == 0 ? 0.26 : i == 1 ? 0.44 : 0.64) * (1.0 + 0.5 * leaf);
        c = mix(c, tint, smoothstep(top + 0.0008, top - 0.0008, d.z));
    }
    return mix(c, mix(skyLow, skyTop, 0.2) * 0.82, smoothstep(0.004, -0.05, d.z) * 0.35);
}
/** A cheap picture of all that is around, for mirrors. */
vec3 roundabout(vec3 p, vec3 d, float rough) {
    float s0 = max(0.0, dot(d, toSun)), up = clamp(d.z, 0.0, 1.0);
    vec3 c = mix(mix(skyLow, skyTop, pow(smoothstep(0.0, 0.75, up), 0.7)), cloudCol, 0.45 * cloudy.y) * (0.92 + 0.35 * tile(vec3(d.xy / (0.2 + up) * 0.4, 0.5)).x) + sunCol * (0.10 * pow(s0, 6.0) + 0.5 * pow(s0, 60.0) + 1.2 * pow(s0, 300.0)) * sunSeen;
    // The stands as a band, the ground as dark cinder.
    float top = (standY + 43.0 - p.y) > 0.0 ? (25.0 - p.z) / max(10.0, (standY + 43.0 - p.y) / max(0.05, d.y)) : 0.0;
    if (d.y > 0.02) { float dist = (standY - p.y) / d.y, z = p.z + d.z * dist; if (z < 26.0 && d.z < 0.55) c = mix(c, stepCol * (0.55 + 0.5 * smoothstep(0.0, 26.0, z)), smoothstep(27.0, 22.0, z)); }
    if (d.z < 0.0) c = mix(c, cinderCol * 1.4, smoothstep(0.0, -0.04, d.z));
    for (int i = 0; i < mastsCount; i++) { vec3 m = normalize(vec3(masts[i], 49.0) - p); c += lampCol * 5.0 * smoothstep(0.990 - 0.05 * rough, 0.9985, dot(d, m)) * lampsOn; }
    return c;
}
vec3 lamps(vec3 p, vec3 n, float rough, vec3 v) {
    vec3 c = vec3(0.0);
    if (lampsOn < 0.01) return c;
    for (int i = 0; i < mastsCount; i++) { vec3 q = vec3(masts[i], 49.0) - p; float d2 = dot(q, q); vec3 l = q / sqrt(d2); c += lampCol * lampsOn * 5200.0 / (2500.0 + d2) * (max(0.0, dot(n, l)) + 0.8 * pow(max(0.0, dot(reflect(-v, n), l)), mix(160.0, 6.0, rough)) * (1.0 - rough)); }
    return c;
}
// ── Matter ──────────────────────────────────────────────────────────────────
/** Clear amber: what comes through it, what is scattered in it, and its own light. */
vec3 amber(Hit h, Ray r, int k, float wide) {
    vec4 b = bars[k], c = barsB[k];
    vec3 lo = vec3(b.x, b.z - BY, c.w), hi = vec3(b.y, b.z + BY, c.w + BH), n = h.n;
    vec4 g = tile(h.p * vec3(0.35, 0.6, 0.6), wide * 0.6);
    n = normalize(n + 0.030 * vec3(g.y, g.w, g.y) * fine(h.t, 0.5));
    // Round edges catch the light.
    vec3 e = min(h.p - lo, hi - h.p); float edge = 1.0 - smoothstep(0.0, 0.16 + wide, min(min(e.x + step(0.5, abs(h.n.x)) * 9.0, e.y + step(0.5, abs(h.n.y)) * 9.0), e.z + step(0.5, abs(h.n.z)) * 9.0));
    float cosI = max(0.0, dot(-r.direction, n)), F = 0.045 + 0.955 * pow(1.0 - cosI, 5.0);
    vec3 d = refract(r.direction, n, 1.0 / 1.54), inv = 1.0 / d, a1 = (lo - h.p) * inv, a2 = (hi - h.p) * inv, mx = max(a1, a2);
    float len = max(0.02, min(min(mx.x, mx.y), mx.z));
    // Cracks where the ball has hit.
    vec2 cq = abs(h.n.y) > 0.5 ? vec2(h.p.x - lit.w, hi.z - h.p.z) : vec2(h.p.x - lit.w, h.p.y - b.z + BY); float cr = length(cq), crack = 0.0;
    if (shock > 0.0 && cr < 4.2) { float an = atan(cq.y, cq.x) * 3.0; float ray_ = abs(fract(an + 0.35 * tile(vec3(cq * 0.8, 1.0)).y) - 0.5); crack = smoothstep(0.06 + 0.02 * cr, 0.0, ray_) * smoothstep(4.2 * (0.5 + 0.5 * hash(floor(an))), 0.3, cr); crack = max(crack, smoothstep(1.3, 0.4, cr)); crack *= shock; }
    const vec3 SIG = vec3(0.10, 0.36, 1.35);
    vec3 scat = vec3(0.0), T = vec3(1.0);
    float on = c.x, sd = len / 6.0, j = random(5);
    for (int i = 0; i < 6; i++) {
        vec3 p = h.p + d * sd * (float(i) + j);
        vec4 m = tile(p * vec3(0.22, 0.33, 0.33) + vec3(0.0, 0.0, float(k) * 3.1), wide * 0.3), f = tile(p * 1.3 + 7.0, wide * 1.3);
        float veil = 0.06 + 0.75 * smoothstep(-0.02, 0.34, m.x + 0.35 * f.x) + 0.45 * smoothstep(0.36, 0.48, f.z);
        // Light from the top and from the sun, dimmer with the way through amber.
        vec3 l = skyTop * 0.9 * exp(-SIG * 0.8 * (hi.z - p.z)) + skyLow * 0.35 * exp(-SIG * 0.5 * (p.y - lo.y));
        vec3 si = 1.0 / toSun, s1 = (lo - p) * si, s2 = (hi - p) * si, sm = max(s1, s2); float sl = min(min(sm.x, sm.y), sm.z);
        l += sunCol * sunSeen * exp(-SIG * 0.35 * min(sl, 12.0)) * 0.42;
        l += lampCol * lampsOn * 0.5 * exp(-SIG * 0.8 * (hi.z - p.z));
        // Its own light, between the two ends of the lit piece.
        float w = on * smoothstep(lit.x - 0.10, lit.x + 0.10, p.x) * smoothstep(lit.y + 0.10, lit.y - 0.10, p.x);
        float fronts = exp(-sq((p.x - lit.x) / 1.6)) + exp(-sq((p.x - lit.y) / 1.6)), ripple = 0.5 + 0.5 * sin((abs(p.x - lit.w) - 2.0) * 1.15); l += vec3(1.0, 0.56, 0.15) * w * (2.6 + 10.0 * exp(-abs(p.x - lit.w) * 0.22) + shock * (5.0 * fronts + 2.2 * ripple)) * lit.z;
        scat += T * vec3(1.0, 0.60, 0.16) * l * veil * sd * 0.42;
        T *= exp(-SIG * sd * (0.35 + 0.35 * veil));
    }
    vec3 q = h.p + d * len, out_ = d;
    vec3 back = mx.z < mx.y && mx.z < mx.x ? cinderCol * 0.7 + lineCol * 0.15 : roundabout(q, normalize(vec3(d.x, abs(d.y), d.z * 0.5)), 0.4) * 0.55;
    vec3 col = (back * T + scat) * (1.0 - F) * (1.0 - 0.90 * c.y);
    col += F * roundabout(h.p, reflect(r.direction, n), 0.12) * (1.0 - 0.45 * c.y);
    if (frost > 0.0) { vec4 ic = tile(h.p * 1.7, wide * 1.7), ic2 = tile(h.p * 6.0, wide * 6.0); float fr = frost * smoothstep(frostFrom - 3.0, frostFrom + 3.0, h.p.x + 2.0 * ic.x) * clamp(0.30 + 0.9 * ic.x + 0.6 * ic2.x + 0.5 * smoothstep(0.6, 1.0, abs(h.n.z)), 0.0, 1.0) * (0.55 + 0.45 * smoothstep(lo.z + 1.0, hi.z, h.p.z)); col = mix(col, vec3(0.62, 0.70, 0.80) * (skyTop + skyLow + 0.25 * sunCol * sunSeen), 0.75 * fr); }
    col += crack * vec3(1.0, 0.80, 0.50) * (0.6 + 3.2 * c.x * lit.z);
    Surface s = surface(vec3(0.0), 0.12); s.color = vec3(0.02);
    Hit m = h; m.n = n;
    col += shade(s, m, r, toSun, sunCol * sunSeen) * 0.8;
    col += edge * (skyTop * 0.22 + sunCol * sunSeen * 0.07 + vec3(1.0, 0.60, 0.2) * on * lit.z * 1.0) * (1.0 - 0.7 * c.y);
    // The hero has a thin white edge.
    if (c.z > 0.0 && heroLine > 0.0) { float fr = abs(h.n.y) > 0.5 ? min(min(h.p.x - lo.x, hi.x - h.p.x), min(h.p.z - lo.z, hi.z - h.p.z)) : min(min(h.p.x - lo.x, hi.x - h.p.x), min(h.p.y - lo.y, hi.y - h.p.y)); col = mix(col, vec3(0.75, 0.74, 0.70) * (skyTop + skyLow + 0.2) + vec3(0.9, 0.8, 0.6) * on, heroLine * c.z * 0.85 * smoothstep(0.13 + 0.6 * wide, 0.06, fr) * (1.0 - 0.35 * c.y)); }
    return col;
}
/** The many thin plates of the end: pale edges, one beside the other, at their true places. */
vec3 plates(Hit h, Ray r, int k, float wide) {
    vec4 b = bars[k], c = barsB[k];
    vec4 tone = toneAt(b, h.p.x);
    float lean = (tone.y - 0.5) * 0.55;
    vec3 n = normalize(h.n + vec3(lean, 0.0, 0.10 * (tone.x - 0.5))), v = -r.direction;
    vec4 g = tile(h.p * vec3(0.5, 2.2, 2.2) + tone.y * 5.0, wide * 2.2);
    float under = max(0.0, BH - h.p.z), clear = 0.25 + 0.75 * tone.x;
    vec3 base = mix(vec3(0.40, 0.205, 0.045), vec3(0.98, 0.78, 0.44), tone.x) * (1.0 + 0.25 * g.x) * (1.0 - 0.75 * tone.z);
    vec3 col = base * (skyTop * 0.75 * (0.35 + 0.65 * max(0.0, n.z)) + skyLow * 0.45 + sunCol * sunSeen * (0.15 + 0.7 * max(0.0, dot(n, toSun))));
    // Light of the masts goes in at the top and comes out of the faces.
    if (lampsOn > 0.0) {
        float face = 1.0 - smoothstep(0.3, 0.8, h.n.z), rim_ = exp(-under * 34.0), glowIn = clear * clear * (0.20 * exp(-under * 1.1) + 1.15 * exp(-under * 5.0) + 2.6 * rim_);
        col += mix(vec3(1.0, 0.52, 0.13), vec3(1.0, 0.86, 0.60), clear * exp(-under * 4.0)) * lampCol * lampsOn * (face * (0.035 + glowIn) + (1.0 - face) * (0.05 + 0.17 * clear) * vec3(1.0, 0.66, 0.30)) * (1.0 + 0.5 * g.x) * (1.0 - 0.8 * tone.z);
        vec3 l0 = lamps(h.p, n, 0.12, v); col += (0.05 + 0.10 * face) * l0 * (1.0 - 0.6 * tone.z);
    }
    // The sun comes through them from behind.
    float thin_ = pow(max(0.0, dot(r.direction, toSun)), 3.0); col += vec3(1.0, 0.60, 0.20) * sunCol * sunSeen * (0.06 + 0.9 * thin_) * (0.08 + 0.92 * tone.x * tone.x) * (1.0 - 0.85 * tone.z) * (0.30 + 0.70 * smoothstep(0.0, BH, h.p.z));
    float F = 0.04 + 0.9 * pow(1.0 - max(0.0, dot(v, n)), 5.0);
    col += F * roundabout(h.p, reflect(r.direction, n), 0.15) * 0.8 * (1.0 - 0.5 * tone.z);
    return col * (1.0 - 0.72 * c.y);
}
float chalkLine(float d, float half_, float wide) { return smoothstep(half_ + wide, half_ - wide, abs(d)); }
struct Floor { vec3 color; float rough; float wet; vec3 n; float glow; };
/** The cinder: black grit, wet in the hollows, with chalk lines and what is written on it. */
Floor cinder(vec3 p, float t, float wide) {
    Floor f; f.glow = 0.0;
    vec4 a = tile(vec3(p.xy * 0.055, 0.3), wide * 0.055), b = tile(vec3(p.xy * 0.45, 1.7), wide * 0.45), c = tile(vec3(p.xy * 3.1, 2.3), wide * 3.1), g = tile(vec3(p.xy * 13.0, 0.7), wide * 13.0);
    vec4 aa = tile(vec3(p.x * 0.021, p.y * 0.05, 4.3), wide * 0.05); float bare = 0.5 + 0.55 * aa.x + 0.55 * a.x + 0.30 * b.x + 0.12 * c.x;
    f.color = cinderCol * (0.75 + 0.5 * bare + 0.55 * c.x * fine(t, 0.3) + 0.9 * g.x * fine(t, 0.08));
    f.color = mix(f.color, f.color * vec3(1.5, 1.2, 1.0), smoothstep(0.55, 0.9, bare) * 0.5);
    f.wet = wet * (0.30 + 0.70 * smoothstep(0.46, 0.22, bare + 0.10 * c.x));
    f.n = normalize(vec3(0.0, 0.0, 1.0) + (1.0 - 0.92 * f.wet) * (0.10 * vec3(b.y, b.w, 0.0) + 0.22 * vec3(c.y, c.w, 0.0) * fine(t, 0.3) + 0.55 * vec3(g.y, g.w, 0.0) * fine(t, 0.08)));
    f.rough = mix(0.82, 0.10, f.wet);
    // Grass inside and beyond the track.
    float k = (laneY + LW * 0.5 - p.y) / LW, grassy = smoothstep(-0.02, -0.10, k);
    vec3 grass = vec3(0.030, 0.052, 0.020) * (0.7 + 0.9 * b.x + 0.8 * c.x * fine(t, 0.3)) * grassTint;
    // Chalk: lines of six lanes, start, finish, a mark for each ten meters. It is worn.
    float worn = 0.75 + 0.45 * c.x * fine(t, 0.3) + 0.35 * b.y + 0.5 * g.x * fine(t, 0.08), ch = 0.0;
    float lf = fract(k) ; float ld = min(lf, 1.0 - lf) * LW;
    if (k > -0.05 && k < 6.05) { ch = max(ch, 0.40 * chalkLine(ld, 0.10, wide)); ch = max(ch, 0.95 * chalkLine(p.x + 0.35, 0.32, wide)); ch = max(ch, 0.95 * chalkLine(p.x - 100.35, 0.32, wide)); if (p.x > 2.0 && p.x < 98.0) if (k < 0.75) ch = max(ch, 0.45 * chalkLine((fract(p.x / 10.0 + 0.5) - 0.5) * 10.0, 0.12, wide)); }
    for (int i = 0; i < endsCount; i++) { vec4 q = ends[i]; float e = chalkLine(p.x - q.x, 0.22, wide) * step(p.y, -BY) * smoothstep(q.y - 0.3, q.y + 0.3, p.y); ch = max(ch, e); f.glow += e * q.z; }
    if (chalkAcross.y > 0.0) ch = max(ch, chalkLine(p.x - chalkAcross.x, chalkAcross.y, wide));
    vec4 ink = groundInk > 0.0 ? written(flat_(p) * vec2(0.01, -0.01)) : vec4(0.0);
    float on = clamp(ch * clamp(worn, 0.0, 1.2), 0.0, 1.0);
    f.color = mix(f.color, grass, grassy * (1.0 - step(0.5, on)));
    f.rough = mix(f.rough, 0.95, grassy); f.wet *= 1.0 - grassy;
    f.color = mix(f.color, lineCol, on); f.wet *= 1.0 - 0.85 * on; f.rough = mix(f.rough, 0.9, on);
    if (ink.a > 0.01) { float w = clamp(ink.a * (0.90 + 0.25 * clamp(worn - 0.6, -0.4, 0.5)), 0.0, 1.0); f.color = mix(f.color, ink.rgb / max(ink.a, 0.01) * inkLight, w); f.wet *= 1.0 - w; f.rough = mix(f.rough, 0.95, w); }
    // Frost, for the cold setting.
    if (frost > 0.0) { float fr = frost * smoothstep(frostFrom - 3.0, frostFrom + 3.0, p.x + 2.0 * b.x) * smoothstep(-0.1, 0.5, c.x + 0.6 * b.x + 0.4 * g.x); f.color = mix(f.color, vec3(0.55, 0.62, 0.72), 0.6 * fr); f.rough = mix(f.rough, 0.7, fr); f.wet *= 1.0 - fr; }
    return f;
}
vec3 ambient(vec3 n) { return skyTop * (0.5 + 0.5 * n.z) * 0.62 + skyLow * (0.42 - 0.12 * n.z) * 0.6; }
/** The light of the lit amber on a place of the ground. */
vec3 amberLight(vec3 p, vec3 n) {
    vec3 c = vec3(0.0);
    for (int i = 0; i < barsCount; i++) { vec4 b = bars[i], e = barsB[i]; if (e.x < 0.01) continue; float x = clamp(p.x, lit.x, lit.y), dx = p.x - x; vec3 q = vec3(x, b.z - BY, BH * 0.45) - p; float d2 = dot(q, q) + dx * dx; c += vec3(1.0, 0.50, 0.12) * e.x * lit.z * 26.0 * (0.25 + 0.75 * max(0.0, dot(n, normalize(q)))) / (9.0 + d2); }
    // Slots of the gate that give light.
    if (gateUp.w > 0.5 && slotsOn > 0.01) for (int i = 0; i < 6; i++) { if (slots[i] < 0.01) continue; vec3 q = vec3(gateUp.x + 4.2, laneY - float(i) * LW, 2.0) - p; float d2 = dot(q, q); if (p.x > gateUp.x + 4.0) c += vec3(1.0, 0.80, 0.48) * slots[i] * 22.0 * (0.2 + 0.8 * max(0.0, dot(n, normalize(q)))) / (6.0 + d2); }
    return c;
}
vec3 concrete(Hit h, float wide) {
    vec4 a = tile(h.p * 0.16, wide * 0.16), b = tile(h.p * 1.4, wide * 1.4);
    float stain = smoothstep(0.1, 0.5, tile(vec3(h.p.x * 0.35, h.p.y * 0.02, h.p.z * 0.03), wide * 0.35).x + 0.15);
    vec3 c = stepCol * (0.85 + 0.5 * a.x + 0.35 * b.x) * (1.0 - 0.14 * stain);
    if (h.id > STEP - 0.5 && h.id < STEP + 0.5) {
        // Stairs that go up through the rows, and a bright edge on each step.
        float way = abs(fract(h.p.x / 24.0) - 0.5) * 24.0;
        c *= mix(1.0, 0.72, smoothstep(0.9, 0.8, way));
        if (hitK < 90) c *= h.n.z > 0.5 ? 1.25 : 0.50; else c *= 0.6 + 0.6 * smoothstep(0.35, 0.5, fract(h.p.z / 0.52));
    }
    return c;
}
/** A slot of the model: a tunnel of graphite ribs, with the light that breathes at its end. */
vec3 tunnel(Hit h, Ray r, int k) {
    float on = slots[k], mid = laneY - float(k) * LW, hw = BY + 0.30, hh = 4.5, deep = 15.0; vec3 p = h.p, d = r.direction, glow = vec3(1.0, 0.78, 0.44), c = vec3(0.0);
    vec2 q = vec2(p.y - mid, p.z), dq = d.yz / max(0.02, abs(d.x)); bool done = false;
    for (int j = 0; j < 9; j++) {
        float dj = 0.9 + float(j) * 1.65, tw = 1e9; vec2 e = q + dq * dj, wn = vec2(0.0);
        // The wall between this rib and the one before.
        if (dq.x > 1e-5) { float t = (hw - q.x) / dq.x; if (t < tw) { tw = t; wn = vec2(-1.0, 0.0); } } if (dq.x < -1e-5) { float t = (-hw - q.x) / dq.x; if (t < tw) { tw = t; wn = vec2(1.0, 0.0); } }
        if (dq.y > 1e-5) { float t = (hh - q.y) / dq.y; if (t < tw) { tw = t; wn = vec2(0.0, -1.0); } } if (dq.y < -1e-5) { float t = (0.0 - q.y) / dq.y; if (t < tw) { tw = t; wn = vec2(0.0, 1.0); } }
        if (tw < dj) { float back = exp(-(deep - tw) * 0.20), wet_ = wn.y > 0.5 ? 2.2 : 1.0; c = vec3(0.012, 0.013, 0.015) * skyLow * exp(-tw * 0.5) + glow * on * back * 0.55 * wet_; done = true; break; }
        vec2 ab = vec2(abs(e.x), abs(e.y - hh * 0.5)), in_ = vec2(hw - 0.34, hh * 0.5 - 0.30); float out_ = max(ab.x - in_.x, ab.y - in_.y);
        if (out_ > 0.0) { float edge = exp(-out_ * 9.0), back = exp(-(deep - dj) * 0.16); c = vec3(0.020, 0.022, 0.026) * (skyTop + skyLow) * exp(-dj * 0.35) + glow * on * back * (0.10 + 1.9 * edge); done = true; break; }
    }
    if (!done) { vec2 e = q + dq * deep; float core = exp(-dot(e - vec2(0.0, 2.2), e - vec2(0.0, 2.2)) * 0.16); c = glow * on * (2.2 + 5.5 * core); }
    // The air in the tunnel has light in it.
    return c + glow * on * 0.20;
}
vec3 shadeHit(Hit h, Ray r, int depth) {
    float wide = footprint(h.t);
    vec3 v = -r.direction, n = h.n, col = vec3(0.0);
    if (h.id == AMBER) return amber(h, r, hitK, wide);
    if (h.id == PLATES) return plates(h, r, hitK, wide);
    if (h.id == LETTER && plumb > 0.0 && abs(h.p.x - ballAt.x) < 0.1) return vec3(0.9) * (skyTop + skyLow + 0.3);
    if (h.id == LETTER) {
        float on = signGlow[hitK]; vec4 a = tile(h.p * 2.0, wide * 2.0);
        vec3 base = mix(vec3(0.50, 0.51, 0.52), vec3(0.93, 0.92, 0.88), on) * (1.0 + 0.10 * a.x);
        float sn = sunSeen > 0.0 ? sunTo(h.p + h.n * 0.05, toSun) : 0.0; Surface s = surface(base, 0.35);
        col = shade(s, h, r, toSun, sunCol * sunSeen) * sn + base * (ambient(vec3(n.x, n.y, max(n.z, 0.4))) * 2.0 * letterLight + amberLight(h.p, n) * 0.55 + lampCol * lampsOn * 0.5 * (0.4 + 0.6 * max(0.0, n.z))) + base * lamps(h.p, n, 0.4, v) * 0.6;
        return col + base * letterGlow + 0.05 * roundabout(h.p, reflect(r.direction, n), 0.2);
    }
    if (h.id == SLOT) return tunnel(h, r, hitK);
    float sun = sunSeen > 0.0 ? sunTo(h.p + n * 0.02, normalize(toSun + 0.012 * (vec3(random(11), random(12), random(13)) - 0.5))) : 0.0;
    if (h.id == GRAPHITE) {
        vec4 a = tile(h.p * vec3(0.4, 0.4, 2.5), wide * 2.5), b = tile(h.p * 6.0, wide * 6.0);
        // Plates of graphite with joints.
        vec2 q = abs(h.n.x) > 0.5 ? h.p.yz : h.p.xz; vec2 pan = abs(fract(q / vec2(4.2, 2.6)) - 0.5) * vec2(4.2, 2.6); float joint = smoothstep(0.03 + wide, 0.01, min(2.1 - pan.x, 1.3 - pan.y));
        // Fins over the slots.
        float fz = h.p.z - 5.6, finUp = hitK == 0 && abs(h.n.x) > 0.5 ? smoothstep(0.0, 0.1, fz) * smoothstep(gateTop - 0.2, gateTop - 0.5, h.p.z) : 0.0, fin = fract(fz / 0.42), groove = finUp * smoothstep(0.55, 0.62, fin) * smoothstep(1.0, 0.93, fin);
        joint = max(joint, 0.9 * groove);
        Surface s = surface(vec3(0.030, 0.033, 0.038) * (1.0 + 0.8 * a.x + 0.3 * b.x * fine(h.t, 0.2)) * (1.0 - 0.7 * joint), 0.34 + 0.15 * a.y);
        Hit m = h; m.n = normalize(n + 0.03 * vec3(a.y, a.w, b.y * fine(h.t, 0.2)) + vec3(0.0, 0.0, finUp * (fin < 0.12 ? 0.8 : 0.0)));
        col = shade(s, m, r, toSun, sunCol * sunSeen) * sun + s.color * (ambient(n) * 2.0 + amberLight(h.p, n)) + lamps(h.p, m.n, s.rough, v) * s.color * 6.0;
        float F = 0.06 + 0.6 * pow(1.0 - max(0.0, dot(v, m.n)), 5.0);
        col += F * roundabout(h.p, reflect(r.direction, m.n), 0.35) * 0.8;
        if (gateSign.w > 0.0 && n.x > 0.5) { vec2 q = vec2(h.p.y - gateSign.x, h.p.z - gateSign.y) / gateSign.w; vec4 k = textureLod(boardPic, vec2(q.x * 0.5 + 0.5, 0.5 - q.y), 1.0); if (abs(q.x) < 1.0 && abs(q.y) < 0.5) col = col * (1.0 - k.a) + k.rgb * (ambient(vec3(0.4, 0.0, 0.6)) * 2.8 + 0.14); }
        if (hitK == 1 && abs(n.x) > 0.5) { float d = abs(h.p.z - gateTop - 0.12); col += vec3(0.55, 0.75, 1.0) * 0.5 * smoothstep(0.03 + wide, 0.01, d) * rim; }
        // A thin cold line round each slot, and the light of the slot on its frame.
        if (hitK == 0 && n.x > 0.5) { float l = (laneY - h.p.y) / LW, k = clamp(floor(l + 0.5), 0.0, 5.0); float dd = sdRoundBox(vec2(h.p.y - (laneY - k * LW), h.p.z - 2.25), vec2(BY + 0.30, 2.25), 0.25); col += vec3(0.45, 0.66, 1.0) * rim * 0.35 * smoothstep(0.035 + wide, 0.012, abs(dd - 0.22)); col += vec3(1.0, 0.74, 0.40) * slots[int(k)] * 0.16 * exp(-dd * 3.4); }
        return col;
    }
    if (h.id == STEEL) {
        vec4 a = tile((h.p - ballAt.xyz) * 1.2, wide * 1.2), b = tile((h.p - ballAt.xyz) * 7.0, wide * 7.0);
        vec3 m = normalize(n + 0.012 * vec3(a.y, a.w, b.y)), d = reflect(r.direction, m);
        vec3 ref = roundabout(h.p, d, 0.10);
        // The line and its light in the steel.
        Hit w = trace(Ray(h.p + m * 0.02, d), false);
        if (w.found && w.id == AMBER) ref = amber(w, Ray(h.p, d), hitK, 0.1); else if (w.found && w.id == BOARD) ref = vec3(0.35) * (skyTop + skyLow); else if (w.found && w.id == CINDER) ref = cinderCol * 1.6 * (ambient(vec3(0.0, 0.0, 1.0)) + 0.2) + amberLight(w.p, vec3(0.0, 0.0, 1.0)) * 0.10;
        float F = 0.62 + 0.38 * pow(1.0 - max(0.0, dot(v, m)), 5.0);
        col = vec3(0.86, 0.89, 0.93) * F * ref * (1.0 + 0.10 * a.x);
        Surface s = surface(vec3(0.8), 0.16, 1.0); Hit q = h; q.n = m;
        return col + shade(s, q, r, toSun, sunCol * sunSeen * 2.0) * sun + lamps(h.p, m, 0.15, v) * 0.35;
    }
    if (h.id == PEARL) { vec3 d = reflect(r.direction, n), ref = roundabout(h.p, d, 0.15); float F = 0.6 + 0.4 * pow(1.0 - max(0.0, dot(v, n)), 5.0); Surface s = surface(vec3(0.85), 0.2, 1.0); col = vec3(0.86, 0.89, 0.93) * F * ref + shade(s, h, r, toSun, sunCol * sunSeen * 1.6) * sun + vec3(1.0, 0.6, 0.2) * 0.10 * max(0.0, -n.z); vec3 fill = vec3(0.55, 0.56, 0.58) * ambient(n) * 1.2; return hitK == 1 ? col + fill + vec3(1.1, 1.05, 0.95) * (0.55 + 0.45 * max(0.0, dot(v, n))) : (col + fill) * 0.85; }
    if (h.id == BOARD) {
        if (boardQ.z < -0.5) {
            vec2 q = boardQ.xy / boardAt.w;
            vec4 c = boardPic(q);
            vec3 base = c.rgb;
            float e = max(abs(q.x), abs(q.y) / boardTall);
            float lum = luma(base);
            col = base * (ambient(n) * 2.6 + sunCol * sunSeen * sun * max(0.0, dot(n, toSun)) + amberLight(h.p, n) * 0.4 + lampCol * lampsOn * 0.5) * (1.0 - 0.25 * smoothstep(0.93, 1.0, e)) + base * boardGlow * smoothstep(0.4, 0.9, lum);
            return col + 0.05 * roundabout(h.p, reflect(r.direction, n), 0.2);
        }
        return vec3(0.62) * (ambient(n) * 1.4 + sunCol * sunSeen * sun * max(0.0, dot(n, toSun)) * 0.8);
    }
    if (h.id == STEP || h.id == WALL) {
        vec3 base = concrete(h, wide);
        // Letters as large as the stand.
        vec4 paint_ = groundInk > 0.0 ? written(flat_(h.p) * vec2(0.01, -0.01)) : vec4(0.0);
        // Long shadows of the barriers.
        if (h.id == STEP && sun > 0.0 && hitK < 90) for (int j = 0; j < 4; j++) { float kb = float(hitK + j); if (mod(kb, 4.0) < 1.5 || mod(kb, 4.0) > 2.5) continue; float ts = (standY + kb * DEEP + 0.5 - h.p.y) / max(0.05, toSun.y); if (ts < 0.0) continue; vec3 qs = h.p + toSun * ts; float fx = mod(qs.x + 5.5 * floor(kb / 4.0), 13.0) - 6.5, z = qs.z - (1.6 + (kb + 1.0) * RISE); if (z > -0.05 && z < 1.22 && abs(fx) < 4.0 && (abs(z - 1.12) < 0.10 || abs(abs(fx) - 3.9) < 0.10 || abs(fx) < 0.10)) sun *= 0.15; }
        col = base * (ambient(n) * 1.5 * (h.n.z > 0.5 ? 1.0 : 0.7) + sunCol * sunSeen * max(0.0, dot(n, toSun)) * 1.7 * sun) + base * lamps(h.p, n, 1.0, v) * 0.6;
        col += base * amberLight(h.p, n) * 0.22;
        if (paint_.a > 0.01) { float worn = clamp(0.92 + 0.5 * tile(h.p * 0.9, wide * 0.9).x, 0.0, 1.0); col = mix(col, paint_.rgb / max(paint_.a, 0.01) * (0.50 + ambient(vec3(0.0, -0.5, 0.8)) * 0.8 + 0.12 * sunCol * sunSeen * step(0.5, n.z) * sun), paint_.a * worn); }
        return col;
    }
    if (h.id == FLAG) { vec3 base = hitK == 0 ? vec3(0.52, 0.47, 0.36) : vec3(0.10, 0.17, 0.26); float tr = pow(max(0.0, dot(r.direction, toSun)), 2.0); return base * (ambient(n) * 1.5 + sunCol * sunSeen * (0.15 + 0.45 * max(0.0, dot(n, toSun)) + 0.7 * tr)); }
    if (h.id == LAMP) {
        vec2 q = (h.p.xz - bLo.xz) / (bHi.xz - bLo.xz); vec2 g = fract(q * vec2(6.0, 4.0)) - 0.5; float bulb = smoothstep(0.42, 0.30, length(g));
        return mix(vec3(0.02), lampCol * 14.0, bulb * lampsOn) + vec3(0.02) * skyTop;
    }
    if (h.id == BRASS) {
        vec3 side = normalize(cross(vec3(0.0, 0.0, 1.0), dialWay)); vec3 q3 = h.p - dialAt.xyz; vec2 q = vec2(dot(q3, side), q3.z) / dialAt.w;
        float rr = length(q); vec4 a = tile(q3 * 1.3, wide * 1.3), b = tile(vec3(atan(q.y, q.x) * 9.0, rr * 2.0, 0.0), wide * 4.0);
        bool face = dot(n, dialWay) > 0.7;
        if (face && rr < 0.80) { vec4 k = dialPic(q); vec3 base = k.rgb; Surface s = surface(base, 0.5); col = shade(s, h, r, toSun, sunCol * sunSeen) * sun + base * (ambient(n) * 1.9 + 0.10 * sunCol * sunSeen); return col + 0.05 * roundabout(h.p, reflect(r.direction, n), 0.2); }
        // A turned ring of brass.
        vec3 radial = normalize(side * q.x + vec3(0.0, 0.0, q.y)); vec3 m = face ? normalize(n + radial * (smoothstep(0.80, 0.86, rr) - 2.0 * smoothstep(0.90, 1.0, rr)) * 0.7) : normalize(n);
        m = normalize(m + 0.03 * vec3(a.y, a.w, b.y));
        vec3 brass = mix(vec3(0.42, 0.25, 0.09), vec3(0.92, 0.66, 0.30), clamp(0.5 + 1.2 * a.x, 0.0, 1.0));
        Surface s = surface(brass, 0.26, 1.0); Hit w = h; w.n = m;
        return brass * roundabout(h.p, reflect(r.direction, m), 0.22) * 0.9 + shade(s, w, r, toSun, sunCol * sunSeen) * sun + brass * ambient(m) * 0.35;
    }
    if (h.id == POST) { Surface s = surface(vec3(0.42, 0.43, 0.45), 0.45); col = shade(s, h, r, toSun, sunCol * sunSeen) * sun + s.color * (ambient(n) * 1.2 + amberLight(h.p, n)) + s.color * lamps(h.p, n, 0.5, v); return col; }
    if (h.id == BLOCK) {
        int bk = hitK; vec3 bAt = blocks[bk].xyz, bHalf = blocksB[bk].xyz; int bw = int(blocks[bk].w + 0.5); bool sideways = blocksB[bk].w > 0.5; float on = blocksC[bk];
        vec3 base = mix(vec3(0.80, 0.77, 0.70), vec3(1.0, 0.86, 0.55), on * 0.6); vec4 a = tile(h.p * 3.0 / bHalf.z * 0.36, wide * 3.0), b = tile(h.p * 22.0, wide * 22.0);
        vec3 m = normalize(n + 0.02 * vec3(a.y, a.w, b.y * fine(h.t, 0.05))), red = vec3(0.0);
        Surface s = surface(base * (1.0 + 0.10 * a.x), 0.38);
        bool face = sideways ? n.x > 0.5 : n.y < -0.5; float cap = bHalf.z * 0.96, word = 9.0;
        if (face) { vec2 q = (sideways ? vec2(h.p.y - bAt.y, h.p.z - bAt.z) : vec2(h.p.x - bAt.x, h.p.z - bAt.z)) / cap; float d = name(bw, q); word = d; float w_ = wide * 1.2 / cap + 0.008, ed = smoothstep(w_, -w_, d); s.color = mix(s.color, vec3(0.62, 0.014, 0.026), ed); s.rough = mix(s.rough, 0.22, ed); red = vec3(0.085, 0.002, 0.004) * ed * redGlow; vec2 eps = vec2(0.02, 0.0); vec2 gr = vec2(name(bw, q + eps.xy) - name(bw, q - eps.xy), name(bw, q + eps.yx) - name(bw, q - eps.yx)) / 0.04; float bev = smoothstep(0.09, 0.0, abs(d)); m = normalize(m + 0.8 * bev * (sideways ? vec3(0.0, gr.x, gr.y) : vec3(gr.x, 0.0, gr.y))); }
        // Dew.
        float drop = 0.0; vec3 bead = vec3(0.0);
        if (dew > 0.0) for (int o = 0; o < 2; o++) {
            float fr = o == 0 ? 17.0 : 34.0; vec2 q2 = (n.x > 0.5 ? h.p.yz : n.z > 0.5 ? h.p.xy : h.p.xz) * fr + float(o) * 7.7, ce = floor(q2); vec2 hh = hash2(ce + 3.0); float rr = (0.10 + 0.26 * hash(ce + 9.0)) * step(o == 0 ? 0.72 : 0.80, hash(ce)) * smoothstep(-0.01, 0.06, abs(word)); vec2 off = fract(q2) - 0.3 - 0.4 * hh; float dd = length(off) / max(rr, 0.01);
            if (dd < 1.0) { drop = dew; vec2 k = off / max(rr, 0.01); bead = n.x > 0.5 ? vec3(0.0, k) : n.z > 0.5 ? vec3(k, 0.0) : vec3(k.x, 0.0, k.y); m = normalize(m + 1.1 * bead * dd); }
        }
        float ew = bHalf.z * 0.085; vec3 ed3 = abs(h.p - bAt) - (bHalf - ew), ee = smoothstep(0.0, ew, ed3) * sign(h.p - bAt); m = normalize(m + 0.9 * (ee - n * dot(ee, n)));
        Hit q = h; q.n = m;
        col = shade(s, q, r, toSun, sunCol * sunSeen) * sun + s.color * (ambient(m) * 1.9 * blockLight + amberLight(h.p, m) * 1.1 + lamps(h.p, m, s.rough, v)) + s.color * vec3(1.0, 0.62, 0.22) * on * 1.2;
        // The light of the slot behind it: on its top, its edges and in the dew.
        if (slotsOn > 0.01) { vec3 fromSlot = normalize(vec3(gateUp.x + 4.0, laneY, 2.4) - h.p); float rl = max(0.0, dot(m, fromSlot)), so = slots[0]; col += vec3(1.0, 0.74, 0.40) * so * (s.color * 2.6 * rl + 1.2 * pow(max(0.0, dot(reflect(r.direction, m), fromSlot)), 24.0) + 0.10 * s.color * smoothstep(0.25, 0.0, abs(h.p.z - bAt.z - bHalf.z)) + drop * 0.55 * smoothstep(0.45, 0.9, -bead.z)); }
        col += red;
        float F = 0.04 + 0.7 * pow(1.0 - max(0.0, dot(v, m)), 5.0);
        return col * (1.0 - 0.22 * drop) + F * roundabout(h.p, reflect(r.direction, m), 0.2) * (1.0 + drop) + drop * 0.9 * skyLow * smoothstep(0.25, 0.75, bead.z);
    }
    return col;
}
vec4 airOf(Ray r, float t) {
    // Mist near the ground, thicker far away, and the light of lamps and of the lit amber in it.
    float a = fog(r, min(t, 900.0), mist.x, mist.y);
    vec3 c = mix(skyLow, skyTop, 0.3) * mistTint + sunCol * sunSeen * (0.05 * pow(max(0.0, dot(r.direction, toSun)), 4.0) + 0.16 * pow(max(0.0, dot(r.direction, toSun)), 24.0));
    vec3 add = c * a;
    if (lampsOn > 0.01) for (int i = 0; i < mastsCount; i++) { add += lampCol * lampsOn * lampAir(r, t, vec3(masts[i], 49.0), 2.5) * 0.9 * hazy; }
    if (lit.z > 0.01) { add += vec3(1.0, 0.55, 0.16) * lit.z * lampAir(r, t, vec3(lit.w, -0.5, BH + 0.4), 0.8) * 0.16 * hazy; add += vec3(1.0, 0.50, 0.14) * lit.z * (lampAir(r, t, vec3(mix(lit.x, lit.y, 0.25), -1.0, 3.0), 2.5) + lampAir(r, t, vec3(mix(lit.x, lit.y, 0.75), -1.0, 3.0), 2.5)) * 0.05 * hazy; }
    if (gateUp.w > 0.5 && slotsOn > 0.01) for (int i = 0; i < 6; i++) if (slots[i] > 0.01) add += vec3(1.0, 0.8, 0.45) * slots[i] * lampAir(r, t, vec3(gateUp.x + 5.6, laneY - float(i) * LW, 2.0), 1.2) * 0.045 * hazy;
    return vec4(add, 1.0 - a);
}
/** Dust that a hit has thrown up: balls of noise that grow and thin out. */
vec4 dust(Ray r, float t) {
    if (dustAt.w < 0.01) return vec4(0.0);
    vec3 lo = vec3(dustAt.x - 16.0, dustAt.y - 15.0, 0.0), hi = vec3(dustAt.x + 16.0, dustAt.y + 8.0, dustAt.z + 10.0); float t0, t1;
    if (!inBox(r, lo, hi, t0, t1) || t0 > t) return vec4(0.0);
    t1 = min(t1, t); t0 = max(t0, 0.0);
    float acc = 0.0, st = (t1 - t0) / 14.0, j = random(21); vec3 light = vec3(0.0);
    for (int i = 0; i < 14; i++) {
        vec3 p = r.origin + r.direction * (t0 + st * (float(i) + j)), q = p - vec3(dustAt.xy, dustAt.z);
        float rad = dustSize, ring = length(q.xy * vec2(0.75, 1.1)), shell = exp(-sq((ring - rad) / (0.45 * rad + 0.8))) * exp(-max(q.z, 0.0) * 0.50 / (0.3 + 0.16 * rad)) * smoothstep(-0.6, 0.1, q.z);
        float spike = exp(-sq(length(q.xy) / (0.5 + 0.35 * rad))) * exp(-max(q.z, 0.0) * 0.30) * smoothstep(-0.6, 0.0, q.z);
        vec4 n = tile(q * 0.42 - vec3(0.0, 0.0, rad * 0.25)), n2 = tile(q * 1.5 + 3.0);
        float gr = length(vec2((p.x - dustAt.x), (p.y + BY) * 1.5)), low = ring_.x > 0.0 && p.y < -BY + 0.5 ? ring_.y * exp(-sq((gr - ring_.x) / (0.10 * ring_.x + 0.5))) * exp(-p.z * 1.1) : 0.0; float den = (0.9 * shell + 0.8 * spike + low) * clamp(0.5 + 1.5 * n.x + 0.9 * n2.x, 0.0, 2.0) * dustAt.w;
        float a = 1.0 - exp(-den * st * 0.55);
        vec3 l = skyTop * 0.75 + skyLow * 0.4 + sunCol * sunSeen * 0.7 + lampCol * lampsOn * 0.5 + vec3(1.0, 0.60, 0.22) * lit.z * 2.6 * exp(-abs(p.x - lit.w) * 0.10) / (1.0 + 0.22 * max(0.0, q.z));
        light += (1.0 - acc) * a * l * vec3(0.92, 0.90, 0.86); acc += (1.0 - acc) * a;
    }
    return vec4(light, acc);
}
/** Steam that goes up from the wet ground around the line. */
vec4 steamOf(Ray r, float t) {
    if (steam < 0.01) return vec4(0.0);
    float t0, t1; if (!inBox(r, vec3(-5.0, -16.0, 0.0), vec3(130.0, 8.0, 15.0), t0, t1) || t0 > t) return vec4(0.0);
    t0 = max(t0, 0.0); t1 = min(t1, t); float st = min((t1 - t0) / 12.0, 9.0), acc = 0.0, j = random(25); vec3 sum = vec3(0.0);
    for (int i = 0; i < 12; i++) {
        vec3 p = r.origin + r.direction * (t0 + st * (float(i) + j)); if (p.z < 0.0) break;
        vec4 n = tile(p * vec3(0.060, 0.060, 0.034) - vec3(0.02, 0.0, 0.05) * time + 3.0), m = tile(p * vec3(0.23, 0.23, 0.12) - vec3(0.0, 0.0, 0.16) * time);
        float den = clamp(0.62 * n.x + 0.40 * m.x + 0.10 - 0.030 * p.z, 0.0, 1.0) * smoothstep(0.0, 1.2, p.z) * steam * smoothstep(-16.0, -6.0, p.y) * smoothstep(0.0, 14.0, t0 + st * float(i));
        float a = 1.0 - exp(-den * st * 0.16);
        vec3 l = skyTop * 0.6 + skyLow * 0.4 + sunCol * sunSeen * (0.06 + 0.50 * pow(max(0.0, dot(r.direction, toSun)), 8.0));
        sum += (1.0 - acc) * a * l; acc += (1.0 - acc) * a;
    }
    return vec4(sum, acc);
}
/*PEOPLE*/
vec3 light(Ray r) {
    vec3 sum = vec3(0.0), carry = vec3(1.0);
    for (int bounce = 0; bounce < 2; bounce++) {
        Hit h = trace(r, bounce == 0), who;
        bool body = people(r, h.t, who); if (body) h = who;
        vec3 c; float mirror = 0.0; Floor f; vec3 m = vec3(0.0, 0.0, 1.0);
        if (body) c = peopleLight(who, r);
        else if (!h.found) { c = skyAt(vec3(r.direction.xy, max(r.direction.z, 0.0)), bounce == 0 ? 0.0 : 0.1); if (r.direction.z < 0.14) c = farOff(r.direction, c); }
        else if (h.id == CINDER) {
            float wide = footprint(h.t);
            f = cinder(h.p, h.t, wide);
            float sun = sunSeen > 0.0 ? sunTo(h.p + vec3(0.0, 0.0, 0.02), normalize(toSun + 0.012 * (vec3(random(11), random(12), random(13)) - 0.5))) : 0.0;
            Surface s = surface(f.color, f.rough);
            Hit q = h; q.n = f.n;
            // Bars and the gate take light from the ground beside them.
            float ao = 1.0;
            for (int i = 0; i < barsCount; i++) { vec4 b = bars[i]; float dx = max(max(b.x - h.p.x, h.p.x - b.y), 0.0), dy = max(abs(h.p.y - b.z) - BY, 0.0); ao *= 1.0 - 0.55 * exp(-length(vec2(dx, dy)) * 0.8); }
            if (ballAt.w > 0.0) ao *= 1.0 - 0.7 * exp(-sq(length(h.p.xy - ballAt.xy) / (ballAt.w * 1.3))) * smoothstep(ballAt.w * 4.0, ballAt.w, ballAt.z);
            for (int i = 0; i < blocksCount; i++) { vec2 bd = max(abs(h.p.xy - blocks[i].xy) - blocksB[i].xy, 0.0); float up_ = blocks[i].z - blocksB[i].z; if (up_ < 2.0) ao *= 1.0 - 0.75 * exp(-length(bd) * 1.8 / blocksB[i].z) * exp(-max(up_, 0.0) * 2.0); }
            c = shade(s, q, r, toSun, sunCol * sunSeen) * sun * mix(0.42, 1.0, f.wet) * vec3(1.0, 1.03, 1.10) + f.color * (ambient(f.n) * 1.5 * ao + amberLight(h.p, f.n) * 1.2) + lamps(h.p, f.n, f.rough, -r.direction) * (f.color * 1.4 + 0.02) + f.color * f.glow * vec3(1.0, 0.82, 0.52) * 5.0;
            // Through the amber the sun leaves amber light.
            if (sunSeen > 0.0 && sun > 0.1 && sun < 0.5) c += f.color * sunCol * sunSeen * vec3(0.9, 0.42, 0.06) * 0.55 * max(0.0, toSun.z + 0.15);
            if (redGlow > 0.0) { vec2 bd = max(abs(h.p.xy - blocks[0].xy) - blocksB[0].xy, 0.0); c += vec3(0.16, 0.004, 0.006) * redGlow * (0.15 + f.wet) * exp(-length(bd) * 1.5) * step(blocks[0].x, h.p.x); }
            float cosI = max(0.0, dot(-r.direction, f.n)), F = 0.03 + 0.97 * pow(1.0 - cosI, 5.0);
            mirror = F * mix(0.06, 1.0, f.wet * f.wet) * (bounce == 0 ? 1.0 : 0.0);
            m = f.n;
        } else c = shadeHit(h, r, bounce);
        float t = h.found ? h.t : 1500.0;
        vec4 a = airOf(r, t);
        c = c * a.a + a.rgb;
        if (bounce == 0) { vec4 d = dust(r, t); c = c * (1.0 - d.a) + d.rgb; mirror *= (1.0 - d.a) * a.a; if (steam > 0.0) { vec4 e = steamOf(r, t); c = c * (1.0 - e.a) + e.rgb; mirror *= 1.0 - e.a; } }
        sum += carry * min(c, vec3(bounce == 0 ? 40.0 : 6.0));
        if (mirror < 0.008) break;
        carry *= mirror;
        vec3 dir = reflect(r.direction, normalize(m + (f.wet > 0.5 ? 0.010 : 0.10) * (vec3(random(31), random(32), random(33)) - 0.5)));
        if (dir.z < 0.004) dir.z = 0.004;
        r = Ray(h.p + vec3(0.0, 0.0, 0.03), normalize(dir));
    }
    return sum;
}`
