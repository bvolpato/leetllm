// The siren on the roof, after rain, and one drop on its rim. The near point of the rim is at 0, 0, 0. A unit is a centimeter.
import { shader, type ShaderCamera } from 'vizmatic/stage'
import { SKY, type V3 } from './world'

export interface Siren {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** How far the drop swings and how long it hangs: it trembles with what is below. */
    tremble?: (t: number) => number
    /** The cord was cut. Before the shears it goes on down to the machine. */
    cut?: boolean
    /** The drop lets go: how many centimeters it fell. */
    fell?: (t: number) => number
    samples?: number
    exposure?: number
}
export function siren(name: string, o: Siren) {
    return shader({
        name, samples: o.samples ?? 24, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.07, vignette: 0.25, glare: 0.06, shutter: 1 / 60,
        uniforms: { toSun: [-0.80, -0.20, 0.56].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: (t: number) => 7.2 + 0.010 * t, storm: 1, tremble: o.tremble ?? (() => 0), fell: o.fell ?? (() => 0), cut: o.cut === false ? 0 : 1 },
        glsl: `
        ${SKY}
        const vec3 SUN = vec3(1.0, 0.94, 0.82) * 3.2;
        const vec3 AXIS = vec3(0.0, 13.0, 0.0);
        // ── The square around the roof ──
        vec3 world(vec3 d) {
            vec3 c = heaven(d); float az = atan(d.x, d.y), el = d.z;
            // The houses on the other side, and a steeple.
            float block = floor(az * 6.0), eave = 0.052 + 0.030 * hash(block * 3.7), ridge = eave + 0.045 * (1.0 - 1.3 * abs(fract(az * 6.0) - 0.5));
            vec3 wall_ = mix(vec3(0.30, 0.31, 0.295), vec3(0.17, 0.19, 0.20), hash(block + 0.4));
            vec3 house = mix(wall_, vec3(0.05, 0.065, 0.075), step(abs(fract(az * 42.0) - 0.5), 0.22) * step(abs(fract(el * 42.0) - 0.5), 0.30));
            if (el > eave) house = vec3(0.105, 0.122, 0.140);
            c = mix(c, mix(house, vec3(0.50, 0.58, 0.60), 0.12), smoothstep(0.003, -0.003, el - ridge));
            float sx = abs(az - 0.30), tower = max(sx - 0.024, el - 0.135), spire = max(sx - 0.030 * clamp((0.245 - el) / 0.11, 0.0, 1.0), 0.128 - el);
            c = mix(c, vec3(0.50, 0.51, 0.49), smoothstep(0.002, -0.002, tower)); c = mix(c, vec3(0.10, 0.125, 0.145), smoothstep(0.002, -0.002, max(spire, el - 0.245)));
            // Crowns of chestnuts, lit from the side of the sun.
            for (int i = 0; i < 3; i++) {
                float k = float(i), top = 0.050 - 0.075 * k + 0.042 * noise(vec2(az * (4.0 + k), k * 7.0)) + 0.030 * noise(vec2(az * 11.0, k * 3.0 + 1.0));
                float edge = el - top - 0.010 * noise(vec2(az, el) * 60.0); if (edge > 0.004) continue;
                float lump = noise(vec2(az * 9.0 + k * 3.0, el * 16.0 + k)) + 0.7 * noise(vec2(az * 27.0, el * 34.0 + k * 5.0)) + 0.5 * noise(vec2(az * 80.0, el * 90.0));
                float lit = smoothstep(-0.75, 0.95, lump + 8.0 * (el - top + 0.06) * 0.5);
                vec3 g = mix(vec3(0.012, 0.034, 0.016), mix(vec3(0.050, 0.130, 0.028), vec3(0.185, 0.350, 0.070), lit), lit * lit);
                g += vec3(0.8, 0.9, 0.85) * smoothstep(0.80, 0.95, noise(vec2(az * 110.0, el * 110.0 + k))) * 0.5;
                c = mix(c, mix(g, vec3(0.50, 0.61, 0.60), 0.17 - 0.07 * k), smoothstep(0.004, -0.004, edge));
            }
            // The wet square far below.
            float low = -0.27 + 0.03 * noise(az * 5.0 + vec2(0.0));
            vec3 wet = mix(vec3(0.07, 0.08, 0.085), vec3(0.66, 0.72, 0.72), smoothstep(-0.1, 0.5, noise(vec2(az * 8.0, el * 30.0)) + 0.4 * noise(vec2(az * 30.0, el * 80.0))));
            return mix(c, wet, smoothstep(0.02, -0.02, el - low));
        }
        // ── The siren ──
        float bell(float z) { float u = clamp(1.0 - z / 8.5, 0.0, 1.0); return 6.6 + 6.4 * u * sqrt(u) * (0.75 + 0.25 * u); }
        // Around the axis: the angle, with 0 at the eye, the distance from the axis, the height.
        vec3 round_(vec3 p) { p -= AXIS; return vec3(atan(p.x, -p.y), length(p.xy), p.z); }
        // Rain on paint: caps of water. x is how high, y how far from the middle of the drop.
        vec2 beads(vec2 u, float cell, float seed, float share, float most) {
            vec2 c = floor(u / cell), g = u / cell - c - 0.5, best = vec2(0.0, 1.0);
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
                vec2 o = vec2(float(i), float(j)); vec3 h = hash3(vec3(c + o, seed)); if (h.z > share) continue;
                float r = most * (0.35 + 0.65 * h.z / share * fract(h.x * 17.0)); vec2 q = g - o - (h.xy - 0.5) * 0.75;
                float a = atan(q.y, q.x), k = length(q) / (r * (1.0 + 0.10 * sin(2.0 * a + h.x * 9.0) + 0.06 * sin(3.0 * a + h.y * 20.0)));
                if (k < 1.0) { float z = r * cell * 0.46 * pow(1.0 - k * k, 0.70); if (z > best.x) best = vec2(z, k); }
            } return best;
        }
        vec2 rainAt(vec3 q) {
            float along = q.z < 0.5 ? (q.z - 0.5) * 1.6 : q.z < 8.5 ? (q.z - 0.5) * 1.45 : q.z + 3.0;
            float wide = q.z < 8.5 ? mix(13.0, 6.6, clamp(q.z / 8.5, 0.0, 1.0)) : q.y;
            // Around the rim the cells stay where they are, and higher they get narrow.
            vec2 u = vec2(q.x * 10.5, along); vec2 a = beads(u, 1.05, 3.0, 0.52, 0.40), b = beads(u, 0.42, 8.0, 0.62, 0.40), c = beads(u, 0.17, 12.0, 0.45, 0.36);
            a.x *= 1.0 - 0.75 * smoothstep(2.5, 6.0, q.z); b.x *= 1.0 - 0.5 * smoothstep(5.0, 10.0, q.z); c.x *= 1.0 - smoothstep(1.0, 3.5, q.z);
            if (b.x > a.x) a = b; return a.x > c.x ? a : c;
        }
        float ports(vec3 q) { float a = mod(q.x + 0.262, 0.5236) - 0.2618; return sdRoundBox(vec2(a * 6.6, q.z - 13.0), vec2(1.05, 2.5), 0.35); }
        float body(vec3 p) {
            vec3 q = round_(p); float u = clamp(1.0 - q.z / 8.5, 0.0, 1.0), sl = 6.4 / 8.5 * (1.5 * sqrt(u) * 0.75 + 2.5 * u * sqrt(u) * 0.25);
            float skin = (q.y - bell(q.z)) / sqrt(1.0 + sl * sl); float d = max(abs(skin + 0.12) - 0.12, max(-q.z, q.z - 8.6));
            d = smin(d, length(vec2(q.y - 13.0, q.z)) - 0.40, 0.35);
            // A flange with bolts, the drum, its cap.
            float drum = max(q.y - 6.55, abs(q.z - 13.0) - 4.6); drum = smax(drum, -max(ports(q), 5.4 - q.y), 0.10); d = smin(d, drum, 0.25);
            d = smin(d, sdRoundBox(vec2(q.y - 6.6, q.z - 8.75), vec2(0.95, 0.28), 0.12), 0.12); float b = mod(q.x + 0.1309, 0.2618) - 0.1309;
            vec3 bolt = vec3(b * 7.15, q.y - 7.12, q.z - 9.05);
            d = min(d, max(max(abs(bolt.x) * 0.866 + abs(bolt.y) * 0.5, abs(bolt.y)) - 0.24, abs(bolt.z) - 0.20) - 0.03);
            float cap = max(sdEllipsoid(vec3(0.0, q.y, q.z - 16.9), vec3(9.2, 9.2, 4.6)), 16.9 - q.z);
            cap = smin(cap, length(vec2(q.y - 9.1, q.z - 16.9)) - 0.30, 0.2); d = min(d, cap); return d;
        }
        // A hanging drop: water that climbs the rim, a neck, a belly.
        float drop(vec3 p) {
            vec3 q = round_(p); float rim = fell > 0.02 ? 9.0 : length(vec2(q.y - 13.0, q.z)) - 0.385; p.z += fell; if (fell > 0.02) { p.z += 0.385; float s = length(vec3(p.xy, (p.z + 0.80) * (p.z > -0.80 ? 0.72 : 1.0))) - 0.46; return s; }
            p.z += 0.385; p.x += (0.10 * tremble) * p.z;
            // A cone with round ends, from the rim into the belly.
            float u = clamp(-p.z / 0.80, -0.3, 1.0), neck = length(vec3(p.xy, p.z + 0.80 * u)) - 0.215 - 0.09 * max(u, 0.0);
            float d = smin(neck, length(vec3(p.xy, p.z + 0.83)) - 0.46, 0.30); return smin(d, rim, 0.30);
        }
        // The arm of the siren, and the cord that was cut.
        vec2 cord(vec3 p) {
            float arm = sdCapsule(p, vec3(6.8, 12.0, 9.6), vec3(14.6, 11.0, 9.4), 0.30); arm = min(arm, length(p - vec3(14.6, 11.0, 9.4)) - 0.48);
            vec3 c = p - vec3(14.6, 11.0, 0.0); float low_ = min(max(9.0 - c.z, 0.0), 22.0); c.x -= 0.25 * sin(low_ * 0.22) + 0.00018 * low_ * low_ * low_;
            float a = atan(c.y, c.x), d = max(length(c.xy) - 0.27 - 0.025 * sin(a * 3.0 + c.z * 9.0), max(c.z - 9.2, mix(-60.0, 4.0, cut) - c.z));
            // Its end: threads.
            if (cut > 0.5 && c.z < 4.8) for (int i = 0; i < 7; i++) { float k = float(i) * 0.9; vec3 e = vec3(cos(k), sin(k), 0.0) * (0.16 + 0.12 * hash(k)); d = min(d, sdCapsule(c, vec3(e.xy * 0.6, 4.3), vec3(e.xy * 2.4 + vec2(0.1, 0.0), 3.1 - 0.8 * hash(k + 2.0)), 0.045)); }
            return arm < d ? vec2(arm, 4.0) : vec2(d * 0.8, 5.0);
        }
        int part = 3; bool rain = true;
        vec2 map(vec3 p) {
            vec2 m = vec2(1e3, 0.0);
            if ((part & 1) != 0) {
                float d = body(p); if (d < 0.20 && rain) d -= rainAt(round_(p)).x; m = vec2(d * 0.75, 1.0); vec3 q = round_(p);
                // What is in the ports: a rotor with blades.
                float rot = q.y - 4.2, bl = abs(mod(q.x + 0.1, 0.5236) - 0.2618) * q.y - 0.12; rot = min(rot, max(bl, q.y - 5.2));
                rot = max(rot, abs(q.z - 13.0) - 4.0); if (rot < m.x) m = vec2(rot, 2.0);
                vec2 k = p.x > 6.0 ? cord(p) : vec2(max(p.x * -1.0 + 6.6, 0.5), 5.0); if (k.x < m.x) m = k;
            }
            if ((part & 2) != 0) { float w = drop(p); if (w < m.x) m = vec2(w, 3.0); }
            return m;
        }
        vec3 paintAt(vec3 p, vec3 q, out float rough, out float bare) {
            float fine_ = fbm(p * 1.1, 4), big = fbm(p * 0.22 + 3.0, 4); vec3 c = vec3(0.78, 0.445, 0.008) * (0.86 + 0.34 * big + 0.08 * fine_);
            // Streaks that rain left on the way down.
            float run = fbm(vec2(q.x * 24.0, q.z * 0.16), 4); c *= 1.0 - 0.42 * smoothstep(0.0, 0.40, run) * smoothstep(0.3, 3.0, q.z);
            // Chips on the rim and under the bolts: gray primer, and rust.
            float near_ = max(smoothstep(1.1, 0.0, abs(q.z)), smoothstep(0.8, 0.0, abs(q.z - 8.7)));
            float chip = fbm(p * 2.4 + 9.0, 5) - 0.50 + 0.22 * near_; bare = smoothstep(0.0, 0.015, chip);
            c = mix(c, mix(vec3(0.34, 0.33, 0.30), vec3(0.22, 0.085, 0.030), smoothstep(0.01, 0.07, chip)), bare);
            c = mix(c, vec3(0.60, 0.22, 0.03), 0.45 * smoothstep(-0.07, 0.0, chip) * (1.0 - bare) * near_); rough = mix(0.24 + 0.14 * big, 0.75, bare); return c;
        }
        vec3 metal(Hit hit, Ray r) {
            vec3 p = hit.p, q = round_(p), v = -r.direction; vec3 out_ = vec3(sin(q.x), -cos(q.x), 0.0);
            if (hit.id > 3.5) {
                Surface s = surface(vec3(0.16, 0.17, 0.18), 0.4); if (hit.id > 4.5) s = surface(vec3(0.80, 0.47, 0.012) * (0.75 + 0.3 * noise(p * 9.0)), 0.85);
                return shade(s, hit, r, toSun, SUN) + s.color * mix(vec3(0.22, 0.30, 0.20), vec3(0.75, 0.82, 0.88), 0.5 + 0.5 * hit.n.z) * 0.6 + fresnel(max(dot(hit.n, v), 0.0), 0.04) * (1.0 - s.rough) * world(reflect(r.direction, hit.n));
            }
            if (hit.id > 1.5 || (q.z > 10.0 && q.z < 16.0 && q.y < 6.35)) {
                Surface s = surface(vec3(0.028, 0.032, 0.036), 0.45); float in_ = smoothstep(4.0, 6.5, q.y);
                return s.color * vec3(0.5, 0.55, 0.5) * in_ + shade(s, hit, r, toSun, SUN) * shadow(p + hit.n * 0.05, toSun, 20.0, 0.02, 20) + 0.5 * fresnel(max(dot(hit.n, v), 0.0), 0.06) * world(reflect(r.direction, hit.n)) * in_ * in_;
            } vec2 bead = rainAt(q); float rough, bare; vec3 c = paintAt(p, q, rough, bare);
            float e = 0.04; vec3 nb = normalize(vec3(body(p + vec3(e, 0, 0)) - body(p - vec3(e, 0, 0)), body(p + vec3(0, e, 0)) - body(p - vec3(0, e, 0)), body(p + vec3(0, 0, e)) - body(p - vec3(0, 0, e))));
            bool wet = bead.x > 0.003; vec3 n = wet ? hit.n : nb;
            if (!wet) n = normalize(n + 0.012 * vec3(noise(p * 5.0), noise(p * 5.0 + 4.0), noise(p * 5.0 + 8.0)) + bare * 0.05 * vec3(noise(p * 30.0), noise(p * 30.0 + 4.0), noise(p * 30.0 + 8.0)));
            rain = false; float lit = shadow(p + nb * 0.10, toSun, 40.0, 0.02, 26), open = occlusion(p, nb, 1.6);
            // Sky from above, green and the wet square from below.
            vec3 amb = mix(mix(vec3(0.16, 0.24, 0.12), vec3(0.52, 0.60, 0.56), smoothstep(-0.6, 0.1, nb.z)), vec3(0.86, 0.94, 1.0), smoothstep(0.0, 0.9, nb.z)) * 0.60 * open;
            amb *= 0.75 + 0.35 * dot(nb, vec3(-0.7, 0.1, 0.0)); vec3 base = c * (SUN * 0.78 * max(dot(nb, toSun), 0.0) * lit + amb);
            vec3 d = reflect(r.direction, n); float f = fresnel(max(dot(n, v), 0.0), wet ? 0.025 : 0.04); vec3 mirror = world(d) * mix(0.35, 1.0, open);
            if (wet) {
                // A drop is a lens: dark where it looks to the light, bright on the other side, with a small sun in it.
                vec3 tilt = n - nb * dot(n, nb), s = normalize(toSun - nb * dot(toSun, nb) + vec3(0.0, 0.0, 0.3)); float side = dot(tilt, s);
                base *= 0.60 + 0.95 * smoothstep(0.30, -0.75, side) * (0.4 + 0.6 * lit) - 0.30 * smoothstep(0.80, 1.0, bead.y);
                float spark = pow(max(dot(d, toSun), 0.0), 500.0) * 40.0 * lit / (1.0 + 0.5 * max(hit.t - 10.0, 0.0) * max(hit.t - 10.0, 0.0));
                return base * (1.0 - f) + mirror * f * 1.2 + spark * vec3(1.0, 0.96, 0.88);
            } vec3 shine = shade(surface(vec3(0.0), rough), n, v, toSun, SUN) * lit; return base * (1.0 - f) + shine * 0.7 + mirror * f * (1.0 - rough) * (1.0 - bare);
        }
        vec3 wetDrop(vec3 p, vec3 n, vec3 d) {
            float f = fresnel(max(dot(n, -d), 0.0), 0.02); vec3 r = reflect(d, n), up = world(r);
            // Over the drop is the lip, and it is yellow.
            up = mix(up, vec3(0.62, 0.37, 0.012) * 0.8, smoothstep(0.25, 0.65, r.z)); vec3 q = p - n * 0.004, k = refract(d, n, 0.752), c = vec3(0.0); float left = 1.0;
            for (int b = 0; b < 2; b++) {
                float t = 0.01; bool paint_ = false; vec3 x = q;
                for (int i = 0; i < 22; i++) {
                    x = q + k * t;
                    if (body(x) < 0.0) { paint_ = true; break; }
                    float s = -drop(x); if (s < 0.0015) break; t += max(s * 0.95, 0.003);
                }
                if (paint_) { c += left * vec3(0.78, 0.445, 0.008) * mix(vec3(0.13, 0.15, 0.12), vec3(1.2), smoothstep(-0.34, 0.15, x.z + 0.3 * x.y)); left = 0.0; break; }
                vec3 m = normalize(vec3(drop(x + vec3(0.002, 0, 0)) - drop(x - vec3(0.002, 0, 0)), drop(x + vec3(0, 0.002, 0)) - drop(x - vec3(0, 0.002, 0)), drop(x + vec3(0, 0, 0.002)) - drop(x - vec3(0, 0, 0.002))));
                vec3 o = refract(k, -m, 1.33);
                if (dot(o, o) > 0.0) {
                    float g = fresnel(abs(dot(o, m)), 0.02); vec3 w = world(o);
                    // Above, the drop looks at the lip.
                    w = mix(w, vec3(0.62, 0.37, 0.012) * 0.8, smoothstep(0.35, 0.75, o.z));
                    w += vec3(1.0, 0.95, 0.85) * pow(max(dot(o, toSun), 0.0), 500.0) * 30.0; c += left * w * (1.0 - g); left *= g;
                } q = x - m * 0.004; k = reflect(k, -m); if (left < 0.02) break;
            } float spark = pow(max(dot(r, toSun), 0.0), 1400.0) * 90.0; return c * (1.0 - f) + up * f + spark;
        }
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.014) * 1.05; }
        vec3 light(Ray ray) {
            part = 3; rain = true; Hit hit = march(ray, 60.0, 96); if (!hit.found) return grade(world(ray.direction));
            if (hit.id > 2.5 && hit.id < 3.5) { vec3 n = hit.n; vec3 c = wetDrop(hit.p, n, ray.direction); return grade(c); }
            part = 1; return grade(metal(hit, ray));
        }`,
    })
}
