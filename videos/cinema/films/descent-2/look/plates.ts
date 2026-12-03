// The far world of the basin, drawn one time for each hour: the sky with the storm front, the woods and the yellow wall.
import { film, shader } from 'vizmatic/stage'

const GLSL = /* glsl */ `
vec3 skyFar(vec3 d) {
    float h = max(d.z, 0.0), az = atan(d.x, d.y);
    vec3 c = mix(skyLow, skyHigh, pow(clamp(h * 2.2, 0.0, 1.0), 0.65)) + sunColor * 0.16 * pow(max(0.0, dot(d, normalize(sunAt))), 5.0);
    float bank = 0.215 + 0.06 * tileFbm(vec3(az * 1.4, h * 1.0, 3.0), 5) - 0.20 * (az - 0.25), front_ = smoothstep(-0.02, 0.05, bank - h) * smoothstep(-0.55, 0.15, az);
    float puff = tileFbm(vec3(az * 3.0, h * 6.0, 1.0), 9), lit = clamp(0.5 + 2.0 * (tileFbm(vec3(az * 3.0 - 0.12, h * 6.0 + 0.16, 1.0), 9) - puff), 0.0, 1.0);
    c = mix(c, mix(vec3(0.030, 0.042, 0.062), vec3(0.17, 0.195, 0.235), clamp(0.35 + puff + 0.3 * lit, 0.0, 1.0)) + sunColor * vec3(0.10, 0.085, 0.06) * lit * smoothstep(0.10, 0.0, bank - h), front_);
    c = mix(c, vec3(1.0, 0.93, 0.82) * 0.55, 0.35 * smoothstep(0.05, 0.35, tileFbm(vec3(az * 1.2, h * 4.5, 7.0), 5)) * (1.0 - front_) * smoothstep(0.02, 0.2, h));
    // The yellow wall, with its ribs and its ledges, and the woods in four rows.
    float wall = 0.064 + 0.026 * tile(vec3(az * 1.7, 1.0, 5.0)).x + 0.009 * tile(vec3(az * 7.0, 1.0, 5.0)).x + 0.003 * tile(vec3(az * 31.0, 1.0, 5.0)).x;
    if (d.z < wall) {
        float rib = tile(vec3(az * 17.0, d.z * 5.0, 2.0)).x, rib2 = tile(vec3(az * 63.0, d.z * 12.0, 4.0)).x, be = tile(vec3(az * 2.0, d.z * 90.0, 3.0)).y, bx = tile(vec3(az * 5.0, d.z * 260.0, 6.0)).x, up_ = clamp(d.z / wall, 0.0, 1.0);
        vec3 rock = mix(vec3(0.74, 0.50, 0.19), vec3(0.40, 0.21, 0.08), clamp(0.45 + 1.2 * rib + 0.7 * rib2 + 0.4 * be, 0.0, 1.0)); rock = mix(rock, vec3(0.86, 0.76, 0.56), smoothstep(0.12, 0.38, be + 0.5 * bx) * 0.5);
        float lit_ = clamp(0.62 + 1.7 * (tile(vec3(az * 17.0 + 0.10, d.z * 5.0, 2.0)).x - rib) + 0.9 * (tile(vec3(az * 63.0 + 0.10, d.z * 12.0, 4.0)).x - rib2), 0.12, 1.0), seam = smoothstep(0.0009, 0.0003, abs(fract(d.z / 0.0125 + 0.3 * be) - 0.5) * 0.0125) * smoothstep(-0.2, 0.2, tile(vec3(az * 9.0, d.z * 30.0, 8.0)).x);
        rock = mix(rock, vec3(0.92, 0.88, 0.78), 0.35 * seam) * (skyHigh * 0.8 + sunColor * 0.30 * lit_) * mix(0.72, 1.0, up_);
        c = mix(rock, skyLow * 0.9, 0.34 + 0.16 * (1.0 - up_));
    }
    for (int i = 0; i < 4; i++) {
        float n = float(i), k = az * (150.0 - 26.0 * n) + n * 7.3, id = floor(k), f = abs(fract(k) - 0.5 - 0.16 * (hash(id + 3.0 + n) - 0.5)) * 2.0, h = (0.0085 + 0.0075 * n) * (0.45 + 0.75 * hash(id * 1.7 + n * 11.0)), w = clamp(1.0 - f * 1.15, 0.0, 1.0);
        float jag = 0.16 * tile(vec3(az * 900.0, d.z * 260.0, 2.0 + n)).x + 0.10 * (fract(d.z * (900.0 - 150.0 * n) + hash(id)) - 0.5), tree = (0.016 - 0.0055 * n) + 0.006 * tile(vec3(az * 3.0, n, 2.0)).x + h * pow(clamp(w + jag * w, 0.0, 1.0), 0.85);
        if (d.z < tree) { float side = tile(vec3(az * 420.0, d.z * 160.0, 5.0 + n)).x; c = mix(vec3(0.016, 0.026, 0.020) * (1.0 + 1.6 * max(0.0, side)) + sunColor * vec3(0.012, 0.013, 0.006) * smoothstep(0.0, 0.3, side), skyLow * 0.75, 0.50 - 0.13 * n); }
    }
    return c;
}

vec3 paint(vec2 at) { vec2 q = vec2(at.x / 120.0, -at.y / 120.0) / 12.5 + vec2(0.0, 0.25); float el = q.y; vec3 c = vec3(0.0); return skyFar(vec3(sin(q.x) * cos(el), cos(q.x) * cos(el), sin(el))) / 2.2 + (hash(at) - 0.5) / 255.0; }
`
const HOURS = [{ sunAt: [-0.86, -0.34, 0.30], sunColor: [3.3, 2.2, 1.18], skyHigh: [0.12, 0.22, 0.40], skyLow: [0.56, 0.56, 0.55] }, { sunAt: [-0.90, 0.10, 0.20], sunColor: [4.4, 2.6, 1.1], skyHigh: [0.10, 0.20, 0.40], skyLow: [0.66, 0.56, 0.44] }]
export default film({ fps: 30, width: 1920, height: 810, bloom: 0 }, (s) => { for (const h of HOURS) { const n = shader({ name: 'plate', glsl: GLSL, samples: { film: 16, most: 16 }, tone: 'plain', uniforms: { sunAt: [...h.sunAt], sunColor: [...h.sunColor], skyHigh: [...h.skyHigh], skyLow: [...h.skyLow] } }); s.add(n); s.wait(1); s.remove(n) } })
