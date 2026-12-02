// A slate with chalk on it, and the trays that are taken from a pile.
import { letters, shader, text, type Node, type ShaderCamera } from 'vizmatic/stage'
import { FONT, glyphs } from '../../../kit'
import { LEAF, leafTexture, unit, type N as Num } from './world'

export interface Chalk { text: string; at: readonly [number, number]; size: number; red?: boolean; /** 0 to 1: how much of it is written. */ shown: Num }
export interface SlateOptions { camera: ShaderCamera | ((t: number) => ShaderCamera); lines: readonly Chalk[]; sunny?: Num; leafAt?: [number, number]; exposure?: Num }
/** A slate in a frame of pale oak, on a wall of white tile. Centimeters: x to the right, z up, it looks to -y. */
export function slate(name: string, o: SlateOptions): Node {
    // Where each letter starts, as a part of the line: the glyphs of the font say it.
    const L = o.lines, cells = L.map((c) => { const x = glyphs(text(c.text, { size: 100, font: FONT.heart })).map((g) => { const px = (g.path as unknown as { p: Float64Array }[]).flatMap((r) => [...r.p].filter((_, i) => i % 2 === 0)).map((v) => v + g.x); return px.length ? [Math.min(...px), Math.max(...px)] as const : null }).filter((v): v is readonly [number, number] => v !== null); const a = Math.min(...x.map((v) => v[0])), z = Math.max(...x.map((v) => v[1])); return { wide: (z - a) / 100, starts: x.map((v) => (v[0] - a) / (z - a)), n: x.length } }), most = Math.max(...cells.map((c) => c.n))
    return shader({
        name, camera: o.camera, samples: 16, exposure: o.exposure ?? 1, grain: 0.06, vignette: 0.28, glare: 0.05, shutter: 1 / 60,
        uniforms: { toSun: unit([-0.72, -0.55, 0.75]), sunny: o.sunny ?? 1, leafAt: o.leafAt ?? [2.2, 4.1], shown: (t: number) => new Float32Array(L.map((c) => (typeof c.shown === 'function' ? c.shown(t) : c.shown))), lineAt: new Float32Array(L.flatMap((c, i) => [c.at[0], c.at[1], cells[i]!.wide * c.size / 0.66, c.red ? 1 : 0])), cellAt: new Float32Array(cells.flatMap((c) => Array.from({ length: most }, (_, k) => c.starts[k] ?? 9))), cellsOf: new Float32Array(cells.map((c) => c.n)) },
        textures: { crown: leafTexture(), ...Object.fromEntries(L.map((c, i) => [`w${i}`, letters(c.text, { font: FONT.heart, size: c.size, fat: c.size * 0.012 })])) },
        glsl: `${LEAF}
        const vec2 HALF = vec2(30.0, 17.0);
        float map(vec3 p) {
            float d = 4.0 - p.y, s = sdBox(p - vec3(0.0, 1.2, 0.0), vec3(HALF.x, 0.6, HALF.y)); d = min(d, s);
            float f = extrude(abs(sdBox(p.xz, HALF + 1.3)) - 1.3, p.y - 0.9, 1.1) - 0.15; d = min(d, f);
            d = min(d, sdRoundBox(p - vec3(0.0, -1.6, -19.2), vec3(18.0, 2.2, 0.35), 0.2)); d = min(d, sdCapsule(p, vec3(4.0, -1.4, -18.35), vec3(9.0, -1.8, -18.35), 0.5));
            return d;
        }
        float chalk(vec2 q, vec2 pen, float d, float px, float u) {
            float grain = 0.5 + 0.55 * noise(q * 7.0) + 0.35 * noise(q * 17.0), body = smoothstep(0.05 + px, -0.05 - px, d + 0.05 * noise(q * 9.0)), dust = exp(-max(d, 0.0) * 2.2) * 0.10;
            return clamp((body * smoothstep(0.1, 0.75, grain) * 0.95 + dust) * smoothstep(0.0, 0.02, u), 0.0, 1.0);
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 160.0, 90); if (!hit.found) return vec3(0.3);
            vec3 p = hit.p, n = hit.n, v = -ray.direction; float foot = footprint(hit.t); vec2 sh = p.xz - toSun.xz / toSun.y * p.y; float lv = leaves(sh / 13.0 + leafAt, 3.0, 0.62, 0.06) * smoothstep(0.6, 1.4, abs(mod(sh.x + 0.5 * sh.y + 6.0, 44.0) - 22.0));
            vec3 L = vec3(1.0, 0.95, 0.85) * 2.9 * mix(vec3(0.05, 0.08, 0.03), vec3(1.0), lv) * sunny * shadow(p + n * 0.05, toSun, 12.0, 0.03, 24); float open_ = occlusion(p, n, 2.5); vec3 amb = vec3(0.42, 0.46, 0.46) * mix(0.35, 1.0, open_) * (0.55 + 0.45 * sunny), k; float ro = 0.6, sp = 0.04; vec3 m = n;
            if (p.y > 3.9) { vec2 q = p.xz / vec2(15.0, 7.5); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5); float gr = max(smoothstep(0.486, 0.492, f.x), smoothstep(0.472, 0.486, f.y)); vec3 h = hash3(vec3(floor(q), 4.0)); k = mix(vec3(0.80, 0.82, 0.795) * (0.94 + 0.08 * h.z), vec3(0.40), gr * 0.7); m = normalize(n + vec3(h.x - 0.5, 0.0, h.y - 0.5) * 0.03); ro = 0.1; }
            else if (abs(p.x) < HALF.x && abs(p.z) < HALF.y && p.y < 0.75) {
                // Slate: wiped many times. The clouds of old chalk are in it.
                float wipe = fbm(p.xz * vec2(0.06, 0.16) + 3.0, 5), swirl = fbm(p.xz * 0.35 + 1.5 * wipe, 4); k = vec3(0.022, 0.025, 0.026) + vec3(0.055, 0.058, 0.058) * smoothstep(-0.25, 0.6, wipe + 0.4 * swirl); ro = 0.5;
                vec3 ink = vec3(0.0); float a = 0.0;
                ${L.map((_, i) => `{ vec2 q = p.xz - vec2(lineAt[${i * 4}], lineAt[${i * 4 + 1}]); float along = q.x / lineAt[${i * 4 + 2}] + 0.5, w = w${i}(q); if (w < 1.6 && shown[${i}] > 0.001) { float n = 0.0; for (int j = 0; j < ${most}; j++) if (along > cellAt[${i * most} + j] - 0.004) n = float(j); float pen = shown[${i}] * (cellsOf[${i}] + 0.2) - n; float g = smoothstep(0.0, 0.16, pen - 0.80 * clamp(0.5 - q.y / ${L[i]!.size.toFixed(2)} * 0.9 + 0.10 * noise(q * 2.0), 0.0, 1.0)); float c = chalk(q + 7.0 * ${i}.0, q, w, foot, 1.0) * g; ink = mix(ink, lineAt[${i * 4 + 3}] > 0.5 ? vec3(0.70, 0.045, 0.085) : vec3(0.80, 0.80, 0.77), c); a = max(a, c); } }`).join('\n                ')}
                k = mix(k, ink, a); L = mix(L, vec3(1.0, 0.95, 0.85) * 2.9 * sunny, 0.62 * step(0.001, 1.0)); m = normalize(n + 0.03 * vec3(noise(p.xz * 1.6), 0.0, noise(p.xz * 1.6 + 7.0)));
            } else if (p.z < -17.6 && p.y < -0.9 && p.x > 3.0 && p.x < 10.0 && p.z > -18.95) k = vec3(0.80, 0.80, 0.77);
            else { bool flat_ = abs(p.x) > abs(p.z) * 1.6; vec2 g = flat_ ? p.zx : p.xz; k = mix(vec3(0.56, 0.42, 0.26), vec3(0.36, 0.25, 0.14), 0.5 + 0.5 * noise(vec2(g.x * 0.18, g.y * 3.0)) + 0.25 * noise(vec2(g.x * 0.8, g.y * 11.0))); ro = 0.42; }
            return k * (L * max(dot(m, toSun), 0.0) + amb) + shade(surface(vec3(0.0), max(ro, 0.1)), Hit(true, hit.t, p, m, 0.0), ray, toSun, L) * 0.5;
        }`,
    })
}
export interface PileOptions { camera: ShaderCamera | ((t: number) => ShaderCamera); /** How many of the seven trays are taken away, as a number that grows. */ gone: Num; leafAt?: [number, number] }
/** Seven trays on a steel trolley. Six of them are lifted off. Centimeters. */
export function pile(name: string, o: PileOptions): Node {
    return shader({
        name, camera: o.camera, samples: 16, grain: 0.06, vignette: 0.24, glare: 0.06, shutter: 1 / 60,
        uniforms: { toSun: unit([-0.70, -0.45, 0.8]), gone: o.gone, sunny: 1, leafAt: o.leafAt ?? [3.4, 1.2] }, textures: { crown: leafTexture() },
        glsl: `${LEAF}
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        vec2 tray(vec3 q) { float o = sdRoundBox(q.xy, vec2(22.0, 15.0), 2.0), body = max(o, abs(q.z) - 2.2); body = smax(body, -max(o + 1.0, -(q.z + 1.5)), 0.5); vec2 m = near2(vec2(body - 0.15, 1.0), vec2(length(vec2(o + 0.2, q.z - 2.2)) - 0.5, 2.0));
            if (q.z > -2.2 && o < 0.0) for (int k = 0; k < 2; k++) { float j = clamp(floor(q.y / 2.6) + float(k), -5.0, 4.0), y = q.y - (j + 0.5) * 2.6; for (int c = -1; c <= 1; c++) { float at = float(c) * 13.6 + 9.0 * (hash(vec2(j, float(c) + 3.0)) - 0.5); m = near2(m, vec2(sdRoundBox(vec3(q.x - at, y, q.z + 0.15), vec3(0.75, 0.6, 1.15), 0.14), 6.0)); m = near2(m, vec2(length(vec3(q.x - at - 1.3, y + 1.0, q.z - 0.9)) - 0.26, 7.0)); m = near2(m, vec2(sdCapsule(vec3(q.x, y, q.z), vec3(at, -0.6, 0.5), vec3(at + 1.3, -1.0, 0.7), 0.17), hash(vec2(j + 0.5, float(c))) > 0.5 ? 8.0 : 9.0)); } m = near2(m, vec2(max(length(vec2(y, q.z + 0.1)) - 0.06, abs(q.x) - 20.5), 7.5)); }
            return m; }
        vec2 map(vec3 p) {
            vec2 m = vec2(p.z + 80.0, 4.0); m = near2(m, vec2(46.0 - p.y, 5.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 0.0, -3.2), vec3(34.0, 20.0, 0.6), 0.4), 3.0)); m = near2(m, vec2(length(vec2(sdRoundBox(p.xy, vec2(34.0, 20.0), 2.0), p.z - 2.0)) - 0.6, 3.0));
            m = near2(m, vec2(length(abs(p.xy) - vec2(32.0, 18.0)) - 1.0 + step(3.0, p.z) * 9.0, 3.0));
            for (int i = 0; i < 7; i++) {
                float f = float(i), u = clamp(gone - (6.0 - f), 0.0, 1.6); if (i == 0) u = 0.0; if (u > 1.5) continue; float e = u * u * (3.0 - 1.4 * u);
                vec3 q = p - vec3(0.6 * sin(f * 9.0), 0.5 * sin(f * 5.0), f * 5.0) - e * vec3(16.0, 0.0, 70.0); q.xz = turn(q.xz, -0.25 * u); q.xy = turn(q.xy, 0.012 * sin(f * 7.0)); float b = sdBox(q, vec3(23.0, 16.0, 3.6)); if (b < m.x) { if (b > 1.0) m.x = b; else m = near2(m, tray(q) * vec2(0.9, 1.0)); }
            }
            return m;
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 400.0, 110); if (!hit.found) return vec3(0.6);
            vec3 p = hit.p, n = hit.n, v = -ray.direction; vec2 sh = p.xy - toSun.xy / toSun.z * p.z; vec2 w = p.xz - toSun.xz / toSun.y * (p.y - 46.0); float lv = leaves((p.y > 45.0 ? w / 30.0 : sh / 14.0) + leafAt, 3.0, 0.62, 0.06) * smoothstep(1.5, 2.6, abs(mod(w.x + 0.6 * w.y + 30.0, 96.0) - 48.0));
            vec3 L = vec3(1.0, 0.95, 0.86) * 2.7 * mix(vec3(0.05, 0.08, 0.03), vec3(1.0), lv) * shadow(p + n * 0.1, toSun, 60.0, 0.03, 26); float open_ = occlusion(p, n, 7.0), fr = fresnel(max(dot(n, v), 0.0), 0.05); vec3 amb = mix(vec3(0.34, 0.36, 0.35), vec3(0.62, 0.69, 0.72), 0.5 + 0.5 * n.z) * 0.62 * mix(0.3, 1.0, open_), k = vec3(0.82, 0.835, 0.815), r = reflect(-v, n); float metal_ = 0.0, ro = 0.1;
            // The wall is in the shade of the gallery, but for one strip of sun.
            if (p.y > 45.0) { L *= smoothstep(6.0, -6.0, abs(p.x + 0.7 * p.z + 22.0) - 26.0); amb *= vec3(0.26, 0.36, 0.30); }
            if (hit.id > 3.5 && hit.id < 4.5) amb *= 0.2;
            if (hit.id > 8.5) k = vec3(0.01); else if (hit.id > 7.9) k = vec3(0.58, 0.006, 0.03); else if (hit.id > 6.5) { k = hit.id > 7.2 ? vec3(0.6) : vec3(0.80, 0.56, 0.24); metal_ = 1.0; ro = 0.25; } else if (hit.id > 5.5) { k = vec3(0.85, 0.77, 0.60) * (1.0 + 0.08 * noise(p * 5.0)); ro = 0.25; }
            else if (hit.id > 4.5) { vec2 q = p.xz / vec2(15.0, 7.5); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5); float gr = max(smoothstep(0.486, 0.492, f.x), smoothstep(0.472, 0.486, f.y)); vec3 h = hash3(vec3(floor(q), 4.0)); k = mix(vec3(0.80, 0.82, 0.795) * (0.94 + 0.08 * h.z), vec3(0.40), gr * 0.7); k = mix(k, vec3(0.085, 0.22, 0.15), step(abs(floor(q.y) + 2.0), 0.5) * (1.0 - gr)); }
            else if (hit.id > 3.5) k = vec3(0.3); else if (hit.id > 2.5) { k = vec3(0.60, 0.61, 0.61); metal_ = 1.0; ro = 0.28; } else if (hit.id > 1.5) k = vec3(0.012, 0.018, 0.06);
            vec3 env = mix(vec3(0.36, 0.39, 0.38), vec3(1.5, 1.6, 1.6), smoothstep(0.0, 0.7, r.z)) * (0.8 + 0.4 * noise(r * 6.0)); if (r.z > 0.3) env *= mix(0.35, 1.0, smoothstep(0.03, 0.06, abs(fract(r.x / r.z * 1.4) - 0.5)));
            return k * (1.0 - metal_) * (L * max(dot(n, toSun), 0.0) + amb) + env * (metal_ > 0.5 ? k : vec3(fr)) * mix(0.4, 1.0, open_) + shade(surface(metal_ > 0.5 ? k : vec3(0.0), max(ro, 0.12), metal_), hit, ray, toSun, L) * 0.5;
        }`,
    })
}
