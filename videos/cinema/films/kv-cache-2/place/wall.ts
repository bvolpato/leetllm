// The wall of the shaft, straight on, from its axis: eight sides. A picture stands on one side, and the next one on the next side.
import { shader, type Node } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { SIDES } from '../lib/data'
import { COMMON } from './common'
import { grassTextures } from './grass'
import { points, type Emitter } from './air'
import { causticAt, lights, wallLights } from './light'
import { PIECES, pieces, type Piece } from './pieces'
import { PLACE, relief, RELIEF, type ReliefOptions } from './relief'

type Lamp = readonly [x: number, y: number, r: number, k: number]
export interface WallPicture { /** The rings as rows: the upper edge, the pitch, and how many, in hundreds of pixels. */ rows?: readonly [top: number, pitch: number, n: number]; /** The sun is where a x + b y < c. */ patch?: readonly [number, number, number] | ((t: number) => readonly [number, number, number]); /** How far the camera goes around, in radians. */ turn?: number; paper?: boolean; sides?: (t: number) => boolean; /** A lamp, for the evening: its place, how wide, how bright. */ lamp?: Lamp | ((t: number) => Lamp) }
export interface WallOptions { name: string; table: Tabletop; from: number; to: number; at: (t: number) => WallPicture; next: (t: number) => WallPicture; wide: (text: string, size: number) => number; place: (t: number) => number; paper?: boolean; keep?: (of: string, t: number) => boolean; fx?: ReliefOptions['fx']; extra?: ReliefOptions['extra']; air?: readonly Emitter[]; /** The camera moves nearer and around, for a flight. */ flight?: (t: number) => Flight; /** Splinters in space. */ splinters?: (t: number) => readonly Piece[]; /** Light that runs round the shaft in a ring: its y, how far it is, and how bright. Four of them. */ pulses?: (t: number) => number[]; /** Lids of paper: the place of the hinge, the size, the words, and for each lid how far it is open, how much it is there, and its y. */ lids?: { x: number; w: number; h: number; words: readonly string[]; at: (t: number) => number[] } }
/** Where the camera looks in pixels of the layout, how near it is, and how far it goes around and up. */
export interface Flight { x: number; y: number; near: number; turn: number; tilt: number }
const R = 22.4
/** A lid hangs on its upper edge, and swings to the viewer. */
const lidCode = `if (SIDE == 0) for (int k = 0; k < 6; k++) { float th = lids[k * 3], show = lids[k * 3 + 1], y = lids[k * 3 + 2]; if (show < 0.01) continue; { vec2 ws = p.xy + toSun.xy / max(toSun.z, 0.15) * 0.45 - vec2(lidAt.x, y); bg *= 1.0 - 0.42 * show * smoothstep(0.10, -0.10, box2(ws, vec2(lidAt.y * 0.5, lidAt.z * 0.5 * max(cos(th), 0.05)), 0.02)) * step(th, 1.45); } vec3 u = vec3(0.0, -cos(th), sin(th)), nn = vec3(0.0, sin(th), cos(th)), P0 = vec3(0.0, y + lidAt.z * 0.5, 0.66); float den = dot(ld, nn), t = dot(P0 - lo, nn) / den; if (t < 0.0 || r.id >= 0 && t > r.t + 0.02) continue; vec3 q3 = lo + ld * t - P0; vec2 q = vec2(q3.x - lidAt.x, lidAt.z * 0.5 - dot(q3, u)); if (abs(q.x) > lidAt.y * 0.5 || abs(q.y) > lidAt.z * 0.5) continue; vec3 nf = den < 0.0 ? nn : -nn; float edge = min(lidAt.y * 0.5 - abs(q.x), lidAt.z * 0.5 - abs(q.y)), sl = max(dot(nf, toSun), 0.0); vec3 pc = vec3(0.92, 0.875, 0.775) * (0.96 + 0.08 * tile(vec3(q * 4.0, float(k))).x); float hole = length(q - vec2(-lidAt.y * 0.5 + 0.24, 0.0)); pc = mix(pc, vec3(0.45, 0.33, 0.20), smoothstep(0.03, 0.0, abs(hole - 0.10))); if (den < 0.0) { float g = glyph(int(lidWord[k] + 0.5), q / 0.3926) * 0.3926, px = footprint(22.0); pc = mix(pc, vec3(0.42, 0.008, 0.018), smoothstep(px, -px, g)); } vec3 lc = SUN * sunAt(lo.xy + ld.xy * t, 0.4) * sl * 0.9 + SKY + BOUNCE; lc += max(0.62 - dot(lc, vec3(0.34)), 0.0); lc *= 1.0 - 0.25 * smoothstep(0.05, 0.0, edge); bg = mix(bg, pc * lc * (den < 0.0 ? 1.0 : 0.82), show); }`
export function wallCamera(table: Tabletop, turnAt: (t: number) => number, flight?: (t: number) => Flight, base = 1) {
    return (t: number) => {
        const { view, pan } = table.state(t), f = flight?.(t) ?? { x: 0, y: 0, near: 1, turn: 0, tilt: 0 }, yaw = pan / PLACE * Math.PI / 4, z = (view.zoom < 1 ? 1 - (1 - view.zoom) * 0.3 : view.zoom) * f.near * base, d = R / z, th = turnAt(t) + f.turn + 0.06 * Math.sin(t * 0.27 + 0.6), s = Math.sin(yaw), c = Math.cos(yaw), vx = (view.x + f.x) / 100, vy = -(view.y + f.y) / 100
        // Around the place on the wall that is looked at.
        const ex = vx + Math.sin(th) * d, eh = Math.cos(th) * d, eye: [number, number, number] = [ex * c + (R - eh) * s, -ex * s + (R - eh) * c, vy + d * f.tilt + 0.35 * Math.sin(t * 0.19 + 2) / z], target: [number, number, number] = [vx * c + R * s, -vx * s + R * c, vy]
        return { eye, target, lens: 2240, focus: d, aperture: 0.05 }
    }
}
export function wall(o: WallOptions): Node {
    const grass = grassTextures(), split = pieces(o.splinters ?? (() => [])), rel = relief({ ...o, pale: wallLights.DARK, ...(o.paper ? {} : { caustic: causticAt, aura: 1.0 }), ...(o.lids ? { words: o.lids.words } : {}) }), rows = (p: WallPicture): [number, number, number] => [...(p.rows ?? [9, 1, 0])] as [number, number, number], patch = (p: WallPicture, t: number): [number, number, number] => [...(typeof p.patch === 'function' ? p.patch(t) : p.patch ?? [0, 0, -1])] as [number, number, number]
    const lamp = (p: WallPicture, t: number): [number, number, number, number] => [...(typeof p.lamp === 'function' ? p.lamp(t) : p.lamp ?? [0, 0, 1, 0])] as [number, number, number, number]
    return shader({
        name: o.name, camera: wallCamera(o.table, (t) => { const a = o.at(t).turn ?? 0, b = o.next(t).turn ?? 0; return a + (b - a) * o.table.state(t).pan / PLACE }, o.flight, o.paper ? 1 : 0.92), samples: { film: 16, least: 6, most: 40 }, mostLight: 6, tone: 'neutral', exposure: 0.66, glare: 0.085, vignette: 0.30, grain: 0.035, shutter: 1 / 80,
        points: points(o.air ?? [], o.from, o.to),
        uniforms: { ...lights, ...wallLights, cardAt: grass.uniforms.cardAt, ...rel.uniforms, ...split.uniforms, ...(o.paper ? { toSun: [-0.62, 0.42, 0.66] as [number, number, number] } : {}), pulses: (t) => o.pulses?.(t) ?? Array.from({ length: 16 }, () => 0), rowsA: (t) => rows(o.at(t)), rowsB: (t) => rows(o.next(t)), patchA: (t) => patch(o.at(t), t), patchB: (t) => patch(o.next(t), t), place: (t) => o.place(t), sidesOn: (t) => (o.at(t).sides?.(t) ? 1 : 0), sideCells: SIDES.flat(2).map((v) => v / 2.6), pan: (t) => o.table.state(t).pan / PLACE, lampA: (t) => lamp(o.at(t), t), lampB: (t) => lamp(o.next(t), t), lids: (t) => o.lids?.at(t) ?? Array.from({ length: 18 }, () => 0), lidAt: [o.lids?.x ?? 0, o.lids?.w ?? 1, o.lids?.h ?? 1], lidWord: o.lids ? o.lids.words.map((w) => rel.index.get(w) ?? 0) : [0, 0, 0, 0, 0, 0] },
        textures: { glyph: rel.glyph, ...rel.textures, ...split.textures, card: grass.textures.card },
        glsl: `
        float sunAt(vec2 p, float h); vec3 lampLight(vec2 p);
        ${RELIEF}${COMMON}${PIECES}
        const float R_ = ${R}, RIM = 4.27, HALF = 9.278;
        int SIDE = 0;
        // A beam of the sun: it comes past the grass of the rim.
        float across(vec2 q) { vec2 l = normalize(toSun.xy); return dot(q - BEAMAT, vec2(l.y, -l.x)); }
        float band(vec2 q) { float b = across(q), al = dot(q - BEAMAT, normalize(toSun.xy)), g = max(grassShade(vec2(b * 0.8 + 0.10 * sin(time * 0.9 + al * 0.2), (al + 8.0) * 0.13), 5.0, 0.05), 0.8 * grassShade(vec2(b * 0.55 + 3.0 + 0.08 * sin(time * 0.7), (al + 9.0) * 0.11), 9.0, 0.09)); return smoothstep(1.9, 1.45, abs(b) + 0.10 * tile(vec3(b * 0.5, al * 0.35, 1.0)).x) * (1.0 - 0.80 * g); }
        vec3 lampLight(vec2 p) { vec4 l = SIDE == 1 ? lampB : lampA; vec2 q = p - l.xy; vec3 c = vec3(1.0, 0.60, 0.28) * l.w * exp(-dot(q, q) / (l.z * l.z)); ${o.paper ? '' : 'if (SIDE >= 0 && SIDE < 2) c += BEAMC * band(p) * 1.7 * (1.0 - 0.8 * nearWord);'} return c; }
        vec3 patchOf() { return SIDE == 0 ? patchA : patchB; }
        float sunAt(vec2 p, float h) { if (NIGHT > 0.99) return 0.0; ${o.paper ? 'float s = 1.0; s *= 1.0 - 0.75 * max(grassShade(vec2(p.y * 0.42 + 0.1 * sin(time * 0.7), (p.x + 9.8) * 0.30), 4.0, 0.10 + 0.015 * (p.x + 9.8)), 0.8 * grassShade(vec2(p.y * 0.33 + 2.0, (p.x + 9.9) * 0.24), 7.0, 0.22)) * smoothstep(-3.4, -6.2, p.x); s *= 1.0 - 0.35 * smoothstep(0.05, 0.28, tile(vec3(p.x * 0.10 + p.y * 0.22, p.x * 0.035 - p.y * 0.08, 3.0 + 0.01 * time)).x) * smoothstep(2.0, -9.0, p.x); return s;' : 'if (SIDE < 0) return 1.0; if (SIDE > 1) return 0.0; vec3 a = patchOf(); float e = (dot(p, a.xy) - a.z) / max(length(a.xy), 0.01) + 0.4 * h * a.x, al = dot(p, vec2(-a.y, a.x)); float g = max(grassShade(vec2(al * 0.9 + 0.05 * sin(time * 0.9) * -e, -e * 2.6 + 0.06), 5.0, 0.05 - 0.03 * e), 0.8 * grassShade(vec2(al * 0.7 + 3.0, -e * 2.2 + 0.05), 9.0, 0.10)); return smoothstep(0.16, -0.16, e) * (1.0 - 0.85 * g * smoothstep(0.72, 0.4, -e)) * smoothstep(-6.0, -4.6, p.y) * (1.0 - 0.22 * smoothstep(0.0, 0.3, tile(vec3(p * 0.16 + vec2(time * 0.008, 0.0), 4.0 + time * 0.02)).x));'} }
        vec3 meadow(Ray ray, float h0) {
            vec3 d = ray.direction, far_ = heaven(normalize(vec3(d.xy, abs(d.z) + 0.05)), vec3(0.5, 0.4, 0.7)); float e = d.z * 5.0 - 0.93;
            vec3 g = mix(vec3(0.22, 0.36, 0.08), vec3(0.40, 0.47, 0.15), 0.5 + 0.5 * tile(vec3(d.x * 14.0, d.z * 60.0, 2.0)).x) * 1.1; g = mix(g, vec3(0.010, 0.022, 0.035), NIGHT);
            far_ *= 1.0 - 0.72 * DIMS; g *= 1.0 - 0.75 * DIMS; vec3 c = mix(far_, g, smoothstep(0.06, -0.05, e - 0.05 * tile(vec3(d.x * 9.0, 0.4, 0.2)).x));
            vec2 dd = normalize(d.xy + 1e-5);
            for (int k = 3; k >= 0; k--) { float t = (h0 + 0.15 + float(k * k) * 0.5 + float(k) * 0.3) / max(dot(d.xy, dd), 1e-3); vec3 p = ray.origin + d * t; float x = atan(p.x, p.y) * 22.0; vec4 b = blades(vec2(x, p.z - RIM + 0.06), float(k) + 1.0); vec3 lit_ = b.rgb * mix(vec3(1.25, 1.2, 1.05), vec3(0.05, 0.09, 0.16), NIGHT) * (0.8 + 0.12 * float(k)) * (1.0 - 0.72 * DIMS); c = mix(c, lit_ / max(b.a, 1e-3), b.a); }
            return c;
        }
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction; float best = 1e6; SIDE = 0; vec3 lo = vec3(0.0), ld = vec3(0.0, 0.0, -1.0);
            ${o.paper ? 'lo = vec3(o.x, o.z, R_ - o.y); ld = vec3(d.x, d.z, -d.y); best = lo.z / -ld.z;' : `for (int k = -2; k <= 3; k++) { float a = float(k) * 0.785398, s = sin(a), c = cos(a); vec3 a_ = vec3(dot(o.xy, vec2(c, -s)), o.z, R_ - dot(o.xy, vec2(s, c))), b_ = vec3(dot(d.xy, vec2(c, -s)), d.z, -dot(d.xy, vec2(s, c))); float t = a_.z / -b_.z; if (b_.z < -0.02 && t > 0.0 && abs(a_.x + b_.x * t) < HALF + 0.02 && t < best) { best = t; SIDE = k; lo = a_; ld = b_; } }`}
            if (best > 1e5) return vec3(0.0);
            vec3 p = lo + ld * best; float wide = footprint(best), own = SIDE == 0 ? 0.0 : SIDE == 1 ? 1.0 : -1.0, abs_ = float(SIDE) + place; int rs = SIDE == 1 ? 1 : 0; bool has = own > -0.5 && (SIDE == 0 || pan > 0.001);
            vec3 glow = vec3(1.0, 0.80, 0.50), emit = vec3(0.0); vec2 bump = vec2(0.0); float open_ = 1.0, fo = 0.0;
            Rel r; r.id = -1; r.t = 1e6; if (has) r = relHit(lo, ld, rs);
            if (r.id >= 0 && r.kind > 4.5 && r.kind < 5.5 && r.n.z > 0.5) p.xy += relBend(r);
            vec3 bg = vec3(0.0); bool clear_ = r.id < 0 || r.a < 0.99 || r.kind > 4.5 && r.kind < 5.5 || r.kind > 8.5;
            if (clear_) {
            ${o.paper ? '' : `if (p.y > RIM + 0.06 * tile(vec3(p.x * 0.6, abs_, 1.0)).x) bg = meadow(ray, R_); else`} {
                vec3 sh = vec3(1.0); vec4 pr = vec4(0.0); if (has) { sh = relShadow(vec3(p.xy, 0.0), rs, -1, open_); pr = relPrint(vec3(p.xy, 0.0), rs, emit, bump); }
                ${o.paper ? `float fib = tile(vec3(p.xy * 3.0, 1.0), wide * 3.0).x; vec3 base = vec3(0.90, 0.865, 0.775) * (1.0 + 0.05 * fib), n = normalize(vec3(0.02 * tile(vec3(p.xy * 0.5, 2.0)).yw, 1.0)); fo = 0.0;` : `flintOff = nearWord; vec3 base = chalk(p.xy, abs_ * 7.0, wide); vec3 n = normalize(vec3(0.16 * tile(vec3(p.xy * 1.6, abs_), wide * 1.6).y + 0.10 * tile(vec3(p.xy * 5.0, abs_), wide * 5.0).x, 0.16 * tile(vec3(p.xy * 1.6, abs_ + 4.0), wide * 1.6).y + 0.14 * tile(vec3(p.x * 1.5, p.y * 9.0, abs_), wide * 9.0).x, 1.0));
                n.xy *= 1.0 + 1.3 * DIMS; n = normalize(n);
                // The pane of a ring, and its edges.
                vec3 rw = SIDE == 1 ? rowsB : rowsA; float e = (rw.x - p.y) / rw.y, line_ = 0.0, under = 0.0;
                // A ring is a shelf of glass that stands out of the wall: its face, its edge, and the light that it throws.
                float cover = 0.0, throw_ = 0.0; if (rw.z > 0.5 && e > -0.4 && e < rw.z + 9.3) { float s_ = ld.y / -ld.z, k0 = floor(e), ya = rw.x - k0 * rw.y, yb = ya - rw.y, hh = s_ > 0.0 ? (p.y - yb) / max(s_, 1e-4) : (ya - p.y) / max(-s_, 1e-4), fadeS = e > rw.z + 0.3 ? 0.55 : 1.0, v_ = 0.6 + 0.6 * smoothstep(-0.2, 0.25, tile(vec3(p.x * 0.35 + float(SIDE) * 5.0, floor(e + 0.5), abs_)).x); cover = smoothstep(0.50, 0.46, hh) * fadeS * step(-0.05, e); float dy = min(abs(p.y - s_ * 0.46 - ya) + (k0 < -0.5 ? 9.0 : 0.0), abs(p.y - s_ * 0.46 - yb)); line_ = smoothstep(0.030 + wide, 0.012, dy) * v_ * fadeS; float off_ = 0.46 * toSun.y / toSun.z * 0.8, wob = 0.05 * tile(vec3(p.x * 0.9, floor(e), 4.0 + time * 0.10)).x, yy = (e - k0) * rw.y; throw_ = (smoothstep(0.05, 0.0, abs(yy - off_ - wob * 2.0)) + 0.5 * smoothstep(0.03, 0.0, abs(yy - off_ * 0.6 + wob * 3.0))) * step(0.0, e) * fadeS; under = smoothstep(off_, 0.0, yy) * 0.7 * step(0.0, e) * step(e, rw.z); }
                // Light of the model: at the foot of the wall.
                float fd = max(p.y + 3.0, 0.0); open_ *= (1.0 - 0.40 * exp(-max(RIM - p.y, 0.0) * 2.2)) * (1.0 - 0.28 * exp(-(HALF - abs(p.x)) * 2.4)); fo = rw.z > 5.5 && has ? 0.26 * GLOW * exp(-fd * 0.95) * (1.0 - 0.88 * DIMS) * (1.0 - 0.92 * NIGHT) : 0.0;`}
                float s0 = sunAt(p.xy, 0.0); vec3 sun = SUN * s0 * sh; base = mix(base, pr.rgb, pr.a * 0.94);
                float nearSun = NIGHT > 0.5 ? 0.0 : exp(-max(dot(p.xy, patchOf().xy) - patchOf().z, 0.0) * 0.28) * step(-50.0, -abs(patchOf().z)); n.xy *= 1.0; vec3 amb = (1.0 + 0.55 * n.y + 0.30 * n.x) * (SKY * 1.05 * (1.0 + 0.05 * p.y) + BOUNCE + SUN * vec3(0.10, 0.085, 0.06) * nearSun) * (1.0 - 0.55 * DIMS * smoothstep(0.5, -4.5, p.y)) * open_ * smoothstep(-9.0, -2.0, p.y + 0.0);
                bg = base * (sun * max(dot(n, toSun), 0.0) + amb + glow * fo * open_ + (lampLight(p.xy) * open_ * mix(vec3(1.0), sh, 0.8) + irr) * (0.75 + 0.35 * n.y + 0.2 * n.x) ${o.paper ? '' : '+ TOPG * 0.75 * exp(-max(RIM - p.y, 0.0) * 1.25) * (0.8 + 0.8 * n.y) * (1.0 - 0.6 * nearWord) + vec3(1.0, 0.50, 0.16) * 0.16 * DIMS * (1.0 - NIGHT) * exp(-(p.y + 4.3) * (p.y + 4.3) * 0.7) * (1.0 - 0.7 * nearWord) + caus * (0.85 + 1.2 * s0 * SUN.g * 0.4 + 0.5 * DIMS)'}) + pr.rgb * pr.a * max(NIGHT * 0.95, DARK * 1.05);
                ${o.paper ? '' : `vec3 here = lampLight(p.xy); bg = mix(bg, bg * vec3(0.74, 0.92, 0.91), 0.5 * under); bg += base * (SUN * s0 * 0.5 + here * 0.9 + vec3(0.06, 0.14, 0.14) * GLASSLIT * DIMS) * vec3(0.75, 1.0, 0.98) * throw_ * 0.55;
                bg = mix(bg, bg * vec3(0.60, 0.88, 0.88) + vec3(0.06, 0.26, 0.28) * (0.12 + 0.22 * GLASSLIT) + (SUN * s0 * 0.10 + here * 0.16), cover * 0.72); bg += vec3(0.30, 0.66, 0.68) * line_ * (0.10 + 0.16 * GLASSLIT) + (SUN * 0.26 * s0 + here * 0.8 + TOPG * exp(-max(RIM - p.y, 0.0) * 1.1) * 0.5) * line_;
                for (int k = 0; k < 4; k++) { vec2 pu = vec2(abs(p.x + float(SIDE) * 2.0 * HALF) - pulses[k].y, p.y - pulses[k].x); float am = pulses[k].z; if (am > 0.01) bg += vec3(1.0, 0.66, 0.26) * am * (exp(-pu.x * pu.x * 1.4) + 0.35 * step(pu.x, 0.0) * exp(pu.x * 0.22)) * (exp(-abs(pu.y) * 9.0) * 1.6 + exp(-abs(pu.y) * 2.2) * 0.35); }
                if (SIDE != 0 && sidesOn > 0.5 && !has) { float e2 = (rowsA.x - p.y) / rowsA.y; int i = int(floor(e2)); if (i >= 0 && i < 6) { float z = (float(i) + 0.5 - e2) * rowsA.y, xs = SIDE < 0 ? HALF - p.x - 2.9 : p.x + HALF - 2.9; float d2 = box2(vec2(xs, z), vec2(2.35, 0.36), 0.36); if (d2 < 0.0) { float k = floor((SIDE < 0 ? -xs : xs) / 1.05 + 2.0); vec2 cell = vec2((SIDE < 0 ? -xs : xs) - (k - 1.5) * 1.05, z); bool in_ = k >= 0.0 && k <= 3.0 && box2(cell, vec2(0.485, 0.275), 0.05) < 0.0; vec3 body = bg * vec3(0.62, 0.84, 0.83); if (in_) body = cellColor(sideCells[(SIDE < 0 ? 0 : 24) + i * 4 + int(k)]) * (0.6 + 0.3 * s0); bg = body + vec3(0.4, 0.75, 0.75) * smoothstep(0.08, 0.0, -d2) * 0.6; } } }`}
                bg = bg * (1.0 - 0.85 * beamM) * mix(1.0, 0.30 + 0.70 * smoothstep(-5.6, -2.4, p.y), DIMS) + emit;
            }
            }
            if (r.id >= 0) { vec3 e2; vec2 b2; float foot_ = 0.0; ${o.paper ? '' : 'vec3 rw = SIDE == 1 ? rowsB : rowsA; foot_ = rw.z > 5.5 ? 0.5 * GLOW * exp(-max(r.p.y + 3.0, 0.0) * 0.95) : 0.0;'} bg = relShade(r, normalize(ld), rs, bg, foot_); }
            ${o.lids ? lidCode : ''}
            ${o.paper ? '' : `// Dust in the beam, in front of the wall. And the splinters.
            if (BEAMC.r > 0.01 && p.y < 30.0) { float b1 = across(p.xy), b0 = across(lo.xy), s_ = 0.0; for (int k = 0; k < 5; k++) { float u = 1.0 - (float(k) + random(8)) / 5.0 * 0.72, bb = mix(b0, b1, u); s_ += smoothstep(1.9, 0.9, abs(bb)); } vec3 q = lo + ld * best * 0.8; bg += BEAMC * s_ / 5.0 * (0.20 + 0.18 * tile(vec3(q.xy * 0.22 + vec2(0.05, 0.02) * time, 2.0 + time * 0.03)).x) * (1.0 - 0.55 * nearWord); }
            { float keep_ = 1.0; vec3 pc = pieceLight(o, d, r.id >= 0 ? r.t : best, keep_); bg = bg * keep_ + pc; }`}
            return bg;
        }`,
    })
}
