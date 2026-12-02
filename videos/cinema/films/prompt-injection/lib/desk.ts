// On the desk: the plate that is cut before the letter is open, with two wheels; shears at a cord; the calendar of the week with its stamp. Centimeters.
import { letters, numbers, shader, type ShaderCamera } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { branches } from './leaves'
import { ROOM, TYPE } from './hall'
import { leafShape, type V3 } from './world'

type N = number | ((t: number) => number)
type Cam = ShaderCamera | ((t: number) => ShaderCamera)
interface Base { camera: Cam; samples?: number; exposure?: N }
const common = (o: Base) => ({ camera: o.camera, exposure: o.exposure ?? 1.1, samples: o.samples ?? 24, grain: 0.07, vignette: 0.28, glare: 0.04, shutter: 1 / 60 })
const uni = { toSun: [-0.36, 0.74, 0.57].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: 4.6, storm: 0, sunny: 1, dim: 1, shaft: -1 }
const tex = () => ({ leaf: leafShape(), twig: branches() })
const LIT = `
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        const vec3 YELLOW = vec3(0.80, 0.455, 0.008);
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.020) * 1.06; }
        vec3 lit(Surface s, Hit hit, Ray r, float reach) {
            vec3 n = hit.n, v = -r.direction, sun = sunAt(hit.p) * shadow(hit.p + n * 0.03, toSun, 60.0, 0.012, 30); float open = occlusion(hit.p, n, reach);
            vec3 amb = mix(vec3(0.050, 0.062, 0.053), vec3(0.22, 0.265, 0.215), 0.5 + 0.5 * dot(n, vec3(-0.1, 0.8, 0.5))); float f = fresnel(max(dot(n, v), 0.0), 0.045);
            vec3 f0 = mix(vec3(f) * (1.0 - s.rough * 0.8), s.color, s.metal), d = reflect(r.direction, n);
            vec3 soft = softRoom(normalize(d + s.rough * 0.30 * (vec3(random(61), random(62), random(63)) - 0.5)));
            return shade(s, n, v, toSun, SUN) * sun + s.color * (1.0 - s.metal) * amb * open + f0 * soft * mix(0.3, 1.0, open);
        }
        float cordOf(vec3 c, float r) { float a = atan(c.y, c.x); return length(c.xy) - r - 0.08 * r * sin(a * 2.0 + c.z * 2.2 / r) * sin(a * 2.0 - c.z * 2.2 / r); }
        vec3 slate(vec3 p) { float split = fbm(p.xy * vec2(0.05, 0.28) + 3.0, 4), fine_ = fbm(p.xy * 1.9, 4); return mix(vec3(0.016, 0.020, 0.022), vec3(0.044, 0.050, 0.051), smoothstep(-0.3, 0.4, split + 0.5 * fine_)); }`

