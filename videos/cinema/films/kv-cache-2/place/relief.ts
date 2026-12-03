// The things of a picture, as they stand on a wall or before a world: the atoms of the flat state with thickness, glass, light and shadow.
// Local axes: x to the right, y up, h to the viewer, in hundreds of stage pixels. A host gives the ray in these axes, and what is behind.
import { letters, numbers } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { C } from '../lib/kit'

const MOST = 1400, BX = 32, BY = 20, PER = 128, CAP = 0.727, RX = 12.8, RY = 8
const lin = (hex: string): [number, number, number] => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as [number, number, number]
const known = new Map<string, [number, number, number]>()
const col = (hex: string) => { let v = known.get(hex); if (!v) known.set(hex, v = lin(hex.slice(0, 7))); return v }
const GLASS: Record<string, [tint: string, emit: number]> = { [C.glass]: ['#a6dcdc', 0.05], [C.amber]: ['#f0a32e', 0.40], [C.empty]: ['#8f9fa3', -1], [C.kept]: ['#3fb4c4', 0.34], [C.new]: ['#ffc44a', 1], '#c3c8cb': ['#59636a', -0.5], [C.light]: ['#ffd27a', 1.15], '#c9cfd2': ['#8f9aa0', -0.4], '#35a3b6': ['#3fb4c4', 0.4], '#d8ecef': ['#a6dcdc', 0.06] }
const SHADE = '#49413c'
export const PLACE = 1960
/** Half of the widths of words, in capitals. */
export interface ReliefOptions { table: Tabletop; from: number; to: number; /** Only these atoms. */ keep?: (of: string, t: number) => boolean; /** Light ink for the print on the ground, from 0 to 1. */ pale?: (t: number) => number; wide: (text: string, size: number) => number; /** More words. */ words?: readonly string[]; /** How far around a word it is darker, so that one can read it before a world. */ aura?: number; /** What happens to a thing: how frozen, burnt, or written in light it is. */ fx?: (of: string, t: number) => Fx | undefined; /** Splinters, and light that falls on what is near. */ extra?: (t: number) => readonly Extra[]; /** Where the colored light of the cells falls on the wall, in hundreds of pixels. */ caustic?: (t: number) => readonly [number, number] }
export interface Fx { /** 0 to 1 frost, 1 to 2 cracks. */ frost?: number; burn?: number; write?: number; hot?: number; gone?: number; dx?: number; dy?: number; /** How high it is, from 0 to 1: it flips. */ squash?: number; /** Cast in glass, from 0 to 1 for a key and to -1 for a value: the numbers are brighter and darker parts of the glass. */ cast?: number }
/** A splinter of glass, in hundreds of pixels with y up, or a light on the wall around a box. */
export interface Extra { kind: 'shard' | 'halo'; x: number; y: number; w: number; h: number; turn?: number; color: readonly [number, number, number]; a: number; seed?: number; reach?: number; side?: number }
export function relief({ table, from, to, keep, pale, wide, words: more = [], fx, extra, aura = 0.16, caustic }: ReliefOptions) {
    const index = new Map<string, number>()
    const add = (s: string) => { if (!index.has(s)) index.set(s, index.size) }
    more.forEach(add)
    for (let n = Math.floor(from * 15); n <= to * 15; n++) for (const one of table.state(Math.max(from, n / 15)).atoms) { if (one.atom === 'words') add(one.text); if (one.atom === 'slab') one.prints.forEach((p) => add(p.text)) }
    if (index.size === 0) add('-')
    if (index.size > 460) throw new Error(`${index.size} words from ${from} to ${to}`)
    let last: { t: number; prim: Float32Array; grid: Float32Array; box: number[]; amount: number } | null = null
    const at = (t: number) => {
        if (last?.t === t) return last
        const state = table.state(t), prim = new Float32Array(MOST * 16), grid = new Float32Array(BX * PER / 4 * BY * 4 * 4), fill = new Int32Array(BX * BY * 4)
        let n = 0
        const tops: { x: number; y: number; hw: number; hh: number; z: number; side: number }[] = []
        const put = (side: number, x: number, y: number, hw: number, hh: number, margin: number, a: number[], b: number[], c: readonly number[], d: number[]) => {
            if (n >= MOST) throw new Error(`relief: over ${MOST} things at ${t.toFixed(2)} s`)
            prim.set([...a, ...b, ...c, ...d], n * 16); n++
            const x0 = Math.max(0, Math.floor((x - hw - margin + RX) / (2 * RX) * BX)), x1 = Math.min(BX - 1, Math.floor((x + hw + margin + RX) / (2 * RX) * BX)), y0 = Math.max(0, Math.floor((y - hh - margin + RY) / (2 * RY) * BY)), y1 = Math.min(BY - 1, Math.floor((y + hh + margin + RY) / (2 * RY) * BY))
            const thin = b[3] === 11 || b[3] === 14 && d[0] === 0, [ax, ay, bx, by] = a as [number, number, number, number], R2 = Math.hypot(RX / BX, RY / BY) + margin, far_ = (px: number, py: number) => { const wx = bx - ax, wy = by - ay, u = Math.max(0, Math.min(1, ((px - ax) * wx + (py - ay) * wy) / Math.max(wx * wx + wy * wy, 1e-6))); return Math.hypot(px - ax - wx * u, py - ay - wy * u) > R2 }
            const list = side + (b[3]! >= 9.5 && b[3]! < 14.5 || b[3]! > 15.5 ? 2 : 0)
            for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { if (thin && far_((i + 0.5) / BX * 2 * RX - RX, (j + 0.5) / BY * 2 * RY - RY)) continue; const k = list * BX * BY + j * BX + i; if (fill[k]! < PER) grid[(j + list * BY) * BX * PER + i * PER + fill[k]!++] = n; else if (hw < 4 && !thin) over++ }
        }
        let over = 0
        const base = (x: number, y: number, side: number) => { let z = 0; for (const o of tops) if (o.side === side && Math.abs(x - o.x) < o.hw && Math.abs(y - o.y) < o.hh && o.z > z) z = o.z; return z }
        const light = pale?.(t) ?? 0, away = caustic?.(t)
        const word = (side: number, text: string, x: number, y: number, size: number, ink: string, a: number, z: number, relief_: number, f?: Fx) => { const s = size / 100 * CAP, hw = wide(text, size) / 200 + 0.05, c = col(ink), onGround = z < 0.02 && light > 0.01 && c[0] + c[1] + c[2] < 0.9, p = onGround ? [0.90, 0.88, 0.82].map((v, i) => c[i]! + (v - c[i]!) * light) : c; put(side, x, y, hw, s * 0.85, aura, [x, y, hw, s], [index.get(text) ?? 0, z, aura, 10], [...p, a], [relief_, f?.write ?? 1, f?.hot ?? 0, f?.burn ?? 0]) }
        const more_ = extra?.(t) ?? [], more2 = (kind: Extra['kind']) => { for (const e of more_) { if (e.kind !== kind) continue; const r = Math.hypot(e.w, e.h); if (e.a > 0.01 && Math.abs(e.x) < RX && Math.abs(e.y) < RY) put(e.side ?? 0, e.x, e.y, e.kind === 'halo' ? e.w : r, e.kind === 'halo' ? e.h : r, e.kind === 'halo' ? (e.reach ?? 1.2) * 2.1 : 0.03, [e.x, e.y, e.w, e.h], e.kind === 'halo' ? [0.05, -1, e.reach ?? 1.2, 17] : [e.turn ?? 0, -1, e.seed ?? 0, 16], [...e.color, e.a], [0, 0, 0, 0]) } }
        // Light first: if a place is too full, thin lines are left out.
        more2('halo')
        for (const atom of state.atoms) {
            if (atom.a < 0.01 || keep && !keep(atom.of, t)) continue
            const f = fx?.(atom.of, t)
            if ((f?.gone ?? 0) > 0.99) continue
            const flip = f?.squash ?? 1
            const one = f && (f.gone || f.dx || f.dy) ? { ...atom, a: atom.a * (1 - (f.gone ?? 0)), x: atom.x + (f.dx ?? 0), y: atom.y + (f.dy ?? 0) } : atom
            const side = one.x > PLACE / 2 ? 1 : 0, sx = side * PLACE, X = (v: number) => (v - sx) / 100, Y = (v: number) => -v / 100
            if (one.atom === 'slab') {
                const x = X(one.x), y = Y(one.y), hw = one.w / 200, hh = one.h / 200 * (flip < 1 ? 0.3 + 0.7 * flip : 1)
                if (hw < 0.004 || Math.abs(x) > RX + hw) continue
                const g = one.color ? GLASS[one.color] : undefined, up = base(x, y, side) + Math.max(0, one.lift) / 100 * 0.9, round = Math.min(one.round / 100, hw, hh)
                if (one.color === SHADE) { put(side, x, y, hw, hh, 0.3, [x, y, hw, hh], [round, 0, 0, 7], [0, 0, 0, one.a], [0, 0, 0, 0]); continue }
                const kind = g ? (g[1] === -1 ? 9 : 5) : one.pit > 0.01 ? 6 : one.color === '#e88e00' ? 3 : one.skin === 'body' ? (one.color ? 4 : 0) : one.skin === 'paper' ? 1 : one.skin === 'share' || one.color === '#e88e00' ? 3 : one.skin === 'paint' ? 4 : 2
                const z0 = kind === 5 ? up + 0.17 : up, high = kind === 0 ? (one.kind === 'card' ? 0.16 : Math.min(0.42, hh * 0.95)) : kind === 1 ? 0.035 : kind === 2 ? (one.kind === 'counter' ? 0.16 : 0.5) : kind === 3 ? 0.26 : kind === 5 ? 0.34 : kind === 9 ? 0.03 : kind === 6 ? 0.02 : Math.min(0.2, hh * 0.95), z1 = z0 + high
                const c = kind === 5 || kind === 9 ? col(g![0]) : one.color ? col(one.color) : kind === 3 ? col('#e88e00') : kind === 4 ? col('#1f8a9c') : [0, 0, 0] as const
                put(side, x, y, hw, hh, 0.65, [x, y, hw, hh], [round, z0, z1, kind], [...c, one.a], [one.lit, one.warm, g ? g[1] : kind === 6 && up < 0.3 ? 1 : kind === 4 && one.color === C.time ? 2 : 0, f?.frost ?? 0])
                if (kind === 5 && (one.lit > 0.06 || (g && g[1] > 0.9))) put(side, x, y, hw, hh, 2.4, [x, y, hw, hh], [round, -1, 1.15, 17], [1.0, 0.62, 0.22, ((g && g[1] > 0.9 ? 0.5 : 0) + one.lit * (one.color === C.light || hw > 1.6 ? 0.8 : 0.22)) * one.a * 0.75], [0, 0, 0, 0])
                // A brick of glass throws its color on the wall.
                if (kind === 5 && away && g && g[1] > 0.3 && g[1] < 0.9 && hw < 0.3 && one.color === C.amber) put(side, x + away[0], y + away[1], hw, hh, 0.7, [x + away[0], y + away[1], hw, hh], [0.05, -1, 9, 18], [0.16, 0.065, 0.008, one.a], [0, 0, 0, 0])
                else if (kind === 5 && away && g && g[1] > 0.3 && g[1] < 0.9 && hw < 0.3) put(side, x + away[0], y + away[1], hw, hh, 0.7, [x + away[0], y + away[1], hw, hh], [0.05, -1, 9, 18], [0.012, 0.115, 0.13, one.a], [0, 0, 0, 0])
                // What is kept gives light in the evening.
                if (kind === 5 && g && g[1] > 0.3 && g[1] < 0.9 && light > 0.5 && hw > 0.3) put(side, x, y, hw, hh, 2.0, [x, y, hw, hh], [round, -1, 0.95, 17], [0.10, 0.62, 0.70, 0.42 * one.a * Math.min(1, hh * 2)], [0, 0, 0, 0])
                tops.push({ x, y, hw, hh, z: z1, side })
                const edge = one.slope && one.painted > 0.02 && one.prints.some((p) => p.on === 'edge'), low = one.front / 200
                if (edge) put(side, x, y - hh + low, hw, low, 0.1, [x, y - hh + low, hw - 0.015, low - 0.01], [round * 0.8, z1, z1 + 0.02, 4], [...col('#1f8a9c'), one.a * one.painted], [0, 0, 0, 0])
                for (const p of one.prints) { const e = p.on === 'edge'; word(side, p.text, x + p.dx / 100, y - p.dy / 100 + (edge ? (e ? -hh + low : low) : 0), p.size, p.ink, one.a * p.a, e ? z1 + 0.02 : z1, p.relief ? 1 : 0, f) }
                if (one.dot) put(side, x + one.dot[0] / 100, y, 0.1, 0.1, 0.02, [x + one.dot[0] / 100, y, one.dot[1] / 100, one.dot[1] / 100], [one.dot[1] / 100, z1, 0, 12], [...col(one.prints[0]?.ink ?? '#d01c2e'), one.a], [1, 0, 0, 0])
            } else if (one.atom === 'words') {
                const cells = one.kind === 'vector' ? state.atoms.find(a => a.atom === 'cells' && a.id === one.of) : undefined
                const share = cells?.atom === 'cells' ? cells.values[Number(one.id.slice(one.of.length + 1))] : undefined
                const ink = share === undefined ? one.ink : Math.abs(share) > 0.5 ? '#ffffff' : '#f1efe9'
                if (!one.over && flip > 0.45) { const x = X(one.x), y = Y(one.y); word(side, one.text, x, y, one.size, ink, one.a * Math.max(0, 1 - 1.4 * Math.abs(f?.cast ?? 0)), base(x, y, side), one.of.endsWith('.w') ? 1 : 0, f) } } else if (one.atom === 'cells') {
                const rows = Math.ceil(one.n / one.cols)
                one.values.forEach((v, i) => { const x = X(one.x + (i % one.cols - (one.cols - 1) / 2) * one.pitch[0]), y = Y(one.y + (Math.floor(i / one.cols) - (rows - 1) / 2) * one.pitch[1]), hw = one.size[0] / 200, hh = one.size[1] / 200 * flip, z = base(x, y, side) + Math.max(0, one.lift) / 100 * 0.9; put(side, x, y, hw, hh, 0.1, [x, y, hw, hh], [0.05, z, z + 0.025, 8], [v, f?.cast ?? 0, 0, one.a], [0, 0, 0, f?.frost ?? 0]); tops.push({ x, y, hw, hh, z: z + 0.025, side }); if (away && one.a > 0.3 && Math.abs(v) > 0.04) put(side, x + away[0], y + away[1], hw, hh, 0.7, [x + away[0], y + away[1], hw, hh], [0.05, -1, v, 18], [0, 0, 0, one.a], [0, 0, 0, 0]) })
            } else if (one.atom === 'line') { const x = X(one.x), y = Y(one.y), tx = X(one.tx), ty = Y(one.ty), mx = (x + tx) / 2, my = (y + ty) / 2; put(side, mx, my, Math.abs(tx - x) / 2, Math.abs(ty - y) / 2, one.width / 200 + 0.05, [x, y, tx, ty], [one.width / 200, -1, 0, 11], [...(light > 0.01 && one.ink < '#777777' ? col('#d8d6cf') : col(one.ink)), one.a], [light, 0, one.ink === C.spark ? 1 : 0, 0]) } else if (one.atom === 'ring') {
                const disc = one.width >= one.w * 0.95, x = X(one.x), y = Y(one.y), hw = disc ? one.w / 100 : one.w / 200, hh = disc ? hw : one.h / 200, z = base(x, y, side)
                if (one.drawn > 0.01) put(side, x, y, hw, hh, 0.1, [x, y, hw, hh], [disc ? hw : one.round / 100, disc || hw < 0.3 ? z : -1, one.width / 200, disc ? 12 : 13], [...col(one.ink), one.a], [0, one.drawn, one.ink === C.spark ? 1 : 0, 0])
            } else if (one.atom === 'beam') { const x = X(one.x), y = Y(one.y), tx = X(one.tx), ty = Y(one.ty), mx = X(one.mx), my = Y(one.my), x0 = Math.min(x, tx, mx), x1 = Math.max(x, tx, mx), y0 = Math.min(y, ty, my), y1 = Math.max(y, ty, my); put(side, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, Math.max(0.35, one.width / 200 * 5.5), [x, y, tx, ty], [mx, my, one.width / 200, 14], [...col(one.ink), one.a], [Math.abs(2 * mx - x - tx) + Math.abs(2 * my - y - ty) < 0.05 ? 0 : 1, 0, 0, 0]) } else if (one.atom === 'glass') {
                const x = X(one.x), y = Y(one.y), hw = one.w / 200, hh = one.h / 200; put(side, x, y, hw, hh, 0.4, [x, y, hw, hh], [0.14, 0.62, 0.7, 15], [...col('#bfe9ea'), one.a], [one.lit, 0, 0, 0])
            }
        }
        more2('shard')
        if (over > 400) throw new Error(`relief: ${over} places too many in the bins at ${t.toFixed(2)} s`)
        const b = state.spot.box
        return last = { t, prim, grid, box: [b.x / 100, -b.y / 100, b.w / 200 + 0.3, b.h / 200 + 0.3], amount: state.spot.amount }
    }
    let sheet: ReturnType<typeof letters> | null = null
    return {
        glyph: () => (sheet ??= letters([...index.keys()], { font: 'sans', weight: 700, size: 1, detail: 4096 })),
        textures: { prim: (t: number) => numbers(at(t).prim, { size: [4, MOST], channels: 4, smooth: false }), grid: (t: number) => numbers(at(t).grid, { size: [BX * PER / 4, BY * 4], channels: 4, smooth: false }) },
        uniforms: { spotBox: (t: number) => at(t).box as [number, number, number, number], spotOn: (t: number) => at(t).amount },
        index,
    }
}

