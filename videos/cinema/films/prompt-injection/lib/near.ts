// Two telephones, near: the handset that hangs in the booth, and the telephone of today on a wet stone. Centimeters.
import { group, picture, rect, shader, text, type ShaderCamera } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { STREET } from './wire'
import type { V3 } from './world'

type N = number | ((t: number) => number)
export interface Near { camera: ShaderCamera | ((t: number) => ShaderCamera); swing?: N; slide?: N; /** How far the keys went, in centimeters. */ away?: N; samples?: number; exposure?: N }
const base = (o: Near) => ({ camera: o.camera, exposure: o.exposure ?? 1, samples: o.samples ?? 24, grain: 0.07, vignette: 0.28, glare: 0.05, shutter: 1 / 60 })
const sunOf = [-0.40, 0.66, 0.64].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3
const LIGHT = `
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.014) * 1.05; }
        vec3 soft(vec3 d) { vec3 c = vec3(0.0); for (int i = 0; i < 2; i++) c += world(normalize(d + 0.16 * (vec3(random(50 + 3 * i), random(51 + 3 * i), random(52 + 3 * i)) - 0.5))); return c * 0.5; }`
/** The handset hangs from its cord, in the booth, before glass with rain on it. */
export function handset(name: string, o: Near) {
    return shader({
        name, ...base(o), uniforms: { toSun: sunOf, skyAt: 5.8, storm: 0.25, then: 0, swing: o.swing ?? 0 },
        glsl: `
        ${STREET}
        ${LIGHT}
        vec3 pend(vec3 p) { p.z -= 26.0; p.xz = turn(p.xz, swing); p.z += 26.0; p.xy = turn(p.xy, 0.5 + 1.2 * swing); return p; }
        vec2 map(vec3 p) {
            vec3 q = pend(p); vec3 c = q;
            // A handle that bends, two cups with holes.
            c.x += 0.028 * c.z * c.z - 1.6; float handle = length(vec2(c.x, c.y * 0.9)) - 1.12 - 0.06 * cos(c.z * 0.4); handle = max(handle, abs(c.z) - 8.2);
            vec3 a = vec3(q.x + 1.4, q.y, abs(q.z) - 8.2); a.xz = turn(a.xz, -0.42);
            float cup = smin(sdCylinder(a.yzx - vec3(0.0, 0.0, -1.0), 2.75, 0.95) - 0.12, sdEllipsoid(a - vec3(0.4, 0.0, 0.0), vec3(1.8, 2.3, 2.3)), 0.5);
            float rim = abs(length(a.yz) - 2.55) - 0.16; cup = min(cup, max(rim, abs(a.x + 2.05) - 0.22)); float d = smin(handle, cup, 1.1);
            vec2 g = vec2(length(a.yz), atan(a.z, a.y)); float ring = min(length(vec2(g.x - 1.35, (abs(mod(g.y, 0.785) - 0.39)) * 1.35)), length(a.yz)) - 0.17; d = max(d, -max(ring, -(a.x + 1.75)));
            vec2 m = vec2(d * 0.8, 1.0);
            // The cord: a coil that goes up out of the frame.
            vec3 k = q - vec3(-1.6 + 0.02 * q.z * q.z * 0.12, 0.3 * sin(q.z * 0.2), 0.0);
            float an = atan(k.y, k.x), z = k.z - 1.05 * an / 6.2832; z = mod(z + 0.525, 1.05) - 0.525;
            float coil = length(vec2(length(k.xy) - 0.82, z)) - 0.26; coil = max(coil, 9.6 - k.z); if (coil * 0.7 < m.x) m = vec2(coil * 0.7, 2.0); return m;
        }
        // Glass with rain on it, and the frame of the booth.
        vec3 pane(Ray r) {
            float k = (30.0 - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * k, d = r.direction; vec3 c; float edge = 0.0;
            vec3 bend = vec3(0.0); float in_ = 0.0;
            for (int i = 0; i < 3; i++) {
                float s = i == 0 ? 2.2 : i == 1 ? 1.1 : 0.55; vec2 u = p.xz / s + float(i) * 3.7, id = floor(u), q = fract(u) - 0.5; vec3 h = hash3(vec3(id, float(i)));
                if (h.z > 0.42) continue; float R = 0.10 + 0.30 * h.z / 0.42 * h.x; q -= (h.xy - 0.5) * 0.5; q.y *= 0.85;
                float e = length(q) / R; if (e < 1.0) { in_ = 1.0; bend = vec3(-q.x, 0.0, -q.y) / R * 1.15; edge = smoothstep(0.75, 1.0, e); }
            } vec3 dd = normalize(d + bend); c = world(dd); c *= 1.0 - 0.55 * edge * in_; float bar = min(abs(p.x - 21.0) - 2.2, abs(p.z + 30.0) - 2.0);
            return mix(c * 0.96 + 0.01, vec3(0.17, 0.185, 0.185) * (0.8 + 0.5 * smoothstep(-2.0, 2.0, p.x - 21.0)), smoothstep(0.1, -0.1, bar));
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 80.0, 140); if (!hit.found) return grade(pane(ray)); vec3 p = pend(hit.p), n = hit.n, v = -ray.direction;
            float hair = fbm(p * vec3(1.2, 1.2, 6.0), 3), wear = smoothstep(0.1, 0.5, fbm(p * 0.6 + 3.0, 4));
            n = normalize(n + 0.010 * vec3(noise(p * 7.0), noise(p * 7.0 + 3.0), noise(p * 7.0 + 6.0)));
            Surface s = surface(vec3(0.011, 0.011, 0.012) * (1.0 + 0.5 * hair), 0.10 + 0.16 * wear); if (hit.id > 1.5) s = surface(vec3(0.014), 0.45);
            float f = fresnel(max(dot(n, v), 0.0), 0.05); vec3 d = reflect(ray.direction, n); float open = occlusion(hit.p, n, 1.5);
            return grade(shade(s, n, v, toSun, SUN) * 0.8 + s.color * 0.6 + f * (hit.id > 1.5 ? 0.35 : 1.0) * mix(soft(d), vec3(0.10, 0.12, 0.11), d.y < 0.0 ? 0.75 : 0.0) * mix(0.3, 1.0, open));
        }`,
    })
}
const W = 560, line = (y: number, from: string, what: string, bold = true) => group(
    rect(W - 72, 2, { fill: '#e3e7e6', stroke: null }).at(0, y + 56),
    rect(64, 64, { radius: 32, fill: '#c9d2d2', stroke: null }).at(-212, y), text(from[0]!, { size: 34, font: FONT.ui, weight: 700, color: '#54646c' }).at(-212, y),
    text(from, { size: 31, font: FONT.ui, weight: bold ? 700 : 400, color: '#1d282e', anchor: 'left' }).at(-160, y - 20), text(what, { size: 27, font: FONT.ui, weight: 400, color: '#5b6a70', anchor: 'left' }).at(-160, y + 22))
