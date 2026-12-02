// What is cut into the wall: rows of signs, each with its place and its turn. The picture finds the sign at a place with one look.
import { numbers } from 'vizmatic/stage'
import { CELL, HANDS, knows, ORDER, penAt, signIndex, strokesOf, wideOf } from './glyphs'

export interface Row {
    /** Pieces of text, each with its start along the wall. A piece with a turn of its own is cut as one. */
    parts: readonly (readonly [text: string, at: number, order?: number])[]
    foot: number; high?: number
    /** Signs of this row come in this order from here on. The first sign of the first row is 0. */
    order?: number
    /** How much wider than high the signs are. */
    wide?: number
}
const BIN = 0.02
export interface Placed { sign: string; hand: number; order: number; x: number; foot: number; high: number; wide: number; stretch: number }
/** The places of the signs of a row. Its signs are as wide as a hand makes them. */
export function placed(row: Row, r = 0): Placed[] {
    const out: Placed[] = [], high = row.high ?? 0.22, st = row.wide ?? 1
    let i = 0
    for (const [text, at, own] of row.parts) {
        let x = at
        for (const sign of text) {
            if (!knows(sign)) throw new Error(`no hand for ${sign}`)
            if (sign === ' ') { x += high * 0.42 * st; continue }
            const h = (n: number) => { const s = Math.sin((i + r * 31) * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s) - 0.5 }, w = wideOf(sign) * high * st
            out.push({ sign, hand: (i * 7 + r) % HANDS, order: own ?? (row.order ?? 0) + i, x: x + 0.01 * h(1), foot: row.foot + high * 0.10 * h(2), high: high * (1 + 0.08 * h(3)), wide: w, stretch: st })
            x += w + high * 0.27 * st
            i++
        }
    }
    return out
}
export const widthOf = (text: string, high = 0.22, wide = 1) => { const p = placed({ parts: [[text, 0]], foot: 0, high, wide }), l = p[p.length - 1]!; return l.x + l.wide }
/** Where the finger is along the wall and up, when a part of a sign is cut. */
export function fingerAt(p: Placed, u: number): { y: number; z: number; up: number } { const q = penAt(strokesOf(p.sign, 1 + p.hand), u); return { y: p.x + q.x * p.high * p.stretch, z: p.foot + q.y * p.high, up: q.up } }
/** The rows as a list: for each bin of each row, the sign that is there: which one and its turn, where it starts, its foot, its height. */
export function rows(list: readonly Row[], from: number, to: number, bin = BIN) {
    const n = Math.ceil((to - from) / bin), out = new Float32Array(n * Math.max(1, list.length) * 4).fill(-1)
    let low = 99, top = -99
    const high = list.map((row, r) => { const signs = placed(row, r); return [Math.min(...signs.map((p) => p.foot - 0.30 * p.high)), Math.max(...signs.map((p) => p.foot + 1.30 * p.high))] as const })
    list.forEach((row, r) => {
        const signs = placed(row, r)
        signs.forEach((p, i) => {
            const before = signs[i - 1], after = signs[i + 1], a = before && p.x - before.x - before.wide < 0.5 ? (before.x + before.wide + p.x) / 2 : p.x - 0.1, b = after && after.x - p.x - p.wide < 0.5 ? (p.x + p.wide + after.x) / 2 : p.x + p.wide + 0.1
            for (let k = Math.max(0, Math.floor((a - from) / bin)); k < Math.min(n, Math.floor((b - from) / bin)); k++) out.set([signIndex(p.sign) * HANDS + p.hand + 256 * p.order, p.x, p.foot, p.high], (r * n + k) * 4)
            low = Math.min(low, p.foot - 0.12 * p.high - 0.04); top = Math.max(top, p.foot + 1.25 * p.high + 0.04)
        })
    })
    return { texture: numbers(out, { channels: 4 }), bins: n, bin, count: list.length, from, cuts: [low, top] as [number, number], wide: list.map((r) => r.wide ?? 1), high }
}
export type Rows = ReturnType<typeof rows>
/**
 * `vec2 name(vec2 p)`: how far a place is from the way of a finger, in meters, and when the finger is there. Textures: sheet, and the layout.
 * With `one`, it is `vec2 name(vec2 p, int row)`.
 */
