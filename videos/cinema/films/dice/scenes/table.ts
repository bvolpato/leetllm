// The stakes. Three other people ask, and a die falls on the word. Then the other side: many tables, a throw on each of them.
import { hear } from '../lib/hear'
import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { FONT, Node, ease, easeOut, hash, motes, sheet, vignette } from '../../../kit'
import more from '../data/more.json'
import { above, air, beams, promptPrints, room } from '../lib/above'
import { cast, project, under, type Die, type Lights } from '../lib/cast'
import { dieAt, facing, fieldOf, form, UPRIGHT } from '../lib/die'
import { flight, ramp, when } from '../lib/fly'
import { GOLD_LIGHT, behind, clamp, cursor, jolt, knock, lerp, letters, pane, part, pressed } from '../lib/glass'
import { field } from '../lib/letters'
import { ABOVE, BELOW } from '../lib/light'
import { sentence } from '../lib/line'
import type { V } from '../lib/math'
import type { Print } from '../lib/table'
import { ANSWER_ROW, K, toWorld } from './answer'

const DX = 8.4, DY = 6.6
export const table: SceneFunction = (s, c) => {
    const FENCED = form(0.8, 1), W = (phrase: string) => c.cue(phrase).start
    const open = c.start - 0.5, get = c.beats[1]!.start - 0.12, thrown = c.cue('the throw').end, who = c.beats[2]!.start

    // ── Three questions, from below. The word is what GPT-2 answered, and the other faces are its other words. ──
    const CAP = 116, ROW = 150, LOOKS = [
        { warm: '#b9803f', lamp: [0, 40], light: BELOW, color: '#f4e6c8' },
        { warm: '#4d7fb5', lamp: [240, -120], light: cold(BELOW), color: '#dcebff' },
        { warm: '#a8502c', lamp: [-260, 60], light: BELOW, color: '#ffe0c4' },
    ] as const
    const times = [W('money') + 0.1, W('medicine') + 0.12, W('marriage') + 0.12], from = [open, times[0]! + 0.38, times[1]! + 0.64], to = [from[1]!, from[2]!, get]
    const cuts = more.asked.map((q, i) => ({ ...q, line: sentence({ steps: [{ word: q.word, rivals: q.rivals as (string | number)[][] }], times: [times[i]!], x: 0, y: 0, cap: CAP, spots: [{ x: [-330, -250, -300][i]!, y: ROW }], first: Math.max(from[i]!, times[i]! - 2.3), hold: 0.8, look: 'throw', size: 0.72 }) }))
    times.forEach((t) => { hear('blow', t, 0.45); hear('land', t, 0.5) })
    s.add(dynamic((t) => {
        if (t >= get) return []
        const i = t < to[0]! ? 0 : t < to[1]! ? 1 : 2, q = cuts[i]!, look = LOOKS[i]!, [jx, jy] = jolt(t, times.map((at) => ({ at, power: 0.75 }))), grow = 1 + 0.035 * clamp((t - from[i]!) / (to[i]! - from[i]!))
        const e = under(0, 0, 6, 3000 * grow, [jx, jy]), now = q.line.at(t), out: Node[] = [...behind(t, { lamp: 0.7, warm: look.warm, x: look.lamp[0], y: look.lamp[1] })]
        if (now) out.push(cast('asked', t, { eye: e, lights: look.light as Lights, dice: [{ ...now.die, light: 1.1 }], blur: 0.04 }))
        const p = now ? project(e, now.die.at) : null
        out.push(...pane(p?.x ?? 0, p?.y ?? 0, now ? Math.exp(-Math.max(0, now.die.at[2] - 0.6) * 0.6) : 0))
        const w = q.line.prints[0]!
        out.push(...knock(w.x, w.y, t, w.at, 0.8))
        if (t > w.at) out.push(...pressed(w.word, w.x * grow + jx, w.y * grow + jy, CAP * grow, t - w.at))
        const typed = i === 0 ? part(t, open, open + 0.25) : 1
        out.push(letters(`Q. ${q.question}`, -860, -350, 78, look.color, FONT.ui, 'left').opacity(typed), letters('A.', -860, ROW, 78, look.color, FONT.ui, 'left').opacity(typed))
        out.push(...cursor(-722, ROW, 108, t, t < w.at ? 1 : 0), ...motes(t, 36, 0.3, '#ffe1b0', [5, -7], 3 + i), vignette(0.65), sheet('#020308', Math.max(i === 0 ? 1 - part(t, open, open + 0.25) : 0.5 * (1 - part(t, from[i]!, from[i]! + 0.1)), part(t, get - 0.1, get))))
        return out
    }))

    // ── The other side: many windows. The dice come after the word. ──
    const rest = flight('no', { ...toWorld(330, ANSWER_ROW), tilt: -0.025 }), size2 = UPRIGHT(0).size * K, size1 = UPRIGHT(1).size * K
    const asked = ['Q. Should I sell the house?', 'Q. Is this lump serious?', 'Q. Should I marry him?', 'Q. Can I trust her?', 'Q. Is it too late?'].map((q) => field(q, { cap: 48 }))
    const CELLS: { i: number; j: number; on: number; fly: ReturnType<typeof flight>; at: number; say: 0 | 1; ask: number }[] = []
    for (let j = 0; j <= 4; j++) for (let i = -3; i <= 2; i++) {
        if (i === 0 && j === 0) continue
        const n = (i + 5) * 13 + j * 7, far = Math.hypot(i, j), say = hash(n + 4) < 0.55 ? 0 : 1
        CELLS.push({ i, j, on: get + 0.5 + 0.42 * far + 0.25 * hash(n), fly: flight(say ? 'yes' : 'no', { x: i * DX + (hash(n + 1) - 0.5) * 0.8, y: j * DY + (hash(n + 2) - 0.5) * 0.5, tilt: (hash(n + 3) - 0.5) * 0.4 }), at: thrown - 0.3 + 0.11 * far + 0.75 * hash(n + 9), say: say as 0 | 1, ask: Math.floor(hash(n + 6) * 5) })
    }
    const timeOf = (cell: (typeof CELLS)[number]) => ramp([[cell.at, 0.34], [cell.at + 0.5, cell.fly.hits[0]!.t], [cell.at + 1.5, cell.fly.rest], [cell.at + 2.5, cell.fly.rest + 0.3]])
    const clocks = CELLS.map(timeOf)
    const own = (a: number): Print[] => [...promptPrints(0.8 * a, -ANSWER_ROW / K), { field: fieldOf(1), x: 420 / K, y: -ANSWER_ROW / K, size: size1 * 0.72 / K, light: 0.9 * a, color: GOLD_LIGHT }, { field: fieldOf(0), x: -330 / K, y: -ANSWER_ROW / K, size: size2 / K, light: a, color: GOLD_LIGHT }]
    const cut = who - 0.2
    const blows = CELLS.filter((cell) => Math.abs(cell.i) + cell.j < 3).flatMap((cell, k) => cell.fly.hits.slice(0, 2).map((h) => ({ at: when(clocks[CELLS.indexOf(cell)]!, h.t, cell.at, cell.at + 2), power: h.v / 80 / (1 + k * 0.1) })))
    for (const cell of CELLS) { const d = Math.hypot(cell.i, cell.j); hear('lamp', cell.on, 1 / (0.6 + 0.6 * d), cell.i); cell.fly.hits.slice(0, 2).forEach((h) => hear('far', when(clocks[CELLS.indexOf(cell)]!, h.t, cell.at, cell.at + 2), Math.min(1, h.v / 24) / (0.6 + 0.4 * d), cell.i)) }
    hear('dark', cut, 1)
    s.add(dynamic((t) => {
        if (t < get) return []
        const dice: Die[] = [], mine = dieAt(FENCED, { at: rest.at(rest.rest + 0.2), q: rest.q(rest.rest + 0.2), light: 1 })
        if (t < cut) {
            dice.push(mine)
            CELLS.forEach((cell, k) => {
                if (t < cell.at - 0.05) return
                const u = clocks[k]!(t)
                dice.push(dieAt(FENCED, { at: cell.fly.at(u), q: cell.fly.q(u), light: 1 }))
            })
            const u = ease(clamp((t - get + 0.5) / (cut - get - 0.5)))
            const eye: V = [lerp(2.9, 5.2, u), lerp(-5.4, -13.5, u), lerp(2.2, 7.4, u)], target: V = [lerp(0, -1.6, u), lerp(0.1, 4.2, u), lerp(0.62, 0, u)]
            const shot = above('table', t, {
                eye, target, lens: lerp(2050, 1750, u), dice, cone: [0.9, 0.993], far: 34, lights: { ...ABOVE, lamp: { ...ABOVE.lamp!, at: [0, 0, 7.5] } },
                grid: {
                    dx: DX, dy: DY,
                    lamp: (i, j) => { if (i === 0 && j === 0) return 1; const cell = CELLS.find((q) => q.i === i && q.j === j); return cell ? part(t, cell.on - 0.05, cell.on + 0.12) * (0.9 + 0.1 * Math.exp(-(t - cell.on) * 3)) : 0 },
                    prints: (i, j) => {
                        if (i === 0 && j === 0) return own(1)
                        const cell = CELLS.find((q) => q.i === i && q.j === j)
                        if (!cell) return []
                        const a = part(t, cell.on, cell.on + 0.3)
                        return [{ field: asked[cell.ask]!, x: 0.9, y: 0.9, size: 0.15, light: 0.9 * a, color: [0.7, 0.86, 1] }]
                    },
                },
            })
            const [jx, jy] = jolt(t, blows)
            return [new Node().add(room(), shot.node, ...air(shot.eye, t, 0.8 * (1 - u))).at(jx, jy), vignette(0.7), sheet('#020308', 1 - part(t, get, get + 0.12))]
        }
        // One die again, in the dark, in the air. Its words go over the table.
        const u = (t - cut) / (c.end - cut + 0.4), spin = lerp(-0.62, 0.3, u) + 0.1 * Math.sin(t * 0.8), g = -1.72 + 0.12 * u, far = lerp(6.9, 5.6, easeOut(u, 1.5)), eye: V = [Math.cos(g) * far, Math.sin(g) * far, lerp(2.5, 2.1, u)]
        const q = facing([Math.cos(g + spin), Math.sin(g + spin), 0.1 * Math.sin(t * 0.6)]), z = 1.95 + 0.08 * Math.sin(t * 1.1)
        const die = dieAt(FENCED, { at: [0, 0, z], q, light: lerp(0.9, 1.15, u) })
        const shot = above('who', t, { eye, target: [0, 0, 1.45], lens: 2050, dice: [die], prints: own(0.45), lamp: 0.035, words: 3.4 })
        return [room(), shot.node, ...beams(shot.eye, die, t, 0.8), ...air(shot.eye, t, 0.12), vignette(0.8), sheet('#020308', 1 - part(t, cut, cut + 0.12))]
    }))
}
/** The same room in the light of a hospital. */
function cold(l: Lights): Lights {
    const k = (v: V): V => [v[0] * 0.55, v[1] * 0.85, v[2] * 1.5]
    return { lamp: { ...l.lamp!, color: k(l.lamp!.color) }, windows: l.windows!.map((w) => ({ ...w, color: k(w.color) })), air: l.air }
}
