// Things of the film that one can pick up: blocks with words, bars and tickets of amber, sheets, apples, tags of tin, boards. Each one is a
// closed form with a place and a turn of its own, and the list of them is a texture that the shader reads for each frame.
import { letters, numbers } from 'vizmatic/stage'
import type { V3 } from './orchard'
import { FROST } from './frost'

/** What a thing is made of. */
export const TONE = { block: 0, option: 1, amber: 2, paper: 3, tin: 4, graphite: 5, wood: 6, apple: 7, strip: 8, socket: 9, stone: 10, glass: 11, plate: 12, ember: 13, cold: 14, lantern: 15 } as const
export interface Item {
    at: V3; /** Half of its width, its depth and its height. A ball has its radius first, and a column its radius and its half height. */ half: V3
    tone: keyof typeof TONE; form?: 'box' | 'ball' | 'column' | 'sheet' | 'bowl' | 'lantern'
    /** It looks to -y with yaw 0, and is turned to the left. Pitch tilts its top away from us, roll turns it in its plane. */ yaw?: number; pitch?: number; roll?: number
    /** Its axes, in place of the turns. */ x?: V3; z?: V3
    word?: string; /** How high a capital of it is. */ cap?: number; /** Another line under it. */ word2?: string
    lit?: number; /** 0 is there, 1 is gone. */ gone?: number; mark?: 'check' | 'cross' | 'what'; marked?: number; frost?: number; /** Any number from 0 to 1 for its material: how gray an apple is, or how golden its leaf. */ tint?: number
    group?: number
}
export interface KitOptions { /** All words that a thing can have. */ words: readonly string[]; most: number; groups?: number; items: (t: number) => readonly Item[]; /** The first words of the sheet belong to others: to plates and to the gate. */ name?: string; shade?: boolean; frost?: boolean }
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export function axesOf(q: Item): [V3, V3] {
    if (q.x && q.z) return [q.x, q.z]
    const y = q.yaw ?? 0, p = q.pitch ?? 0, r = q.roll ?? 0, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), X: V3 = [cy, sy, 0], Y: V3 = [-sy * cp, cy * cp, -sp], Z = cross(X, Y), cr = Math.cos(r), sr = Math.sin(r)
    return [[0, 1, 2].map((k) => X[k]! * cr + Z[k]! * sr) as unknown as V3, [0, 1, 2].map((k) => Z[k]! * cr - X[k]! * sr) as unknown as V3]
}
const MARK = { check: 1, cross: 2, what: 3 } as const, FORM = { box: 1, ball: 2, column: 3, sheet: 4, bowl: 5, lantern: 6 } as const

