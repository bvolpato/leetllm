// A tray, near: ivory sliders on steel wires, a brass pin where each one belongs, silk from the slider to the pin, and the steel comb.
// Centimeters. x is the value, y goes along the row (a wire each PITCH), z is up from the white enamel. A slot is S wide.
import { group, letters, picture, rect, shader, text, type Node, type ShaderCamera } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { DIAL } from './dial'
import { LEAF, leafTexture, SUN, unit, type N as Num, type V3 } from './world'

export const S = 1.25, PITCH = 1.5
/** A comb: how far its teeth are over the enamel, the row where it starts, how many rows it covers, how wide its gaps are, the number of its first slot, and how many slots it has. */
export interface CombAt { high: number; row: number; rows?: number; gap?: number; first?: number }
export interface TrayOptions {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** Where each slider belongs, and where it is, in slots. The first is nearest to the eye. */
    marks: Float32Array | readonly number[] | ((t: number) => Float32Array)
    places: Float32Array | ((t: number) => Float32Array)
    combs?: (t: number) => readonly CombAt[]
    /** How many slots the combs of this shot have. */
    slots?: 16 | 4
    threads?: Num; drops?: boolean; sunny?: Num; exposure?: Num; samples?: number; sun?: V3; leafAt?: readonly [number, number]
    /** A dial whose needle adds the row: where its foot is, how large, and its needle, from -1 to 1 at the ends of the scale. `ghost` is where it belongs. */
    dial?: { at: V3; size: number; value: Num; ghost?: Num; plate?: string; face?: number }
    /** A brass coin that spins: where, and how far down it is (0 spins, 1 lies). */
    coin?: { at: readonly [number, number]; down: Num; face?: Num }
    wall?: number
    /** How deep the green shade is around the sun on the enamel: 1 by default. The two shots that were right from the first cut have 0. */
    deep?: Num
    /** A line at zero, and how much of it is painted. */
    zero?: Num
}
export const ROOF = `
        // The room as a smooth thing sees it: a glass roof with iron bars and a tree over it, white tile with sun, a band of dark glass, a green table.
        vec3 roof(vec3 p, vec3 d, float rough) {
            vec3 wall = mix(vec3(0.34, 0.37, 0.35), vec3(0.66, 0.70, 0.67), smoothstep(-0.2, 0.5, d.z));
            wall = mix(wall, vec3(0.030, 0.034, 0.033), smoothstep(0.10 + rough * 0.3, 0.16, d.z) * smoothstep(0.50, 0.44 - rough * 0.2, d.z));
            float az = atan(d.x, d.y); wall += vec3(1.5, 1.42, 1.22) * smoothstep(0.10 + rough * 0.5, -rough * 0.4, abs(az - 0.5 - 0.5 * d.z) - 0.16) * smoothstep(-0.3, -0.1, d.z) * (1.0 - smoothstep(0.08, 0.2, d.z));
            wall += vec3(1.3, 1.25, 1.1) * smoothstep(0.10 + rough * 0.5, -rough * 0.4, abs(az + 2.5 + 0.4 * d.z) - 0.22) + vec3(1.0, 0.98, 0.9) * smoothstep(0.10 + rough * 0.5, -rough * 0.4, abs(az - 2.75 + 0.4 * d.z) - 0.12);
            wall = mix(wall, vec3(0.05, 0.13, 0.085), smoothstep(0.1 + rough, 0.0, sdBox(vec2(abs(az) - 3.0, d.z + 0.06), vec2(0.25, 0.10))) * 0.8);
            if (d.z < 0.05) return wall;
            vec2 u = (p.xy + d.xy / d.z * 420.0) / 60.0; float so = 0.04 + rough * 1.2;
            vec2 f = abs(fract(u) - 0.5); float bar = max(smoothstep(0.43 - so, 0.46, f.x), smoothstep(0.45 - so, 0.48, f.y) * 0.7);
            float leaf_ = leaves(u * 0.85, 3.0, 0.55, 0.05 + so) * leaves(u * 1.15 + 4.0, 9.0, 0.35, 0.05 + so);
            vec3 sky_ = mix(vec3(0.95, 1.10, 1.25), vec3(2.1, 2.2, 2.2), 0.5 + 0.5 * noise(u * 0.22));
            vec3 g = mix(mix(vec3(0.030, 0.085, 0.012), vec3(0.22, 0.46, 0.06), 0.5 + 0.5 * noise(u * 1.7)), sky_, leaf_);
            g = mix(g, vec3(0.05, 0.055, 0.055), bar * 0.9);
            return mix(wall, g, smoothstep(9.0, 8.0, max(abs(u.x), abs(u.y))));
        }
`
/** The numbers of the slots, cut into the bar and filled with black. */
const numerals = (n: number) => group(rect(n * 100, 60, { fill: null, stroke: null }), ...Array.from({ length: n }, (_, k) => text(String(k + 1), { size: 34, font: FONT.ui, weight: 700, color: '#0a0b0c' }).at((k - (n - 1) / 2) * 100, 0)))
export function tray(name: string, o: TrayOptions): Node {
    const read = (v: TrayOptions['marks'], t: number) => (typeof v === 'function' ? v(t) : v instanceof Float32Array ? v : Float32Array.from(v))
    const n = read(o.marks, 0).length, slots = o.slots ?? 16, most = Math.max(1, o.combs?.(0).length ?? 1), D = o.dial
    return shader({
        name, camera: o.camera, samples: o.samples ?? 20, exposure: o.exposure ?? 1, grain: 0.05, vignette: 0.22, glare: 0.05, shutter: 1 / 60,
        uniforms: {
            toSun: unit(o.sun ?? SUN), marks: (t: number) => read(o.marks, t), places: (t: number) => read(o.places, t), threads: o.threads ?? 1, sunny: o.sunny ?? 1, leafAt: [...(o.leafAt ?? [0.55, 3.85])] as [number, number],
            combAt: (t: number) => { const list = o.combs?.(t) ?? []; return new Float32Array(Array.from({ length: most }, (_, i) => { const c = list[i]; return c ? [c.high, c.row, c.rows ?? 32, c.gap ?? 1, c.first ?? (slots === 16 ? -8 : -2)] : [99, 0, 32, 1, -8] }).flat()) },
            dialAt: D ? [...D.at] as [number, number, number] : [0, 0, 0], dialSize: D?.size ?? 1, dialTo: D?.value ?? 0, dialHome: D?.ghost ?? 9, dialFace: D?.face ?? 0,
            coinAt: o.coin ? [...o.coin.at] as [number, number] : [0, 0], coinDown: o.coin?.down ?? 1, coinFace: o.coin?.face ?? 0, zero: o.zero ?? 0, deep: o.deep ?? 1,
        },
        textures: { crown: leafTexture(), plate: picture(numerals(slots), { width: slots * S }), word: letters(o.dial?.plate ?? 'SUM', { font: FONT.ui, weight: 700, size: 0.11, tracking: 0.2 }), nought: letters('0', { font: FONT.ui, weight: 700, size: 0.62 }) },
        glsl: `${LEAF}${ROOF}${DIAL}
        const float WALL_ = ${(o.wall ?? -3.6).toFixed(2)}, S = ${S.toFixed(3)}, P = ${PITCH.toFixed(3)}, ZW = 1.02, SLOTS = ${slots.toFixed(1)}; const int COUNT = ${n}, COMBS = ${o.combs ? most : 0};
        // 1 ivory, 2 enamel, 3 wire, 4 brass, 5 silk, 6 a comb, 7 the rim, 8 a drop, 9 the dial, 10 its needle, 11 the coin
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        float slider(vec3 q) {
            // A tile of ivory, with a hairline down its face. It stands on its wire.
            float d = sdRoundBox(q - vec3(0.0, 0.0, 0.02), vec3(0.245, 0.20, 0.40), 0.055);
            if (q.y < -0.12) d = max(d, -sdBox(q - vec3(0.0, -0.21, 0.05), vec3(0.014, 0.035, 0.30)));
            if (q.z > 0.34) d = max(d, -sdBox(q - vec3(0.0, 0.0, 0.43), vec3(0.014, 0.30, 0.035)));
            return d;
        }
        // A grate of blades. Each of them has a notch for each wire. c: high, row, rows, gap, first.
        float combD(vec3 p, int k) {
            float high = combAt[k * 5], y0 = (combAt[k * 5 + 1] - 0.5) * P + 0.02, LONG = combAt[k * 5 + 2] * P - 0.04, G = S * combAt[k * 5 + 3], first = combAt[k * 5 + 4], mid = (first + (SLOTS - 1.0) * 0.5) * G, wide = (SLOTS * 0.5 + 0.35) * G;
            vec3 q = p - vec3(0.0, y0, high); float d = max(-q.y, q.y - LONG);
            float far_ = max(max(abs(q.x - mid) - wide, d), max(-q.z, q.z - 2.14)); if (far_ > 0.25) return far_;
            float i = clamp(floor(q.x / G + 1.0), first, first + SLOTS), x = q.x - (i - 0.5) * G;
            float half_ = 0.030 + 0.075 * smoothstep(0.0, 0.8, q.z);
            float blade = max(max(abs(x) - half_, d), max(-q.z + 0.6 * max(0.0, abs(x) - 0.015), q.z - 1.25));
            float ny = q.y + y0 - floor((q.y + y0) / P + 0.5) * P; blade = max(blade, -max(abs(ny) - 0.10, q.z - 0.75));
            // Bars hold them: one at the front, one at the end, and one for each eight wires.
            float by = q.y - 0.20; float bar = max(max(abs(q.x - mid) - wide, abs(q.z - 1.62) - 0.52), abs(by) - 0.20);
            float g = q.y - clamp(floor(q.y / (8.0 * P) + 0.5), 1.0, 40.0) * 8.0 * P; bar = min(bar, max(max(abs(q.x - mid) - wide, abs(q.z - 1.35) - 0.18), max(abs(g) - 0.16, d)));
            return (min(blade, bar) - 0.014) * 0.85;
        }
        vec4 dropAt(int i) { return i == 0 ? vec4(1.15, 1.35, 0.34, 0.12) : i == 1 ? vec4(1.75, 1.75, 0.13, 0.07) : i == 2 ? vec4(-2.35, 1.95, 0.24, 0.10) : vec4(2.9, 2.75, 0.28, 0.10); }
        vec3 onDial(vec3 p) { vec3 q = (p - dialAt) / dialSize; q.xy = turn(q.xy, dialFace); q.z -= 1.9; q.yz = turn(q.yz, 0.16); return q; }
        vec3 onCoin(vec3 p) { float lie = coinDown; vec3 q = (p - vec3(coinAt, mix(0.80, 0.065, lie))) / 0.74; float sp = time * 21.0 * (1.0 - lie); q.xy = turn(q.xy, sp); q.yz = turn(q.yz, mix(0.10, 1.5708, lie)); return q; }
        vec2 map(vec3 p) {
            vec2 m = vec2(p.z, 2.0);
            if (p.z < 1.52) {
                ${o.drops === false ? '' : 'if (p.z < 0.3) for (int i = 0; i < 4; i++) { vec4 w = dropAt(i); float d = sdEllipsoid(p - vec3(w.xy, 0.0), vec3(w.z * (1.0 + 0.1 * sin(float(i) * 3.0)), w.z, w.w)); m = near2(m, vec2(d, 8.0)); }'}
                float row = floor(p.y / P + 0.5), near_ = distance(p, eye);
                for (int j = 0; j < 2; j++) {
                    float f = row + float(j); int i = int(f); if (i < 0 || i >= COUNT) continue;
                    float y = p.y - f * P; if (near_ < 30.0) { float wi = length(vec2(y, p.z - ZW)) - 0.028 * smoothstep(30.0, 24.0, near_) - 0.001; if (wi < m.x) m = vec2(wi, 3.0); }
                    float at = places[i] * S, mk = marks[i] * S, x0 = min(at - 0.26, mk - 0.16), x1 = max(at + 0.26, mk + 0.16);
                    float bb = sdBox(vec3(p.x - 0.5 * (x0 + x1), y + 0.27, p.z - 0.72), vec3(0.5 * (x1 - x0), 0.50, 0.74));
                    if (bb > 0.10) { if (bb < m.x) m = vec2(bb, 1.0); continue; }
                    vec3 q = vec3(p.x - at, y, p.z - ZW);
                    float d = slider(q) * 0.9; if (d < m.x) m = vec2(d, 1.0 + 0.004 * float(i));
                    // A ring in its foot, for the silk. The pin.
                    vec3 r = q - vec3(0.0, -0.250, -0.30), b = vec3(p.x - mk, y + 0.60, p.z);
                    float pin = length(vec2(length(r.xz) - 0.042, r.y)) - 0.013;
                    pin = min(pin, min(max(length(b.xy) - 0.022, b.z - 0.86), length(b - vec3(0.0, 0.0, 0.88)) - 0.056)); pin = min(pin, max(length(b.xy) - 0.085 + 0.06 * smoothstep(0.0, 0.10, b.z), b.z - 0.09));
                    if (pin < m.x) m = vec2(pin, 4.0);
                    if (threads > 0.5 && abs(at - mk) > 0.012) {
                        vec3 a = vec3(at, f * P - 0.285, ZW - 0.335), e = vec3(mk, f * P - 0.60 - 0.028, 0.72);
                        vec3 ab = e - a, ap = p - a; float u = clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0); vec3 off = ap - ab * u; off.z += 0.012 * sin(3.1416 * u);
                        float t = length(off) - 0.0150 + 0.0026 * sin(u * length(ab) * 70.0 + atan(off.z, off.y) * 2.0);
                        // Turns around the pin, a knot at the ring, an end that was cut.
                        t = min(t, length(vec2(length(b.xy) - 0.031, mod(b.z + 0.013, 0.026) - 0.013 + 0.003 * sin(atan(b.y, b.x)))) - 0.0125 + step(0.055, abs(b.z - 0.72)) * 9.0);
                        t = min(t, sdEllipsoid(p - a - vec3(0.0, 0.0, -0.01), vec3(0.026, 0.026, 0.034)));
                        vec3 c0 = e + vec3(0.09 * sign(mk - at) + 0.05 * sin(f * 7.0), -0.05, -0.17 - 0.10 * hash(f)); t = min(t, sdCapsule(p, e, c0, 0.0105)); t = min(t, sdCapsule(p, mix(e, c0, 0.7), c0 + vec3(0.035, 0.0, 0.01), 0.006));
                        t *= 0.8; if (t < m.x) m = vec2(t, at > mk ? 5.2 : 5.7);
                    }
                }
            } else m.x = min(m.x, p.z - 1.45);
            // The wall of the tray, with a dark blue rim.
            if (p.y < WALL_ + 1.5) { vec3 w = p - vec3(0.0, WALL_, 0.0); float lean_ = 0.25 * w.z; float d = max(abs(w.y - lean_ + 0.3) - 0.05, abs(w.z - 0.6) - 0.95); d = smin(d, length(vec2(w.y - 0.10, w.z - 1.55)) - 0.13, 0.05); m = near2(m, vec2(d * 0.9, w.z > 1.36 ? 7.0 : 2.0)); }
            for (int k = 0; k < COMBS; k++) { float d = combD(p, k); if (d < m.x) m = vec2(d, 6.0 + 0.01 * float(k)); }
            ${D ? `{ vec3 q = onDial(p); float b = length(q) - 1.35; if (b > 0.2) m.x = min(m.x, b * dialSize); else m = near2(m, dialShape(q, dialTo, 1.0) * vec2(dialSize, 1.0));
            vec3 f = p - dialAt; f.z -= 0.45 * dialSize; float post = max(length(f.xy) - 0.10 * dialSize, abs(f.z) - 0.45 * dialSize); post = min(post, max(length(f.xy) - 0.32 * dialSize, abs(f.z + 0.40 * dialSize) - 0.05 * dialSize)); m = near2(m, vec2(post, 4.0)); }` : ''}
            ${o.coin ? `{ vec3 q = onCoin(p); float b = length(q) * 0.74 - 0.85; if (b > 0.15) m.x = min(m.x, b); else { float r = length(q.xz); float c = max(r - 0.95, abs(q.y) - 0.055) - 0.02; c = min(c, length(vec2(r - 0.90, abs(q.y) - 0.075)) - 0.035); m = near2(m, vec2(c * 0.74, 11.0)); } }` : ''}
            return m;
        }
        vec3 sunAt(vec3 p) {
            vec2 q = p.xy - toSun.xy / toSun.z * p.z;
            float l = leaves(q / 11.0 + leafAt, 4.0, 0.85, 0.05);
            return mix(vec3(0.05, 0.085, 0.025), vec3(1.0), l) * sunny;
        }
        vec3 far_(Ray ray) {
            // The room, far out of focus: tiles with sun, the dark glass of the gallery, gowns, a green cloth.
            vec3 d = ray.direction; vec2 u = vec2(d.x / max(d.y, 0.05), d.z / max(d.y, 0.05));
            vec3 c = mix(vec3(0.30, 0.34, 0.32), vec3(0.62, 0.66, 0.63), smoothstep(-0.3, 0.2, u.y));
            c += vec3(0.9, 0.86, 0.75) * smoothstep(0.10, -0.06, abs(u.x * 0.9 + u.y * 0.5 - 0.42) - 0.10) * sunny;
            c = mix(c, vec3(0.45, 0.48, 0.46), smoothstep(0.10, -0.06, sdRoundBox(u - vec2(-0.45, 0.02), vec2(0.03, 0.20), 0.05)));
            c = mix(c, vec3(0.80, 0.80, 0.74), smoothstep(0.10, -0.06, sdRoundBox(u - vec2(-0.22, 0.04), vec2(0.03, 0.22), 0.06)) * (0.4 + 0.6 * sunny));
            c = mix(c, vec3(0.020, 0.024, 0.023), smoothstep(0.22, 0.36, u.y)); return mix(c, c * vec3(0.10, 0.15, 0.12) + vec3(0.35, 0.36, 0.31) * smoothstep(0.10, -0.06, abs(u.x * 0.9 + u.y * 0.5 - 0.42) - 0.10) * sunny, deep);
        }
        // What a smooth thing mirrors: the roof, or what is near.
        vec3 mirrorOf(vec3 p, vec3 n, vec3 d, float rough, float near2_) {
            vec3 c = roof(p, d, rough); float t = 0.03, id = 0.0; bool got = false;
            if (near2_ > 0.0) for (int i = 0; i < 11; i++) { vec3 q = p + n * 0.01 + d * t; if (q.z > 2.6) break; vec2 m = map(q); if (m.x < 0.004 + 0.004 * t) { id = m.y; got = true; break; } t += max(m.x, 0.012); if (t > 4.5) break; }
            if (got) { vec3 k = id < 2.0 ? vec3(0.50, 0.45, 0.35) : id < 2.5 ? vec3(0.55) : id < 4.5 ? (id < 3.5 ? vec3(0.30) : vec3(0.36, 0.24, 0.10)) : id < 5.5 ? vec3(0.25, 0.01, 0.02) : id < 5.9 ? vec3(0.012) : id > 8.5 ? vec3(0.5) : vec3(0.24); c = mix(c, k * 0.9, smoothstep(4.5, 2.4, t)); }
            return c;
        }
        // Steel and brass: the roof over it, and under it the enamel and the ivory, and behind the wall of the tray the green and the dark of the room.
        vec3 metalEnv(vec3 p, vec3 r, float ro, float low) {
            vec3 e = roof(p, r, ro);
            if (r.z < 0.05) {
                float tz = (p.z - 0.6) / max(-r.z, 0.02); vec2 at = p.xy + r.xy * tz;
                vec3 lowC = mix(vec3(0.74, 0.75, 0.73), vec3(0.56, 0.47, 0.34), smoothstep(0.10, 0.45, noise(at * vec2(0.9, 1.6))) * 0.6) * low;
                vec3 backC = mix(vec3(0.040, 0.105, 0.070), vec3(0.15, 0.16, 0.155), smoothstep(-0.2, 0.3, noise(vec2(at.x * 0.10, 2.0)))); backC += vec3(0.9, 0.88, 0.8) * smoothstep(1.4, 0.4, abs(at.x - 9.0 + 0.2 * at.y));
                e = mix(e, mix(lowC, backC, smoothstep(WALL_ + 1.0, WALL_ - 3.5, at.y)), smoothstep(0.05, -0.02, r.z));
            }
            return e;
        }
        vec3 light(Ray ray) {
            Hit hit = march(ray, 70.0, 100);
            if (!hit.found) return far_(ray);
            vec3 p = hit.p, n = hit.n, v = -ray.direction; float foot = footprint(hit.t), fine = 1.0 - smoothstep(0.004, 0.03, foot);
            vec3 sunC = vec3(1.0, 0.955, 0.87) * 1.75;
            float nd = dot(n, toSun), sh = nd > 0.0 ? shadow(p + n * 0.012, toSun, 5.0, 0.006, hit.t > 20.0 ? 12 : 22) : 0.0;
            vec3 L = sunC * sunAt(p) * sh; float open_ = hit.t > 26.0 ? 0.75 : occlusion(p, n, 1.1);
            vec3 amb = mix(vec3(0.40, 0.42, 0.40), vec3(0.62, 0.69, 0.72), 0.5 + 0.5 * n.z) * 0.34 * (0.55 + 0.45 * sunny); amb *= mix(vec3(1.0), vec3(0.34, 0.44, 0.38), deep); { float away = deep * smoothstep(17.0, 46.0, hit.t); L *= 1.0 - 0.86 * away; amb *= 1.0 - 0.45 * away; }
            vec3 c; float id = floor(hit.id + 0.0005);
            if (id < 1.5) {
                int i = clamp(int((hit.id - 1.0) * 250.0 + 0.5), 0, COUNT - 1); float f = float(i); vec3 q = p - vec3(places[i] * S, f * P, ZW);
                // Ivory: its grain goes up, and no two tiles are as old as each other. Hands have made its foot and its edges brown.
                float own = hash(f * 3.7 + 1.0), grain_ = noise(vec3(q.x * 15.0 + own * 40.0, q.y * 15.0, q.z * 1.3)) + 0.5 * noise(vec3(q.x * 42.0 + own * 40.0, q.y * 42.0, q.z * 2.6)), cross_ = sin((q.x + q.z * 0.35) * 80.0 + 3.0 * noise(q * 5.0 + f)) * sin((q.x - q.z * 0.35) * 80.0);
                vec3 iv = mix(vec3(0.80, 0.695, 0.50), vec3(0.89, 0.835, 0.715), smoothstep(0.1, 0.9, own)) * (1.0 + 0.10 * grain_ + 0.03 * cross_ * fine);
                float old = smoothstep(0.05, 0.6, fbm(vec3(q.xz * 3.2, f * 1.7), 4) + 0.25 * (own - 0.5) - 0.35 * q.z); iv = mix(iv, vec3(0.62, 0.42, 0.18), 0.42 * old);
                float edge = smoothstep(0.17, 0.245, abs(q.x)) + smoothstep(0.30, 0.42, abs(q.z - 0.02)); iv = mix(iv, vec3(0.55, 0.36, 0.16), 0.16 * min(edge, 1.0) * (0.5 + 0.5 * noise(q * 9.0 + f)));
                float crack = smoothstep(0.009, 0.001, abs(q.x - 0.10 * (own - 0.5) + 0.03 * noise(vec2(q.z * 5.0, f)))) * step(0.62, own) * smoothstep(0.40, 0.05, abs(q.z - 0.25)) * step(0.3, abs(n.y)); iv *= 1.0 - 0.55 * crack * fine;
                float line_ = (q.z > 0.30 || (q.y < -0.15 && abs(q.z - 0.05) < 0.30)) ? smoothstep(0.017 + foot, 0.017 - foot, abs(q.x)) : 0.0;
                iv = mix(iv, vec3(0.012), line_);
                vec3 m = normalize(n + fine * 0.012 * vec3(noise(p * 30.0), noise(p * 30.0 + 5.0), noise(p * 30.0 + 9.0)));
                // Light goes into ivory a little.
                float wrap_ = max((dot(n, toSun) + 0.35) / 1.35, 0.0);
                c = iv * L * mix(max(nd, 0.0), wrap_, 0.35) + iv * iv * vec3(1.0, 0.82, 0.55) * sunC * sunAt(p) * 0.30 * thin(p, n, 0.35) + iv * amb * open_ * 1.15;
                c += shade(surface(vec3(0.0), 0.22), Hit(true, hit.t, p, m, 0.0), ray, toSun, L) * 0.9;
                c += roof(p, reflect(-v, m), 0.16) * fresnel(max(dot(m, v), 0.0), 0.05) * mix(0.3, 1.0, open_);
            } else if (id < 2.5) {
                // White enamel on iron: waves of the fire in its glaze, hairlines, a chip.
                vec3 base = vec3(0.83, 0.845, 0.825) * (1.0 + 0.03 * fbm(p.xy * 0.5, 3));
                float row = floor(p.y / P + 0.5), y = p.y - row * P; float rule = smoothstep(0.008 + foot, 0.008, abs(y + 0.60));
                int i = int(row); float mk = i >= 0 && i < COUNT ? marks[i] * S : 99.0; float tick = smoothstep(0.016 + foot, 0.016 - foot * 0.5, abs(p.x - mk)) * smoothstep(0.40, 0.37, abs(y + 0.60));
                float rulers = smoothstep(0.009 + foot, 0.009, abs(fract(p.x / S + 0.5) - 0.5) * S) * smoothstep(0.10, 0.08, abs(y + 0.60));
                base = mix(base, vec3(0.03, 0.032, 0.035), max(max(0.55 * rule, tick), 0.5 * rulers) * 0.92 * smoothstep(60.0, 26.0, hit.t));
                { float fy = foot / max(dot(n, v), 0.03), l_ = abs(y + (v.y / max(v.z, 0.05)) * 0.0); base = mix(base, vec3(0.34, 0.35, 0.355), smoothstep(22.0, 30.0, hit.t) * min(1.0, 0.07 / (0.04 + fy)) * smoothstep(0.04 + fy, 0.0, l_) * step(-0.5, p.y / P) * step(p.y / P, float(COUNT) - 0.5)); }
                if (zero > 0.01) { float zr = floor(p.y / (6.0 * P)) * 6.0 * P + 3.0 * P, on = smoothstep(0.0, 6.0, zero * 170.0 - p.y); base = mix(base, vec3(0.02, 0.05, 0.22), on * max(smoothstep(0.055 + foot, 0.055 - foot, abs(p.x)), smoothstep(foot, -foot, nought((p.xy - vec2(-1.35, zr)) * vec2(1.0, 0.55))))); }
                vec3 cz = voronoi(vec3(p.xy * 0.42 + 0.3 * noise(p.xy * 0.8), 5.0)); base *= 1.0 - 0.22 * smoothstep(0.020 + foot, 0.004, cz.y) * smoothstep(-0.2, 0.4, noise(p.xy * 0.23 + 4.0));
                float e = length((p.xy - vec2(6.4, -0.9)) * vec2(1.0, 1.5)) - 0.20 - 0.10 * noise(p.xy * 3.0) - 0.05 * noise(p.xy * 9.0), chip = smoothstep(0.02, -0.02, e) * step(-5.0, WALL_);
                base = mix(base, mix(vec3(0.10, 0.10, 0.11), mix(vec3(0.035, 0.03, 0.03), vec3(0.12, 0.05, 0.02), smoothstep(-0.1, 0.4, fbm(p.xy * 4.0, 3))), smoothstep(0.0, -0.08, e)), chip);
                vec3 m = normalize(n + 0.010 * vec3(noise(p.xy * 0.9), noise(p.xy * 0.9 + 7.0), 0.0) + 0.0035 * vec3(noise(p.xy * 4.0), noise(p.xy * 4.0 + 3.0), 0.0));
                float fr = fresnel(max(dot(m, v), 0.0), 0.055) * (1.0 - chip);
                c = base * (L * max(nd, 0.0) + amb * open_) * (1.0 - fr) + mirrorOf(p, n, reflect(-v, m), 0.04, step(hit.t, 15.0)) * fr * mix(1.5, 0.8, deep);
                c += base * vec3(0.10, 0.08, 0.04) * (1.0 - open_);
                c += shade(surface(vec3(0.0), 0.10), Hit(true, hit.t, p, m, 0.0), ray, toSun, L) * 0.5;
            } else if (id < 5.0) {
                bool brass = id > 3.5; vec3 col = brass ? vec3(0.83, 0.58, 0.24) : vec3(0.60, 0.61, 0.62); float tar = brass ? clamp(0.5 + 0.8 * fbm(p * 14.0, 3), 0.0, 1.0) : 0.0; col = mix(col, col * vec3(0.45, 0.38, 0.30), tar * 0.5);
                float ro = brass ? 0.22 + 0.15 * tar : 0.34; vec3 m = normalize(n + (brass ? 0.03 : 0.0) * vec3(noise(p * 40.0), noise(p * 40.0 + 4.0), noise(p * 40.0 + 8.0)) * fine), e = metalEnv(p, reflect(-v, m), ro, 0.8);
                if (!brass) e = mix(e, vec3(0.55, 0.57, 0.56), 0.45);
                c = col * e * mix(0.35, 1.0, open_) * 0.85 + shade(surface(col, ro + 0.08, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, L) * (brass ? 0.8 : 0.4);
            } else if (id < 5.95) {
                bool red = hit.id < 5.5; vec3 k = red ? vec3(0.50, 0.008, 0.032) : vec3(0.013, 0.013, 0.015);
                float tw = 0.75 + 0.35 * sin((p.x * 1.0 + p.z * 0.6 + p.y * 0.5) * 120.0) * fine; vec3 h = normalize(v + toSun), ta = normalize(cross(n, vec3(0.0, 1.0, 0.1))); float st = dot(h, ta);
                c = k * tw * (L * (0.35 + 0.65 * max(nd, 0.0)) + amb * open_ * 1.1) + (red ? vec3(1.0, 0.42, 0.42) : vec3(0.5, 0.52, 0.56)) * (L * 0.16 + 0.06) * pow(max(1.0 - st * st, 0.0), 24.0) * tw * open_;
            }
            if (hit.id > 10.5) {
                vec3 q = onCoin(p); float r = length(q.xz), relief = noise(q.xz * 5.0 + sign(q.y) * 7.0) * smoothstep(0.75, 0.6, r); vec3 col = mix(vec3(0.86, 0.60, 0.24), vec3(0.36, 0.21, 0.08), smoothstep(-0.1, 0.5, fbm(q * 6.0, 3)) * 0.6), m = normalize(n + 0.05 * vec3(noise(q.xz * 5.0), noise(q.xz * 5.0 + 4.0), 0.0) * step(r, 0.8) * (1.0 + relief * 0.0));
                // One side is for too high, and one for too low.
                float mark = smoothstep(0.02, -0.02, q.y < 0.0 ? sdBox(q.xz, vec2(0.10, 0.46)) : 1.0); mark = max(mark, smoothstep(0.02, -0.02, sdBox(q.xz, vec2(0.46, 0.10)))) * step(0.04, abs(q.y)); col = mix(col, q.y < 0.0 ? vec3(0.45, 0.01, 0.03) : vec3(0.02), mark);
                c = col * metalEnv(p, reflect(-v, m), 0.2, 0.9) * mix(0.4, 1.0, open_) + shade(surface(col, 0.25, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, L);
            } else if (hit.id > 8.5) {
                vec3 q = onDial(p); bool needle = hit.id > 9.5; float fr = needle ? 0.30 : fresnel(max(dot(n, v), 0.0), 0.055);
                vec3 k = needle ? vec3(0.020, 0.028, 0.060) : dialColor(q, dialHome, foot / dialSize, 1.0, word(q.xz - vec2(0.0, 0.02)));
                c = k * (L * max(nd, 0.0) + (amb * 1.25 + vec3(0.40, 0.39, 0.36) * (0.3 + 0.7 * sunny) * max(-n.y, 0.0)) * mix(0.6, 1.0, open_)) + roof(p, reflect(-v, n), 0.06) * fr * 0.8 + shade(surface(vec3(0.0), 0.12), hit, ray, toSun, L) * 0.6;
            } else if (hit.id > 7.5) {
                vec3 base = vec3(0.80, 0.82, 0.81); float ring = smoothstep(0.75, 0.1, n.z), into = max(dot(normalize(n.xy + 1e-4), -normalize(toSun.xy)), 0.0) * smoothstep(0.98, 0.6, n.z);
                c = base * (L * 0.42 * (1.0 - 0.6 * ring) + amb * 0.75) + base * sunC * sunAt(p) * 0.85 * into;
                c = mix(c, roof(p, reflect(-v, n), 0.0), fresnel(max(dot(n, v), 0.0), 0.03)) + shade(surface(vec3(0.0), 0.05), hit, ray, toSun, L) * 1.5;
            } else if (hit.id > 6.6) {
                float wear = smoothstep(0.15, 0.45, fbm(vec3(p.x * 1.3, p.yz * 3.0), 4)); vec3 k = mix(vec3(0.010, 0.016, 0.055), vec3(0.045, 0.035, 0.03), wear);
                c = k * (L * max(nd, 0.0) + amb) + roof(p, reflect(-v, n), 0.06) * fresnel(max(dot(n, v), 0.0), 0.05) * (1.0 - wear) + shade(surface(vec3(0.0), 0.12), hit, ray, toSun, L) * (1.0 - wear);
            } else if (hit.id > 5.95) {
                // Polished steel. The bar was brushed along its length, the blades are mirrors that have worked.
                int k = int((hit.id - 6.0) * 100.0 + 0.5); float G = S * combAt[k * 5 + 3], first = combAt[k * 5 + 4]; vec3 q = p - vec3(0.0, (combAt[k * 5 + 1] - 0.5) * P + 0.02, combAt[k * 5]); float mid = (first + (SLOTS - 1.0) * 0.5) * G;
                bool front = n.y < -0.6, bladeOf = !front && q.z < 1.2; float near_ = 1.0 - smoothstep(0.006, 0.04, foot), brush = noise(vec2(p.x * 0.9, p.z * 46.0)) + 0.6 * noise(vec2(p.x * 2.4, p.z * 110.0));
                float tar = smoothstep(0.05, 0.55, fbm(p * vec3(0.55, 0.3, 1.1) + 5.0, 4)), wipe = fbm(vec2(p.x * 0.5 + p.z * 0.8, p.z * 2.5) + 2.0, 3); vec3 col = mix(vec3(0.70, 0.705, 0.71), vec3(0.44, 0.425, 0.40), 0.5 * tar);
                vec3 m = normalize(n + (front ? vec3(0.014 * wipe, 0.0, brush * 0.026 * near_ + 0.02 * wipe) : vec3(0.0, 0.010 * noise(vec2(p.y * 1.4, p.z * 3.0)), 0.012 * wipe))); float ro = front ? 0.14 + 0.10 * tar : 0.05;
                vec3 r = reflect(-v, m); r = normalize(r + (front ? vec3(0.012, 0.012, 0.055) : vec3(0.008)) * (vec3(random(11), random(12), random(13)) - 0.5));
                vec3 e = metalEnv(p, r, ro, p.y + r.y > q.y + p.y ? 0.75 : 0.95);
                // A blade mirrors the next blade, and between them the strip of light on the enamel.
                if (bladeOf) { float up = clamp(q.z / 1.2, 0.0, 1.0); e = mix(vec3(0.80, 0.80, 0.77) * (0.35 + 0.85 * sunny * smoothstep(0.75, 0.0, up)), e, 0.35) * mix(1.15, 0.42, up) + vec3(1.2) * smoothstep(0.05, 0.0, abs(up - 0.30 - 0.05 * noise(vec2(p.y * 0.8, 1.0)))) * 0.35 * sunny; }
                float ink = 0.0, lip = 0.0; if (front && q.z > 1.1) { vec2 u = vec2(q.x - mid, q.z - 1.66) * vec2(S / G, 1.0); ink = plate(u).a; lip = plate(u + vec2(0.006, -0.010)).a - plate(u - vec2(0.006, -0.010)).a; float g = fract(q.x / G + 0.5) - 0.5; ink = max(ink, smoothstep(0.014 + foot, 0.014 - 0.5 * foot, abs(g) * G) * smoothstep(1.34, 1.32, q.z) * step(abs(q.x - mid), SLOTS * 0.5 * G)); }
                c = col * e * mix(0.30, 1.0, occlusion(p, n, 0.7)) + shade(surface(col, ro + 0.1, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, L) * 0.6;
                c = mix(c, vec3(0.010), ink * 0.95) + max(-lip, 0.0) * 0.35;
            }
            // It ends in the dark of the room, and not at an edge.
            return mix(c, far_(ray), deep * smoothstep(40.0, 64.0, hit.t));
        }`,
    })
}
