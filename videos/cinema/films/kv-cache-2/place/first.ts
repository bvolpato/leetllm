// The first picture: a watch on the printed page at the rim, in the morning. The model is the graphite that fits the shaft: it will go down.
import { circle, group, picture, rect, shader, text, type Node } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { COMMON, GROUND, SHAFT } from './common'
import { grassTextures } from './grass'
import { lights, wallLights } from './light'
import { BOARD, boardUniforms, shaftTextures, shaftUniforms, type MouthState, type Pose } from './mouth'
import { points, type Emitter } from './air'
import { FLY, flight } from './fly'
import { relief, RELIEF, type ReliefOptions } from './relief'

export const LINES = ['tired of sitting by her sister on the', 'bank, and of having nothing to do: once', 'or twice she had peeped into the book', 'her sister was reading, but it had no', 'pictures or conversations in it, “and', 'what is the use of a book,” thought', 'Alice “without pictures or', 'conversations?”', 'So she was considering in her own mind', '(as well as she could, for the hot day', 'made her feel very sleepy and stupid),', 'whether the pleasure of making a']
// The text that the model got has no heading: it starts with Alice.
const sheet = (word = 'Alice') => group(rect(900, 1180, { fill: '#f3ecdc', stroke: null, radius: 6 }), text(`${word} was beginning to get very`, { size: 66, font: 'serif', color: '#1c1814', anchor: 'left' }).at(-390, -470), ...LINES.map((s, i) => text(s, { size: 46, font: 'serif', color: '#2a251f', anchor: 'left' }).at(-390, -385 + i * 66)))
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
const dial = () => group(circle(500, { fill: '#f6f2e8', stroke: null }), ...ROMAN.map((s, i) => { const a = i / 12 * Math.PI * 2; return text(s, { size: 108, font: 'serif', color: '#1b1a1e', weight: 600 }).at(Math.sin(a) * 372, -Math.cos(a) * 372).rotate(a > Math.PI / 2 && a < Math.PI * 1.5 ? a + Math.PI : a) }))
export interface FirstOptions { name: string; table: Tabletop; from: number; to: number; rest: Pose | ((t: number) => Pose); /** How much of the A is an a. */ small?: (t: number) => number; camera: (t: number) => Pose & { focus?: [number, number, number]; aperture?: number }; second: (t: number) => number; /** How fast the hand races: then it is a blur. */ race?: (t: number) => number; state: (t: number) => MouthState; wide: (text: string, size: number) => number; keep: (of: string, t: number) => boolean; air?: readonly Emitter[]; fly?: Parameters<typeof flight>; extra?: ReliefOptions['extra']; fx?: ReliefOptions['fx'] }
export function first(o: FirstOptions): Node {
    const grass = grassTextures(), rel = relief({ ...o, pale: () => 1 }), fly = flight(...(o.fly ?? [['-'], () => null, () => 10])), sun: [number, number, number] = [-0.74, 0.28, 0.50]
    return shader({
        name: o.name, camera: (t) => ({ aperture: 0.075, focus: [0, 0.9, 0.3], ...o.camera(t) }), samples: { film: 16, least: 8, most: 72 }, mostLight: 8, tone: 'neutral', exposure: 0.68, glare: 0.07, vignette: 0.28, grain: 0.035, shutter: 1 / 80,
        points: points(o.air ?? [], o.from, o.to),
        uniforms: { ...lights, SUN: wallLights.SUN, SKY: wallLights.SKY, BOUNCE: wallLights.BOUNCE, ...grass.uniforms, ...fly.uniforms, ...rel.uniforms, ...boardUniforms(o.rest, sun), ...shaftUniforms(o.state), second: (t) => o.second(t), smallA: (t) => o.small?.(t) ?? 0, race: (t) => o.race?.(t) ?? 0 },
        textures: { glyph: rel.glyph, ...rel.textures, ...shaftTextures(), page: picture(sheet(), { width: 9 }), ...(o.small ? { page2: picture(sheet('alice'), { width: 9 }) } : {}), face: picture(dial(), { width: 2 }), ...grass.textures, ...fly.textures },
        glsl: `
        float sunAt(vec2 p, float h); vec3 lampLight(vec2 p);
        ${RELIEF}${COMMON}${GROUND}${BOARD}${SHAFT}${FLY}
        const vec3 WATCH = vec3(1.55, -1.15, 0.10), MOUTH = vec3(3.0, 33.0, 0.0);
        float sheetZ(vec2 p) { return 0.05 + 0.020 * p.x * p.x * smoothstep(-3.0, 5.0, -p.x * 0.6 + p.y * 0.3) + 0.03 * sin(p.y * 0.8 + p.x * 0.5); }
        vec3 watchAt(vec3 p) { p -= WATCH; p.xy = turn(p.xy, -0.30); p.yz = turn(p.yz, -0.10); return p; }
        vec2 map(vec3 p) {
            vec2 r = vec2(max(sdBox(p.xy, vec2(4.5, 5.9)), abs(p.z - sheetZ(p.xy)) - 0.018) * 0.8, 1.0); vec3 w = watchAt(p); float rr = length(w.xy);
            if (rr < 3.4) {
                float body = max(length(vec2(max(rr - 1.42, 0.0), w.z - 0.30)) - 0.30, abs(w.z - 0.30) - 0.30), bezel = length(vec2(rr - 1.50, w.z - 0.50)) - 0.13, cut = max(rr - 1.36, 0.42 - w.z), steel = max(max(smin(body, bezel, 0.02), -cut), -(length(vec2(rr - 1.36, w.z - 0.60)) - 0.05));
                vec3 c = w - vec3(0.0, 1.98, 0.32), b = w - vec3(0.0, 2.50, 0.32); steel = smin(steel, sdCapsule(w, vec3(0.0, 1.6, 0.32), vec3(0.0, 1.86, 0.32), 0.15), 0.05); steel = min(steel, max(length(c.xz) - 0.24 - 0.012 * cos(atan(c.z, c.x) * 26.0), abs(c.y) - 0.17) - 0.02); b.yz = turn(b.yz, 0.25); steel = min(steel, length(vec2(length(b.xy * vec2(1.0, 1.1)) - 0.50, b.z)) - 0.075);
                r = nearer(r, vec2(steel, 2.0)); r = nearer(r, vec2(max(rr - 1.37, abs(w.z - 0.49) - 0.03), 3.0));
            } else r.x = min(r.x, rr - 3.0);
            return r;
        }
        float shadowMap(vec3 p) { vec3 w = watchAt(p); float rr = length(w.xy), d = max(max(rr - 1.66, abs(w.z - 0.30) - 0.31), -max(rr - 1.34, 0.46 - w.z)); d = min(d, sdCapsule(w, vec3(0.0, 1.6, 0.32), vec3(0.0, 2.1, 0.32), 0.2)); vec3 b = w - vec3(0.0, 2.50, 0.32); return min(d, length(vec2(length(b.xy) - 0.50, b.z)) - 0.08); }
        vec3 farAway(vec3 d) { float e = d.z / length(d.xy); vec3 c = heaven(normalize(vec3(d.xy, max(d.z, 0.02))), sunW); float cl = smoothstep(0.02, 0.30, tileFbm(vec3(d.x * 1.6, e * 5.0, 0.3), 9) + 0.10); c = mix(c, vec3(1.15, 1.10, 1.0), cl * 0.55 * smoothstep(0.02, 0.2, e)); float ht = 0.050 + 0.030 * tile(vec3(d.x * 7.0, 0.4, 0.2)).x; return mix(c, mix(vec3(0.10, 0.17, 0.09), vec3(0.55, 0.62, 0.62), 0.42), smoothstep(ht + 0.004, ht - 0.004, e)); }
        vec3 beyond(vec3 o, vec3 d) {
            float tg = -o.z / d.z; vec3 g = o + d * tg; if (d.z > -0.002 || tg > 400.0) return farAway(d); vec2 q = g.xy - MOUTH.xy; float r = length(q), lip = R + 2.0 + 0.8 * tile(vec3(g.xy * 0.22, 0.0)).x;
            if (r < R) return shaft(o - MOUTH, d, sunW, tg);
            if (r < lip) return chalk(g.xy, 9.0, footprint(tg)) * (SUN * 0.36 * (0.8 + 0.5 * tile(g * 1.5).x) + SKY + BOUNCE * 0.5);
            float near_ = smoothstep(30.0, 12.0, tg); vec3 c = turfAt(g.xy) * mix(vec3(1.1, 1.0, 0.8), vec3(0.35, 0.40, 0.35), near_) * (SUN * 0.42 + SKY) ; float fl = step(0.80, hash(floor(g.xy * 1.1))) * smoothstep(0.35, 0.2, length(fract(g.xy * 1.1) - 0.5)) * (1.0 - near_); c = mix(c, vec3(0.95), fl * 0.8); return mix(c, farAway(d), 1.0 - exp(-tg * 0.0035));
        }
        vec3 steelEnv(vec3 p, vec3 d) {
            float az = atan(d.y, d.x), ridge = 0.30 + 0.10 * tile(vec3(az * 2.0, 0.3, 0.0)).x + 0.10 * tile(vec3(az * 9.0, 0.7, 0.0)).x, side_ = dot(normalize(d.xy + 1e-4), normalize(sunW.xy)); vec3 up = mix(vec3(1.7, 1.6, 1.4) * (0.55 + 0.75 * smoothstep(-0.4, 0.9, side_)), vec3(0.14, 0.28, 0.60), smoothstep(0.12, 0.9, d.z)) + vec3(3.4, 2.8, 1.9) * pow(max(dot(d, sunW), 0.0), 7.0); up *= mix(0.28, 1.0, smoothstep(-0.75, 0.35, d.y));
            vec2 g = (p + d * (-p.z / min(d.z, -0.04))).xy; float onPage = smoothstep(0.1, -0.1, max(abs(g.x) - 4.5, abs(g.y) - 5.9)); vec3 low = mix(vec3(0.03, 0.06, 0.015), vec3(1.10, 1.0, 0.82) * exp(-length(g - p.xy) * 0.42), onPage), c = d.z > 0.0 ? mix(vec3(0.025, 0.055, 0.015), up, smoothstep(ridge - 0.03, ridge + 0.03, d.z)) : low; return c * (1.0 - 0.8 * smoothstep(0.10, 0.0, abs(d.z))) + vec3(1.0, 0.92, 0.8) * 40.0 * pow(max(dot(d, sunW), 0.0), 900.0);
        }
        vec3 light(Ray ray) {
            vec3 d = ray.direction, o = ray.origin, lo, ld; board(o, d, 15.0, lo, ld);
            Rel r; r.id = -1; r = relHit(lo, ld, 0); bool clear_ = r.id < 0 || r.a < 0.99 || r.kind > 4.5 && r.kind < 5.5 || r.kind > 8.5; vec3 c = vec3(0.0); float far_ = 1e5;
            if (clear_) {
                Hit hit; hit.found = false; float t0, t1; if (inBox(ray, vec3(-4.7, -6.0, -0.1), vec3(4.7, 6.0, 1.6), t0, t1)) { Ray q = Ray(o + d * max(t0 - 0.02, 0.0), d); hit = march(q, t1 - t0 + 0.1, 70, true); hit.t += max(t0 - 0.02, 0.0); }
                if (hit.found) {
                    far_ = hit.t; vec3 p = hit.p, n = hit.n; float s = shadow(p + n * 0.01, sunW, 4.0, 0.02, 22), oc = occlusion(p, n, 0.8); vec3 sky_ = SKY * 1.1 * (0.6 + 0.4 * n.z) * oc, sun = SUN * 1.5;
                    // The blades at the left throw their shadows on the edge of the page.
                    { float t = (p.x + 4.7) / -sunW.x; if (t > 0.0 && t < 3.6) { vec3 q = p + sunW * t; float g = blades(vec2(q.y * 1.0, q.z), 3.0).a, g2 = blades(vec2(q.y + 1.3, q.z * 0.8), 5.0).a; s *= 1.0 - 0.75 * max(g, g2) * smoothstep(3.4, 1.2, t); } }
                    if (hit.id < 1.5) { vec4 tx = page(p.xy); ${o.small ? 'tx = mix(tx, page2(p.xy), smallA);' : ''} n = normalize(n + vec3(tile(p * 2.0).y, tile(p * 2.0 + 3.0).y, 0.0) * 0.03); c = tx.rgb * (0.98 + 0.10 * tile(p * 7.0).x) * (sun * max(dot(n, sunW), 0.0) * s + sky_ * 1.15 + vec3(0.06, 0.05, 0.03)); }
                    else if (hit.id < 2.5) { vec3 w = watchAt(p); float br = tile(vec3(atan(w.y, w.x) * 14.0, length(w.xy) * 3.0, p.z * 3.0)).x; vec3 base = mix(vec3(0.86, 0.88, 0.92), vec3(0.98), pow(1.0 - max(dot(-d, n), 0.0), 4.0)); c = base * steelEnv(p, glossy(reflect(d, n), n, 0.03 + 0.02 * br, 3)) * mix(0.15, 1.0, oc) * (0.94 + 0.12 * br) * mix(0.5, 1.0, s) + shade(surface(vec3(0.85), 0.24 + 0.05 * br, 1.0), hit, ray, sunW, sun * s) * 0.7; }
                    else {
                        vec3 w = watchAt(p); vec2 q = w.xy / 1.37; vec3 f = face(q).rgb; float rr = length(q), ticks = abs(fract(atan(q.x, q.y) / 6.28318 * 60.0 + 0.5) - 0.5); f *= 1.0 - 0.10 * smoothstep(0.2, 1.0, rr); f = mix(f, vec3(0.02), smoothstep(0.10, 0.06, ticks) * step(0.91, rr) * step(rr, 0.955));
                        float a1 = 0.845 * 6.28318, a2 = 0.12 * 6.28318, a3 = second * 6.28318; vec2 h1 = vec2(sin(a1), cos(a1)), h2 = vec2(sin(a2), cos(a2)), h3 = vec2(sin(a3), cos(a3)); float dd = min(sdSegment(q, -h1 * 0.08, h1 * 0.46) - 0.026 * (1.0 - 0.4 * dot(q, h1)), sdSegment(q, -h2 * 0.10, h2 * 0.74) - 0.017), ds = sdSegment(q, -h3 * 0.22, h3 * 0.82) - 0.008; vec2 so = q - normalize(turn(-sunW.xy, -0.30)) * 0.03; float sd2 = min(sdSegment(so, -h1 * 0.08, h1 * 0.46) - 0.03, min(sdSegment(so, -h2 * 0.10, h2 * 0.74) - 0.022, sdSegment(so, -h3 * 0.22, h3 * 0.82) - 0.012)); f *= 1.0 - 0.45 * smoothstep(0.02, -0.01, sd2); f = mix(f, vec3(0.012, 0.014, 0.03), smoothstep(0.005, -0.005, dd)); { float an_ = fract((atan(q.x, q.y) - a3) / 6.28318); f = mix(f, vec3(0.30, 0.28, 0.26), race * 0.30 * smoothstep(0.84, 0.80, rr) * an_ * an_); } f = mix(f, vec3(0.55, 0.01, 0.015), smoothstep(0.005, -0.005, ds) * (1.0 - 0.5 * race)); f = mix(f, vec3(0.35, 0.30, 0.2), smoothstep(0.034, 0.028, rr));
                        vec3 gn = normalize(vec3(turn(q, 0.30) * 0.42, 1.0)), rf = reflect(d, gn); float fr = 0.05 + 0.95 * pow(1.0 - max(dot(-d, gn), 0.0), 5.0); c = f * (sun * max(sunW.z, 0.0) * s * 1.05 + sky_ * 1.2) + (rf.z > 0.0 ? farAway(rf) : vec3(0.1)) * fr * 0.9 + vec3(1.0, 0.95, 0.85) * 5.0 * pow(max(dot(rf, sunW), 0.0), 700.0);
                    }
                } else c = beyond(o, d);
                vec3 lit_ = SUN * 0.55 + SKY * 1.1;
                // Grass on cards: behind the page, at its sides, and at the rim. From back to front.
                for (int k = 33; k >= 0; k--) { float y = -8.2 + float(k) * 0.50 + 0.12 * sin(float(k) * 2.4), t = (y - o.y) / d.y; vec3 p = o + d * t; if (t < 0.05 || t > far_ || p.z < -0.05 || p.z > 1.95 || (abs(p.x) < 4.62 + 0.10 * sin(float(k)) && abs(y) < 6.0) || length(p.xy - MOUTH.xy) < R + 1.8 + 0.5 * tile(vec3(p.xy * 0.4, 2.0)).x) continue; vec4 b = blades(vec2(p.x + hash(float(k) + 3.0) * 8.0 + (0.07 * sin(time * 1.5 + p.x * 0.5 + float(k) * 0.4) + 0.04 * sin(time * 2.7 + p.x * 1.3)) * p.z * p.z, p.z * (1.15 + 0.35 * sin(float(k) * 1.3)) + 0.04), float(k) + 3.0); float low_ = smoothstep(0.42, 0.05, p.z + 0.12 * tile(vec3(p.x * 1.5, float(k), 1.0)).x) * 0.92; vec3 g = b.rgb / max(b.a, 1e-3) * lit_ * (0.55 + 0.45 * p.z) * (0.74 + 0.42 * smoothstep(-0.3, 0.3, tile(vec3(p.x * 0.045 + time * 0.03, y * 0.045, 2.0)).x)); g = mix(vec3(0.016, 0.040, 0.008) * lit_, g, step(0.02, b.a)); c = mix(c, g, max(b.a, low_)); }
                // The shadow of the things on the board, and their print.
                vec2 at_ = lo.xy + ld.xy * (-lo.z / ld.z); vec3 emit; vec2 bump; float open_; vec4 pr = relPrint(vec3(at_, 0.0), 0, emit, bump); vec3 sh = relShadow(vec3(at_, 0.0), 0, -1, open_); c *= 1.0 - 0.55 * (1.0 - (sh.r + sh.g + sh.b) / 3.0); c = mix(c, pr.rgb, pr.a) + emit;
            }
            if (r.id >= 0) c = relShade(r, normalize(ld), 0, c, 0.0);
            float cover_ = 0.0; vec3 fl = flyLight(o, d, min(far_, 400.0), cover_); return c * (1.0 - cover_ * 0.6) + fl;
        }`,
    })
}
