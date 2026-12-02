// The place of the film: the sea, the sky over it, and one board in it, as a GPU draws them.
import { letters, registerFont } from 'vizmatic/stage'
import { BOARD } from './board'
import { OCEAN, sea } from './ocean'
import { SKY } from './sky'
import { billows, lace } from './tiles'
import { WATER } from './water'

export const PAINTER = registerFont('painter', new URL('../fonts/LeagueGothic.ttf', import.meta.url))
/** A name as a sign painter writes it. `size` is how high a capital is on the board. */
export const painted = (name: string, size = 0.4) => letters(name, { font: PAINTER, size, tracking: 0.035, fat: 0.003 })
export const CLOUD = billows(), LACE = lace()
/** The sea of the film in the storm. */
export const STORM = sea({ seed: 3, peak: 58, toward: -1.25, high: 3.9, along: 6, chop: 1.35, small: 1.2, foam: 0.6 })
export const WIND: [number, number] = [-0.24, 0.97]
/** The sea where the water is shallow: shorter waves, and the wind has less of a hold on it. */
export const SHOALSEA = sea({ seed: 5, peak: 34, toward: -1.25, high: 1.45, along: 5, chop: 1.1, small: 1.0, foam: 0.42 })
/** The water when the weather has gone: a long low swell and almost no break in it. */
export const CALMSEA = sea({ seed: 9, peak: 44, toward: -1.1, high: 0.46, along: 7, chop: 0.7, small: 0.8, foam: 0.12 })
/** The tiles of a sea at a time of its own. */
export const tilesAt = (of: typeof STORM, from: number, speed = 1) => ({ OC0: (t: number) => of.at(t * speed + from).OC0, OC1: (t: number) => of.at(t * speed + from).OC1, OC2: (t: number) => of.at(t * speed + from).OC2, OC3: (t: number) => of.at(t * speed + from).OC3 })

