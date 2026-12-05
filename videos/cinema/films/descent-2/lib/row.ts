// The true scale: the row of slopes goes up through the weather, to the Moon and back. One unit is a cell. All in closed forms.
import { shader, type Node } from 'vizmatic/stage'

export const ROW_GLSL = /* glsl */ `
float sq(float x) { return x * x; }
const float R = 1500.0;
vec3 toMoon() { return normalize(moonAt); }
mat3 frame() { vec3 x = toMoon(), y = normalize(cross(vec3(0.0, 0.0, 1.0), x)), z = cross(x, y); return mat3(x, y, z); }
/** A bar of cells from a place to the Moon: where a ray meets it, with the place in it. */
bool bar(Ray r, vec3 at, mat3 m, float h, out float t, out vec3 q, out vec3 n) {
    Ray l = Ray((r.origin - at) * m, r.direction * m); vec3 inv = 1.0 / l.direction;
    vec2 a = (vec2(-h) - l.origin.yz) * inv.yz, b = (vec2(h) - l.origin.yz) * inv.yz, mn = min(a, b), mx = max(a, b);
    float t0 = max(mn.x, mn.y), t1 = min(mx.x, mx.y);
    if (t0 > t1 || t0 < 0.02) return false;
    t = t0; q = l.origin + l.direction * t0; n = m * (mn.x > mn.y ? vec3(0.0, -sign(l.direction.y), 0.0) : vec3(0.0, 0.0, -sign(l.direction.z)));
    return q.x > -40.0 && q.x < 60000.0;
}
vec3 spaceFar(vec3 d) {
    vec3 c = stars(d, 0.22) * 0.5;
    // The Moon, with its seas and craters.
    vec3 m = toMoon(); float a = acos(clamp(dot(d, m), -1.0, 1.0)), k = a / moonSize;
    if (k < 1.0) { mat3 f = frame(); vec3 e = (d - m) * f / moonSize; vec3 n = vec3(-sqrt(max(0.0, 1.0 - k * k)), e.y, e.z); float sea = smoothstep(0.0, 0.22, tile(n * 1.1 + 4.0).x), cr = tile(n * 5.0).z, cr2 = tile(n * 11.0 + 3.0).z; vec3 alb = vec3(0.80, 0.78, 0.74) * mix(1.0, 0.48, sea) * (0.82 + 0.35 * tile(n * 3.0).x) * (1.0 - 0.18 * smoothstep(0.12, 0.0, cr) - 0.12 * smoothstep(0.12, 0.0, cr2)); vec3 nn = f * normalize(n + 0.25 * vec3(0.0, tile(n * 6.0).y, tile(n * 6.0).w)); c = alb * (0.95 * max(0.0, dot(nn, normalize(sunAt))) + 0.012) * smoothstep(1.0, 0.985, k); }
    c += vec3(0.30, 0.36, 0.46) * 0.13 * exp(-max(0.0, a - moonSize) * 26.0) * step(1.0, k);
    return c;
}
float cloudAt(vec3 p) { vec3 q = p * 0.011; float w = tileFbm(q * 0.5 + 2.0, 5); return 0.9 * tileFbm(q + 0.6 * w, 9) + 0.85 * tileFbm(q * 0.24 + 7.0, 5) + 0.42 * abs(tileFbm(q * 3.1 + w, 9)); }
vec3 light(Ray ray) {
    vec3 toSun = normalize(sunAt), c = spaceFar(ray.direction);
    vec3 mid = vec3(0.0, 0.0, -R - deckAt), o = ray.origin - mid;
    float b = dot(o, ray.direction), cc = dot(o, o) - R * R, D = b * b - cc, t = 1e6;
    // The air at the edge of the Earth.
    float closest = sqrt(max(0.0, dot(o, o) - b * b)), alt = closest - R;
    vec3 rim = vec3(0.20, 0.45, 1.0) * exp(-max(alt, 0.0) * 0.16) * 1.1 + vec3(0.55, 0.75, 1.0) * exp(-max(alt, 0.0) * 0.6) * 0.9;
    if (b > 0.0) rim *= exp(-b * b / (R * R) * 900.0 - b / R * 6.0); c += rim * (0.45 + 0.75 * smoothstep(-0.6, 0.8, dot(normalize(ray.direction.xy), normalize(toSun.xy))));
    if (D > 0.0 && b < 0.0) {
        t = -b - sqrt(D);
        vec3 p = ray.origin + ray.direction * t, n = normalize(p - mid);
        // Towers of cloud: the deck is met again where its height is.
        float h0 = cloudAt(p); for (int i = 0; i < 2; i++) { float lift = (h0 - 0.1) * 26.0 * smoothstep(1100.0, 60.0, t); p = ray.origin + ray.direction * (t - lift / max(0.12, -dot(ray.direction, n))); h0 = mix(h0, cloudAt(p), 0.7); }
        float e = 3.0 + t * 0.012, hs = cloudAt(p + toSun * e), hx = cloudAt(p + vec3(e, 0.0, 0.0)), hy = cloudAt(p + vec3(0.0, e, 0.0));
        vec3 nn = normalize(n - vec3(hx - h0, hy - h0, 0.0) * 26.0 / e * 1.5);
        float cov = smoothstep(-0.16, 0.06, h0), self_ = clamp(0.60 - 3.4 * (hs - h0), 0.04, 1.0), sun_ = max(0.0, dot(nn, toSun)) * 0.75 + 0.25 * self_;
        vec3 cloud = vec3(0.90, 0.92, 0.96) * (sunColor * sun_ * self_ * 0.62 + vec3(0.10, 0.16, 0.28) * (0.55 + 0.9 * smoothstep(-0.2, 0.5, h0)));
        float dry = smoothstep(0.0, 0.12, tileFbm(p * 0.0042 + 11.0, 9)); vec3 land_ = mix(vec3(0.010, 0.030, 0.070), mix(vec3(0.060, 0.075, 0.035), vec3(0.30, 0.21, 0.10), smoothstep(-0.1, 0.3, tile(p * 0.03).x)), dry) * (sunColor * 0.4 * max(0.1, dot(n, toSun)) + vec3(0.03, 0.05, 0.09));
        c = mix(land_, cloud, cov);
        float haze = 1.0 - exp(-t * 0.0016); c = mix(c, vec3(0.24, 0.40, 0.72) * 0.75 + sunColor * 0.035, haze * 0.80);
    }
    // The row, and the row that comes back.
    mat3 f = frame(); float best = 1e6; vec3 q, n; int which_ = -1;
    for (int i = 0; i < 2; i++) { float s; vec3 q_, n_; if (bar(ray, i == 0 ? rowA : rowB, f, 0.5, s, q_, n_) && s < best && s < t) { best = s; q = q_; n = n_; which_ = i; } }
    if (which_ >= 0) {
        float wide = footprint(best) / max(0.06, abs(dot(ray.direction, n))), id_ = floor(q.x), u = fract(q.x) - 0.5;
        vec2 cross_ = abs(dot(n, f[1])) > 0.5 ? vec2(u, q.z) : vec2(u, q.y);
        float near_ = smoothstep(0.35, 0.06, wide), edge = sdRoundBox(cross_, vec2(0.44, 0.44), 0.07), gap = smoothstep(-0.005 - wide * 0.3, 0.012 + wide * 0.3, edge);
        vec2 k = smoothstep(vec2(0.32), vec2(0.45), abs(cross_)) * sign(cross_); vec3 other = abs(dot(n, f[1])) > 0.5 ? f[2] : f[1];
        vec3 nn = normalize(n + near_ * (f[0] * k.x + other * k.y) * 0.75);
        vec4 g = tile(vec3(q * 2.3), wide * 2.3);
        // The first cells are the slopes of GPT-2 itself. After them no one gave us the numbers, so the rest has no color.
        Surface s = surface(vec3(0.60, 0.62, 0.65) * (0.90 + 0.14 * hash(id_ * 1.31 + float(which_))) * (1.0 + 0.10 * g.x), 0.24 + 0.12 * g.y);
        s.color *= 1.0 - 0.90 * gap * mix(0.35, 1.0, near_);
        Hit h = Hit(true, best, ray.origin + ray.direction * best, nn, 1.0);
        vec3 r = reflect(ray.direction, nn);
        vec3 lit_ = shade(s, h, ray, toSun, sunColor) + s.color * (vec3(0.10, 0.17, 0.30) * (0.6 + 0.4 * nn.z) + vec3(0.55, 0.60, 0.70) * 0.50 * max(0.0, -nn.z)) + pow(1.0 - max(0.0, dot(-ray.direction, nn)), 4.0) * vec3(0.16, 0.24, 0.40) * 0.6 * (1.0 - gap) + sunColor * 0.5 * pow(max(0.0, dot(r, toSun)), 90.0) * (1.0 - gap);
        // Light between the cells, so that the row is one line far away.
        lit_ += vec3(0.62, 0.78, 1.0) * gap * near_ * 0.18;
        lit_ = mix(lit_, vec3(0.95, 0.94, 0.92), smoothstep(40.0, 900.0, best) * 0.65);
        c = lit_;
    } else {
        // What is thinner than a pixel still shines.
        for (int i = 0; i < 2; i++) { vec3 a = (i == 0 ? rowA : rowB); vec3 d = f[0], w = ray.origin - a; float B = dot(ray.direction, d), dd = dot(w, ray.direction), ee = dot(w, d), den = 1.0 - B * B, sc = (B * ee - dd) / den, tc = (ee - B * dd) / den; if (tc > 60.0 && sc > 0.0 && sc < t) { float dist = length(w + ray.direction * sc - d * tc), px = footprint(sc); c += vec3(0.95, 0.96, 1.0) * 1.1 * smoothstep(1.6, 0.2, (dist - 0.45) / px) * step(0.5, px * 1.2) ; c += vec3(0.40, 0.55, 0.90) * 0.05 * exp(-dist / (px * 5.0)); } }
    }
    return c;
}
`
export function row(flight: (t: number) => { eye: [number, number, number]; target: [number, number, number]; lens: number; aperture: number; focus: number; moon: number }): Node {
    return shader({
        name: 'row', glsl: ROW_GLSL, camera: (t) => { const { moon, ...c } = flight(t); void moon; return c }, samples: { film: 16, draft: 4, most: 32 }, mostLight: 8, vignette: 0.2, grain: 0.03, glare: 0.08,
        uniforms: { sunAt: [-0.86, 0.16, 0.22], sunColor: [3.6, 2.6, 1.75], moonAt: [0.36, 0.88, 0.235], moonSize: (t: number) => Math.max(0.001, flight(t).moon), deckAt: 34, rowA: [-2.0, 3.5, -1.55], rowB: [-0.72, 3.5, -1.62] },
    })
}