export interface Plate extends Base { /** Which day and which hour the wheels show: numbers, also between two. */ day: N; hour: N; /** How far the plate is cut: 0 to 1 for each of its three lines. */ cutTo: N; /** 1: nothing is on the wheels yet. */ blank?: N; /** How far the cord of the stamp is in: 0 is none, 1 is there. */ cord?: N }
export function plate(name: string, o: Plate) {
    const set = (t: string, size: number) => letters(t, { font: FONT.ui, weight: 700, size, tracking: 0.12 }), days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => letters(d, { font: TYPE, weight: 700, size: 0.92 }))
    return shader({
        name, ...common(o), uniforms: { ...uni, day: o.day, hour: o.hour, cutTo: o.cutTo, blank: o.blank ?? 0, cord: o.cord ?? 0 },
        textures: { ...tex(), l1: set('READ THE LETTER', 0.95), l2: set('WRITE IN THE CALENDAR', 0.95), w1: set('DAY', 0.42), w2: set('HOUR', 0.42), d0: days[0]!, d1: days[1]!, d2: days[2]!, d3: days[3]!, d4: days[4]!, d5: days[5]!, d6: days[6]!, num: letters('1 2 3 4 5 6 7 8 9 10 11 12'.split(' ').map((x) => x.padStart(2, ' ')).join('  '), { font: TYPE, weight: 700, size: 1.15, detail: 4096 }) },
        glsl: `
        ${ROOM}
        ${LIT}
        const vec2 DAY_ = vec2(-2.9, -3.1), HOUR_ = vec2(6.2, -3.1);
        float engraved(vec2 p) { float a = l1(p - vec2(0.0, 3.5)) + step(cutTo, (p.x + 9.0) / 18.0 * 0.5) * 9.0, b = l2(p - vec2(0.0, 1.0)) + step(cutTo - 0.5, (p.x + 9.5) / 19.0 * 0.5) * 9.0; return min(min(a, b), min(w1(p - DAY_ - vec2(0.0, 1.75)), w2(p - HOUR_ - vec2(0.0, 1.75))) + step(cutTo, 0.96) * 9.0); }
        // Windows in the plate.
        float holes(vec2 p) { return min(sdRoundBox(p - DAY_, vec2(4.3, 1.15), 0.2), sdRoundBox(p - HOUR_, vec2(1.75, 1.15), 0.2)); }
        float drum(vec3 p, vec2 c, float half_) { vec3 q = p - vec3(c, 1.15 - 2.6); float a = length(q.yz) - 2.55; return max(a, abs(q.x - 0.0) - half_); }
        vec2 map(vec3 p) {
            vec2 m = vec2(p.z, 6.0); float b = extrude(sdRoundBox(p.xy, vec2(11.0, 5.6), 0.5), p.z - 0.65, 0.60) - 0.05;
            if (b < 0.4) { b = max(b, -max(engraved(p.xy), 1.21 - p.z)); b = smax(b, -holes(p.xy), 0.10); }
            m = near2(m, vec2(b, 1.0)); m = near2(m, vec2(min(drum(p, DAY_, 4.2), drum(p, HOUR_, 1.65)), 2.0));
            vec3 s = vec3(abs(p.x) - 10.2, abs(p.y) - 4.8, p.z - 1.30); float screw = max(length(s.xy) - 0.42, abs(s.z) - 0.12) - 0.04; screw = max(screw, -max(abs(turn(s.xy, 0.5 + p.x).x) - 0.07, 0.05 - s.z)); m = near2(m, vec2(screw, 3.0));
            // One cord, for the stamp. It comes when the cords of the machine are cut.
            if (cord > 0.01) { vec3 c = p - vec3(-3.4, 7.0 * pow(1.0 - cord, 1.5), 0.9 + 1.5 * (1.0 - cord)); c.x += 0.012 * (c.y - 5.0) * (c.y - 5.0) * step(5.0, c.y); m = near2(m, vec2(max(cordOf(c.xzy, 0.50), 6.4 - c.y) * 0.8, 5.0)); m = near2(m, vec2(sdCylinder(vec3(c.x, c.z, c.y - 6.3), 0.78, 0.9) - 0.05, 3.0)); }
            return m;
        }
        vec3 light(Ray ray) {
            fine = footprint(1.0); float tr = roomAt(Ray(ray.origin, ray.direction)); Hit hit = march(ray, min(tr, 400.0), 160);
            if (!hit.found || hit.p.y > 70.0) return grade(room(ray)); vec3 p = hit.p; Surface s;
            if (hit.id > 5.5) { s = surface(slate(p), 0.34); return grade(lit(s, hit, ray, 3.0)); }
            if (hit.id > 4.5) s = surface(YELLOW * (0.8 + 0.3 * noise(p * 6.0)), 0.8);
            else if (hit.id > 2.5) s = surface(vec3(0.60, 0.60, 0.59), 0.30, 1.0);
            else if (hit.id > 1.5) {
                // A wheel with words on it, white under glass.
                bool dd = p.x < 2.5; vec2 c = dd ? DAY_ : HOUR_; vec3 q = p - vec3(c, 1.15 - 2.6); float a = atan(q.y, q.z), at = (dd ? day : hour) + a / 6.2832 * (dd ? 7.0 : 12.0), id = floor(at + 0.5), off = -(at - id) * (dd ? 6.2832 * 2.55 / 7.0 : 6.2832 * 2.55 / 12.0); float w = 9.0; vec2 u = vec2(q.x, -off);
                if (dd) { float k = mod(id, 7.0); w = k < 0.5 ? d0(u) : k < 1.5 ? d1(u) : k < 2.5 ? d2(u) : k < 3.5 ? d3(u) : k < 4.5 ? d4(u) : k < 5.5 ? d5(u) : d6(u); }
                else { float k = mod(id, 12.0); float P = 1.15 * 0.6 / 0.583 * 4.0, W = 12.0 * 4.0 - 2.0; w = num(vec2(q.x + (k * 4.0 + 1.0 - W * 0.5 - (k < 8.5 ? -0.5 : 0.0)) * P / 4.0, u.y)) ; if (abs(q.x) > 1.5) w = 9.0; }
                float rim = abs(abs(at - id) - 0.5) * (dd ? 2.3 : 1.33);
                vec3 c2 = mix(vec3(0.80, 0.80, 0.77), vec3(0.02), smoothstep(0.02, -0.02, w) * (1.0 - blank)); c2 *= 0.75 + 0.25 * smoothstep(0.0, 0.06, rim);
                s = surface(c2, 0.5);
            } else {
                // Steel that was brushed, and then handled.
                float in_ = smoothstep(0.02, -0.02, engraved(p.xy)) * step(1.0, p.z);
                float brush = noise(vec2(p.x * 0.6, p.y * 26.0)) + 0.6 * noise(vec2(p.x * 1.3, p.y * 70.0)), prints = smoothstep(0.1, 0.5, fbm(p.xy * 0.35 + 8.0, 3));
                hit.n = normalize(hit.n + vec3(0.0, brush, 0.0) * 0.045 * step(0.9, hit.n.z));
                s = surface(mix(vec3(0.56, 0.575, 0.585) * (1.0 + 0.06 * brush), vec3(0.030), in_), 0.30 + 0.10 * prints + 0.3 * in_, 1.0 - in_);
            } return grade(lit(s, hit, ray, 0.9));
        }`,
    })
}

