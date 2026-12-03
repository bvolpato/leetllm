// Frost: feathers of ice that grow. Each has a stem, side arms, and arms on the arms, in a closed form.
export const FROST = /* glsl */ `
float feather(vec2 p) {
    p.x += 0.10 * sin(p.y * 2.6 + 1.0) - 0.09; float u = p.y, v = abs(p.x); if (u < -0.02 || u > 1.0 || v > 0.46) return 0.0;
    float w = 0.44 * (1.0 - 0.85 * u) * smoothstep(0.0, 0.10, u), stem = smoothstep(0.030 * (1.15 - u), 0.004, v), k = (u - v * (0.52 + 0.16 * sin(u * 9.0))) / 0.086, f = abs(fract(k) - 0.5) * 0.092, arm = smoothstep(0.018, 0.004, f) * smoothstep(w + 0.02, w - 0.06, v), k2 = (u + v * 0.75) / 0.034, f2 = abs(fract(k2) - 0.5) * 0.034, twig = smoothstep(0.009, 0.002, f2) * smoothstep(0.030, 0.006, f) * smoothstep(w, w - 0.12, v);
    return max(stem, max(arm, 0.62 * twig)) * (1.0 - 0.35 * u);
}
/** How thick the frost is at a place: front is how far the frost has come there, from 0 to 1. */
float ferns(vec2 q, float size_, float front) {
    float best = 0.0;
    for (int l = 0; l < 3; l++) {
        float cell = size_ * (l == 0 ? 1.0 : l == 1 ? 0.58 : 0.30); vec2 g = q / cell + float(l) * 7.3, id = floor(g);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
            vec2 c = id + vec2(float(i), float(j)); vec3 r = vec3(hash(c + 1.7), hash(c + 5.1), hash(c + 9.3)); float a = r.x * 6.2832, len = 0.85 + 0.75 * r.y, grown = clamp((front * 1.5 - 0.5 * r.z) * 1.4, 0.0, 1.0); if (grown < 0.02) continue;
            vec2 p = turn(g - c - vec2(0.5) - 0.3 * (vec2(r.z, r.y) - 0.5), a) / len; p.y += 0.45; best = max(best, feather(p / vec2(1.0, 1.0)) * smoothstep(grown + 0.02, grown - 0.10, p.y) * (l == 0 ? 1.0 : l == 1 ? 0.72 : 0.45));
        }
    }
    return best;
}
`
