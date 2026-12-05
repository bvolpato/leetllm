// Two tests. First key and value: in one sentence, then in the other, the value of the noun is changed and nothing else. Then the cut again,
// and what the other six tokens do.
import { clamp, lerp, smoothstep } from 'vizmatic/stage'
import type { TableKit, TablePicture, TableThing } from 'vizmatic/tabletop'
import { CUT, KEYS, TOKENS, WEIGHTS } from './data'
import { CUT_AT, small } from './p1'
import { BOWL, bright } from './p3'
import { AIR, inkAt, paint, put, SPOTS, strokes } from './paint'
import { ROW } from './rows'
import { broken, camel, elephant } from './shadows'
import { beam, C, cloth, COL, hands, label, lampOf, name, pair, place, rib, slab, SWAP, token, up, Y, type Things } from './theater'
import { cells, cue, row } from './times'

// ── The swap ────────────────────────────────────────────────────────────────
export const HALF = 478, A = SWAP.A, B = SWAP.B, LAMP = 214
export const SECOND_AT = cue('swap 1 A camel', -0.1), CAMEL = cue('swap 1 camel has a', 0), CTRUNK = cue('swap 1 a trunk', 0.1), OPENS = cue('swap 2 gets', -0.1), OTHER = cue('swap 2 another', -0.2), TREE1 = cue('swap 2 writes', -0.1)
export const OUT = cue('swap 3 we put', -0.45), IN = cue('swap 3 in camel\'s', 0.0), DOWN = IN + 1.5, ASK = cue('swap 3 What', 0), TREE2 = cue('swap 4', 0.2), WAY2 = cue('swap 5 The other', -0.1), IN2 = cue('swap 5 we put', -0.35), DOWN2 = IN2 + 1.55, NOSE = cue('swap 5 writes', 0.1)
const ease = (t: number, at: number, s: number) => { const u = clamp((t - at) / s); return u * u * u * (u * (u * 6 - 15) + 10) }
/** Where each lamp is. One goes out of its bed to the viewer, the other one goes into it. Later the first one goes into the bed of camel. */
export function lampPath(t: number, id: 'elephant' | 'camel'): { x: number; y: number } {
    if (id === 'elephant') {
        if (t < WAY2 + 0.5) { const u = ease(t, OUT, 2.3), fall = Math.max(0, u - 0.5); return { x: A.noun + 210 * u, y: LAMP + 2300 * fall * fall + 14 * Math.sin(Math.PI * Math.min(1, u * 1.6)) } }
        const u = ease(t, IN2, DOWN2 - IN2); return { x: lerp(-420, B.noun, u), y: lerp(660, LAMP, u) - 190 * Math.sin(Math.PI * u) }
    }
    const u = ease(t, IN - 0.65, DOWN - IN + 0.65)
    return { x: lerp(B.noun, A.noun, u), y: LAMP - 250 * Math.sin(Math.PI * u) }
}
/** How bright the lamp behind a slide is: as bright as the attention weight. The lamps stay, and the slides are carried. */
export const slideLight = (id: 'elephant' | 'camel', t: number): number => bright(id === 'elephant' ? 99 : 97 * smoothstep(clamp((t - OPENS - 0.2) / 0.7)))
const lampThings = (id: 'elephant' | 'camel', t: number, show: number, glow: number): Things => { const { x, y } = lampPath(t, id), e = id === 'elephant', named = Math.min(show, smoothstep(clamp((t - cue('swap 3', -0.1)) / 0.4)) * (1 - smoothstep(clamp((t - NOSE) / 0.4))) * clamp((390 - y) / 50) * (e && y < 170 ? 0 : 1)); AIR.set(`tag.${id}`, -2.86); return show < 0.01 ? [] : [...(named < 0.01 ? [] : [{ kind: 'plate', id: `tag.${id}`, text: id, size: 46, w: e ? 246 : 200, h: 58, x, y: y - 78, come: 'cut', show: named, layer: 6 } as TableThing]), { kind: 'card', id: `lamp.${id}`, x, y, w: 344, h: 104, round: 16, color: '#b98d3c', show, come: 'cut', layer: 4 }, rib(e ? 'ribE' : 'ribC', e ? ROW.value(1) : ROW.camel, x, y, 1, { w: 306, h: 66, depth: -2.86, roll: false, show, lit: 0.15, glow, layer: 5 })] }
/** A hand that holds a lamp at its outer end. `u` is how far it is in, from the side of the viewer. */
const holds = (id: string, at: { x: number; y: number }, u: number, flip: boolean): Things => (u < 0.01 ? [] : hands(id, at.x + (flip ? 1 : -1) * (172 + 520 * (1 - u)), at.y + 18 + 420 * (1 - u), 1, { k: 1.05, flip }))
/** How much light each of the two theaters has. */
export const halves = (t: number): [number, number] => { const on = (at: number, s = 0.6) => smoothstep(clamp((t - at) / s)); return [1 - 0.93 * on(cue('swap 2', -0.2), 0.6) + 0.93 * on(cue('swap 2 Its value', -0.2), 0.5) - 0.93 * on(cue('swap 2 The translator', -0.2), 0.6) + 0.93 * on(cue('swap 3', 0), 0.6) - 0.93 * on(WAY2, 0.7) + 0.93 * on(cue('swap 6', -0.35), 0.7), 0.07 + 0.93 * on(SECOND_AT, 0.7) - 0.80 * on(cue('swap 3', 0.1), 0.7) - 0.13 * on(DOWN + 0.3, 0.6) + 0.93 * on(WAY2 + 0.1, 0.7)] }
const swap: TablePicture = {
    at: cue('swap 0', -0.45), by: 'out', from: [0, 60], to: [0, 0], seconds: 0.9,
    things: (t, kit) => {
        const { go } = kit, drop = (at: number) => clamp((t - at + 0.34) / 0.34), treeL = go(TREE2, 0.7), treeR = go(TREE1, 0.7), noseR = go(NOSE, 0.8), open = go(OUT + 0.6, 0.8) * (1 - go(TREE2 - 0.05, 0.3)), blank = go(ASK - 0.2, 0.5) * (1 - go(TREE2 - 0.05, 0.3)), guess = (k: number) => { const u = (t - ASK - 0.75 - 1.05 * k) / 1.0; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 }
        // What is on the two cloths. Without its value the elephant has no trunk. While we ask, a trunk and a tree come and go: the viewer guesses.
        paint('clothA', (p) => [put(elephant(inkAt(p.a * (1 - 0.30 * blank)), { trunk: t < OUT + 0.4 ? 1 : 0.98 * Math.max(1 - go(OUT + 0.5, 0.8), guess(0), guess(2)), open: open * (1 - Math.max(guess(0), guess(1), guess(2))), tree: Math.max(treeL, 0.9 * guess(1)), treeInk: treeL > 0.01 ? 1 : 0.75 }), p.x - 60, p.y + 40, 0.63)])
        paint('clothB', (p) => (t < SECOND_AT ? [] : [put(camel(inkAt(p.a * go(SECOND_AT + 0.1, 0.6)), { tree: treeR * (1 - go(NOSE - 0.25, 0.4)), trunk: noseR }), p.x - 60, p.y + 40, 0.61)]))
        const gone = go(OUT + 0.1, 0.35), inA = go(DOWN + 0.35, 1.5), inB = go(DOWN2, 0.9), camelOut = go(IN - 0.6, 0.3), opened = go(OPENS + 0.3, 0.7)
        const flowA = t < OUT + 0.6 ? 1 - gone : inA, flowB = t < IN ? go(OTHER, 0.6) * (1 - camelOut) : inB
        const half = (id: 'A' | 'B', noun: string, at: { noun: number; trunk: number }, s: number, weight: number, flow: number, warm: boolean, fall: (k: number) => number): Things => [
            { kind: 'card', id: `cloth${id}`, x: s * HALF, y: -250, w: 908, h: 372, round: 6, color: C.linen, come: 'cut' }, { kind: 'model', id: `slab${id}`, x: s * HALF, y: 224, w: 924, h: 392, high: 0.12, come: 'cut' },
            ...([[noun, at.noun, 0], ['trunk', at.trunk, 1]] as const).flatMap(([text, x, k]): Things => (fall(k) <= 0 ? [] : [{ kind: 'block', id: `${k === 0 ? 'n' : 't'}${id}`, text, size: 72, h: 124, x, y: 84 - 700 * (1 - fall(k) ** 2), come: 'cut', lit: 0.8 * (k === 1 ? Math.max(up(kit, cue('swap 6 trunk'), 1e6), id === 'A' ? up(kit, DOWN + 1.75, WAY2, 0.4) : 0) : id === 'A' ? up(kit, cue('swap 3 elephant still'), ASK, 0.3) : 0) }])),
            // The connection: from the list to trunk, as wide as the share.
            { kind: 'socket', id: `bed${id}`, x: at.noun, y: LAMP, w: 364, h: 122, come: 'cut' }, { kind: 'socket', id: `ch${id}`, x: (at.noun + 182 + at.trunk + 35) / 2, y: LAMP, w: at.trunk + 35 - at.noun - 182, h: 62 * weight + 8, come: 'cut', lit: 0.9 * up(kit, cue('swap 6 how much', -0.1), 1e6) }, { kind: 'socket', id: `cv${id}`, x: at.trunk, y: 166, w: 62 * weight + 8, h: 46, come: 'cut', lit: 0.9 * up(kit, cue('swap 6 how much', -0.1), 1e6) },
            ...(flow > 0.01 ? [beam(`beam${id}`, [at.noun + 176, LAMP], [flow > 0.985 ? at.trunk : lerp(at.noun + 190, at.trunk - 1, flow), LAMP], weight, { width: 58, ink: warm ? '#ffb347' : '#8f9bb0', layer: 1, come: 'cut', show: Math.min(1, 4 * flow) })] : []),
        ]
        // A caption has its own place: the dark board under the lamp of its theater, or the cloth when it is empty there. The share stands on its block.
        const board = (id: string, s: number, o: Record<string, unknown> = {}): TableThing => label(id, s * HALF, 338, o), onCloth = (id: string, s: number, o: Record<string, unknown> = {}): TableThing => label(id, s * HALF, o.text === undefined ? -134 : -145, o)
        const weight = (id: string, x: number): TableThing => { const r = row(id); return { kind: 'plate', id: `w.${id}`, text: r.text, size: r.px, w: 220, h: 80, x, y: -33, on: r.on, off: r.off, come: 'fade' } }
        return [
            ...half('A', 'elephant', A, -1, 0.991, flowA, true, () => 1), ...half('B', 'camel', B, 1, 0.97 * opened, flowB, true, (k) => drop(k === 0 ? CAMEL : CTRUNK)),
            ...(t > cue('swap 0 the key') - 0.1 && t < cue('swap 1') ? [pair('keyA', KEYS[1]!, A.noun, 330, { on: cue('swap 0 the key', -0.1), off: cue('swap 1', -0.2), come: 'fade' })] : []),
            ...lampThings('elephant', t, t > DOWN + 0.4 && t < IN2 - 0.3 ? 0 : 1, 0.55 * (t < OUT ? 1 + 0.5 * up(kit, cue('swap 0 the value'), cue('swap 1')) : 0.8 + 0.4 * inB)),
            ...lampThings('camel', t, go(cue('swap 2'), 0.5), 0.10 + (t < IN ? 0.50 * opened : 0.55 + 0.25 * Math.exp(-Math.max(0, t - DOWN) * 1.5))),
            onCloth('swap.why', -1, { text: row('swap.why').text.replace('? what', '?\nwhat') }), onCloth('swap.none', 1, { show: 1 - go(cue('swap 1 anyway', -0.1), 0.3) }), weight('swap.97', B.noun), weight('swap.99', A.noun), onCloth('swap.camel', 1), onCloth('swap.tronc', 1), board('swap.often', 1),
            onCloth('swap.put', -1, { text: row('swap.put').text.replace(' in ', '\nin ') }), board('swap.guess', -1), onCloth('swap.e2', -1), onCloth('swap.put2', 1, { text: row('swap.put2').text.replace(' in ', '\nin ') }), onCloth('swap.c2', 1), board('swap.how', -1), board('swap.what', 1),
            ...holds('!handE', lampPath(t, 'elephant'), t < WAY2 ? up(kit, OUT - 0.75, DOWN - 0.1, 0.6) : up(kit, IN2 - 0.6, DOWN2 + 0.35, 0.5), false), ...holds('!handC', lampPath(t, 'camel'), up(kit, IN - 1.2, DOWN + 0.35, 0.5), true),
        ]
    },
}
/** The question mark on the empty cloth. */
export const ASKED = [ASK, TREE2] as const

