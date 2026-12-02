// The street corner: wet asphalt, a puddle that mirrors, a telephone booth of glass, a man who talks, and a child's boots.
// Meters. The eye looks to +y. The booth stands behind the top edge of the frame, so that only the water shows it.
import { letters, numbers, shader, type ShaderCamera } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { BRANCH, CROWN, branches } from './leaves'
import { LEAVES, SKY, hash, leafShape, type V3 } from './world'

// Asphalt: stones of 2 to 7 mm in tar, worn flat by wheels. x is the height from 0 to 1 (5 mm), y the gray of the stone.
const N_ = 1024, TILE = 0.9
export const asphalt = (() => {
    const h = new Float32Array(N_ * N_ * 2), cell = TILE / N_
    for (let i = 0; i < N_ * N_; i++) { h[i * 2] = 0.06 + 0.05 * hash(i * 1.7); h[i * 2 + 1] = 0 }
    for (let k = 0; k < 15000; k++) {
        const r = 0.0021 + 0.0048 * Math.pow(hash(k + 0.1), 2.2), cx = hash(k + 0.2) * N_, cy = hash(k + 0.3) * N_, a1 = hash(k + 0.4) * 6.28, a2 = hash(k + 0.5) * 6.28, up = 0.40 + 0.5 * hash(k + 0.6), tone = 0.12 + 0.88 * hash(k + 0.7), n = Math.ceil(r * 1.25 / cell)
        const gx = (hash(k + 0.8) - 0.5) * 0.35, gy = (hash(k + 0.9) - 0.5) * 0.35
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
            const a = Math.atan2(j, i), q = Math.hypot(i, j) * cell / (r * (1 + 0.14 * Math.cos(3 * a + a1) + 0.09 * Math.cos(5 * a + a2)))
            if (q > 1) continue
            const x = ((Math.floor(cx) + i) % N_ + N_) % N_, y = ((Math.floor(cy) + j) % N_ + N_) % N_, m = (y * N_ + x) * 2
            const z = Math.min(0.86 + 0.05 * hash(k), up * (1 - 0.55 * Math.pow(q, 3.5)) + (gx * i + gy * j) / n * 0.5 * up)
            if (z > h[m]!) { h[m] = z; h[m + 1] = tone }
        }
    }
    return h
})()

// The shape of the road: how high it is, and how high water stands in it.
const value = (x: number, y: number, k: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p: number, q: number) => hash(p * 13.37 + q * 71.93 + k * 3.11) * 2 - 1; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }
const M = 768, ROAD = 6.0
export const road = (() => {
    const out = new Float32Array(M * M * 2)
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        const x = (i + 0.5) / M * ROAD - ROAD / 2, y = (j + 0.5) / M * ROAD + 0.2
        const d = Math.hypot((x + 0.24) / 0.80, (y - 1.66) / 1.14) - 1 + 0.16 * value(x * 1.6 + 20, y * 1.6 + 20, 1) + 0.07 * value(x * 4.2 + 20, y * 4.2 + 20, 2)
        const b = Math.max(-0.03, Math.min(0.014, 0.16 * d)) + 0.0011 * value(x * 7 + 30, y * 7 + 30, 3)
        out[(j * M + i) * 2] = b
        out[(j * M + i) * 2 + 1] = b - 0.0011 + 0.0011 * value(x * 5 + 30, y * 5 + 30, 4) + 0.0005 * value(x * 15 + 30, y * 15 + 30, 5)
    }
    return out
})()

