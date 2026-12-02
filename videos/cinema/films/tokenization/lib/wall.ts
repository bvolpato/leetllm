// The wall of holes: one hole for each piece, on both sides of an aisle to the window at its end. Each hole has the foot of its piece, and its number.
// y goes along the aisle. A hole is HW wide and HH high. There are ROWS of them. The number of a hole is 2 * (row + ROWS * column) + side.
import { shader } from 'vizmatic/stage'
import { DIG } from './box'
import { NOISE, NOISE_GLSL, RAG } from './bake'
import { facts } from './data'
import { type Cam, flicker, ROOM, STUFF } from './shop'

type N = number | ((t: number) => number)
export const ROWS = 49, HW = 2.9, HH = 1.9, AISLE = 34
/** Where the hole of a piece is: its middle. */
export function hole(id: number) { const side = id % 2, n = (id - side) / 2, row = n % ROWS, col = Math.floor(n / ROWS); return { x: side ? AISLE : -AISLE, y: (col + 0.5) * HW, z: (row + 0.5) * HH, side } }
export const COLUMNS = Math.ceil(facts.case.holes / 2 / ROWS)
export interface Wall { camera: Cam; slide?: N; exposure?: N; samples?: number; id?: number; uniforms?: Record<string, unknown> }
export function wall(name: string, o: Wall) {
    const end = COLUMNS * HW
    return shader({
        name, samples: o.samples ?? 16, shutter: 1 / 60, camera: o.camera, exposure: o.exposure ?? 1.0, grain: 0.07, vignette: 0.4, glare: 0.05,
        uniforms: { day: 3.4, fire: (t: number) => 4 * flicker(t), bulb: 0, card: 0.3, back_: 0.01, spin: 0, tilt: 0, ride: [0, 0, 0], lampAt: [0, 0, 0], slide: o.slide ?? 1, ours: o.id ?? facts.piece.id, ...o.uniforms } as never,
        textures: { vol: NOISE, rag: RAG, dig: DIG.texture },
        glsl: `${NOISE_GLSL}${DIG.glsl}${ROOM}${STUFF}
        const float A = ${AISLE.toFixed(1)}, HW = ${HW.toFixed(2)}, HH = ${HH.toFixed(2)}, ROWS = ${ROWS}.0, END = ${end.toFixed(1)}, TOP = ${(ROWS * HH).toFixed(1)};
        // Light at a place of the aisle: the white end, and the fire behind the eye, low.
        vec3 aisleLight(vec3 p, vec3 n) {
            float far = max(END + 30.0 - p.y, 20.0); vec3 w = vec3(-p.x, far, 60.0 - p.z), f = vec3(-p.x * 0.4, eye.y - 60.0 - p.y, 6.0 - p.z); float lw = length(w), lf = length(f);
            // Windows over the top of the left wall let the day in, in slats.
            float slat = smoothstep(0.30, 0.42, abs(fract(p.y / 130.0 + 0.1) - 0.5)); vec3 s = normalize(vec3(-0.55, 0.35, 0.75));
            return DAY * day * (0.9 * max(dot(n, w / lw), 0.0) * (900.0 / (900.0 + lw)) + 0.10 * max(dot(n, s) + 0.15, 0.0) * (0.25 + slat) * smoothstep(-10.0, 80.0, p.z) + 0.012) + FIRE * fire * 0.30 * max(dot(n, f / lf) + 0.15, 0.0) * 9000.0 / (9000.0 + lf * lf);
        }
        float number_(float n, vec2 u) { float count = n > 99999.5 ? 6.0 : n > 9999.5 ? 5.0 : n > 999.5 ? 4.0 : n > 99.5 ? 3.0 : n > 9.5 ? 2.0 : 1.0, c = floor(u.x / 0.62 + count * 0.5); if (c < 0.0 || c > count - 0.5) return 0.4; float d = floor(mod(n / pow(10.0, count - 1.0 - c) + 0.0001, 10.0)); return dig_at(d, vec2(u.x - (c + 0.5 - count * 0.5) * 0.62, u.y)); }
        vec3 woodAt(vec3 p, float t, float seed) { vec4 hi = V(vec3(p.y * 0.045, p.z * 0.6, seed)), lo = V(vec3(p.y * 0.01, p.z * 0.03, seed + 0.3)); return mix(vec3(0.052, 0.030, 0.016), vec3(0.185, 0.110, 0.060), smoothstep(-0.35, 0.5, hi.r * 1.2 + lo.r)) * (0.75 + 0.5 * lo.g); }
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction;
            float side = d.x > 0.0 ? 1.0 : -1.0, tw = (side * A - o.x) / d.x, tf = d.z < 0.0 ? (-4.0 - o.z) / d.z : 1e6, te = d.y > 0.0 ? (END + 6.0 - o.y) / d.y : 1e6, tt = d.z > 0.0 ? (TOP + 40.0 - o.z) / d.z : 1e6, t = min(min(tw, tf), min(te, tt));
            vec3 p = o + d * t, c;
            if (t == te) { vec2 u = vec2(p.x, p.z - 58.0); vec2 g = abs(fract(vec2(u.x / 19.0 + 0.5, u.y / 22.0)) - 0.5) * vec2(19.0, 22.0); float bar = max(smoothstep(1.2, 0.8, 9.5 - g.x), smoothstep(1.2, 0.8, 11.0 - g.y)); c = DAY * day * 1.5 * step(abs(u.x), 28.0) * step(abs(u.y), 56.0) * (1.0 - bar) + DAY * day * 0.03; }
            else if (t == tf) { float board = floor(p.x / 12.0); vec4 g = V(vec3(p.y * 0.01, p.x * 0.2, board * 0.3)); Stuff m; vec3 n = vec3(0.0, 0.0, 1.0), k = vec3(0.065, 0.040, 0.024) * (0.7 + 0.5 * hash(board)) * (1.0 + g.r); k *= 1.0 - 0.85 * smoothstep(5.75, 5.95, abs(fract(p.x / 12.0) - 0.5) * 12.0); c = k * aisleLight(p, n); vec3 r = vec3(d.x, d.y, -d.z); float f = 0.04 + 0.5 * pow(1.0 - max(-d.z, 0.0), 5.0); float te2 = (END + 6.0 - p.y) / max(r.y, 1e-3); vec3 q = p + r * te2; c += f * DAY * day * 0.6 * smoothstep(60.0, 10.0, abs(q.x)) * smoothstep(130.0, 70.0, q.z) * (0.6 + 0.5 * g.g); }
            else if (t == tt) c = vec3(0.004, 0.0032, 0.0026) * (0.5 + 0.5 * smoothstep(0.1, 0.0, abs(fract(p.y / 90.0) - 0.5) - 0.42)) + DAY * day * 0.0015;
            else {
                // The wall: a grid of holes. Inside of a hole, the ray goes on to its sides, or to the foot of the piece.
                vec3 n = vec3(-side, 0.0, 0.0); vec2 u = vec2(p.y / HW, p.z / HH), id = floor(u), k = (fract(u) - 0.5) * vec2(HW, HH), half_ = vec2(HW, HH) * 0.5 - vec2(0.17, 0.15);
                vec2 e = half_ - abs(k); float f = footprint(t); bool any = id.y >= 0.0 && id.y < ROWS && id.x >= 0.0;
                float open_ = any ? smoothstep(-f, f, min(e.x, e.y)) : 0.0, row = id.y, id_ = 2.0 * (row + ROWS * id.x) + (side > 0.0 ? 1.0 : 0.0);
                // The frame.
                vec3 wood = woodAt(p, t, 0.2) ; float edge = smoothstep(0.10, 0.0, abs(min(e.x, e.y)) ); vec3 nf = normalize(n + 0.5 * edge * vec3(0.0, e.x < e.y ? sign(k.x) : 0.0, e.x < e.y ? 0.0 : sign(k.y)) + 0.10 * vec3(0.0, V(p * 0.5).g, V(p * 0.5).a));
                c = wood * aisleLight(p, nf) * (1.0 + 0.6 * edge) * (any ? 1.0 : 0.35);
                // A strip of brass under each tenth row has the number of the case.
                if (open_ > 0.001) {
                    vec3 h = hash3(vec2(id_, 3.0)); bool mine = abs(id_ - ours) < 0.5;
                    float depth = mine ? mix(0.02, 0.62, slide) : 0.12 + 0.5 * h.x * h.x, empty = !mine && h.y > 0.965 ? 1.0 : 0.0;
                    if (empty > 0.5) depth = 3.0;
                    vec3 q = vec3(0.0, k), dd = vec3(d.x * side, d.y, d.z);
                    dd.yz = mix(dd.yz, vec2(1e-3), vec2(lessThan(abs(dd.yz), vec2(1e-3)))); vec2 ts = (sign(dd.yz) * half_ - q.yz) / dd.yz; float tb = depth / dd.x, ti = max(min(min(ts.x, ts.y), max(tb, 0.0)), 0.0);
                    vec3 w = q + dd * ti; vec3 in_; float deep = clamp(w.x / 3.0, 0.0, 1.0);
                    if (ti >= tb) {
                        // The foot of the piece: lead, and its number.
                        vec3 P = vec3(side * A + side * depth, p.y + dd.y * ti, p.z + dd.z * ti); Hit hit; hit.t = t + ti; hit.p = P; hit.n = n;
                        vec2 b = half_ - vec2(0.10, 0.14) - abs(w.yz); float gap = smoothstep(0.02, -0.02, min(b.x, b.y));
                        Stuff m = lead(vec3(w.yz, h.z * 20.0), n, hit.t, 0.55 * smoothstep(0.12, 0.0, min(b.x, b.y)), 0.0, vec3(0.0, 1.0, 0.0), h.x * 5.0);
                        vec2 nu = vec2(w.y * side * -1.0, w.z) / 0.62; float dn = number_(id_, nu) * 0.62, ink = smoothstep(f, -f, dn) * smoothstep(0.35, 0.08, f);
                        m.color *= mine ? 1.9 : 0.8; m.color = mix(m.color, vec3(0.010), ink * 0.92);
                        vec3 l = aisleLight(P, normalize(m.n + vec3(0.0, 0.35, 0.1)));
                        in_ = m.color * l * mix(0.75, 0.3, m.metal * 0.5) * (0.35 + 0.65 * smoothstep(-0.6, 0.5, w.y / half_.x + 0.4)) + DAY * day * 0.02 * pow(max(0.0, 1.0 - abs(d.x)), 3.0) * (1.0 - ink);
                        in_ = mix(in_, vec3(0.0015), gap);
                    } else { bool sideWall = ts.x < ts.y; vec3 nn = sideWall ? vec3(0.0, -sign(dd.y), 0.0) : vec3(0.0, 0.0, -sign(dd.z)); in_ = woodAt(p + d * ti, t, 0.7) * aisleLight(p, nn) * exp(-w.x * 1.3) * 0.8; }
                    // Far away, a hole is smaller than a point of the picture: there the wall has the mean light of its holes, with a little of each.
                    float far_ = smoothstep(0.7, 2.2, f / max(abs(d.x), 0.02));
                    vec3 mean = (vec3(0.17) * aisleLight(p, normalize(n + vec3(0.0, 0.35, 0.1))) * 0.50) * (0.75 + 0.5 * h.z) + wood * 0.0;
                    c = mix(mix(c, in_, open_), mix(c, mean, 0.62), far_);
                }
            }
            // Dust in the light of the end.
            float g = exp(-dot(d.xz - vec2(0.0, 0.02), d.xz - vec2(0.0, 0.02)) * 26.0) * smoothstep(0.0, 0.4, d.y);
            float haze_ = 1.0 - exp(-t * 0.00042);
            c = mix(c, DAY * day * (0.030 + 0.15 * g), haze_);
            return c;
        }`,
    })
}