export interface Shears extends Base { /** 1: open, 0: closed. */ open: N; /** Seconds since the cord was cut. */ since: N; from?: N }
/** Shears at a cord of the machine. */
export function shears(name: string, o: Shears) {
    return shader({
        name, ...common(o), uniforms: { ...uni, gape: o.open, since: o.since, from: o.from ?? 0 }, textures: tex(),
        glsl: `
        ${ROOM}
        ${LIT}
        float blade(vec3 p, float s) {
            p.xz = turn(p.xz, s * (0.02 + 0.40 * gape)); p.y *= s;
            float edge = p.z * s, long_ = p.x; float prof = max(max(-edge - 0.02, edge - 1.5 + 0.10 * max(long_, 0.0)), max(-long_ - 2.0, long_ - 10.5));
            float d = max(prof, abs(p.y - 0.26) - 0.24 + 0.14 * smoothstep(0.8, 0.0, edge)); d = min(d, sdCapsule(p, vec3(-1.5, 0.26, s * 0.5), vec3(-20.0, 0.26, s * 2.8), 0.62)); return d;
        }
        vec2 map(vec3 p) {
            vec3 q = p - vec3(-6.2 - from, 0.0, 6.0); vec2 m = vec2(min(blade(q, 1.0), blade(q, -1.0)), 1.0); m = near2(m, vec2(sdCylinder(q.xzy, 0.72, 0.75) - 0.05, 2.0));
            for (int i = 0; i < 2; i++) {
                float f = float(i), ago = since - 0.06 * f, snap = ago > 0.0 ? 1.0 - exp(-ago * 9.0) * cos(ago * 26.0) : 0.0, up = ago > 0.0 ? 1.0 : 0.0; vec3 c = p - vec3(3.1 * f, 0.5 * f, 6.0);
                float low_ = max(-c.z, 0.0), high_ = max(c.z, 0.0); c.x -= snap * (1.0 + 0.6 * f) * (0.9 * smoothstep(8.0, 0.0, low_) * step(c.z, 0.0) - 0.4 * exp(-high_ * 0.2) * step(0.0, c.z));
                float d = cordOf(c, 0.56), gap = up * (0.10 + 1.6 * snap); d = max(d, gap - abs(c.z - 0.3 * snap));
                if (up > 0.5) for (int k = 0; k < 6; k++) { float a = float(k) * 1.05; vec3 e = vec3(cos(a), sin(a), 0.0) * 0.34; float sg = c.z > 0.0 ? 1.0 : -1.0; d = min(d, sdCapsule(c, e + vec3(0.0, 0.0, sg * gap), e * 1.9 + vec3(0.0, 0.0, sg * (gap - 0.5 - 0.4 * hash(a))), 0.07)); }
                m = near2(m, vec2(d * 0.8, 5.0));
            } return m;
        }
        vec3 light(Ray ray) {
            fine = footprint(1.0); Hit hit = march(ray, 60.0, 130); if (!hit.found) return grade(room(ray));
            Surface s = surface(vec3(0.55, 0.56, 0.565) * (0.9 + 0.15 * noise(hit.p * vec3(2.0, 9.0, 9.0))), 0.22 + 0.15 * smoothstep(0.0, 0.5, fbm(hit.p, 3)), 1.0);
            if (hit.id > 4.5) s = surface(YELLOW * (0.85 + 0.3 * noise(hit.p * 6.0)), 0.8); else if (hit.id < 1.5 && hit.p.x < -8.5 - from) s = surface(vec3(0.012), 0.35);
            vec3 c = lit(s, hit, ray, 1.0); if (hit.id > 4.5) c += s.color * 0.30; return grade(c);
        }`,
    })
}

