// The great lens from near: a barrel of glass in the lamp room, 600 mm in radius and 1,400 mm high, with a facet for each
// word and piece of a word: 471 around and 322 high. A round pane in a brass ring can be taken out. Millimeters, z is up.
import { group, picture, rect, shader, text, type Vec3 } from 'vizmatic/stage'
import { FONT, hash } from '../../../kit'
import list from '../data/pieces.json'
import { HAND } from './hand'
import { AMBER, GREEN } from './outside'
import type { At } from './outside'

const FIRST = ['an', 'called', 'a', 'surrounded', 'island']
/** Real pieces of the vocabulary, in a mixed order. Each one is there one time. */
const WORDS = [...FIRST, ...list.filter((w) => !FIRST.includes(w) && w !== 'islands').map((w, i) => [hash(i * 3.7 + 1), w] as const).sort((a, b) => a[0] - b[0]).map(([, w]) => w)]
const COLS = 14, CELLW = 480, PITCH = 140, LINES = Math.ceil(WORDS.length / COLS), WIDE = COLS * CELLW, TALL = LINES * PITCH
let made: ReturnType<typeof picture> | null = null
/** The words as one drawing, and the GLSL that reads word r at q, in heights of a capital. */
export const pieces = () => (made ??= picture(group(rect(WIDE, TALL, { fill: '#ffffff00', stroke: null }), ...WORDS.map((w, i) => text(w, { size: 100, font: FONT.heart, color: '#ffffff' }).at(((i % COLS) + 0.5) * CELLW - WIDE / 2, (Math.floor(i / COLS) + 0.5) * PITCH - TALL / 2))), { width: WIDE / 66, texels: 4096 }))
export const PIECES = /* glsl */ `
float piece(float r, vec2 q) {
    if (abs(q.y) > ${(PITCH / 132).toFixed(4)} || abs(q.x) > ${(CELLW / 132).toFixed(4)}) return 4.0;
    float col = mod(r, ${COLS}.0), line = floor(r / ${COLS}.0 + 0.001);
    return (0.5 - words9(vec2(q.x + (col + 0.5) * ${(CELLW / 66).toFixed(4)} - ${(WIDE / 132).toFixed(4)}, q.y + ${(TALL / 132).toFixed(4)} - (line + 0.5) * ${(PITCH / 66).toFixed(4)})).a) * 0.12;
}
float pieceOf(vec2 c) { return 5.0 + mod(c.x + 21.0 * c.y + ${(WORDS.length - 5) * 40}.0, ${WORDS.length - 5}.0); }`

