// Three wells in a wall of wet stone, cut open: 500 hooks each. How full the memory of three systems was (Kwon and others, 2023, figure 2).
import { shader } from 'vizmatic/stage'
import { BELL, METAL } from './bell'

const COLS = 25, ROWS = 20, RB = COLS * 1.16 / Math.PI, RW = RB + 0.95
export const WELL = { apart: 22.2, high: ROWS * 1.5, share: [20.4, 26.8, 38.2] as const }
/** The bells of each well: the part of the paper, of 500 hooks. */
export const WELL_BELLS = WELL.share.map((p) => Math.round(p / 100 * COLS * ROWS))
if (WELL_BELLS.join() !== '102,134,191') throw new Error('wells')
type N = number | ((t: number) => number)
export function wells(name: string, o: { camera: Parameters<typeof shader>[0]['camera']; built: N; fill: N; dark: N; exposure?: N; samples?: number }) {
    return shader({
        name, shutter: 1 / 60, samples: { film: o.samples ?? 16 }, camera: o.camera, exposure: o.exposure ?? 2.0, grain: 0.08, vignette: 0.4,
        uniforms: { built: o.built, fill: o.fill, dark: o.dark, rainLight: [0.78, 0.86, 0.87], fireLight: [0, 0, 0] } as never,
        glsl: `${BELL}
        const float RW = ${RW.toFixed(4)}, RB = ${RB.toFixed(4)};
        float wellOf(vec3 p) { return clamp(floor(p.x / ${WELL.apart.toFixed(1)} + 0.5), -1.0, 1.0); }
        float many(float w) { return (w < -0.5 ? ${WELL_BELLS[0]}.0 : w < 0.5 ? ${WELL_BELLS[1]}.0 : ${WELL_BELLS[2]}.0) * fill; }
        float topOf(vec3 p) { return ${WELL.high.toFixed(1)} * built + 1.5; }
        vec2 map(vec3 p) {
            float w = wellOf(p); vec3 c = vec3(p.x - w * ${WELL.apart.toFixed(1)}, p.yz); float r = length(c.xy);
            vec2 m = vec2(p.z, 1.0);
            float block = max(max(-p.y, RW - r), p.z - topOf(p)); block = max(block, p.y - RW - 1.1);
            if (block < m.x) m = vec2(block, 2.0);
            if (r > RW - 2.2 && p.y > -0.8 && p.z < topOf(p) + 1.0) {
                float th = atan(c.x, max(c.y, -0.2)), u = (th / 3.14159265 + 0.5) * ${COLS}.0, v = p.z / 1.5; vec2 id = vec2(floor(u), floor(v));
                vec3 q = vec3((fract(u) - 0.5) * 1.16, r - RB, fract(v) * 1.5 - 0.22); float d;
                if (id.x >= 0.0 && id.x < ${COLS}.0 && id.y >= 0.0 && (id.y + 1.0) * 1.5 < topOf(p) - 1.2) {
                    d = max(sdBox(vec2(q.y, q.z - 1.27), vec2(0.05, 0.04)), 0.3 - p.y); if (d < m.x) m = vec2(d, 3.0);
                    if (id.y * ${COLS}.0 + id.x + 0.5 < many(w)) { d = bell(q, 1.0) * 0.85; if (d < m.x) m = vec2(d, 4.0); }
                    else { vec3 h = q - vec3(0.0, 0.0, 1.04); d = min(max(sdTorus(h.xzy, 0.10, 0.028), -max(-h.x, h.z)), sdCapsule(h, vec3(0.0, 0.0, 0.1), vec3(0.0, 0.0, 0.2), 0.02)); if (d < m.x) m = vec2(d, 5.0); }
                    float f5 = mod(p.z, 6.0); f5 = min(f5, 6.0 - f5); d = max(sdBox(vec2(q.y - 0.25, f5), vec2(0.75, 0.13)), 0.1 - p.y); if (p.z > topOf(p) - 1.7) d = 10.0; if (d < m.x) m = vec2(d, 2.0);
                }
                m.x = min(m.x, max(0.08, 0.55 * (0.58 - abs(q.x)) + 0.10));
            } else m.x = min(m.x, max(0.5, r - RW + 2.6));
            return m;
        }
        ${METAL}
        vec3 light(Ray ray) {
            Hit hit = march(ray, 160.0, 150);
            vec3 air = rainLight * 0.010, c = air;
            float t = 160.0;
            if (hit.found) {
                t = hit.t; float w = wellOf(hit.p); vec3 cc = vec3(hit.p.x - w * ${WELL.apart.toFixed(1)}, hit.p.yz), n = hit.n; float r0 = length(cc.xy), th = atan(cc.x, max(cc.y, -0.2)), u = (th / 3.14159265 + 0.5) * ${COLS}.0, v = hit.p.z / 1.5; vec2 id = vec2(floor(u), floor(v)); vec3 q = vec3((fract(u) - 0.5) * 1.16, r0 - RB, fract(v) * 1.5 - 0.22); Surface s;
                float in_ = smoothstep(RW + 0.4, RW - 0.1, r0) * step(0.0, hit.p.y), gone = w < -0.5 ? dark : 0.0;
                if (hit.id > 4.5) s = surface(vec3(0.17, 0.165, 0.16), 0.32, 1.0);
                else if (hit.id > 3.5) { float h = hash(id + w * 7.0 + 2.0), g = 0.35 + 0.65 * smoothstep(0.15, 0.6, h); s = surface(mix(vec3(0.22, 0.135, 0.07), vec3(0.16, 0.36, 0.285) * (0.7 + 0.6 * hash(id + 9.0)), g), mix(0.36, 0.72, g), 1.0 - g); }
                else if (hit.id > 2.5) s = surface(vec3(0.07, 0.068, 0.066), 0.4, 1.0);
                else if (hit.id > 1.5) {
                    float uu = r0 < RW + 0.05 && hit.p.y > 0.02 ? th * RW : hit.p.x; vec2 b = vec2(uu / 1.9, hit.p.z / 0.95); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 e = (0.5 - abs(fract(b) - 0.5)) * vec2(1.9, 0.95); float joint = smoothstep(0.10, 0.0, min(e.x, e.y)), run = smoothstep(-0.1, 0.35, fbm(vec2(uu * 0.9, hit.p.z * 0.14), 4)), g = fbm(hit.p * 0.7, 4);
                    s = surface(vec3(0.0075, 0.0080, 0.0080) * (1.1 + 1.5 * g + 0.6 * hash(floor(b))) * (1.0 - 0.6 * joint), mix(0.70, 0.42, run), 0.0); n = normalize(n + 0.10 * vec3(noise(hit.p * 1.1), noise(hit.p * 1.1 + 5.0), noise(hit.p * 1.1 + 9.0)));
                } else { float pud = smoothstep(-0.1, 0.2, fbm(hit.p.xy * 0.16, 4)); s = surface(vec3(0.006) * (1.0 + fbm(hit.p.xy * 1.5, 4)), mix(0.6, 0.12, pud), 0.0); n = normalize(n + 0.03 * vec3(fbm(hit.p.xy * 1.2 + time * 0.6, 3), fbm(hit.p.xy * 1.2 + 7.0, 3), 0.0)); }
                hit.n = n; vec3 vv = -ray.direction, r = reflect(ray.direction, n), key = normalize(vec3(-0.42, -0.66, 0.62)); float open = occlusion(hit.p, n, 0.8), f = fresnel(max(dot(n, vv), 0.0), 0.04);
                // The empty part of the worst one goes dark. Its bells stay.
                float L = 1.0 - in_ * gone * (hit.id > 3.5 && hit.id < 4.5 ? 0.0 : 0.94); L *= 1.0 - 0.45 * dark * step(-0.5, w) * step(1.5, hit.id);
                c = room(r, s.rough) * (mix(vec3(0.03), s.color, s.metal) + f * (1.0 - s.rough) * 0.5) * open * (hit.id > 2.5 ? 1.2 : 0.45) + s.color * (1.0 - s.metal) * rainLight * 0.12 * open;
                c += shade(s, hit, ray, key, rainLight * 2.1) * shadow(hit.p + n * 0.05, key, 14.0, 0.06, 34);
                c += shade(s, hit, ray, normalize(vec3(0.5, -0.8, 0.25)), rainLight * 0.22) * open;
                // The light of the rain falls into the wells from above.
                vec3 down = normalize(vec3(0.10, -0.16, 0.98)); float deep2 = smoothstep(-6.0, 26.0, hit.p.z);
                c += shade(s, hit, ray, down, rainLight * 3.4 * (0.25 + 0.75 * deep2)) * in_ * shadow(hit.p + n * 0.06, down, 26.0, 0.10, 30);
                c += s.color * rainLight * 0.06 * in_ * deep2;
                // One lamp on the three of them: the rest of the place is dark. In the wet floor, the light of the bells.
                float spot2 = smoothstep(46.0, 24.0, abs(hit.p.x)) * smoothstep(-46.0, -6.0, hit.p.y);
                if (hit.id < 1.5) c += vec3(0.020, 0.052, 0.042) * fill * smoothstep(-9.0, -0.5, hit.p.y) * smoothstep(RW, RW * 0.6, abs(cc.x)) * (0.5 + 0.8 * fbm(vec2(hit.p.x * 0.6, hit.p.y * 0.15), 3)) * (0.6 + 0.4 * w);
                c *= L * spot2;
            }
            // Its shafts in the air.
            for (int k = -1; k < 2; k++) { float x0 = float(k) * ${WELL.apart.toFixed(1)}, s = (4.0 - ray.origin.y) / max(ray.direction.y, 0.05); vec3 b = ray.origin + ray.direction * s; float g = (b.x - x0 - 0.10 * (b.z - 30.0)) / 5.6, L2 = k == -1 ? 1.0 - 0.9 * dark : 1.0 - 0.4 * dark; c += rainLight * 0.050 * L2 * exp(-g * g) * smoothstep(2.0, 30.0, b.z) * smoothstep(34.0, 29.0, b.z) * (0.7 + 0.6 * fbm(vec3(b.xz * 0.12, time * 0.15), 3)) * step(s, t + 6.0) * built; }
            float mist = 1.0 - exp(-max(t - 40.0, 0.0) * 0.0060);
            return mix(c, air, mist);
        }`,
    })
}