export const CUT_GLSL = (R: Rows, o: { name?: string; layout?: string; done?: string; one?: boolean } = {}) => `
const float ${o.name ?? 'cutAt'}Wide[${Math.max(1, R.count)}] = float[${Math.max(1, R.count)}](${(R.wide.length ? R.wide : [1]).map((w) => w.toFixed(3)).join(', ')});
${o.name ? '' : 'float cutGrow = 1.0;'}
const vec2 ${o.name ?? 'cutAt'}High[${Math.max(1, R.count)}] = vec2[${Math.max(1, R.count)}](${(R.high.length ? R.high : [[9, -9]]).map((h) => `vec2(${h[0]!.toFixed(4)}, ${h[1]!.toFixed(4)})`).join(', ')});
vec2 ${o.name ?? 'cutAt'}(vec2 p${o.one ? ', int r' : ''}) {
    vec2 best = vec2(9.0, 0.0);
    int k = int(floor((p.x - (${R.from.toFixed(4)})) / ${R.bin.toFixed(4)}));
    if (k < 0 || k >= ${R.bins}) return best;
    ${o.one ? '{' : `for (int r = 0; r < ${R.count}; r++) {`}
        ${o.one ? `if (p.y < ${o.name ?? 'cutAt'}High[r].x || p.y > ${o.name ?? 'cutAt'}High[r].y) return best;` : `if (p.y < ${o.name ?? 'cutAt'}High[r].x || p.y > ${o.name ?? 'cutAt'}High[r].y) continue;`}
        vec4 g = ${o.layout ?? 'layout_'}(r * ${R.bins} + k);
        float order_ = floor((g.x + 0.5) / 256.0), at = floor(g.x + 0.5 - order_ * 256.0), left = ${o.done ?? '1e6'} - order_;
        vec2 q = (p - g.yz) / (g.w * vec2(${o.name ?? 'cutAt'}Wide[r], 1.0));
        if (g.x > -0.5 && left > 0.0 && q.x > ${CELL.x} && q.y > ${CELL.y.toFixed(2)} && q.x < ${(CELL.x + CELL.w).toFixed(3)} && q.y < ${(CELL.y + CELL.h).toFixed(3)}) {
            vec2 u = clamp((q - vec2(${CELL.x}, ${CELL.y.toFixed(2)})) / vec2(${CELL.w.toFixed(3)}, ${CELL.h.toFixed(3)}), vec2(0.006), vec2(0.994));
            vec2 s = sheet((vec2(mod(at, ${CELL.columns}.0), floor(at / ${CELL.columns}.0)) + u) / vec2(${CELL.columns}.0, ${Math.ceil(ORDER.length * HANDS / CELL.columns)}.0));
            float grow = max(1.0, g.w / 0.30);
            s.x *= g.w / grow;
            if (s.y < left && s.x < best.x) { best = s; ${o.name ? "" : "cutGrow = grow;"} }
        }
    }
    return best;
}
`

/** The places that all road shots have for text: rows, and bins in a row. With one size, all shots have one program. */
export const ROOM = { rows: 4, bins: 2600 } as const
/** A list that is as long as `count` items of four numbers, so that its size is the same in each shot. */
export const padded = (t: { array: Float32Array }, count: number) => { if (t.array.length > count * 4) throw new Error(`the text has ${t.array.length / 4} places, and there are ${count}`); const out = new Float32Array(count * 4).fill(-1); out.set(t.array); return numbers(out, { channels: 4 }) }
/** The uniforms of the text of a road shot: from where, how many bins, how many rows, and for each row how wide, how low, how high. */
export const textUniforms = (R: Rows) => { if (R.count > ROOM.rows) throw new Error('too many rows'); return { TEXT: [R.from, R.bins, R.count, R.bin], TEXTR: Array.from({ length: ROOM.rows }, (_, r) => [R.wide[r] ?? 1, R.high[r]?.[0] ?? 9, R.high[r]?.[1] ?? -9, 0]) } }
/** `vec2 cutAt(vec2 p)` as in `CUT_GLSL`, with the text of the shot in uniforms. */
export const CUT_ROAD = `
float cutGrow = 1.0;
vec2 cutAt(vec2 p) {
    vec2 best = vec2(9.0, 0.0);
    int bins = int(TEXT.y + 0.5), k = int(floor((p.x - TEXT.x) / TEXT.w));
    if (k < 0 || k >= bins) return best;
    for (int r = 0; r < int(TEXT.z + 0.5); r++) {
        vec4 row = TEXTR[r];
        if (p.y < row.y || p.y > row.z) continue;
        vec4 g = layout_(r * bins + k);
        float order_ = floor((g.x + 0.5) / 256.0), at = floor(g.x + 0.5 - order_ * 256.0), left = DONE - order_;
        vec2 q = (p - g.yz) / (g.w * vec2(row.x, 1.0));
        if (g.x > -0.5 && left > 0.0 && q.x > ${CELL.x} && q.y > ${CELL.y.toFixed(2)} && q.x < ${(CELL.x + CELL.w).toFixed(3)} && q.y < ${(CELL.y + CELL.h).toFixed(3)}) {
            vec2 u = clamp((q - vec2(${CELL.x}, ${CELL.y.toFixed(2)})) / vec2(${CELL.w.toFixed(3)}, ${CELL.h.toFixed(3)}), vec2(0.006), vec2(0.994));
            vec2 s = sheet((vec2(mod(at, ${CELL.columns}.0), floor(at / ${CELL.columns}.0)) + u) / vec2(${CELL.columns}.0, ${Math.ceil(ORDER.length * HANDS / CELL.columns)}.0));
            float grow = max(1.0, g.w / 0.30);
            s.x *= g.w / grow;
            if (s.y < left && s.x < best.x) { best = s; cutGrow = grow; }
        }
    }
    return best;
}
`
