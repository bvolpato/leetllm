// A shoal in the sea: pale sand under clear water, with its ripples and its shadow. And the one picture that holds
// the sea, the sky, the fleet of boards, the ropes and the sand.
import { BOARD } from './board'
import { FLEET, ROPES } from './fleet'
import { PLANE } from './plane'
import { OCEAN } from './ocean'
import { SKY } from './sky'
import { WATER } from './water'

/** The sand: SHOAL is where it is (x, y, how wide, how high its top is under the still water). */
export const SAND = `
// How high the sand is. Under the still water it is below zero. Far from the shoal there is none.
float oneShoal(vec2 p, vec4 S, float wideX) {
    if (S.z <= 0.0) return -60.0;
    vec2 q = p - S.xy;
    float r = length(vec2(q.x * wideX, q.y)) / S.z;
    return S.w - 2.2 * smoothstep(0.35, 1.25, r + 0.18 * fbm(p * 0.09 + 3.0, 4)) - 5.0 * smoothstep(1.0, 1.9, r) - 30.0 * smoothstep(1.6, 3.2, r);
}
float sandAt(vec2 p) {
    float bank = max(oneShoal(p, SHOAL, STRETCH.x), oneShoal(p, SHOAL2, STRETCH.y));
    if (bank < -55.0) return -60.0;
    // Sand waves across the shoal, and ripples on them.
    float a = 0.8 + 0.5 * noise(p * 0.03), ph = dot(p, vec2(cos(a), sin(a)));
    bank += 0.12 * sin(ph * 0.55 + 2.0 * noise(p * 0.05)) + 0.045 * sin(ph * 2.1 + 3.0 * noise(p * 0.14));
    bank += 0.22 * fbm(p * 0.07 + 7.0, 4) + 0.05 * fbm(p * 0.6, 3);
    return bank;
}
vec3 sandLight(vec3 p, vec3 n, float shade) {
    vec3 col = mix(vec3(0.42, 0.345, 0.245), vec3(0.66, 0.585, 0.455), smoothstep(-0.35, 0.40, fbm(p.xy * 0.5, 5)));
    col *= 0.90 + 0.22 * noise(p.xy * 9.0);
    // Shell gravel in the hollows of the ripples.
    col = mix(col, vec3(0.56, 0.545, 0.50), smoothstep(0.55, 0.9, noise(p.xy * 26.0)) * 0.35);
    return col * (skyOn(n) * 0.85 + SUNLIGHT * max(dot(n, SUN), 0.0) * 0.85 * shade);
}
`