export function kit(o: KitOptions): { extra: string; scene: string; ground: string; uniforms: Record<string, unknown>; textures: Record<string, unknown> } {
    const groups = o.groups ?? 1, index = new Map(o.words.map((w, i) => [w, i])); let frameOf: { t: number; list: Item[]; key: string } | null = null, last: { t: number; rows: Float32Array; lo: number[][]; hi: number[][]; range: number[][] } | null = null
    const find = (w: string | undefined): number => { if (w === undefined) return -1; const i = index.get(w); if (i === undefined) throw new Error(`kit: ${JSON.stringify(w)} is not in the words of the kit`); return i }
    const now = (t: number) => {
        if (last?.t === t) return last
        // A thing that comes or goes while the shutter is open would mix two lists: then the whole frame has the list of its middle.
        const tq = Math.round(t * 30) / 30, there = (list: readonly Item[]): Item[] => list.filter((q) => (q.gone ?? 0) < 0.99), counts = (list: readonly Item[]): string => { const n = new Array<number>(groups).fill(0); for (const q of list) n[q.group ?? 0]!++; return n.join() }
        if (frameOf?.t !== tq) { const list = there(o.items(tq)); frameOf = { t: tq, list, key: counts(list) } }
        let all = Math.abs(t - tq) < 1e-6 ? frameOf.list : there(o.items(t)); if (Math.abs(t - tq) < 0.0105 && counts(all) !== frameOf.key) all = frameOf.list
        const rows = new Float32Array(o.most * 5 * 4), lo: number[][] = [], hi: number[][] = [], range: number[][] = []; let n = 0
        if (all.length > o.most) throw new Error(`kit ${o.name ?? ''}: ${all.length} things at ${t.toFixed(2)} s, and there is room for ${o.most}`)
        for (let g = 0; g < groups; g++) {
            const from = n, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]
            for (const q of all) {
                if ((q.group ?? 0) !== g) continue
                const [x, z] = axesOf(q), k = 1 - (q.gone ?? 0), h = q.half.map((v) => v * (k < 1 ? k : 1)), rad = q.form === 'ball' ? h[0]! : Math.hypot(h[0]!, h[1]!, h[2]!)
                for (const c of [0, 1, 2]) { a[c] = Math.min(a[c]!, q.at[c]! - rad); b[c] = Math.max(b[c]!, q.at[c]! + rad) }
                rows.set([...q.at, FORM[q.form ?? 'box'], ...x, h[0]!, ...z, h[2]!, h[1]!, find(q.word), TONE[q.tone], q.lit ?? 0, (q.cap ?? 0.1) * k, (q.mark ? MARK[q.mark] : 0) + 10 * (find(q.word2) + 1), q.mark ? q.marked ?? 1 : q.frost ?? 0, q.tint ?? 0], n * 20); n++
            }
            lo.push(n > from ? a : [0, 0, -99]); hi.push(n > from ? b : [0, 0, -98]); range.push([from, n])
        }
        return last = { t, rows, lo, hi, range }
    }
    return {
        textures: { kitData: (t: number) => numbers(now(t).rows.slice(), { size: [5, o.most], channels: 4, smooth: false }), kitSay: letters(o.words.length ? [...o.words] : ['-'], { font: 'sans', weight: 700, size: 1, detail: 4096 }) },
        uniforms: { kitSun: 1, thinOn: 0, kitLo: (t: number) => now(t).lo, kitHi: (t: number) => now(t).hi, kitRange: (t: number) => now(t).range },
        extra: /* glsl */ `
        ${o.frost === false ? '' : FROST}
        struct KitHit { Hit h; int who; vec3 q; vec3 m; };
        KitHit kitHit(vec3 o, vec3 d, float far) {
            KitHit k; k.h.found = false; k.h.t = far; k.who = -1; Ray r = Ray(o, d); float b0, b1;
            for (int g = 0; g < kitRangeCount; g++) {
                if (kitRange[g].y - kitRange[g].x < 0.5 || !inBox(r, kitLo[g], kitHi[g], b0, b1) || b0 > k.h.t) continue;
                for (int i = int(kitRange[g].x); i < int(kitRange[g].y + 0.5); i++) {
                    vec4 a = texelFetch(kitData, ivec2(0, i), 0); vec3 e = o - a.xyz; float al = -dot(e, d); vec4 xh = texelFetch(kitData, ivec2(1, i), 0), zh = texelFetch(kitData, ivec2(2, i), 0); float hy = texelFetch(kitData, ivec2(3, i), 0).x, rad2 = a.w > 1.5 && a.w < 2.5 ? xh.w * xh.w : xh.w * xh.w + zh.w * zh.w + hy * hy, off = dot(e, e) - al * al;
                    if (off > rad2 || al < -sqrt(rad2)) continue;
                    if (a.w > 1.5 && a.w < 2.5) { float t = al - sqrt(rad2 - off); if (t < 0.05 || t > k.h.t) continue; vec3 n = (e + d * t) / xh.w; vec3 X = xh.xyz, Z = zh.xyz, Y = cross(Z, X); k.h = Hit(true, t, o + d * t, n, 0.0); k.who = i; k.q = xh.w * vec3(dot(n, X), dot(n, Y), dot(n, Z)); k.m = vec3(dot(n, X), dot(n, Y), dot(n, Z)); continue; }
                    vec3 X = xh.xyz, Z = zh.xyz, Y = cross(Z, X), lo = vec3(dot(e, X), dot(e, Y), dot(e, Z)), ld = vec3(dot(d, X), dot(d, Y), dot(d, Z));
                    if (a.w > 2.5 && a.w < 3.5) { float aa = dot(ld.xy, ld.xy), bb = dot(lo.xy, ld.xy), q = bb * bb - aa * (dot(lo.xy, lo.xy) - xh.w * xh.w); if (q < 0.0) continue; float t = (-bb - sqrt(q)) / aa; vec3 p = lo + ld * t, m = vec3(p.xy / xh.w, 0.0); if (abs(p.z) > zh.w) { float s = -sign(ld.z); t = (s * zh.w - lo.z) / ld.z; p = lo + ld * t; if (length(p.xy) > xh.w) continue; m = vec3(0.0, 0.0, s); } if (t < 0.05 || t > k.h.t) continue; k.h = Hit(true, t, o + d * t, X * m.x + Y * m.y + Z * m.z, 0.0); k.who = i; k.q = p; k.m = m; continue; }
                    if (a.w > 5.5) { // A paper lantern: a barrel that is cut at its top and its bottom, and a thread.
                        vec3 sc = vec3(1.0 / xh.w, 1.0 / xh.w, 1.0 / zh.w), so_ = lo * sc, sd_ = ld * sc; float qa = dot(sd_, sd_), qb = dot(so_, sd_), qc = dot(so_, so_) - 1.0, qq = qb * qb - qa * qc, best = 1e5; vec3 bm = vec3(0.0); float bid = 6.0;
                        if (qq > 0.0) { float s1 = sqrt(qq), t1 = (-qb - s1) / qa, t2 = (-qb + s1) / qa; float z1 = lo.z + ld.z * t1; if (t1 > 0.05 && abs(z1) < 0.80 * zh.w) { best = t1; } else { float tc = (-sign(ld.z) * 0.80 * zh.w - lo.z) / ld.z; vec3 pc = lo + ld * tc; if (tc > 0.05 && tc > t1 && tc < t2 && length(pc.xy) < 0.62 * xh.w) { best = tc; bid = 7.0; } } }
                        float ta = dot(ld.xy, ld.xy), tb = dot(lo.xy, ld.xy), tq = tb * tb - ta * (dot(lo.xy, lo.xy) - 0.000036); if (tq > 0.0) { float tt = (-tb - sqrt(tq)) / ta, tz = lo.z + ld.z * tt; if (tt > 0.05 && tt < best && tz > 0.8 * zh.w && tz < 0.8 * zh.w + hy) { best = tt; bid = 8.0; } }
                        if (best > 1e4 || best > k.h.t) continue; vec3 pb = lo + ld * best; bm = bid > 7.5 ? vec3(pb.xy / 0.006, 0.0) : bid > 6.5 ? vec3(0.0, 0.0, -sign(ld.z)) : normalize(pb * sc * sc); k.h = Hit(true, best, o + d * best, X * bm.x + Y * bm.y + Z * bm.z, 0.0); k.h.id = bid; k.who = i; k.q = pb; k.m = bm; continue; }
                    if (a.w > 4.5) { float b2 = dot(lo, ld), cc = dot(lo, lo) - xh.w * xh.w, q = b2 * b2 - cc; if (q < 0.0) continue; float s = sqrt(q), tt = -b2 - s, flip = 1.0; vec3 pb = lo + ld * tt; if (tt < 0.05 || pb.z > 0.0) { tt = -b2 + s; pb = lo + ld * tt; flip = -1.0; if (tt < 0.05 || pb.z > 0.0) continue; } if (tt > k.h.t) continue; vec3 mb_ = flip * pb / xh.w; k.h = Hit(true, tt, o + d * tt, X * mb_.x + Y * mb_.y + Z * mb_.z, 0.0); k.h.id = 3.0; k.who = i; k.q = pb; k.m = mb_; continue; }
                    if (a.w > 3.5 && a.w < 4.5) { float t = -lo.y / ld.y; if (t < 0.05 || t > k.h.t) continue; vec3 p = lo + ld * t; vec2 c = p.xz + 0.10 * vec2(p.z * p.z, p.x * p.x) * (hash(float(i)) - 0.5) / max(xh.w, 0.1); if (abs(c.x) > xh.w || abs(c.y) > zh.w) continue; vec3 m = vec3(0.0, -1.0, 0.0); k.h = Hit(true, t, o + d * t, ld.y > 0.0 ? -Y : Y, 1.0); k.h.id = ld.y > 0.0 ? 1.0 : 2.0; k.who = i; k.q = p; k.m = m; continue; }
                    vec3 H = vec3(xh.w, hy, zh.w), inv = 1.0 / ld, t0 = (-H - lo) * inv, t1 = (H - lo) * inv, mn = min(t0, t1), mx = max(t0, t1); float tn = max(max(mn.x, mn.y), mn.z), tx = min(min(mx.x, mx.y), mx.z); if (tn > tx || tn < 0.05 || tn > k.h.t) continue;
                    vec3 m = -sign(ld) * step(mn.yzx, mn.xyz) * step(mn.zxy, mn.xyz), p = lo + ld * tn;
                    // Round edges: the side of the face leans to the edge that is near.
                    float ed = 0.16 * min(min(H.x, H.z), max(hy, 0.02) * 2.0); vec3 near_ = smoothstep(vec3(ed), vec3(0.0), H - abs(p)) * sign(p) * (1.0 - abs(m)); vec3 mb = normalize(m + near_ * 0.85);
                    k.h = Hit(true, tn, o + d * tn, X * mb.x + Y * mb.y + Z * mb.z, 0.0); k.h.id = m.y < -0.5 ? 1.0 : 3.0; k.who = i; k.q = p; k.m = m;
                }
            }
            return k;
        }
        float signOf(float mark, vec2 u) { return mark < 1.5 ? min(sdSegment(u, vec2(-0.52, -0.04), vec2(-0.16, -0.44)), sdSegment(u, vec2(-0.16, -0.44), vec2(0.54, 0.46))) - 0.13 : mark < 2.5 ? min(sdSegment(u, vec2(-0.45, -0.45), vec2(0.45, 0.45)), sdSegment(u, vec2(0.45, -0.45), vec2(-0.45, 0.45))) - 0.13 : 9.0; }
        vec3 kitLight(KitHit k, vec3 d) {
            vec4 a = texelFetch(kitData, ivec2(0, k.who), 0), xh = texelFetch(kitData, ivec2(1, k.who), 0), zh = texelFetch(kitData, ivec2(2, k.who), 0), c3 = texelFetch(kitData, ivec2(3, k.who), 0), c4 = texelFetch(kitData, ivec2(4, k.who), 0); int tone = int(c3.z + 0.5); float lit = c3.w, cap = c4.x, mark = mod(c4.y + 0.01, 10.0), tint = c4.w, wide = footprint(k.h.t), aa = max(wide * 0.75, 0.0003); int w1 = int(floor(c3.y + 0.5)), w2 = int(floor(c4.y / 10.0 + 0.01)) - 1; vec3 X = xh.xyz, Z = zh.xyz, n = k.h.n, q = k.q; vec2 f = vec2(q.x, q.z); bool front = k.m.y < -0.5 && (a.w < 3.5 || k.h.id < 1.5); float seed = hash(float(k.who) + 0.5);
            // Words on the front, in one line or two.
            float w = 9.0; if (front && w1 >= 0) { float dy = w2 >= 0 ? 0.82 * cap : 0.0; w = kitSay(w1, (f - vec2(0.0, dy)) / cap) * cap; if (w2 >= 0) w = min(w, kitSay(w2, (f + vec2(0.0, dy)) / cap) * cap); } float in_ = smoothstep(aa, -aa, w);
            vec3 col = vec3(0.8), glow = vec3(0.0); float rough = 0.6, metal = 0.0, thin_ = 0.0, floor_ = 0.16; vec4 g = tile(a.xyz * 0.37 + q * 3.0, wide * 3.0), g2 = tile(a.xyz + q * 19.0, wide * 19.0);
            float bev = front && w1 >= 0 ? smoothstep(0.016 * cap / 0.1, 0.0, abs(w)) : 0.0;
            if (tone == 0) { col = mix(vec3(0.78, 0.765, 0.72) * (1.0 + 0.05 * g.x), vec3(0.40, 0.006, 0.010), in_); rough = 0.26; n = normalize(n + (X * dFdx(w) * 0.0) + bev * 0.35 * Z * sign(q.z)); glow = vec3(1.0, 0.72, 0.36) * lit * 0.30 * (1.0 - in_); floor_ = 0.20; }
            else if (tone == 1) { col = mix(vec3(0.46, 0.49, 0.53) * mix(1.0, 0.12, clamp(tint, 0.0, 1.0)), vec3(0.015, 0.018, 0.03), in_); rough = 0.4; glow = mix(vec3(1.0, 0.74, 0.40) * lit * 0.75, vec3(0.0), in_); floor_ = 0.14 + 0.2 * lit; }
            else if (tone == 2) {
                // Amber glass: the ray bends, goes through, and one sees the far edges, how deep it is, and the light that comes up in it.
                vec3 H = vec3(xh.w, c3.x, zh.w), Yg = cross(Z, X), ldg = vec3(dot(d, X), dot(d, Yg), dot(d, Z)), nlg = normalize(vec3(dot(n, X), dot(n, Yg), dot(n, Z))), r; bool box_ = a.w < 1.5; if (!box_ && cap > 0.0 && abs(nlg.z) < 0.6) { float rv = (fract((q.z + H.z) / cap) - 0.5) * 2.0, seen_ = fine(k.h.t, cap); nlg = normalize(vec3(nlg.xy, nlg.z + 0.75 * rv * seen_)); n = X * nlg.x + Yg * nlg.y + Z * nlg.z; } r = refract(ldg, nlg, 0.69); float Lg; vec3 sgn = vec3(r.x < 0.0 ? -1.0 : 1.0, r.y < 0.0 ? -1.0 : 1.0, r.z < 0.0 ? -1.0 : 1.0), rs = sgn * max(abs(r), vec3(1e-4));
                if (box_) { vec3 t3 = (sgn * H - q) / rs; Lg = max(min(min(t3.x, t3.y), t3.z), 0.0); } else { float aa_ = dot(r.xy, r.xy), bb_ = dot(q.xy, r.xy); Lg = aa_ > 1e-5 ? max(-2.0 * bb_ / aa_, 0.0) : 2.0 * H.z; Lg = min(Lg, max((sgn.z * H.z - q.z) / rs.z, 0.0)); }
                vec3 eg = q + r * Lg, ae = abs(eg) / H, aq = abs(q) / H; float fe = box_ ? smoothstep(0.86, 0.995, max(min(ae.x, ae.y), max(min(ae.y, ae.z), min(ae.x, ae.z)))) : smoothstep(0.90, 1.0, ae.z), ne_ = box_ ? smoothstep(0.90, 0.995, max(min(aq.x, aq.y), max(min(aq.y, aq.z), min(aq.x, aq.z)))) : smoothstep(0.95, 1.0, aq.z);
                float small_ = min(H.x, min(H.y, H.z)) * 2.0; vec3 Tg = exp(-vec3(0.30, 1.30, 5.0) * Lg / max(small_ * 1.7, 0.03)), rw = normalize(X * r.x + Yg * r.y + Z * r.z), back_ = rw.z > -0.02 ? skyOf(rw) : mix(amb * 0.35, fog_ * 0.8, 0.5); float up_ = smoothstep(H.z, -H.z, eg.z), nearUp = smoothstep(H.z, -H.z, q.z);
                glow = back_ * Tg + vec3(1.0, 0.47, 0.085) * (0.030 + 1.05 * lit + (0.16 + 0.75 * run) * (0.20 * up_ + 0.65 * up_ * up_ * up_)) * (1.0 - Tg.b) * (0.75 + 0.6 * g.x) + vec3(1.0, 0.70, 0.28) * (0.42 * fe + 0.30 * ne_) * (0.10 + 1.2 * lit + (0.15 + 0.7 * run) * mix(up_, nearUp, 0.5));
                if (!box_ && cap > 0.0) { float qz = (q.z + H.z) / cap, sv = abs(fract(qz) - 0.5), sd_ = fine(k.h.t, cap), seam = smoothstep(0.36, 0.49, sv) * sd_, ten = abs(qz / 10.0 - floor(qz / 10.0 + 0.5)) * 10.0, big = smoothstep(0.75, 0.25, ten); glow = glow * (1.0 - 0.60 * seam) + vec3(1.0, 0.80, 0.45) * 0.30 * smoothstep(0.18, 0.32, sv) * smoothstep(0.44, 0.34, sv) * sd_ * (0.2 + lit) + vec3(1.0, 0.86, 0.58) * big * (0.35 + lit); glow *= 1.0 - 0.45 * smoothstep(0.55, 1.0, length(q.xy) / H.x * abs(dot(normalize(q.xy + 1e-4), normalize(vec2(-ldg.y, ldg.x) + 1e-4)))); }
                col = vec3(0.020, 0.006, 0.001); rough = 0.04; floor_ = 0.0;
                if (tint > 0.0) { float off_ = clamp(tint, 0.0, 1.0); glow *= 1.0 - 0.97 * off_; col = mix(col, vec3(0.045, 0.050, 0.065), off_); }
                if (front && w1 >= 0) { glow *= 1.0 - 0.9 * in_; col = mix(col, vec3(0.05, 0.02, 0.0), in_); }
            }
            else if (tone == 15) {
                // A paper lantern. tint is its kind: 0 is not lit, 1 gold, 2 an ember, 3 cold. cap is the gold core in a cold one.
                vec3 Yl = cross(Z, X), ldl = vec3(dot(d, X), dot(d, Yl), dot(d, Z)), Fl = vec3(0.0, 0.0, -0.18 * zh.w), vl = Fl - q; float Rl = xh.w, df = length(vl - ldl * dot(vl, ldl)) / Rl, fl_ = 1.0 + 0.10 * sin(time * 7.0 + seed * 40.0) + 0.07 * sin(time * 12.7 + seed * 17.0), body = exp(-df * df * 1.9), core = exp(-df * df * 22.0);
                vec4 fb = tile(vec3(atan(q.y, q.x) * 2.2, q.z / Rl * 7.0 + seed * 7.0, 1.0)), fc = tile(q * (9.0 / Rl) + seed * 5.0); float paper = clamp(0.86 + 0.50 * fb.x + 0.30 * fc.x, 0.35, 1.4), ribs = smoothstep(0.10, 0.03, abs(fract(q.z / zh.w * 3.0 + 0.5) - 0.5)) * fine(k.h.t, 0.02 * Rl / 0.16), ring_ = smoothstep(0.68, 0.74, abs(q.z) / zh.w); vec3 em;
                if (tint < 0.5) em = vec3(0.0); else if (tint < 1.5) em = (vec3(1.0, 0.50, 0.125) * (0.34 + 1.05 * body) * paper + vec3(1.0, 0.82, 0.48) * core * 2.4) * fl_; else if (tint < 2.5) em = vec3(0.34, 0.022, 0.006) * (0.08 + 0.48 * body) * paper + vec3(1.0, 0.15, 0.025) * core * 0.75 * fl_; else em = vec3(0.070, 0.22, 0.78) * (0.24 + 0.80 * body) * paper * (1.0 - 0.80 * cap * exp(-df * df * 2.6)) + vec3(0.45, 0.70, 1.15) * core * 0.9 * step(cap, 0.02) + cap * (vec3(1.0, 0.46, 0.085) * exp(-df * df * 4.5) * 1.15 + vec3(1.0, 0.72, 0.28) * exp(-df * df * 34.0) * 2.2) * fl_;
                em *= lit; float ink = mark > 0.5 && q.y < 0.0 ? smoothstep(aa, -aa, signOf(mark, vec2(q.x, q.z) / (0.62 * Rl)) * 0.62 * Rl) * c4.z : 0.0;
                col = vec3(0.50, 0.47, 0.41) * paper; rough = 0.9; glow = em * (1.0 - 0.55 * ribs) * (1.0 - 0.93 * ink); col *= 1.0 - 0.8 * ink;
                if (k.h.id > 7.5) { col = vec3(0.10, 0.09, 0.08); glow = vec3(0.0); } else if (k.h.id > 6.5) { col = vec3(0.10, 0.065, 0.04); glow = em * 0.5 * smoothstep(0.9, 0.3, length(q.xy) / (0.62 * Rl)); } else { col = mix(col, vec3(0.075, 0.045, 0.025), ring_); glow *= 1.0 - 0.92 * ring_; }
                floor_ = 0.0;
            }
            else if (tone == 3 || tone == 8) {
                col = vec3(0.76, 0.745, 0.70) * (1.0 + 0.08 * g2.x); rough = 0.9; bool under = a.w > 3.5 && k.h.id > 1.5; vec2 u = vec2(under ? -f.x : f.x, f.y); float H = zh.w, W = xh.w;
                if (tone == 3 && w1 < 0 && mark < 0.5 && tint < 1.5) { float lines = 0.0; float row_ = floor((H * 0.86 - u.y) / (H * 0.13)), v = fract((H * 0.86 - u.y) / (H * 0.13)); if (u.y < H * 0.86 && u.y > -H * 0.86 && abs(u.x) < W * 0.80) { float len = 0.55 + 0.45 * hash(vec2(row_, float(k.who))); lines = smoothstep(0.40, 0.25, abs(v - 0.5)) * step(u.x, W * (1.6 * len - 0.8)) * step(0.2, hash(vec2(floor(u.x / W * 9.0), row_ + float(k.who) * 7.0))); } col = mix(col, vec3(0.14, 0.15, 0.18), lines * (under ? 0.12 : 0.6)); }
                if (tint > 0.0) in_ *= smoothstep(0.004, -0.004, f.x - mix(-xh.w, xh.w, tint)); if (tone == 8 && w1 < 0) col = vec3(0.42, 0.006, 0.010); if (w1 >= 0) col = mix(col, tone == 8 ? vec3(0.42, 0.006, 0.010) : vec3(0.012, 0.014, 0.025), in_);
                glow = vec3(1.0, 0.80, 0.45) * lit * 0.35 * (1.0 - in_); if (tone == 8 && w1 >= 0) glow += vec3(1.0, 0.70, 0.32) * 2.2 * exp(-1.7 * abs(length(k.h.p.xy) - 4.2)) * (1.0 - 0.9 * in_); float nl = dot(n, toSun); glow += col * SUN * (0.22 + 0.20 * thinOn) * max(-nl, 0.0) * (1.0 - 0.45 * thinOn * smoothstep(0.75, 1.0, max(abs(f.x) / xh.w, abs(f.y) / zh.w)));
            }
            else if (tone == 4) { float ring_ = a.w > 2.5 && a.w < 3.5 ? 0.0 : smoothstep(0.016, 0.006, abs(sdRoundBox(f, vec2(xh.w, zh.w), 0.02) + 0.03)); col = vec3(0.58, 0.59, 0.60) * (0.85 + 0.4 * g.x); metal = 1.0; rough = 0.30 + 0.25 * g2.x; n = normalize(n + 0.06 * g2.yzw + ring_ * 0.2 * X); col = mix(col, vec3(0.03), in_ * 0.95); glow = vec3(1.0, 0.62, 0.18) * lit * (1.0 - in_) * 0.55 + vec3(0.06, 0.065, 0.075) * (1.0 - in_); if (in_ > 0.5) metal = 0.0; }
            else if (tone == 5) { col = vec3(0.026, 0.028, 0.032) * (1.0 + 0.9 * g.x); rough = 0.32; if (a.w > 2.5 && a.w < 3.5) { float sl = abs(fract(atan(q.x, q.y) / 6.2831853 * 26.0) - 0.5); glow = abs(k.m.z) < 0.5 ? vec3(1.0, 0.74, 0.38) * lit * 2.2 * smoothstep(0.22, 0.14, sl) * smoothstep(0.62, 0.52, abs(q.z) / zh.w) : vec3(1.0, 0.70, 0.34) * lit * 0.5 * smoothstep(0.03, 0.01, abs(length(q.xy) / xh.w - 0.8)); } else glow = vec3(1.0, 0.74, 0.38) * lit * (0.10 + 0.9 * smoothstep(0.75, 1.0, abs(q.z) / zh.w)); floor_ = 0.02; }
            else if (tone == 6) { vec4 wd = tile(vec3(q.x * 2.0, q.y * 9.0, q.z * 9.0) + seed * 9.0, wide * 9.0), wf = tile(vec3(q.x * 9.0, q.y * 60.0, q.z * 60.0) + seed * 5.0, wide * 60.0); col = vec3(0.235, 0.140, 0.075) * (1.0 + 1.1 * wd.x + 0.7 * wf.x) * (0.85 + 0.3 * seed); rough = 0.6; n = normalize(n + 0.16 * vec3(wf.y, wf.w, wd.y)); glow = col * vec3(1.0, 0.75, 0.4) * lit; floor_ = 0.05; }
            else if (tone == 7) { vec3 m = k.m; float cheek = smoothstep(-0.2, 0.8, m.x * 0.6 + 0.5 * sin(seed * 20.0) + 0.4 * g.x); vec3 red = mix(vec3(0.60, 0.030, 0.020), vec3(0.62, 0.30, 0.05), cheek * 0.7), ash = vec3(0.17, 0.175, 0.185) * (1.0 + 0.4 * g.x); col = mix(red * (1.0 + 0.35 * tile(vec3(m * 5.0 + seed * 9.0)).x), ash, tint); col *= 1.0 - 0.6 * smoothstep(0.22, 0.0, length(m.xy)) * step(0.0, m.z); rough = 0.30 + 0.3 * tint; floor_ = 0.08;
                if (mark > 0.5 && m.y < 0.0) { vec2 u = m.xz / 0.82; float disc = length(m.xz) - 0.74, am = wide / xh.w, sg = signOf(mark, u * 1.05) * 0.82, on_ = c4.z; col = mix(col, vec3(0.88, 0.87, 0.82), smoothstep(am, -am, disc) * on_); col = mix(col, mark < 1.5 ? vec3(0.015, 0.25, 0.07) : vec3(0.60, 0.012, 0.020), smoothstep(am, -am, sg) * on_ * step(disc, 0.0)); floor_ = 0.20; } glow = vec3(1.0, 0.62, 0.22) * lit * 0.10 * (1.0 - tint); }
            else if (tone == 9) { float e = sdRoundBox(f, vec2(xh.w, zh.w), 0.03), line_ = smoothstep(aa * 2.0, 0.0, abs(e + 0.022) - 0.010); col = mix(vec3(0.035, 0.038, 0.045), vec3(0.75, 0.72, 0.62), line_ * 0.8); glow = vec3(1.0, 0.74, 0.36) * (line_ * (0.35 + lit) + lit * 0.25 * exp(e * 16.0)); rough = 0.5; if (front && w1 >= 0) glow += vec3(1.0, 0.80, 0.50) * in_ * (0.5 + lit); floor_ = 0.02; }
            else if (tone == 10) { col = vec3(0.29, 0.28, 0.26) * (1.0 + 0.5 * g.x + 0.4 * g2.x); rough = 0.9; n = normalize(n + 0.2 * g2.yzw); glow = vec3(1.0, 0.62, 0.22) * lit * 1.9 * in_; col *= 1.0 - 0.75 * in_; }
            else if (tone == 13) { float fl = 0.60 + 0.40 * sin(time * (2.0 + 2.0 * seed) + seed * 40.0); vec3 eh = abs(q) / vec3(xh.w, c3.x, zh.w); float ed_ = smoothstep(0.70, 1.0, max(min(max(eh.x, eh.y), max(eh.y, eh.z)), min(eh.x, eh.z))); col = vec3(0.030, 0.006, 0.004) + 0.02 * g.x; glow = vec3(0.62, 0.055, 0.012) * lit * (0.30 + 0.55 * fl * ed_ + 0.25 * max(0.0, 0.5 + 0.5 * tile(q * 5.0 + seed * 9.0).x)); rough = 0.7; }
            else if (tone == 14) { vec3 eh = abs(q) / vec3(xh.w, c3.x, zh.w); float ed_ = smoothstep(0.70, 1.0, max(min(max(eh.x, eh.y), max(eh.y, eh.z)), min(eh.x, eh.z))); col = vec3(0.02, 0.04, 0.09); glow = vec3(0.16, 0.40, 1.05) * lit * (0.35 + 0.65 * ed_); rough = 0.3; }
            else if (tone == 12) { float e = sdRoundBox(f, vec2(xh.w, zh.w), 0.03); col = mix(vec3(0.86, 0.855, 0.82), vec3(0.012, 0.018, 0.05), max(in_, front ? smoothstep(aa, -aa, abs(e + 0.16 * cap) - 0.04 * cap) : 0.0)); rough = 0.93; floor_ = 0.22; glow = mix(vec3(0.86, 0.855, 0.82) * vec3(1.0, 0.60, 0.26), vec3(0.0), in_) * lit * (0.42 + 0.75 * smoothstep(zh.w, -zh.w, q.z)); }
            if (mark > 0.5 && front && (tone == 3 || tone == 12 || tone == 4)) { float sg = signOf(mark, f / (min(xh.w, zh.w) * 0.80)) * min(xh.w, zh.w) * 0.80; col = mix(col, mark < 1.5 ? vec3(0.015, 0.22, 0.07) : vec3(0.55, 0.014, 0.020), smoothstep(aa, -aa, sg) * c4.z); if (tone == 3) glow *= 1.0 - 0.90 * smoothstep(aa, -aa, sg) * c4.z; }
            if (c4.z > 0.001 && mark < 0.5 && tone != 15) { vec2 uf = abs(k.m.y) > 0.5 ? f : abs(k.m.x) > 0.5 ? q.yz : q.xy; float fr_ = c4.z, best = ferns(uf + seed, 0.26 * max(zh.w, 0.1) * 2.0, clamp(fr_ * 1.6 - 0.5 * smoothstep(0.0, 1.0, (xh.w - abs(f.x)) / xh.w * 0.9), 0.0, 1.0)); col = mix(col, vec3(0.80, 0.90, 1.0), clamp(best * 0.95 + 0.35 * fr_, 0.0, 0.92)); glow += vec3(0.25, 0.36, 0.5) * best * 0.5; n = normalize(n + 0.2 * g2.yzw * best); }
            float dark_ = 1.0 - clamp((amb.x + amb.y + amb.z) / 0.40, 0.05, 1.0); floor_ *= 1.0 - dark_;
            // At night words stay readable: paper, blocks and plates have a little light of their own.
            if (tone == 0 || tone == 3 || tone == 8 || tone == 12) glow += col * vec3(1.0, 0.80, 0.55) * (tone == 12 ? 0.07 : 0.22) * dark_;
            vec3 rf = reflect(d, n); float cosv = max(dot(-d, n), 0.0), fr = (metal > 0.5 ? 0.8 : 0.04) + (metal > 0.5 ? 0.2 : 0.6 * (1.0 - rough)) * pow(1.0 - cosv, 5.0), low = smoothstep(-zh.w, zh.w * 0.2, q.z * Z.z), sun = kitSun < 0.5 ? 1.0 : sunTrees(k.h.p); vec3 mir = rf.z > 0.0 ? skyOf(rf) : amb * 0.5, kd = keyAt - k.h.p; float kl = length(kd);
            vec3 c = col * (1.0 - metal) * (SUN * max(dot(n, toSun), 0.0) * sun * 0.50 + amb * (0.80 + 0.35 * n.z) * mix(0.6, 1.0, low) + floor_ * 0.8 + 0.6 * keyColor * max(dot(n, kd / kl), 0.0) / (1.0 + kl * kl * 0.10)) + mir * fr * mix(1.0, 0.4, rough) * (metal > 0.5 ? col : vec3(1.0));
            if (tone != 15) { vec2 dz2 = k.h.p.xy; float zz = zoe(k.h.p); if (zz > 0.0) { vec3 dl = normalize(vec3(-dz2, 0.6)); float fd = dot(n, dl); c += col * (1.0 - metal) * LAMP * zz * (2.2 * max(fd, 0.0) + (tone == 3 || tone == 8 ? 1.5 * max(-fd, 0.0) : 0.0) + 0.15); } if (lampsCount > 1) c += col * (1.0 - metal) * lampLight(k.h.p, n, 0.15); }
            return c + SUN * sun * (metal > 0.5 ? 1.3 : 0.55 * (1.0 - rough)) * pow(max(dot(rf, toSun), 0.0), mix(160.0, 24.0, rough)) * (metal > 0.5 ? col : vec3(1.0)) + glow;
        }
        /** The soft shadow of the things on the ground. */
        float kitShade(vec3 p) { float c = 1.0; for (int g = 0; g < kitRangeCount; g++) { if (kitRange[g].y - kitRange[g].x < 0.5 || p.x < kitLo[g].x - 1.5 || p.x > kitHi[g].x + 1.5 || p.y < kitLo[g].y - 1.5 || p.y > kitHi[g].y + 1.5) continue; for (int i = int(kitRange[g].x); i < int(kitRange[g].y + 0.5); i++) { vec4 a = texelFetch(kitData, ivec2(0, i), 0), xh = texelFetch(kitData, ivec2(1, i), 0), zh = texelFetch(kitData, ivec2(2, i), 0); float hy = texelFetch(kitData, ivec2(3, i), 0).x, up_ = abs(zh.z), hz = mix(hy, zh.w, up_) , lift = max(a.z - hz, 0.0); vec2 e = p.xy - a.xy; vec2 X = normalize(xh.xy + vec2(1e-4, 0.0)); vec2 l = vec2(dot(e, X), dot(e, vec2(-X.y, X.x))); float dd = a.w > 1.5 && a.w < 3.5 ? length(e) - xh.w * 0.9 : sdBox(l, vec2(xh.w, mix(zh.w, hy, up_))); float w = 0.10 + lift * 0.6; c *= 1.0 - 0.62 / (1.0 + lift * 2.6) * smoothstep(w, -w * 0.5, dd); } } return c; }
        `,
        scene: '{ KitHit kh = kitHit(o, d, t); if (kh.h.found && kh.h.t < t) { t = kh.h.t; hit = kh.h; kind = 9.0; c = haze(kitLight(kh, d), d, t); } }',
        ground: o.shade === false ? '' : 'c *= kitShade(hit.p);',
    }
}
