// The crest over the road: a field of snow that the wind made, with a probe pole for each winter. A pole stands out, or sinks
// below, by the error of a guess. One that is right is flush: a pink disc in the snow.
import { numbers, shader, type Vec3 } from 'vizmatic/stage'
import { former } from './ground'
import { FORMS, SUGAR, sound } from './tiles'
import { DAY, type Day } from './road'

/** Meters between two poles. The first one is at y = 0, and the line is x = 0. */
export const GAP = 0.55
/** What changes along the crest only, from y = -8 to 72: how high the line of poles is, where the road was cut, where its other side is. */
let side: ReturnType<typeof numbers> | null = null
const EDGES = () => (side ??= (() => {
    const n = 4096, out = new Float32Array(n * 3), f = former()
    for (let i = 0; i < n; i++) { const y = -8 + (i + 0.5) / n * 80; out[i * 3] = 0.10 * f(0, 0.1, y / 23); out[i * 3 + 1] = 0.20 * f(0, y / 9, 0.4) + 0.06 * f(3, y / 1.9, 0.1); out[i * 3 + 2] = 0.22 * f(0, y / 8, 0.8) }
    return sound(numbers(out, { size: [n, 1], channels: 3 }))
})())
export interface CrestOptions {
    name: string; camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number }
    /** How far each pole stands out, in meters. 99 is no pole. */
    poles: (t: number) => Float32Array; day?: Day; now?: (t: number) => number; samples?: number
}
export function crest(o: CrestOptions) {
    const d = o.day ?? { ...DAY.morning, sun: [0.50, 0.76, 0.41] as Vec3 }
    return shader({
        name: o.name, samples: { film: o.samples ?? 16, draft: 2 }, shutter: 1 / 60, vignette: 0.2, grain: 0.04, exposure: d.exposure * 0.80, camera: (t) => o.camera(t),
        uniforms: { L: d.sun, SUNC: d.light, SKYC: d.sky, SKYLOW: d.low, SKYHIGH: d.high, GLARE: d.glare, NOW: o.now ?? ((t: number) => t) } as never,
        textures: { forms: FORMS, sugar: SUGAR, edges: EDGES, poles: (t: number) => numbers(o.poles(t), { channels: 1 }) },
        glsl: `
        const float GAP = ${GAP.toFixed(3)}, EDGE = 1.9, R = 0.036;
        float poleAt(float y, out float i, out float dy) { i = floor(y / GAP + 0.5); dy = y - i * GAP; return i < 0.0 || i > 99.0 ? 99.0 : poles(int(i)); }
        vec3 edgesAt(float y) { return textureLod(edges, vec2((y + 8.0) / 80.0, 0.5), 0.0).xyz; }
        float snow(vec2 p, float fine) {
            vec3 E = edgesAt(p.y);
            // The wind cuts the snow in long scales that point where it comes from.
            vec2 w = turn(p, 0.35);
            vec4 a = forms(p / 23.0), b = forms(w / vec2(2.6, 9.0) + 0.2), c = forms((w + 0.25 * b.xw) / vec2(0.75, 3.1) + 0.4);
            float h = 0.60 * a.x + 0.16 * b.x + 0.13 * max(b.y, -0.05) + 0.040 * c.x + 0.030 * max(c.y, 0.0);
            // Around a pole it is trodden flat.
            float i, dy, e = poleAt(p.y, i, dy), r = length(vec2(p.x, dy));
            float near_ = exp(-p.x * p.x / 0.07);
            h = mix(h, E.x, near_);
            if (fine > 0.0) { vec4 d = forms(p / 0.21); h += fine * (0.0035 * d.x + 0.0030 * d.z); }
            if (e < 90.0) {
                // A pole that sank left a hole with a soft rim.
                if (e < -0.004) h = mix(h - 3.0 * smoothstep(0.082, 0.066, r), h, 0.0) + 0.022 * smoothstep(0.16, 0.10, r) * smoothstep(0.072, 0.092, r);
                else h += e > 0.03 ? 0.010 * smoothstep(0.10, 0.05, r) : -0.006 * smoothstep(0.14, 0.09, r);
            }
            // The road was cut here.
            float edge = p.x - EDGE - E.y;
            h += 0.10 * smoothstep(-0.9, -0.1, edge);
            float other = p.x - EDGE - 5.5 - E.z;
            return h - 5.0 * smoothstep(-0.02, 0.16, edge) * (1.0 - smoothstep(0.0, 0.22, other));
        }
        float base(float y) { return edgesAt(y).x; }
        float post(vec3 p, out float top) {
            float i, dy, e = poleAt(p.y, i, dy), away = max(max(abs(p.x) - 0.16, p.z - 2.1), max(-p.y - 0.3, p.y - 99.0 * GAP - 0.3));
            top = -9.0;
            if (away > 0.10) return away;
            if (e > 90.0) return 0.5 * GAP - abs(dy) + 0.10;
            top = base(i * GAP) + e + 0.016;
            float lean = 0.05 * (hash(i) - 0.5), r = length(vec2(p.x - lean * (p.z - top), dy));
            float d = max(r - R, p.z - top);
            // A cap, as on a probe.
            d = min(d, max(r - R * 1.75, max(p.z - top, top - p.z - 0.022)));
            return min(d, 0.5 * GAP - abs(dy) + 0.06);
        }
        float land(vec2 p) { return snow(p, 0.0); }
        vec2 map(vec3 p) { float top, a = p.z > 1.15 ? p.z - 0.85 : (p.z - snow(p.xy, 1.0)) * 0.68, b = post(p, top); return a < b ? vec2(a, 1.0) : vec2(b, 2.0); }
        vec3 skyAt(vec3 d) {
            float h = max(d.z, 0.0), s = max(dot(d, L), 0.0);
            vec3 c = mix(SKYLOW, SKYHIGH, pow(smoothstep(0.0, 0.50, h), 0.55)) + SUNC * 0.4 * (0.12 * pow(s, 9.0) + 0.9 * pow(s, 120.0));
            vec2 q = d.xy / max(h + 0.12, 0.05);
            c += vec3(0.10, 0.115, 0.13) * smoothstep(0.10, 0.55, forms(q / 5.0).x + 0.6 * forms(q / vec2(1.4, 3.0)).w) * smoothstep(0.05, 0.4, h);
            // The mountain: a white dome with ribs of rock, and hills before it.
            float a = atan(d.x, d.y), rise = 0.235 * exp(-pow(abs(a + 0.30) / 0.33, 1.7)) + 0.028 * ridges(vec2(a * 5.0, 1.0), 4) - 0.012;
            vec2 mq = vec2(a * 9.0, (d.z - rise) * 7.0 + 0.8 * abs(a + 0.30));
            float g0 = fbm(mq, 6) + 0.5 * ridges(mq * vec2(1.6, 0.9) + 3.0, 4), g1 = fbm(mq + vec2(0.05, 0.03), 6) + 0.5 * ridges((mq + vec2(0.05, 0.03)) * vec2(1.6, 0.9) + 3.0, 4), lit = smoothstep(-0.06, 0.07, g0 - g1);
            vec3 m = mix(vec3(0.16, 0.25, 0.42), vec3(0.95, 0.94, 0.92), lit);
            m = mix(m, vec3(0.10, 0.12, 0.16), 0.6 * smoothstep(0.30, 0.55, g0) * smoothstep(0.02, 0.10, rise - d.z));
            m = mix(m, mix(SKYLOW, GLARE, 0.35), 0.40 + 0.40 * smoothstep(0.14, 0.0, d.z));
            c = mix(c, m, smoothstep(0.0015, -0.0015, d.z - rise) * smoothstep(0.0, 0.004, rise));
            return c;
        }
        vec3 light(Ray ray) {
            vec3 v = -ray.direction;
            Hit hit = march(ray, 58.0, 230);
            vec3 c = skyAt(ray.direction);
            if (hit.found) {
                vec3 p = hit.p, n = hit.n;
                float wp = footprint(hit.t), sun = shadow(p + n * 0.004, L, 7.0, 0.012, 24), nl = dot(n, L);
                if (hit.id < 1.5) {
                    vec2 e = vec2(0.10 + wp, 0.0);
                    vec3 ns = normalize(vec3(snow(p.xy - e, 0.0) - snow(p.xy + e, 0.0), snow(p.xy - e.yx, 0.0) - snow(p.xy + e.yx, 0.0), 2.0 * e.x));
                    float open = occlusion(p, n, 0.30), hole = smoothstep(-0.03, -0.25, p.z - base(p.y)) * step(p.x, EDGE - 0.4);
                    vec3 lit = SUNC * (0.50 * sun * max(nl, 0.0) + 0.55 * mix(sun, 1.0, 0.10) * clamp((dot(ns, L) + 0.22) / 1.22, 0.0, 1.0));
                    c = vec3(0.935, 0.945, 0.95) * (lit * mix(1.0, 0.1, hole) + (SKYC * (0.6 + 0.4 * n.z) + SUNC * vec3(0.8, 0.92, 1.0) * 0.03) * mix(0.35, 1.0, open));
                    c *= mix(vec3(1.0), vec3(0.55, 0.78, 1.15), hole);
                    // A pole that stands here throws its color on the snow.
                    float i, dy, pe = poleAt(p.y, i, dy); if (pe < 90.0 && pe > 0.02) c += vec3(0.9, 0.06, 0.2) * 0.12 * SUNC * exp(-length(vec2(p.x, dy)) / 0.05);
                    vec3 H = normalize(L + v); float cell = 0.0075 * max(1.0, wp / 0.003); vec3 q = p / cell, id = floor(q), r = hash3(id) * 2.0 - 1.0;
                    c += SUNC * sun * smoothstep(0.40, 0.18, length(q - id - 0.5 - 0.2 * r)) * smoothstep(0.985, 0.998, dot(normalize(n * 0.4 + r), H)) * 5.0 * (0.003 / max(wp, 0.003));
                } else {
                    float top, d = post(p, top), tick = abs(fract((top - p.z) * 10.0 + 0.5) - 0.5) / 10.0;
                    vec3 paint = mix(vec3(0.64, 0.030, 0.140), vec3(0.015), smoothstep(0.007 + wp, 0.004, tick) * step(0.03, top - p.z));
                    c = paint * (SUNC * 1.15 * (sun * max(nl, 0.0) + 0.06) + SKYC * 1.4 + SUNC * 0.15) + 0.06 * SUNC * sun * pow(max(dot(n, normalize(L + v)), 0.0), 40.0);
                }
                c = mix(c, mix(SKYLOW, GLARE, 0.75), 1.0 - exp(-pow(max(hit.t - 6.0, 0.0) / 60.0, 1.5)));
            }
            // Snow smoke runs along the ground.
            float g = (0.10 - ray.origin.z) / min(ray.direction.z, -1e-3); vec2 q = (ray.origin + ray.direction * max(g, 0.0)).xy;
            float run = smoothstep(0.12, 0.6, forms(turn(q, 0.35) / vec2(1.6, 11.0) - vec2(0.02, 0.06) * NOW).x + 0.5 * forms(turn(q, 0.35) / vec2(0.5, 3.0) - vec2(0.05, 0.22) * NOW).w);
            if (g > 0.0 && ray.direction.z < -0.004 && (!hit.found || hit.id < 1.5)) c = mix(c, GLARE * 1.05, run * 0.45 * smoothstep(0.0, 6.0, g) * step(ray.origin.x + ray.direction.x * g, EDGE));
            return c;
        }`,
    })
}
/** From one list of poles to another, one pole after the other along the line. */
export function poles(from: readonly number[], to: readonly number[], at: number, long: number, each = 0.5) {
    return (t: number) => {
        const out = new Float32Array(100)
        for (let i = 0; i < 100; i++) {
            const a = from[i]!, b = to[i]!, s = at + long * i / 100, u = Math.max(0, Math.min(1, (t - s) / each)), k = 1 - Math.pow(1 - u, 3)
            // A pole comes out of the snow, and one that goes sinks.
            out[i] = a === 99 && b === 99 ? 99 : a === 99 ? (u <= 0 ? 99 : -1.2 + (b + 1.2) * k) : b === 99 ? (u >= 1 ? 99 : a + (-1.2 - a) * k) : a + (b - a) * k
            if (Math.abs(out[i]!) < 0.003) out[i] = 0
        }
        return out
    }
}
