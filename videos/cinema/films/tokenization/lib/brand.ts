// The hot slug of a whole word over the paper that it has burnt. Metal is mirrored, and the paper reads right.
import { letters, type Vec3 } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { rnd } from './bake'
import { type Cam, CASLON, picture, type Picture } from './shop'

type N = number | ((t: number) => number)
export const BODY = 0.64, LONG = 3.02, HIGH = 2.33, EM = 0.76
/** The GLSL of the slug: local coordinates (x along the word, y across the body, z from the face to the foot). */
export const SLUG = `
const float SB = ${BODY.toFixed(3)}, SL = ${LONG.toFixed(3)}, SH = ${HIGH.toFixed(3)}, REL = 0.17;
vec3 toSlug(vec3 p) { return pose * (p - poseAt); }
vec3 fromSlug(vec3 q) { return q * pose + poseAt; }
vec3 slugWay(vec3 n) { return n * pose; }
float faceAt(vec2 u) { return word(u - vec2(0.0, FACEY)); }
float slug(vec3 q) {
    vec3 c = q - vec3(0.0, 0.0, REL + 0.5 * (SH - REL));
    float d = sdRoundBox(c, vec3(SL, SB, 0.5 * (SH - REL)), 0.035);
    if (d > 0.4) return d - 0.2;
    // The ribs of the mould on both long sides, and what the knives of the machine trimmed.
    float ribs = sdRoundBox(vec3(repeat(q.x, 0.56), abs(q.y) - SB + 0.02, q.z - 1.34), vec3(0.155, 0.075, 0.70), 0.03);
    ribs = max(ribs, abs(q.x) - SL + 0.10);
    d = min(d, ribs);
    d = max(d, -sdRoundBox(vec3(q.x, abs(q.y) - SB - 0.02, q.z - 2.16), vec3(SL + 1.0, 0.055, 0.03), 0.01));
    // The foot: its number, or the groove of a piece that has none yet.
    if (q.z > SH - 0.2) d = footed > 0.5 ? max(d, -max((foot(q.xy * footWay) + (SH - q.z)) * 0.7071, (SH - q.z) - 0.055)) : max(d, -sdRoundBox(vec3(q.x, q.y, q.z - SH), vec3(SL + 1.0, 0.16, 0.10), 0.03));
    if (q.z < REL + 0.12 && abs(q.y) < SB && abs(q.x) < SL) d = min(d, smax((faceAt(q.xy) - 0.30 * q.z) * 0.92, -q.z, 0.02));
    return d;
}
// How hot a place of the slug is, from 0 to about 1.
float heatAt(vec3 q) {
    float w = faceAt(q.xy), face = smoothstep(0.42, 0.10, q.z), top_ = smoothstep(0.085, 0.02, q.z), onLetter = smoothstep(0.03, -0.012, w) * top_, wall_ = smoothstep(0.10, 0.02, w) * smoothstep(REL + 0.03, REL - 0.03, q.z) * (1.0 - top_);
    vec3 k = q * vec3(1.0, 1.0, 0.8);
    vec4 lo = V(k * 0.14 + vec3(0.3, time * 0.012, 0.0)), mi = V(k * 0.40), hi = V(k * 1.75);
    float slow = lo.r * 1.2;
    float T = 0.14 + 0.38 * exp(-q.z * 1.1) + 0.26 * slow - 0.12 * smoothstep(0.45, 1.0, abs(q.x) / SL);
    // Scale: dark skins with torn edges, which grow while the slug cools. The edge of a skin is bright, and it has cracks.
    float n = mi.r * 1.15 + 0.30 * hi.r + 0.06 * mi.a + 0.50 * (cool - 0.5) + 0.12 * q.z + 0.06;
    float skin = smoothstep(-0.05, 0.05, n), tear = smoothstep(0.07, 0.0, abs(n + 0.035)), crack = smoothstep(0.10, 0.02, hi.b) * smoothstep(-0.1, 0.3, mi.g);
    float under = T + 0.12 * tear;
    T = mix(under * 0.86, 0.22 * under + 0.30 * crack * face * under, skin);
    // The letters come out of the fire last.
    float lit_ = 0.90 + 0.22 * slow + 0.10 * mi.g + 0.06 * hi.g - 0.40 * smoothstep(0.10, 0.22, V(k * 0.85 + 0.5).r * 1.15 + 0.35 * (cool - 0.5));
    T = mix(T, 0.40 + 0.12 * slow, wall_ * 0.95);
    T = mix(T, lit_, onLetter * 0.96);
    T += 0.10 * smoothstep(0.05, 0.0, abs(w - 0.085)) * face * (1.0 - 0.6 * skin);
    vec2 e = vec2(SB - abs(q.y), SL - abs(q.x)); T += 0.34 * smoothstep(0.10, 0.0, min(e.x, e.y) + 0.03 * mi.a) * smoothstep(1.2, 0.0, q.z) * (0.5 + 0.8 * mi.g);
    return clamp(T * hot, 0.0, 1.25);
}
// Light of the face on a place: five parts of its length.
vec3 faceLight(vec3 p, vec3 n) {
    vec3 sum = vec3(0.0), l = slugWay(vec3(0.0, 0.0, -1.0));
    for (int i = 0; i < 5; i++) {
        vec3 d = fromSlug(vec3((float(i) - 2.0) * 1.15, 0.0, 0.0)) - p; float d2 = dot(d, d); d /= sqrt(d2);
        sum += max(dot(n, d) + 0.05, 0.0) * max(dot(l, -d) + 0.15, 0.0) / (0.25 + d2 + 0.12 * d2 * d2);
    }
    return sum * vec3(1.0, 0.27, 0.035) * 1.5 * hot * hot * hot;
}
Stuff slugStuff(Hit hit, vec3 q) {
    vec3 nq = pose * hit.n;
    float w = faceAt(q.xy);
    vec3 e3 = vec3(SL - abs(q.x), SB - abs(q.y), SH - q.z); float edge = smoothstep(0.07, 0.0, min(min(max(e3.x, e3.y), max(e3.y, e3.z)), max(e3.x, e3.z)) ) ;
    float worn = clamp(0.75 * edge * (0.5 + W(q * 5.0)) + 0.3 * smoothstep(0.02, -0.02, w) * step(q.z, 0.05), 0.0, 1.0) * (1.0 - 0.8 * hot);
    BRUSH = mix(1.0, 0.45, step(0.6, abs(nq.z)));
    Stuff m = lead(q, nq, hit.t, worn, 0.0, abs(nq.y) > 0.6 || abs(nq.z) > 0.6 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0), 1.0);
    float inked = inkOn * smoothstep(0.02, -0.01, w) * step(q.z, 0.06); m.color = mix(m.color, vec3(0.011, 0.0105, 0.010), inked * 0.95); m.metal *= 1.0 - 0.9 * inked; m.rough = mix(m.rough, 0.14, inked);
    float T = hot > 0.0 ? heatAt(q) : 0.0;
    // Scale is dark, and thick enough to have a relief.
    float dark = smoothstep(0.70, 0.30, T) * smoothstep(0.1, 0.5, hot);
    m.color = mix(m.color, mix(vec3(0.035, 0.031, 0.029), vec3(0.105, 0.085, 0.072), smoothstep(-0.3, 0.4, F(q * 3.1) * 1.2)), dark * 0.9); m.rough = mix(m.rough, 0.58, dark); m.metal = mix(m.metal, 0.55, dark);
    m.n = bump(bump(m.n, q * 7.0, 0.16 * dark), q * 23.0, 0.16 * dark * fineAt(hit.t, 0.08));
    if (footed > 0.5 && q.z > SH - 0.1) { float f = smoothstep(0.012, -0.012, foot(q.xy * footWay)); m.color = mix(m.color, vec3(0.012, 0.0115, 0.011), f * 0.9); m.metal *= 1.0 - 0.7 * f; m.rough = mix(m.rough, 0.6, f); }
    m.n = slugWay(m.n);
    m.glow = glowOf(T) * (0.8 + 0.2 * W(q * 13.0));
    return m;
}
`
/** The paper, how deep the word is in it, and how burnt it is. */
export const BURNT = `
float curl(vec2 p) { float a = max(0.0, -dot(p - vec2(-5.6, -2.6), normalize(vec2(0.75, 0.66)))), b = max(0.0, p.x - 8.2); return 0.085 * a * a + 0.02 * b * b + 0.012 * sin(p.x * 0.9 + 0.4) * sin(p.y * 0.8) + 0.10; }
float paperZ(vec2 p) { float z = curl(p); if (abs(p.y) < 0.9 && abs(p.x) < 3.4) { float w = word(p - vec2(0.0, FACEY)); z -= 0.022 * smoothstep(0.06, -0.03, w) + 0.012 * smoothstep(0.10, 0.0, sdRoundBox(p, vec2(SL, SB), 0.03)); } return z; }
float sheetOf(vec3 p) {
    if (p.z > 2.6) return p.z - 1.9;
    float far = sdRoundBox(p.xy - vec2(1.4, 0.15), vec2(9.4, 4.5), 0.02), z = p.z - paperZ(p.xy);
    if (max(far, z) > 0.3) return max(far, z * 0.8) * 0.9;
    far += 0.06 * W(vec3(p.xy * 2.3, 0.0));
    return max(z * 0.72, max(far, -z - 0.05));
}
`
export const BURN = `
// x: how much is char, y: how brown the paper is around it, z: where the edge still glows.
vec3 burnAt(vec2 p) {
    float w = word(p - vec2(0.0, FACEY)), n1 = F(vec3(p * 7.0, 0.0)) * 1.2, n2 = W2(vec3(p * 31.0, 0.0));
    float d = w + 0.020 * n1 + 0.008 * n2;
    float char_ = smoothstep(0.009, -0.007, d - 0.004), brown = exp(-max(d, 0.0) * 11.0) + 0.26 * exp(-max(d, 0.0) * 3.2) * (1.0 + 1.2 * n1);
    float box = sdRoundBox(p, vec2(SL, SB), 0.03) + 0.04 * n1;
    brown += 0.16 * smoothstep(0.09, 0.0, abs(box)) * smoothstep(-0.25, 0.35, F(vec3(p * 1.3, 5.0)) * 1.2) + 0.05 * smoothstep(0.1, -0.1, box);
    float ember = smoothstep(0.020, 0.004, abs(d - 0.006)) * smoothstep(0.12, 0.40, F(vec3(p * 2.6, time * 0.5)) * 1.2 + 0.25 * n2);
    return vec3(char_, clamp(brown, 0.0, 1.0), ember);
}
Stuff paperStuff(Hit hit, vec2 p, float hotness) {
    Stuff m = paper(vec3(p, 0.0), hit.n, hit.t);
    if (abs(p.y) < 1.6 && abs(p.x) < 4.4) {
        vec3 b = burnAt(p);
        // Cream, tan, brown, black.
        vec3 tan_ = vec3(0.50, 0.34, 0.20), brown = vec3(0.070, 0.032, 0.014);
        m.color = mix(m.color, m.color * tan_, smoothstep(0.02, 0.40, b.y)); m.color = mix(m.color, brown, smoothstep(0.30, 0.90, b.y));
        vec4 cr = V(vec3(p, 0.4)); float ash = smoothstep(0.10, 0.02, cr.b) * 0.5 + 0.35 * smoothstep(0.15, 0.5, V(vec3(p * 1.25, 3.0)).r * 1.2);
        m.color = mix(m.color, mix(vec3(0.0062, 0.0052, 0.0046), vec3(0.052, 0.046, 0.042), ash * smoothstep(0.0, -0.05, word(p - vec2(0.0, FACEY)))), b.x);
        m.rough = mix(m.rough, 0.97, b.x); m.n = bump(normalize(mix(m.n, vec3(0.0, 0.0, 1.0), 0.7 * b.x)), hit.p * 15.0, 0.4 * b.x);
        m.glow = vec3(1.0, 0.20, 0.020) * 1.1 * b.z * hotness;
    }
    return m;
}
`
export type Pose = { at: Vec3; m: number[] }
type M = [number, number, number, number, number, number, number, number, number]
/** A pose from the way that the axes of the slug go in the world, and where the middle of the slug is. The face of the slug is at z = 0, and its foot is at HIGH. */
export function pose(x: Vec3, y: Vec3, middle: Vec3, z: Vec3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]): Pose {
    const h = HIGH / 2
    return { at: [middle[0] - z[0] * h, middle[1] - z[1] * h, middle[2] - z[2] * h], m: [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]] as M }
}
/** The slug opens like a lid from its print: the edge that is far from the eye stays near the paper. */
export function lid(open: number, lift: number): Pose {
    const c = Math.cos(open), s = Math.sin(open)
    // q = R (p - hinge) + (0, BODY, 0), with the hinge over the far edge.
    return { at: [0, BODY - BODY * c, lift + BODY * s], m: [1, 0, 0, 0, c, s, 0, -s, c] }
}
/** The slug in tongs that come from the left, its face to the eye and its letters upright, so that it reads from right to left. Then it is turned around its length. */
export function held(angle: number, middle: Vec3, yaw = 0): Pose {
    const c = Math.cos(angle), s = Math.sin(angle), k = Math.cos(yaw), l = Math.sin(yaw), spun = (v: Vec3): Vec3 => [v[0] * k - v[1] * l, v[0] * l + v[1] * k, v[2]]
    return pose(spun([-1, 0, 0]), spun([0, -s, c]), middle)
}
/** The slug stands on its foot, its face up, as a compositor sees it: upside down, from left to right. */
export const standing = (middle: Vec3, yaw = 0): Pose => pose([Math.cos(yaw), Math.sin(yaw), 0], [Math.sin(yaw), -Math.cos(yaw), 0], middle)
export interface Brand extends Omit<Picture, 'glsl' | 'camera'> {
    camera: Cam
    word?: string
    pose: (t: number) => Pose
    /** how hot it is, and how far its scale has grown */
    hot: N; cool?: N; smoke?: N; ember?: N
    /** the number under it */
    foot?: string
    /** the number reads when the foot is up and the face is down */
    footUp?: boolean
    flakes?: { from: number; pose: (t: number) => Pose }
    tongs?: boolean; map?: string
    /** the sheet with the burn (the first of the film), an inked print, or none */
    sheet?: 'burnt' | 'printed' | 'none'
    ink?: N
}
/** Scale that falls off the face. */
const flakes = (f: { from: number; pose: (t: number) => Pose }) => (t: number): [number, number, number, number][] => Array.from({ length: 5 }, (_, i) => {
    const h = (k: number) => rnd(i, k, 77)
    const life = 1.0 + 0.7 * h(1), age = (((t - f.from + h(2) * 5) / life) % 1 + 1) % 1 * life, { at, m } = f.pose(t - age)
    const q = [(h(4) * 2 - 1) * 2.6, -BODY + 1.0 * h(3), 0.12] as const, w = [0, 1, 2].map((k) => m[k * 3]! * q[0] + m[k * 3 + 1]! * q[1] + m[k * 3 + 2]! * q[2] + at[k]!)
    const z = w[2]! - 2.2 * age * age
    return [w[0]! + 0.2 * (h(5) - 0.5) * age, w[1]! - 0.12 - 0.35 * age, Math.max(z, 0.13), z > 0.13 ? age * 7 * (h(6) - 0.3) : 0.15]
})
export function brand(name: string, o: Brand) {
    const mats = (t: number) => o.pose(t).m, at = (t: number) => o.pose(t).at, sheet = o.sheet ?? 'burnt'
    return picture(name, {
        ...o,
        reach: 0.7, samples: o.samples ?? 16,
        uniforms: { pose: mats, poseAt: at, hot: o.hot, cool: o.cool ?? 0.4, smoke: o.smoke ?? 1, ember: o.ember ?? 1, footed: o.foot ? 1 : 0, footWay: o.footUp ? 1 : -1, inkOn: o.ink ?? 0, ...(o.flakes ? { flake: flakes(o.flakes) } : { flake: [[0, 0, -50, 0]] }), ...o.uniforms },
        textures: { word: letters(o.word ?? 'strawberry', { font: CASLON, weight: 700, size: EM, tracking: 0.012 }), foot: letters(o.foot ?? '0', { font: FONT.code, weight: 700, size: 0.62, tracking: 0.16 }), ...o.textures },
        glsl: `
        const float FACEY = 0.02;
        ${SLUG}${BURNT}${BURN}
        float tongs(vec3 q) {
            vec3 a = q - vec3(SL + 0.55, 0.0, 1.45); float s = a.y < 0.0 ? -1.0 : 1.0; a.y = abs(a.y);
            float jaw = sdRoundBox(a - vec3(0.15, SB + 0.15 + 0.05 * a.x, 0.0), vec3(1.15, 0.11, 0.30), 0.06);
            vec3 b = a - vec3(1.25, SB + 0.20, 0.0); float arm = sdCapsule(b, vec3(0.0), vec3(9.0, -0.75 * s * 0.3, 2.6), 0.20);
            return min(jaw, arm);
        }
        float flakes(vec3 p) {
            float best = 1e3;
            for (int i = 0; i < flakeCount; i++) {
                vec3 q = p - flake[i].xyz; float r = length(q); if (r > 0.3) { best = min(best, r - 0.2); continue; }
                q.xz = turn(q.xz, flake[i].w); q.xy = turn(q.xy, flake[i].w * 1.7);
                best = min(best, sdRoundBox(q, vec3(0.085 + 0.05 * sin(float(i) * 2.0), 0.065 + 0.03 * cos(float(i) * 3.0), 0.010), 0.008) + 0.028 * W(vec3(q.xy * 13.0, float(i))));
            }
            return best;
        }
        float sdCone2(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return length(p - a - d * h) - mix(ra, rb, h); }
        vec2 map(vec3 p) {
            vec3 q = toSlug(p);
            vec2 m = vec2(slug(q) * 0.85, 1.0);
            ${sheet === 'none' ? '' : 'm = near2(m, vec2(sheetOf(p), 2.0));'}
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, -8.0, -0.6), vec3(24.0, 14.6, 0.6), 0.05), 3.0));
            m = near2(m, vec2(min(sdRoundBox(p - vec3(0.0, 6.7, 0.35), vec3(24.0, 0.28, 1.1), 0.10), sdRoundBox(p - vec3(0.0, 6.5, 0.3), vec3(24.0, 0.5, 0.25), 0.08)), 6.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 2.0, -3.4), vec3(40.0, 7.2, 2.2), 0.4), 7.0));
            ${o.tongs === false ? '' : 'm = near2(m, vec2(tongs(q) * 0.9, 4.0));'}
            ${o.flakes ? 'if (flakeCount > 0) m = near2(m, vec2(flakes(p) * 0.7, 5.0));' : ''}
            ${o.map ?? ''}
            return m;
        }
        float block(vec3 p) { vec3 q = toSlug(p); return min(sdRoundBox(q - vec3(0.0, 0.0, REL + 0.5 * (SH - REL)), vec3(SL, SB, 0.5 * (SH - REL)), 0.035), ${o.tongs === false ? '1e3' : 'tongs(q)'}); }
        vec3 extra(vec3 p, vec3 n) { return faceLight(p, n) * 0.7; }
        vec3 plain(vec3 p, vec3 n, float id) {
            vec3 q = toSlug(p);
            if (id < 1.5) return (hot > 0.0 ? glowOf(heatAt(q)) : vec3(0.0)) + vec3(0.02 + 0.12 * (1.0 - hot)) * falling(p, slugWay(vec3(0.0, -1.0, 0.0)), 0.5, 0.5, 1.0);
            if (id < 2.5) { vec3 b = abs(p.y) < 1.2 && abs(p.x) < 3.6 ? ${sheet === 'printed' ? 'vec3(smoothstep(0.01, -0.01, word(p.xy - vec2(0.0, FACEY))), 0.0, 0.0)' : 'burnAt(p.xy)'} : vec3(0.0); return mix(vec3(0.78, 0.71, 0.58), vec3(0.01), max(b.x, 0.7 * b.y)) * (falling(p, vec3(0.0, 0.0, 1.0), 0.6, 0.5, 0.8) + faceLight(p, vec3(0.0, 0.0, 1.0))); }
            return vec3(0.05) * falling(p, vec3(0.0, 0.0, 1.0), 0.8, 0.8, 1.0);
        }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p;
            if (hit.id < 1.5) return slugStuff(hit, toSlug(p));
            if (hit.id < 2.5) ${sheet === 'printed' ? `{ Stuff m = paper(vec3(p.xy, 0.0), hit.n, hit.t); float w = word(p.xy - vec2(0.0, FACEY)), f = footprint(hit.t), k = smoothstep(f + 0.004, -f, w + 0.010 * F(vec3(p.xy * 14.0, 0.0))); k *= 1.0 - 0.4 * smoothstep(0.30, 0.52, W2(vec3(p.xy * 23.0, 0.0)) + 0.3 * W2(vec3(p.xy * 51.0, 0.3))) * smoothstep(0.0, -0.06, w); m.color = mix(m.color, vec3(0.011, 0.0105, 0.0105), k); m.rough = mix(m.rough, 0.3, k); return m; }` : 'return paperStuff(hit, p.xy, ember);'}
            if (hit.id < 3.5) return steel(p, hit.n, hit.t);
            if (hit.id > 9.5) { Stuff m = steel(p.yxz * vec3(1.0, 1.0, 1.0), hit.n, hit.t); m.color *= 1.6; m.rough = 0.22; return m; }
            if (hit.id > 8.5) return brass(p, hit.n, hit.t, 0.4);
            if (hit.id > 7.5) { Stuff m = oak(p.zxy * 2.2 + 3.0, hit.n, hit.t, 5.0); m.color *= vec3(0.75, 0.55, 0.42); m.rough = 0.28; return m; }
            if (hit.id > 6.5) return oak(p, hit.n, hit.t, 2.0);
            if (hit.id > 5.5) return brass(p, hit.n, hit.t, 0.2);
            if (hit.id < 4.5) { Stuff m = iron(p, hit.n, hit.t); vec3 q = toSlug(p); m.glow = glowOf(0.34 * hot * exp(-max(q.x - SL + 0.5, 0.0) * 1.7) * (0.7 + 0.6 * W(q * 3.0))); return m; }
            Stuff m = iron(p * 3.0, hit.n, hit.t); m.glow = glowOf(0.46 * hot * smoothstep(0.1, 0.6, p.z) * (0.6 + 0.9 * W(p * 21.0))); return m;
        }
        // Smoke from the burnt letters: thin sheets that fold while they rise.
        vec4 smokeOf(Ray ray, float far) {
            if (smoke <= 0.0) return vec4(0.0, 0.0, 0.0, 1.0);
            vec3 o = ray.origin, d = ray.direction;
            float t0 = max((-1.6 - o.y) / d.y, 0.0), t1 = min((3.4 - o.y) / d.y, far), dt = (t1 - t0) / 7.0, left = 1.0; vec3 sum = vec3(0.0);
            if (dt <= 0.0) return vec4(0.0, 0.0, 0.0, 1.0);
            for (int i = 0; i < 7; i++) {
                vec3 p = o + d * (t0 + (float(i) + random(7)) * dt); float z = p.z;
                if (z < 0.0 || z > 6.5 || abs(p.x) > 4.6) continue;
                vec3 w = p; vec4 wv = vol(vec3(p.x * 0.075, p.y * 0.10, z * 0.07 - time * 0.11)); w.x += 0.5 * wv.g * (0.3 + z * 0.5); w.y += 0.4 * wv.r * 1.6 * (0.3 + 0.5 * z) - 0.10 * z;
                float f = vol(vec3(w.x * 0.144, w.y * 0.2, z * 0.062 - time * 0.137) + 0.37).g, wisp = exp(-abs(f) * (19.0 - 1.8 * z)) * smoothstep(0.9 + 0.35 * z, 0.2, abs(w.y - 0.5)) * smoothstep(3.6, 2.6, abs(w.x)) * smoothstep(0.0, 0.2, z) * exp(-z * 0.33);
                wisp *= smoothstep(-0.35, 0.25, wv.a);
                float k = wisp * smoke * dt * 1.5;
                vec3 l = DAY * day * 0.085 * smoothstep(4.5, -3.5, p.x) + FIRE * fire * 0.012 * smoothstep(-2.0, 4.0, p.x) + faceLight(p, normalize(fromSlug(vec3(0.0)) - p + 1e-3)) * 0.22;
                sum += left * k * l; left *= exp(-k * 1.2);
            }
            return vec4(sum, left);
        }
        `,
        after: `{ vec4 sm = smokeOf(ray, hit.found ? hit.t : 60.0); c = c * sm.a + sm.rgb; } ${o.after ?? ''}`,
    })
}
export type { Vec3 }