/** The whole picture: FLEETN boards, ROPESN ropes, one shoal. */
export const FLEETSCAPE = `${OCEAN} ${SKY} ${WATER} ${BOARD} ${FLEET} ${PLANE} ${ROPES} ${SAND}
// The sun through the boards: a cheap box test is enough for a shadow.
float sunShade(vec3 p) {
    Seen s = toFleet(Ray(p + SUN * 0.05, SUN), 26.0, false, 1);
    return s.name < 0.0 ? 1.0 : 0.15;
}
// What is under the water on a ray that went in: the sand, or the dark.
vec3 underWater(vec3 p, vec3 d, float milk, out float deep) {
    vec3 sum = vec3(0.0), left = vec3(1.0);
    float before = 0.0;
    deep = 1.0;
    for (int i = 0; i < 9; i++) {
        float s = 0.16 * pow(1.62, float(i)) * (0.8 + 0.4 * random(5)), ds = s - before;
        before = s;
        vec3 q = p + d * s;
        left *= exp(-TAKES * ds);
        // The posts go on under the water. Without this they look cut off at the surface.
        for (int k = 0; k < FLEETN; k++) {
            vec4 f = FEET(k);
            if (min(length(q.xy - f.xy), length(q.xy - f.zw)) < 0.135) {
                float dark = smoothstep(2.4, 0.2, -q.z) * 0.5 + 0.12;
                return sum + left * vec3(0.030, 0.028, 0.024) * dark * (skyOn(vec3(0.0, 0.0, 1.0)) + SUNLIGHT * 0.12);
            }
        }
        if (q.z < sandAt(q.xy)) {
            float e = max(0.02, footprint(s) * 0.8);
            vec3 n = normalize(vec3(sandAt(q.xy - vec2(e, 0.0)) - sandAt(q.xy + vec2(e, 0.0)), sandAt(q.xy - vec2(0.0, e)) - sandAt(q.xy + vec2(0.0, e)), 2.0 * e));
            deep = 0.0;
            return sum + left * sandLight(q, n, sunShade(q)) * 0.52;
        }
        float under = seaLow(q.xy) - q.z;
        if (under < 0.0) return sum + left * mix(skySoft(normalize(d + vec3(0.0, 0.0, 0.16)), 0.06), vec3(0.5, 0.48, 0.42), 0.15) * 0.62;
        float back = seaLow(q.xy + DAY * 1.6) - q.z, side = exp(-0.62 * max(back, 0.0)) * smoothstep(1.9, 1.1, back);
        vec3 from = vec3(0.24, 0.265, 0.27) * exp(-TAKES * under * 0.8) + vec3(1.15, 1.0, 0.74) * exp(-TAKES * 1.3) * side * exp(-under * 0.8);
        sum += left * from * (GIVES + milk * vec3(0.060, 0.082, 0.080)) * ds * 0.42;
    }
    return sum + left * DEEP * 0.3;
}
vec3 seaOf(Ray ray, float t, float near_, out float shine, out vec3 mirror) {
    vec3 p = ray.origin + ray.direction * t, v = -ray.direction;
    vec2 low = lowSlope(p.xy);
    float wide = footprint(t) / max(dot(normalize(vec3(-low, 1.0)), v), 0.09), lost, milk;
    vec2 sl = seaSlope(p.xy, wide, lost);
    vec3 n = normalize(vec3(-sl, 1.0));
    float sg = sqrt(lost + 0.0006), all = 0.0;
    vec3 m = n;
    for (int i = 0; i < 3; i++) {
        float a = 6.2832 * random(6 + i * 3), g = sg * sqrt(-log(max(random(7 + i * 3), 1e-4)));
        vec3 k = normalize(vec3(-sl - g * vec2(cos(a), sin(a)), 1.0));
        float see = max(dot(k, v), 0.0);
        all += see;
        if (see > 0.0 && random(8 + i * 3) * all <= see) m = k;
    }
    if (dot(m, v) < 0.025) m = normalize(m + v * (0.025 - dot(m, v)));
    if (dot(n, v) < 0.03) n = normalize(n + v * (0.03 - dot(n, v)));
    vec3 r = reflect(ray.direction, m);
    float f = 0.02 + 0.98 * pow(1.0 - max(dot(m, v), 0.0), 5.0 * exp(-2.2 * sqrt(lost))) / (1.0 + 9.0 * lost);
    float open = 1.0, s = 0.25;
    for (int i = 0; i < 7; i++) { vec3 q = p + r * s; open = min(open, 1.0 + (q.z + 0.05 - seaLow(q.xy)) / (0.10 * s + 0.08)); s *= 2.0; if (open < 0.0 || q.z > 4.2) break; }
    open = clamp(open, 0.0, 1.0) * smoothstep(-0.12, 0.03, r.z);
    mirror = normalize(vec3(r.xy, max(r.z, 0.004)));
    vec3 c = mix(DEEP * 1.4 + vec3(0.012, 0.018, 0.019), skySoft(mirror, 0.02 + 0.6 * sqrt(lost)), open) * f;
    float deep;
    c += underWater(p, refract(ray.direction, n, 0.75), milk, deep) * (1.0 - f);
    shine = f * open;
    // Foam: what the sea makes, what stands in it, and what breaks over the sand.
    float surf = 0.0;
    if (SHOAL.z > 0.0) {
        float d = -sandAt(p.xy) - 0.1;
        // The sea breaks where the sand comes up, in a band that comes and goes, and it runs thin over the shallows.
        surf = smoothstep(0.85, 0.15, d) * smoothstep(0.35, 0.72, 0.5 + 0.5 * sin(dot(p.xy, WIND) * 0.5 - time * 1.1 + 2.0 * noise(p.xy * 0.2))) * smoothstep(-0.2, 0.4, noise(p.xy * 0.6 + 2.0));
        surf = max(surf, smoothstep(0.10, -0.25, d) * 0.7);
    }
    float foam = foamAt(p.xy, wide, clamp(near_ + surf, 0.0, 1.0), milk);
    if (foam > 0.004) {
        vec2 u = p.xy / 1.9 + 0.37, q = lace(u), e = vec2(0.012, 0.0);
        vec2 bump = vec2(lace(u + e.xy).y - q.y + 0.6 * (lace(u + e.xy).x - q.x), lace(u + e.yx).y - q.y + 0.6 * (lace(u + e.yx).x - q.x)) / (e.x * 1.9) * 0.034 * exp(-wide * 18.0);
        vec3 fn = normalize(vec3(-sl * 0.9 - bump, 1.0));
        float sun = max(dot(fn, SUN), 0.0), high = seaLow(p.xy + SUN.xy * 5.0) - p.z;
        vec3 white = vec3(0.82, 0.85, 0.84) * (skyOn(fn) * 1.05 + SUNLIGHT * sun * smoothstep(0.9, -0.1, high) * 0.55) * (0.52 + 0.62 * q.y);
        shine *= 1.0 - foam;
        c = mix(c, white, foam * mix(0.62, 0.97, smoothstep(0.25, 0.9, foam)));
    }
    return c;
}
// The air over the water, which takes everything in the end.
vec3 seaHaze(vec3 d) { return vec3(0.30, 0.31, 0.30) * (0.45 + 1.1 * pow(toward(d), 10.0)); }
vec3 fleetscape(Ray ray) {
    float t = toSea(ray, 2500.0, 1.0), far = t < 0.0 ? 160.0 : t;
    Rope rope = toRopes(ray, far);
    Planed pl = toPlanes(ray, min(far, rope.t));
    Seen b = toFleet(ray, min(min(far, rope.t), pl.t), true, 60);
    vec3 c;
    if (b.name >= 0.0) c = fleetLight(b, ray, true);
    else if (pl.part >= 0.0 && pl.t < rope.t) c = mix(planeSkin(pl.p, pl.part, pl.n, ray), seaHaze(ray.direction), 1.0 - exp(-pl.t / 160.0));
    else if (rope.t < far) c = mix(ropeLight(rope, ray), seaHaze(ray.direction), 1.0 - exp(-rope.t / 160.0));
    else {
        vec4 torn = spray(ray, t < 0.0 ? 200.0 : t);
        if (t < 0.0) c = skyLight(ray.direction.z > 0.0 ? ray.direction : normalize(vec3(ray.direction.xy, 0.001)));
        else {
            float shine;
            vec3 m, p = ray.origin + ray.direction * t;
            c = seaOf(ray, t, clamp(fleetFoam(p.xy) + ropeFoam(p.xy), 0.0, 1.0), shine, m);
            if (shine > 0.01) {
                Ray up = Ray(p + vec3(0.0, 0.0, 0.01), m);
                Seen k = toFleet(up, 12.0, false, 1);
                if (k.name >= 0.0) c = mix(c, vec3(0.20, 0.205, 0.195) * (0.5 + 0.6 * float(k.id < 0.5)), shine * 0.85);
            }
            c = mix(c, seaHaze(ray.direction), 1.0 - exp(-t / 520.0));
        }
        c = mix(c, torn.rgb, torn.a);
    }
    return c;
}
`
