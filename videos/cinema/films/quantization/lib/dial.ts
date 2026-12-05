// The dial of a needle, in GLSL, for all pictures that have one. It has a radius of 1 and looks to -y. The end of its scale is 1.
export const DIAL = `
        // The distance, and what it is: 4 the brass rim, 9 the face, 10 the needle of blued steel.
        vec2 dialShape(vec3 q, float to, float fat) {
            float r = length(q.xz), c = max(max(r - 1.0, abs(q.y) - 0.10) - 0.02, -max(r - 0.93, q.y + 0.02)), rim = length(vec2(r - 1.0, q.y + 0.10)) - 0.055;
            vec2 m = vec2(c, 9.0); if (rim < m.x) m = vec2(rim, 4.0);
            vec2 u = turn(q.xz - vec2(0.0, -0.55), 1.05 * clamp(to, -1.2, 1.06)); float nd = max(abs(u.x) - 0.022 * fat * (1.25 - u.y) - 0.004, max(-u.y - 0.12, u.y - 1.16)); nd = min(nd, length(u) - 0.060 - 0.018 * fat); nd = max(max(nd, abs(q.y + 0.085) - 0.012), r - 0.90);
            if (nd < m.x) m = vec2(nd * 0.9, 10.0);
            return m;
        }
        // The color of its face: a scale, and a green mark where the needle belongs.
        vec3 dialColor(vec3 q, float home, float px, float fat, float word_) {
            vec2 u = q.xz - vec2(0.0, -0.55); float a = atan(u.x, u.y), r = length(u); vec3 k = vec3(0.84, 0.85, 0.83) * (1.0 + 0.02 * fbm(q * 2.0, 3));
            if (length(q.xz) < 0.922 && q.y < -0.0) {
                float ta = a / 1.05 * 10.0, tk = abs(fract(ta + 0.5) - 0.5) / 10.0 * 1.05 * r, big = step(abs(fract(ta / 5.0 + 0.5) - 0.5), 0.1), w = 0.006 * fat;
                float ink = smoothstep(w + px, w * 0.6, tk) * step(abs(a), 1.07) * step(r, 1.16) * step(mix(1.06, 1.0, big), r); ink = max(ink, smoothstep(w + px, w * 0.6, abs(r - 1.16)) * step(abs(a), 1.06));
                k = mix(k, vec3(0.02), ink * 0.95);
                if (home < 5.0) { float h = a - 1.05 * home, hm = smoothstep(0.02 + px, 0.0, abs(h) * r - 0.030 * fat * smoothstep(1.02, 1.16, r)) * step(0.98, r) * step(r, 1.17); k = mix(k, vec3(0.02, 0.15, 0.08), hm); }
                k = mix(k, vec3(0.02), smoothstep(px, -px, word_) * 0.9);
                k = mix(k, vec3(0.52, 0.45, 0.33), 0.10 * smoothstep(0.6, 0.95, length(q.xz)));
            }
            return k;
        }
`
