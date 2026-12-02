// Ten sorts of one word, which are cast together pair by pair: a seam glows, and then it is gone. Or a slug that is cut: the other way around.
import { LOWER, SORT, sorts } from './stick'

/** Where the row is, and the state of each seam: how open (cm), how much of the seam is gone (1 is all), how hot. */
export interface Seams { open: (j: number, t: number) => number; gone: (j: number, t: number) => number; hot: (j: number, t: number) => number }
export function row(word: string, seams: Seams, at: [number, number, number], yaw = 0) {
    const list = sorts(word), n = list.length
    const places = (t: number): [number, number, number, number][] => {
        let x = 0
        const out = list.map((s, i): [number, number, number, number] => { if (i) x += seams.open(i - 1, t); return [s.x + x, s.half, s.letter, 0] })
        return out.map((p) => [p[0] - x / 2, p[1], p[2], p[3]])
    }
    const state = (t: number): [number, number, number, number][] => Array.from({ length: n + 1 }, (_, j) => (j === 0 || j === n ? [0, 0, 0, 0] : [seams.open(j - 1, t), seams.gone(j - 1, t), seams.hot(j - 1, t), 0]))
    return {
        uniforms: { row: places, seam: state }, textures: { low: LOWER.texture },
        before: `${LOWER.glsl}${SORT}
        vec3 toRow(vec3 p) { vec3 q = p - vec3(${at.map((v) => v.toFixed(3)).join(', ')}); q.xy = turn(q.xy, float(${(-yaw).toFixed(4)})); return q; }
        int sortAt(float x) { int k = 0; for (int i = 1; i < ${n}; i++) if (x > row[i].x - row[i].y - 0.5 * seam[i].x) k = i; return k; }
        float rowOf(vec3 p) {
            vec3 q = toRow(p); float ex = row[${n - 1}].x + row[${n - 1}].y; float far = sdBox(q - vec3(0.0, 0.0, 1.25), vec3(ex + 0.05, DEEP + 0.05, 1.25)); if (far > 0.5) return far;
            int i = sortAt(q.x); vec4 s = row[i], a = seam[i], b = seam[i + 1];
            // A seam that is gone: the body goes on over it.
            float l = 0.03 * a.y, r = 0.03 * b.y; vec3 k = q - vec3(s.x + 0.5 * (r - l), 0.0, 0.0);
            float d = sortOf2(k, s.y + 0.5 * (l + r), s.z, 0.5 * (r - l), 1.0 - max(a.y * step(k.x, 0.0), b.y * step(0.0, k.x)));
            // The other side of an open seam.
            return d;
        }
        float seamHeat(vec3 q) { float T = 0.0; for (int j = 1; j < ${n}; j++) { float x = row[j].x - row[j].y - 0.5 * seam[j].x; T = max(T, seam[j].z * exp(-abs(q.x - x) * 4.5)); } return T; }
        Stuff rowStuff(Hit hit) {
            vec3 q = toRow(hit.p); int i = sortAt(q.x); vec4 s = row[i]; Hit h2 = hit; h2.n.xy = turn(hit.n.xy, float(${(-yaw).toFixed(4)}));
            Stuff m = sortStuff(h2, q - vec3(s.x, 0.0, 0.0), s.y, s.z, 0.0, float(i) + 11.0); float T = seamHeat(q) * (0.85 + 0.3 * W(q * 4.0)); m.glow = glowOf(T); m.n.xy = turn(m.n.xy, float(${yaw.toFixed(4)})); return m;
        }
        vec3 rowLight(vec3 p, vec3 n) { vec3 sum = vec3(0.0), q = toRow(p); for (int j = 1; j < ${n}; j++) { float hot = seam[j].z; if (hot < 0.02) continue; vec3 d = vec3(row[j].x - row[j].y, 0.0, 1.4) - q; float l2 = dot(d, d); sum += vec3(1.0, 0.27, 0.035) * hot * hot * max(0.15 + dot(n, d / sqrt(l2)), 0.0) / (0.6 + l2); } return sum * 1.1; }
        `,
    }
}
