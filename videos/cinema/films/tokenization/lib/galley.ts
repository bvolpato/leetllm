// The turn: one slug for each piece, in a galley at the height of the table. English at the left, Shan at the right, a brass gauge between them.
// x goes along the column, and a slug lies across it. The faces are mirrored. The number of the piece is stamped on its end.
import digitsJson from '../assets/sheets/digits.json'
import englishJson from '../assets/sheets/english.json'
import shanJson from '../assets/sheets/shan.json'
import smallJson from '../assets/sheets/small.json'
import { letters, numbers } from 'vizmatic/stage'
import { shapes } from './data'
import { type Cam, CASLON, picture, shanSheet, sheet, type Picture } from './shop'

type N = number | ((t: number) => number)
export const TH = 0.94, LEN = 2.3, HI = 2.4, EM = 0.86
const eng = sheet('eng', englishJson), few = sheet('eng', smallJson), dig = sheet('dig', digitsJson), shn = shanSheet(shanJson as never)
/** Where each piece of the Shan article lies on its slug: the pieces go on where the one before ended, so that the letters climb over the metal. */
export function laid(which: string, em = EM, measure = 2 * LEN - 0.7) {
    const at = shn.at(which), out: [number, number, number, number][] = []
    let x = 0
    for (const [px, base, half] of at as [number, number, number][]) {
        const w = 2 * half / shn.em * em
        if (x + w > measure) x = 0
        out.push([px, base, half, x + w / 2 - measure / 2]); x += w
    }
    return out
}
export const GALLEY = `
const float TH = ${TH.toFixed(3)}, LEN = ${LEN.toFixed(3)}, HI = ${HI.toFixed(3)}, REL = 0.15, EM = ${EM.toFixed(3)};
float number_(float n, float count, vec2 u) { float c = floor(u.x / 0.62 + count * 0.5); if (c < 0.0 || c > count - 0.5) return 0.4; float d = floor(mod(n / pow(10.0, count - 1.0 - c) + 0.0001, 10.0)); return dig_at(d, vec2(u.x - (c + 0.5 - count * 0.5) * 0.62, u.y)); }
float digitsOf(float n) { return n > 99999.5 ? 6.0 : n > 9999.5 ? 5.0 : n > 999.5 ? 4.0 : n > 99.5 ? 3.0 : n > 9.5 ? 2.0 : 1.0; }
// Which slug of a column, and where a place is in it. c: the middle of the column, how many there are, and how many are set.
struct Slot { float i; vec3 q; };
Slot slotOf(vec3 p, float yc, float count, float shown) {
    float i = clamp(floor(p.x / TH), 0.0, max(min(count, ceil(shown)) - 1.0, 0.0));
    vec2 h = hash2(vec2(i, yc)) - 0.5; float land = clamp(shown - i, 0.0, 1.0);
    return Slot(i, vec3(p.x - (i + 0.5) * TH, p.y - yc - 0.07 * h.x, p.z - 0.085 * h.y - (1.0 - land) * (1.0 - land) * 2.6 * airborne));
}
float wordOf(Slot s, bool shan) {
    if (!shan) return eng_at(s.i, vec2(s.q.y, s.q.x) / (EM / 0.75)) * (EM / 0.75);
    vec4 a = shanAt(int(s.i)); return shn_piece(a.xyz, vec2(s.q.y - a.w, s.q.x + 0.02) / EM) * EM;
}
float bodyOf(vec3 q) {
    float d = sdRoundBox(q - vec3(0.0, 0.0, 0.5 * (HI - REL)), vec3(0.5 * TH - 0.020, LEN, 0.5 * (HI - REL)), 0.045);
    // What the knives of the machine left on the ends, and the groove of the foot.
    float y = abs(q.y) - LEN;
    d = max(d, -sdRoundBox(vec2(y, q.z - 1.80), vec2(0.06, 0.035), 0.01));
    d = max(d, -sdRoundBox(vec2(y, q.z - 0.18), vec2(0.05, 0.10), 0.02));
    return d;
}
float columnOf(vec3 p, float yc, float count, float shown, bool shan) {
    if (shown < 0.001) return 30.0;
    float far_ = min(count, ceil(shown)) * TH, box = sdBox(p - vec3(0.5 * far_, yc, 1.2), vec3(0.5 * far_ + 0.1, LEN + 0.1, 1.3 + (shown < count ? 1.4 * airborne : 0.0)));
    if (box > 0.6) return box - 0.1;
    Slot s = slotOf(p, yc, count, shown);
    float d = bodyOf(s.q);
    if (s.q.z > HI - REL - 0.12 && d < 0.4) { float w = max(wordOf(s, shan), abs(s.q.x) - 0.5 * TH + 0.035); d = min(d, smax((w - 0.25 * (HI - s.q.z)) * 0.9, s.q.z - HI, 0.015)); }
    // The neighbor can be nearer than what is in this place.
    float wall = 0.5 * TH - abs(s.q.x) + 0.04;
    if (p.z > HI - REL - 0.15 && abs(s.q.x) < 0.5 * TH) d = min(d, s.i > ceil(shown) - 2.5 ? wall : max(wall, p.z - HI - 0.05));
    return d;
}
Stuff slugTop(Hit hit, Slot s, bool shan, float seed) {
    vec3 q = s.q, n = hit.n; float w = q.z > HI - REL - 0.3 ? max(wordOf(s, shan), abs(q.x) - 0.5 * TH + 0.035) : 1.0, top = smoothstep(HI - REL - 0.06, HI - REL + 0.02, q.z), face = smoothstep(0.012, -0.006, w) * smoothstep(HI - 0.06, HI - 0.02, q.z);
    vec3 e = vec3(0.5 * TH - abs(q.x), LEN - abs(q.y), HI - REL - q.z); float edge = min(min(max(e.x, e.y), max(abs(e.z), e.y)), max(e.x, abs(e.z)));
    float wear = smoothstep(0.075, 0.01, edge + 0.03 * W(q * 4.0 + seed)) * (0.45 + 0.6 * hash(vec2(s.i, seed)));
    float worn = clamp(max(face, wear), 0.0, 1.0);
    // Ink stays at the root of the letters.
    float ink = smoothstep(0.16, 0.02, w) * top * (1.0 - face) * 0.75 + 0.5 * top * (1.0 - face) * smoothstep(0.1, 0.4, F(vec3(q.yx * 1.2, s.i * 3.3 + seed)) * 1.2);
    vec2 tip = hash2(vec2(s.i * 1.7, seed + 8.0)) - 0.5; n = normalize(n + vec3(0.06 * tip.x, 0.05 * tip.y, 0.0) * step(0.6, n.z));
    BRUSH = mix(1.0, mix(0.9, 0.18, smoothstep(5.0, 11.0, hit.t)), step(0.6, n.z));
    Stuff m = lead(q + vec3(0.0, 0.0, s.i * 2.71), n, hit.t, worn, ink, abs(n.y) > 0.6 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0), seed + s.i * 0.37);
    m.color *= (0.70 + 0.60 * hash(vec2(s.i, seed + 4.0))) * mix(1.0, 0.80, top * (1.0 - face) * (1.0 - wear));
    m.rough = max(mix(m.rough, 0.30, face), 0.55 * smoothstep(0.006, 0.05, footprint(hit.t)));
    return m;
}
// The number of a piece, stamped on the end of its slug.
void stamp(inout Stuff m, Hit hit, Slot s, float id, float side) {
    if (abs(hit.n.y) < 0.6 || s.q.z > HI - REL) return;
    float k = 0.40; vec2 u = vec2(s.q.z - 1.0, s.q.x * side) / k; float w = number_(id, digitsOf(id), u) * k, f = footprint(hit.t) * 1.2;
    float in_ = smoothstep(f, -f, w - 0.006);
    vec2 g = vec2(number_(id, digitsOf(id), u + vec2(0.03, 0.0)) - number_(id, digitsOf(id), u - vec2(0.03, 0.0)), number_(id, digitsOf(id), u + vec2(0.0, 0.03)) - number_(id, digitsOf(id), u - vec2(0.0, 0.03)));
    m.color = mix(m.color, vec3(0.010, 0.0095, 0.009), in_ * 0.92); m.metal *= 1.0 - 0.8 * in_; m.rough = mix(m.rough, 0.6, in_);
    float rim = smoothstep(0.035, 0.0, abs(w)) * smoothstep(0.05, 0.012, footprint(hit.t));
    m.n = normalize(m.n - rim * 5.0 * vec3(g.y * side, 0.0, g.x));
}
`
export interface Galley extends Omit<Picture, 'glsl' | 'camera'> {
    camera: Cam
    /** how many slugs of each column are set; a slug that is not whole is still in the air */
    english?: N; shan: N
    /** 'qwen' has the numbers of the machine stamped in. The small cases ('none', 'one') have no numbers of their own. */
    which?: 'qwen' | 'none' | 'one'
    /** how much of the first slip has burnt away */
    burn?: N
    slips?: { text: string; line: string | null; at: [number, number, number]; lean: number; size?: number; /** how far over its place it is */ lift?: N }[]
    /** small plates of brass with a number, which stand beside the row */
    tags?: { text: string; at: [number, number]; high: number; lift: N }[]
    /** how high a piece is when it begins to land: 1, or less in a fast row */
    airborne?: N
    map?: string
}
export function galley(name: string, o: Galley) {
    const slips = o.slips ?? [], tags = o.tags ?? [], which = o.which ?? 'qwen', pieces = laid(which), own = which === 'qwen', count = own ? 33 : 40, english = own ? eng : few
    return picture(name, {
        reach: 0.6, far: 420, steps: 110, flat: true, ...o,
        uniforms: { shan: o.shan, english: o.english ?? count, burn: o.burn ?? -9, airborne: o.airborne ?? 1, ...Object.fromEntries(slips.map((s, i) => [`slipLift${i}`, s.lift ?? 0])), ...Object.fromEntries(tags.map((s, i) => [`tagLift${i}`, s.lift])), ...o.uniforms },
        textures: {
            eng: english.texture, dig: dig.texture, shn: shn.texture, shanAt: numbers(pieces), engId: numbers((own ? shapes.english.ids : [0]).map((i) => [i, 0])), shanId: numbers((own ? shapes.shan.ids : [0]).map((i) => [i, 0])),
            ...Object.fromEntries(slips.map((s, i) => [`slip${i}`, letters(s.text, { font: CASLON, weight: 700, size: s.size ?? 1.75, tracking: 0.01 })])), ...Object.fromEntries(tags.map((s, i) => [`tag${i}`, letters(s.text, { font: CASLON, weight: 700, size: s.high * 0.36 })])), ...Object.fromEntries(slips.flatMap((s, i) => (s.line === null ? [] : [[`line${i}`, letters(s.line, { font: CASLON, weight: 400, size: 0.40, tracking: 0.01 })]]))), ...o.textures,
        },
        glsl: `${english.glsl}${dig.glsl}${shn.glsl}${GALLEY}
        const float EY = 6.1, SY = -2.15, GY = 1.35, COUNT = ${pieces.length}.0;
        const float SLIPW = 2.7, SLIPH = 2.35;
        float burnt(vec2 u) { return burn + 0.8 * F(vec3(u * 0.55, 0.3)) + 0.10 * W(vec3(u * 4.0, 0.7)) - (SLIPH - u.y) - 0.18 * u.x; }
        ${slips.map((s, i) => `vec3 toSlip${i}(vec3 p) { vec3 q = p - vec3(${s.at.map((v) => v.toFixed(3)).join(', ')}) - vec3(0.0, 0.0, slipLift${i}); float c = cos(float(${s.lean.toFixed(3)})), k = sin(float(${s.lean.toFixed(3)})); return vec3(-q.y, q.z * c + q.x * k, -q.x * c + q.z * k); }
        float slipZ${i}(vec2 u) { return 0.05 * u.y * u.y - 0.028 * u.x * u.x + 0.03 * sin(u.x * 1.1 + u.y * 0.8 + ${i}.0); }
        float slipOf${i}(vec3 p) {${i === 0 ? ' if (burn > 8.5) return 50.0;' : ''} vec3 q = toSlip${i}(p) - vec3(0.0, SLIPH, 0.0); float box = sdBox(q, vec3(SLIPW + 0.15, SLIPH + 0.15, 0.6)); if (box > 0.2) return box; float e = sdRoundBox(q.xy, vec2(SLIPW, SLIPH), 0.01) + 0.02 * W2(vec3(q.xy * 4.0, 0.0));${i === 0 ? ' if (burn > -8.0) e = max(e, min(burnt(q.xy), 0.3));' : ''} return max(abs(q.z - slipZ${i}(q.xy)) - 0.012, e) * 0.8; }`).join('\n')}
        ${tags.map((s, i) => `vec3 toTag${i}(vec3 p) { vec3 q = p - vec3(${s.at[0].toFixed(2)}, ${s.at[1].toFixed(2)}, ${(s.high * 0.72).toFixed(2)} + tagLift${i}); return vec3(-q.y, q.z, -q.x); }
        float tagOf${i}(vec3 p) { vec3 q = toTag${i}(p); return min(sdRoundBox(q, vec3(${(s.high * 0.60).toFixed(3)}, ${(s.high * 0.28).toFixed(3)}, 0.05), 0.02), sdRoundBox(q + vec3(0.0, ${(s.high * 0.48).toFixed(3)}, 0.0), vec3(0.06, ${(s.high * 0.25).toFixed(3)}, 0.04), 0.02)); }`).join('\n')}
        float block(vec3 p) {
            float d = min(columnOf2(p, EY, ${count}.0, english), columnOf2(p, SY, COUNT, shan));
            ${slips.map((_, i) => `d = min(d, slipOf${i}(p));`).join(' ')}
            return d;
        }
        vec2 map(vec3 p) {
            vec2 m = vec2(columnOf(p, EY, ${count}.0, english, false), 1.0);
            m = near2(m, vec2(columnOf(p, SY, COUNT, shan, true), 2.0));
            if (!FIRST) m = near2(m, vec2(p.z, 3.0));
            float g = sdRoundBox(p - vec3(440.0, GY, 0.55), vec3(450.0, 0.52, 0.55), 0.03); g = min(g, sdRoundBox(p - vec3(440.0, SY - LEN - 0.35, 0.8), vec3(450.0, 0.22, 0.8), 0.05)); g = min(g, sdRoundBox(p - vec3(440.0, EY + LEN + 0.35, 0.8), vec3(450.0, 0.22, 0.8), 0.05)); m = near2(m, vec2(g, 4.0));
            ${slips.map((s) => `m = near2(m, vec2(sdRoundBox(p - vec3(${(s.at[0] + 0.5).toFixed(2)}, ${s.at[1].toFixed(2)}, ${(s.at[2] / 2 - 0.02).toFixed(2)}), vec3(0.7, 2.3, ${(s.at[2] / 2).toFixed(2)}), 0.05), 5.0));`).join(' ')}
            ${slips.map((_, i) => `m = near2(m, vec2(slipOf${i}(p), ${10 + i}.0));`).join(' ')}
            ${tags.map((_, i) => `m = near2(m, vec2(tagOf${i}(p), ${20 + i}.0));`).join(' ')}
            ${o.map ?? ''}
            return m;
        }
        vec3 extra(vec3 p, vec3 n) { return vec3(0.0); }
        vec3 plain(vec3 p, vec3 n, float id) {
            vec3 e = falling(p, vec3(0.0, 0.0, 1.0), 0.6, 0.6, 0.7);
            return id < 2.5 ? vec3(0.16) * e : id < 3.5 ? vec3(0.05) * e : id < 4.5 ? vec3(0.30, 0.20, 0.08) * e : vec3(0.6, 0.53, 0.40) * e;
        }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p;
            if (hit.id < 1.5) { Slot s = slotOf(p, EY, ${count}.0, english); Stuff m = slugTop(hit, s, false, 1.0); ${own ? 'stamp(m, hit, s, engId(int(s.i)).x, hit.n.y > 0.0 ? 1.0 : -1.0);' : ''} return m; }
            if (hit.id < 2.5) { Slot s = slotOf(p, SY, COUNT, shan); Stuff m = slugTop(hit, s, true, 2.0); ${own ? 'stamp(m, hit, s, shanId(int(s.i)).x, hit.n.y > 0.0 ? 1.0 : -1.0);' : ''} return m; }
            if (hit.id < 3.5) return steel(p, hit.n, hit.t);
            if (hit.id < 4.5) {
                Stuff m = brass(p, hit.n, hit.t, 0.5);
                if (hit.n.z > 0.6 && abs(p.y - GY) < 0.6) {
                    // The gauge: a line for each slug, and each tenth has its number.
                    float i = p.x / TH, f = footprint(hit.t), k = floor(i / 10.0 + 0.5) * 10.0, line = abs(fract(i + 0.5) - 0.5) * TH, ten = abs(i - k) * TH, y = p.y - GY;
                    float cut = smoothstep(0.075 + f, 0.05, line) * step(0.22, y) * step(0.0, i) + smoothstep(0.10 + f, 0.07, ten) * step(-0.1 + 0.4 * step(0.5, k), y) * step(-0.5, i);
                    if (k > 0.5) { float h = 0.78, w = number_(k, digitsOf(k), vec2(-(y + 0.12), p.x - k * TH - 0.50) / h) * h; cut = max(cut, smoothstep(f, -f, w - 0.004)); }
                    cut = clamp(cut, 0.0, 1.0);
                    m.color = mix(m.color, vec3(0.014, 0.011, 0.008), cut * 0.92); m.rough = mix(m.rough, 0.55, cut); m.metal *= 1.0 - 0.8 * cut;
                }
                return m;
            }
            ${tags.map((s, i) => `if (hit.id > ${19.5 + i} && hit.id < ${20.5 + i}) { vec3 q = toTag${i}(p); Stuff m = paper(vec3(q.xy, 0.0), hit.n, hit.t); float d = tag${i}(q.xy), f = footprint(hit.t), k = smoothstep(f, -f, d); m.color = mix(m.color, vec3(0.013), k); m.glow = m.color * falling(p, -hit.n, 1.0, 1.0, 0.6) * 0.30 * (1.0 - k); return m; }`).join('\n            ')}
            if (hit.id < 9.0) { Stuff m = oak(p, hit.n, hit.t, 1.0); m.color *= 0.35; return m; }
            ${slips.map((s, i) => `if (hit.id < ${10.5 + i}) { vec3 q = toSlip${i}(p) - vec3(0.0, SLIPH, 0.0); Stuff m = paper(vec3(q.xy, 0.0), hit.n, hit.t); float w = min(slip${i}(q.xy - vec2(0.0, 0.10)), ${s.line === null ? 'max(shn_px(vec2(304.0 + q.x * 118.0, 99.0 - 12.0 - (q.y - 1.72) * 118.0)) / 118.0, max(abs(q.x) - 2.3, abs(q.y - 1.72) - 0.45))' : `line${i}(q.xy - vec2(0.0, 1.66))`}), f = footprint(hit.t), k = smoothstep(f, -f, w - 0.02 * (F(vec3(q.xy * 9.0, 0.0)) * 1.2)) * (0.97 + 0.08 * (F(vec3(q.xy * 5.0, 0.0)) * 1.2)); m.color = mix(m.color, vec3(0.014, 0.013, 0.013), clamp(k, 0.0, 1.0)); m.rough = mix(m.rough, 0.5, k);${i === 0 ? ' if (burn > -8.0) { float b = -burnt(q.xy), ch = smoothstep(0.42, 0.05, b + 0.1 * W(vec3(q.xy * 6.0, 0.0))), br = smoothstep(1.3, 0.2, b); m.color = mix(m.color, vec3(0.16, 0.075, 0.03), br * 0.8); m.color = mix(m.color, vec3(0.010, 0.008, 0.007), ch); k = max(k, ch); m.glow = vec3(1.0, 0.30, 0.04) * 5.0 * smoothstep(0.10, 0.0, b) * (0.5 + 0.8 * max(0.0, W(vec3(q.xy * 7.0, time * 1.5)) + 0.3)); } if (burn < -8.0) ' : ' '}m.glow = m.color * falling(p, -hit.n, 1.0, 1.0, 0.6) * 0.30 * (1.0 - k); return m; }`).join('\n            ')}
            { Stuff m = oak(p, hit.n, hit.t, 1.0); m.color *= 0.35; return m; }
        }`.replace('float block(vec3 p) {', `float columnOf2(vec3 p, float yc, float count, float shown) { float l = min(count, shown) * TH; if (shown < 0.001) return 30.0; return sdBox(p - vec3(0.5 * l, yc, 1.1), vec3(0.5 * l, LEN, 1.1)); }
        float block(vec3 p) {`),
        after: o.after,
    })
}
