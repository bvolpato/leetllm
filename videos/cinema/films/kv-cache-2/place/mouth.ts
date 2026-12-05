// The large shaft from above, in its meadow. What is said is cut in the turf, down to the chalk.
import { numbers, shader, type Node } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { RINGS } from '../lib/data'
import { COMMON, GROUND, SHAFT } from './common'
import { grassTextures } from './grass'
import { points, type Emitter } from './air'
import { FLY, flight } from './fly'
import { lights, wallLights } from './light'
import { relief, RELIEF, type ReliefOptions } from './relief'

type V3 = [number, number, number]
export interface Pose { eye: V3; target: V3; lens: number; /** Where the target is on the picture. */ center?: [number, number] }
export interface MouthState { glow?: number; fill: number; sweep: number; gone: number; gold: number; plug: number; plugOn: number; oneRing: number; /** Seconds since the first ring closes. Without it, all are there. */ closing?: number; /** The slots run round. */ spin?: number }
export interface MouthOptions { name: string; table: Tabletop; from: number; to: number; /** The camera at rest: there the layout is exact. */ rest: Pose | ((t: number) => Pose); camera: (t: number) => Pose; sun: V3; state: (t: number) => MouthState; wide: (text: string, size: number) => number; keep?: (of: string, t: number) => boolean; board?: number; air?: readonly Emitter[]; fly?: Parameters<typeof flight>; extra?: ReliefOptions['extra'] }
export const shaftTextures = () => ({ rings: numbers.packed(RINGS.data, { type: 'i8', scale: 1 / 127, channels: 4, size: [28, 2743], smooth: false }) })
export const shaftUniforms = (state: (t: number) => MouthState) => Object.fromEntries((['fill', 'sweep', 'gone', 'gold', 'plug', 'plugOn', 'oneRing', 'closing', 'spin'] as const).map((k) => [k, (t: number) => state(t)[k] ?? (k === 'spin' ? 0 : -1)]))
/** Axes of a camera at rest. */
export function axes({ eye, target }: Pose): { r: V3; u: V3; f: V3 } { const d = target.map((v, i) => v - eye[i]!) as V3, l = Math.hypot(...d), f = d.map((v) => v / l) as V3, q = Math.hypot(f[0], f[1]), r: V3 = [f[1] / q, -f[0] / q, 0], u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; return { r, u, f } }
const norm = (v: V3): V3 => { const l = Math.hypot(...v); return v.map((x) => x / l) as V3 }
export const boardUniforms = (rest: Pose | ((t: number) => Pose), sun: V3) => { const at = (t: number) => (typeof rest === 'function' ? rest(t) : rest), s = norm(sun), dot = (a: V3) => a[0] * s[0] + a[1] * s[1] + a[2] * s[2], ax = (t: number) => axes(at(t)); return { E0: (t: number) => at(t).eye, AR: (t: number) => ax(t).r, AU: (t: number) => ax(t).u, AF: (t: number) => ax(t).f, L0: (t: number) => at(t).lens, C0: (t: number) => [(at(t).center?.[0] ?? 0) / 100, -(at(t).center?.[1] ?? 0) / 100] as [number, number], sunW: s, toSun: (t: number) => norm([dot(ax(t).r), dot(ax(t).u), Math.max(0.25, -dot(ax(t).f))]) } }
/** A ray, and a place of the world, in the axes of the board: hundreds of pixels of the layout. */
export const BOARD = `
void board(vec3 o, vec3 d, float db, out vec3 lo, out vec3 ld) { float k = 100.0 * db / L0; vec3 q = o - E0; lo = vec3(dot(q, AR), dot(q, AU), db - dot(q, AF)) / k + vec3(C0, 0.0); ld = vec3(dot(d, AR), dot(d, AU), -dot(d, AF)); }
vec2 layoutOf(vec3 p) { vec3 q = p - E0; return vec2(dot(q, AR), dot(q, AU)) / max(dot(q, AF), 0.01) * L0 / 100.0 + C0; }
float sunAt(vec2 p, float h) { return 1.0 - NIGHT; }
vec3 lampLight(vec2 p) { return vec3(0.0); }
`
export function mouth(o: MouthOptions): Node {
    const grass = grassTextures(), rel = relief({ ...o, pale: () => 0 }), fly = flight(...(o.fly ?? [['-'], () => null, () => 10]))
    return shader({
        name: o.name, camera: (t) => ({ ...o.camera(t), focus: 60, aperture: 0.05 }), samples: { film: 16, least: 6, most: 64 }, mostLight: 8, tone: 'neutral', exposure: 0.70, glare: 0.06, vignette: 0.26, grain: 0.035, shutter: 1 / 80,
        points: points(o.air ?? [], o.from, o.to),
        uniforms: { ...lights, SUN: wallLights.SUN, SKY: wallLights.SKY, BOUNCE: wallLights.BOUNCE, ...grass.uniforms, ...fly.uniforms, ...rel.uniforms, ...boardUniforms(o.rest, o.sun), ...shaftUniforms(o.state), BOARD_: o.board ?? 53 },
        textures: { glyph: rel.glyph, ...rel.textures, ...shaftTextures(), ...grass.textures, ...fly.textures },
        glsl: `
        float sunAt(vec2 p, float h); vec3 lampLight(vec2 p);
        ${RELIEF}${COMMON}${GROUND}${BOARD}${SHAFT}${FLY}
        vec3 meadowTop(vec2 p, float wide, float layoutCut) {
            float r = length(p), big = tile(vec3(p * 0.030, 3.0)).x, mid = tile(vec3(p * 0.11, 5.0)).x, mown = smoothstep(0.6, -0.6, r - R - 7.5 + 0.8 * mid) ; vec3 g = turfAt(p * 0.7) * vec3(1.22, 1.0, 1.05);
            g *= mix(vec3(1.0), vec3(0.88, 1.0, 0.95) * 1.12, mown); g = mix(g, g * vec3(1.22, 1.05, 0.62), smoothstep(0.02, 0.40, big) * 0.8);
            float clover = smoothstep(0.16, 0.30, mid + 0.4 * tile(vec3(p * 0.5, 8.0)).x) * (1.0 - mown); g = mix(g, g * vec3(0.55, 0.86, 0.75) * (0.8 + 0.7 * smoothstep(0.35, 0.1, tile(vec3(p * 1.3, 2.0)).z)), clover * 0.85);
            // Daisies, whole, in patches.
            for (int j = 0; j < 2; j++) { float cw = j == 0 ? 2.1 : 3.3; vec2 q = turn(p, float(j) * 0.8) / cw, id = floor(q), off_ = 0.40 * (hash2(id) - 0.5), cen = turn((id + 0.5 + off_) * cw, -float(j) * 0.8); float hh = hash(id + 31.0 + float(j) * 5.0), patch_ = tile(vec3(cen * 0.06, 2.0 + float(j))).x, mown2 = smoothstep(0.6, -0.6, length(cen) - R - 7.5); if (hh > 0.80 - patch_ * 1.9 + 0.25 * mown2 && length(cen) > R + 2.2 && layoutCut < 0.02) { vec2 o2 = (fract(q) - 0.5 - off_) * cw * vec2(1.0, 1.0 + 0.3 * hh); float an = atan(o2.y, o2.x), rr = length(o2), petal = (0.36 + 0.07 * cos(an * 17.0 + hh * 40.0)) * (0.7 + 0.4 * hash(id + 2.0)), soft_ = max(wide, 0.03), in_ = smoothstep(petal + soft_, petal - soft_, rr); g *= 1.0 - 0.5 * smoothstep(petal + 0.35, petal, length(o2 + vec2(0.12, 0.14))); vec3 dc = rr < petal * 0.33 ? vec3(0.95, 0.52, 0.02) : vec3(0.95, 0.94, 0.91) * (0.66 + 0.34 * smoothstep(0.12, 0.42, rr)); g = mix(g, dc, in_); } }
            // The shadows of clouds go over the meadow, and wind goes through the grass.
            return g * (0.62 + 0.75 * smoothstep(-0.35, 0.30, tile(vec3(p * 0.016 + vec2(time * 0.045, time * 0.012), 6.0)).x)) * (1.0 + 0.45 * tile(vec3(p * 0.05 - vec2(time * 0.11, time * 0.03), 9.0)).x);
        }
        vec3 light(Ray ray) {
            vec3 d = ray.direction, o = ray.origin, lo, ld; board(o, d, BOARD_, lo, ld);
            Rel r; r.id = -1; r = relHit(lo, ld, 0);
            vec3 bg = vec3(0.0); bool clear_ = r.id < 0 || r.a < 0.99 || r.kind > 4.5 && r.kind < 5.5 || r.kind > 8.5;
            if (clear_) {
                float tg = -o.z / d.z; vec3 g = o + d * tg; float lip = R + 0.9 + 0.8 * tile(vec3(g.xy * 0.22, 0.0)).x;
                if (d.z > -0.004 || tg > 900.0) bg = heaven(d, sunW);
                else {
                    vec2 at_ = layoutOf(g); float rr = length(g.xy), open_; vec3 emit; vec2 bump; vec4 pr = relPrint(vec3(at_, 0.0), 0, emit, bump); vec3 em0 = emit, ir0 = irr; float bm0 = beamM; vec3 sh = relShadow(vec3(at_, 0.0), 0, -1, open_);
                    if (rr < R) { bg = shaft(o, d, sunW, tg); bg = mix(bg, vec3(0.95, 0.93, 0.87) * (0.35 + 0.6 * (1.0 - NIGHT)), pr.a * 0.94) + emit; bg *= 1.0 - 0.5 * (1.0 - (sh.r + sh.g + sh.b) / 3.0); }
                    else {
                        float wide = footprint(tg); vec3 n = vec3(0.0, 0.0, 1.0), base = rr < lip ? chalk(g.xy, 9.0, wide) * (0.86 + 0.2 * tile(vec3(g.xy * 2.2, 1.0)).x) : meadowTop(g.xy, wide, nearWord);
                        float ragged = smoothstep(0.0, 0.5, rr - lip); base *= rr < lip ? 1.0 : 0.6 + 0.4 * ragged;
                        // Letters are cut in the turf, down to the chalk.
                        if (pr.a > 0.01) { n = normalize(vec3(-AR.xy * bump.x - AU.xy * bump.y, 1.0)); vec3 ch = chalk(at_ * 1.3, 4.0, 0.02) * 1.02; base = mix(base, ch, pr.a); }
                        float edge_ = relPrint(vec3(at_ + toSun.xy * 0.06, 0.0), 0, emit, bump).a; float cut = pr.a * (1.0 - edge_);
                        vec3 sun = SUN * sh * (1.0 - 0.45 * cut) * (1.0 - NIGHT); bg = base * (sun * max(dot(n, sunW), 0.0) * (rr < lip ? 0.62 : 0.72) + (SKY * 1.1 + BOUNCE * 0.5) * open_ + vec3(0.02, 0.05, 0.06) * NIGHT * GLASSLIT * exp(-(rr - R) * 0.12) * 6.0 + ir0); bg = bg * (1.0 - 0.9 * bm0) + em0;
                        bg = mix(bg, heaven(normalize(vec3(d.xy, 0.03)), sunW) * 0.9, 1.0 - exp(-max(tg - 60.0, 0.0) * 0.0022));
                    }
                }
            }
            if (r.id >= 0) bg = relShade(r, normalize(ld), 0, bg, 0.0);
            float cover_ = 0.0; vec3 fl = flyLight(o, d, 400.0, cover_); return bg * (1.0 - cover_ * 0.7) + fl;
        }`,
    })
}
