// The dog, as a part: a slim hunting dog from the side or from behind. It stands, trots and gallops. With no turn it looks to +x.
import { definePart, type ShaderPart } from 'vizmatic/stage'

export interface HoundPlace { at: readonly [number, number, number]; turn?: number; scale?: number; /** 0 stands, 1 gallops. */ run?: number; /** Where it is in its stride: 1 is one stride. */ stride?: number; /** How far its head is up, from -1 to 1. */ head?: number; /** How fast its tail moves is of the film: where the tail is, from -1 to 1. */ tail?: number }
export function hound(at: (t: number) => readonly HoundPlace[], n: number): ShaderPart {
    const of = (k: 'run' | 'stride' | 'head' | 'tail') => (t: number) => at(t).map((p) => p[k] ?? 0)
    return definePart({
        name: 'hound', kind: 'thing', bound: [[-1.0, -0.35, -0.1], [1.0, 0.35, 1.25]],
        at: ((t: number) => at(t).map((p) => ({ at: p.at, turn: p.turn ?? 0, scale: p.scale ?? 1 }))) as never,
        each: { run: of('run'), stride: of('stride'), head: of('head'), tail: of('tail') } as never,
        glsl: `
        float ring(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, v = b - a; float h = clamp(dot(q, v) / dot(v, v), 0.0, 1.0); return length(q - v * h) - mix(r1, r2, h); }
        vec3 down(vec3 a, float an, float l) { return a + l * vec3(sin(an), 0.0, -cos(an)); }
        vec2 map(vec3 p) {
            float ph = stride * 6.2832, g = sin(ph), lift = run * (0.05 + 0.07 * max(0.0, cos(ph))), pitch = run * 0.10 * sin(ph + 0.9), arch = run * 0.05 * cos(ph);
            vec3 q = p - vec3(0.0, 0.0, lift); q.xz = mat2(cos(pitch), sin(pitch), -sin(pitch), cos(pitch)) * (q.xz - vec2(0.0, 0.5)) + vec2(0.0, 0.5);
            float far = length(q - vec3(0.0, 0.0, 0.5)) - 1.05; if (far > 0.2) return vec2(far, 0.0);
            vec3 s = vec3(q.x, abs(q.y), q.z);
            float d = sdEllipsoid(q - vec3(0.21, 0.0, 0.515), vec3(0.23, 0.112, 0.165));
            d = smin(d, sdEllipsoid(q - vec3(-0.06, 0.0, 0.555 + arch), vec3(0.28, 0.088, 0.102)), 0.10);
            d = smin(d, sdEllipsoid(q - vec3(-0.31, 0.0, 0.545), vec3(0.165, 0.100, 0.135)), 0.10);
            // Neck, head, muzzle, ears.
            vec3 hd = vec3(0.585, 0.0, 0.80) + vec3(0.02, 0.0, 0.10) * head - run * vec3(-0.05, 0.0, 0.10);
            d = smin(d, ring(q, vec3(0.36, 0.0, 0.58), hd - vec3(0.03, 0.0, 0.03), 0.098, 0.066), 0.07);
            d = smin(d, sdEllipsoid(q - hd, vec3(0.108, 0.070, 0.078)), 0.03);
            d = smin(d, ring(q, hd + vec3(0.06, 0.0, -0.015), hd + vec3(0.215, 0.0, -0.045 + 0.03 * head), 0.052, 0.033), 0.035);
            d = min(d, sdEllipsoid(s - hd - vec3(-0.045 - 0.03 * run, 0.072, -0.02), vec3(0.042, 0.018, 0.085)) * 0.8);
            // Tail.
            float tw = tail * 0.10; vec3 t0 = vec3(-0.45, 0.0, 0.58), t1 = vec3(-0.62, tw, 0.62 + 0.10 * (1.0 - run)), t2 = vec3(-0.78, 2.2 * tw, 0.70 + 0.14 * (1.0 - run));
            d = smin(d, min(ring(q, t0, t1, 0.036, 0.025), ring(q, t1, t2, 0.025, 0.014)), 0.04);
            // Legs: in a gallop the two of a pair swing nearly together.
            for (int i = 0; i < 2; i++) {
                float side = i == 0 ? 1.0 : -1.0, a = ph + side * 0.35;
                float f1 = mix(-0.04, 0.85 * sin(a) + 0.12, run), f2 = mix(0.04, 0.85 * sin(a) - 0.75 * max(0.0, cos(a)) + 0.05, run);
                vec3 h1 = vec3(0.25, side * 0.075, 0.47), k1 = down(h1, f1, 0.215), w1 = down(k1, f2, 0.235);
                d = smin(d, ring(q, h1, k1, 0.062, 0.036), 0.05); d = smin(d, ring(q, k1, w1, 0.034, 0.025), 0.02); d = smin(d, ring(q, w1, w1 + vec3(0.055, 0.0, -0.005), 0.030, 0.026), 0.02);
                float b = ph + 2.75 + side * 0.30, b1 = mix(0.38, 0.85 * sin(b) + 0.25, run), b2 = mix(-0.62, 0.85 * sin(b) - 0.75 - 0.35 * max(0.0, cos(b)), run), b3 = mix(0.12, 0.85 * sin(b) - 0.05, run);
                vec3 h2 = vec3(-0.33, side * 0.080, 0.50), k2 = down(h2, b1, 0.205), c2 = down(k2, b2, 0.190), w2 = down(c2, b3, 0.130);
                d = smin(d, ring(q, h2, k2, 0.082, 0.050), 0.06); d = smin(d, ring(q, k2, c2, 0.044, 0.026), 0.02); d = smin(d, ring(q, c2, w2, 0.025, 0.023), 0.015); d = smin(d, ring(q, w2, w2 + vec3(0.055, 0.0, -0.003), 0.028, 0.024), 0.02);
            }
            return vec2(d * 0.85, 0.0);
        }
        Surface skin(vec3 p, float id, inout vec3 n) {
            float hair = tile(p * vec3(5.0, 18.0, 18.0), footprint(away) * 18.0).x; n = normalize(n + 0.10 * vec3(0.0, hair, hair));
            vec3 c = mix(vec3(0.16, 0.085, 0.036), vec3(0.33, 0.21, 0.11), smoothstep(0.50, 0.40, p.z) * 0.6) * (1.0 + 0.6 * hair);
            return surface(c, 0.85);
        }`,
        steps: 60,
    } as never)
}
void 0
