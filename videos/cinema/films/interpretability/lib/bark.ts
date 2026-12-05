// The hit: bark bursts up the bowed wire. A shell of scales, the splinters of its torn upper end, and chips that fly off.
import type { Part } from './near'
import { hash, type N } from './world'

/** Where the chips are that fly: x, y, z, and which one with its age. */
function chips(age: number, speed: number): [number, number, number, number][] {
    const out: [number, number, number, number][] = []
    for (let i = 0; i < 30; i++) {
        const z0 = 0.03 + 0.62 * hash(i * 3.1), u = age - z0 / speed, an = 6.2832 * hash(i * 5.7), v = 0.25 + 0.75 * hash(i * 7.3)
        if (u < 0 || u > 0.9) continue
        out.push([Math.cos(an) * (0.014 + v * u), 7 + Math.sin(an) * (0.014 + v * u), z0 + (0.5 + 1.1 * hash(i * 9.9)) * u - 4.9 * u * u, i + u])
    }
    return out.length ? out : [[0, 0, -9, 0]]
}
/** front: how high the bark has come. age: seconds since the hit. speed: meters in a second. */
export const bark = (o: { front: N; age: N; speed: number }): Part => ({
    uniforms: { barkZ: o.front, barkAge: o.age, chip: (t: number) => chips(typeof o.age === 'function' ? o.age(t) : o.age, o.speed) },
    glsl: `
        const float BURST = ${o.speed.toFixed(3)};
        float barkR(float a, float z, float under) {
            float g = 1.0 - exp(-max(under, 0.0) / 0.095);
            return 0.0014 + g * (0.0330 + 0.0045 * noise(vec3(cos(a) * 1.3, sin(a) * 1.3, z * 7.0)) + 0.010 * exp(-max(z, 0.0) * 14.0));
        }
        float scaleAt(vec2 m, out float lift) {
            vec2 w = m + 0.0022 * vec2(noise(m * 160.0), noise(m * 160.0 + 5.0));
            vec3 v = voronoi(vec2(w.x * 92.0, w.y * 34.0 + 0.5 * noise(m * 70.0)));
            lift = v.z;
            return smoothstep(-0.02, 0.26, v.y + 0.10 * noise(m * 380.0)) * (0.35 + 0.65 * v.z) + 0.42 * fbm(vec2(m.x * 320.0, m.y * 70.0), 3);
        }
        vec2 barkMap(vec3 p) {
            vec2 q = p.xy - POST;
            float r = length(q), a = atan(q.y, q.x), under = barkZ - p.z;
            vec2 m = vec2(0.03, 0.0);
            if (under > 0.0) {
                float R = barkR(a, p.z, under), lift, s = 0.0;
                if (r - R < 0.016) {
                    s = scaleAt(vec2(a * 0.034, p.z), lift);
                    // Near the torn end the scales stand off, and lie down as it passes.
                    R += 0.0052 * s - 0.0015 + 0.0105 * lift * lift * exp(-under / 0.035) * smoothstep(0.0, 0.012, under) * s;
                }
                m = vec2((r - R) * 0.55, 16.0);
            }
            // Splinters, long and thin, that the growth pushes up and out.
            if (abs(under) < 0.075 && r < 0.06) for (int i = 0; i < 13; i++) {
                vec3 h = hash3(vec3(float(i), floor(barkZ * 9.0 + float(i) * 0.37), 3.0));
                float k = fract(barkZ * 9.0 + float(i) * 0.37), an = 6.2832 * h.x, out_ = mix(0.004, 0.030, h.y) * k, len = mix(0.020, 0.060, h.z) * smoothstep(0.0, 0.25, k) ;
                vec2 w = vec2(cos(an), sin(an));
                vec3 A = vec3(POST + w * 0.010 * (0.3 + k), barkZ - 0.016 - 0.030 * k), B = vec3(POST + w * (0.006 + out_), barkZ - 0.010 - 0.030 * k + len);
                vec3 e = B - A, f = p - A; float u = clamp(dot(f, e) / dot(e, e), 0.0, 1.0);
                float d = length(f - e * u) - mix(0.0030, 0.0003, u) * (0.6 + 0.6 * h.x) - 0.0004 * noise(p * vec3(900.0, 900.0, 160.0));
                if (d * 0.8 < m.x) m = vec2(d * 0.8, 17.0);
            }
            return m;
        }
        // Chips: thin pieces that turn as they fly.
        vec2 chips(vec3 p) {
            float d = 0.03;
            for (int i = 0; i < chipCount; i++) {
                vec3 q = p - chip[i].xyz;
                float far = length(q);
                if (far > 0.022) { d = min(d, far - 0.016); continue; }
                float id = floor(chip[i].w), u = fract(chip[i].w);
                vec3 h = hash3(id + 0.5), g = hash3(vec3(id, 5.0, 2.0));
                q.xy = turn(q.xy, g.z * 6.0 + u * 23.0 * (g.x - 0.5)); q.yz = turn(q.yz, g.y * 6.0 + u * 31.0 * (g.z - 0.5));
                d = min(d, max(abs(q.z + 22.0 * q.y * q.y + 14.0 * q.x * q.x * (g.x - 0.5)) - 0.00050, max(abs(q.x + 0.5 * q.y) - 0.0080 * (0.4 + 0.8 * h.y), abs(q.y - (0.6 * g.y - 0.3) * q.x) - 0.0034 * (0.5 + g.z)) + 0.0010 * noise(q * 900.0)) * 0.55);
            }
            return vec2(d, 18.0);
        }
        vec3 barkLight(Hit h, vec3 d) {
            vec3 p = h.p, n = h.n; vec2 q = p.xy - POST;
            float a = atan(q.y, q.x), under = barkZ - p.z, lift, s = scaleAt(vec2(a * 0.034, p.z), lift), fresh = exp(-max(under, 0.0) / 0.055);
            vec3 old = mix(vec3(0.045, 0.030, 0.022), vec3(0.265, 0.205, 0.160), smoothstep(0.0, 0.85, s)) * (0.8 + 0.5 * noise(p * vec3(300.0, 300.0, 90.0)));
            float lichen = smoothstep(0.10, 0.40, fbm(p * vec3(60.0, 60.0, 34.0), 3));
            old = mix(old, vec3(0.30, 0.345, 0.265), 0.6 * lichen * smoothstep(0.10, 0.30, under));
            // Where it has just torn, the wood is pale and wet, and the bast is green.
            vec3 young = mix(vec3(0.46, 0.31, 0.16), vec3(0.20, 0.27, 0.075), smoothstep(-0.2, 0.4, noise(p * vec3(140.0, 140.0, 40.0))));
            vec3 t = h.id > 16.5 ? mix(vec3(0.56, 0.39, 0.21), vec3(0.16, 0.10, 0.06), smoothstep(0.1, 0.6, noise(p * vec3(800.0, 800.0, 60.0)))) : mix(old, young, 0.85 * fresh * (1.0 - 0.55 * s));
            n = normalize(n + 0.25 * vec3(noise(p * 700.0), noise(p * 700.0 + 5.0), noise(p * 700.0 + 9.0)));
            float sun = max(0.0, dot(n, toSun));
            vec3 c = t * (1.05 * around_(normalize(n + vec3(0.0, -0.1, 0.3))) * mix(0.45, 1.0, s) + SUNRAY * 2.2 * dim * sun);
            return c + around_(reflect(d, n)) * fresnel(max(0.0, dot(n, -d)), 0.03) * mix(0.12, 0.6, fresh) + t * SUNRAY * dim * 0.5 * pow(1.0 - max(0.0, dot(n, -d)), 2.0);
        }
        `,
    map: `{ vec2 k = p.xy - POST; float far = max(length(k) - 0.075, p.z - barkZ - 0.075); if (far > 0.012) { if (far < m.x) m = vec2(far, 16.0); } else { vec2 b = barkMap(p); if (b.x < m.x) m = b; } vec2 c = chips(p); if (c.x < m.x) m = c; }`,
    bound: `{ vec2 w = o.xy - POST; float R = 0.075 + min(0.6, 1.0 * barkAge), b = dot(w, d.xy), q = dot(d.xy, d.xy), k = b * b - q * (dot(w, w) - R * R); if (k > 0.0 && barkAge > 0.0) { k = sqrt(k); t = min(t, max(0.02, (-b - k) / q)); end = max(end, (-b + k) / q); } }`,
    light: 'if (h.id > 15.5 && h.id < 18.5) return barkLight(h, d);',
})
