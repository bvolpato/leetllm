// Splinters of glass in space: they fly off the wall, some of them past the lens.
import { numbers } from 'vizmatic/stage'
import type { V3 } from './air'

export interface Piece { at: V3; right: V3; up: V3; size: number; a: number; color: V3; seed: number }
export function pieces(make: (t: number) => readonly Piece[], most = 72) {
    let last: { t: number; data: Float32Array; n: number } | null = null
    const at = (t: number) => {
        if (last?.t === t) return last
        const data = new Float32Array(most * 16), list = make(t).slice(0, most)
        list.forEach((p, i) => data.set([...p.at, p.size, ...p.right, p.a, ...p.up, p.seed, ...p.color, 0], i * 16))
        return last = { t, data, n: list.length }
    }
    return { textures: { piece: (t: number) => numbers(at(t).data, { size: [4, most], channels: 4, smooth: false }) }, uniforms: { pieceN: (t: number) => at(t).n } }
}
/** The turned axes of a splinter. */
export const spin = (a: number, b: number): { right: V3; up: V3 } => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return { right: [ca, sa * sb, sa * cb], up: [0, cb, -sb] } }
export const PIECES = `
vec3 pieceLight(vec3 o, vec3 d, float far_, inout float keep_) {
    vec3 c = vec3(0.0); int n = int(pieceN + 0.5);
    for (int i = 0; i < n; i++) {
        vec4 A = texelFetch(piece, ivec2(0, i), 0); vec3 w = A.xyz - o; float al = dot(w, d); if (al < 0.4 || dot(w, w) - al * al > A.w * A.w * 1.6) continue;
        vec4 B = texelFetch(piece, ivec2(1, i), 0), C = texelFetch(piece, ivec2(2, i), 0), D = texelFetch(piece, ivec2(3, i), 0); vec3 nn = normalize(cross(B.xyz, C.xyz)); float k = dot(nn, d); if (abs(k) < 2e-3) continue; float t = dot(w, nn) / k; if (t < 0.3 || t > far_) continue;
        vec3 q3 = d * t - w; vec2 q = vec2(dot(q3, B.xyz), dot(q3, C.xyz)) / A.w; float s = C.w, dd = max(max(abs(q.x) - 0.92, abs(q.y) - 0.62), max(dot(q, vec2(0.8, 0.6)) - 0.42 - 0.35 * fract(s * 3.17), dot(q, vec2(-0.5, 0.86)) - 0.34 - 0.3 * fract(s * 7.71))), px = footprint(t) / A.w + 0.01, m = smoothstep(px, -px, dd) * B.w;
        float spark = pow(max(dot(reflect(d, nn), normalize(vec3(0.5, -0.3, 0.8))), 0.0), 18.0), edge = smoothstep(-0.20, 0.0, dd); keep_ *= 1.0 - 0.45 * m; c += m * (D.rgb * (0.30 + 0.9 * edge + 0.25 * abs(dot(nn, normalize(vec3(0.4, -0.5, 0.75))))) + vec3(1.0, 0.96, 0.88) * spark * 1.1 * min(1.0, al * 0.12));
    }
    return c;
}
`
