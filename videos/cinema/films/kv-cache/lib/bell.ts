// The bell of the film: its form, its fork, its metal from white heat to verdigris, and the light of the tower.
// A unit is the height of a bell. The lip is at z = 0 and the crown at z = 1. A bell hangs at its pivot, z = 1.22.
import bells from '../data/bells.json'
import { numbers } from 'vizmatic/stage'

/** The real numbers of a bell (value, 28 bands of 1,024) or of its fork (key). */
export function relief(name: keyof typeof bells, kind: 0 | 1 = 1) {
    const raw = Uint8Array.from(atob(bells[name].bytes), (c) => c.charCodeAt(0)), out = new Float32Array(1024 * 28)
    for (let l = 0; l < 28; l++) for (let i = 0; i < 1024; i++) out[l * 1024 + i] = (raw[(l * 2 + kind) * 1024 + i]! - 128) / 127
    // A number is a dot that sticks out or goes in. Large ones are rare, so the small ones are lifted.
    for (let i = 0; i < out.length; i++) out[i] = Math.sign(out[i]!) * Math.sqrt(Math.abs(out[i]!))
    return numbers(out, { size: [1024, 28], repeat: true })
}

/** How high the letters of a word are, so that all of it is seen from one side. */
export const fit = (word: string, wide = 0.43) => Math.min(0.108, wide / (Math.max(word.length, 3) * 1.04))

export const BELL = `
float bellR(float z) { float s = clamp(z, 0.0, 1.0), b = (s - 0.07) / 0.05; return 0.250 + 0.232 * exp(-3.4 * s) + 0.012 * exp(-b * b); }
float band(float z, float at, float w) { return smoothstep(w, w * 0.35, abs(z - at)); }
float mould(float z) { return 0.010 * (band(z, 0.185, 0.012) + band(z, 0.215, 0.008) + band(z, 0.50, 0.007) + band(z, 0.735, 0.007) + band(z, 0.765, 0.012) + band(z, 0.90, 0.010)); }
float bell(vec3 p, float letters) {
    float r = length(p.xy), z = p.z;
    if (z > 1.5 || z < -0.4 || r > 1.0) return max(max(z - 1.4, -0.3 - z), r - 0.8);
    float R = bellR(z) + mould(z);
    float body = smax((r - R) * 0.80, z - 0.975, 0.11);
    if (letters < 0.06 && abs(body) < 0.08) body = raise(body, letters, R - r, 0.013);
    float inner = smax((r - R + 0.030 + 0.055 * exp(-z * 7.0)) * 0.80, z - 0.90, 0.12);
    float d = smax(max(body, -inner), -z, 0.022);
    d = smin(d, sdCylinder(p - vec3(0.0, 0.0, 1.01), 0.085, 0.05), 0.03);
    vec3 q = p - vec3(0.0, 0.0, 1.115);
    d = smin(d, sdTorus(q.xzy, 0.072, 0.024), 0.025);
    q = abs(p - vec3(0.0, 0.0, 1.06)); q.x -= 0.10;
    return smin(d, sdTorus(q.xzy, 0.05, 0.018), 0.02);
}
// The fork hangs in the bell in the place of a clapper: a stem, and two tines with a ball at the end.
float fork(vec3 p, float lean, float open) {
    p.z -= 0.90; p.xz = turn(p.xz, lean);
    float d = sdCapsule(p, vec3(0.0), vec3(0.0, 0.0, -0.22), 0.016);
    vec3 q = p; q.x = abs(q.x);
    float w = 0.060 + open * smoothstep(-0.25, -0.94, p.z);
    d = smin(d, sdBox(q - vec3(w * 0.5, 0.0, -0.25), vec3(w * 0.5 + 0.008, 0.013, 0.013)) - 0.006, 0.03);
    d = min(d, sdCapsule(q, vec3(0.062, 0.0, -0.25), vec3(0.075 + open, 0.0, -0.90), 0.015));
    return smin(d, sdSphere(q - vec3(0.075 + open, 0.0, -0.94), 0.042), 0.02);
}
float chain(vec3 p, float from) {
    if (max(abs(p.x), abs(p.y)) > 0.3) return max(abs(p.x), abs(p.y)) - 0.15;
    float k = floor((p.z - from) / 0.115), z = p.z - from - (k + 0.5) * 0.115;
    k = max(k, 0.0); if (p.z < from) z = p.z - from - 0.0575;
    vec3 q = vec3(p.xy, z); if (mod(k, 2.0) > 0.5) q.xy = q.yx;
    q.z = sign(q.z) * max(abs(q.z) - 0.035, 0.0);
    return sdTorus(q.xzy, 0.036, 0.0135);
}
`
/** The metal: \`state\` is heat (0 cold to 1 white), new (dark bronze), and green (verdigris). */
export const METAL = `
vec3 glowOf(float T) { return T < 0.02 ? vec3(0.0) : heat(850.0 + 1250.0 * T) * (0.02 + 5.0 * T * T * T) * smoothstep(0.02, 0.2, T); }
// The room: tall slits with the light of rain, dark stone, fire below.
vec3 room(vec3 d, float rough) {
    float a = atan(d.x, d.y), soft = 0.05 + 0.5 * rough;
    float slit = smoothstep(0.30 + soft, 0.22 - soft * 0.4, abs(abs(a - 0.5) - 1.25)) * smoothstep(-0.35 - soft, 0.1, d.z) * smoothstep(1.0, 0.55, d.z);
    vec3 c = vec3(0.004, 0.005, 0.005) + rainLight * (0.30 * slit + 0.22 * smoothstep(0.45 - soft, 1.0, d.z));
    float f = max(-d.z, 0.0);
    return c + fireLight * (0.03 + 1.2 * pow(f, 2.0 + 5.0 * (1.0 - rough)));
}
Surface metalOf(vec3 p, float letters, float green, float seed) {
    float r = length(p.xy), th = atan(p.x, -p.y), out_ = step(bellR(p.z) - 0.02, r);
    vec3 q = p * 3.0 + seed * 7.3;
    float n = fbm(q, 5), streak = fbm(vec3(th * 9.0 + seed * 3.0, p.z * 1.3, seed), 4), fine = fbm(p * 38.0, 3);
    float wet = smoothstep(0.1, 0.5, streak + 0.2);
    float g = green * smoothstep(-0.25, 0.22, n * 0.9 + streak * 0.7 + fine * 0.35 + 0.22 * (green - 0.5) + 0.25 * band(p.z, 0.19, 0.06) + 0.25 * smoothstep(0.8, 0.95, p.z));
    // A name is polished by hands, and the metal around it is green, so that it can be read.
    g = max(g, green * smoothstep(0.075, 0.015, letters) * (0.80 + 0.3 * fine));
    g *= 1.0 - 0.92 * smoothstep(0.004, -0.004, letters);
    vec3 bronze = mix(vec3(0.17, 0.095, 0.045), vec3(0.42, 0.26, 0.12), smoothstep(-0.3, 0.4, n + fine * 0.5));
    bronze = mix(bronze, vec3(0.92, 0.64, 0.36), 0.88 * smoothstep(0.004, -0.004, letters));
    vec3 copper = mix(vec3(0.055, 0.205, 0.160), vec3(0.275, 0.505, 0.405), smoothstep(-0.3, 0.45, n + fine)) * (0.75 + 0.5 * wet);
    Surface s = surface(mix(bronze, copper, g), mix(0.34 + 0.2 * fine + 0.1 * n, 0.82, g), 1.0 - g);
    s.rough = clamp(s.rough, 0.16, 0.95);
    return s;
}
`

