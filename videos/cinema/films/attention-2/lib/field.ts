// Small theaters in the snow from the air: each cell of the land has one, in a closed form. A field to the horizon, or the 96 heads of the
// translator, six layers of 16. Each of the 96 has 49 windows: one for each connection, as bright as its weight in the model.
import { cameraPath, clamp, numbers, picture, seededRandom, shader, smoothstep, type Node, type ShaderCamera, type ShaderNode, type Vec3 } from 'vizmatic/stage'
import { inkAt, put } from './paint'
import { plane } from './ink'
import { broken, elephant } from './shadows'
import { FOUND, TURN, UP, WAVE, WEB } from './p5'

const GLSL = /* glsl */ `
vec2 centerOf(vec2 id) { return (id - vec2(countOf.x * 0.5, 0.0) + 0.5) * cellOf; }
vec2 jitter(vec2 id) { return (hash2(id) - 0.5) * vec2(2.0, 2.6) * (1.0 - many); }
float low(vec2 id) { vec2 c = centerOf(id); return 1.5 * sin(c.x * 0.011 + 1.0) * cos(c.y * 0.009) + 0.5 * sin(c.x * 0.037 + c.y * 0.021); }
void box(vec3 o, vec3 d, vec3 inv, vec3 lo, vec3 hi, float id, inout Hit h) {
    vec3 a = (lo - o) * inv, b = (hi - o) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z);
    if (t0 > t1 || t0 < 0.02 || t0 > h.t) return;
    h.found = true; h.t = t0; h.p = o + d * t0; h.n = -sign(d) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz); h.id = id;
}
/** One theater, in its own place. */
void theater(vec3 o, vec3 d, inout Hit h) {
    vec3 inv = 1.0 / d;
    vec3 a = (vec3(-2.6, -1.4, 0.0) - o) * inv, b = (vec3(2.6, 2.2, 3.7) - o) * inv, mn = min(a, b), mx = max(a, b);
    if (max(max(mn.x, mn.y), mn.z) > min(min(mx.x, mx.y), mx.z)) return;
    box(o, d, inv, vec3(-1.8, -0.9, -1.5), vec3(-1.56, 1.7, 2.35), 2.0, h);
    box(o, d, inv, vec3(1.56, -0.9, -1.5), vec3(1.8, 1.7, 2.35), 2.0, h);
    box(o, d, inv, vec3(-1.8, 1.5, -1.5), vec3(1.8, 1.7, 2.35), 2.0, h);
    box(o, d, inv, vec3(-1.8, -0.92, 2.14), vec3(1.8, -0.7, 2.4), 2.0, h);
    box(o, d, inv, vec3(-1.7, -0.95, -1.5), vec3(1.7, -0.4, 0.62), 4.0, h);
    box(o, d, inv, vec3(-1.7, -0.4, -1.5), vec3(1.7, 1.5, 0.5), 2.0, h);
    if (many > 0.5) { box(o, d, inv, vec3(0.86, 0.75, 2.4), vec3(1.22, 1.11, 3.42), 5.0, h); box(o, d, inv, vec3(0.80, 0.69, 3.42), vec3(1.28, 1.17, 3.56), 1.0, h); }
    float t = (0.2 - o.y) * inv.y; vec3 p = o + d * t;
    if (t > 0.0 && t < h.t && abs(p.x) < 1.5 && p.z > 0.78 && p.z < 2.10) h = Hit(true, t, p, vec3(0.0, -1.0, 0.0), 3.0);
    // The gable and the roof with snow.
    vec2 n = normalize(vec2(0.78, 2.15));
    t = (-0.86 - o.y) * inv.y; p = o + d * t;
    if (t > 0.0 && t < h.t && p.z > 2.3 && dot(vec2(abs(p.x) - 2.2, p.z - 2.34), n) < 0.0) h = Hit(true, t, p, vec3(0.0, -1.0, 0.0), 2.0);
    for (int k = 0; k < 2; k++) {
        float s = float(k) * 2.0 - 1.0; vec2 u = vec2(-n.y, n.x), c = vec2(2.2, 2.34);
        vec3 q = vec3(dot(vec2(o.x * s, o.z) - c, u), o.y, dot(vec2(o.x * s, o.z) - c, n)), e = vec3(dot(vec2(d.x * s, d.z), u), d.y, dot(vec2(d.x * s, d.z), n));
        Hit w = Hit(false, h.t, vec3(0.0), vec3(0.0), 0.0);
        box(q, e, 1.0 / e, vec3(-0.06, -1.25, -0.02), vec3(2.436, 2.0, 0.26), 1.0, w);
        // Each side of the roof ends at the ridge.
        if (w.found && (o.x + d.x * w.t) * s < -0.001) w.found = false;
        if (w.found && w.t < h.t) { vec2 m = u * w.n.x + n * w.n.z; h = Hit(true, w.t, o + d * w.t, vec3(m.x * s, w.n.y, m.y), abs(w.n.y) > 0.5 && q.z + e.z * w.t < 0.05 ? 2.0 : 1.0); }
    }
}
vec3 air(vec3 d) { float h = clamp(d.z * 2.2 + 0.05, 0.0, 1.0); return mix(vec3(0.046, 0.088, 0.168), vec3(0.006, 0.016, 0.048), pow(h, 0.5)) + vec3(0.060, 0.034, 0.024) * exp(-abs(d.z) * 11.0) * smoothstep(-0.7, 0.7, d.x + 0.3); }
/** What is on a cloth: a plain pattern of its own for each head. */
float sq1(float x) { return x * x; }
/** The lights of the town, far away: more of them where the town is. */
vec3 townLights(vec2 q) {
    vec3 sum = vec3(0.0);
    for (int k = 0; k < 2; k++) {
        vec2 size = k == 0 ? vec2(0.0050, 0.0026) : vec2(0.0080, 0.0034), g = q / size + float(k) * 17.0, id = floor(g); vec3 h = hash3(vec3(id, float(k) + 3.0));
        float town = exp(-sq1((q.x - 0.30) / 0.20)) + 0.7 * exp(-sq1((q.x + 0.42) / 0.13)) + 0.10, high = 0.004 + 0.016 * town * h.z;
        if (h.x > 0.75 * town || q.y < -0.006 || q.y > high) continue;
        vec2 e = (fract(g) - 0.2 - 0.6 * h.yz) * size; sum += mix(vec3(1.0, 0.55, 0.20), vec3(1.0, 0.80, 0.52), h.y) * 1.5 * exp(-dot(e, e) / (0.00055 * 0.00055)) * (0.6 + 0.4 * h.z);
    }
    return sum;
}
float shape(vec2 q, float r) {
    float k = floor(r * 6.0), a = fract(r * 91.7), x = q.x - 0.5 * (a - 0.5);
    if (k < 1.0) return min(sdSegment(vec2(x, q.y), vec2(0.0, -0.30), vec2(0.0, 0.0)) - 0.05, length(vec2(x, q.y - 0.18)) - 0.24);
    if (k < 2.0) return min(min(length(vec2(x, q.y) / vec2(0.42, 0.22)) - 1.0, length(vec2(x - 0.42, q.y - 0.14)) - 0.16), min(sdSegment(vec2(x, q.y), vec2(-0.25, -0.1), vec2(-0.25, -0.34)), sdSegment(vec2(x, q.y), vec2(0.22, -0.1), vec2(0.22, -0.34))) - 0.06);
    if (k < 3.0) return abs(length(vec2(x, q.y)) - 0.24) - 0.06;
    if (k < 4.0) return min(sdSegment(vec2(x, q.y), vec2(-0.4, -0.3), vec2(0.0, 0.3)), sdSegment(vec2(x, q.y), vec2(0.4, -0.3), vec2(0.0, 0.3))) - 0.06;
    if (k < 5.0) return max(abs(fract(x * 2.2) - 0.5) - 0.2, abs(q.y) - 0.1 - 0.25 * hash(floor(x * 2.2) + r * 50.0)) * 0.5;
    return min(sdSegment(vec2(x, q.y), vec2(-0.5, -0.2), vec2(0.0, 0.2)), sdSegment(vec2(x, q.y), vec2(0.0, 0.2), vec2(0.5, -0.2))) - 0.07;
}
vec3 light(Ray ray) {
    vec3 far_ = air(ray.direction), c = far_ + stars(ray.direction, 0.22), o = ray.origin, d = ray.direction;
    Hit hit = Hit(false, 1e5, vec3(0.0), vec3(0.0), 0.0);
    vec2 own = vec2(-1.0);
    if (d.z < -0.004 || o.z < 6.0) {
        // From the height of the roofs down to the land, cell by cell.
        float ta = (6.0 - o.z) / d.z, tb = (-2.4 - o.z) / d.z, t0 = max(min(ta, tb), 0.0), t1 = max(ta, tb);
        vec2 at = (o + d * t0).xy / cellOf + vec2(countOf.x * 0.5, 0.0), id = floor(at), step_ = sign(d.xy), delta = abs(cellOf / d.xy), side = (step_ * (id - at) + step_ * 0.5 + 0.5) * delta;
        float t = t0;
        for (int i = 0; i < 40; i++) {
            if (all(greaterThanEqual(id, vec2(0.0))) && all(lessThan(id, countOf))) {
                vec2 ce = centerOf(id) + jitter(id);
                vec3 q = vec3(ce, low(id));
                Hit h = Hit(false, 1e5, vec3(0.0), vec3(0.0), 0.0);
                theater(o - q, d, h);
                float g = (low(id) - o.z) / d.z;
                vec2 gp = o.xy + d.xy * g;
                if (all(lessThanEqual(abs(gp - centerOf(id)), cellOf * 0.5 + 0.02)) && g > 0.0 && g < h.t) h = Hit(true, g, vec3(0.0), vec3(0.0, 0.0, 1.0), 1.5);
                if (h.found && h.t < hit.t) { hit = h; hit.p = o + d * h.t; own = id; break; }
            }
            float next = t0 + min(side.x, side.y);
            if (next > t1) break;
            if (side.x < side.y) { side.x += delta.x; id.x += step_.x; } else { side.y += delta.y; id.y += step_.y; }
        }
        if (!hit.found && d.z < -0.004) { float g = (-0.6 - o.z) / d.z; hit = Hit(true, g, o + d * g, vec3(0.0, 0.0, 1.0), 1.5); own = vec2(-1.0); }
    }
    if (!hit.found) {
        float a = atan(d.x, d.y), z = d.z;
        float k1 = 0.004 + 0.052 * ridges(vec2(a * 2.6 + 4.0, 0.3), 6) * smoothstep(-0.9, 0.4, a + 0.35), k2 = -0.002 + 0.024 * ridges(vec2(a * 3.7, 5.0), 4) + 0.0035 * abs(tile(vec3(a * 190.0, 0.0, 0.0)).w);
        if (z < k1) { float rock = tile(vec3(a * 26.0 + z * 14.0, z * 60.0, 1.0)).x; c = mix(far_, mix(vec3(0.020, 0.036, 0.070), vec3(0.080, 0.118, 0.185), smoothstep(-0.25, 0.25, rock + 0.2 * sin(a * 40.0 + z * 90.0))), 0.55); }
        if (z < k2) c = mix(vec3(0.010, 0.018, 0.036), vec3(0.060, 0.096, 0.160), smoothstep(k2, k2 - 0.026, z));
        c = mix(c, vec3(0.085, 0.118, 0.175), exp(-max(z + 0.004, 0.0) * 95.0) * 0.9);
        if (many > 0.5) c += townLights(vec2(a, z));
        return c;
    }
    float wide = footprint(hit.t), r = hash(own + 0.5), inAll = own.x >= 0.0 ? 1.0 : 0.0, glow = inAll * (0.75 + 0.5 * r);
    vec3 p = hit.p, warm = mix(vec3(1.0, 0.66, 0.30), vec3(1.0, 0.80, 0.50), r);
    vec3 q = p - vec3(centerOf(own) + jitter(own), low(own));
    glow *= 1.0 + 1.6 * exp(-abs(p.y - wave) / (many > 0.5 ? 9.0 : 46.0));
    bool ours = many > 0.5 && own.x == 4.0 && own.y == 1.0;
    // All 4,704 are cut, one after the other: pane by pane in the first house, then house by house from the second row on, and pane by pane in ours, the last one.
    float seq = mod(own.y + 5.0, 6.0) * 16.0 + own.x; seq = ours ? 95.0 : seq > 4.5 ? seq - 1.0 : seq;
    float band = many > 0.5 && inAll > 0.5 ? step(abs(seq - cutHouse), 0.4) : 0.0, back_ = many > 0.5 && inAll > 0.5 && cutHouse > 0.0 ? smoothstep(4.5, 0.5, cutHouse - seq) * step(0.5, cutHouse - seq) : 0.0;
    if (many > 0.5) glow *= (ours ? 1.0 : 1.0 - 0.75 * cuts.z) * (1.0 - 0.96 * band) * (1.0 - 0.55 * back_);
    if (hit.id > 2.5 && hit.id < 3.5 && many > 0.5) {
        // 7 by 7 windows: a row for each token that takes, a column for each token that it takes from.
        vec2 g = vec2(q.x + 1.36, 2.07 - q.z) / vec2(2.72, 1.26) * 7.0, id = floor(g), f = fract(g);
        bool in_ = all(greaterThanEqual(id, vec2(0.0))) && all(lessThan(id, vec2(7.0)));
        float w = in_ ? texelFetch(weightsOf, ivec2(own * 7.0 + id), 0).r : 0.0, in49 = id.y * 7.0 + id.x, index = seq * 49.0 + (ours ? (in49 > 29.5 ? in49 - 1.0 : in49 > 28.5 ? 48.0 : in49) : in49), near_ = cuts.x - index;
        float shut = max(cuts.x > -0.5 ? smoothstep(-0.05, 0.0, near_) * (1.0 - smoothstep(0.95, 1.0, near_)) : 0.0, step(abs(seq - cutHouse), 0.4)), pane = in_ ? mix(0.66, smoothstep(0.05, 0.13, min(f.x, 1.0 - f.x)) * smoothstep(0.05, 0.13, min(f.y, 1.0 - f.y)), fine(hit.t, 0.16)) : 0.0;
        bool one = ours && id == vec2(1.0, 4.0);
        float level = mix(ours ? 1.0 : 0.45, 1.0, full) * (ours && !one ? 1.0 - 0.93 * cuts.z : 1.0);
        c = warm * (0.03 + pane * (0.10 + 2.9 * pow(w, 0.6)) * level * (1.0 - 0.97 * shut)) * glow * (1.5 + 1.6 * smoothstep(15.0, 60.0, hit.t));
        c += pane * shut * vec3(0.20, 0.42, 1.0) * (band > 0.5 ? 0.8 : 1.3);
        if (one && cuts.z > 0.0) c = mix(c, pane * vec3(7.5, 5.0, 2.0) * (1.0 + 0.25 * sin(time * 9.0)), cuts.z * (1.0 - 0.5 * turned));
        if (ours && turned > 0.0) { vec4 a = answer(vec2(q.x, q.z - 1.44)); float dark_ = a.a * (1.0 - smoothstep(0.20, 0.70, luma(a.rgb / max(a.a, 0.02)))); c = mix(c, warm * 2.2 * (1.0 - 0.95 * dark_), turned); }
    } else if (hit.id > 2.5 && hit.id < 3.5) {
        float f = smoothstep(0.02, -0.02, shape(vec2(q.x, q.z - 1.42), fract(r * 37.3)) ) * fine(hit.t, 0.14);
        c = warm * (2.4 + 2.2 * smoothstep(60.0, 500.0, hit.t)) * glow * (0.7 + 0.5 * exp(-dot(vec2(q.x, q.z - 1.4), vec2(q.x, q.z - 1.4)))) * (1.0 - 0.88 * f);
    } else {
        vec4 mid = tile(p * 0.9, wide * 0.9), small = tile(p * 5.0, wide * 5.0), bigN = tile(p * 0.22, wide * 0.22);
        if (hit.id < 1.8) hit.n = normalize(hit.n + (0.20 * vec3(mid.y, mid.w, 0.0) + 0.16 * vec3(small.y, small.w, 0.0)) * fine(hit.t, 0.12) + 0.28 * vec3(bigN.y, bigN.w, 0.0));
        float board = hit.id > 1.8 && hit.id < 2.5 ? smoothstep(0.02, 0.05, abs(fract(q.x * 3.2 + q.y * 3.2) - 0.5)) * 0.5 + 0.5 : 1.0;
        Surface s = surface(hit.id < 1.8 ? vec3(0.80, 0.86, 0.94) * (1.0 + 0.25 * tile(p * 0.15).x) : hit.id < 2.5 ? vec3(0.15, 0.10, 0.065) * board : vec3(0.03), hit.id < 3.5 || hit.id > 4.5 ? 0.8 : 0.4);
        if (hit.id > 4.5) s.color = vec3(0.16, 0.075, 0.05) * (0.7 + 0.5 * fine(hit.t, 0.1) * smoothstep(0.1, 0.2, abs(fract(q.z * 6.0) - 0.5)));
        vec2 g = abs(q.xy - vec2(0.0, 0.4)) - vec2(1.8, 1.3);
        float open = hit.id > 1.4 && hit.id < 1.8 && inAll > 0.5 ? 1.0 - 0.55 * exp(-max(max(g.x, g.y), 0.0) * 1.3) : 1.0;
        s.glow = vec3(0.10, 0.26, 0.62) * band * (hit.id < 1.8 ? 0.35 : 0.08);
        c = s.glow + around(s, hit, ray, vec3(0.022, 0.042, 0.088), vec3(0.034, 0.050, 0.082), vec3(0.012, 0.02, 0.04)) * open * (1.0 - 0.55 * many);
        vec3 toMoon = normalize(vec3(-0.55, 0.35, 0.50));
        float sh = 1.0;
        if (hit.t < 340.0 && inAll > 0.5) { Hit w = Hit(false, 9.0, vec3(0.0), vec3(0.0), 0.0); theater(q + hit.n * 0.03, normalize(toMoon + 0.06 * (vec3(random(3), random(4), random(5)) - 0.5)), w); if (w.found) sh = 0.0; }
        c += shade(s, hit, ray, toMoon, vec3(0.055, 0.10, 0.21) * (1.0 - 0.5 * many)) * sh;
        if (inAll > 0.5) { vec2 e = q.xy - vec2(0.0, -1.5); float pool = exp(-dot(e / vec2(1.9, 1.5), e / vec2(1.9, 1.5))) * smoothstep(0.8, -0.6, q.y); c += s.color * warm * glow * pool * (hit.id < 1.8 ? 1.0 : 0.6) * (0.35 + 0.65 * max(0.0, dot(hit.n, normalize(vec3(-q.x * 0.2, 1.0, 0.9))))); }
    }
    // Beyond the theaters there are dark fields, with hedges.
    if (many > 0.5 && inAll < 0.5 && hit.id < 1.8) { float far2 = smoothstep(6.0, 60.0, max(p.y - countOf.y * cellOf.y, abs(p.x) - countOf.x * cellOf.x * 0.5)), hedge = smoothstep(0.10, 0.02, abs(fract(p.y * 0.017 + 0.12 * tile(vec3(p.xy * 0.006, 2.0)).x) - 0.5)) * smoothstep(0.35, 0.65, 0.5 + tile(vec3(p.xy * 0.02, 7.0)).x); c *= mix(1.0, 0.62, far2) * (1.0 - 0.75 * hedge * far2 * step(0.0, p.y - countOf.y * cellOf.y)); }
    // A shaft of light over the one that counts.
    if (many > 0.5 && cuts.z > 0.0) { vec2 ce = centerOf(vec2(4.0, 1.0)), dxy = d.xy; float s_ = dot(ce - o.xy, dxy) / dot(dxy, dxy), side = abs((o.xy + dxy * s_ - ce).x), z = o.z + d.z * s_; if (s_ > 18.0 && s_ < hit.t + 3.0) c += vec3(1.0, 0.66, 0.28) * cuts.z * exp(-side * side / 1.1) * smoothstep(1.0, 3.0, z) * exp(-max(z - 3.0, 0.0) * 0.07) * 1.3; }
    // Far rows end in mist.
    float haze = 1.0 - exp(-hit.t * 0.0010), mist = smoothstep(560.0, 1150.0, hit.t);
    if (inAll > 0.5) c += warm * glow * 0.13 * smoothstep(200.0, 800.0, hit.t);
    c = mix(c, vec3(0.085, 0.112, 0.160), haze * 0.55);
    c = mix(c, vec3(0.085, 0.118, 0.175) + vec3(0.050, 0.030, 0.012) * inAll, mist * 0.93);
    for (int k = 0; k < 7; k++) {
        float y = 6.0 + 5.0 * float(k) * float(k + 1) * 0.5;
        vec3 w = o + d * y;
        if (y > hit.t) break;
        vec3 u = normalize(cross(vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, -0.4)));
        vec2 f = vec2(dot(w, u), dot(w, vec3(0.0, 0.37, 0.93))) + vec2(float(k) * 4.1, time * 1.2);
        float cell = 0.6 + 0.10 * y;
        vec3 h = hash3(vec3(floor(f / cell), float(k)));
        if (h.x > 0.35) continue;
        float e = length((floor(f / cell) + 0.2 + 0.6 * h.yz) * cell - f), rr = 0.006 + 0.0035 * y * h.y, ww = footprint(y);
        c += smoothstep(rr + ww, rr - ww, e) * vec3(0.16, 0.20, 0.28);
    }
    return c;
}
`
export interface FieldOptions { many?: boolean; wave?: (t: number) => number; weights?: Float32Array; rows?: number }
/** The camera over the field, and where a wave of light is (y of the land). */
export function field(camera: (t: number) => ShaderCamera, { many = false, wave = () => -999, weights = new Float32Array(112 * 42), rows = 126 }: FieldOptions = {}): ShaderNode {
    return shader({
        name: many ? 'heads' : 'field', glsl: GLSL, camera, samples: { film: 24, draft: 6, most: 48 }, mostLight: 8, vignette: 0.22, grain: 0.03, glare: 0.10,
        uniforms: { wave, many: many ? 1 : 0, cellOf: many ? [6.6, 9.5] : [7.4, 9.2], countOf: many ? [16, rows] : [128, rows], cuts: (t: number) => cuts(t), cutHouse: (t: number) => house(t), full: (t: number) => smoothstep(clamp((t - WEB) / 0.8)), turned: (t: number) => smoothstep(clamp((t - TURN - 0.15) / 0.5)) },
        ...(many ? { points: { smoke: { at: (t: number) => smoke(t), color: Float32Array.from(SMOKE.flatMap(([, , , k]) => { const v = 0.045 * (1 - k) ** 1.2; return [v * 0.95, v * 1.05, v * 1.3] })), size: SMOKE.map(([, , , k]) => 0.10 + 0.55 * k) } } } : {}),
        textures: { weightsOf: numbers(weights, { size: [112, 42], smooth: false }), answer: (t: number) => picture(plane(answer(t), 300, 170), { width: 3, texels: 1600 }) },
    })
}
/** What the translator writes while one connection after the other is cut: the elephant has its trunk, and at one cut it gets a tree. */
const answer = (t: number): Node[] => { const u = clamp((t - TURN - 0.7) / 1.3); return [put(elephant(inkAt(1, '#efe8d8', '#141720'), u > 0 ? broken(u) : { trunk: 1 }), -34, 55, 0.30)] }
/** The wave over the 4,704: which pane is cut now (in the first house, and in ours, the last one), and the one that counts, which is the last
 * one of ours. Between them one house at a time, 94 of them. */
