// The shed around the machine, in GLSL: limewashed brick, oak, frost, and the winter sun through two rows of windows.
// And its air: slats of sun with breath and fibre dust in them, over all of it.
import { group, shader, type Node, type Vec3 } from 'vizmatic/stage'
import type { Moving, Wave } from './hall'

export interface ShellOptions {
    camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number; roll?: number }
    sun: (t: number) => Vec3; exposure: (t: number) => number; samples?: number; haze?: Moving<number>; dust?: (t: number) => number; machine?: boolean; shutter?: number; red?: (t: number) => readonly [number, number]; soft?: boolean; mEnd?: number; waves?: readonly Wave[]
}
export const COMMON = `
const float WIN = 2.8833, HALF = 4.5, ROOF = 4.5, LEN = 346.0;
float seam(float v, float wide, float soft) { return smoothstep(wide + soft, wide - soft, abs(v)); }
float window(float y, float z, float soft) {
    float u = mod(y, WIN) - WIN * 0.5, in_ = smoothstep(soft, -soft, abs(u) - 0.83) * smoothstep(soft, -soft, abs(z - 2.55) - 1.16);
    float bars = max(max(seam(abs(u) - 0.28, 0.024, soft * 0.7), seam(abs(u) - 0.83, 0.03, soft * 0.7)), max(seam(abs(z - 2.53) - 0.31, 0.02, soft * 0.7), seam(abs(z - 2.53) - 0.93, 0.02, soft * 0.7)));
    return in_ * (1.0 - bars * clamp(0.05 / (soft + 0.05), 0.0, 1.0)) * step(-2.0, y) * step(y, LEN + 1.0);
}
// The sun at a place: through the windows, and over the machine.
float sunlit(vec3 p) {
    float t = (-HALF - 0.12 - p.x) / toSun.x;
    if (t <= 0.0) return 0.0;
    vec3 q = p + toSun * t;
    if (q.z > ROOF || q.z < 1.0) return 0.0;
    float lit = window(q.y, q.z, 0.01 + 0.0055 * t);
    // What stands on the left side of the aisle takes a part of it.
    float m = (-1.15 - p.x) / toSun.x;
    if (machine > 0.5 && p.x > -1.15) { float z = p.z + toSun.z * m, y = p.y + toSun.y * m; lit *= mix(1.0, mix(0.16 + 0.5 * smoothstep(0.3, 0.8, valueNoise(vec2(y * 2.2, z * 9.0))), 1.0, smoothstep(0.95, 1.12, z + 0.12 * noise(vec2(y * 3.0, 1.0)))), smoothstep(mEnd + 0.4, mEnd - 1.6, p.y)); }
    return lit;
}`
const WAVE = `
// The fronts of light that run along the rows.
float waveOf(float y) {
    float sum = 0.0;
    for (int i = 0; i < waveCount; i++) {
        vec4 w = wave[i]; float d = (w.y - y) * w.w;
        if (waveP[i] <= 0.0 || d < -1.5) continue;
        float a = time - w.x - w.z * pow(max(0.0, d) / 340.0, 0.8);
        if (a > 0.0) sum += waveP[i] * (0.6 * exp(-a / 0.22) + 0.4 * exp(-a / 0.9));
    }
    return sum;
}
`
export const WOOD = `
        vec3 wood(float along, vec2 across, vec3 tint) {
            float g = noise(vec3(along * 0.8, across * 8.0)), lines = noise(vec3(along * 1.4, across * 46.0 + g * 5.0)), check = smoothstep(0.06, 0.0, abs(noise(vec3(along * 0.7, across * 15.0 + 7.0)))) * smoothstep(0.2, 0.5, valueNoise(vec2(along * 0.6, across.x * 5.0)));
            return tint * (0.76 + 0.24 * g + 0.18 * lines) * (1.0 - 0.5 * check);
        }
`
/** What a mirror in the hall sees. The far wall is at y = 0.9 in its space. */
export const MIRROR = `
        // What a mirror in the hall sees.
        vec3 hallAt(vec3 o, vec3 d, float rough) {
            vec3 k = 1.0 / (abs(d) + 1e-4);
            float tx = d.x > 0.0 ? (4.5 - o.x) * k.x : (4.5 + o.x) * k.x, tz = d.z > 0.0 ? (4.5 - o.z) * k.z : o.z * k.z, ty = d.y > 0.0 ? (0.9 - o.y) * k.y : (o.y + 346.0) * k.y, t = min(tx, min(ty, tz)), soft = 0.03 + rough * 0.5 * t;
            vec3 q = o + d * t, c;
            if (t == tx) {
                float g = window(q.y, q.z, soft);
                c = mix(vec3(0.34, 0.335, 0.325) * (d.x > 0.0 ? 0.55 + 2.6 * sunlit(q - vec3(0.02, 0.0, 0.0)) : 0.8), d.x < 0.0 ? vec3(4.6, 4.5, 4.3) : vec3(1.9, 2.0, 2.1), g);
            } else if (t == tz) {
                if (d.z > 0.0) c = mix(vec3(0.055, 0.045, 0.038), vec3(0.1, 0.066, 0.045), smoothstep(0.25 + soft, 0.25 - soft, abs(mod(q.y, WIN) - 0.3)));
                else c = vec3(0.16, 0.12, 0.09) * (0.5 + 5.0 * sunlit(q + vec3(0.0, 0.0, 0.02)) * step(abs(q.x), 1.2));
            } else c = d.y > 0.0 ? vec3(0.3) : vec3(3.0);
            return mix(c, vec3(0.85, 0.87, 0.9), 1.0 - exp(-t / 70.0));
        }
`
/** Brick under limewash that has cracked, run and fallen off. */
export const BRICK = `
        float joint(vec2 q, out vec2 id) {
            vec2 c = q / vec2(0.235, 0.078);
            float row = floor(c.y); c.x += 0.5 * mod(row, 2.0) + 0.06 * hash(row);
            vec2 f = fract(c); id = floor(c);
            return smoothstep(0.02, 0.2, min(min(f.x, 1.0 - f.x) * 3.0, min(f.y, 1.0 - f.y)));
        }
        vec3 brick(vec3 p, vec3 n, float fine, out vec3 m) {
            bool side = abs(n.x) > 0.5; bool flat_ = abs(n.z) > 0.5;
            vec2 q = side ? p.yz : flat_ ? p.xy : p.xz + vec2(floor(p.y / (WIN * 0.5)) * 1.93, 0.0), id, no;
            float edge = joint(q, id), e = 0.006;
            vec2 slope = fine > 0.01 ? vec2(joint(q + vec2(e, 0.0), no) - edge, joint(q + vec2(0.0, e), no) - edge) : vec2(0.0);
            float big = fbm(q * 0.9 + 3.0, 4), mid = noise(q * 5.0), small = noise(q * 26.0);
            float coat = big + 0.28 * mid + 0.10 * (p.z - 1.6), bare = smoothstep(0.30, 0.38, -coat + 0.06 * small);
            float rim = smoothstep(0.22, 0.30, -coat + 0.06 * small) - bare;
            vec3 red = mix(vec3(0.36, 0.22, 0.17), vec3(0.5, 0.33, 0.25), hash(id)) * (0.85 + 0.25 * small);
            vec3 lime = mix(vec3(0.80, 0.79, 0.765), vec3(0.66, 0.645, 0.61), smoothstep(-0.3, 0.5, noise(q * vec2(0.5, 1.2) + 9.0) + 0.4 * big));
            float run = smoothstep(-0.15, 0.75, noise(vec2(q.x * 1.6 + 0.5 * noise(q * 0.7), p.z * 0.35)) + 0.35 * noise(vec2(q.x * 8.0, p.z * 0.5)) + 0.25 * big) * smoothstep(1.7, 0.4, p.z + 0.25 * mid);
            lime *= (1.0 - 0.3 * run - 0.25 * smoothstep(0.5, 0.0, p.z)) * (0.94 + 0.06 * edge + 0.05 * small) * (1.0 - 0.35 * rim);
            float crack = abs(noise(q * 1.5 + 0.35 * vec2(mid, small * 0.3)));
            lime *= 1.0 - 0.35 * smoothstep(0.014, 0.0, crack) * smoothstep(-0.2, 0.3, noise(q * 0.7 + 4.0));
            vec2 g = slope * mix(0.35, 1.0, bare) * 1.4 + 0.07 * vec2(noise(q * 18.0), noise(q * 18.0 + 5.0));
            m = normalize(n - fine * (side ? vec3(0.0, g) : flat_ ? vec3(g, 0.0) : vec3(g.x, 0.0, g.y)));
            return mix(lime, mix(vec3(0.5, 0.47, 0.42), red, edge), bare);
        }
`
/** The fronts that still give light at a time, for the GLSL. */
const fronts = (w: readonly Wave[]) => {
    const now = (t: number) => { const a = w.filter((x) => t >= x.at - 0.1 && t < x.at + x.long + 4); return a.length ? a : [{ at: 0, from: 0, long: 1, power: 0 }] }
    return { wave: (t: number) => now(t).map((x): [number, number, number, number] => [x.at, x.from, x.long, (x as Wave).sign ?? 1]), waveP: (t: number) => new Float32Array(now(t).map((x) => x.power ?? 1)) }
}
export function shell(o: ShellOptions): Node {
    return shader({
        name: 'shell', samples: o.samples ?? (o.soft ? 28 : 9), camera: o.camera, exposure: o.exposure, glare: 0.05, shutter: o.shutter,
        uniforms: { toSun: (t) => unit(o.sun(t)), machine: o.machine === false ? 0 : 1, mEnd: o.mEnd ?? 999, ...fronts(o.waves ?? []), red: (t) => [...(o.red?.(t) ?? [999, 0])] as [number, number] },
        glsl: `${COMMON}
        ${WAVE}
        void take(inout Hit h, float t, vec3 n, float id, Ray r) { if (t > 1e-3 && t < h.t) { h.found = true; h.t = t; h.n = n; h.id = id; h.p = r.origin + r.direction * t; } }
        // The shed is boxes, so a ray meets it without a search.
        Hit trace(Ray r) {
            vec3 o = r.origin, d = r.direction;
            Hit h = Hit(false, 1e5, vec3(0.0), vec3(0.0), 0.0);
            float sx = sign(d.x), sy = sign(d.y);
            if (d.z < 0.0) {
                take(h, -o.z / d.z, vec3(0.0, 0.0, 1.0), 2.0, r);
                float t = (1.357 - o.z) / d.z; vec3 q = o + d * t; float u = mod(q.y, WIN) - WIN * 0.5;
                if (abs(q.x) > HALF - 0.17 && abs(q.x) < HALF + 0.4 && abs(u) < 1.02) take(h, t, vec3(0.0, 0.0, 1.0), 6.0, r);
            } else {
                float tl = (3.91 - o.z) / d.z; vec3 q = o + d * tl;
                if (abs(abs(q.x) - 1.1) < 0.125) take(h, tl, vec3(0.0, 0.0, -1.0), 7.0, r);
                float tb = (4.17 - o.z) / d.z; q = o + d * tb;
                float vy = mod(q.y, WIN);
                if (vy < 0.115 || vy > WIN - 0.115) take(h, tb, vec3(0.0, 0.0, -1.0), 3.0, r);
                else {
                    float face = sy > 0.0 ? WIN - 0.115 : 0.115, t2 = tb + (face - vy) / d.y;
                    if (o.z + d.z * t2 < ROOF) take(h, t2, vec3(0.0, -sy, 0.0), 3.0, r);
                    take(h, (ROOF - o.z) / d.z, vec3(0.0, 0.0, -1.0), 8.0, r);
                }
            }
            for (int i = 0; i < 2; i++) {
                float x = (i == 0 ? -1.1 : 1.1) - sx * 0.125, t = (x - o.x) / d.x, z = o.z + d.z * t;
                if (z > 3.91 && z < 4.17) take(h, t, vec3(-sx, 0.0, 0.0), 7.0, r);
            }
            float ts = (sx * HALF - o.x) / d.x;
            if (ts > 0.0 && ts < h.t) {
                vec3 q = o + d * ts; float u = mod(q.y, WIN) - WIN * 0.5;
                float tf = (sx * (HALF - 0.17) - o.x) / d.x; vec3 qf = o + d * tf;
                if (abs(qf.z - 1.322) < 0.035 && abs(mod(qf.y, WIN) - WIN * 0.5) < 1.02) take(h, tf, vec3(-sx, 0.0, 0.0), 6.0, r);
                // The reveals splay: the opening is wider in the room.
                if (abs(u) < 0.98 && abs(q.z - 2.55) < 1.22) {
                    float tg = ts + 0.4 / abs(d.x), tu = ts + (sy * 0.9 - u) / d.y, tz = ts + ((d.z > 0.0 ? 1.2 : -1.19) - (q.z - 2.55)) / d.z;
                    if (abs(u) >= 0.9) tu = ts;
                    float m = min(tg, min(tu, tz));
                    if (m == tg) take(h, tg, vec3(-sx, 0.0, 0.0), 5.0, r);
                    else if (m == tu) take(h, tu, normalize(vec3(-sx * 0.35, -sy, 0.0)), 1.0, r);
                    else take(h, tz, vec3(0.0, 0.0, d.z > 0.0 ? -1.0 : 1.0), d.z > 0.0 ? 1.0 : 6.0, r);
                } else take(h, ts, vec3(-sx, 0.0, 0.0), 1.0, r);
            }
            take(h, (LEN + 0.55 - o.y) / d.y, vec3(0.0, -1.0, 0.0), 1.0, r);
            take(h, -o.y / d.y, vec3(0.0, 1.0, 0.0), 9.0, r);
            return h;
        }
        ${BRICK}
        ${WOOD}
        float frostOf(vec2 q) {
            vec2 w = q + 0.1 * vec2(noise(q * 6.0), noise(q * 6.0 + 9.0));
            float fern = ridges(w * 7.0, 4);
            vec2 c = vec2(mod(q.x + 0.28, 0.56) - 0.28, mod(q.y - 2.53 + 0.31, 0.62) - 0.31);
            float edge = max(abs(c.x) / 0.28, abs(c.y) / 0.31);
            return clamp(0.35 * fern + smoothstep(0.35, 1.0, edge + 0.4 * fern - 0.3), 0.0, 1.0);
        }
        // The light of two rows of windows on a place, without the sun.
        vec3 day(vec3 p, vec3 n) {
            float l = clamp(0.5 - 0.5 * n.x, 0.0, 1.0), r = clamp(0.5 + 0.5 * n.x, 0.0, 1.0), near_ = exp(-(HALF + p.x) * 0.22), far_ = exp(-(HALF - p.x) * 0.22), band = 0.55 + 0.45 * smoothstep(0.2, 1.8, p.z) * smoothstep(5.2, 3.2, p.z);
            vec3 c = vec3(1.0, 1.0, 0.99) * (l * near_ * 1.25 + 0.12) * band + vec3(0.84, 0.91, 1.0) * (r * far_ * 1.0 + 0.10) * band;
            // The floor throws the sun up to the beams.
            return c * 0.38 + vec3(0.42, 0.33, 0.25) * 0.14 * clamp(0.4 - 0.6 * n.z, 0.0, 1.0);
        }
        vec3 outside(vec3 p, vec3 d) {
            // Snow light: a white yard, bare trees far out of focus, a low sky.
            float h = p.z + d.z * 30.0;
            float tree = smoothstep(0.1, 0.5, fbm(vec2((p.y + d.y * 22.0) * 0.14, 3.0), 4) + 0.35) * smoothstep(8.0, 1.0, h);
            return mix(mix(vec3(1.0, 1.0, 1.02), vec3(1.0, 1.03, 1.1) * 0.95, smoothstep(0.0, 9.0, h)), vec3(0.62, 0.65, 0.7), 0.55 * tree);
        }
        vec3 light(Ray ray) {
            Hit hit = trace(ray);
            vec3 p = hit.p, n = hit.n, v = -ray.direction, c, m = hit.n, color;
            float wide = footprint(hit.t), fine = 1.0 - smoothstep(0.004, 0.03, wide), rough = 0.92;
            vec3 sunLight = vec3(1.0, 0.95, 0.87) * 11.0;
            if (hit.id > 8.5) return vec3(1.0) * mix(0.5, 2.6, smoothstep(0.75, 0.7, abs(p.x)) * smoothstep(2.5, 2.45, p.z));
            if (hit.id > 4.5 && hit.id < 5.5) {
                float u = mod(p.y, WIN) - WIN * 0.5, soft = max(wide, 0.002), bars = max(max(seam(abs(u) - 0.28, 0.022, soft), smoothstep(0.83 - soft, 0.83 + soft, abs(u))), max(max(seam(abs(p.z - 2.53) - 0.31, 0.018, soft), seam(abs(p.z - 2.53) - 0.93, 0.018, soft)), smoothstep(1.14 - soft, 1.14 + soft, abs(p.z - 2.55))));
                float f = mix(0.5, frostOf(vec2(u, p.z)), fine * 0.9);
                bool sunny = p.x < 0.0;
                float glow_ = sunny ? pow(max(dot(ray.direction, toSun), 0.0), 6.0) : 0.0;
                vec3 ice = sunny ? vec3(1.0, 0.975, 0.93) * (1.75 + 5.0 * glow_) : vec3(0.93, 0.97, 1.02) * 1.2, o = outside(p, ray.direction) * (sunny ? 2.0 : 1.3);
                vec3 glass = mix(o, ice * (0.78 + 0.4 * f), 0.35 + 0.6 * f);
                return min(vec3(2.6), mix(glass, vec3(0.40, 0.39, 0.37) * (sunny ? 0.8 : 0.9), bars));
            }
            // How open a place is to the windows: corners, beams and the machine are in its way.
            float open_ = 1.0;
            if (hit.id < 1.5) { color = brick(p, n, fine, m); open_ = mix(0.4, 1.0, smoothstep(ROOF, ROOF - 0.9, p.z)) * mix(0.28, 1.0, smoothstep(0.1, 1.25, p.z)); if (abs(p.x) > HALF + 0.01) open_ *= 1.25; }
            else if (hit.id < 2.5) {
                float k = floor(p.x / 0.23 + 0.5), off = hash(k) * 3.0, j = floor((p.y + off) / 3.6), f = fract(p.x / 0.23 + 0.5), gap = min(f, 1.0 - f) * 0.23, butt = min(fract((p.y + off) / 3.6), 1.0 - fract((p.y + off) / 3.6)) * 3.6;
                color = wood(p.y + off * 7.0, vec2(p.x, k), mix(vec3(0.36, 0.285, 0.215), vec3(0.47, 0.385, 0.30), hash(vec2(k, j)))) * mix(0.3, 1.0, smoothstep(0.001, 0.008 + wide, min(gap, butt)));
                float worn = smoothstep(0.9, 0.2, abs(p.x)), wear = fbm(p.xy * vec2(1.4, 0.35), 3), fluff = smoothstep(0.25, 0.6, noise(p.xy * vec2(2.4, 0.9)) * 0.5 + wear + 0.5 * smoothstep(0.5, 1.2, abs(p.x)) - 0.1);
                color = mix(color * (0.86 + 0.34 * worn * (0.7 + 0.5 * wear)), vec3(0.66, 0.61, 0.52), 0.5 * fluff);
                rough = 0.6 + 0.25 * fluff;
                m = normalize(n + fine * 0.05 * vec3(noise(p * vec3(40.0, 4.0, 1.0)), noise(p * 30.0), 0.0));
                if (machine > 0.5) open_ = mix(0.9, 0.07, smoothstep(0.7, 1.2, abs(p.x)) * smoothstep(4.5, 4.1, abs(p.x)) * smoothstep(mEnd + 0.5, mEnd - 1.8, p.y));
            }
            else if (hit.id < 3.5) { color = wood(p.x + floor(p.y / WIN + 0.5) * 3.0, p.yz, vec3(0.36, 0.265, 0.19)); m = normalize(n + fine * 0.10 * vec3(0.0, noise(p * vec3(3.0, 40.0, 40.0)), noise(p * vec3(3.0, 40.0, 40.0) + 5.0))); open_ = 0.5 + 0.25 * smoothstep(4.4, 4.17, p.z); }
            else if (hit.id < 6.5) { color = mix(vec3(0.60, 0.585, 0.55), vec3(0.95, 0.96, 0.98), smoothstep(0.5, 0.9, n.z) * smoothstep(-0.2, 0.3, fbm(p * 4.0, 3) + 0.1)); }
            else if (hit.id < 7.5) { color = wood(p.y, p.xz, vec3(0.34, 0.25, 0.18)); m = normalize(n + fine * 0.08 * vec3(noise(p * vec3(40.0, 3.0, 40.0)), 0.0, 0.0)); open_ = 0.8; }
            else { float k = floor(p.y / 0.19), f = fract(p.y / 0.19); color = wood(p.x, vec2(p.y, k), vec3(0.40, 0.34, 0.28) * (0.8 + 0.4 * hash(k))) * mix(0.35, 1.0, smoothstep(0.0, 0.05 + wide * 5.0, min(f, 1.0 - f))); float vy = abs(mod(p.y + WIN * 0.5, WIN) - WIN * 0.5); open_ = 0.2 + 0.32 * smoothstep(0.1, 0.9, vy); }
            float lit = sunlit(p + n * 0.02), facing = max(dot(m, toSun), 0.0);
            c = color * (day(p, m) * open_ + sunLight * 0.36 * lit * facing);
            if (hit.id > 1.5 && hit.id < 2.5) {
                vec3 r = reflect(ray.direction, normalize(m + 0.06 * vec3(random(3) - 0.5, random(4) - 0.5, 0.0)));
                float t = r.x > 0.0 ? (HALF - p.x) / r.x : (HALF + p.x) / -r.x;
                vec3 q = p + r * t;
                float g = q.z < ROOF ? window(q.y, q.z, 0.12 + 0.05 * t) : 0.0;
                c += vec3(0.95, 0.97, 1.0) * g * (r.x < 0.0 ? 2.2 : 1.3) * (0.02 + 0.5 * pow(1.0 - max(dot(n, v), 0.0), 5.0)) * (1.0 - rough) * 0.6 * open_;
            }
            // The red of the cords, on what is near them.
            if (red.y > 0.0) { float on = smoothstep(red.x - 1.0, red.x + 3.0, p.y); c += color * vec3(1.0, 0.07, 0.02) * red.y * on * 0.9 * smoothstep(0.5, 1.3, abs(p.x)) * (smoothstep(1.6, 0.2, p.z) * (hit.id > 1.5 && hit.id < 2.5 ? 1.0 : 0.45)) * (0.85 + 0.15 * sin(time * 31.0 + p.y)); }
            // The front, from the rows: on the floor, the walls and the beams.
            float wv = waveOf(p.y);
            if (wv > 0.0) { vec3 to = vec3(sign(p.x) * clamp(abs(p.x), 1.6, 3.6), p.y, 1.0) - p; float d2 = dot(to, to); c += color * vec3(1.0, 0.86, 0.62) * wv * open_ * 0.25 * (0.25 + max(dot(m, normalize(to + vec3(0.0, 0.0, 1e-3))), 0.0)) / (0.7 + d2 * 0.55); }
            return min(c, vec3(2.6));
        }`,
    })
}
/** The air: slats of sun, haze, and dust that flies. It knows the floor, the walls and the top of the machine. */
export function shafts(o: ShellOptions): Node {
    const haze = o.haze ?? 1
    return shader({
        name: 'shafts', samples: 8, shutter: o.shutter, camera: (t) => ({ ...o.camera(t), aperture: 0 }), exposure: o.exposure, glare: 0, tone: 'film',
        uniforms: { toSun: (t) => unit(o.sun(t)), machine: o.machine === false ? 0 : 1, mEnd: o.mEnd ?? 999, ...fronts(o.waves ?? []), haze: (t) => (typeof haze === 'function' ? haze(t) : haze), stir: (t) => o.dust?.(t) ?? 0 },
        glsl: `${COMMON}
        ${WAVE}
        float thick(vec3 p) { return 0.62 + 0.5 * noise(p * vec3(0.6, 0.4, 0.9) + vec3(0.0, time * 0.05, -time * 0.04)); }
        vec4 light(Ray ray) {
            vec3 d = ray.direction, o = ray.origin;
            float t = 400.0;
            if (d.x > 1e-4) t = min(t, (HALF - o.x) / d.x); else if (d.x < -1e-4) t = min(t, (-HALF - o.x) / d.x);
            if (d.z > 1e-4) t = min(t, (ROOF - o.z) / d.z);
            else if (d.z < -1e-4) {
                float f = -o.z / d.z;
                if (machine > 0.5) {
                    // The top of the machine, or its side in the aisle.
                    float g = (0.92 - o.z) / d.z, e = ((d.x > 0.0 ? 1.15 : -1.15) - o.x) / d.x; vec3 w = o + d * g;
                    float on = smoothstep(mEnd + 0.5, mEnd - 3.5, w.y);
                    if (g > 0.0 && abs(w.x) > 1.15 && abs(w.x) < 4.15) f = mix(f, g, on);
                    else if (e > 0.0 && o.z + d.z * e < 0.92) f = min(f, mix(f, e, smoothstep(mEnd + 0.5, mEnd - 3.5, o.y + d.y * e)));
                }
                t = min(t, f);
            }
            if (d.y > 1e-4) t = min(t, (LEN + 0.5 - o.y) / d.y); else if (d.y < -1e-4) t = min(t, -o.y / d.y);
            t = min(t, 180.0);
            float g = dot(d, toSun), phase = 0.45 + 1.6 * pow(max(g, 0.0), 3.0) + 0.25 * pow(max(-g, 0.0), 2.0);
            vec3 sum = vec3(0.0); float left = 1.0;
            const int N = 12;
            for (int i = 0; i < N; i++) {
                float a = (float(i) + random(1)) / float(N), s = a * a * t, w = 2.0 * a * t / float(N);
                vec3 p = o + d * s;
                float k = haze * 0.010 * (thick(p) + 0.5 * stir), lit = sunlit(p);
                float take = exp(-k * w), wv = waveOf(p.y);
                // The air over the rows takes the light of the beads.
                if (wv > 0.0) { float over = abs(p.x) < 1.15 ? (1.15 - abs(p.x)) : max(0.0, abs(p.x) - 4.0); sum += left * w * wv * 0.03 * vec3(1.0, 0.9, 0.72) * exp(-max(0.0, p.z - 0.9) / 0.42 - over / 0.5) * (0.7 + 0.5 * thick(p)); }
                sum += left * (1.0 - take) * (vec3(0.80, 0.82, 0.84) * 0.26 + vec3(1.0, 0.965, 0.91) * 19.0 * lit * phase);
                left *= take;
            }
            // Motes of fibre that the sun finds.
            for (int k = 0; k < 2; k++) {
                float z = 1.1 + 1.9 * float(k), s = z / max(dot(d, normalize(vec3(0.0, 1.0, 0.0)) * sign(d.y)), 0.2);
                if (s > t) continue;
                vec3 p = o + d * s + vec3(0.05 * time, 0.0, 0.03 * sin(time * 0.6)) + vec3(0.0, 0.0, stir * 0.4);
                vec3 v = voronoi(p.xzy * vec3(7.0, 7.0, 0.8) / (1.0 + 0.4 * float(k)));
                float grain = smoothstep(0.06, 0.015, v.x) * step(0.72 - 0.25 * stir, v.z);
                float lit = sunlit(o + d * s);
                sum += vec3(1.0, 0.97, 0.92) * grain * lit * (0.5 + 1.5 * stir) * phase; left *= 1.0 - 0.5 * grain * lit;
            }
            // White over the picture: as much as there is light in the air.
            float bright = luma(sum), alpha = 1.0 - exp(-bright * 0.95);
            return vec4(sum / max(bright, 1e-4) * 1.15, clamp(alpha, 0.0, 0.94));
        }`,
    })
}
const unit = ([x, y, z]: Vec3): Vec3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l] }
export const layers = (...nodes: Node[]) => group(...nodes)