/** One board in the sea: uniforms BAT, BROT, POSTS, and the texture word. */
export const ONE = `
vec3 inBoard(vec3 p) { return (p - BAT) * BROT; }
float map(vec3 p) { float id; return boardShape(inBoard(p), id); }
// A ray that does not come near the board does not look at it.
bool nearBoard(Ray ray, out float from) {
    vec3 o = inBoard(ray.origin), d = ray.direction * BROT, lo = vec3(-BW - 0.05, -0.10, -BD - 0.02), hi = vec3(BW + 0.05, 0.30, BZ + BH + 0.28);
    vec3 a = (lo - o) / d, b = (hi - o) / d, m = min(a, b), M = max(a, b);
    from = max(max(m.x, m.y), max(m.z, 0.0));
    return from < min(min(M.x, M.y), M.z);
}
Hit toBoard(Ray ray, float far, int steps) {
    float from;
    if (!nearBoard(ray, from) || from > far) return Hit(false, far, vec3(0.0), vec3(0.0), -1.0);
    Hit h = march(Ray(ray.origin + ray.direction * from, ray.direction), min(far - from, 6.0), steps);
    h.t += from;
    return h;
}
vec3 boardLight(Hit hit, Ray ray, bool full) {
    float id, rough;
    vec3 q = inBoard(hit.p);
    boardShape(q, id);
    vec3 ln = hit.n * BROT, col = boardSkin(q, id, hit.p.z - seaLow(hit.p.xy), ln, rough), n = normalize(BROT * ln);
    float open = full ? occlusion(hit.p, hit.n, 0.25) : 0.7, sun = full ? shadow(hit.p + hit.n * 0.004, SUN, 3.0, 0.035, 26) : 0.6;
    Surface s = surface(col, rough);
    Hit h = hit; h.n = n;
    vec3 r = reflect(ray.direction, n), c = col * skyOn(n) * mix(0.25, 1.0, open) + shade(s, h, ray, SUN, SUNLIGHT) * sun;
    float f = fresnel(max(dot(n, -ray.direction), 0.0), 0.04) * (1.0 - rough) * (1.0 - rough);
    return c + f * open * (r.z > 0.0 ? skySoft(r, rough * 0.5) : DEEP * 2.0);
}
// Water that drips from the foot of the board.
float drips(Ray ray, float far) {
    vec3 o = inBoard(ray.origin), d = ray.direction * BROT;
    float t = -o.y / d.y, sum = 0.0;
    if (t < 0.0 || t > far) return 0.0;
    vec3 q = o + d * t;
    if (abs(q.x) > BW || q.z > BZ - BH + 0.01 || q.z < 0.0) return 0.0;
    for (int i = 0; i < 16; i++) {
        vec3 h = hash3(float(i) + 0.5);
        float x = (h.x * 2.0 - 1.0) * BW, life = 0.55 + 0.9 * h.y, u = fract(time / life + h.z) * life, fall = 4.9 * u * u, len = 0.006 + 9.8 * u * 0.010;
        float dz = q.z - (BZ - BH - fall), dx = abs(q.x - x - 0.01 * noise(vec2(x * 9.0, dz))), in_ = smoothstep(len, len * 0.4, abs(dz));
        sum += in_ * smoothstep(0.0052, 0.0020, dx) + 0.7 * smoothstep(0.006, 0.002, dx) * smoothstep(-0.028 * h.y, 0.0, q.z - BZ + BH) * step(q.z, BZ - BH);
    }
    return min(sum, 1.0);
}
`
/** A whole picture of the sea with one board in it, from over the water. */
export const SEASCAPE = `const float CLEAR = 0.0;
${OCEAN} ${SKY} ${WATER} ${BOARD} float nameAt(vec2 w) { return word(w); } float shavedTo() { return -BW - 1.0; } ${ONE}
vec3 seascape(Ray ray) {
    float t = toSea(ray, 2500.0, 1.0), far = t < 0.0 ? 40.0 : t;
    Hit b = toBoard(ray, far, 110);
    vec3 c;
    float drop = drips(ray, b.found ? b.t : far);
    if (b.found) c = boardLight(b, ray, true);
    else {
        vec4 torn = spray(ray, t < 0.0 ? 200.0 : t);
        if (t < 0.0) c = skyLight(ray.direction.z > 0.0 ? ray.direction : normalize(vec3(ray.direction.xy, 0.001)));
        else {
            vec3 p = ray.origin + ray.direction * t, m;
            vec2 d0 = p.xy - POSTS.xy, d1 = p.xy - POSTS.zw, more = vec2(0.0);
            float r0 = length(d0), r1 = length(d1), near_ = 0.0, shine;
            // A collar of foam at each post, and what the wind draws out of it.
            if (min(r0, r1) < 4.0) {
                float w = 0.13 * noise(p.xy * 5.0 + time * 0.4) + 0.06 * noise(p.xy * 13.0);
                near_ = smoothstep(0.54, 0.15, r0 + w) + smoothstep(0.54, 0.15, r1 + w) + 0.62 * exp(-min(r0, r1) * 1.3);
                near_ += 0.40 * smoothstep(0.6, 0.0, min(abs(dot(d0, vec2(-WIND.y, WIND.x))), abs(dot(d1, vec2(-WIND.y, WIND.x)))) + w) * exp(-abs(dot(d0, WIND)) * 0.45);
                more = normalize(d0) * 0.20 * cos(r0 * 24.0 - time * 8.0) * exp(-r0 * 2.6) + normalize(d1) * 0.20 * cos(r1 * 24.0 - time * 8.0) * exp(-r1 * 2.6);
            }
            c = waterLight(ray, t, p, more, near_, m, shine);
            if (shine > 0.01 && min(r0, r1) < 9.0) { Ray up = Ray(p + vec3(0.0, 0.0, 0.01), m); Hit k = toBoard(up, 9.0, 44); if (k.found) c += shine * (boardLight(k, up, false) - skySoft(m, 0.02)); }
            c = mix(c, vec3(0.30, 0.31, 0.30) * (0.45 + 1.1 * pow(toward(ray.direction), 10.0)), 1.0 - exp(-t / 520.0));
        }
        c = mix(c, torn.rgb, torn.a);
    }
    return mix(c, skySoft(normalize(vec3(ray.direction.xy, 0.25)), 0.2) * 1.5 + vec3(0.05), drop * 0.65);
}
`