const FIRSTHOUSE = 0.65, OURSAT = FOUND - 1.02, EACHHOUSE = (OURSAT - WAVE - FIRSTHOUSE) / 94, OURSDONE = FOUND - 0.64
function cuts(t: number): [number, number, number] { return [t >= WAVE && t < WAVE + FIRSTHOUSE ? 49 * (t - WAVE) / FIRSTHOUSE : t >= OURSAT && t < OURSDONE ? 95 * 49 + Math.min(48.99, 49 * (t - OURSAT) / (OURSDONE - OURSAT)) : -1, 1, smoothstep(clamp((t - FOUND) / 0.18))] }
function house(t: number): number { return t >= WAVE + FIRSTHOUSE && t < OURSAT ? 1 + Math.floor((t - WAVE - FIRSTHOUSE) / EACHHOUSE) : -9 }
/** How many are cut so far, and how much of the counter is there. */
export function counted(t: number): { n: number; a: number } {
    const n = t < WAVE ? 0 : t < WAVE + FIRSTHOUSE ? Math.floor(49 * (t - WAVE) / FIRSTHOUSE) + 1 : t < OURSAT ? 49 * (house(t) + 1) : Math.min(4704, 95 * 49 + Math.floor(49 * (t - OURSAT) / (OURSDONE - OURSAT)) + 1)
    return { n, a: clamp((t - WAVE) / 0.2) * clamp((FOUND + 2.2 - t) / 0.3) }
}
export const manyWave = (t: number): number => (t < WEB - 0.2 || t > WEB + 2.2 ? -999 : -8 + (t - WEB) * 40)
/** Smoke of the chimneys: some puffs for each, that go up and to the side. */
const PUFFS = 14, rand = seededRandom(41)
const SMOKE = Array.from({ length: 96 * PUFFS }, (_, i) => { const h = Math.floor(i / PUFFS), k = (i % PUFFS) / PUFFS; return [(h % 16 - 7.5) * 6.6 + 1.04, (Math.floor(h / 16) + 0.5) * 9.5 + 0.93, rand(), k, rand(), rand()] as const })
/** The height of the land under a house, as the shader has it. */
const land = (x: number, y: number): number => 1.5 * Math.sin(x * 0.011 + 1) * Math.cos(y * 0.009) + 0.5 * Math.sin(x * 0.037 + y * 0.021)
/** A house of a row before it hides it from the camera. */
function hidden(p: Vec3, eye: Vec3): boolean {
    for (let r = 0; r < 6; r++) {
        const front = (r + 0.5) * 9.5 - 0.9, u = (front - eye[1]) / (p[1] - eye[1])
        if (u <= 0 || u >= 1) continue
        const col = Math.max(0, Math.min(15, Math.round((eye[0] + (p[0] - eye[0]) * u) / 6.6 + 7.5))), hx = (col - 7.5) * 6.6, x = Math.abs(eye[0] + (p[0] - eye[0]) * u - hx), z = eye[2] + (p[2] - eye[2]) * u - land(hx, (r + 0.5) * 9.5)
        if (x < 2.75 && z < 2.75 + Math.max(0, 2.2 - x) * 0.363 + 0.18) return true
    }
    return false
}
function smoke(t: number): Vec3[] { const eye = manyCamera(t).eye as Vec3; return SMOKE.map(([x, y, a, k, b, c]): Vec3 => { const up = 3.0 * k + 0.2, sway = 0.35 * k * Math.sin(t * 0.9 - 4 * k + x) + 0.9 * k * k, p: Vec3 = [x + sway + 0.35 * k * (b - 0.5), y + 0.35 * k * (c - 0.5), land(x - 1.04, y - 0.93) + 3.4 + up + 0.10 * Math.sin(t * 2 + a * 6)]; return hidden(p, eye) ? [0, -600, 0] : p }) }
/** From our theater up, low over the roofs, until the 96 fill the frame. Down to the first house, along the houses with the wave, and to the one. */
const OURS = -23.1, FIRST = -49.5, PATH = cameraPath([
    [UP + 0.5, { eye: [OURS, 7.4, 2.6], target: [OURS, 18, 2.4], lens: 1420 }], [UP + 1.0, { eye: [OURS + 0.2, 6.6, 4.0], target: [OURS + 0.3, 18, 2.7], lens: 1420 }], [UP + 1.75, { eye: [OURS + 4, 0.5, 7.0], target: [OURS + 8, 22, 2.0], lens: 1300 }],
    [WEB - 0.25, { eye: [-7, -11.5, 9.6], target: [-3, 26, 0.6], lens: 1180 }], [WEB + 0.75, { eye: [-3, -12.5, 8.8], target: [-2, 28, 1.0], lens: 1160 }], [WEB + 1.75, { eye: [-13, -9.5, 6.4], target: [-13, 24, 1.6], lens: 1200 }],
    // Down into the lane between the rows: pane by pane in the house there, along the next houses, and to ours.
    [WAVE - 0.75, { eye: [-38, -0.5, 7.4], target: [-43.5, 16, 2.2], lens: 1300 }], [WAVE - 0.05, { eye: [FIRST + 1.3, 7.35, 3.1], target: [FIRST + 0.5, 16, 2.3], lens: 1400 }], [WAVE + FIRSTHOUSE - 0.12, { eye: [FIRST + 1.5, 7.3, 3.0], target: [FIRST + 0.8, 16, 2.3], lens: 1380 }],
    [WAVE + FIRSTHOUSE + 0.48, { eye: [-17, -9.5, 9.6], target: [-12, 24, 0.6], lens: 1180 }], [OURSAT - 0.42, { eye: [-12, -9.5, 8.8], target: [-13, 22, 0.9], lens: 1200 }], [OURSAT - 0.16, { eye: [-19.0, -0.5, 6.8], target: [-20.5, 17, 1.7], lens: 1290 }], [OURSAT + 0.06, { eye: [OURS + 0.6, 7.15, 3.0], target: [OURS + 0.2, 16, 2.5], lens: 1370 }],
    [FOUND + 0.7, { eye: [OURS + 0.1, 7.3, 2.9], target: [OURS, 18, 3.0], lens: 1420 }], [FOUND + 4.5, { eye: [OURS - 0.4, 8.0, 2.6], target: [OURS, 18, 3.2], lens: 1420 }],
], { hand: 0 })
export const manyCamera = (t: number): ShaderCamera => ({ ...PATH(t), aperture: 0 })
