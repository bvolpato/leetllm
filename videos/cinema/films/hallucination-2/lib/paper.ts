// Two models take one test: sheets that are stamped, the snow of paper that comes to rest in drifts, and two stacks of tin.
import { assertEqual, hash, type Node } from 'vizmatic/stage'
import facts from '../data/facts.json'
import { fall } from './air'
import { cut, type Leg, type Pose } from './camera'
import { HOURS } from './hours'
import { stay } from './hook'
import { kit, type Item } from './kit'
import { orchard, type V3 } from './orchard'
import { P } from './points'
import { clamp, cue, go, lerp, smooth } from './times'

const rnd = (i: number, k: number) => hash(i * 1.71 + k * 13.7, k)
/** Of 100 questions: right, wrong, no answer. */
export const TEST = { bold: [24, 75, 1], careful: [22, 26, 52] } as const
{ const s = facts.SimpleQA as unknown as Record<string, Record<string, number>>; for (const [m, v] of [['o4-mini', TEST.bold], ['gpt-5-thinking-mini', TEST.careful]] as const) assertEqual([s[m]!['right'], s[m]!['wrong'], s[m]!['no answer']], [...v], `the answers of ${m}`) }
export const W = { bold: cue('points 10 The bold') - 0.1, careful: cue('points 10 The careful') - 0.1, gust: cue('points 11') + 0.15, r24: cue('points 11 24') - 0.15, w75: cue('points 11 75') - 0.15, r22: cue('points 11 22') - 0.15, w26: cue('points 11 26') - 0.15, rise: cue('points 12 24') - 0.35, rise2: cue('points 12 22') - 0.35, win: cue('points 12 Guessing') - 0.1 }
const DX = 4.2, DY = 10.5, KINDS = [TEST.bold, TEST.careful].map((v) => v.flatMap((n, k) => Array.from({ length: n }, () => k as 0 | 1 | 2)))
interface Sheet { side: 0 | 1; i: number; kind: 0 | 1 | 2; nth: number }
/** In the order in which they are stamped: mixed, by a fixed shuffle. */
const SHEETS: Sheet[] = KINDS.flatMap((ks, side) => { const order = ks.map((k, j) => [rnd(j + side * 300, 3), k] as const).sort((a, b) => a[0] - b[0]), n = [0, 0, 0]; return order.map(([, kind], i): Sheet => ({ side: side as 0 | 1, i, kind, nth: n[kind]!++ })) })
const S = (side: number): number => (side ? 1 : -1)
const pile = (q: Sheet): V3 => [S(q.side) * 1.35, DY - 3.6, 0.05 + 0.011 * (99 - q.i)], gauss = (a: number, b: number): number => Math.sqrt(-2 * Math.log(Math.max(1e-4, a))) * Math.cos(6.283 * b)
/** Where a sheet comes to rest: the right ones in front, the wrong ones as a drift, and the empty ones apart. */
function rest(q: Sheet): { p: V3; yaw: number; tilt: number } {
    const s = S(q.side), j = q.i + q.side * 211
    if (q.kind === 0) { const c = q.nth % 12, ro = Math.floor(q.nth / 12); return { p: [s * (1.15 + 0.46 * c), -1.6 + 0.06 * ro, 1.42 + 0.66 * ro], yaw: -s * 0.10 + 0.14 * (rnd(j, 1) - 0.5), tilt: 1.571 - 0.05 * (rnd(j, 2) - 0.5) } }
    if (q.kind === 1) { const n = TEST[q.side ? 'careful' : 'bold'][1], sp = n > 50 ? 1.05 : 0.72, x = gauss(rnd(j, 4), rnd(j, 5)) * sp, y = gauss(rnd(j, 6), rnd(j, 7)) * 0.62, h = (n > 50 ? 0.95 : 0.55) * Math.exp(-(x * x) / (sp * sp * 1.6) - y * y / 0.75); return { p: [s * 3.7 + 1.25 * x, -1.3 + 0.9 * y, 0.05 + h * rnd(j, 8) ** 0.6], yaw: 6.283 * rnd(j, 1), tilt: 0.75 * h * (rnd(j, 9) - 0.2) } }
    return { p: [s * 10.6 + (rnd(j, 4) - 0.5) * 3.2, 2.4 + (rnd(j, 5) - 0.5) * 4.2, 0.03 + 0.006 * q.nth % 0.12], yaw: 6.283 * rnd(j, 1), tilt: 0.05 }
}
const HEAP = (q: Sheet): V3 => [S(q.side) * 1.0 + (rnd(q.i + q.side * 100, 11) - 0.5) * 1.3, DY - 0.9 - 1.1 * rnd(q.i + q.side * 100, 12), 0.04 + 0.6 * rnd(q.i, 13) ** 2]
const landAt = (q: Sheet): number => (q.side === 0 ? (q.kind === 0 ? W.r24 + 0.02 * q.nth : q.kind === 1 ? W.w75 + 0.016 * q.nth : W.w75 + 1.2) : q.kind === 0 ? W.r22 + 0.02 * q.nth : q.kind === 1 ? W.w26 + 0.025 * q.nth : W.w26 + 0.3 + 0.012 * q.nth)
function sheet(q: Sheet, t: number): Item {
    const s = S(q.side), j = q.i + q.side * 211, a = (q.side === 0 ? W.bold + 2.2 * (q.i / 100) : W.careful + 2.7 * (q.i / 100)), u = smooth((t - a) / 0.75), p0 = pile(q), h = HEAP(q), white = q.kind === 2
    // From the pile into the top of the model, and out of its front: printed, or white.
    const inn: V3 = [s * DX, DY - 0.2, 1.35], outv: V3 = [s * (DX - 2.05), DY - 0.4, 0.62], s1 = smooth(u / 0.42), s2 = smooth((u - 0.60) / 0.40), hidden = u > 0.44 && u < 0.60
    const hop = (f: V3, e: V3, k: number, h: number): V3 => [lerp(f[0], e[0], k), lerp(f[1], e[1], k), lerp(f[2], e[2], k) + h * Math.sin(Math.PI * k)]
    const fall0 = smooth((t - P.paper - 0.1 - 0.016 * (99 - q.i)) / 0.45), p00: V3 = [p0[0], p0[1], p0[2] + 2.6 * (1 - fall0)]
    let p: V3 = u <= 0 ? p00 : u < 0.5 ? hop(p0, inn, s1, 0.9) : hop(outv, h, s2, white ? 0.25 : 0.5), yaw = 6.283 * rnd(j, 14) * u, pitch = 1.571 - 0.9 * Math.sin(Math.PI * u), roll = 3 * Math.sin(Math.PI * u) * (rnd(j, 15) - 0.5); const marked = smooth((u - 0.45) * 6)
    // The gust takes all of them up, and they come down.
    const g = t - W.gust - 0.5 * rnd(j, 2), r = rest(q), v = go(t, landAt(q) - 0.95, 1.0); if (g > 0) { const up = 1 - Math.exp(-g * 1.5), sw: V3 = [s * 6.2 + 5.2 * Math.sin(g * 0.9 + 6.283 * rnd(j, 3)) * (0.4 + rnd(j, 4)), 4.5 + 4.2 * Math.cos(g * 0.8 + 6.283 * rnd(j, 5)) * rnd(j, 6), 1.6 + 5.2 * rnd(j, 7) + 0.5 * Math.sin(g * 1.7 + j)]; p = [lerp(h[0], sw[0], up), lerp(h[1], sw[1], up), lerp(h[2], sw[2], up)]; p = [lerp(p[0], r.p[0], v), lerp(p[1], r.p[1], v), lerp(p[2], r.p[2], v) + 0.6 * Math.sin(Math.PI * v) * (1 - v)]; yaw = lerp(yaw + g * 1.3, r.yaw, v); pitch = lerp(1.571 + 1.2 * Math.sin(g * 1.9 + j), 1.571 - r.tilt, v); roll = lerp(1.1 * Math.sin(g * 2.3 + j * 2), q.kind === 0 ? 0 : 0.4 * r.tilt, v) }
    // The right ones stand up as points.
    const small = q.kind === 0 && g > 0 ? v : 0
    let gone = hidden ? 1 : u <= 0 && fall0 < 0.02 ? 1 : 0; if (q.kind === 0) { const at = (q.side ? W.rise2 : W.rise) + 0.026 * q.nth, w = smooth((t - at) / 0.5); if (w > 0) { const to: V3 = [s * STACK.x, STACK.y, (q.nth + 1) * STACK.h + 0.1]; p = [lerp(p[0], to[0], w), lerp(p[1], to[1], w), lerp(p[2], to[2], w) + 1.5 * Math.sin(Math.PI * w)]; pitch -= 3.1 * w; gone = Math.max(gone, w >= 1 ? 1 : 0.5 * w) } }
    return { tone: 'paper', form: 'sheet', at: p, half: [lerp(0.31, 0.195, small), 0.005, lerp(0.41, 0.27, small)], yaw, pitch, roll, gone, lit: q.kind === 0 && g > 0 ? 0.10 * v : 0, ...(white || marked < 0.02 ? {} : { mark: q.kind === 0 ? 'check' as const : 'cross' as const, marked }), group: q.side }
}
export const STACK = { x: 1.3, y: -4.4, r: 0.42, h: 0.128 }
export const risen = (side: 0 | 1, t: number): number => { const n = TEST[side ? 'careful' : 'bold'][0]; let k = 0; for (let i = 0; i < n; i++) if (t >= (side ? W.rise2 : W.rise) + 0.026 * i + 0.48) k++; return k }
function items(t: number): Item[] {
    const out: Item[] = t < P.paper - 1 ? [] : SHEETS.map((q) => sheet(q, t))
    // Two lines on each side: the right answers hang on them in the sun.
    const up = go(t, W.r24 - 1.2, 0.5) * (1 - go(t, W.rise - 0.1, 0.5)); if (up > 0.02) for (const s of [-1, 1]) { for (const ro of [0, 1]) out.push({ tone: 'graphite', at: [s * (1.15 + 0.46 * 5.5), -1.6 + 0.06 * ro, 1.42 + 0.66 * ro + 0.275], half: [2.95 * up, 0.007, 0.007], group: 2 }); for (const k of [-1, 1]) out.push({ tone: 'wood', at: [s * (1.15 + 0.46 * 5.5) + k * 2.95, -1.57, 1.25 * up], half: [0.035, 0.035, 1.25 * up], group: 2 }) }
    return out
}
const DRUMS: readonly (readonly [number, number, number, number])[] = [[-DX, DY, 2.0, 1.2], [DX, DY, 2.0, 1.2]]
const PP = {
    HERO: { eye: [0, -9.4, 1.0], target: [0, 4.0, 1.75], lens: 1180, focus: 7.8, aperture: 0.005 }, WIDE: { eye: [0, 1.2, 1.35], target: [0, 10, 1.15], lens: 1230, aperture: 0.004, focus: 8.0 }, LEFT: { eye: [-8.6, 2.0, 2.0], target: [-5.8, 9.2, 1.45], lens: 1150, aperture: 0.006, focus: 7 }, LEFT2: { eye: [-7.6, 2.6, 1.9], target: [-5.9, 9.2, 1.4], lens: 1150, aperture: 0.006, focus: 6.5 }, RIGHT: { eye: [8.6, 2.0, 2.4], target: [6.6, 9.2, 1.5], lens: 1080, aperture: 0.006, focus: 7 }, RIGHT2: { eye: [9.6, 2.4, 2.2], target: [7.2, 9.2, 1.4], lens: 1080, aperture: 0.006, focus: 7 },
    IN: { eye: [0, -6.5, 1.6], target: [0, 6, 3.6], lens: 900, aperture: 0.004, focus: 10 }, DRIFT: { eye: [-2.6, -2.2, 3.1], target: [-4.9, 3.6, 0.75], lens: 1150, aperture: 0.006, focus: 6 }, DRIFT2: { eye: [3.0, -2.4, 3.2], target: [5.9, 3.4, 0.6], lens: 1050, aperture: 0.006, focus: 6.4 }, TOP: { eye: [0, -5.6, 14.5], target: [0, 1.6, 0], lens: 900, aperture: 0 }, STACKS: { eye: [0, -12.4, 4.6], target: [0, 0, 1.75], lens: 1250, aperture: 0.010, focus: 8.6 }, STACKS2: { eye: [0, -10.9, 3.9], target: [0, 0, 1.95], lens: 1250, aperture: 0.010, focus: 7.2 },
} satisfies Record<string, Pose>
export const PAPER_POSE = PP
export const PAPER_LEGS: Leg[] = [
    cut(P.paper, PP.WIDE), stay(P.paper + 0.0005, W.gust - 0.2, { ...PP.WIDE, eye: [0, 1.9, 1.35] }), { at: W.gust - 0.2, seconds: 1.4, to: PP.HERO }, stay(W.gust + 1.2, W.rise - 0.65, { ...PP.HERO, eye: [0, -8.9, 1.0] }), { at: W.rise - 0.65, seconds: 1.0, to: PP.STACKS }, stay(W.rise + 0.35, P.school - 0.1, PP.STACKS2), stay(P.school, P.keep, PP.STACKS),
]
/** The sun is low behind the piles. */
const PAPER_HOUR = HOURS.red
export function paper(view: (t: number) => unknown, clock: (t: number) => number = (t) => t): Node {
    const k = kit({ words: ['1'], most: 210, groups: 3, items: (t) => items(clock(t)) })
    return orchard({
        name: 'paper', hour: () => PAPER_HOUR, camera: view as never, drum: false, drums: [[-DX, DY, 2.0, () => 0.75], [DX, DY, 2.0, (t: number) => (clock(t) > W.careful - 0.3 ? 0.6 : 0.15)]], spin: (t: number) => 0.45 * (clock(t) - P.paper), mist: 0.07, samples: { film: 16, least: 6, most: 28 }, exposure: 0.96, run: (t) => 0.6 + 0.4 * Math.max(0, Math.sin(clock(t) * 22)) * (clock(t) < W.careful ? go(clock(t), W.bold, 0.2) : 0), wind: 1.4, hub: 4.6,
        extra: k.extra + /* glsl */ `
        const float SH = ${STACK.h}, SR = ${STACK.r};
        Hit tinHit(vec3 o, vec3 d) { Hit h; h.found = false; h.t = 1e5; for (int i = 0; i < 2; i++) { vec4 s = stacks2[i]; if (s.z < 0.5) continue; vec2 e = o.xy - s.xy; float a = dot(d.xy, d.xy), b = dot(e, d.xy), q = b * b - a * (dot(e, e) - SR * SR); if (q < 0.0) continue; float top_ = s.z * SH, t = (-b - sqrt(q)) / a; vec3 p = o + d * t, n = vec3((p.xy - s.xy) / SR, 0.0); if (p.z > top_) { t = (top_ - o.z) / d.z; p = o + d * t; if (d.z > 0.0 || length(p.xy - s.xy) > SR) continue; n = vec3(0.0, 0.0, 1.0); } else if (p.z < 0.0) continue; if (t > 0.05 && t < h.t) h = Hit(true, t, p, n, float(i)); } return h; }
        vec3 tinLight(Hit h, vec3 d) {
            vec4 s = stacks2[int(h.id + 0.5)]; vec2 e = h.p.xy - s.xy; float r = length(e), k = h.p.z / SH, f = fract(k), nth = floor(k), over_ = s.w < 0.5 ? smoothstep(21.5, 22.0, h.p.z / SH) * step(21.9, stacks2[1].z) : 0.0, seed = hash(nth + 17.0 * h.id); vec3 n = h.n, tin = vec3(0.86, 0.86, 0.84) * (0.86 + 0.18 * seed);
            if (n.z > 0.6) { float w = kitSay(0, e / 0.40) * 0.40; return tin * (skyOf(normalize(vec3(reflect(d, n).xy, 0.4))) * 0.75 + amb * 0.3) * mix(1.0, 0.35, smoothstep(footprint(h.t), -footprint(h.t), w)) + vec3(1.0, 0.50, 0.10) * over_ * 0.16; }
            vec2 rt = normalize(vec2(-d.y, d.x)) * -1.0; float q_ = dot(normalize(h.n.xy + 1e-5), rt), v_ = (f - 0.5) * 2.0, rim_ = smoothstep(0.55, 0.75, abs(v_)), edge_ = 0.35 + 0.65 * max(dot(-d, vec3(normalize(n.xy + 1e-5), 0.0)), 0.0);
            vec3 met = amb * 0.10 + (SUN * 0.95 + warm * 0.5) * exp(-sq((q_ + 0.52) / 0.17)) + (SUN * 0.18 + warm * 0.15) * exp(-sq((q_ + 0.50) / 0.40)) + amb * 2.1 * exp(-sq((q_ - 0.42) / 0.16)) + amb * 0.75 * exp(-sq((q_ - 0.42) / 0.36)); met *= mix(0.78, 1.18, rim_ * step(0.0, v_)) * mix(1.0, 0.65, rim_ * step(v_, 0.0));
            return tin * met * smoothstep(1.02, 0.86, abs(v_)) + tin * amb * 0.05 + vec3(1.0, 0.42, 0.10) * SUN.x * 0.05 * rim_ + vec3(1.0, 0.50, 0.10) * over_ * (0.14 + 0.35 * edge_);
        }`,
        scene: DRUMS.map(([x, y, r, h]) => `{ Hit dh = drumHit(o, d, vec3(${x.toFixed(2)}, ${y.toFixed(2)}, 0.0), ${r.toFixed(2)}, ${h.toFixed(2)}); if (dh.found && dh.t < t) { t = dh.t; hit = dh; kind = 9.0; c = haze(drumLight(dh, d, vec3(${x.toFixed(2)}, ${y.toFixed(2)}, 0.0), ${r.toFixed(2)}, ${h.toFixed(2)}, run, SLOTS), d, dh.t); } }`).join(' ') + ' { Hit th = tinHit(o, d); if (th.found && th.t < t) { t = th.t; hit = th; kind = 9.0; c = tinLight(th, d); } } ' + k.scene,
        ground: k.ground + ' for (int i = 0; i < 2; i++) { vec4 s = stacks2[i]; vec2 e = hit.p.xy - s.xy; float l2 = length(e), al = -dot(e, normalize(toSun.xy)), ac = abs(e.x * toSun.y - e.y * toSun.x) / length(toSun.xy); c *= 1.0 - 0.55 * smoothstep(SR + 0.35, SR - 0.05, l2) * step(0.5, s.z); c *= 1.0 - 0.45 * smoothstep(SR + 0.02 + 0.02 * al, SR - 0.06 - 0.02 * al, ac) * step(0.0, al) * smoothstep(26.0, 2.0, al) * min(1.0, s.z * 0.1); }',
        textures: k.textures, uniforms: { ...k.uniforms, thinOn: 1, keyAt: [0, -8, 7], keyColor: [0.10, 0.085, 0.09], stacks2: (t: number) => [[-STACK.x, STACK.y, risen(0, clock(t)), 0], [STACK.x, STACK.y, risen(1, clock(t)), 1]] } as never,
        points: { snow: fall({ n: 600, low: [-12, -12.6, 0], high: [12, 12, 8], way: [1.3, 0.3, -0.5], size: [0.006, 0.016], color: () => [0.85, 0.88, 1.0], strength: 0.5, cover: 0.8, sway: 0.4 }) },
    })
}
void clamp
