// The ring with its gate, its stairs, the cake and the plates: what the hook, the points, the sources and the last picture share.
import type { Node } from 'vizmatic/stage'
import { keeper } from './keeper'
import { kit, type KitOptions } from './kit'
import { orchard, type Hour, type OrchardOptions, type V3 } from './orchard'
import { enamel, plates, props, strip, word, type Plate } from './props'
import { row } from './times'
import { angleOf, dayOf, ground, KNOLL, MARLA, R, spot } from './year'

export const G: V3 = [0, -R, KNOLL], g = (x: number, y: number, z: number): V3 => [G[0] + x, G[1] + y, G[2] + z]
export interface Frame { by: (o: number, l: number, z: number) => [number, number, number]; out: readonly [number, number]; tan: readonly [number, number]; at: readonly [number, number] }
/** A place beside the tree of a day: out of the ring, on along the year, up. */
export function frame(day: number): Frame { const a = angleOf(day), at = spot(day), out = [-Math.sin(a), -Math.cos(a)] as const, tan = [-Math.cos(a), Math.sin(a)] as const; return { out, tan, at, by: (o, l, z) => { const x = at[0] + out[0] * o + tan[0] * l, y = at[1] + out[1] * o + tan[1] * l; return [x, y, ground(x, y) + z] } } }
export const N25 = MARLA[0]!, J21 = MARLA[1]!, O27 = MARLA[3]!, M14 = dayOf(3, 14), MAY9 = dayOf(5, 9), JUN9 = dayOf(6, 9), SEP9 = dayOf(9, 9)
export const facing = (at: V3, eye: V3): number => Math.atan2(eye[0] - at[0], -(eye[1] - at[1])), polar = (r: number, a: number, z: number): V3 => [r * Math.cos(a), r * Math.sin(a), z]
export const ASK = ['When is Marla', "Quenderby's birthday?"], WORDS = [row('points.gate').text, row('hook.term').text, row('map.one').text, row('map.two').text, row('map.three').text, ...ASK, '?']
if (ASK.join(' ') !== row('hook.ask').text) throw new Error('the question on the strip is not the question')
export const STUMP = frame(N25).by(-1.35, 1.25, 0), num = (v: number): string => v.toFixed(3)
export const box3 = (at: V3, low: V3, hi: V3): string => `vec3(${at.map((v, k) => num(v + low[k]!)).join(', ')}), vec3(${at.map((v, k) => num(v + hi[k]!)).join(', ')})`
export interface PlaceOptions extends Omit<OrchardOptions, 'camera' | 'scene' | 'extra'> { view: (t: number) => unknown; hour: (t: number) => Hour; names?: readonly Plate[]; figure?: Parameters<typeof keeper>[1]; kit?: KitOptions; glsl?: { extra?: string; scene?: string; after?: string }; stump?: V3 }

