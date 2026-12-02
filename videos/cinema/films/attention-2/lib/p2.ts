// The stage: the sentence becomes seven tokens, each one has a list, the lists go into step one. Then step one, compare.
import { lerp, smoothstep, clamp } from 'vizmatic/stage'
import { dive, type Dive } from './dive'
import type { TableKit, TablePicture, TableThing } from 'vizmatic/tabletop'
import { apart, DEEP, EIGHT, ELEPHANT, FLOOR, GO, ices, MATCH, MATCHED, PER1, PILLAR, PSTAMP, S, SEC2, STAMP, TAKE, tiles } from './areas'
import { FIRST, QUERY, say, SCORES, TOKENS, TURNED } from './data'
import { words } from './ink'
import { AIR, OVERDEEP, boxes, grid, inkAt, paint, put, SPOTS, stroke } from './paint'
import { car, elephant, tree } from './shadows'
import { C, caption, cloth, COL, E, END_, FLAT, inFrame, key, label, line, MID, name, pair, place, rib, slab, T, token, undecided, up, Y, type Things } from './theater'
import { cue, row } from './times'

const step = (id: string, o: { show?: number } = {}): TableThing => caption(id, [MID, Y.label], [0, 430], { weight: 700, ...o }, { pill: true })

// ── Seven tokens, seven lists ───────────────────────────────────────────────
export const APART = [0, 1, 2, 3, 4].map((i) => cue('same 0 five', 0.05) + i * 0.16), PERIOD = cue('same 0 period', -0.05), ENDS = cue('same 0 an end', 0.1)
export const UNROLL = TOKENS.map((_, i) => cue('same 1 becomes', 0.05) + i * 0.2), ROLL = cue('same 2 All seven', 0.1), LEAVE = cue('same 2 go', -0.35)
/** Where the roll of a list is on its way to the arch, and from it. */
const away = (t: number, i: number) => { const u = clamp((t - LEAVE - (6 - i) * 0.10) / 1.5); return u * u * (1.6 - 0.6 * u) }
/** How far the low shot of the first step is over. */
export const LOW: Dive = { on: cue('same 1 Trunk', -0.45), in: 1.0, off: cue('same 2', -0.3), out: 1.1 }
const lowered = (t: number): number => smoothstep(clamp((t - LOW.off) / LOW.out))
const lists: TablePicture = {
    at: cue('same 0', -0.45), by: 'in', from: [0, 60],
    things: (t, kit) => {
        const { go, snap } = kit, wide = TOKENS.map(({ text }) => Math.max(80, kit.wide(text, 64) + 44)), all = wide.slice(0, 6).reduce((a, b) => a + b, 0) + 50
        let x0 = MID - all / 2
        const near = wide.map((w, i) => { const x = x0 + w / 2; x0 += w + 10; return i < 6 ? x : 1300 }), away_ = cue('same 2 So our', 0.05), gone_ = go(cue('same 2 no trunk', -0.2), 1.1), out: Things = [cloth(), slab(), ...undecided(1, { trunk: 1 - gone_, open: go(cue('same 2 no trunk', 0.5), 0.7), rim: 0.6 * up(kit, away_, cue('same 2 The other'), 0.5) })]
        const help = cue('same 2 other', -0.05), same = cue('same 1 the same'), gone = cue('same 2 So our', -0.15), starts = cue('same 1 Trunk', -0.1), cannot = cue('same 2 cannot', -0.1), close = cue('same 2 help', 0.5)
        out.push(...TOKENS.map((_, i): TableThing => {
            const u = i < 5 ? snap(APART[i]!, { life: 0.5, over: 0.03 }) : i === 5 ? go(PERIOD, 0.4) : snap(ENDS, { life: 0.6, over: 0.03 })
            const lit = i === 5 ? up(kit, PERIOD, PERIOD + 0.7) : i === 6 ? up(kit, ENDS, ENDS + 0.9) : Math.max(up(kit, APART[i]!, APART[i]! + 0.5, 0.15), i === 4 ? up(kit, starts, gone) : 0)
            return token(i, { x: lerp(near[i]!, COL[i]!.x, u), w: wide[i]!, lit: 0.9 * Math.max(lit, i === 4 ? 0 : up(kit, help + i * 0.08, ROLL)), show: i === 6 ? go(ENDS - 0.1, 0.1) : 1 })
        }))
        // A list for each token: it comes out of the slot under its block and lies down. Then all of them roll up and go.
        TOKENS.forEach((_, i) => {
            const open = go(UNROLL[i]!, 0.6) * (1 - go(ROLL + i * 0.05, 0.5)), x = COL[i]!.x + (1420 - COL[i]!.x) * away(t, i)
            if (t > UNROLL[i]! - 0.12 && away(t, i) < 0.97) out.push(rib(`rib${i}`, i, x, Y.list, Math.max(0.06, open), { lit: i === 4 ? up(kit, same + 0.3, same + 1.4, 0.2) : 0 }))
        })
        out.push(label('same.none', -190, -300), label('same.seven', MID, 262), caption('same.same', [T, Y.label], [(v) => (lowered(v) < 0.5 ? 600 : 430), (v) => (lowered(v) < 0.5 ? -40 : 432)], { show: FLAT ? 1 : clamp((Math.abs(lowered(t) - 0.5) - 0.16) * 6) * clamp((t - cue('same 1 the same', 0.8)) / 0.3) }, { pill: true }), label('same.go', 600, 262, { show: 1 - go(cue('same 2 end', -1.7), 0.35) }))
        // The first numbers of the list of trunk can be read.
        const big = go(starts + 0.45, 0.45) * (1 - go(close, 0.5))
        if (big > 0.01) {
            const w = 900, h = 88, hw = w * 0.62, x = T + 4, y = 236, left = x - w / 2
            paint('list.rest', (p) => grid(FIRST.slice(4), 20, p.x, p.y - 2, p.w - 10, p.h - 12, 1.2, p.a))
            out.push({ kind: 'vector', id: 'list', values: FIRST.slice(0, 4), digits: 2, max: 1.2, x: left + hw / 2, y, w: hw, h, size: 46, come: 'cut', show: big }, { kind: 'card', id: 'list.rest', x: left + hw + (w - hw) / 2, y, w: w - hw - 8, h: h - 8, round: 8, dark: true, color: '#20242b', come: 'cut', show: big }, line('open1', [T - 100, Y.list + 22], [left + 6, y - 46], { width: 4, ink: '#cfd8ea', show: big }), line('open2', [T + 100, Y.list + 22], [left + w - 8, y - 46], { width: 4, ink: '#cfd8ea', show: big }))
        }
        // Two other sentences stand behind, with the list of their trunk. It is the same list.
        for (const [k, noun] of (['tree', 'car'] as const).entries()) {
            const y = [-336, -196][k]!, come = go(starts + k * 0.15, 0.6) * (1 - go(gone, 0.45)), dx = 1500 * (1 - go(starts + k * 0.15, 0.6)) + 1500 * go(gone, 0.45), texts = ['A', noun, 'has', 'a']
            if (come < 0.01) continue
            const w = (s: string) => Math.max(52, kit.wide(s, 44) + 40)
            let x = T - w('trunk') / 2 - 8
            for (let i = 3; i >= 0; i--) { out.push({ kind: 'block', id: `s${k}.${i}`, text: texts[i]!, size: 44, h: 82, w: w(texts[i]!), x: x - w(texts[i]!) / 2 + dx, y, come: 'cut', lit: 0 }); x -= w(texts[i]!) + 8 }
            out.push({ kind: 'block', id: `s${k}.4`, text: 'trunk', size: 44, h: 82, w: w('trunk'), x: T + dx, y, come: 'cut', lit: 0.8 * up(kit, starts + 0.5, cannot) })
            const fly = smoothstep(clamp((t - same - 0.1 - k * 0.45) / 0.6)), there = t < same + 0.9 + k * 0.45
            if (there) out.push(rib(`rib4.${k}`, 4, T + dx, lerp(y + 66, Y.list, fly), 1, { depth: lerp(-1.75, -2.25, fly) }))
            // Alone, the list cannot say which one: each shadow has a question mark.
        }
        const ask = go(cannot, 0.4) * (1 - go(gone, 0.4))
        paint('three', (p) => ([[tree, -318], [car, -204], [elephant, -92]] as const).flatMap(([f, y], i) => { const a = p.a * go(cannot + i * 0.22, 0.35); return a < 0.01 ? [] : [put(i === 2 ? elephant(inkAt(a), { trunk: 1 }) : (f as typeof tree)(inkAt(a)), 690, y, [0.29, 0.36, 0.30][i]!), words('?', 76, '#242832', 700, 850, y - 48, a)] }))
        if (ask > 0.01) out.push(place('three', { show: ask }))
        return out
    },
}

