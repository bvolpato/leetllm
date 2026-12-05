// What the lens does with a flash: a soft light around each bead that flashes, a veil over the rows, and thin flares on the three nearest.
import { shader, type Node } from 'vizmatic/stage'

/** A bead that flashes, on the stage: x, y, its radius in pixels, and its light. */
export type Spark = readonly [number, number, number, number]
const MOST = 260
export function burst(o: { sparks: (t: number) => readonly Spark[]; veil: (t: number) => readonly Spark[]; flare?: number }): Node {
    const list = (f: (t: number) => readonly Spark[], most: number) => (t: number) => { const a = [...f(t)].sort((p, q) => q[3] * q[2] * q[2] - p[3] * p[2] * p[2]).slice(0, most); return a.length ? a.map((v) => [...v] as [number, number, number, number]) : [[0, 0, 1, 0] as [number, number, number, number]] }
    const near = (t: number) => { const a = [...o.sparks(t)].filter((s) => s[3] > 0.2 && Math.abs(s[0]) < 900 && s[1] < 500).sort((p, q) => q[2] - p[2]).reduce<Spark[]>((l, s) => (l.length < 3 && l.every((m) => Math.abs(m[0] - s[0]) > 330) ? [...l, s] : l), []); while (a.length < 3) a.push([0, 0, 1, 0]); return a.map((v) => [...v] as [number, number, number, number]) }
    return shader({
        name: 'burst', samples: 1, shutter: 0, glare: 0, tone: 'plain',
        uniforms: { sparks: list(o.sparks, MOST) as never, veil: list(o.veil, 40) as never, best: near as never, flare: o.flare ?? 1 },
        glsl: `
        vec4 paint(vec2 at) {
            float s = 0.0;
            for (int i = 0; i < sparksCount; i++) {
                vec4 p = sparks[i]; float e = length(at - p.xy), d = e / p.z, big = pow(p.z / 30.0, 1.35);
                s += p.w * 0.35 * exp(-d * d * 4.0);
                // The bloom of a lens is as wide for a small light as for a large one: only its strength goes with the size.
                if (e < 620.0) s += p.w * min(big, 1.3) * (0.42 * exp(-e / 26.0) + 0.14 * exp(-e / 62.0) + 0.004 * exp(-e / 200.0) * smoothstep(620.0, 300.0, e));
            }
            for (int i = 0; i < veilCount; i++) {
                vec4 p = veil[i]; vec2 d = (at - p.xy) / (p.z * vec2(1.5, 1.0));
                s += p.w * 0.26 / (1.0 + dot(d, d) * 1.6) * smoothstep(5.0, 1.0, length(d));
            }
            for (int i = 0; i < 3; i++) {
                vec4 p = best[i]; vec2 d = (at - p.xy) / p.z;
                float a = 0.05, b = 0.05; vec2 u = vec2(d.x * cos(b) - d.y * sin(b), d.x * sin(b) + d.y * cos(b)), w = vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a));
                float thin = max(1.3 / p.z, 0.03);
                s += flare * p.w * (1.3 * exp(-abs(u.x) * 0.62) * exp(-u.y * u.y / (thin * thin * 2.0)) + 0.7 * exp(-abs(u.y) * 0.95) * exp(-u.x * u.x / (thin * thin * 2.0)));
            }
            float a = 1.0 - exp(-s);
            return vec4(mix(vec3(1.0, 0.80, 0.50), vec3(1.0, 0.975, 0.92), smoothstep(0.1, 0.8, a)), clamp(a, 0.0, 0.97));
        }`,
    })
}
