// A picture of one bell: in the casting pit, in the shaft, or near the eye.
import { letters, shader, type Vec3 } from 'vizmatic/stage'
import { ACROSS, BELL, fit, METAL, relief } from './bell'
import { CAPITALS } from './type'

type N = number | ((t: number) => number)
type V = Vec3 | ((t: number) => Vec3)
export interface One {
    camera: Parameters<typeof shader>[0]['camera']
    word: string
    kv?: Parameters<typeof relief>[0]
    size?: number
    samples?: number
    exposure?: N
    /** swing around the pivot, turn around the line down, lift, fork: lean and trembling, heat, level of the metal (0 to 1.3), melt, verdigris, ring (the metal trembles) */
    set?: Partial<Record<'swing' | 'spin' | 'lift' | 'lean' | 'shiver' | 'hot' | 'level' | 'melt' | 'green' | 'ringing' | 'pour' | 'deep' | 'beam' | 'dots' | 'earth' | 'wetness' | 'smoke' | 'shivers' | 'collapse' | 'thin' | 'dropT' | 'ringR' | 'ringG' | 'dangle' | 'tail', N>>
    rain?: V
    fire?: V
    key?: Vec3
    /** what hangs it */
    hang?: 'chain' | 'beam'
    back?: 'shaft' | 'wall'
    ground?: number | null
    behind?: [number, number]
    textures?: Record<string, unknown>
    uniforms?: Record<string, unknown>
    points?: Parameters<typeof shader>[0]['points']
    /** GLSL: functions before the map, more of the map (vec2 m), more of the surface (c, n, s, q, hit), more of the picture (c, ray, hit) */
    before?: string
    map?: string
    surface?: string
    after?: string
    relief?: number
}

