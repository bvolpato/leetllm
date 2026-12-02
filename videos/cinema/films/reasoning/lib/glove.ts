// A glove of pink wool over a hand of `hand.ts`. The uniform GT is where the tip touches the wall.
// Textures: hand, the volume; bones, the list.
// Uniforms: HV0, HVS and HVN, the box of the volume.
export const GLOVE = `
const int HBONES = 16;
float gloveSoft(vec3 p) {
    vec3 u = (p - GT - HV0) / HVS, c = clamp(u, vec3(0.006), vec3(0.994));
    return hand(c).x + length((u - c) * HVS) - 0.05;
}
// Stitches: u goes along the yarn rows, v across them. 1 is the top of a loop.
float knit(float u, float v) {
    const float W = 0.47, H = 0.35;
    float x = fract(v / W) - 0.5, side = abs(x), y = u / H + side * 1.30, q = (side - 0.25) / 0.25;
    float yarn = sqrt(max(0.0, 1.0 - q * q)), wave = 0.5 + 0.5 * cos(6.2832 * y);
    return yarn * (0.64 + 0.36 * sqrt(wave)) + 0.06 * sin(6.2832 * (y * 2.0 + q * 1.2)) * yarn;
}
// Where a place of the glove is on the wool. The third is 1 on the ribs of the cuff.
vec3 woolAt(vec3 p) {
    vec3 q = p - GT, u3 = (q - HV0) / HVS;
    int part = int(hand(ivec3(clamp(u3, 0.0, 0.999) * HVN)).y + 0.5);
    if (part > 0) {
        vec4 A = bones(part * 3 - 3), B = bones(part * 3 - 2);
        vec3 X = bones(part * 3 - 1).xyz, d = B.xyz - A.xyz; float l = length(d); d /= l;
        vec3 e = q - A.xyz; float k = dot(e, d);
        if (B.w > -0.5 || B.w < -1.5 || k > 0.9) {
            X = normalize(X - d * dot(X, d));
            vec3 Y = cross(d, X), c = e - d * clamp(k, 0.0, l);
            // Around a joint, the rows go on as a fan, and no pole is on its outer side.
            float flat_ = dot(c, Y), past = k - clamp(k, 0.0, l), in_ = sqrt(flat_ * flat_ + past * past) * (flat_ < 0.0 ? -1.0 : 1.0);
            float around_ = atan(dot(c, X), in_) * A.w;
            return vec3(clamp(k, 0.0, l) + A.w * 0.6 * atan(past, abs(flat_) + 0.05) + max(B.w, 0.0), around_, B.w < -1.5 ? smoothstep(2.6, 2.9, k) : 0.0);
        }
    }
    // The palm: across it, the wool goes around its sides.
    vec3 m = q - bones(HBONES * 3).xyz;
    m = vec3(dot(m, bones(HBONES * 3 + 1).xyz), dot(m, bones(HBONES * 3 + 2).xyz), dot(m, bones(HBONES * 3 + 3).xyz));
    float ax = abs(m.x), over = ax - 2.6, v = over < 0.0 ? ax : 2.6 + 1.45 * atan(over, -m.y - 0.17 + 0.2);
    return vec3(m.z, m.x < 0.0 ? -v : v, 0.0);
}
float loopsAt(vec3 w, vec3 p) {
    float wob = 0.10 * forms(p.xz / 11.0).x, rib = 0.5 + 0.5 * cos(w.y * 6.2832 / 0.95);
    float k = knit(w.x + wob, w.y + 0.10 * forms(p.zx / 9.0).w);
    return mix(k, rib * rib * 0.9 + 0.35 * k, w.z);
}
// More than 0 is under snow.
float snowOn(vec3 p, float loops) {
    vec3 q = p - GT;
    float big = noise(q * 0.62 + 3.0), mid = noise(q * 1.5 + 8.0), small = noise(q * 4.2), pad = dot(q.xz - vec2(0.3, 0.2), q.xz - vec2(0.3, 0.2));
    float near_ = 0.50 * smoothstep(-1.5, -0.1, q.y) + 0.46 * exp(-pad / 1.7) + 0.10 * smoothstep(-7.0, -1.0, q.y);
    return near_ + 0.30 * big + 0.22 * mid + 0.14 * small + 0.26 * (0.45 - loops) - 0.46;
}
float gloveFull(vec3 p) {
    float d = gloveSoft(p);
    if (d > 0.25) return d - 0.10;
    vec3 w = woolAt(p);
    float k = loopsAt(w, p), s = snowOn(p, k);
    d -= mix(0.13, 0.20, w.z) * k + 0.030 * forms(vec2(w.x * 0.42, w.y * 0.75)).w;
    return d - 0.15 * smoothstep(0.0, 0.22, s) - 0.07 * smoothstep(0.0, 0.1, s) * (0.5 - voronoi(p * 7.0).x);
}
bool handBox(vec3 o, vec3 d, out float a, out float b) {
    vec3 lo = GT + HV0 + 0.3, hi = GT + HV0 + HVS - 0.3, u = (lo - o) / d, v = (hi - o) / d, m = min(u, v), M = max(u, v);
    a = max(max(m.x, m.y), max(m.z, 0.0)); b = min(min(M.x, M.y), M.z);
    return a < b;
}
float toGlove(Ray ray, float far, out float fuzz, out vec3 at, out bool found) {
    fuzz = 0.0; at = vec3(0.0); found = false;
    float t, end;
    if (!handBox(ray.origin, ray.direction, t, end) || t > far) return far;
    end = min(end, far);
    for (int i = 0; i < 64; i++) {
        vec3 p = ray.origin + ray.direction * t;
        float s = gloveSoft(p), d = s > 0.5 ? s - 0.25 : gloveFull(p);
        if (d < 0.005) { found = true; return t; }
        // Loose fibres stand off the wool.
        if (s < 0.42 && fuzz < 0.95) {
            vec2 w = p.xz * 0.60 + p.y * vec2(0.23, 0.15);
            float line = abs(forms(w).x + 0.30 * forms(w * 2.7).w), line2 = abs(forms(w.yx * 1.2 + 0.4).w + 0.25 * forms(w * 1.9).x), here = max(smoothstep(0.009, 0.002, line), smoothstep(0.007, 0.002, line2)) * (1.0 - smoothstep(0.06, 0.40, s));
            if (here > fuzz) { fuzz = here; at = p; }
        }
        t += s > 0.5 ? max(d * 0.9, 0.05) : max(d * 0.6, 0.014);
        if (t > end) break;
    }
    return far;
}
float gloveShadow(vec3 p, vec3 l, float soft) {
    float t, end, open = 1.0;
    if (!handBox(p, l, t, end)) return 1.0;
    t = max(t, 0.15) + 0.15 * random(13);
    for (int i = 0; i < 26; i++) {
        float d = gloveSoft(p + l * t);
        open = min(open, 0.5 + d / (2.0 * soft * t + 0.02));
        if (open <= 0.0) return 0.0;
        t += max(d * 0.9, 0.16);
        if (t > end) break;
    }
    return clamp(open, 0.0, 1.0);
}
`