/** The host gives: toSun (local, h > 0), SUN, SKY, BOUNCE, GLOW, GLASSLIT, and float sunAt(vec2 p, float h). */
export const RELIEF = `
vec3 cellColor(float v) { vec3 zero = vec3(0.034, 0.039, 0.050), warm = vec3(1.0, 0.205, 0.016), cool = vec3(0.030, 0.212, 1.0); return mix(zero, v > 0.0 ? warm : cool, pow(min(abs(v), 1.0), 0.8)); }
vec3 keyCol(float v) { return v > 0.0 ? mix(vec3(0.11, 0.048, 0.010), vec3(1.7, 0.72, 0.07), pow(min(v, 1.0), 0.8)) : mix(vec3(0.11, 0.048, 0.010), vec3(0.95, 0.050, 0.030), pow(min(-v, 1.0), 0.8)); }
vec3 valCol(float v) { return v > 0.0 ? mix(vec3(0.010, 0.052, 0.066), vec3(0.06, 1.15, 1.05), pow(min(v, 1.0), 0.8)) : mix(vec3(0.010, 0.052, 0.066), vec3(0.14, 0.17, 1.55), pow(min(-v, 1.0), 0.8)); }
float box2(vec2 q, vec2 b, float r) { vec2 d = abs(q) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
ivec2 binOf(vec2 p, int side) { return ivec2(clamp(int((p.x + ${RX}) / ${(2 * RX).toFixed(1)} * ${BX}.0), 0, ${BX - 1}), clamp(int((p.y + ${RY}.0) / ${2 * RY}.0 * ${BY}.0), 0, ${BY - 1}) + side * ${BY}); }
#define EACH(bin) for (int k_ = 0; k_ < ${PER / 4}; k_++) { vec4 g_ = texelFetch(grid, ivec2(bin.x * ${PER / 4} + k_, bin.y), 0); if (g_.x < 0.5) break; for (int j_ = 0; j_ < 4; j_++) { int id = int(g_[j_]) - 1; if (id < 0) break; vec4 B = texelFetch(prim, ivec2(1, id), 0); 
#define HCAE } }
struct Rel { float t; vec3 p; vec3 n; float d; int id; float kind; float a; };
float seg2(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / max(dot(w, w), 1e-6), 0.0, 1.0)); }
Rel relHit(vec3 o, vec3 d, int side) {
    Rel r; r.t = 1e6; r.id = -1; r.kind = -1.0; r.d = 1.0; r.a = 1.0; r.p = vec3(0.0); r.n = vec3(0.0, 0.0, 1.0);
    vec2 mid = o.xy + d.xy * ((0.35 - o.z) / d.z); ivec2 bin = binOf(mid, side); vec2 l = d.xy / -d.z; float ll = length(l);
    EACH(bin)
        if (B.w > 6.5 && B.w < 7.5) continue;
        vec4 A = texelFetch(prim, ivec2(0, id), 0); float al = texelFetch(prim, ivec2(2, id), 0).w; if (al < 0.02) continue;
        float t = (B.z - o.z) / d.z; vec2 q = o.xy + d.xy * t - A.xy; float s = box2(q, A.zw, B.x); bool frame = B.w > 8.5 || B.w > 14.5;
        float dd = B.w > 14.5 ? max(s, -s - 0.07) : B.w > 8.5 && B.w < 9.5 ? max(s, -s - 0.05) : s;
        if (dd < 0.0) { if (t < r.t) { r.t = t; r.id = id; r.a = al; r.kind = B.w; r.d = s; r.p = o + d * t; r.n = vec3(0.0, 0.0, 1.0); } continue; }
        float deep = B.z - B.y; if (s > ll * deep + 0.01 || frame) continue;
        float u = 0.0; for (int k = 0; k < 5; k++) { float m = box2(q + l * u, A.zw, B.x); if (m < 0.004) break; u += m / max(ll, 0.02); if (u > deep) break; }
        if (u < deep) { float tt = t + u / -d.z; if (tt < r.t) { vec2 e = vec2(0.004, 0.0), w = q + l * u; vec2 g = normalize(vec2(box2(w + e.xy, A.zw, B.x) - box2(w - e.xy, A.zw, B.x), box2(w + e.yx, A.zw, B.x) - box2(w - e.yx, A.zw, B.x)) + 1e-5); r.t = tt; r.id = id; r.a = al; r.kind = B.w; r.d = 0.0; r.p = o + d * tt; r.n = vec3(g, 0.0); } }
    HCAE
    return r;
}
/** How much sun comes past the things to a place, with its color, and how open the place is. */
vec3 relShadow(vec3 p, int side, int own, out float open_) {
    vec3 c = vec3(1.0); open_ = 1.0; vec2 sl = toSun.xy / max(toSun.z, 0.15); ivec2 bin = binOf(p.xy, side);
    EACH(bin)
        if (id == own) continue;
        if (B.w > 6.5 && B.w < 7.5) { vec4 A = texelFetch(prim, ivec2(0, id), 0); float al = texelFetch(prim, ivec2(2, id), 0).w, m = smoothstep(0.10, -0.10, box2(p.xy - A.xy, A.zw, B.x)) * al; c *= 1.0 - 0.75 * m; open_ *= 1.0 - 0.72 * m; continue; }
        if (B.w > 7.5) continue; float h = B.z - p.z; if (h < 0.012) continue;
        vec4 A = texelFetch(prim, ivec2(0, id), 0); float al = texelFetch(prim, ivec2(2, id), 0).w, hl = max(B.y - p.z, 0.0);
        float a = box2(p.xy + sl * h - A.xy, A.zw, B.x), b = box2(p.xy + sl * hl - A.xy, A.zw, B.x), s = min(a, b), w = 0.02 + 0.10 * h, m = smoothstep(w, -w, s) * al;
        if (B.w > 4.5 && B.w < 5.5) { c *= mix(vec3(1.0), vec3(0.50, 0.70, 0.69), m); c += vec3(0.45, 0.55, 0.52) * smoothstep(0.05, 0.0, abs(s + 0.08)) * al; open_ *= 1.0 - 0.28 * al * exp(-max(box2(p.xy - A.xy, A.zw, B.x), 0.0) * 5.0); }
        else { c *= 1.0 - m; open_ *= 1.0 - 0.55 * al * exp(-max(box2(p.xy - A.xy, A.zw, B.x), 0.0) * 3.2 / (0.15 + h)); }
    HCAE
    return c;
}
/** The print and the marks on what is at a height: rgb, and how much of it there is. And the light of beams in emit. */
bool bbOn = false; vec3 bbO, bbD, bbF, bbR;
/** Where a word is read: on the ground, or on a board that looks at the camera. */
vec2 wordAt(vec3 p, vec4 A, float z) { if (!bbOn || z > 0.02) return p.xy - A.xy; vec3 c = vec3(A.xy, 0.0); float t = dot(c - bbO, bbF) / dot(bbD, bbF); vec3 q = bbO + bbD * t - c; return vec2(dot(q, bbR), q.y); }
float nearWord = 0.0, nearInk = 0.0, beamM = 0.0; vec3 irr = vec3(0.0), caus = vec3(0.0);
vec4 relPrint(vec3 p, int side, out vec3 emit, out vec2 bump) {
    vec4 c = vec4(0.0); emit = vec3(0.0); bump = vec2(0.0); nearWord = 0.0; nearInk = 0.0; beamM = 0.0; irr = vec3(0.0); caus = vec3(0.0); ivec2 bin = binOf(p.xy, side + 2); float px = footprint(22.0);
    EACH(bin)
        vec4 A = texelFetch(prim, ivec2(0, id), 0), K = texelFetch(prim, ivec2(2, id), 0);
        if (B.w > 17.5) { if (p.z > 0.06) continue; vec2 q = p.xy - A.xy; float w_ = tile(vec3(p.xy * 1.5, 7.0 + time * 0.12)).x, ds = max(box2(q + 0.16 * vec2(w_, -w_), A.zw, 0.10), 0.0); caus += (B.z > 5.0 ? K.rgb : cellColor(B.z)) * K.a * exp(-ds * ds * 8.0) * max(0.8 + 1.5 * w_, 0.0); continue; }
        if (B.w > 16.5) { float ds = max(box2(p.xy - A.xy, A.zw, 0.05), 0.0); irr += K.rgb * K.a * exp(-ds * ds / (B.z * B.z)) * smoothstep(2.0 * B.z, 1.1 * B.z, ds); continue; }
        if (B.w > 15.5) { vec2 q = turn(p.xy - A.xy, B.x); float sh = random(60, 2) * 0.0 + fract(B.z * 7.31), ds = max(box2(q, A.zw, 0.01), dot(q, vec2(0.8, 0.6 - 1.2 * sh)) - (A.z + A.w) * 0.42), m_ = smoothstep(px, -px, ds) * K.a, gt_ = pow(abs(sin(B.x * 1.7 + B.z * 9.0)), 12.0); beamM = max(beamM, m_ * 0.35); emit += K.rgb * m_ * (0.22 + 0.8 * smoothstep(-0.05, 0.0, ds) + 2.2 * gt_); continue; }
        if (B.w > 13.5) { vec2 m = B.xy; float dd; vec4 E = texelFetch(prim, ivec2(3, id), 0); if (E.x < 0.5) dd = seg2(p.xy, A.xy, A.zw); else { dd = 1e3; vec2 q0 = A.xy; for (int k = 1; k <= 8; k++) { float u = float(k) / 8.0; vec2 q1 = mix(mix(A.xy, m, u), mix(m, A.zw, u), u); dd = min(dd, seg2(p.xy, q0, q1)); q0 = q1; } } float w = B.z; float m_ = smoothstep(w, w * 0.4, dd); beamM = max(beamM, m_ * K.a * 0.9); emit += K.rgb * K.a * (1.15 * m_ + 0.35 * exp(-dd * dd / (w * w * 5.0 + 0.004)) * (1.0 - m_) + vec3(0.35, 0.25, 0.12) * smoothstep(w * 0.5, 0.0, dd) * m_); continue; }
        if (B.y > -0.5 && abs(B.y - p.z) > 0.03) continue;
        if (B.w < 10.5) { vec2 q = wordAt(p, A, B.y); nearWord = max(nearWord, K.a * smoothstep(B.z, 0.0, max(box2(q, vec2(A.z, A.w * 0.8), 0.05), 0.0))); if (abs(q.x) > A.z || abs(q.y) > A.w) continue; vec4 W_ = texelFetch(prim, ivec2(3, id), 0); float g = glyph(int(B.x), q / A.w) * A.w, R = W_.x; nearInk = max(nearInk, K.a * smoothstep(0.17, 0.0, g)); float m = smoothstep(px, -px, g) * K.a; if (W_.y < 0.999) { float hx = -A.z + 2.0 * A.z * W_.y; m *= smoothstep(hx + 0.03, hx - 0.03, q.x); emit += vec3(1.0, 0.66, 0.28) * exp(-dot(q - vec2(hx, 0.0), q - vec2(hx, 0.0)) * 9.0) * 1.6 * step(0.001, W_.y); } if (W_.w > 0.001) { float nz = 0.5 + 0.9 * tile(vec3(q * 2.4, 3.0)).x + 0.35 * q.y, th = W_.w * 1.5 - 0.2; emit += vec3(1.0, 0.36, 0.05) * m * 2.6 * smoothstep(0.10, 0.0, abs(nz - th)); m *= smoothstep(th - 0.02, th + 0.02, nz); } if (W_.z > 0.01) emit += K.rgb * m * W_.z; c = mix(c, vec4(K.rgb, 1.0), m); if (R > 0.5) { float e = 0.016; float gx = glyph(int(B.x), (q + vec2(e, 0.0)) / A.w) * A.w - g, gy = glyph(int(B.x), (q + vec2(0.0, e)) / A.w) * A.w - g; bump += vec2(gx, gy) / e * smoothstep(0.03, 0.0, abs(g + 0.004)) * K.a; } continue; }
        float s = B.w < 11.5 ? seg2(p.xy, A.xy, A.zw) - B.x : B.w < 12.5 ? box2(p.xy - A.xy, A.zw, B.x) : abs(box2(p.xy - A.xy, A.zw, B.x)) - B.z;
        if (B.w > 11.5 && B.w < 12.5 && texelFetch(prim, ivec2(3, id), 0).z > 0.5) { float ds = length(p.xy - A.xy), w = A.z; float m_ = smoothstep(w, w * 0.6, ds); beamM = max(beamM, m_ * K.a * 0.95); emit += K.rgb * K.a * (1.25 * m_ + 0.35 * exp(-max(ds - w, 0.0) * 16.0) * (1.0 - m_)); continue; }
        if (B.w < 11.5 && texelFetch(prim, ivec2(3, id), 0).z > 0.5) { float ds = seg2(p.xy, A.xy, A.zw), m_ = smoothstep(B.x + px, B.x - px, ds); beamM = max(beamM, m_ * K.a * 0.8); emit += K.rgb * K.a * (0.85 * m_); continue; }
        float m = smoothstep(px, -px, s) * K.a; if (B.w > 12.5) { float an = atan(p.x - A.x, p.y - A.y) / 6.28318 + 0.5; m *= step(an, texelFetch(prim, ivec2(3, id), 0).y + 0.001); } 
        if (B.w > 11.5 && B.w < 12.5 && texelFetch(prim, ivec2(3, id), 0).x > 0.5) bump += (p.xy - A.xy) / max(A.z, 0.01) * smoothstep(0.03, 0.0, abs(s)) * K.a;
        c = mix(c, vec4(K.rgb, 1.0), m);
    HCAE
    return c;
}
/** How far glass moves what is behind it. */
vec2 relBend(Rel r) { vec4 A = texelFetch(prim, ivec2(0, r.id), 0), B = texelFetch(prim, ivec2(1, r.id), 0); vec2 q = r.p.xy - A.xy, e = vec2(0.004, 0.0), g = vec2(box2(q + e.xy, A.zw, B.x) - box2(q - e.xy, A.zw, B.x), box2(q + e.yx, A.zw, B.x) - box2(q - e.yx, A.zw, B.x)) / 0.008; return -g * 0.42 * smoothstep(-0.20, 0.0, r.d) + vec2(0.05, 0.03) * sin(r.p.yx * 2.1); }
vec3 envL(vec3 d) { float up = smoothstep(-0.25, 0.75, d.y); return mix(BOUNCE * 1.3, SKY * 3.2 + vec3(0.10, 0.09, 0.07) * (1.0 - NIGHT), up) + SUN * 0.10 * pow(max(dot(d, toSun), 0.0), 8.0); }
/** The light of a thing. back is what is behind it, for glass. */
vec3 relShade(Rel r, vec3 v, int side, vec3 back, float foot_) {
    vec4 A = texelFetch(prim, ivec2(0, r.id), 0), B = texelFetch(prim, ivec2(1, r.id), 0), K = texelFetch(prim, ivec2(2, r.id), 0), E = texelFetch(prim, ivec2(3, r.id), 0);
    vec3 p = r.p, n = r.n, emit; vec2 bump, q = p.xy - A.xy; float open_; vec3 sh = relShadow(p + n * 0.01, side, r.id, open_); float s0 = sunAt(p.xy, p.z); vec3 sun = SUN * s0 * sh * mix(1.0, 0.58, smoothstep(0.6, 0.95, toSun.z)), h = normalize(toSun - v);
    // Round edges.
    if (n.z > 0.5 && r.kind < 8.5) { float bev = r.kind < 0.5 ? 0.075 : r.kind > 4.5 && r.kind < 5.5 ? 0.06 : 0.05; float m = smoothstep(-bev, 0.0, r.d); vec2 e = vec2(0.004, 0.0); vec2 g = vec2(box2(q + e.xy, A.zw, B.x) - box2(q - e.xy, A.zw, B.x), box2(q + e.yx, A.zw, B.x) - box2(q - e.yx, A.zw, B.x)); n = normalize(vec3(g / 0.008 * m * 0.9, 1.0)); }
    vec4 pr = relPrint(p, side, emit, bump); if (r.n.z < 0.5) { pr = vec4(0.0); bump = vec2(0.0); emit = vec3(0.0); } n = normalize(n + vec3(bump * 0.8, 0.0)); float l = max(dot(n, toSun), 0.0), fr = 0.04 + 0.96 * pow(1.0 - max(dot(-v, n), 0.0), 5.0);
    vec3 amb = (SKY * (0.75 + 0.35 * n.y) + BOUNCE + lampLight(p.xy) * (0.65 + 0.35 * n.y + 0.25 * length(n.xy)) + irr * 0.75) * open_, warm = vec3(1.0, 0.80, 0.50);
    float inSpot = mix(1.0, 0.34 + 0.66 * smoothstep(0.35, -0.1, box2(p.xy - spotBox.xy, spotBox.zw, 0.2)), spotOn);
    vec3 c;
    if (r.kind < 0.5 || r.kind > 3.5 && r.kind < 4.5 || r.kind > 0.5 && r.kind < 1.5) {
        vec3 base = r.kind < 0.5 ? vec3(0.87, 0.855, 0.81) : r.kind < 1.5 ? vec3(0.90, 0.865, 0.77) * (0.97 + 0.08 * tile(vec3(p.xy * 5.0, 1.0)).x) : K.rgb;
        base = mix(base, base * vec3(1.0, 0.80, 0.36), 0.75 * E.x); base = mix(base, pr.rgb * (r.kind < 1.5 ? 0.44 : 1.0), pr.a); float lack = r.kind < 1.5 ? max((r.kind < 0.5 ? 0.74 : 1.22) - dot(sun * l * 0.92 + amb * 1.05, vec3(0.34)), 0.0) * step(0.5, r.n.z) : 0.0; if (r.kind > 3.5) base *= 1.0 + 0.5 * NIGHT;
        // The wait: light runs in it, to its end.
        float wait_ = r.kind > 3.5 && E.z > 1.5 ? smoothstep(A.w, 0.0, abs(q.y)) : 0.0;
        c = base * (sun * l * 0.92 + amb * 1.05 + warm * foot_) + vec3(0.16, 0.42, 1.15) * wait_ * (0.22 + 0.9 * pow(0.5 + 0.5 * sin(p.x * 0.75 - time * 4.5), 8.0) + 1.6 * smoothstep(0.9, 0.0, A.x + A.z - p.x)) + base * warm * E.x * (0.42 + 0.30 * (1.0 - s0)) * (1.0 - pr.a) * (1.0 - 0.6 * beamM) + base * lack * vec3(1.0, 0.975, 0.93) + emit * 0.6; float gl = r.kind < 0.5 ? 1.0 : 0.25; c += envL(reflect(v, n)) * fr * 0.8 * gl * open_ + SUN * s0 * sh * pow(max(dot(n, h), 0.0), 190.0) * 1.2 * gl;
    } else if (r.kind < 2.5 || r.kind > 5.5 && r.kind < 6.5) {
        bool pit = r.kind > 5.5; float grit = tile(vec3(p.xy * vec2(5.0, 5.0), 2.0)).x; vec3 base = vec3(0.026, 0.028, 0.032) * (1.0 + 0.6 * grit) * (pit ? 0.35 : 1.0); c = base * (sun * l + amb * 1.4 + warm * foot_) + envL(reflect(v, n)) * (fr * 0.35 + 0.018) * open_ * (pit ? 0.4 : 1.0) + SUN * s0 * sh * pow(max(dot(n, h), 0.0), 40.0) * 0.18;
        // Its slots, at the lower edge. They give light when it runs.
        if (!pit && A.z > 2.0 && A.w > 0.42 && n.z > 0.4 && B.z - B.y > 0.3) { float u = abs(fract(q.x / 0.34 + 0.5) - 0.5) * 0.34, w = smoothstep(0.045, 0.02, u) * smoothstep(0.11, 0.09, abs(q.y + A.w - 0.22)) * step(abs(q.x), A.z - 0.3); c = mix(c, vec3(0.004), w); c += warm * (0.25 + 5.0 * E.y) * GLOW * w + warm * 0.30 * E.y * GLOW * exp(-u * 12.0) * exp(-abs(q.y + A.w - 0.22) * 6.0); }
        if (pit && E.z > 0.5) { float in_ = smoothstep(-0.10, 0.0, r.d); c = vec3(0.60, 0.585, 0.55) * (sun * l * 0.5 + amb * 0.8) * (1.0 - 0.45 * smoothstep(0.0, 1.0, q.y / A.w)) * (1.0 - 0.5 * in_) + warm * E.x * 0.12; pr.rgb = vec3(0.10); }
        if (pit) c += warm * E.x * 0.10; c = mix(c, pit ? (E.z > 0.5 ? vec3(0.08, 0.075, 0.07) : vec3(0.80, 0.80, 0.78)) : pr.rgb * (0.95 + 0.4 * s0), pr.a) + emit * 0.2;
    } else if (r.kind < 3.5) { vec3 base = mix(vec3(0.86, 0.34, 0.012), pr.rgb, pr.a); c = base * (sun * l * 0.7 + amb + 0.55) + base * vec3(1.0, 0.95, 0.9) * 0.95 * (0.8 + E.x) + envL(reflect(v, n)) * fr + SUN * s0 * sh * pow(max(dot(n, h), 0.0), 220.0) * 1.5; }
    else if (r.kind < 5.5) {
        float em = E.z, rim = smoothstep(0.085, 0.0, -r.d) + (1.0 - smoothstep(0.2, 0.75, n.z)); vec3 tint = K.rgb; float wide = max(min(A.z, A.w), 0.02);
        c = back * mix(vec3(0.80), tint * 1.25, 0.55) * (em < -0.2 ? 0.55 : 0.82) + tint * max(em, 0.0) * 0.75 * (0.75 + 0.35 * (GLASSLIT)) + tint * 0.10 * sun + tint * 0.10 * GLASSLIT;
        float back_e = smoothstep(0.022, 0.0, abs(r.d + 0.145)) * n.z, low_e = smoothstep(0.10, 0.0, -r.d) * smoothstep(0.2, -0.9, n.y); c *= 1.0 - 0.22 * smoothstep(0.17, 0.10, -r.d); c += mix(vec3(0.50, 0.92, 0.90), tint, 0.5) * back_e * (0.16 + 0.30 * s0) + tint * low_e * 0.30 * (0.3 + s0);
        c += vec3(1.5, 0.95, 0.34) * E.x * 0.95;
        vec3 edge = mix(vec3(0.50, 0.92, 0.90), tint, 0.4) * (0.40 + 0.35 * GLASSLIT) + SUN * 0.34 * s0 * max(0.25, dot(n.xy, normalize(toSun.xy + 1e-4))) + vec3(1.8, 1.2, 0.5) * E.x + tint * max(em, 0.0) * 1.1; if (em < -0.2) edge *= 0.45;
        float gloss = smoothstep(0.06, 0.0, abs(fract((p.x + p.y * 0.8) * 0.21 + 0.1) - 0.5) - 0.06); c += edge * clamp(rim, 0.0, 1.2) * 0.72 + vec3(0.11, 0.13, 0.14) * gloss * (0.25 + s0) * n.z + envL(reflect(v, n)) * fr * 0.7 + SUN * s0 * pow(max(dot(n, h), 0.0), 420.0) * 3.0; c = mix(c, pr.rgb, pr.a) + emit * 0.4;
    } else if (r.kind < 8.5) {
        float bevel = smoothstep(-0.10, 0.0, r.d), top = clamp(q.y / max(A.w, 0.02), -1.0, 1.0); vec3 cc = cellColor(K.x); float ca = abs(K.y); if (ca > 0.001) { vec3 gc = K.y > 0.0 ? keyCol(K.x) : valCol(K.x); cc = mix(cc, gc * 1.15, ca); } c = cc * (0.84 + 0.14 * s0 + foot_ * 0.2) * (1.10 + 0.20 * top) * (1.0 - 0.35 * bevel) + vec3(0.02, 0.022, 0.026) + (vec3(0.08) + cc * 0.5) * bevel * smoothstep(0.2, 1.0, top) * (0.5 + s0);
        c *= 1.0 - 0.15 * NIGHT; c = mix(c, vec3(1.0, 0.985, 0.95) * 1.08, pr.a) + emit * 0.25;
    } else { c = back * 0.9 + vec3(0.42, 0.80, 0.80) * (0.35 + 0.5 * GLASSLIT + 0.5 * E.x) + SUN * 0.22 * s0 + vec3(1.2, 0.8, 0.3) * E.x * 0.5; if (r.kind < 9.5) c = mix(back, c, 0.4); }
    if (E.w > 0.001 && (r.kind > 4.5 && r.kind < 5.5 || r.kind > 7.5 && r.kind < 8.5)) { float th = 1.15 - min(E.w, 1.0) * 1.35, nz = 0.5 + 0.8 * tile(vec3(p.xy * 1.6, 5.0)).x + 0.5 * tile(vec3(p.xy * 7.0, 2.0)).x; float fz = smoothstep(th - 0.06, th + 0.10, nz); float fern = 0.5 + 0.5 * sin(tile(vec3(p.xy * 2.2, 1.0)).x * 22.0 + p.x * 3.0); vec3 ice = vec3(0.70, 0.86, 1.0) * (0.34 + SKY * 1.1 + BOUNCE * 0.6 + 0.35 * GLASSLIT) * (0.78 + 0.34 * fern + 0.22 * tile(vec3(p.xy * 9.0, 1.0)).x) + vec3(0.8, 0.9, 1.0) * smoothstep(0.35, 0.6, tile(vec3(p.xy * 14.0, 4.0)).x) * 0.7; c = mix(c, ice, fz * 0.94 * (1.0 - 0.55 * pr.a)); if (E.w > 1.0) { vec3 vo = voronoi(vec3(p.xy * 2.6, 1.0)); c = mix(c, vec3(0.01, 0.02, 0.03), smoothstep(0.05 * (E.w - 1.0) + 0.012, 0.0, vo.y)); c += vec3(0.8, 0.95, 1.0) * smoothstep(0.10, 0.02, abs(vo.y - 0.05)) * 0.25; } }
    return mix(back, c * inSpot, r.a);
}
`
