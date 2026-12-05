// The operating theater: a round room of white tile under a glass roof, with a plane tree over it. Meters.
// x to the right, y away from the seat of the viewer, z up. The table is in the middle.
import { shader, type Node, type ShaderCamera } from 'vizmatic/stage'
import { LEAF, leafTexture, unit, type N as Num, type V3 } from './world'

export interface Person { at: readonly [number, number]; yaw?: Num; /** how far it bends from the hips, in radians */ bend?: Num; /** a basin is before it */ basin?: boolean }
export interface TheaterOptions {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    people?: readonly Person[]
    /** The rack with a comb and gloves. */
    rack?: boolean
    /** Seen from your seat in the gallery: a rail, and opera glasses that hang on a chain. `swing` moves the glasses. */
    gallery?: boolean; swing?: Num
    /** Seen from over the roof. */
    above?: boolean
    sun?: V3; sunny?: Num; exposure?: Num; samples?: number; steam?: Num
    /** How much the lamp glows, how far the taps are open, how much the cloth trembles with the voice, and a clock for the drops of the gloves. */
    lamp?: Num; water?: Num; speak?: Num; drip?: Num
    /** Trays on the long table have their lids: 1. */
    lids?: number
    plate?: boolean
}
export function theater(name: string, o: TheaterOptions): Node {
    const who = o.people ?? [], W = who.length, basins = who.some((w) => w.basin), num = (v: Num | undefined, t: number) => (typeof v === 'function' ? v(t) : v ?? 0)
    return shader({
        name, camera: o.camera, samples: o.samples ?? 16, exposure: o.exposure ?? 1, grain: 0.06, vignette: 0.22, glare: 0.06, shutter: 1 / 60,
        uniforms: {
            toSun: unit(o.sun ?? [-0.80, 0.10, 1.0]), sunny: o.sunny ?? 1, steam: o.steam ?? 0, lampOn: o.lamp ?? 0, water: o.water ?? 0, speak: o.speak ?? 0, drip: o.drip ?? 0, swing: o.swing ?? 0,
            whoAt: (t: number) => new Float32Array(W ? who.flatMap((w, i) => [w.at[0], w.at[1] + 0.006 * Math.sin(t * 0.9 + i * 2), num(w.yaw, t) + 0.015 * Math.sin(t * 0.5 + i), num(w.bend, t) + 0.012 * Math.sin(t * 1.3 + i)]) : [0, 0, 0, 0]),
        },
        textures: { crown: leafTexture() },
        glsl: `${LEAF}
        const int WHO = ${W};
        const float R = 4.7, HIGH = 4.9, G0 = 2.72, G1 = 4.02;
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        // ── Light through the roof ──
        // Iron of the roof at a place of it: ribs from the middle out, and rings. less than 0 is iron.
        float iron(vec2 q) { float r = length(q), a = atan(q.x, q.y) / 6.28318 * 24.0; float rib = (abs(fract(a + 0.5) - 0.5) / 24.0 * 6.28318 * r) - 0.028, ring = abs(fract(r / 0.95) - 0.5) * 0.95; ring = 0.475 - ring; return min(min(rib, ring - 0.020), abs(r - 1.6) - 0.06); }
        vec3 sunAt(vec3 p) {
            vec2 q = p.xy + toSun.xy / toSun.z * (HIGH - p.z); float far = HIGH - p.z, so = 0.006 + far * 0.006;
            if (length(q) > R) return vec3(0.0);
            vec2 w = p.xy + toSun.xy / toSun.z * (HIGH + 2.2 - p.z);
            float l = leaves(w / 0.62 + 1.7, 3.0, 0.50 * smoothstep(-0.45, 0.25, noise(w * 0.42 + 4.0)), 0.14) * leaves(w / 0.48 + 8.3, 5.0, 0.42 * smoothstep(-0.35, 0.30, noise(w * 0.36 + 9.0)), 0.16);
            l = max(l, smoothstep(1.35, 0.75, length((w - toSun.xy / toSun.z * (HIGH + 1.25) + vec2(0.0, 0.9)) * vec2(0.85, 1.25))));
            return mix(vec3(0.035, 0.065, 0.02), vec3(1.0), l) * smoothstep(-so, so, iron(q)) * sunny;
        }
        const vec3 SUNC = vec3(1.0, 0.94, 0.82) * 4.3;
        // What one sees up through the roof.
        vec3 above(vec3 p, vec3 d, float soft) {
            vec3 sky_ = mix(vec3(0.55, 0.80, 1.15), vec3(1.5, 1.6, 1.7), smoothstep(-0.3, 0.5, noise(d.xy / max(d.z, 0.1) * 1.2 + 3.0)));
            vec3 c = sky_ * 1.5; float s1 = max(dot(d, toSun), 0.0); c += vec3(1.0, 0.95, 0.85) * (0.6 * pow(s1, 12.0));
            for (int i = 3; i >= 0; i--) {
                float f = float(i); vec2 w = p.xy + d.xy / d.z * (HIGH + 1.2 + 0.7 * f - p.z);
                float sh = 0.80 * smoothstep(-0.40, 0.20, noise(w * 0.40 + 4.0 + f * 3.0)); float l = leaves(w / (0.52 - 0.04 * f) + 1.7 + f * 5.0, 3.0 + f, sh, 0.035 + soft), own = leafId;
                // Sun comes through a leaf, or other leaves hide the sun from it.
                float lit = smoothstep(0.15, 0.95, own) * smoothstep(-0.5, 0.4, noise(w * 1.1 + f * 7.0)); vec3 g = mix(vec3(0.022, 0.062, 0.014), mix(vec3(0.16, 0.36, 0.045), vec3(0.42, 0.66, 0.12), fract(own * 7.0)), lit) * (1.0 - 0.14 * f);
                c = mix(c, g, (1.0 - l) * 0.97);
            }
            vec2 q = p.xy + d.xy / d.z * (HIGH - p.z); float ir = iron(q), so = 0.004 + soft * 0.4; c = mix(vec3(0.055, 0.060, 0.058), c, smoothstep(-so, so, ir));
            return c;
        }
        // ── The walls ──
        // Glazed tiles on the drum: z up, u around. Gives the color, and tilts the normal.
        vec3 tiles(vec3 p, inout vec3 n, float foot, out float gloss) {
            float a = atan(p.x, p.y), u = a * R; vec2 sz = vec2(0.15, 0.075); vec2 q = vec2(u, p.z) / sz; float row = floor(q.y); q.x += 0.5 * mod(row, 2.0); vec2 id = vec2(floor(q.x), row), f = abs(fract(q) - 0.5) * sz;
            float edge = min(0.075 - f.x, 0.0375 - f.y), gr = 1.0 - smoothstep(0.0012, 0.0030 + foot * 0.5, edge); gr *= 1.0 - smoothstep(0.006, 0.03, foot) * 0.6;
            vec3 h = hash3(vec3(id, 3.0));
            vec3 t = normalize(vec3(p.y, -p.x, 0.0));
            float pillow = smoothstep(0.012, 0.0, edge); vec2 sg = sign(fract(q) - 0.5);
            n = normalize(n + (t * (h.x - 0.5) + UP * (h.y - 0.5)) * 0.035 + pillow * 0.10 * (f.x / 0.075 > f.y / 0.0375 ? t * sg.x * -1.0 : UP * sg.y) * (1.0 - smoothstep(0.004, 0.02, foot)));
            vec3 c = vec3(0.80, 0.82, 0.795) * (0.94 + 0.09 * h.z);
            float green_ = step(abs(row - 18.0), 0.5) + step(row, 1.5); c = mix(c, vec3(0.085, 0.22, 0.150) * (0.85 + 0.3 * h.z), min(green_, 1.0));
            c = mix(c, vec3(0.42, 0.42, 0.39), gr * 0.75); gloss = 1.0 - gr;
            // Crazes and old water.
            c *= 1.0 - 0.12 * smoothstep(0.1, 0.5, fbm(vec2(u * 1.3, p.z * 0.35) + 3.0, 4));
            return c;
        }
        vec3 ambient(vec3 p, vec3 n) { float up = 0.5 + 0.5 * n.z; vec3 c = n.z > 0.0 ? mix(vec3(0.54, 0.585, 0.585), vec3(1.15, 1.28, 1.34), n.z) : mix(vec3(0.54, 0.585, 0.585), vec3(0.36, 0.37, 0.35), -n.z); c *= mix(0.66, 1.15, smoothstep(0.0, 4.5, p.z)); c += vec3(0.40, 0.385, 0.33) * max(n.x, 0.0) * smoothstep(3.6, 1.2, abs(p.z - 1.4)) * sunny; c *= 0.80 + 0.20 * smoothstep(-4.0, 1.0, p.x); return c * vec3(0.94, 1.0, 1.03) * 0.37 * (0.22 + 0.78 * sunny); }
        // The room with no things in it: walls, gallery, roof, floor. rough: for a mirror.
        float roomT(Ray r) {
            float a = dot(r.direction.xy, r.direction.xy), b = dot(r.origin.xy, r.direction.xy), k = dot(r.origin.xy, r.origin.xy) - R * R; float t = (-b + sqrt(max(b * b - a * k, 0.0))) / max(a, 1e-5);
            if (r.direction.z < 0.0) t = min(t, -r.origin.z / r.direction.z); else t = min(t, (HIGH - r.origin.z) / max(r.direction.z, 1e-5));
            return t;
        }
        vec3 plain(vec3 p, vec3 d);
        vec3 shell(vec3 o, vec3 d, float t, float soft) {
            vec3 p = o + d * t; float foot = footprint(t) + soft * t * 0.1;
            if (p.z > HIGH - 0.01) return above(o, d, soft);
            vec3 n = vec3(-p.xy / R, 0.0);
            if (p.z > G0 && p.z < G1) {
                // The gallery: dark glass in steel bars, seats behind it.
                float a = atan(p.x, p.y), u = fract(a / 6.28318 * 36.0 + 0.5) - 0.5; float bar = abs(u) / 36.0 * 6.28318 * R - 0.022; bar = min(bar, min(p.z - G0 - 0.03, G1 - p.z - 0.03));
                vec3 in_ = vec3(0.003, 0.0035, 0.0035) + vec3(0.010, 0.009, 0.007) * smoothstep(G0 + 0.5, G0, p.z);
                vec3 m = normalize(n + vec3(0.0, 0.0, -0.16) + 0.004 * vec3(noise(p * 3.0), noise(p * 3.0 + 4.0), 0.0)), r = reflect(d, m); float fr = fresnel(max(dot(-d, m), 0.0), 0.06);
                vec3 c = in_ + plain(p, r) * fr * 0.34; 
                vec3 st = vec3(0.30, 0.31, 0.31) * (0.4 + 0.8 * max(dot(n, toSun), 0.0)); return mix(st, c, smoothstep(-0.004, 0.004 + foot, bar));
            }
            float ao = smoothstep(0.0, 0.22, abs(p.z - G0)) * smoothstep(0.0, 0.25, abs(p.z - G1)) * smoothstep(0.0, 0.35, p.z) ;
            float a_ = atan(p.x, p.y); float gloss; vec3 m = n; vec3 k = tiles(p, m, foot, gloss);
            vec3 c = k * (SUNC * sunAt(p) * max(dot(m, toSun), 0.0) + ambient(p, n) * mix(0.62, 1.0, ao));
            // Sun that the wet floor and the basins throw back: it swims on the shady side.
            { float cu = a_ * R; vec2 w = vec2(cu * 1.5, p.z * 2.6); float ca = 1.0 - abs(noise(w + vec2(time * 0.10, time * 0.13)) + 0.5 * noise(w * 2.1 - vec2(time * 0.17, 0.0))) * 2.2; float ms = smoothstep(-0.25, 0.45, noise(vec2(cu * 0.45 + 2.0, p.z * 0.5))) * smoothstep(2.7, 1.2, p.z) * smoothstep(0.0, 0.5, p.z); c += k * vec3(1.0, 0.95, 0.84) * 0.42 * pow(max(ca, 0.0), 5.0) * ms * max(n.x, 0.0) * sunny; }
            // The sunny side lights the other side.
            float fr = fresnel(max(dot(-d, m), 0.0), 0.05) * gloss; vec3 r = reflect(d, m);
            c += plain(p, r) * fr;
            { float ua = (a_ + 0.62) * R; vec2 q = vec2(ua, p.z - 2.16); float r2 = length(q);
              if (r2 < 0.30) { float face = smoothstep(0.004 + foot, -foot, r2 - 0.225), ring = smoothstep(foot, -foot, abs(r2 - 0.235) - 0.016); vec3 w = vec3(0.82, 0.82, 0.78) * ambient(p, n) * 1.5; float an = atan(q.x, q.y), tk = abs(fract(an / 6.28318 * 12.0 + 0.5) - 0.5) / 12.0 * 6.28318 * r2; float ink = smoothstep(0.006 + foot, 0.004, tk) * step(0.175, r2) * step(r2, 0.21); ink = max(ink, smoothstep(0.009 + foot, 0.006, sdSegment(q, vec2(0.0, -0.03), vec2(0.015, 0.12)))); ink = max(ink, smoothstep(0.007 + foot, 0.004, sdSegment(q, vec2(0.0, -0.04), vec2(0.004, 0.175)))); c = mix(c, w * (1.0 - 0.95 * ink), face); c = mix(c, vec3(0.05, 0.048, 0.045) + plain(p, r) * 0.05, ring); } }
            // The rail over the tiles.
            float rail = abs(p.z - G0 + 0.05) - 0.03; vec3 br = vec3(0.60, 0.40, 0.15) * (0.25 + 1.1 * smoothstep(-0.02, 0.02, p.z - G0 + 0.045)) * (0.5 + 0.9 * max(dot(n, toSun), 0.0));
            return mix(br, c, smoothstep(-foot, foot, rail));
        }
        // The room for a mirror: soft and cheap.
        vec3 plain(vec3 p, vec3 d) {
            float t = roomT(Ray(p, d)); vec3 q = p + d * t;
            if (q.z > HIGH - 0.05) { vec2 w = q.xy; float l = smoothstep(-0.25, 0.3, noise(w * 1.1) + 0.5 * noise(w * 2.7 + 4.0)); return mix(mix(vec3(0.04, 0.09, 0.02), vec3(1.5, 1.7, 1.9), l), vec3(0.06), smoothstep(0.02, -0.02, iron(w)) * 0.8); }
            if (q.z > G0 && q.z < G1) return vec3(0.018);
            vec3 n = q.z < 0.01 ? UP : vec3(-q.xy / R, 0.0);
            vec3 k = q.z < 0.01 ? vec3(0.62) : abs(q.z - 1.38) < 0.04 ? vec3(0.08, 0.2, 0.14) : vec3(0.78);
            return k * (SUNC * sunAt(q) * max(dot(n, toSun), 0.0) + ambient(q, n) * 0.9);
        }
        // ── Things ──
        float seg3(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - mix(ra, rb, h); }
        float clothD(vec3 p) {
            vec3 q = p - vec3(0.0, 0.0, 0.94); float down = clamp(-q.z, 0.0, 0.62);
            vec2 h = vec2(0.98, 0.31); float out_ = sdRoundBox(q.xy, h, 0.07), a = abs(q.x) / h.x > abs(q.y) / h.y ? q.y * sign(q.x) + 3.0 * sign(q.x) : q.x * sign(q.y) * 1.0 + 8.0 * sign(q.y);
            // Folds hang from the edge: narrow ones that stand out, wide ones between, and they open to the hem.
            float ph = a * 11.0 + 3.2 * noise(vec2(a * 1.1, 1.0)) + 1.5 * sin(a * 2.3 + 1.0), w1 = 0.5 + 0.5 * sin(ph), w2 = 0.5 + 0.5 * sin(ph * 2.3 + 2.0 * noise(vec2(a * 2.0, 7.0)) + 1.0 * q.z);
            float fold = pow(w1, 1.5) * 1.5 + 0.55 * pow(w2, 1.5) * smoothstep(0.05, 0.4, down) - 0.55;
            float corner = smoothstep(0.20, 0.0, length(max(h - abs(q.xy), 0.0))); float d = out_ - 0.015 - 0.16 * down * corner * corner - down * (0.085 + 0.125 * fold) - 0.014 * (0.5 - abs(noise(vec3(a * 5.0 + q.z * 2.0, q.z * 3.0, 2.0)))) * smoothstep(0.0, 0.1, down);
            // The speaker under it: a drum in the middle, with a hollow face that looks up and to the seat.
            vec2 c = (q.xy - vec2(0.02, -0.01)) * vec2(1.0, 1.05); float r = length(c); float ring = smoothstep(0.40, 0.215, r + 0.012 * noise(vec3(c / max(r, 0.01) * 1.6, 2.0))); float hump = ring * (0.125 + 0.13 * c.y) - 0.060 * smoothstep(0.205, 0.04, r) + 0.010 * exp(-(r - 0.212) * (r - 0.212) * 2200.0);
            float spoke = abs(noise(vec3(c / max(r, 0.01) * 2.1, 4.0 + r * 1.2))); hump += 0.045 * (0.35 - spoke) * smoothstep(0.23, 0.34, r) * smoothstep(0.75, 0.30, r);
            hump += speak * 0.016 * cos(r * 62.0 - time * 40.0) * exp(-r * 5.0);
            hump += 0.022 * (0.4 - abs(noise(q.xy * vec2(3.4, 4.4) + 2.0))) + 0.010 * (0.4 - abs(noise(q.xy * 9.0 + noise(q.xy * 5.0))));
            vec2 ir = abs(q.xy - vec2(-0.48, 0.0)); hump += 0.004 * exp(-ir.x * ir.x * 9000.0) + 0.004 * exp(-ir.y * ir.y * 9000.0) + 0.004 * exp(-(q.x - 0.5) * (q.x - 0.5) * 9000.0);
            float top_ = q.z - hump, s = smax(d, top_, 0.05); s = max(s, -(q.z + 0.62 + 0.05 * noise(vec2(a * 1.1, 5.0)) + 0.012 * fold));
            return s * 0.60;
        }
        vec2 tableD(vec3 p) {
            p.y += 0.9;
            float b = sdBox(p - vec3(0.0, 0.0, 0.65), vec3(1.2, 0.55, 0.52)); if (b > 0.25) return vec2(b, 1.0);
            vec2 m = vec2(clothD(p), 1.0);
            m = near2(m, vec2(sdCylinder(p - vec3(0.0, 0.0, 0.42), 0.085, 0.42) - 0.01, 2.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 0.0, 0.03), vec3(0.40, 0.22, 0.015), 0.03), 2.0));
            return m;
        }
        // A person from behind, in a gown, at a basin. Looks to +y. 4 gown, 5 skin, 8 dark.
        vec2 person(vec3 q, float seed, float bend, float basin_) {
            float bb = sdBox(q - vec3(0.0, 0.12 + 0.30 * bend, 0.90), vec3(0.36, 0.36 + 0.35 * bend, 0.92)); if (bb > 0.22) return vec2(bb, 4.0);
            float bow = min(bend, 0.6); { float u = smoothstep(0.85, 1.20, q.z + 0.5 * q.y * bend); vec2 h = q.yz - vec2(0.0, 0.95); h = turn(h, bend * u); q.yz = h + vec2(0.0, 0.95); } q.x -= 0.012 * sin(seed * 5.0) * smoothstep(0.2, 1.0, q.z);
            float z = q.z; float an = atan(q.x, -q.y);
            float rx = mix(0.255, 0.178, smoothstep(0.25, 1.02, z)); rx = mix(rx, 0.212, smoothstep(1.02, 1.36, z)); rx = mix(rx, 0.11, smoothstep(1.40, 1.52, z));
            float ry = mix(0.20, 0.135, smoothstep(0.25, 1.02, z)); ry = mix(ry, 0.135, smoothstep(1.02, 1.36, z)); ry = mix(ry, 0.07, smoothstep(1.38, 1.52, z));
            float fold = sin(an * 8.0 + seed * 3.0 + 2.2 * noise(vec2(z * 1.6, seed))) * 0.020 * smoothstep(1.05, 0.35, z) + 0.010 * (0.5 - abs(noise(vec3(q.x * 6.0, z * 5.0 + q.x * 5.0, seed)))) + 0.012 * exp(-(z - 1.04) * (z - 1.04) * 600.0) * -1.0 + 0.012 * noise(vec3(q.xz * vec2(16.0, 7.0), seed)) * smoothstep(0.98, 1.1, z);
            float d = (length(q.xy / vec2(rx, ry)) - 1.0) * min(rx, ry) - fold; d = max(d, max(0.24 + 0.015 * sin(an * 4.0) - z, z - 1.52)) ;
            d = smin(d, sdEllipsoid(q - vec3(0.0, 0.0, 1.385), vec3(0.215, 0.105, 0.085)), 0.06);
            for (int i = 0; i < 2; i++) {
                float s = i == 0 ? -1.0 : 1.0, wash = basin_ * water * 0.018 * sin(time * 7.0 + s + seed); vec3 sh = vec3(0.195 * s, 0.0, 1.385), el = vec3(0.285 * s, 0.10 + 0.03 * sin(seed + s) + 0.5 * wash, 1.085), ha = vec3(0.10 * s + wash * s, 0.36 + wash, 1.10);
                float w = 0.008 * sin(q.z * 70.0 + q.x * 30.0 + seed) ; d = smin(d, seg3(q, sh, el, 0.066, 0.062) + w * 0.6, 0.045); d = smin(d, seg3(q, el, ha, 0.060, 0.048) + w, 0.03);
            }
            vec2 m = vec2(d * 0.62, 4.0);
            // The ties of the gown: at the neck and at the waist.
            for (int i = 0; i < 2; i++) { vec3 b = q - vec3(0.012, i == 0 ? -0.088 : -0.148, i == 0 ? 1.475 : 1.045); float t = min(sdCapsule(b, vec3(0.0), vec3(0.045, -0.015, 0.02), 0.008), sdCapsule(b, vec3(0.0), vec3(-0.045, -0.015, 0.015), 0.008)); t = min(t, sdCapsule(b, vec3(0.0), vec3(0.022, -0.02, -0.11), 0.007)); t = min(t, sdCapsule(b, vec3(0.0), vec3(-0.028, -0.02, -0.09), 0.007)); m = near2(m, vec2(t * 0.8, 4.5)); }
            vec3 hd = q - vec3(0.0, 0.035, 1.655); hd.yz = turn(hd.yz, bow * 0.45);
            float skull = sdEllipsoid(hd, vec3(0.076, 0.096, 0.112)), neck = seg3(q, vec3(0.0, 0.0, 1.46), vec3(0.0, 0.025, 1.60), 0.058, 0.054);
            float ear = sdEllipsoid(vec3(abs(hd.x) - 0.078, hd.y - 0.005, hd.z + 0.018), vec3(0.012, 0.02, 0.032));
            m = near2(m, vec2(smin(smin(skull, neck, 0.03), ear, 0.01) * 0.85, 5.0));
            float cap = sdEllipsoid(hd - vec3(0.0, -0.004, 0.016), vec3(0.086, 0.106, 0.112)) - 0.004 * noise(vec3(hd.xy * 22.0, hd.z * 22.0 + seed)); cap = smax(cap, -(hd.z + 0.018 - 0.35 * hd.y), 0.008); m = near2(m, vec2(cap * 0.8, 4.2));
            float tie = max(abs(hd.z + 0.030 + 0.02 * hd.y) - 0.006, skull - 0.004); m = near2(m, vec2(max(tie, hd.y - 0.06) * 0.8, 4.3));
            float mask = sdEllipsoid(hd - vec3(0.0, 0.030, -0.045), vec3(0.070, 0.082, 0.070)); mask = smax(mask, hd.z + 0.004, 0.006); m = near2(m, vec2(mask * 0.8, 4.4));
            float legs = min(seg3(q, vec3(0.085, 0.0, 0.10), vec3(0.085, 0.0, 0.6), 0.058, 0.075), seg3(q, vec3(-0.085, 0.0, 0.10), vec3(-0.085, 0.0, 0.6), 0.058, 0.075)); m = near2(m, vec2(legs, 4.8));
            float shoe = min(sdEllipsoid(q - vec3(0.09, 0.04, 0.045), vec3(0.05, 0.13, 0.055)), sdEllipsoid(q - vec3(-0.09, 0.04, 0.045), vec3(0.05, 0.13, 0.055))); m = near2(m, vec2(max(shoe, -q.z) * 0.8, 8.0));
            return m;
        }
        vec3 face(vec3 p, vec3 w) { p.xy -= w.xy; float c = cos(w.z), s = sin(w.z); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
        vec2 basin(vec3 p, vec2 at) {
            vec3 q = p - vec3(at, 0.0); float bb = sdBox(q - vec3(0.0, 0.0, 0.75), vec3(0.36, 0.32, 0.76)); if (bb > 0.15) return vec2(bb, 2.0);
            float bowl = sdRoundBox(q - vec3(0.0, 0.0, 0.90), vec3(0.31, 0.22, 0.10), 0.07); bowl = smax(bowl, -sdRoundBox(q - vec3(0.0, 0.0, 1.00), vec3(0.26, 0.17, 0.13), 0.06), 0.02);
            vec2 m = vec2(min(bowl, sdCylinder(q - vec3(0.0, 0.05, 0.42), 0.07, 0.42)), 2.0);
            vec3 t = q - vec3(0.0, 0.20, 1.22); float tap = min(sdCapsule(t, vec3(0.0, 0.05, -0.25), vec3(0.0, 0.05, 0.10), 0.013), sdCapsule(t, vec3(0.0, 0.05, 0.10), vec3(0.0, -0.13, 0.16), 0.013)); tap = min(tap, sdCapsule(t, vec3(0.0, -0.13, 0.16), vec3(0.0, -0.16, 0.08), 0.013)); m = near2(m, vec2(tap, 6.0)); if (water > 0.01) m = near2(m, vec2(sdCapsule(t, vec3(0.0, -0.16, 0.07), vec3(0.0, -0.16, -0.28), 0.0065 + 0.0015 * sin(t.z * 60.0 + time * 30.0)), 9.0));
            return m;
        }
        // A rubber glove that hangs by its cuff.
        float glove(vec3 q, float seed) {
            q /= 1.2; q.x *= seed > 0.5 ? -1.0 : 1.0; q.xy = turn(q.xy, 0.35 * sin(seed * 40.0)); q.x += 0.006 * sin(q.z * 13.0 + seed * 30.0);
            float d = sdEllipsoid(q - vec3(0.0, 0.0, -0.17), vec3(0.046, 0.015, 0.060)); d = smin(d, sdRoundBox(q - vec3(0.0, 0.0, -0.060), vec3(0.037, 0.009, 0.060), 0.010), 0.03); d = min(d, length(vec2(sdRoundBox(q.xy, vec2(0.040, 0.010), 0.008), q.z + 0.004)) - 0.004);
            for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; vec3 k0 = vec3(f * 0.0215, 0.0, -0.205), k1 = vec3(f * 0.028 + 0.005 * sin(seed * 9.0 + f), 0.012 * sin(f * 2.0 + seed * 5.0), -0.292 + 0.013 * abs(f + 0.4)); d = smin(d, sdCapsule(q, k0, k1, 0.0098), 0.007); }
            d = smin(d, sdCapsule(q, vec3(0.036, 0.0, -0.14), vec3(0.072, 0.010, -0.218), 0.0115), 0.012); return d * 1.2 * 0.8;
        }
        // A small comb on a hook: sixteen slots.
        float combD(vec3 q) { float bar = sdRoundBox(q - vec3(0.0, 0.0, -0.05), vec3(0.145, 0.010, 0.028), 0.004); float k = clamp(floor(q.x / 0.0165 + 0.5), -8.0, 8.0); float x = q.x - k * 0.0165; float tooth = max(max(abs(x) - 0.0035, abs(q.y) - 0.008), abs(q.z + 0.125) - 0.055); float ring = length(vec2(length(q.xz + vec2(0.0, 0.005)) - 0.016, q.y)) - 0.004; return min(min(bar, tooth), ring); }
        const vec3 RACK = vec3(1.88, -2.75, 0.0);
        vec2 rack(vec3 p) {
            vec3 q = p - RACK; q.xy = turn(q.xy, -0.30); float bb = sdBox(q - vec3(0.0, 0.0, 0.78), vec3(0.96, 0.28, 0.80)); if (bb > 0.12) return vec2(bb, 3.0);
            vec2 m = vec2(min(sdCapsule(q, vec3(-0.90, 0.0, 1.50), vec3(0.90, 0.0, 1.50), 0.013), min(sdCapsule(vec3(abs(q.x), q.yz), vec3(0.90, 0.0, 0.06), vec3(0.90, 0.0, 1.50), 0.013), sdCapsule(vec3(abs(q.x), q.yz), vec3(0.90, -0.22, 0.06), vec3(0.90, 0.22, 0.06), 0.016))), 3.0);
            m = near2(m, vec2(sdRoundBox(q - vec3(0.0, 0.0, 0.50), vec3(0.88, 0.20, 0.008), 0.006), 2.0));
            vec3 g = q - vec3(-0.66, 0.0, 1.475); m = near2(m, vec2(combD(g / 1.25) * 1.25 * 0.8, 3.5));
            // Each place is near one glove only.
            float f = clamp(floor((q.x + 0.32) / 0.185 + 0.5), 0.0, 3.0); g = q - vec3(-0.32 + 0.185 * f, 0.0, 1.49); float a = 0.05 * sin(f * 2.3) + 0.01 * sin(time * 0.9 + f); g.xz = turn(g.xz, a);
            m = near2(m, vec2(min(glove(g - vec3(0.0, 0.0, -0.03), fract(f * 0.5)), sdRoundBox(g - vec3(0.0, 0.0, -0.01), vec3(0.008, 0.014, 0.035), 0.004)), 7.0));
            // A drop at the end of a finger.
            float u = fract(drip * 0.45 + 0.31 * f), hang = smoothstep(0.0, 0.75, u), fall = max(u - 0.75, 0.0) * 2.2; m = near2(m, vec2(sdEllipsoid(g - vec3(0.012 * sin(f * 5.0) + 0.02, 0.006, -0.392 - 0.008 * hang - 4.9 * fall * fall), vec3(0.0035 + 0.003 * hang, 0.0035 + 0.003 * hang, 0.004 + 0.006 * hang + 0.012 * fall)), 9.0));
            return m;
        }
        // The cable from the trays to the speaker.
        float cable(vec3 p) {
            p.y += 0.9; 
            float bb = sdBox(p - vec3(-1.35, -0.12, 0.45), vec3(0.75, 0.35, 0.55)); if (bb > 0.1) return bb; float d = 9.0; vec3 a = vec3(-1.98, 0.05, 0.93);
            for (int i = 1; i <= 9; i++) { float u = float(i) / 9.0; vec3 b = vec3(mix(-1.98, -0.86, u), 0.05 - 0.36 * sin(3.1416 * u), 0.93 - 0.78 * pow(sin(3.1416 * min(u * 1.02, 1.0)), 0.75) - 0.02 * u); d = min(d, sdCapsule(p, a, b, 0.019)); a = b; } return d;
        }
        // The long table with trays, lids on: from the front at the left to a door, and on.
        vec2 street(vec3 p) {
            vec3 q = p - vec3(-2.25, 0.0, 0.0); q.x -= 0.05 * q.y; float bb = sdBox(q - vec3(0.0, -0.9, 0.5), vec3(0.36, 4.7, 0.55)); if (bb > 0.12) return vec2(bb, 3.0);
            vec2 m = vec2(sdRoundBox(q - vec3(0.0, -0.9, 0.86), vec3(0.33, 4.6, 0.015), 0.01), 3.0);
            float k = floor(q.y / 0.46 + 0.5); vec3 t = vec3(q.x, q.y - k * 0.46, q.z - 0.90); float tr = sdRoundBox(t, vec3(0.27, 0.19, 0.028), 0.018), lid = ${(o.lids ?? 1) > 0.5 ? '' : '9.0 + '}sdRoundBox(t - vec3(0.0, 0.0, 0.034), vec3(0.275, 0.195, 0.012), 0.010); m = near2(m, vec2(tr, 2.0)); m = near2(m, vec2(lid, 2.2)); m = near2(m, vec2(sdCapsule(t, vec3(-0.05, 0.0, 0.075), vec3(0.05, 0.0, 0.075), 0.010), 8.5));
            float l = floor(q.y / 1.84 + 0.5); vec3 g = vec3(abs(q.x) - 0.29, q.y - l * 1.84, q.z - 0.43); m = near2(m, vec2(sdCylinder(g, 0.018, 0.43), 3.0)); m = near2(m, vec2(sdCapsule(vec3(g.x, q.y, q.z), vec3(0.0, -5.3, 0.22), vec3(0.0, 3.5, 0.22), 0.011), 3.0));
            return m;
        }
        vec2 lampD(vec3 p) {
            vec3 q = p - vec3(0.22, 0.25, 2.66); float bb = sdBox(q - vec3(0.0, 0.0, 0.5), vec3(0.75, 0.75, 1.9)); if (bb > 0.15) return vec2(bb, 2.0);
            float r = length(q.xy); float shell_ = abs(length(vec3(q.xy, (q.z + 0.45) * 1.25)) - 0.745) - 0.012; shell_ = max(shell_, max(-q.z - 0.02, r - 0.56)); vec2 m = vec2(shell_ * 0.7, 2.0);
            m = near2(m, vec2(length(vec2(r - 0.56, q.z + 0.02)) - 0.018, 3.0)); m = near2(m, vec2(max(abs(q.z - 0.02) - 0.006, r - 0.54), 3.4)); m = near2(m, vec2(sdCylinder(q - vec3(0.0, 0.0, 1.1), 0.022, 0.9), 3.0)); m = near2(m, vec2(sdCylinder(q - vec3(0.0, 0.0, 0.26), 0.09, 0.07) - 0.02, 2.0));
            return m;
        }
        ${o.gallery ? `// Your seat: the rail, and opera glasses on a chain, of brass and ivory. Nobody holds them.
        const vec3 HOOK = vec3(0.10, -5.078, 2.930); const float BIG = 2.1;
        vec3 onGlasses(vec3 p) { vec3 g = p - HOOK; g.xz = turn(g.xz, swing); g.z += 0.213; g.xy = turn(g.xy, 0.35 + 0.9 * swing); g.yz = turn(g.yz, -0.30); return g / BIG; }
        vec2 seats(vec3 p) {
            if (p.y > -4.5) return vec2(max(-4.4 - p.y, 0.0) + (p.y + 4.5) + 0.1, 3.0);
            float r = length(p.xy); vec2 m = vec2(length(vec2(r - 5.02, p.z - 2.98)) - 0.028, 6.0); m = near2(m, vec2(max(abs(r - 4.98) - 0.02, abs(p.z - 2.5) - 0.30), 8.0));
            { vec3 k = p - vec3(0.10, -5.02, 2.98); m = near2(m, vec2(length(vec2(length(k.yz) - 0.036, k.x)) - 0.009, 6.0)); m = near2(m, vec2(sdCapsule(k, vec3(0.0, -0.026, -0.027), vec3(0.0, -0.058, -0.054), 0.007), 6.0)); }
            vec3 g = p - HOOK; g.xz = turn(g.xz, swing); if (length(g + vec3(0.0, 0.0, 0.2)) > 0.5) return vec2(min(m.x, length(g + vec3(0.0, 0.0, 0.2)) - 0.45), m.y);
            // The chain: small links, each turned to the one before it.
            float k = clamp(floor(g.z / -0.022), 0.0, 3.0); vec3 l = vec3(g.x, g.y, g.z + 0.022 * (k + 0.5)); if (mod(k, 2.0) < 0.5) l.xy = l.yx; float link = length(vec2(length(vec2(l.x, max(abs(l.z) - 0.009, 0.0))) - 0.0085, l.y)) - 0.0034; m = near2(m, vec2(link, 6.0));
            vec3 q = onGlasses(p); vec3 b = vec3(abs(q.x) - 0.036, q.yz); float z = b.z, rr = length(b.xy), prof = 0.0195 + 0.0105 * smoothstep(-0.005, -0.060, z) + 0.003 * smoothstep(0.052, 0.060, z);
            float barrel = max(rr - prof, abs(z) - 0.066) - 0.0015; barrel = max(barrel, -max(rr - prof + 0.004, 0.058 - abs(z))); m = near2(m, vec2(barrel * BIG * 0.9, abs(z) > 0.048 || abs(z + 0.012) < 0.003 ? 6.0 : 9.3));
            float bridge = sdCapsule(q, vec3(-0.036, 0.0, 0.034), vec3(0.036, 0.0, 0.034), 0.005); bridge = min(bridge, sdCapsule(q, vec3(-0.036, 0.0, -0.030), vec3(0.036, 0.0, -0.030), 0.005)); bridge = min(bridge, sdCylinder(q, 0.006, 0.048)); bridge = min(bridge, max(length(q.xy) - 0.0115 - 0.0008 * sin(atan(q.y, q.x) * 24.0), abs(q.z - 0.004) - 0.006)); m = near2(m, vec2(bridge * BIG * 0.9, 6.0));
            float ring = length(vec2(length(q.xz - vec2(0.0, 0.062)) - 0.010, q.y)) - 0.0026; m = near2(m, vec2(ring * BIG * 0.9, 6.0));
            float lens_ = max(rr - prof + 0.003, abs(abs(z) - 0.060) - 0.0012); return near2(m, vec2(lens_ * BIG * 0.9, 9.6));
        }` : ''}
        vec2 map(vec3 p) {
            vec2 m = tableD(p); m = near2(m, street(p)); m = near2(m, lampD(p)); m = near2(m, vec2(cable(p), 8.2));
            ${o.rack ? 'm = near2(m, rack(p));' : ''}
            ${o.gallery ? 'm = near2(m, seats(p));' : ''}
            for (int i = 0; i < WHO; i++) {
                vec3 w = vec3(whoAt[i * 4], whoAt[i * 4 + 1], whoAt[i * 4 + 2]); float far = length(p.xy - w.xy) - 1.15; if (far > m.x) continue; if (far > 0.3) { m.x = far; continue; }
                vec3 a = face(p, w); m = near2(m, person(a, 1.0 + 1.3 * float(i), whoAt[i * 4 + 3], ${basins ? '1.0' : '0.0'})); ${basins ? 'm = near2(m, basin(a, vec2(0.0, 0.42)));' : ''}
            }
            return m;
        }
        vec3 thing(Hit hit, Ray ray, float full) {
            vec3 p = hit.p, n = hit.n, v = -ray.direction; float id = hit.id, sh = 0.0, nd = dot(n, toSun); vec3 s0 = sunAt(p);
            if (nd > 0.0 && s0.g > 0.01) sh = full > 0.5 ? shadow(p + n * 0.006, toSun, 3.0, 0.02, 18) : 1.0;
            vec3 L = SUNC * s0 * sh; float open_ = full > 0.5 ? occlusion(p, n, 0.35) : 0.8; vec3 A = ambient(p, n); vec3 c; Surface s = surface(vec3(0.5), 0.5);
            if (id < 1.5) { float w = noise(p * 60.0) * 0.5 + noise(p * 130.0) * 0.5; s = surface(vec3(0.052, 0.128, 0.086) * (1.0 + 0.16 * w) * (1.0 + 0.12 * fbm(p * 3.0, 3)), 0.95); float hem = 0.94 - 0.585 - p.z; s.color *= 1.0 - 0.35 * smoothstep(0.006, 0.0, abs(hem + 0.045)); vec3 cr = vec3(noise(p * vec3(17.0, 17.0, 5.0)), noise(p * vec3(17.0, 17.0, 5.0) + 7.0), noise(p * vec3(9.0, 9.0, 9.0) + 3.0)); n = normalize(n + 0.085 * cr + 0.035 * vec3(noise(p * 90.0), noise(p * 90.0 + 4.0), noise(p * 90.0 + 8.0))); nd = dot(n, toSun); }
            else if (id < 2.1) s = surface(vec3(0.80, 0.815, 0.80), 0.14);
            else if (id < 2.5) { vec3 q = p - vec3(-2.25, 0.0, 0.0); q.x -= 0.05 * q.y; float k = floor(q.y / 0.46 + 0.5); vec2 e = abs(vec2(q.x, q.y - k * 0.46)) - vec2(0.265, 0.185); s = surface(mix(vec3(0.80, 0.815, 0.80), vec3(0.012, 0.02, 0.06), smoothstep(-0.008, 0.0, max(e.x, e.y))), 0.12); }
            else if (id < 3.45 && id > 3.35) { s = surface(vec3(0.75), 0.3); s.glow = vec3(1.0, 0.86, 0.60) * 6.0 * lampOn; }
            else if (id < 3.9) s = surface(vec3(0.60, 0.61, 0.61), 0.24, 1.0);
            else if (id < 4.9) { vec3 k = vec3(0.76, 0.765, 0.73); s = surface(k * (0.95 + 0.07 * noise(p * 12.0)), 0.95); n = normalize(n + 0.11 * vec3(noise(p * vec3(19.0, 19.0, 6.0)), noise(p * vec3(19.0, 19.0, 6.0) + 5.0), noise(p * 11.0 + 9.0)) + 0.05 * vec3(noise(p * 46.0), noise(p * 46.0 + 4.0), noise(p * 46.0 + 8.0))); nd = dot(n, toSun); if (id > 4.7) s.color = vec3(0.70, 0.70, 0.66); }
            else if (id < 5.5) s = surface(vec3(0.50, 0.31, 0.23), 0.6);
            else if (id < 6.5) s = surface(vec3(0.80, 0.56, 0.24), 0.2, 1.0);
            else if (id < 7.5) s = surface(vec3(0.46, 0.385, 0.270) * (0.94 + 0.12 * noise(p * 22.0)), 0.16);
            else if (id < 8.1) s = surface(vec3(0.02), 0.4); else if (id < 8.4) s = surface(vec3(0.055, 0.10, 0.07) * (0.8 + 0.4 * sin(p.x * 260.0) * sin(p.z * 260.0)), 0.8); else if (id < 8.9) s = surface(vec3(0.02), 0.3); else { s = surface(vec3(0.75), 0.03); }
            // The lamp over the table.
            if (lampOn > 0.01) { vec3 lv = vec3(0.22, -0.45, 2.60) - p; float l2 = dot(lv, lv); A += vec3(1.0, 0.86, 0.62) * lampOn * 5.2 * max(dot(n, normalize(lv)) * 0.8 + 0.2, 0.0) / (0.6 + l2) * smoothstep(1.3, 0.2, length(lv.xy) / max(lv.z, 0.2)); }
            // White cloth takes and gives light.
            float wrap_ = id > 3.9 && id < 5.0 ? 0.25 : 0.0; float di = max((nd + wrap_) / (1.0 + wrap_), 0.0);
            c = s.color * (1.0 - s.metal) * (L * di + A * open_ * mix(0.75, 1.0, open_));
            c += shade(surface(s.metal > 0.5 ? s.color : vec3(0.0), max(s.rough, 0.12), s.metal), Hit(true, hit.t, p, n, 0.0), ray, toSun, L) * (s.rough > 0.9 ? 0.0 : 0.6);
            float fr = fresnel(max(dot(n, v), 0.0), 0.05); vec3 r = reflect(-v, n); if (s.metal > 0.5) c += mix(plain(p, r), vec3(0.50, 0.53, 0.52) * (0.6 + 0.5 * r.z), smoothstep(0.1, 0.3, s.rough) * 0.75) * s.color * mix(0.35, 1.0, open_); else if (s.rough < 0.5) c += plain(p, normalize(r + s.rough * 0.16 * (vec3(random(1), random(2), random(3)) - 0.5))) * (s.metal > 0.5 ? s.color : vec3(fr)) * mix(0.35, 1.0, open_);
            c += s.glow;
            if (id > 8.95) c = vec3(0.75) + shade(surface(vec3(0.0), 0.08), hit, ray, toSun, SUNC);
            if (id > 6.6 && id < 7.4) c += vec3(0.60, 0.44, 0.24) * SUNC * mix(vec3(0.30), vec3(1.0), s0.g) * 0.060 * (0.5 + 0.5 * thin(p, n, 0.05));
            if (id < 1.5) c += s.color * vec3(0.9, 1.2, 0.6) * SUNC * s0 * 0.16 * max(0.25 - nd, 0.0) * open_;
            return c;
        }
        vec3 floorAt(vec3 p, Ray ray, float t) {
            vec3 n = vec3(0.0, 0.0, 1.0), v = -ray.direction; float foot = footprint(t);
            // Small six-sided tiles.
            vec2 q = p.xy / 0.055; vec2 hx = vec2(1.0, 1.7320508); vec2 a = mod(q, hx) - hx * 0.5, b = mod(q - hx * 0.5, hx) - hx * 0.5, g = dot(a, a) < dot(b, b) ? a : b, id = q - g; vec2 ga = abs(g); float e = 0.5 - max(dot(ga, vec2(0.5, 0.8660254)), ga.x);
            float fine = 1.0 - smoothstep(0.004, 0.02, foot * 1.0), gr = (1.0 - smoothstep(0.02, 0.06 + foot * 8.0, e)) * mix(0.35, 1.0, fine); vec3 h = hash3(vec3(floor(id * 2.0 + 0.5), 1.0));
            vec3 k = vec3(0.50, 0.52, 0.50) * (0.88 + 0.2 * h.x); k = mix(k, vec3(0.20, 0.20, 0.19), gr * 0.8); k *= 0.88 + 0.2 * fbm(p.xy * 0.8, 3);
            float wet = smoothstep(-0.10, 0.12, fbm(p.xy * vec2(0.8, 0.62) + 2.0, 4) + 0.16);
            k *= mix(1.0, 0.62, wet);
            vec3 s9 = sunAt(p); float sh = s9.g > 0.01 ? shadow(p + n * 0.01, toSun, 3.4, 0.03, 20) : 0.0; float open_ = occlusion(p + n * 0.01, n, 0.6); float under = lampOn * 1.1 * smoothstep(1.9, 0.5, length(p.xy - vec2(0.22, -0.5))) * smoothstep(0.35, 0.9, open_);
            vec3 c = k * (SUNC * s9 * sh * toSun.z + ambient(p, n) * mix(0.35, 1.0, open_) * 0.82 + vec3(1.0, 0.86, 0.62) * under * 0.4);
            vec3 m = normalize(n + (1.0 - wet * 0.85) * 0.05 * vec3(h.y - 0.5, h.z - 0.5, 0.0) + 0.010 * vec3(noise(p.xy * 7.0), noise(p.xy * 7.0 + 5.0), 0.0) * (1.0 - 0.6 * wet)); float ro = mix(0.06, 0.006, wet);
            vec3 r = reflect(ray.direction, m); r = normalize(r + ro * 2.0 * (vec3(random(5), random(6), random(7)) - 0.5)); r.z = abs(r.z) + 1e-4;
            float fr = fresnel(max(dot(m, v), 0.0), mix(0.05, 0.20, wet)) * mix(1.0 - 0.6 * gr, 1.0, wet);
            float tr = roomT(Ray(p, r)); Hit h2 = march(Ray(p + n * 0.01, r), tr, 42); vec3 rc = h2.found ? thing(h2, Ray(p, r), 0.0) : shell(p, r, tr, 0.03);
            return c * (1.0 - fr) + rc * fr * mix(0.8, 1.15, wet);
        }
        vec3 light(Ray ray) {
            vec3 pass_ = vec3(0.0); float left = 1.0;
            ${o.above ? `// Through the crown of the tree and the glass.
            for (int i = 3; i >= 0; i--) {
                float f = float(i), z = HIGH + 0.9 + 1.0 * f, k = (z - ray.origin.z) / ray.direction.z; if (k < 0.0 || left < 0.02) continue; vec2 w = ray.origin.xy + ray.direction.xy * k;
                float hole = smoothstep(1.1, 2.7, length(w - vec2(0.0, -1.2)) + 0.5 * noise(w * 0.8)); float l = leaves(w / (0.56 - 0.04 * f) + 1.7 + f * 5.0, 3.0 + f, 0.80 * hole * smoothstep(-0.5, 0.2, noise(w * 0.4 + f * 3.0) + 0.2), 0.04), own = leafId;
                vec3 g = mix(vec3(0.018, 0.055, 0.018), mix(vec3(0.060, 0.190, 0.040), vec3(0.17, 0.33, 0.085), fract(own * 7.0)), smoothstep(0.1, 0.9, own) * smoothstep(-0.5, 0.4, noise(w * 1.3 + f))) * (0.85 + 0.22 * f);
                pass_ += left * g * (1.0 - l); left *= l;
            }
            { float k = (HIGH - ray.origin.z) / ray.direction.z; vec3 q = ray.origin + ray.direction * k; if (length(q.xy) > R + 0.15) return pass_ + left * mix(vec3(0.10, 0.12, 0.06), vec3(0.30, 0.34, 0.20), smoothstep(-0.3, 0.4, fbm(q.xy * 1.2, 4)));
              float ir = length(q.xy) > R - 0.08 ? -1.0 : iron(q.xy), w = smoothstep(-0.004, 0.004, ir); pass_ += left * (1.0 - w) * vec3(0.20, 0.215, 0.205); left *= w; pass_ += left * 0.05 * vec3(0.7, 0.85, 1.0); left *= 0.95; ray.origin = q + ray.direction * 0.002; }` : ''}
            float t = roomT(ray); Hit hit = march(ray, t, 130); vec3 c;
            ${o.gallery ? `// From the dark seats, through the glass.
            { float a = dot(ray.direction.xy, ray.direction.xy), b = dot(ray.origin.xy, ray.direction.xy), k = dot(ray.origin.xy, ray.origin.xy) - R * R, q0 = b * b - a * k, t1 = (-b - sqrt(max(q0, 0.0))) / a;
              if (!(hit.found && hit.t < t1)) { vec3 q = ray.origin + ray.direction * t1; float an = atan(q.x, -q.y), u = fract(an / 6.28318 * 36.0) - 0.5, bar = abs(u) / 36.0 * 6.28318 * R - 0.022; if (q0 < 0.0 || q.z < G0 + 0.03 || q.z > G1 - 0.03 || bar < 0.0) return vec3(0.012, 0.0125, 0.012) * (1.0 + 2.0 * smoothstep(0.02, 0.0, abs(bar))); left *= 0.93; pass_ += 0.004; } else { vec3 p = hit.p, n = hit.n; float rim = pow(1.0 - max(dot(n, -ray.direction), 0.0), 2.0) * smoothstep(-0.5, 0.6, n.y) * 0.8 + 0.16 * max(n.y, 0.0) + 0.05 * max(n.z, 0.0);
                // What is in the dark has the light of the theater on the side that looks to it.
                vec3 r = reflect(ray.direction, n), v = -ray.direction; float pane = smoothstep(0.35, 0.6, r.y) * smoothstep(-0.75, -0.3, r.z) * smoothstep(0.35, -0.1, r.z) * smoothstep(0.02, 0.06, abs(fract(r.x * 2.2) - 0.5)); vec3 e = vec3(0.95, 1.0, 0.94) * pane * (0.15 + 0.95 * sunny) * (0.7 + 0.6 * smoothstep(-0.2, 0.5, r.x)) + vec3(0.012);
                float lit = max(dot(n, normalize(vec3(0.35, 0.9, -0.35))), 0.0), side = max(dot(n, normalize(vec3(-0.75, -0.25, 0.6))), 0.0); vec3 L = vec3(1.0, 0.95, 0.85) * (lit * 0.9 + 0.10 * side) * (0.12 + 0.88 * sunny), k;
                if (hit.id > 9.5) return e * 0.9 + vec3(0.02, 0.05, 0.05);
                if (hit.id > 9.1) { vec3 q = onGlasses(p); k = mix(vec3(0.84, 0.77, 0.62), vec3(0.64, 0.52, 0.34), smoothstep(0.0, 0.5, fbm(q * vec3(60.0, 60.0, 18.0), 3))); return k * (L + 0.030) + e * fresnel(max(dot(n, v), 0.0), 0.05) + vec3(1.0) * pow(max(dot(n, normalize(v + vec3(-0.5, 0.5, 0.6))), 0.0), 40.0) * 0.15 * (0.2 + 0.8 * sunny); }
                if (hit.id > 7.9) return vec3(0.014) * (L + 0.02);
                return vec3(0.72, 0.48, 0.18) * (e * 1.3 + L * 0.25); } }` : ''}
            vec3 p = ray.origin + ray.direction * t;
            if (hit.found) { c = thing(hit, ray, 1.0); t = hit.t; } else if (p.z < 0.01) c = floorAt(p, ray, t); else c = shell(ray.origin, ray.direction, t, 0.0);
            // Air: the beams of the sun, and steam over the basins.
            vec3 sum = vec3(0.0); float lost = 1.0, dt = t / 4.0;
            for (int i = 0; i < 4; i++) { vec3 q = ray.origin + ray.direction * (float(i) + random(20)) * dt; float k = 0.0042 * dt; sum += lost * k * (SUNC * 0.34 * sunAt(q) * (0.55 + 0.9 * smoothstep(-0.3, 0.4, noise(q * 0.9 + vec3(0.0, 0.0, time * 0.05)))) + vec3(0.06, 0.07, 0.07)); lost *= exp(-k); }
            float y0 = (1.9 - ray.origin.y) / ray.direction.y, y1 = min((4.35 - ray.origin.y) / ray.direction.y, t);
            if (steam > 0.01 && ray.direction.y > 0.1 && y1 > y0) {
                float d2 = (y1 - y0) / 6.0;
                for (int i = 0; i < 6; i++) {
                    vec3 q = ray.origin + ray.direction * (y0 + (float(i) + random(21)) * d2); float st = 0.0;
                    for (int k = 0; k < WHO; k++) { vec3 w = vec3(whoAt[k * 4], whoAt[k * 4 + 1], whoAt[k * 4 + 2]); vec2 e = q.xy - w.xy - 0.45 * vec2(sin(w.z), cos(w.z)); float z = q.z - 0.95; e.x -= 0.12 * z + 0.06 * noise(vec2(z * 2.0 - time * 0.5, float(k))); st += exp(-dot(e, e) / (0.045 + 0.09 * max(z, 0.0))) * smoothstep(-0.05, 0.1, z) * exp(-max(z - 0.25, 0.0) * 1.5); }
                    if (st < 0.01) continue; float k = steam * 2.6 * d2 * st * max(0.0, 0.16 + 1.5 * fbm(vec3(q.xy * 3.4, q.z * 2.0 - time * 0.45), 3)); sum += lost * k * (SUNC * 0.50 * sunAt(q) + vec3(0.42, 0.46, 0.46)); lost *= exp(-k);
                }
            }
            return (c * lost + sum) * left + pass_;
        }`,
    })
}
