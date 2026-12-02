// The tidal flat: white morning fog, the sun behind it at the left, still water, 65,536 steel wires (256 rows of 256, a meter apart), 2,560 floats.
// Meters, z is up, the water is at 0. The eye looks to +y. Wire i stands in row i // 256, place i % 256.
import { numbers, registerFont, type Vec3 } from 'vizmatic/stage'
import forest from '../data/forest.json' with { type: 'json' }
import lisbon from '../data/lisbon.json' with { type: 'json' }
import water from '../data/water.json' with { type: 'json' }

const font = (f: string) => new URL(`../assets/fonts/${f}`, import.meta.url)
export const HAND = registerFont('pencil', font('NothingYouCouldDo.ttf')), KANA = registerFont('kana', font('KleeOne-sub.ttf')), CYRILLIC = registerFont('cyrillic', font('BadScript-sub.ttf')), HANZI = registerFont('hanzi', font('LongCang-sub.ttf'))
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const unit = (v: readonly number[]): Vec3 => { const l = Math.hypot(...v); return v.map((x) => x / l) as unknown as Vec3 }
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
/** 0 before a, 1 after b, smooth between. */
export const soft = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u) }
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export const SUN = unit([-0.78, 0.60, 0.26])
export type N = number | ((t: number) => number)
export type T<X> = X | ((t: number) => X)
export const val = <X,>(v: T<X>, t: number): X => (typeof v === 'function' ? (v as (t: number) => X)(t) : v)

/** Wire 28004 (row 109, place 100) is at 0, 7. */
export const ORIGIN: readonly [number, number] = [-100.5, 7 - 109.5]

// ── The data ────────────────────────────────────────────────────────────────
export type Word = keyof typeof water
/** The floats at a word: 40 in a row, 64 rows. A few numbers of a state are far larger than all others, so a height has an end. */
export const floatsAt = (word: Word) => Float32Array.from(water[word].floats, (v) => Math.max(-1, Math.min(1, v / 105)))
const PATTERN = { bridge: 'waves of 28004', tree: 'waves of 31404', bird: 'waves of 51937', rain: 'waves of 9907' } as const
/** What a wire that is played adds to the floats, for a strength of 1. */
export const pattern = (wire: keyof typeof PATTERN) => Float32Array.from(forest[PATTERN[wire]], (v) => Math.max(-1, Math.min(1, v * 34)))
export const STILL = new Float32Array(2560)
/** The Chinese sentence of the film is not the one of the first test: there the name is the first word, and the model has heard nothing yet. */
export const ZH = lisbon.chinese[0]!
export const zhRings = () => { const out = new Float32Array(256 * 256); for (const [i, v] of ZH.wires as [number, number][]) out[i] = Math.min(1, 0.45 + 0.55 * v / 700); return out }
export const zhFloats = () => Float32Array.from(ZH.floats, (v) => Math.max(-1, Math.min(1, v / 105)))
/** The wires that ring at a word, from 0 to 1. */
export function ringsAt(text: number, word: number): Float32Array {
    const out = new Float32Array(256 * 256)
    for (const [i, v] of forest.texts[text]!.words[word]!.wires as [number, number][]) out[i] = Math.min(1, 0.45 + 0.55 * v / 700)
    return out
}
export const SILENT = new Float32Array(256 * 256)
/** One wire alone. */
export const only = (wire: number) => { const out = new Float32Array(256 * 256); out[wire] = 1; return out }
/** Those that ring, as places in the grid, for wires that are far away in the fog. */
export const loud = (text: number, word: number): [number, number, number][] => (forest.texts[text]!.words[word]!.wires as [number, number][]).map(([i, v]) => [i % 256, Math.floor(i / 256), Math.min(1, 0.45 + 0.55 * v / 700)])
export const NAMES: Record<string, [text: number, word: number]> = { en: [0, 4], fr: [1, 3], es: [2, 2], ja: [3, 1], ru: [4, 3], zh: [5, 11], brooklyn: [6, 2], sf: [9, 1], closed: [11, 3], golden: [18, 1], medal: [19, 3], red: [24, 5] }

