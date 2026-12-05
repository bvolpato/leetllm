// The parts of the machine, near, in GLSL: flat brass rods on iron stands, turned beads, twisted cord over brass wheels, an old oak beam.
// Their mirrors show the windows of the hall. The places are those of the hall.
import { shader, type Node, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import type { Moving } from './hall'
import { BRICK, COMMON, MIRROR, WOOD } from './shell'

type F = (t: number) => number
export interface BenchRod { at: Vec3; lean: F; stand?: boolean; half?: number; seen?: F }
export interface BenchBead { rod: number; place: F; heat?: F; nail?: boolean; line?: number }
/** `ember` is how hard a place of it is pulled: the pull arrives from the gongs. */
export interface BenchCord { points: (t: number) => Vec3[]; ember: (t: number, y: number) => number }
export interface BenchOptions {
    rods: BenchRod[]; beads: BenchBead[]; wheels?: Vec3[]; cords?: BenchCord[]
    /** The oak beam: its middle, and half of its size. */
    beam?: { at: Vec3; half: Vec3 }
    /** Dust that a blow shakes off a place: the time, the place, and how much. */
    dust?: { at: number; from: Vec3; spread: Vec3; count: number; seed?: number }[]
    /** How far a nail still stands out, in metres. */
    nail?: F
    /** How much of the sun comes to it. */
    sunlight?: number
    axle?: number; frost?: number; samples?: number; tips?: boolean; only?: (t: number) => boolean
}
export interface BenchView { camera: (t: number) => { eye: Vec3; target: Vec3; lens: number; focus?: number | Vec3; aperture?: number }; sun: (t: number) => Vec3; exposure: (t: number) => number; shutter?: number }
export const beadAt = (at: Vec3, lean: number, place: number): Vec3 => [at[0], at[1] + place * Math.cos(lean), at[2] + place * Math.sin(lean)]
export const BESIDE = -0.05
/** The way of a cord: under each low pin and over each high wheel. */
export function way(start: Vec3, turns: readonly { at: Vec3; under: boolean; r?: number }[], end: Vec3, arc = 2): Vec3[] {
    const out: Vec3[] = [start]
    let last: Vec3 = start
    turns.forEach((w, i) => {
        const next = i + 1 < turns.length ? turns[i + 1]!.at : end, r = w.r ?? (w.under ? 0.013 : 0.044), s = w.under ? -1 : 1
        const a0 = Math.atan2(w.at[2] - last[2], w.at[1] - last[1]), a1 = Math.atan2(next[2] - w.at[2], next[1] - w.at[1])
        for (let k = 0; k <= arc; k++) { const a = a0 + (a1 - a0) * k / arc; out.push([w.at[0], w.at[1] - s * Math.sin(a) * r, w.at[2] + s * Math.cos(a) * r]) }
        last = w.at
    })
    out.push(end)
    return out
}
export function bench(o: BenchOptions, v: BenchView, light: Moving<number> = 1): Node {
    const R = o.rods.length, B = Math.max(1, o.beads.length), wheels = o.wheels ?? [], cords = o.cords ?? [], yo = Math.floor(o.rods[0]!.at[1] / 2.8833) * 2.8833
    const loc = ([x, y, z]: Vec3): [number, number, number] => [x, y - yo, z]
    const segs = (t: number) => cords.flatMap((c) => { const p = c.points(t); return p.slice(1).map((q, i) => [...loc(p[i]!), c.ember(t, (p[i]![1] + q[1]) / 2), ...loc(q), 0] as const) })
    const S = cords.length ? segs(0).length : 0
    void light
    const box_ = (t: number, s: 1 | -1): [number, number, number] => {
        const pts: Vec3[] = [...o.rods.flatMap((r): Vec3[] => { const h = (r.half ?? 0.53) + 0.02, c = Math.cos(r.lean(t)) * h, z = Math.abs(Math.sin(r.lean(t))) * h; return [[r.at[0] - 0.1, r.at[1] - c, r.at[2] - Math.max(z, r.stand === false ? 0.04 : 0.31)], [r.at[0] + 0.12, r.at[1] + c, r.at[2] + z + 0.09]] }), ...wheels.flatMap((w): Vec3[] => [[w[0] - 0.02, w[1] - 0.05, w[2] - 0.05], [w[0] + 0.03, w[1] + 0.05, w[2] + 0.4]]), ...cords.flatMap((c) => c.points(t).flatMap((q): Vec3[] => [[q[0] - 0.01, q[1], q[2] - 0.01], [q[0] + 0.01, q[1], q[2] + 0.01]])), ...(o.beam ? [[o.beam.at[0] - o.beam.half[0], o.beam.at[1] - o.beam.half[1], o.beam.at[2] - o.beam.half[2]] as Vec3, [o.beam.at[0] + o.beam.half[0], o.beam.at[1] + o.beam.half[1], o.beam.at[2] + o.beam.half[2]] as Vec3] : [])]
        const q = [0, 1, 2].map((m) => pts.reduce((a, p) => (s < 0 ? Math.min(a, p[m]!) : Math.max(a, p[m]!)), s < 0 ? Infinity : -Infinity))
        return loc([q[0]! + s * 0.01, q[1]! + s * 0.01, q[2]! + s * 0.01])
    }
    return shader({
        name: 'bench', samples: o.samples ?? 16, exposure: v.exposure, glare: 0.07, shutter: v.shutter,
        camera: (t) => { const c = v.camera(t); return { ...c, eye: loc(c.eye), target: loc(c.target), focus: typeof c.focus === 'number' || !c.focus ? c.focus : loc(c.focus) } },
        uniforms: {
            toSun: (t) => { const s = v.sun(t), l = Math.hypot(...s); return [s[0] / l, s[1] / l, s[2] / l] }, machine: 1, mEnd: 1e5,
            rodAt: (t) => new Float32Array(o.rods.flatMap((r) => [...loc(r.at), r.lean(t)])),
            rodHow: (t) => new Float32Array(o.rods.flatMap((r) => [r.half ?? 0.53, r.stand === false ? 0 : 1, r.seen?.(t) ?? 1])),
            beadAt_: (t) => new Float32Array(o.beads.length ? o.beads.flatMap((b) => [b.rod, b.place(t), b.heat?.(t) ?? 0, (b.nail ? 1 : 0) + (b.line ? 2 : 0)]) : [0, 9, 0, 0]),
            wheelAt: new Float32Array(wheels.length ? wheels.flatMap((w) => loc(w)) : [0, 999, 0]),
            seg: (t) => new Float32Array(cords.length ? segs(t).flat() : [0, 999, 0, 0, 0, 999, 1, 0]),
            beamAt: o.beam ? loc(o.beam.at) : [0, 999, 0], beamHalf: o.beam?.half ?? [0.1, 0.1, 0.1], axleHalf: o.axle ?? 0.075, frost: o.frost ?? 0.5, sunIn: o.sunlight ?? 1, nailOut: (t) => o.nail?.(t) ?? 0, yo, tips: o.tips === false ? 0 : 1,
            boxLow: (t) => box_(t, -1), boxHigh: (t) => box_(t, 1),
        },
        ...(o.dust ? { points: { motes: {
            at: (t: number) => o.dust!.flatMap((d, k) => Array.from({ length: d.count }, (_, i): [number, number, number] => {
                const n = i + k * 1000 + (d.seed ?? 0), u = t - d.at - 0.35 * hash(n * 1.9), p = loc(d.from)
                if (u < 0) return [0, 999, 0]
                const fall = 0.16 * u + 0.05 * Math.sin(u * 3 + n), drift = (hash(n * 4.1) - 0.5) * 0.09 * u
                return [p[0] + (hash(n) - 0.5) * d.spread[0] + drift + 0.03 * u, p[1] + (hash(n * 2.3) - 0.5) * d.spread[1] + (hash(n * 3.7) - 0.5) * 0.1 * u, p[2] + (hash(n * 5.3) - 0.5) * d.spread[2] - fall * (0.4 + 0.6 * hash(n * 6.1)) + 0.06 * Math.exp(-u * 3)]
            })), color: '#fff2dc', strength: 0.3, size: 0.0007,
        } } } : {}),
        glsl: `${COMMON}${MIRROR}${BRICK}${WOOD}
        // x is the distance, y what it is: 1 rods, 2 beads, 3 iron, 4 wheels, 5 cord, 6 oak, 7 a nail. The second number is which one.
        vec2 near2(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
        vec3 rodLocal(int i, vec3 p) { vec3 q = p - vec3(rodAt[i * 4], rodAt[i * 4 + 1], rodAt[i * 4 + 2]); float a = rodAt[i * 4 + 3], s = sin(a), c = cos(a); return vec3(q.x, c * q.y + s * q.z, -s * q.y + c * q.z); }
        float turned(vec3 q) {
            // A bead on its rod: a barrel with a waist, two rings and a collar.
            float y = abs(q.y), r = length(q.xz), f = 0.0345 - 12.0 * y * y - 0.0032 * smoothstep(0.0025, 0.0, abs(y - 0.0145)) + 0.0018 * smoothstep(0.002, 0.0, abs(y - 0.0185)) - 0.0012 * smoothstep(0.0015, 0.0, abs(y - 0.004));
            f = mix(f, 0.0185, smoothstep(0.0285, 0.0300, y));
            return max((r - f) * 0.8, y - 0.0345) - 0.0008;
        }
        float seg2(vec2 p, float a, float b) { return length(vec2(p.x, p.y - clamp(p.y, a, b))); }
        vec2 map(vec3 p) {
            vec2 m = vec2(0.3, 0.0);
            for (int i = 0; i < ${R}; i++) {
                if (rodHow[i * 3 + 2] < 0.5) continue;
                vec3 at = p - vec3(rodAt[i * 4], rodAt[i * 4 + 1], rodAt[i * 4 + 2]);
                float half_ = rodHow[i * 3];
                if (abs(at.x) > m.x + 0.09 + axleHalf || length(at.yz) > m.x + half_ + 0.06) continue;
                float a = rodAt[i * 4 + 3], s = sin(a), c = cos(a);
                vec3 q = vec3(at.x, c * at.y + s * at.z, -s * at.y + c * at.z);
                float near_ = length(vec2(q.x, q.z)) - 0.018;
                if (near_ < m.x) {
                    float bar = sdRoundBox(q, vec3(0.0105, half_, 0.0032), 0.0012);
                    if (tips > 0.5) bar = min(bar, length(vec3(q.x, abs(q.y) - half_, q.z)) - 0.0115);
                    bar = min(bar, sdRoundBox(q, vec3(0.017, 0.024, 0.012), 0.004));
                    if (bar < m.x) m = vec2(bar, 1.0 + 0.01 * float(i));
                }
                float ax = max(length(at.yz) - 0.0085, abs(at.x) - axleHalf);
                if (ax < m.x) m = vec2(ax, 3.0);
                if (rodHow[i * 3 + 1] > 0.5) {
                    vec3 w = at - vec3(axleHalf + 0.004, 0.0, 0.0);
                    float far_ = sdBox(w - vec3(0.0, 0.0, -0.14), vec3(0.034, 0.066, 0.17));
                    if (far_ < m.x && far_ > 0.05) m.x = far_;
                    else if (far_ < m.x) {
                        float wide = 0.013 + 0.022 * smoothstep(-0.08, -0.30, w.z), post = sdRoundBox(w - vec3(0.0, 0.0, -0.15), vec3(0.006, wide, 0.15), 0.003) * 0.9;
                        post = smin(post, max(length(w.yz) - 0.024, abs(w.x) - 0.011) - 0.002, 0.012);
                        post = smin(post, sdRoundBox(w - vec3(0.0, 0.0, -0.293), vec3(0.03, 0.062, 0.008), 0.004), 0.012);
                        vec3 b = vec3(w.x, abs(w.y) - 0.045, w.z + 0.28);
                        post = min(post, sdCylinder(b, 0.0085, 0.007));
                        if (post < m.x) m = vec2(post, 3.0);
                    }
                }
            }
            for (int k = 0; k < ${B}; k++) {
                int i = int(beadAt_[k * 4] + 0.5);
                if (rodHow[i * 3 + 2] < 0.5) continue;
                vec3 q = rodLocal(i, p) - vec3(0.0, beadAt_[k * 4 + 1], 0.0);
                float far_ = length(q - vec3(-0.02, 0.0, 0.0)) - 0.056;
                if (beadAt_[k * 4 + 3] > 0.5 && mod(beadAt_[k * 4 + 3], 2.0) > 0.5) far_ -= 0.12;
                if (far_ > m.x) continue;
                if (far_ > 0.03) { m.x = far_; m.y = 0.0; continue; }
                float d = turned(q);
                d = min(d, max(length(q.yz) - 0.0075, abs(q.x + 0.048) - 0.017));
                d = min(d, max(length(q.yz) - 0.0145, abs(q.x + 0.066) - 0.0022) - 0.001);
                if (d < m.x) m = vec2(d, 2.0 + 0.01 * float(k));
                if (mod(beadAt_[k * 4 + 3], 2.0) > 0.5) {
                    vec3 n = q - vec3(0.004, 0.0, 0.0035 + nailOut);
                    float nail = max(length(n.xy + 0.03 * n.z * vec2(1.0, 0.4)) - 0.0032, abs(n.z) - 0.032);
                    nail = min(nail, sdRoundBox(n - vec3(-0.001, 0.0, 0.034), vec3(0.0085, 0.0085, 0.0022), 0.0016));
                    if (nail < m.x) m = vec2(nail, 7.0);
                }
            }
            for (int i = 0; i < ${wheels.length}; i++) {
                vec3 q = p - vec3(wheelAt[i * 3], wheelAt[i * 3 + 1], wheelAt[i * 3 + 2]);
                float far_ = sdBox(q - vec3(0.005, 0.0, 0.17), vec3(0.03, 0.05, 0.24));
                if (far_ > m.x) continue;
                if (far_ > 0.04) { m = vec2(far_, 0.0); continue; }
                float r = length(q.yz), w = max(r - 0.046 + 0.008 * smoothstep(0.008, 0.0, abs(q.x)), abs(q.x) - 0.012) - 0.001, a = atan(q.z, q.y), hole = length(vec2(r - 0.026, (mod(a + 0.628, 1.2566) - 0.628) * 0.026)) - 0.0085;
                w = max(w, -hole);
                if (w < m.x) m = vec2(w, 4.0);
                vec3 s = q - vec3(0.02, 0.0, 0.0);
                float arm = min(sdRoundBox(s - vec3(0.0, 0.0, 0.2), vec3(0.0035, 0.012, 0.2), 0.002), max(length(q.yz) - 0.009, abs(q.x - 0.006) - 0.026));
                if (arm < m.x) m = vec2(arm, 3.0);
            }
            for (int i = 0; i < ${cords.length ? S : 0}; i++) {
                float sx = p.x - seg[i * 8];
                if (abs(sx) > m.x + 0.006) continue;
                // All of a cord is in one plane of x.
                vec2 a = vec2(seg[i * 8 + 1], seg[i * 8 + 2]), ab = vec2(seg[i * 8 + 5], seg[i * 8 + 6]) - a, ap = p.yz - a;
                float u = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
                vec2 off = ap - ab * u;
                float d = length(vec3(sx, off)) - 0.0052;
                if (d < 0.004) { float l = length(ab), ang = atan(sx, dot(off, vec2(-ab.y, ab.x) / l)), along = u * l + a.x; d += 0.0010 * cos(ang * 3.0 + along * 330.0) - 0.0026 * smoothstep(0.80, 0.97, noise(vec3(ang * 9.0 + along * 60.0, along * 900.0, float(i)))) * (0.5 + 0.5 * clamp(seg[i * 8 + 3], 0.0, 1.0)); d *= 0.7; }
                if (d < m.x) m = vec2(d, 5.0 + 0.5 * clamp(seg[i * 8 + 3], 0.0, 1.0));
            }
            float oak = sdRoundBox(p - beamAt, beamHalf - 0.012, 0.012);
            if (oak < m.x) m = vec2(oak, 6.0);
            return m;
        }
        vec3 wall_(vec3 p) { return p + vec3(0.0, -346.0, 0.0); }
        vec3 mirror(vec3 p, vec3 d, float rough) {
            // Under the hall is the machine: brass and shade.
            vec3 c = hallAt(vec3(p.x, p.y, p.z), d, rough);
            if (d.z < 0.0) c = mix(c, vec3(0.20, 0.145, 0.075) * (0.5 + 1.6 * valueNoise(vec2((p.x + d.x) * 3.0, (p.y + d.y) * 8.0))), smoothstep(0.0, 0.25, -d.z) * step(0.0, d.x));
            return c;
        }
        vec3 metal(vec3 p, vec3 n, vec3 v, vec3 color, float rough, float open_) {
            vec3 c = vec3(0.0);
            for (int k = 0; k < 2; k++) {
                vec3 r = glossy(-v, n, rough, k);
                float hid = 1.0, t = 0.006;
                for (int i = 0; i < 4; i++) { float d = map(p + n * 0.003 + r * t).x; hid = min(hid, 10.0 * d / t); t += clamp(d, 0.01, 0.09); if (hid < 0.0 || t > 0.3) break; }
                c += mix(vec3(0.16, 0.105, 0.05), mirror(p, r, rough), clamp(hid, 0.0, 1.0)) * 0.5;
            }
            return c * 0.8 * (color + (1.0 - color) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * 0.5) * mix(0.6, 1.0, open_);
        }
        vec4 light(Ray ray) {
            // What is outside of the box of all of it is seen through.
            vec3 k0 = (boxLow - ray.origin) / ray.direction, k1 = (boxHigh - ray.origin) / ray.direction, lo_ = min(k0, k1), hi_ = max(k0, k1);
            float in_ = max(max(lo_.x, lo_.y), max(lo_.z, 0.0)), out_ = min(hi_.x, min(hi_.y, hi_.z));
            if (out_ < in_) return vec4(0.0);
            Hit hit = march(Ray(ray.origin + ray.direction * in_, ray.direction), out_ - in_, 90);
            hit.t += in_;
            if (!hit.found || hit.id < 0.5) return vec4(0.0);
            vec3 p = hit.p, n = hit.n, v = -ray.direction, c;
            float wide = footprint(hit.t), fine = 1.0 - smoothstep(0.0006, 0.004, wide), open_ = occlusion(p, n, 0.14);
            float lit = sunlit(p + n * 0.01) * sunIn;
            if (lit > 0.01) lit *= shadow(p + n * 0.002, toSun, 0.9, 0.014, 16);
            vec3 sunLight = vec3(1.0, 0.95, 0.87) * 5.6;
            vec3 soft = (vec3(0.74, 0.78, 0.83) * (0.36 + 0.28 * n.z) + vec3(0.30, 0.23, 0.15) * 0.4 * max(-n.z, 0.0) + vec3(0.36) * max(-n.x, 0.0)) * 0.72;
            float id = floor(hit.id + 0.001);
            if (id < 2.5) {
                bool bead = id > 1.5;
                int k = int((hit.id - id) * 100.0 + 0.5), i = bead ? int(beadAt_[k * 4] + 0.5) : k;
                vec3 q = rodLocal(i, p);
                float seed = float(i) * 3.7 + float(k) * 1.3;
                float tarnish, worn = 0.0, rough, lineOf = 0.0, grime = 0.0;
                vec3 color, m = n;
                if (bead) {
                    q.y -= beadAt_[k * 4 + 1];
                    // Turned on a lathe: fine rings. Dark in the grooves, bright where fingers were.
                    float groove = smoothstep(0.004, 0.0, abs(abs(q.y) - 0.0145)) + smoothstep(0.003, 0.0, abs(abs(q.y) - 0.029));
                    tarnish = clamp(0.28 + 0.9 * fbm(q * 34.0 + seed, 4) + 0.8 * groove, 0.0, 1.0);
                    m = normalize(n + fine * 0.035 * vec3(0.0, sin(q.y * 5200.0 + 3.0 * noise(q * 60.0)), 0.0) + fine * 0.03 * vec3(noise(q * 150.0), noise(q * 150.0 + 5.0), noise(q * 150.0 + 9.0)));
                    if (q.x < -0.06) { float r = length(q.yz); m = normalize(n + fine * vec3(0.0, q.y, q.z) / max(r, 1e-4) * (0.10 * sin(r * 5200.0) + 0.5 * smoothstep(0.0012, 0.0, abs(r - 0.0045)) - 0.4 * smoothstep(0.001, 0.0, abs(r - 0.0115)))); tarnish = clamp(tarnish + 0.5 * smoothstep(0.0115, 0.0145, r), 0.0, 1.0); }
                    color = mix(vec3(0.83, 0.50, 0.15), vec3(0.20, 0.105, 0.035), tarnish * 0.8); rough = 0.13 + 0.22 * tarnish;
                } else {
                    tarnish = clamp(0.55 + 0.8 * fbm(vec3(q.xy * vec2(40.0, 9.0), seed), 4), 0.0, 1.0);
                    float scratch = smoothstep(0.35, 0.6, noise(vec3(q.x * 900.0, q.y * 6.0, seed)));
                    // The part of the rod where a bead has been moved is bright.
                    for (int b = 0; b < ${B}; b++) if (int(beadAt_[b * 4] + 0.5) == i) {
                        float d = abs(q.y - beadAt_[b * 4 + 1]);
                        worn = max(worn, smoothstep(0.075, 0.03, d) * 0.55);
                        if (beadAt_[b * 4 + 3] > 1.5 && q.y < beadAt_[b * 4 + 1]) { float w_ = max(0.00003, wide * 0.5); float o_ = beadAt_[b * 4 + 1] - 0.0354 - q.y; lineOf = max(lineOf, smoothstep(1.5 * w_, 0.5 * w_, abs(o_)) * min(1.0, 0.00005 / w_)); grime = max(grime, smoothstep(0.0022, 0.0001, o_ + 0.0003 * noise(vec3(q.x * 900.0, o_ * 3000.0, seed))) * step(0.0, o_)); }
                    }
                    float tick = abs(mod(q.y + 0.0025, 0.005) - 0.0025), ten = abs(mod(q.y + 0.005, 0.01) - 0.005), major = abs(mod(q.y + 0.025, 0.05) - 0.025), near5 = 1.0 - smoothstep(0.0004, 0.0012, wide);
                    float cut_ = max(max(smoothstep(0.0005, 0.0003, tick) * smoothstep(-0.001, 0.0008, q.x - 0.0062) * near5, smoothstep(0.0007, 0.0004, ten) * smoothstep(-0.0012, 0.001, q.x - 0.003)), smoothstep(0.0010, 0.0006, major)) * step(0.5, -sin(rodAt[i * 4 + 3]) * n.y + cos(rodAt[i * 4 + 3]) * n.z) * fine;
                    tarnish = clamp(tarnish - 0.25 * scratch, 0.0, 1.0) * (1.0 - min(worn, 1.0));
                    color = mix(vec3(0.78, 0.51, 0.19), vec3(0.17, 0.10, 0.04), tarnish * 0.85) * (1.0 - 0.75 * cut_);
                    color *= 1.0 - 0.8 * grime;
                    color = mix(color, vec3(1.0, 0.80, 0.45), lineOf);
                    // Very near: the grain of the metal, polished along the rod, and the dark of years.
                    float micro = 1.0 - smoothstep(0.00002, 0.0002, wide); tarnish = clamp(tarnish + micro * (0.25 * noise(vec3(q.x * 9000.0, q.y * 300.0, seed)) + 0.2 * noise(q * 2500.0)), 0.0, 1.0); color *= 1.0 - 0.35 * micro * (0.5 + 0.5 * noise(vec3(q.x * 14000.0, q.y * 500.0, 4.0))) * (1.0 - lineOf);
                    rough = mix(0.36, 0.2, min(worn, 1.0)) + 0.2 * tarnish;
                    m = normalize(n + fine * 0.05 * vec3(noise(vec3(q.x * 700.0, q.y * 5.0, seed)), 0.0, 0.0));
                }
                c = metal(p, m, v, color, rough, open_) + (lit > 0.002 && dot(m, v) > 0.02 ? shade(surface(color, rough + 0.08, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, sunLight) * lit * 0.7 : vec3(0.0)) + color * 0.05 * soft * open_;
                c = mix(c, vec3(1.0, 0.88, 0.66) * (0.9 + 2.2 * lit), lineOf);
                float heat_ = bead ? beadAt_[k * 4 + 2] : 0.0;
                if (heat_ > 0.01) c = mix(c, c * vec3(0.9, 0.20, 0.10), min(1.0, heat_)) + heat_ * (vec3(1.0, 0.05, 0.01) * (0.05 + 0.34 * pow(max(dot(n, v), 0.0), 4.0) * (0.35 + 0.65 * (0.5 + 0.5 * noise(p * 70.0)))) + vec3(1.0, 0.10, 0.02) * 1.5 * step(-0.036, q.x) * smoothstep(0.0028, 0.0, abs(abs(q.y) - 0.0145)) + vec3(1.0, 0.07, 0.015) * 0.6 * step(-0.036, q.x) * smoothstep(0.0022, 0.0, abs(abs(q.y) - 0.004)));
                // Rime on what looks up, in the shade.
                float rime = frost * smoothstep(0.35, 0.9, n.z) * smoothstep(0.15, 0.55, fbm(p * 40.0, 3) + 0.4 * noise(p * 6.0) + 0.2 * noise(p * 200.0) + 0.1) * (1.0 - lit) * (1.0 - min(worn, 1.0)) * (1.0 - clamp(heat_ * 3.0, 0.0, 1.0));
                c = mix(c, vec3(0.86, 0.90, 0.95) * soft * open_, 0.7 * rime);
            } else if (id < 3.5) {
                float rust = smoothstep(0.0, 0.5, fbm(p * 16.0, 4) + 0.12 * noise(p * 90.0));
                vec3 color = mix(vec3(0.075, 0.076, 0.08), vec3(0.17, 0.08, 0.04), 0.8 * rust);
                vec3 m = normalize(n + fine * 0.05 * vec3(noise(p * 150.0), noise(p * 150.0 + 4.0), noise(p * 150.0 + 8.0)));
                c = color * (soft * open_ + sunLight * 0.32 * lit * max(dot(m, toSun), 0.0)) + vec3(0.95, 0.98, 1.0) * 0.07 * smoothstep(-0.35, 0.5, reflect(-v, m).z) * (1.0 - 0.6 * rust) * open_ + (lit > 0.002 && dot(m, v) > 0.02 ? shade(surface(color, 0.45, 0.5), Hit(true, hit.t, p, m, 0.0), ray, toSun, sunLight) * lit * 0.1 * (1.0 - 0.6 * rust) : vec3(0.0));
                float rime = frost * smoothstep(0.55, 0.95, n.z) * smoothstep(0.1, 0.5, fbm(p * 24.0, 3) + 0.25 * noise(p * 120.0) + 0.15);
                c = mix(c, vec3(0.86, 0.90, 0.95) * soft * open_, 0.6 * rime);
            } else if (id < 4.5) {
                float tarnish = clamp(0.5 + 0.9 * fbm(p * 22.0, 4), 0.0, 1.0);
                vec3 color = mix(vec3(0.80, 0.49, 0.16), vec3(0.2, 0.11, 0.04), 0.8 * tarnish), m = normalize(n + fine * 0.03 * vec3(noise(p * 200.0), noise(p * 200.0 + 3.0), noise(p * 200.0 + 6.0)));
                c = metal(p, m, v, color, 0.2 + 0.2 * tarnish, open_) + shade(surface(color, 0.3, 1.0), Hit(true, hit.t, p, m, 0.0), ray, toSun, sunLight) * lit;
            } else if (id < 5.5) {
                // Grey hemp that heats from inside: the light is between the strands, and the fibres that stand up are dark against it.
                float e = clamp((hit.id - 5.0) * 2.0, 0.0, 1.0), phase = 0.0, along = 0.0, best = 1e3, out_r = 0.0052;
                for (int i = 0; i < ${cords.length ? S : 0}; i++) {
                    vec2 A = vec2(seg[i * 8 + 1], seg[i * 8 + 2]), ab = vec2(seg[i * 8 + 5], seg[i * 8 + 6]) - A, ap = p.yz - A;
                    float u = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0), l = max(length(ab), 1e-4), sx = p.x - seg[i * 8];
                    vec2 off = ap - ab * u; float d = length(vec3(sx, off));
                    if (d < best) { best = d; along = u * l + A.x; phase = atan(sx, dot(off, vec2(-ab.y, ab.x) / l)) * 3.0 + along * 330.0; out_r = d; }
                }
                float groove = 0.5 + 0.5 * cos(phase), fray = smoothstep(0.0058, 0.0066, out_r), strand = floor(phase / 6.2832);
                // Where it is hot: patches that creep along the rope, and a vein in each strand.
                float patch_ = clamp(0.5 + 1.1 * noise(vec3(along * 17.0 - time * 0.35, strand * 0.7, 2.0)) + 0.5 * noise(vec3(along * 61.0 - time * 0.9, phase * 0.3, 5.0)), 0.0, 1.0), warm = clamp(e * 0.92 - 0.28 + 0.6 * patch_ * e, 0.0, 1.0);
                float fibre = noise(vec3(phase * 2.2, along * 520.0, 3.0)), crackle = abs(noise(vec3(phase * 1.1, along * 210.0, strand))), crack = smoothstep(0.10, 0.015, crackle) * smoothstep(0.35, 0.9, warm);
                float gap = pow(groove, 14.0), glow = warm * warm * (gap * (0.06 + 1.7 * patch_ * patch_ * patch_) + 0.75 * crack);
                vec3 hemp = mix(vec3(0.50, 0.455, 0.375), vec3(0.24, 0.21, 0.175), 0.5 + 0.5 * fibre) * (0.72 + 0.34 * noise(p * 70.0)) * mix(1.0, 0.55, pow(groove, 3.0));
                hemp = mix(hemp, vec3(0.085, 0.075, 0.068) * (0.7 + 0.6 * (0.5 + 0.5 * fibre)), 0.86 * smoothstep(0.2, 0.75, warm));
                hemp = mix(hemp, vec3(0.42, 0.40, 0.38), 0.5 * smoothstep(0.55, 0.95, warm) * smoothstep(0.1, 0.6, noise(vec3(phase, along * 90.0, 9.0))));
                c = hemp * (soft * (0.35 + 0.65 * open_) + sunLight * 0.34 * lit * max(dot(n, toSun), 0.0));
                float beat = 0.88 + 0.12 * sin(time * 61.0 + along * 26.0) * sin(time * 17.0 - along * 9.0);
                vec3 heat_ = mix(vec3(0.75, 0.030, 0.006), mix(vec3(1.0, 0.11, 0.018), vec3(1.0, 0.27, 0.06), smoothstep(0.6, 1.1, glow)), smoothstep(0.1, 0.5, glow));
                // Under the crust it is red, as skin is before a lamp.
                c += vec3(0.75, 0.05, 0.012) * warm * warm * 0.10 * (0.4 + 0.6 * patch_);
                c += heat_ * beat * glow * 5.2 + vec3(1.0, 0.16, 0.04) * warm * fray * step(0.6, noise(vec3(along * 900.0, phase, 1.0))) * 1.4;
            } else if (id < 6.5) {
                vec3 w = p - beamAt;
                vec3 color = wood(p.y, vec2(p.x, p.z * 0.7), vec3(0.36, 0.265, 0.18));
                float top_ = smoothstep(0.6, 0.95, n.z), wear = fbm(p.xy * vec2(3.0, 0.8), 4), ring = length(p.xy - vec2(beamAt.x + 0.04, floor(p.y / 0.9) * 0.9 + 0.35));
                color *= 0.75 + 0.5 * wear + 0.3 * smoothstep(0.02, 0.0, abs(abs(w.x) - beamHalf.x)) ;
                color *= 1.0 - 0.35 * top_ * smoothstep(0.004, 0.0, abs(ring - 0.042 - 0.004 * noise(p * 20.0)));
                color = mix(color, vec3(0.07, 0.055, 0.045), 0.7 * top_ * smoothstep(0.32, 0.5, fbm(p.xy * 5.0 + 7.0, 4)));
                float fluff = top_ * smoothstep(0.15, 0.5, fbm(p.xy * vec2(7.0, 4.0), 4) + 0.22 - 0.5 * open_ + 0.2);
                color = mix(color, vec3(0.62, 0.57, 0.48), 0.55 * fluff);
                vec3 m = normalize(n + fine * 0.22 * vec3(noise(p * vec3(160.0, 8.0, 160.0)), 0.0, noise(p * vec3(160.0, 8.0, 160.0) + 4.0)));
                c = color * (soft * open_ * 1.05 + sunLight * 0.34 * lit * max(dot(m, toSun), 0.0));
                float rime = frost * top_ * smoothstep(0.05, 0.4, fbm(p * vec3(7.0, 3.5, 7.0), 4) + 0.22 * noise(p * 46.0) + 0.05 - 0.25 * fluff) * (0.55 + 0.45 * noise(p * 260.0)) * (1.0 - 0.85 * lit);
                c = mix(c, vec3(0.86, 0.90, 0.95) * soft * open_, 0.65 * rime);
            } else {
                vec3 color = vec3(0.10, 0.10, 0.105);
                c = color * soft * open_ + mirror(p, reflect(-v, n), 0.35) * 0.22 * open_ + shade(surface(vec3(0.3), 0.35, 1.0), hit, ray, toSun, sunLight) * lit;
            }
            // What is near a hot cord is red on the side that looks to it.
            if (id < 4.5 || id > 5.9) {
                float red = 0.0;
                for (int i = 0; i < ${cords.length ? S : 0}; i++) if (seg[i * 8 + 3] > 0.02) {
                    vec3 A = vec3(seg[i * 8], seg[i * 8 + 1], seg[i * 8 + 2]), ab = vec3(seg[i * 8 + 4], seg[i * 8 + 5], seg[i * 8 + 6]) - A;
                    vec3 d = A + ab * clamp(dot(p - A, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0) - p; float r2 = dot(d, d);
                    red += seg[i * 8 + 3] * seg[i * 8 + 3] * (0.25 + 0.75 * max(dot(n, d) / sqrt(r2 + 1e-6), 0.0)) * 0.00022 / (r2 + 0.0005) * min(1.0, length(ab) * 14.0);
                }
                vec3 base = id < 2.5 ? vec3(0.8, 0.45, 0.2) : id < 3.5 ? vec3(0.12) : id < 4.5 ? vec3(0.8, 0.45, 0.2) : vec3(0.34, 0.24, 0.17);
                c += base * vec3(1.0, 0.06, 0.015) * red * (0.9 + 0.1 * sin(time * 37.0));
            }
            return vec4(c, 1.0);
        }`,
    })
}
