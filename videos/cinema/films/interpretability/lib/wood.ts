// The turn: bark runs up the wires from the water, needles close over us, and light falls in shafts. Wire 31404 (row 122, place 172) stands at 0, 0 here.
import { shader, type ShaderCamera } from 'vizmatic/stage'
import { BOUGH, LEADER, boughs, boughsFar, leader } from './needles'
import { PAPERS, paperUniforms, type Paper, type atlas } from './papers'
import { AIR, SILENT, SUN, air, lensOf, mix, ringTexture, unit, val, type Air, type N, type T } from './world'

export interface Wood extends Air {
    camera: T<ShaderCamera>
    /** Seconds since the bow touched the wire: bark climbs. It can go back. */
    age: N
    /** How far the light of the wood has come, from 0 (white fog) to 1. */
    green?: N
    /** A wire that is late: its place, and how high its bark has come. */
    slow?: T<[number, number, number]>
    limbs?: [number, number, number, number][]
    papers?: T<readonly Paper[]>; atlas?: ReturnType<typeof atlas>
    samples?: number; exposure?: N
}
const WOODSUN = unit([-0.62, 0.58, 0.56])
export function wood(name: string, o: Wood) {
    const papers = o.atlas
    return shader({
        name, samples: o.samples ?? 11, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.07, vignette: 0.20, glare: 0.08, shutter: 1 / 60,
        uniforms: {
            ...air({ ...o, green: o.green ?? 1, thick: o.thick ?? 0.8, origin: [-172.5, -122.5] }), ...lensOf(o.camera), toSun: (t: number) => { const g = val(o.green ?? 1, t); return unit([0, 1, 2].map((i) => mix(SUN[i]!, WOODSUN[i]!, g))) },
            age: o.age, slow: o.slow ?? [99, 99, 0], middle: [0.6, -3.4, 1.4],
            limb: o.limbs ?? [[1.95, -0.35, 2.34, -1.05], [-0.10, 0.16, 2.52, -1.0], [-0.13, 0.0, 2.44, -1.15], [0.12, 0.10, 2.50, 0.95], [-2.50, -0.7, 2.36, 1.1], [-0.40, -1.45, 2.06, -0.75], [0.55, -1.65, 2.08, 0.72]],
            ...(papers ? paperUniforms(o.papers ?? []) : {}),
        } as never,
        textures: { rings: ringTexture(o.rings ?? SILENT), bough: boughs(), boughFar: boughsFar(), leader: leader(), ...(papers ? { page: papers.texture } : {}) },
        glsl: `
        ${AIR}
        float rest(vec2 p) { return 0.0; }
        ${papers ? PAPERS(papers.cols, papers.rows) : ''}
        const vec3 SUNLIGHT = vec3(1.16, 0.93, 0.58);
        // Where the needles let the sun through: beams that fall along it.
        float gap(vec3 p) {
            vec3 x = normalize(cross(toSun, UP)), y = cross(x, toSun);
            vec2 u = vec2(dot(p, x), dot(p, y));
            float a = noise(u * vec2(0.85, 0.75) + vec2(3.1, time * 0.03)) + 0.60 * noise(u * vec2(2.3, 2.0) + 9.0) + 0.30 * noise(u * 5.6 + vec2(time * 0.10, 2.0));
            return smoothstep(0.22, 0.60, a);
        }
        // Slow light from the water.
        float caustic(vec2 p) {
            vec2 q = p * 2.1 + 0.35 * vec2(noise(vec3(p * 1.7, time * 0.22)), noise(vec3(p * 1.7 + 7.0, time * 0.22)));
            float a = 1.0 - abs(noise(vec3(q, time * 0.30))), b = 1.0 - abs(noise(vec3(q * 1.6 + 5.0, time * 0.24)));
            return pow(a, 7.0) * 0.8 + pow(b, 9.0) * 0.6;
        }
        // ── The trunks: one wire of each four becomes one. ──
        float tall(vec2 at, float seed) { if (distance(at, slow.xy) < 0.35) return slow.z; return 3.4 * (age - 0.18 * length(at) - 0.6 * seed * smoothstep(0.2, 2.0, length(at))); }
        // Where the trunk of a cell stands: one wire of each four.
        vec2 standOf(vec2 cell, out vec3 h) {
            h = hash3(cell + 21.5);
            if (cell == vec2(86.0, 61.0)) { h.z = 0.75; return vec2(172.5, 122.5) + origin; }
            vec2 wire = cell == vec2(85.0, 61.0) ? vec2(170.0, 122.0) : cell * 2.0 + floor(h.xy * 2.0);
            if (cell == vec2(85.0, 61.0)) h.z = 0.22;
            return wire + 0.5 + (hash3(wire + 0.5).xy - 0.5) * 0.44 + origin;
        }
        float bark(vec2 q, float z, float r0, float top, float seed) {
            float a = atan(q.y, q.x), g = smoothstep(-0.15, 5.2, top - z) * smoothstep(0.7, 2.8, top);
            float r = r0 * (1.0 + 0.34 * exp(-max(z, 0.0) * 3.2) * (1.0 + 0.5 * sin(a * 4.0 + seed * 9.0)) - 0.02 * z);
            r *= 1.0 + 0.035 * noise(vec3(q / max(length(q), 1e-4) * 1.4, z * 1.3 + seed * 20.0));
            vec2 e = q / max(length(q), 1e-4) * r0;
            r += 0.006 * noise(vec3(e * 34.0, z * 15.0 + seed * 9.0)) + 0.007 * ridges(vec3(e * 13.0, z * 4.6 + seed * 5.0), 2) * smoothstep(5.5, 3.5, distance(eye.xy, vec2(0.0)) + 0.0 * z) - 0.004;
            return (0.0016 + r * g) * smoothstep(0.0, 0.05, top - z);
        }
        bool trunks(vec3 o, vec3 d, float tmax, int count, out float t, out vec3 local, out vec3 about) {
            float L = max(length(d.xy), 1e-4);
            vec2 u = d.xy / L, p = (o.xy - origin) * 0.5, cell = floor(p), way = vec2(u.x < 0.0 ? -1.0 : 1.0, u.y < 0.0 ? -1.0 : 1.0), inv = 1.0 / max(abs(u), vec2(1e-5));
            vec2 side = (way * (cell - p) + way * 0.5 + 0.5) * inv;
            for (int i = 0; i < count; i++) {
                vec3 h; vec2 c = standOf(cell, h);
                vec2 w = c - o.xy;
                float along = dot(w, u), off = w.x * u.y - w.y * u.x, r0 = 0.055 + 0.095 * h.z, most = r0 * 1.62 + 0.02;
                if (abs(off) < most && along > -most) {
                    float k = sqrt(most * most - off * off), s = max(0.0, (along - k) / L), end = min(tmax, (along + k) / L), top = tall(c, h.x);
                    for (int m = 0; m < 16 && s < end; m++) {
                        vec3 q = o + d * s - vec3(c, 0.0);
                        float e = length(q.xy) - bark(q.xy, q.z, r0, top, h.y);
                        if (e < 0.0015) { t = s; local = q; about = vec3(r0, top, h.y); return true; }
                        s += max(e * 0.7, 0.0025);
                    }
                }
                if (side.x < side.y) { if (side.x * 2.0 > tmax * L) break; cell.x += way.x; side.x += inv.x; } else { if (side.y * 2.0 > tmax * L) break; cell.y += way.y; side.y += inv.y; }
            }
            return false;
        }
        // How far a place on the water is from the nearest trunk, and the way to it.
        vec3 footOf(vec2 p) {
            vec2 base = floor((p - origin) * 0.5 - 0.5); vec3 best = vec3(9.0, 0.0, 0.0);
            for (int j = 0; j <= 1; j++) for (int i = 0; i <= 1; i++) {
                vec2 cell = base + vec2(i, j); vec3 h; vec2 c = standOf(cell, h);
                float top = tall(c, h.x), away = distance(p, c) - (0.055 + 0.095 * h.z) * 1.34 * smoothstep(-0.15, 5.2, top) * smoothstep(0.7, 2.8, top) * step(0.0, top);
                if (away < best.x && top > 0.0) best = vec3(away, normalize(p - c));
            }
            return best;
        }
        // Thin scales that come loose at their edges.
        float scales(vec2 m) {
            vec2 w = m + 0.012 * vec2(noise(m * 31.0), noise(m * 31.0 + 5.0)) + 0.005 * vec2(noise(m * 90.0 + 2.0), noise(m * 90.0 + 8.0));
            vec3 v = voronoi(vec2(w.x * 52.0, w.y * 17.0 + 0.6 * noise(m * 14.0)));
            float plate = smoothstep(-0.02, 0.34, v.y + 0.16 * noise(m * 75.0)) * (0.25 + 0.75 * v.z);
            vec3 big = voronoi(vec2(w.x * 17.0, w.y * 6.2) + 0.4 * noise(m * 8.0) + 4.0);
            plate = 0.7 * plate + 1.1 * smoothstep(-0.02, 0.24, big.y + 0.10 * noise(m * 40.0)) * (0.6 + 0.4 * big.z) - 0.55;
            return plate + 0.55 * fbm(vec2(m.x * 62.0, m.y * 15.0), 4) + 0.12 * noise(m * 260.0);
        }
        vec3 trunkLight(vec3 q, vec3 about, vec3 p, vec3 d, float t) {
            float a = atan(q.y, q.x), seed = about.z;
            vec3 rad = normalize(vec3(q.xy, 0.0)), tang = vec3(-rad.y, rad.x, 0.0);
            vec2 m = vec2(a * about.x, q.z) + seed * 7.0;
            float e = max(0.0018, footprint(t) * 0.8), fine = smoothstep(0.016, 0.004, footprint(t) * 2.0);
            float h0 = scales(m);
            vec3 n = rad;
            if (fine > 0.01) n = normalize(rad - fine * 0.0034 / e * (tang * (scales(m + vec2(e, 0.0)) - h0) + vec3(0.0, 0.0, 1.0) * (scales(m + vec2(0.0, e)) - h0)));
            n = normalize(n + 0.20 * tang * noise(vec3(rad.xy * 3.0, q.z * 2.0 + seed * 30.0)));
            float blot = fbm(vec3(rad.xy * 1.6, q.z * 1.2 + seed * 40.0), 4);
            vec3 tint = mix(vec3(0.052, 0.036, 0.027), vec3(0.165, 0.140, 0.118), smoothstep(0.0, 0.85, h0 + 0.5 * blot)) * (0.8 + 0.5 * fbm(vec2(m.x * 9.0, m.y * 0.8), 3));
            float lichen = smoothstep(0.12, 0.40, fbm(vec3(rad.xy * 3.4, q.z * 3.6 + seed * 11.0), 4) + 0.10 * rad.x);
            tint = mix(tint, vec3(0.20, 0.235, 0.185), lichen * 0.55 * (0.5 + 0.5 * h0));
            float moss = smoothstep(0.05, 0.45, blot + 0.75 * exp(-q.z * 1.5) - 0.30 - 0.12 * rad.y);
            tint = mix(tint, vec3(0.030, 0.056, 0.014) * (0.8 + 0.9 * valueNoise(m * 160.0)), moss * 0.85);
            float wet = smoothstep(0.16, 0.03, q.z + 0.05 * noise(m * 12.0));
            tint *= mix(1.0, 0.40, wet);
            // Where the bark is young, it is still wet wood, and green.
            float young = smoothstep(0.75, 0.05, about.y - q.z + 0.12 * noise(m * 30.0));
            tint = mix(tint, vec3(0.13, 0.20, 0.055), young * 0.85);
            float sun = gap(p), s = max(0.0, dot(n, toSun));
            vec3 side_ = 0.55 * mist(normalize(n + vec3(0.0, 0.0, 0.35))) + 0.45 * mist(normalize(rad + vec3(0.0, 0.0, 0.1)));
            vec3 c = tint * (1.15 * side_ * mix(0.55, 1.0, h0) + SUNLIGHT * 4.2 * s * sun + vec3(0.012, 0.022, 0.014));
            c += (tint + 0.02) * vec3(0.85, 1.0, 0.70) * 0.9 * caustic(vec2(m.x * 1.2 + 3.0 * seed, q.z * 1.4)) * smoothstep(1.3, 0.1, q.z) * (0.35 + 0.65 * max(0.0, -n.y)) * green;
            c += mist(reflect(d, n)) * fresnel(max(0.0, dot(n, -d)), 0.02) * mix(0.16, 0.6, wet);
            return c;
        }
        // ── The needles: shells of boughs around the place where we stand. ──
        vec4 needles(vec3 o, vec3 d, float tmax, int from, int to) {
            vec3 sum = vec3(0.0);
            float left = 1.0;
            const vec2 TILE = vec2(${BOUGH[0].toFixed(4)}, ${BOUGH[1].toFixed(4)});
            for (int k = from; k < to && left > 0.02; k++) {
                float R = 1.75 * pow(1.31, float(k)), fk = float(k);
                vec3 w = o - middle;
                float b = dot(w, d), c = dot(w, w) - R * R, e = b * b - c;
                if (e < 0.0) continue;
                float t = -b + sqrt(e);
                if (t > tmax) continue;
                vec3 p = o + d * t, q = p - middle;
                if (p.z < 1.0) continue;
                float az = atan(q.x, q.y), el = asin(clamp(q.z / R, -1.0, 1.0));
                vec2 uv = vec2(az * R * mix(1.0, cos(el), 0.6), el * R);
                for (int j = 0; j < 2 && left > 0.02; j++) for (int m = 0; m < 2; m++) {
                    vec2 pitch = vec2(1.34, 0.86), v = uv / pitch + vec2(0.37 * fk + 0.5 * float(j), 0.61 * fk + 0.41 * float(j));
                    float row = floor(v.y - 0.5) + float(m);
                    v.x += 0.5 * mod(row, 2.0) + 0.31 * hash(vec2(row, fk));
                    vec2 cell = vec2(floor(v.x), row), f = vec2(fract(v.x) - 0.5, v.y - row - 0.5) * pitch;
                    vec3 h = hash3(vec3(cell, fk * 2.0 + float(j)));
                    // They hang from above, lower at some places.
                    float mid = middle.z + R * sin(el - f.y / R), high = mid - 2.05 - 1.35 * smoothstep(1.6, 4.5, R) - 0.55 * noise(vec2(cell.x * 1.7 + fk * 3.7, fk));
                    if (h.x > smoothstep(-0.55, 0.65, high) * 0.94 * smoothstep(0.35, 1.5, age - 1.2 - 0.05 * R - 0.5 * h.y)) continue;
                    f = turn(f, (h.z - 0.5) * 0.36 + 0.02 * sin(time * 0.9 + h.x * 20.0));
                    if (h.y > 0.5) f.x = -f.x;
                    vec2 s = f / TILE / (0.86 + 0.14 * h.y) + 0.5;
                    if (any(lessThan(s, vec2(0.005))) || any(greaterThan(s, vec2(0.995)))) continue;
                    vec2 tile = vec2(floor(h.z * 1.999), floor(fract(h.z * 7.3) * 1.999));
                    bool small = R > 9.5;
                    vec2 a = small ? boughFar((tile + s) * 0.5) : bough((tile + s) * 0.5);
                    if (a.x < 0.02) continue;
                    float sun = gap(p), c0 = dot(d, toSun), shade = max(a.y, 0.0);
                    vec3 leaf = mix(vec3(0.010, 0.024, 0.013), vec3(0.036, 0.066, 0.024), shade);
                    vec3 l = leaf * (1.5 * mist(vec3(d.xy * 0.4, 0.8)) + 0.9 * mist(-d) + 0.02) * mix(0.5, 1.0, smoothstep(2.0, 6.0, R));
                    // The sun comes through a needle from behind.
                    l += vec3(0.26, 0.40, 0.085) * SUNLIGHT * shade * shade * sun * (0.40 + 1.7 * exp((c0 - 1.0) * 2.6));
                    if (a.y < -0.5) l = vec3(0.026, 0.020, 0.016) * (1.2 * mist(vec3(d.xy, 0.6)) + 1.2 * SUNLIGHT * sun);
                    float cover = min(1.0, a.x * (small ? 1.3 : 1.0));
                    sum += left * cover * mix(l, mist(d), lost(o, d, t));
                    left *= 1.0 - cover;
                }
            }
            return vec4(sum, left);
        }
        // Boughs near us: the place where a limb leaves its trunk, its side, its size.
        vec4 limbs(vec3 o, vec3 d, float tmax) {
            vec3 sum = vec3(0.0);
            float left = 1.0;
            for (int i = 0; i < limbCount; i++) {
                vec4 b = limb[i];
                float t = (b.y - o.y) / d.y, size = abs(b.w);
                if (d.y < 0.0 || t > tmax) continue;
                vec3 p = o + d * t;
                vec2 s = vec2((p.x - b.x) * sign(b.w), p.z - b.z) / size;
                s.y += 0.10 * s.x * sin(time * 0.8 + b.x * 3.0) * 0.12;
                s = vec2(s.x / ${BOUGH[0].toFixed(4)} + 0.02, s.y / ${BOUGH[1].toFixed(4)} + 0.5 + 0.40 / ${BOUGH[1].toFixed(4)});
                if (any(lessThan(s, vec2(0.02))) || any(greaterThan(s, vec2(0.99)))) continue;
                vec2 a = bough((vec2(mod(float(i), 2.0), mod(floor(float(i) * 0.5), 2.0)) + s) * 0.5);
                float cover = a.x * smoothstep(0.2, 0.9, age - 1.5 - 1.0 * s.x - 0.12 * length(b.xy));
                if (cover < 0.02) continue;
                float sun = gap(p), shade = max(a.y, 0.0), c0 = dot(d, toSun);
                vec3 l = mix(vec3(0.006, 0.017, 0.010), vec3(0.026, 0.054, 0.018), shade) * (0.75 * mist(vec3(d.xy * 0.4, 0.8)) + 0.5 * mist(-d) + 0.02) + vec3(0.26, 0.42, 0.085) * SUNLIGHT * shade * shade * sun * (0.5 + 1.7 * exp((c0 - 1.0) * 2.6));
                if (a.y < -0.5) l = vec3(0.045, 0.034, 0.026) * (0.9 * mist(vec3(d.xy * 0.3, 0.7)) + 1.4 * SUNLIGHT * sun);
                sum += left * cover * mix(l, mist(d), lost(o, d, t));
                left *= 1.0 - cover;
            }
            return vec4(sum, left);
        }
        // Dead twigs on the trunks.
        vec4 twigs(vec3 o, vec3 d, float tmax, int count) {
            vec3 sum = vec3(0.0);
            float left = 1.0, L = max(length(d.xy), 1e-4);
            vec2 u = d.xy / L, p = (o.xy - origin) * 0.5, cell = floor(p), way = vec2(u.x < 0.0 ? -1.0 : 1.0, u.y < 0.0 ? -1.0 : 1.0), inv = 1.0 / max(abs(u), vec2(1e-5));
            vec2 side = (way * (cell - p) + way * 0.5 + 0.5) * inv;
            for (int i = 0; i < count; i++) {
                vec3 h; vec2 c = standOf(cell, h), lo = cell * 2.0 + origin, w = c - o.xy;
                float along = dot(w, u), off = abs(w.x * u.y - w.y * u.x);
                if (off < 1.0 && along > (o.z < 0.01 ? 0.01 : 0.3) && along < tmax * L + 1.0 && cell != vec2(86.0, 61.0)) {
                    float top = tall(c, h.x);
                    if (top >= 5.5) for (int k = 0; k < 12; k++) {
                        vec3 e = hash3(vec3(cell, float(k) + 4.0));
                        float z = 0.45 + (float(k) + e.x) * 0.33, a = e.y * 6.2832, len = 0.12 + 0.62 * e.z * e.z * e.z;
                        if (z > top - 1.1 || along < 1.7) continue;
                        vec2 g = vec2(cos(a), sin(a)), room = (mix(lo, lo + 2.0, step(0.0, g)) - c) / (g + step(abs(g), vec2(1e-3)) * 2e-3);
                        len = min(len, min(room.x, room.y) - 0.01);
                        vec3 A = vec3(c + g * 0.05, z), B = vec3(c + g * len, z + (-0.22 + 0.3 * (e.x - 0.5)) * len), D = B - A, O = o - A;
                        // The nearest points of the ray and of the twig.
                        float bb = dot(D, d), cc = dot(D, D), dd = dot(d, O), ee = dot(D, O), den = cc - bb * bb, v = clamp((ee - bb * dd) / max(den, 1e-5), 0.0, 1.0), t = v * bb - dd;
                        if (t < 0.02 || t > tmax) continue;
                        vec3 q = A + D * v, to = o + d * t - q;
                        // Dry, thin, and not straight.
                        float wide = footprint(t) * 0.6, kink = 0.012 * (abs(fract(v * 2.3 + e.x) - 0.5) - 0.25) + 0.004 * noise(vec2(v * 9.0, e.y * 50.0)), dist = length(to - vec3(0.0, 0.0, kink)), r = mix(0.0042, 0.0010, v) * (0.8 + 0.4 * e.x);
                        float cover = clamp((r - dist) / (2.0 * wide) + 0.5, 0.0, 1.0) * min(1.0, r / wide);
                        if (cover <= 0.0) continue;
                        vec3 l = vec3(0.060, 0.048, 0.040) * (0.8 * mist(normalize(vec3(d.xy * 0.2 - u * 0.4, 0.8))) + 1.2 * SUNLIGHT * gap(q));
                        sum += left * cover * mix(l, mist(d), lost(o, d, t));
                        left *= 1.0 - cover;
                    }
                }
                if (side.x < side.y) { if (side.x * 2.0 > tmax * L) break; cell.x += way.x; side.x += inv.x; } else { if (side.y * 2.0 > tmax * L) break; cell.y += way.y; side.y += inv.y; }
            }
            return vec4(sum, left);
        }
        float leafT = 1e3;
        // Young trees on their wires, row by row: each is a picture that looks to us.
        vec4 youngs(vec3 o, vec3 d, float tmax) {
            vec3 sum = vec3(0.0); float left = 1.0, L = max(length(d.xy), 1e-4);
            vec2 u = d.xy / L, p = (o.xy - origin) * 0.5;
            bool tall_ = abs(u.y) > abs(u.x); float main_ = tall_ ? u.y : u.x, way = main_ < 0.0 ? -1.0 : 1.0, row = floor(tall_ ? p.y : p.x);
            for (int i = 0; i < 11 && left > 0.03; i++) {
                float r = row + way * float(i), far = max(0.0, (r + 0.5 - (tall_ ? p.y : p.x)) / main_);
                vec2 at = p + u * far;
                for (int j = -1; j <= 1; j++) {
                    vec2 cell = tall_ ? vec2(floor(at.x) + float(j), r) : vec2(r, floor(at.y) + float(j));
                    if (cell == vec2(86.0, 61.0)) continue;
                    vec3 h; vec2 c = standOf(cell, h), w = c - o.xy;
                    float along = dot(w, u), x = -(w.x * u.y - w.y * u.x), top = tall(c, h.x), t = along / L;
                    if (top > 5.5 || top <= 0.0 || along < (o.z < 0.01 ? 0.01 : 1.9) || t - 0.10 > tmax || abs(x) > 1.2) continue;
                    float z = o.z + d.z * t, big = clamp(top / 1.75, 1.0, 1.9);
                    vec2 s = vec2(x / (${LEADER[0].toFixed(3)} * big * (0.72 + 0.5 * h.z)) + 0.5, (z - top - 0.04) / (${LEADER[1].toFixed(3)} * big) + 1.0);
                    if (any(lessThan(s, vec2(0.0))) || any(greaterThan(s, vec2(1.0)))) continue;
                    vec2 n = leader(vec2(h.z > 0.5 ? s.x : 1.0 - s.x, s.y));
                    float cover = min(1.0, n.x * 1.35) * smoothstep(0.0, mix(0.04, 0.55, smoothstep(2.4, 4.4, top)), s.y + 0.10 * noise(vec2(x * 9.0, z * 5.0))) * smoothstep(-0.02, 0.004, z) * smoothstep(5.5, 4.2, top) * smoothstep(1.16, 0.98, abs(x));
                    if (o.z > 0.01) cover *= smoothstep(1.9, 3.0, along);
                    if (cover < 0.01) continue;
                    vec3 q = o + d * t, l = mix(vec3(0.006, 0.018, 0.009), vec3(0.046, 0.098, 0.024), max(n.y, 0.0) * smoothstep(0.0, 0.10 + 0.22 * (1.0 - s.y), abs(x) + 0.03)) * (1.0 * mist(vec3(d.xy * 0.4, 0.8)) + 0.55 * mist(-d)) + vec3(0.22, 0.38, 0.070) * SUNLIGHT * n.y * max(n.y, 0.0) * (0.06 + 1.25 * gap(q));
                    if (n.y < -0.5) l = vec3(0.07, 0.05, 0.035) * mist(UP);
                    sum += left * cover * mix(l, mist(d), lost(o, d, t));
                    left *= 1.0 - cover;
                    if (left < 0.5 && o.z > 0.01) leafT = min(leafT, t);
                }
            }
            return vec4(sum, left);
        }
        vec3 shafts(vec3 o, vec3 d, float tmax, int count) {
            float far = min(tmax, 15.0), dt = far / float(count), sum = 0.0;
            for (int i = 0; i < count; i++) {
                float t = (float(i) + random(7)) * dt;
                vec3 p = o + d * t;
                sum += gap(p) * exp(-0.085 * t) * dt * (0.7 + 0.5 * exp(-p.z * 0.5)) * (0.75 + 0.5 * noise(p * 0.8 + vec3(time * 0.15, 0.0, 0.0)));
            }
            float c = dot(d, toSun);
            return SUNLIGHT * vec3(1.0, 1.03, 0.96) * sum * (0.075 + 0.42 * exp((c - 1.0) * 2.8)) * green * smoothstep(0.3, 2.0, age);
        }
        // What stands between the eye and a place.
        vec3 before(vec3 c, vec3 o, vec3 d, float t, float from, bool mirror) {
            vec3 o2 = o, d2 = d;
            if (!mirror) pin(o, d, o2, d2);
            pinned = mirror ? 0.0 : 1.0;
            vec4 w = wires(o2, d2, min(t, 26.0), from, mirror ? 24 : 34);
            c = c * w.a + w.rgb;
            w = twigs(o, d, min(t, mirror ? 9.0 : 16.0), mirror ? 6 : 10);
            c = c * w.a + w.rgb;
            w = youngs(o, d, t);
            c = c * w.a + w.rgb;
            w = needles(o, d, t, mirror ? 3 : 2, mirror ? 7 : 9);
            c = c * w.a + w.rgb;
            if (mirror) return c;
            w = limbs(o, d, t);
            return c * w.a + w.rgb;
        }
        vec3 above(vec3 o, vec3 d, float from, bool mirror) {
            float t = 60.0; vec3 q, ab;
            vec3 c = mist(d);
            if (trunks(o, d, 34.0, mirror ? 18 : 24, t, q, ab)) c = mix(trunkLight(q, ab, o + d * t, d, t + from), c, lost(o, d, t)); else t = 60.0;
            return before(c, o, d, t, from, mirror);
        }
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction;
            float t = d.z < -1e-4 ? -o.z / d.z : 1e4, tt; vec3 q, ab;
            vec3 c;
            float far = min(t, 40.0);
            if (trunks(o, d, far, 26, tt, q, ab)) { c = before(mix(trunkLight(q, ab, o + d * tt, d, tt), mist(d), lost(o, d, tt)), o, d, tt, 0.0, false); far = tt; }
            else if (t > 900.0) c = before(mist(d), o, d, 60.0, 0.0, false);
            else {
                vec3 p = o + d * t;
                vec2 s = 0.010 * vec2(noise(vec3(p.xy * vec2(1.3, 2.2), time * 0.4)), noise(vec3(p.xy * vec2(1.3, 2.2) + 8.0, time * 0.4))) + 0.010 * vec2(noise(vec3(p.xy * 6.0, time * 0.8)), noise(vec3(p.xy * 6.0 + 3.0, time * 0.8))) * smoothstep(12.0, 1.0, t);
                // The water stands up at a trunk, and rings go out from it.
                vec3 foot = footOf(p.xy); float near = max(foot.x, 0.0);
                s += foot.yz * (0.30 * exp(-near / 0.012) + 0.055 * sin(near * 62.0 - time * 5.0) * exp(-near * 5.5) * smoothstep(14.0, 2.0, t) * (0.35 + 0.65 * smoothstep(6.0, 1.0, age)));
                vec3 n = normalize(vec3(s, 1.0)), r = reflect(d, n);
                r.z = abs(r.z) + 0.001;
                float f = fresnel(max(0.0, dot(n, -d)), 0.05), sun = gap(p);
                vec3 under = mix(vec3(0.13, 0.145, 0.14), vec3(0.006, 0.026, 0.015) + vec3(0.045, 0.105, 0.036) * sun + vec3(0.030, 0.085, 0.036) * caustic(p.xy * 0.8) * (0.4 + 0.9 * sun) * smoothstep(14.0, 2.0, t), green);
                c = under * dim * (1.0 - f) + above(p + vec3(0.0, 0.0, 0.002), r, t, true) * f;
                c *= 1.0 - 0.55 * exp(-near / 0.05) * smoothstep(0.0, 1.0, age);
                // Needles that fell lie on it.
                vec2 g = p.xy * 22.0, cell = floor(g); vec3 e = hash3(cell + 2.5);
                vec2 lie = turn(fract(g) - 0.5, e.x * 6.28);
                float needle = step(0.80, e.y) * smoothstep(0.022, 0.010, abs(lie.y)) * step(abs(lie.x), 0.18 + 0.12 * e.z) * smoothstep(9.0, 4.0, t);
                c = mix(c, vec3(0.13, 0.095, 0.04) * (0.5 * mist(UP) + 1.4 * sun), needle * 0.85);
                c = mix(c, mist(d), lost(o, d, t));
                c = before(c, o, d, t, 0.0, false);
            }
            ${papers ? 'vec3 sheet; float k = papers(o, d, min(far, t), sheet); if (k > 0.0) { c = mix(sheet, mist(d), lost(o, d, k)); far = k; }' : ''}
            return c + shafts(o, d, min(far, leafT), 8);
        }`,
    })
}
