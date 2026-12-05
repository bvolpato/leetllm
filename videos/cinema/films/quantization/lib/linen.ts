// Green linen over a loudspeaker, near. Centimeters. x to the right, y away from the eye, z up. The middle of the mouth is at 0, 0.
import { letters, shader, type Node, type ShaderCamera } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { DIAL } from './dial'
import { FOLD, foldTexture } from './fold'
import type { Voice } from './voice'
import { N } from './voice'
import { LEAF, leafTexture, unit, type N as Num, type V3 } from './world'

export interface LinenOptions {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    voice: Voice
    /** A second voice: two cloths side by side, and this one is at the right. */
    other?: Voice
    /** How far the two heads lean in: 0 is not there. */
    lean?: Num
    /** One head only, as near as this: where it is on x and z, in centimeters, and how large. */
    near?: (t: number) => readonly [number, number, number]
    /** How much of the sun is there: a cloud makes it less. */
    sunny?: Num
    /** The number of a copy, on an enamel plate. */
    plate?: string
    /** Another number is another cloth. */
    cloth?: number
    /** The cloth gives up: 0 is alive, 1 lies flat. */
    slump?: Num
    /** A blow from below. */
    jolt?: Num
    /** A cloth that is thrown over the table: 1 is in the air. */
    billow?: Num
    /** Ends of silk that were cut. */
    silk?: boolean
    /** A coin that lies on the cloth: where, how high it is, and how far it has turned. */
    coin?: (t: number) => readonly [x: number, y: number, high: number, turn: number]
    /** A dial before the cloth: its middle, its size, and its needle. */
    dial?: { at: V3; size: number; value: Num }
    exposure?: Num; samples?: number; sun?: V3; leafAt?: [number, number]; share?: number
}
/** The cloth in GLSL: land, weave, clothLight. Needs the textures fold and crown, and the uniforms of `clothUniforms`. */
export const CLOTH = `
        const float PER = 14.0; // threads of a centimeter
${DIAL}
        float side_ = -1.0, hollow = 0.0;
        // One wave of the sound, from the middle to the edge: 10 ms.
        float heard(float r) { float x = r * 4.0; int i = int(x); if (i >= ${N - 1}) return 0.0; float f = fract(x); return side_ > 0.0 ? mix(waveB[i], waveB[i + 1], f) : mix(wave[i], wave[i + 1], f); }
        float mouthY(float x) { return 0.2 + 0.004 * x * x + 0.35 * noise(vec2(x * 0.14, 2.0)); }
        float land(vec2 p) {
            float edge = 0.0; side_ = -1.0;
            if (pair > 0.5) { side_ = p.x > 0.0 ? 1.0 : -1.0; edge = smoothstep(2.4, 0.0, abs(p.x)); p.x -= side_ * 13.5; if (side_ > 0.0) p.x = -p.x; }
            if (flip > 0.5) p.x = -p.x;
            float r = length(p), o1 = side_ > 0.0 ? openB : open;
            // The cloth lies on a speaker that looks to the eye: a ring, and a hollow in it.
            float rr = length(p * vec2(0.86, 1.0)), h = 0.36 * p.y - 0.012 * max(p.y - 4.0, 0.0) * max(p.y - 4.0, 0.0);
            h += (1.1 * exp(-(rr - 11.5) * (rr - 11.5) * 0.13) + 0.6 * smoothstep(9.0, 2.0, rr)) * (1.0 - 0.7 * slump) - 1.6 * smoothstep(14.0, 30.0, rr) - 2.6 * slump * exp(-rr * rr * 0.012);
            vec4 k = foldAt(p);
            // The mouth: two long folds and the dark between them.
            vec2 t = turn(p, 0.08); float w = 1.0 - t.x * t.x / mix(43.0, 63.0, side_ > 0.0 ? wideB : wide); w = w > 0.0 ? pow(w, 0.62) : 0.0;
            float o = o1 * w, d = t.y - mouthY(t.x), g = 0.08 + 0.58 * o;
            float up = d - g - 0.45 + k.z * 0.4, lo = -d - g - 0.55 + k.w * 0.4;
            float upper = (1.20 + 0.60 * o + 0.5 * k.w) * exp(-up * up * (up > 0.0 ? 0.40 : 2.0)), lower = (1.15 - 0.25 * o + 0.5 * k.z) * exp(-lo * lo * (lo > 0.0 ? 0.34 : 2.0));
            // A second fold behind each.
            float up2 = up - 2.3 - 0.6 * k.z, lo2 = lo - 2.6 + 0.6 * k.w;
            upper += 0.60 * (0.6 + 0.4 * o) * exp(-up2 * up2 * 1.1); lower += 0.5 * exp(-lo2 * lo2 * 0.9);
            hollow = w * (0.55 + 1.7 * o) * exp(-d * d / (g * g + 0.02) * 0.9);
            h += (w * smax(upper, lower, 0.10) - hollow - 0.9 * o * exp(-(d + 3.2) * (d + 3.2) * 0.07)) * (1.0 - 0.75 * slump);
            h += k.x * (1.0 - 0.35 * slump) + jolt * 3.2 * exp(-r * r * 0.018);
            // The voice.
            h += 0.27 * heard(length(p - vec2(0.0, 0.4)) - 0.3 * k.x) * exp(-r * 0.085) * smoothstep(0.0, 2.0, r) * smoothstep(11.6, 8.5, r);
            if (drape > 0.5) { float a = max(abs(p.x) - 19.5, 0.0), b = max(-p.y - 15.0, 0.0) * 0.0; h -= 0.085 * a * a + 0.6 * smoothstep(3.0, 9.0, a) * (0.5 + 0.5 * sin(p.y * 1.1 + 2.0 * noise(vec2(p.y * 0.2, 3.0)))); }
            if (billow > 0.001) h += billow * (9.0 + 2.6 * sin(r * 0.42 - time * 9.0) + 1.8 * sin(p.x * 0.33 + time * 7.0) - 0.004 * r * r);
            return h - 6.0 * edge * edge * edge;
        }
        // Two ends of silk that were cut: one is carmine, one is black. Each has an end that frays.
        float arc(vec2 p, vec2 c, float R, float mid, float half_) {
            p = turn(p - c, mid); float a = atan(p.x, p.y), l = length(p), o = smoothstep(half_ - 0.42, half_, a); a = abs(a);
            if (a > half_ + 0.12 * o) return length(vec2(abs(p.x), p.y) - R * vec2(sin(half_), cos(half_)));
            return min(abs(l - R), min(abs(l - R - 0.10 * o * o), abs(l - R + 0.07 * o * o)) + 0.004 * o);
        }
        float curlA(vec2 p) { p += 0.14 * vec2(noise(p * 0.8 + 3.0), noise(p * 0.8 + 8.0)); return arc(p, vec2(6.55, -2.75), 1.15, 0.75, 1.75); }
        float curlB(vec2 p) { p += 0.10 * vec2(noise(p * 1.1 + 13.0), noise(p * 1.1 + 18.0)); return arc(p, vec2(9.9, -2.6), 1.7, -1.75, 0.62); }
        bool skipPlate = false;
        const vec3 PLATE = vec3(7.8, -3.4, 0.0);
        vec3 onPlate(vec3 p) { vec3 q = p - PLATE - vec3(0.0, 0.0, plateAt + 1.55); q.xy = turn(q.xy, -0.22); q.yz = turn(q.yz, 0.30); return q; }
        float coinZ = 0.0;
        vec3 onCoin(vec3 p) { vec3 q = p - vec3(coinAt.xy, coinZ + 0.16 + coinAt.z); q.yz = turn(q.yz, coinAt.w - 0.30); return q; }
        vec3 onDial(vec3 p) { vec3 q = (p - dialAt) / dialSize; q.yz = turn(q.yz, 0.42); return q; }
        vec2 clothMap(vec3 p) {
            float l = land(p.xy), d = (p.z - l) * mix(0.55, 0.26, pair > 0.5 ? max(open, openB) : open) * (drape > 0.5 ? mix(1.0, 0.6, smoothstep(17.0, 24.0, abs(p.x))) : 1.0); vec2 m = vec2(d, 1.0);
            if (silk > 0.5 && d < 0.25 && p.x > 3.5 && p.y < -1.0 && p.y > -4.5) {
                float a = curlA(p.xy), b = curlB(p.xy), z = p.z - l - 0.02;
                a = (length(vec2(a, z - 0.10 * smoothstep(0.2, 0.9, noise(p.xy * 0.7)))) - 0.0125) * 0.6; b = (length(vec2(b, z - 0.12 * smoothstep(0.2, 0.9, noise(p.xy * 0.6 + 4.0)))) - 0.0125) * 0.6;
                if (a < m.x) m = vec2(a, 2.0); if (b < m.x) m = vec2(b, 3.0);
            }
            if (coinOn > 0.5) { vec3 q = onCoin(p); float r = length(q.xy), c = max(r - 1.15, abs(q.z) - 0.09) - 0.02; c = min(c, length(vec2(r - 1.08, abs(q.z) - 0.10)) - 0.045); if (c < m.x) m = vec2(c, 6.0); }
            if (dialSize > 0.0) { vec3 q = onDial(p); float b = length(q) - 1.3; if (b > 0.2) m.x = min(m.x, b * dialSize); else { vec2 d2 = dialShape(q, dialTo, 1.0); if (d2.x * dialSize < m.x) m = vec2(d2.x * dialSize, 10.0 + d2.y); } vec3 f = p - dialAt; float post = max(length(f.xy + vec2(0.0, -0.25 * dialSize)) - 0.10 * dialSize, f.z + 0.6 * dialSize); if (post < m.x) m = vec2(post, 14.0); }
            if (plateOn > 0.5 && !skipPlate) {
                vec3 q = onPlate(p); float b = sdBox(q, vec3(1.9, 0.5, 1.9));
                if (b < m.x) { if (b > 0.3) m.x = b; else {
                    float e = sdRoundBox(q, vec3(1.45, 0.06, 1.10), 0.04) * 0.9; e = min(e, length(vec2(sdRoundBox(q.xz, vec2(1.45, 1.10), 0.10), q.y + 0.03)) - 0.085); if (e < m.x) m = vec2(e, 4.0);
                    // The clip that holds it: a bent wire of steel.
                    float c = length(vec2(abs(length(q.xz - vec2(0.0, 1.42)) - 0.24), q.y - 0.05)) - 0.05; c = min(c, sdCapsule(vec3(abs(q.x), q.yz), vec3(0.20, 0.10, -1.0), vec3(0.34, 0.05, -1.9), 0.06)); if (c < m.x) m = vec2(c, 5.0);
                } }
            }
            return m;
        }
        // Plain weave: which thread is on top, how high it is, and which thread it is.
        vec3 weave(vec2 q) {
            q += 0.16 * vec2(noise(q * vec2(0.9, 0.06)), noise(q * vec2(0.06, 0.9)));
            vec2 c = floor(q), f = q - c - 0.5; float s = mod(c.x + c.y, 2.0) * 2.0 - 1.0;
            float ta = 0.40 + 0.12 * noise(vec2(c.x * 7.3, q.y * 0.09)) + 0.05 * hash(vec2(c.x, 3.0)), tb = 0.40 + 0.12 * noise(vec2(q.x * 0.09, c.y * 5.1 + 40.0)) + 0.05 * hash(vec2(9.0, c.y));
            float a = 1.0 - (f.x * f.x) / (ta * ta), b = 1.0 - (f.y * f.y) / (tb * tb);
            float ha = a > 0.0 ? 0.55 * sqrt(a) + 0.42 * s * cos(3.1416 * f.y) : -0.9, hb = b > 0.0 ? 0.55 * sqrt(b) - 0.42 * s * cos(3.1416 * f.x) : -0.9;
            return ha > hb ? vec3(ha, 0.0, hash(vec2(c.x, 17.0))) : vec3(hb, 1.0, hash(vec2(23.0, c.y)));
        }
        vec3 brassEnv(vec3 p, vec3 r) { return mix(vec3(0.10, 0.20, 0.14), vec3(1.7, 1.75, 1.7), smoothstep(-0.05, 0.6, r.z + 0.25 * noise(r * 4.0))) * mix(0.35, 1.0, smoothstep(0.02, 0.05, abs(fract(r.x * 1.6) - 0.5))); }
        vec3 metalLight(Hit hit, Ray ray, vec3 light_) {
            vec3 p = hit.p, n = hit.n, v = -ray.direction; float sun = shadow(p + n * 0.06, toSun, 8.0, 0.03, 18), foot = footprint(hit.t), open_ = occlusion(p, n, 1.2);
            if (hit.id > 18.5) {
                vec3 q = onDial(p); bool needle = hit.id > 19.5; float fr = needle ? 0.30 : fresnel(max(dot(n, v), 0.0), 0.055); vec3 k = needle ? vec3(0.020, 0.028, 0.060) : dialColor(q, 0.0, foot / dialSize, 1.0, 9.0);
                return k * (light_ * 0.5 * sun * max(dot(n, toSun), 0.0) + vec3(0.52, 0.58, 0.56) * mix(0.55, 1.0, open_)) + brassEnv(p, reflect(-v, n)) * (needle ? 0.02 : fr * 0.6);
            }
            vec3 col = vec3(0.83, 0.58, 0.24); float tar = clamp(0.5 + 0.8 * fbm(p * 3.0, 3), 0.0, 1.0); col = mix(col, col * vec3(0.45, 0.38, 0.30), tar * 0.5);
            if (hit.id < 7.0) { vec3 q = onCoin(p); float m1 = smoothstep(0.02, -0.02, min(sdBox(q.xy, vec2(0.14, 0.62)), sdBox(q.xy, vec2(0.62, 0.14)))), m2 = smoothstep(0.02, -0.02, sdBox(q.xy, vec2(0.62, 0.14))); col = mix(col, q.z > 0.0 ? vec3(0.45, 0.01, 0.03) : vec3(0.02), step(0.06, abs(q.z)) * (q.z > 0.0 ? m1 : m2)); }
            return col * brassEnv(p, reflect(-v, normalize(n + 0.03 * vec3(noise(p * 9.0), noise(p * 9.0 + 4.0), noise(p * 9.0 + 8.0))))) * mix(0.35, 1.0, open_) + shade(surface(col, 0.24, 1.0), hit, ray, toSun, light_ * sun) * 0.6;
        }
        vec3 plateLight(Hit hit, Ray ray, vec3 light_) {
            vec3 p = hit.p, n = hit.n, v = -ray.direction; float foot = footprint(hit.t);
                vec3 q = onPlate(p); float sun = shadow(p + n * 0.05, toSun, 10.0, 0.03, 22), fr = fresnel(max(dot(n, v), 0.0), 0.05); vec3 amb = mix(vec3(0.30), vec3(0.62, 0.70, 0.74), 0.5 + 0.5 * n.z) * 0.6, env = mix(vec3(0.20, 0.30, 0.24), vec3(1.6, 1.7, 1.75), smoothstep(-0.1, 0.5, reflect(-v, n).z + 0.2 * noise(q * 2.0)));
                if (hit.id > 4.5) return vec3(0.6) * env * 0.8 + shade(surface(vec3(0.6), 0.2, 1.0), hit, ray, toSun, light_ * sun);
                float face = step(q.y, 0.0) * step(0.5, -n.y), ink = smoothstep(foot, -foot, number(q.xz)) * face, rim = smoothstep(-0.06, 0.0, sdRoundBox(q.xz, vec2(1.45, 1.10), 0.10));
                vec3 k = mix(mix(vec3(0.80, 0.815, 0.80), vec3(0.012), ink), vec3(0.010, 0.018, 0.06), rim);
                return k * (light_ * sun * max(dot(n, toSun), 0.0) + amb) + env * fr + shade(surface(vec3(0.0), 0.12), hit, ray, toSun, light_ * sun);
            }
        // What the cloth gives back. light_ is the sun that comes there, with the shadows of leaves.
        vec3 clothLight(Hit hit, Ray ray, vec3 light_, float sky0) {
            vec3 p = hit.p, v = -ray.direction, n = hit.n; float foot = footprint(hit.t), fine = (1.0 - smoothstep(0.035, 0.11, foot)) * smoothstep(0.22, 0.62, dot(n, v));
            vec2 lp = p.xy; if (pair > 0.5) lp.x -= sign(p.x) * 13.5;
            land(p.xy); float hole = smoothstep(0.30, 1.5, hollow + 0.5 * smoothstep(0.2, 0.8, hollow)) * (1.0 - slump);
            // The cloth has its own threads: they go with it.
            vec2 q = lp * PER + 1.4 * vec2(land(p.xy + vec2(0.9, 0.0)), land(p.xy + vec2(0.0, 0.9)));
            vec3 w = weave(q), wx = weave(q + vec2(0.16, 0.0)), wy = weave(q + vec2(0.0, 0.16));
            vec3 m = normalize(n + fine * 0.46 * (1.0 - 0.9 * hole) * vec3(w.x - wx.x, w.x - wy.x, 0.0));
            float yarn = mix(0.86, 1.14, w.z) * (1.0 + 0.16 * noise(w.y < 0.5 ? q * vec2(3.0, 0.4) : q * vec2(0.4, 3.0)));
            vec3 base = vec3(0.057, 0.140, 0.093) * mix(1.0, yarn, fine) * (1.0 + 0.10 * fbm(lp * 0.35, 3));
            float deep = mix(1.0, smoothstep(-1.0, 0.45, w.x), fine * 0.55 * (1.0 - 0.7 * hole));
            float open_ = occlusion(p, n, 2.4) * (1.0 - 0.94 * hole);
            skipPlate = true; float sun = dot(n, toSun) > -0.1 ? shadow(p + n * 0.16, toSun, 12.0, 0.06, 28) : 0.0; skipPlate = false;
            // The plate has a shadow of its own: where the way to the sun goes through it.
            if (plateOn > 0.5) { vec3 a = onPlate(p), b = onPlate(p + toSun), d = b - a; float k = -a.y / d.y; if (k > 0.0) { vec3 q = a + d * k; sun *= smoothstep(-0.05, 0.05 + 0.04 * k, sdRoundBox(q.xz, vec2(1.5, 1.15), 0.1)); } }
            vec3 c = base * light_ * sun * max(dot(m, toSun), 0.0) * deep * (1.0 - 0.75 * hole * hole);
            // Light that comes through the cloth where it is thin: at a ridge, on the side that looks away from the sun.
            vec2 s1 = normalize(toSun.xy) * 0.75; float here = land(p.xy), ridge = clamp((here - 0.5 * (land(p.xy + s1) + land(p.xy - s1))) * 2.2, 0.0, 1.0);
            c += vec3(0.060, 0.185, 0.085) * light_ * (0.08 * max(0.35 - dot(n, toSun), 0.0) + 0.24 * ridge * ridge * smoothstep(0.6, 0.0, dot(n, toSun))) * (1.0 - hole) * (1.0 - hole) * mix(0.6, 1.0, deep);
            c += vec3(0.75, 0.95, 0.82) * light_ * sun * 0.035 * (1.0 - hole) * pow(1.0 - max(dot(n, v), 0.0), 3.0);
            vec3 amb = mix(vec3(0.30, 0.36, 0.32), vec3(0.62, 0.70, 0.74), 0.5 + 0.5 * n.z) * 0.62 * sky0;
            c += base * amb * deep * mix(base * 2.2, vec3(1.0), open_) * open_;
            return c * (1.0 - 0.94 * hole * smoothstep(0.0, 0.6, hole) * smoothstep(0.05, 0.5, pair > 0.5 && p.x > 0.0 ? openB : open));
        }
`
const quiet = { open: () => 0, wide: () => 0.5, wave: () => new Float32Array(N) }
export const clothUniforms = (o: Pick<LinenOptions, 'voice' | 'other' | 'plate' | 'cloth' | 'slump' | 'jolt' | 'billow' | 'silk' | 'coin' | 'dial'>) => {
    const b = o.other ?? quiet
    return { open: o.voice.open, wave: o.voice.wave, wide: o.voice.wide, openB: b.open, waveB: b.wave, wideB: b.wide, pair: o.other ? 1 : 0, plateOn: o.plate ? 1 : 0, plateAt: -0.7, flip: (o.cloth ?? 0) % 2, slump: o.slump ?? 0, jolt: o.jolt ?? 0, drape: 0, billow: o.billow ?? 0, silk: o.silk ? 1 : 0, coinOn: o.coin ? 1 : 0, coinAt: (t: number) => [...(o.coin?.(t) ?? [0, 0, 0, 0])] as [number, number, number, number], dialAt: [...(o.dial?.at ?? [0, 0, 0])] as [number, number, number], dialSize: o.dial?.size ?? 0, dialTo: o.dial?.value ?? 0 }
}
export const clothTextures = (o: Pick<LinenOptions, 'plate'>) => ({ crown: leafTexture(), fold: foldTexture(), number: letters(o.plate ?? '1', { font: FONT.ui, weight: 700, size: 1.35 }) })
export function linen(name: string, o: LinenOptions): Node {
    return shader({
        name, camera: o.camera, samples: o.samples ?? 16, exposure: o.exposure ?? 1, grain: 0.06, vignette: 0.25, glare: 0.05, shutter: 1 / 60,
        uniforms: { toSun: unit(o.sun ?? [-0.70, 0.30, 0.52]), ...clothUniforms(o), lean: o.near ? 1 : o.lean ?? 0, nearAt: (t: number) => [...(o.near?.(t) ?? [0, 0, 0])] as [number, number, number], sunny: o.sunny ?? 1, leafAt: o.leafAt ?? [1.3, 2.2], share: o.share ?? 0.62 },
        textures: clothTextures(o),
        glsl: `${LEAF}${FOLD}
        vec2 clothMap(vec3 p); vec2 map(vec3 p) { return clothMap(p); }
        ${CLOTH}
        vec3 sunAt(vec3 p) {
            vec2 q = p.xy - toSun.xy / toSun.z * p.z;
            float l = leaves(q / 13.0 + leafAt, 3.0, share, 0.030);
            // A bar of the roof.
            vec2 b = turn(q, 0.42); float bar = smoothstep(0.35, 0.8, abs(b.x + 9.5));
            return mix(vec3(0.045, 0.075, 0.022), vec3(1.0), l) * mix(0.08, 1.0, bar) * sunny;
        }
        float ell(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return (length(q) - 1.0) * min(r.x, r.y); }
        // Over the far edge: a white room under glass, far out of focus, and two heads.
        vec3 room(vec3 d) {
            vec2 u = vec2(d.x / d.y, d.z / d.y);
            vec3 wall = mix(vec3(0.24, 0.29, 0.28), vec3(0.50, 0.57, 0.55), smoothstep(-0.25, 0.30, u.y));
            float pane = smoothstep(0.06, -0.03, abs(u.x * 0.95 + u.y * 0.45 + 0.66) - 0.13) + 0.8 * smoothstep(0.06, -0.03, abs(u.x * 0.95 + u.y * 0.45 - 0.56) - 0.05);
            wall += vec3(1.25, 1.2, 1.05) * pane * smoothstep(-0.35, 0.35, noise(u * 7.0 + vec2(time * 0.10, 3.0)) + 0.25) * sunny;
            float win = smoothstep(0.05, -0.02, sdBox(u - vec2(0.83, 0.06), vec2(0.20, 0.30))) * step(nearAt.z, 0.01);
            wall = mix(wall, mix(vec3(0.10, 0.30, 0.06), vec3(2.2, 2.4, 2.1), smoothstep(-0.2, 0.5, noise(u * 11.0 + time * 0.05) + 0.4 * noise(u * 23.0))) * (0.4 + 0.6 * sunny), win);
            return wall * (0.55 + 0.45 * sunny);
        }
        vec3 over(vec3 c, vec3 k, float d, float soft) { return mix(c, k, smoothstep(soft, -soft, d)); }
        vec4 head(vec2 p, float side, float soft) {
            // p: in heads, its middle is the bridge of the nose. White cap, a strip of face, white mask with its folds. The sun is behind them, at the left.
            float skull = ell(p, vec2(0.0, 0.10), vec2(0.60, 0.84)), cap = max(ell(p, vec2(0.0, 0.20), vec2(0.71, 0.84)), 0.26 - 0.16 * p.x * p.x - p.y), mask = max(ell(p, vec2(0.0, -0.18), vec2(0.60, 0.66)), p.y + 0.10 - 0.16 * p.x * p.x);
            float neck = max(abs(p.x - 0.05 * side) - 0.40, max(p.y + 0.3, -1.6 - p.y)), coat = ell(p, vec2(0.0, -2.2), vec2(2.1, 1.35));
            float all = min(min(skull, cap), min(mask, min(neck, coat)));
            float rim = smoothstep(0.34, 0.0, -all) * smoothstep(0.25, -0.75, p.x + 0.15 * p.y) * sunny, turn_ = 0.5 - 0.5 * p.x;
            vec3 white = mix(vec3(0.26, 0.30, 0.295), vec3(0.50, 0.53, 0.50), turn_), skin = mix(vec3(0.13, 0.072, 0.052), vec3(0.34, 0.20, 0.145), turn_);
            float eyes = min(ell(p, vec2(-0.25, 0.01), vec2(0.15, 0.065)), ell(p, vec2(0.25, 0.01), vec2(0.15, 0.065)));
            vec3 c = white * 0.72;
            c = over(c, white * 0.50, neck, soft);
            c = over(c, skin, skull, soft);
            c = over(c, skin * 0.22, eyes - 0.02, soft * 1.2);
            // Gauze: folds that run from the strings to the chin.
            float pl = sin((p.y + 0.22 * p.x * p.x) * 21.0) * smoothstep(0.62, 0.1, abs(p.x)) + 0.6 * sin(p.x * 13.0 + p.y * 9.0) * smoothstep(-0.3, -0.7, p.y);
            c = over(c, white * (1.10 - 0.50 * smoothstep(-0.05, -0.85, p.y) + 0.17 * pl), mask, soft);
            c = over(c, white * (0.92 + 0.25 * smoothstep(0.3, 0.9, p.y) + 0.10 * sin(p.x * 9.0 + 3.0 * p.y)), cap, soft);
            c = mix(c, vec3(2.6, 2.45, 2.1), rim * 0.85);
            return vec4(c, smoothstep(soft, -soft, all));
        }
        vec3 behind(Ray ray) {
            vec3 c = room(ray.direction);
            if (nearAt.z > 0.0) { float k = (34.0 - ray.origin.y) / ray.direction.y; vec3 p = ray.origin + ray.direction * k; vec2 q = turn((p.xz - nearAt.xy) / nearAt.z, 0.62); vec4 h = head(q, -1.0, 0.10); return mix(c, h.rgb, h.a); }
            if (lean > 0.01) for (int i = 0; i < 2; i++) {
                float f = float(i), k = (40.0 + 9.0 * f - ray.origin.y) / ray.direction.y; vec3 p = ray.origin + ray.direction * k;
                vec2 at = i == 0 ? vec2(-10.5 - 5.0 * (1.0 - lean), 5.2 + 14.0 * (1.0 - lean)) : vec2(12.6 + 5.0 * (1.0 - lean), 6.2 + 16.0 * (1.0 - lean));
                at += 0.25 * vec2(sin(time * 0.7 + f * 2.0), sin(time * 0.9 + f));
                vec2 q = turn((p.xz - at) / (i == 0 ? 9.5 : 10.0), i == 0 ? -0.20 : 0.24);
                vec4 h = head(q, i == 0 ? 1.0 : -1.0, 0.16);
                c = mix(c, h.rgb, h.a * smoothstep(0.0, 0.1, lean));
            }
            return c;
        }
        vec3 light(Ray ray) {
            if (coinOn > 0.5) coinZ = land(coinAt.xy);
            Hit hit = march(ray, 60.0, 170);
            if (!hit.found || hit.p.y > 24.0) {
                // A ray that is lost in the mouth.
                vec3 q = ray.origin + ray.direction * ((2.2 - ray.origin.y) / ray.direction.y); if (q.z < land(q.xy)) return vec3(0.004, 0.008, 0.006);
                return behind(ray);
            }
            vec3 p = hit.p, v = -ray.direction, n = hit.n; float foot = footprint(hit.t);
            vec3 light_ = sunAt(p) * vec3(1.0, 0.955, 0.86) * 4.8;
            if (hit.id > 5.5) return metalLight(hit, ray, light_);
            if (hit.id > 3.5) return plateLight(hit, ray, light_);
            float amb0 = 0.5 + 0.5 * sunny;
            if (hit.id > 1.5) {
                float tw = sin((p.x + p.y * 1.3 + 0.6 * p.z) * 90.0), sun2 = shadow(p + n * 0.03, toSun, 14.0, 0.02, 24); vec3 L = light_ * sun2, k = (hit.id < 2.5 ? vec3(0.42, 0.010, 0.030) : vec3(0.012, 0.012, 0.014)) * (0.8 + 0.3 * tw);
                return k * (L * max(dot(n, toSun) * 0.7 + 0.3, 0.0) + vec3(0.5, 0.56, 0.58) * occlusion(p, n, 1.0)) + L * vec3(0.9, 0.7, 0.7) * 0.10 * pow(max(dot(normalize(v + toSun), n), 0.0), 20.0);
            }
            return clothLight(hit, ray, light_, amb0);
        }`,
    })
}