// ── Step one: compare ───────────────────────────────────────────────────────
export const ASKS = cue('compare 3 asks', 0.1), QUERIES = cue('compare 1 a query', -0.2), KEYS_AT = TOKENS.map((_, i) => cue('compare 1 Each token', 0.35) + i * 0.2)
const flyAway = (t: number, i: number) => { const u = clamp((t - GO - 0.35 - (6 - i) * 0.09) / 1.5); return u * u * (1.6 - 0.6 * u) }
/** The way of the query, from place to place: when it leaves, where it goes, in how many seconds, and how high. First it is held against two keys, like a key against a lock, and against a third one for its low score. Then trunk asks elephant, and each key. */
export const LIFT = cue('compare 1 a question', -0.05), HOLD = [cue('compare 1 a label', 1.15), cue('compare 2 Both', -0.35)] as const, HOME = cue('compare 2 end', -0.85)
export const HOPS: readonly (readonly [at: number, x: number, seconds: number, high?: number])[] = [[HOLD[0], COL[0]!.x, 0.75, 0.12], [HOLD[1], E, 0.55, 0.12], [MATCH.low - 0.45, COL[2]!.x, 0.45, 0.12], [HOME, T, 0.7, 0.12], [ASKS, E, 1.0], [STAMP[0]! - 0.3, COL[0]!.x, 0.28], [STAMP[2]! - 0.26, COL[2]!.x, 0.24], [STAMP[3]! - 0.24, COL[3]!.x, 0.22], [STAMP[4]! - 0.3, T, 0.28], [STAMP[6]! - 0.32, END_, 0.3], [PER1 - 0.5, COL[5]!.x, 0.45], [PSTAMP + 0.5, T, 0.5]]
/** Where the query is at a time, and how high its light is in the air while it goes. */
export function queryAt(t: number): { x: number; up: number } {
    let x = T, up_ = 0
    for (const [at, to, s, high] of HOPS) { const u = clamp((t - at) / s); if (u <= 0) break; const v = u * u * (3 - 2 * u); up_ = u < 1 ? Math.sin(Math.PI * v) * Math.min(1, Math.abs(to - x) / 620) * (high ?? 1) : 0; x += (to - x) * v }
    return { x, up: up_ }
}
/** How far the query is up to the key that it is held against. */
const held = (t: number): number => [[HOLD[0] + 0.75, HOLD[1] - 0.25], [HOLD[1] + 0.55, MATCH.low - 0.6], [MATCH.low, HOME - 0.2]].reduce((v, [on, off]) => Math.max(v, smoothstep(clamp((t - on!) / 0.22)) * (1 - smoothstep(clamp((t - off!) / 0.22)))), 0)
/** Near on the period. */
export const PERSHOT: Dive = { on: PER1 - 0.75, in: 0.7, off: PSTAMP + 0.35, out: 1.1 }
/** Two near shots: the query that turns, and the query at the keys. */
export const NEARQ: Dive = { on: LIFT - 0.35, in: 0.9, off: cue('compare 1 Each', -0.4), out: 0.9 }, NEARK: Dive = { on: HOLD[0] - 0.25, in: 0.9, off: cue('compare 2 The better', -0.45), out: 1.0 }
const near = (t: number): number => Math.max(dive(NEARQ, t), dive(NEARK, t))
const ask: TablePicture = {
    at: cue('compare 0', -0.18), by: 'cut',
    things: (t, kit) => {
        const { go, snap } = kit, begin = cue('compare 0', 0.15), think = cue('compare 1 a question', -0.1), label_ = cue('compare 1 a label', -0.1), q = queryAt(t), qx = q.x, home = Math.abs(qx - T) < 90, matched = up(kit, MATCHED - 0.1, cue('compare 4'), 0.4), stamped = up(kit, EIGHT - 0.3, EIGHT + 1.1, 0.25), seen = up(kit, cue('compare 6 Trunk has'), GO, 0.3), big = Math.max(0.8 * matched, stamped, seen)
        const out: Things = [cloth(), slab(), ...undecided(1 - 0.42 * go(cue('compare 2'), 0.5) + 0.42 * big, { rim: big, nod: big })]
        out.push(...TOKENS.map((_, i) => token(i, { lit: 0.9 * (i === 4 ? Math.max(up(kit, cue('compare 0 trunk'), cue('compare 1')), up(kit, cue('compare 1 From'), QUERIES + 0.8), up(kit, cue('compare 3 Trunk'), ASKS + 0.4), up(kit, cue('compare 6 Trunk has'), GO)) : i === 1 ? Math.max(up(kit, cue('compare 0 elephant'), cue('compare 1')), up(kit, ASKS + 0.7, cue('compare 5')), up(kit, cue('compare 6 found'), GO)) : i === 5 ? up(kit, PER1 - 0.2, PSTAMP + 1) : 0) })))
        // The lists come through the arch, and each one lies down under its block.
        TOKENS.forEach((_, i) => {
            const u = smoothstep(clamp((t - begin - (6 - i) * 0.10) / 1.15)), used = i === 4 ? up(kit, cue('compare 1 its list'), QUERIES + 0.6) : up(kit, KEYS_AT[i]! - 0.3, KEYS_AT[i]! + 0.5, 0.2)
            out.push(rib(`rib${i}`, i, lerp(-1420, COL[i]!.x, u), Y.list, Math.max(0.06, go(begin + 1.1 + i * 0.04, 0.4)), { lit: used, show: 1 - 0.45 * go(cue('compare 2'), 0.6) }))
        })
        out.push(step('compare.step', { show: go(begin + 1.1, 0.4) }))
        // The grooves, the query and the keys.
        const off = cue('compare 6 All scores', -0.2), dark = 1 - go(off, 0.4)
        if (t > cue('compare 1 makes', -0.3) && t < QUERIES + 1) out.push({ kind: 'socket', id: 'groove', x: T, y: 226, w: 250, h: 28, show: up(kit, cue('compare 1 makes', -0.2), QUERIES + 0.8), lit: up(kit, QUERIES - 0.4, QUERIES + 0.5), come: 'cut' })
        const tail = up(kit, cue('compare 2 Both', -0.05), cue('compare 2 The better', -0.3), 0.4), two = go(cue('compare 2 two', -0.1), 0.3)
        const heldAt = held(t)
        for (let i = 0; i < 7; i++) {
            const g = go(KEYS_AT[i]!, 0.35), k = t > label_ - 0.1 && t < label_ + 1.6 ? Math.abs(Math.cos(Math.PI * go(label_ + i * 0.08, 0.5))) : 1, here = Math.abs(qx - COL[i]!.x) < 60 ? 1 : 0, quiet = t > cue('compare 3') ? Math.max(0.42, here) : 1
            if (g < 0.01) continue
            paint(`tail${i}`, (p) => grid(TURNED.keys[i]!.slice(2), 2, p.x, p.y, p.w, p.h, 4, p.a))
            if (tail > 0.01) out.push({ kind: 'card', id: `tail${i}`, x: COL[i]!.x, y: Y.key + 94, w: 96, h: 112, round: 4, dark: true, color: '#15181e', come: 'cut', show: 0.55 * tail * (1 - 0.5 * two) * (here ? 1 - Math.min(1, 3 * heldAt) : 1) })
            out.push(key(i, { x: COL[i]!.x, y: Y.key - 44 * (1 - g), w: Math.max(30, 226 * k), size: FLAT ? 44 : lerp(44, 38, near(t)), show: g * dark * quiet, digits: k > 0.75 ? 1 : 0 } as never))
            if (label_ < t) paint(`tag${i}`, (p) => [stroke([[COL[i]!.x, 92], [COL[i]!.x, Y.key - 44]], '#c99a4c', 5, p.a), ...boxes([[COL[i]!.x, Y.key, 233 * k, 90]], '#c99a4c', p.a, 14), ...boxes([[COL[i]!.x, Y.key, 227 * k, 82]], '#0d0f13', p.a, 11)])
            const tag = go(label_ + i * 0.05, 0.3) * (1 - go(cue('compare 2 end', -0.6), 0.4))
            if (tag > 0.01) out.push(place(`tag${i}`, { show: tag, layer: -1 }))
        }
        out.push(name('key', Y.key, KEYS_AT[0]!, off))
        if (t > QUERIES - 0.1) {
            const above = 330 * q.up, flying = q.up > 0.02
            if (!home && !flying && t > ASKS && t < off && (t < STAMP[0]! - 0.4 || t > PER1 - 0.1)) out.push(line('thread0', [T, 92], [T, Y.query], { width: 4, ink: C.white, show: dark }), line('thread', [T, Y.query], [qx + (qx < T ? 118 : -118), Y.query], { width: 4, ink: C.white, show: dark }))
            const bubble = up(kit, think, NEARQ.on - 0.1, 0.3)
            paint('bubble', (p) => { const x = qx, y = Y.query - above, w = 130, h = 42; return [stroke([[x - 30, y - h], [x - w + 18, y - h], [x - w, y - h + 18], [x - w, y + h - 18], [x - w + 18, y + h], [x + w - 18, y + h], [x + w, y + h - 18], [x + w, y - h + 18], [x + w - 18, y - h], [x + 26, y - h], [x, y - h - 18], [x - 30, y - h]], '#f6f9ff', 7, p.a)] })
            if (bubble > 0.01 && !flying) out.push(place('bubble', { show: bubble }))
            // The query peels off the board and flies to a key.
            const lift = up(kit, LIFT, HOME + 0.8, 0.5), at = held(t), spins = [LIFT + 0.35, HOLD[0] + 0.05, HOLD[1] + 0.02], turn = spins.reduce((v, s, n) => (t > s && t < s + [1.1, 0.7, 0.5][n]! ? Math.abs(Math.cos(Math.PI * smoothstep(clamp((t - s) / [1.1, 0.7, 0.5][n]!)))) : v), 1), shake = t > HOLD[0] + 0.95 && t < HOLD[0] + 1.5 ? 7 * Math.sin(38 * t) * Math.exp(-5 * (t - HOLD[0] - 0.95)) : 0
            if (flying || lift > 0.02) AIR.set('query', -2.1 - 0.9 * Math.max(q.up, lift * (0.85 - 0.35 * at))); else AIR.delete('query')
            out.push(pair('query', QUERY, qx + shake, lerp(226, Y.query, go(QUERIES, 0.5)) - above - 7 * at - 12 * lift * (1 - at), { on: QUERIES, off: off - 0.15, come: 'fade', w: Math.max(16, 226 * turn), size: turn > 0.8 ? (FLAT ? 44 : lerp(44, 38, near(t))) : 2, layer: 2 }), name('query', Y.query, QUERIES + 0.2, off - 0.15))
            // The two numbers light as they are named: those of the query, and those of the key that it is held against.
            const said = up(kit, cue('compare 2 two', -0.1), cue('compare 2 decide', 0.75), 0.25), ask_ = up(kit, cue('compare 1 a question', 0.6), cue('compare 1 not words', 0.6), 0.25), glow = (x: number, y: number, a: number) => [-56.5, 56.5].flatMap((dx) => [stroke([[x + dx - 52, y - 32], [x + dx + 52, y - 32], [x + dx + 52, y + 32], [x + dx - 52, y + 32], [x + dx - 52, y - 32]], '#fff4d0', 5, a)])
            paint('lit2', (p) => [...glow(qx, Y.query - above - 7 * at - 12 * lift * (1 - at), p.a * Math.max(said, turn > 0.9 ? ask_ : 0)), ...glow(E, Y.key, p.a * said)])
            if (Math.max(said, ask_) > 0.01) out.push(place('lit2', { layer: 3 }))
        }
        // The areas: the flat view draws them here, the solid view has them as ice. The numbers stand at their sides.
        const all = ices(t)
        paint('ices', (p) => all.flatMap((b) => boxes([[(b.x0 + b.x1) * 50, -(b.z0 + b.z1) * 50, (b.x1 - b.x0) * 100, (b.z1 - b.z0) * 100]], ['#6fa8ff', '#2b3242', '#fff0c8', '#f0a020'][b.kind]!, p.a * Math.min(1, b.light))))
        if (all.length) out.push(place('ices', { layer: 1 }))
        for (const v of tiles(t)) { AIR.set(v.id, v.deep); out.push({ kind: 'vector', id: v.id, values: [v.v], digits: 1, max: 4, x: v.x, y: v.y, w: v.w, h: v.h, size: v.size, come: 'cut', show: v.show, layer: 4 } as TableThing) }
        const kb = tiles(t).find((v) => v.id === 'kB')
        if (kb && t > SEC2 + 0.45) { const at = [kb.x + (FLAT ? 62 : 30), kb.y] as const, dark = [(apart(ELEPHANT) + ELEPHANT.b[1] * S / 2) * 100, -100 * (FLOOR + ELEPHANT.b[0] * S) - (FLAT ? 34 : 15)] as const; OVERDEEP.set('n.kB', kb.deep); OVERDEEP.set('n.06', DEEP - 0.2); for (const [id, text, x, y] of [['n.kB', say(-0.3, 1), at[0], at[1]], ['n.06', '0.6', dark[0], dark[1]]] as const) out.push({ kind: 'label', id, text, size: 54, x, y, come: 'fade', on: SEC2 + 0.5, off: TAKE + 0.1, ...(FLAT ? {} : { over: true }) }) }
        out.push(caption('compare.name', [-330, Y.label], [0, 372], { off: cue('compare 2 The better', -0.3) }, { pill: true }), ...(['compare.query', 'compare.key'] as const).map((id, k) => caption(id, [400, -330 + 94 * k], [(v) => (near(v) > 0.5 ? 0 : 350), (v) => (near(v) > 0.5 ? (dive(NEARK, v) > 0.5 ? 344 : 276) : -330) + 80 * k], { off: row('compare.name').on + 0.1, show: FLAT ? 1 : clamp((Math.abs(near(t) - 0.5) - 0.16) * 6) }, { pill: true })), label('compare.better', MID, Y.label), caption('compare.area', [MID, Y.label], [0, 392], { off: cue('compare 4', -0.15), text: 'area' }, { pill: true }))
        // The scores, in brass. They stand over their tokens, and then they go on to step two.
        const plates = row('row.scores'), close = dive(PERSHOT, t)
        SCORES.forEach((v, i) => { const u = flyAway(t, i), at = COL[i]!.x + (1420 - COL[i]!.x) * u, lift = 46 * smoothstep(clamp((t - GO - i * 0.03) / 0.35)) + 5 * close; if (close > 0.01) AIR.set(`s${i}`, lerp(-1.1, -1.74, close)); else if (t < GO) AIR.delete(`s${i}`); if (t > STAMP[i]! - 0.05 && u < 0.97) out.push({ kind: 'plate', id: `s${i}`, text: say(v, 1), size: 64, h: 76, w: 132, x: at, y: Y.num - lift, show: inFrame(at), on: STAMP[i]!, off: plates.off, lift: i === 1 ? 60 * (1 - snap(STAMP[i]!, { life: 0.35, over: 0.05 })) : 0, come: 'fade' }) })
        out.push(caption('compare.seven', [-480, Y.label], [52, -190], {}, { ink: '#1d1712' }), caption('compare.found', [330, Y.label], [52, -98], { show: 1 - go(GO - 0.15, 0.2), ...(FLAT ? {} : { text: row('compare.found').text.replace(' elephant', '\nelephant') }) }, { ink: '#1d1712' }), label('compare.go', 640, 282, { show: go(off + 0.1, 0.2) * (1 - go(cue('compare 6 end', -1.05), 0.3)) }))
        const found = up(kit, cue('compare 6 found', -0.1), GO - 0.2, 0.4)
        if (found > 0.01) out.push(line('found', [T - 124, Y.query], [E, Y.query], { width: 5, ink: '#dfe9ff', show: found, drawn: go(cue('compare 6 found', -0.1), 0.6) }))
        return out
    },
}
SPOTS.push(
    [cue('same 0'), null], [cue('compare 0 How'), ['b1', 'b4', 'compare.step', 'board']], [cue('compare 1'), ['b4', 'rib4', 'groove', 'query', 'name.query', 'compare.step', 'compare.query']], [cue('compare 1 Each token'), null],
    [MATCH.tall - 0.1, ['b1', 'b4', 'k1', 'query', 'ices', 'compare.better', 'board', 'name.key', 'name.query']], [MATCH.low, ['b1', 'b2', 'b4', 'k1', 'k2', 'query', 'ices', 'compare.better', 'board', 'name.key', 'name.query']], [cue('compare 3', -0.2), null],
    [ASKS, ['b1', 'b4', 'k1', 'query', 'thread', 'thread0', 'ices', 'q1', 'q2', 'kA', 'kB', 's1', 'compare.area', 'name.key', 'name.query', 'board']], [cue('compare 5'), null],
)
export { GO, MATCH, PILLAR, STAMP }
export const PICTURES2: TablePicture[] = [lists, ask]