/** A number of the model on the metal: a pin for one over 0, a hole for one under 0, as large as the number is. 256 around, 4 rows for each layer. */
export const STUDS = `
ivec2 studAt(vec2 g) { int col = int(floor(g.x)), rw = int(floor(g.y)); return ivec2((rw - (rw / 4) * 4) * 256 + col, rw / 4); }
void studded(float val, vec2 fr, vec3 tx, vec3 base, inout vec3 n, inout Surface s) {
    float big = abs(val), rad = 0.10 + 0.34 * smoothstep(0.08, 0.75, big), l = length(fr), on = smoothstep(rad, rad - 0.10, l);
    n = normalize(mix(base, normalize(base + sign(val) * 1.5 * (tx * fr.x + vec3(0.0, 0.0, 1.0) * fr.y) / max(rad, 0.1)), on));
    s.color = mix(s.color * 0.62, val > 0.0 ? vec3(0.95, 0.66, 0.34) : vec3(0.045, 0.030, 0.020), on * smoothstep(0.10, 0.30, big)); s.rough = mix(0.46, val > 0.0 ? 0.26 : 0.7, on);
}
`
/** Across the shaft, far away and soft: ledges, racks, and the rows of bells, with a light from above. Needs the floats `deep` and `shivers` (the share of the forks that shiver), and the vec2 `behind`: how high the dark bells hang, and how much higher each row is. */
export const ACROSS = `
vec3 shaftWall(Ray ray) {
    vec2 o2 = ray.origin.xy - vec2(0.0, 42.0);
    float b = dot(o2, ray.direction.xy), a = dot(ray.direction.xy, ray.direction.xy), k = dot(o2, o2) - 47.0 * 47.0;
    float t = (-b + sqrt(max(b * b - a * k, 0.0))) / a;
    vec3 p = ray.origin + ray.direction * t;
    float u = atan(p.x, p.y - 42.0) * 47.0 / 1.15, v = p.z / 1.5;
    // A row is a soft line of copper, a ledge is a light edge over a dark one, and some racks are empty.
    float floor_ = fract(v / 4.0), row = 0.5 + 0.5 * cos(6.2831853 * (v - 0.42)), rack = hash(vec2(floor(u / 4.0), floor(v / 4.0)));
    float edge = smoothstep(0.06, 0.0, abs(floor_ - 0.02)), under = smoothstep(0.20, 0.02, abs(floor_ - 0.94)), gap = smoothstep(0.0, 0.10, abs(fract(u / 4.0) - 0.5) - 0.40);
    vec3 copper = mix(vec3(0.050, 0.130, 0.104), vec3(0.085, 0.070, 0.042), smoothstep(0.55, 0.95, hash(vec2(floor(u / 4.0), floor(v)) + 5.0)));
    vec3 c = copper * (0.05 + 0.26 * row * row) * (0.35 + 0.9 * rack) * step(0.07, rack) * (1.0 - 0.7 * gap) * (1.0 - 0.8 * under);
    c += vec3(0.030, 0.032, 0.032) * edge * 0.55;
    c = (c * rainLight + vec3(0.0028, 0.0034, 0.0033)) * smoothstep(-50.0, 46.0, p.z) * deep * (0.45 + 0.75 * smoothstep(0.9, -0.5, ray.direction.x));
    // Bells that hang in the dark behind, out of focus, on their beams. Each has one glint. The forks of a few shiver.
    float best = 1e5;
    for (int i = 0; i < 21; i++) {
        float fi = float(i), row2 = floor(fi / 7.0), k2 = mod(fi, 7.0) - 3.0;
        vec3 at = vec3(k2 * (2.3 + 0.5 * row2) + 1.2 * row2 - 0.5 + 0.35 * (hash(fi) - 0.5), 4.6 + 3.6 * row2, behind.x + behind.y * 3.6 * row2 + 0.35 * (hash(fi + 3.0) - 0.5));
        if (abs(ray.direction.y) < 0.02) continue;
        float s = (at.y - ray.origin.y) / ray.direction.y; if (s < 0.0 || s > best) continue;
        vec3 q = ray.origin + ray.direction * s - at;
        float beamZ = abs(q.z - 1.42);
        if (beamZ < 0.13 && abs(q.x) < 4.0) { best = s; c = rainLight * deep * 0.012 * (0.4 + smoothstep(0.03, 0.12, q.z - 1.42)); }
        if (abs(q.x) < 0.12 && q.z > 0.9 && q.z < 1.3) { best = s; c = rainLight * deep * 0.006; }
        if (q.z > -0.14 && q.z < 1.06) {
            float R = bellR(max(q.z, 0.0)), shakes = step(hash(fi + 9.0), shivers), jit = shakes * 0.06 * sin(time * 190.0 + fi * 3.0);
            float x = q.x / R;
            if (abs(x) < 1.0 && q.z > 0.0 && q.z < 1.0 - 0.10 * x * x * 0.0) {
                best = s; float rim = smoothstep(0.55, 1.0, -x) * 0.16 + smoothstep(0.8, 1.0, x) * 0.05, gz = 0.30 + 0.4 * hash(fi + 5.0), g = exp(-pow((x + 0.52) / 0.09, 2.0) - pow((q.z - gz) / 0.16, 2.0));
                c = (vec3(0.050, 0.120, 0.096) * (0.10 + rim * 2.0) + vec3(0.9, 1.0, 0.94) * g * (0.35 + 0.5 * hash(fi + 8.0))) * rainLight * deep * (1.15 - 0.22 * row2);
            } else if (q.z < 0.02 && min(abs(q.x - 0.075 - jit), abs(q.x + 0.075 + jit)) < 0.045) {
                best = s; c = vec3(0.75, 0.80, 0.76) * rainLight * deep * (0.05 + 0.55 * shakes) * smoothstep(0.045, 0.0, min(abs(q.x - 0.06 - jit), abs(q.x + 0.09 + jit)));
            }
        }
    }
    return c;
}
`
