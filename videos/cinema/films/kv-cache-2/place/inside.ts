// Inside of the large shaft: down past 2,743 rings to the model, and up to a coin of sky. A closed form: no steps.
import { shader, type Node } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { points, type Emitter } from './air'
import { COMMON, GROUND, SHAFT } from './common'
import { grassTextures } from './grass'
import { lights } from './light'
import { axes, BOARD, shaftTextures, shaftUniforms, type MouthState, type Pose } from './mouth'
import { relief, RELIEF, type ReliefOptions } from './relief'

/** `fresh`: how many rings are after `freshBase`, and the seconds since the last one. `crown`: how bright the first rings are. `wave`: the ring where light is that goes along the shaft. */
export type InsideState = MouthState & { fresh: number; freshAt: number; freshBase: number; crown: number; crownN: number; wave: number; /** How dark the wall is, but for the last ring, and from which ring on it has answered. */ dusk: number; reach: number }
export interface InsideOptions { name: string; table: Tabletop; from: number; to: number; camera: (t: number) => Pose & { roll?: number }; /** How long the picture is as a lens. */ state: (t: number) => InsideState; wide: (text: string, size: number) => number; keep?: (of: string, t: number) => boolean; air?: readonly Emitter[]; extra?: ReliefOptions['extra']; fx?: ReliefOptions['fx'] }
export function inside(o: InsideOptions): Node {
    const grass = grassTextures(), rel = relief({ ...o, pale: () => 1, aura: 1.7 }), ax = (t: number) => axes(o.camera(t))
    return shader({
        name: o.name, camera: (t) => ({ ...o.camera(t), focus: 26, aperture: 0.010 }), samples: { film: 16, least: 8, most: 64 }, mostLight: 9, tone: 'neutral', exposure: 0.74, glare: 0.105, vignette: 0.36, grain: 0.04, shutter: 1 / 60,
        points: points(o.air ?? [], o.from, o.to),
        uniforms: { ...lights, ...grass.uniforms, ...rel.uniforms, ...shaftUniforms(o.state), fresh: (t) => o.state(t).fresh, freshAt: (t) => o.state(t).freshAt, freshBase: (t) => o.state(t).freshBase, crown: (t) => o.state(t).crown, crownN: (t) => o.state(t).crownN, wave: (t) => o.state(t).wave, dusk: (t) => o.state(t).dusk, reach: (t) => o.state(t).reach, beam: (t) => Math.min(1, -o.camera(t).eye[2] / 900) * 0.030, rush: (t) => Math.abs(o.camera(t + 0.004).eye[2] - o.camera(t - 0.004).eye[2]) / 0.008 / 60 * 0.8, E0: (t) => o.camera(t).eye, AR: (t) => ax(t).r, AU: (t) => ax(t).u, AF: (t) => ax(t).f, L0: (t) => o.camera(t).lens, C0: (t) => { const c = o.camera(t).center ?? [0, 0]; return [c[0] / 100, -c[1] / 100] as [number, number] }, sunW: [0.24, 0.14, 0.96], toSun: [0.35, 0.45, 0.82] },
        textures: { glyph: rel.glyph, ...rel.textures, ...shaftTextures(), ...grass.textures },
        glsl: `
        float sunAt(vec2 p, float h); vec3 lampLight(vec2 p);
        ${RELIEF}${COMMON}${GROUND}${BOARD}${SHAFT}
        const float RI = 22.9;
        vec3 skyCoin(vec3 o, vec3 d, vec3 p) {
            float an = atan(p.y, p.x); vec3 c = heaven(d, sunW) * 1.25; float cl = smoothstep(0.0, 0.35, tileFbm(vec3(d.xy * 2.2, 0.3 + time * 0.004), 5) + 0.08); c = mix(c, vec3(1.5, 1.45, 1.35), cl * 0.6);
            for (int k = 0; k < 2; k++) { vec4 b = blades(vec2(an * 24.19155 + float(k) * 3.1 + 0.06 * sin(time * 1.4 + an * 40.0) * p.z, p.z * (1.0 - 0.25 * float(k)) + 0.05), float(k) + 2.0); c = mix(c, b.rgb / max(b.a, 1e-3) * (SUN * 0.4 + SKY * 1.2), b.a); }
            return c;
        }
        vec3 wallAt(vec3 o, vec3 d) {
            float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), c0 = dot(o.xy, o.xy), tw = (-b + sqrt(max(b * b - a * (c0 - R * R), 0.0))) / max(a, 1e-8), ti = (-b + sqrt(max(b * b - a * (c0 - RI * RI), 0.0))) / max(a, 1e-8); vec3 p = o + d * tw, q = o + d * ti, glow = vec3(1.0, 0.80, 0.50), aqua = vec3(0.15, 0.60, 0.64);
            vec3 n = vec3(-normalize(p.xy), 0.0); float wide = max(footprint(tw) / max(abs(dot(d, n)), 0.015), rush), depth = -p.z, i = floor(depth / PITCH), f = fract(depth / PITCH), ang = atan(p.y, p.x) / 6.28318, turn_ = turnOf(p.xy), lane0 = fract(turn_ * SIDES_); bool isKey = p.x < 0.0; vec3 halfT = isKey ? vec3(0.66, 0.30, 0.05) : vec3(0.08, 0.52, 0.60);
            float fast = smoothstep(0.5, 8.0, rush); vec3 st = ringState(i, turn_); if (i >= freshBase) { float k = i - freshBase; st = vec3(step(k, fresh - 0.5), k > fresh - 1.5 && k < fresh - 0.5 ? exp(-freshAt * 2.2) * 1.1 + 0.5 * smoothstep(4.9, 4.3, freshAt) : 0.15 * step(k, fresh - 0.5), 0.0); }
            float dead = st.z, detail = clamp(PITCH / wide * 0.30 - 0.25, 0.0, 1.0), detail2 = clamp(0.4 / wide - 0.2, 0.0, 1.0), flat_ = footprint(tw) / 5.39, lane = 0.5 - abs(lane0 - 0.5), post = smoothstep(0.011 + flat_, 0.003, lane) * clamp(0.02 / (flat_ + 0.004), 0.12, 1.0), panel = smoothstep(0.03, 0.06 + flat_, lane), shelf = mix(0.62, smoothstep(0.42, 0.36, abs(f - 0.5)), detail), pane = panel * shelf;
            float l = max(dot(n, sunW), 0.0), sn = sunIn(p, sunW), open_ = R * R / (R * R + depth * depth * 0.22), run = 0.10 + 0.60 * exp(-depth / 220.0) + 0.34 * exp(-depth / 1500.0);
            vec3 base = chalk(vec2(ang * 150.0, p.z), 3.0, max(footprint(tw), rush)), c = base * (SUN * l * sn * 0.50 + (SKY * 0.75 + BOUNCE * 0.35) * open_ + vec3(0.030, 0.052, 0.056) * (0.25 + exp(-depth / 700.0)));
            // The real numbers of this token and this layer. When the camera is fast they are streaks: one token of 24.
            float k2 = floor(lane0 * 2.0); ivec2 at_ = ivec2(int(clamp(floor(turn_ * SIDES_), 0.0, 27.0)), int(clamp(i, 0.0, 2742.0))); vec4 cells = texelFetch(rings, at_, 0), far4 = texelFetch(rings, ivec2(at_.x, clamp(at_.y / 24 * 24, 0, 2742)), 0);
            float v = isKey ? (k2 < 0.5 ? cells.x : cells.y) : (k2 < 0.5 ? cells.z : cells.w), vs = isKey ? (k2 < 0.5 ? far4.x : far4.y) : (k2 < 0.5 ? far4.z : far4.w), half_ = fract(lane0 * 2.0), inCell = smoothstep(0.04, 0.08 + flat_ * 2.0, min(half_, 1.0 - half_)) * mix(1.0, smoothstep(0.44, 0.40, abs(f - 0.5)), detail); if (i >= freshBase + 1.0) { cells = vec4(0.0); v = 0.0; }
            vec3 store_ = mix(halfT * mix(0.50, 0.30, fast) + (isKey ? keyCol(vs) : valCol(vs)) * 0.95 * inCell * (1.0 - detail2), (isKey ? keyCol(v) : valCol(v)) * 1.7 + halfT * 0.16, 0.85 * detail2 * inCell);
            c = mix(c, c * mix(isKey ? vec3(0.30, 0.19, 0.08) : vec3(0.09, 0.24, 0.27), vec3(0.5, 0.38, 0.18), min(st.y, 1.0)) + (isKey ? vec3(0.016, 0.007, 0.001) : vec3(0.001, 0.012, 0.014)) + store_ * (0.70 * run + 0.22 * sn * l * 2.0 + 0.16 * open_ + 0.10 + 0.75 * plugOn * exp(-max(plug - depth, 0.0) / 26.0)) * st.x * (1.0 - 0.6 * min(st.y, 1.0)), pane * 0.94);
            c *= mix(1.0, 0.42, fast); c += halfT * 0.9 * pow(0.5 + 0.5 * cos(ang * 18.85 + 1.3), 14.0) * 0.16 * run * (1.0 - dead);
            c += vec3(0.40, 0.85, 0.86) * post * (0.17 * run + 0.05) * (0.5 + 0.5 * st.x) * (1.0 - 0.9 * dead);
            // The glass of the rings stands out of the wall: its planes and its inner edge.
            float za = -q.z / PITCH, zw = -p.z / PITCH, cross_ = abs(floor(za) - floor(zw)), share = mix(clamp(abs(za - zw), 0.0, 1.0), min(cross_, 1.0), detail); float ip = floor(min(za, zw)) + 1.0; vec3 sp = ringState(min(ip, i), turn_);
            vec3 plane_ = mix(aqua, halfT * 1.3, 0.75) * (0.10 + 0.55 * run + 0.4 * open_) * (0.30 + 0.70 * st.x) + glow * st.y * 0.7; c = mix(c, c * mix(vec3(0.55, 0.80, 0.80), vec3(0.8, 0.95, 0.95), fast) + plane_ * mix(0.40, 0.12, fast) * (1.0 - 0.9 * dead), share * 0.7);
            float fe = abs(fract(za + 0.5) - 0.5) * PITCH, wi = max(footprint(ti) / max(abs(dot(d, vec3(-normalize(q.xy), 0.0))), 0.015), rush), edge = mix(0.07, smoothstep(0.050 + wi * 0.6, 0.015, fe) * clamp(0.10 / (wi + 0.02), 0.25, 1.0), clamp(PITCH / wi * 0.35 - 0.3, 0.0, 1.0)), ie = floor(za + 0.5); vec3 se = ringState(ie, turn_);
            float hundred = smoothstep(0.006 + rush * 0.006 + wi * 0.012, 0.0, abs(fract(za / 100.0 + 0.5) - 0.5)) * step(50.0, za) * clamp(0.02 / (rush * 0.010 + 0.006), 0.2, 1.0) ;
            c = mix(c, c * 0.05 + vec3(0.003, 0.005, 0.007), dead);
            c += (mix(vec3(0.52, 0.98, 0.98), halfT * 1.6, 0.45) * edge * (0.60 * run + 0.16 * sn + 0.12 * open_ + 0.05) * (0.40 + 0.60 * se.x) + mix(vec3(0.50, 0.95, 0.95), halfT * 1.6, 0.35) * hundred * (0.30 + 1.5 * run) * mix(1.0, 0.6, fast) + glow * 1.4 * edge * se.y) * (1.0 - 0.95 * dead) + vec3(0.05, 0.085, 0.09) * edge * dead;
            // The wall is dark, but for the last ring. Where the query was, the rings have answered.
            c *= 1.0 - dusk * step(i, freshBase - 0.5) * mix(0.90, 0.30, smoothstep(-3.0, 3.0, i - reach)); { float under = freshBase - depth / PITCH; c += dusk * (step(freshBase - 0.5, i) * (halfT * 3.2 * pane + vec3(2.4, 1.7, 0.8) * edge) * (0.8 + 0.3 * sin(time * 5.0)) + halfT * 0.7 * exp(-max(under, 0.0) * 0.55) * (0.3 + pane)); }
            // The first rings, and a light that goes along the shaft.
            c *= 1.0 - 0.78 * min(crown, 1.0) * step(crownN, i) * exp(-depth / 60.0);
            if (i < crownN) c += (halfT * 1.5 * pane + vec3(0.7, 1.2, 1.2) * edge) * crown * (0.75 + 1.6 * exp(-pow(fract(turn_ * 2.0 - time * 0.30 + i * 0.06) * 5.0, 2.0)));
            if (wave >= 0.0) { float w2 = 2.0 + 0.045 * abs(depth + o.z) / PITCH, fr2 = (depth / PITCH - wave) / w2; c += vec3(3.4, 2.1, 0.8) * exp(-fr2 * fr2) * (0.5 + 0.9 * pane + 1.2 * edge) * smoothstep(2743.5, 2741.0, wave) * smoothstep(0.0, 4.0, wave); }
            // Where the dark is now, the glass burns out: a red edge.
            if (gone > 0.02 && gold < 0.001) { float front = gone + 3.0 - depth / PITCH, w_ = 1.2 + 0.014 * abs(depth + o.z) / PITCH * 1.0; float fl = exp(-abs(front) / w_) * step(0.5, gone) * step(gone, 2739.5); c += vec3(1.0, 0.22, 0.05) * fl * (0.9 + 2.2 * edge + 0.6 * pane) * 1.1; c += vec3(1.0, 0.30, 0.08) * exp(-max(-front, 0.0) / (w_ * 6.0)) * step(front, 0.0) * 0.16; }
            // Light that runs in the edges of the glass: one feels the speed by it.
            { float col_ = fract(ang) * 28.0 * 5.0, k = floor(col_), h1 = hash(vec2(k, 3.0)), len = 26.0 + rush * 2.2, gap = 120.0 + 190.0 * hash(vec2(k, 7.0)), u = fract((p.z + h1 * 900.0) / gap) * gap / len; float gl = smoothstep(0.0, 0.5, u) * smoothstep(1.0, 0.5, u) * smoothstep(0.5, 0.2 - 0.0, abs(fract(col_) - 0.5) * (1.0 + 1.5 / (1.0 + flat_ * 6.0))) * step(0.45, h1); c += mix(vec3(0.45, 0.95, 0.95), halfT * 1.7, 0.7) * gl * smoothstep(0.4, 4.0, rush) * (0.22 + 0.75 * run + 0.30 * st.x) * (1.0 - 0.45 * dead); }
            // The light goes round: one line of it down the whole shaft.
            float run_ = gold > 0.001 && gold < 0.995 ? gold * 1.02 : sweep; if (run_ >= 0.0 && run_ < 1.03) { float fr_ = abs(run_ - turn_) * 75.4; c += vec3(1.0, 0.55, 0.16) * (gold > 0.001 ? smoothstep(2.9, 3.1, depth / PITCH) : 1.0) * (3.2 * smoothstep(0.55 + footprint(tw), 0.0, fr_) + 0.8 * exp(-fr_ * 0.12)) * (0.5 + 0.5 * pane + edge); }
            float foot_ = plug - depth; c += glow * plugOn * GLOW * (0.42 * exp(-foot_ / 9.0) * (0.25 + 1.6 * edge + 0.3 * share) + 0.12 * exp(-foot_ / 60.0) * (0.4 + edge)) * (1.0 - 0.75 * dead);
            { float chase = mix(1.0, 0.2 + 1.9 * pow(0.5 + 0.5 * cos(6.28318 * (ang - time * 0.7)), 4.0), spin); c += vec3(1.0, 0.70, 0.34) * plugOn * GLOW * chase * smoothstep(0.34, 0.04, abs(fract(ang * 28.0) - 0.5)) * exp(-max(foot_, 0.0) / 4.2) * (0.35 + 1.4 * edge + 0.5 * pane) * 0.8; }
            c = mix(c, vec3(1.0, 0.40, 0.012) * (0.25 + 0.45 * exp(-depth / 240.0) + 0.35 * sn * l + 0.35 * edge) * (0.70 + 0.30 * pane), 0.66 * min(st.y, 1.0));
            float air = 1.0 - exp(-tw * 0.0020); return mix(c, mix(vec3(0.004, 0.014, 0.018), vec3(0.12, 0.28, 0.32), 0.10 + 0.6 * exp(-depth / 300.0)) * (1.0 - 0.96 * dark_), air * 0.5);
        }
        vec3 tube(vec3 o, vec3 d) {
            float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), tw = (-b + sqrt(max(b * b - a * (dot(o.xy, o.xy) - R * R), 0.0))) / max(a, 1e-8); vec3 p = o + d * tw;
            if (p.z > 0.0) { if (d.z > 0.0) return skyCoin(o, d, p); vec3 g = o + d * (-o.z / d.z); return length(g.xy) < R + 1.0 ? chalk(g.xy, 9.0, 0.05) * (SUN * 0.5 + SKY) : turfAt(g.xy * 0.7) * vec3(1.1, 1.0, 0.95) * (SUN * 0.5 + SKY * 1.1); }
            // The model: turned graphite, and the glass is in it as a mirror that is not quite smooth.
            if (p.z < -plug) { vec3 g = o + d * ((-plug - o.z) / d.z); float r = length(g.xy), turned = 0.5 + 0.5 * sin(r * 42.0 + 3.0 * tile(vec3(r * 0.4, 1.0, 2.0)).x), wide_ = footprint(length(g - o)); turned = mix(turned, 0.5, smoothstep(0.02, 0.10, wide_)); vec2 rough = (vec2(random(7), random(8)) - 0.5) * 0.13; vec3 rd = normalize(vec3(d.xy + rough, max(-d.z, 0.02))); float fr = 0.05 + 0.75 * pow(1.0 - abs(d.z), 3.0); return plugTop(g.xy, 1.0) * (1.0 + 0.25 * turned) + min(wallAt(vec3(g.xy * 0.999, -plug + 0.02), rd), vec3(1.6)) * fr * (0.55 + 0.35 * turned) * smoothstep(0.12, 0.40, length(d.xy)); }
            return wallAt(o, d);
        }
        vec3 light(Ray ray) {
            vec3 d = ray.direction, o = ray.origin, lo, ld; board(o, d, 14.0, lo, ld); Rel r; r.id = -1; r = relHit(lo, ld, 0); vec3 bg = vec3(0.0); bool clear_ = r.id < 0 || r.a < 0.99 || r.kind > 4.5 && r.kind < 5.5 || r.kind > 8.5;
            if (clear_) {
                bg = tube(o, d);
                // The sky is a coin: its light comes down the axis.
                if (d.z > 0.2) { float a2 = dot(d.xy, d.xy) / (d.z * d.z); bg += vec3(0.62, 0.80, 1.0) * beam / (a2 * 60.0 + 0.022); }
                // Sun in the air of the shaft, in some steps.
                float s = 0.0; for (int k = 0; k < 6; k++) { vec3 p = o + d * (float(k) + random(5)) * 9.0; if (p.z < 0.0 && length(p.xy) < R) s += sunIn(p, sunW); } bg += vec3(1.0, 0.92, 0.75) * s * 0.030 * (1.0 - 0.85 * dark_);
                vec2 at_ = lo.xy + ld.xy * (-lo.z / ld.z); vec3 emit; vec2 bump; float open_; vec4 pr = relPrint(vec3(at_, 0.0), 0, emit, bump); vec3 sh = relShadow(vec3(at_, 0.0), 0, -1, open_); bg *= mix(0.55, 1.0, (sh.r + sh.g + sh.b) / 3.0);
                bg *= (1.0 - 0.30 * nearWord * nearWord * (3.0 - 2.0 * nearWord)) * (1.0 - 0.80 * nearInk * nearInk); bg = mix(bg + irr * 0.5, pr.rgb * 1.5, pr.a) + emit;
            }
            if (r.id >= 0) bg = relShade(r, normalize(ld), 0, bg, 0.0);
            return bg;
        }`.replace(/dark_/g, 'clamp(gone / 2740.0 - gold, 0.0, 1.0)'),
    })
}
