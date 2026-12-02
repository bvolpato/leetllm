// A patch of the skin of a bell, near the eye: each number of the model is a pin or a hole. The pins of one bell become those of another.
import { numbers, shader, type Vec3 } from 'vizmatic/stage'
import bells from '../data/bells.json'

const W = 26, H = 16
/** The value of a bell on its grid: 256 around, 4 rows for each of 28 layers, scaled as in relief(). */
function grid(name: keyof typeof bells) {
    const raw = Uint8Array.from(atob(bells[name].bytes), (c) => c.charCodeAt(0)), out = new Float32Array(256 * 112)
    for (let l = 0; l < 28; l++) for (let i = 0; i < 1024; i++) { const v = (raw[(l * 2 + 1) * 1024 + i]! - 128) / 127; out[(l * 4 + Math.floor(i / 256)) * 256 + (i % 256)] = Math.sign(v) * Math.sqrt(Math.abs(v)) }
    return out
}
const first = grid('Hello'), second = grid('Hello, said again by the machine')
// The patch is where the early bell has its largest numbers, and not where the two differ most.
let best = [0, 0, -1]
for (let y = 0; y <= 112 - H; y += 4) for (let x = 0; x <= 256 - W; x += 2) {
    let sum = 0
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) sum += Math.abs(first[(y + j) * 256 + x + i]!)
    if (sum > best[2]!) best = [x, y, sum]
}
const cutOut = (g: Float32Array) => Float32Array.from({ length: W * H }, (_, k) => g[(best[1]! + Math.floor(k / W)) * 256 + best[0]! + (k % W)]!)
export const PATCH = { a: cutOut(first), b: cutOut(second), x: best[0]!, y: best[1]! }

export function pins(name: string, o: { camera: Parameters<typeof shader>[0]['camera']; turnover: (t: number) => number; lamp: (t: number) => Vec3; exposure?: number }) {
    return shader({
        name, shutter: 1 / 60, samples: { film: 16 }, camera: o.camera, exposure: o.exposure ?? 1.4, grain: 0.08, vignette: 0.4,
        uniforms: { turnover: o.turnover, lampAt: o.lamp } as never,
        textures: { early: numbers(PATCH.a, { size: [W, H], smooth: false }), late: numbers(PATCH.b, { size: [W, H], smooth: false }) } as never,
        glsl: `
        const float P = 0.1;
        // The number at a place. It goes from the one bell to the other, pin by pin, with a little push over its end.
        float valueAt(vec2 id) {
            vec2 k = id + vec2(${W / 2}.0, ${H / 2}.0); if (k.x < 0.0 || k.y < 0.0 || k.x > ${W - 1}.5 || k.y > ${H - 1}.5) return 0.0;
            ivec2 at = ivec2(int(k.x), int(k.y)); float u = clamp((turnover - 0.72 * hash(id * 1.7 + 3.0)) / 0.28, 0.0, 1.0), e = 1.0 + 1.9 * pow(u - 1.0, 3.0) + 0.9 * pow(u - 1.0, 2.0);
            return mix(texelFetch(early, at, 0).x, texelFetch(late, at, 0).x, u <= 0.0 ? 0.0 : e);
        }
        float skin(vec3 p) { return p.y + 0.05 * p.x * p.x; }
        float map(vec3 p) {
            float y = skin(p); if (y < -0.12) return -0.09 - y;
            vec2 g = p.xz / P, id = floor(g), f = (g - id - 0.5) * P; float v = valueAt(id), big = abs(v), r = P * (0.06 + 0.36 * smoothstep(0.05, 0.75, big)), d = -y + 0.0012 * noise(p * 60.0);
            if (v > 0.02) d = smin(d, length(vec3(f.x, max(abs(y + 0.5 * r * big) - 0.5 * r * big, 0.0), f.y)) - r * 0.86, 0.008);
            else if (v < -0.02) d = smax(d, -(length(vec3(f.x, y * 0.8, f.y)) - r * 0.95), 0.010);
            return min(d * 0.8, 0.05 + max(0.0, P * 0.5 - max(abs(f.x), abs(f.y))));
        }
        vec3 light(Ray ray) {
            float t0 = max((-0.16 - ray.origin.y) / max(ray.direction.y, 0.05), 0.0);
            Hit hit = march(Ray(ray.origin + ray.direction * t0, ray.direction), 2.0, 90);
            if (!hit.found) return vec3(0.002);
            hit.t += t0; vec3 p = hit.p, n = hit.n; vec2 id = floor(p.xz / P); float v = valueAt(id), out_ = smoothstep(-0.004, -0.012, skin(p)), in_ = smoothstep(0.002, 0.010, skin(p)), g = fbm(p * 9.0, 4);
            Surface s = surface(mix(vec3(0.30, 0.185, 0.090), vec3(0.46, 0.29, 0.14), smoothstep(-0.3, 0.4, g)), 0.42 + 0.12 * g, 1.0);
            s.color = mix(mix(s.color, vec3(0.98, 0.72, 0.38), out_), vec3(0.05, 0.032, 0.020), in_); s.rough = mix(s.rough, 0.24, out_);
            hit.n = n = bumped(n, p, 90.0, 0.04 * (1.0 - out_));
            vec3 r = reflect(ray.direction, n), toLamp = normalize(lampAt - p); float open = occlusion(p, n, 0.10), dist = length(lampAt - p);
            vec3 c = s.color * (0.020 + 0.06 * smoothstep(0.2, 0.9, r.z) + 0.05 * smoothstep(0.4, 1.0, -r.x)) * vec3(0.95, 1.0, 1.0) * open;
            c += shade(s, hit, ray, toLamp, vec3(1.0, 0.90, 0.74) * 2.6 / (0.35 + 0.35 * dist * dist)) * shadow(p + n * 0.002, toLamp, 0.5, 0.04, 22);
            return c;
        }`,
    })
}