type N = number | ((t: number) => number)
type L<T> = (t: number) => T
export interface Corner {
    camera: ShaderCamera | L<ShaderCamera>
    /** Rings in the water: x, y, seconds since the blow, how high. */
    rings?: L<[number, number, number, number][]>
    /** Drops in the air: x, y, z, radius. */
    spray?: L<[number, number, number, number][]>
    /** The two boots: x, y, how high, how much the knee is bent. */
    boots?: L<[number, number, number, number][]>
    /** 0: he talks. 1: he looks at a dead handset. */
    dead?: N
    /** 1: a woman with a telephone stands here. */
    her?: 0 | 1
    /** 1: the booth is here. 0: it is gone, and there is a second wire. */
    then?: 0 | 1
    samples?: number; sky?: N; exposure?: N
}
const STAND: [number, number, number, number][] = [[0.515, 1.475, 0, 0.10], [0.600, 1.655, 0, 0]]
export function corner(name: string, o: Corner) {
    return shader({
        name, samples: o.samples ?? 14, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.07, vignette: 0.28, glare: 0.05, shutter: 1 / 60,
        uniforms: {
            toSun: [-0.40, 0.66, 0.64].map((v, _, a) => v / Math.hypot(...a)) as unknown as V3, skyAt: o.sky ?? 5.8, storm: 0, dead: o.dead ?? 0, then: o.then ?? 1, her: o.her ?? 0,
            rings: o.rings ?? (() => [[9, 9, 9, 0]]), spray: o.spray ?? (() => [[0, 0, -9, 0]]), boots: o.boots ?? (() => STAND),
        },
        textures: { leaf: leafShape(), twig: branches(), asph: numbers(asphalt, { size: [N_, N_], channels: 2, repeat: true }), low: numbers(road, { size: [M, M], channels: 2 }), tel: letters('TELEPHONE', { font: FONT.ui, weight: 700, size: 0.078, tracking: 0.12 }) },
        glsl: `
        ${SKY}
        ${LEAVES}
        float fine; const vec3 SUN = vec3(1.0, 0.93, 0.80) * 3.1; float crown(vec3 p, float seed); float shine(vec3 p, float seed) { return mix(0.22, 1.25, smoothstep(-0.28, 0.34, noise(p.xz * vec2(0.75, 0.9) + seed * 0.31))); }
        vec2 disc(int k) { float a = 6.2832 * random(k); return sqrt(random(k + 1)) * vec2(cos(a), sin(a)); }
        ${CROWN}
        const float TILE = ${TILE.toFixed(3)};
        // ── The road ──
        float basin(vec2 p) { return low(vec2(p.x + 3.0, p.y - 0.2) / 6.0).x; }
        // x is the ground, y where water stands: the puddle at 0, and films in the pits.
        vec2 groundWater(vec2 p) { vec2 b = low(vec2(p.x + 3.0, p.y - 0.2) / 6.0); return vec2(b.x + 0.0046 * asph(p / TILE).x - 0.0022, max(0.0, b.y)); }
        float groundAt(vec2 p) { return groundWater(p).x; }
        vec2 ripple(vec2 p) {
            vec2 s = 0.0010 * vec2(noise(vec3(p * 5.0, time * 0.7)), noise(vec3(p * 5.0 + 9.0, time * 0.7)));
            for (int i = 0; i < ringsCount; i++) {
                vec4 r = rings[i]; vec2 d = p - r.xy; float l = length(d) + 1e-4, front = r.z * 0.42; if (r.w <= 0.0) continue;
                float u = (l - front) / (0.030 + 0.05 * r.z); s += d / l * r.w * cos(u * 5.0) * exp(-u * u) * exp(-1.3 * r.z) / (1.0 + 5.0 * l);
            } return s;
        }
        // ── Things ──
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        const vec3 BOOTH = vec3(-0.40, 4.95, 0.0);
        vec3 toBooth(vec3 p) { p -= BOOTH + (then < 0.5 && her > 0.5 ? vec3(-0.22, 0.25, 0.0) : vec3(0.0)); p.xy = turn(p.xy, 0.30); return p; }
        float shell(vec3 b, float z, float tall, float thick) { return max(abs(max(abs(b.x), abs(b.y)) - 0.44) - thick, abs(b.z - z) - tall); }
        vec2 boothMap(vec3 b) {
            vec2 a = abs(b.xy); float posts = sdBox(vec3(a - 0.44, b.z - 1.1), vec3(0.023, 0.023, 1.1)) - 0.004;
            float mid = min(sdBox(vec3(a.x, a.y - 0.44, b.z - 1.1), vec3(0.013, 0.013, 1.0)), sdBox(vec3(a.y, a.x - 0.44, b.z - 1.1), vec3(0.013, 0.013, 1.0)));
            float rails = min(min(shell(b, 0.13, 0.03, 0.016), shell(b, 0.64, 0.020, 0.015)), min(shell(b, 2.03, 0.022, 0.018), shell(b, 0.985, 0.012, 0.011)));
            vec2 m = vec2(min(min(posts, mid), rails) - 0.002, 1.0); m = near2(m, vec2(shell(b, 0.38, 0.25, 0.004), 2.0));
            m = near2(m, vec2(shell(b, 2.135, 0.085, 0.020) - 0.004, 3.0));
            m = near2(m, vec2(min(sdRoundBox(b - vec3(0.0, 0.0, 2.245), vec3(0.50, 0.50, 0.032), 0.02), sdBox(b - vec3(0.0, 0.0, 0.05), vec3(0.47, 0.47, 0.05))), 1.0));
            float phone = sdRoundBox(b - vec3(0.10, 0.34, 1.30), vec3(0.11, 0.075, 0.19), 0.02);
            m = near2(m, vec2(min(phone, sdBox(b - vec3(0.0, 0.34, 1.0), vec3(0.36, 0.10, 0.011))), 4.0)); return m;
        }
        // He has his back to us, a coat and a hat. The handset is at his right ear, and his elbow is out.
        vec2 manMap(vec3 p) {
            p -= vec3(-0.07, -0.03, 0.06); p /= 0.97; p.xy = turn(p.xy, 0.15); p.x += 0.010 * sin(time * 0.8) * p.z - 0.02 * max(p.z - 0.9, 0.0);
            vec3 q = vec3(abs(p.x), p.yz);
            float legs = sdCapsule(q, vec3(0.085, 0.0, 0.08), vec3(0.095, 0.0, 0.8), 0.070), shoes = sdEllipsoid(q - vec3(0.095, 0.05, 0.035), vec3(0.052, 0.14, 0.05));
            vec3 c = p - vec3(0.0, 0.0, 0.98); c.y *= 1.45; float body = sdCone(c, 0.275, 0.195, 0.40) - 0.02;
            float shoulders = sdCapsule(q, vec3(0.0, 0.0, 1.425), vec3(0.170, 0.0, 1.375), 0.078); float coat = smin(body, shoulders, 0.09);
            // The right arm: up, the elbow out. The left hand is on the shelf.
            vec3 elbow = mix(vec3(0.385, 0.06, 1.275), vec3(0.335, -0.02, 1.10), dead), wrist = mix(vec3(0.185, 0.075, 1.515), vec3(0.395, 0.17, 1.22), dead);
            float arm = smin(sdCapsule(p, vec3(0.205, 0.0, 1.375), elbow, 0.060), sdCapsule(p, elbow, wrist, 0.047), 0.025);
            arm += 0.006 * sin(dot(p, vec3(70.0, 30.0, -60.0))) * smoothstep(0.10, 0.02, length(p - elbow)); coat = smin(coat, arm, 0.035);
            coat = smin(coat, sdCapsule(p, vec3(-0.215, 0.0, 1.36), vec3(-0.285, 0.05, 1.08), 0.058), 0.045);
            coat = smin(coat, sdCapsule(p, vec3(-0.285, 0.05, 1.08), vec3(-0.12, 0.24, 1.00), 0.048), 0.03);
            if (coat < 0.06) {
                coat += 0.010 * noise(vec3(p.xy * 6.0, p.z * 1.6)) + 0.004 * noise(vec3(p.xy * 19.0, p.z * 7.0));
                // The seam of the back, the vent below it, the belt.
                float behind = step(p.y, 0.0); coat += behind * 0.006 * smoothstep(0.010, 0.0, abs(p.x)) * step(p.z, 1.36);
                coat -= behind * 0.004 * smoothstep(0.0, 0.05, p.x) * smoothstep(0.86, 0.78, p.z);
                coat -= 0.008 * smoothstep(0.030, 0.022, abs(p.z - 1.03)) * step(q.x, 0.26);
            } vec3 k = p - vec3(0.0, 0.010, 1.485); k.z -= 0.25 * abs(k.x) * 0.2 - 0.25 * k.y;
            float collar = max(abs(length(k.xy * vec2(1.0, 0.95)) - 0.088 - 0.35 * max(-k.z, 0.0)) - 0.010, abs(k.z) - 0.045) - 0.006;
            vec2 m = vec2(smin(coat, collar, 0.012), 5.0); m = near2(m, vec2(min(legs, shoes), 6.0));
            vec3 h = p - vec3(0.012, 0.02, 1.632); h.xy = turn(h.xy, 0.36 * dead); h.xz = turn(h.xz, 0.12 * (1.0 - dead)); h.yz = turn(h.yz, -0.10 - 0.30 * dead);
            float skin = min(sdEllipsoid(h - vec3(0.0, 0.012, -0.012), vec3(0.074, 0.094, 0.108)), sdCapsule(p, vec3(0.0, 0.0, 1.45), vec3(0.01, 0.012, 1.57), 0.053));
            skin = min(skin, sdEllipsoid(h - vec3(-0.077, 0.004, -0.015), vec3(0.011, 0.022, 0.033)));
            // The hand around the handset.
            vec3 g = p - mix(vec3(0.137, 0.050, 1.575), vec3(0.405, 0.185, 1.275), dead); g.yz = turn(g.yz, 0.6 * dead);
            float hand = sdEllipsoid(g, vec3(0.030, 0.034, 0.048));
            for (int i = 0; i < 4; i++) hand = smin(hand, sdCapsule(g, vec3(0.016, -0.030, 0.032 - 0.021 * float(i)), vec3(-0.026, -0.036, 0.034 - 0.022 * float(i)), 0.0105), 0.006);
            m = near2(m, vec2(min(skin, hand), 7.0)); m = near2(m, vec2(sdEllipsoid(h - vec3(0.0, -0.016, 0.012), vec3(0.079, 0.086, 0.088)), 6.6));
            if (then < 0.5) {
                // She has her hair up, and a telephone of today.
                m = near2(m, vec2(min(sdEllipsoid(h - vec3(0.0, -0.016, 0.020), vec3(0.085, 0.094, 0.105)), sdSphere(h - vec3(0.0, -0.075, 0.095), 0.052)), 6.6));
                return near2(m, vec2(sdRoundBox(g - vec3(-0.030, 0.0, 0.01), vec3(0.008, 0.036, 0.075), 0.006), 4.0));
            }
            // The hat: a crown with a pinch, a band, a brim that bends down in front.
            vec3 t = h - vec3(0.0, 0.0, 0.062); t.yz = turn(t.yz, 0.12); float crown = sdEllipsoid(t - vec3(0.0, 0.0, 0.035), vec3(0.092, 0.112, 0.112));
            crown = smax(crown, t.z - 0.108 - 0.9 * t.x * t.x * 8.0 + 0.10 * t.y, 0.025);
            float brim = max(abs(t.z + 0.9 * t.x * t.x * 1.6 * -1.0 + 0.35 * max(t.y, 0.0) * t.y * 8.0) - 0.004, length(t.xy * vec2(1.0, 0.86)) - 0.150) - 0.003;
            m = near2(m, vec2(smin(crown, brim, 0.018), 6.5));
            m = near2(m, vec2(max(abs(sdEllipsoid(t - vec3(0.0, 0.0, 0.035), vec3(0.096, 0.118, 0.107))) - 0.002, abs(t.z - 0.024) - 0.014), 6.6));
            vec3 f1 = g + vec3(0.137, 0.050, 1.575);
            float set = min(sdCapsule(f1, vec3(0.128, 0.075, 1.515), vec3(0.108, 0.030, 1.665), 0.019), min(sdSphere(f1 - vec3(0.100, 0.026, 1.668), 0.034), sdSphere(f1 - vec3(0.112, 0.095, 1.500), 0.034)));
            m = near2(m, vec2(set, 4.0)); vec3 w = p - vec3(0.14, 0.20, 1.33);
            return near2(m, vec2(max(abs(length(vec2(w.y * 0.9 + 0.5 * w.z * w.z * 2.0, w.z)) - 0.17) , abs(w.x)) - 0.006, 4.0));
        }
        // A child's boot: its foot looks to +x of its own.
        vec2 boot(vec3 p, float bend) {
            float r = 0.049 + 0.010 * smoothstep(0.10, 0.215, p.z) - 0.004 * smoothstep(0.02, 0.09, p.z);
            vec3 s = p; s.x += 0.012 - 0.05 * bend * smoothstep(0.08, 0.2, p.z); s.y *= 1.06;
            float shaft = max(length(s.xy) - r, abs(p.z - 0.118) - 0.098) - 0.002; vec3 f1 = p - vec3(0.085, 0.0, 0.036);
            float foot = sdEllipsoid(p - vec3(0.092, 0.0, 0.034), vec3(0.074, 0.044, 0.044));
            foot = smin(foot, sdCapsule(p, vec3(-0.008, 0.0, 0.034), vec3(0.085, 0.0, 0.028), 0.041), 0.03);
            foot = smin(foot, sdEllipsoid(p - vec3(-0.018, 0.0, 0.04), vec3(0.046, 0.044, 0.045)), 0.03); float body = smin(shaft, foot, 0.035);
            body = max(body, 0.012 - p.z);
            // Creases at the ankle, where the rubber bends.
            body += 0.0030 * sin(p.z * 190.0 + 2.2 * sin(atan(p.y, p.x) * 2.0)) * smoothstep(0.06, 0.085, p.z) * smoothstep(0.135, 0.10, p.z) * smoothstep(-0.02, 0.04, p.x + 0.02);
            // The rim, the band over the sole, the seam at the back.
            body = smin(body, length(vec2(length(s.xy) - r - 0.001, p.z - 0.212)) - 0.0048, 0.003);
            body = smin(body, max(abs(body - 0.002), abs(p.z - 0.022) - 0.006) - 0.0012, 0.002);
            body = smin(body, sdCapsule(p, vec3(-0.058, 0.0, 0.07), vec3(-0.064, 0.0, 0.205), 0.0035), 0.004); vec2 m = vec2(body, 8.0);
            vec2 u = p.xy; u.x -= clamp(u.x, -0.012, 0.085);
            float outline = length(u) - 0.0515 - 0.008 * smoothstep(0.03, 0.12, p.x) + 0.004 * smoothstep(0.06, 0.02, abs(p.x - 0.035));
            float sole = max(outline, abs(p.z - 0.0075) - 0.0075); sole = max(sole, -max(max(abs(p.x - 0.018) - 0.012, p.z - 0.006), -1.0));
            m = near2(m, vec2(sole - 0.0015, 9.0));
            m = near2(m, vec2(sdCapsule(p, vec3(-0.012, 0.0, 0.17), vec3(-0.02 + 0.12 * bend, 0.0, 1.25), 0.047 + 0.012 * smoothstep(0.2, 0.3, p.z) + 0.030 * smoothstep(0.4, 0.9, p.z)) + (p.z > 0.205 ? 0.004 * noise(p * vec3(30.0, 30.0, 12.0)) : 0.0), 10.0));
            return m;
        }
        vec3 toBoot(vec3 p, vec4 k, float a) { p.xy = turn(p.xy - k.xy, -a); p.z -= k.z + max(basin(k.xy), -0.016) + 0.002; p.xz = turn(p.xz, -2.2 * k.z * k.w); return p; }
        // 1 the boots, 2 the booth, 4 the trunk: a ray looks only at what it can meet.
        int which = 7;
        vec3 bootsAt() { return vec3(0.5 * (boots[0].xy + boots[1].xy), 0.66); }
        vec3 bootsHalf() { return vec3(0.17 + 0.5 * abs(boots[0].xy - boots[1].xy), 0.67); }
        vec2 map(vec3 p) {
            vec2 m = vec2(1e3, 0.0);
            if ((which & 1) != 0) { m = near2(m, boot(toBoot(p, boots[0], 3.1416 + 0.16), boots[0].w)); m = near2(m, boot(toBoot(p, boots[1], 3.1416 - 0.10), boots[1].w)); }
            if ((which & 2) != 0) {
                vec3 b = toBooth(p); if (then > 0.5) m = near2(m, boothMap(b)); float in_ = sdBox(b - vec3(0.0, 0.0, 1.0), vec3(0.40, 0.40, 0.98));
                m = in_ < 0.05 ? near2(m, manMap(b)) : near2(m, vec2(max(in_, 0.03), m.y));
            }
            if ((which & 4) != 0) {
                float trunk = length(p.xy - vec2(2.35, 8.4) - 0.10 * vec2(sin(p.z * 0.9), 0.0)) - 0.30 - 0.22 * exp(-max(p.z, 0.0) * 2.0);
                if (trunk < 0.3) trunk += 0.03 * ridges(vec3(p.xy * 4.0, p.z * 0.9), 3) - 0.02; m = near2(m, vec2(trunk * 0.8, 11.0));
            } return m;
        }
        vec2 through(vec3 o, vec3 d, vec3 half_) { vec3 m = 1.0 / d, n = m * o, k = abs(m) * half_, a = -n - k, z = -n + k; return vec2(max(max(max(a.x, a.y), a.z), 0.0), min(min(z.x, z.y), z.z)); }
        vec2 boothRay(Ray r) { vec3 o = toBooth(r.origin), d = r.direction; d.xy = turn(d.xy, 0.30); return through(o - vec3(0.0, 0.0, 1.14), d, vec3(0.53, 0.53, 1.16)); }
        Hit meet(Ray r, float far, int steps) {
            vec2 a = through(r.origin - bootsAt(), r.direction, bootsHalf()), b = boothRay(r), c = through(r.origin - vec3(2.35, 8.4, 3.0), r.direction, vec3(0.75, 0.75, 3.0));
            float t0 = 1e4, t1 = 0.0; which = 0;
            if (a.x < a.y && a.x < far) { which |= 1; t0 = a.x; t1 = a.y; }
            if (max(then, her) > 0.5 && b.x < b.y && b.x < far) { which |= 2; t0 = min(t0, b.x); t1 = max(t1, b.y); }
            if (c.x < c.y && c.x < far) { which |= 4; t0 = min(t0, c.x); t1 = max(t1, c.y); }
            if (which == 0) return Hit(false, far, vec3(0.0), vec3(0.0), -1.0);
            Hit h = march(Ray(r.origin + r.direction * t0, r.direction), min(far, t1) - t0, steps); h.t += t0; return h;
        }
        float sunOn(vec3 p) {
            Ray r = Ray(p, toSun); vec2 a = through(p - bootsAt(), toSun, bootsHalf()), b = boothRay(r);
            which = (a.x < a.y ? 1 : 0) | (max(then, her) > 0.5 && b.x < b.y ? 2 : 0); return which == 0 ? 1.0 : shadow(p, toSun, 5.0, 0.02, 30);
        }
        // ── What is far ──
        // How many branches hang at a place: a tree behind the booth, and boughs over the puddle.
        float crown(vec3 p, float seed) {
            if (seed > 20.0) {
                float side = abs(p.x + 0.30 + 0.08 * p.y), low_ = 1.62 - 0.42 * smoothstep(0.35, 1.5, side) + 0.16 * (p.y - 3.0);
                return (p.z < low_ - 0.6) ? -1.0 : 0.80 * smoothstep(-0.10, 0.35, p.z - low_ + 0.30 * noise(vec2(p.x * 1.4, seed)));
            } float low_ = 2.75 + 0.22 * (p.y - 8.0) + 0.9 * smoothstep(1.5, 0.2, abs(p.x / p.y + 0.08) * 5.0); if (p.z < low_ - 0.9) return -1.0;
            return 1.05 * smoothstep(-0.40, 0.22, min(p.z - low_, 0.6) - 0.22 + 0.95 * noise(p.xz * vec2(0.42, 0.50) + seed * 0.13));
        }
        vec3 hall(vec3 p) {
            // The town hall: pale stone in courses, tall windows with bars, a cornice, a roof of slate with dormers.
            vec2 q = p.xz; float bay = 2.7, i = floor(q.x / bay); q.x -= (i + 0.5) * bay;
            if (p.z > 9.1) {
                float lap = fract(p.z * 4.0), row = floor(p.z * 4.0), id = hash(vec2(floor(p.x * 3.4 + 0.5 * mod(row, 2.0)), row));
                // Wet slate: each one mirrors the sky a little another way.
                vec3 slate = mix(vec3(0.070, 0.084, 0.098), vec3(0.30, 0.345, 0.38), id * id * (0.35 + 0.5 * smoothstep(-0.2, 0.5, fbm(p.xz * 0.5, 3)))) * (0.75 + 0.35 * lap);
                vec2 u = q - vec2(0.0, 9.95);
                float house = max(sdBox(u, vec2(0.62, 0.72)), abs(u.x) * 0.55 + u.y - 0.88), hole = max(sdBox(u - vec2(0.0, -0.08), vec2(0.34, 0.52)), length(u - vec2(0.0, 0.10)) - 0.60);
                slate *= 1.0 - 0.5 * smoothstep(0.5, 0.0, abs(u.x - 0.75)) * step(abs(u.y), 0.7);
                slate = mix(slate, vec3(0.31, 0.325, 0.32) * (u.x < -0.36 ? 1.35 : u.x > 0.36 ? 0.75 : 1.0), smoothstep(0.03, -0.03, house));
                slate = mix(slate, mix(vec3(0.035, 0.045, 0.050), vec3(0.34, 0.41, 0.44), smoothstep(0.1, 0.5, u.y + 0.3 * u.x + 0.4 * hash(i))), smoothstep(0.02, -0.02, hole));
                slate = mix(slate, vec3(0.30), smoothstep(0.02, 0.0, min(abs(u.x), abs(u.y + 0.1)) - 0.015) * step(hole, 0.0)); return slate;
            } float win = min(sdBox(q - vec2(0.0, 6.2), vec2(0.52, 1.35)), sdBox(q - vec2(0.0, 1.9), vec2(0.56, 1.35)));
            vec3 stone = vec3(0.40, 0.415, 0.41) * (0.86 + 0.22 * noise(q * vec2(0.9, 2.0) + i)) * (1.0 - 0.10 * smoothstep(0.06, 0.0, abs(fract(q.y * 2.2) - 0.5) - 0.44));
            stone *= 1.0 - 0.45 * smoothstep(0.02, 0.10, q.y - 8.75) + 0.35 * smoothstep(0.05, 0.0, abs(q.y - 9.02) - 0.06);
            stone *= 1.0 - 0.30 * smoothstep(0.05, 0.0, abs(q.y - 4.25) - 0.05); stone += 0.10 * smoothstep(0.03, -0.03, abs(win - 0.11) - 0.06);
            vec3 pane = mix(vec3(0.045, 0.060, 0.062), vec3(0.50, 0.58, 0.60), smoothstep(-0.1, 0.4, noise(floor(vec2(q.x / 0.35, q.y / 0.55) + i * 7.0) * 0.7 + 0.3 * noise(q))));
            float bars = min(abs(fract(q.x / 0.347 + 0.5) - 0.5) * 0.347, abs(fract(q.y / 0.54) - 0.5) * 0.54);
            pane = mix(vec3(0.42, 0.44, 0.43), pane, smoothstep(0.012, 0.035, bars)); return mix(stone, pane, smoothstep(0.03, -0.03, win));
        }
        vec3 far(Ray r, float t) {
            vec3 d = r.direction; vec4 acc = vec4(0.0); vec3 hz = vec3(0.46, 0.56, 0.50); vec2 b = disc(20);
            Ray q = Ray(r.origin + vec3(b.x, 0.0, b.y) * 0.008, d); boughs(q, t, 7.6, 1.45, 1.0, 0.74, 0.00, hz, 0.001, acc);
            boughs(q, t, 8.6, 1.40, 2.0, 0.76, 0.01, hz, 0.001, acc); q.origin = r.origin + vec3(b.x, 0.0, b.y) * 0.022;
            boughs(q, t, 10.0, 1.35, 3.0, 0.78, 0.03, hz, 0.003, acc); boughs(q, t, 11.8, 1.30, 4.0, 0.80, 0.06, hz, 0.005, acc);
            boughs(q, t, 14.0, 1.30, 5.0, 0.82, 0.11, hz, 0.007, acc); if (acc.a > 0.985) return acc.rgb; vec3 c = heaven(d);
            float k = (36.0 - r.origin.y) / d.y; vec3 p = r.origin + d * k;
            // The siren stands on the roof of the hall: the only yellow of the street.
            vec3 s = p - vec3(-8.1, 36.0, 12.0); vec2 m = s.xz - vec2(0.0, 0.75); float side = clamp(0.5 - m.x * 1.1, 0.0, 1.0), edge_ = k * fine * 0.8;
            float bell = max(abs(m.x) - 0.30 - 0.40 * pow(clamp(1.0 - m.y / 0.42, 0.0, 1.0), 1.7), abs(m.y - 0.21) - 0.21), drum = sdBox(m - vec2(0.0, 0.62), vec2(0.28, 0.22)), cap = max(length(vec2(m.x, (m.y - 0.82) * 1.8)) - 0.44, 0.82 - m.y);
            float y = min(min(bell, drum), min(cap, sdBox(m - vec2(0.0, 0.0), vec2(0.71, 0.035))));
            vec3 yel = vec3(0.80, 0.455, 0.008) * mix(0.28, 0.95, side) * (m.y < 0.0 ? 0.6 : 1.0);
            yel = mix(yel, vec3(0.03), smoothstep(edge_, -edge_, max(abs(mod(m.x + 0.08, 0.16) - 0.08) - 0.035, abs(m.y - 0.62) - 0.15)));
            c = mix(c, vec3(0.06), smoothstep(edge_, -edge_, min(sdBox(m - vec2(0.0, -0.40), vec2(0.05, 0.42)), sdSegment(m, vec2(0.0, -0.25), vec2(0.35, -0.80)) - 0.02)));
            c = mix(c, yel, smoothstep(edge_, -edge_, y));
            if (p.x < -3.4 && p.z < 11.4 - 0.9 * smoothstep(-4.8, -3.4, p.x)) c = mix(hall(p), vec3(0.60, 0.67, 0.67), 0.16);
            k = (27.0 - r.origin.y) / d.y; p = r.origin + d * k;
            float crown = 5.2 + 1.7 * noise(vec2(p.x * 0.16 + 5.0, 1.0)) + 1.3 * noise(vec2(p.x * 0.55, 2.0)) + 0.9 * fbm(p.xz * 1.1, 4);
            float seen = smoothstep(-0.10, 0.10, crown - p.z + 0.35 * noise(p.xz * 5.0)) * smoothstep(-7.0, -5.5, p.x + 1.5 * noise(p.xz * 0.4));
            float tuft = fbm(p.xz * vec2(0.9, 1.2), 4) + 0.5 * noise(p.xz * 6.0);
            vec3 green = mix(vec3(0.018, 0.042, 0.022), vec3(0.125, 0.235, 0.045), smoothstep(-0.25, 0.45, tuft + 0.16 * (p.z - crown + 1.4)));
            c = mix(c, mix(green, vec3(0.60, 0.70, 0.66), 0.22), seen);
            // The pole, and the wire from it to the hall. Today there are two.
            vec3 o = r.origin; float kp = (17.0 - o.y) / d.y; vec3 w = o + d * kp; float pw = kp * fine;
            float pole = max(abs(w.x - 4.6) - 0.13, w.z - 7.6); pole = min(pole, sdBox(w.xz - vec2(4.6, 7.0), vec2(0.75, 0.06)));
            c = mix(c, vec3(0.045, 0.040, 0.036), smoothstep(pw, -pw, pole));
            for (int i = 0; i < (then > 0.5 ? 1 : 2); i++) {
                float f = float(i);
                // Along the wire: from the pole to the wall of the hall.
                vec3 A = vec3(4.1 + 0.9 * f, 17.0, 7.1 + 0.02 * f), B = vec3(-12.0 + 1.2 * f, 35.0, 9.4 + 0.2 * f);
                vec2 ab = B.xy - A.xy; float u = (d.x * (o.y - A.y) - d.y * (o.x - A.x)) / (d.x * ab.y - d.y * ab.x);
                float ky = (A.y + ab.y * u - o.y) / d.y, z = mix(A.z, B.z, u) - 1.5 * u * (1.0 - u) * 4.0 * 0.4, wz = (o.z + d.z * ky) - z;
                if (u > 0.0 && u < 1.0) c = mix(c, vec3(0.035), smoothstep(ky * fine, -ky * fine, abs(wz) - 0.022));
            } return acc.rgb + c * (1.0 - acc.a);
        }
        vec4 sprays(Ray r, float t) {
            vec4 acc = vec4(0.0); vec2 b = disc(24); vec3 hz = vec3(0.6, 0.7, 0.64);
            boughs(Ray(r.origin + vec3(b.x, 0.0, b.y) * 0.009, r.direction), t, 2.9, 1.15, 21.0, 0.90, 0.0, hz, 0.004, acc);
            boughs(Ray(r.origin + vec3(b.x, 0.0, b.y) * 0.004, r.direction), t, 3.5, 1.20, 22.0, 0.86, 0.0, hz, 0.001, acc);
            boughs(r, t, 4.1, 1.20, 23.0, 0.82, 0.0, hz, 0.001, acc); return acc;
        }
        // Light of the place, without a ray: a soft mirror of it.
        vec3 softEnv(vec3 d) {
            float up = max(d.z, 0.0); vec3 c = mix(vec3(0.060, 0.085, 0.070), vec3(0.30, 0.37, 0.34), smoothstep(0.02, 0.30, up));
            c = mix(c, mix(vec3(0.09, 0.17, 0.05), vec3(0.90, 0.95, 0.95), smoothstep(-0.15, 0.35, noise(d.xy * 2.6 / (up + 0.3) + 2.0))), smoothstep(0.18, 0.42, up));
            float s = max(dot(d, toSun), 0.0); return c + vec3(1.0, 0.94, 0.8) * 1.2 * pow(s, 10.0);
        }
        float dapple(vec2 p) { return smoothstep(-0.05, 0.22, noise(p * 1.9 + vec2(0.10 * sin(time * 0.7), 3.0)) + 0.5 * noise(p * 4.7 + 2.0)); }
        vec3 thing(Hit hit, Ray r) {
            vec3 p = hit.p, v = -r.direction, b = toBooth(p); Surface s = surface(vec3(0.3), 0.5); float back = 0.0, sunOn = 1.0;
            if (hit.id < 1.5) s = surface(vec3(0.52, 0.55, 0.57) * (0.9 + 0.12 * noise(b * vec3(9.0, 9.0, 2.0))), 0.34, 0.85);
            else if (hit.id < 2.5) s = surface(vec3(0.050, 0.085, 0.085) * (0.9 + 0.2 * noise(b * 4.0)), 0.30);
            else if (hit.id < 3.5) {
                vec3 a = abs(b); vec2 q = a.x > a.y ? vec2(b.y * sign(b.x), b.z) : vec2(-b.x * sign(b.y), b.z);
                float w = smoothstep(0.003, -0.003, tel(q - vec2(0.0, 2.135)));
                s = surface(mix(vec3(0.80, 0.82, 0.80), vec3(0.035, 0.055, 0.065), w), 0.35); s.glow = (1.0 - w) * vec3(0.16, 0.17, 0.165);
            }
            else if (hit.id < 4.5) s = surface(vec3(0.012), 0.22);
            else if (hit.id < 5.5) s = surface((then > 0.5 ? vec3(0.150, 0.160, 0.172) : vec3(0.30, 0.325, 0.345)) * (0.85 + 0.3 * noise(p * 90.0)), 0.85);
            else if (hit.id < 6.2) s = surface(vec3(0.045, 0.048, 0.055), 0.8);
            else if (hit.id < 6.55) s = surface(vec3(0.36, 0.365, 0.35) * (0.9 + 0.2 * noise(p * 120.0)), 0.9);
            else if (hit.id < 6.8) s = surface(vec3(0.020, 0.017, 0.015), 0.5); else if (hit.id < 7.5) s = surface(vec3(0.60, 0.40, 0.31), 0.6);
            else if (hit.id < 8.5) {
                float mud = smoothstep(0.10, 0.0, p.z - 0.02 + 0.03 * noise(p * 30.0)) * 0.7;
                s = surface(mix(vec3(0.020, 0.105, 0.040), vec3(0.06, 0.055, 0.045), mud), 0.16 + 0.35 * mud); hit.n = bumped(hit.n, p, 60.0, 0.015);
            } else if (hit.id < 9.5) s = surface(vec3(0.085, 0.095, 0.085) * (0.6 + 0.4 * noise(p * 50.0)), 0.6);
            else if (hit.id < 10.5) s = surface(vec3(0.10, 0.12, 0.15) * (0.75 + 0.35 * sin(atan(p.y - 1.5, p.x - 0.5) * 60.0)), 0.95);
            else s = surface(vec3(0.085, 0.075, 0.062) * (0.7 + 0.8 * ridges(vec3(p.xy * 4.0, p.z * 0.9), 3)), 0.7);
            vec3 rd = reflect(r.direction, hit.n); float f = fresnel(max(dot(hit.n, v), 0.0), 0.04) * (1.0 - s.rough) ;
            vec3 f0 = mix(vec3(f), s.color + (1.0 - s.color) * f, s.metal); float shine = 1.0;
            vec3 amb = mix(vec3(0.10, 0.12, 0.11), vec3(0.62, 0.68, 0.68), 0.5 + 0.5 * hit.n.z) * mix(vec3(1.0), vec3(0.75, 1.0, 0.62), 0.5);
            if (hit.id > 3.6 && hit.id < 6.8) amb *= 0.80;
            return shade(s, hit, r, toSun, SUN) * dapple(p.xy + p.z) + s.color * (1.0 - s.metal) * amb * 0.75 + f0 * softEnv(rd) + s.glow;
        }
        // The glass of the booth, from outside and from inside, with rain on it.
        vec3 glass(Ray r, float t, vec3 c) {
            vec3 o = toBooth(r.origin), d = r.direction; d.xy = turn(d.xy, 0.30);
            vec3 m = 1.0 / d, n = m * (o - vec3(0.0, 0.0, 1.32)), k = abs(m) * vec3(0.44, 0.44, 0.68), a = -n - k, z = -n + k;
            float ta = max(max(a.x, a.y), a.z), tz = min(min(z.x, z.y), z.z); if (ta > tz || tz < 0.0 || then < 0.5) return c;
            for (int i = 1; i >= 0; i--) {
                float q = i == 0 ? ta : tz; if (q < 0.0 || q > t) continue; vec3 p = o + d * q; bool x = abs(p.x) > abs(p.y);
                if (p.z > 1.99) continue; vec3 nn = x ? vec3(sign(p.x), 0.0, 0.0) : vec3(0.0, sign(p.y), 0.0); vec2 u = x ? p.yz : p.xz;
                float f = fresnel(abs(dot(nn, d)), 0.08); vec3 rd = reflect(d, nn); rd.xy = turn(rd.xy, -0.30);
                c = c * 0.94 + f * softEnv(rd) * 1.1 + 0.030 * smoothstep(0.10, 0.0, abs(u.x * 0.7 + u.y - 1.35 - 0.2 * float(i)));
            } return c;
        }
        // What a ray sees that leaves the ground: things, glass, leaves, sky.
        vec3 look(Ray r) {
            vec4 near_ = sprays(r, 5.2); if (near_.a > 0.985) return near_.rgb; Hit hit = meet(r, 12.0, 80); float t = hit.found ? hit.t : 1e4;
            vec3 c = hit.found ? thing(hit, r) : far(r, t);
            if (hit.found && hit.id > 10.9) { vec4 acc = vec4(0.0); boughs(r, t, 7.6, 1.45, 1.0, 0.72, 0.01, vec3(0.6, 0.7, 0.64), 0.002, acc); c = acc.rgb + c * (1.0 - acc.a); }
            c = glass(r, t, c); return near_.rgb + c * (1.0 - near_.a);
        }
        // What the rain took off the trees: leaves and petals that lie here.
        vec4 fallen(vec2 p, vec3 n, vec3 v, float sun, float wide) {
            vec4 best = vec4(0.0);
            for (int i = 2; i < 5; i++) {
                vec4 f = i == 2 ? vec4(0.74, 2.15, 4.0, 0.12) : i == 3 ? vec4(-1.02, 3.05, 5.2, 0.12) : vec4(0.30, 3.35, 1.1, 0.12);
                vec2 q = turn(p - f.xy, f.z) / f.w; if (dot(q, q) > 1.4) continue; q.y += 0.12 * q.x * q.x;
                float d = leafD(q), a = smoothstep(wide / f.w, -wide / f.w, d);
                if (a < 0.01) { best.a = max(best.a, 0.0); continue; }
                vec3 k = leaflet(q); float half_ = k.y > 0.0 ? 1.0 : -1.0, own = hash(k.z * 3.0 + f.x);
                vec3 m = normalize(vec3(turn(vec2(half_ * 0.30 + 0.5 * (own - 0.5), 0.25 * (own - 0.5)), -k.z - f.z), 1.0));
                float rib = smoothstep(0.022, 0.006, abs(k.y)), vein = smoothstep(0.16, 0.02, abs(fract((k.x - abs(k.y) * 0.85) * 11.0) - 0.5));
                vec3 base = mix(vec3(0.030, 0.105, 0.020), vec3(0.075, 0.19, 0.035), own) * (1.0 + 0.7 * rib - 0.18 * vein); Hit h = Hit(true, 1.0, vec3(p, 0.0), m, 0.0);
                vec3 c = shade(surface(base, 0.30), m, v, toSun, SUN) * sun + base * 0.55 + fresnel(max(dot(m, v), 0.0), 0.035) * softEnv(reflect(-v, m));
                best = vec4(c, a);
            } return best;
        }
        vec3 grade(vec3 c) { float l = luma(c); return c * l / (l + 0.016) * 1.06; }
        // Drops in the air.
        vec4 drops(Ray r, float t) {
            vec4 best = vec4(0.0); float near_ = t; if (sprayCount < 2 || nearRay(r, vec3(0.1, 1.55, 0.2)).x > 0.85) return best;
            for (int i = 0; i < sprayCount; i++) {
                vec4 q = spray[i]; vec3 o = r.origin - q.xyz; float b = dot(o, r.direction), c = dot(o, o) - q.w * q.w, e = b * b - c;
                if (e < 0.0) continue; float k = -b - sqrt(e); if (k < 0.0 || k > near_) continue; near_ = k;
                vec3 n = normalize(o + r.direction * k), m = refract(r.direction, n, 0.752), w = normalize(m - n * 0.5);
                float f = fresnel(max(dot(n, -r.direction), 0.0), 0.03);
                best = vec4(softEnv(w) * 0.85 * (1.0 - f) + softEnv(reflect(r.direction, n)) * f + SUN * 14.0 * pow(max(dot(reflect(r.direction, n), toSun), 0.0), 200.0) + SUN * 0.8 * pow(max(dot(w, toSun), 0.0), 12.0), 1.0);
            } return best;
        }
        vec3 scene(Ray ray) {
            fine = footprint(1.0);
            // The road: a short walk down its stones.
            vec3 c = vec3(0.0); float top = 0.0175, t = (top - ray.origin.z) / ray.direction.z; vec3 p = ray.origin + ray.direction * t; float s = 0.0;
            for (int i = 0; i < 14; i++) {
                vec2 gw = groundWater(p.xy); s = max(gw.x, gw.y); float gap = p.z - s; if (gap < 0.00012) break;
                t += gap * 0.65 / -ray.direction.z; p = ray.origin + ray.direction * t;
            } Hit hit = meet(ray, t, 80); vec4 fly = drops(ray, hit.found ? min(hit.t, t) : t); if (fly.a > 0.5) return fly.rgb;
            if (hit.found && hit.t < t) { float open = occlusion(hit.p, hit.n, 0.06); return thing(hit, ray) * mix(0.35, 1.0, open); }
            vec2 gw = groundWater(p.xy); float g = gw.x, w = gw.y, deep = w - g, e = max(0.0007, 0.8 * t * fine); vec3 v = -ray.direction;
            vec3 n = normalize(vec3(groundAt(p.xy - vec2(e, 0.0)) - groundAt(p.xy + vec2(e, 0.0)), groundAt(p.xy - vec2(0.0, e)) - groundAt(p.xy + vec2(0.0, e)), 2.0 * e));
            float soft = smoothstep(0.0, 0.004, t * fine); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), 0.75 * soft)); vec2 a = asph(p.xy / TILE);
            float sun = dapple(p.xy) * sunOn(vec3(p.xy, s + 0.004));
            // Stones in tar, wet.
            vec3 stone = mix(vec3(0.016, 0.017, 0.019), mix(vec3(0.055, 0.060, 0.066), vec3(0.22, 0.225, 0.22), a.y * a.y), smoothstep(0.15, 0.4, a.x));
            stone *= 0.85 + 0.3 * noise(p.xy * 2.0); float pit = smoothstep(0.0, 0.55, a.x);
            Surface m = surface(stone * 0.62, 0.22); Hit road = Hit(true, t, p, n, 0.0); vec3 sky = vec3(0.46, 0.52, 0.50);
            vec3 dry = shade(m, road, ray, toSun, SUN * 0.85) * sun + m.color * sky * mix(0.35, 1.0, pit);
            float fr = fresnel(max(dot(n, v), 0.0), 0.03); dry += fr * 0.75 * softEnv(reflect(ray.direction, n)) * mix(0.25, 1.0, pit);
            vec4 lies = fallen(p.xy, n, v, sun, max(0.0003, 0.7 * t * fine)); if (lies.a > 0.99) return lies.rgb; if (deep <= 0.0) return mix(dry, lies.rgb, lies.a);
            // Water: the bed under it, and the mirror on it. Where it meets a stone, it climbs.
            vec2 rp = ripple(p.xy); float edge = exp(-deep * 900.0); vec3 wn = normalize(vec3(-rp + 0.12 * edge * n.xy, 1.0));
            float big = smoothstep(0.003, 0.0, basin(p.xy)); float fw = mix(0.10, 1.0, pow(1.0 - max(dot(wn, v), 0.0), 2.6));
            vec3 bed = mix(dry * 0.4, vec3(0.020, 0.023, 0.022), 1.0 - exp(-deep * 160.0));
            vec3 rd = reflect(ray.direction, wn); rd.z = abs(rd.z) + 1e-3; vec3 mir = big > 0.5 ? look(Ray(vec3(p.xy, w + 0.001), rd)) : softEnv(rd);
            float thin_ = smoothstep(0.0012, -0.0035, basin(p.xy)); return mix(bed * (1.0 - fw) + mir * fw * mix(0.5, 1.3, thin_), lies.rgb, lies.a);
        }
        vec3 light(Ray ray) { return grade(scene(ray)); }`,
    })
}
