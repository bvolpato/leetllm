// The night: a page with a lantern in the grass, the row of one token that has no end, a needle of light, and 250 wells. No one more fits.
import { shader, type Node } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { points, type Emitter } from './air'
import { COMMON, GROUND } from './common'
import { grassTextures } from './grass'
import { lights } from './light'
import { axes, BOARD, type Pose } from './mouth'
import { relief, RELIEF } from './relief'

/** The pages with their lanterns, the needle (how high, how bright), the strip (how far it is unrolled, how much of it), how many wells are there, and the chip. */
export interface NightState { pages: readonly [number, number, number, number]; needle: number; needleOn: number; strip: number; stripOn: number; opened: number; chip: number }
export interface FieldOptions { name: string; table: Tabletop; from: number; to: number; camera: (t: number) => Pose; focus: (t: number) => number; count: (t: number) => number; state: (t: number) => NightState; wide: (text: string, size: number) => number; keep: (of: string, t: number) => boolean; air?: readonly Emitter[] }
/** The places of the pages. The wells: 10 in a line, 25 lines. The first one is at the first page. */
export const PAGES: readonly [number, number][] = [[-2.5, -3.5], [1.6, -3.5], [5.7, -3.5], [25.5, -1.0]]
const pages = PAGES.map(([x, y]) => `vec2(${x.toFixed(2)}, ${y.toFixed(2)})`)
export function field(o: FieldOptions): Node {
    const grass = grassTextures(), rel = relief({ ...o, pale: () => 1, aura: 1.2 }), ax = (t: number) => axes(o.camera(t))
    return shader({
        name: o.name, camera: (t) => ({ ...o.camera(t), focus: o.focus(t), aperture: 0.035 }), samples: { film: 16, least: 8, most: 56 }, mostLight: 9, tone: 'neutral', exposure: 0.82, glare: 0.10, vignette: 0.34, grain: 0.04, shutter: 1 / 60,
        points: points(o.air ?? [], o.from, o.to),
        uniforms: { ...lights, ...grass.uniforms, ...rel.uniforms, FO: (t) => o.focus(t), E0: (t) => o.camera(t).eye, AR: (t) => ax(t).r, AU: (t) => ax(t).u, AF: (t) => ax(t).f, L0: (t) => o.camera(t).lens, C0: (t) => { const c = o.camera(t).center ?? [0, 0]; return [c[0] / 100, -c[1] / 100] as [number, number] }, sunW: [0.3, 0.4, 0.85], toSun: [0.35, 0.45, 0.82], count: (t) => o.count(t), pagesOn: (t) => [...o.state(t).pages] as [number, number, number, number], needle: (t) => o.state(t).needle, needleOn: (t) => o.state(t).needleOn, opened: (t) => o.state(t).opened, chipOn: (t) => o.state(t).chip, strip: (t) => o.state(t).strip, stripOn: (t) => o.state(t).stripOn },
        textures: { glyph: rel.glyph, ...rel.textures, ...grass.textures },
        glsl: `
        float sunAt(vec2 p, float h); vec3 lampLight(vec2 p);
        ${RELIEF}${COMMON}${GROUND}${BOARD}
        const float P_ = 4.0, MR = 1.32, ZS = 1.15; const vec2 NB = vec2(-2.0, 0.0); const vec3 AMB_ = vec3(1.15, 0.46, 0.05), TEA_ = vec3(0.03, 0.62, 0.72);
        vec2 pageAt(int k) { return k == 0 ? ${pages[0]} : k == 1 ? ${pages[1]} : k == 2 ? ${pages[2]} : ${pages[3]}; }
        float orderOf(vec2 id) { return id.y * 10.0 + mod(id.x - 4.0, 10.0); }
        float thereOf(vec2 id) { if (id.x < -0.5 || id.x > 9.5 || id.y < -0.5 || id.y > 24.5) return 0.0; return smoothstep(0.0, 0.6, opened - orderOf(id)); }
        float onOf(vec2 id) { if (id.x < -0.5 || id.x > 9.5 || id.y < -0.5 || id.y > 24.5) return 0.0; return smoothstep(0.0, 1.4, count - orderOf(id)) * thereOf(id); }
        vec2 idAt(vec2 p) { return vec2(floor((p.x + 18.0) / P_ + 0.5), floor(p.y / P_ + 0.5)); }
        vec2 midOf(vec2 id) { return vec2(id.x * P_ - 18.0, id.y * P_); }
        vec3 moonDir() { return normalize(vec3(0.559, 0.778, 0.287)); }
        vec3 dusk(vec3 d) {
            float e = max(d.z, 0.0); vec3 c = mix(vec3(0.050, 0.090, 0.170), vec3(0.004, 0.010, 0.032), pow(e, 0.40)); c += vec3(0.30, 0.12, 0.07) * exp(-e * 16.0) * 0.22 * (0.5 + 0.5 * dot(normalize(d.xy + 1e-5), normalize(vec2(-0.6, 1.0))));
            vec2 s = d.xy / max(d.z, 0.02) * 24.0; float st_ = hash(floor(s)); c += vec3(0.8, 0.9, 1.0) * step(0.986, st_) * smoothstep(0.30, 0.04, length(fract(s) - 0.5)) * smoothstep(0.05, 0.25, e) * (0.5 + 0.5 * sin(time * 2.0 + st_ * 90.0));
            float m = dot(d, moonDir()), md = length(vec2(dot(d, AR), dot(d, AU)) / max(dot(d, AF), 1e-3) - vec2(dot(moonDir(), AR), dot(moonDir(), AU)) / dot(moonDir(), AF)) + step(dot(d, AF), 0.0) * 9.0, disc = smoothstep(0.0345, 0.0330, md); vec3 mt = vec3(1.0, 0.95, 0.84) * (0.85 + 0.25 * tile(vec3(d.x * 60.0, d.z * 60.0, 1.0)).x); c = mix(c, mt * 1.9, disc); c += vec3(0.35, 0.42, 0.55) * (0.22 * exp(-md * md * 45.0) + 0.6 * exp(-md * md * 450.0));
            float cl = smoothstep(0.05, 0.5, tileFbm(vec3(d.x * 1.8, d.z * 7.0, 0.2 + time * 0.004), 4) + 0.02) * smoothstep(0.0, 0.10, e) * smoothstep(0.6, 0.2, e); return mix(c, vec3(0.06, 0.085, 0.13) + vec3(0.25, 0.28, 0.33) * exp(-(1.0 - m) * 14.0), cl * 0.55);
        }
        /** Light of the lanterns, of the wells and of the strip at a place. */
        vec3 near_(vec3 p) {
            vec3 c = vec3(0.0); for (int k = 0; k < 4; k++) { vec3 l = vec3(pageAt(k) + vec2(1.75, 0.5), 0.45), v = l - p; float r2 = dot(v, v); if (r2 < 60.0) c += vec3(1.0, 0.58, 0.22) * pagesOn[k] * (2.4 / (0.35 + r2)) * smoothstep(60.0, 20.0, r2); }
            vec2 id0 = idAt(p.xy); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 id = id0 + vec2(float(i), float(j)); float on = onOf(id); if (on < 0.01) continue; vec2 v = p.xy - midOf(id); float r = length(v); c += mix(AMB_, TEA_, smoothstep(-0.7, 0.7, v.x)) * on * 0.9 * exp(-max(r - MR, 0.0) * 1.2); }
            if (needle > 0.1) { vec2 v = p.xy - NB; c += mix(AMB_, TEA_, smoothstep(-0.8, 0.8, v.x)) * needleOn * 2.2 * exp(-max(length(v) - 0.6, 0.0) * 0.45) * clamp(needle * 0.2, 0.0, 1.0); }
            if (stripOn > 0.01) { float dx = abs(p.x - NB.x), in_ = smoothstep(strip + 2.0, strip - 2.0, p.y) * step(0.5, p.y); c += mix(AMB_, TEA_, smoothstep(-0.5, 0.5, p.x - NB.x)) * stripOn * in_ * 0.55 * exp(-max(dx - 0.6, 0.0) * 0.8); }
            return c;
        }
        vec3 ground_(vec3 o, vec3 d, float t) {
            vec3 g = o + d * t; vec2 q = g.xy; float wide = footprint(t) / max(-d.z, 0.05), nz = tile(vec3(q * 0.9, 1.0)).x + 0.6 * tile(vec3(q * 3.1, 2.0)).x; vec3 lit = vec3(0.055, 0.080, 0.130) + near_(vec3(q, 0.1)), base = mix(vec3(0.030, 0.070, 0.016), vec3(0.14, 0.21, 0.05), smoothstep(-0.4, 0.5, nz)); vec3 c = base * lit * 1.3;
            c += vec3(0.5, 0.65, 0.85) * 0.10 * smoothstep(0.35, 0.6, tile(vec3(q * vec2(6.0, 2.0), 3.0)).x) * smoothstep(40.0, 8.0, t);
            float s = box2(q - vec2(0.0, 48.0), vec2(21.0, 50.5), 1.5); if (s < 0.0) c *= 1.0 - 0.35 * chipOn; c = mix(c, vec3(0.012, 0.014, 0.018), smoothstep(wide, -wide, abs(s) - 0.40) * chipOn); c += vec3(0.16, 0.30, 0.40) * exp(-abs(s + 0.45) * 4.0) * 0.5 * chipOn;
            for (int k = 0; k < 4; k++) { if (pagesOn[k] < 0.01) continue; vec2 pq = turn(q - pageAt(k), 0.22 - 0.12 * float(k)); if (max(abs(pq.x), abs(pq.y)) > 2.2) continue; float pd = box2(pq, vec2(0.95, 1.25), 0.03), ln = step(0.5, fract(pq.y * 3.9)) * smoothstep(0.02, 0.0, abs(pq.x) - 0.76 + 0.4 * hash(vec2(floor(pq.y * 3.9), 2.0 + float(k))) * step(0.0, pq.x)) * step(abs(pq.y), 1.05); c *= 1.0 - 0.7 * pagesOn[k] * smoothstep(0.30, 0.0, pd); vec3 pl = vec3(0.10, 0.13, 0.19) + near_(vec3(q, 0.15)) * 0.95; c = mix(c, mix(vec3(0.86, 0.80, 0.68), vec3(0.14, 0.11, 0.09), ln * 0.8) * pl, smoothstep(wide, -wide, pd) * pagesOn[k]); }
            vec2 id = idAt(q), f = q - midOf(id); float there = thereOf(id), rr = length(f), on = onOf(id), M_ = MR * sqrt(there);
            if (there > 0.01 && rr < M_ + 0.25) {
                c = mix(c, vec3(0.80, 0.78, 0.72) * (vec3(0.06, 0.09, 0.14) + mix(AMB_, TEA_, step(0.0, f.x)) * on * 0.8), smoothstep(M_ + 0.22, M_ + 0.16, rr));
                if (rr < M_) { float a = dot(d.xy, d.xy), b = dot(f, d.xy), c0 = rr * rr - M_ * M_, tt = (-b + sqrt(max(b * b - a * c0, 0.0))) / max(a, 1e-6), dep = min(-d.z * tt, 60.0), px = wide * 1.2, ring_ = mix(smoothstep(0.30, 0.05, abs(fract(dep / 0.34) - 0.5)), 0.45, smoothstep(0.1, 0.5, px)); float hx = f.x + d.x * tt; vec3 hc = mix(AMB_, TEA_, smoothstep(-0.04, 0.04, hx)); c = mix(vec3(0.010, 0.020, 0.026) + vec3(0.03, 0.06, 0.07) * ring_ * exp(-dep * 0.3), hc * (0.35 + 1.35 * ring_) * exp(-dep * 0.06), on); }
            }
            return c;
        }
        vec3 cellsOf(float u, float s, float px) { vec2 g2 = vec2(u * 8.0 / 0.64, s / 0.08), f2 = abs(fract(g2) - 0.5); float p2 = px / 0.08, in2 = mix(smoothstep(0.42 + p2, 0.33 - p2, max(f2.x, f2.y)), 0.62, smoothstep(0.35, 1.2, p2)), wv = fract(s * 0.035 - time * 0.22) * 6.0 - 3.0, run = 0.62 + 0.85 * exp(-wv * wv) + 0.16 * sin(floor(g2.x) * 2.4 + floor(g2.y) * 5.1); return mix(vec3(0.006, 0.012, 0.016), (u < 0.0 ? AMB_ * 1.25 : TEA_ * 1.35) * run, in2); }
        vec3 light(Ray ray) {
            vec3 d = ray.direction, o = ray.origin, lo, ld; board(o, d, FO, lo, ld); Rel r; r.id = -1; r = relHit(lo, ld, 0); vec3 bg = vec3(0.0); bool clear_ = r.id < 0 || r.a < 0.99 || r.kind > 4.5 && r.kind < 5.5 || r.kind > 8.5;
            if (clear_) {
                float tg = d.z < -0.003 ? -o.z / d.z : 1e5, t = tg; if (tg > 500.0) bg = dusk(d); else bg = mix(ground_(o, d, tg), dusk(normalize(vec3(d.xy, 0.02))) * 0.6 + vec3(0.004, 0.012, 0.022), 1.0 - exp(-tg * 0.0075));
                // The model is a block in the corner.
                Hit m = hitBox(ray, vec3(-30.0, -1.0, 0.0), vec3(-22.6, 4.0, 2.4)); if (m.found && m.t < t && chipOn > 0.5) { float sl = smoothstep(0.22, 0.12, abs(fract(m.p.x) - 0.5)) * smoothstep(0.9, 0.7, abs(m.p.z - 1.2)) * step(0.5, abs(m.n.y)); bg = vec3(0.03, 0.033, 0.04) * 0.5 + vec3(1.0, 0.75, 0.42) * sl * 2.2; t = m.t; }
                // Lanterns.
                for (int k = 0; k < 4; k++) { if (pagesOn[k] < 0.01) continue; vec2 c = pageAt(k) + vec2(1.75, 0.5); vec3 w = vec3(c, 0.5) - o; float al = dot(w, d), m2 = dot(w, w) - al * al; bg += vec3(1.0, 0.56, 0.20) * pagesOn[k] * 0.10 * exp(-m2 * 2.2) * step(0.0, al) * step(al, t + 1.0); if (m2 > 0.9 || al < 0.0) continue; Hit b1 = hitBox(ray, vec3(c - 0.27, 0.0), vec3(c + 0.27, 0.09)), b2 = hitBox(ray, vec3(c - 0.20, 0.09), vec3(c + 0.20, 0.72)), b3 = hitBox(ray, vec3(c - 0.27, 0.72), vec3(c + 0.27, 0.84)), b4 = hitBox(ray, vec3(c - 0.10, 0.84), vec3(c + 0.10, 0.96)); if (b2.found && b2.t < t) { vec2 u = abs(b2.n.x) > 0.5 ? vec2(b2.p.y - c.y, b2.p.z) : vec2(b2.p.x - c.x, b2.p.z); float fl = exp(-u.x * u.x * 49.0 - (u.y - 0.34 - 0.02 * sin(time * 9.0 + float(k))) * (u.y - 0.34 - 0.02 * sin(time * 9.0 + float(k))) * 17.6), fr_ = smoothstep(0.165, 0.18, abs(u.x)); bg = mix(vec3(1.0, 0.52, 0.16) * (0.75 + 3.4 * fl), vec3(0.015, 0.013, 0.012), fr_) * pagesOn[k] + bg * (1.0 - pagesOn[k]); t = b2.t; } for (int j = 0; j < 3; j++) { Hit h = b1; if (j == 1) h = b3; if (j == 2) h = b4; if (h.found && h.t < t + 0.001) { bg = mix(bg, vec3(0.020, 0.019, 0.020) * (0.6 + 1.2 * max(h.n.z, 0.0)) + vec3(0.25, 0.12, 0.04) * (j == 1 ? step(h.n.z, -0.5) : 0.1), pagesOn[k]); t = h.t; } } }
                // The row of one token: 16 cells wide and 3,584 long, one for each of the 57,344 numbers. Keys are amber, values are teal. It comes out of the well and has no end that one sees.
                if (stripOn > 0.01) {
                    vec3 best = vec3(0.0); float bt = t, ok = 0.0; { float k = (ZS - o.z) / d.z; vec3 p = o + d * k; float y0 = NB.y + 1.0; if (k > 0.0 && k < bt && abs(p.x - NB.x) < 0.64 && p.y > y0 && p.y < y0 + strip) { best = cellsOf(p.x - NB.x, p.y - y0 + 8.0, footprint(k) / max(abs(d.z), 0.06)); best += vec3(1.0, 0.9, 0.7) * 1.6 * exp(-(y0 + strip - p.y) * 2.5); best *= exp(-max(k - 20.0, 0.0) * 0.006); bt = k; ok = 1.0; } else if (k > 0.0 && k < t && p.y > y0 && p.y < y0 + strip) { float e = abs(p.x - NB.x) - 0.64; bg += mix(AMB_, TEA_, step(NB.x, p.x)) * stripOn * 0.10 * exp(-e * 2.4) * exp(-k * 0.02); } }
                    { float k = (NB.y - o.y) / d.y; vec3 p = o + d * k; if (k > 0.0 && k < bt && abs(p.x - NB.x) < 0.64 && p.z > -2.0 && p.z < ZS - 1.0) { best = cellsOf(p.x - NB.x, p.z + 4.0, footprint(k)); bt = k; ok = 1.0; } }
                    { vec2 c2 = vec2(NB.y + 1.0, ZS - 1.0), oc = o.yz - c2; float a = dot(d.yz, d.yz), b = dot(oc, d.yz), c0 = dot(oc, oc) - 1.0, di = b * b - a * c0; if (di > 0.0) { for (int s_ = 0; s_ < 2; s_++) { float k = (-b + (s_ == 0 ? -1.0 : 1.0) * sqrt(di)) / a; vec3 p = o + d * k; if (k > 0.0 && k < bt && abs(p.x - NB.x) < 0.64 && p.y < c2.x && p.z > c2.y) { best = cellsOf(p.x - NB.x, 4.0 + ZS + atan(p.z - c2.y, c2.x - p.y), footprint(k)); bt = k; ok = 1.0; } } } }
                    bg = mix(bg, best, ok * stripOn); if (ok > 0.5) t = bt;
                }
                // A needle of light: the memory of one text.
                { float tn = dot(NB - o.xy, d.xy) / dot(d.xy, d.xy); vec3 pn = o + d * tn; float dn = length(pn.xy - NB); if (tn > 0.0 && tn < t + 1.0 && pn.z > -0.2 && needle > 0.1) { float top = smoothstep(needle + 0.3, needle - 1.5, pn.z), rg = 0.65 + 0.35 * smoothstep(0.30, 0.10, abs(fract(pn.z / 0.42) - 0.5)), hf = smoothstep(-0.06, 0.06, dot(pn.xy - NB, vec2(1.0, 0.0))); bg += needleOn * top * (mix(AMB_ * 1.5, TEA_ * 1.7, hf) * 1.5 * smoothstep(0.62, 0.35, dn) * rg + mix(AMB_, TEA_, smoothstep(-0.8, 0.8, pn.x - NB.x)) * 0.34 * exp(-dn * 0.55)); } }
                // Light stands over each well: 25 lines of them, from back to front. Near light covers what is far.
                if (count > 3.5 || needleOn < 0.6) for (int k = 24; k >= 0; k--) { float y = float(k) * P_, tt = (y - o.y) / d.y; if (tt < 0.5 || tt > t) continue; vec3 p = o + d * tt; if (p.z < 0.0 || p.z > 34.0) continue; float ix = floor((p.x + 18.0) / P_ + 0.5), dx = p.x - (ix * P_ - 18.0), on = onOf(vec2(ix, float(k))); if (on < 0.01) continue; float fade_ = exp(-max(tt - 14.0, 0.0) * 0.035), al = on * exp(-dx * dx * 0.95) * exp(-p.z * 0.075) * smoothstep(34.0, 10.0, p.z) * (0.80 + 0.20 * sin(time * 3.0 + ix * 3.0 + float(k))); bg = mix(bg, mix(AMB_, TEA_, smoothstep(-0.16, 0.16, dx)) * (0.55 + 0.5 * exp(-p.z * 0.35)) * (0.35 + 0.65 * fade_), al * (0.10 + 0.40 * fade_)); }
                // Grass that stands, with moon light and dew: far lines, then near ones.
                for (int k = 37; k >= 0; k--) { float st_ = k > 23 ? 1.05 : 0.35, iy = floor(o.y / st_) + 1.0 + (k > 23 ? float(k - 24) + 8.0 : float(k)), y = iy * st_ + 0.07 * sin(iy * 2.4), tt = (y - o.y) / d.y; if (d.y < 0.02 || tt < 0.02) continue; float wx = (o + d * tt).x; y += (k > 23 ? 0.40 : 0.15) * (sin(wx * 0.9 + iy * 2.1) + 0.5 * sin(wx * 2.7 + iy * 0.7)); tt = (y - o.y) / d.y; if (tt < 0.05 || tt > t) continue; vec3 p = o + d * tt; float tall = 0.78 + 0.30 * sin(wx * 1.7 + iy * 1.9) * sin(wx * 0.61 + iy); if (p.z < -0.02 || p.z > 1.15) continue; vec2 id = idAt(p.xy), f = p.xy - midOf(id); if (length(f) < MR * sqrt(thereOf(id)) + 0.22) continue; float skip = 0.0; for (int j = 0; j < 4; j++) { vec2 pq = turn(p.xy - pageAt(j), 0.22 - 0.12 * float(j)); if (pagesOn[j] > 0.2 && box2(pq, vec2(1.0, 1.3), 0.1) < 0.0) skip = 1.0; } if (skip > 0.5) continue;
                    float sc = k > 23 ? 2.0 : 2.4; vec4 b = blades(vec2(p.x * sc + hash(iy + 3.0) * 8.0 + (0.07 * sin(time * 1.3 + p.x * 1.1 + iy * 0.4)) * p.z * sc, p.z * sc / max(tall, 0.5) * 0.95 + 0.04), iy); b *= smoothstep(-0.02, 0.10 + 0.10 * hash(vec2(floor(wx * 9.0), iy)), p.z); if (b.a < 0.02) continue; vec3 alb = b.rgb / max(b.a, 1e-3), L_ = vec3(0.060, 0.085, 0.140) * (0.60 + 0.75 * p.z) + near_(p) * 0.62; vec3 g = alb * vec3(0.75, 1.0, 0.9) * L_ * 1.5 + vec3(0.10, 0.14, 0.20) * smoothstep(0.25, 0.75, p.z) * smoothstep(0.25, 0.6, alb.g) * 0.30;
                    vec2 dc = vec2(p.x * 15.0 + iy * 3.1, p.z * 15.0), di = floor(dc); float dh = hash(di + iy); if (dh > 0.955) g += (vec3(0.75, 0.92, 1.2) * 0.8 + near_(p) * 1.2) * smoothstep(0.34, 0.0, length(fract(dc) - 0.5)) * (0.35 + 0.65 * sin(time * 1.7 + dh * 400.0)) * step(0.5, b.a);
                    bg = mix(bg, mix(g, bg, 1.0 - exp(-tt * 0.0)), b.a * (k > 23 ? smoothstep(26.0, 14.0, tt) : 1.0)); }
                float mist = exp(-max(o.z + d.z * min(t, 120.0) * 0.5, 0.0) * 0.25) * (1.0 - exp(-min(t, 160.0) * 0.006)); bg = mix(bg, vec3(0.030, 0.060, 0.090), mist * 0.35);
                vec2 at_ = lo.xy + ld.xy * (-lo.z / ld.z); vec3 emit; vec2 bump; vec4 pr = relPrint(vec3(at_, 0.0), 0, emit, bump); bg *= 1.0 - 0.75 * nearInk * nearInk; bg = mix(bg, vec3(0.86, 0.95, 1.0) * 1.4, pr.a) + emit;
            }
            if (r.id >= 0) bg = relShade(r, normalize(ld), 0, bg, 0.0);
            return bg;
        }`,
    })
}
