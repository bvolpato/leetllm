// The far world, drawn one time for each light, as layers with alpha. The camera looks straight to the north from the place of the first frame.
import { film, shader } from 'vizmatic/stage'

const GLSL = /* glsl */ `
float house(vec3 p, vec2 b, float wall, float roof) { float box = sdBox(p - vec3(0.0, 0.0, wall * 0.5), vec3(b, wall * 0.5)); vec2 n = normalize(vec2(roof, b.x + 0.5)); float slope = max(dot(vec2(abs(p.x), p.z - wall), n) - roof * n.y, abs(p.y) - b.y - 0.4); return min(box, max(slope, wall - 0.35 - p.z)); }
float snowRoof(vec3 p, vec2 b, float wall, float roof) { vec2 n = normalize(vec2(roof, b.x + 0.5)); float d = dot(vec2(abs(p.x), p.z - wall), n) - roof * n.y; return smax(smax(d - 0.30 - 0.12 * tile(p * 0.35).x, abs(p.y) - b.y - 0.55, 0.2), max(-d - 0.02, wall - 0.5 - p.z), 0.2); }
/** A fir: boughs in tiers that hang, with snow on them. */
vec2 fir(vec3 p, float h, float seed) {
    float r = length(p.xy), a = atan(p.y, p.x), k = clamp(p.z / h, 0.0, 1.0), tiers = 8.0, t = fract(k * tiers + 0.06 * sin(a * 3.0 + seed)), n = floor(k * tiers);
    float bough = 0.5 + 0.5 * cos(a * (6.0 + mod(n * 2.0 + seed, 4.0)) + n * 1.9 + seed + 0.7 * sin(a * 2.0 + n)), reach = h * 0.29 * pow(1.0 - k, 0.9) * (0.60 + 0.42 * (1.0 - t)) * (0.62 + 0.40 * bough + 0.22 * sin(n * 2.3 + a + seed));
    float d = max((r - reach + 0.42 * (1.0 - 0.6 * k) * tile(p * 1.3 + seed).x + 0.14 * tile(p * 4.0).x - 0.04) * 0.36, 0.25 - p.z) + max(p.z - h, 0.0);
    d = min(d, max(r - 0.16, p.z - 0.6));
    return vec2(d, (0.55 - t) * 1.6 + 0.5 * bough + 0.5 * tile(p * 2.2).x);
}
float fl, hid;
vec2 town(vec3 p) {
    vec2 d = vec2(1e3, 1.0);
    vec4 H[8] = vec4[8](vec4(-15.4, 23.0, 3.6, 4.8), vec4(-23.5, 33.0, 4.0, 7.0), vec4(14.8, 25.0, 3.2, 5.6), vec4(25.0, 37.0, 5.0, 7.6), vec4(-4.5, 42.0, 4.4, 5.4), vec4(35.0, 30.0, 4.0, 5.4), vec4(-35.0, 28.0, 4.4, 5.2), vec4(44.0, 44.0, 5.0, 7.0));
    for (int i = 0; i < 8; i++) { vec3 q = p - vec3(H[i].xy, -4.6); d = nearer(d, vec2(house(q, vec2(H[i].z, 3.2), H[i].w, 3.8), 1.0)); d = nearer(d, vec2(snowRoof(q, vec2(H[i].z, 3.2), H[i].w, 3.8), 2.0)); d = nearer(d, vec2(sdBox(q - vec3(H[i].z * 0.45, 0.6, H[i].w + 3.0), vec3(0.45, 0.45, 1.3)), 1.0)); }
    vec3 tw = p - vec3(8.6, 47.0, 2.0);
    d = nearer(d, vec2(sdBox(tw, vec3(1.9, 1.9, 8.2)), 1.0));
    d = nearer(d, vec2(max((dot(vec2(max(abs(tw.x), abs(tw.y)), tw.z - 8.2), normalize(vec2(5.5, 2.2))) - 2.2 * 0.93) * 0.9, 8.1 - tw.z), 2.0));
    return d;
}
vec2 near2(vec3 p) {
    vec2 d = vec2(1e3, 3.0), f;
    vec4 T[5] = vec4[5](vec4(-11.2, 15.5, 6.8, 1.0), vec4(12.2, 13.5, 5.0, 2.0), vec4(19.6, 19.0, 9.0, 3.0), vec4(-20.5, 17.5, 9.6, 4.0), vec4(27.5, 16.0, 7.4, 5.0));
    for (int i = 0; i < 5; i++) { vec3 q = p - vec3(T[i].xy, -4.75); if (length(q.xy) > T[i].z * 0.6) { d.x = min(d.x, length(q.xy) - T[i].z * 0.5); continue; } f = fir(q, T[i].z, T[i].w); if (f.x < d.x) { d = vec2(f.x, 3.0); fl = f.y; } }
    d = nearer(d, vec2(sdCapsule(p, vec3(-13.2, 13.0, -4.6), vec3(-13.2, 13.0, 0.5), 0.08), 4.0));
    return nearer(d, vec2(sdSphere(p - vec3(-13.2, 13.0, 0.75), 0.26), 5.0));
}
vec2 map(vec3 p) { return layerOf < 0.5 ? town(p) : near2(p); }
vec4 light(Ray ray) {
    Hit hit = march(ray, 110.0, 200);
    vec3 glow = vec3(0.0);
    if (layerOf > 0.5) glow = heat(2500.0) * lampAir(ray, hit.found ? hit.t : 80.0, vec3(-13.2, 12.8, 0.75), 0.25) * 0.06 * lampsOn;
    if (!hit.found) return vec4(glow, clamp(luma(glow), 0.0, 0.0));
    float wide = footprint(hit.t); vec3 p = hit.p; vec4 small = tile(p * 3.0, wide * 3.0);
    Surface s = surface(vec3(0.80, 0.86, 0.94), 0.7);
    if (hit.id < 1.5) {
        float board = smoothstep(0.02, 0.0, abs(fract(p.x * 1.6 + p.y * 1.6) - 0.5) - 0.47);
        s = surface(mix(vec3(0.10, 0.075, 0.062), vec3(0.16, 0.12, 0.095), 0.5 + small.x) * (1.0 - 0.4 * board), 0.8);
        if (hit.n.y < -0.5 || abs(hit.n.x) > 0.5) {
            vec2 w = vec2((abs(hit.n.x) > 0.5 ? p.y : p.x) * 0.46, p.z * 0.42), c = fract(w) - 0.5, id_ = floor(w);
            float pane = smoothstep(0.015, -0.015, sdBox(c, vec2(0.16, 0.25))), bars = smoothstep(0.012, 0.028, min(abs(c.x), abs(c.y)));
            float frame_ = smoothstep(0.015, -0.015, sdBox(c, vec2(0.20, 0.29))), on = step(0.42, hash(id_ + 3.0)) * step(-3.6, p.z);
            s.color = mix(s.color, vec3(0.45, 0.44, 0.42), frame_ * 0.7 * step(-3.6, p.z)); s.color = mix(s.color, vec3(0.02, 0.025, 0.035), pane);
            s.glow = heat(2400.0 + 500.0 * hash(id_ + 8.0)) * 1.9 * on * pane * bars * lampsOn * (0.7 + 0.5 * hash(id_ + 5.0)) * (0.75 + 0.5 * smoothstep(-0.25, 0.25, c.y));
        }
    } else if (hit.id < 2.5) hit.n = normalize(hit.n + 0.2 * vec3(small.y, small.w, 0.0));
    else if (hit.id < 3.5) { float w = smoothstep(0.1, 0.6, fl * 0.6 + hit.n.z * 0.6 + 0.3 * small.y); s = surface(mix(vec3(0.010, 0.022, 0.020), vec3(0.74, 0.81, 0.90), w), 0.9); hit.n = normalize(hit.n + 0.3 * small.yzw); }
    else if (hit.id < 4.5) s = surface(vec3(0.02), 0.5);
    else return vec4(heat(2500.0) * 3.0 * lampsOn + vec3(0.2) * (1.0 - lampsOn), 1.0);
    float open = occlusion(p, hit.n, 1.6) * 0.8 + 0.2;
    vec3 c = around(s, hit, ray, skyHigh * 2.4, skyLow * 1.2, skyLow * 0.5) * open + shade(s, hit, ray, normalize(sunAt), sunColor) * shadow(p + hit.n * 0.05, normalize(sunAt), 14.0, 0.05, 24) + s.glow;
    if (layerOf > 0.5) c += lamp(s, hit, ray, vec3(-13.2, 12.6, 0.75), heat(2500.0) * lampsOn * 2.0, 9.0);
    float mist = 1.0 - exp(-max(hit.t - 30.0, 0.0) * mistOf);
    return vec4(mix(c, skyLow * 0.95, mist) + glow, 1.0);
}
`
export const MOODS = {
    blue: { skyHigh: [0.010, 0.032, 0.095], skyLow: [0.030, 0.060, 0.125], sunAt: [-0.75, -0.55, 0.62], sunColor: [0.13, 0.20, 0.36], lamps: 1, mist: 0.012 },
    morning: { skyHigh: [0.10, 0.17, 0.30], skyLow: [0.36, 0.40, 0.46], sunAt: [-0.80, -0.36, 0.42], sunColor: [2.4, 1.9, 1.4], lamps: 0.12, mist: 0.020 },
    evening: { skyHigh: [0.030, 0.060, 0.14], skyLow: [0.17, 0.125, 0.14], sunAt: [0.86, 0.30, 0.16], sunColor: [0.50, 0.22, 0.12], lamps: 0.9, mist: 0.016 },
} as const
export default film({ fps: 30, width: 1920, height: 1080, bloom: 0 }, (s) => {
    for (const m of Object.values(MOODS)) for (const layer of [0, 1]) {
        const n = shader({ name: 'plate', glsl: GLSL, samples: { film: 48, most: 96, least: 32 }, tone: 'plain', exposure: 0.42, glare: 0, vignette: 0, grain: 0, mostLight: 12, camera: { eye: [-1.4, -34, 2.4], target: [-1.4, 0, 2.4], lens: 1900, aperture: 0.22, focus: 32.9 }, uniforms: { layerOf: layer, skyHigh: [...m.skyHigh], skyLow: [...m.skyLow], sunAt: [...m.sunAt], sunColor: [...m.sunColor], lampsOn: m.lamps, mistOf: m.mist } })
        s.add(n); s.wait(1); s.remove(n)
    }
})
