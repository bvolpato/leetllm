// The flat itself: ripples of wet sand at the near edge, still water with the floats of one word on it, the wires that come down out of the fog, and what is among them.
import { shader, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { FIGURE, figureUniforms, type Pose } from './figure'
import { PAPERS, paperUniforms, type Paper, type atlas } from './papers'
import { AIR, CORKS, SILENT, THICKET, STILL, air, floatTexture, lensOf, ringTexture, type Air, type N, type T } from './world'

/** A thing of the film in the flat: a function `float <name>(vec3 o, vec3 d, float tmax, bool mirror, out vec3 c)` that gives how far it is, or -1. */
export interface Thing { name: string; glsl: string; uniforms: Record<string, unknown>; texture?: Record<string, unknown> }
export interface Field extends Air {
    camera: T<ShaderCamera>
    floats?: T<Float32Array>; rings?: T<Float32Array>
    samples?: number; exposure?: N; vignette?: number
    /** Where the sand comes out of the water, in y. */
    shore?: N
    net?: [number, number]
    /** No wires at all. */
    bare?: boolean
    /** No corks. */
    empty?: boolean
    papers?: T<readonly Paper[]>; atlas?: ReturnType<typeof atlas>; gild?: N; gildBy?: number
    figure?: T<Pose>
    things?: Thing[]
    /** Drops in the air: x, y, z, radius. */
    drops?: T<[number, number, number, number][]>
    /** Rings on the water: x, y, seconds since the blow, how strong. */
    ripples?: T<[number, number, number, number][]>
    /** Inside the rows: the wires that ring (x, y, strength, delay), the seconds since the word, how loud they still are. */
    dense?: { cry: readonly (readonly [number, number, number, number])[]; now: N; hushed?: N }
    rain?: N
    /** How many wires meet the water just now. */
    prick?: N
    /** Wires of the film at places of their own: x, y. */
    posts?: readonly (readonly [number, number])[]
    /** How mirror-like the water is when one looks down into it. */
    mirror?: number
    /** How much fine foam lies on it. */
    skin?: number
}
export function field(name: string, o: Field) {
    const papers = o.atlas, things: Thing[] = [...(o.figure ? [{ name: 'figure_', glsl: FIGURE, uniforms: figureUniforms(o.figure) }] : []), ...(o.things ?? [])]
    return shader({
        name, samples: o.samples ?? 18, camera: o.camera, exposure: o.exposure ?? 0.95, grain: 0.06, vignette: o.vignette ?? 0.16, glare: 0.06, shutter: 1 / 60,
        uniforms: {
            ...air(o), ...lensOf(o.camera), shore: o.shore ?? -99, net: o.net ?? [-10, 0.7], drops: o.drops ?? [[0, 0, -9, 0]], ripples: o.ripples ?? [[0, 0, 9, 0]], now: o.dense?.now ?? -9, hushed: o.dense?.hushed ?? 1, prick: o.prick ?? 0, rain: o.rain ?? 0, mirror_: o.mirror ?? 0.035,
            ...(papers ? paperUniforms(o.papers ?? [], o.gild ?? 0, o.gildBy ?? 0) : {}), ...Object.assign({}, ...things.map((k) => k.uniforms)),
        } as never,
        textures: { rings: ringTexture(o.rings ?? SILENT), floats: floatTexture(o.floats ?? STILL), ...(o.dense ? { cry: o.dense.cry as [number, number, number, number][] } : {}), ...(o.posts ? { posts: o.posts as [number, number][] } : {}), ...(papers ? { page: papers.texture } : {}), ...Object.assign({}, ...things.map((k) => k.texture ?? {})) } as never,
        glsl: `
        ${AIR}
        ${CORKS}
        ${o.dense ? THICKET : ''}
        float rest(vec2 p) { return swell(p); }
        ${papers ? PAPERS(papers.cols, papers.rows) : ''}
        ${things.map((k) => k.glsl).join('\n')}
        // Ripples that the last tide left: steep on one side, forked, with smaller ones across.
        float sand(vec2 p) {
            vec2 w = p + 0.055 * vec2(noise(p * 2.3), noise(p * 2.3 + 9.0)) + 0.020 * vec2(noise(p * 6.1 + 3.0), noise(p * 6.1 + 5.0));
            float x = (w.y + 0.16 * w.x + 0.05 * noise(p * 0.9 + 2.0)) / 0.115, f = fract(x), one = f < 0.64 ? f / 0.64 : (1.0 - f) / 0.36;
            one = one * one * (3.0 - 2.0 * one);
            float base = 0.006 - 0.030 * smoothstep(shore - 1.6, shore + 1.2, p.y + 0.6 * noise(p * 0.55 + 4.0)) + 0.012 * noise(p * 0.8 + 7.0);
            return base + 0.0135 * one * (0.75 + 0.4 * noise(p * 1.7 + 11.0)) - 0.006;
        }
        float wave(vec2 p) { return swell(p) + 0.0009 * noise(vec3(p * 2.2, time * 0.5)); }
        float top(vec2 p, out float wet) { float s = p.y < shore + 3.5 ? sand(p) : -0.06, w = wave(p); wet = w - s; return max(s, w); }
        vec2 slope(vec2 p, float e) { return vec2(wave(p - vec2(e, 0.0)) - wave(p + vec2(e, 0.0)), wave(p - vec2(0.0, e)) - wave(p + vec2(0.0, e))) / (2.0 * e); }
        bool flat_(Ray ray, float tmax, out float t, out float wet) {
            wet = 1.0; t = tmax;
            if (ray.direction.z > -1e-4) return false;
            float a = max(0.0, (RISE * 0.6 - ray.origin.z) / ray.direction.z), b = (-0.10 - ray.origin.z) / ray.direction.z, before = a;
            t = a;
            if (a > 45.0) { t = -ray.origin.z / ray.direction.z; return t < tmax; }
            for (int i = 0; i < 64; i++) {
                vec3 p = ray.origin + ray.direction * t;
                float d = p.z - top(p.xy, wet);
                if (d < 0.0) break;
                before = t;
                t += max(d * 0.75, max(0.002, footprint(t) * 0.8));
                if (t > b) break;
            }
            for (int i = 0; i < 6; i++) { float m = 0.5 * (before + t); vec3 p = ray.origin + ray.direction * m; if (p.z < top(p.xy, wet)) t = m; else before = m; }
            return t < tmax;
        }
        float drop_(vec3 o, vec3 d, float tmax, out vec3 c) {
            float best = -1.0; c = vec3(0.0);
            for (int i = 0; i < dropsCount; i++) {
                vec4 b = drops[i];
                vec3 w = o - b.xyz; w.z *= 0.8; vec3 e = d; e.z *= 0.8;
                float aa = dot(e, e), bb = dot(w, e), k = bb * bb - aa * (dot(w, w) - b.w * b.w);
                if (k < 0.0 || b.w <= 0.0) continue;
                float t = (-bb - sqrt(k)) / aa;
                if (t < 0.02 || t > tmax || (best > 0.0 && t > best)) continue;
                best = t;
                vec3 n = normalize(w + e * t), r = reflect(d, n), x = refract(d, n, 0.75);
                float face = max(0.0, dot(n, -d));
                x = refract(x, -(n - 2.0 * dot(n, x) * x), 1.333);
                if (dot(x, x) < 0.01) x = r;
                c = mix(mist(normalize(vec3(x.xy, abs(x.z)))), vec3(0.06, 0.07, 0.073) * dim, x.z < 0.0 ? 0.3 + 0.7 * smoothstep(0.0, -0.45, x.z) : 0.0) * (1.0 - 0.85 * smoothstep(0.55, 0.1, face));
                c = mix(c, mist(r), fresnel(face, 0.03)) + SUNRAY * 12.0 * dim * smoothstep(0.96, 0.99, dot(r, toSun));
            }
            return best;
        }
        // The nearest thing over the water, before tmax. far: how far corks are drawn.
        float things(vec3 o, vec3 d, float tmax, bool mirror, out vec3 c) {
            Hit h; vec3 q, e; float id, t = tmax, k;
            c = vec3(0.0);
            ${o.empty ? '' : 'if (cork(o, d, min(t, mirror ? 22.0 : 38.0), mirror ? 38 : 76, h, q, id)) { t = h.t; c = corkLight(q, id, d, h.p.z - (mirror ? 0.0 : wave(h.p.xy))); }'}
            ${things.map((m) => `k = ${m.name}(o, d, t, mirror, e); if (k > 0.0 && k < t) { t = k; c = e; }`).join('\n            ')}
            ${papers ? 'k = papers(o, d, t, e); if (k > 0.0 && k < t) { t = k; c = e; }' : ''}
            k = drop_(o, d, t, e); if (k > 0.0 && k < t) { t = k; c = e; }
            return t;
        }
        ${o.posts ? `vec4 posts_(vec3 o, vec3 d, float tmax, float from) {
            vec3 sum = vec3(0.0); float left = 1.0, L = max(length(d.xy), 1e-4); vec2 u = d.xy / L;
            for (int i = 0; i < postsCount; i++) {
                vec2 w = posts(i) - o.xy; float along = dot(w, u), off = w.x * u.y - w.y * u.x, t = along / L, z = o.z + d.z * t;
                if (along < 0.05 || t > tmax || z < 0.0) continue;
                float wide = footprint(t + from) * 0.62 + blurAt(t + from), r = 0.0013, cover = max(0.0, min(-off + wide, r) - max(-off - wide, -r)) / (2.0 * wide);
                if (cover <= 0.0) continue;
                sum += left * cover * mix(steel(d, u, clamp(-off / max(r, wide), -1.0, 1.0), z, 0.0, smoothstep(0.6, 2.0, r / wide)), mist(d), lost(o, d, t));
                left *= 1.0 - cover;
            }
            return vec4(sum, left);
        }` : ''}
        vec4 strung_(vec3 o, vec3 d, float tmax, float from, bool mirror) {
            ${o.posts ? 'vec4 p0 = posts_(o, d, tmax, from);' : 'vec4 p0 = vec4(0.0, 0.0, 0.0, 1.0);'}
            ${o.bare ? 'return p0;' : o.dense ? 'return thicket(o, d, tmax, from, mirror ? 80 : 190, mirror);' : `vec4 w = wires(o, d, min(tmax, mirror ? mirrors : 60.0), from, mirror ? 58 : 84);
            return vec4(p0.rgb + p0.a * w.rgb, p0.a * w.a);`}
        }
        vec3 above(vec3 o, vec3 d, float from) {
            vec3 c, air_ = mist(d);
            float t = things(o, d, 200.0, true, c);
            c = t < 199.0 ? mix(c, air_, lost(o, d, t)) : air_;
            vec4 w = strung_(o, d, t < 199.0 ? t : 400.0, from, true);
            c = c * w.a + w.rgb;
            ${papers ? 'w = threads(o, d, t < 199.0 ? t + 0.02 : 400.0, from);\n            c = c * w.a + w.rgb;' : ''}
            return c;
        }
        vec3 sandLight(vec3 p, vec3 d, float t, float wet) {
            float e = max(0.0015, footprint(t));
            vec3 n = normalize(vec3(sand(p.xy - vec2(e, 0.0)) - sand(p.xy + vec2(e, 0.0)), sand(p.xy - vec2(0.0, e)) - sand(p.xy + vec2(0.0, e)), 2.0 * e));
            float grain = valueNoise(p.xy * 900.0), coarse = fbm(p.xy * 60.0, 3);
            vec3 tint = mix(vec3(0.060, 0.052, 0.044), vec3(0.125, 0.108, 0.088), 0.5 + 0.5 * coarse) * (0.75 + 0.5 * grain);
            tint *= mix(0.75, 1.25, smoothstep(0.0, 0.02, -wet));
            // Small shells and their pieces.
            vec3 cell = voronoi(p.xy * 17.0);
            tint = mix(tint, vec3(0.42, 0.39, 0.35), smoothstep(0.12, 0.08, cell.x * (1.0 + 0.8 * cell.z) + 0.05 * noise(p.xy * 60.0)) * step(0.84, cell.z) * step(wet, 0.0));
            n = normalize(n + 0.16 * vec3(noise(p.xy * 240.0), noise(p.xy * 240.0 + 5.0), 0.0));
            vec3 c = tint * (0.55 * mist(normalize(n + vec3(0.0, 0.0, 0.6))) + SUNRAY * 1.3 * dim * max(0.0, dot(n, toSun)));
            float f = fresnel(max(0.0, dot(n, -d)), 0.03);
            c += mist(reflect(d, n)) * f * mix(0.18, 0.75, smoothstep(0.012, 0.0, -wet));
            return c;
        }
        vec2 rings_(vec2 p) {
            vec2 s = vec2(0.0);
            for (int i = 0; i < ripplesCount; i++) {
                vec4 r = ripples[i];
                if (r.w <= 0.0 || r.z < 0.0 || r.z > 4.0) continue;
                vec2 d = p - r.xy; float l = length(d) + 1e-4, u = (l - r.z * 0.36) / (0.022 + 0.045 * r.z);
                s += d / l * r.w * cos(u * 5.0) * exp(-u * u) * exp(-1.6 * r.z) / (1.0 + 4.0 * l);
            }
            if (max(rain, prick) > 0.0) for (int k = 0; k < 2; k++) {
                // Drops of rain, each in its own cell and at its own time.
                float g = k == 0 ? 4.2 : 7.3; vec2 c = floor(p * g); vec3 h = hash3(vec3(c, float(k) + floor(time * 1.6 + hash(c + float(k)) * 1.0) * 3.0));
                vec2 d = p - (c + 0.2 + 0.6 * h.xy) / g; float age = fract(time * 1.6 + hash(c + float(k))) / 1.6, l = length(d) + 1e-4, u = (l - age * 0.30) / (0.006 + 0.03 * age);
                if (h.z < max(rain, prick) * 0.7) s += d / l * 0.55 * cos(u * 4.0) * exp(-u * u) * exp(-6.0 * age);
            }
            return s;
        }
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction, c, air_ = mist(d), e;
            float t = 300.0, wet;
            bool ground_ = flat_(ray, 300.0, t, wet);
            float k = things(o, d, t, false, e);
            if (k < t) { t = k; c = e; }
            else if (ground_) {
                vec3 p = o + d * t;
                if (wet > 0.0) {
                    vec2 s = slope(p.xy, 0.012 + footprint(t)) + (0.012 * vec2(noise(vec3(p.xy * 5.0, time * 0.7)), noise(vec3(p.xy * 5.0 + 8.0, time * 0.7))) + rings_(p.xy)) * smoothstep(30.0, 2.0, t);
                    vec3 n = normalize(vec3(s, 1.0)), r = reflect(d, n);
                    r.z = abs(r.z) + 0.001;
                    float f = fresnel(max(0.0, dot(n, -d)), mirror_);
                    vec3 under = vec3(0.13, 0.145, 0.14) * dim;
                    if (p.y < shore + 3.5) {
                        // The bottom, where the bent ray meets it.
                        vec3 b = refract(d, n, 0.75), g = p + b * (wet / max(-b.z, 0.2));
                        under = sandLight(vec3(g.xy, sand(g.xy)), b, t, 0.02) * exp(-vec3(5.0, 3.2, 3.6) * wet * 2.2);
                        under = mix(under, vec3(0.13, 0.145, 0.14) * dim, smoothstep(shore + 1.5, shore + 3.5, p.y));
                    }
                    c = mix(under, above(p + vec3(0.0, 0.0, 0.002), r, t), f);
                    // A skin of fine foam lies on it, and shows how it stands.
                    vec2 m = p.xy + 0.16 * vec2(noise(p.xy * 2.1), noise(p.xy * 2.1 + 7.0));
                    float skin = 0.7 * smoothstep(0.03, 0.0, abs(noise(m * vec2(2.6, 6.5) + 3.0))) * smoothstep(0.1, 0.5, noise(m * 1.7 + 2.0)) * smoothstep(-0.1, 0.4, noise(p.xy * 21.0)) + smoothstep(0.58, 0.78, noise(p.xy * 52.0)) * smoothstep(0.0, 0.5, noise(m * 1.4 + 5.0));
                    c = mix(c, 0.62 * mist(UP) + 0.35 * mist(n), ${(o.skin ?? 0.30).toFixed(3)} * skin * smoothstep(9.0, 1.5, t));
                    ${papers ? 'c *= 1.0 - 0.34 * underPapers(p.xy);' : ''}
                } else c = sandLight(p, d, t, wet);
            } else c = air_;
            c = t < 290.0 ? mix(c, air_, lost(o, d, t)) : air_;
            vec3 o2, d2; pin(o, d, o2, d2); pinned = 1.0;
            vec4 w = strung_(o2, d2, t < 290.0 ? t : 600.0, 0.0, false);
            c = c * w.a + w.rgb;
            ${papers ? 'w = threads(o, d, t < 290.0 ? t + 0.02 : 600.0, 0.0);\n            c = c * w.a + w.rgb;' : ''}
            if (warm > 0.01) {
                // The sun has found a hole: beams in the fog.
                vec3 x = normalize(cross(toSun, UP)), y = cross(x, toSun); float sum = 0.0, far = min(t, 16.0);
                for (int i = 0; i < 6; i++) { vec3 p = o + d * (float(i) + random(7)) * far / 6.0; vec2 u = vec2(dot(p, x), dot(p, y)); sum += smoothstep(0.05, 0.65, noise(u * vec2(0.55, 0.75) + vec2(2.0, time * 0.05)) + 0.5 * noise(u * 1.9 + 3.0)) * smoothstep(-0.2, 0.3, p.z); }
                c += warm * vec3(1.0, 0.60, 0.20) * 0.30 * sum / 6.0 * (0.4 + 0.9 * exp((dot(d, toSun) - 1.0) * 1.3));
            }
            if (rain > 0.0) {
                // Long thin streaks that fall, at some distances.
                for (int i = 0; i < 6; i++) {
                    float far = 0.7 * pow(1.6, float(i)); if (far > t) break;
                    vec3 p = o + d * far; float lane = 46.0 / (1.0 + far * 0.30);
                    vec2 g = vec2((p.x + p.y * 0.3 + 0.03 * p.z) * lane, p.z * 1.5 + time * 10.5); g.y += 9.0 * hash(floor(g.x) + float(i) * 7.0); vec2 b = floor(g);
                    vec3 h = hash3(vec3(b, float(i))); vec2 f = vec2(fract(g.x) - 0.2 - 0.6 * h.x, fract(g.y) - 0.5);
                    float wide = max(0.035, footprint(far) * lane * 0.7);
                    c = mix(c, mist(normalize(d + vec3(0.0, 0.0, 0.7))) * 1.2 + 0.05, step(h.y, rain * 0.55) * smoothstep(wide, 0.0, abs(f.x)) * smoothstep(0.34, 0.05, abs(f.y)) * 0.30 * min(1.0, 0.035 / wide));
                }
            }
            return c;
        }`,
    })
}
export type { Vec3 }
