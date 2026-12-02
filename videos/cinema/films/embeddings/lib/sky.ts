// The sky: a ceiling of storm cloud that ends some miles away, and under its edge one bright slit of day.
// Day is brightest in the west, left of the picture. 1 is the light of white paper in the open shade.

export const SKY = `
const vec3 SUN = vec3(-0.9860, -0.0800, 0.1464);
// CLEAR is 0 in the storm and 1 when it has gone. A clear day has a harder, warmer sun.
vec3 sunLight() { return mix(vec3(1.22, 1.06, 0.84), vec3(3.30, 2.72, 1.92), CLEAR); }
#define SUNLIGHT sunLight()
const vec2 DAY = vec2(0.149, 0.989);
const float BASE = 430.0;
float bell(float x) { return exp(-x * x); }
float grade(float up, float k, float soft) { float m = 1.0 + k * soft; return exp(-up * k / m) / m; }
float toward(vec3 d) { return 0.5 + 0.5 * dot(d.xy, DAY) / max(length(d.xy), 1e-4); }
// The day behind the storm. soft is how rough the mirror is that looks at it.
vec3 daylight(vec3 d, float soft) {
    float up = max(d.z, 0.0), w = toward(d);
    vec3 low = mix(mix(vec3(0.46, 0.50, 0.51), vec3(0.74, 0.70, 0.62), CLEAR), mix(vec3(2.30, 2.02, 1.55), vec3(5.4, 4.2, 2.8), CLEAR), pow(w, 14.0));
    return mix(vec3(0.38, 0.49, 0.56), low, grade(up, 13.0, soft) * (1.0 + 13.0 * soft));
}
// How far it is to the end of the ceiling, this way.
float edgeOf(vec2 d) {
    float az = atan(d.x, d.y);
    return (8600.0 + 1900.0 * noise(vec2(az * 3.0, 4.0)) + 800.0 * noise(vec2(az * 11.0, 1.0)) + 260.0 * noise(vec2(az * 37.0, 2.0))) / max(0.80 * d.y - 0.42 * d.x, 0.06);
}
float deck(vec3 p, float cover) {
    vec3 q = p + vec3(26.0, 11.0, 0.0) * time;
    vec2 a = cloud(q * vec3(1.0, 1.0, 1.35) / 1900.0), b = cloud(q * vec3(1.0, 1.0, 1.2) / 430.0 + 0.3);
    float lump = a.x * 0.86 + b.y * 0.26 - 0.12, up = (p.z - BASE) / 620.0;
    return clamp((lump - 0.60 + 0.55 * cover * smoothstep(0.0, 0.9, up + 0.18) - 0.35 * smoothstep(0.75, 1.1, up)) * 3.6, 0.0, 1.0) * cover;
}
// Sun that falls through a hole far away. The shafts come from where the sun is, behind the cloud.
float shafts(vec3 d) {
    float az = atan(d.x, d.y), el = d.z / length(d.xy), s = 0.0;
    if (el > 0.22 || el < -0.02) return 0.0;
    float k = (az - 0.15) / (0.50 - el);
    s += 1.0 * bell((k - 0.62) / 0.055) + 0.7 * bell((k - 0.74) / 0.025) + 0.6 * bell((k + 0.80) / 0.06) + 0.5 * bell((k - 1.05) / 0.04);
    return s * smoothstep(0.17, 0.07, el) * (0.7 + 0.3 * noise(vec2(k * 30.0, 1.0)));
}
vec3 skyFar(vec3 d) {
    vec3 c = daylight(d, 0.0);
    float el = d.z / max(length(d.xy), 1e-3), az = atan(d.x, d.y);
    // Low bars of cloud in the slit, and rain that hangs from the ceiling.
    float bars = fbm(vec2(az * 5.0 + 1.0, el * 95.0 + 0.9 * noise(vec2(az * 4.0, 2.0))), 5);
    c *= mix(1.0, 0.42, smoothstep(0.02, 0.26, bars) * smoothstep(0.004, 0.018, el));
    float rain = smoothstep(-0.05, 0.42, fbm(vec2(az * 6.5 + el * 1.8 + 3.0, 1.5), 4) + 0.10 * noise(vec2((az + el * 0.35) * 70.0, el * 4.0)));
    c = mix(c, vec3(0.155, 0.185, 0.205), 0.80 * rain * smoothstep(-0.02, 0.06, el) * (1.0 - CLEAR));
    return c;
}
vec3 skyLight(vec3 d) {
    vec3 c = skyFar(d);
    float left = 1.0;
    if (d.z > 0.012) {
        vec2 flat_ = d.xy / length(d.xy);
        float end = edgeOf(flat_) / length(d.xy), s0 = (BASE - 190.0) / d.z, s1 = min(min((BASE + 820.0) / d.z, s0 + 4600.0), end), ds = (s1 - s0) / 9.0, w = toward(d);
        vec3 sum = vec3(0.0), west = vec3(DAY, 0.06);
        if (s0 < s1) for (int i = 0; i < 9; i++) {
            float s = s0 + (float(i) + random(3)) * ds;
            vec3 p = d * s;
            float cover = smoothstep(0.0, 0.36, 1.0 - s / end) * (1.0 - 0.92 * CLEAR);
            float r = deck(p, cover);
            if (r <= 0.003) continue;
            float k = r * 0.0105, stay = exp(-k * ds);
            // Day comes in under the ceiling, from the west. What is thick in front of it is in the shade.
            float way = 0.0;
            way += deck(p + west * 70.0, cover) * 90.0;
            way += deck(p + west * 240.0, cover) * 220.0;
            float lit = exp(-way * 0.0115), low = smoothstep(BASE + 420.0, BASE - 140.0, p.z);
            vec3 here = mix(vec3(0.014, 0.018, 0.023), vec3(0.078, 0.094, 0.106), low * 0.40 + 0.60 * (1.0 - cover));
            here += vec3(0.46, 0.38, 0.28) * lit * (0.15 + 0.85 * low) * (0.06 + 0.95 * pow(w, 6.0)) * (0.16 + 0.84 * smoothstep(1200.0, 8200.0, s));
            here = mix(here, vec3(0.15, 0.172, 0.185), 1.0 - exp(-s / 19000.0));
            sum += left * (1.0 - stay) * here;
            left *= stay;
            if (left < 0.02) break;
        }
        c = c * left + sum;
    }
    c += vec3(0.115, 0.105, 0.082) * shafts(d);
    // Air over the far water.
    return mix(c, vec3(0.62, 0.62, 0.57) * (0.30 + 0.90 * pow(toward(d), 10.0)), exp(-max(d.z, 0.0) * 160.0) * 0.55);
}
// The same sky for a mirror of water.
vec3 skySoft(vec3 d, float soft) {
    float up = max(d.z, 0.0), w = toward(d), el = up / max(length(d.xy), 1e-3), az = atan(d.x, d.y);
    vec2 q = d.xy / (up + 0.16);
    float roll = noise(q * 0.55 + 2.0) + 0.6 * noise(q * 1.4 + 7.0);
    vec3 c = mix(vec3(0.078, 0.094, 0.108), vec3(0.165, 0.215, 0.300), CLEAR) * (1.0 + 0.42 * roll * smoothstep(0.03, 0.2, up) * (1.0 - CLEAR)) + vec3(0.12, 0.11, 0.09) * pow(w, 6.0) * grade(up, 3.2, soft);
    float lip = 0.070 + 0.022 * noise(vec2(az * 4.0, 1.0)) + 0.010 * noise(vec2(az * 13.0, 4.0));
    float open = smoothstep(lip + 0.02 + soft * 0.8, lip - 0.02 - soft * 0.8, el);
    return c + daylight(d, soft) * open * (0.92 + 0.25 * noise(vec2(az * 9.0, el * 40.0)));
}
// The light of the whole sky on a side of a thing.
vec3 skyOn(vec3 n) {
    return mix(vec3(0.150, 0.174, 0.194), vec3(0.185, 0.225, 0.290), CLEAR) * (0.62 + 0.38 * n.z) + vec3(0.46, 0.43, 0.36) * max(0.35 + 0.65 * dot(n.xy, DAY), 0.0) * 0.50 + vec3(0.30, 0.25, 0.18) * max(0.3 + 0.7 * dot(n.xy, normalize(SUN.xy)), 0.0) * 0.35 + vec3(0.010, 0.022, 0.022) * (1.0 - n.z);
}
`
