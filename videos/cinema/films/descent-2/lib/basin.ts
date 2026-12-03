// The basin in the solid view: the ranger's board at the geyser, the model at its foot, his hand, people on a bench. One unit is a meter,
// x to the right, y away from us, z up. All in closed forms, but the hand.
import { image, letters, picture, seededRandom, shader, type Node, type ShaderCamera } from 'vizmatic/stage'

export const BASIN_GLSL = /* glsl */ `
float sq(float x) { return x * x; }
const float GROUND = 1.0, WOOD = 2.0, PAPER = 3.0, GRAPHITE = 4.0, BRASS = 5.0, SKIN = 6.0, SLEEVE = 7.0, COAT = 8.0, NAIL = 9.0, BENCH = 10.0, HEAD = 11.0;
int which; vec3 local, halfOf;
mat3 yaw(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
void box(Ray r, vec3 at, mat3 m, vec3 h, float id, int k, inout Hit hit) {
    Ray l = Ray((r.origin - at) * m, r.direction * m); vec3 inv = 1.0 / l.direction, a = (-h - l.origin) * inv, b = (h - l.origin) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z);
    if (t0 > t1 || t0 < 0.01 || t0 > hit.t) return;
    hit.found = true; hit.t = t0; hit.p = r.origin + r.direction * t0; hit.n = m * (-sign(l.direction) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz)); hit.id = id; which = k; local = l.origin + l.direction * t0; halfOf = h;
}
bool shut(Ray r, vec3 at, mat3 m, vec3 h) { Ray l = Ray((r.origin - at) * m, r.direction * m); vec3 inv = 1.0 / l.direction, a = (-h - l.origin) * inv, b = (h - l.origin) * inv, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z); return t0 < t1 && t1 > 0.005; }
mat3 BT() { return yaw(0.19); }
const float BS = 0.52;
vec3 bevelled(vec3 n, mat3 m, float r) { vec3 k = smoothstep(halfOf - r, halfOf, abs(local)) * sign(local), l = n * m; return normalize(m * (l + (1.0 - abs(l)) * k * 0.8)); }
float word(int i, vec2 at, float size) { return name(i, at / size) * size; }
float limb(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, v = b - a; float h = clamp(dot(q, v) / dot(v, v), 0.0, 1.0); return length(q - v * h) - mix(r1, r2, h); }
void part(Hit b, float id, int k, inout Hit h) { if (b.found && b.t < h.t) { h = b; h.id = id; which = k; } }
void people(Ray r, inout Hit h) {
    float t0, t1;
    if (!inBox(r, vec3(2.0, 25.2, 0.0), vec3(13.0, 27.4, 2.4), t0, t1)) return;
    for (int i = 0; i < 7; i++) {
        float k = float(i), x = 5.6 + k * 0.62 + 0.10 * sin(k * 5.0), up_ = stand * (0.36 + 0.08 * sin(k * 3.1)) * smoothstep(0.0, 1.0, stand * 2.0 - hash(k) * 0.8), y = 26.62 + 0.10 * sin(k * 2.0), lean = 0.05 * sin(k * 7.0), tall_ = 0.06 * sin(k * 4.0), w = 0.165 + 0.025 * sin(k * 2.7);
        vec3 hip = vec3(x, y, 0.50 + up_), chest = vec3(x + lean * 0.7, y + 0.03, 0.96 + up_ + tall_), head = chest + vec3(lean * 0.5 + (i == 2 ? turnHead * 0.05 : 0.0), 0.02, 0.285);
        part(hitRound(r, hip + vec3(0.0, 0.0, 0.14), chest, 0.20, 0.185), COAT, i, h);
        part(hitCapsule(r, chest + vec3(-w, 0.0, 0.045), chest + vec3(w, 0.0, 0.045), 0.105), COAT, i, h);
        part(hitRound(r, chest + vec3(-w - 0.045, 0.0, 0.03), hip + vec3(-w - 0.10, 0.05, 0.10), 0.088, 0.070), COAT, i, h);
        part(hitRound(r, chest + vec3(w + 0.045, 0.0, 0.03), hip + vec3(w + 0.10, 0.05, 0.10), 0.088, 0.070), COAT, i, h);
        part(hitCapsule(r, chest + vec3(0.0, 0.0, 0.08), head - vec3(0.0, 0.0, 0.05), 0.066), HEAD, 21, h);
        part(hitCapsule(r, head - vec3(0.0, 0.0, 0.030), head + vec3(0.0, 0.0, 0.010), 0.092), HEAD, i, h);
        if (i != 3) { part(hitTube(r, head + vec3(0.0, 0.0, 0.052), head + vec3(0.0, 0.0, 0.064), 0.160), HEAD, 20, h); part(hitRound(r, head + vec3(0.0, 0.0, 0.045), head + vec3(0.0, 0.0, 0.072), 0.096, 0.072), HEAD, 20, h); }
    }
    box(r, vec3(7.5, 26.45, 0.46), mat3(1.0), vec3(2.6, 0.20, 0.03), BENCH, 0, h); box(r, vec3(7.5, 26.26, 0.70), mat3(1.0), vec3(2.6, 0.03, 0.22), BENCH, 1, h);
    for (int i = 0; i < 4; i++) box(r, vec3(5.2 + float(i) * 1.5, 26.4, 0.23), mat3(1.0), vec3(0.05, 0.18, 0.23), BENCH, 2, h);
}
float groundAt(vec2 p) { return 0.05 * tile(vec3(p * 0.16, 1.0)).x + 0.45 * exp(-sq((length((p - geyser) * vec2(1.0, 1.5)) ) / 4.2)) + 0.012 * tile(vec3(p * 1.3, 2.0)).x; }
bool plain_ = false;
void world(Ray r, inout Hit h) {
    mat3 m = BT();
    // The board: five planks, two posts, a rail at its foot.
    box(r, boardAt, m, vec3(1.62, 0.035, 0.98) * BS, WOOD, 0, h);
    box(r, boardAt + m * vec3(-0.98, 0.10, -1.4) * BS, m, vec3(0.10, 0.06, 2.5) * BS, WOOD, 1, h); box(r, boardAt + m * vec3(1.05, 0.10, -1.4) * BS, m, vec3(0.10, 0.06, 2.5) * BS, WOOD, 2, h);
    box(r, boardAt + m * vec3(0.0, -0.03, 1.03) * BS, m, vec3(1.72, 0.13, 0.05) * BS, WOOD, 3, h);
    box(r, vec3(blockAt.x, blockAt.y, blockAt.z - blockHalf.z - 0.27), yaw(-0.10), vec3(0.34, 0.24, 0.27), WOOD, 4, h);
    // The card hangs on its nail.
    { float ca = cos(cardTilt), sa = sin(cardTilt); mat3 cm = m * mat3(ca, 0.0, sa, 0.0, 1.0, 0.0, -sa, 0.0, ca); vec3 nail = boardAt + m * vec3(0.0, -0.050, 0.06 + cardHalf.y - 0.045) * BS; box(r, nail - cm[2] * (cardHalf.y - 0.045) * BS + cardOff, cm, vec3(cardHalf.x, 0.004, cardHalf.y) * BS * cardGrow, PAPER, 0, h);
      if (prevOn > 0.5) box(r, boardAt + m * vec3(0.0, -0.046, 0.06) * BS, m, vec3(cardHalf.x, 0.004, cardHalf.y) * BS, PAPER, 1, h); }
    { vec3 c = boardAt + m * vec3(0.0, -0.064, 0.06 + cardHalf.y - 0.045) * BS; Hit b = hitBall(r, c, 0.011); if (b.found && b.t < h.t) { h = b; h.id = NAIL; } }
    mat3 bm = yaw(-0.16);
    box(r, blockAt, bm, blockHalf, GRAPHITE, 0, h);
    { vec3 c = blockAt + bm * vec3(blockHalf.x, -0.02, -0.03); Hit w = hitTube(r, c, c + bm[0] * 0.045, 0.10); if (w.found && w.t < h.t) { h = w; h.id = BRASS; local = (w.p - c) * bm; } }
    people(r, h);
    if (r.direction.z < 0.02) { float t = (0.02 - r.origin.z) / min(r.direction.z, -1e-4); for (int i = 0; i < 3; i++) { vec3 p = r.origin + r.direction * t; t += (groundAt(p.xy) - p.z) / min(r.direction.z, -1e-4) * 0.8; } if (t > 0.0 && t < h.t && t < 90.0) { vec3 p = r.origin + r.direction * t; float e = 0.02 + 0.004 * t; h.found = true; h.t = t; h.p = p; h.n = normalize(vec3(groundAt(p.xy - vec2(e, 0.0)) - groundAt(p.xy + vec2(e, 0.0)), groundAt(p.xy - vec2(0.0, e)) - groundAt(p.xy + vec2(0.0, e)), 2.0 * e)); h.id = GROUND; } }
}
float lightTo(Ray r) {
    mat3 m = BT();
    if (shut(r, boardAt, m, vec3(1.62, 0.035, 0.98) * BS) || shut(r, boardAt + m * vec3(-0.98, 0.10, -1.4) * BS, m, vec3(0.10, 0.06, 2.5) * BS) || shut(r, boardAt + m * vec3(1.05, 0.10, -1.4) * BS, m, vec3(0.10, 0.06, 2.5) * BS) || shut(r, boardAt + m * vec3(0.0, -0.03, 1.03) * BS, m, vec3(1.72, 0.13, 0.05) * BS) || shut(r, blockAt, yaw(-0.16), blockHalf) || shut(r, vec3(blockAt.x, blockAt.y, blockAt.z - blockHalf.z - 0.27), yaw(-0.10), vec3(0.34, 0.24, 0.27)) || shut(r, boardAt + m * vec3(0.0, -0.050, 0.06) * BS + cardOff, m, vec3(cardHalf.x, 0.004, cardHalf.y) * BS)) return 0.0;
    return 1.0;
}
// ── Far: the sky, the front, the woods, the yellow wall, the steam ──────────
/** The sky, the front, the woods and the yellow wall: a plate for each hour. */
vec3 skyFar(vec3 d) { vec2 at = vec2(atan(d.x, d.y), atan(d.z, length(d.xy))); at = vec2(clamp(at.x, -0.64, 0.64) * 12.5, (clamp(at.y, -0.02, 0.52) - 0.25) * 12.5); vec4 a = plateA(at), b = vec4(0.0); if (hour > 0.0) a = mix(a, plateB(at), hour); return a.rgb * 2.2; }
/** Steam: soft balls that rise and drift, with a hot side and a dark side. And the column of water, behind its drops. */
vec3 plume(Ray r, vec3 c, float far_) {
    vec3 sun = normalize(sunAt);
    for (int i = 0; i < ballsCount; i++) {
        vec4 b = balls[i]; float op = balls2[i].x; if (op < 0.005) continue;
        vec3 w = b.xyz - r.origin; float t = dot(w, r.direction), m = length(w - r.direction * t) / b.w;
        if (m > 1.0 || t < 0.0 || t > far_) continue;
        vec3 p = r.origin + r.direction * (t - b.w * sqrt(1.0 - m * m) * 0.8), n = (p - b.xyz) / b.w; float f = tileFbm(p * 0.75 / b.w * vec3(1.0) + balls2[i].y, 9), a = smoothstep(1.0, 0.25, m + 0.9 * f) * op, l = clamp(0.5 + 0.5 * dot(n, sun) + 0.8 * f, 0.0, 1.0);
        c = mix(c, mix(vec3(0.36, 0.40, 0.47), vec3(1.0, 0.90, 0.74) * 1.35, l) * steamLight, a);
    }
    if (waterHigh > 0.3) {
        float t = (geyser.y - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * t; vec2 q = vec2(p.x - geyser.x, p.z - 0.4);
        if (t > 0.0 && t < far_ && q.y > -0.4 && q.y < waterHigh * 1.2) { float jet = tileFbm(vec3(q.x * 2.2, q.y * 0.8 - time * 3.4, 1.0), 9), fan = 0.14 + 0.085 * q.y, top = waterHigh * (0.80 + 0.5 * jet), a = smoothstep(1.0, 0.3, abs(q.x - 0.03 * q.y) / fan + 1.1 * jet) * smoothstep(top, top - 0.35 * waterHigh, q.y) * 0.95; c = mix(c, mix(vec3(0.62, 0.67, 0.74), vec3(1.5, 1.34, 1.08), clamp(0.5 - q.x / fan * 0.5 + 1.6 * jet, 0.0, 1.0)) * steamLight, a); }
    }
    return c;
}
vec3 light(Ray ray) {
    vec3 toSun = normalize(sunAt + 0.02 * (vec3(random(3), random(4), random(5)) - 0.5));
    Hit hit = Hit(false, 1e4, vec3(0.0), vec3(0.0), 0.0);
    world(ray, hit);
    vec3 c = skyFar(ray.direction);
    if (hit.found) {
        int k = which; vec3 l_ = local, h_ = halfOf;
        if (hit.id == WOOD && k < 4 || hit.id == PAPER) { local /= BS; halfOf /= BS; }
        float wide = footprint(hit.t), open = 1.0, mirror = 0.0; vec3 p = hit.p; Surface s;
        if (hit.id == GROUND) {
            vec4 a = tile(vec3(p.xy * 0.5, 0.0), wide * 0.5), b = tile(vec3(p.xy * 4.0, 1.0), wide * 4.0), f = tile(vec3(p.xy * 18.0, 2.0), wide * 18.0);
            float pud = smoothstep(-0.04, 0.10, a.x + 0.5 * tile(vec3(p.xy * 0.14, 3.0)).x - 0.02), crust = smoothstep(0.10, 0.0, tile(vec3(p.xy * 1.1, 4.0), wide * 1.1).z);
            vec3 white = mix(vec3(0.36, 0.32, 0.25), vec3(0.66, 0.62, 0.53), clamp(0.5 + a.x + 0.6 * b.x, 0.0, 1.0)); float mat_ = smoothstep(-0.02, 0.28, tile(vec3(p.x * 0.20, p.y * 0.42, 6.0)).x + 0.3 * a.x); white = mix(white, mix(vec3(0.42, 0.19, 0.055), vec3(0.58, 0.38, 0.12), clamp(0.5 + b.x * 1.4, 0.0, 1.0)), 0.75 * mat_);
            s = surface(white * (1.0 + 0.35 * f.x) * (1.0 - 0.35 * crust) * (1.0 - 0.55 * pud), mix(0.75, 0.07, pud)); hit.n = normalize(hit.n + (0.25 * vec3(b.y, b.w, 0.0) + 0.2 * vec3(f.y, f.w, 0.0)) * (1.0 - pud) * fine(hit.t, 0.04) + 0.012 * pud * vec3(b.y, b.w, 0.0)); mirror = pud;
            open *= 1.0 - 0.5 * exp(-4.0 * length(max(abs((p - blockAt) * yaw(-0.16)) - blockHalf, 0.0).xy));
        } else if (hit.id == WOOD || hit.id == BENCH) {
            mat3 m = BT(); vec3 q = hit.id == WOOD ? local : p; bool flat_ = hit.id == BENCH || k == 0 || k == 3; vec3 g = flat_ ? q.xyz : q.zxy;
            float plank = k == 0 && hit.id == WOOD ? floor((q.z + 0.98) / 0.392) : float(k) + 7.0, lines = tile(vec3(g.x * 0.55 + plank * 3.1, g.y * 6.0, g.z * 9.0 + plank), wide * 9.0).x, fine_ = tile(vec3(g.x * 2.2 + plank, g.y * 40.0, g.z * 48.0), wide * 48.0).x, worn = tile(q * 0.8 + plank).x, knot = length((vec2(fract(q.x * 0.36 + 0.37 * plank) - 0.5, (fract((q.z + 0.98) / 0.392) - 0.5) * 0.15)) * vec2(1.6, 9.0));
            vec3 col = mix(vec3(0.075, 0.040, 0.020), vec3(0.30, 0.175, 0.090), clamp(0.45 + 1.2 * lines + 0.45 * fine_ + 0.5 * worn + 0.22 * (hash(plank + 2.0) - 0.5), 0.0, 1.0));
            float w2 = wide / (hit.id == WOOD && k < 4 ? BS : 1.0), ring_ = tile(vec3(g.x * 0.42 + plank * 5.3, g.y * 11.0, g.z * 15.0 + 1.2 * worn), w2 * 15.0).x, hair_ = tile(vec3(g.x * 3.0 + plank, g.y * 90.0, g.z * 110.0), w2 * 110.0).x, split_ = tile(vec3(g.x * 0.55 + plank * 2.7, g.z * 7.0, plank), w2 * 7.0).z;
            col *= 1.0 - 0.45 * smoothstep(0.02, 0.0, abs(ring_)) * fine(hit.t, 0.01); col *= 1.0 + 0.9 * hair_; col *= 1.0 - 0.75 * smoothstep(0.018, 0.004, split_) * smoothstep(-0.05, 0.15, worn);
            col *= 1.0 - 0.55 * smoothstep(0.085, 0.03, knot) * step(0.3, hash(plank * 3.3));
            float soak = smoothstep(-0.1, 0.35, tile(vec3(q.x * 2.6, q.z * 0.35, 2.0)).x + 0.25 * worn - 0.25 * q.z), moss = smoothstep(0.12, 0.34, tile(vec3(q.x * 1.6, q.z * 1.6, 8.0)).x - 0.35 * q.z - 0.22);
            col *= 1.0 - 0.50 * soak; if (hit.id == WOOD) { col = mix(col, vec3(0.075, 0.085, 0.035), 0.55 * moss); }
            float silver = smoothstep(0.0, 0.5, worn + 0.6 * lines + 0.1); col = mix(col, vec3(luma(col)) * vec3(1.02, 1.0, 0.96) * 1.15, 0.50 * silver);
            if (hit.id == WOOD) { hit.n = bevelled(hit.n, m, 0.012); if (k == 0) { float gap = abs(fract((q.z + 0.98) / 0.392) - 0.5); float g_ = smoothstep(0.478, 0.494, gap); col *= 1.0 - 0.92 * g_; hit.n = normalize(hit.n + m * vec3(0.0, 0.0, sign(fract((q.z + 0.98) / 0.392) - 0.5) * smoothstep(0.455, 0.48, gap) * (1.0 - g_) * 0.7)); } }
            hit.n = normalize(hit.n + m * vec3(0.0, 0.0, 0.0) + (hit.id == WOOD ? m * vec3(0.25 * fine_, 0.0, 0.55 * lines + 0.4 * fine_) : vec3(0.0, 0.3 * lines, 0.4 * fine_)) * fine(hit.t, 0.02));
            float drops = 0.0;
            s = surface(col * 0.72, mix(0.62, 0.20, soak));
            if (hit.id == WOOD && k == 0) for (int i = 0; i < 4; i++) { vec2 nq = vec2(abs(q.x) - (i % 2 == 0 ? 0.98 : 1.04), fract((q.z + 0.98) / 0.392) - (i < 2 ? 0.26 : 0.74)) * vec2(1.0, 0.392); float nd = length(nq); s.color = mix(s.color, vec3(0.055, 0.045, 0.040), smoothstep(0.0105, 0.0085, nd)); s.color *= 1.0 - 0.5 * smoothstep(0.02, 0.0, abs(nq.x)) * smoothstep(0.0, -0.10, nq.y) * step(-0.16, nq.y) * 0.8; s.metal = max(s.metal, smoothstep(0.0105, 0.0085, nd) * 0.7); }
            hit.n = normalize(hit.n + m * vec3(tile(vec3(q.x * 9.0 + 0.1, q.z * 9.0, 3.0)).y - tile(vec3(q.x * 9.0 - 0.1, q.z * 9.0, 3.0)).y, 0.0, 0.0) * drops * 0.6);
            if (hit.id == WOOD && k == 0 && dot(hit.n, m[1]) < -0.4) {
                float lz = word(0, q.xz - vec2(0.0, 0.66), 0.19), ed = 0.004; vec2 gr = vec2(word(0, q.xz - vec2(-ed, 0.66), 0.19) - word(0, q.xz - vec2(ed, 0.66), 0.19), word(0, q.xz - vec2(0.0, 0.66 - ed), 0.19) - word(0, q.xz - vec2(0.0, 0.66 + ed), 0.19)) / (2.0 * ed);
                float in_ = smoothstep(0.002, -0.002, lz), cut = smoothstep(0.016, 0.0, abs(lz + 0.008));
                hit.n = normalize(hit.n - m * vec3(gr.x, 0.0, gr.y) * cut * 0.9); s.color = mix(s.color, vec3(0.80, 0.72, 0.55) * (1.0 + 0.5 * lines) * (0.55 + 0.45 * smoothstep(-0.25, 0.1, worn + 0.4 * fine_)), in_); s.rough = mix(s.rough, 0.6, in_); s.color *= 1.0 - 0.5 * smoothstep(0.012, 0.0, lz) * (1.0 - in_);
                if (noteOn > 0.01) { float nl = word(int(noteWord), q.xz - vec2(0.27, -0.47), 0.132), ch_ = smoothstep(0.004, -0.004, nl + 0.012 * fine_) * noteOn * clamp(0.85 + 0.8 * hair_, 0.3, 1.0); s.color = mix(s.color, vec3(0.90, 0.88, 0.82), ch_ * 0.95); s.glow += vec3(0.10) * ch_; }
                vec2 cd = abs(q.xz - vec2(0.03, 0.03) - vec2(cardOff.x, cardOff.z) / BS) - cardHalf; open *= 1.0 - 0.55 * smoothstep(0.10, -0.02, max(cd.x, cd.y));
            }
        } else if (hit.id == PAPER) {
            mat3 m = BT(); vec2 q = local.xz; float fib = tile(vec3(q * 30.0, 1.0), wide * 30.0).x, wave = tile(vec3(q * vec2(1.1, 0.8), 5.0)).y;
            hit.n = normalize(hit.n + m * vec3(0.16 * wave + 0.05 * q.x, 0.0, 0.22 * tile(vec3(q * vec2(0.9, 1.3), 8.0)).y - 0.12 * smoothstep(0.0, -cardHalf.y, q.y)) + 0.05 * fib);
            s = surface(vec3(0.80, 0.76, 0.66) * (1.0 + 0.10 * fib + 0.06 * wave), 0.85);
            s.color *= 1.0 - 0.20 * smoothstep(0.03, 0.0, cardHalf.x - abs(q.x)) - 0.12 * smoothstep(0.02, 0.0, cardHalf.y - abs(q.y));
            int cw = k == 0 ? int(cardWord) : int(prevWord), cf = k == 0 ? int(cardFull) : int(prevWord); float gs = k == 0 ? cardGrow : 1.0; q /= gs; float l = cw < 0 ? 1.0 : word(cw, q - vec2((nameSize(cw).x - nameSize(cf).x) * 0.5 * cardSize, -0.005), cardSize), ink = smoothstep(0.0015, -0.0015, l + 0.0016 * fib); s.color = mix(s.color, vec3(0.006, 0.006, 0.008), ink * 0.985); s.rough = mix(s.rough, 1.0, ink);
        } else if (hit.id == GRAPHITE) {
            mat3 m = yaw(-0.16); vec3 q = local; bool face = dot(hit.n, m[1]) < -0.5; vec4 small = tile(p * 11.0, wide * 11.0);
            hit.n = bevelled(hit.n, m, 0.014);
            s = surface(vec3(0.015, 0.017, 0.022) * (1.0 + 0.4 * small.x), 0.34 + 0.10 * small.y);
            if (face) {
                vec2 at = q.xz; float ln = abs(sdRoundBox(at, blockHalf.xz - 0.018, 0.02)); s.color *= 1.0 - 0.7 * smoothstep(0.0035, 0.001, ln);
                for (int i = 0; i < 2; i++) { vec2 c_ = at - vec2((float(i) - 0.5) * blockHalf.x * 0.92, -blockHalf.z * 0.14); float b = sdRoundBox(c_, vec2(blockHalf.x * 0.40, blockHalf.z * 0.44), 0.012), in_ = smoothstep(0.002, -0.002, b); s.color = mix(s.color, vec3(0.020, 0.025, 0.034), in_); s.rough = mix(s.rough, 0.25, in_); s.glow += vec3(0.030, 0.040, 0.055) * in_ * cellGlow; hit.n = normalize(hit.n + m * vec3(c_.x, 0.0, c_.y) * smoothstep(0.008, 0.0, abs(b)) * 5.0); }
                float slot = sdRoundBox(at - vec2(0.0, blockHalf.z * 0.66), vec2(blockHalf.x * 0.60, 0.011), 0.010); s.color *= smoothstep(-0.002, 0.003, slot); s.glow += vec3(1.0, 0.82, 0.50) * (smoothstep(0.002, -0.002, slot) * 3.0 * (0.35 + 2.6 * exp(-sq((at.x - slotAt) / 0.030))) + 0.06 * exp(-max(slot, 0.0) * 34.0)) * slotGlow;
                float l = word(1, at - vec2(0.0, -blockHalf.z * 0.80), 0.026); s.glow += vec3(0.60, 0.65, 0.75) * smoothstep(0.0012, -0.0012, l) * 0.0;
            }
        } else if (hit.id == BRASS) { float a = atan(local.y, local.z), teeth = smoothstep(0.1, -0.1, cos(a * 24.0)); s = surface(mix(vec3(0.78, 0.55, 0.22), vec3(0.40, 0.26, 0.09), teeth * step(0.082, length(local.yz)) * 0.8), 0.30, 1.0); }
        else if (hit.id == COAT) { float n = tile(p * vec3(7.0, 7.0, 2.5), wide * 7.0).x; vec3 C[4] = vec3[4](vec3(0.008, 0.012, 0.020), vec3(0.030, 0.010, 0.008), vec3(0.008, 0.013, 0.009), vec3(0.018, 0.015, 0.012)); s = surface(C[k % 4] * (1.0 + 0.8 * n), 0.7); hit.n = normalize(hit.n + 0.4 * tile(p * vec3(6.0, 6.0, 2.0)).yzw); }
        else if (hit.id == HEAD) s = surface(k == 20 ? vec3(0.030, 0.022, 0.015) : vec3(0.035, 0.022, 0.016), 0.8);
        else s = surface(vec3(0.10, 0.09, 0.08), 0.35, 0.9);
        if (hit.id == COAT || hit.id == HEAD) { s.color *= 0.12; s.rough = 1.0; open *= 0.10; }
        vec3 c0 = around(s, hit, ray, skyHigh * 2.0, skyLow * 0.9, vec3(0.55, 0.50, 0.42) * 0.75) * open * fill;
        float seen_ = dot(hit.n, toSun) > 0.0 ? lightTo(Ray(p + hit.n * 0.012 + toSun * 0.01, toSun)) : 0.0;
        c0 += shade(s, hit, ray, toSun, sunColor) * seen_ + s.glow;
        if (mirror > 0.01) { vec3 d = reflect(ray.direction, hit.n); d.z = abs(d.z); Ray rr = Ray(p + vec3(0.0, 0.0, 0.01), d); Hit h2 = Hit(false, 60.0, vec3(0.0), vec3(0.0), 0.0); plain_ = true; world(rr, h2); vec3 m_ = h2.found && h2.id != GROUND ? vec3(0.05, 0.045, 0.04) : skyFar(d); m_ = plume(rr, m_, 60.0); c0 = mix(c0, m_, mirror * (0.12 + 0.70 * pow(1.0 - max(0.0, dot(-ray.direction, hit.n)), 3.0))); }
        c = mix(c0, skyLow, 1.0 - exp(-max(0.0, hit.t - 6.0) * 0.012));
    }
    c = plume(ray, c, hit.found ? hit.t : 1e4);
    { Surface none = surface(vec3(0.0), 1.0); seen(hit, none); }
    return c;
}
`
export interface BasinState { camera: (t: number) => ShaderCamera; words: readonly string[]; card: (t: number) => [word: number, size: number, full: number]; swing: (t: number) => number; water: (t: number) => number; stand: (t: number) => number; slot: (t: number) => number; hour: (t: number) => number; wheel?: (t: number) => number; off: (t: number) => readonly [number, number, number]; grow: (t: number) => number; prev: (t: number) => number; note: (t: number) => readonly [word: number, a: number]; bead: (t: number) => number }
const DROPS = 900, rnd = seededRandom(5), drops = Array.from({ length: DROPS }, () => [rnd(), rnd(), rnd(), rnd()] as const), PUFFS = 22, AT: readonly [number, number] = [4.6, 17]
export function basin(o: BasinState): Node {
    const plate = (name: string) => picture(image(new URL(`../plates/${name}.png`, import.meta.url).pathname, { width: 1600, height: 675 }), { width: 16, texels: 2880 })
    const puffs = (t: number) => Array.from({ length: PUFFS }, (_, i) => { const life = 7, u = ((i * 0.618 + t / life) % 1 + 1) % 1, h = o.water(t), rise = 1.2 + u * (5 + h * 0.9); return { b: [AT[0] + 0.6 * Math.sin(i * 2.4) * (0.4 + u) + u * u * 3.2, AT[1] + 0.8 + 0.5 * Math.cos(i * 1.7), rise, 0.55 + u * (1.5 + 0.16 * h)], o: Math.min(1, u * 6) * (1 - u) ** 0.8 * (0.35 + 0.5 * Math.min(1, h / 4)), seed: i * 3.7, u } }).sort((a, b) => b.u - a.u)
    return shader({
        name: 'basin', glsl: BASIN_GLSL, camera: o.camera, samples: { film: 16, draft: 4, most: 32 }, mostLight: 8, vignette: 0.24, grain: 0.03, glare: 0.06,
        uniforms: {
            sunAt: (t: number) => mixV([-0.86, -0.34, 0.30], [-0.90, -0.26, 0.22], o.hour(t)), sunColor: (t: number) => mixV([3.3, 2.2, 1.18], [4.4, 2.6, 1.1], o.hour(t)), skyHigh: [0.12, 0.22, 0.40], skyLow: (t: number) => mixV([0.56, 0.56, 0.55], [0.66, 0.56, 0.44], o.hour(t)), fill: 0.50, steamLight: 0.92, hour: o.hour,
            boardAt: [-0.15, 0, 1.74], cardHalf: [1.22, 0.30], cardOff: (t: number) => { const q = o.off(t); return [q[0], q[1] - 0.012 * Math.abs(o.swing(t)), q[2]] as never }, cardGrow: o.grow, prevOn: (t: number) => (o.prev(t) >= 0 ? 1 : 0), prevWord: (t: number) => Math.max(0, o.prev(t)), noteWord: (t: number) => o.note(t)[0], noteOn: (t: number) => o.note(t)[1], slotAt: o.bead, cardTilt: o.swing, cardWord: (t: number) => o.card(t)[0], cardSize: (t: number) => o.card(t)[1], cardFull: (t: number) => o.card(t)[2], blockAt: [-0.56, -0.40, 1.27], blockHalf: [0.25, 0.15, 0.185], slotGlow: o.slot, cellGlow: 0.6, geyser: [...AT], waterHigh: o.water, stand: o.stand, turnHead: 0, wheelTurn: o.wheel ?? 0,
            balls: (t: number) => puffs(t).map((p) => p.b) as never, balls2: (t: number) => puffs(t).map((p) => [p.o, p.seed]) as never,
        },
        textures: { name: letters([...o.words], { font: 'sans', weight: 700 }), plateA: plate('noon-2'), plateB: plate('late-2') },
        points: { drops: { at: (t: number) => drops.map(([a, b, c, d]) => { const h = o.water(t) * (0.55 + 0.6 * b), u = ((a + t * (0.55 + 0.2 * c)) % 1 + 1) % 1, z = 4 * u * (1 - u) * h, out = (u - 0.1) * 0.22 * h; return h < 0.2 ? [0, -500, 0] as const : [AT[0] + Math.cos(d * 6.283) * out * c + 0.04 * h * u, AT[1] + Math.sin(d * 6.283) * out * c, 0.35 + z] as const }), color: '#fff4e0', strength: 1.5, size: drops.map(([, , , d]) => 0.018 + 0.030 * d * d) } },
    })
}
const mixV = (a: readonly number[], b: readonly number[], u: number): never => a.map((v, i) => v + (b[i]! - v) * u) as never