export function one(name: string, o: One) {
    const set = { swing: 0, spin: 0, lift: 0, lean: 0, shiver: 0, hot: 0, level: 2, melt: 0, green: 0, ringing: 0, pour: 0, deep: 0.6, beam: 0, dots: 0.55, earth: 0, wetness: 0, smoke: 0, shivers: 0, collapse: 0, thin: 1, dropT: -1, ringR: 0, ringG: 0, dangle: 0, tail: 0.3, ...o.set }
    const ground = o.ground ?? null
    return shader({
        name, shutter: 1 / 60, samples: { film: o.samples ?? 16 }, camera: o.camera,
        uniforms: { ...set, rainLight: o.rain ?? [0.62, 0.70, 0.72], fireLight: o.fire ?? [0, 0, 0], toKey: o.key ?? [-0.75, -0.15, 0.65], behind: o.behind ?? [0.55, 0.17], ...o.uniforms } as never,
        textures: { word: letters(o.word, { font: CAPITALS, size: o.size ?? fit(o.word), tracking: 0.06, fat: 0.003 }), kv: relief(o.kv ?? 'Hello'), ...o.textures } as never,
        points: o.points, exposure: o.exposure ?? 1.3, grain: 0.08, vignette: 0.35,
        glsl: `${BELL}
        const vec3 FIREC = vec3(1.0, 0.33, 0.07);
        const float GROUND = ${(ground ?? 0).toFixed(3)};
        vec3 local(vec3 p) {
            p.z -= 1.22 + lift; p.xz = turn(p.xz, swing); p.z += 1.22; p.xy = turn(p.xy, spin);
            return p;
        }
        float wordAt(vec3 q) { return q.y > 0.05 ? 1.0 : word(vec2(atan(q.x, -q.y) * 0.285, q.z - 0.62)); }
        ${o.before ?? ''}
        // The burnt clay of the mould that still clings, as shards: how thick it is at a place of the bell.
        float clay(vec3 q) {
            if (earth < 0.01) return 0.0;
            vec3 w = q * mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * 3.6 + 0.85 * vec3(noise(q * 3.3), noise(q * 3.3 + 17.0), noise(q * 3.3 + 31.0)) + 0.22 * vec3(noise(q * 11.0), noise(q * 11.0 + 5.0), noise(q * 11.0 + 9.0));
            float plate = hash(floor(w)), th = atan(q.x, -q.y), face = smoothstep(1.60, 1.35, abs(th)) * smoothstep(0.20, 0.13, abs(q.z - 0.625));
            vec3 e = min(fract(w), 1.0 - fract(w));
            return step(plate, earth * (0.55 + 0.45 * abs(q.z - 0.5))) * (1.0 - face) * smoothstep(0.015, 0.06, min(e.x, min(e.y, e.z)));
        }
        vec2 map(vec3 p) {
            vec3 q = local(p), u = q;
            float th = atan(u.x, u.y);
            u.xy *= 1.0 - ringing * 0.010 * sin(time * 173.0) * cos(4.0 * th) * exp(-u.z * 2.0);
            if (melt > 0.0) { u.xy *= 1.0 + melt * (0.10 * noise(q * 2.6 + vec3(0.0, 0.0, time * 1.7)) + 0.16 * smoothstep(0.4, 0.0, q.z)); u.z += melt * 0.12 * noise(q.xy * 3.0 + time); u.xy *= 1.0 + 6.0 * collapse * collapse; }
            vec2 m = vec2(bell(u, wordAt(q)) * 0.82, 1.0);
            if (earth > 0.01 && m.x < 0.05) { float k = clay(q); m.x -= k * (0.020 + 0.008 * noise(q * 11.0)); m.x *= 0.75; }
            if (level < 1.4) { float top = q.z - level - 0.012 * sin(time * 9.0 + th * 3.0) - melt * 0.16 * (noise(vec3(q.xy * 4.0, time * 0.8)) - 0.2); m.x = smax(m.x, top * 0.8, 0.02); }
            if (level < -0.2) m.x = 10.0;
            float f = fork(q, lean, shiver * 0.05 * sin(time * 211.0)); if (hot < 0.1 && level > 1.0 && f < m.x) m = vec2(f, 2.0);
            ${o.hang === 'beam' ? `f = min(sdRoundBox(q - vec3(0.0, 0.0, 1.27), vec3(0.22, 0.075, 0.075), 0.02), sdCylinder((q - vec3(0.0, 0.0, 1.22)).xzy, 0.034, 0.36)); if (f < m.x) m = vec2(f, 3.0);
            vec3 b = p - vec3(0.0, 0.0, 1.22); b.y = abs(b.y) - 0.46; f = min(sdRoundBox(b, vec3(0.085, 0.055, 0.11), 0.015), sdRoundBox(b - vec3(0.0, 0.07, 0.20), vec3(6.0, 0.10, 0.09), 0.06)); if (f < m.x) m = vec2(f, 4.0);
            if (abs(lift) > 0.01) { f = max(chain(p - vec3(0.0, 0.0, lift), 1.33), p.z - 2.6); if (f < m.x) m = vec2(f, 3.0); }` : o.hang === 'chain' ? 'vec3 qc = q; if (abs(dangle) > 0.0001) { qc.z -= 3.4; qc.xz = turn(qc.xz, dangle); qc.z += 3.4; } f = chain(qc, 1.14); if (level < 1.0) f = min(f, max(sdTorus((qc - vec3(0.0, 0.0, 1.075)).xzy, 0.070, 0.020), -max(-qc.x, qc.z - 1.075))); if (f < m.x) m = vec2(f, 3.0);' : ''}
            ${ground === null ? '' : `f = p.z - float(${ground.toFixed(3)}); if (f < 0.30) { float rr = length(p.xy); f = (f - 0.07 * noise(p.xy * 1.3) - 0.030 * noise(p.xy * 3.7) - 0.014 * noise(p.xy * 11.0) + 0.5 * smoothstep(0.95, 0.60, rr) - 0.12 * smoothstep(0.75, 0.95, rr) * smoothstep(1.6, 1.0, rr)) * 0.62; } else f -= 0.18; if (f < m.x) m = vec2(f, 5.0);`}
            if (pour > 0.01) { f = length(p.xy + 0.004 * vec2(noise(vec2(p.z * 7.0 + time * 14.0, 1.0)), noise(vec2(p.z * 6.0 + time * 13.0, 5.0)))) - pour * (0.019 + 0.006 * clamp(p.z - 0.4, 0.0, 1.4) + 0.003 * noise(vec2(p.z * 11.0 + time * 19.0, 2.0))); f = max(f * 0.7, max(lift + min(level, 1.1) - p.z - 0.02, -10.0)); if (f < m.x) m = vec2(f, 6.0); }
            if (melt > 0.01 && thin > 0.02) { f = length(p.xy + 0.010 * (1.0 - thin) * vec2(sin(p.z * 9.0 + time * 14.0), 0.0)) - (0.13 + 0.05 * sin(p.z * 5.0 + time * 11.0)) * smoothstep(0.0, 0.2, melt) * thin * sqrt(clamp((tail + lift - p.z) / 0.42, 0.0, 1.0)); f = smin(max(f * 0.6, p.z - lift - tail), m.x, 0.12 * min(1.0, 0.25 + max(level, 0.0) * 2.0)); if (f < m.x) m = vec2(f, level < 0.05 ? 6.0 : 1.0); }
            if (dropT > 0.0) for (int j = 0; j < 4; j++) { float tj = dropT - 0.17 * float(j); if (tj > 0.0) { f = length(vec3(p.xy, (p.z - 0.30 + 1.3 * tj + 2.9 * tj * tj) * (1.0 - 0.35 * min(tj, 0.5)))) - 0.030 + 0.004 * float(j); if (f < m.x) m = vec2(f * 0.8, 6.0); } }
            ${o.map ?? ''}
            return m;
        }
        ${METAL}
        // A wall of wet black blocks, around the pit.
        vec3 stoneWall(Ray ray, float far) {
            float a = dot(ray.direction.xy, ray.direction.xy), b = dot(ray.origin.xy, ray.direction.xy), k = dot(ray.origin.xy, ray.origin.xy) - far * far;
            float t = (-b + sqrt(max(b * b - a * k, 0.0))) / a;
            vec3 p = ray.origin + ray.direction * t, n = vec3(-p.xy / far, 0.0);
            float th = atan(p.x, p.y) * far;
            vec2 u = vec2(th / 1.5, p.z / 0.72); u.x += 0.5 * mod(floor(u.y), 2.0);
            vec2 id = floor(u), f = abs(fract(u) - 0.5) * vec2(1.5, 0.72), e = vec2(0.75, 0.36) - f;
            float joint = smoothstep(0.05, 0.0, min(e.x, e.y)), face = fbm(p * 2.2 + hash(id) * 9.0, 4);
            n = normalize(n + 0.35 * vec3(fbm(p * 3.0 + 7.0, 4), fbm(p * 3.0 + 3.0, 4), fbm(p * 3.0, 4)) + 0.5 * joint * vec3(0.0, 0.0, sign(fract(u.y) - 0.5)));
            float wet = smoothstep(-0.1, 0.35, fbm(vec3(p.xy * 1.2, p.z * 0.25) + 4.0, 4));
            vec3 c0 = mix(vec3(0.014, 0.015, 0.015), vec3(0.05, 0.052, 0.050), smoothstep(-0.4, 0.4, face)) * (1.0 - 0.7 * joint);
            vec3 r = reflect(ray.direction, n);
            vec3 c = c0 * (room(n, 1.0) * 0.8 + rainLight * 0.10 * smoothstep(-2.0, 5.0, p.z)) + room(r, 0.35) * (0.02 + 0.09 * wet) * (1.0 - joint);
            float d2 = dot(p - vec3(0.0, 0.0, -1.2), p - vec3(0.0, 0.0, -1.2));
            vec3 l = normalize(vec3(0.0, 0.0, -1.2) - p);
            float wa = atan(p.x, p.y), slit = smoothstep(0.030, 0.022, abs(abs(wa - 0.555) - 0.395)) * smoothstep(1.2, 1.35, p.z) * smoothstep(4.6, 4.3, p.z);
            c = mix(c, rainLight * (0.42 + 0.5 * smoothstep(1.6, 4.0, p.z)) * (0.35 + 0.65 * smoothstep(0.35, 0.65, fract(p.z * 2.6))), slit) + rainLight * 0.05 * smoothstep(0.30, 0.0, abs(abs(wa - 0.555) - 0.395)) * smoothstep(0.2, 2.2, p.z);
            c += fireLight * (c0 * max(dot(n, l), 0.0) + 0.05 * wet * pow(max(dot(r, l), 0.0), 14.0)) * 12.0 / (6.0 + d2 * 1.6);
            return c;
        }
        ${ACROSS}
        vec3 light(Ray ray) {
            Hit hit = march(ray, ${ground === null ? '9.0' : '14.0'}, 110);
            vec3 c;
            if (!hit.found) c = ${o.back === 'wall' ? 'stoneWall(ray, 6.5)' : 'shaftWall(ray)'};
            else {
                vec3 q = local(hit.p), n = hit.n, glow = vec3(0.0); float w = wordAt(q), dark = 1.0;
                Surface s;
                if (hit.id < 1.5) {
                    s = metalOf(q, w, green, 1.0);
                    float th = atan(q.x, -q.y) / 6.2831853 + 0.5, v = (q.z - 0.20) / 0.70, rr = length(q.xy);
                    if (v > 0.0 && v < 1.0 && w > 0.012 && rr > bellR(q.z) - 0.02) {
                        vec2 e = vec2(0.5 / 1024.0, 0.3 / 28.0); float h = kv(vec2(th, v));
                        vec3 tx = normalize(cross(vec3(0.0, 0.0, 1.0), vec3(q.xy, 0.0)));
                        n = normalize(n - dots * (tx * (kv(vec2(th + e.x, v)) - h) + vec3(0.0, 0.0, 1.0) * (kv(vec2(th, v + e.y)) - h) * 0.5));
                    }
                    n = bumped(n, q, 60.0, 0.05 + 0.05 * (1.0 - s.metal));
                    float skin = smoothstep(-0.06, 0.12, fbm(q * 4.6 + 2.0, 5) + 0.30 * fbm(q * 21.0, 3) + 0.16 * (0.5 - q.z));
                    skin = mix(skin, 1.0, 0.75 * smoothstep(0.17, 0.10, abs(q.z - 0.625)));
                    float T = hot * (1.08 - 0.92 * q.z + 0.30 * fbm(q * 1.9, 3)) * mix(0.34, 1.0, skin);
                    if (level < 1.4) T = max(T, exp(-max(level - q.z, 0.0) * 7.0) * pour);
                    T = max(T, melt * 1.0);
                    T = clamp(T, 0.0, 1.12); float floe = fbm(vec3(q.xy * 3.2, q.z * 2.4 + time * 1.3 * melt) + 0.5 * noise(q * 5.0), 5); float scum = fbm(vec3(q.xy * 7.5, q.z * 5.0 + time * 1.5 * melt), 4); T -= 0.40 * max(melt, smoothstep(0.95, 1.1, hot)) * smoothstep(-0.10, 0.26, 0.55 * floe + 0.75 * scum) * (1.0 - 0.55 * smoothstep(0.05, 0.0, abs(scum - 0.08)));
                    // Scale: hot metal has a dark skin.
                    s.color = mix(s.color, s.color * 0.35, smoothstep(0.1, 0.5, hot) * (1.0 - 0.7 * melt)); s.rough = mix(s.rough, 0.7, smoothstep(0.1, 0.6, hot));
                    glow = glowOf(T) * mix(0.62, 1.0, smoothstep(0.05, 0.75, dot(hit.n, -ray.direction))) * (1.0 - 0.93 * smoothstep(0.010, -0.002, w) * (1.0 - melt));
                    if (earth > 0.01) { float k = clay(q); s.color = mix(s.color, mix(vec3(0.020, 0.017, 0.014), vec3(0.085, 0.066, 0.048), smoothstep(-0.2, 0.4, fbm(q * 9.0, 4))), k); s.metal *= 1.0 - k; s.rough = mix(s.rough, 0.92, k); glow *= 1.0 - 0.985 * k; n = bumped(n, q, 30.0, 0.25 * k); }
                    if (wetness > 0.0) {
                        // Drops of rain on the metal.
                        vec3 g = vec3(th * 26.0, q.z * 24.0 + 0.0, 0.0); vec2 id = floor(g.xy), fr = fract(g.xy) - 0.5, j = hash2(id) - 0.5; float big = 0.10 + 0.22 * hash(id + 7.0), l = length(fr - j * 0.5) / big;
                        if (l < 1.0 && hash(id + 3.0) < 0.55) { vec2 e2 = (fr - j * 0.5) / big; vec3 tx2 = normalize(cross(vec3(0.0, 0.0, 1.0), vec3(q.xy, 0.0))); n = normalize(n + wetness * 1.3 * (tx2 * e2.x + vec3(0.0, 0.0, 1.0) * e2.y)); s.rough = 0.06; s.metal *= 0.4; s.color *= 0.8; }
                    }
                } else if (hit.id < 2.5) s = surface(vec3(0.50, 0.47, 0.42), 0.26, 1.0);
                else if (hit.id < 3.5) s = surface(vec3(0.16, 0.155, 0.15) * (1.0 + fbm(hit.p * 9.0)), 0.38, 1.0);
                else if (hit.id < 4.5) { float g = fbm(vec3(hit.p.x * 0.7, hit.p.yz * 14.0), 4), close = smoothstep(0.010, 0.003, footprint(hit.t)); s = surface(vec3(0.055, 0.045, 0.036) * (1.0 + 1.3 * g * close), 0.96, 0.0); n = bumped(n, hit.p, 18.0, 0.05 * close); }
                else if (hit.id < 5.5) {
                    // Black casting sand: grains, lumps, and a burnt rim around the pit.
                    float rr = length(hit.p.xy), g = fbm(hit.p.xy * 4.0, 4), grain = noise(hit.p.xy * 46.0) + 0.6 * noise(hit.p.xy * 97.0), fine = 1.0 - smoothstep(0.006, 0.020, footprint(hit.t));
                    s = surface(mix(vec3(0.010, 0.0095, 0.009), vec3(0.052, 0.046, 0.040), smoothstep(-0.3, 0.5, g + 0.30 * grain * fine)), 0.88, 0.0);
                    float hole = smoothstep(-0.02, -0.16, hit.p.z - GROUND) * smoothstep(1.05, 0.95, rr), dark2 = fbm(vec3(atan(hit.p.x, hit.p.y) * 3.0, hit.p.z * 2.0, 1.0), 4);
                    s.color = mix(mix(s.color, vec3(0.075, 0.050, 0.034), smoothstep(1.15, 0.85, rr) * 0.6), vec3(0.024, 0.015, 0.010) * (1.0 + 1.6 * dark2), hole);
                    glow += FIREC * hole * 1.1 * pow(smoothstep(-0.10, -0.62, hit.p.z - GROUND), 2.0) * (0.7 + 0.8 * dark2) * min(hot * 1.5, 1.0);
                    float rg = (rr - ringR) / 0.085; glow += FIREC * ringG * exp(-rg * rg) * (0.7 + 0.6 * grain * fine);
                    n = normalize(n + (0.30 * vec3(noise(hit.p.xy * 17.0), noise(hit.p.xy * 17.0 + 5.0), 0.0) + 0.45 * fine * vec3(noise(hit.p.xy * 46.0 + 3.0), noise(hit.p.xy * 46.0 + 9.0), 0.0)));
                }
                else { s = surface(vec3(0.1), 0.5); glow = glowOf(1.08) * 1.3; }
                ${o.surface ?? ''}
                hit.n = n;
                vec3 v = -ray.direction, r = reflect(ray.direction, n);
                float open = occlusion(hit.p, n, 0.5), f = fresnel(max(dot(n, v), 0.0), 0.04);
                c = room(r, s.rough) * (mix(vec3(0.04), s.color, s.metal) + f * (1.0 - s.rough) * 0.6) * open;
                c += s.color * (1.0 - s.metal) * (room(n, 1.0) * 0.8 + rainLight * 0.05) * open;
                c += shade(s, hit, ray, toKey, rainLight * 1.5) * (dot(n, toKey) > 0.0 ? shadow(hit.p + n * 0.01, toKey, 3.0, 0.05, 22) : 0.0);
                c += shade(s, hit, ray, normalize(vec3(0.85, 0.45, 0.35)), rainLight * 1.1 * open);
                c += lamp(s, hit, ray, vec3(0.5, -0.6, ${ground === null ? '-1.6' : `${(ground - 0.1).toFixed(2)}`}), fireLight * (hit.id > 4.5 && hit.id < 5.5 ? 1.1 * smoothstep(0.0, -0.55, hit.p.z - GROUND) : 1.5), 7.0) * mix(0.35, 1.0, open);
                if (hot > 0.2 && hit.id > 2.5) c += lamp(s, hit, ray, vec3(0.0, 0.0, lift + 0.35), vec3(1.0, 0.33, 0.07) * 1.7 * hot * hot * (hit.id > 4.5 && hit.id < 5.5 ? 1.0 - 0.75 * smoothstep(-0.02, -0.16, hit.p.z - GROUND) * smoothstep(1.05, 0.95, length(hit.p.xy)) : 1.0), 5.0) * mix(0.4, 1.0, open);
                c += glow;
            }
            // A shaft of rain light in the air.
            if (beam > 0.0) {
                vec3 a0 = vec3(0.0, 0.0, 0.9), u2 = cross(ray.direction, toKey); float far = hit.found ? hit.t : 12.0;
                float gap = abs(dot(a0 - ray.origin, normalize(u2))), along = dot(a0 - ray.origin, ray.direction);
                c += rainLight * beam * 0.045 * exp(-gap * gap * 2.6) * smoothstep(far + 1.2, far - 1.2, along) * (0.75 + 0.35 * fbm(vec3(ray.direction.xz * 6.0, time * 0.15), 3));
            }
            if (smoke > 0.0) {
                // Smoke that comes off the hot thing, lit by it.
                float far = hit.found ? hit.t : 9.0, near_ = max(length(ray.origin) - 1.7, 0.0), dt = (min(far, near_ + 3.4) - near_) / 5.0, lost = 1.0; vec3 sum = vec3(0.0);
                if (dt > 0.0) for (int i = 0; i < 5; i++) {
                    vec3 p = ray.origin + ray.direction * (near_ + (float(i) + random(5)) * dt); float r = length(p.xy), up = p.z - lift;
                    float d = smoothstep(0.95, 0.25, r - 0.12 * up) * smoothstep(-0.5, 0.2, up) * exp(-max(up - 0.9, 0.0) * 0.55) * max(0.0, fbm(vec3(p.xy * 2.2, p.z * 1.2 - time * 0.55), 3) + 0.12);
                    float k = d * smoke * dt * 0.9; sum += lost * k * (fireLight * 1.6 * hot / (0.5 + 2.0 * dot(p - vec3(0.0, 0.0, lift + 0.2), p - vec3(0.0, 0.0, lift + 0.2))) + rainLight * 0.35 * smoothstep(-0.6, 1.6, p.z)); lost *= exp(-k * 1.4);
                }
                c = c * lost + sum;
            }
            ${o.after ?? ''}
            return c;
        }`,
    })
}