export function place(o: PlaceOptions): Node {
    const pl = plates(o.names ?? [{ text: '-', at: () => [0, 0, -60], turn: () => 0, size: 0.1, show: () => 0 }], WORDS), w0 = pl.first, pr = props({
        gate: true, stair0: w0 + 2,
        boxes: [[1, 'cakeAt.xyz - vec3(0.85, 0.85, 0.05), cakeAt.xyz + vec3(0.85, 0.85, 0.75)', 'cakeOn > 0.5'], [5, box3(o.stump ?? STUMP, [-0.5, -0.5, -0.05], [0.5, 0.5, 0.70]), 'stumpOn > 0.5'], [2, `vec3(-1.78, ${num(-R - 2.05)}, ${num(KNOLL - 0.35)}), vec3(1.78, ${num(-R + 0.42)}, ${num(KNOLL + 1.36)})`, 'gateOn > 0.5'], [3, 'chairAt.xyz - vec3(0.5, 0.5, 0.05), chairAt.xyz + vec3(0.5, 0.5, 1.15)', 'chairAt.z > -20.0'], [4, `vec3(-3.0, ${num(-R + 7.2)}, 4.4), vec3(3.0, ${num(-R + 10.5)}, 6.5)`, 'stairsOn > 0.5']],
        map: `vec3 w = p - vec3(${(o.stump ?? STUMP).map(num).join(', ')}); if (length(w) > 1.6) d.x = length(w) - 1.2; else { float a_ = atan(w.y, w.x); d.x = sdCylinder(w - vec3(0.0, 0.0, 0.31), 0.245 + 0.010 * sin(a_ * 5.0 + 1.0) + 0.05 * smoothstep(0.16, 0.0, w.z) * (0.6 + 0.4 * sin(a_ * 4.0)) + 0.007 * sin(a_ * 23.0 + 2.0 * sin(w.z * 9.0)), 0.31) * 0.85 - 0.015; }`,
        skin: `vec3 w = m.p - vec3(${(o.stump ?? STUMP).map(num).join(', ')}) - vec3(0.0, 0.0, 0.66); float a_ = atan(w.y, w.x); if (m.n.z > 0.6) s = surface(vec3(0.36, 0.25, 0.14) * (0.82 + 0.22 * sin(length(w.xy) * 130.0 + 1.5 * sin(a_ * 3.0))), 0.8); else { vec4 b_ = tile(vec3(a_ * 3.0, w.z * 1.6, 1.0)), b2 = tile(vec3(a_ * 9.0, w.z * 6.0, 2.0)); n = normalize(m.n + 0.35 * vec3(b_.y, b_.w, 0.0) + 0.3 * vec3(b2.y, b2.w, 0.0)); s = surface(vec3(0.125, 0.10, 0.082) * (1.0 + 1.3 * b_.x + 1.2 * b2.x), 0.9); }`,
    })
    const en = enamel(w0), cap = 0.375, st = strip(w0 + 5, word(ASK[1]!, cap) + 1.8 * cap, cap), walker = o.figure ? keeper(o.hour, o.figure, { color: [0.20, 0.16, 0.11], from: [0.3, 0.6, 0.5] }) : null, k = o.kit ? kit({ ...o.kit, frost: false }) : null
    const { view, hour, names, figure, kit: _k, glsl, uniforms, textures, stump, ...rest } = o
    void names; void figure; void _k; void stump
    return orchard({
        samples: { film: 16, least: 6, most: 30 }, near: 15, clear: 1.2, exposure: 0.96, ...rest, hour, camera: view as never, ...(walker ? { parts: walker.parts } : {}),
        extra: pr.extra + pl.extra + en.extra + st.extra + BEYOND_GLSL + (k?.extra ?? '') + (glsl?.extra ?? ''), scene: pr.scene + pl.scene + en.scene + st.scene + (k?.scene ?? '') + (walker?.scene ?? '') + (glsl?.scene ?? ''), ground: k?.ground ?? '', after: 'c += flame(o, d, t); c += otherRing(o, d, t);' + (glsl?.after ?? ''), textures: { ...pr.textures, ...pl.textures, ...k?.textures, ...textures },
        uniforms: {
            cakeAt: [0, 0, -50, 0], candle: 0, gateOpen: 0, chairAt: [0, 0, -60, 0], stairsOn: 1, cakeOn: 0, stumpOn: 0, gateOn: 1, breath: 0, keyAt: g(-1.5, 2.4, 1.9), keyColor: [0.34, 0.36, 0.40], written: [9, 9], bagAt: [0, 0, 0, 0], stripU: [0, 0, 0], frost: [0, 0, 0, 0], frostWord: 0, plateLit: 0, stairSnow: [1, 1, 1], stairLit: [0, 0, 0], other: [0, 0, 0], slice: 0, crown: 0, boatOn: 0, gateSnow: 1,
            ...pl.uniforms, ...k?.uniforms, ...uniforms,
        },
    })
}
/** Another ring on another hill in the fog, beyond the gate. */
const BEYOND_GLSL = /* glsl */ `
vec3 otherRing(vec3 o, vec3 d, float t) {
    if (other.x < 0.01 || t < 60.0) return vec3(0.0);
    vec3 C = vec3(26.0, -330.0, -6.0), N = normalize(vec3(0.0, 0.34, 1.0)), X = vec3(1.0, 0.0, 0.0), Y = cross(N, X); float tp = dot(C - o, N) / dot(d, N); if (tp < 0.0) return vec3(0.0); vec3 p = o + d * tp - C; vec2 q = vec2(dot(p, X), dot(p, Y)); float r = length(q), an = atan(q.x, -q.y) / 6.2831853 + 0.5, w = max(footprint(tp) * 1.6, 0.8); if (r > 70.0) return vec3(0.0);
    vec3 c = vec3(0.0), gold = vec3(1.0, 0.72, 0.36); float dot_ = 0.6 + 0.4 * cos(an * 366.0 * 3.14159), on_ = smoothstep(0.0, 0.06, other.y * 1.1 - an);
    vec3 tint = an < 0.18 || an > 0.86 ? vec3(0.75, 0.88, 1.0) : an < 0.40 ? vec3(1.0, 0.62, 0.70) : an < 0.66 ? vec3(0.55, 0.85, 0.35) : vec3(1.0, 0.55, 0.16);
    c += tint * on_ * (1.1 * exp(-sq((r - 47.0) / (w * 1.6))) * dot_ + 0.16 * exp(-abs(r - 47.0) * 0.16)); c += gold * other.x * (1.6 * exp(-sq(r / (4.6 + w))) + 0.12 * exp(-r * 0.10));
    for (int i = 0; i < 9; i++) { float a = 6.2831853 * (0.46 + 0.052 * float(i) + 0.012 * sin(float(i) * 5.0) - 0.5), al = q.x * sin(a) - q.y * cos(a), ac = abs(q.x * cos(a) + q.y * sin(a)), k = smoothstep(0.0, 0.1, other.y * 1.6 - 0.45 - 0.11 * float(i)); if (al > 3.0 && al < 47.0) c += gold * k * (0.65 * exp(-sq(ac / w)) + 0.07 * exp(-ac * 0.5)); }
    return c * other.x * 0.85;
}`