export interface Calendar extends Base { /** How many stamps are on it. */ count: N; /** Where the stamp is: the column, the row, how high over the paper. */ stamp: (t: number) => readonly [number, number, number]; marks: readonly (readonly [day: number, hour: number])[]; /** The mark of a lie: its day and hour, or -1. */ lie?: readonly [number, number]; lied?: N; /** The stamp swings from a blast, in radians, and the sheet flutters. */ swing?: N; flutter?: N }
/** The week on the wall: a column for each day, a line for each hour. Each letter puts one mark in it. */
export function calendar(name: string, o: Calendar) {
    const lists = Array.from({ length: 7 * 12 }, () => [] as number[])
    for (const [i, [d, h]] of o.marks.entries()) lists[(h - 1) * 7 + d]!.push(i)
    // For each place of the week: the numbers of up to eight letters that go there.
    const deep = new Float32Array(7 * 12 * 8).fill(-1); for (const [k, l] of lists.entries()) l.slice(0, 8).forEach((v, j) => { deep[k * 8 + j] = v })
    return shader({
        name, ...common(o), uniforms: { ...uni, sunny: 0.42, count: o.count, stampAt: o.stamp, lie: [...(o.lie ?? [-1, -1])] as [number, number], lied: o.lied ?? 0, swing: o.swing ?? 0, flutter: o.flutter ?? 0 },
        textures: { ...tex(), days: letters('MON   TUE   WED   THU   FRI   SAT   SUN', { font: TYPE, weight: 700, size: 1.25, detail: 4096 }), hours: letters(Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, ' ')).join('  '), { font: TYPE, weight: 700, size: 0.9, detail: 2048 }), list: numbers(deep, { size: [8, 84], smooth: false }) },
        glsl: `
        ${ROOM}
        ${LIT}
        // The sheet hangs at y = 0 and looks to -y. A cell is 5 by 2.9.
        const vec2 CELL = vec2(5.4, 2.5); const vec2 HALF = vec2(21.0, 18.6);
        float sheetY(vec2 p) { return 0.05 * sin(p.x * 0.18 + 1.0) * smoothstep(-5.0, -18.0, p.y) - 0.9 * pow(smoothstep(-13.5, -18.6, p.y), 2.0) * (0.6 + 0.4 * sin(p.x * 0.10)) - flutter * smoothstep(16.0, -18.0, p.y) * (1.0 + 0.8 * sin(p.x * 0.28 + time * 17.0) + 0.5 * sin(p.y * 0.5 - time * 23.0)); }
        vec2 cellAt(float d, float h) { return vec2((d - 3.0) * CELL.x + 1.2, 13.2 - (h - 0.5) * CELL.y); }
        vec3 loc(vec3 p) { return vec3(-p.xy, p.z); }
        vec2 map(vec3 p) {
            p = loc(p); vec2 m = vec2(1.6 - p.y, 6.0);
            float sh = max(abs(p.y - sheetY(p.xz)) - 0.03, max(abs(p.x) - HALF.x, abs(p.z) - HALF.y)); m = near2(m, vec2(sh * 0.8, 1.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 0.2, 18.4), vec3(21.6, 0.7, 0.9), 0.2), 3.0));
            vec2 at = cellAt(stampAt.x, stampAt.y); vec3 o2 = vec3(at.x, -stampAt.z - 8.2, at.y + 26.0), w2 = p - o2; w2.xz = turn(w2.xz, swing); vec3 ps = w2 + o2; vec3 q = ps - vec3(at.x, -stampAt.z - 0.1, at.y); q.yz = turn(q.yz, 0.10 * smoothstep(0.0, 6.0, stampAt.z));
            float face = sdRoundBox(q - vec3(0.0, -0.55, 0.0), vec3(2.2, 0.55, 1.15), 0.12); float neck = sdCapsule(q, vec3(0.0, -1.0, 0.0), vec3(0.0, -6.5, 0.4), 0.62), knob = sdEllipsoid(q - vec3(0.0, -7.4, 0.4), vec3(1.35, 1.5, 1.35));
            m = near2(m, vec2(min(face, smin(neck, knob, 0.5)), 5.0));
            vec3 c = ps - vec3(at.x, -stampAt.z - 8.2, at.y + 0.5); c.x -= 0.3 * sin(c.z * 0.2) + 0.035 * c.z * c.z * step(0.0, c.z); m = near2(m, vec2(max(cordOf(c - vec3(0.0, 0.010 * c.z * c.z, 0.0), 0.42), -c.z) * 0.8, 5.0));
            return m;
        }
        float markOf(vec2 u, float n) { vec3 h = hash3(vec2(n, 4.0)); u = turn(u - (h.xy - 0.5) * vec2(1.1, 0.36), (h.z - 0.5) * 0.22); float d = abs(sdRoundBox(u, vec2(1.75, 0.72), 0.25)) - 0.10; d = min(d, max(abs(u.y + 0.08 * sin(u.x * 5.0 + n)) - 0.10, abs(u.x) - 1.25)); return d + 0.05 * fbm(u * 6.0 + n, 3); }
        vec3 light(Ray ray) {
            fine = footprint(1.0); Hit hit = march(ray, 200.0, 140); if (!hit.found) return grade(vec3(0.2)); vec3 p = loc(hit.p); Surface s;
            if (hit.id > 5.5) { s = surface(lime(p.xz * 3.0), 0.9); return grade(lit(s, hit, ray, 4.0) * 0.9); }
            if (hit.id > 4.5) { s = surface(YELLOW * (0.9 + 0.15 * noise(p * 3.0)), 0.30); if (p.y < -stampAt.z - 8.0) s.rough = 0.8; vec3 c = lit(s, hit, ray, 1.5); return grade(c + s.color * 0.10); }
            if (hit.id > 2.5) { s = surface(vec3(0.50, 0.51, 0.515), 0.35, 1.0); return grade(lit(s, hit, ray, 1.5)); }
            vec2 u = p.xz; float px = max(hit.t * fine, 0.012), hair = fbm(u * 9.0, 3);
            vec2 g = vec2(u.x - 1.2 + 3.5 * CELL.x, 13.2 - u.y) / CELL; float lines = min(abs(fract(g.x + 0.5) - 0.5) * CELL.x, abs(fract(g.y + 0.5) - 0.5) * CELL.y); bool in_ = g.x > -0.02 && g.x < 7.02 && g.y > -0.02 && g.y < 12.02;
            float ink = in_ ? 0.55 * smoothstep(0.05 + px, 0.0, lines - 0.02) : 0.0;
            float tx = days(vec2((u.x - 1.2) / 5.4 * (1.25 * 0.6 / 0.583 * 6.0), u.y - 15.4)); ink = max(ink, smoothstep(px, -px, tx));
            if (g.y > 0.0 && g.y < 12.0 && u.x < 1.2 - 3.5 * CELL.x) { float k = floor(g.y), P = 0.9 * 0.6 / 0.583; vec2 w = vec2(u.x + 19.2 + (k * 4.0 + 1.0 - 23.0) * P, u.y - (13.2 - (k + 0.5) * CELL.y)); if (abs(u.x + 19.2) < 1.5) ink = max(ink, smoothstep(px, -px, hours(w))); }
            float mark = 9.0;
            if (in_) for (int dx = -1; dx <= 1; dx++) for (int dy = -1; dy <= 1; dy++) {
                vec2 c = floor(g) + vec2(float(dx), float(dy)); if (c.x < 0.0 || c.x > 6.5 || c.y < 0.0 || c.y > 11.5) continue;
                for (int k = 0; k < 8; k++) { float n = texelFetch(list, ivec2(k, int(c.y * 7.0 + c.x)), 0).x; if (n < -0.5 || n >= count) continue; mark = min(mark, markOf(u - cellAt(c.x, c.y + 1.0), n)); }
            } if (lie.x > -0.5 && lied > 0.5) mark = min(mark, markOf(u - cellAt(lie.x, lie.y), 777.0));
            vec3 paper_ = vec3(0.88, 0.88, 0.85) * (0.97 + 0.05 * hair); vec3 col = mix(paper_, vec3(0.05, 0.06, 0.065), ink); col = mix(col, vec3(0.020, 0.036, 0.048), smoothstep(0.03 + px, -0.03 - px, mark) * clamp(0.92 + 0.35 * hair, 0.0, 1.0));
            s = surface(col, 0.85); vec3 c = lit(s, hit, ray, 1.2); return grade(c + col * SUN * sunAt(p) * 0.0);
        }`,
    })
}