// ── The cut, again ──────────────────────────────────────────────────────────
export const SLAM2 = cue('cut 0 cut', 0.05), DEAL = cue('cut 1 share', -0.05), POUR = cue('cut 1 So', 0.1), RISES = cue('cut 2 With', 0.1), USUAL = cue('cut 2 its usual', 0.2)
const cutA: TablePicture = {
    at: cue('cut 0', -0.12), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, grips = SLAM2 - 0.75, d = t - SLAM2, trunk = 1 - go(SLAM2 + 1.5, 1.0)
        return [
            ...small({ kit, open: t < SLAM2 ? 1 - 0.12 * go(grips + 0.4, 0.12) : 0, light: d < 0 ? [[0, 1, 1]] : [[0, CUT_AT - 0.012, 1 - 0.35 * smoothstep(clamp((d - 1.4) / 1.4))], ...(d < 0.36 ? [[CUT_AT + 0.4 * clamp(d / 0.2) + (1 - CUT_AT) * clamp(d / 0.3) ** 2, 1, 1 - clamp((d - 0.12) / 0.24)] as const] : [])].filter(([p, q, a]) => q! - p! > 0.002 && a! > 0.01) as never, hand: go(grips, 0.45) * (1 - go(SLAM2 + 0.6, 0.4)), gate: go(grips - 0.1, 0.45), lit: up(kit, cue('cut 0 this connection', -0.1), cue('cut 0 end', -0.9), 0.3), shadow: (a) => [put(elephant(inkAt(a * (0.45 + 0.55 * go(SLAM2 + 0.2, 0.1) * trunk + 0.55 * (1 - go(SLAM2 + 0.2, 0.1)))), { trunk, open: go(SLAM2 + 1.6, 0.8) }), 30, -36, 1.12)] })
                .map((one) => (one.kind === 'block' && (one.id === 'h1' || one.id === 'h4') ? { ...one, lit: 0.9 * (one.id === 'h1' ? 1 : 1 - go(SLAM2, 0.2)) } : one)),
            label('cut.trompe', 0, 14), label('cut.out', 110, 358, { align: 'left', show: go(SLAM2 + 0.55, 0.3) * (1 - go(cue('cut 0 end', -0.75), 0.3)) }),
        ]
    },
}
/** How bright each lamp is when the connection is cut: elephant has nothing more, and the other six have it all. */
export const cutLight = (i: number, t: number): number => { const go = (at: number, s: number) => smoothstep(clamp((t - at) / s)); return i === 1 ? bright(99) * (1 - go(DEAL + 0.1, 0.9)) : lerp(bright(WEIGHTS[i]!), bright(CUT[i]!) + 0.05, go(DEAL + 0.75 + 0.1 * Math.abs(i - 1), 0.6)) }
const cutB: TablePicture = {
    at: cue('cut 1', -0.1), by: 'cut',
    things: (t, kit) => {
        const { go } = kit, out: Things = [cloth(), slab()], flip = (i: number) => go(DEAL + 0.5 + 0.1 * Math.abs(i - 1), 0.45), poured = (i: number) => go(POUR + i * 0.1, 0.7), filled = go(POUR + 0.75, 1.1), tree = clamp((t - USUAL) / 1.2), a = go(RISES, 0.8)
        paint('board2', (p) => { const g = elephant(inkAt(p.a * (0.5 + 0.5 * a)), { tree: go(USUAL, 0.9), open: 1 - go(USUAL - 0.15, 0.4) }); return [put(g, -420, -106, 0.82)] })
        out.push(place('board2'), ...TOKENS.map((_, i) => token(i, { lit: i === 1 ? 0 : 0.85 * up(kit, cue('cut 1 The other', 0), cue('cut 1 So'), 0.3) })))
        TOKENS.forEach((_, i) => {
            out.push(lampOf(i, cutLight(i, t)), rib(`ribv${i}`, ROW.value(i), COL[i]!.x, Y.lamp, 1, { w: 196, h: 50, depth: -2.66, show: i === 1 ? 1 - 0.75 * go(DEAL, 0.8) : 1, glow: 0.10 + 0.75 * Math.min(1.1, cutLight(i, t)) }))
            const f = flip(i), k = Math.max(0.06, Math.abs(Math.cos(Math.PI * f))), text = f > 0.5 ? (i === 1 ? '−' : `${cells('cut.weights')[i]!.replace(/ %$/, '')} %`) : `${cells('row.weights')[i]} %`
            out.push({ kind: 'plate', id: `s${i}`, text, size: 54, h: 76, w: (i === 1 || f > 0.5 ? (i === 1 && f > 0.5 ? 110 : 184) : 158) * k, x: COL[i]!.x, y: Y.num, come: 'cut', show: i === 1 && f > 0.5 ? 0.5 : 1 })
        })
        // Six lights, each as wide as its share, go into the bowl at trunk.
        paint('six', (p) => CUT.flatMap((v, i) => { const g = poured(i); if (i === 1 || g < 0.01) return []; const x = COL[i]!.x, w = Math.max(2, v / 100 * 40), y = Y.way + [-18, 0, -8, 2, 0, 6, 0][i]!; return strokes([i < 5 ? [[x, 232], [x, y], [lerp(x, BOWL.x - 250, g), y]] : [[x, 232], [x, lerp(232, BOWL.y - 40, g)]]], '#ffd27a', w, p.a * 0.85 * (1 - 0.6 * a)) }))
        out.push(place('six'), { kind: 'socket', id: 'bowl', x: BOWL.x, y: BOWL.y, w: BOWL.w + 22, h: BOWL.h + 18, come: 'cut', lit: 0.6 * up(kit, cue('cut 1 another'), RISES) })
        if (filled > 0.01) out.push(rib('ribm', ROW.cut, BOWL.x, BOWL.y, filled, { w: BOWL.w, h: 48, depth: -2.12, roll: false, lit: 0.8, glow: 0.7 * go(cue('cut 1 another', -0.1), 0.4), show: 1 - 0.7 * go(RISES + 0.3, 0.8) }))
        out.push(label('cut.hundred', 250, -338), label('cut.list', BOWL.x, Y.label + 14, { off: cue('cut 2 its', -0.2) }), label('cut.tronc', 330, -240), name('value', Y.lamp, 0, 1e6))
        void tree
        return out
    },
}
export const PICTURES4: TablePicture[] = [swap, cutA, cutB]
SPOTS.push(
    [cue('swap 0'), null], [cue('cut 0'), ['h1', 'h4', 'cut.out', 'cut.trompe', 'slab0', 'cloth0', 'groove', 'shutter1', 'shutter2', 'beam0', 'beam1']], [cue('cut 1', -0.1), null], [USUAL, ['board2', 'cut.tronc', 'bowl', 'ribm', 'b4']], [cue('cut 2 end', -0.3), null],
)
void broken; void row
