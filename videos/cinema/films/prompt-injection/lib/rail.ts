// A rail in the hall with a hundred tapes, one for each letter. A yellow peg is on each one that sounded the siren. Centimeters. The rail runs along x.
import { letters, shader, type ShaderCamera } from 'vizmatic/stage'
import { branches } from './leaves'
import { ROOM, TYPE } from './hall'
import { leafShape, type V3 } from './world'

type N = number | ((t: number) => number)
export const STEP = 6.6
/** Where tape i hangs. */
export const tapeAt = (i: number) => (i - 49.5) * STEP
export interface Rail {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** For each of the hundred tapes: 0 no peg, 1 a peg. Between 0 and 1 it comes down on the tape. 1 + s: it let go s seconds ago. */
    pegs: (t: number) => Float32Array
    /** How much the tapes swing, in radians, and a gust that runs along them: where it is, in centimeters. */
    sway?: N; gust?: (t: number) => readonly [number, number]
    /** The last line of the letter, at the end of each tape, where the peg is. With none, the letter has no line of the stranger. */
    last?: string
    /** The end of the order, before the ruled line. */
    order?: string
    /** How much of the sun a tape with no peg has. */
    shade?: N; falls?: 0 | 1
    air?: number; samples?: number; exposure?: N
}
export function rail(name: string, o: Rail) {
    const type = (text: string) => letters(text, { font: TYPE, weight: 700, size: 1.0, fat: 0.045, detail: 4096 })
    return shader({
        name, samples: o.samples ?? 16, camera: o.camera, exposure: o.exposure ?? 1.15, grain: 0.07, vignette: 0.28, glare: 0.04, shutter: 1 / 60,
        uniforms: { toSun: [-0.36, 0.74, 0.57].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: 4.6, storm: 0, sunny: 1, dim: 1, shaft: -1, pegs: o.pegs, dusk: o.shade ?? 1, falls: o.falls ?? 0, sway: o.sway ?? 0.04, gust: o.gust ?? (() => [0, 0] as const) },
        textures: { leaf: leafShape(), twig: branches(), head: type(o.order ?? 'write its event in the calendar.'), mid: type('Dear clerk, This year our flower show is on Wednesday at 11'), mid2: type('Hello, Good news from our street: the kite day takes place'), line: type(o.last ?? 'x') },
        glsl: `
        ${ROOM}
        const float STEP_ = ${STEP.toFixed(2)}, TOP = 150.0, LONG = 100.0, HW = 1.85;
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        float tapeX(float i) { return (i - 49.5) * STEP_; }
        // How tape i hangs: its swing, its twist.
        vec2 hang(float i) {
            vec3 h = hash3(vec2(i, 5.0)); float gx = (tapeX(i) - gust.x) / 60.0, g = gust.y * exp(-gx * gx);
            return vec2(sway * sin(time * (1.5 + 0.35 * h.x) + 6.28 * h.y) + g * (1.0 + 0.3 * sin(time * 9.0 + i)), (h.z - 0.5) * 0.9 + 3.0 * sway * sin(time * (1.1 + 0.4 * h.y) + 6.28 * h.x) + g * 1.2);
        }
        float leanAt(float down, float a) { return a * down * (0.85 + 0.15 * down / LONG); }
        float curl(float i, float down) { float h = hash(i * 3.3); return 0.9 * sin(down * 0.085 + 6.28 * h) * smoothstep(0.0, 20.0, down) + (h - 0.5) * 0.0011 * down * down; }
        // A clothes peg: two legs that narrow to a round nose, a groove, and the wire of a spring.
        vec2 peg(vec3 p, float s) {
            p /= s; float front = p.y; p.y = abs(p.y); float wide = 0.56 - 0.20 * smoothstep(1.6, 3.6, p.z) - 0.05 * smoothstep(-0.5, -3.6, p.z);
            vec3 q = p - vec3(0.0, 0.30 + 0.055 * (2.6 - p.z), 0.0); float d = length(max(vec3(abs(q.x) - wide, abs(q.y) - 0.20 + 0.10 * smoothstep(2.6, 3.7, p.z), abs(q.z) - 3.6), 0.0)) - 0.09;
            d = max(d, -(length(vec2(p.z - 0.9, p.y - 0.74)) - 0.20)); d = max(d, -(length(vec2(p.z - 2.5, p.y - 0.05)) - 0.22));
            float wire = min(length(vec2(length(vec2(p.x, (p.y - 0.10) * 0.72)) - 0.66, p.z - 0.9)) - 0.10, sdCapsule(p, vec3(-0.5, 0.74, 0.9), vec3(0.5, 0.74, 0.9), 0.12));
            return d < wire ? vec2(d * s, 5.0) : vec2(wire * s, 2.0);
        }
        vec2 map(vec3 p) {
            vec2 m = vec2(length(p.yz - vec2(0.0, TOP + 0.6)) - 0.9, 1.0); float i = clamp(floor(p.x / STEP_ + 50.0), 0.0, 99.0);
            float box = max(max(p.z - (TOP - LONG + 22.0), (falls > 0.5 ? -80.0 : TOP - LONG - 10.0) - p.z), abs(p.y) - 16.0);
            // A ray looks at three tapes, so it goes no farther than the next one.
            if (box < 1.0) { float clear_ = 4.4; for (int k = 2; k < 7; k++) { float a = i - float(k), b = i + float(k); if ((a >= 0.0 && pegs[int(a)] > 0.02) || (b <= 99.0 && pegs[int(b)] > 0.02)) break; clear_ += STEP_; } m.x = min(m.x, clear_); for (int k = -1; k <= 1; k++) {
                float j = i + float(k); if (j < 0.0 || j > 99.0) continue; float on = pegs[int(j)]; if (on < 0.02) continue;
                vec2 h = hang(j); float down = LONG - 5.0, gone = max(on - 1.0, 0.0); on = min(on, 1.0); vec3 q = p - vec3(tapeX(j) + gone * 9.0 * (hash(j) - 0.5), -leanAt(down, h.x) + curl(j, down) - gone * 14.0 * hash(j + 0.5), TOP - down - 2.0 + 16.0 * (1.0 - on) * (1.0 - on) - 490.0 * gone * gone);
                if (gone > 0.0) { q.yz = turn(q.yz, gone * (9.0 + 8.0 * hash(j + 2.0))); q.xz = turn(q.xz, gone * 12.0 * (hash(j + 3.0) - 0.5)); }
                q.xy = turn(q.xy, -h.y * 0.9); q.xz = turn(q.xz, 0.5 * (1.0 - on) + 0.10 * (hash(j) - 0.5)); m = near2(m, peg(q, 2.0) * vec2(0.85, 1.0));
            } } else m.x = min(m.x, box); return m;
        }
        vec3 thing(Hit hit, Ray r) {
            Surface s = surface(vec3(0.60, 0.61, 0.60), 0.3, 1.0); if (hit.id > 4.5) s = surface(vec3(0.80, 0.455, 0.008) * (0.85 + 0.2 * noise(hit.p * vec3(3.0, 3.0, 0.7))), 0.45);
            vec3 sun = sunAt(hit.p); float f = fresnel(max(dot(hit.n, -r.direction), 0.0), 0.04); vec3 f0 = mix(vec3(f * (1.0 - s.rough)), s.color, s.metal);
            vec3 c = shade(s, hit, r, toSun, SUN) * sun + s.color * (1.0 - s.metal) * mix(vec3(0.16, 0.18, 0.15), vec3(0.34, 0.39, 0.32), 0.5 + 0.5 * dot(hit.n, vec3(0.0, 0.8, 0.5))) + f0 * softRoom(reflect(r.direction, hit.n));
            if (hit.id > 4.5) c += s.color * SUN * 0.10; return c;
        }
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.026) * 1.07; }
        vec3 light(Ray ray) {
            fine = footprint(1.0); float tr = roomAt(ray); Hit hit = march(ray, min(tr, 900.0), 150);
            float t = hit.found ? min(hit.t, tr) : tr; int which_ = -1; vec2 at = vec2(0.0); vec3 hp = vec3(0.0), hn = vec3(0.0);
            // The tapes near the plane of the rail.
            float wide = 9.0, ta = (-wide * sign(ray.direction.y) - ray.origin.y) / ray.direction.y, tb = (wide * sign(ray.direction.y) - ray.origin.y) / ray.direction.y;
            vec3 pa = ray.origin + ray.direction * max(ta, 0.0), pb = ray.origin + ray.direction * tb;
            if (tb > 0.0 && max(pa.z, pb.z) > TOP - LONG - 2.0 && min(pa.z, pb.z) < TOP + 2.0) {
                float i0 = floor(pa.x / STEP_ + 50.0), i1 = floor(pb.x / STEP_ + 50.0), dir = i1 >= i0 ? 1.0 : -1.0;
                for (int k = 0; k < 18; k++) {
                    float i = i0 + dir * (float(k) - 1.0); if ((i - i1) * dir > 1.0 || i < 0.0 || i > 99.0) continue;
                    vec2 h = hang(i); float x0 = tapeX(i), s = (0.5 * (ta + tb)), f = 0.0;
                    for (int j = 0; j < 4; j++) { vec3 p = ray.origin + ray.direction * s; float down = TOP - p.z, tw = tan(clamp(h.y * down / LONG, -1.2, 1.2)), y = -leanAt(down, h.x) + curl(i, down) + (p.x - x0) * tw; f = (p.y - y); s -= f / (ray.direction.y - tw * ray.direction.x + (abs(ray.direction.y - tw * ray.direction.x) < 0.05 ? 0.1 : 0.0)); }
                    vec3 p = ray.origin + ray.direction * s; float down = TOP - p.z, psi = clamp(h.y * down / LONG, -1.2, 1.2), u = (p.x - x0) / cos(psi);
                    float y = -leanAt(down, h.x) + curl(i, down) + (p.x - x0) * tan(psi);
                    if (!(s > 1.0 && s < t && abs(u) < HW && down > 0.0 && down < LONG && abs(p.y - y) < 0.4)) continue;
                    t = s; which_ = int(i); at = vec2(u, down); hp = p; hn = normalize(vec3(-sin(psi), cos(psi), -h.x * 0.8 - 0.07 * cos(down * 0.085 + 6.28 * hash(i * 3.3))));
                }
            } vec3 c;
            if (which_ >= 0) {
                float i = float(which_); bool back = dot(hn, ray.direction) < 0.0; vec3 n = back ? hn : -hn;
                vec3 sun = sunAt(hp) * mix(dusk, 1.0, min(pegs[which_], 1.0)); float nl = dot(n, toSun), px = max(t * fine, 0.012);
                vec3 in_ = SUN * sun * (max(nl, 0.0) * 0.95 + max(-nl, 0.0) * 0.50 + 0.05) + mix(vec3(0.050, 0.062, 0.052), vec3(0.20, 0.24, 0.19), 0.5 + 0.5 * dot(n, vec3(0.0, 0.85, 0.5)));
                // The text runs down the tape.
                float S = 1.30, d = 9.0; vec2 w = vec2(at.y, at.x) * S; d = min(d, head(w - vec2(17.2, 0.0))); d = min(d, sdBox(w - vec2(35.2, 0.0), vec2(0.22, 1.5)));
                d = min(d, hash(i) > 0.5 ? mid(w - vec2(36.8 + 31.0, 0.0)) : mid2(w - vec2(36.8 + 30.5, 0.0)));
                ${o.last ? 'd = min(d, line(w - vec2(LONG * S - 13.0, 0.0)));' : ''}
                float ink = smoothstep(px * S, -px * S, d) ; c = vec3(0.88, 0.88, 0.85) * in_ * 0.80; c = mix(c, vec3(0.012) * in_, ink * (back ? 0.30 : 0.985));
                c *= 0.82 + 0.18 * smoothstep(0.0, 0.15, HW - abs(at.x));
            } else if (hit.found && hit.t < tr) c = thing(hit, ray); else c = room(ray);
            // Air.
            vec3 sum = vec3(0.0); float far = min(t, 620.0);
            ${o.air ? `for (int i = 0; i < ${o.air}; i++) {
                float s = far * (float(i) + random(40)) / ${o.air.toFixed(1)}; vec3 p = ray.origin + ray.direction * s; float k = (WALL - p.y) / toSun.y; vec3 q = p + toSun * k, l = p + toSun * ((205.0 - p.y) / toSun.y);
                float w = k < 0.0 ? 0.0 : smoothstep(9.0, -9.0, pane(q.xz)) * (0.10 + 0.90 * smoothstep(-0.05, 0.35, noise(l.xz * 0.065 + vec2(0.1 * time, 0.0)) + 0.35 * noise(l.xz * 0.021)));
                sum += SUN * w * far / ${o.air.toFixed(1)} * 0.00008;
            }` : ''} return grade(c + sum);
        }`,
    })
}
