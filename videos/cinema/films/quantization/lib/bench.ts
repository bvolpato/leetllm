// The law of the needle in one frame: five trays side by side in the sun, a large dial at the end of each of them, and behind one dial the tray that it feeds.
// Centimeters. The rows go along y, away from the eye. Everything around the bench is in green shade.
import { shader, type Node, type ShaderCamera } from 'vizmatic/stage'
import { DIAL } from './dial'
import { ROWS } from './rows'
import { ROOF } from './tray'
import { LEAF, leafTexture, unit, type N as Num } from './world'

export interface BenchOptions {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** For the five trays and the one behind: how many of their mistakes have gone to one side (0 to 1), and the needle (1 is the end of the scale). */
    agreed: (t: number) => readonly number[]; needles: (t: number) => readonly number[]
    /** Which of the five has a tray behind it: -2 to 2. */
    behind: number
    sunny?: Num; samples?: number; leafAt?: [number, number]
}
export function bench(name: string, o: BenchOptions): Node {
    return shader({
        name, camera: o.camera, samples: o.samples ?? 20, grain: 0.05, vignette: 0.30, glare: 0.06, shutter: 1 / 60,
        uniforms: { toSun: unit([-0.50, 0.30, 0.95]), agreedOf: (t: number) => Float32Array.from(o.agreed(t)), needleAt: (t: number) => Float32Array.from(o.needles(t)), behind: o.behind, sunny: o.sunny ?? 1, leafAt: o.leafAt ?? [0.4, 1.7], before: 0, after: 1, few: 0, whole: 0 },
        textures: { crown: leafTexture() },
        glsl: `${LEAF}${ROOF}${DIAL}${ROWS}
        const float W = 27.0, LONG = 42.0, BACK = 60.0, DIAL_R = 10.2, COUNT_ = 9.0, DY = 46.0; const vec3 SHADE = vec3(0.020, 0.038, 0.030);
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        vec3 sunAt(vec3 p) { vec2 q = p.xy - toSun.xy / toSun.z * p.z; float l = leaves(q / 30.0 + leafAt, 3.0, 0.42, 0.04); vec2 b = turn(q, 0.5); float bar = smoothstep(1.2, 2.0, abs(mod(b.x + 8.0, 70.0) - 35.0)); return mix(vec3(0.03, 0.055, 0.02), vec3(1.0), l) * bar * smoothstep(80.0, 72.0, abs(q.x)) * smoothstep(-12.0, -6.0, q.y) * smoothstep(116.0, 110.0, q.y) * sunny; }
        // One tray and its dial. i: its number, 5 is the one behind. 1 enamel, 7 rim, 9 and 10 the dial.
        vec2 unitOf(vec3 p, float i) {
            vec3 q = vec3(p.x, p.y - LONG * 0.5, p.z); float body = max(sdRoundBox(q.xy, vec2(12.6, LONG * 0.5), 2.0), abs(q.z + 1.9) - 1.3), in_ = max(sdRoundBox(q.xy, vec2(11.6, LONG * 0.5 - 1.0), 1.4), -(q.z + 2.2)); vec2 m = vec2(smax(body, -in_, 0.4), 1.0);
            m = near2(m, vec2(length(vec2(sdRoundBox(q.xy, vec2(12.2, LONG * 0.5 - 0.4), 1.8), q.z + 0.6)) - 0.45, 7.0));
            if (p.z < 1.7 && abs(q.x) < 13.0) m = near2(m, rowShape(vec3(p.x, p.y - 3.6, p.z + 2.2), i, 0.0, COUNT_, 0.30, agreedOf[int(i)]));
            vec3 d = (p - vec3(0.0, DY, DIAL_R - 0.4)) / DIAL_R; d.yz = turn(d.yz, 0.30); float b = (length(d) - 1.3) * DIAL_R; if (b < m.x) { if (b > 0.8) m.x = b; else { vec2 e = dialShape(d, needleAt[int(i)], 1.6); m = near2(m, vec2(e.x * DIAL_R, e.y < 5.0 ? 6.0 : e.y)); } }
            return near2(m, vec2(max(length(vec2(p.x, p.y - DY - 2.0)) - 0.6, abs(p.z - 1.0) - 4.2), 6.0));
        }
        float idOf; vec3 local(vec3 p) { if (p.y > BACK - 5.0) { idOf = 5.0; return p - vec3(behind * W, BACK, 0.0); } float k = clamp(floor(p.x / W + 0.5), -2.0, 2.0); idOf = k + 2.0; return p - vec3(k * W, 0.0, 0.0); }
        vec2 map(vec3 p) {
            vec2 m = vec2(max(p.z + 3.2, abs(p.x) - 78.0), 8.0); m.x = max(m.x, abs(p.y - 25.0) - 96.0); vec3 q = local(p); float i = idOf;
            m = near2(m, unitOf(q, i)); if (i < 4.5) m.x = min(m.x, max(BACK - 5.0 - p.y, p.z - 21.0) + 0.3); return m;
        }
        vec3 far_(vec3 o, vec3 d) {
            // A wall of tile in the shade, far behind, with one strip of sun.
            float t = (260.0 - o.y) / max(d.y, 0.05); vec3 p = o + d * t; if (p.z < -80.0) return vec3(0.012, 0.022, 0.018);
            vec2 q = p.xz / vec2(15.0, 7.5); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5); float gr = max(smoothstep(0.482, 0.49, f.x), smoothstep(0.465, 0.482, f.y)); vec3 h = hash3(vec3(floor(q), 2.0)), k = vec3(0.60, 0.68, 0.62) * (0.88 + 0.16 * h.z); k = mix(k, vec3(0.15), gr * 0.6); k = mix(k, vec3(0.05, 0.16, 0.10), step(abs(floor(q.y) - 5.0), 0.5));
            float slit = smoothstep(2.0, -2.0, abs(p.x + 0.55 * p.z - 150.0) - 26.0) * leaves(p.xz / 34.0 + leafAt, 3.0, 0.5, 0.06);
            return k * (SHADE * mix(1.0, 2.8, smoothstep(-60.0, 120.0, p.z)) + vec3(1.0, 0.94, 0.8) * 0.8 * slit * sunny) * (1.0 - 0.5 * smoothstep(60.0, 200.0, abs(p.x)));
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 300.0, 140); if (!hit.found) return far_(ray.origin, ray.direction);
            vec3 p = hit.p, n = hit.n, v = -ray.direction, sunC = vec3(1.0, 0.95, 0.84) * 2.6; float id = hit.id, nd = dot(n, toSun), sh = nd > 0.0 ? shadow(p + n * 0.06, toSun, 24.0, 0.02, 20) : 0.0, open_ = occlusion(p, n, 3.0), foot = footprint(hit.t);
            vec3 L = sunC * sunAt(p) * sh, amb = mix(SHADE * 1.6, SHADE * 5.2, 0.5 + 0.5 * n.z), k = vec3(0.82, 0.835, 0.815), q = local(p); float fr = fresnel(max(dot(n, v), 0.0), 0.05), ro = 0.08, metal_ = 0.0;
            if (id < 1.5) k *= 1.0 + 0.04 * fbm(p.xy * 0.1, 3);
            else if (id < 6.9 || id > 8.4 && id < 8.6) k = rowColor(id, p, ro, metal_);
            else if (id < 7.5) k = vec3(0.012, 0.018, 0.06); else if (id < 8.4) { k = vec3(0.20, 0.22, 0.21); metal_ = 1.0; ro = 0.34; open_ = 0.85; float e = p.y > BACK - 5.0 ? 9.0 : abs(sdRoundBox(vec2(p.x - clamp(floor(p.x / W + 0.5), -2.0, 2.0) * W, p.y - LONG * 0.5), vec2(12.6, LONG * 0.5), 2.0)); k *= mix(0.35, 1.0, smoothstep(0.0, 3.0, e)); }
            else { vec3 d = (q - vec3(0.0, DY, DIAL_R - 0.4)) / DIAL_R; d.yz = turn(d.yz, 0.30); if (id > 9.5) { k = vec3(0.016, 0.020, 0.034); fr = 0.15; } else k = dialColor(d, 0.0, foot / DIAL_R, 1.6, 9.0); amb = vec3(0.16, 0.17, 0.16) + vec3(0.50, 0.48, 0.42) * max(-n.y, 0.0); }
            if (id > 2.9 && id < 4.6) { fr *= 0.15; L *= 1.15; }
            vec3 e = roof(p, reflect(-v, n), ro) * 0.6; if (id > 7.5 && id < 8.4) e = mix(e, vec3(0.20, 0.23, 0.215), 0.85);
            return k * (1.0 - metal_) * (L * max(nd, 0.0) + amb * mix(0.35, 1.0, open_)) * (1.0 - fr) + e * (metal_ > 0.5 ? k : vec3(fr)) * mix(0.35, 1.0, open_) + shade(surface(metal_ > 0.5 ? k : vec3(0.0), max(ro, 0.12), metal_), hit, ray, toSun, L) * (id > 9.5 ? 0.05 : 0.6);
        }`,
    })
}
