// The telephone wire over the street, with drops of rain, each with the street in it. Centimeters. The wire runs along x.
import { shader, type ShaderCamera } from 'vizmatic/stage'
import { SKY, type V3 } from './world'

/** The street as a direction sees it from five meters over it. Needs toSun, skyAt, storm, then. */
export const STREET = `
        ${SKY}
        const vec3 SUN = vec3(1.0, 0.94, 0.82) * 3.2;
        // ── The street, from five meters over it, as a direction sees it ──
        vec3 world(vec3 d) {
            vec3 c = heaven(d); float s = d.y >= 0.0 ? 1.0 : -1.0; float y = max(abs(d.y), 0.06); float az = d.x / y, el = d.z / y;
            // Far houses and the hall.
            float side = s > 0.0 ? 1.0 : 0.7; float block = floor(az * 2.2 + 0.3), eave = 0.10 + 0.06 * hash(block * 3.7 + s);
            vec3 front = mix(vec3(0.40, 0.41, 0.385), vec3(0.20, 0.225, 0.235), hash(block + 0.4)) * side * (0.75 + 0.35 * smoothstep(-0.05, 0.2, el));
            vec2 wi = vec2(az * 15.0, el * 11.0 + 0.2), id = floor(wi); float hw = hash(id + block * 7.0); front *= 1.0 - 0.25 * smoothstep(0.0, 0.06, fract(el * 11.0 + 0.2)) * step(0.97, fract(el * 11.0 + 0.2)); front = mix(front, mix(vec3(0.05, 0.065, 0.07), vec3(0.30, 0.36, 0.38), step(0.62, hw)), step(abs(fract(wi.x) - 0.5), 0.17) * step(abs(fract(wi.y) - 0.5), 0.32));
            if (az > -1.15 && az < -0.28 && s > 0.0) {
                eave = 0.20; front = vec3(0.40, 0.415, 0.40); vec2 w = vec2(fract(az * 8.0) - 0.5, fract(el * 8.5 + 0.35) - 0.5); front = mix(front, mix(vec3(0.06, 0.08, 0.085), vec3(0.34, 0.40, 0.42), step(0.55, hash(floor(vec2(az * 8.0, el * 8.5 + 0.35))))), step(abs(w.x), 0.18) * step(abs(w.y), 0.35)); front *= 1.0 - 0.3 * step(abs(el - 0.085), 0.006);
                float m = abs(az + 0.70), sir = max(m - 0.020 - 0.028 * clamp((0.375 - el) / 0.03, 0.0, 1.0), abs(el - 0.375) - 0.032);
                if (sir < 0.0) c = vec3(0.80, 0.46, 0.01) * 1.1; if (max(m - 0.004, abs(el - 0.315) - 0.03) < 0.0) c = vec3(0.05);
            } float ridge = eave + 0.075; if (el > eave) front = vec3(0.085, 0.10, 0.115) * (0.8 + 0.4 * hash(floor(vec2(az * 60.0, el * 80.0))));
            c = mix(c, front, smoothstep(0.004, -0.004, el - ridge + (az > -1.15 && az < -0.28 ? 0.0 : 0.10 * abs(fract(az * 2.2 + 0.3) - 0.5))));
            // Chestnuts: a far row that closes the street, then crowns of many boughs, and their trunks.
            for (int i = 0; i < 4; i++) {
                float k = float(i) - 1.0, x = az * (1.05 - 0.22 * k) + k * 1.7 + s * 0.4, id = floor(x), u = fract(x) - 0.5, big = 0.6 + 0.4 * hash(id * 5.1 + k); vec2 w = vec2(az, el);
                float lobes = noise(w * vec2(7.0, 8.0) + k * 3.0), lumps = noise(w * 19.0 + k) + 0.6 * noise(w * 42.0) + 0.5 * noise(w * 95.0), leafy = noise(w * 170.0 + k);
                float d2 = i == 0 ? el - 0.19 - 0.10 * lobes - 0.030 * lumps : length(vec2(u * (0.95 + 0.2 * k), (el - 0.21 + 0.05 * k) * 1.25)) - 0.34 * big - 0.14 * lobes - 0.040 * lumps - 0.012 * leafy + (s > 0.0 && k > 0.5 ? 0.5 * smoothstep(0.42, 0.10, abs(az + 0.20 - 0.1 * k)) : 0.0);
                float lit = smoothstep(-0.6, 1.4, lumps + 1.6 * lobes + 3.0 * (el - 0.18) - 0.9 * u); if (i == 0) lit *= 0.45;
                if (i > 0) c = mix(c, vec3(0.04, 0.036, 0.032), smoothstep(0.004, -0.004, max(abs(u + 0.02 * noise(el * 9.0 + vec2(0.0))) - 0.020, max(el - 0.1, -0.15 - 0.02 * k - el))));
                // Sky shows between the boughs.
                float hole = i == 0 ? 0.0 : smoothstep(0.50, 0.72, noise(w * 30.0 + k * 9.0) + 0.5 * noise(w * 80.0)) * smoothstep(-0.16, -0.02, d2);
                c = mix(c, mix(vec3(0.010, 0.026, 0.012), vec3(0.165, 0.32, 0.055), lit * lit) + vec3(0.45, 0.70, 0.22) * 0.35 * smoothstep(0.35, 0.8, leafy) * lit, smoothstep(0.006, -0.006, d2) * (1.0 - hole));
            }
            // The wet road.
            if (el < -0.02) {
                float far = -5.0 / el; vec2 g = vec2(az * far, far * s); float pool = smoothstep(-0.05, 0.30, fbm(g * vec2(0.42, 0.16) + 3.0, 3));
                // The road mirrors what stands behind it, more where it is far.
                vec3 up = mix(vec3(0.055, 0.085, 0.05), vec3(0.50, 0.57, 0.60), smoothstep(0.10, 0.40, -el * 1.15 + 0.10 * noise(vec2(az * 6.0, 3.0))));
                if (az > -1.15 && az < -0.28 && s > 0.0) up = mix(vec3(0.33, 0.34, 0.33), up, smoothstep(0.16, 0.30, -el));
                vec3 wet = mix(vec3(0.040, 0.046, 0.050) * (0.9 + 0.5 * noise(g * 3.0)), up, (0.22 + 0.55 * pool) * smoothstep(0.75, 0.04, -el) + 0.12 * pool);
                wet = mix(wet, vec3(0.15, 0.155, 0.15) * (0.8 + 0.3 * noise(g * 2.0)), step(abs(abs(g.x + 0.6) - 4.6), 1.2) * 0.8);
                c = mix(c, wet, smoothstep(-0.02, -0.05, el));
            }
            // The booth.
            if (then > 0.5 && s > 0.0) {
                vec2 b = vec2(az - 0.10, el + 0.135) * 1.32; float box = sdBox(b, vec2(0.075, 0.175));
                if (box < 0.0) {
                    vec3 in_ = mix(vec3(0.20, 0.27, 0.25), vec3(0.09, 0.13, 0.11), smoothstep(0.12, -0.1, b.y));
                    in_ = mix(in_, vec3(0.05, 0.055, 0.06), step(b.y, -0.095)); in_ = mix(in_, vec3(0.55), step(0.150, b.y) );
                    float man = min(length((b - vec2(-0.008, 0.075)) * vec2(1.0, 0.8)) - 0.014, sdBox(b - vec2(-0.004, -0.03), vec2(0.026, 0.085)) - 0.006); in_ = mix(in_, vec3(0.030, 0.034, 0.038), smoothstep(0.003, -0.003, man));
                    float bar = min(min(abs(box + 0.004), abs(b.x)) , abs(b.y + 0.02)); in_ = mix(in_, vec3(0.52, 0.56, 0.56), smoothstep(0.009, 0.006, bar)); c = in_;
                }
            } return c;
        }
`
type N = number | ((t: number) => number)
export interface Wire {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** 1: the booth is in the street. 0: it is gone. */
    then?: 0 | 1
    /** A second wire, 0 to 1: how far it is drawn. */
    second?: N
    /** What runs along the wire: where, how wide, how high, how many waves in a centimeter. */
    pulses?: (t: number) => [number, number, number, number][]
    /** The drop nearest to x = 0 lets go: how many centimeters it fell. */
    fell?: N
    share?: number; samples?: number; exposure?: N; sky?: number
}
export function wire(name: string, o: Wire) {
    return shader({
        name, samples: o.samples ?? 24, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.07, vignette: 0.28, glare: 0.05, shutter: 1 / 60,
        uniforms: { toSun: [-0.40, 0.66, 0.64].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: (t: number) => (o.sky ?? 5.8) + 0.010 * t, storm: 0.25, then: o.then ?? 1, second: o.second ?? 0, pulses: o.pulses ?? (() => [[0, 1, 0, 1]]), fell: o.fell ?? 0, share: o.share ?? 0.86 },
        glsl: `
        ${STREET}
        // ── The wire ──
        float still(float x) { return -0.0009 * x * x; }
        float beat(float x) { float s = 0.0; for (int i = 0; i < pulsesCount; i++) { float u = (x - pulses[i].x) / pulses[i].y; s += pulses[i].z * exp(-u * u) * sin((x - pulses[i].x) * pulses[i].w); } return s; }
        // How much a place is in a pulse, and how hard it is.
        vec2 inPulse(float x) { vec2 s = vec2(0.0); for (int i = 0; i < pulsesCount; i++) { float u = (x - pulses[i].x) / (pulses[i].y + 0.5), e = exp(-u * u) * step(0.001, pulses[i].z); s.x = max(s.x, e * pulses[i].z); s.y = max(s.y, e * pulses[i].w * step(0.001, pulses[i].z)); } return s; }
        float sag(float x) { return still(x) + beat(x); }
        // A cable: four strands under one skin of rubber.
        float strand(vec3 p, float r) { float a = atan(p.z, p.y); return length(p.yz) - r - 0.010 * sin(a * 4.0 + p.x * 1.5) + 0.005 * noise(p * vec3(2.0, 5.0, 5.0)); }
        float wires(vec3 p) {
            vec3 q = p; q.z -= sag(p.x); vec2 h = inPulse(p.x); float d = strand(q, 0.34) / (1.0 + 0.9 * h.x * h.y);
            if (second > 0.001) { vec3 w = p - vec3(0.0, 2.6, 2.05 - 6.0 * (1.0 - second)); w.z -= 0.6 * still(p.x * 1.1); d = min(d, strand(w + vec3(1.0, 0.0, 0.0), 0.30)); }
            return d;
        }
        const float CELL = 2.15;
        float one(vec3 p, float id) {
            vec3 h = hash3(vec2(id, 3.0)); if (h.z > share && id != 0.0) return 9.0;
            float x = (id + 0.5 * (h.x - 0.5) * (id == 0.0 ? 0.0 : 1.0)) * CELL, size = id == 0.0 ? 1.0 : 0.60 + 0.42 * h.y * h.y; float drop_ = id == 0.0 ? fell : 0.0;
            vec3 q = (p - vec3(x, 0.0, sag(x) - 0.33 - drop_)) / size; vec2 hard = inPulse(x); q.x += (0.9 * hard.x * sin(time * 9.0 + id) + 0.35 * beat(x + 0.5)) * q.z; q.z *= 1.0 - 0.75 * hard.x; q.xy *= 1.0 + 0.35 * hard.x; float rings_ = 0.017 * min(hard.x * hard.y * 0.9, 1.4) * sin(q.z * 26.0 + time * 45.0);
            float rim = drop_ > 0.02 ? 9.0 : length(q.yz - vec2(0.0, 0.33 / size)) - (0.332 - 0.22 * smoothstep(0.35, 1.3, abs(q.x) * size)) / size; float loose = smoothstep(0.0, 0.4, drop_);
            float u = clamp(-q.z / 0.60, -0.3, 1.0), neck = length(vec3(q.xy, q.z + 0.60 * u)) - mix(0.20, 0.01, loose) - 0.09 * max(u, 0.0);
            float d = smin(neck, length(vec3(q.xy, q.z + 0.66)) - 0.44, mix(0.28, 0.05, loose));
            return ((abs(q.x) * size < 1.6 ? smin(d, rim, 0.12) : d) + rings_) * size;
        }
        float drop(vec3 p) { float id = floor(p.x / CELL + 0.5), u = p.x / CELL - id; float d = one(p, id); if (abs(u) > 0.10) d = min(d, one(p, id + sign(u))); return d; }
        int part = 3;
        vec2 map(vec3 p) {
            vec2 m = vec2(1e3, 0.0); if ((part & 1) != 0) m = vec2(wires(p) * 0.86, 1.0);
            if ((part & 2) != 0) { float b = sdBox(p.yz - vec2(0.0, sag(p.x) - 0.7 - 0.5 * fell), vec2(0.75, 1.35 + 0.5 * fell)); float w = b < 0.3 ? drop(p) * 0.75 : b; if (w < m.x) m = vec2(w, 3.0); }
            return m;
        }
        vec3 rubber(Hit hit, Ray r) {
            vec3 p = hit.p, n = hit.n, v = -r.direction; float streak = fbm(vec3(p.x * 0.5, p.yz * 3.0), 3);
            Surface s = surface(mix(vec3(0.020, 0.021, 0.023), vec3(0.055, 0.056, 0.055), smoothstep(-0.2, 0.4, streak)), 0.26);
            float f = fresnel(max(dot(n, v), 0.0), 0.05);
            return shade(s, hit, r, toSun, SUN) + s.color * mix(vec3(0.20, 0.26, 0.20), vec3(0.75, 0.83, 0.88), 0.5 + 0.5 * n.z) + f * 0.75 * world(reflect(r.direction, n));
        }
        vec3 wetDrop(vec3 p, vec3 n, vec3 d) {
            float f = fresnel(max(dot(n, -d), 0.0), 0.02); vec3 r = reflect(d, n), up = world(r);
            up = mix(up, vec3(0.02), smoothstep(0.45, 0.75, r.z) * step(fell, 0.05)); vec3 q = p - n * 0.004, k = refract(d, n, 0.752), c = vec3(0.0); float left = 1.0;
            for (int b = 0; b < 2; b++) {
                float t = 0.01; bool dark = false; vec3 x = q;
                for (int i = 0; i < 20; i++) { x = q + k * t; if (wires(x) < 0.0) { dark = true; break; } float s = -drop(x); if (s < 0.0015) break; t += max(s * 0.95, 0.003); }
                if (dark) { c += left * (vec3(0.012, 0.013, 0.014) + 0.05 * world(reflect(d, n))); left = 0.0; }
                else {
                    vec3 m = normalize(vec3(drop(x + vec3(0.003, 0, 0)) - drop(x - vec3(0.003, 0, 0)), drop(x + vec3(0, 0.003, 0)) - drop(x - vec3(0, 0.003, 0)), drop(x + vec3(0, 0, 0.003)) - drop(x - vec3(0, 0, 0.003))));
                    vec3 o = refract(k, -m, 1.33);
                    if (dot(o, o) > 0.0) {
                        float g = fresnel(abs(dot(o, m)), 0.02);
                        vec3 w = mix(world(o), vec3(0.025), smoothstep(0.75, 0.95, o.z) * step(fell, 0.05)) + vec3(1.0, 0.95, 0.85) * pow(max(dot(o, toSun), 0.0), 420.0) * 34.0;
                        c += left * w * (1.0 - g); left *= g;
                    } q = x - m * 0.004; k = reflect(k, -m);
                }
            } return c * (1.0 - f) + up * f + pow(max(dot(r, toSun), 0.0), 1200.0) * 80.0;
        }
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.014) * 1.05; }
        vec3 light(Ray ray) {
            part = 3; Hit hit = march(ray, 60.0, 170); vec3 c; if (!hit.found) c = world(ray.direction);
            else if (hit.id > 2.5) c = wetDrop(hit.p, hit.n, ray.direction);
            else { part = 1; c = rubber(hit, ray); }
            return grade(c);
        }`,
    })
}
