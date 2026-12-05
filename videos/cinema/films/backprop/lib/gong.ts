// Gongs of bronze, near: a word beaten into each, a hammer on a rope, and the light of the hall on them.
// The places are those of the hall, with the far wall at y = 0: the hall goes to -y, the windows are at x = -4.5 and 4.5.
import { letters, shader, type Vec3 } from 'vizmatic/stage'
import type { Moving } from './hall'
import { read } from './hall'
import { BRICK, MIRROR, WOOD } from './shell'

export interface Gong { word: string; at: Vec3; r: number }
/** A blow. After it, the hammer falls back, or `stays` up at the bronze: that gong was right. */
export interface Hit { i: number; t: number; power?: number; stays?: boolean; from?: number }
export interface GongOptions {
    gongs: Gong[]; hits: Hit[]
    camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number; roll?: number }
    sun?: Moving<Vec3>; exposure?: Moving<number>; name?: string
    /** The swing before the first blow. */
    sway?: number; samples?: number; shutter?: number
    /** Gongs with no word, far out of focus: x, y, z and the radius. */
    behind?: readonly (readonly [number, number, number, number])[]; hammers?: boolean; shafts?: number; wallAt?: [number, number]; full?: number
    /** A layer in the hall: only the gongs, their hammers and their shadows on the far wall. The camera is in places of the hall, whose far wall is at `depth`. */
    layer?: { depth: number }
    /** Iron brackets hold the arms of the hammers to the wall. */
    brackets?: boolean
    /** Where the hammers rest: 0 is at the bronze, 1 is laid back. */
    rest?: number
    /** Places that fall into shade at a time: the sun no longer reaches them. */
    shade?: readonly { at: Vec3; r: number; from: number }[]
}
const W = 2.5
/** How far a gong has swung, in radians. More than 0 is to the eye. */
export function swingOf(hits: readonly Hit[], i: number, t: number, sway = 0): number {
    let a = sway * Math.sin(W * t - 0.35 + i)
    for (const h of hits) if (h.i === i && t > h.t) { const s = t - h.t; a -= 0.17 * (h.power ?? 1) * Math.exp(-0.32 * s) * Math.sin(W * 1.15 * s) }
    return a
}
export const trembleOf = (hits: readonly Hit[], i: number, t: number) => hits.reduce((a, h) => a + (h.i === i && t > h.t ? Math.exp(-(t - h.t) * 2.2) * (h.power ?? 1) : 0), 0)
/** How far the hammer is from the bronze: 0 is the blow. */
function hammerOf(hits: readonly Hit[], i: number, t: number, rest = 0.5): number {
    let best = rest, calm = rest
    for (const h of hits) if (h.i === i) {
        const s = t - h.t
        if (s > 0 && t < (h.from ?? 1e9)) calm = h.stays ? 0.1 : rest
        if (s > -1.1 && s <= 0) best = s > -0.34 ? Math.pow(-s / 0.34, 0.55) : calm + (1 - calm) * Math.min(1, (s + 1.1) / 0.7)
        else if (s > 0 && s < 6) best = Math.abs((h.stays ? 0.1 : rest) * (1 - Math.exp(-s * (h.stays ? 5 : 1.1)) * Math.cos(s * 3.1)))
    }
    return best > 0 && best < 1.2 ? best : Math.max(0, Math.min(1.2, best))
}
/** A gong that swings to the eye takes the felt with it. */
const pushed = (a: number) => (a <= 0 ? 0 : Math.asin(Math.min(1, (1.88 * Math.sin(a) + 0.03) / 1.16)) / 0.95)
export function gongs(o: GongOptions) {
    const n = o.gongs.length, word = (i: number) => `w${i}`
    const back = o.behind ?? []
    return shader({
        name: o.name ?? 'gong', shutter: o.shutter ?? 1 / 60, samples: o.samples ?? 16, exposure: o.exposure ?? 0.92, vignette: 0.34, grain: 0.04, glare: 0.04,
        camera: (t) => { const c = o.camera(t), d = o.layer?.depth ?? 0, low = (v: Vec3): Vec3 => [v[0], v[1] - d, v[2]]; return { aperture: 0.012, ...c, eye: low(c.eye), target: low(c.target), focus: typeof c.focus === 'number' || !c.focus ? c.focus : low(c.focus) } },
        uniforms: {
            toSun: (t) => { const s = read(o.sun ?? ([-0.86, -0.46, 0.2] as Vec3), t), l = Math.hypot(...s); return [s[0] / l, s[1] / l, s[2] / l] },
            gongAt: o.gongs.map((g) => [...g.at, g.r] as [number, number, number, number]),
            move: (t) => new Float32Array(o.gongs.flatMap((_, i) => { const a = swingOf(o.hits, i, t, o.sway ?? 0); return [a, trembleOf(o.hits, i, t), Math.max(pushed(a), hammerOf(o.hits, i, t, o.rest))] })), ropeTop: new Float32Array(o.gongs.map((g) => Math.max(2.0, (4.3 - g.at[2]) / g.r))),
            gongSize: new Float32Array(o.gongs.map((g) => (g.word.length > 5 ? 0.5 : g.word.length > 4 ? 0.62 : g.word.length > 3 ? 0.85 : 1))), hammers: o.hammers === false ? 0 : 1, shafts: o.shafts ?? 1, full: o.full ?? 0, wallAt: o.wallAt ?? [0, 0], backAt: back.length ? back.map((b) => [...b] as [number, number, number, number]) : [[0, 99, 0, 0.1]],
            shadeAt: (t) => new Float32Array((o.shade ?? [{ at: [0, 99, 0] as Vec3, r: 0, from: 0 }]).flatMap((x) => [...x.at, x.r * Math.min(1, Math.max(0, (t - x.from) / 0.5))])),
        },
        textures: Object.fromEntries(o.gongs.map((g, i) => [word(i), letters(g.word, { font: 'sans', weight: 700, size: g.word.length > 5 ? 0.27 : g.word.length > 4 ? 0.34 : g.word.length > 3 ? 0.42 : 0.5, tracking: g.word.length > 4 ? 0.06 : 0.02 })])),
        glsl: `
        const float WIN = 2.8833;
        float wordOf(int i, vec2 p) { ${Array.from({ length: n }, (_, i) => `if (i == ${i}) return ${word(i)}(p);`).join(' ')} return 1.0; }
        float seam(float v, float at, float wide, float soft) { return smoothstep(wide + soft, wide - soft, abs(v - at)); }
        // How much of a place of a side wall is glass: the windows and their bars.
        float window(float y, float z, float soft) {
            float u = mod(y, WIN) - WIN * 0.5, in_ = smoothstep(soft, -soft, abs(u) - 0.86) * smoothstep(soft, -soft, abs(z - 2.55) - 1.18);
            float bars = max(max(seam(abs(u), 0.28, 0.025, soft * 0.7), seam(abs(u), 0.86, 0.04, soft * 0.7)), max(seam(abs(z - 2.53), 0.31, 0.022, soft * 0.7), seam(abs(z - 2.53), 0.93, 0.022, soft * 0.7)));
            return in_ * (1.0 - bars * clamp(0.05 / (soft + 0.05), 0.0, 1.0));
        }
        float sunlit(vec3 p) {
            for (int i = 0; i < ${(o.shade ?? [{}]).length}; i++) {
                vec4 sh = vec4(shadeAt[i * 4], shadeAt[i * 4 + 1], shadeAt[i * 4 + 2], shadeAt[i * 4 + 3]);
                if (sh.w > 0.001 && length(p.xz - sh.xz) < sh.w) return 0.0;
            }
            if (toSun.x > -0.02) return 1.0;
            float t = (-4.5 - p.x) / toSun.x;
            vec3 q = p + toSun * t;
            if (q.z > 4.5) return 0.0;
            return window(q.y, q.z, 0.012 + 0.006 * t);
        }
        ${MIRROR}
        vec3 localOf(int i, vec3 p, out float s, out float c) {
            vec3 at = gongAt[i].xyz; float r = gongAt[i].w, a = move[i * 3];
            vec3 q = p - at - vec3(0.0, 0.0, r * 1.3);
            s = sin(a); c = cos(a);
            // It hangs from a point over it, and swings to the eye.
            q = vec3(q.x, c * q.y - s * q.z, s * q.y + c * q.z);
            return (q + vec3(0.0, 0.0, r * 1.3)) / r;
        }
        // Where a rope is tied, in radii from the centre of its gong: the right one of two.
        vec3 tieOf(float s, float c) { vec3 a = vec3(0.34, 0.03, 0.9 - 1.3); return vec3(a.x, c * a.y + s * a.z, 1.3 - s * a.y + c * a.z); }
        vec3 topOf(int i) { return vec3(0.34 + 0.11 * (ropeTop[i] - 0.9), 0.07 / gongAt[i].w, ropeTop[i]); }
        float bronze(int i, vec3 q) {
            float rr = length(q.xz);
            vec2 d = abs(vec2(rr, q.y)) - vec2(0.985, 0.013);
            float body = min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - 0.012;
            vec2 e = abs(vec2(rr - 0.985 + 0.1 * smoothstep(0.0, 0.2, q.y), q.y - 0.1)) - vec2(0.004, 0.1);
            body = smin(body, min(max(e.x, e.y), 0.0) + length(max(e, 0.0)) - 0.012, 0.03);
            if (body < 0.08 && q.y < 0.05) {
                float w = wordOf(i, q.xz);
                // Beaten from behind: soft shoulders.
                float k_ = gongSize[i]; body -= 0.045 * k_ * smoothstep(0.05 * k_, -0.035 * k_, w) * step(q.y, 0.0);
                body -= 0.012 * smoothstep(0.05, 0.0, abs(rr - 0.8)) * step(q.y, 0.0);
            }
            return body;
        }
        vec2 map(vec3 p) {
            vec2 best = vec2(1e3, 0.0);
            for (int i = 0; i < ${n}; i++) {
                vec4 g = gongAt[i];
                vec3 at = p - g.xyz;
                float near_ = min(length(at - vec3(0.0, 0.0, -0.02)) - g.w * 1.5, max(max(abs(at.x) - g.w * (0.42 + 0.11 * (ropeTop[i] - 0.9)), abs(at.y) - g.w * 0.5), max(-at.z, at.z - g.w * ropeTop[i] - 0.1)));
                if (near_ > 0.25) { best.x = min(best.x, near_); continue; }
                float s, c; vec3 q = localOf(i, p, s, c);
                float b = bronze(i, q) * g.w * 0.8;
                if (b < best.x) best = vec2(b, 1.0 + float(i));
                // Its two ropes, and the hammer.
                // A rope is tied to the gong, which swings, and to the beam, which does not.
                vec3 r = at / g.w, tie = tieOf(s, c), top = topOf(i); r.x = abs(r.x);
                vec3 u = top - tie, e = r - tie; float k_ = clamp(dot(e, u) / dot(u, u), 0.0, 1.0), up_ = k_ * length(u);
                float rope = (length(e - u * k_) - 0.022 - 0.004 * sin((up_ * 5.0 + r.y) * 30.0)) * g.w * 0.8;
                if (rope < best.x) best = vec2(rope, 20.0);
                if (hammers > 0.5) {
                    float far_ = move[i * 3 + 2], len = 1.16, a = far_ * 0.95;
                    // A hammer of felt on an arm that stands under the gong. A rope throws it.
                    vec3 h = at / g.w - vec3(0.0, -0.2, -1.74);
                    float ca = cos(-a), sa = sin(-a);
                    h = vec3(h.x, ca * h.y - sa * h.z, sa * h.y + ca * h.z);
                    float stick = length(vec2(sdSegment(vec2(h.x, h.z), vec2(0.0, 0.0), vec2(0.0, len)), h.y)) - 0.026;
                    vec3 k = h - vec3(0.0, 0.0, len);
                    float head = smax(length(k.xz) - 0.15 + 0.004 * sin(k.y * 90.0 + k.x * 20.0), abs(k.y) - 0.16, 0.06);
                    // An iron bracket holds the arm to the wall.
                    vec3 w_ = at / g.w - vec3(0.0, -0.2, -1.74);
                    float iron = ${o.layer || o.brackets ? '' : '1e3 + '}max(length(w_.xz) - 0.03, max(-w_.y - 0.03, w_.y - ${o.layer ? '0.6' : '1.6'} / g.w)) * g.w * 0.8;
                    if (iron < best.x) best = vec2(iron, 23.0);
                    float d = min(stick, head) * g.w * 0.8;
                    if (d < best.x) best = vec2(d, head < stick ? 22.0 : 21.0);
                }
            }
            for (int i = 0; i < ${back.length}; i++) {
                vec3 q = (p - backAt[i].xyz) / backAt[i].w; float r = length(q.xz);
                vec2 d = abs(vec2(r, q.y)) - vec2(0.97, 0.02);
                float b = (min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - 0.02 - 0.06 * smoothstep(0.3, 0.2, r) * step(q.y, 0.0)) * backAt[i].w * 0.8;
                b = min(b, (length(vec2(abs(q.x) - 0.4 - 0.05 * q.z, q.y - 0.02)) - 0.025 + step(q.z, 0.85)) * backAt[i].w * 0.8);
                if (b < best.x) best = vec2(b, 25.0);
            }
            ${o.layer ? 'float flat_ = 0.52 - p.y; if (flat_ < best.x) best = vec2(flat_, 30.0); float beam = sdBox(p - vec3(0.0, 0.0, 4.36), vec3(6.0, 0.115, 0.19)); if (beam < best.x) best = vec2(beam, 40.0); return best;' : ''}
            float roof = min(4.5 - p.z, sdBox(p - vec3(0.0, -0.1, 4.33), vec3(6.0, 0.13, 0.17)));
            if (roof < best.x) best = vec2(roof, 31.0);
            float sides = 4.5 - abs(p.x);
            if (sides < best.x) best = vec2(sides, 32.0);
            float wall = 1.5 - p.y;
            if (wall < best.x) best = vec2(wall, 30.0);
            return best;
        }
        ${BRICK}
        ${WOOD}
        // How much of the sun comes past the things: closed disks and thick lines, so a shadow has no holes.
        float pastLine(vec3 p, vec3 a, vec3 b, float r) {
            vec3 u = b - a, w = p - a;
            float uu = dot(u, u), ud = dot(u, toSun), wu = dot(w, u), wd = dot(w, toSun), den = uu - ud * ud;
            float s = clamp(den > 1e-6 ? (wu - ud * wd) / den : 0.0, 0.0, 1.0), t = dot(a + u * s - p, toSun);
            if (t < 0.04) return 1.0;
            float d = length(p + toSun * t - a - u * s), soft = 0.004 + 0.012 * t;
            return smoothstep(r - soft, r + soft, d);
        }
        float pastDisk(vec3 o, vec3 d, float scale, float near_) {
            if (abs(d.y) < 1e-4) return 1.0;
            float t = -o.y / d.y;
            if (t * scale < near_) return 1.0;
            float soft = (0.004 + 0.012 * t * scale) / scale;
            return smoothstep(1.0 - soft, 1.0 + soft, length((o + d * t).xz));
        }
        float unhidden(vec3 p) {
            float l = 1.0;
            for (int i = 0; i < ${n}; i++) {
                vec4 g = gongAt[i]; float s, c; vec3 q = localOf(i, p, s, c), d = vec3(toSun.x, c * toSun.y - s * toSun.z, s * toSun.y + c * toSun.z);
                l *= pastDisk(q, d, g.w, 0.12 * g.w);
                // Its ropes, where they hang when it swings.
                vec3 tie = tieOf(s, c), top = topOf(i);
                for (int k = 0; k < 2; k++) {
                    vec3 sx = vec3(k == 0 ? -g.w : g.w, g.w, g.w);
                    l *= mix(1.0, pastLine(p, g.xyz + tie * sx, g.xyz + top * sx, 0.024 * g.w), 0.85);
                }
                if (hammers > 0.5) {
                    float a_ = move[i * 3 + 2] * 0.95, ca = cos(a_), sa = sin(a_); vec3 foot = g.xyz + vec3(0.0, -0.2, -1.74) * g.w, up = vec3(0.0, -sa, ca), across_ = vec3(0.0, ca, sa), head = foot + up * 1.16 * g.w;
                    l *= pastLine(p, foot, head, 0.028 * g.w);
                    l *= pastLine(p, head - across_ * 0.1 * g.w, head + across_ * 0.1 * g.w, 0.15 * g.w);
                }
                if (l < 0.01) return 0.0;
            }
            for (int i = 0; i < ${back.length}; i++) l *= pastDisk((p - backAt[i].xyz) / backAt[i].w, toSun, backAt[i].w, 0.1 * backAt[i].w);
            return l;
        }
        vec3 mallet(vec3 p, vec3 n, inout vec3 m) {
            // Wound felt, grey where it has struck, and a leather band with a seam.
            float best = 1e3, up_ = 1.0; vec3 k = vec3(0.0);
            for (int i = 0; i < ${n}; i++) {
                float a = move[i * 3 + 2] * 0.95, ca = cos(-a), sa = sin(-a);
                vec3 h = (p - gongAt[i].xyz) / gongAt[i].w - vec3(0.0, -0.2, -1.74);
                h = vec3(h.x, ca * h.y - sa * h.z, sa * h.y + ca * h.z) - vec3(0.0, 0.0, 1.16);
                if (length(h) < best) { best = length(h); k = h; up_ = move[i * 3 + 2]; }
            }
            float ang = atan(k.x, k.z), wind = sin(k.y * 150.0 + ang * 2.0 + 3.0 * noise(k * 9.0)), band = smoothstep(0.052, 0.047, abs(k.y + 0.01)), hit_ = smoothstep(0.10, 0.16, k.y);
            vec3 felt = mix(vec3(0.78, 0.73, 0.63), vec3(0.52, 0.47, 0.39), 0.5 + 0.5 * noise(k * 26.0)) * (0.86 + 0.14 * wind) * mix(1.0, 0.55, hit_ * (0.6 + 0.4 * noise(k * 14.0)));
            float seam_ = smoothstep(0.006, 0.0, abs(fract(ang * 5.5) - 0.5) - 0.2) * smoothstep(0.012, 0.004, abs(abs(k.y + 0.01) - 0.036));
            vec3 hide = mix(vec3(0.23, 0.115, 0.055), vec3(0.10, 0.05, 0.026), 0.5 + 0.5 * fbm(k * 24.0, 4)) * (1.0 + 0.5 * smoothstep(0.035, 0.047, abs(k.y + 0.01)));
            m = normalize(m + (1.0 - band) * 0.22 * vec3(noise(k * 90.0), noise(k * 90.0 + 4.0) + 0.3 * wind, noise(k * 90.0 + 9.0)) + band * 0.12 * vec3(noise(k * 50.0), noise(k * 50.0 + 4.0), noise(k * 50.0 + 9.0)));
            felt = mix(felt, vec3(0.97, 0.95, 0.90), 0.75 * smoothstep(0.35, 0.12, up_));
            return mix(felt, mix(hide, vec3(0.7, 0.62, 0.48), seam_), band);
        }
        float dimples(vec2 p) { vec3 v = voronoi(p * 15.0), u = voronoi(p * 27.0 + 4.0); return v.x * v.x * 0.5 + u.x * u.x * 0.16; }
        vec3 metal(vec3 p, vec3 n, vec3 v, vec3 color, float rough) {
            vec3 c = vec3(0.0);
            for (int k = 0; k < 2; k++) c += hallAt(p, glossy(-v, n, rough, k), rough) * 0.5;
            return c * (color + (1.0 - color) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * 0.6);
        }
        float air(vec3 p) { return 0.0016 * (0.75 + 0.5 * noise(p * 0.8 + vec3(0.0, 0.0, -time * 0.06))); }
        vec3 airLight(vec3 p) { return vec3(0.12) + vec3(13.0, 12.6, 11.8) * sunlit(p); }
        vec4 light(Ray ray) {
            float start = 0.0, end = 14.0;
            ${o.layer ? 'vec3 k0 = (vec3(-4.45, -1.5, 0.02) - ray.origin) / ray.direction, k1 = (vec3(4.45, 0.53, 4.4) - ray.origin) / ray.direction, lo = min(k0, k1), hi = max(k0, k1); start = max(max(lo.x, lo.y), max(lo.z, 0.0)); end = min(hi.x, min(hi.y, hi.z)); if (end < start) return vec4(0.0);' : ''}
            Hit hit = march(Ray(ray.origin + ray.direction * start, ray.direction), end - start, 140); hit.t += start;
            vec3 c = vec3(0.6), p = hit.p, v = -ray.direction, n = hit.n;
            ${o.layer ? 'if (!hit.found || hit.id > 39.0) return vec4(0.0); if (hit.id > 29.0) { float dark = 1.0 - unhidden(p), near_ = 1.0 - occlusion(p, n, 0.45); return vec4(vec3(0.02, 0.018, 0.016), clamp(0.6 * dark * step(0.02, sunlit(p)) + 0.75 * near_, 0.0, 0.85)); }' : ''}
            if (hit.found) {
                float lit = max(sunlit(p + n * 0.01), full * step(hit.id, 19.0)), open = occlusion(p, n, 0.5);
                vec3 sunLight = vec3(1.0, 0.95, 0.87) * 11.0;
                if (hit.id > 24.0 && hit.id < 26.0) {
                    vec3 color = mix(vec3(0.62, 0.36, 0.16), vec3(0.16, 0.085, 0.04), clamp(0.55 + fbm(p * 2.5, 3), 0.0, 1.0));
                    vec3 m = normalize(n + 0.12 * vec3(noise(p * 16.0), 0.0, noise(p * 16.0 + 5.0)));
                    c = metal(p, m, v, color, 0.3) * mix(0.3, 1.0, open) + shade(surface(color, 0.4, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, sunLight) * lit;
                } else if (hit.id > 0.5 && hit.id < 19.0) {
                    int i = int(hit.id - 1.0 + 0.5);
                    float s, co; vec3 q = localOf(i, p, s, co);
                    float front = smoothstep(0.03, -0.01, q.y), fine = 1.0 - smoothstep(0.002, 0.012, footprint(hit.t)), w = wordOf(i, q.xz), rr = length(q.xz), e = 0.004;
                    float h0 = dimples(q.xz), inWord = smoothstep(0.02, -0.02, w);
                    vec2 grad = vec2(dimples(q.xz + vec2(e, 0.0)) - h0, dimples(q.xz + vec2(0.0, e)) - h0) / e;
                    float shake = move[i * 3 + 1] * 0.02 * sin(time * 190.0 + rr * 26.0);
                    vec3 m = normalize(n + front * (vec3(grad.x, 0.0, grad.y) * 0.0145 * mix(1.0, 0.12, smoothstep(0.06, -0.02, w)) + vec3(q.x, 0.0, q.z) * shake / max(rr, 0.1)) + 0.012 * vec3(noise(q * 60.0), 0.0, noise(q * 60.0 + 7.0)) * fine);
                    float patina = clamp(0.55 + 0.8 * fbm(q.xz * 2.6, 4) + 0.5 * smoothstep(0.7, 0.98, rr), 0.0, 1.0), worn = smoothstep(-0.01, -0.045, w) + smoothstep(0.02, 0.0, abs(rr - 0.8)) * 0.4;
                    vec3 color = mix(vec3(0.60, 0.34, 0.15), vec3(0.10, 0.055, 0.03), patina * 0.9 * (1.0 - clamp(worn, 0.0, 1.0)));
                    color = mix(color, vec3(0.92, 0.66, 0.36), clamp(worn, 0.0, 1.0) * 0.85);
                    float rough = clamp(0.2 + 0.16 * patina - 0.09 * worn, 0.1, 0.6);
                    c = metal(p, m, v, color, rough) * mix(0.35, 1.0, open) + shade(surface(color, rough + 0.1, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, sunLight) * lit * unhidden(p);
                    c += color * 0.05 * open;
                    // Rime where the night lay on it: the rim, the upper edges of the letters and the ring.
                    float crystals = ridges(q.xz * 16.0 + 3.0, 4), rime = smoothstep(0.62, 0.95, crystals * 0.55 + 0.62 * smoothstep(0.82, 0.96, rr) * smoothstep(-0.9, 0.8, q.z) - 0.35 * smoothstep(0.965, 0.985, rr) + 0.55 * clamp(n.z, 0.0, 1.0) + 0.15 * noise(q.xz * 5.0)) * front;
                    rime *= 1.0 - 0.75 * move[i * 3 + 1];
                    vec3 ice = vec3(0.86, 0.90, 0.94) * (vec3(0.75, 0.8, 0.86) * 0.7 * open + sunLight * 0.3 * lit * max(dot(m, toSun), 0.0));
                    c = mix(c, ice, 0.75 * rime);
                } else {
                    vec3 m2 = n, color;
                    if (hit.id > 31.5) { float g = window(p.y, p.z, 0.02 + footprint(hit.t)); vec3 plaster = brick(vec3(p.x, p.y + 30.0, p.z), n, 0.0, m2) * (vec3(0.62, 0.65, 0.69) * 0.5 * open + sunLight * 0.36 * lit * max(dot(n, toSun), 0.0)); c = mix(plaster, p.x < 0.0 ? vec3(2.6, 2.5, 2.35) : vec3(1.15, 1.2, 1.26), g); }
                    else {
                    color = hit.id > 22.5 && hit.id < 23.5 ? vec3(0.05, 0.05, 0.053) : hit.id > 30.5 ? wood(p.x + floor(p.y / 0.19) * 2.0, p.yz, vec3(0.17, 0.125, 0.09)) * mix(0.4, 1.0, smoothstep(0.0, 0.1, min(fract(p.y / 0.19), 1.0 - fract(p.y / 0.19)))) : hit.id > 29.0 ? brick(vec3(p.x + wallAt.x, 1.5, p.z + wallAt.y), n, 1.0 - smoothstep(0.004, 0.03, footprint(hit.t)), m2) : hit.id > 21.5 ? mallet(p, n, m2) : hit.id > 20.5 ? vec3(0.36, 0.23, 0.14) : vec3(0.58, 0.5, 0.38);
                    c = color * (vec3(0.66, 0.69, 0.72) * 0.5 * open + sunLight * 0.42 * max(dot(m2, toSun), 0.0) * lit * unhidden(p));
                    }
                }
            }
            ${o.layer ? 'return vec4(c, 1.0);' : 'vec4 a = throughAir(ray, hit.found ? hit.t : 14.0, 8); return vec4(mix(c, c * a.a + a.rgb, shafts), 1.0);'}
        }`,
    })
}
