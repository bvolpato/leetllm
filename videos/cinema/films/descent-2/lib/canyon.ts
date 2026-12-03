// The canyon in the solid view: the real loss as land, in closed form. One unit is one unit of a weight (10 m), x is weight 1 (east),
// y is weight 2 (north), z is the loss / 400. A ray inside of it meets it one time, by a formula. The stone carries its age in color, beds
// and cracks, not in height: the white seams are the exact lines of the loss.
export const CANYON_GLSL = /* glsl */ `
float q(vec2 p) { float a = 3.6 * p.x + p.y - 79.0, b = 1.8 * p.x + p.y - 54.0; return (a * a + b * b) / 800.0; }
vec2 slopeOf(vec2 p) { float a = 3.6 * p.x + p.y - 79.0, b = 1.8 * p.x + p.y - 54.0; return vec2(3.6 * a + 1.8 * b, a + b) / 400.0; }
/** Across the canyon, and along its floor. */
vec2 uv(vec2 p) { vec2 d = p - vec2(13.8889, 29.0); return vec2(0.9476 * d.x + 0.3194 * d.y, -0.3194 * d.x + 0.9476 * d.y); }
/** Where a ray from inside meets the land. */
float meets(Ray r) {
    vec2 o = r.origin.xy, d = r.direction.xy;
    float p1 = 3.6 * o.x + o.y - 79.0, q1 = 3.6 * d.x + d.y, p2 = 1.8 * o.x + o.y - 54.0, q2 = 1.8 * d.x + d.y;
    float A = (q1 * q1 + q2 * q2) / 800.0, B = (p1 * q1 + p2 * q2) / 400.0 - r.direction.z, C = (p1 * p1 + p2 * p2) / 800.0 - r.origin.z;
    if (C > 0.0) return 0.0;
    float s = sqrt(max(0.0, B * B - 4.0 * A * C));
    return B > 0.0 ? -2.0 * C / (B + s) : (s - B) / max(2.0 * A, 1e-9);
}
/** How far a place is from the nearest white seam (one for each 500 of loss), along the ground or along a wall. */
float seamAt(float z) { float l = z / 1.25; return abs(fract(l + 0.5) - 0.5) * 1.25; }
float rimAt(vec2 p) { vec2 w = uv(p); float s = w.x > 0.0 ? 3.0 : 0.0; return rimHigh + (w.x > 0.0 ? rimUp : 0.0) + rimWave * (5.0 * tile(vec3(w.y * 0.035, s, 1.0)).x + 0.9 * tile(vec3(w.y * 0.10, s, 2.0)).x * step(rimWave, 1.5)); }
vec3 skyFar(vec3 d) {
    vec2 ds_ = skySpin > 0.5 ? -d.xy : d.xy; float h = max(d.z, 0.0), az = atan(ds_.x, ds_.y);
    vec3 clear_ = mix(skyLow, skyHigh, pow(clamp(h * 2.1, 0.0, 1.0), 0.6)), toSun = normalize(sunAt);
    float sd_ = max(0.0, dot(d, toSun)); clear_ += sunColor * ((0.30 - 0.16 * sunGlow) * pow(sd_, 6.0) + sunGlow * (0.35 * pow(sd_, 40.0) + 2.2 * pow(sd_, 900.0)));
    // The front: a bank that comes over, with a rolled edge that the low sun lights, and rain under it.
    vec2 c = vec2(az * 1.5 + 0.4, h * 2.2);
    float warp = tileFbm(vec3(c * vec2(0.8, 1.6), 1.0), 5), bank = frontUp + 0.16 * warp + 0.05 * sin(az * 2.0 + 1.0) - 0.10 * (az + 0.5), d0 = h - bank;
    float cover_ = smoothstep(-0.015, 0.05, d0);
    vec2 cq = c * vec2(2.4, 6.5) + warp * 1.3; float puff = 0.55 * tileFbm(vec3(cq, 4.0), 9) + 0.75 * (0.22 - abs(tileFbm(vec3(cq * 1.7, 8.0), 9))), puff2 = 0.55 * tileFbm(vec3(cq + vec2(-0.10, -0.22), 4.0), 9) + 0.75 * (0.22 - abs(tileFbm(vec3((cq + vec2(-0.06, -0.14)) * 1.7, 8.0), 9))), lit = clamp(0.5 + 2.6 * (puff2 - puff), 0.0, 1.0);
    vec3 cloud = mix(frontDark, frontPale, clamp(0.42 + 0.8 * puff + 0.35 * lit - 0.30 * smoothstep(0.0, 0.5, d0), 0.0, 1.0));
    cloud += sunColor * vec3(0.30, 0.24, 0.17) * smoothstep(0.16, 0.0, d0) * (0.25 + 1.2 * lit) * smoothstep(-0.05, 0.03, d0) * shelf * mix(1.0, 0.25 + 0.75 * pow(max(0.0, dot(d, toSun)), 3.0), sunGlow);
    vec3 col = mix(clear_, cloud, cover_);
    if (hillsOn > 0.01) { float h1_ = hillsOn * (0.045 + 0.034 * tile(vec3(az * 1.1, 1.0, 5.0)).x + 0.010 * tile(vec3(az * 5.0, 1.0, 6.0)).x), h2_ = hillsOn * (0.022 + 0.018 * tile(vec3(az * 1.9 + 3.0, 2.0, 5.0)).x + 0.005 * tile(vec3(az * 14.0, 2.0, 6.0)).x); if (d.z < h1_) col = mix(vec3(0.09, 0.09, 0.12), skyLow * 0.85, 0.62); if (d.z < h2_) col = mix(vec3(0.06, 0.055, 0.06), skyLow * 0.8, 0.40); }
    float curtain = smoothstep(bank + 0.03, bank - 0.10, h) * smoothstep(0.05, 0.40, tile(vec3(az * 2.3 + h * 0.35, 3.0, 7.0)).x + 0.18 * tile(vec3(az * 21.0 + h * 2.2, h * 0.8, 4.0)).x + 0.10) * curtains; col = mix(col, mix(frontPale * 0.55, sunColor * 0.16, 0.55 * pow(sd_, 8.0)), clamp(curtain, 0.0, 0.80));
    float rain = smoothstep(bank + 0.02, bank - 0.25, h) * (0.5 + 0.5 * tile(vec3(az * 9.0 + h * 1.3, h * 0.6, 2.0)).x * 1.4) * rainFar * smoothstep(-0.9, 0.3, az);
    return mix(col, frontPale * 0.75, clamp(rain, 0.0, 0.85));
}
float sunOver(vec3 p, vec3 d) { if (rimHigh > 1e8) return 1.0; Ray r = Ray(p, d); float t = meets(r); vec3 e = p + d * t; return smoothstep(-1.5, 1.5, e.z - rimAt(e.xy)); }
const float STONE = 1.0, GRAPHITE = 2.0, PLANK = 4.0, PLATE = 5.0, BRASS = 6.0, POST = 8.0, FACE = 9.0, BASE = 10.0, PLINTH = 12.0, BULB = 13.0, ROD = 14.0, PAGE = 15.0, TREE = 16.0, CHUNK = 17.0;
int which; vec3 local, halfOf;
void box(Ray r, vec3 at, mat3 m, vec3 h, float id, int k, inout Hit hit) {
    Ray l = Ray((r.origin - at) * m, r.direction * m); vec3 inv = 1.0 / l.direction, a = (-h - l.origin) * inv, b = (h - l.origin) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z);
    if (t0 > t1 || t0 < 0.001 || t0 > hit.t) return;
    hit.found = true; hit.t = t0; hit.p = r.origin + r.direction * t0; hit.n = m * (-sign(l.direction) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz)); hit.id = id; which = k; local = l.origin + l.direction * t0; halfOf = h;
}
bool shut(Ray r, vec3 at, mat3 m, vec3 h) { Ray l = Ray((r.origin - at) * m, r.direction * m); vec3 inv = 1.0 / l.direction, a = (-h - l.origin) * inv, b = (h - l.origin) * inv, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z); return t0 < t1 && t1 > 0.005; }
mat3 yawOf(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
mat3 facing() { float c = cos(blockYaw), s = sin(blockYaw), cr = cos(blockRoll), sr = sin(blockRoll); vec3 x = vec3(c, s, 0.0), z = vec3(0.0, 0.0, 1.0); return mat3(x * cr + z * sr, vec3(-s, c, 0.0), z * cr - x * sr); }
/** A plank on the ground: to the east or to the north. Its tilt is the slope there. Backwards with a minus length. */
mat3 plankTurn(int k) { float s = planks2[k].x; vec3 x = normalize(planks2[k].w < 0.5 ? vec3(1.0, 0.0, s) : vec3(0.0, 1.0, s)), y = planks2[k].w < 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(-1.0, 0.0, 0.0); return mat3(x, y, cross(x, y)); }
vec3 plankMid(int k, mat3 m) { float h = planks2[k].y * 0.10; return planks[k].xyz + m[0] * planks[k].w * 0.5 + m[2] * h * 1.4; }
vec3 plankHalf(int k) { return vec3(abs(planks[k].w) * 0.5, planks2[k].y * 0.5, planks2[k].y * 0.10); }
vec3 cubeHalf(int i) { return vec3(0.5, 0.30, 0.36) * cubes[i].w; }
vec3 cubeMid(int i) { return cubes[i].xyz + facing()[2] * cubes[i].w * 0.38; }
vec3 plateHalf(int k) { float s = plates[k].w, g = plates2[k].w; vec2 z = nameSize(int(plates2[k].x)) * s * 0.5; return g > 0.5 ? vec3(z.x + s * 0.36, s * 0.17, s * 0.66) : vec3(z.x + s * 0.55, s * 0.55, s * 0.80); }
mat3 pageTurn(int k) { float ct = cos(pages2[k].z), st = sin(pages2[k].z); return yawOf(pages[k].w) * mat3(1.0, 0.0, 0.0, 0.0, ct, st, 0.0, -st, ct); }
/** A spruce as a screen that turns to the ray: from its foot up, with ragged boughs. */
float treeAt(Ray r, int k) {
    vec2 d = normalize(r.direction.xy + vec2(1e-5, 0.0)); float t = dot(trees[k].xy - r.origin.xy, d) / dot(r.direction.xy, d);
    if (t < 0.0) return -1.0;
    vec3 p = r.origin + r.direction * t; float v = p.z / trees[k].z, u = dot(p.xy - trees[k].xy, vec2(-d.y, d.x)) / trees[k].z;
    if (v < 0.0 || v > 1.0) return -1.0;
    float row_ = floor(v * 13.0 + 0.3 * hash(trees[k].w)), fr_ = fract(v * 13.0 + 0.3 * hash(trees[k].w)), w = 0.19 * (1.0 - v) * (0.62 + 0.55 * (1.0 - fr_)) * (0.75 + 0.5 * hash(vec2(row_, trees[k].w + sign(u) * 3.0))) + 0.008;
    w *= 0.80 + 0.45 * tile(vec3(u * 26.0, v * 30.0, trees[k].w)).x; if (v < 0.07) w = min(w, 0.012);
    return abs(u) < w ? t : -1.0;
}
mat3 spin(float s, float a) { vec3 u = normalize(hash3(vec2(s, 3.0)) - 0.5); float c = cos(a), q_ = sin(a); return mat3(c) + (1.0 - c) * outerProduct(u, u) + q_ * mat3(0.0, u.z, -u.y, -u.z, 0.0, u.x, u.y, -u.x, 0.0); }
vec3 chunkHalf(int k) { return vec3(0.9, 0.55 + 0.35 * hash(chunks2[k].x), 0.40 + 0.35 * hash(chunks2[k].x + 2.0)) * chunks[k].w; }
void things(Ray r, inout Hit hit) {
    mat3 b = facing();
    for (int i = 0; i < cubesCount; i++) {
        if (cubes[i].w < 1e-6) continue;
        box(r, cubeMid(i), b, cubeHalf(i), GRAPHITE, i, hit);
        // A ledge of the stone, so that it stands level on a slope.
        if (cubes2[i].y > 0.5) box(r, cubeMid(i) - b[2] * cubes[i].w * 0.76, b, vec3(0.50, 0.30, 0.40) * cubes[i].w, PLINTH, i + 10, hit);
        vec3 c = cubeMid(i) + b * vec3(cubeHalf(i).x, -0.04 * cubes[i].w, 0.0); Hit w = hitTube(r, c, c + b[0] * 0.08 * cubes[i].w, 0.17 * cubes[i].w);
        if (w.found && w.t < hit.t) { hit = w; hit.id = BRASS; local = (w.p - c) * b / cubes[i].w; }
    }
    if (lampOn > 0.001) { Hit u = hitBall(r, lampAt, 0.028 * lampReach); if (u.found && u.t < hit.t) { hit = u; hit.id = BULB; } u = hitTube(r, lampAt + vec3(0.0, 0.0, 0.03 * lampReach), lampAt + vec3(0.0, 0.0, 4.0 * lampReach), 0.0035 * lampReach); if (u.found && u.t < hit.t) { hit = u; hit.id = POST; which = 20; } }
    for (int k = 0; k < planksCount; k++) if (planks2[k].y > 1e-9) { mat3 m = plankTurn(k); box(r, plankMid(k, m), m, plankHalf(k), PLANK, k, hit); }
    for (int k = 0; k < postsCount; k++) if (posts[k].w > 0.01) { Hit p = hitTube(r, vec3(posts[k].xy, 0.0), vec3(posts[k].xy, posts[k].z), postWide); if (p.found && p.t < hit.t) { hit = p; hit.id = POST; which = k; } p = hitTube(r, vec3(posts[k].xy, -0.06), vec3(posts[k].xy, 0.06), postWide * 3.4); if (p.found && p.t < hit.t) { hit = p; hit.id = POST; which = k; } }
    for (int k = 0; k < platesCount; k++) if (plates[k].w > 0.001) { mat3 m = yawOf(plates2[k].z); box(r, plates[k].xyz, m, plateHalf(k), PLATE, k, hit); }
    for (int k = 0; k < rodsCount; k++) if (rods[k].w > 0.0001) { Hit p = hitCapsule(r, vec3(rods[k].xz, rods3[k]), vec3(rods[k].yz, rods3[k]), rods[k].w); if (p.found && p.t < hit.t) { hit = p; hit.id = ROD; which = k; } }
    for (int k = 0; k < pagesCount; k++) if (pages2[k].x > 0.001) box(r, pages[k].xyz, pageTurn(k), vec3(pages2[k].x, 0.012, pages2[k].y), PAGE, k, hit);
    for (int k = 0; k < chunksCount; k++) if (chunks[k].w > 1e-5) { vec3 w_ = chunks[k].xyz - r.origin; float b_ = dot(w_, r.direction); if (dot(w_, w_) - b_ * b_ < 2.4 * chunks[k].w * chunks[k].w) box(r, chunks[k].xyz, spin(chunks2[k].x, chunks2[k].y), chunkHalf(k), CHUNK, k, hit); }
    for (int k = 0; k < treesCount; k++) if (trees[k].z > 0.001) { float t = treeAt(r, k); if (t > 0.01 && t < hit.t) { vec3 n = normalize(vec3(-r.direction.xy, 0.0)); hit = Hit(true, t, r.origin + r.direction * t, n, TREE); which = k; } }
}
float clearOf(Ray r) {
    mat3 b = facing();
    for (int k = 0; k < platesCount; k++) if (plates[k].w > 0.001 && shut(r, plates[k].xyz, yawOf(plates2[k].z), plateHalf(k))) return plates2[k].w > 0.5 ? 0.35 : 0.0;
    for (int k = 0; k < pagesCount; k++) if (pages2[k].x > 0.001 && shut(r, pages[k].xyz, pageTurn(k), vec3(pages2[k].x, 0.012, pages2[k].y))) return 0.15;
    for (int k = 0; k < treesCount; k++) if (trees[k].z > 0.001 && treeAt(r, k) > 0.02) return 0.0;
    for (int i = 0; i < cubesCount; i++) if (cubes[i].w > 1e-6 && shut(r, cubeMid(i), b, cubeHalf(i))) return 0.0;
    for (int k = 0; k < planksCount; k++) if (planks2[k].y > 1e-9) { mat3 m = plankTurn(k); if (shut(r, plankMid(k, m), m, plankHalf(k))) return 0.0; }
    for (int k = 0; k < postsCount; k++) if (posts[k].w > 0.01 && shut(r, vec3(posts[k].xy, posts[k].z * 0.5), mat3(1.0), vec3(postWide, postWide, posts[k].z * 0.5))) return 0.0;
    return 1.0;
}
// ── The land rises ──────────────────────────────────────────────────────────
/** How far the column of a pair of weights has come up: a wave that runs out from the start. */
float risen(vec2 c) { float d = length(c - waveFrom), u = clamp((riseTime - d * 0.052 - 0.10 * hash(c)) / 0.85, 0.0, 1.0); return u <= 0.0 ? 0.0 : u >= 1.0 ? 1.0 : 1.0 - pow(1.0 - u, 3.0) * cos(u * 7.0); }
/** Columns of stone, one for each pair of whole weights: a walk through the cells. */
bool columns(Ray r, out float t, out vec3 n, out vec2 cell) {
    vec2 lo = vec2(-4.0, 0.0), hi = vec2(36.0, 40.0), inv = 1.0 / r.direction.xy, a = (lo - r.origin.xy) * inv, b = (hi - r.origin.xy) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), 0.0), t1 = min(mx.x, mx.y);
    if (t0 >= t1) return false;
    vec3 p = r.origin + r.direction * (t0 + 1e-4); cell = clamp(floor(p.xy), lo, hi - 1.0); vec2 st = sign(r.direction.xy), dt = abs(inv), nx = (cell + max(st, 0.0) - r.origin.xy) * inv; n = mn.x > mn.y ? vec3(-st.x, 0.0, 0.0) : vec3(0.0, -st.y, 0.0); t = t0;
    for (int i = 0; i < 96; i++) {
        float h = q(cell + 0.5) * risen(cell + 0.5), z = r.origin.z + r.direction.z * t, te = min(nx.x, nx.y), z2 = r.origin.z + r.direction.z * te;
        if (z < -0.001) return false;
        if (z < h) return true;
        if (z2 < h && h > 0.0) { t = (h - r.origin.z) / r.direction.z; n = vec3(0.0, 0.0, 1.0); return true; }
        t = te; if (nx.x < nx.y) { cell.x += st.x; nx.x += dt.x; n = vec3(-st.x, 0.0, 0.0); } else { cell.y += st.y; nx.y += dt.y; n = vec3(0.0, -st.y, 0.0); }
        if (t > t1) return false;
    }
    return false;
}
float shadeOf(vec3 p, vec3 d) { float t; vec3 n; vec2 c; return columns(Ray(p, d), t, n, c) ? 0.0 : 1.0; }
vec3 bevelled(vec3 n, mat3 m, float r) { vec3 k = smoothstep(halfOf - r, halfOf, abs(local)) * sign(local), l = n * m; return normalize(m * (l + (1.0 - abs(l)) * k * 0.8)); }
/** The relief of the beds of stone: how far a place stands out, along the wall (s) and up it (z). Four sizes of beds, hard ones in blocks over soft ones. What is finer than a pixel is not there. */
float beds(vec2 p, float wide, out float tone) {
    float h = 0.0, T = 9.5; tone = 0.0;
    // Buttresses and gullies that run down.
    float G = 60.0, A_ = 1.0; for (int g = 0; g < 2; g++) { float show = smoothstep(3.0, 12.0, G / wide); if (show > 0.01) { float v = tile(vec3(p.x / G, p.y / (G * 4.5), float(g) * 2.0 + 20.0)).x; h += show * G * 0.12 * (abs(v) * -1.4 + 0.5 * v); tone += show * 0.4 * v; } G *= 0.24; }
    vec2 wa = vec2(tile(vec3(p * vec2(0.010, 0.022), 1.0)).x, tile(vec3(p * vec2(0.055, 0.12), 2.0)).x);
    for (int o = 0; o < 4; o++) {
        float show = smoothstep(2.5, 9.0, T / wide), O = float(o);
        if (show > 0.01) {
            vec4 ro = tile(vec3(p.x / (T * 3.4), p.y / (T * 1.5), O * 3.0 + 1.0)), fi = tile(vec3(p.x / (T * 0.8), p.y / (T * 0.55), O * 3.0 + 2.0));
            float lay = p.y / T + (o == 0 ? 1.1 : 1.9) * wa.x + 0.55 * wa.y + 0.22 * ro.x + O * 0.37, id = floor(lay), f = lay - id, hd = hash(vec2(id * 1.7, O)), hard = hd * hd, e = f + 0.16 * fi.x + 0.10 * ro.y;
            float lip = smoothstep(0.02, 0.16 + 0.30 * hash(vec2(id, O + 2.0)), e) * smoothstep(1.04, 0.93, e), out_ = 0.02 + 0.34 * hard * lip * (0.75 + 1.1 * ro.x) + 0.055 * fi.x + 0.035 * ro.x;
            // Some hard beds have a few upright cracks, and they are not straight.
            float bw = T * (2.6 + 4.0 * hash(vec2(id, O + 9.0))), jq = p.x / bw + 9.0 * hash(vec2(id, O + 5.0)) + 0.16 * fi.x + 0.22 * (f - 0.5) * (hash(vec2(id, O + 6.0)) - 0.5) * 2.0, jf = abs(fract(jq) - 0.5), open_ = step(0.75, hd) * step(0.65, hash(vec2(floor(jq + 0.5), id)));
            float gap = smoothstep(0.030, 0.0, 0.5 - jf) * open_;
            h += show * T * A_ * (out_ - 0.07 * gap * lip);
            tone += show * A_ * ((hash(vec2(id, O + 17.0)) - 0.5) * (o == 0 ? 0.55 : 0.34) + 0.30 * fi.x + 0.18 * ro.x - 0.30 * gap - 0.16 * (1.0 - smoothstep(0.0, 0.10, e)));
        }
        T *= 0.30; A_ *= 0.56;
    }
    return h;
}
/** The color of the stone at a height, on a wall or in a cut: beds that run with the seams, streaks that run down, cracks. Near, it is layers with a grain of their own, and each stands out over the next. */
vec3 rock(vec3 p, float z, vec2 w, float wide, float wall, out float crack, out vec3 bump) {
    float s = w.x > 0.0 ? 7.0 : 0.0, near_ = (1.0 - bedOn) * wall;
    vec4 big = tile(vec3(w.y * 0.05, z * 0.10, s), wide * 0.1), streak = tile(vec3(w.y * 0.75, z * 0.09, s + 2.0), wide), band = tile(vec3(w.y * 0.014, z * 0.80, s + 4.0), wide * 0.8), bed = tile(vec3(w.y * 0.010, z * 2.6, s + 9.0), wide * 2.6), grit = tile(p * 5.0 / grain, wide * 5.0 / grain), fine_ = tile(p * 21.0 / grain, wide * 21.0 / grain), mid = tile(p * vec3(1.1, 1.1, 2.0) / grain, wide * 2.0 / grain);
    vec3 yellow = vec3(0.56, 0.42, 0.15), ochre = vec3(0.38, 0.22, 0.07), cream = vec3(0.74, 0.62, 0.40), rust = vec3(0.24, 0.085, 0.045);
    vec3 c = mix(yellow, ochre, smoothstep(-0.15, 0.30, band.x * bedOn + 0.5 * streak.x + 0.6 * (1.0 - bedOn) * mid.x));
    c = mix(c, cream, smoothstep(0.10, 0.42, streak.y * 0.45 + band.y * 0.7) * 0.65);
    c = mix(c, c * vec3(0.52, 0.43, 0.34), smoothstep(0.10, 0.28, bed.y) * 0.8 * wall * bedOn);
    c = mix(c, cream * 1.08, smoothstep(0.16, 0.32, -bed.y) * 0.5 * wall * bedOn);
    c = mix(c, rust, smoothstep(0.14, 0.40, big.x + 0.5 * streak.x - 0.2 * band.y) * 0.55);
    c = mix(c, vec3(0.50, 0.43, 0.30), (1.0 - wall) * 0.85);
    // Layers: of uneven height, broken, each with a grain of its own.
    vec4 wa = tile(p * vec3(0.34, 0.34, 0.16) / grain, wide * 0.34 / grain), wb = tile(p * vec3(1.3, 1.3, 0.8) / grain, wide * 1.3 / grain), wc = tile(p * vec3(4.2, 4.2, 3.0) / grain, wide * 4.2 / grain);
    float lay = z / (0.62 * grain) + 2.2 * wa.x + 0.55 * wb.x + 0.16 * wc.x, id = floor(lay), fr = lay - id, h1 = hash(id + s * 3.0), h2 = hash(id * 1.7 + 5.0 + s);
    vec4 own = tile(p * mix(3.0, 12.0, h1) / grain + id, wide * mix(3.0, 12.0, h1) / grain);
    float there = smoothstep(-0.16, 0.20, wb.y + 0.6 * wa.y), under_ = (1.0 - smoothstep(0.0, 0.10 + 0.12 * h2, fr + 0.14 * wc.y)) * there, lip = smoothstep(0.74, 0.96, fr + 0.14 * wc.x) * there;
    vec3 layer = mix(c, mix(rust * 1.9, cream, h2), 0.16) * mix(0.80, 1.12, h1) * (1.0 + mix(0.25, 0.70, h1) * own.x + 0.45 * wc.x + 0.35 * wb.x);
    layer *= (1.0 - 0.55 * under_) * (1.0 + 0.18 * lip);
    c = mix(c, layer, near_);
    vec4 ca = tile(p * vec3(0.55, 0.55, 0.40) / grain + 0.35 * grit.x, wide * 0.55 / grain), cb = tile(p * 1.7 / grain + 0.2 * grit.y, wide * 1.7 / grain);
    crack = max(smoothstep(0.045, 0.0, ca.z) * 0.8, smoothstep(0.06, 0.0, cb.z) * 0.55) * wall * fine(wide * 900.0, 0.4) * mix(0.30, 1.0, bedOn);
    c *= (1.0 + 0.36 * grit.x + 0.32 * fine_.x + 0.24 * mid.x) * (1.0 - 0.55 * crack);
    bump = 0.32 * vec3(grit.y, grit.w, 0.4 * grit.x) + 0.24 * vec3(fine_.y, fine_.w, 0.0) + 0.24 * vec3(mid.y, mid.w, 1.6 * bed.x) * wall + 0.4 * crack * vec3(cb.y, cb.w, 0.0) + near_ * (vec3(0.0, 0.0, 0.7 * lip - 1.0 * under_) + 0.6 * vec3(wb.y, wb.w, 0.6 * wb.x) + 0.6 * vec3(wc.y, wc.w, 0.5 * wc.x) + 0.5 * h1 * vec3(own.y, own.w, 0.0));
    return c;
}
/** The plain: the same stone, worn flat, with its cracks. */
vec3 worn(vec3 p, float wide, out float crack, out vec3 bump) {
    vec4 a = tile(vec3(p.xy * 0.06, 1.0), wide * 0.06), b = tile(vec3(p.xy * 0.42, 2.0), wide * 0.42), c = tile(vec3(p.xy * 2.1, 3.0), wide * 2.1), d = tile(vec3(p.xy * 8.0, 4.0), wide * 8.0), e = tile(vec3(p.xy * 30.0, 5.0), wide * 30.0);
    vec3 col = mix(vec3(0.53, 0.42, 0.24), vec3(0.37, 0.25, 0.13), smoothstep(-0.25, 0.30, a.x + 0.4 * b.x)); col = mix(col, vec3(0.70, 0.59, 0.39), smoothstep(0.05, 0.40, b.y + 0.5 * a.y) * 0.6); col = mix(col, vec3(0.33, 0.18, 0.10), smoothstep(0.20, 0.45, a.y + 0.4 * c.x) * 0.35);
    vec4 k1 = tile(vec3(p.xy * 0.13 + 0.16 * b.xy, 6.0), wide * 0.13), k2 = tile(vec3(p.xy * 0.47 + 0.14 * c.xy, 7.0), wide * 0.47), g2 = tile(vec3(p.xy * 95.0, 8.0), wide * 95.0), peb = tile(vec3(p.xy * 11.0, 9.0), wide * 11.0);
    float close_ = smoothstep(0.012, 0.004, wide);
    crack = max(smoothstep(0.040, 0.0, k1.z), 0.65 * smoothstep(0.050, 0.0, k2.z) * smoothstep(-0.1, 0.2, b.x)) * mix(1.0, 0.25, close_);
    float stone_ = smoothstep(0.20, 0.34, peb.z) * close_;
    col *= max(mix(0.62, 0.84, close_), 1.0 + 0.26 * c.x + 0.24 * d.x + 0.24 * e.x + 0.20 * g2.x) * (1.0 - 0.62 * crack); col = mix(col, col * (1.10 + 0.5 * peb.x), stone_); col *= 1.0 - 0.35 * smoothstep(0.07, 0.0, peb.z) * close_;
    bump = 0.30 * vec3(c.y, c.w, 0.0) + 0.30 * vec3(d.y, d.w, 0.0) + 0.24 * vec3(e.y, e.w, 0.0) + 0.22 * close_ * vec3(g2.y, g2.w, 0.0) + 0.5 * stone_ * vec3(peb.y, peb.w, 0.0) + 0.9 * crack * vec3(k2.y, k2.w, 0.0); bump *= mix(1.0, 0.42, close_);
    return col;
}
vec3 HUE(float h) { return h < 0.5 ? vec3(0.10, 0.86, 0.74) : h < 1.5 ? vec3(0.18, 0.46, 1.0) : vec3(1.0, 0.60, 0.20); }
/** What a thing looks like in the mirror of water: its own light, and a dark body. */
vec3 glowOf(Hit h) {
    mat3 b = facing();
    if (h.id == GRAPHITE) { float S = halfOf.x * 2.0; vec2 at = local.xz / S; vec3 c = vec3(0.022); if (which == 0 && dot(h.n, b[1]) < -0.5) { vec4 f = face(at); float slot = sdRoundBox(at - vec2(0.0, 0.245), vec2(0.26, 0.015), 0.012); c = mix(c, f.rgb * 1.1, f.a * smoothstep(0.02, 0.4, luma(f.rgb)) ) + vec3(1.0, 0.80, 0.48) * smoothstep(0.004, -0.004, slot) * (0.12 + 0.35 * cubes2[0].x); } return c; }
    if (h.id == PLATE) { float S = plates[which].w, l = name(int(plates2[which].x), local.xz / S) * S, ink = smoothstep(0.02 * S, -0.02 * S, l); return vec3(0.05, 0.045, 0.04) + vec3(1.0, 0.70, 0.30) * ink * 1.6 * plates2[which].y; }
    if (h.id == ROD) return HUE(rods2[which].z) * 0.9 * rods2[which].y * step(h.p.x, mix(rods[which].x, rods[which].y, rods2[which].x)) + 0.02;
    if (h.id == PAGE) return vec3(0.30, 0.26, 0.19);
    if (h.id == BRASS) return vec3(0.35, 0.24, 0.10);
    return vec3(0.02);
}
/** What water at a place mirrors: soft, as water that is not quite still. */
vec3 mirrored(vec3 p, vec3 d, vec4 rip) {
    vec3 rd = reflect(d, normalize(vec3(0.003 * rip.y + 0.050 * (random(21) - 0.5), 0.003 * rip.w + 0.050 * (random(22) - 0.5), 1.0))); rd.z = abs(rd.z) + 0.001;
    Hit mh = Hit(false, 1e9, vec3(0.0), vec3(0.0), 0.0); int kk = which; vec3 ll = local, hh = halfOf; things(Ray(p + vec3(0.0, 0.0, 0.004), rd), mh); vec3 mc = mh.found ? glowOf(mh) : skyFar(rd) * lightOn; which = kk; local = ll; halfOf = hh; return mc;
}
/** The light that rods, tiles and the slot throw on the ground. */
vec3 nearLight(vec3 p, mat3 b) {
    vec3 e = vec3(0.0);
    for (int k = 0; k < rodsCount; k++) if (rods[k].w > 0.0001 && rods2[k].x > 0.001) { vec2 c = vec2(clamp(p.x, rods[k].x, mix(rods[k].x, rods[k].y, rods2[k].x)), rods[k].z); float r = rods[k].w, d2 = dot(p.xy - c, p.xy - c) + (rods3[k] - r) * (rods3[k] - r); e += HUE(rods2[k].z) * rods2[k].y * 1.7 * r * r / (d2 + r * r * 0.8); }
    for (int k = 0; k < platesCount; k++) if (plates[k].w > 0.001 && plates2[k].w > 0.5 && plates2[k].y > 0.01) { vec3 h = plateHalf(k); vec2 q = (p - plates[k].xyz).xy; q = vec2(dot(q, yawOf(plates2[k].z)[0].xy), dot(q, yawOf(plates2[k].z)[1].xy)); float d = length(max(abs(q) - h.xy, 0.0)) / plates[k].w; e += vec3(1.0, 0.60, 0.22) * plates2[k].y * 1.3 * exp(-d * 2.2); }
    if (slotLight > 0.01) { float S = cubes[0].w; vec3 l = (p - cubes[0].xyz) * b / S; float f = -l.y - 0.30; if (f > 0.0) { float w = max(0.0, abs(l.x) - 0.26), d2 = w * w + f * f; e += vec3(1.0, 0.72, 0.38) * slotLight * 0.42 * f / (d2 + 0.10) / (1.0 + d2 * 2.5); } }
    return e;
}
vec3 light(Ray ray) {
    vec3 toSun = normalize(sunAt + 0.020 * (vec3(random(3), random(4), random(5)) - 0.5)), far_ = skyFar(ray.direction);
    Hit hit = Hit(false, 1e9, vec3(0.0), vec3(0.0), 0.0);
    things(ray, hit);
    int k = which; vec3 l_ = local, h_ = halfOf;
    // The part of the land that is cut away lies before the planes.
    float tIn = 0.0; vec3 nIn = vec3(0.0);
    for (int i = 0; i < cutsCount; i++) { vec3 n = vec3(cuts[i].xy, 0.0); float dn = dot(n, ray.direction), side = cuts[i].z - dot(n, ray.origin); if (cuts[i].w > 0.5 && side > 0.0) { if (dn <= 0.0) tIn = 1e9; else if (side / dn > tIn) { tIn = side / dn; nIn = -n; } } }
    vec2 cell_ = vec2(0.0); bool cols = false; float gridOn = 0.0;
    if (voidOn > 0.5) tIn = 1e9;
    else if (riseOn > 0.5) { tIn = 1e9; float t; vec3 n; if (riseTime > 0.005 && columns(ray, t, n, cell_)) { if (t < hit.t) { hit = Hit(true, t, ray.origin + ray.direction * t, n, STONE); cols = true; } } else if (ray.direction.z < 0.0) { t = -ray.origin.z / ray.direction.z; if (t < hit.t) hit = Hit(true, t, ray.origin + ray.direction * t, vec3(0.0, 0.0, 1.0), BASE); } vec2 g = ray.origin.xy - ray.direction.xy * ray.origin.z / ray.direction.z; gridOn = step(-4.0, g.x) * step(g.x, 36.0) * step(0.0, g.y) * step(g.y, 40.0); }
    bool land_ = tIn < 1e8;
    if (land_) {
        vec3 o = ray.origin + ray.direction * tIn; float t = tIn;
        if (tIn > 0.0 && o.z < q(o.xy)) { if (o.z > baseZ && tIn < hit.t && o.z < rimAt(o.xy)) hit = Hit(true, tIn, o, nIn, FACE); }
        else { t = tIn + meets(Ray(o, ray.direction)); vec3 p = ray.origin + ray.direction * t; if (t < hit.t && p.z < rimAt(p.xy)) hit = Hit(true, t, p, vec3(0.0, 0.0, 1.0), STONE); }
    }
    if (baseZ > -1e4 && ray.direction.z < 0.0) { float t = (baseZ - ray.origin.z) / ray.direction.z; vec3 p = ray.origin + ray.direction * t; if (t > 0.0 && t < hit.t) { float out_ = 0.0; for (int i = 0; i < cutsCount; i++) if (cuts[i].w > 0.5) out_ = max(out_, cuts[i].z - dot(cuts[i].xy, p.xy)); if (out_ > 0.0) hit = Hit(true, t, p, vec3(0.0, 0.0, 1.0), BASE); } }
    vec3 c = far_;
    if (hit.found) {
        which = k; local = l_; halfOf = h_;
        float wide = footprint(hit.t), open = 1.0, dull = 1.0, bedSun = 1.0; Surface s; vec3 p = hit.p, geo = hit.n, Tx_ = vec3(1.0, 0.0, 0.0); mat3 b = facing();
        if (hit.id == STONE || hit.id == FACE || hit.id == BASE || hit.id == PLINTH) {
            vec2 w = uv(p.xy); if (hit.id == FACE) w = vec2(-1.0, w.x * 0.8 + w.y); float z = cols ? p.z : hit.id == STONE ? q(p.xy) : p.z, wall = cols ? 1.0 : hit.id == FACE || hit.id == PLINTH ? 1.0 : smoothstep(0.3, 2.2, z / zoomed), crack; vec3 bump, col = hit.id == BASE ? worn(p, wide, crack, bump) : rock(p, z + (hit.id == FACE ? 0.9 * zoomed * tile(vec3(w.y * 0.05 / zoomed, p.z * 0.04 / zoomed, 3.0)).x : 0.0), w, hit.id == STONE && !cols && zoomed > 1.5 ? wide / max(0.12, abs(dot(ray.direction, normalize(vec3(-slopeOf(p.xy), 1.0))))) : wide, wall, crack, bump);
            vec2 g = slopeOf(p.xy); float steep = hit.id == STONE ? length(g) : 1e3;
            if (hit.id == STONE && !cols) hit.n = normalize(vec3(-g, 1.0));
            hit.n = normalize(hit.n + bump * (hit.id == FACE ? 0.7 : 0.8));
            if (hit.id == FACE || hit.id == PLINTH || (hit.id == STONE && !cols && wall > 0.02)) {
                vec3 N_ = hit.id == STONE ? normalize(vec3(-g, 1.0)) : geo, Ts = hit.id == STONE ? vec3(-0.3194, 0.9476, 0.0) : normalize(vec3(-geo.y, geo.x, 1e-5)), Tz = cross(N_, Ts); if (Tz.z < 0.0) Tz = -Tz;
                float sz = hit.id == STONE ? w.y : dot(p, Ts), pf = wide / max(0.14, abs(dot(ray.direction, N_))), tone, t2, h0 = beds(vec2(sz, p.z), pf, tone), ee = max(pf * 1.3, 1e-4), gs = (beds(vec2(sz + ee, p.z), pf, t2) - h0) / ee, gz = (beds(vec2(sz, p.z + ee), pf, t2) - h0) / ee;
                float sN = dot(toSun, N_), sS = dot(toSun, Ts), sZ = dot(toSun, Tz) * Tz.z, st = 2.2 * pf;
                if (sN > 0.0) for (int i = 0; i < 6; i++) { float over_ = beds(vec2(sz + sS * st, p.z + sZ * st), pf, t2) - h0 - max(sN, 0.10) * st; bedSun = min(bedSun, 1.0 - clamp(over_ / (0.10 * st), 0.0, 1.0)); st *= 1.9; }
                float above = beds(vec2(sz, p.z + 5.0 * pf), pf, t2) - h0; open *= 1.0 - 0.55 * clamp(above / (4.0 * pf), 0.0, 1.0) * wall * bedAmp;
                bedSun = mix(1.0, 0.12 + 0.88 * bedSun, wall * bedAmp); float strata_ = tile(vec3(3.0, p.z * 0.055 + 0.012 * sz / zoomed, 5.0), pf * 0.055).x + 0.5 * tile(vec3(7.0, p.z * 0.23, 6.0), pf * 0.23).x; col *= 1.0 + 1.1 * strata_ * smoothstep(1.5, 3.5, zoomed);
                hit.n = normalize(hit.n - (Ts * clamp(gs, -1.6, 1.6) + Tz * clamp(gz, -1.6, 1.6) * Tz.z) * 0.95 * wall * bedAmp); col *= max(0.25, 1.0 + 0.62 * tone * wall * bedAmp); col = mix(col, col * vec3(0.72, 0.50, 0.34), 0.5 * smoothstep(0.05, 0.5, tone) * wall);
            }
            // Where a nail or a block has hit the face: a hollow of broken plates, and cracks that run on from it.
            if (hit.id == FACE) for (int i = 0; i < cratersCount; i++) if (craters[i].w > 0.001) {
                vec2 cp = (p - craters[i].xyz).xz / craters[i].w; float d0 = length(cp); if (d0 > 3.4) continue;
                float an = atan(cp.y, cp.x), d = d0 + 0.42 * tile(vec3(cp * 0.9, 1.0)).x + 0.22 * tile(vec3(cp * 2.6, 2.0)).x, in_ = smoothstep(1.06, 0.92, d), lip = smoothstep(1.35, 1.05, d) * (1.0 - in_);
                vec4 sh = tile(vec3(cp * 1.5 + 0.2 * tile(vec3(cp * 3.0, 6.0)).x, 4.0)), sh2 = tile(vec3(cp * 4.5, 5.0)); vec2 tl = cp / max(d0, 0.05) * (0.9 - 0.3 * d0) * -1.0 + 1.3 * vec2(sh.y, sh.w) + 0.6 * vec2(sh2.y, sh2.w);
                hit.n = normalize(hit.n + in_ * (Tx_ * tl.x + vec3(0.0, 0.0, 1.0) * tl.y) * 0.9);
                col = mix(col, vec3(0.70, 0.52, 0.28) * (0.75 + 0.9 * sh.x + 0.5 * sh2.x), 0.85 * in_); col *= 1.0 + 0.25 * lip; open *= 1.0 - 0.65 * smoothstep(0.95, 0.15, d);
                bedSun = mix(bedSun, smoothstep(-0.5, 0.35, dot(cp, vec2(toSun.x, toSun.z) * -1.0) + 0.45 + 0.5 * sh.x), in_);
                float rays = an / 6.2832 * 9.0 + 0.9 * tile(vec3(cp * 0.7, 8.0)).x + 0.35 * tile(vec3(cp * 2.3, 9.0)).x, id_ = floor(rays), ln_ = abs(fract(rays) - 0.5) * 6.2832 / 9.0 * d0, reach_ = 1.1 + 1.9 * hash(id_ + 3.0); col *= 1.0 - 0.85 * smoothstep(0.055, 0.015, ln_ + 0.03 * smoothstep(0.6 * reach_, reach_, d0)) * smoothstep(reach_, reach_ * 0.85, d0) * (1.0 - in_) * step(0.35, hash(id_));
            }
            s = surface(col * (hit.id == BASE ? 0.80 : 1.0), 0.86 - 0.35 * wet); s.color *= 1.0 - 0.35 * wet;
            if (hit.id == BASE) {
                float flow_ = tile(vec3(p.xy * 0.085, 11.0), wide * 0.085).x + 0.45 * tile(vec3(p.xy * 0.36, 12.0), wide * 0.36).x + 0.12 * tile(vec3(p.xy * 1.7, 13.0), wide * 1.7).x, pud = smoothstep(0.015, 0.060, flow_ - pudLow) * puddles * (1.0 - 0.8 * gridOn), damp = smoothstep(-0.22, 0.03, flow_ - pudLow) * puddles;
                s.color *= (1.0 - 0.42 * damp) * (1.0 - 0.80 * pud); s.rough = mix(mix(0.66, 0.44, damp), 0.04, pud);
                vec4 rip = tile(vec3(p.xy * 2.6 + vec2(time * 0.10, time * 0.06), 4.0), wide * 2.6); hit.n = normalize(mix(hit.n, vec3(0.010 * rip.y, 0.010 * rip.w, 1.0), pud));
                float mir = pud * fresnel(-ray.direction.z, 0.05) + 0.16 * damp * (1.0 - pud) * pow(1.0 - clamp(-ray.direction.z, 0.0, 1.0), 4.0);
                if (mir > 0.004) s.glow += mirrored(p, ray.direction, rip) * mir;
                s.glow += s.color * nearLight(p, b) * (1.0 + 0.9 * max(0.0, bump.x));
                // The shadow of a cloud that runs over the plain.
                bedSun = mix(1.0, smoothstep(-0.22, 0.26, tileFbm(vec3((p.xy + vec2(time * 1.1, time * 0.4)) * 0.009, 5.0), 3) + sunny), puddles);
            }
            if (hit.id == STONE && !cols && wet > 0.6) {
                float fl = smoothstep(0.34, 0.10, steep);
                if (fl > 0.01) { vec2 fp = p.xy * 1.6; float flow_ = tile(vec3(fp * 0.16, 11.0), wide * 0.26).x + 0.45 * tile(vec3(fp * 0.6, 12.0), wide).x, pud = smoothstep(-0.05, 0.05, flow_) * fl; s.color *= 1.0 - 0.62 * pud; s.rough = mix(s.rough, 0.05, pud); vec4 rip = tile(vec3(p.xy * 9.0 + vec2(time * 0.9, -time * 0.7), 4.0), wide * 9.0); hit.n = normalize(mix(hit.n, vec3(0.05 * rip.y, 0.05 * rip.w, 1.0), pud)); float mir = pud * fresnel(-ray.direction.z, 0.06); if (mir > 0.004) s.glow += mirrored(p, ray.direction, rip * 3.0) * mir; s.glow += s.color * nearLight(p, b); }
            }
            // White seams of geyserite, one for each 500 of loss: the exact lines. On the ground their width is the one that the eye sees.
            float e = seamAt(z) * (hit.id == STONE ? sqrt(1.0 + 1.0 / max(steep * steep, 0.01)) : 1.0), white = seamStep > 0.5 ? smoothstep(seamWide + wide * 0.8, seamWide - wide * 0.2, e) * smoothstep(0.4, 0.9, z) : 0.0;
            if (hit.id == STONE && !cols && seamStep > 0.5) { float unit_ = seamStep > 1.5 ? 1.25 * seamStep : 1.25, along_ = unit_ * sqrt(1.0 + 1.0 / max(steep * steep, 0.01)), pf = wide / max(0.10, abs(dot(ray.direction, hit.n))), calm = smoothstep(2.0, 7.0, along_ / pf); white = mix(min(0.5, 2.0 * seamWide / along_) * smoothstep(0.4, 0.9, z), white, calm); float d_ = (fract(z / unit_ + 0.5) - 0.5) * unit_, uc = smoothstep(0.0, -seamWide, d_) * smoothstep(-3.4 * seamWide, -seamWide, d_) * calm * seamOn * step(0.5, z); s.color *= 1.0 - 0.45 * uc; hit.n = normalize(hit.n + vec3(0.0, 0.0, 0.5 * white * sign(d_) * calm)); }
            if (seamStep > 1.5) { float big = abs(fract(z / (seamStep * 1.25) + 0.5) - 0.5) * seamStep * 1.25; white = smoothstep(seamWide * 1.1 + wide, seamWide * 1.1 - wide * 0.2, big) * 0.8 * step(0.5, z); }
            if (quietAt.w > 0.0) { vec3 qd = p - quietAt.xyz; float ql = dot(qd, quietWay); white *= smoothstep(0.75, 1.25, length(vec2(ql / quietAt.w, length(qd - quietWay * ql) / (quietAt.w * 0.40)))); }
            s.color = mix(s.color, vec3(0.92, 0.90, 0.84) * (1.0 + 0.10 * bump.x), white * (hit.id == STONE ? seamOn : 0.55));
            s.glow += vec3(1.0, 0.80, 0.45) * white * 4.0 * smoothstep(1.1, 0.0, abs(z - litZ)) * step(0.0, litZ);
            for (int i = 0; i < ringsCount; i++) if (rings[i].w > 0.0) { float d = length(p - rings[i].xyz) / zoomed, rr = rings[i].w; s.glow += vec3(1.0, 0.72, 0.38) * exp(-abs(d - rr * 5.0) * 2.2) * exp(-rr * 2.6) * 3.4; s.color *= 1.0 - 0.6 * smoothstep(1.6, 0.4, d) * step(0.02, rr); }
            if (hit.id == STONE) {
                float rim = rimAt(p.xy), wood = smoothstep(-2.2, -0.2, p.z - rim + 1.8 * tile(p * 0.5).x); s.color = mix(s.color, vec3(0.020, 0.034, 0.022) * (1.0 + 0.8 * tile(p * 3.0, wide * 3.0).x), wood); s.rough = mix(s.rough, 0.95, wood);
                vec2 v = p.xy - vec2(13.8889, 29.0); float pool = length(v) + 0.10 * tile(vec3(v * 1.4, 1.0)).x, water = smoothstep(0.82, 0.76, pool);
                s.color = mix(s.color, vec3(0.88, 0.84, 0.70), smoothstep(1.4, 0.9, pool)); s.color = mix(s.color, mix(vec3(0.02, 0.62, 0.60), vec3(0.01, 0.24, 0.34), smoothstep(0.7, 0.0, pool)), water); s.rough = mix(s.rough, 0.06, water); if (water > 0.5) hit.n = vec3(0.0, 0.0, 1.0);
                for (int i = 0; i < cubesCount; i++) if (cubes[i].w > 1e-6) { vec3 d = abs((p - cubes[i].xyz) * b) - cubeHalf(i); open *= 1.0 - 0.55 * exp(-max(0.0, max(d.x, d.y)) * 6.0 / cubes[i].w) * step(length(p - cubes[i].xyz), 2.4 * cubes[i].w); }
            }
            if (hit.id == BASE && gridOn > 0.5) { vec2 f = abs(fract(p.xy) - 0.5), ff = abs(fract(p.xy / 10.0) - 0.5) * 10.0, cc = floor(p.xy), side_ = sign(fract(p.xy) - 0.5) * smoothstep(0.40, 0.485, f); float deep_ = smoothstep(0.455, 0.49, max(f.x, f.y)), ten = smoothstep(4.90, 4.95, max(ff.x, ff.y)); s.color *= (0.82 + 0.36 * hash(cc)) * (1.0 - 0.72 * deep_) * (1.0 - 0.75 * ten); s.rough = 0.42; float ahead = length(p.xy - waveFrom) - riseTime / 0.052; s.glow += vec3(1.0, 0.50, 0.16) * step(0.02, riseTime) * (0.55 * exp(-max(0.0, ahead) * 0.22) * (0.25 + 0.75 * deep_) + 0.10 * exp(-max(0.0, ahead) * 0.10)); hit.n = normalize(hit.n + vec3(side_ * 0.5, 0.0)); }
            if (hit.id == BASE) for (int i = 0; i < carvesCount; i++) if (carves2[i].y > 0.001) {
                // Letters that are cut in the stone: the ray goes down between their walls.
                float S = carves[i].z; int wd = int(carves[i].w); vec2 q_ = p.xy - carves[i].xy, ext = nameSize(wd) * S * 0.5 + 0.35 * S; if (abs(q_.x) > ext.x || abs(q_.y) > 0.75 * S) continue;
                float l0 = name(wd, q_ / S) * S, D = carves2[i].y, lit = smoothstep(0.01, -0.01, (q_.x / ext.x * 0.5 + 0.5) - carves2[i].x * 1.02) * step(0.0005, carves2[i].x) * carves2[i].z;
                s.color *= 1.0 - 0.30 * smoothstep(0.05 * S, 0.0, l0) * step(0.0, l0);
                if (l0 < 0.0) {
                    vec2 d_ = ray.direction.xy / max(0.02, -ray.direction.z), pos = q_; float z_ = 0.0, l = l0; bool side_ = false;
                    for (int k2 = 0; k2 < 12; k2++) { float go_ = max(-l, 0.004 * S) / max(0.05, length(d_)); if (z_ + go_ > D) { pos += d_ * (D - z_); z_ = D; break; } pos += d_ * go_; z_ += go_; l = name(wd, pos / S) * S; if (l > -0.003 * S) { side_ = true; break; } }
                    float e_ = 0.012 * S; vec2 gr = vec2(name(wd, (pos + vec2(e_, 0.0)) / S) - name(wd, (pos - vec2(e_, 0.0)) / S), name(wd, (pos + vec2(0.0, e_)) / S) - name(wd, (pos - vec2(0.0, e_)) / S));
                    vec3 rb; float rc; vec3 cc_ = rock(vec3(pos, -z_) / S * 2.0, -z_ / S * 2.0, vec2(-1.0, pos.x / S * 2.0), wide / S * 2.0, 1.0, rc, rb);
                    s = surface(cc_ * 0.8, 0.55); hit.n = side_ ? normalize(vec3(-gr / max(1e-5, length(gr)), 0.12) + 0.35 * rb) : normalize(vec3(0.0, 0.0, 1.0) + 0.5 * rb);
                    vec2 sd2 = toSun.xy / max(0.02, length(toSun.xy)), q2 = pos - (side_ ? gr / max(1e-5, length(gr)) * 0.02 * S : vec2(0.0)); float zc = z_, sl = toSun.z / max(0.02, length(toSun.xy)); bedSun = 1.0;
                    for (int k2 = 0; k2 < 8; k2++) { float l2 = name(wd, q2 / S) * S; if (l2 > 0.004 * S) { bedSun = 0.0; break; } float go_ = max(-l2, 0.015 * S); q2 += sd2 * go_; zc -= go_ * sl; if (zc < 0.0) break; }
                    open *= 1.0 - 0.72 * clamp(z_ / D, 0.0, 1.0);
                    float pour = 0.75 + 0.5 * tile(vec3(pos / S * 2.0 + time * 0.05, 3.0)).x;
                    s.glow = vec3(1.0, 0.50, 0.12) * lit * (side_ ? 1.2 * exp(-(D - z_) / D * 2.4) : 1.35 * pour);
                } else s.glow += s.color * vec3(1.0, 0.60, 0.22) * 1.1 * lit * exp(-l0 / S * 9.0);
            }
            if (cols) { vec2 f = abs(fract(p.xy) - 0.5); float edge = hit.n.z > 0.5 ? max(f.x, f.y) : max(abs(hit.n.x) > 0.5 ? f.y : f.x, 0.0); s.color *= 1.0 - 0.75 * smoothstep(0.455, 0.49, edge); s.color *= 0.72 + 0.52 * hash(cell_); open *= hit.n.z > 0.5 ? 1.0 : 0.45 + 0.55 * smoothstep(0.0, 3.0, q(cell_ + 0.5) * risen(cell_ + 0.5) - p.z + 1.5); float wave_ = riseTime - length(cell_ + 0.5 - waveFrom) * 0.052; s.glow += vec3(1.0, 0.56, 0.18) * step(0.02, riseTime) * (3.2 * smoothstep(0.40, 0.0, abs(wave_ - 0.28)) * smoothstep(0.30, 0.49, edge) + 0.45 * smoothstep(0.30, 0.0, abs(wave_ - 0.18)) + 0.9 * exp(-max(0.0, wave_ - 0.2) * 4.0) * smoothstep(0.42, 0.495, edge)); float me = step(max(abs(p.x - spotAt.x - 0.0) , abs(p.y - spotAt.y)), 0.5); }
            if (hit.id == FACE) { vec2 gf = slopeOf(p.xy); float deep = (q(p.xy) - p.z) / sqrt(1.0 + dot(gf, gf)) / zoomed; s.color = mix(s.color, vec3(0.80, 0.70, 0.50), 0.75 * smoothstep(1.0, 0.6, deep * zoomed / crustOf)); s.color *= mix(1.0, 0.42, smoothstep(0.3, 14.0, deep)); s.glow += vec3(1.0, 0.82, 0.52) * 0.32 * smoothstep(0.5, 0.15, deep * zoomed / crustOf); }
        } else if (hit.id == GRAPHITE) {
            vec4 small = tile(local / max(halfOf.x, 1e-6) * 4.0); bool front = dot(hit.n, b[1]) < -0.5 && which < 10; float S = halfOf.x * 2.0;
            hit.n = bevelled(hit.n, b, 0.035 * S);
            vec3 lq = local / halfOf.x, ed = (halfOf - abs(local)) / halfOf.x; vec4 sc = tile(vec3(lq.x * 0.8 + lq.y + 0.3 * lq.z, lq.z * 46.0 + 5.0 * lq.x, 2.0)), sc2 = tile(vec3(lq.x * 42.0 + 6.0 * lq.z, lq.z * 0.7 + lq.y, 7.0)), big_ = tile(lq * 1.4);
            float em = min(min(max(ed.x, ed.y), max(ed.x, ed.z)), max(ed.y, ed.z)), wear = smoothstep(0.034, 0.0, em + 0.035 * small.x + 0.025 * big_.x), scratch = smoothstep(0.30, 0.46, sc.x) + 0.8 * smoothstep(0.32, 0.46, sc2.x);
            s = surface(vec3(0.030, 0.032, 0.036) * (1.0 + 0.5 * small.x + 0.5 * big_.x) + vec3(0.10, 0.098, 0.094) * scratch + vec3(0.16, 0.155, 0.15) * wear, 0.44 + 0.12 * small.y - 0.10 * wear, 0.25); open = 0.55; dull = 0.55;
            s.color = mix(s.color, vec3(0.44, 0.33, 0.18), clamp(0.30 * smoothstep(0.5, 0.98, hit.n.z) * (0.45 + small.x + big_.x) + 0.40 * smoothstep(-0.55, -1.0, local.z / halfOf.z) * smoothstep(-0.2, 0.35, small.x + big_.x), 0.0, 0.8));
            s.glow += (skyLow * 0.30 + sunColor * 0.05) * lightOn * pow(1.0 - abs(dot(hit.n, ray.direction)), 4.0) * 0.45; s.glow += sunColor * 0.16 * lightOn * sunGlow * smoothstep(0.045, 0.0, em + 0.02 * small.x) * smoothstep(-0.2, 0.9, dot(normalize(local / halfOf) * transpose(b), toSun)) * max(0.0, dot(ray.direction, toSun) + 0.5);
            if (front) {
                vec2 at = local.xz / S; vec3 rd_ = ray.direction * b;
                float ln = abs(sdRoundBox(at, vec2(0.468, 0.328), 0.02)); s.color *= 1.0 - 0.75 * smoothstep(0.0060, 0.0020, ln); hit.n = normalize(hit.n + 0.5 * b[0] * smoothstep(0.007, 0.0, ln) * sign(at.x));
                float slot = sdRoundBox(at - vec2(0.0, 0.245), vec2(0.26, 0.015), 0.012); s.color *= smoothstep(-0.004, 0.010, slot); s.glow += vec3(1.0, 0.80, 0.46) * (smoothstep(0.004, -0.006, slot) * (0.9 + 2.2 * cubes2[which].x) + 0.10 * (0.3 + cubes2[which].x) * exp(-max(0.0, slot) * 26.0) + s.color * 1.7 * (0.4 + cubes2[which].x) * exp(-max(0.0, slot) * 9.0) * (1.0 + 1.5 * scratch));
                for (int i = 0; i < 2; i++) {
                    // A window of glass: the number lies deep in it, and the sky is on it.
                    vec2 c_ = vec2((float(i) - 0.5) * 0.46, -0.05); float d = sdRoundBox(at - c_, vec2(0.20, 0.17), 0.022);
                    s.color *= 1.0 - 0.6 * smoothstep(0.012, 0.0, abs(d)); s.glow += (skyLow * 0.20 + sunColor * 0.05) * lightOn * smoothstep(0.0045, 0.0, abs(d - 0.004)) * smoothstep(-0.12, 0.17, (at - c_).y + 0.5 * (at - c_).x);
                    if (d < 0.0) {
                        float deep = 0.036; vec2 in_ = at + rd_.xz / max(0.15, abs(rd_.y)) * deep; float di = sdRoundBox(in_ - c_, vec2(0.20, 0.17), 0.022);
                        vec4 f = which == 0 ? face(in_) : vec4(0.02, 0.025, 0.035, 1.0); vec3 back_ = di < 0.0 ? f.rgb : vec3(0.012, 0.013, 0.016) + 0.25 * f.rgb * exp(-di * 30.0);
                        float F = fresnel(max(0.0, -dot(ray.direction, b[1]) * -1.0), 0.045), streak = smoothstep(0.02, 0.0, abs((at - c_).x * 0.8 + (at - c_).y - 0.12)) + 0.6 * smoothstep(0.045, 0.0, abs((at - c_).x * 0.8 + (at - c_).y - 0.02));
                        vec3 rr = reflect(ray.direction, normalize(b[1] * -1.0 + 0.004 * small.y * b[0])); rr.z = abs(rr.z);
                        s.color = vec3(0.004); s.rough = 0.08; s.glow = back_ * 1.05 + skyFar(rr) * lightOn * (F * 1.1 + 0.012) + (skyLow * 0.05 + sunColor * 0.012) * lightOn * streak * 0.5;
                        s.color += vec3(0.02) * scratch;
                    }
                }
            }
        } else if (hit.id == PLANK) {
            mat3 m = plankTurn(which); float L = abs(planks[which].w), grain_ = tile(vec3(local.x / L * 4.0, local.y / halfOf.y * 3.0, 1.0)).x; hit.n = bevelled(hit.n, m, halfOf.z * 0.4);
            int wi = int(floor(planks2[which].z / 10.0)) - 1; float warm_ = mod(planks2[which].z, 10.0), W2 = halfOf.y, line_ = tile(vec3(local.x / L * 1.6, local.y / W2 * 2.6, 3.0)).x, hair_ = tile(vec3(local.x / L * 9.0, local.y / W2 * 16.0, 5.0)).x, worn_ = smoothstep(0.05, 0.28, tile(vec3(local.x / L * 3.1, local.y / W2 * 1.3, 8.0)).x + 0.5 * line_);
            vec3 paint = warm_ > 0.5 ? vec3(0.70, 0.20, 0.02) : vec3(0.016, 0.085, 0.44), wood_ = vec3(0.26, 0.15, 0.07) * (1.0 + 0.8 * line_ + 0.5 * hair_), col = mix(paint * (1.0 + 0.30 * hair_), wood_, 0.55 * worn_);
            float gap_ = abs(local.y / W2) , groove = smoothstep(0.03, 0.0, abs(gap_ - 0.36)); col *= 1.0 - 0.6 * groove; hit.n = normalize(hit.n + m[1] * (0.25 * hair_ + 0.5 * groove * sign(gap_ - 0.36) * sign(local.y)));
            vec2 nail = vec2(abs(abs(local.x / L) - 0.46), abs(gap_ - 0.68)) * vec2(L, W2); float nd_ = length(nail) / W2; col = mix(col, vec3(0.03), smoothstep(0.10, 0.07, nd_));
            s = surface(col, 0.42); s.glow = paint * (0.16 + 1.7 * planksLit);
            if (wi >= 0 && local.z > 0.0) { float S = W2 * 1.15, l = name(wi, vec2(local.x - L * 0.08, local.y) / S) * S, ink = smoothstep(0.02 * S, -0.02 * S, l); s.color = mix(s.color, vec3(0.92, 0.90, 0.84), ink); s.glow = mix(s.glow, vec3(0.30, 0.30, 0.30) + 0.5 * planksLit, ink); }
        } else if (hit.id == PLATE) {
            if (plates2[which].w > 0.5) {
                // A tile of smoked glass with a number of light in it.
                mat3 m = yawOf(plates2[which].z); float S = plates[which].w; vec3 rd_ = ray.direction * m, ed = (halfOf - abs(local)) / S; bool fr_ = dot(hit.n, m[1]) < -0.5; float em = min(min(max(ed.x, ed.y), max(ed.x, ed.z)), max(ed.y, ed.z)), edge_ = smoothstep(0.055, 0.012, em);
                hit.n = bevelled(hit.n, m, 0.07 * S); vec2 in_ = local.xz + rd_.xz / max(0.15, abs(rd_.y)) * halfOf.y; float l = name(int(plates2[which].x), in_ / S), ink = fr_ ? smoothstep(0.010, -0.010, l) : 0.0, li = plates2[which].y;
                vec3 rr = reflect(ray.direction, hit.n); rr.z = abs(rr.z); float F = fresnel(max(0.0, -dot(ray.direction, hit.n)), 0.05);
                s = surface(vec3(0.010, 0.011, 0.013), 0.07); s.glow = vec3(1.0, 0.74, 0.36) * ink * (0.25 + 1.9 * li) + vec3(1.0, 0.55, 0.18) * (fr_ ? exp(-max(0.0, l) * 7.0) : 0.35) * 0.22 * li + skyFar(rr) * lightOn * (F + 0.02) + (skyLow * 0.22 + sunColor * 0.07) * lightOn * edge_ + vec3(1.0, 0.62, 0.26) * edge_ * 0.5 * li; open = 0.4;
            } else {
            mat3 m = yawOf(plates2[which].z); float S = plates[which].w, crack; vec3 bump, col = rock(p / S * 0.5, p.z / S, vec2(-1.0, local.x / S), wide / S, 1.0, crack, bump); bool fr_ = dot(hit.n, m[1]) < -0.5; hit.n = normalize(bevelled(hit.n, m, 0.10 * S) + 0.5 * bump);
            float l = fr_ ? name(int(plates2[which].x), local.xz / S) * S : 1.0, ink = smoothstep(0.012 * S, -0.012 * S, l), cut_ = smoothstep(0.05 * S, 0.0, abs(l));
            s = surface(col * 0.75 * (1.0 - 0.35 * cut_), 0.8); s.color = mix(s.color, vec3(0.030, 0.022, 0.014), ink); s.glow = vec3(1.0, 0.70, 0.30) * ink * 1.9 * plates2[which].y + vec3(1.0, 0.60, 0.22) * 0.20 * plates2[which].y * exp(-max(0.0, l) / S * 5.0) * float(fr_); }
        } else if (hit.id == ROD) {
            // A rod of glass with light in it, with a mark at each tenth minute.
            vec4 R = rods[which]; float fill = mix(R.x, R.y, rods2[which].x), along_ = (p.x - R.x) / max(1e-4, rods2[which].w), cosv = clamp(-dot(ray.direction, hit.n), 0.0, 1.0), on = smoothstep(0.02, -0.02, p.x - fill) * rods2[which].y; vec3 hue = HUE(rods2[which].z);
            float ten = smoothstep(0.10 + wide * 20.0, 0.02, abs(fract(along_ / 10.0 + 0.5) - 0.5) * 10.0), one_ = smoothstep(0.16, 0.05, abs(fract(along_ + 0.5) - 0.5)) * smoothstep(0.2, -0.2, hit.n.z - 0.1) * smoothstep(0.02, 0.005, wide);
            vec3 rr = reflect(ray.direction, hit.n); rr.z = abs(rr.z); float F = fresnel(cosv, 0.05);
            s = surface(vec3(0.010, 0.014, 0.016), 0.06); vec3 inner = mix(vec3(0.012, 0.020, 0.022) + 0.05 * hue * (1.0 - cosv), hue * (0.16 + 0.80 * cosv * cosv) + vec3(0.8, 1.0, 0.95) * 0.75 * pow(cosv, 14.0), on);
            inner = mix(inner, mix(vec3(0.16, 0.18, 0.18), vec3(1.0, 0.98, 0.92) * 1.3, on), max(0.85 * ten, 0.30 * one_));
            float tip_ = exp(-abs(p.x - fill) / R.w * 2.2) * step(0.001, rods2[which].x) * step(rods2[which].x, 0.999) * rods2[which].y;
            s.glow = inner + hue * tip_ * 2.0 + skyFar(rr) * lightOn * (F + 0.015) + (skyLow * 0.14 + sunColor * 0.04) * lightOn * smoothstep(0.35, 0.0, cosv); open = 0.4;
        } else if (hit.id == PAGE) {
            mat3 m = pageTurn(which); vec2 at = local.xz / pages2[which].x; vec4 f = which == 0 ? pageA(at) : pageB(at); float fib = tile(vec3(local.xz * 40.0, 1.0), wide * 40.0).x, wave = tile(vec3(local.xz * 1.6, 3.0)).x; bool fr_ = dot(hit.n, m[1]) < -0.5;
            vec3 pap = mix(vec3(0.62, 0.55, 0.40) * (1.0 + 0.10 * fib + 0.22 * wave), f.rgb, fr_ ? f.a : 0.0); hit.n = normalize(hit.n + 0.16 * m[0] * wave); s = surface(pap, 0.8); s.glow = pap * (0.20 + (sunColor * 0.030 + skyLow * 0.10) * lightOn * (0.5 + 0.5 * max(0.0, dot(-hit.n, toSun))));
        } else if (hit.id == CHUNK) {
            mat3 m = spin(chunks2[which].x, chunks2[which].y); vec3 q_ = local / chunks[which].w; vec4 a_ = tile(q_ * 1.1 + chunks2[which].x, wide / chunks[which].w), c_ = tile(q_ * 4.0, wide * 4.0 / chunks[which].w); hit.n = normalize(bevelled(hit.n, m, 0.30 * chunks[which].w) + m * (0.45 * vec3(a_.y, a_.w, a_.x) + 0.25 * vec3(c_.y, c_.w, 0.0)));
            s = surface(mix(vec3(0.50, 0.31, 0.12), vec3(0.70, 0.54, 0.30), clamp(hash(chunks2[which].x + 5.0) + 0.8 * a_.x, 0.0, 1.0)) * (1.0 + 0.5 * c_.x), 0.85); open = 0.8;
        } else if (hit.id == TREE) { float v = p.z / trees[which].z; s = surface(vec3(0.012, 0.022, 0.016) * (0.7 + 0.8 * tile(p * vec3(9.0, 9.0, 14.0) / trees[which].z).x + 0.4 * v), 0.95); s.glow = sunColor * vec3(0.003, 0.0025, 0.001) * lightOn * pow(max(0.0, dot(ray.direction, toSun)), 4.0); open = 0.6;
        } else if (hit.id == BULB) { s = surface(vec3(0.0), 1.0); s.glow = vec3(1.0, 0.74, 0.40) * 9.0 * lampOn; }
        else if (hit.id == BRASS) { float a = atan(local.y, local.z) + wheelTurn, teeth = smoothstep(0.1, -0.1, cos(a * 24.0)); float rim2_ = step(0.13, length(local.yz)) * step(abs(dot(hit.n, b[0])), 0.5); hit.n = normalize(hit.n + rim2_ * normalize(cross(b[0], hit.n) + vec3(1e-4)) * 1.1 * sin(a * 24.0)); s = surface(mix(vec3(0.86, 0.60, 0.24), vec3(0.30, 0.18, 0.06), teeth * rim2_ * 0.45), 0.28, 1.0); s.glow = s.color * 0.10; float r_ = length(local.yz); bool face_ = dot(hit.n, b[0]) > 0.5; if (face_) { s.color *= 0.8 + 0.4 * smoothstep(0.020, 0.0, abs(fract(r_ * 60.0) - 0.5) * 0.02); float disc = smoothstep(0.126, 0.123, r_), rim_ = smoothstep(0.006, 0.0, abs(r_ - 0.128)); s.color = mix(s.color, vec3(0.80, 0.74, 0.60) * (0.9 + 0.2 * tile(vec3(local.yz * 60.0, 1.0)).x), disc); s.metal = mix(s.metal, 0.0, disc); s.rough = mix(s.rough, 0.5, disc); s.color *= 1.0 - 0.6 * rim_; float tick = smoothstep(0.004, 0.002, abs(fract(a * 24.0 / 6.2832) - 0.5) * 0.26 * r_) * step(0.104, r_) * step(r_, 0.118); s.color *= 1.0 - 0.8 * tick; if (wheelWord >= 0.0) { float S = 0.076, l = name(int(wheelWord), vec2(local.y, local.z) / S) * S; s.color = mix(s.color, vec3(0.012, 0.008, 0.005), smoothstep(0.0015, -0.0015, l)); } s.glow = s.color * (0.10 + 0.25 * wheelLit); } }
        else { float l = seamAt(p.z), mark_ = which < 20 ? smoothstep(0.05, 0.03, l / zoomed) : 1.0; s = surface(which < 20 ? mix(vec3(0.86, 0.84, 0.78), vec3(0.05, 0.06, 0.08), mark_) * (which < 10 ? posts[which].w : 1.0) : vec3(0.05), 0.5); s.glow = s.color * (which < 20 ? 0.22 : 0.0); }
        vec3 up_ = around(s, hit, ray, skyHigh * 1.7 * skyLight, mix(skyLow, bounce, 0.6) * skyLight, bounce * 0.8 * skyLight) * open;
        float seen_ = 0.0;
        if (dot(hit.n, toSun) > 0.0) { seen_ = hit.id == CHUNK || hit.id == ROD || hit.id == PAGE || hit.id == TREE ? 1.0 : cols || (hit.id == BASE && riseOn > 0.5) ? (riseTime > 0.01 ? shadeOf(p + hit.n * 0.03, toSun) : 1.0) : hit.id == FACE || hit.id == BASE || hit.id == PLINTH ? 1.0 : zoomed > 7.0 ? 1.0 : sunOver(p + hit.n * 0.3, toSun); seen_ *= bedSun; if (seen_ > 0.01 && hit.id != ROD && hit.id != TREE && hit.id != CHUNK && (hit.id != FACE || faceShade > 0.5)) seen_ *= clearOf(Ray(p + (hit.id == BASE ? vec3(0.0, 0.0, 0.004) : geo * 0.012 * grain), toSun)); }
        vec3 day_ = up_ + shade(s, hit, ray, toSun, sunColor) * seen_ * dull + s.color * bounce * 0.35 * max(0.0, dot(hit.n, vec3(uv(p.xy).x > 0.0 ? -0.85 : 0.85, 0.2, 0.3))) * open;
        c = day_ * lightOn + s.glow;
        if (lampOn > 0.001) { vec3 at = lampAt + 0.05 * lampReach * (vec3(random(13), random(14), random(15)) - 0.5); vec3 to = at - p; float dd = length(to); c += lamp(s, hit, ray, at, vec3(1.0, 0.78, 0.46) * 4.2 * lampOn, lampReach) * (dot(hit.n, to) > 0.0 ? (hit.id == GRAPHITE ? 0.35 : clearOf(Ray(p + hit.n * 0.012 * grain, to / dd))) : 0.0); }
        float haze = 1.0 - exp(-max(0.0, hit.t - hazeFrom) * hazeOf);
        c = mix(c, (mix(skyLow, frontPale, 0.35) * 0.9 + sunColor * 0.05) * lightOn, haze * 0.97);
    } else c *= lightOn;
    c += vec3(0.75, 0.82, 1.0) * flash * (hit.found ? 0.25 * max(0.0, hit.n.z) + 0.05 : 0.35);
    if (lampOn > 0.001) { vec3 w = lampAt - ray.origin; float b_ = dot(w, ray.direction), h_2 = max(0.03 * lampReach, length(w - ray.direction * b_)), te = hit.found ? hit.t : 1e4; c += vec3(1.0, 0.70, 0.36) * lampOn * 0.0055 * lampReach * (atan((te - b_) / h_2) + atan(b_ / h_2)) / h_2; }
    // Dust: soft balls that grow and go.
    for (int i = 0; i < ballsCount; i++) { vec4 b = balls[i]; if (balls2[i].x < 0.01) continue; vec3 w = b.xyz - ray.origin; float t = dot(w, ray.direction), m = length(w - ray.direction * t) / b.w; if (m < 1.0 && t > 0.0 && (!hit.found || t - b.w * 0.6 < hit.t)) { vec3 p = ray.origin + ray.direction * (t - b.w * sqrt(1.0 - m * m) * 0.8), n = (p - b.xyz) / b.w; float f = tileFbm(p / b.w * 0.8 + balls2[i].y, 9), a = (balls2[i].z > 0.5 ? smoothstep(0.95, -0.05, m + 1.1 * f) : smoothstep(1.0, 0.2, m + 0.9 * f)) * smoothstep(1.0, 0.55, m) * balls2[i].x; float lit_ = clamp(0.5 + 0.55 * dot(n, toSun) + f, 0.0, 1.0); vec3 dust_ = (vec3(0.72, 0.56, 0.34) * (sunColor * 0.30 * lit_ + skyHigh * 0.8 + 0.10)) * max(lightOn, 0.12), white_ = mix(skyHigh * 1.4 + skyLow * 0.22, sunColor * 0.24 + skyLow * 0.35, lit_) + sunColor * 0.22 * pow(max(0.0, dot(ray.direction, toSun)), 5.0) * sunGlow; c = mix(c, balls2[i].z > 0.5 ? white_ : dust_, a); } }
    { Surface none = surface(vec3(0.0), 1.0); seen(hit, none); }
    // A cloud that lies in the canyon, or that fills it.
    if (cloudOn > 0.001) {
        float t = min(hit.found ? hit.t : 1e5, 4000.0), d0 = ray.origin.z - deckZ, d1 = d0 + ray.direction.z * t, under = abs(d1 - d0) < 1e-4 ? (d0 < 0.0 ? t : 0.0) : t * clamp((max(0.0, -min(d0, d1)) - max(0.0, -max(d0, d1))) / abs(d1 - d0), 0.0, 1.0);
        vec3 m = ray.origin + ray.direction * min(t, t * 0.6); float puff = 0.75 + 0.9 * tileFbm(vec3(m.xy * 0.06 / zoomed, time * 0.05 + m.z * 0.04), 5), a = 1.0 - exp(-under * cloudOn * puff);
        if (d0 > 0.0 && ray.direction.z < -1e-3) { vec3 P = ray.origin + ray.direction * min(1200.0, d0 / -ray.direction.z); vec2 f = P.xy * 0.022 / zoomed; vec3 sn = normalize(sunAt); float farOff = clamp(d0 / -ray.direction.z / (90.0 * zoomed), 0.0, 1.0), h1 = tileFbm(vec3(f, time * 0.02), 9) + 0.35 * tileFbm(vec3(f * 3.1, 2.0), 9), h2 = tileFbm(vec3(f + sn.xy * 0.10, time * 0.02), 9) + 0.35 * tileFbm(vec3(f * 3.1 + sn.xy * 0.16, 2.0), 9), lit_ = clamp(0.48 + 1.9 * (h1 - h2), 0.0, 1.0); c = mix(c, mix(mix(skyHigh * 2.2 + 0.05, sunColor * 0.26 + skyLow * 0.5, lit_) * (0.75 + 0.7 * h1), skyLow * 0.9, farOff * 0.6) * max(lightOn, 0.05) + vec3(0.8, 0.86, 1.0) * flash * 0.5, clamp(a, 0.0, 1.0)); }
        else c = mix(c, cloudColor * (0.92 + 0.25 * puff) * max(lightOn, 0.05) + vec3(0.8, 0.86, 1.0) * flash * 0.8, clamp(a, 0.0, 1.0));
    }
    return c;
}
`