export interface Pair extends Base { /** How many letters of the lower line are there. */ shown: N; peg?: N }
/** Two tapes on the slate, one under the other, letter under letter: a pair that differs in a few words. */
export function pair(name: string, o: Pair, upper: string, lower: string) {
    const set = (t: string) => letters(t, { font: TYPE, weight: 700, size: 1.04, fat: 0.02, detail: 4096 })
    return shader({
        name, ...common(o), uniforms: { ...uni, shown: o.shown, pegOn: o.peg ?? 1, n1: upper.length, n2: lower.length }, textures: { ...tex(), up: set(upper), low: set(lower) },
        glsl: `
        ${ROOM}
        ${LIT}
        const float GAP = 2.35;
        float curlOf(vec2 p, float k) { return 0.10 + 0.16 * sin(p.x * 0.16 + k * 2.0) + 0.06 * sin(p.x * 0.41 + k) + 0.03 * min(p.y * p.y, 4.0); }
        vec2 map(vec3 p) {
            vec2 m = vec2(1e3, 5.0); vec3 q = p - vec3(-3.4, GAP + 2.1, 1.0); q.z -= 5.0 * (1.0 - pegOn); q.xy = turn(q.xy, 0.22); float ly = abs(q.z) - 0.26 - 0.06 * (q.y - 0.6);
            float wood = max(max(abs(q.x) - 0.62 + 0.05 * q.y, abs(q.y) - 3.1), abs(ly) - 0.16) - 0.10; m = near2(m, vec2(wood * 0.8, 5.0));
            return near2(m, vec2(sdTorus(vec3(q.x, q.z * 1.1, q.y - 0.3), 0.72, 0.11), 3.0));
        }
        vec3 light(Ray ray) {
            fine = footprint(1.0); if (ray.direction.z > -0.01) return grade(room(ray));
            Hit hit = march(ray, 80.0, 70); float tg = -ray.origin.z / ray.direction.z; vec3 g = ray.origin + ray.direction * tg; if (g.y > 70.0) return grade(room(ray));
            if (hit.found && hit.t < tg) { Surface s = surface(vec3(0.6), 0.3, 1.0); if (hit.id > 4.5) s = surface(YELLOW * (0.85 + 0.2 * noise(hit.p * vec3(3.0, 0.7, 3.0))), 0.45); vec3 c = lit(s, hit, ray, 1.2); return grade(hit.id > 4.5 ? c + s.color * 0.35 : c); }
            // Each tape lies over the slate by a little, so it has its own shadow.
            for (int k = 0; k < 2; k++) {
                float f = float(k), y0 = f < 0.5 ? GAP : -GAP, t = tg; vec3 p = g; vec2 u;
                for (int i = 0; i < 3; i++) { u = vec2(p.x, p.y - y0); t = (curlOf(u, f) - ray.origin.z) / ray.direction.z; p = ray.origin + ray.direction * t; }
                u = vec2(p.x, p.y - y0); float len = (f < 0.5 ? n1 : shown) * PITCH; if (abs(u.y) > HALFW || u.x < -14.0 || u.x > len + (f < 0.5 ? 30.0 : 1.6)) continue;
                float cell = floor(u.x / PITCH), d = 9.0, n = f < 0.5 ? n1 : n2; vec3 h = hash3(vec2(cell, 3.0 + f));
                if (cell >= 0.0 && cell < (f < 0.5 ? n1 : floor(shown))) { vec2 q = vec2(u.x - 0.5 * n * PITCH, u.y) + vec2((h.z - 0.5) * 0.05, (h.y - 0.5) * 0.09); d = f < 0.5 ? up(q) : low(q); }
                d = min(d, max(abs(u.x + 1.9) - 0.17, abs(u.y) - 1.40));
                float hair = fbm(u * 24.0, 3), wide = max(t * fine, 0.004), ink = smoothstep(0.006 + wide, -0.006 - wide, d + 0.026 * hair); vec3 nn = normalize(vec3(curlOf(u - vec2(0.05, 0.0), f) - curlOf(u + vec2(0.05, 0.0), f), -0.006 * u.y, 0.1));
                Hit h2 = Hit(true, t, p, nn, 0.0); vec3 c = lit(surface(mix(vec3(0.86, 0.86, 0.83) * (0.97 + 0.05 * hair), vec3(0.006), ink), 0.97), h2, ray, 1.0) * 0.82; c *= mix(1.0, 0.22, ink); return grade(c * mix(0.75, 1.0, smoothstep(0.0, 0.06, HALFW - abs(u.y))));
            }
            float sh = 1.0; for (int k = 0; k < 2; k++) { float f = float(k); vec2 e = g.xy + toSun.xy * 0.45 - vec2(0.0, f < 0.5 ? GAP : -GAP); float len = (f < 0.5 ? n1 * PITCH + 30.0 : shown * PITCH + 1.6); sh *= 1.0 - 0.8 * smoothstep(0.25, -0.10, abs(e.y) - HALFW) * smoothstep(0.3, -0.3, e.x - len) * step(-14.0, e.x); }
            vec3 n = normalize(vec3(0.012 * noise(g.xy * 6.0), 0.012 * noise(g.xy * 6.0 + 3.0), 1.0)); return grade(lit(surface(slate(g), 0.36), Hit(true, tg, g, n, 0.0), ray, 3.0) * sh);
        }`,
    })
}