/** Values that change with the time: each is there from its time on. They go over with a swing, as a thing with weight does. */
export function steps(list: readonly (readonly [at: number, value: Float32Array])[], life = 0.16): (t: number) => Float32Array {
    const out = new Float32Array(list[0]![1].length)
    return (t) => {
        let k = 0
        while (k + 1 < list.length && t >= list[k + 1]![0]) k++
        const to = list[k]![1], from = k ? list[k - 1]![1] : to, u = t - list[k]![0], w = k ? 1 - Math.exp(-u / life) * Math.cos(u * 11) : 1
        for (let i = 0; i < out.length; i++) out[i] = from[i]! + (to[i]! - from[i]!) * w
        return out.slice()
    }
}
/** Chords: each rings from its time on, and dies away. */
export function chords(list: readonly (readonly [at: number, value: Float32Array])[], life = 0.7): (t: number) => Float32Array {
    return (t) => {
        const out = new Float32Array(256 * 256)
        for (const [at, v] of list) { const u = t - at; if (u < 0 || u > life * 6) continue; const e = Math.min(1, u / 0.03) * Math.exp(-u / life); for (let i = 0; i < out.length; i++) if (v[i]) out[i] = Math.max(out[i]!, v[i]! * e) }
        return out
    }
}
export const ringTexture = (data: T<Float32Array>) => (typeof data === 'function' ? (t: number) => numbers(data(t), { size: [256, 256] }) : numbers(data, { size: [256, 256] }))
export const floatTexture = (data: T<Float32Array>) => (typeof data === 'function' ? (t: number) => numbers(data(t), { size: [40, 64] }) : numbers(data, { size: [40, 64] }))

