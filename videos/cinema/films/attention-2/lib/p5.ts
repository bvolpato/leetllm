// One of many: one head, 49 connections, 96 heads, 4,704 connections, and the one that counts. Then the answer.
import { clamp, lerp, smoothstep, type Vec } from 'vizmatic/stage'
import type { TableKit, TablePicture, TableThing } from 'vizmatic/tabletop'
import { H as UNIT } from './areas'
import { DIAL, EXACT, KEYS, QUERY, say, SCORES, THREE, TOKENS } from './data'
import { small } from './p1'
import { AIR, boxes, cellColor, inkAt, mixHex, paint, put, SPOTS, stroke } from './paint'
import { ROW } from './rows'
import { elephant } from './shadows'
import { C, caption, cloth, FLAT, inFrame, label, line, name, pair, place, rib, slab, token, up, type Things } from './theater'
import { cue, END, row } from './times'

// ── One head ────────────────────────────────────────────────────────────────
export const HEAD = cue('scale 0 one head', -0.1), QS = cue('scale 0 queries', -0.05), KS = cue('scale 0 keys', -0.05), VS = cue('scale 0 values', -0.05), ARCS = cue('scale 1 Each of', 0.15), N49 = cue('scale 1 49', -0.05), UP = cue('scale 1 This', 0.2), WEB = cue('scale 1 4,704', -0.15), WAVE = cue('scale 2 We cut', -0.1), ONLY = cue('scale 2 Only', 0.05), TURN = cue('scale 2 changed', 0.55), FOUND = cue('scale 2 this one', 0.22)
export const LEARNED = cue('scale 0 learned', -0.1)
/** The sentences that run through the head: each word is a block, and its query, key and value are the model's own numbers. */
const RUN = THREE.flatMap((s, n) => s.tokens.slice(0, 6).map((tok, i) => ({ s: n, i, text: tok.replace('▁', '') })))
export const PASS_FROM = cue('scale 0', 0.1), SPEED = 455
/** The frame of the head: where it stands. Words come in from the right, and go out at the left with what the head made from them. */
export const FRAME = { x: 150, y: -78, w: 960, h: 560, left: -330 } as const
const DIALS = 8, dialX = (k: number): number => -84 + k * 88
const frameThing: TablePicture = {
    at: cue('scale 0', -0.3), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, out: Things = [], lit = (at: number) => 0.30 + 0.70 * go(at, 0.3), there = go(cue('scale 0', -0.3), 0.15), rows = [['query', QS, -150], ['key', KS, -46], ['value', VS, 58]] as const, { x: fx, y: fy, w: fw, h: fh, left } = FRAME
        // The frame stands still. In it there are the learned numbers, as dials: they do not move.
        out.push({ kind: 'card', id: 'hf', x: fx, y: fy, w: fw, h: fh, round: 26, color: '#b98d3c', come: 'cut', show: there }, { kind: 'card', id: 'hg', x: fx, y: fy, w: fw - 48, h: fh - 48, round: 18, color: '#12151b', come: 'cut', show: there, layer: 0.1 }, { kind: 'card', id: 'hs', x: fx, y: fy + 172, w: fw, h: 130, round: 4, color: '#050608', come: 'cut', show: there, layer: 0.2 })
        rows.forEach(([text, at, y], r) => {
            out.push(name(text, fy + y, HEAD - 0.2, 1e6, { x: -224, w: 160, h: 70, size: 50, show: lit(at), layer: 1 }))
            for (let k = 0; k < DIALS; k++) out.push({ kind: 'card', id: `hd${r}${k}`, x: dialX(k), y: fy + y, w: 80, h: 80, round: 40, color: '#b98d3c', come: 'cut', show: there, layer: 1 }, { kind: 'card', id: `he${r}${k}`, x: dialX(k), y: fy + y, w: 66, h: 66, round: 33, color: '#0b0e14', come: 'cut', show: there, layer: 1.1 })
        })
        const learned = 1 + 0.5 * up(kit, LEARNED, cue('scale 0 same', 0.6), 0.4)
        paint('dials', (p) => rows.flatMap(([text, at, y], r) => { const a = Math.min(1, p.a * lit(at) * learned); return DIAL[text].slice(0, DIALS).flatMap((v, k) => { const cx = dialX(k), cy = fy + y, turn = v * 2.3, arc: Vec[] = Array.from({ length: 13 }, (_, i) => { const th = turn * i / 12; return [cx + 27 * Math.sin(th), cy - 27 * Math.cos(th)] as Vec }); return [stroke(arc, cellColor(v), 8, a), stroke([[cx - 8 * Math.sin(turn), cy + 8 * Math.cos(turn)], [cx + 21 * Math.sin(turn), cy - 21 * Math.cos(turn)]] as Vec[], '#fff0c8', 7, a)] }) }))
        out.push(place('dials', { show: there, layer: 2 }))
        // Sentences roll through. A word comes out with its query, its key and its value: only these change.
        let x = 600 - (t - PASS_FROM) * SPEED, before = 0
        RUN.forEach((r, k) => {
            const w = Math.max(76, kit.wide(r.text, 60) + 46), slot = Math.max(w, 206)
            if (k > 0 && r.s !== before) x += 170
            before = r.s; const cx = x + slot / 2; x += slot + 16
            if (Math.abs(cx) < 1250) out.push({ kind: 'block', id: `run${k}`, text: r.text, size: 60, w, h: 104, x: cx, y: fy + 172, come: 'cut', lit: 0.9 * Math.max(0, 1 - Math.abs(cx - fx) / 520), show: inFrame(cx, w / 2 + 10), layer: 3 } as TableThing)
            const open = clamp((left - (cx - 95)) / 190)
            if (open > 0.02 && cx > -1150) rows.forEach(([, at, y], what) => out.push(rib(`hr${k}.${what}`, ROW.run(r.s, what, r.i), cx, fy + y, open, { w: 190, h: 70, depth: -20.2, roll: false, show: inFrame(cx, 95) * (0.25 + 0.75 * go(at, 0.3)), lit: 0.35, glow: 0.25 })))
        })
        out.push(caption('scale.head', [0, 360], [0, 296], { off: cue('scale 1', -0.15) }, { pill: true }), caption('scale.learned', [0, 420], [0, 388], { off: cue('scale 1', -0.15) }, { pill: true }))
        return out
    },
}
// ── 49 connections ──────────────────────────────────────────────────────────
const one: TablePicture = {
    at: cue('scale 1', -0.2), by: 'cut',
    things: (t, kit) => [
        cloth(), slab(), ...TOKENS.map((_, i) => token(i, { lit: 0.8 * Math.max(0, 1 - Math.abs(t - ARCS - 0.40 * i - 0.2) / 0.45) })),
        caption('scale.49', [0, 346], [0, 388], { off: UP + 0.2 }, { pill: true }),
    ],
}
/** 96 theaters in the snow, with 49 windows each. */
const many: TablePicture = {
    at: UP + 0.75, by: 'cut',
    things: (t) => {
        paint('heads', (s) => [...boxes([[0, 130, 1840, 620]], '#d9e4f2', s.a * 0.16, 10), ...boxes(Array.from({ length: 96 * 49 }, (_, i) => { const h = Math.floor(i / 49), c = i % 49; return [-880 + (h % 16) * 112 + (c % 7) * 13, -150 + Math.floor(h / 16) * 96 + Math.floor(c / 7) * 12, 9, 8] as const }), '#ffc152', s.a * 0.9)])
        return [place('heads'), label('scale.96', 0, -366, { ink: 'share' }), label('scale.one', 0, -366, { on: FOUND, show: t > FOUND ? 1 : 0 })].map((one_) => (one_.kind === 'label' && one_.id === 'scale.96' ? { ...one_, off: FOUND - 0.15 } : one_))
    },
}
// ── The answer ──────────────────────────────────────────────────────────────
export const RECAP = { lit: [cue('recap 0 compare', -0.15), cue('recap 1 share', -0.15), cue('recap 1 mix', -0.15)], x: [-555, 0, 555], meets: cue('recap 0 meets', -0.1), score: cue('recap 1 softmax', -0.15), turns: cue('recap 1 turns', 0.25), takes: cue('recap 1 trunk', -0.35), values: cue('recap 1 takes', -0.1), through: cue('recap 1 end', -0.95) } as const
/** The plane of the things in the doors, in the place. */
export const DOORS = { y: -20.1, x: [-5.55, 0, 5.55], foot: -2.12, lamp: 0.09, list: 0.62 } as const
const eased = (u: number) => { const c = clamp(u); return c * c * (3 - 2 * c) }
/** What goes from door to door: each score to its lamp, and the share to the list. 0 is not yet, 1 is there. */
export const handed = (t: number, i = 1): readonly [number, number] => [eased((t - RECAP.score - 0.05 * i) / 0.95), eased((t - RECAP.takes) / 0.85)]
/** When the query of trunk meets each key, and where the seven keys with their scores are in the first door. */
export const MEETS = TOKENS.map((_, i) => RECAP.meets + 0.12 + 0.19 * i), KEYX = (i: number): number => DOORS.x[0] + (i - 3) * 0.42
/** How high the column of each score is, and how bright each lamp is. */
export const recapColumn = (t: number, i = 1): number => 1 - Math.pow(1 - clamp((t - MEETS[i]! - 0.08) / 0.5), 3)
export const recapLamp = (i: number, t: number): number => (i === 1 ? 3.2 : 0.05) * clamp((t - RECAP.turns - 0.1 - 0.06 * Math.abs(i - 1)) / 0.4)
const path: TablePicture = {
    at: cue('recap 0', -0.2), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, [x1, x2, x3] = RECAP.x, out: Things = [], lit = (i: number) => go(RECAP.lit[i]! + 0.1, 0.45), run = go(RECAP.values + 0.15, 0.9)
        ARCHBOX.forEach((x, i) => paint(`arch${i}`, (p) => { const on = lit(i); return boxes([[x, 170, 300, 540]], '#ffd88a', p.a * on * 0.25) }))
        out.push(...ARCHBOX.map((_, i) => place(`arch${i}`)))
        // One: the query of trunk meets each key, and the column of the score stands on it.
        const a1 = lit(0), met = MEETS.map((at) => clamp((t - at) / 0.15) * (1 - clamp((t - at - 0.19) / 0.2)))
        paint('rkeys', (p) => TOKENS.flatMap((_, i) => { const x = 100 * KEYX(i), on = clamp((t - MEETS[i]!) / 0.15), cell = (d: number) => boxes([[x + d * 9, 244, 16, 44]], cellColor(KEYS[i]![d < 0 ? 0 : 1]! / 4), p.a, 3); return [...boxes([[x, 244, 40, 52]], mixHex('#6b5027', '#ffe2a0', Math.max(met[i]!, 0.55 * on)), p.a, 6), ...cell(-1), ...cell(1), ...(met[i]! > 0.02 ? [stroke([[lerp(x1, x, 0.35), 296], [x, 272]] as Vec[], '#fff4d0', 5, p.a * met[i]!)] : [])] }))
        if (a1 > 0.01) {
            out.push(place('rkeys', { show: a1 }), pair('rq', QUERY, x1, 328, { w: 226, h: 62, size: 44, show: a1 }))
            const high = recapColumn(t), top = -100 * (DOORS.foot + EXACT[1]! * UNIT * high)
            AIR.set('r8', DOORS.y - 0.45)
            if (high > 0.75) out.push({ kind: 'plate', id: 'r8', text: say(SCORES[1]!, 1), size: 50, w: 112, h: 58, x: 100 * KEYX(1), y: top - 38, come: 'cut', show: a1 * clamp((high - 0.75) * 6) } as TableThing)
        }
        // Two: the lamp of elephant has 99 percent. Three: its value, as light, goes into trunk.
        if (FLAT) { paint('rbars', (p) => [...boxes(TOKENS.map((_, i) => { const h = 100 * EXACT[i]! * UNIT * recapColumn(t, i); return [100 * KEYX(i), 212 - h / 2, 34, Math.max(1, h)] as const }), '#6fa8ff', p.a * a1, 2), ...boxes([0, 1, 2, 3, 4, 5, 6].map((i) => [x2, -75 + 66 * i, 200, 44] as const), '#3a2c17', p.a * lit(1), 20), ...boxes([[x2, -9, 196, 40]], '#ffc152', p.a * lit(1) * Math.min(1, recapLamp(1, t)), 18)]); out.push(place('rbars')) }
        const a3 = lit(2) * (1 - go(RECAP.through + 0.15, 0.4))
        if (a3 > 0.01) {
            if (FLAT) { paint('rrun', (p) => [stroke([[x3, 10], [x3, lerp(10, 250, run)]], '#ffb03a', 26, p.a)]); out.push(...(run > 0.01 ? [place('rrun', { show: a3 })] : [])) }
            out.push(rib('ribr', ROW.value(1), x3, -60, 1, { w: 262, h: 92, depth: -20.25, roll: false, show: a3, lit: 0.4 + 0.4 * handed(t)[1], glow: 0.25 + 0.65 * handed(t)[1] }), { kind: 'block', id: 'r3', text: 'trunk', size: 58, w: 226, h: 100, x: x3, y: 300, come: 'cut', show: a3, lit: 0.85 * go(RECAP.values + 0.75, 0.4) })
        }
        out.push(label('recap.compare', 0, -400), label('recap.share', 0, -320), label('recap.mix', 0, -240))
        return out
    },
}
const ARCHBOX = [-620, 0, 620]
/** The first picture again, changed: two words, the light between them, and the trunk. */
export const ASKS2 = cue('recap 2 asks', -0.25), ANSWERS = cue('recap 2 answers', -0.2), NOSE2 = cue('recap 2 my', -0.1)
const last: TablePicture = {
    at: cue('recap 2', -0.12), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, asks = go(ASKS2, 0.7), back = smoothstep(clamp((t - ANSWERS) / 0.9)), touch = go(NOSE2, 0.9)
        return [
            ...small({ kit, open: 1, light: back > 0.01 ? [[0, back, 1]] : [], shadow: (a) => [put(elephant(inkAt(a), { trunk: 1, touch, at: [152, 286] }), 30, -36, 1.12)] })
                .map((one_) => (one_.kind !== 'block' ? one_ : one_.id === 'h1' ? { ...one_, lit: 0.9 * go(ANSWERS - 0.2, 0.4) } : one_.id === 'h4' ? { ...one_, lit: 0.9 * go(cue('recap 2 trunk', -0.1), 0.3) } : { ...one_, show: 1 - 0.0 * asks })),
            ...(asks > 0.01 ? [line('asks', [460, 252], [lerp(460, -304, asks), 252], { width: 5, ink: C.white, show: 1 - go(ANSWERS + 0.6, 0.5) })] : []),
            label('recap.trompe', 0, 14, { show: 1 - go(NOSE2 - 0.3, 0.4) }), label('recap.last', 0, 358),
        ]
    },
}
export const PICTURES5: TablePicture[] = [frameThing, one, many, path, last]
SPOTS.push(
    [cue('scale 0'), null], [ASKS2, ['h1', 'h4', 'slab0', 'cloth0', 'asks', 'beam0', 'groove', 'shutter1', 'shutter2', 'recap.trompe', 'recap.last']],
)
void row; void END
