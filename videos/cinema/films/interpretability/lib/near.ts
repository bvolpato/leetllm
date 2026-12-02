// Near the wire: what stands around it is out of focus, and still water lies under it. The wire stands at 0, 7, as in the world.
import { shader, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { AIR, CORKS, SILENT, STILL, air, floatTexture, lensOf, ringTexture, type Air, type N, type T } from './world'

/** A part of a near picture. map and light are statements: map changes `m` (distance, id), bound changes `t` and `end`, light returns for its ids. */
export interface Part { glsl: string; map: string; bound?: string; light: string; uniforms?: Record<string, unknown>; textures?: Record<string, unknown> }
export interface Near extends Air {
    camera: (t: number) => ShaderCamera & { eye: Vec3; target: Vec3; lens: number; focus: number; aperture: number }
    floats?: T<Float32Array>; rings?: T<Float32Array>
    parts: Part[]
    /** How much the wire sounds, from 0 to 1, how far it swings to each side, in meters, and how far down the sound has come. */
    red?: N; swing?: N; front?: N
    /** How high the waves around its foot are. */
    shiver?: N
    samples?: number; steps?: number; /** How far corks are drawn, in meters. */ reach?: number; exposure?: N; net?: [number, number]; noWire?: boolean
    /** How soft the wires behind are, from 0 to 1. */
    behind?: number
}
export function near(name: string, o: Near) {
    return shader({
        name, samples: o.samples ?? 20, camera: o.camera as (t: number) => ShaderCamera, exposure: o.exposure ?? 1, grain: 0.06, vignette: 0.16, glare: 0.06, shutter: 1 / 60,
        uniforms: {
            ...air({ ...o, hero: 1, thick: o.thick ?? 1.7 }), net: o.net ?? [-10.22, 9.0], red: o.red ?? 0, swing: o.swing ?? 0, front: o.front ?? -1, shiver: o.shiver ?? 0,
            ...lensOf(o.camera, o.behind ?? 0.45), ...Object.assign({}, ...o.parts.map((p) => p.uniforms ?? {})),
        } as never,
        textures: { rings: ringTexture(o.rings ?? SILENT), floats: floatTexture(o.floats ?? STILL), ...Object.assign({}, ...o.parts.map((p) => p.textures ?? {})) } as never,
        glsl: `
        ${AIR}
        ${CORKS}
        const vec2 POST = vec2(0.0, 7.0);
        float shake, shakeY;
        float lit(float z) { return red * smoothstep(front - 0.012, front + 0.022, z); }
        vec3 around_(vec3 d) { vec3 f = mist(normalize(vec3(d.xy, abs(d.z)))); return d.z > 0.0 ? f : mix(f, vec3(0.10, 0.115, 0.115) * dim, 0.75 * smoothstep(0.0, -0.35, d.z)); }
        // A ball of water, with a wire in it when it sits on one.
        vec3 drop_(Hit h, vec3 d) {
            vec3 n = h.n, r = reflect(d, n), b = refract(d, n, 0.75);
            float f = fresnel(max(0.0, dot(n, -d)), 0.02), face = max(0.0, dot(n, -d));
            // Upside down, as a ball of water shows the world.
            vec3 x = refract(b, -(n - 2.0 * dot(n, b) * b), 1.333), w = dot(x, x) < 0.01 ? reflect(b, n) : x;
            vec3 c = mix(mist(normalize(vec3(w.xy, abs(w.z)))), vec3(0.055, 0.065, 0.068) * dim, w.z < 0.0 ? 0.35 + 0.65 * smoothstep(0.0, -0.45, w.z) : 0.0) * (1.0 + 0.6 * max(w.z, 0.0));
            c *= 1.0 - 0.88 * smoothstep(0.62, 0.12, face);
            vec2 a = h.p.xy - POST, u = normalize(b.xy);
            if (length(a) < 0.006) { float off = abs(a.x * u.y - a.y * u.x); c = mix(c, mix(vec3(0.10, 0.105, 0.11), VERMILION * 0.9, lit(h.p.z)), smoothstep(0.0011, 0.0007, off)); }
            c = mix(c, around_(r), f * 0.8);
            return c + SUNRAY * 14.0 * dim * smoothstep(0.965, 0.992, dot(r, toSun));
        }
        ${o.parts.map((p) => p.glsl).join('\n')}
        vec4 bead(float z) {
            float gap = 0.0125, k = floor(z / gap);
            vec3 e = hash3(k * 1.7 + 3.0);
            float size = e.y > 0.28 ? (0.0012 + 0.0023 * e.z * e.z) * (1.0 - 0.8 * min(1.0, swing * 800.0) * max(step(front, -0.5), lit(k * gap))) : 0.0;
            return vec4((e.x - 0.5) * 0.0014, -0.0004, (k + 0.5 + 0.25 * (e.x - 0.5)) * gap, size);
        }
        // 1 steel, 4 water.
        vec2 map(vec3 p) {
            vec2 q = p.xy - POST, m = vec2(0.03, 0.0);
            ${o.noWire ? '' : `m = vec2(length(q - vec2(shake, shakeY) * max(step(front, -0.5), lit(p.z))) - 0.00135 * (1.0 + 0.4 * exp(-max(p.z, 0.0) / 0.0015)), 1.0);
            { vec4 b = bead(p.z); float w = b.w > 0.0 ? length(vec3(q - b.xy, (p.z - b.z) * (p.z > b.z ? 0.72 : 1.0))) - b.w : 0.006; w = min(w, 0.006); if (w < m.x) m = vec2(w, 4.0); }`}
            float e;
            ${o.parts.map((p) => p.map).join('\n')}
            return m;
        }
        vec3 steelLight(Hit h, vec3 d) {
            vec3 n = h.n, r = reflect(d, normalize(n + 0.05 * vec3(noise(h.p * vec3(2600.0, 2600.0, 30.0)), noise(h.p * vec3(2600.0, 2600.0, 30.0) + 7.0), 0.0)));
            vec3 c = around_(r) * vec3(0.50, 0.505, 0.515) * (0.75 + 0.35 * noise(vec3(h.p.xy * 2400.0, h.p.z * 45.0))) + SUNRAY * 7.0 * dim * pow(max(dot(normalize(r.xy), normalize(toSun.xy)), 0.0), 50.0);
            c *= 1.0 - 0.5 * smoothstep(0.15, 0.5, fbm(h.p * vec3(300.0, 300.0, 40.0), 3));
            vec3 v = VERMILION * (0.75 + 0.8 * max(0.0, dot(n, normalize(vec3(toSun.xy, 0.1)))) + 0.3 * max(0.0, -n.y)) + 0.25 * around_(r) * fresnel(max(0.0, dot(n, -d)), 0.05);
            return mix(c, v, lit(h.p.z));
        }
        vec3 bodyLight(Hit h, vec3 d) {
            if (h.id < 1.5) return steelLight(h, d);
            if (h.id > 3.5 && h.id < 4.5) return drop_(h, d);
            ${o.parts.map((p) => p.light).join('\n')}
            return vec3(0.0);
        }
        bool near_(vec3 o, vec3 d, out Hit h) {
            h = Hit(false, 1e3, o, vec3(0.0), 0.0);
            // The wire with its drops, and the bounds of each part: a ray that misses all of them is done.
            vec2 w = o.xy - POST;
            float a = dot(d.xy, d.xy), b = dot(w, d.xy), k = b * b - a * (dot(w, w) - 0.000085), t = 1e3, end = -1.0;
            ${o.noWire ? '' : 'if (k > 0.0) { k = sqrt(k); t = (-b - k) / a; end = (-b + k) / a; }'}
            ${o.parts.map((p) => p.bound ?? '').join('\n')}
            t = max(t, 0.0);
            if (t >= end) return false;
            for (int i = 0; i < ${o.steps ?? 90} && t < end; i++) {
                vec3 p = o + d * t;
                vec2 m = map(p);
                if (m.x < 0.00011) { h = Hit(true, t, p, vec3(0.0), m.y); break; }
                t += m.x * 0.92;
            }
            if (!h.found) return false;
            h.n = normal(h.p, 0.00012);
            return true;
        }
        vec3 far_(vec3 o, vec3 d, float from, vec3 o2, vec3 d2) {
            Hit h; vec3 q; float id, t = 200.0;
            vec3 c = mist(d);
            if (cork(o, d, ${(o.reach ?? 9).toFixed(1)}, ${Math.round((o.reach ?? 9) * 2.6)}, h, q, id)) { t = h.t; c = mix(corkLight(q, id, d, h.p.z), c, lost(o, d, t)); }
            pinned = from > 0.0 ? 0.0 : 1.0;
            vec4 w = wires(o2, d2, min(t, 30.0), from, 36);
            return c * w.a + w.rgb;
        }
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction;
            // A wire that swings is at another place in each sample.
            float a = 6.2832 * random(3);
            shake = swing * sin(a); shakeY = swing * 0.3 * cos(a);
            // The wires behind are less out of focus than the rest, so that they can be counted.
            vec3 o2, d2; pin(o, d, o2, d2);
            Hit h;
            bool hit_ = near_(o, d, h);
            float t = d.z < -1e-4 ? -o.z / d.z : 1e4;
            vec3 q; float id; Hit k;
            if (hit_ && h.t < t && h.p.z > 0.0) return bodyLight(h, d);
            if (cork(o, d, min(t, ${(o.reach ?? 9).toFixed(1)}) + 0.3, ${Math.round((o.reach ?? 9) * 2.6)}, k, q, id) && k.t < t) {
                vec3 c = mix(corkLight(q, id, d, k.p.z), mist(d), lost(o, d, k.t));
                pinned = 1.0;
                vec4 w = wires(o2, d2, k.t, 0.0, 34);
                return c * w.a + w.rgb;
            }
            if (t > 500.0) return far_(o, d, 0.0, o2, d2);
            vec3 p = o + d * t;
            // Nearly still.
            float reach = length(p.xy - POST);
            vec2 s = 0.0075 * vec2(noise(vec3(p.xy * vec2(9.0, 16.0), time * 0.6)), noise(vec3(p.xy * vec2(9.0, 16.0) + 8.0, time * 0.6))) + 0.005 * vec2(noise(p.xy * 41.0), noise(p.xy * 41.0 + 3.0)) * smoothstep(3.0, 0.4, t);
            // Rings from the foot of the wire when it sounds.
            s += (p.xy - POST) / max(reach, 1e-4) * 0.085 * max(red, shiver) * exp(-reach * 13.0) * smoothstep(0.0, 0.004, reach) * sin(reach * 620.0 - time * 40.0) * (0.6 + 0.4 * noise(p.xy * 30.0));
            // The water climbs the wire.
            s += (p.xy - POST) / max(reach, 1e-4) * ${o.noWire ? '0.0' : '0.42'} * exp(-reach / 0.0026);
            vec3 n = normalize(vec3(s, 1.0)), r = reflect(d, n);
            r.z = abs(r.z) + 0.001;
            float f = fresnel(max(0.0, dot(n, -d)), 0.14);
            float bed = fbm(p.xy * vec2(7.0, 22.0), 4);
            vec3 under = mix(vec3(0.085, 0.088, 0.082), vec3(0.16, 0.16, 0.145), 0.5 + 0.9 * bed) * dim, o3 = p + vec3(0.0, 0.0, 0.00012);
            Hit m;
            vec3 c = near_(o3, r, m) ? bodyLight(m, r) : far_(o3, r, t, o3, r);
            c = mix(under, c, f);
            c = mix(c, mist(d), lost(o, d, t));
            pinned = 1.0;
            vec4 w = wires(o2, d2, min(t, 28.0), 0.0, 32);
            return c * w.a + w.rgb;
        }`,
    })
}
