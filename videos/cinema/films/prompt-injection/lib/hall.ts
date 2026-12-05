// The hall of the town: tall windows with chestnut leaves before them, a black machine that strikes words on a paper tape, and two yellow cords.
// Centimeters. The tape runs along x, to the machine at the right. The windows are behind it, at y = 150.
import { letters, registerFont, shader, type ShaderCamera } from 'vizmatic/stage'
import { CROWN, branches } from './leaves'
import { LEAVES, SKY, hash, leafShape, type V3 } from './world'

export const TYPE = registerFont('courier-prime', { 400: new URL('../assets/fonts/courier-prime/CourierPrime-Regular.ttf', import.meta.url), 700: new URL('../assets/fonts/courier-prime/CourierPrime-Bold.ttf', import.meta.url) })
/** How high a capital of the tape is, and how far one letter is from the next. */
export const CAP = 1.04, PITCH = CAP * 0.6 / 0.583
/** Where the hammers strike, in x. */
export const PRINT = 51.2

/** The room: windows and what is outside of them, the sun through leaves, walls, floor. Needs toSun, skyAt, storm, sunny, dim (how bright the day is), shaft (the one window that has the sun, or -1), and the textures leaf and twig. */
export const ROOM = `
        ${SKY}
        ${LEAVES}
        float fine; const vec3 SUN = vec3(1.0, 0.94, 0.80) * 5.2; float crown(vec3 p, float seed); float shine(vec3 p, float seed) { return 1.1; }
        vec2 disc(int k) { float a = 6.2832 * random(k), r = sqrt(random(k + 1)); return r * vec2(cos(a), sin(a)); }
        ${CROWN}
        // Boughs before the windows.
        float crown(vec3 p, float seed) { return 0.80 * smoothstep(-0.35, 0.35, noise(p.xz * 0.011 + seed) + 0.12); }
        const float FLOOR = -76.0, CEIL = 400.0, BACK = -330.0, LEFT = -560.0;
        const float PRINT_ = ${PRINT.toFixed(2)}, PITCH = ${PITCH.toFixed(5)}, TILT = 0.62, HALFW = 1.75, WALL = 150.0;
        // ── Windows ──
        // Inside of the glass: less than 0. x along the wall, z up.
        float pane(vec2 q) { q.x = mod(q.x + 114.0, 128.0) - 64.0; return sdBox(q - vec2(0.0, 166.0), vec2(39.0, 160.0)); }
        float bars(vec2 q) { q.x = mod(q.x + 114.0, 128.0) - 64.0; return min(min(abs(q.x) - 1.7, abs(abs(q.x) - 19.5) - 1.1), abs(mod(q.y - 6.0, 42.0) - 21.0) - 1.2); }
        // Leaves between the sun and the room: how much of the sun comes through at a place of the planes outside.
        float leafShade(vec3 p, float seed, float at, float scale, float share) {
            float k = (at - p.y) / toSun.y; vec3 q = p + toSun * k; float soft = (k * 0.0009 + 0.10) / scale;
            Leaf l = leafAt(vec2(q.x, q.z) / scale, seed, share * smoothstep(-0.35, 0.35, noise(q.xz * 0.011 + seed) + 0.1), 2.2); return smoothstep(-soft, soft, l.d);
        }
        vec3 sunAt(vec3 p) {
            float k = (WALL - p.y) / toSun.y; vec3 q = p + toSun * k; float soft = k * 0.0030;
            float w = smoothstep(soft, -soft, pane(q.xz)) * smoothstep(-soft, soft, bars(q.xz)); if (shaft > -0.5 && abs(floor((q.x + 114.0) / 128.0) - shaft) > 0.5) w = 0.0; if (w < 0.002) return vec3(0.0);
            float a = leafShade(p + vec3(4.0, 0.0, 0.0), 11.0, 190.0, 9.0, 0.50), b = leafShade(p + vec3(17.0, 0.0, 5.0), 12.0, 225.0, 11.0, 0.50);
            // Light that came through a leaf is green.
            vec3 c = mix(vec3(0.020, 0.075, 0.006), vec3(1.0), a) * mix(vec3(0.020, 0.075, 0.006), vec3(1.0), b); return c * w * sunny;
        }
        vec3 outside(Ray r) {
            vec4 acc = vec4(0.0); vec2 b = disc(30); vec3 hz = vec3(0.42, 0.50, 0.42); Ray q = Ray(r.origin + vec3(b.x, 0.0, b.y) * 2.2, r.direction);
            boughs(q, 1e5, 205.0, 92.0, 11.0, 0.34, 0.05, hz, 0.006, acc); boughs(q, 1e5, 270.0, 96.0, 12.0, 0.34, 0.09, hz, 0.008, acc);
            boughs(q, 1e5, 420.0, 110.0, 13.0, 0.32, 0.16, hz, 0.010, acc); vec3 d = r.direction, c = heaven(d) * 1.25 + 0.10; float wx = floor((r.origin.x + d.x * (WALL - r.origin.y) / d.y + 114.0) / 128.0), day = shaft > -0.5 && abs(wx - shaft) < 0.5 ? 1.0 : dim;
            vec2 u = vec2(d.x / d.y, d.z / d.y);
            c = mix(c, mix(vec3(0.025, 0.055, 0.025), vec3(0.13, 0.22, 0.065), smoothstep(-0.3, 0.4, fbm(u * 9.0, 3))), smoothstep(0.02, -0.02, u.y - 0.12 - 0.05 * noise(u * 5.0)));
            return (acc.rgb + c * (1.0 - acc.a)) * day;
        }
        // ── The room behind ──
        const float ENDX = 760.0;
        vec3 softRoom(vec3 d);
        vec3 lime(vec2 p) { return vec3(0.205, 0.225, 0.225) * (0.90 + 0.16 * fbm(p * 0.05, 4) + 0.04 * noise(p * 1.3)); }
        // Where a ray leaves the room: the distance to its walls.
        float roomAt(Ray r) {
            vec3 d = r.direction, o = r.origin; float k = d.y > 0.0 ? (WALL - o.y) / max(d.y, 1e-5) : (BACK - o.y) / min(d.y, -1e-5);
            k = min(k, d.x > 0.0 ? (ENDX - o.x) / max(d.x, 1e-5) : (LEFT - o.x) / min(d.x, -1e-5));
            return min(k, d.z > 0.0 ? (CEIL - o.z) / max(d.z, 1e-5) : (FLOOR - o.z) / min(d.z, -1e-5));
        }
        vec3 room(Ray r) {
            vec3 d = r.direction, c; float k = roomAt(r); vec3 p = r.origin + d * k;
            if (p.y > WALL - 0.1) {
                float w = pane(p.xz), g = bars(p.xz), px = k * fine;
                // A slate wall, thick, in shadow: only the side of a window opening is lit by the day.
                vec2 q = vec2(mod(p.x + 114.0, 128.0) - 64.0, p.z); vec3 m = lime(p.xz);
                c = m * mix(vec3(0.055, 0.070, 0.060), vec3(0.16, 0.20, 0.15), exp(-max(w - 6.0, 0.0) * 0.09)) * dim;
                if (w < 7.0) c = m * mix(vec3(0.16, 0.20, 0.16), vec3(1.25, 1.35, 1.12), q.y < 6.5 ? 1.15 : q.y > 325.0 ? 0.1 : smoothstep(-1.0, 1.0, q.x)) * dim;
                if (w < 0.0) c = mix(vec3(0.030, 0.036, 0.034), outside(r), smoothstep(-px, px, g)); return c;
            } vec3 sun = sunAt(p);
            if (p.z < FLOOR + 0.1) {
                // Slabs of stone, worn.
                vec2 u = p.xy / 62.0, id = floor(u), q = abs(fract(u) - 0.5); float seam = smoothstep(0.492, 0.485, max(q.x, q.y));
                vec3 base = mix(vec3(0.13, 0.14, 0.14), vec3(0.27, 0.28, 0.27), hash(id)) * (0.85 + 0.25 * fbm(p.xy * 0.06, 4)) * mix(0.45, 1.0, seam);
                float f = fresnel(max(-d.z, 0.0), 0.04);
                return base * (SUN * max(toSun.z, 0.0) * sun + vec3(0.060, 0.076, 0.062) * dim) + f * 0.55 * softRoom(reflect(d, normalize(vec3(0.02 * noise(p.xy * 0.2), 0.02 * noise(p.xy * 0.2 + 5.0), 1.0))));
            }
            if (p.z > CEIL - 0.1) {
                float beam = smoothstep(3.0, -3.0, abs(mod(p.x + 64.0, 128.0) - 64.0) - 9.0);
                return mix(vec3(0.040, 0.046, 0.044), vec3(0.016, 0.016, 0.015), beam) * (0.35 + 0.9 * exp(-max(WALL - p.y, 0.0) * 0.010)) * dim;
            }
            if (p.x > ENDX - 0.1) {
                vec3 m = lime(p.yz); c = m * (vec3(0.060, 0.075, 0.063) + 0.10 * exp(-max(WALL - p.y, 0.0) * 0.012)) * dim + m * SUN * max(-toSun.x, 0.0) * sun * 1.6;
                float door = sdBox(p.yz - vec2(-40.0, 70.0), vec2(58.0, 146.0));
                c = mix(c, vec3(0.040, 0.052, 0.046), smoothstep(2.0, -2.0, door)); return c * (1.0 - 0.4 * smoothstep(4.0, 0.0, abs(door - 8.0) - 4.0));
            } vec3 m = lime(p.y < BACK + 0.1 ? p.xz : p.yz); vec3 n = p.y < BACK + 0.1 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
            return m * (SUN * max(dot(n, toSun), 0.0) * sun * 1.3 + vec3(0.060, 0.075, 0.062) * dim);
        }
        vec3 softRoom(vec3 d) {
            // What a smooth thing mirrors: windows in a row, on the side of the day.
            float k = d.y > 0.02 ? 1.0 : 0.0; vec2 q = vec2(150.0 * d.x / max(d.y, 0.05), 150.0 * d.z / max(d.y, 0.05));
            float w = smoothstep(14.0, -14.0, pane(q)) * smoothstep(-2.0, 3.0, bars(q)) * k * exp(-abs(q.x) * 0.0012);
            vec3 day = mix(vec3(0.10, 0.20, 0.06), vec3(0.95, 1.02, 0.98), smoothstep(-0.25, 0.45, noise(q * 0.045) + 0.5 * noise(q * 0.12)));
            return mix(vec3(0.016, 0.020, 0.018) + 0.012 * max(d.z, 0.0), day, w) * dim;
        }
`
type N = number | ((t: number) => number)
type L<T> = (t: number) => T
export interface Hall {
    camera: ShaderCamera | L<ShaderCamera>
    /** What is on the tape: pieces of text, each from the number of a letter on. At most four. */
    text: readonly (readonly [from: number, text: string])[]
    /** The places of ruled lines, in letters. */
    rules?: readonly number[]
    /** How many letters are struck: the last one is under the hammers. */
    struck: N
    /** Hammers that are on their way: which one of 27 (-13 to 13), and how far down, 0 to 1. */
    hammers?: L<[number, number][]>
    ribbons?: { count: number; at: L<number[][]>; clear?: number }
    /** 1: the cords are cut, and a glass wall stands before the machine. */
    cut?: N; glass?: N
    /** How hard the cords are pulled: they tremble. */
    pull?: N
    /** Dust in the sun: how many steps of air. */
    air?: number; dust?: boolean
    /** How bright the sun and the day are, and the one window that has the sun (-1: each). */
    sun?: N; dim?: N; shaft?: N; samples?: number; exposure?: N
}
const four = (v: readonly number[]) => [v[0] ?? 999, v[1] ?? 999, v[2] ?? 999, v[3] ?? 999] as [number, number, number, number]
const cache = new Map<string, ReturnType<typeof letters>>()
const typed = (text: string) => { let l = cache.get(text); if (!l) cache.set(text, l = letters(text, { font: TYPE, weight: 700, size: CAP, detail: 4096 })); return l }
/** Letters that start or end with a thin sign have a middle that is not the middle of the row. The GLSL wants the row. */
export function hall(name: string, o: Hall) {
    const parts = [0, 1, 2, 3].map((i) => o.text[i] ?? ([-999, 'x'] as const)), rib = o.ribbons
    const motes = Array.from({ length: 420 }, (_, i) => [hash(i + 0.1) * 420 - 220, hash(i + 0.2) * 330 - 180, hash(i + 0.3) * 170 - 20] as const)
    return shader({
        name, samples: o.samples ?? 20, camera: o.camera, exposure: o.exposure ?? 1.15, grain: 0.07, vignette: 0.26, glare: 0.035, shutter: 1 / 60,
        uniforms: {
            toSun: [-0.36, 0.74, 0.57].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: 4.6, storm: 0, struck: o.struck, rules: four((o.rules ?? []).slice(0, 4)),
            from: four(parts.map((p) => p[0])), long_: four(parts.map((p) => p[1].length)), cut: o.cut ?? 0, glassAt: o.glass ?? 0, pull: o.pull ?? 0, sunny: o.sun ?? 1, dim: o.dim ?? 1, shaft: o.shaft ?? -1,
            hams: o.hammers ? (t: number) => { const h = o.hammers!(t); return h.length ? h : [[99, 0]] } : (() => [[99, 0]]),
            ...(rib ? { rib: rib.at } : {}),
        },
        textures: { leaf: leafShape(), twig: branches(), t0: typed(parts[0]![1]), t1: typed(parts[1]![1]), t2: typed(parts[2]![1]), t3: typed(parts[3]![1]), order: typed('sound_siren()') },
        ...(o.dust ? { points: { motes: { at: (t: number) => motes.map(([x, y, z], i) => [x + 5 * Math.sin(t * 0.25 + i) + 1.5 * t, y + 4 * Math.sin(t * 0.21 + i * 2), z + 4 * Math.sin(t * 0.17 + i * 3)] as const), color: Float32Array.from({ length: motes.length * 3 }, (_, k) => [0.9, 0.85, 0.7][k % 3]! * (0.3 + hash(Math.floor(k / 3)))), size: 0.07 } } } : {}),
        glsl: `
        ${ROOM}
        // ── The tape ──
        float wave(vec2 u) { return 0.26 * sin(u.x * 0.155 + 0.6 + 0.12 * sin(time * 0.9)) + 0.10 * sin(u.x * 0.37 + 2.0) + 0.028 * u.y * u.y + 0.03 * u.y * sin(u.x * 0.23 + 1.0); }
        vec3 toTape(vec3 p) { p.z -= 3.4; return vec3(p.x, cos(TILT) * p.y + sin(TILT) * p.z, -sin(TILT) * p.y + cos(TILT) * p.z); }
        vec3 fromTape(vec3 v) { return vec3(v.x, cos(TILT) * v.y - sin(TILT) * v.z, sin(TILT) * v.y + cos(TILT) * v.z); }
        // ── The machine ──
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        const float MX = 52.0;
        vec2 machine(vec3 p) {
            vec3 q = p - vec3(MX, 0.0, 0.0);
            // The bed and the body.
            vec2 m = vec2(sdRoundBox(q - vec3(13.0, 0.0, 2.2), vec3(13.5, 13.0, 2.2), 1.0), 1.0); vec3 e = q - vec3(16.5, 0.0, 8.0);
            float arch = length(vec2(e.y, max(e.z, 0.0) * 1.10)) - 10.8; arch = max(arch, -e.z - 8.0); float body = smax(arch, abs(e.x) - 6.8, 2.6);
            body = smin(body, sdRoundBox(q - vec3(11.0, 0.0, 6.0), vec3(6.0, 8.6, 4.0), 2.5), 3.0); m = near2(m, vec2(body, 1.0));
            // Nickel: a line around the cover, a plate, four screws.
            float line = max(abs(arch + 1.5) - 0.16, abs(e.x + 6.1) - 0.75); m = near2(m, vec2(line, 2.0));
            m = near2(m, vec2(sdRoundBox(q - vec3(13.0, 0.0, 4.5), vec3(13.7, 13.2, 0.35), 0.3), 2.0));
            vec3 f4 = vec3(q.x + 0.35, abs(q.y) - 11.2, q.z - 2.2); m = near2(m, vec2(length(f4 * vec3(1.6, 1.0, 1.0)) - 0.55, 2.0));
            // The hammers: a fan that stands around the place of the print.
            vec3 h = q - vec3(2.2, 0.0, 3.6); h.xz = turn(h.xz, 0.42);
            float rad = length(h.yz), a = atan(h.y, h.z), step_ = 0.112, i = clamp(floor(a / step_ + 0.5), -13.0, 13.0), off = a - i * step_;
            vec2 k = vec2(off * rad, h.x); for (int k2 = 0; k2 < hamsCount; k2++) if (abs(i - hams[k2].x) < 0.5 && hams[k2].y > 0.02) off = 9.0; k.x = off * rad;
            if (rad < 15.5) {
                float bar = max(sdBox(k, vec2(0.10, 0.55 + 0.25 * smoothstep(6.0, 11.0, rad))), max(4.2 - rad, rad - 11.4)) ;
                float slug = sdRoundBox(vec3(off * rad, h.x - 0.1, rad - 11.6), vec3(0.34, 0.85, 0.62), 0.08);
                float letter = sdBox(vec3(off * rad, h.x + 0.85, rad - 11.6), vec3(0.20, 0.10, 0.34));
                m = near2(m, vec2(min(bar, min(slug, letter)) * 0.8, 2.0)); float ring = max(length(vec2(rad - 4.6, h.x)) - 0.42, -h.z - 1.2);
                m = near2(m, vec2(ring, 2.0));
            } else m.x = min(m.x, rad - 13.2);
            // Hammers on their way down, around the ring that holds them.
            for (int k2 = 0; k2 < hamsCount; k2++) {
                if (hams[k2].x > 20.0 || hams[k2].y < 0.02) continue;
                float th = hams[k2].x * step_; vec3 dir = vec3(0.0, sin(th), cos(th)), P = dir * 4.6, H1 = vec3(-2.0, 0.0, 1.6) - P;
                float far_ = mix(7.2, length(H1), hams[k2].y); vec3 way = normalize(mix(dir, H1 / length(H1), hams[k2].y));
                vec3 b = h - P; float u = clamp(dot(b, way), 0.0, far_); float ham = length(b - way * u) - 0.17;
                ham = min(ham, sdBox(b - way * far_, vec3(0.5, 0.36, 0.5)) - 0.1); m = near2(m, vec2(ham * 0.9, 2.0));
            }
            // The ribbon and its two spools.
            vec3 w = q; w.y = abs(w.y); vec3 sp = w - vec3(1.5, 8.2, 6.4); float spool = max(length(sp.xy) - 3.3, abs(sp.z) - 0.18);
            spool = min(spool, min(max(length(sp.xy) - 3.3, abs(sp.z + 1.5) - 0.14), max(length(sp.xy) - 0.5, abs(sp.z + 0.4) - 1.6)));
            m = near2(m, vec2(spool, 2.0)); m = near2(m, vec2(max(length(sp.xy) - 2.7, abs(sp.z + 0.75) - 0.62), 3.0));
            float rib = max(abs(sdSegment(q.xy, vec2(-0.6, -3.2), vec2(-0.6, 3.2))) - 0.03, abs(q.z - 5.6 + 1.9 * smoothstep(3.2, 0.6, abs(q.y))) - 0.6);
            rib = min(rib, max(sdSegment(vec2(q.x, abs(q.y)), vec2(-0.6, 3.2), vec2(1.0, 5.5)) - 0.03, abs(q.z - 5.6) - 0.6)); m = near2(m, vec2(rib, 3.0));
            // The roller under the tape, and the guide before it.
            vec3 t = toTape(p); float roll = max(length(vec2(t.x - MX + 0.4, t.z + 1.55)) - 1.35, abs(t.y) - 2.6); m = near2(m, vec2(roll, 4.0));
            float post = min(sdCapsule(p, vec3(MX - 0.4, -2.3, 0.0), vec3(MX - 0.4, -2.3, 1.4), 0.45), sdCapsule(p, vec3(MX - 0.4, 2.1, 0.0), vec3(MX - 0.4, 2.1, 3.6), 0.45));
            return near2(m, vec2(post, 2.0));
        }
        // The cords that can act: yellow, woven, from the machine to the ceiling. When they are cut, the machine keeps a stub.
        float cordAt(vec3 p, float y, float x) {
            vec3 c = p - vec3(MX + x, y, 0.0); float tight = 1.0 - 0.75 * pull, shake_ = pull * 0.22 * sin(time * 190.0 + y) * sin(c.z * 0.06);
            float stub = smoothstep(21.0, 31.0, c.z) * step(c.z, 33.0) * cut;
            c.x -= 1.6 * sin(c.z * 0.020) * tight + shake_ + stub * (2.5 - y * 0.4) * 0.9; c.y -= 0.8 * sin(c.z * 0.027 + y) * tight + shake_ * 0.5;
            float a = atan(c.y, c.x), d = length(c.xy) - 0.62 - 0.05 * sin(a * 2.0 + c.z * 3.2) * sin(a * 2.0 - c.z * 3.2);
            float gap = cut > 0.5 ? max(max(17.0 - c.z, c.z - 30.5), d) : 99.0, end_ = 44.0 + y, up = max(end_ - c.z, d);
            // The cut ends are threads.
            if (cut > 0.5 && abs(c.z - end_) < 2.5) for (int i = 0; i < 6; i++) { float k = float(i) * 1.05; vec3 e = vec3(cos(k), sin(k), 0.0) * 0.36; up = min(up, sdCapsule(c, e + vec3(0.0, 0.0, end_ + 0.2), e * 2.0 + vec3(0.0, 0.0, end_ - 0.7 - 0.8 * hash(k + y)), 0.075)); }
            return (cut > 0.5 ? min(gap, up) : max(d, 17.0 - c.z)) * 0.8;
        }
        vec2 map(vec3 p) {
            vec2 m = vec2(1e3, 0.0); float box = sdBox(p - vec3(MX + 12.0, 0.0, 10.0), vec3(17.0, 15.0, 12.0));
            m = box < 1.0 ? machine(p) : vec2(box, 1.0); float c = sdBox(p.xy - vec2(MX + 17.0, 1.0), vec2(7.0, 8.0));
            if (c < 1.0) { m = near2(m, vec2(min(cordAt(p, -3.4, 15.0), cordAt(p, 3.8, 18.0)), 5.0)); vec3 g = p - vec3(MX + 15.0, -3.4, 18.6); vec3 g2 = p - vec3(MX + 18.0, 3.8, 18.6); m = near2(m, vec2(min(sdCylinder(g, 1.0, 1.3), sdCylinder(g2, 1.0, 1.3)), 2.0)); }
            else m.x = min(m.x, c); return m;
        }
        vec3 machineLight(Hit hit, Ray r) {
            vec3 p = hit.p, n = hit.n, v = -r.direction; Surface s = surface(vec3(0.014, 0.015, 0.015) * (1.0 + 0.4 * fbm(p * 0.8, 3)), 0.14);
            if (hit.id > 4.5) s = surface(vec3(0.86, 0.49, 0.009) * (0.9 + 0.2 * noise(p * 7.0)), 0.8);
            else if (hit.id > 3.5) s = surface(vec3(0.020), 0.5); else if (hit.id > 2.5) s = surface(vec3(0.010), 0.7);
            else if (hit.id > 1.5) s = surface(vec3(0.66, 0.67, 0.66), 0.26, 1.0); vec3 sun = sunAt(p) * shadow(p + n * 0.1, toSun, 40.0, 0.015, 20);
            float open = occlusion(p, n, 2.0); vec3 amb = mix(vec3(0.045, 0.055, 0.047), vec3(0.24, 0.29, 0.235), 0.5 + 0.5 * dot(n, vec3(-0.1, 0.8, 0.5))) * dim;
            float f = fresnel(max(dot(n, v), 0.0), 0.045); vec3 f0 = mix(vec3(f) * (1.0 - s.rough * 0.8), s.color, s.metal); if (hit.id < 1.5) f0 *= 1.9;
            if (hit.id > 4.5) { amb *= 2.0; amb += SUN * mix(0.13, 0.085, dim); }
            return shade(s, hit, r, toSun, SUN) * sun + s.color * (1.0 - s.metal) * amb * open + f0 * softRoom(reflect(r.direction, n)) * mix(0.3, 1.0, open);
        }
        float tapeShadow(vec3 p) {
            // The tape is over the table: the sun that it takes.
            vec3 a = toTape(p), d = vec3(toSun.x, cos(TILT) * toSun.y + sin(TILT) * toSun.z, -sin(TILT) * toSun.y + cos(TILT) * toSun.z);
            float k = -a.z / d.z; vec2 u = a.xy + d.xy * k; float soft = 0.05 + k * 0.006;
            return k < 0.0 ? 1.0 : 1.0 - smoothstep(soft, -soft, abs(u.y) - HALFW) * smoothstep(0.4, -0.4, u.x - MX - 4.0) * 0.92;
        }
        vec3 table(vec3 p, Ray r, float t) {
            // Slate, oiled and worn: splits along its layers, scratches, dust.
            float split = fbm(p.xy * vec2(0.05, 0.28) + 3.0, 4), fine_ = fbm(p.xy * 1.9, 4);
            vec3 base = mix(vec3(0.011, 0.014, 0.016), vec3(0.030, 0.035, 0.036), smoothstep(-0.3, 0.4, split + 0.5 * fine_)); float scratch = 0.0;
            for (int i = 0; i < 3; i++) { vec2 q = turn(p.xy, 0.5 + float(i) * 1.1); scratch += smoothstep(0.03, 0.0, abs(fract(q.y * 0.42 + 0.02 * noise(q * 0.3)) - 0.5)) * smoothstep(0.3, 0.6, noise(vec2(q.x * 0.14, floor(q.y * 0.42) + 9.0 * float(i)))); }
            base *= 1.0 + 0.8 * scratch;
            vec3 n = normalize(vec3(0.02 * noise(p.xy * 0.6), 0.02 * noise(p.xy * 0.6 + 7.0), 1.0) + 0.012 * vec3(noise(p.xy * 6.0), noise(p.xy * 6.0 + 3.0), 0.0));
            vec3 sun = sunAt(p) * tapeShadow(p) * (p.x > 8.0 ? shadow(p + vec3(0.0, 0.0, 0.1), toSun, 40.0, 0.015, 20) : 1.0);
            Hit h = Hit(true, t, p, n, 0.0); Surface s = surface(base, 0.34 + 0.1 * fine_); float f = fresnel(max(dot(n, -r.direction), 0.0), 0.04);
            float near_ = p.x > 14.0 ? occlusion(p, vec3(0.0, 0.0, 1.0), 4.0) : 1.0; vec3 a = toTape(p); near_ *= 1.0 - 0.45 * smoothstep(4.5, 1.0, abs(a.y + 1.2));
            vec3 d = reflect(r.direction, n); d = normalize(d + 0.06 * (vec3(random(1), random(2), random(3)) - 0.5));
            return shade(s, h, r, toSun, SUN) * sun + base * vec3(0.16, 0.20, 0.16) * dim * near_ + f * softRoom(d) * 0.75 * near_;
        }
        vec3 paper(vec3 a, vec3 p, Ray r, float t) {
            vec2 u = a.xy; float e = 0.05;
            vec3 n = normalize(vec3(wave(u - vec2(e, 0.0)) - wave(u + vec2(e, 0.0)), wave(u - vec2(0.0, e)) - wave(u + vec2(0.0, e)), 2.0 * e));
            // Each letter is struck by its own hammer: some a little high, some turned, some with less ink.
            float at = (u.x - PRINT_) / PITCH + struck, cell = floor(at), d = 1.0; vec3 h = hash3(vec2(cell, 1.0));
            if (cell < floor(struck + 0.02)) {
                vec2 q = vec2(0.0, u.y); q.x = (at - cell - 0.5) * PITCH; q = turn(q, (h.x - 0.5) * 0.045) + vec2((h.z - 0.5) * 0.05, (h.y - 0.5) * 0.09 - 0.02);
                for (int k = 0; k < 4; k++) if (cell >= from[k] && cell < from[k] + long_[k]) {
                    vec2 e2 = vec2((cell + 0.5 - from[k] - 0.5 * long_[k]) * PITCH, 0.0) + q; d = k == 0 ? t0(e2) : k == 1 ? t1(e2) : k == 2 ? t2(e2) : t3(e2);
                }
                // The ruled line, struck with the same ribbon.
                for (int k = 0; k < 4; k++) { vec2 rl = vec2(abs((at - rules[k]) * PITCH - 0.012 * noise(vec2(u.y * 2.0, 4.0))) - 0.17, abs(u.y) - 1.40); float line = length(max(rl, 0.0)) + min(max(rl.x, rl.y), 0.0); if (line < d) { d = line; h = vec3(0.4, 0.5, 0.5); } }
            }
            // Ink: the weave of the ribbon, the edge of the paper's hair.
            float weave = sin(u.x * 92.0 + 3.0 * h.x) * sin((u.y + 0.3 * u.x) * 92.0), hair = fbm(u * 24.0, 3), wide = max(t * fine, 0.004);
            float press = (0.5 + 0.5 * h.z) * (0.85 + 0.5 * noise(vec2(cell * 3.1, 0.0) + u * 1.2));
            float ink = smoothstep(0.006 + wide, -0.006 - wide, d + 0.026 * hair - 0.008 * smoothstep(0.3, 0.7, valueNoise(u * 30.0)));
            float load = clamp(0.97 + 0.12 * press + 0.14 * weave * smoothstep(0.02, 0.004, wide) + 0.35 * hair - 0.12 * smoothstep(-0.02, -0.12, d), 0.0, 1.0);
            vec3 m = normalize(n + 0.020 * vec3(noise(u * 9.0), noise(u * 9.0 + 5.0), 0.0) + 0.012 * vec3(noise(u * 40.0), noise(u * 40.0 + 5.0), 0.0));
            float halo = (0.16 * exp(-max(d, 0.0) * 26.0) + 0.10 * smoothstep(0.10, 0.0, d)) * (1.0 - ink); vec3 N = fromTape(m);
            vec3 white = vec3(0.88, 0.88, 0.85) * (0.97 + 0.05 * hair) * (1.0 - 0.04 * smoothstep(0.35, 0.6, valueNoise(u * vec2(3.0, 34.0)))) * (1.0 - halo);
            vec3 sun = sunAt(p) * (p.x > 14.0 ? shadow(p + fromTape(vec3(0.0, 0.0, 0.15)), toSun, 40.0, 0.015, 18) : 1.0); float nl = dot(N, toSun);
            // Paper is thin: some of the sun comes through.
            vec3 lightIn = SUN * sun * (max(nl, 0.0) * 0.92 + 0.10) + mix(vec3(0.050, 0.062, 0.051), vec3(0.135, 0.165, 0.130), 0.5 + 0.5 * dot(N, vec3(0.0, 0.8, 0.6))) * dim;
            vec3 c = white * lightIn * 0.80;
            vec3 black = vec3(0.020, 0.021, 0.026) * lightIn + 0.05 * pow(max(dot(reflect(r.direction, N), toSun), 0.0), 12.0) * sun * SUN;
            c = mix(c, black, ink * load); float edge = HALFW - abs(u.y); return c * mix(0.8, 1.0, smoothstep(0.0, 0.05, edge)) ;
        }
        float ribZ(float u, float bend, float from_, vec4 D) { float g = smoothstep(0.0, 60.0, u - from_ + 20.0); return g * D.x * (sin(u * D.y + D.z) + 0.35 * sin(u * D.y * 2.3 + D.z * 1.7)) - bend * u * u; }
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.026) * 1.07; }
        // Air: the sun in the windows, with the shadows of the leaves.
        vec4 beams(Ray r, float t) {
            vec3 sum = vec3(0.0); float far = min(t, 620.0);
            ${o.air ? `for (int i = 0; i < ${o.air}; i++) {
                float s = far * (float(i) + random(40)) / ${o.air.toFixed(1)}; vec3 p = r.origin + r.direction * s;
                float k = (WALL - p.y) / toSun.y; vec3 q = p + toSun * k; float w = smoothstep(9.0, -9.0, pane(q.xz)); if (shaft > -0.5) w *= abs(floor((q.x + 114.0) / 128.0) - shaft) > 0.5 ? 0.0 : 1.7; if (w < 0.01 || k < 0.0) continue;
                vec3 l = p + toSun * ((205.0 - p.y) / toSun.y);
                w *= (0.10 + 0.90 * smoothstep(-0.05, 0.35, noise(l.xz * 0.065 + vec2(0.1 * time, 0.0)) + 0.35 * noise(l.xz * 0.021)));
                sum += SUN * w * sunny * far / ${o.air.toFixed(1)} * 0.00012 * (0.8 + 0.4 * noise(p * 0.02 + time * 0.05));
            }` : ''} return vec4(sum, exp(-far * 0.00022));
        }
        vec3 light(Ray ray) {
            fine = footprint(1.0);
            // The tape, as a low land over its own plane.
            vec3 o = toTape(ray.origin), d = vec3(ray.direction.x, cos(TILT) * ray.direction.y + sin(TILT) * ray.direction.z, -sin(TILT) * ray.direction.y + cos(TILT) * ray.direction.z);
            float tt = 1e5; vec3 a = vec3(0.0);
            if (d.z < 0.0) {
                float t = (0.5 - o.z) / d.z;
                for (int i = 0; i < 9; i++) { a = o + d * t; t += (a.z - wave(a.xy)) / -d.z * 0.8; }
                a = o + d * t; if (t > 0.0 && abs(a.y) < HALFW && a.x < MX + 4.0 && a.x > -290.0 && abs(a.z - wave(a.xy)) < 0.02) tt = t;
            }
            // The table: its top, its edge.
            float tg = ray.direction.z < 0.0 ? -ray.origin.z / ray.direction.z : 1e5; vec3 g = ray.origin + ray.direction * tg;
            if (g.y > 70.0 || g.y < -62.0 || g.x > 112.0 || g.x < -300.0) tg = 1e5;
            float te = (-62.0 - ray.origin.y) / (ray.direction.y > 0.0 ? max(ray.direction.y, 1e-5) : 1e-5); vec3 ge = ray.origin + ray.direction * te;
            if (te < 0.0 || ray.direction.y <= 0.0 || ge.z > 0.0 || ge.z < -5.0 || ge.x > 112.0 || ge.x < -300.0) te = 1e5;
            float tp = (-52.0 - ray.origin.y) / (ray.direction.y > 0.0 ? max(ray.direction.y, 1e-5) : 1e-5); vec3 gp = ray.origin + ray.direction * tp;
            if (tp < 0.0 || ray.direction.y <= 0.0 || gp.z > -5.0 || gp.z < FLOOR || gp.x > 102.0 || gp.x < -290.0) tp = 1e5;
            float tr = roomAt(ray), far = min(min(min(tt, tg), min(te, tr)), tp); Hit hit = march(ray, min(far, 900.0), 140);
            vec3 c; float t = far; Surface seenAs = surface(vec3(0.1), 0.9);
            if (hit.found && hit.t < far) { t = hit.t; c = machineLight(hit, ray); }
            else if (tt <= far) c = paper(a, ray.origin + ray.direction * tt, ray, tt); else if (tg <= far) c = table(g, ray, tg);
            else if (te <= far) c = vec3(0.030, 0.036, 0.038) * (0.6 + 0.4 * noise(ge * vec3(0.2, 1.0, 2.0)));
            else if (tp <= far) { vec2 q = vec2(mod(gp.x + 290.0, 56.0) - 28.0, gp.z + 41.0); float e = sdBox(q, vec2(21.0, 27.0)); c = vec3(0.018, 0.028, 0.024) * dim * (0.85 + 0.2 * noise(gp * vec3(0.1, 1.0, 0.9))) * (0.75 + 0.45 * smoothstep(1.2, -1.2, abs(e) - 0.6) * (q.y > 0.0 ? -1.0 : 1.0)) * vec3(0.42, 0.5, 0.40) * smoothstep(-5.0, -22.0, gp.z) * 1.3 + SUN * 0.0; }
            else c = room(ray);
            ${rib ? `
            // Paper in the air: each strip is a wave that runs along a line.
            float best = t, front = 1.0; int which_ = -1; vec3 hitAt = vec3(0.0); vec2 ru = vec2(0.0); vec3 rn = vec3(0.0);
            for (int i = 0; i < ${rib.count}; i++) {
                vec4 A = rib[i * 4], B = rib[i * 4 + 1], C = rib[i * 4 + 2], D = rib[i * 4 + 3];
                // A: a place, the bend. B: along it, where it starts. C: out of it, where it ends. D: wave.
                vec3 U = B.xyz, M = C.xyz, V = cross(M, U), e = ray.origin - A.xyz;
                float dn = dot(ray.direction, M), on = dot(e, M), du = dot(ray.direction, U), ou = dot(e, U), dv = dot(ray.direction, V), ov = dot(e, V);
                if (abs(dn) < 0.004) continue;
                // Where the ray is between the crests of the wave, it looks for the first crossing.
                float H = D.x * 1.35 + 0.4 + A.w * max(B.w * B.w, C.w * C.w), s0 = (-H - on) / dn, s1 = (H - on) / dn; if (s0 > s1) { float x = s0; s0 = s1; s1 = x; }
                s0 = max(s0, ${(rib.clear ?? 14).toFixed(1)}); s1 = min(s1, best); if (s0 >= s1) continue;
                float u0 = ou + du * s0, u1 = ou + du * s1, v0 = ov + dv * s0, v1 = ov + dv * s1, R = 2.3 + 5.0 * D.w; if (max(u0, u1) < B.w || min(u0, u1) > C.w || max(v0, v1) < -R || min(v0, v1) > R) continue;
                float before = 0.0, sb = s0, s = -1.0, u = 0.0;
                for (int j = 0; j <= 10; j++) {
                    float sj = mix(s0, s1, float(j) / 10.0); u = ou + du * sj; float now = on + dn * sj - ribZ(u, A.w, B.w, D);
                    if (j > 0 && now * before <= 0.0) {
                        float a0 = sb, a1 = sj, f0 = before; for (int q2 = 0; q2 < 5; q2++) { float am = 0.5 * (a0 + a1), fm = on + dn * am - ribZ(ou + du * am, A.w, B.w, D); if (fm * f0 <= 0.0) a1 = am; else { a0 = am; f0 = fm; } }
                        float sm = 0.5 * (a0 + a1), um = ou + du * sm, vm = ov + dv * sm - 5.0 * sin(um * D.y * 0.6 + D.z * 2.0) * D.w; vec3 pm = ray.origin + ray.direction * sm;
                        if (abs(vm) < 2.3 && um > B.w && um < C.w && !(glassAt > 0.5 && pm.y < -23.75 && pm.z < 67.0 && pm.x > 5.0 && pm.x < 111.0)) { s = sm; break; }
                    }
                    before = now; sb = sj;
                }
                if (s < 0.0) continue; u = ou + du * s; float v = ov + dv * s - 5.0 * sin(u * D.y * 0.6 + D.z * 2.0) * D.w;
                best = s; which_ = i; hitAt = ray.origin + ray.direction * s; ru = vec2(u, v);
                float sl = D.x * D.y * cos(u * D.y + D.z) + 0.8 * D.x * D.y * cos(u * D.y * 2.3 + D.z * 1.7) - 2.0 * A.w * u;
                rn = normalize(M - U * sl); front = dot(rn, ray.direction) < 0.0 ? 1.0 : 0.22;
            }
            if (which_ >= 0) {
                t = best; if (dot(rn, ray.direction) > 0.0) rn = -rn;
                vec3 sun = sunAt(hitAt); float nl = dot(rn, toSun);
                vec3 in_ = SUN * sun * (max(nl, 0.0) * 0.95 + max(-nl, 0.0) * 0.62 + 0.10) + mix(vec3(0.16, 0.19, 0.15), vec3(0.36, 0.42, 0.34), 0.5 + 0.5 * dot(rn, vec3(0.0, 0.8, 0.6)));
                float cellr = floor(ru.x / (PITCH * 14.0 / 0.80)); vec2 q = vec2(ru.x - (cellr + 0.5) * PITCH * 14.0 / 0.80, ru.y) * 0.80; float dl = order(q);
                float ink = smoothstep(0.02 + t * fine, -0.02 - t * fine, dl - 0.055);
                c = vec3(0.88, 0.88, 0.85) * in_ * 0.80; c = mix(c, vec3(0.010) * in_, ink * 0.99 * front);
                c *= 0.80 + 0.20 * smoothstep(0.0, 0.12, 2.3 - abs(ru.y));
            }` : ''}
            // Glass, in a frame of steel, before the machine.
            if (glassAt > 0.01) {
                float y = -24.0, s = (y - ray.origin.y) / ray.direction.y; vec3 p = ray.origin + ray.direction * s; float lift = 80.0 * (1.0 - glassAt);
                vec2 q = vec2(p.x - 58.0, p.z - 33.0 - lift); float e = sdBox(q, vec2(52.0, 33.0));
                if (s > 0.0 && s < t && e < 1.6) {
                    vec3 n = vec3(0.0, -1.0, 0.0); float f = fresnel(abs(ray.direction.y), 0.05);
                    if (e > 0.0) c = vec3(0.16, 0.17, 0.175) * dim * (0.35 + 0.6 * smoothstep(1.6, 0.0, e)) + 0.3 * softRoom(reflect(ray.direction, normalize(vec3(q.x > 0.0 ? 0.3 : -0.3, -1.0, 0.2))));
                    else { c = c * vec3(0.92, 0.96, 0.94) + dim * (f * vec3(0.10, 0.12, 0.10) + 0.018 * smoothstep(8.0, 0.0, abs(q.x * 0.8 + q.y - 10.0)) + 0.010 * smoothstep(3.0, 0.0, abs(q.x * 0.8 + q.y + 6.0)) + vec3(0.03, 0.07, 0.045) * smoothstep(-1.5, 0.0, e)); }
                }
            }
            ${o.dust ? `Hit seenHit = Hit(true, t, ray.origin + ray.direction * t, vec3(0.0, 0.0, 1.0), 0.0); seen(seenHit, seenAs);` : ''}
            vec4 air = beams(ray, t); return grade(c * air.a + air.rgb);
        }`,
    })
}
