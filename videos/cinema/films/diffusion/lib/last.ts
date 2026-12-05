// The last shot: our window, and through it the bus beside ours. And the mist before the first breath, with its hundred clearest drops.
import { shader, type ShaderNumbers, type ShaderOptions } from 'vizmatic/stage'
import { busWindow, type BusWindow } from './bus'
import { HUNDRED } from './model'
import { CITY, PLAIN, WALL, glass } from './pane'
import { BESIDE, ROW } from './street'

type T<V> = V | ((t: number) => V)
export function through(o: BusWindow & { drawings: T<ShaderNumbers>; count: number; tips: T<[number, number, number, number][]>; beside: T<number>; busX: T<number> }) {
    const far = CITY.replace('vec3 city(vec2 d) {', 'vec3 cityFar(vec2 d) {')
    return busWindow({
        ...o,
        uniforms: { busY: 62, busX: o.busX, busZ: 0.5, busMid: 0, busHalf: 12, pair: 0, ours: 0, markX: 0, tips: o.tips, besideOn: o.beside, ...o.uniforms }, textures: { drawings: o.drawings, ...o.textures },
        whole: 'vec3 city(vec2 d);\n' + far + glass('A') + glass('B') + PLAIN + ROW(o.count) + glass('W') + BESIDE.replace(/\bcity\(/g, 'cityFar(') + `
vec3 city(vec2 d) {
    vec3 c = cityFar(d);
    if (besideOn > 0.001) { vec2 q = d + cityAt; c = mix(c, beside(Ray(eye, normalize(vec3(q.x, 1.0, q.y)))), besideOn); }
    return c;
}` + WALL + `
vec3 light(Ray ray) { return wall(ray); }`,
    })
}
/** The mist with its hundred clearest drops lit: shown is how many, line how much of the cat is there. */
export function hundred(o: BusWindow & { lit: T<number>; /** Which drops stay lit, and how far the others are out. */ stay: (t: number) => readonly boolean[]; keep: T<number>; /** How bright the line of a real cat, and of ours, is. Their pictures are in b. */ real: T<number>; ownLine: T<number> }) {
    return busWindow({
        ...o,
        uniforms: { lit: o.lit, keep: o.keep, realLine: o.real, ownLine: o.ownLine, drops100: (t: number) => { const on = o.stay(t); return HUNDRED.map((d, i) => [d.x - 14, d.y - 14, on[i] ? 1 : 0] as [number, number, number]) }, ...o.uniforms },
        glsl: `
vec3 light(Ray ray) {
    vec3 c = wall(ray);
    vec2 p = meet(ray, 0.0).xz;
    // The mist is the mist. The line of a drawing is a faint band of light on it.
    if (realLine + ownLine > 0.001) {
        float k = inkB(p), band = smoothstep(0.30, 0.46, k) * smoothstep(0.64, 0.50, k), in_ = smoothstep(0.42, 0.62, k);
        c += vec3(0.10, 0.20, 0.17) * realLine * (band * 0.75 + in_ * 0.07) + vec3(0.50, 0.045, 0.06) * ownLine * (band * 0.8 + in_ * 0.22);
    }
    if (lit > 0.0) for (int i = 0; i < drops100Count; i++) {
        float on = smoothstep(0.0, 1.0, lit * 100.0 - float(i)), stay = drops100[i].z > 0.5 ? 1.0 : 1.0 - keep, e = length(p - drops100[i].xy);
        if (e > 3.0 || on * stay < 0.01) continue;
        // A drop that holds a light: not round, bright at its foot, with the light of a lamp around it.
        vec2 q = p - drops100[i].xy; float k = hash(float(i) * 3.1), r = 0.30 + 0.26 * k;
        q += 0.05 * vec2(sin(q.y * 4.0 + k * 20.0), sin(q.x * 3.5 + k * 11.0)); q.x *= 1.0 + 0.5 * q.y; q.y *= 0.86;
        float d = length(q) / r, core = smoothstep(1.0, 0.72, d);
        c = mix(c, c * 0.4 + vec3(1.0, 0.20, 0.14) * (0.35 + 0.75 * smoothstep(0.7, -0.9, q.y / r)) + vec3(1.0, 0.8, 0.7) * smoothstep(0.35, 0.1, length(q / r - vec2(0.15, -0.45))), core * on * stay);
        c += vec3(1.0, 0.10, 0.09) * exp(-e * e * 1.5) * 0.30 * on * stay * (drops100[i].z > 0.5 ? 1.0 + 0.5 * keep : 1.0);
    }
    return c;
}`,
    })
}
export type { ShaderOptions }
void shader
