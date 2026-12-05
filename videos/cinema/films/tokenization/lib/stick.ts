// A composing stick with sorts in it, and the strip of paper that was printed from them. The sorts stand as a compositor sets them:
// from left to right and upside down. So the metal is the mirror of the paper that is lifted off it.
import lowerJson from '../assets/sheets/lower.json'
import { letters } from 'vizmatic/stage'
import { BODY, BURN, EM as WORD, LONG } from './brand'
import { type Cam, CASLON, picture, sheet, type Picture } from './shop'

type N = number | ((t: number) => number)
export const LOWER = sheet('low', lowerJson), EM = 1.18
export interface Sort { x: number; half: number; letter: number }
/** The sorts of a word, from the left. Their middle is at 0. */
export function sorts(word: string): Sort[] {
    let x = 0
    const out = [...word].map((ch) => { const letter = ch.charCodeAt(0) - 97, half = (lowerJson as { adv: number[] }).adv[letter]! * EM / 2 + 0.055; x += half; const s = { x, half, letter }; x += half; return s })
    return out.map((s) => ({ ...s, x: s.x - x / 2 }))
}
export const SORT = `
const float HI = 2.36, REL = 0.17, DEEP = 0.62, EM = ${EM.toFixed(3)};
float letterAt(float k, vec2 u) { return low_at(k, u / (EM / 0.762)) * (EM / 0.762); }
// One sort. q: from the middle of its foot. Nicks in front, a groove in the foot, a shoulder, the face.
float sortOf(vec3 q, float half_, float k) {
    vec3 c = q - vec3(0.0, 0.0, 0.5 * (HI - REL));
    float d = sdRoundBox(c, vec3(half_ - 0.012, DEEP, 0.5 * (HI - REL)), 0.03);
    if (d > 0.3) return d - 0.1;
    float y = q.y + DEEP;
    d = max(d, -(length(vec2(y, q.z - 0.62)) - 0.085)); d = max(d, -(length(vec2(y, q.z - 0.86)) - 0.085));
    d = max(d, -(length(vec2(q.x * 0.9, q.z)) - 0.11));
    
    if (q.z > HI - REL - 0.1) { float w = letterAt(k, vec2(q.x, -q.y)); d = min(d, smax((w - 0.28 * (HI - q.z)) * 0.92, q.z - HI, 0.015)); }
    return d;
}
// The same for a piece of a row: the body is longer than its letter, and an edge that is gone is not round.
float sortOf2(vec3 q, float half_, float k, float off, float round_) {
    float d = sdRoundBox(q - vec3(0.0, 0.0, 0.5 * (HI - REL)), vec3(half_ - 0.012 * round_, DEEP, 0.5 * (HI - REL)), 0.006 + 0.024 * round_);
    if (d > 0.3) return d - 0.1;
    float y = q.y + DEEP;
    d = max(d, -(length(vec2(y, q.z - 0.62)) - 0.085)); d = max(d, -(length(vec2(y, q.z - 0.86)) - 0.085));
    if (q.z > HI - REL - 0.1) { float w = letterAt(k, vec2(q.x + off, -q.y)); d = min(d, smax((w - 0.28 * (HI - q.z)) * 0.92, q.z - HI, 0.015)); }
    return d;
}
Stuff sortStuff(Hit hit, vec3 q, float half_, float k, float inked, float seed) {
    float w = q.z > HI - REL - 0.4 ? letterAt(k, vec2(q.x, -q.y)) : 1.0, face = smoothstep(0.014, -0.006, w) * smoothstep(HI - 0.06, HI - 0.02, q.z), top = smoothstep(HI - REL - 0.05, HI - REL + 0.01, q.z);
    vec3 e = vec3(half_ - abs(q.x), DEEP - abs(q.y), HI - REL - q.z); float edge = min(min(max(e.x, e.y), max(abs(e.z), e.y)), max(e.x, abs(e.z)));
    float wear = smoothstep(0.07, 0.005, edge + 0.035 * W(q * 5.0 + seed)) * (0.5 + 0.5 * hash(seed));
    float lip = face * smoothstep(-0.034, -0.004, w);
    float ink = max(face * inked * (0.86 + 0.2 * W2(vec3(q.xy * 11.0, 0.0))) * (1.0 - 0.8 * lip), smoothstep(0.13, 0.0, w) * top * (1.0 - face) * 0.8);
    ink = max(ink, 0.80 * smoothstep(-0.15, 0.55, F(q * vec3(1.3, 1.1, 0.45) + seed * 5.0) + 0.55 * (q.z / HI - 0.6)));
    Stuff m = lead(q + seed * 3.1, hit.n, hit.t, clamp(max(max(face * (1.0 - inked), 0.9 * lip), wear), 0.0, 1.0), clamp(ink, 0.0, 1.0), abs(hit.n.z) > 0.6 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0), seed);
    m.color *= 0.80 + 0.36 * hash(seed + 4.0);
    // The seam of the mould, and the mark of the pin.
    float seam = smoothstep(0.03, 0.0, abs(abs(q.x) - half_ + 0.10)) * step(0.6, abs(hit.n.y)) * step(q.z, HI - REL);
    m.n = normalize(m.n + vec3(0.5 * seam * sign(q.x), 0.0, 0.0));
    m.rough = mix(m.rough, 0.13, face * inked);
    return m;
}
`
export interface Stick extends Omit<Picture, 'glsl' | 'camera'> {
    camera: Cam
    word: string
    /** how many sorts are set; how far the paper is off the metal (0 to 1); ink on the faces */
    set?: N; peel?: N; inked?: N; printed?: N
    map?: string
    /** the sheet with the burnt word lies in front */
    burnt?: [number, number]
}
export function stick(name: string, o: Stick) {
    const list = sorts(o.word)
    return picture(name, {
        reach: 0.7, mirror: 18, ...o,
        uniforms: { row: list.map((s) => [s.x, s.half, s.letter, 0]), set_: o.set ?? list.length, peel: o.peel ?? 1, inked: o.inked ?? 1, printed: o.printed ?? 1, ...o.uniforms },
        textures: { low: LOWER.texture, ...(o.burnt ? { word: letters('strawberry', { font: CASLON, weight: 700, size: WORD, tracking: 0.012 }) } : {}), ...o.textures },
        glsl: `${LOWER.glsl}${SORT}
        const float N = ${list.length}.0, X0 = ${(list[0]!.x - list[0]!.half).toFixed(3)}, X1 = ${(list[list.length - 1]!.x + list[list.length - 1]!.half).toFixed(3)}, HY = 0.78, HZ = 2.535;
        int whichSort(float x) { int k = 0; for (int i = 0; i < ${list.length}; i++) { vec4 s = row[i]; if (x > s.x - s.y) k = i; } return k; }
        float dropOf(float i) { float l = clamp((set_ - i) * 1.0, 0.0, 1.0); return (1.0 - l) * (1.0 - l) * 2.6; }
        float line_(vec3 p) {
            float box = sdBox(p - vec3(0.5 * (X0 + X1), 0.0, 1.35), vec3(0.5 * (X1 - X0) + 0.05, DEEP + 0.05, 1.25)); if (set_ >= N && box > 0.4) return box - 0.1;
            int i = whichSort(p.x); vec4 s = row[i]; if (float(i) > ceil(set_) - 0.5) { i = max(int(ceil(set_)) - 1, 0); s = row[i]; if (set_ <= 0.0) return 1e3; }
            return sortOf(p - vec3(s.x, 0.02 * (hash(float(i)) - 0.5), 0.15 + dropOf(float(i)) + 0.03 * (hash(float(i) + 3.0) - 0.5)), s.y, s.z);
        }
        // The steel of the stick: a floor, a back, an end, and the knee that holds the line.
        float stickOf(vec3 p) {
            float far = sdBox(p - vec3(1.0, 0.0, 0.9), vec3(9.5, 1.3, 1.1)); if (far > 0.5) return far;
            float d = sdRoundBox(p - vec3(1.0, 0.0, 0.07), vec3(9.0, 0.98, 0.07), 0.02);
            d = min(d, sdRoundBox(p - vec3(1.0, 0.74, 0.85), vec3(9.0, 0.06, 0.85), 0.03));
            d = min(d, sdRoundBox(p - vec3(1.0, -0.95, 0.20), vec3(9.0, 0.04, 0.22), 0.02));
            d = min(d, sdRoundBox(p - vec3(X0 - 0.10, 0.0, 0.85), vec3(0.08, 0.80, 0.85), 0.03));
            vec3 q = p - vec3(X1 + 0.14, 0.0, 0.0);
            d = min(d, sdRoundBox(q - vec3(0.0, 0.0, 0.85), vec3(0.10, 0.72, 0.80), 0.03));
            d = min(d, sdRoundBox(q - vec3(1.0, 0.55, 0.60), vec3(1.0, 0.12, 0.42), 0.04));
            return d;
        }
        float screw(vec3 p) { vec3 q = p - vec3(X1 + 1.2, 0.36, 0.75); float r = length(q.xz); float d = max(r - 0.30 - 0.018 * cos(atan(q.z, q.x) * 26.0), abs(q.y) - 0.09); d = min(d, sdCylinder(q.xzy + vec3(0.0, 0.0, 0.05), 0.16, 0.12)); return max(d, -sdBox(q + vec3(0.0, 0.14, 0.0), vec3(0.25, 0.06, 0.025))) * 0.8; }
        // The strip. x is along the line, y is up the strip from its hinge behind the type, z is off it, to the eye.
        vec3 toStrip(vec3 p) { float a = mix(1.50, -0.16, peel), c = cos(a), k = sin(a); vec2 q = p.yz - vec2(HY, HZ); return vec3(p.x, -q.x * k + q.y * c, -q.x * c - q.y * k); }
        float stripZ(vec2 u) { return -0.045 * u.y * u.y * peel + 0.05 * sin(u.x * 0.45 + 0.6) * u.y * 0.3 + 0.05; }
        float strip(vec3 p) { vec3 q = toStrip(p); float far = sdBox(q - vec3(0.1, 1.45, -0.1), vec3(5.9, 1.45, 0.5)); if (far > 0.3) return far; float e = sdRoundBox(q.xy - vec2(0.1, 1.25), vec2(5.6, 1.28), 0.02) + 0.03 * W2(vec3(q.xy * 2.0, 0.0)) + 0.012 * W2(vec3(q.xy * 9.0, 0.0)); return max(abs(q.z - stripZ(q.xy)) - 0.010, e) * 0.8; }
        float printAt(vec2 u) { int i = whichSort(u.x); vec4 s = row[i]; return float(i) < set_ && printed > 0.5 ? letterAt(s.z, vec2(u.x - s.x, u.y - HY)) : 1.0; }
        ${o.burnt ? `const float SL = ${LONG}, SB = ${BODY}, FACEY = 0.02; const vec2 BAT = vec2(${o.burnt[0].toFixed(2)}, ${o.burnt[1].toFixed(2)}); ${BURN}
        float sheetOf(vec3 p) { float z = 0.02 + 0.06 * smoothstep(3.0, 6.0, abs(p.x - BAT.x)) + 0.012 * sin(p.x * 0.8) * sin(p.y * 1.1); if (p.z > 1.0) return p.z - 0.6; return max(abs(p.z - z) - 0.012, sdRoundBox(p.xy - BAT - vec2(0.6, -0.9), vec2(7.6, 3.2), 0.02) + 0.03 * W(vec3(p.xy * 2.0, 0.0))) * 0.8; }` : ''}
        float block(vec3 p) { float d = min(sdBox(p - vec3(0.5 * (X0 + X1), 0.0, 1.25), vec3(0.5 * (X1 - X0), DEEP, 1.2)), stickOf(p)); return min(d, strip(p)); }
        vec2 map(vec3 p) {
            vec2 m = vec2(line_(p) * 0.9, 1.0);
            m = near2(m, vec2(min(stickOf(p), screw(p)), 2.0));
            if (peel > 0.0) m = near2(m, vec2(strip(p), 3.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, -14.0, -2.0), vec3(60.0, 22.0, 2.0), 0.15), 4.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 7.6, 0.3), vec3(40.0, 0.30, 0.9), 0.08), 7.0));
            ${o.burnt ? 'm = near2(m, vec2(sheetOf(p), 5.0));' : ''}
            ${o.map ?? ''}
            return m;
        }
        vec3 extra(vec3 p, vec3 n) { return vec3(0.0); }
        vec3 plain(vec3 p, vec3 n, float id) {
            vec3 e = falling(p, n, 0.7, 0.7, 0.8);
            if (id > 2.5 && id < 3.5) { vec3 q = toStrip(p); float k = smoothstep(0.03, -0.03, printAt(q.xy)); return mix(vec3(0.75, 0.66, 0.49), vec3(0.02), k) * e; }
            return id < 1.5 ? vec3(0.14) * e : id < 2.5 ? vec3(0.10) * e : id > 4.5 && id < 5.5 ? vec3(0.70, 0.61, 0.45) * e : vec3(0.07, 0.045, 0.028) * e;
        }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p;
            if (hit.id < 1.5) { int i = whichSort(p.x); vec4 s = row[i]; return sortStuff(hit, p - vec3(s.x, 0.02 * (hash(float(i)) - 0.5), 0.15 + dropOf(float(i)) + 0.03 * (hash(float(i) + 3.0) - 0.5)), s.y, s.z, inked, float(i) + 1.0); }
            if (hit.id < 2.5) { Stuff m = steel(abs(hit.n.y) > 0.6 ? p.xzy * vec3(1.0, 2.0, 1.0) : p, hit.n, hit.t); m.color *= 0.60 * (1.0 + 0.5 * W2(vec3(p.x * 0.35, p.y * 9.0, p.z * 16.0))); float inkd = smoothstep(-0.25, 0.6, F(p * vec3(0.5, 1.1, 1.1) + 3.0) * 1.2); m.color *= 1.0 - 0.65 * inkd; return m; }
            if (hit.id < 3.5) {
                vec3 q = toStrip(p); Stuff m = paper(vec3(q.xy + 3.0, 0.0), hit.n, hit.t);
                // Fresh ink: black, a little thin in the middle of a stroke, thick at its edge, and wet.
                float w = printAt(q.xy), f = footprint(hit.t), k = smoothstep(f + 0.004, -f, w + 0.016 * (F(vec3(q.xy * 14.0, 0.0)) * 1.2)), salt = smoothstep(0.30, 0.52, W2(vec3(q.xy * 23.0, 0.0)) + 0.3 * W2(vec3(q.xy * 51.0, 0.0))) * smoothstep(0.0, -0.06, w);
                k *= 1.0 - 0.55 * salt; float lip = k * smoothstep(-0.05, -0.005, w);
                m.glow = m.color * falling(p, -hit.n, 1.0, 1.0, 0.6) * 0.26 * (1.0 - k);
                m.color = mix(m.color, vec3(0.011, 0.0105, 0.0105), k); m.rough = mix(m.rough, 0.34 - 0.1 * lip, k);
                return m;
            }
            ${o.burnt ? 'if (hit.id > 4.5 && hit.id < 5.5) return paperStuff(hit, p.xy - BAT, 0.35);' : ''}
            if (hit.id > 6.5) return brass(p, hit.n, hit.t, 0.3);
            if (hit.id > 5.5) return lead(p, hit.n, hit.t, 0.3, 0.0, vec3(1.0, 0.0, 0.0), 7.0);
            return oak(p, hit.n, hit.t, 3.0);
        }`,
    })
}
