// Seventy slabs of snow on both sides of a trodden way. Each is the wall of one winter. Before each stands our plank, or the same
// three words are cut in its snow. In a slab, the sum stands when the machine found it.
import { numbers, shader, type Vec3 } from 'vizmatic/stage'
import { sheet } from './glyphs'
import { DAY, unit, type Day } from './road'
import { CUT_GLSL, rows, widthOf, type Row } from './text'
import { FORMS, SUGAR } from './tiles'

/** Meters between two slabs of a side, and from the middle of the way. */
export const APART = 3.2, SIDE = 2.45
export interface SlabOptions {
    name: string; camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number }
    /** The words of each slab: over each other, in the middle of its face. */
    sums: readonly string[]; says?: readonly string[]
    /** For each slab: how much of its sum, of its words, and of the question in the snow is cut, and how much of its plank is there. */
    state: (t: number) => Float32Array; day?: Day; samples?: number
}
export function slabs(o: SlabOptions) {
    const d = o.day ?? { ...DAY.noon, sun: unit([0.74, -0.16, 0.65]) }, n = o.sums.length, list: Row[] = []
    const mid = (text: string, foot: number, high: number): Row => ({ parts: [[text, -widthOf(text, high) / 2]], foot, high })
    for (let i = 0; i < n; i++) list.push(mid(o.sums[i]!, 0.66, 0.41), mid(o.says?.[i] ?? 'Yes', 0.84, o.says?.[i] === 'Yes' ? 0.26 : 0.19), mid('ARE YOU', 1.43, 0.115), mid('SURE?', 1.24, 0.115))
    const R = rows(list, -0.64, 0.64, 0.01), I = rows([mid('ARE YOU', 0.022, 0.098), mid('SURE?', -0.132, 0.098)], -0.5, 0.5, 0.005)
    return shader({
        name: o.name, samples: { film: o.samples ?? 16, draft: 2 }, shutter: 1 / 60, vignette: 0.2, grain: 0.04, exposure: d.exposure * 0.80, camera: (t) => o.camera(t),
        uniforms: { L: d.sun, SUNC: d.light, SKYC: d.sky, SKYLOW: d.low, SKYHIGH: d.high, GLARE: d.glare } as never,
        textures: { forms: FORMS, sugar: SUGAR, sheet, layout_: R.texture, ink_: I.texture, state_: (t: number) => numbers(o.state(t), { channels: 4 }) },
        glsl: `
        ${CUT_GLSL(R, { one: true, name: 'slabCut' })}
        ${CUT_GLSL(I, { one: true, name: 'inkAt', layout: 'ink_' })}
        const float APART = ${APART.toFixed(3)}, SIDE = ${SIDE.toFixed(3)}, HALF = ${(n / 2).toFixed(1)}, TURN = 0.62;
        // The slab that is nearest: its number and the place in it: along its face, in from its face, up.
        vec3 slabOf(vec3 p, out float i, out float side) {
            side = p.x < 0.0 ? -1.0 : 1.0;
            float k = clamp(floor(p.y / APART + 0.5), 0.0, HALF - 1.0);
            i = k * 2.0 + (side > 0.0 ? 1.0 : 0.0);
            vec3 q = vec3((p.x - side * (SIDE + 0.12 * (hash(i + 3.0) - 0.5))), p.y - k * APART, p.z);
            q.xy = turn(q.xy, side * (TURN + 0.10 * (hash(i) - 0.5)));
            return q;
        }
        float ground(vec2 p, float fine) {
            vec4 a = forms(p / 9.0), b = forms(p / 1.7 + 0.3), c = forms(p / 0.47);
            float path = smoothstep(1.3, 0.5, abs(p.x) + 0.4 * b.x);
            float h = 0.16 * a.x + 0.05 * b.x + (0.4 + 0.6 * path) * (0.030 * c.y + 0.035 * b.z * path + 0.014 * c.z) - 0.05 * path;
            return fine > 0.0 ? h + 0.004 * forms(p / 0.13).x : h;
        }
        float slab(vec3 p, float fine) {
            float i, side; vec3 q = slabOf(p, i, side);
            float tall = 1.66 + 0.16 * (hash(i + 9.0) - 0.5) + 0.10 * forms(vec2(q.x / 1.3, i * 0.37)).x;
            float box = sdRoundBox(q - vec3(0.0, 0.20, 0.5 * tall - 0.1), vec3(0.64, 0.20, 0.5 * tall + 0.1), 0.05);
            if (box > 0.25) return box - 0.12;
            vec2 u = vec2(q.x * -1.0 * -1.0, q.z);
            vec4 f = forms(q.xz / 1.9 + i * 0.23), g = forms(q.xz / 0.53 + i * 0.41);
            box += 0.030 * f.x + 0.012 * g.x + 0.010 * g.y - 0.008 * g.z + 0.014 * forms(vec2(q.x / 3.0, q.z / 0.35 + i)).x;
            if (fine > 0.0 && q.y < 0.12 && abs(q.x) < 0.63) {
                vec4 st = state_(int(i));
                float cut = 0.0;
                if (st.x > 0.01) { float e = slabCut(u, int(i) * 4).x + 0.003 * g.w; cut = max(cut, st.x * pow(clamp(1.0 - e * e / 0.00042, 0.0, 1.0), 0.45)); }
                if (st.y > 0.01) { float e = slabCut(u, int(i) * 4 + 1).x + 0.003 * g.w; cut = max(cut, st.y * pow(clamp(1.0 - e * e / 0.00030, 0.0, 1.0), 0.45)); }
                if (st.z > 0.01) { float e = min(slabCut(u, int(i) * 4 + 2).x, slabCut(u, int(i) * 4 + 3).x) + 0.002 * g.w; cut = max(cut, st.z * pow(clamp(1.0 - e * e / 0.00014, 0.0, 1.0), 0.45)); }
                box += 0.045 * cut;
            }
            return box * 0.75;
        }
        float plank(vec3 p) {
            float i, side; vec3 q = slabOf(p, i, side);
            float there = state_(int(i)).w;
            if (there < 0.01) return 1.0;
            q -= vec3(0.0, -0.34, mix(-0.75, 0.22, there));
            q.yz = turn(q.yz, 0.10);
            return min(sdRoundBox(q - vec3(0.0, 0.0, 0.18), vec3(0.40, 0.014, 0.17), 0.006), sdRoundBox(q - vec3(0.0, 0.02, -0.15), vec3(0.028, 0.02, 0.45), 0.006)) * 0.9;
        }
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        float FINE = 1.0;
        vec2 map(vec3 p) {
            float g = p.z > 0.5 ? p.z - 0.3 : (p.z - ground(p.xy, 1.0)) * 0.8, away = min(abs(abs(p.x) - SIDE) - 1.15, 9.0);
            vec2 m = vec2(g, 1.0);
            if (p.z > 2.1) return vec2(p.z - 1.9, 1.0);
            if (away > 0.2) return near2(m, vec2(away, 2.0));
            return near2(near2(m, vec2(slab(p, 1.0), 2.0)), vec2(plank(p), 3.0));
        }
        vec3 skyAt(vec3 d) { float h = max(d.z, 0.0), s = max(dot(d, L), 0.0); vec3 c = mix(SKYLOW, SKYHIGH, pow(smoothstep(0.0, 0.50, h), 0.55)) + SUNC * 0.4 * (0.14 * pow(s, 9.0) + 0.9 * pow(s, 120.0)); return c + vec3(0.10, 0.115, 0.13) * smoothstep(0.10, 0.55, forms(d.xy / max(h + 0.12, 0.05) / 5.0).x) * smoothstep(0.05, 0.4, h); }
        vec3 light(Ray ray) {
            vec3 v = -ray.direction, c = skyAt(ray.direction);
            Hit hit = march(ray, 60.0, 150);
            if (hit.found) {
                vec3 p = hit.p, n = hit.n;
                float wp = footprint(hit.t), sun = shadow(p + n * 0.003, L, 6.0, 0.015, 36), nl = dot(n, L), open = occlusion(p, n, 0.30);
                if (hit.id < 2.5) {
                    float i, side; vec3 q = slabOf(p, i, side);
                    float in_ = hit.id > 1.5 ? clamp(q.y / 0.03, 0.0, 1.0) * step(q.y, 0.07) * step(abs(q.x), 0.6) * step(q.z, 1.6) : 0.0;
                    vec3 nb = bumped(n, p, 34.0, 0.010 * smoothstep(0.012, 0.003, wp));
                    float nlb = dot(nb, L);
                    vec3 lit = SUNC * (0.52 * sun * max(nlb, 0.0) + 0.50 * mix(0.06, 1.0, sun) * clamp((nl + 0.25) / 1.25, 0.0, 1.0));
                    // The sun is behind a slab: some of it comes through its edges.
                    float thin_ = hit.id > 1.5 ? exp(-max(0.64 - abs(q.x), 0.0) / 0.05) + exp(-max(1.62 - q.z, 0.0) / 0.06) : 0.0;
                    c = vec3(0.935, 0.945, 0.95) * (lit * mix(1.0, 0.16, in_) + (SKYC * (0.62 + 0.38 * n.z) * 1.15 + SUNC * vec3(0.78, 0.90, 1.0) * 0.075) * mix(0.30, 1.0, open) * mix(1.0, 0.45, in_));
                    c += SUNC * vec3(1.0, 0.92, 0.82) * 0.10 * thin_ * (1.0 - sun);
                    c *= mix(vec3(1.0), vec3(0.80, 0.91, 1.0), (1.0 - open) * 0.7);
                    if (hit.id < 1.5) { float path = smoothstep(1.2, 0.5, abs(p.x)); c *= mix(vec3(1.0), vec3(0.88, 0.90, 0.92), path * 0.6); }
                    vec3 H = normalize(L + v); float cell = 0.0070 * max(1.0, wp / 0.003); vec3 k = p / cell, id = floor(k), r = hash3(id) * 2.0 - 1.0;
                    c += SUNC * sun * smoothstep(0.40, 0.18, length(k - id - 0.5 - 0.2 * r)) * smoothstep(0.986, 0.998, dot(normalize(n * 0.4 + r), H)) * 4.0 * (0.003 / max(wp, 0.003));
                } else {
                    float i, side; vec3 q = slabOf(p, i, side);
                    q -= vec3(0.0, -0.34, mix(-0.75, 0.22, state_(int(i)).w) + 0.18);
                    float grain = forms(vec2(q.x * 0.35, q.z * 5.0) + i * 0.37).x;
                    vec3 paint = vec3(0.62, 0.030, 0.135) * (0.92 + 0.35 * grain);
                    float e = min(inkAt(q.xz, 0).x, inkAt(q.xz, 1).x);
                    paint = mix(paint, vec3(0.012), smoothstep(0.0095 + wp, 0.0085 - wp, e) * step(q.z, 0.17));
                    c = paint * (SUNC * sun * max(nl, 0.0) + SKYC * 1.6 + SUNC * 0.20);
                    c = mix(c, vec3(0.93) * (SUNC * sun * 0.6 + SKYC * 1.6), smoothstep(0.155, 0.165, q.z + 0.006 * noise(q.xz * 40.0)));
                }
            }
            float hz = hit.found ? 1.0 - exp(-pow(max(hit.t - 6.0, 0.0) / 34.0, 1.7)) : exp(-max(ray.direction.z, 0.0) * 16.0);
            float s = max(dot(normalize(vec3(ray.direction.xy, 0.25)), normalize(vec3(L.xy, 0.25))), 0.0);
            return mix(c, GLARE * (1.05 + 0.7 * pow(s, 6.0)), hz);
        }`,
    })
}