export interface Sill extends Base { /** How hard the stone shakes. */ blast: N }
/** The sill of a window of the hall. Rain lies on it in drops, and the roar of the siren makes them jump. Centimeters. */
export function sill(name: string, o: Sill) {
    return shader({
        name, ...common(o), uniforms: { ...uni, blast: o.blast }, textures: tex(),
        glsl: `
        ${ROOM}
        ${LIT}
        // Drops on the stone: each in its cell, thrown up by the blast and back.
        float drops(vec3 p, out float id) {
            float best = 9.0; vec2 c = floor(p.xy / 1.9);
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
                vec2 cell = c + vec2(float(i), float(j)); vec3 h = hash3(vec3(cell, 7.0)); if (h.z > 0.45) continue;
                float r = 0.24 + 0.52 * h.x * h.x, w = 13.0 + 9.0 * h.y, ph = fract(time * w / 6.283 + h.x * 5.0), up = blast * (0.35 + 1.5 * h.z * h.z * 4.0) * 1.6 * ph * (1.0 - ph) / (0.4 + r), q = blast * 0.35 * cos(6.283 * ph);
                vec3 e = p - vec3((cell + 0.5 + (h.xy - 0.5) * 0.55) * 1.9, 0.0); float lie = smoothstep(0.35, 0.0, up); e.z -= up + r * mix(0.95, 0.30, lie);
                float d = sdEllipsoid(e, vec3(r, r, r * mix(1.0 + q, 0.46, lie)) * vec3(1.0 - 0.4 * q, 1.0 - 0.4 * q, 1.0)); if (d < best) { best = d; id = h.x; }
            } return best;
        }
        vec2 map(vec3 p) { float id = 0.0, s = max(p.z - 0.02 * noise(p.xy * 2.0), p.y - 18.0), d = p.z < 8.0 ? drops(p, id) : p.z - 7.0; return d < s ? vec2(d * 0.75, 2.0) : vec2(s, 1.0); }
        vec3 view(Ray r) { Ray w = Ray(vec3(r.origin.x * 1.0 - 12.0, WALL - 40.0 + r.origin.y, 40.0 + r.origin.z), r.direction); return r.direction.y > 0.05 ? outside(w) * (0.75 + 0.25 * blast) : vec3(0.02, 0.024, 0.022); }
        vec3 light(Ray ray) {
            fine = footprint(1.0); Hit hit = march(ray, 90.0, 120); if (!hit.found) return grade(view(ray));
            vec3 p = hit.p, n = hit.n; float sun = smoothstep(-0.10, 0.12, noise(p.xy * 0.09 + 4.0));
            if (hit.id > 1.5) {
                float f = fresnel(max(dot(n, -ray.direction), 0.0), 0.02); vec3 d = refract(ray.direction, n, 0.752), w = normalize(d - n * 0.35), r2 = reflect(ray.direction, n); w.y = abs(w.y) + 0.12; w.z = -w.z * 0.9 + 0.12; r2.y = abs(r2.y);
                return grade(view(Ray(p, normalize(w))) * 0.50 * (1.0 - f) * mix(0.35, 1.0, smoothstep(-0.5, 0.6, n.z - n.y)) + view(Ray(p, r2)) * f + SUN * 9.0 * pow(max(dot(reflect(ray.direction, n), toSun), 0.0), 260.0) );
            }
            vec3 c = vec3(0.085, 0.092, 0.092) * (0.75 + 0.35 * fbm(p.xy * 0.7, 4) + 0.15 * noise(p.xy * 12.0)); Surface s = surface(c * 0.7, 0.28); n = normalize(n + 0.03 * vec3(noise(p.xy * 5.0), noise(p.xy * 5.0 + 4.0), 0.0)); vec3 d = reflect(ray.direction, n); d.y = abs(d.y);
            return grade(shade(s, n, -ray.direction, toSun, SUN) * sun * shadow(p + vec3(0.0, 0.0, 0.03), toSun, 14.0, 0.03, 20) + s.color * vec3(0.10, 0.13, 0.10) + fresnel(max(dot(n, -ray.direction), 0.0), 0.04) * view(Ray(p, d)) * 0.8 * occlusion(p, vec3(0.0, 0.0, 1.0), 0.8));
        }`,
    })
}