export const CELL: readonly [number, number] = [2 * Math.PI * 600 / 471, 1400 / 322]
/** The middle of a facet: columns from the front, which looks to -y, and rows from the middle. */
export const facet = (col: number, row: number): Vec3 => { const a = -Math.PI / 2 + ((col + (((row % 2) + 2) % 2 ? 0.5 : 0)) * CELL[0]) / 600; return [Math.cos(a) * 601, Math.sin(a) * 601, row * CELL[1]] }
export interface Facets {
    eye: At<Vec3>; target: At<Vec3>; lens: At<number>; roll?: At<number>; aperture: At<number>; focus: At<number | Vec3>
    /** How high the lamp is inside, how bright it is, and how far the odds show. */
    lampZ: At<number>; lamp: At<number>; odds: At<number>
    /** How far the round pane has come out, in millimeters, and how far the hand is there. */
    pull?: At<number>; hand?: At<number>; exposure?: number
}
export function facets(o: Facets) {
    return shader({
        name: 'facets', shutter: 1 / 60, samples: { film: 16, draft: 6 },
        camera: (t) => ({ eye: o.eye(t), target: o.target(t), lens: o.lens(t), aperture: o.aperture(t), focus: o.focus(t), ...(o.roll ? { roll: o.roll(t) } : {}) }),
        uniforms: { amber: AMBER, green: GREEN, lampZ: o.lampZ, lampOn: o.lamp, odds: o.odds, pull: (t: number) => o.pull?.(t) ?? 0, handIn: (t: number) => o.hand?.(t) ?? 0 },
        textures: { words9: pieces() }, exposure: o.exposure ?? 1.2, grain: 0.1, vignette: 0.35, glare: 0.08,
        glsl: /* glsl */ `
        const float RB = 600.0, CW = ${CELL[0].toFixed(4)}, CH = ${CELL[1].toFixed(4)}, RL = 310.0;
        ${PIECES}
        // Which word a facet has, and how likely it is.
        float wordOf(vec2 c, out float p) {
            p = 0.00001;
            if (c.x == 0.0 && c.y == 0.0) { p = 0.8615; return 0.0; }
            if (c.x == 1.0 && c.y == -2.0) { p = 0.0532; return 1.0; }
            if (c.x == -2.0 && c.y == 2.0) { p = 0.0398; return 2.0; }
            if (c.x == 2.0 && c.y == 3.0) { p = 0.0062; return 3.0; }
            if (c.x == -3.0 && c.y == -3.0) { p = 0.0056; return 4.0; }
            p = 0.0006 * pow(hash(c + 17.0), 12.0);
            return pieceOf(c);
        }
        // ── The lamp room: fog with the light in it, iron bars, a floor of stone and the dome ──
        vec3 outside2(vec3 d) {
            float up = max(d.z + 0.1, 0.0);
            vec3 c = mix(vec3(0.015, 0.018, 0.0135), vec3(0.002, 0.0025, 0.002), smoothstep(0.0, 0.5, up)) * (0.7 + 0.8 * fbm(d * vec3(3.0, 3.0, 9.0) + time * 0.02, 3));
            return c + amber * 0.13 * exp(-d.z * d.z * 17.6) * (0.35 + 0.65 * smoothstep(-0.2, 1.0, d.x)) * (0.75 + 0.6 * fbm(d * 5.0 + time * 0.03, 3));
        }
        vec3 room(Ray ray, float from, float most, out float barT) {
            barT = 1e6;
            vec3 c = outside2(ray.direction);
            vec2 d = ray.direction.xy, o = ray.origin.xy;
            float a = dot(d, d), best = most; vec3 n = vec3(0.0); bool stone = false;
            for (int i = 0; i < 12; i++) {
                float k = (float(i) + 0.5) / 12.0 * 6.2832; vec2 q = o - vec2(cos(k), sin(k)) * 1470.0;
                float b = dot(q, d), c0 = dot(q, q) - 30.0 * 30.0, h = b * b - a * c0;
                if (h < 0.0) continue;
                float t = (-b - sqrt(h)) / a;
                if (t > from && t < best && abs(ray.origin.z + ray.direction.z * t) < 1230.0) { best = t; n = normalize(vec3(q + d * t, 0.0)); }
            }
            float b = dot(o, d), c1 = dot(o, o) - 1470.0 * 1470.0, h = b * b - a * c1;
            if (h > 0.0) for (int i = 0; i < 2; i++) {
                float t = (-b + (i == 0 ? -1.0 : 1.0) * sqrt(h)) / a, z = ray.origin.z + ray.direction.z * t, w = abs(abs(z) - 420.0);
                if (t > from && t < best && w < 24.0) { best = t; vec2 q = o + d * t; float u = (abs(z) - 420.0) / 24.0; n = normalize(vec3(q / 1470.0 * (i == 0 ? 1.0 : -1.0) * sqrt(max(1.0 - u * u, 0.0)), u * sign(z))); }
            }
            float fl = (-1180.0 - ray.origin.z) / ray.direction.z;
            if (fl > from && fl < best && length((o + d * fl)) < 1520.0) { best = fl; n = UP; stone = true; }
            float dm = (1230.0 - ray.origin.z) / ray.direction.z;
            if (dm > from && dm < best && length((o + d * dm)) < 1700.0) { best = dm; n = -UP; }
            if (best < most) {
                barT = best; vec3 p = ray.origin + ray.direction * best, v = vec3(0.0, 0.0, lampZ * 0.5) - p; float far = length(v);
                // Iron has a dark side, and a narrow light. The floor is gray stone.
                vec3 warm = mix(amber, vec3(1.0, 0.86, 0.68), 0.62), col = stone ? vec3(0.20, 0.196, 0.18) * (0.55 + 0.9 * fbm(p * 0.012, 5)) : vec3(0.030, 0.029, 0.027);
                float nl9 = max(dot(n, v / far), 0.0), spec9 = pow(max(dot(reflect(ray.direction, n), v / far), 0.0), 18.0);
                c = (col * nl9 * 1.5 + vec3(0.26, 0.25, 0.235) * (stone ? 0.04 : 0.34) * spec9) * warm * (0.5 + 1.0 * lampOn + 0.6 * odds) / (1.0 + far * far / 900000.0) + col * vec3(0.10, 0.11, 0.09) + outside2(reflect(ray.direction, n)) * (stone ? 0.03 : 0.22);
            }
            return c;
        }
        float cells(vec3 p, out vec2 id, out vec2 f) {
            float row = p.z / CH, r0 = floor(row + 0.5), col = (atan(p.y, p.x) + 1.5707963) * RB / CW - 0.5 * mod(r0, 2.0);
            if (col > 235.5) col -= 471.0; if (col < -235.5) col += 471.0;
            id = vec2(floor(col + 0.5), r0);
            f = vec2(col - id.x, row - r0);
            vec2 e = (0.5 - abs(f)) * vec2(CW, CH);
            float edge = min(e.x, e.y), h = hash(id);
            // A prism: it leans up or down, and its edges are cut.
            return 0.30 * f.y * (id.y > 0.0 ? -1.0 : 1.0) + 0.16 * (h - 0.5) + 0.12 * f.x * (hash(id + 3.0) - 0.5) - 0.34 * smoothstep(0.42, 0.0, edge);
        }
        // On the barrel, as a flat sheet: along and up, from the middle of the pane.
        vec2 flat2(vec3 p) { float a = atan(p.y, p.x) + 1.5707963; if (a > 3.1416) a -= 6.2832; return vec2(a * RB, p.z); }
        bool barrel(Ray ray, out float t, out vec3 p) {
            vec2 d = ray.direction.xy, o = ray.origin.xy;
            float a = dot(d, d), b = dot(o, d), c0 = dot(o, o) - (RB + 0.5) * (RB + 0.5), h = b * b - a * c0;
            t = 1e6; p = vec3(0.0);
            if (h < 0.0) return false;
            t = (-b - sqrt(h)) / a; p = ray.origin + ray.direction * t;
            return t > 0.0 && abs(p.z) < 760.0;
        }
        vec3 glassOf(Ray ray, vec3 p, float t, float lampOn, float odds) {
            vec2 id, f;
            for (int i = 0; i < 2; i++) { float dd = length(p.xy) - RB - cells(p, id, f); t += dd * 0.8; p = ray.origin + ray.direction * t; }
            vec3 out3 = normalize(vec3(p.xy, 0.0)), side = normalize(cross(UP, out3));
            vec2 i2, f2; float e = 0.06, h0 = cells(p, id, f), hx = cells(p + side * e, i2, f2), hz = cells(p + UP * e, i2, f2);
            float foot = footprint(t), fine = smoothstep(2.2, 0.35, foot);
            vec2 s2 = flat2(p); float r = length(s2), inPane = smoothstep(RL, RL - 2.0, r), ringF = fract((r - 105.0) / 36.0), slope = r < 105.0 ? r * 0.0022 : 0.10 + 0.30 * ringF;
            vec3 n = normalize(out3 - side * (hx - h0) / e * fine - UP * (hz - h0) / e * fine);
            n = normalize(bumped(n, p, 0.35, 0.02 * fine) + (side * s2.x + UP * s2.y) / max(r, 1.0) * slope * inPane * (1.0 - 0.75 * fine));
            float cosv = max(dot(n, -ray.direction), 0.0), fr = fresnel(cosv, 0.05), pr, w = wordOf(id, pr), bt;
            vec2 q = vec2(f.x * CW, f.y * CH) / 1.22, ed = (0.5 - abs(f)) * vec2(CW, CH);
            float edge = min(ed.x, ed.y), frost = smoothstep(0.05, -0.05, piece(w, q)) * smoothstep(0.9, 0.25, foot), inner = lampOn * 0.6 + odds * 0.5;
            // The facets under the numbers have no word then.
            bool bare = (id.y == 1.0 && (id.x == 0.0 || id.x == -1.0)) || (id.y == -1.0 && (id.x == 0.0 || id.x == 1.0)) || (id.y == 3.0 && (id.x == -2.0 || id.x == -3.0));
            if (bare) frost *= 1.0 - clamp(odds, 0.0, 1.0);
            vec3 refl = reflect(ray.direction, n), c = outside2(refl) * fr * 3.0;
            float bars = smoothstep(0.90, 1.0, cos(atan(refl.y, refl.x) * 12.0)); c *= 1.0 - 0.7 * bars;
            // Deep glass: sea green at the edges, where it is thick, and amber where the lamp shines through.
            float farOf = smoothstep(0.5, 1.5, foot), g9 = mix(hash(id + 9.0), 0.5, farOf), g41 = mix(hash(id + 41.0), 0.5, farOf);
            c += green * (0.012 + 0.016 * farOf) * (0.5 + 2.6 * exp(-edge * 4.0)) + green * 0.05 * farOf * pow(1.0 - cosv, 2.0);
            float dz = (p.z - lampZ) / 230.0, near = exp(-dz * dz) * max(dot(out3, -ray.direction), 0.0), wide = exp(-dz * dz * 0.12);
            vec2 nl = nearRay(ray, vec3(0.0, 0.0, lampZ));
            c += amber * lampOn * (near * (0.06 + 0.12 * g9) * (1.0 - 0.6 * fine) * (1.0 - 0.55 * farOf) + wide * 0.030 * (1.0 - 0.8 * farOf) + 0.022 * fine + 0.035 * g41 * g9 * (1.0 - 0.8 * farOf)) * (0.55 + 0.45 * smoothstep(0.0, 0.5, edge)) * (1.0 + 1.2 * frost);
            c += amber * lampOn * (0.28 * exp(-nl.x * nl.x / 30000.0) + 0.9 * exp(-nl.x * nl.x / 2600.0)) * (1.0 - 0.92 * fine) * (0.65 + 0.5 * mix(hash(id + 31.0), 0.5, farOf));
            // Some facets look right at the lamp: they glitter.
            float gl = pow(hash(id + 21.0 + floor(hash(id) * 9.0 + time * 1.6)), 34.0);
            c += vec3(1.0, 0.78, 0.46) * gl * near * lampOn * mix(3.0, 0.8, inPane) * smoothstep(0.25, 1.4, foot);
            c += mix(vec3(0.62, 0.66, 0.60), vec3(1.0, 0.80, 0.52), clamp(lampOn, 0.0, 1.0)) * frost * (0.15 + 0.16 * lampOn * wide);
            // What the light finds: the odds of each word.
            float on = odds * pow(pr, 0.75), chip = smoothstep(0.02, 0.45, edge), beamy = 0.55 + 0.75 * exp(-dot(f * vec2(1.6, 1.2), f * vec2(1.6, 1.2)) * 5.0) + 0.25 * smoothstep(0.3, 0.9, sin(f.x * 26.0 + 5.0 * noise(p * 0.5)) * sin(f.y * 9.0 + 1.0));
            c += amber * on * (1.5 * chip + 0.4) * beamy + vec3(1.0, 0.80, 0.48) * on * frost * 7.0;
            vec3 g = p - vec3(0.0, -RB, 0.0);
            c += amber * odds * 0.16 * exp(-dot(g, g) * 0.0060) * (0.35 + frost + 2.0 * exp(-edge * 5.0));
            // From far, the bright facet is a star in the glass.
            c += (amber * 1.6 + vec3(0.6, 0.4, 0.2)) * odds * exp(-r * r / 160.0) * smoothstep(0.4, 1.2, foot) + amber * odds * 0.10 * exp(-r / 60.0) * smoothstep(0.4, 1.2, foot);
            // The rings of the pane.
            float groove = r < 105.0 ? smoothstep(101.0, 105.0, r) : smoothstep(0.88, 0.97, ringF);
            c *= mix(1.0, 0.72 + 0.5 * ringF, inPane * step(105.0, r));
            return mix(c, c * 0.14 + green * 0.10 + amber * 0.03 * inner, groove * inPane);
        }
        // Brass as it is at the lamps: a bright line, a warm slope, and a dark side.
        vec3 brass(vec3 n, Ray ray, vec3 p) {
            n = bumped(n, p, 0.02, 0.03);
            vec3 r = reflect(ray.direction, n), key = normalize(vec3(-0.45, -0.62, 0.64)), low = normalize(vec3(0.75, -0.45, -0.25)), f0 = vec3(0.66, 0.49, 0.25);
            float up = r.z, env = 0.020 + 0.10 * smoothstep(-0.1, 0.9, up) + 0.030 * smoothstep(0.1, -0.6, up);
            vec3 c = f0 * env * vec3(1.0, 0.93, 0.80);
            c += f0 * vec3(1.0, 0.92, 0.80) * (1.5 * pow(max(dot(r, key), 0.0), 34.0) + 0.16 * pow(max(dot(r, key), 0.0), 5.0));
            c += f0 * amber * (0.35 + 0.8 * lampOn + 0.5 * odds) * (0.9 * pow(max(dot(r, low), 0.0), 26.0) + 0.07 * pow(max(dot(r, vec3(0.0, 1.0, 0.0)), 0.0), 3.0));
            return c * (0.85 + 0.25 * noise(p * 0.03));
        }
        ${HAND}
        vec3 paneAt() { return vec3(0.0, -RB - pull, 0.0); }
        vec2 map(vec3 p) {
            vec3 l = (p - paneAt() - vec3(0.0, 0.0, -480.0)) / 1000.0;
            float bar = min(sdCapsule(l, vec3(0.0, 0.0, 0.150), vec3(0.0, 0.0, -0.18), 0.017), min(length(l - vec3(0.0, 0.0, 0.150)) - 0.03, length(l - vec3(0.0, 0.0, -0.18)) - 0.026));
            vec2 h = handOf(l - vec3(0.55, -0.40, -0.75) * (1.0 - handIn));
            return bar < h.x ? vec2(bar * 1000.0, 1.0) : vec2(h.x * 1000.0, h.y);
        }
        vec3 light(Ray ray) {
            float t, bt; vec3 p, c = vec3(0.0); float depth = 1e6;
            // What it is: 0 nothing, 1 glass, 2 brass, 3 the hole of the pane.
            float away9 = 0.0; int what = 0; vec3 under = vec3(0.0), n = UP; Ray own = ray; float tt = 1e6; vec3 pp = vec3(0.0);
            if (barrel(ray, t, p)) {
                float r = length(flat2(p)); vec3 out3 = normalize(vec3(p.xy, 0.0)), side = normalize(cross(UP, out3)); bool front = p.y < 0.0;
                depth = t; tt = t; pp = p; what = 1;
                if (abs(p.z) > 700.0) { what = 2; n = out3; }
                else if (front && pull > 0.5 && r < RL) { what = 3; depth = t + 500.0; }
                else if (front && pull < 0.5 && r > RL - 1.0 && r < RL + 17.0) { float u = (r - RL - 8.0) / 9.0; vec2 d2 = flat2(p) / r; what = 2; n = normalize(out3 * sqrt(max(1.0 - u * u, 0.05)) + (side * d2.x + UP * d2.y) * u); }
                if (what == 3) {
                    // The lamp itself, and the far side of the glass.
                    vec2 nl = nearRay(ray, vec3(0.0, 0.0, lampZ));
                    under = (amber * lampOn * (0.10 + 1.2 * exp(-nl.x * nl.x / 1500.0) + 0.25 * exp(-nl.x * nl.x / 20000.0)) + green * 0.01) * (smoothstep(RL + 2.0, RL - 26.0, r) * 0.8 + 0.2);
                }
            }
            // The pane that has come out.
            if (pull > 0.5) {
                Ray r2 = Ray(ray.origin + vec3(0.0, pull, 0.0), ray.direction); float t2; vec3 p2;
                if (barrel(r2, t2, p2) && p2.y < 0.0) {
                    vec2 f2 = flat2(p2); float q = length(f2);
                    if (q < RL + 17.0) {
                        away9 = smoothstep(60.0, 620.0, pull); own = r2; tt = t2; pp = p2; depth = t2; what = q < RL ? 1 : 2;
                        float u = (q - RL - 8.0) / 9.0; vec3 out3 = normalize(vec3(p2.xy, 0.0)), side = normalize(cross(UP, out3)); n = normalize(out3 * sqrt(max(1.0 - u * u, 0.05)) + (side * f2.x + UP * f2.y) / q * u);
                    }
                }
            }
            if (what == 1) c = glassOf(own, pp, tt, lampOn * mix(1.0, 0.16, away9), odds * mix(1.0, 0.55, away9)) + under * mix(0.3, 0.06, away9) + (what == 1 ? green * 0.030 * away9 * (0.6 + 0.4 * smoothstep(-300.0, 300.0, pp.z)) : vec3(0.0)); else if (what == 2) c = brass(n, own, pp); else if (what == 3) c = under;
            vec3 bg = room(ray, 1.0, depth, bt);
            if (what == 0 || bt < depth) c = bg;
            // The handle and the hand.
            vec3 mid = paneAt() + vec3(260.0, -180.0, -800.0); vec2 nm = nearRay(ray, mid);
            if (nm.x < 800.0 && handIn > -0.5) {
                float th = max(nm.y - 800.0, 0.0); bool found = false; vec2 m;
                for (int i = 0; i < 44; i++) { m = map(ray.origin + ray.direction * th); if (m.x < 0.5) { found = true; break; } th += m.x * 0.9; if (th > nm.y + 800.0) break; }
                if (found && th < min(depth, bt)) {
                    Hit h; h.found = true; h.t = th; h.p = ray.origin + ray.direction * th; h.id = m.y; h.n = normal(h.p, 1.0);
                    vec3 l = (h.p - paneAt() - vec3(0.0, 0.0, -480.0)) / 1000.0 - vec3(0.55, -0.40, -0.75) * (1.0 - handIn);
                    if (m.y < 1.5) c = brass(h.n, ray, h.p);
                    else {
                        Surface s = handSkin(l, m.y, h.n, l); vec3 v = paneAt() + vec3(0.0, 200.0, 0.0) - h.p;
                        c = shade(s, h, ray, normalize(v), amber * (0.5 + 1.4 * lampOn + 1.6 * odds)) + shade(s, h, ray, normalize(vec3(-0.5, -0.8, 0.8)), vec3(0.5, 0.52, 0.47)) + around(s, h, ray, vec3(0.05), vec3(0.06, 0.055, 0.045), vec3(0.02));
                    }
                }
            }
            return c;
        }`,
    })
}
