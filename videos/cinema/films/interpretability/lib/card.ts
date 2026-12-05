// The card: paper, pencil on its front, a thread, drops at its lower edge, and green ink on its back.
import { group, letters, rect, text } from 'vizmatic/stage'
import type { Part } from './near'
import { HAND, type N } from './world'

export interface Card {
    /** How far the card has turned on its thread, in radians, and how it leans. */
    turn?: N; lean?: N
    /** The hole over the water. */
    hang?: N
    /** Two lines of pencil, and a small number. */
    front?: [string, string, string]
    /** How high its capitals are. */
    size?: number
    /** What the machine says, one after the other: the lines, how many lines of each are written, and how much is left of it. */
    back?: { rows: [string, string][]; size: number; written: N; left?: N }[]
    /** The second line is written by a hand: its pieces of lines, and how many are there. */
    writing?: { pieces: [number, number, number, number][]; count: N; at?: number }
    /** How far away the card is, for one that flies off. */
    off?: (t: number) => [number, number, number]
}
export const WIDE = 0.150, TALL = 0.098
// Rows of words, in units of 1000 for the size of the text: 789 is a capital of this font. The wire hangs before the gap in the middle.
const CAP = 789, LEAD = 1290, GAP = 640, HIGH_ = 4000
function saying(rows: [string, string][]) {
    const at = (i: number) => (i - (rows.length - 1) / 2) * LEAD
    // Two specks off the paper keep the middle of the shape at the middle of the paper.
    return group(...rows.flatMap(([l, r], i) => [...(l ? [text(l, { size: 1000, font: HAND, color: '#000', anchor: 'right' }).at(-GAP, at(i))] : []), ...(r ? [text(r, { size: 1000, font: HAND, color: '#000', anchor: 'left' }).at(GAP, at(i))] : [])]),
        rect(2, 2, { fill: '#000', stroke: null }).at(-12000, -HIGH_ + 1), rect(2, 2, { fill: '#000', stroke: null }).at(12000, HIGH_ - 1))
}
const num = (v: number) => v.toFixed(4)
export function card(o: Card): Part {
    const pencil = (text: string, size: number) => letters(text, { font: HAND, size, fat: size * 0.022 })
    const [a, b, c] = o.front ?? ['The Golden Gate', 'Bridge', '28004'], back = o.back ?? []
    return {
        uniforms: { yaw: o.turn ?? 0.22, lean: o.lean ?? 0.03, hang: o.hang ?? 0.114, gone: o.off ?? [0, 0, 0], pieces_: o.writing?.count ?? 0, ...Object.fromEntries(back.flatMap((k, i) => [[`said${i}`, k.written], [`left${i}`, k.left ?? 1]])) },
        textures: { ...(o.writing ? { strokes: o.writing.pieces } : {}), first: pencil(a || '.', o.size ?? 0.0132), second: pencil(b || '.', 0.0132), small: pencil(c || '.', 0.0062), ...Object.fromEntries(back.map((k, i) => [`says${i}`, letters(saying(k.rows), { size: 2 * HIGH_ * k.size / CAP, fat: k.size * 0.02 })])) },
        glsl: `
        const vec2 HALF = vec2(${num(WIDE / 2)}, ${num(TALL / 2)});
        // The paper: x to the right, z up, y to the back. Its upper edge has the hole.
        vec3 toCard(vec3 p) {
            vec3 q = p - vec3(POST, hang) - gone;
            q.xy = turn(q.xy, -yaw);
            q.y += 0.0042;
            q.xz = turn(q.xz, lean);
            q.z += HALF.y - 0.0085;
            float u = q.x + 0.012, v = q.z / HALF.y, corner = dot(q.xz - vec2(-0.052, -HALF.y), vec2(-0.62, -0.78)) - 0.0005 * noise(q.xz * 60.0);
            q.y += 0.42 * max(0.0, corner + 0.0026);
            q.y -= 2.3 * u * u * (1.0 - 0.35 * v) - 0.013 * smoothstep(-0.1, -1.0, v) * smoothstep(0.1, 1.0, q.x / HALF.x)
                - (abs(q.y) < 0.02 && sdBox(q.xz, HALF) < 0.006 ? 0.0016 * noise(q.xz * 16.0) + 0.0005 * noise(q.xz * 55.0) : 0.0);
            return q;
        }
        float paper(vec3 q) {
            float edge = sdBox(q.xz, HALF - 0.0022) - 0.0022 + 0.00022 * noise(q.xz * 260.0) + 0.0005 * noise(q.xz * 42.0);
            // A corner is bruised.
            edge = max(edge, dot(q.xz - vec2(HALF.x, -HALF.y), vec2(0.7071, -0.7071)) + 0.0032 + 0.0006 * noise(q.xz * 300.0));
            float ring = length(q.xz - vec2(0.0, HALF.y - 0.0085));
            edge = max(edge, 0.0030 - ring);
            vec2 w = vec2(edge, abs(q.y) - 0.00042);
            float d = min(max(w.x, w.y), 0.0) + length(max(w, 0.0));
            // A ring of paper keeps the hole from tearing.
            vec2 v = vec2(max(ring - 0.0068, 0.0030 - ring), abs(q.y) - 0.00075);
            return min(d, min(max(v.x, v.y), 0.0) + length(max(v, 0.0)));
        }
        float strand(vec3 p, vec3 a, vec3 b, float r) {
            vec3 q = p - a, e = b - a;
            float h = clamp(dot(q, e) / dot(e, e), 0.0, 1.0), d = length(q - e * h);
            vec3 m = q - e * h;
            return d - r * (1.0 + 0.16 * sin(h * length(e) * 5200.0 + 2.0 * atan(m.x, m.y + m.z)));
        }
        float thread(vec3 p) {
            vec3 k = p - vec3(POST, hang + 0.024);
            float far = length(k * vec3(1.0, 1.0, 0.42)) - 0.0125;
            if (far > 0.006) return far;
            float d = 1.0;
            // Three turns around the wire, and a knot before it.
            for (int i = 0; i < 3; i++) {
                vec3 q = k - vec3(0.0, 0.0, 0.0012 * float(i - 1));
                q.yz = turn(q.yz, 0.16 * float(i - 1) + 0.1);
                d = min(d, length(vec2(length(q.xy) - 0.00225, q.z)) - 0.00058 * (1.0 + 0.16 * sin(atan(q.x, q.y) * 9.0 + atan(q.z, length(q.xy) - 0.00225) * 2.0)));
            }
            float y = mod(yaw + 1.5708, 3.14159) - 1.5708;
            vec3 n = vec3(sin(y), -cos(y), 0.0) * 0.0032, e = vec3(cos(y), sin(y), 0.0);
            d = smin(d, length((k - n) * vec3(1.0, 1.0, 0.8)) - 0.00135 + 0.0002 * noise(k * 1800.0), 0.0006);
            vec3 h = vec3(0.0, 0.0, -0.024) + n * 1.3;
            if (length(gone) < 0.01) {
                d = min(d, strand(k, n + e * 0.0005, h + e * 0.0012 + vec3(0.0, 0.0, 0.0005), 0.00056));
                d = min(d, strand(k, n - e * 0.0006, h - e * 0.0010 - n * 0.9, 0.00056));
            }
            // Its two ends.
            vec3 one = n + e * 0.0040 + vec3(0.0, -0.001, 0.0016), two = n - e * 0.0034 + vec3(0.0, -0.0012, 0.0006), three = n + e * 0.0068 + vec3(0.0, -0.0010, 0.0003), four = n - e * 0.0052 + vec3(0.0, -0.0010, -0.0022);
            d = smin(d, strand(k, n, one, 0.00050), 0.0003);
            d = smin(d, strand(k, one, three, 0.00048), 0.0006);
            d = min(d, strand(k, three, n + e * 0.0083 + vec3(0.0, -0.0010, -0.0022), 0.00036));
            d = smin(d, strand(k, n, two, 0.00050), 0.0003);
            d = smin(d, strand(k, two, four, 0.00048), 0.0006);
            d = min(d, strand(k, four, n - e * 0.0060 + vec3(0.0, -0.0006, -0.0052), 0.00036));
            return d * 0.9;
        }
        // What hangs from the lower edge of the card.
        float hung(vec3 q) {
            vec3 a = q - vec3(0.058, 0.0, -HALF.y - 0.0012), b = q - vec3(-0.021, 0.0, -HALF.y - 0.0006);
            a.z *= a.z > 0.0 ? 0.62 : 1.0; b.z *= b.z > 0.0 ? 0.6 : 1.0;
            return min(length(a) - 0.0027, length(b) - 0.0016);
        }
        // Graphite on paper that has a tooth: a soft pencil, a hand that presses here and there, and a faint shine.
        float graphite(vec2 q, float d, float tooth) {
            float press = 0.92 + 0.28 * noise(q * vec2(90.0, 60.0)), grain = noise(q * 4300.0) + 0.8 * noise(q * 2100.0 + 5.0) + 0.5 * tooth;
            float core = smoothstep(0.00042, -0.00045, d + 0.00026 * noise(q * 2600.0));
            return min(1.0, press * core * smoothstep(-0.95, 0.25, grain + 0.55 * press * core - 0.1) * 1.06);
        }
        ${back.map((k, i) => {
            const pitch = LEAD * k.size / CAP
            return `
        float ink${i}(vec2 u, float cloud) {
            float d = says${i}(u) + 0.00022 * noise(u * 900.0) + 0.00010 * noise(u * 2600.0);
            float row = floor(${num(k.rows.length / 2)} - u.y / ${num(pitch)}), order = row + (u.x + 0.075) / 0.150;
            // It comes up in the paper, darker at its edges, and spreads a little.
            float on = smoothstep(0.05, -0.03, order - said${i}) * step(0.001, said${i});
            float run_ = smoothstep(0.0, 0.0012, -d);
            return left${i} * on * (smoothstep(0.00028, -0.00022, d) * (0.80 + 0.20 * (1.0 - run_)) + 0.10 * smoothstep(0.0020, 0.0, d + 0.0007 * cloud));
        }`
        }).join('')}
        vec3 paperLight(vec3 p, vec3 n, vec3 d) {
            vec3 q = toCard(p);
            float front_ = step(q.y, 0.0);
            float cloud = fbm(q.xz * 120.0, 4), tooth = fbm(q.xz * 1500.0, 3), fiber = noise(vec2(q.x * 900.0 + 3.0 * noise(q.xz * 200.0), q.z * 160.0));
            vec3 tint = vec3(0.86, 0.825, 0.745) * (1.0 + 0.05 * tooth + 0.03 * fiber);
            // Water came up from its lower edge one day, and left its line.
            float tide = q.z + HALF.y - 0.020 - 0.012 * noise(q.xz * 26.0 + 4.0) - 0.006 * noise(q.xz * 80.0) - 0.020 * smoothstep(0.02, 0.07, q.x);
            float wet = smoothstep(0.0012, -0.0012, tide - 0.002 + 0.012 * smoothstep(0.0, -0.06, q.x));
            tint *= 1.0 - 0.10 * smoothstep(0.0022, 0.0, abs(tide)) * smoothstep(-0.004, 0.0, tide);
            tint *= mix(vec3(1.0), vec3(0.72, 0.70, 0.66), wet * 0.75);
            tint *= 1.0 - 0.35 * smoothstep(0.62, 0.78, noise(q.xz * 420.0)) * smoothstep(0.1, 0.5, noise(q.xz * 60.0));
            // Fibers of the rag, and the fold of a corner.
            vec2 hairs = q.xz + 0.0016 * vec2(noise(q.xz * 320.0), noise(q.xz * 320.0 + 7.0));
            float hair = smoothstep(0.035, 0.0, abs(noise(hairs * vec2(210.0, 330.0)))) * smoothstep(0.25, 0.6, noise(q.xz * 75.0 + 3.0)) + smoothstep(0.03, 0.0, abs(noise(hairs * vec2(420.0, 170.0) + 9.0))) * smoothstep(0.3, 0.6, noise(q.xz * 60.0 + 13.0));
            tint *= 1.0 - 0.10 * hair;
            float fold_ = dot(q.xz - vec2(-0.052, -HALF.y), vec2(-0.62, -0.78)) + 0.0026 - 0.0005 * noise(q.xz * 60.0);
            tint *= 1.0 - 0.28 * smoothstep(0.0005, 0.0, abs(fold_)) * (0.6 + 0.4 * noise(q.xz * 900.0));
            // The grip of a wet thumb.
            vec2 g = (q.xz - vec2(0.052, 0.020)) * vec2(1.0, 0.75);
            tint *= 1.0 - 0.10 * exp(-dot(g, g) / 0.00016) * (0.6 + 0.4 * sin((length(q.xz - vec2(0.050, 0.004)) + 0.001 * noise(q.xz * 150.0)) * 5200.0));
            vec2 u = turn(q.xz, -0.035);
            float lead_ = 0.0, ink_ = 0.0;
            if (front_ > 0.5) {
                ${a ? 'lead_ = graphite(q.xz, first(u - vec2(-0.002, 0.0095)), tooth);' : ''}
                ${o.writing ? `if (abs(u.y - (${num(o.writing.at ?? -0.0165)})) < 0.026) { float k = 1.0; for (int i = 0; i < int(pieces_ + 0.5); i++) { vec4 s = strokes(i); k = min(k, sdSegment(u, s.xy, s.zw)); } lead_ = max(lead_, graphite(q.xz, k - 0.00056, tooth)); }` : b ? 'lead_ = max(lead_, graphite(q.xz, second(u - vec2(-0.004, -0.0165)), tooth));' : ''}
                ${c ? 'lead_ = max(lead_, 0.8 * graphite(q.xz, small(u - vec2(0.053, 0.0375)), tooth));' : ''}
                // A line that was drawn to write on, and rubbed out.
                lead_ = max(lead_, 0.16 * smoothstep(0.0003, 0.0, abs(u.y + 0.0009 * noise(u.xx * 9.0) - 0.0012)) * smoothstep(-0.2, 0.4, tooth + 0.2) * smoothstep(0.068, 0.060, abs(u.x)));
            } else {
                vec2 w = vec2(-q.x, q.z + 0.004);
                ${back.map((_, i) => `ink_ = max(ink_, ink${i}(w, cloud));`).join(' ')}
                // The pencil of the front shows through, faintly and from behind.
                ${a ? 'tint *= 1.0 - 0.05 * smoothstep(0.0006, -0.0006, first(u - vec2(-0.002, 0.0095)));' : ''}
            }
            vec3 nn = normalize(n + 0.10 * vec3(noise(q.xz * 1500.0), noise(q.xz * 1500.0 + 5.0), noise(q.xz * 1500.0 + 9.0)));
            float s = dot(nn, toSun);
            // The shadow of the wire comes through from behind.
            float off = abs((p.x - POST.x) * toSun.y - (p.y - POST.y) * toSun.x) / length(toSun.xy), pole = 0.62 * smoothstep(0.0032, 0.0006, off + 0.0006 * cloud) * step(length(gone), 0.01);
            float through_ = max(0.0, -s) * (0.50 + 0.22 * cloud) * (1.0 - pole) * mix(1.0, 1.35, wet);
            float lid = length(q.xz - vec2(0.0, HALF.y - 0.004)) < 0.022 ? occlusion(p + n * 0.0004, n, 0.006) : 1.0;
            vec3 c = tint * (1.10 * around_(normalize(nn + vec3(0.0, -0.1, 0.25))) * lid + SUNRAY * 1.9 * dim * max(0.0, s));
            c += tint * vec3(1.0, 0.93, 0.80) * 1.45 * dim * through_;
            vec3 lead = vec3(0.016, 0.0165, 0.019) + 0.060 * mist(reflect(d, nn)) * (0.4 + 0.6 * tooth) + SUNRAY * 0.5 * dim * pow(max(0.0, dot(reflect(d, nn), toSun)), 8.0);
            c = mix(c, lead * (0.9 + 0.5 * through_), lead_ * 0.95);
            c = mix(c, vec3(0.010, 0.085, 0.040) * (0.35 + 1.3 * around_(nn) + 1.0 * through_), clamp(ink_, 0.0, 1.0) * 0.94);
            // The wire throws its color on the paper when it sounds.
            return mix(c, c * vec3(1.0, 0.42, 0.34), lit(p.z) * 0.62 * exp(-q.x * q.x / 0.00006));
        }
        `,
        map: `
            e = thread(p); if (e < m.x) m = vec2(e, 2.0);
            { vec3 c = toCard(p); float box = sdBox(c, vec3(HALF.x, 0.02, HALF.y) + 0.004);
              if (box > 0.012) { if (box < m.x) m = vec2(box, 3.0); }
              else { e = paper(c) * 0.8; if (e < m.x) m = vec2(e, 3.0); e = hung(c); if (e < m.x) m = vec2(e, 4.0); } }`,
        bound: `
            { vec3 q = o - vec3(POST, hang) - gone, e = d;
              q.xy = turn(q.xy, -yaw); e.xy = turn(e.xy, -yaw); q.xz = turn(q.xz, lean); e.xz = turn(e.xz, lean);
              q.z += HALF.y - 0.0085 + 0.002; q.y -= 0.0045;
              vec3 m = 1.0 / e, n0 = -m * q - abs(m) * vec3(HALF.x + 0.003, 0.0165, HALF.y + 0.0045), n1 = n0 + 2.0 * abs(m) * vec3(HALF.x + 0.003, 0.0165, HALF.y + 0.0045);
              float from = max(max(n0.x, n0.y), n0.z), to = min(min(n1.x, n1.y), n1.z);
              if (to > max(from, 0.0)) { t = min(t, from); end = max(end, to); } }`,
        light: `
            if (h.id < 2.5) {
                vec3 c = vec3(0.60, 0.56, 0.49) * (0.75 * around_(normalize(h.n + vec3(0.0, 0.0, 0.3))) + SUNRAY * dim * (1.2 * max(0.0, dot(h.n, toSun)) + 0.35 * max(0.0, 0.5 - 0.5 * dot(h.n, toSun)))) * occlusion(h.p, h.n, 0.003);
                return c * (0.8 + 0.4 * noise(h.p * 3000.0)) * mix(vec3(1.0), vec3(1.0, 0.45, 0.35), lit(hang + 0.024) * 0.7 * smoothstep(0.008, 0.002, length(h.p.xy - POST)));
            }
            if (h.id < 3.5) return paperLight(h.p, h.n, d);`,
    }
}