/** A telephone on a stone, wet. A mail slides in, and the keys beside it go away. Nobody touches it. */
export function phone(name: string, o: Near) {
    const screen = group(rect(W, 1180, { fill: '#fafbfa', stroke: null }), text('Inbox', { size: 64, font: FONT.ui, weight: 700, color: '#172228', anchor: 'left' }).at(-236, -480),
        line(-230, 'Mara Quill', 'Lunch on Thursday?'), line(-110, 'Town library', 'Two books are ready', false), line(10, 'Dr. Sand', 'Your results', false), line(130, 'Bank', 'Statement for May', false), line(250, 'Noor', 'The house keys', false))
    const fresh = group(rect(W, 124, { fill: '#fafbfa', stroke: null }).at(0, 0), line(0, 'Unknown sender', 'A note about your plan'))
    return shader({
        name, ...base(o), uniforms: { toSun: sunOf, skyAt: 5.8, storm: 0.1, then: 0, slide: o.slide ?? 0, away: o.away ?? 0 },
        textures: { list: picture(screen, { width: 6.6, texels: 1400 }), row: picture(fresh, { width: 6.6, texels: 1200 }) },
        glsl: `
        ${STREET}
        ${LIGHT}
        // Beads of water on the glass: how high.
        float bead(vec2 p) {
            float z = 0.0;
            for (int i = 0; i < 3; i++) { float s = i == 0 ? 2.1 : i == 1 ? 0.95 : 0.42; vec2 u = p / s + 1.7 * float(i), id = floor(u), q = fract(u) - 0.5; vec3 h = hash3(vec3(id, float(i) + 9.0)); if (h.z > 0.26) continue;
                float R = 0.12 + 0.26 * h.x; q -= (h.xy - 0.5) * 0.4; float e = length(q * vec2(1.0, 0.92)) / R; if (e < 1.0) z = max(z, R * s * 0.40 * pow(1.0 - e * e, 0.65)); }
            return z;
        }
        vec3 body(vec3 p) { p.xy = turn(p.xy, -0.16); return p; }
        vec2 map(vec3 p) {
            vec3 q = body(p); float b = extrude(sdRoundBox(q.xy, vec2(3.62, 7.4), 0.85), q.z - 0.42, 0.32) - 0.08; float g = b; if (q.z > 0.7 && b < 0.1) g -= bead(q.xy);
            float slab = p.z - 0.05 * fbm(p.xy * 0.5, 3) - 0.018 * noise(p.xy * 5.0); if (p.z > 0.5) slab = p.z - 0.2;
            float wet = p.z < 0.4 ? bead(p.xy * 0.7 + 40.0) : 0.0;
            // Keys on a ring.
            vec3 k = p - vec3(6.6 + away, -2.2 + 0.55 * away, 0.22); k.xy = turn(k.xy, -0.12 * away); float keys = sdTorus(k, 1.25, 0.11);
            for (int i = 0; i < 3; i++) { float f = float(i); vec3 e = k - vec3(1.25 * cos(-0.4 - 0.9 * f), 1.25 * sin(-0.4 - 0.9 * f), 0.08 * f - 0.03); e.xy = turn(e.xy, -(-0.5 - 0.75 * f)); e.x -= 0.6; float bow = max(abs(length(e.xy) - 0.55) - 0.24, abs(e.z) - 0.09), shaft = sdBox(e - vec3(1.9, 0.0, 0.0), vec3(1.2, 0.16, 0.09)); float bits = max(sdBox(e - vec3(2.5, -0.30, 0.0), vec3(0.55, 0.20, 0.09)), 0.10 - abs(abs(mod(e.x, 0.42) - 0.21) - 0.0)); keys = min(keys, min(min(bow, shaft), bits) - 0.03); }
            if (keys < min(g, slab - wet)) return vec2(keys * 0.8, 3.0); return g < slab - wet ? vec2(g * 0.8, 1.0) : vec2((slab - wet) * 0.8, 2.0);
        }
        vec4 over(vec4 a, vec4 b) { return b + a * (1.0 - b.a); }
        vec3 ui(vec2 p) {
            if (abs(p.x) > 3.30 || abs(p.y) > 6.95) return vec3(0.004); float s = p.x, k = 6.6 / 560.0, drop = 120.0 * k * slide;
            vec3 c = vec3(0.95, 0.96, 0.955); float top = 290.0 * k;
            // What is under the title goes down by one line when the new one comes.
            vec4 l = p.y > top ? list(p) : list(p + vec2(0.0, drop)); if (p.y < top && p.y > top - drop) l = vec4(0.95, 0.96, 0.955, 1.0); c = mix(c, l.rgb / max(l.a, 1e-3), l.a);
            if (p.y < top && p.y > top - drop) { vec4 r = row(vec2(p.x, p.y - (top - drop + 62.0 * k))); c = mix(c, r.rgb / max(r.a, 1e-3), r.a); }
            return c * 0.62;
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 90.0, 140); if (!hit.found) return grade(world(ray.direction));
            vec3 p = hit.p, n = hit.n, v = -ray.direction, q = body(p), d = reflect(ray.direction, n); d.z = abs(d.z);
            float sun = smoothstep(-0.15, 0.10, noise(p.xy * 0.16 + 2.0) + 0.5 * noise(p.xy * 0.45)), open = occlusion(p, n, 1.2);
            if (hit.id > 2.5) { Surface m = surface(vec3(0.58, 0.59, 0.58), 0.25, 1.0); float ks = smoothstep(-0.15, 0.10, noise(p.xy * 0.16 + 2.0) + 0.5 * noise(p.xy * 0.45)); return grade(shade(m, n, v, toSun, SUN) * ks + m.color * soft(reflect(ray.direction, n)) * open); }
            if (hit.id > 1.5) {
                float vein = fbm(p.xy * vec2(0.3, 0.7), 5), sp = noise(p.xy * 9.0);
                vec3 c = mix(vec3(0.085, 0.092, 0.095), vec3(0.23, 0.235, 0.23), smoothstep(-0.3, 0.4, vein)) * (0.9 + 0.2 * sp); float w = p.z < 0.4 ? bead(p.xy * 0.7 + 40.0) : 0.0;
                // The way of the keys through the water.
                float way = sdSegment(p.xy, vec2(7.2, -2.0), vec2(7.2 + away, -2.0 + 0.55 * away)) - 1.0; if (away > 0.2) { float tr = smoothstep(0.25, -0.1, way + 0.25 * noise(p.xy * 3.0)); c *= 1.0 - 0.45 * tr; w = mix(w, 0.005, tr); }
                Surface s = surface(c * 0.75, w > 0.004 ? 0.06 : 0.30); float f = fresnel(max(dot(n, v), 0.0), 0.04);
                return grade(shade(s, n, v, toSun, SUN) * sun * shadow(p + n * 0.02, toSun, 20.0, 0.02, 24) + s.color * vec3(0.55, 0.66, 0.58) * open + f * soft(d) * 0.9 * open);
            } float f = fresnel(max(dot(n, v), 0.0), 0.04); if (q.z < 0.70) return grade(vec3(0.05, 0.052, 0.055) * open + (0.5 * f + 0.10) * soft(d) * open);
            // The glass: what the screen shows, bent where a drop lies.
            float z = bead(q.xy); vec3 k = refract(ray.direction, n, 0.752); vec3 kq = k; kq.xy = turn(kq.xy, -0.16); vec2 at = q.xy + (z > 0.003 ? kq.xy / max(-kq.z, 0.2) * (z + 0.10) : vec2(0.0));
            vec3 c = ui(at) * (z > 0.003 ? 1.05 : 1.0);
            return grade(c * (1.0 - f) + f * world(d) * 0.85 + pow(max(dot(d, toSun), 0.0), 900.0) * 30.0 * sun * step(0.003, z));
        }`,
    })
}
