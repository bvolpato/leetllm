// The bench in the snow before the gate: two hands in gloves lay six court decisions, each gets a stamp, and their text turns to frost.
import { shader, type CameraPose, type Node } from 'vizmatic/stage'
import { FROST } from './frost'
import { HOURS } from './hours'
import { clamp, cue, go, lerp } from './times'

const FROM = cue('hook 6 two') - 0.62, TWO = cue('hook 6 two') - 0.35, SIX = cue('hook 6 six') - 0.02, MADE = cue('hook 6 that') + 0.15, END = cue('hook 7') + 0.12
export const BENCH_TIMES = { lay: [0, 1, 2, 3, 4, 5].map((k) => TWO - 0.12 + k * 0.23), stamp: [0, 1, 2, 3, 4, 5].map((i) => SIX + i * 0.155), frost: [0, 1, 2, 3, 4, 5].map((i) => MADE + i * 0.26) }
const X = (i: number): number => (i - 2.5) * 0.352, TURN = [-0.030, 0.022, -0.012, 0.034, -0.026, 0.014]
const WAY: readonly (readonly [number, number])[] = [[-1, 0.25], [-0.45, -1], [-0.2, 1], [0.25, -1], [0.5, 1], [1, -0.2]]
/** A page: where it is, how it is turned, and how far over the bench. Each one comes from its own side. */
const page = (i: number, t: number): [number, number, number, number] => { const a = BENCH_TIMES.lay[i]!, u = clamp((t - a) / 0.55), k = 1 - (1 - u) ** 3, far = 1 - k, [wx, wy] = WAY[i]!; return [X(i) + wx * 1.5 * far, wy * 1.1 * far, 0.005 + 0.0015 * i + 0.16 * far * far + (u <= 0 ? -1 : 0), TURN[i]! + (i % 2 ? 1 : -1) * 1.1 * far] }
/** A stamp: how high it is over its page. It falls, strikes and goes away. */
const stampAt = (i: number, t: number): number => { const a = BENCH_TIMES.stamp[i]!, u = t - a; return u < 0 ? 5.5 * u * u + 0.2 * -u : 0.02 + 4.2 * Math.max(0, u - 0.06) ** 2 + 0.25 * Math.max(0, u - 0.06) }
const GLSL = /* glsl */ `
float sq(float x) { return x * x; }
${FROST}
/** What is on a page: lines of words that nobody can read. */
float ink(vec2 q, float i, float wide) {
    vec2 u = vec2(q.x + 0.12, 0.185 - q.y); if (u.x < 0.0 || u.x > 0.24 || u.y < 0.0 || u.y > 0.36) return 0.0;
    float row_ = floor(u.y / 0.0125), v = fract(u.y / 0.0125); if (u.y < 0.062) { if (row_ < 1.0 || row_ > 3.0) return 0.0; float w = 0.045 + 0.05 * hash(vec2(row_, i)); return smoothstep(0.004, 0.0, abs(q.x) - w) * smoothstep(0.42, 0.28, abs(v - 0.5)) * 0.85; }
    float par = hash(vec2(floor(row_ / 5.0), i + 3.0)), last = mod(row_, 5.0) > 3.5 ? 0.35 + 0.5 * par : 1.0; if (mod(row_, 5.0) < 0.5 && u.x < 0.022) return 0.0; if (u.x > 0.24 * last) return 0.0;
    float w = 0.0, x = u.x * 78.0 + 13.0 * hash(vec2(row_, i)), c = floor(x), word_ = step(0.17, hash(vec2(floor(x / 1.0), row_ + i * 31.0)));
    float let_ = smoothstep(-0.16, 0.10, tile(vec3(u.x * 170.0, row_ * 3.7 + v * 0.6, i * 5.0)).w + 0.35 * tile(vec3(u.x * 420.0, row_ * 7.1 + v, i)).y); return word_ * smoothstep(0.40, 0.24, abs(v - 0.5)) * mix(0.75, let_, fine(1.6, 0.0016)) * 0.9;
}
vec3 light(Ray ray) {
    vec3 o = ray.origin, d = ray.direction; float tg = -o.z / d.z; vec3 p = o + d * tg; float wide = footprint(tg); vec3 c, n = vec3(0.0, 0.0, 1.0), K = normalize(keyAt - p);
    // Boards of the bench, with snow at their edges.
    float bd = floor((p.y + 0.02) / 0.145), bv = fract((p.y + 0.02) / 0.145); vec4 g1 = tile(vec3(p.x * 1.6 + bd * 3.7, p.y * 16.0, bd), wide * 16.0), g2 = tile(vec3(p.x * 6.0 + bd, p.y * 70.0, bd + 5.0), wide * 70.0); vec3 wood = vec3(0.175, 0.145, 0.118) * (1.0 + 1.1 * g1.x + 0.7 * g2.x) * (0.85 + 0.3 * hash(bd)); float gap = smoothstep(0.035, 0.015, min(bv, 1.0 - bv)); wood *= 1.0 - 0.85 * gap; n = normalize(n + vec3(0.0, g1.y * 0.25 + g2.y * 0.15, 0.0)); Surface s = surface(wood, 0.75); float frost_ = smoothstep(0.1, 0.5, g2.x + 0.5 * g1.w); s.color = mix(s.color, vec3(0.50, 0.56, 0.66), 0.40 * frost_);
    vec4 sn = tile(vec3(p.xy * 1.7, 3.0)), s2 = tile(vec3(p.xy * 9.0, 4.0), wide * 9.0); float snow = smoothstep(-0.03, 0.05, abs(p.y) - 0.50 + 0.14 * sn.x + 0.05 * s2.x); vec3 sN = normalize(vec3(sn.y * 0.25 + s2.y * 0.25, sn.w * 0.25 + s2.w * 0.25 - sign(p.y) * 0.8 * smoothstep(0.0, 0.4, snow) * smoothstep(1.0, 0.6, snow), 1.0)); s.color = mix(s.color, vec3(0.80, 0.86, 0.95), snow); s.rough = mix(s.rough, 0.9, snow); n = normalize(mix(n, sN, snow));
    Hit hit = Hit(true, tg, p, n, 0.0); float lift = 0.0; int which = -1; vec2 q;
    float shade_ = 1.0;
    for (int i = 0; i < 6; i++) { vec4 a = pages[i]; if (a.z < 0.0) continue; vec2 e = turn(p.xy - a.xy + K.xy / K.z * a.z * 0.9, -a.w); float b = sdBox(e, vec2(0.150, 0.208)); shade_ *= 1.0 - 0.55 * smoothstep(0.012 + a.z * 0.5, -0.004 - a.z * 0.2, b) * (1.0 - 0.4 * smoothstep(0.02, 0.2, a.z)); }
    for (int i = 5; i >= 0; i--) { vec4 a = pages[i]; if (a.z < 0.0 || which >= 0) continue; float t = (a.z - o.z) / d.z; vec3 w = o + d * t; vec2 e = turn(w.xy - a.xy, -a.w); if (abs(e.x) < 0.150 && abs(e.y) < 0.208) { which = i; q = e; p = w; hit = Hit(true, t, w, vec3(0.0, 0.0, 1.0), 1.0); } }
    if (which >= 0) {
        float fi = float(which), aa = max(wide * 0.8, 0.0003); vec4 f = tile(vec3(q * 22.0, fi), wide * 22.0), f2 = tile(vec3(q * 2.0, fi + 3.0)); hit.n = normalize(vec3(f2.y * 0.06 + f.y * 0.05, f2.w * 0.06 + f.w * 0.05, 1.0)); vec3 col = vec3(0.83, 0.81, 0.75) * (1.0 + 0.05 * f.x); float ik = ink(q, fi, wide);
        float grow = frosts[which], way_ = grow * 1.9 - length(q - vec2(-0.13 + 0.26 * hash(fi), 0.18)) * 3.0 + 0.12 * f2.x, front = way_, fe = grow > 0.0 ? ferns(q + fi * 0.7, 0.085, clamp(way_ * 1.3 + 0.25, 0.0, 1.0)) : 0.0, ice = max(smoothstep(0.05, 0.40, front), fe * step(0.001, grow)), edge = smoothstep(0.0, 0.10, front) * smoothstep(0.34, 0.10, front);
        // A stamp of red ink: a ring with a bar.
        float st = stamps[which], sr = 0.0; { vec2 m = turn(q - vec2(0.045, -0.115), 0.22 - 0.1 * fi * 0.3); sr = min(abs(length(m) - 0.044) - 0.0042, max(abs(m.y) - 0.0085, abs(m.x) - 0.034)); sr = min(sr, abs(length(m) - 0.0345) - 0.0014); } float red = smoothstep(aa, -aa, sr) * step(0.01, st) * (0.72 + 0.6 * f.x) * smoothstep(-0.55, 0.1, tile(vec3(q * 60.0, fi + 9.0)).x + 0.4);
        col = mix(col, vec3(0.055, 0.055, 0.065), ik * (1.0 - ice)); col = mix(col, vec3(0.55, 0.02, 0.025), red * 0.88);
        // Where the ink was, the frost is thick: a page that was full, and then nothing.
        vec3 white = vec3(0.72, 0.84, 0.97) * (0.62 + 0.50 * fe); col = mix(col, mix(white, vec3(0.94, 0.98, 1.0), ik * 0.6), ice * 0.92 * (1.0 - red * 0.55)); hit.n = normalize(hit.n + vec3(tile(vec3(q * 60.0, 4.0)).yw, 0.0).xyz * vec3(0.45 * ice)); s = Surface(col, mix(0.8, 0.35, ice), 0.0, vec3(0.55, 0.80, 1.1) * edge * 0.55); shade_ = 1.0;
        for (int i = which + 1; i < 6; i++) { vec4 a = pages[i]; if (a.z < 0.02) continue; vec2 e = turn(p.xy - a.xy + K.xy / K.z * a.z, -a.w); shade_ *= 1.0 - 0.4 * smoothstep(0.05, -0.02, sdBox(e, vec2(0.15, 0.208))); }
    }
    // The stamps: a disk of rubber and brass, and a knob of wood.
    for (int i = 0; i < 6; i++) { float z = stampZ[i]; if (z > 1.5) continue; vec3 b = vec3(pages[i].xy + turn(vec2(0.045, -0.115), pages[i].w), z + 0.012); Hit a = nearer(hitTube(ray, b, b + vec3(0.0, 0.0, 0.035), 0.058), nearer(hitRound(ray, b + vec3(0.0, 0.0, 0.03), b + vec3(0.0, 0.0, 0.12), 0.030, 0.020), hitBall(ray, b + vec3(0.0, 0.0, 0.155), 0.040))); if (a.found && a.t < hit.t) { bool brass = a.p.z < b.z + 0.034; hit = a; which = 9; if (brass) s = Surface(vec3(0.62, 0.40, 0.14), 0.30, 1.0, vec3(0.0)); else s = Surface(vec3(0.20, 0.075, 0.03) * (1.0 + 0.8 * tile(a.p * vec3(30.0, 30.0, 6.0)).x), 0.30, 0.0, vec3(0.0)); } }
    float vis = 1.0; vec3 to = keyAt - hit.p; float l = length(to); Ray r2 = Ray(hit.p - d * hit.t, d);
    for (int i = 0; i < 6; i++) { float z = stampZ[i]; if (z > 1.0 || which == 9) continue; vec2 e = hit.p.xy - pages[i].xy - turn(vec2(0.045, -0.115), pages[i].w) + K.xy / K.z * (z + 0.06); vis *= 1.0 - 0.75 * smoothstep(0.075 + z * 0.25, 0.04 - z * 0.04, length(e)); }
    c = shade(s, hit, r2, to / l, keyColor * 2.1 / (0.55 + l * l)) * vis * shade_ + s.color * (amb * 1.45 * (0.75 + 0.25 * hit.n.z)) * mix(shade_, 1.0, 0.45) * (which == 9 ? 0.8 : mix(0.75, 1.0, vis)) + shade(s, hit, r2, normalize(vec3(-0.5, 0.65, 0.55)), amb * 0.9) * shade_ * 0.6 + s.glow;
    if (snow > 0.5 && which < 0) c += (amb * 0.8 + keyColor * 0.3) * step(0.994, hash(floor(p.xy * 340.0)));
    for (int i = 0; i < 6; i++) if (stamps[i] > 0.01 && stamps[i] < 0.99 && which == i) c += vec3(1.0, 0.3, 0.2) * 0.25 * (1.0 - stamps[i]) * exp(-length(q - vec2(0.045, -0.115)) * 18.0);
    seen(hit, s); return c;
}`
export function bench(): Node {
    const eye = (t: number): CameraPose => { const down = go(t, FROM - 0.25, 1.3), push = go(t, END - 0.75, 0.95), z = lerp(lerp(3.4, 1.62, down), 0.30, push), x = lerp(0, X(3), push); return { eye: [x + 0.012 * Math.sin(t * 0.8), lerp(-0.16 - 0.05 * Math.sin(t * 0.5), 0.02, push), z - 0.03 * clamp((t - FROM) / 8)], target: [x, lerp(-0.005, 0.03, push), 0], lens: 1400, roll: 0.02 * Math.sin(t * 0.4), aperture: 0.004, focus: z } as CameraPose }
    return shader({
        name: 'bench', camera: eye as never, samples: { film: 16, least: 6, most: 36 }, mostLight: 9, exposure: 1.0, glare: 0.07, vignette: 0.26, grain: 0.03, shutter: 1 / 72,
        uniforms: {
            amb: [...HOURS.frost.amb], keyAt: [0.75, -0.75, 0.75], keyColor: [1.0, 0.70, 0.42], pages: (t: number) => Array.from({ length: 6 }, (_, i) => page(i, t)),
            stampZ: (t: number) => new Float32Array([0, 1, 2, 3, 4, 5].map((i) => stampAt(i, t))) as never,            stamps: (t: number) => new Float32Array(BENCH_TIMES.stamp.map((a) => clamp((t - a) / 0.25))) as never, frosts: (t: number) => new Float32Array(BENCH_TIMES.frost.map((a) => go(t, a, 1.15))) as never,
        } as never,
        glsl: GLSL,
    })
}
