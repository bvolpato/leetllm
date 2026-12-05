// The riddle, its name, and the road map.
import { circle, clamp, lerp, Node, rect } from 'vizmatic/stage'
import { ROW } from './rows'
import type { TableKit, TablePicture, TableThing } from 'vizmatic/tabletop'
import { boxes, inkAt, paint, put, SPOTS, stroke, strokes } from './paint'
import { broken, car, elephant, tree } from './shadows'
import { beam, C, FLAT, hands, label, place, rib, up, type Things } from './theater'
import { AGAIN, ARRIVES, cue, LAND, NAMED, RISE, row, RUNS, SLAM, WELL } from './times'

/** A block of text in the first picture. The sentence is as a person reads it. */
const WORDS = (() => { const all = [['An', 150], ['elephant', 440], ['has', 226], ['a', 128], ['trunk', 296], ['.', 66]] as const, long = all.reduce((s, [, w]) => s + w, 0) + 14 * 5; let x = -long / 2; return all.map(([text, w]) => { const at = { text, w, x: x + w / 2 }; x += w + 14; return at }) })()
const BX = (i: number) => WORDS[i]!.x, EX = BX(1), TX = BX(4), GROUND = -36
/** The small theater at night: the cloth, the stage, the blocks, one bulb, the door with the snow. Used first and last. */
export interface Small { words?: (i: number) => number; open?: number; lid?: number; hand?: number; /** How much of the shutter is there: it comes with the hand. */ gate?: number; /** How much the connection lights, as a whole. */ lit?: number; light?: readonly (readonly [number, number, number])[]; kit: TableKit; shadow: (a: number) => Node[] }
export const SHUT = EX + 262
export function small({ words = () => 1, open = 0, lid = 1, hand = 0, gate = 0, lit = 0, light = [[0, 1, open]], kit, shadow }: Small): Things {
    const { t } = kit
    paint('cloth0', ({ a }) => shadow(a))
    paint('!bulb', ({ a }) => [stroke([[820, 224], [820, 60]], '#8a7a58', 7, a), stroke([[786, 226], [854, 226]], '#8a7a58', 9, a), ...[4, 3, 2, 1].map((k) => circle(24 + k * 26, { fill: '#ffd88a', stroke: null }).at(820, 34).opacity(a * 0.07)), circle(22, { fill: '#fff3cf', stroke: null }).at(820, 34).opacity(a)])
    paint('!door', ({ a }) => [rect(84, 640, { fill: '#5c7596', stroke: null, radius: 4 }).at(-908, -94).opacity(a), ...Array.from({ length: 26 }, (_, i) => circle(2.5 + (i % 3), { fill: '#ffffff', stroke: null }).at(-944 + (i * 37) % 72, -400 + ((i * 97 + t * (40 + i % 5 * 9)) % 620)).opacity(a * 0.85))])
    return [
        place('!door'), { kind: 'card', id: 'cloth0', x: 0, y: -173, w: 1716, h: 530, round: 6, color: C.linen, come: 'cut' },
        { kind: 'model', id: 'slab0', x: 0, y: 318, w: 1880, h: 188, high: 0.12, come: 'cut', slots: WORDS.map(({ x, w }) => ({ x, y: -72, w: w + 16, h: 34 })) },
        ...WORDS.map(({ text, w, x }, i): TableThing => ({ kind: 'block', id: `h${i}`, text, size: 84, w, h: 148, x, y: 176, show: words(i), come: 'cut' })),
        ...(lid > 0.01 ? [{ kind: 'socket', id: 'groove', x: (EX + TX) / 2, y: 290, w: (TX - EX + 46) * lid, h: 46, lit, come: 'cut' } as TableThing] : []), ...(lid > 0.98 ? [EX, TX].map((x, i): TableThing => ({ kind: 'socket', id: `groove${i}`, x, y: 256, w: 46, h: 62, lit, come: 'cut' })) : []),
        ...light.filter(([, , a]) => a > 0.01).map(([p, q, a], i) => beam(`beam${i}`, [lerp(EX, TX, p), 290], [lerp(EX, TX, q), 290], a, { width: 40, come: 'cut' })),
        ...(gate > 0.01 ? [-1, 1].map((d): TableThing => ({ kind: 'card', id: d < 0 ? 'shutter1' : 'shutter2', x: SHUT, y: 290 + 190 * (1 - gate) + d * (17 + 26 * open), w: 46, h: 34, round: 5, color: '#b98d3c', come: 'cut', layer: 1, show: gate })) : []),
        ...(hand > 0.01 ? hands('!hand0', SHUT, 338 - 48 * open + 150 * (1 - hand), hand, { k: 0.95, far: 620 }) : []), place('!bulb'),
    ]
}
/** How far the light of the connection is: its tail and its head, from 0 at elephant to 1 at trunk. A shutter cuts it: what is behind it stays, and the rest runs out. */
export const CUT_AT = (SHUT - EX) / (TX - EX)
export const BLOCKS_AT = WORDS.map(({ x, w }) => [x / 100, w / 200] as const)
const ease = (v: number) => v * v * (3 - 2 * v), part = (t: number, at: number, s: number) => clamp((t - at) / s)
export const channel = (t: number): readonly (readonly [number, number, number])[] => {
    if (t < WELL) return []
    if (t < SLAM) return [[0, t < RUNS ? 0.05 * ease(part(t, WELL, 0.7)) : lerp(0.05, 1, 0.3 * part(t, RUNS, ARRIVES - RUNS) + 0.7 * ease(part(t, RUNS, ARRIVES - RUNS))), 1]]
    if (t < AGAIN) return [[0, CUT_AT - 0.012, 1 - 0.25 * ease(part(t, SLAM + 1.5, 2))], [CUT_AT + 0.4 * part(t, SLAM, 0.2) + (1 - CUT_AT) * part(t, SLAM, 0.3) ** 2, 1, 1 - part(t, SLAM + 0.12, 0.25)] as const].filter(([p, q, a]) => q! - p! > 0.002 && a! > 0.01) as never
    return [[0, lerp(CUT_AT, 1, ease(part(t, AGAIN + 0.1, 1.2))), 1]]
}
/** Where the three shadows of the riddle stand, when they come, and when one of them stays. */
/** When the trunk of the living elephant is up, and throws snow. */
export const TRUNKUP = 2.0
export const RIDDLE = { x: [-505, 10, 520], on: [cue('hook 1 the nose', 0.05), cue('hook 1 part of', 0.05), cue('hook 1 of a car', -0.1)], lift: cue('hook 1 trunk', -0.15), pick: cue('hook 2 picks', 0.05) } as const
const hook: TablePicture = {
    things: (t, kit) => {
        const { go } = kit, grips = cue('hook 4 Now', -0.3), crack = cue('hook 4 writes', 0.0), lid = go(cue('hook 3 takes', -0.1), 0.8), title = go(NAMED - 0.8, 0.8)
        const open = t < SLAM ? 1 - 0.12 * go(grips + 0.45, 0.12) : go(AGAIN - 0.1, 0.3), fall = (i: number) => clamp((t - LAND[i]! + 0.34) / 0.34), bounce = (i: number) => { const d = t - LAND[i]!; return d > 0 && d < 0.16 ? 13 * Math.sin(Math.PI * d / 0.16) : 0 }
        // The block of the riddle comes up, and it is alone in the light.
        const raised = up(kit, RIDDLE.lift, RIDDLE.pick + 0.8, 0.5), pick = go(RIDDLE.pick, 1.2), three = [go(RIDDLE.on[0]!, 0.6), go(RIDDLE.on[1]!, 0.6) * (1 - go(RIDDLE.pick, 0.8)), go(RIDDLE.on[2]!, 0.6) * (1 - go(RIDDLE.pick, 0.8))]
        return [
            ...small({
                kit, open, lid, light: channel(t), hand: go(grips, 0.45) * (1 - go(SLAM + 0.5, 0.4)), gate: go(grips - 0.1, 0.5) * (1 - go(AGAIN + 0.5, 0.5)), lit: up(kit, cue('hook 4 one', 0), cue('hook 4 between', 1.0), 0.25),
                words: (i) => (fall(i) > 0 ? 1 : 0),
                shadow: (a) => {
                    const u = clamp((t - crack) / 1.6), there = a * (1 - go(AGAIN + 0.2, 0.9)), out: Node[] = []
                    // From the first frame the elephant lives on the cloth: it breathes, moves its ear, takes a step, and lifts its trunk. The sentence lands before it.
                    const lives = a * (1 - go(RIDDLE.lift - 0.3, 0.6))
                    if (lives > 0.01) { const step = Math.sin(Math.PI * clamp((t - 3.0) / 1.1)) - 0.8 * Math.sin(Math.PI * clamp((t - 6.9) / 1.0)), n = elephant(inkAt(lives), { trunk: 1, touch: clamp(0.92 * (1 - go(TRUNKUP - 0.6, 0.5)) + 0.74 * up(kit, 3.7, 7.6, 0.4) + 0.04 * (1 + Math.sin(t * 1.9))), at: [150, 230], ear: 0.20 * Math.max(0, Math.sin(t * 2.3)) ** 3 + 0.14 * Math.max(0, Math.sin(t * 2.3 + 2.4)) ** 5, step }); n.set('rotation', 0.008 * Math.sin(t * 1.6)); out.push(put(n, 30 + 22 * go(3.0, 1.1) - 18 * go(6.9, 1.0), GROUND, 1.12, 1, 1.12 * (1 + 0.009 * Math.sin(t * 2.2)))) }
                    if (three[0]! * there > 0.01) out.push(put(elephant(inkAt(there * three[0]!), u > 0 ? broken(u) : { trunk: 1 }), lerp(RIDDLE.x[0]! + 10, 30, pick), lerp(-56, GROUND, pick), lerp(0.78, 1.12, pick), 1, lerp(0.78, 1.12, pick)))
                    if (three[1]! > 0.01) out.push(put(tree(inkAt(a * three[1]!)), 0, -56, 0.86))
                    if (three[2]! > 0.01) out.push(put(car(inkAt(a * three[2]!)), 570, -56, 0.92))
                    return out
                },
            }).map((one) => {
                const i = one.kind === 'block' ? Number(one.id!.slice(1)) : -1
                if (one.kind !== 'block' || i < 0) return one
                const lit = 0.9 * (i === 4 ? Math.max(raised, up(kit, cue('hook 3 Trunk', -0.3), cue('hook 4 reach', 0.1), 0.3), up(kit, cue('hook 4 trunk', -0.3), cue('hook 4 The translator', -0.1), 0.3), up(kit, cue('hook 4 tree', -0.3), cue('hook 5', 0.1), 0.3), go(AGAIN + 1.1, 0.3)) : i === 1 ? Math.max(up(kit, cue('hook 3 elephant', -0.3), cue('hook 4 The translator', -0.1), 0.3), go(AGAIN, 0.3)) : 0.7 * go(cue('hook 5 other words', -0.1), 0.4))
                return { ...one, lit, y: one.y! - 760 * (1 - fall(i) ** 2) - bounce(i) - (i === 4 ? 34 * raised : 0) }
            }),
            // In a near shot a label is whole, or it is not there.
            label('hook.who', -880, 352, { align: 'left', show: 1 - go(LAND[0]! - 0.1, 0.3) }),
            ...(['hook.nose', 'hook.tree', 'hook.car'] as const).map((id, i) => label(id, RIDDLE.x[i]!, -12)),
            ...row('hook.three').text.split('|').map((text, i) => label('hook.three', RIDDLE.x[i]!, -12, { id: i === 0 ? 'hook.three' : `hook.three.${i}`, text: text.trim() })),
            label('hook.trompe', 0, 14, { show: 1 - go(grips - 0.35, 0.3) }), label('hook.tronc', 0, 14),
            label('hook.light', 78, 358, { show: 1 - go(grips - 0.35, 0.3) }), label('hook.cut', 110, 358, { align: 'left', show: go(SLAM + 0.55, 0.3) }),
            label('hook.name', 0, -292, { come: 'fade' }), label('hook.def', 0, -132),
        ]
    },
}
/** The name stays, and the light runs. */
const rise: TablePicture = { at: RISE + 0.75, by: 'cut', things: hook.things! }
/** The road map: three arches, one for each step. Their names go up and stay. */
export const ARCHES = { x: [-620, 0, 620], lit: [cue('hook 6 How does', -0.1), cue('hook 6 How much', -0.1), cue('hook 6 What does', -0.1)], named: [cue('hook 6 compare', -0.05), cue('hook 6 share', -0.05), cue('hook 6 mix', -0.05)] } as const
const map: TablePicture = {
    at: cue('hook 6', -0.1), by: 'cut',
    things: (t, kit) => {
        ARCHES.x.forEach((x, i) => paint(`arch${i}`, (p) => { const on = kit.go(ARCHES.lit[i]!, 0.5); return [...strokes([[[x - 190, 440], [x - 190, -40], [x - 150, -160], [x, -230], [x + 150, -160], [x + 190, -40], [x + 190, 440]]], '#8a6a3c', 40, p.a), ...boxes([[x, 170, 320, 540]], '#ffd88a', p.a * on * 0.6)] }))
        // In each door its question plays, small, as the voice asks it: a light that looks for a word, seven lamps, a list.
        const lit = ARCHES.lit, mini = (i: number) => kit.go(lit[i]! + 0.25, 0.5), X3 = [-540, 0, 540], seven = [0, 1, 2, 3, 4, 5, 6], col = (d: number, i: number) => X3[d]! + (i - 3) * 39
        const way = kit.keys(4, [lit[0]! + 0.5, 6, 0.55], [lit[0]! + 1.05, 0, 0.75], [lit[0]! + 1.75, 1, 0.3]), hit = kit.go(lit[0]! + 1.95, 0.3)
        paint('m1', (p) => seven.flatMap((i) => { const near = Math.max(0, 1 - Math.abs(way - i) / 0.8), on = i === 1 ? Math.max(near, hit) : i === 4 ? 0.6 : near; return [...boxes([[col(0, i), 120, 33, 52]], '#8a6f45', p.a, 4), ...boxes([[col(0, i), 120, 33, 52]], '#ffe2a0', p.a * on, 4)] }).concat(strokes([[[col(0, 4), 206], [col(0, 4), 176], [col(0, 0) + way * 39, 176], [col(0, 0) + way * 39, 152]]], '#ffffff', 5, p.a)))
        paint('m2', (p) => seven.flatMap((i) => { const wave = 0.35 + 0.65 * Math.max(0, Math.sin(3.4 * (t - lit[1]!) - i * 0.9)) ** 2; return [...boxes([[col(1, i), 112, 34, 60]], '#3a2c17', p.a, 14), ...boxes([[col(1, i), 112, 26, 52]], '#ffb040', p.a * wave, 12), ...strokes([[[col(1, i), 146], [col(1, i), 172], [X3[1]!, 172], [X3[1]!, 206]]], '#8a6f45', 3, p.a)] }))
        const roll = kit.go(lit[2]! + 0.35, 0.7), falls = kit.go(lit[2]! + 1.2, 0.8)
        const inside: Things = [...([0, 1] as const).flatMap((d): Things => (mini(d) > 0.01 ? [place(`m${d + 1}`, { show: mini(d) })] : [])), ...(mini(2) > 0.01 ? [rib('mrib', ROW.value(1), X3[2]!, lerp(60, 150, falls), Math.max(0.06, roll), { w: 256, h: 78, depth: -20.25, show: mini(2), lit: 0.5, glow: 0.5 })] : []), ...(FLAT ? [] : [0, 1, 2].flatMap((d): Things => (mini(d) > 0.01 ? [{ kind: 'block', id: `mt${d}`, text: 'trunk', size: 52, w: 206, h: 88, x: X3[d]!, y: 262, come: 'cut', show: mini(d), lit: 0.5 * kit.go(lit[d]! + 1.6, 0.4) } as TableThing] : [])))]
        const text = (id: string, at: string[]) => at.reduce((s, w) => s.replace(` ${w}`, `\n${w}`), row(id).text)
        return [...ARCHES.x.map((_, i) => place(`arch${i}`)), ...inside, label('map.one', ARCHES.x[0]!, 252, { text: text('map.one', ['how', 'find']) }), label('map.two', ARCHES.x[1]!, 224, { text: text('map.two', ['how']) }), label('map.three', ARCHES.x[2]!, 224, { text: text('map.three', ['what']) })]
    },
}
const STAY = ['slab0', 'cloth0', 'hook.trompe', 'groove', 'shutter1', 'shutter2', 'beam0', 'beam1']
SPOTS.push(
    [RIDDLE.lift, ['h4', 'cloth0', 'hook.nose', 'hook.tree', 'hook.car', 'hook.three', 'hook.three.1', 'hook.three.2']], [RIDDLE.pick, null],
    [cue('hook 3'), ['h1', 'h4', 'hook.light', ...STAY]], [cue('hook 4 reach'), ['h1', 'hook.cut', 'hook.tronc', ...STAY]], [cue('hook 4 writes'), ['h4', 'hook.cut', 'hook.tronc', ...STAY]],
    [cue('hook 5'), ['h1', 'h4', 'hook.name', 'hook.def', ...STAY]], [cue('hook 5 other words', -0.1), null],
)
export const PICTURES1: TablePicture[] = [hook, rise, map]