// ── Light, fog, wires ───────────────────────────────────────────────────────
export interface Air { thick?: N; green?: N; strung?: N; slack?: N; run?: N; hero?: number; origin?: readonly [number, number]; sun?: T<Vec3>; rings?: T<Float32Array>; dim?: N; /** No wire that is nearer than this. */ apart?: N; /** 0: no dampers. */ felts?: N; /** 0: the water shows only wires that ring. */ shown?: N; /** A place with no wires but the first one: x, y, radius. */ clear?: T<Vec3>; /** How far the sun has broken through, from 0 to 1. */ warm?: N; /** How far away wires are seen in the water, in meters. */ mirrors?: number }
/** The lens of a camera, for wires: their blur is computed, so that it has no noise. */
export const lensOf = (camera: T<unknown>, part = 1) => {
    type Cam = { eye: Vec3; target: Vec3; focus?: number; aperture?: number }
    const cam = (t: number) => val(camera as T<Cam>, t), far = (c: Cam) => c.focus ?? Math.hypot(c.target[0] - c.eye[0], c.target[1] - c.eye[1], c.target[2] - c.eye[2])
    return { ahead: (t: number) => { const c = cam(t); return unit([c.target[0] - c.eye[0], c.target[1] - c.eye[1], c.target[2] - c.eye[2]]) }, focusAt: (t: number) => far(cam(t)), lensOpen: (t: number) => (cam(t).aperture ?? 0) * part }
}
export const air = (o: Air) => ({ toSun: o.sun ?? SUN, thick: o.thick ?? 1, green: o.green ?? 0, strung: o.strung ?? 1, slack: o.slack ?? 0, run: o.run ?? -9, hero: o.hero ?? 0, dim: o.dim ?? 1, apart: o.apart ?? 0.12, felts: o.felts ?? 1, shown: o.shown ?? 1, clear: o.clear ?? ([0, 0, -1] as Vec3), warm: o.warm ?? 0, mirrors: o.mirrors ?? 46, origin: [...(o.origin ?? ORIGIN)] as [number, number] })
/** Needs the uniforms of air() and of lensOf(), and the texture rings (256 x 256). */
export const AIR = `
const vec3 VERMILION = vec3(0.70, 0.040, 0.010);
#define SUNRAY mix(vec3(1.0, 0.95, 0.87), vec3(1.75, 1.08, 0.40), warm)
// The fog, where nothing else is: white before the sun, and a cool grey away from it.
vec3 mist(vec3 d) {
    float c = dot(d, toSun);
    vec3 l = vec3(0.215, 0.248, 0.275) * (0.80 + 0.70 * smoothstep(-0.25, 0.75, d.z));
    l += vec3(1.0, 0.970, 0.925) * 1.05 * exp((c - 1.0) * 1.7);
    l += vec3(1.0, 0.920, 0.790) * 2.1 * exp((c - 1.0) * 9.0);
    // When the sun comes through, the fog around it is gold.
    if (warm > 0.0) l = l * mix(vec3(1.0), vec3(0.80, 0.64, 0.46), warm) + warm * (vec3(1.0, 0.56, 0.14) * 0.62 * exp((c - 1.0) * 2.6) + vec3(1.0, 0.74, 0.36) * 3.4 * exp((c - 1.0) * 26.0));
    if (green > 0.0) {
        // Under needles: the same fog, with the light that the trees leave. It stays white at the left.
        vec3 w = vec3(0.016, 0.046, 0.034) * (0.75 + 1.1 * smoothstep(-0.25, 0.8, d.z));
        w += vec3(0.50, 0.80, 0.53) * 0.56 * exp((c - 1.0) * 2.1) + vec3(1.0, 0.955, 0.80) * 2.3 * exp((c - 1.0) * 7.5);
        l = mix(l, w, green);
    }
    return l * dim;
}
// How much of a ray is lost in the fog at a distance. It lies thicker on the water.
float lost(vec3 o, vec3 d, float t) {
    float k = d.z * 0.9, low = 0.030 * exp(-max(o.z, 0.0) * 0.9) * (abs(k * t) < 1e-3 ? t : (1.0 - exp(clamp(-k * t, -40.0, 30.0))) / k);
    vec3 m = o + d * min(t * 0.55, 14.0);
    float puff = 1.0 + 0.75 * noise(vec3(m.xy * 0.16 + vec2(time * 0.05, 0.0), m.z * 0.35)) + 0.4 * noise(vec3(m.xy * 0.5 + vec2(time * 0.09, 4.0), m.z * 0.9));
    return 1.0 - exp(-thick * max(0.25, puff) * (0.040 * t + max(low, 0.0)));
}
// A wire that a ray passes: its light. at: from -1 at its left side to 1 at its right side.
vec3 steel(vec3 d, vec2 u, float at, float z, float red, float fine) {
    vec2 side = vec2(u.y, -u.x);
    vec3 n = normalize(vec3(side * at - u * sqrt(max(0.0, 1.0 - at * at)), 0.0) + 1e-4);
    vec3 r = reflect(d, n);
    float worn = 0.72 + 0.28 * noise(vec2(z * 9.0, at * 2.0));
    vec3 c = mist(r) * vec3(0.46, 0.47, 0.48) * worn;
    // A drawn wire has fine lines along it, so the sun is a long streak on it. What is thinner than a pixel shows the mean of it.
    float streak = mix(0.085 + 0.10 * smoothstep(0.3, -0.9, at), 0.42 * pow(max(dot(normalize(r.xy), normalize(toSun.xy)), 0.0), 14.0), fine);
    // Before the sun a wire is dark, and away from it a line of light.
    float back = smoothstep(0.30, 0.86, dot(normalize(d.xy + 1e-5), normalize(toSun.xy)));
    c = c * mix(1.0, 0.30, back * (1.0 - green)) + SUNRAY * 8.0 * streak * (0.5 + 0.5 * worn) * mix(1.0, 0.55, green) * mix(1.0, 0.06, back * (1.0 - green)) * dim;
    vec3 v = VERMILION * (0.62 + 0.75 * max(0.0, dot(n, vec3(toSun.xy, 0.0))) + 0.30 * (1.0 - abs(at)));
    return mix(c, v, red);
}
// The vermilion runs down a wire from the fog: it is over this height first.
float redAt(float red, float z) { return red * smoothstep(run - 0.5, run + 0.5, z); }
vec2 wireAt(vec2 cell, vec3 h) { return cell == vec2(100.0, 109.0) || cell == vec2(172.0, 122.0) ? cell + 0.5 : cell + 0.5 + (h.xy - 0.5) * 0.44; }
// All wires that a ray passes before tmax. rgb is their light, a is what is left of what is behind them. from: how long the ray was before.
float pinned = 0.0;
// The ray through the middle of the lens that goes to the same place of the plane in focus.
void pin(vec3 o, vec3 d, out vec3 o2, out vec3 d2) { vec3 at = o + d * (focusAt / max(dot(d, ahead), 0.2)); o2 = eye; d2 = normalize(at - eye); }
float blurAt(float t) { return pinned * lensOpen * 0.8 * abs(t - focusAt) / focusAt; }
vec4 wires(vec3 o, vec3 d, float tmax, float from, int count) {
    vec3 sum = vec3(0.0);
    float left = 1.0, L = max(length(d.xy), 1e-4);
    vec2 u = d.xy / L, p = o.xy - origin, cell = floor(p), way = vec2(u.x < 0.0 ? -1.0 : 1.0, u.y < 0.0 ? -1.0 : 1.0), inv = 1.0 / max(abs(u), vec2(1e-5)), across = vec2(u.y, -u.x);
    vec2 side = (way * (cell - p) + way * 0.5 + 0.5) * inv;
    for (int i = 0; i < count; i++) {
        vec3 h = hash3(cell + 0.5);
        vec2 w = wireAt(cell, h) - p;
        if (hero > 0.5 && cell == vec2(100.0, 109.0)) w = vec2(0.0, -1e4);
        float along = dot(w, u), off = dot(w, across), t = along / L, z = o.z + d.z * t;
        if (slack > 0.0) off += slack * dot(across, vec2(sin(z * 0.8 + time * 1.1 + h.x * 6.28), cos(z * 0.7 - time * 1.3 + h.y * 6.28))) * (0.16 + 0.05 * sin(z * 2.6 + time * 2.0 + h.z * 9.0));
        bool first = cell == vec2(100.0, 109.0), there = along > (from > 0.0 ? 0.002 : 0.12) && (along > apart || from > 0.0 || first) && t < tmax && abs(off) < 0.12 && (first || distance(w + o.xy, clear.xy) > clear.z) && all(greaterThanEqual(cell, vec2(0.0))) && all(lessThan(cell, vec2(256.0)));
        if (there && from > 0.0 && shown < 0.5) there = first || texelFetch(rings, ivec2(cell), 0).r > 0.3;
        if (there && strung < 1.0) there = z > 9.0 * (1.0 - smoothstep(0.0, 1.0, strung * 1.7 - h.z * 0.7)) - 0.03;
        if (there) {
            float wide = footprint(t + from) * 0.62 + blurAt(t + from), red = redAt(texelFetch(rings, ivec2(cell), 0).r, z);
            float r = 0.0015 + 0.0004 * h.z, amp = red * (0.0100 * abs(sin(z * 2.1 + h.x * 9.0)) + 0.007), felt = 0.0, fuzz = 0.0;
            float at = 1.46 + red * 0.16;
            if (felts > 0.5 && hero + green < 0.5 && strung > 0.99 && abs(z - at) < 0.030) {
                felt = 1.0; amp = 0.0;
                float e = (z - at) / 0.030, body = 0.0125 * (1.0 - 0.35 * e * e * e * e);
                // Fibres stand out of the felt, and the light behind it is in them.
                float hair = noise(vec2(z * 1500.0 + off * 300.0, h.x * 50.0 + off * 160.0));
                r = body * (1.0 + 0.04 * noise(vec2(z * 400.0, h.x * 50.0)));
                fuzz = smoothstep(body * 1.55, body, abs(off)) * smoothstep(-0.1, 0.5, hair) * smoothstep(8.0, 3.0, t + from);
            }
            float full = max(r + amp, step(0.02, red) * (1.0 - felt) * wide * 0.9), cover = max(0.0, min(-off + wide, full) - max(-off - wide, -full)) / (2.0 * wide);
            cover = max(cover, fuzz * 0.6);
            if (from > 0.0) cover *= 1.0 - smoothstep(0.35, 1.0, t / mirrors);
            if (cover > 0.0) {
                float q = clamp(-off / max(full, wide), -1.0, 1.0);
                vec3 c;
                if (felt > 0.5) {
                    vec3 n = normalize(vec3(across * q - u * sqrt(max(0.0, 1.0 - q * q)), 0.15));
                    c = vec3(0.36, 0.355, 0.34) * (0.20 * mist(n) + 0.85 * max(0.0, dot(n, toSun)) * dim + 0.08) * (0.72 + 0.55 * noise(vec3(q * 7.0, z * 220.0, h.x * 40.0)));
                    c += (mist(d) * 0.55 + 0.25 * dim) * smoothstep(0.55, 1.0, abs(q)) * 0.6;
                    if (fuzz > 0.0 && abs(off) > r) c = mist(d) * 0.75 + 0.15 * dim;
                } else {
                    c = steel(d, u, q, z, smoothstep(0.02, 0.25, red), smoothstep(0.6, 2.0, full / wide));
                    cover *= mix(1.0, smoothstep(1.2, 2.4, t + from), green);
                    // A wire that sounds is a band that one can look through, darker at its two sides.
                    cover *= mix(1.0, 0.88 + 0.12 * q * q, smoothstep(0.0, 0.004, amp));
                }
                // What is red is seen farther than what is grey.
                float a = lost(o, d, t) * mix(1.0, 0.12, smoothstep(0.02, 0.25, red) * (1.0 - felt));
                sum += left * cover * mix(c, mist(d), a);
                left *= 1.0 - cover;
            }
            // Dew.
            if (hero + green + slack < 0.5 && t < 9.0 && abs(off) < 0.006 && felt < 0.5 && red < 0.4) {
                float gap = 0.052, k = floor(z / gap);
                vec3 e = hash3(vec3(cell, k));
                float dz = z - (k + 0.35 + 0.3 * e.x) * gap, size = e.y > 0.40 ? 0.0016 + 0.0026 * e.z * e.z : 0.0;
                float dist = length(vec2(off, dz * (dz > 0.0 ? 0.80 : 1.0))), dew = size > 0.0 ? clamp((size - dist) / (2.0 * wide) + 0.5, 0.0, 1.0) * min(1.0, size / wide) : 0.0;
                if (dew > 0.0) {
                    vec2 q = vec2(-off, dz) / max(size, wide);
                    float fine = smoothstep(1.0, 4.0, size / wide);
                    // A drop is a lens: the water below is at its top, and the bright fog is at its foot.
                    vec3 one = mix(mist(d) * 1.7, vec3(0.10, 0.12, 0.13) * dim, smoothstep(-0.5, 0.7, q.y)) * (0.30 + 0.70 * smoothstep(1.05, 0.60, length(q)));
                    one += SUNRAY * 8.0 * dim * smoothstep(0.34, 0.14, length(q - vec2(-0.38, 0.40)));
                    vec3 c = mix(mist(d) * 0.9 + 0.35 * dim, one, fine);
                    sum += left * dew * mix(c, mist(d), lost(o, d, t));
                    left *= 1.0 - dew;
                }
            }
            if (left < 0.02) break;
        }
        if (side.x < side.y) { if (side.x > tmax * L) break; cell.x += way.x; side.x += inv.x; } else { if (side.y > tmax * L) break; cell.y += way.y; side.y += inv.y; }
    }
    return vec4(sum, left);
}
`
/** Inside the rows: all wires at a pitch of 20 cm, so that one sees thousands of them. Wire i is in row 50 - x / pitch, place 35 + y / pitch. */
export const PITCH = 0.2, ROW0 = 50, PLACE0 = 35
/** Where a wire stands there. */
export const standsAt = (place: number, row: number): [number, number] => [(ROW0 - row + 0.5) * PITCH, (place - PLACE0 + 0.5) * PITCH]
/** Needs AIR, the texture cry (x, y, strength and delay of each wire that rings), and the uniforms now (seconds since the word), hushed (how far it has died away). */
export const THICKET = `
const float PITCH = ${PITCH.toFixed(3)};
// How much of a wire that rings is red at a height: it runs down from the fog, each one at its own time.
float cryAt(vec4 c, float z) { float front = 9.0 - 17.0 * (now - c.w); return c.z * smoothstep(front - 0.35, front + 0.35, z) * hushed; }
vec4 thicket(vec3 o, vec3 d, float tmax, float from, int count, bool mirror) {
    vec3 sum = vec3(0.0);
    float left = 1.0, L = max(length(d.xy), 1e-4);
    vec2 u = d.xy / L, p = o.xy / PITCH, cell = floor(p), way = vec2(u.x < 0.0 ? -1.0 : 1.0, u.y < 0.0 ? -1.0 : 1.0), inv = 1.0 / max(abs(u), vec2(1e-5)), across = vec2(u.y, -u.x);
    vec2 side = (way * (cell - p) + way * 0.5 + 0.5) * inv;
    vec3 air_ = mist(d), grey = mist(vec3(-d.xy, 0.12)) * mix(0.62, 0.40, smoothstep(0.2, 0.85, dot(u, normalize(toSun.xy))));
    float thickness = -log(max(1e-3, 1.0 - lost(o, d, 18.0))) / 18.0, end = min(tmax * L, 46.0) / PITCH, last = 0.0;
    for (int i = 0; i < count; i++) {
        vec2 row = vec2(${ROW0.toFixed(1)} - cell.x, ${PLACE0.toFixed(1)} + cell.y);
        vec3 h = hash3(cell + 7.5);
        vec2 w = (cell + 0.5 + (h.xy - 0.5) * 0.7 - p) * PITCH;
        float along = dot(w, u), off = dot(w, across), t = along / L, z = o.z + d.z * t;
        if (slack > 0.0) off += slack * 0.085 * sin(z * 1.3 + time * (1.0 + h.z) + h.x * 6.28) * (1.0 + 0.5 * sin(z * 3.7 + h.y * 9.0 + time * 2.0));
        float wide = footprint(t + from) * 0.62 + blurAt(t + from), r = 0.00085 + 0.00045 * h.z;
        if (abs(off) < wide + r && along > (mirror ? 0.002 : apart) && t < tmax && row.x >= 0.0 && row.y >= 0.0 && row.x < 256.0 && row.y < 256.0) {
            float cover = max(0.0, min(-off + wide, r) - max(-off - wide, -r)) / (2.0 * wide);
            if (strung < 1.0 && z < 9.0 * (1.0 - smoothstep(0.0, 1.0, strung * 1.7 - h.z * 0.7)) - 0.03) cover = 0.0;
            if (cover > 0.0 && texelFetch(rings, ivec2(row.y, row.x), 0).r < 0.01) {
                // Those that are near have the sun on them. Of a far one one sees the mean of its sides.
                vec3 c = mix(steel(d, u, clamp(-off / max(r, wide), -1.0, 1.0), z, 0.0, smoothstep(0.6, 2.0, r / wide)), grey * (0.7 + 0.6 * h.y), smoothstep(2.5, 8.0, t + from));
                sum += left * cover * mix(c, air_, 1.0 - exp(-thickness * t));
                left *= 1.0 - cover;
                if (left < 0.03) break;
            }
        }
        if (side.x < side.y) { last = side.x; cell.x += way.x; side.x += inv.x; } else { last = side.y; cell.y += way.y; side.y += inv.y; }
        if (last > end) break;
    }
    // Those that stand behind are a veil.
    if (strung > 0.99 && last < end) {
        float veil = 1.0 - exp(-(end - last) * PITCH * 0.030), t = (last + min(end - last, 60.0) * 0.45) * PITCH / L;
        sum += left * veil * mix(grey * (0.85 + 0.3 * noise(vec2(atan(u.x, u.y) * 900.0, 3.0))), air_, 1.0 - exp(-thickness * t));
        left *= 1.0 - veil;
    }
    // The wires that ring, through all that stands before them.
    for (int i = 0; i < cryCount; i++) {
        vec4 c = cry(i);
        vec2 w = c.xy - o.xy;
        float along = dot(w, u), off = dot(w, across), t = along / L, z = o.z + d.z * t;
        if (along < (mirror ? 0.002 : apart) || t > tmax || z < -0.01 || abs(off) > 0.25) continue;
        float red = cryAt(c, z), wide = footprint(t + from) * 0.62 + blurAt(t + from), full = max(0.0012 + red * (0.0035 + 0.0045 * abs(sin(z * 2.1 + float(i)))), red * max(wide * 0.9, 0.0013 * (t + from))), cover = max(0.0, min(-off + wide, full) - max(-off - wide, -full)) / (2.0 * wide);
        if (cover <= 0.0) continue;
        vec3 k = steel(d, u, clamp(-off / max(full, wide), -1.0, 1.0), z, smoothstep(0.02, 0.25, red), smoothstep(0.6, 2.0, full / wide));
        float fogged = (1.0 - exp(-thickness * t)) * mix(1.0, 0.16, smoothstep(0.02, 0.25, red)), seen_ = mix(exp(-0.030 * t), 1.0, 0.85 * smoothstep(0.02, 0.25, red)) * cover;
        sum = sum * (1.0 - seen_) + seen_ * mix(k, air_, fogged);
        left *= 1.0 - seen_;
    }
    return vec4(sum, left);
}
`
/** The floats: eggs of cork on quills, in rows half a meter apart. Needs the texture floats (40 x 64) and the uniform net, the corner of it. */
export const CORKS = `
const float GAP = 0.5, RISE = 0.092;
float heightOf(vec2 cell) { return all(greaterThanEqual(cell, vec2(0.0))) && all(lessThan(cell, vec2(40.0, 64.0))) ? texelFetch(floats, ivec2(cell), 0).r * RISE : 0.0; }
vec2 corkAt(vec2 cell) { return (cell + 0.5 + (hash2(cell + 3.5) - 0.5) * 0.16) * GAP + net; }
// How high the water stands: it goes up and down with the corks in it.
float swell(vec2 p) {
    vec2 c = floor((p - net) / GAP - 0.5);
    float s = 0.0;
    for (int j = 0; j <= 1; j++) for (int i = 0; i <= 1; i++) {
        vec2 cell = c + vec2(i, j), q = p - corkAt(cell);
        s += heightOf(cell) * 0.46 * exp(-dot(q, q) * 24.0);
    }
    return s;
}
float corkShape(vec3 q) {
    float r = length(q.xy);
    // An egg of cork on a thin quill of bamboo.
    float w = 0.037 * (1.0 + 0.16 * q.z / 0.05), k = length(vec2(r / w, q.z / 0.047));
    float d = (k - 1.0) * 0.031;
    // Waxed thread is wound where the quill goes in, and a drop hangs there.
    d = min(d, max(r - 0.0052 - 0.0006 * abs(sin(q.z * 1900.0)), abs(abs(q.z) - 0.051) - 0.0075));
    d = min(d, length(vec3(q.xy, (q.z + 0.063) * (q.z > -0.063 ? 0.6 : 1.0))) - 0.0060);
    return min(d, max(r - 0.0026, abs(q.z) - 0.120));
}
bool cork(vec3 o, vec3 d, float tmax, int count, inout Hit hit, out vec3 local, out float id) {
    float L = max(length(d.xy), 1e-4), top = RISE + 0.12;
    id = 0.0; local = vec3(0.0);
    float t0 = 0.0, t1 = tmax;
    if (abs(d.z) > 1e-5) { float a = (-0.14 - o.z) / d.z, b = (top - o.z) / d.z; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); } else if (o.z > top) return false;
    if (t0 >= t1) return false;
    vec2 p = (o.xy + d.xy * t0 - net) / GAP, u = d.xy / L, cell = floor(p), way = vec2(u.x < 0.0 ? -1.0 : 1.0, u.y < 0.0 ? -1.0 : 1.0), inv = 1.0 / max(abs(u), vec2(1e-5));
    vec2 side = (way * (cell - p) + way * 0.5 + 0.5) * inv;
    for (int i = 0; i < count; i++) {
        if (all(greaterThanEqual(cell, vec2(0.0))) && all(lessThan(cell, vec2(40.0, 64.0)))) {
            vec2 c = corkAt(cell), w = c - o.xy;
            float off = abs(w.x * u.y - w.y * u.x);
            if (off < 0.06) {
                vec3 h = hash3(cell + 9.5), m = vec3(c, heightOf(cell) + 0.012);
                float lean = (h.x - 0.5) * 0.35, t = max(t0, (dot(w, u) - 0.09) / L), end = (dot(w, u) + 0.09) / L;
                for (int k = 0; k < 26 && t < end; k++) {
                    vec3 q = o + d * t - m;
                    q.xz = turn(q.xz, lean); q.yz = turn(q.yz, (h.y - 0.5) * 0.3);
                    float e = corkShape(q);
                    if (e < 0.0012) { hit = Hit(true, t, o + d * t, vec3(0.0), 2.0); local = q; id = h.z; return true; }
                    t += e * 0.95;
                }
            }
        }
        if (side.x < side.y) { if (side.x * GAP / L > t1 - t0) break; cell.x += way.x; side.x += inv.x; } else { if (side.y * GAP / L > t1 - t0) break; cell.y += way.y; side.y += inv.y; }
    }
    return false;
}
vec3 corkNormal(vec3 q) {
    vec2 e = vec2(0.0008, 0.0);
    float a = corkShape(q);
    return normalize(vec3(corkShape(q + e.xyy) - a, corkShape(q + e.yxy) - a, corkShape(q + e.yyx) - a));
}
vec3 corkLight(vec3 q, float id, vec3 d, float above) {
    vec3 n = corkNormal(q);
    float r = length(q.xy);
    if (abs(q.z + 0.063) < 0.0075 && r > 0.0028 && q.z < -0.0585) {
        // The drop.
        float face = max(0.0, dot(n, -d));
        return mix(mist(normalize(vec3(d.xy, 0.5 - n.z))) * smoothstep(0.1, 0.6, face), mist(reflect(d, n)), fresnel(face, 0.03)) + SUNRAY * 6.0 * dim * smoothstep(0.96, 0.99, dot(reflect(d, n), toSun));
    }
    float fleck = smoothstep(0.35, 0.1, voronoi(vec3(q.xy * 70.0, q.z * 160.0) + id * 50.0).x), grain = fbm(q * vec3(60.0, 60.0, 90.0) + id * 9.0, 3);
    vec3 tint = mix(vec3(0.36, 0.24, 0.145), vec3(0.24, 0.165, 0.11), id) * (0.85 + 0.6 * grain);
    tint *= 1.0 - 0.6 * fleck;
    if (r < 0.0075) tint = abs(abs(q.z) - 0.051) < 0.0085 ? vec3(0.055, 0.045, 0.040) : vec3(0.45, 0.36, 0.22);
    // It is dark and shines where it was in the water, and an older tide left a pale line.
    float line = q.z + 0.010 + 0.004 * noise(q * 60.0), wet = max(smoothstep(0.030, 0.012, above + 0.006 * noise(q * 60.0)), 0.75 * smoothstep(0.004, -0.004, line));
    tint = mix(tint, vec3(0.52, 0.49, 0.43), 0.5 * smoothstep(0.004, 0.001, abs(line - 0.004)) * step(0.008, r));
    tint *= mix(1.0, 0.34, wet);
    n = normalize(n + 0.25 * vec3(noise(q * 130.0), noise(q * 130.0 + 7.0), noise(q * 130.0 + 13.0)));
    vec3 c = tint * (0.27 * mist(normalize(n + vec3(0.0, 0.0, 0.4))) + SUNRAY * 1.5 * dim * max(0.0, dot(n, toSun)));
    c += mist(reflect(d, n)) * fresnel(max(0.0, dot(n, -d)), 0.03) * mix(0.25, 0.9, wet);
    return c;
}
`
