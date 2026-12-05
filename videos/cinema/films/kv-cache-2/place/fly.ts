// Words of light in space: they lift off the page, fly, and fall. Each is a plate of letters that a pose places.
import { letters, numbers } from 'vizmatic/stage'
import type { V3 } from './air'

export interface FlyPose { at: V3; right: V3; up: V3; size: number; a: number; glow: number }
export function flight(words: readonly string[], pose: (i: number, t: number) => FlyPose | null, wide: (text: string) => number, font: 'serif' | 'sans' = 'serif') {
    const list = [...new Set(words)], half = words.map((w) => wide(w) / 200 * 1.36 + 0.05)
    let last: { t: number; data: Float32Array; n: number } | null = null
    const at = (t: number) => {
        if (last?.t === t) return last
        const data = new Float32Array(words.length * 16)
        let n = 0
        words.forEach((w, i) => { const p = pose(i, t); if (!p || p.a < 0.01) return; data.set([...p.at, p.size, ...p.right, p.a, ...p.up, p.glow, list.indexOf(w), half[i]!, 0, 0], n++ * 16) })
        return last = { t, data, n }
    }
    let sheet: ReturnType<typeof letters> | null = null
    return { textures: { flyWord: () => (sheet ??= letters(list, { font, weight: font === 'serif' ? 600 : 700, size: 1, detail: 2048, fat: 0.01 })), fly: (t: number) => numbers(at(t).data, { size: [4, words.length], channels: 4, smooth: false }) }, uniforms: { flyN: (t: number) => at(t).n } }
}
/** The light of the words on a ray, in front of a distance. */
export const FLY = `
vec3 flyLight(vec3 o, vec3 d, float far_, inout float cover_) {
    vec3 c = vec3(0.0); int n = int(flyN + 0.5);
    for (int i = 0; i < n; i++) {
        vec4 A = texelFetch(fly, ivec2(0, i), 0), D = texelFetch(fly, ivec2(3, i), 0); vec3 w_ = A.xyz - o; float along = dot(w_, d); if (dot(w_, w_) - along * along > A.w * A.w * ((D.y + 0.5) * (D.y + 0.5) + 1.3)) continue; vec4 B = texelFetch(fly, ivec2(1, i), 0), U = texelFetch(fly, ivec2(2, i), 0);  vec3 nn = cross(B.xyz, U.xyz); float k = dot(nn, d); if (abs(k) < 1e-4) continue;
        float t = dot(A.xyz - o, nn) / k; if (t < 0.0 || t > far_) continue; vec3 q = o + d * t - A.xyz; vec2 p = vec2(dot(q, B.xyz), dot(q, U.xyz)) / A.w; if (abs(p.x) > D.y + 0.35 || abs(p.y) > 1.1) continue;
        float g = flyWord(int(D.x + 0.5), p), soft_ = max(footprint(t) / A.w, 0.02), m = smoothstep(soft_, -soft_, g) * B.w; c += vec3(1.0, 0.72, 0.34) * (m * U.w + 0.16 * U.w * B.w * exp(-max(g, 0.0) * 7.0)); cover_ = max(cover_, m * 0.8);
    }
    return c;
}
`
