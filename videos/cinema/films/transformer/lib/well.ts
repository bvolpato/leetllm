// The well of the tower: a round shaft of granite, an iron stair that turns around it, and the hoop of lamps. Meters, z is up.
import { shader, type Vec3 } from 'vizmatic/stage'
import { AMBER, GREEN, type At } from './outside'

export interface Well {
    eye: At<Vec3>; target: At<Vec3>; lens: At<number>; roll?: At<number>
    /** How high the hoop is, how bright its lamps are, and how far the bells are down. */
    hoop: At<number>; fire?: At<number>; bells?: At<number>
    /** The keeper on the stair: how high, or under -5 for none. */
    keeper?: At<number>
    exposure?: number; shutter?: number
    /** The space between hoops, for a train of them. 0 is one hoop. */
    train?: number
}
export function well(o: Well) {
    return shader({
        name: 'well', samples: { film: 16, draft: 4 },
        camera: (t) => ({ eye: o.eye(t), target: o.target(t), lens: o.lens(t), ...(o.roll ? { roll: o.roll(t) } : {}) }),
        uniforms: { amber: AMBER, green: GREEN, hoopZ: o.hoop, train: o.train ?? 0, fire: (t: number) => o.fire?.(t) ?? 1, bells: (t: number) => o.bells?.(t) ?? 0, keeper: (t: number) => o.keeper?.(t) ?? -9 },
        exposure: 1.25 * (o.exposure ?? 1), grain: 0.1, vignette: 0.4, glare: 0.06, shutter: o.shutter ?? 1 / 60,
        glsl: /* glsl */ `
        const float RW = 3.1, TURN = 9.6, N = 72.0;
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        vec3 man() { float a = keeper / TURN * 6.2832; return vec3(cos(a) * 2.35, sin(a) * 2.35, keeper); }
        vec2 map(vec3 p) {
            float r = length(p.xy), a = atan(p.y, p.x) / 6.2832;
            vec2 m = vec2(RW - r - 0.02 * noise(p * vec3(2.0, 2.0, 3.0)), 1.0);
            m = near2(m, vec2(p.z + 0.3, 1.0));
            // The stair: steps of iron on a helix.
            float k = (p.z / TURN - a); k = (k - floor(k + 0.5)) * TURN;
            float st = fract(a * N), id = floor(a * N), hz = (id + 0.5) / N - a;
            vec3 q = vec3(r - 2.35, (st - 0.5) * 6.2832 * r / N, k - hz * TURN);
            float step1 = max(max(abs(q.x) - 0.62, abs(q.y) - 0.135), abs(q.z) - 0.022);
            m = near2(m, vec2(step1 * 0.8, 2.0));
            // Its strings and its rail.
            float s1 = max(abs(r - 1.71) - 0.02, abs(k) - 0.16);
            float rail = length(vec2(r - 1.70, k - 0.95)) - 0.028, rail2 = length(vec2(r - 1.70, k - 0.52)) - 0.014;
            float post = max(length(vec2(r - 1.70, (fract(a * N * 0.5) - 0.5) * 6.2832 * r / (N * 0.5))) - 0.014, abs(k - 0.48) - 0.48);
            m = near2(m, vec2(min(min(s1, min(rail, rail2)), post) * 0.75, 3.0));
            // The hoop, with its chain.
            vec3 h = p - vec3(0.0, 0.0, hoopZ);
            if (train > 0.0) h.z = mod(h.z + train * 0.5, train) - train * 0.5;
            if (abs(h.z) < 1.2) {
                m = near2(m, vec2(sdTorus(h, 1.1, 0.022), 3.0));
                float n = 15.0, al = floor((a + 0.5) * 16.0); float ang = (al + 0.5) / 16.0 * 6.2832 - 3.1416;
                if (al < 14.5) {
                    vec3 l = h - vec3(cos(ang) * 1.1, sin(ang) * 1.1, 0.0);
                    float body = sdEllipsoid(l - vec3(0.0, 0.0, 0.075), vec3(0.08, 0.08, 0.04)); body = min(body, sdCylinder(l - vec3(0.0, 0.0, 0.03), 0.05, 0.03));
                    m = near2(m, vec2(body, 4.0));
                    m = near2(m, vec2(length((l - vec3(0.0, 0.0, 0.19)) * vec3(1.0, 1.0, 0.42)) - 0.020, 8.0));
                    float bell = abs(sdCapsule(l, vec3(0.0, 0.0, 0.0 + 0.9 * (1.0 - bells)), vec3(0.0, 0.0, 0.34 + 0.9 * (1.0 - bells)), 0.10)) - 0.003;
                    if (bells > 0.02) m = near2(m, vec2(max(bell, 0.0 - l.z + 0.9 * (1.0 - bells)), 6.0));
                }
                // A step does not go far over the border to the next lamp.
                if (abs(r - 1.1) < 0.45) { float fa = fract((a + 0.5) * 16.0); m.x = min(m.x, min(fa, 1.0 - fa) / 16.0 * 6.2832 * r + 0.035); }
                for (int i = 0; i < 3; i++) { float b2 = float(i) * 2.0944; m = near2(m, vec2(sdCapsule(h, vec3(cos(b2) * 1.1, sin(b2) * 1.1, 0.0), vec3(0.0, 0.0, 1.0), 0.008), 3.0)); }
            }
            else m.x = min(m.x, abs(h.z) - 0.9);
            if (train < 0.1 && p.z > hoopZ + 0.9 && p.z < hoopZ + 7.0) m = near2(m, vec2((r - 0.018 - 0.006 * sin(p.z * 60.0)) * 0.8, 3.0));
            if (keeper > -5.0) {
                vec3 c = man(), g = p - c;
                if (length(g - vec3(0.0, 0.0, 0.9)) < 1.6) {
                    vec3 out1 = normalize(vec3(c.xy, 0.0)), fwd = vec3(-out1.y, out1.x, 0.0) * -1.0;
                    float bodyD = sdCapsule(g, vec3(0.0, 0.0, 0.25), vec3(0.0, 0.0, 1.20), 0.23 + 0.06 * smoothstep(1.0, 0.2, g.z));
                    bodyD = smin(bodyD, length(g - vec3(0.0, 0.0, 1.56)) - 0.13, 0.08);
                    bodyD = min(bodyD, sdCylinder(g - vec3(0.0, 0.0, 1.62), 0.21, 0.012));
                    for (int i = 0; i < 2; i++) { float sg = i == 0 ? 1.0 : -1.0; bodyD = smin(bodyD, sdCapsule(g, out1 * sg * 0.24 + vec3(0.0, 0.0, 1.22), fwd * 0.42 + out1 * sg * 0.24 + vec3(0.0, 0.0, 1.02), 0.065), 0.05); }
                    m = near2(m, vec2(bodyD, 5.0));
                    vec3 lc = g - fwd * 0.50 - vec3(0.0, 0.0, 1.06); vec3 ln = normalize(fwd * 0.5 + vec3(0.0, 0.0, 1.0));
                    float aa = dot(lc, ln), rr = length(lc - ln * aa);
                    m = near2(m, vec2(max(rr - 0.34, abs(aa) - 0.03), rr > 0.31 ? 4.0 : 7.0));
                }
            }
            return m;
        }
        vec3 light(Ray ray) {
            float t = 0.0; Hit hit; hit.found = false;
            vec3 glow = vec3(0.0);
            for (int i = 0; i < 110; i++) {
                vec3 p = ray.origin + ray.direction * t;
                vec2 m = map(p);
                if (m.x < 0.0006 * t + 0.0006) { hit.found = true; hit.p = p; hit.id = m.y; break; }
                t += m.x * 0.9;
                if (t > 110.0) break;
            }
            vec3 c = vec3(0.0005, 0.0006, 0.0005);
            if (hit.found) {
                hit.t = t; hit.n = normal(hit.p, 0.004 + 0.0004 * t);
                vec3 p = hit.p; Surface s;
                float r = length(p.xy);
                if (hit.id < 1.5) {
                    float course = p.z / 0.6, cz = floor(course), across = atan(p.y, p.x) * RW / 1.3 + 0.5 * mod(cz, 2.0); vec2 id = vec2(floor(across), cz), e = (0.5 - abs(fract(vec2(across, course)) - 0.5)) * vec2(1.3, 0.6);
                    float edge = min(e.x, e.y), stain = fbm(vec3(p.xy * 1.2, p.z * 0.4), 4);
                    s = surface(vec3(0.24, 0.238, 0.225) * (0.55 + 0.5 * hash(id) + 0.6 * stain) * (1.0 - 0.75 * exp(-edge * edge * 2500.0)), 0.62);
                    hit.n = bumped(hit.n, p, 7.0, 0.14);
                } else if (hit.id < 2.5) { s = surface(vec3(0.060, 0.056, 0.050) * (0.7 + 0.6 * noise(p * 9.0)), 0.42, 0.65); hit.n = bumped(hit.n, p, 24.0, 0.06); }
                else if (hit.id < 3.5) s = surface(vec3(0.05, 0.048, 0.045), 0.40, 0.7);
                else if (hit.id < 4.5) s = surface(vec3(0.46, 0.34, 0.17), 0.3, 1.0);
                else if (hit.id < 5.5) s = surface(vec3(0.022, 0.021, 0.018), 0.55);
                else if (hit.id > 7.5) return vec3(1.0, 0.70, 0.36) * 9.0 * fire;
                else s = surface(vec3(0.05, 0.10, 0.08), 0.05);
                float open = hit.id < 1.5 ? clamp(0.25 + map(p + hit.n * 0.30).x * 2.4, 0.0, 1.0) : clamp(0.45 + map(p + hit.n * 0.12).x * 4.5, 0.0, 1.0);
                c = around(s, hit, ray, vec3(0.0018), vec3(0.0022), vec3(0.0012)) * open;
                // Light of the lantern room falls in from the top.
                c += shade(s, hit, ray, normalize(vec3(0.25, 0.15, 1.0)), vec3(0.34, 0.30, 0.24) * exp(-(90.0 - p.z) / 15.0)) * open + s.color * vec3(0.05, 0.045, 0.036) * exp(-(90.0 - p.z) / 20.0) * open;
                // The lamps of the hoop, as a ring of light: three of them stand for all.
                float zh = train > 0.0 ? hoopZ + train * floor((p.z - hoopZ) / train + 0.5) : hoopZ;
                for (int i = 0; i < 3; i++) { float b = float(i) * 2.0944 + 0.4; c += lamp(s, hit, ray, vec3(cos(b) * 0.95, sin(b) * 0.95, zh + 0.25), mix(amber, vec3(1.0, 0.8, 0.55), 0.4) * fire * 0.28, 14.0) * (0.35 + 0.65 * open); }
                if (keeper > -5.0) {
                    vec3 k = man(), out1 = normalize(vec3(k.xy, 0.0)), fwd = vec3(out1.y, -out1.x, 0.0), at = k + fwd * 0.50 - out1 * 0.15 + vec3(0.0, 0.0, 1.35);
                    c += lamp(s, hit, ray, at, mix(amber, vec3(1.0, 0.82, 0.6), 0.5) * 1.0, 7.0) * (0.3 + 0.7 * open);
                    if (hit.id > 4.5 && hit.id < 5.5) c = min(c * 0.25, vec3(0.045, 0.040, 0.032));
                    if (hit.id > 6.5 && hit.id < 7.5) { vec3 lc = p - k - fwd * 0.50 - vec3(0.0, 0.0, 1.06), ln = normalize(fwd * 0.5 + vec3(0.0, 0.0, 1.0)); float rr = length(lc - ln * dot(lc, ln)), ring = fract(rr / 0.044), gr = smoothstep(0.80, 1.0, ring) + smoothstep(0.12, 0.0, ring); vec3 nn = normalize(hit.n + (lc - ln * dot(lc, ln)) / max(rr, 0.01) * (ring - 0.5) * 0.8); vec3 h2 = normalize(normalize(at - p) - ray.direction); c = vec3(0.006, 0.010, 0.008) + green * (0.045 + 0.11 * gr) + amber * (0.035 + 0.035 * ring) * exp(-rr * rr * 30.0) + vec3(1.0, 0.82, 0.56) * (0.7 * pow(max(dot(nn, h2), 0.0), 60.0) + 0.02 * pow(max(dot(nn, h2), 0.0), 8.0)); }
                }
                if (hit.id > 5.5 && hit.id < 6.5) { float rim = pow(1.0 - abs(dot(hit.n, ray.direction)), 2.0); c = amber * fire * (0.10 + 0.55 * rim) + vec3(0.55, 0.60, 0.54) * 0.22 * rim * rim; }
            }
            float far = hit.found ? t : 110.0;
            c *= exp(-far * 0.012);
            if (train < 0.1) for (int i = 0; i < 15; i++) {
                float zl = hoopZ;
                float b = (float(i) + 0.5) / 16.0 * 6.2832 - 3.1416; vec3 at = vec3(cos(b) * 1.1, sin(b) * 1.1, zl + 0.19);
                float flick = 1.0 + 0.10 * sin(time * 11.0 + float(i) * 2.3) * sin(time * 6.1 + float(i));
                vec2 nr = nearRay(ray, at); if (nr.y > 0.0 && nr.y < far + 0.1) c += amber * 0.05 * fire * flick / (1.0 + nr.x * nr.x * 900.0);
            }
            return c;
        }`,
    })
}
