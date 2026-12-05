// The long table: white trays with rows of ivory sliders, a dial for each row, down a hall of white tile as long as a street, in green shade.
// The sun comes through the roof on the table only. At its near end is the green cloth of a copy. Centimeters. The table goes along y, away from the eye.
import { shader, type Node, type ShaderCamera } from 'vizmatic/stage'
import { FOLD } from './fold'
import { CLOTH, clothTextures, clothUniforms, type LinenOptions } from './linen'
import { ROWS } from './rows'
import { ROOF } from './tray'
import { LEAF, unit, type N as Num, type V3 } from './world'

/** What the sides of the mistakes are: each on its own side, all too low, or all too high. */
export const MIXED = 0, LOW = -1, HIGH = 1
export interface StreetOptions extends Pick<LinenOptions, 'voice' | 'plate' | 'cloth' | 'slump' | 'jolt' | 'billow'> {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** The sides before and after the wave, and where its front is on y: it comes from the far end. */
    from?: number; to?: number; front?: Num
    /** No slot was forced yet: each slider is on its mark. */
    whole?: boolean
    /** With no cloth at the near end. */
    bare?: boolean
    sun?: V3; sunny?: Num; exposure?: Num; samples?: number; leafAt?: [number, number]
}
export function street(name: string, o: StreetOptions): Node {
    return shader({
        name, camera: o.camera, samples: o.samples ?? 20, exposure: o.exposure ?? 1, grain: 0.05, vignette: 0.30, glare: 0.06, shutter: 1 / 60,
        uniforms: { toSun: unit(o.sun ?? [-0.66, 0.34, 0.82]), ...clothUniforms(o), drape: 1, sunny: o.sunny ?? 1, leafAt: o.leafAt ?? [1.3, 2.2], share: 0.62, before: o.from ?? 0, after: o.to ?? 0, front: o.front ?? -1e5, few: 0, whole: o.whole ? 1 : 0, bare: o.bare ? 1 : 0 },
        textures: clothTextures(o),
        glsl: `${LEAF}${FOLD}
        vec2 clothMap(vec3 p); vec2 map(vec3 p);
        ${CLOTH}${ROOF}${ROWS}
        // A tray is LONG and there is one each STEP. Three rows of it lie side by side.
        const float STEP = 66.0, LONG = 57.0, START = 46.0, STRIP = 24.4, TOP = -3.2, NEAR = 520.0, DIAL_R = 4.9; const float COUNT_ = 13.0;
        const vec3 SHADE = vec3(0.020, 0.037, 0.029);
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        vec3 sunAt(vec3 p) {
            vec2 q = p.xy - toSun.xy / toSun.z * p.z; float l = leaves(q / 26.0 + leafAt, 3.0, 0.55, 0.035);
            vec2 b = turn(q, 0.10); float bar = smoothstep(2.0, 3.0, abs(mod(b.y, 92.0) - 46.0)) * smoothstep(47.0, 41.0, abs(q.x));
            return mix(vec3(0.030, 0.055, 0.020), vec3(1.0), l) * bar * sunny;
        }
        float waveAt(float y) { return smoothstep(0.0, 40.0, y - front); }
        // The needle of a strip.
        float needleOf(float tray, float strip) {
            float y = START + tray * STEP, u = waveAt(y), h = hash(vec2(tray * 3.1, strip)), side = mix(before, after, u), t = clamp((y - front) / 40.0, 0.0, 6.0);
            float calm = 0.10 * (h - 0.5) * 2.0 + 0.012 * sin(time * 9.0 + h * 40.0), far = side * (1.02 + 0.015 * sin(time * 31.0 + h * 50.0));
            return mix(calm, far, abs(side)) + 0.25 * side * sin(t * 4.0) * exp(-t) * step(0.0, y - front) * u;
        }
        vec3 onTable(vec3 p, float tray, float strip) { vec3 q = (p - vec3(strip * STRIP, START + tray * STEP - 5.4, DIAL_R - 1.2)) / DIAL_R; q.yz = turn(q.yz, 0.30); return q; }
        vec2 things(vec3 p) {
            // 1 enamel, 7 the blue rim, 8 steel, 9 a dial, 10 its needle
            vec2 m = vec2(max(p.z - TOP, abs(p.x) - 47.0), 8.0); m = near2(m, vec2(length(vec2(abs(p.x) - 47.0, p.z - TOP + 0.6)) - 0.9, 8.0));
            float tray = max(floor((p.y - START + 9.0) / STEP), 0.0), y0 = START + tray * STEP; vec3 q = vec3(p.x, p.y - y0 - LONG * 0.5, p.z);
            float body = max(sdRoundBox(q.xy, vec2(38.5, LONG * 0.5 + 1.0), 2.0), abs(q.z + 1.9) - 1.3), in_ = max(sdRoundBox(q.xy, vec2(37.0, LONG * 0.5 - 0.5), 1.4), -(q.z + 2.2)); body = smax(body, -in_, 0.4);
            m = near2(m, vec2(body, 1.0)); m = near2(m, vec2(length(vec2(sdRoundBox(q.xy, vec2(37.9, LONG * 0.5 + 0.4), 1.8), q.z + 0.6)) - 0.45, 7.0));
            // The things of the next tray start behind this place.
            m.x = min(m.x, max(max(START + (tray + 1.0) * STEP - 9.0 - p.y, p.z - 13.5), abs(p.x) - 47.0) + 0.2);
            if (abs(p.x) > 60.0) return m;
            float strip = clamp(floor(p.x / STRIP + 0.5), -1.0, 1.0); vec3 d = onTable(p, tray, strip); float b = (length(d) - 1.3) * DIAL_R; if (b < m.x) { if (b > 0.8) m.x = b; else { vec2 e = dialShape(d, needleOf(tray, strip), 2.2); m = near2(m, vec2(e.x * DIAL_R, e.y < 5.0 ? 6.0 : e.y)); } }
            m = near2(m, vec2(max(length(vec2(p.x - strip * STRIP, p.y - y0 + 3.6)) - 0.45, abs(p.z - 0.5) - 3.4), 6.0));
            float away = length(p.xy - eye.xy); if (away < 330.0 && abs(p.x) < 38.0) { float top_ = p.z - 1.4; if (top_ > 0.8 || abs(q.y) > LONG * 0.5 - 0.5) m.x = min(m.x, max(top_ - 0.3, 0.5)); else { vec2 r = rowShape(vec3(p.x - strip * STRIP, p.y - y0 - 3.2, p.z + 2.2), tray, strip, COUNT_, max(0.28, footprint(distance(p, eye)) * 1.8), waveAt(y0 + 26.0)); m = near2(m, r); } }
            return m;
        }
        vec2 map(vec3 p) {
            vec2 m = vec2(60.0, 8.0);
            if (p.y > 20.0) { m = things(p); m.y += 20.0; } else m = vec2(max(p.z - TOP, abs(p.x) - 47.0), 28.0);
            if (p.y <= 20.0) m.x = min(m.x, max(max(20.4 - p.y, p.z - 13.5), abs(p.x) - 47.0) + 0.3);
            if (bare < 0.5) { float b = max(p.y - 27.0, abs(p.x) - 30.0); if (b > 3.0) m.x = min(m.x, b); else { vec2 c = clothMap(p); c.x = max(c.x, max(abs(p.x) - 29.0, p.y - 25.0) * 0.8); m = near2(m, c); } }
            return m;
        }
        vec3 airOf(vec3 d) { float a = length(vec2(d.x / max(d.y, 0.1), d.z / max(d.y, 0.1) + 0.02)); return mix(SHADE * 1.5, vec3(0.95, 1.02, 0.95) * (0.4 + 0.6 * sunny), exp(-a * 9.0)); }
        vec3 hall(vec3 o, vec3 d) {
            // Tile left and right in the shade of the gallery, a roof of glass over the table, a floor far below.
            float tx = ((d.x > 0.0 ? 190.0 : -190.0) - o.x) / d.x, tz = ((d.z > 0.0 ? 250.0 : -88.0) - o.z) / d.z, t = min(tx, tz); vec3 p = o + d * t, n = tx < tz ? vec3(-sign(d.x), 0.0, 0.0) : vec3(0.0, 0.0, -sign(d.z)), c; float far = 1.0 - exp(-t * 0.00055);
            if (tx < tz) {
                vec2 q = vec2(p.y, p.z) / vec2(15.0, 7.5); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5); float px = footprint(t), gr = smoothstep(0.478 - px * 0.1, 0.49, f.x) + smoothstep(0.462 - px * 0.2, 0.48, f.y); vec3 h = hash3(vec3(floor(q), 2.0));
                vec3 k = vec3(0.62, 0.70, 0.64) * (0.90 + 0.14 * h.z); k = mix(k, vec3(0.05, 0.16, 0.10), step(abs(floor(q.y) - 7.0), 0.5)); k = mix(k, vec3(0.16), min(gr, 1.0) * 0.6 * (1.0 - smoothstep(0.2, 1.2, px)));
                float slit = d.x > 0.0 ? smoothstep(3.0, 6.0, abs(mod(p.y - p.z * 0.7, 230.0) - 115.0) - 70.0) * smoothstep(20.0, 60.0, p.z) : 0.0, l = leaves(p.yz / 60.0 + leafAt, 3.0, 0.55, 0.09);
                c = k * (SHADE * mix(0.65, 2.0, smoothstep(-80.0, 220.0, p.z)) * (0.5 + 0.5 * sunny) + vec3(1.0, 0.94, 0.8) * 1.1 * slit * l * sunny);
                // Glazed: the table in the sun is in it.
                c += vec3(0.80, 0.86, 0.80) * 0.055 * sunny * exp(-abs(p.z + 10.0) * 0.020);
                c = mix(c, vec3(0.006, 0.008, 0.008), smoothstep(1.0, -1.0, abs(p.z - 178.0) - 42.0) * smoothstep(2.0, 4.0, abs(mod(p.y, 120.0) - 60.0)));
            } else if (d.z > 0.0) c = roof(p, d, 0.0) * 0.5 * (0.4 + 0.6 * sunny); else c = vec3(0.020, 0.034, 0.028) + vec3(0.5, 0.55, 0.5) * 0.05 * exp(-abs(abs(p.x) - 60.0) * 0.03);
            return mix(c, airOf(d), far);
        }
        // The color of rows that are too far for a thread.
        vec3 tint(float y) { float u = waveAt(y), side = mix(before, after, u); vec3 mixed_ = whole > 0.5 ? vec3(0.70, 0.65, 0.54) : vec3(0.52, 0.40, 0.34); return side > 0.0 ? mix(mixed_, vec3(0.60, 0.09, 0.11), side) : mix(mixed_, vec3(0.13, 0.125, 0.12), -side); }
        vec3 light(Ray ray) {
            Hit hit = march(ray, NEAR, 150); vec3 c, v = -ray.direction, sunC = vec3(1.0, 0.95, 0.84) * 2.7, air = airOf(ray.direction);
            if (!hit.found) {
                // Beyond: the table as a picture on its plane.
                float t = (-1.6 - ray.origin.z) / ray.direction.z; vec3 p = ray.origin + ray.direction * t;
                if (t < 45.0 || t > 40000.0 || abs(p.x) > 44.0 || p.y < 20.0) return hall(ray.origin, ray.direction);
                float tray = floor((p.y - START) / STEP), y = p.y - START - tray * STEP, foot = footprint(t) / max(-ray.direction.z, 0.02), strip = clamp(floor(p.x / STRIP + 0.5), -1.0, 1.0); vec3 k = vec3(0.72, 0.74, 0.70);
                k = mix(k, tint(p.y), smoothstep(11.0, 7.0, abs(p.x - strip * STRIP)) * smoothstep(LONG + 1.0, LONG - 2.0, y) * smoothstep(1.0, 3.0, y) * step(abs(p.x), 37.0) * 0.85); k = mix(k, vec3(0.16, 0.18, 0.17), smoothstep(38.6, 39.4, abs(p.x)) + smoothstep(LONG + 0.5, LONG + 1.5, y) * 0.8);
                c = k * (sunC * sunAt(p) * toSun.z + SHADE * 1.6 * (0.5 + 0.5 * sunny));
                float dt = (START + (tray + 1.0) * STEP - 5.4 - ray.origin.y) / ray.direction.y; vec3 dp = ray.origin + ray.direction * dt; float st = clamp(floor(dp.x / STRIP + 0.5), -1.0, 1.0); vec2 dq = vec2(dp.x - st * STRIP, (dp.z - DIAL_R + 1.2) * 1.05) / DIAL_R; float disc = smoothstep(0.06, -0.06, length(dq) - 1.0);
                if (disc > 0.0) { vec2 u = turn(dq - vec2(0.0, -0.55), 1.05 * clamp(needleOf(tray + 1.0, st), -1.2, 1.06)); vec3 dk = vec3(0.80, 0.80, 0.76) * (0.22 + 0.32 * sunny); dk = mix(dk, vec3(0.02), smoothstep(0.12, 0.05, abs(u.x)) * step(0.0, u.y) * step(u.y, 1.2)); dk = mix(dk, vec3(0.40, 0.28, 0.1), smoothstep(0.86, 0.96, length(dq))); c = mix(c, dk, disc); t = min(t, dt); }
                return mix(c, air, 1.0 - exp(-t * 0.00055));
            }
            vec3 p = hit.p, n = hit.n;
            if (hit.id < 19.0) { vec3 light_ = sunAt(p) * vec3(1.0, 0.955, 0.86) * 4.2; return hit.id > 3.5 ? plateLight(hit, ray, light_) : clothLight(hit, ray, light_, 0.5 + 0.5 * sunny); }
            float id = hit.id - 20.0, nd = dot(n, toSun), sh = nd > 0.0 ? shadow(p + n * 0.06, toSun, 22.0, 0.02, 18) : 0.0, open_ = occlusion(p, n, 3.0), foot = footprint(hit.t);
            vec3 L = sunC * sunAt(p) * sh, amb = mix(SHADE * 1.6, SHADE * 4.4, 0.5 + 0.5 * n.z) * (0.4 + 0.6 * sunny), k = vec3(0.82, 0.835, 0.815); float fr = fresnel(max(dot(n, v), 0.0), 0.05), ro = 0.08, metal_ = 0.0;
            if (id < 1.5) k *= 1.0 + 0.04 * fbm(p.xy * 0.1, 3);
            else if (id < 6.9 || id > 8.4 && id < 8.6) k = rowColor(id, p, ro, metal_);
            else if (id < 7.5) k = vec3(0.012, 0.018, 0.06); else if (id < 8.4) { k = vec3(0.30, 0.32, 0.31); metal_ = 1.0; ro = 0.34; open_ = 0.8; }
            else { float tray = max(floor((p.y - START + 9.0) / STEP), 0.0), strip = clamp(floor(p.x / STRIP + 0.5), -1.0, 1.0); vec3 d = onTable(p, tray, strip); if (id > 9.5) { k = vec3(0.016, 0.020, 0.034); fr = 0.06; } else k = dialColor(d, 9.0, foot / DIAL_R, 2.2, 9.0); amb = vec3(0.17, 0.18, 0.17) * (0.4 + 0.6 * sunny) + vec3(0.46, 0.44, 0.39) * (0.35 + 0.65 * sunAt(vec3(p.x, p.y - 6.0, 0.0)).r) * sunny * max(-n.y, 0.0); }
            if (id > 2.9 && id < 4.6) { fr *= 0.15; L *= 1.15; }
            vec3 e = roof(p, reflect(-v, n), ro) * (0.35 + 0.35 * sunny);
            c = k * (1.0 - metal_) * (L * max(nd, 0.0) + amb * mix(0.35, 1.0, open_)) * (1.0 - fr) + e * (metal_ > 0.5 ? k : vec3(fr)) * mix(0.35, 1.0, open_) + shade(surface(metal_ > 0.5 ? k : vec3(0.0), max(ro, 0.12), metal_), hit, ray, toSun, L) * (id > 9.5 ? 0.05 : 0.6);
            return mix(c, air, 1.0 - exp(-hit.t * 0.00055));
        }`,
    })
}
