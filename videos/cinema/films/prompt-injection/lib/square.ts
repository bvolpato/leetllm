// The square before the town hall: chestnuts in two rows, the siren on the roof, wet stones. When the siren sounds, every tree drops its rain. Meters.
import { shader, type ShaderCamera } from 'vizmatic/stage'
import { CROWN, branches } from './leaves'
import { SKY, type V3 } from './world'

type N = number | ((t: number) => number)
export interface Square {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** Seconds since the rain let go. Less than 0: it hangs. */
    fall?: N
    /** 1: a woman with flowers stands on the square. 2: a man with a hat, and a letter behind his back. */
    woman?: N
    sky?: number; samples?: number; exposure?: N
}
export function square(name: string, o: Square) {
    return shader({
        name, samples: o.samples ?? 16, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.07, vignette: 0.3, glare: 0.05, shutter: 1 / 60,
        uniforms: { toSun: [-0.40, 0.66, 0.64].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: (t: number) => (o.sky ?? 2.2) + 0.012 * t, storm: 0.85, fall: o.fall ?? -1, woman: o.woman ?? 0 },
        textures: { twig: branches() },
        glsl: `
        ${SKY}
        float fine; const vec3 SUN = vec3(1.0, 0.93, 0.80) * 3.1; float crown(vec3 p, float seed); float shine(vec3 p, float seed);
        vec2 disc(int k) { float a = 6.2832 * random(k), r = sqrt(random(k + 1)); return r * vec2(cos(a), sin(a)); }
        ${CROWN}
        // ── The trees: two rows, five in each. ──
        const float FIRST = 7.0, STEP_ = 4.6;
        // The crown of the tree whose trunk is nearest: how far a place is outside of it.
        float tree(vec3 p, float row, float side) {
            vec2 at = vec2(side * (5.4 + 0.5 * hash(row * 3.1 + side)), FIRST + row * STEP_); vec3 q = p - vec3(at, 5.9 + 0.5 * hash(row + side * 7.0)); q.y *= 0.9;
            return length(q / vec3(3.5, 3.5, 3.0)) - 1.0 + 0.16 * noise(p * 0.55);
        }
        float crown(vec3 p, float seed) {
            if (seed > 20.0) { float low_ = 2.35 - 0.6 * smoothstep(0.4, 2.2, abs(p.x)); return p.z < low_ - 0.5 ? -1.0 : 0.6 * smoothstep(-0.2, 0.5, p.z - low_ + 0.4 * noise(vec2(p.x, seed))); }
            float row = floor(seed), d = min(tree(p, row, -1.0), tree(p, row, 1.0)); if (d > 0.30) return -1.0; return smoothstep(0.12, -0.22, d);
        }
        float shine(vec3 p, float seed) {
            if (seed > 20.0) return 0.8;
            // The sun is behind: the edges of a crown are full of light, its middle is dark.
            float row = floor(seed), d = min(tree(p, row, -1.0), tree(p, row, 1.0));
            return mix(0.05, 1.45, smoothstep(-0.48, 0.06, d + 0.14 * noise(p.xz * 0.9))) * (0.45 + 0.7 * smoothstep(3.0, 8.0, p.z));
        }
        vec3 hall(vec3 p) {
            // Pale stone, tall windows, a door, a cornice, a roof of wet slate.
            vec2 q = p.xz; float bay = 2.7, i = floor(q.x / bay + 0.5); q.x -= i * bay;
            if (p.z > 8.6) {
                float lap = fract(p.z * 4.0), row = floor(p.z * 4.0), id = hash(vec2(floor(p.x * 3.4 + 0.5 * mod(row, 2.0)), row));
                vec3 slate = mix(vec3(0.050, 0.062, 0.074), vec3(0.24, 0.28, 0.31), id * id * (0.35 + 0.5 * smoothstep(-0.2, 0.5, fbm(p.xz * 0.5, 3)))) * (0.75 + 0.35 * lap);
                vec2 u = q - vec2(0.0, 9.5);
                float house = max(sdBox(u, vec2(0.60, 0.72)), abs(u.x) * 0.55 + u.y - 0.88), hole = max(sdBox(u - vec2(0.0, -0.08), vec2(0.34, 0.52)), length(u - vec2(0.0, 0.10)) - 0.60);
                slate = mix(slate, vec3(0.25, 0.265, 0.26) * (u.x < -0.36 ? 1.4 : 0.8), smoothstep(0.03, -0.03, house));
                return mix(slate, vec3(0.05, 0.065, 0.07), smoothstep(0.02, -0.02, hole));
            } float win = min(sdBox(q - vec2(0.0, 6.0), vec2(0.52, 1.35)), sdBox(q - vec2(0.0, 1.9), vec2(0.56, 1.45)));
            vec3 stone = vec3(0.34, 0.355, 0.35) * (0.84 + 0.26 * noise(q * vec2(0.9, 2.0) + i) + 0.10 * fbm(p.xz * 2.0, 3)) * (1.0 - 0.12 * smoothstep(0.06, 0.0, abs(fract(q.y * 2.2) - 0.5) - 0.44));
            stone *= 1.0 - 0.45 * smoothstep(0.02, 0.10, q.y - 8.3) + 0.35 * smoothstep(0.05, 0.0, abs(q.y - 8.5) - 0.06);
            stone *= (1.0 - 0.30 * smoothstep(0.05, 0.0, abs(q.y - 4.1) - 0.05)) * (0.72 + 0.28 * smoothstep(0.0, 2.5, q.y));
            stone += 0.08 * smoothstep(0.03, -0.03, abs(win - 0.11) - 0.06);
            vec3 pane = mix(vec3(0.030, 0.042, 0.044), vec3(0.20, 0.25, 0.27), smoothstep(-0.1, 0.5, noise(floor(vec2(q.x / 0.35, q.y / 0.55) + i * 7.0) * 0.7 + 0.3 * noise(q))));
            float bars = min(abs(fract(q.x / 0.347 + 0.5) - 0.5) * 0.347, abs(fract(q.y / 0.54) - 0.5) * 0.54);
            pane = mix(vec3(0.36, 0.38, 0.37), pane, smoothstep(0.012, 0.035, bars)); vec3 c = mix(stone, pane, smoothstep(0.03, -0.03, win));
            float door = max(sdBox(p.xz - vec2(0.0, 1.5), vec2(0.85, 1.6)), -9.0);
            c = mix(c, vec3(0.30, 0.31, 0.30), smoothstep(0.03, -0.03, door - 0.22)); c = mix(c, vec3(0.018, 0.030, 0.026) * (1.0 + 2.0 * smoothstep(0.02, 0.0, abs(abs(p.x) - 0.42) - 0.02)), smoothstep(0.02, -0.02, door));
            return c;
        }
        // The siren: a bell, a drum with slots, a cap, on a mast.
        void siren(vec2 m, float edge, inout vec3 c) {
            float side = clamp(0.5 - m.x * 0.9, 0.0, 1.0);
            float bell = max(abs(m.x) - 0.36 - 0.46 * pow(clamp(1.0 - m.y / 0.50, 0.0, 1.0), 1.7), abs(m.y - 0.25) - 0.25), drum = sdBox(m - vec2(0.0, 0.74), vec2(0.34, 0.26)), cap = max(length(vec2(m.x, (m.y - 0.98) * 1.8)) - 0.52, 0.98 - m.y);
            float y = min(min(bell, drum), min(cap, sdBox(m, vec2(0.83, 0.04)))); vec3 yel = vec3(0.80, 0.455, 0.008) * mix(0.30, 1.05, side) * (m.y < 0.0 ? 0.6 : 1.0);
            yel = mix(yel, vec3(0.03), smoothstep(edge, -edge, max(abs(mod(m.x + 0.09, 0.18) - 0.09) - 0.042, abs(m.y - 0.74) - 0.18)));
            c = mix(c, vec3(0.06), smoothstep(edge, -edge, min(sdBox(m - vec2(0.0, -0.75), vec2(0.07, 0.75)), sdSegment(m, vec2(0.0, -0.30), vec2(0.55, -1.4)) - 0.03)));
            c = mix(c, yel, smoothstep(edge, -edge, y));
        }
        vec3 behind(Ray r) {
            vec3 d = r.direction, c = heaven(d) * 0.62; float k = (36.0 - r.origin.y) / d.y; vec3 p = r.origin + d * k;
            if (k > 0.0) {
                // Far trees and roofs beside the hall.
                float crest = 4.6 + 1.7 * noise(vec2(p.x * 0.16 + 5.0, 1.0)) + 1.3 * noise(vec2(p.x * 0.55, 2.0)) + 0.8 * fbm(p.xz * 1.1, 4);
                vec3 green = mix(vec3(0.018, 0.042, 0.022), vec3(0.125, 0.235, 0.045), smoothstep(-0.25, 0.45, fbm(p.xz * vec2(0.9, 1.2), 4) + 0.16 * (p.z - crest + 1.4)));
                c = mix(c, mix(green * 0.7, vec3(0.30, 0.38, 0.39), 0.22), smoothstep(0.1, -0.1, p.z - crest));
                k = (32.0 - r.origin.y) / d.y; p = r.origin + d * k; float e = k * fine; siren(p.xz - vec2(0.0, 12.6), e, c);
                float roof = max(abs(p.x) - 10.9 + 0.55 * max(p.z - 8.6, 0.0), p.z - 11.2);
                if (roof < 0.0) c = mix(hall(p) * vec3(0.50, 0.52, 0.54), vec3(0.40, 0.48, 0.50), 0.07);
            } return c;
        }
        // ── Rain that leaves the trees ──
        const float G = 9.8;
        // Drops and veils on the plane y = at: rgb is light, a is cover.
        vec4 curtain(Ray r, float t, float at, float row, float dense) {
            float k = (at - r.origin.y) / r.direction.y; if (k < 0.0 || k > t || fall < 0.0) return vec4(0.0); vec3 p = r.origin + r.direction * k;
            if (p.z < 0.0 || p.z > 9.0) return vec4(0.0); vec4 sum = vec4(0.0); float wide = max(k * fine, 0.0015);
            for (int lay = row > 2.5 && row < 8.0 ? 1 : 0; lay < 3; lay++) {
                float f = float(lay), cw = lay == 0 ? 0.030 : lay == 1 ? 0.055 : 0.110, ci = floor(p.x / cw + 0.37 * f), x = (p.x / cw + 0.37 * f - ci - 0.5) * cw;
                for (int j = 0; j < 4; j++) {
                    vec3 h = hash3(vec3(ci, float(j) + 4.0 * f, row * 7.0 + at));
                    float z0 = 3.0 + 4.6 * h.x, env = min(tree(vec3(p.x, at, z0), row, -1.0), tree(vec3(p.x, at, z0), row, 1.0));
                    if (row > 8.0) env = -0.5 + 0.4 * noise(vec2(p.x * 1.2, at)); if (env > 0.0) continue;
                    float u = fract(h.y * 57.0), tau = fall - (u < 0.7 ? 0.16 * u : 0.11 + 6.0 * (u - 0.7) * (u - 0.7) * 2.2); if (tau < 0.0) continue;
                    float z = z0 - 0.5 * G * tau * tau, len = G * tau / 60.0 * 0.6 + 0.012 + 0.02 * f, rad = (lay == 0 ? 0.0018 : lay == 1 ? 0.0032 : 0.0055) * (0.6 + 0.8 * h.y);
                    float dx = abs(x - (h.z - 0.5) * cw * 0.7), dz = max(abs(p.z - z) - len, 0.0);
                    float a = smoothstep(rad + wide, rad - wide * 0.5, length(vec2(dx, dz * 0.3))) * clamp(rad * 2.0 / wide, 0.12, 1.0);
                    // Each drop has the sun in it from behind.
                    sum += vec4(vec3(0.75, 0.82, 0.82) * 0.5 + SUN * 0.95 * smoothstep(0.35, 0.9, h.z), 1.0) * a * dense;
                }
            }
            // The front of the fall, where the water is thick, and the mist behind it.
            float top = 6.4 - 0.5 * G * fall * fall + 0.8 * noise(vec2(p.x * 1.6, row + at)) + 0.35 * noise(vec2(p.x * 7.0, at)), env = min(tree(vec3(p.x, at, 5.6), row, -1.0), tree(vec3(p.x, at, 5.6), row, 1.0));
            if (row > 8.0) env = -0.4 + 0.5 * noise(vec2(p.x * 0.9, at));
            float lane = 0.5 + 0.5 * noise(vec2(p.x * 16.0, (p.z + 0.5 * G * fall * fall) * 0.8 + at)) + 0.35 * noise(vec2(p.x * 46.0, (p.z + 0.5 * G * fall * fall) * 1.1));
            float veil = smoothstep(0.02, -0.25, env) * lane * (0.55 * smoothstep(1.4, 0.0, abs(p.z - top - 0.5)) + 0.22 * smoothstep(0.0, 1.5, p.z - top) * exp(-fall * 0.7)) * smoothstep(0.0, 0.15, fall) * dense;
            // What it makes of the ground.
            float hit = fall - 0.98, jump = smoothstep(0.0, 0.10, hit) * exp(-max(hit, 0.0) * 1.1), crest = 0.05 + 0.22 * jump * (0.5 + 0.5 * noise(vec2(p.x * 9.0, floor(fall * 18.0) + at)));
            veil += 0.75 * jump * smoothstep(crest, 0.0, p.z) * smoothstep(0.1, -0.3, env - 0.1) * (0.5 + 0.5 * noise(vec2(p.x * 40.0, p.z * 30.0 - fall * 40.0)));
            sum += vec4((vec3(0.62, 0.70, 0.70) * 0.75 + SUN * 0.30), 1.0) * clamp(veil, 0.0, 0.9); return vec4(sum.rgb / max(sum.a, 1e-4), min(sum.a, 1.0));
        }
        void over(inout vec4 acc, vec4 s) { acc += vec4(s.rgb, 1.0) * s.a * (1.0 - acc.a); }
        // A woman, from behind, in a coat, with flowers.
        vec2 she(vec3 p) {
            p -= vec3(0.55, 12.0, 0.0); bool man = woman > 1.5;
            // The weight goes from one leg to the other.
            float shift = 0.030 * sin(time * 0.85) + 0.008 * sin(time * 2.1); p.x -= shift * smoothstep(0.1, 0.9, p.z); vec3 q = vec3(abs(p.x), p.yz);
            float bend = 0.035 * smoothstep(-0.01, 0.03, shift * (p.x > 0.0 ? -1.0 : 1.0)), top_ = man ? 0.060 : 0.044;
            float legs = min(sdCapsule(q, vec3(0.072, 0.0, 0.10), vec3(0.078, 0.02 + bend, 0.36), top_ - 0.010), sdCapsule(q, vec3(0.078, 0.02 + bend, 0.36), vec3(0.085, 0.0, 0.72), top_));
            float shoes = smin(sdEllipsoid(q - vec3(0.076, 0.045, 0.030), vec3(0.042, 0.125, 0.036)), sdEllipsoid(q - vec3(0.074, -0.035, 0.045), vec3(0.042, 0.055, 0.050)), 0.02); shoes = max(shoes, 0.002 - p.z);
            vec3 c = p - vec3(0.0, 0.0, 0.86); float wind = smoothstep(0.30, -0.45, c.z); c.x += wind * (0.040 * sin(time * 2.3 + c.z * 5.0) + 0.02 * sin(time * 5.1)); c.y *= 1.35; float fold = atan(c.y, c.x);
            float coat = sdCone(c, man ? 0.235 : 0.255, 0.150, 0.46) - 0.015 - (0.010 * sin(fold * 5.0 + 1.5 * sin(time * 1.4)) + 0.007 * sin(fold * 11.0 - time * 3.0)) * wind;
            coat = smin(coat, sdCapsule(q, vec3(0.0, 0.0, 1.335), vec3(man ? 0.150 : 0.135, 0.0, 1.285), 0.068), 0.07); coat -= 0.012 * smoothstep(0.030, 0.022, abs(p.z - 1.04));
            // The seam of the back, and the vent under it.
            coat += step(p.y, 0.0) * 0.007 * smoothstep(0.010, 0.0, abs(p.x)) * step(p.z, 1.30); coat -= step(p.y, 0.0) * 0.010 * smoothstep(0.0, 0.05, p.x) * smoothstep(0.80, 0.60, p.z);
            // Arms: hers hold the flowers; of his, one hangs and one is behind his back.
            vec3 e1 = man ? (p.x > 0.0 ? vec3(0.245, -0.02, 1.02) : vec3(0.275, -0.11, 1.05)) : vec3(0.262, 0.015, 1.04), w1 = man ? (p.x > 0.0 ? vec3(0.235, 0.045, 0.80) : vec3(0.105, -0.205, 0.985)) : vec3(0.15, 0.22, 1.02);
            coat = smin(coat, sdCapsule(q, vec3(0.178, 0.0, 1.27), e1, 0.048), 0.03); coat = smin(coat, sdCapsule(q, e1, w1, 0.041), 0.02); coat = smin(coat, sdTorus(p - vec3(0.0, 0.0, 1.385), 0.068, 0.030), 0.02);
            if (coat < 0.05) coat += 0.009 * noise(vec3(p.xy * 8.0, p.z * 2.0)) + 0.003 * noise(p * 30.0);
            float head = min(sdEllipsoid(p - vec3(0.0, 0.02, 1.53), vec3(0.074, 0.090, 0.108)), sdCapsule(p, vec3(0.0, 0.0, 1.38), vec3(0.0, 0.01, 1.48), 0.050)); head = min(head, sdEllipsoid(q - vec3(0.074, 0.01, 1.52), vec3(0.012, 0.022, 0.032)));
            float hair = man ? sdEllipsoid(p - vec3(0.0, -0.012, 1.535), vec3(0.080, 0.086, 0.092)) : min(sdEllipsoid(p - vec3(0.0, -0.012, 1.55), vec3(0.086, 0.094, 0.105)), sdEllipsoid(p - vec3(0.0, -0.105, 1.57), vec3(0.05, 0.045, 0.048))); hair += 0.004 * sin(p.x * 160.0 + 12.0 * p.z);
            vec2 m = vec2(coat, 1.0); if (min(legs, shoes) < m.x) m = vec2(min(legs, shoes), shoes < legs ? 2.0 : 2.4); if (head < m.x) m = vec2(head, 3.0); if (hair < m.x) m = vec2(hair, 4.0);
            if (man) {
                vec3 k = p - vec3(0.0, -0.005, 1.60); k.yz = turn(k.yz, 0.10); float crown = smax(sdEllipsoid(k - vec3(0.0, 0.0, 0.03), vec3(0.090, 0.106, 0.098)), k.z - 0.105 + 1.5 * k.x * k.x, 0.02), brim = max(abs(k.z - 0.9 * k.x * k.x) - 0.004, length(k.xy * vec2(1.0, 0.88)) - 0.142) - 0.003, hat = smin(crown, brim, 0.015); if (hat < m.x) m = vec2(hat, k.z < 0.030 && k.z > 0.006 && brim > 0.004 ? 2.0 : 7.0);
                // The letter turns in his fingers.
                float tw = 0.9 * sin(time * 1.15) + 0.35 * sin(time * 2.7); vec3 e = p - vec3(-0.085, -0.250, 0.975); e.xz = turn(e.xz, 0.35 + tw); e.yz = turn(e.yz, 0.10); e.x -= 0.055; float env = sdBox(e, vec3(0.090, 0.003, 0.058)); if (env < m.x) m = vec2(env, 8.0);
                vec3 g = p - vec3(-0.090, -0.228, 0.980); float hd = sdEllipsoid(g, vec3(0.034, 0.022, 0.042)); for (int f = 0; f < 4; f++) hd = smin(hd, sdCapsule(g, vec3(0.012, -0.012, 0.028 - 0.018 * float(f)), vec3(0.052, -0.026 + 0.006 * sin(time * 3.0 + float(f)), 0.020 - 0.016 * float(f)), 0.0095), 0.008); hd = min(hd, sdEllipsoid(p - vec3(0.236, 0.055, 0.755), vec3(0.026, 0.036, 0.055))); if (hd < m.x) m = vec2(hd, 3.0);
                return m;
            }
            // Tulips: cups of petals on stems that bend, with their leaves.
            float cup = 9.0, stem = 9.0;
            for (int i = 0; i < 9; i++) { vec3 h = hash3(vec3(float(i), 3.0, 1.0)); vec3 f = vec3(0.16, 0.22, 1.02), to = vec3(0.23 + 0.22 * (h.x - 0.4), 0.21 + 0.16 * (h.y - 0.5), 1.17 + 0.15 * h.z - 0.14 * h.x); stem = min(stem, sdCapsule(p, f, to, 0.006)); vec3 d = normalize(to - f + vec3(0.02 * sin(time + h.x * 6.0), 0.0, -0.05)), o = p - to; float z = dot(o, d); vec3 s = o - d * z; float a = atan(dot(s, normalize(cross(d, vec3(0.0, 1.0, 0.3)))), s.y); cup = min(cup, length(vec2(length(s) / (0.030 * (1.0 + 0.10 * cos(a * 3.0))), (z - 0.026) / 0.044)) * 0.03 - 0.03 + 0.006 * smoothstep(0.02, 0.06, z) * (1.0 + cos(a * 3.0))); }
            stem = min(stem, sdCapsule(p, vec3(0.16, 0.22, 1.05), vec3(0.06, 0.25, 0.84), 0.022)); if (cup * 0.7 < m.x) m = vec2(cup * 0.7, 5.0); if (stem < m.x) m = vec2(stem, 6.0); return m;
        }
        float shadeOf(vec3 p) { float o = 1.0, t = 0.015; for (int i = 0; i < 52; i++) { float d = she(p + toSun * t).x; o = min(o, d / (0.016 * t + 0.002)); if (o < 0.02 || t > 3.0) break; t += clamp(d * 0.8, 0.008, 0.2); } return clamp(o, 0.0, 1.0); }
        // The box around a figure, along a ray.
        vec2 figureOn(Ray r) { vec3 o = r.origin - vec3(0.55, 12.0, 0.9), m = 1.0 / r.direction, k = abs(m) * vec3(0.48, 0.5, 0.95), n = m * o; return vec2(max(max(max(-n.x - k.x, -n.y - k.y), -n.z - k.z), 0.0), min(min(-n.x + k.x, -n.y + k.y), -n.z + k.z)); }
        vec3 figure(Ray r, Hit h) {
            vec3 col = h.id > 7.5 ? vec3(0.86) : h.id > 6.5 ? vec3(0.050, 0.055, 0.060) : h.id < 1.5 ? (woman > 1.5 ? vec3(0.052, 0.062, 0.075) : vec3(0.125, 0.145, 0.165)) : h.id < 2.2 ? vec3(0.020) : h.id < 2.7 ? (woman > 1.5 ? vec3(0.045, 0.05, 0.058) : vec3(0.22, 0.16, 0.13)) : h.id < 3.5 ? vec3(0.46, 0.31, 0.24) : h.id < 4.5 ? vec3(0.075, 0.05, 0.035) : h.id < 5.5 ? vec3(0.78, 0.76, 0.75) : vec3(0.05, 0.20, 0.05);
            float open = occlusion(h.p, h.n, 0.14); if (h.id < 1.5) col *= 0.9 + 0.2 * noise(h.p * 90.0);
            return shade(surface(col, h.id < 2.2 && h.id > 1.5 ? 0.3 : 0.8), h.n, -r.direction, toSun, SUN) * shadow(h.p + h.n * 0.012, toSun, 1.2, 0.03, 18) + col * mix(vec3(0.08, 0.10, 0.08), vec3(0.50, 0.57, 0.56), 0.5 + 0.5 * h.n.z) * open;
        }
        vec2 map(vec3 p) { return she(p); }
        vec3 softEnv(vec3 d) { float up = max(d.z, 0.0); return mix(vec3(0.03, 0.045, 0.035), mix(vec3(0.07, 0.11, 0.05), vec3(0.42, 0.48, 0.52), smoothstep(-0.1, 0.4, noise(d.xy * 2.6 / (up + 0.3)))), smoothstep(0.05, 0.45, up)); }
        // Everything over the ground, along a ray, with fewer trees for the mirror.
        vec3 look(Ray r, bool full) {
            vec4 acc = vec4(0.0); vec3 hz = vec3(0.26, 0.33, 0.34); vec2 b = disc(20); float t = 1e5; vec3 thing = vec3(0.0);
            if (woman > 0.5) { vec2 k = figureOn(r); if (k.x < k.y) { Hit h = march(Ray(r.origin + r.direction * k.x, r.direction), k.y - k.x, 60); if (h.found) { t = h.t + k.x; thing = figure(r, h); } } }
            if (full) boughs(Ray(r.origin + vec3(b.x, 0.0, b.y) * 0.035, r.direction), t, 2.6, 1.2, 21.0, 0.50, 0.0, hz, 0.004, acc);
            if (full) over(acc, curtain(r, t, 1.7, 9.0, 0.35));
            for (int i = 0; i < 5; i++) {
                if (acc.a > 0.985) continue; float row = float(i), at = FIRST + row * STEP_, mist = 0.008 + 0.020 * row;
                if (full) over(acc, curtain(r, t, at - 2.4, row, 1.0)); boughs(r, t, at - 1.7, 1.5, row + 0.10, 0.56, mist, hz, 0.002, acc);
                if (full) over(acc, curtain(r, t, at - 0.4, row, 1.0)); boughs(r, t, at + 0.2, 1.5, row + 0.40, 0.60, mist, hz, 0.003, acc);
                // Trunks.
                float k = (at - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * k;
                if (k > 0.0 && k < t && p.z < 5.2) for (float s = -1.0; s < 1.5; s += 2.0) {
                    float x = s * (5.4 + 0.5 * hash(row * 3.1 + s)), w = 0.20 + 0.16 * exp(-p.z * 2.2), d = abs(p.x - x - 0.05 * sin(p.z)) - w;
                    float a = smoothstep(k * fine, -k * fine, d); if (a > 0.0) { float u = (p.x - x) / w; vec3 bark = vec3(0.085, 0.078, 0.066) * (0.5 + 0.9 * ridges(vec2(p.x * 5.0, p.z * 1.1), 3)) * (0.25 + 1.0 * smoothstep(0.0, -1.0, u)); over(acc, vec4(mix(bark, hz, mist), a)); }
                } boughs(r, t, at + 1.6, 1.5, row + 0.70, 0.64, mist, hz, 0.004, acc);
            } vec3 c = t < 1e4 ? thing : behind(r); return acc.rgb + c * (1.0 - acc.a);
        }
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.030) * 1.10; }
        vec3 light(Ray ray) {
            fine = footprint(1.0); if (ray.direction.z > -0.004) return grade(look(ray, true));
            float tg = -ray.origin.z / ray.direction.z; vec3 g = ray.origin + ray.direction * tg; if (g.y > 31.5) return grade(look(ray, true));
            vec4 acc = vec4(0.0); float t = tg; vec3 thing;
            // What stands before the ground.
            vec3 hz = vec3(0.26, 0.33, 0.34); vec3 c;
            {
                // Setts, worn round, wet; puddles where the ground is low.
                vec2 u = vec2(g.x / 0.105, g.y / 0.155); u.x += 0.5 * mod(floor(u.y), 2.0); vec2 cell = floor(u), q = fract(u) - 0.5; vec3 h = hash3(vec3(cell, 2.0));
                float low_ = fbm(g.xy * 0.34 + 4.0, 4) + 0.10 - 0.40 * smoothstep(1.0, 0.2, length((g.xy - (woman > 0.5 ? vec2(0.45, 10.9) : vec2(0.2, 3.6))) / (woman > 0.5 ? vec2(1.3, 1.35) : vec2(2.1, 2.2)))), dome = 1.0 - smoothstep(0.28, 0.5, max(abs(q.x), abs(q.y)));
                float px = tg * fine / max(-ray.direction.z, 0.03), detail = 1.0 - smoothstep(0.03, 0.14, px);
                float pool = smoothstep(0.03, -0.05, low_ - 0.10 * (1.0 - dome) * detail);
                vec3 n = normalize(vec3(-(q + (h.xy - 0.5) * 0.25) * 0.55 * detail * (1.0 - pool) + 0.06 * noise(g.xy * 30.0) * detail * (1.0 - pool), 1.0));
                float hit = smoothstep(0.95, 1.05, fall) * exp(-max(fall - 1.0, 0.0) * 0.9);
                n = normalize(n + hit * 0.22 * vec3(noise(vec3(g.xy * 14.0, fall * 9.0)), noise(vec3(g.xy * 14.0 + 7.0, fall * 9.0)), 0.0) + 0.004 * pool * vec3(noise(vec3(g.xy * 5.0, time)), noise(vec3(g.xy * 5.0 + 5.0, time)), 0.0));
                vec3 base = mix(vec3(0.045, 0.050, 0.054), vec3(0.13, 0.135, 0.135), h.z) * mix(0.35, 1.0, mix(0.7, dome, detail)) * (1.0 - 0.5 * pool);
                float sun = smoothstep(-0.10, 0.25, noise(g.xy * 0.55 + 2.0) + 0.5 * noise(g.xy * 1.7)), away = smoothstep(0.0, 2.0, abs(g.x) - 1.0);
                sun = mix(1.0, sun, away); float contact = 1.0;
                if (woman > 0.5) { vec2 f = vec2(abs(g.x - 0.55) - 0.076, g.y - 12.0); contact = 1.0 - 0.85 * exp(-max(length(f * vec2(1.0, 0.55)) - 0.045, 0.0) * 22.0); contact *= 1.0 - 0.35 * exp(-dot(f, f) * 5.0); vec2 k = figureOn(Ray(g, toSun)); if (k.x < k.y) sun *= shadeOf(g + vec3(0.0, 0.0, 0.004)); }
                Surface s = surface(base, 0.40); c = shade(s, n, -ray.direction, toSun, SUN * 0.55) * sun * contact + base * vec3(0.26, 0.31, 0.31) * contact;
                vec3 d = reflect(ray.direction, n); d.z = abs(d.z) + 0.002; float f = fresnel(max(dot(n, -ray.direction), 0.0), 0.03);
                vec3 m = pool > 0.25 ? look(Ray(g, normalize(d)), false) : softEnv(d); c *= 1.0 - 0.75 * pool;
                // Wet stone shows a figure too, broken by the stones.
                if (woman > 0.5 && pool <= 0.25) { Ray mr = Ray(g, normalize(mix(d, vec3(ray.direction.xy, -ray.direction.z), 0.75))); vec2 k = figureOn(mr); if (k.x < k.y) { Hit h3 = march(Ray(g + mr.direction * k.x, mr.direction), k.y - k.x, 40); if (h3.found) m = figure(mr, h3); } }
                c += m * mix(f * 0.7, max(f * 1.1, 0.10), pool) * mix(0.8, 1.0, pool);
            }
            // Curtains, trunks and the woman stand before it.
            acc = vec4(0.0);
            if (woman > 0.5) { vec2 k = figureOn(ray); if (k.x < k.y && k.x < tg) { Hit h2 = march(Ray(ray.origin + ray.direction * k.x, ray.direction), min(k.y, tg) - k.x, 60); if (h2.found) c = figure(ray, h2); } }
            for (int i = 0; i < 5; i++) {
                float row = float(i), at = FIRST + row * STEP_; over(acc, curtain(ray, tg, at - 2.4, row, 1.0)); over(acc, curtain(ray, tg, at - 0.4, row, 1.0));
                float k = (at - ray.origin.y) / ray.direction.y; vec3 p = ray.origin + ray.direction * k;
                if (k > 0.0 && k < tg) for (float s = -1.0; s < 1.5; s += 2.0) {
                    float x = s * (5.4 + 0.5 * hash(row * 3.1 + s)), w = 0.20 + 0.16 * exp(-p.z * 2.2), a = smoothstep(k * fine, -k * fine, abs(p.x - x) - w);
                    if (a > 0.0) { float u = (p.x - x) / w; over(acc, vec4(mix(vec3(0.085, 0.078, 0.066) * (0.5 + 0.9 * ridges(vec2(p.x * 5.0, p.z * 1.1), 3)) * (0.25 + 1.0 * smoothstep(0.0, -1.0, u)), hz, 0.008 + 0.020 * row), a)); }
                }
            } return grade(acc.rgb + c * (1.0 - acc.a));
        }`,
    })
}
