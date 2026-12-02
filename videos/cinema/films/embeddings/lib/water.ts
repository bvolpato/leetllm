// What light does at the sea: the mirror of the sky, the green that day leaves in a thin crest, and foam.

export const WATER = `
const vec3 DEEP = vec3(0.0065, 0.0185, 0.0200);
// What water takes of the light on each meter, and what it gives back of it.
const vec3 TAKES = vec3(0.98, 0.300, 0.370), GIVES = vec3(0.0150, 0.0330, 0.0320);
// Foam: how much of the water it covers, from what the breaks left. near is foam of a thing in the water.
float foamAt(vec2 p, float wide, float near, out float milk) {
    vec4 a = tile0(p), b = tile1(p);
    float crest = smoothstep(-0.2, 1.1, a.x);
    float gust = 0.5 + 0.5 * noise(p * 0.05 + 3.0);
    float made = clamp(a.w * 0.95 + b.w * (0.10 + 0.50 * crest) * gust, 0.0, 1.0);
    // Streaks lie along the wind, between the breaks.
    vec2 w = vec2(dot(p, WIND), dot(p, vec2(-WIND.y, WIND.x)));
    float streak = smoothstep(0.10, 0.55, noise(vec2(w.x * 0.045, w.y * 0.42) + 0.35 * noise(p * 0.21))) * 0.30 * FOAM;
    float cover = clamp(made * FOAM + streak + near, 0.0, 1.0);
    milk = clamp(made * FOAM + near * 0.8, 0.0, 1.0);
    if (cover < 0.012) return 0.0;
    vec2 drift = p + 0.10 * a.yz;
    vec2 l1 = lace(vec2(dot(drift, WIND) * 0.62, dot(drift, vec2(-WIND.y, WIND.x))) / 5.3), l2 = lace(drift.yx / 1.9 + 0.37);
    float grain = 0.62 * l1.x + 0.38 * l2.x, edge = 0.10 + wide * 0.5;
    float lacy = smoothstep(1.0 - cover - edge, 1.0 - cover + edge, grain + 0.06);
    float full = smoothstep(0.55, 0.95, cover + 0.35 * (l2.y - 0.5));
    float seen = max(lacy * smoothstep(0.0, 0.30, cover) * 0.92, full);
    return clamp(mix(seen, cover * cover * 0.8 + 0.2 * cover, smoothstep(0.02, 0.5, wide)), 0.0, 1.0);
}
// Light in the water along a ray that went in: what comes through the crest from behind it, and what the water gives back.
vec3 inWater(vec3 p, vec3 d, float milk) {
    vec3 sum = vec3(0.0), left = vec3(1.0);
    float before = 0.0;
    for (int i = 0; i < 7; i++) {
        float s = 0.16 * pow(1.80, float(i)) * (0.75 + 0.5 * random(5)), ds = s - before;
        before = s;
        vec3 q = p + d * s;
        float deep = seaLow(q.xy) - q.z;
        left *= exp(-TAKES * ds);
        if (deep < 0.0) return sum + left * mix(skySoft(normalize(d + vec3(0.0, 0.0, 0.16)), 0.06), vec3(0.5, 0.48, 0.42), 0.15) * 0.62;
        // From above, and from the side where the day is: near a crest the way is short.
        float back = seaLow(q.xy + DAY * 1.6) - q.z, side = exp(-0.62 * max(back, 0.0)) * smoothstep(1.9, 1.1, back);
        vec3 from = vec3(0.26, 0.29, 0.30) * exp(-TAKES * deep * 0.8) + vec3(1.15, 1.0, 0.74) * exp(-TAKES * 1.3) * side * exp(-deep * 0.8);
        sum += left * from * (GIVES + milk * vec3(0.060, 0.082, 0.080)) * ds * 0.42;
    }
    return sum + left * DEEP * 0.3;
}
vec3 waterLight(Ray ray, float t, vec3 p, vec2 more, float nearFoam, out vec3 mirror, out float shine) {
    vec3 v = -ray.direction;
    // How wide a pixel is on the water, on the side of the wave that it sees.
    vec2 low = lowSlope(p.xy);
    float wide = footprint(t) / max(dot(normalize(vec3(-low, 1.0)), v), 0.09), lost, milk;
    vec2 sl = seaSlope(p.xy, wide, lost) + more;
    vec3 n = normalize(vec3(-sl, 1.0));
    // What is finer than a pixel: of three small sides, the one that looks to the eye is the one that is seen.
    float sg = sqrt(lost + 0.0006), all = 0.0;
    vec3 m = n;
    for (int i = 0; i < 3; i++) {
        float a = 6.2832 * random(6 + i * 3), g = sg * sqrt(-log(max(random(7 + i * 3), 1e-4)));
        vec3 k = normalize(vec3(-sl - g * vec2(cos(a), sin(a)), 1.0));
        float see = max(dot(k, v), 0.0);
        all += see;
        if (see > 0.0 && random(8 + i * 3) * all <= see) m = k;
    }
    float nv = dot(m, v);
    if (nv < 0.025) { m = normalize(m + v * (0.025 - nv)); }
    nv = dot(n, v);
    if (nv < 0.03) { n = normalize(n + v * (0.03 - nv)); }
    vec3 r = reflect(ray.direction, m);
    float f = 0.02 + 0.98 * pow(1.0 - max(dot(m, v), 0.0), 5.0 * exp(-2.2 * sqrt(lost))) / (1.0 + 9.0 * lost);
    // Does the mirror see the sky, or another wave?
    float open = 1.0, s = 0.25;
    for (int i = 0; i < 7; i++) { vec3 q = p + r * s; open = min(open, 1.0 + (q.z + 0.05 - seaLow(q.xy)) / (0.10 * s + 0.08)); s *= 2.0; if (open < 0.0 || q.z > 4.2) break; }
    open = clamp(open, 0.0, 1.0) * smoothstep(-0.12, 0.03, r.z);
    mirror = normalize(vec3(r.xy, max(r.z, 0.004)));
    vec3 other = DEEP * 1.4 + vec3(0.012, 0.018, 0.019);
    vec3 c = mix(other, skySoft(mirror, 0.02 + 0.6 * sqrt(lost)), open) * f;
    // The sun is behind the cloud. Where it comes through, the sea glitters.
    vec3 d = refract(ray.direction, n, 0.75);
    float foam = foamAt(p.xy, wide, nearFoam, milk);
    c += inWater(p, d, milk) * (1.0 - f);
    shine = f * open;
    if (foam > 0.004) {
        vec2 u = p.xy / 1.9 + 0.37, q = lace(u), e = vec2(0.012, 0.0);
        vec2 bump = (vec2(lace(u + e.xy).y - q.y + 0.6 * (lace(u + e.xy).x - q.x), lace(u + e.yx).y - q.y + 0.6 * (lace(u + e.yx).x - q.x))) / (e.x * 1.9) * 0.034 * exp(-wide * 18.0);
        vec3 fn = normalize(vec3(-sl * 0.9 - bump, 1.0));
        float sun = max(dot(fn, SUN), 0.0), high = seaLow(p.xy + SUN.xy * 5.0) - p.z, lit = smoothstep(0.9, -0.1, high);
        // Thin foam lets the water through. Thick foam has hollows in it.
        vec3 white = vec3(0.82, 0.85, 0.84) * (skyOn(fn) * 1.05 + SUNLIGHT * sun * lit * 0.55) * (0.52 + 0.62 * q.y);
        shine *= 1.0 - foam;
        c = mix(c, white, foam * mix(0.62, 0.97, smoothstep(0.25, 0.9, foam)));
    }
    return c;
}
// What the wind tears from the crests: a thin cloud over them, along the ray.
vec4 spray(Ray ray, float far) {
    float sum = 0.0, t = 7.0 + 3.0 * random(4);
    for (int i = 0; i < 9 && t < min(far, 100.0); i++) {
        float ds = 1.6 + 0.22 * t;
        vec3 p = ray.origin + ray.direction * t;
        vec2 from = p.xy - WIND * 0.0;
        vec4 a = tile0(from);
        float over = p.z - a.x - tile1(from).x;
        if (over < 1.6 && over > -0.3 && a.w > 0.35) {
            vec3 k = p * vec3(1.0, 1.0, 1.6) - vec3(WIND * time * 5.0, time * 0.6);
            float torn = smoothstep(0.02, 0.55, fbm(k * 0.9, 4) + 0.32 - over * 0.36);
            sum += smoothstep(0.45, 0.95, a.w) * smoothstep(0.3, 1.2, a.x) * torn * exp(-max(over, 0.0) * 2.6) * ds * 0.11;
        }
        t += ds;
    }
    return vec4(vec3(0.46, 0.48, 0.47) * (0.75 + 0.8 * pow(toward(ray.direction), 10.0)), 1.0 - exp(-sum * FOAM));
}
`
