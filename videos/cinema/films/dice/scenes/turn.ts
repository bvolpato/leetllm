// The same throw, two ways. The die lands on the edge between Yes and No, and it falls both ways.
import { hear } from '../lib/hear'
import { circle, dynamic, polyPath, rect, linearGradient, radialGradient, text, type SceneFunction } from 'vizmatic/stage'
import { FONT, Node, ease, easeOut, faces, hash, haze, mix, motes, sheet, vignette, type Vec } from '../../../kit'
import gpt2 from '../data/gpt2.json'
import more from '../data/more.json'
import { above, air, beams, chance, promptPrints, room, type Arc } from '../lib/above'
import { cast, project, under, type Die } from '../lib/cast'
import { TWENTY, UPRIGHT, dieAt, facing, form } from '../lib/die'
import { GOLD, HOT, ICE, ICE_LIGHT, PALE, behind, clamp, cursor, drawn, framed, jolt, knock, lerp, letters, pane, part, pressed } from '../lib/glass'
import { knob } from '../lib/knob'
import { BELOW } from '../lib/light'
import { layout, sentence } from '../lib/line'
import { qaxis, qmul, turn as turned, type Q, type V } from '../lib/math'

const K = 500
/** One answer of the thousand: its first word, and how it starts. */
interface Answer { kind: 0 | 1 | 2; words: string[] }
const THOUSAND: Answer[] = (gpt2.thousand as string[][]).map((w) => ({ kind: w[0] === ' Yes' ? 0 : w[0] === ' No' ? 1 : 2, words: w }))
export const YES_COUNT = THOUSAND.filter((a) => a.kind === 0).length, NO_COUNT = THOUSAND.filter((a) => a.kind === 1).length
if (YES_COUNT !== 308 || NO_COUNT !== 386) throw new Error(`turn: ${YES_COUNT} and ${NO_COUNT} of the thousand, and the picture says 308 and 386`)

const PAIR = more.pair
PAIR.no.forEach((b, i) => { const a = PAIR.yes[i]!; if (i > 0 && a.u !== b.u) throw new Error(`turn: throw ${i} has two numbers`); for (const q of [a, b]) if (q.u < q.lo || q.u >= q.hi) throw new Error(`turn: ${q.u} does not give ${q.word}`) })
if (!(PAIR.below < PAIR.edge && PAIR.edge < PAIR.above && PAIR.above - PAIR.below < 0.0003)) throw new Error('turn: the first numbers are not beside the edge')

export const turn: SceneFunction = (s, c) => {
    const W = (phrase: string) => c.cue(phrase).start, FENCED = form(0.8, 1), Y = UPRIGHT(1), O = UPRIGHT(0)
    const open = c.start - 0.5, question = W('Same question'), model = W('Same model'), heat = W('Same heat'), fence = W('Same fence'), one = c.words(1)[0]!.start, apartAt = W('One throw apart'), every = W('Every other'), thousand = W('a thousand people'), asking = W('asking the same')
    const cut = one + 0.1, edge = one + 2.75, split = edge + 2.9, land = split + 0.62

    // ── The four things that are the same: four near pictures ──
    const cutsAt = [open, model - 0.42, heat - 0.42, fence - 0.42, cut], typed = ['Q. Should I quit my job?', 'A.'], start = open + 0.45, perKey = (question + 0.55 - start) / 27
    for (let k = 0; k < 27; k++) if (k % 2 === 0) hear('key', start + k * perKey, 0.5)
    const FINAL: { from: number; to: number }[] = []
    { let sum = 0; for (const w of gpt2.fenced.words as { p: number }[]) { FINAL.push({ from: sum, to: sum + w.p }); sum += w.p } }
    s.add(dynamic((t) => {
        if (t >= cut) return []
        const k = cutsAt.findIndex((x, i) => t >= x && t < cutsAt[i + 1]!), t0 = cutsAt[k]!, u = (t - t0) / (cutsAt[k + 1]! - t0), fade = sheet('#020308', Math.max(k === 0 ? 1 - part(t, open, open + 0.3) : 0.75 * (1 - part(t, t0, t0 + 0.12)), part(t, cut - 0.08, cut)))
        const flash = (at: number) => (t < at ? 0 : Math.exp(-(t - at) * 1.8)), on = (at: number) => part(t, at - 0.06, at + 0.16)
        if (k === 0) {
            // Your side of the glass, near: it is typed again. The die hangs behind it, out of focus.
            const grow = 1.02 + 0.05 * u, keys = Math.floor((t - start) / perKey), q = typed[0]!.slice(0, Math.max(0, keys)), a2 = typed[1]!.slice(0, Math.max(0, keys - 24)), lit = 0.75 + 0.25 * on(question) + 0.4 * flash(question)
            const e = under(0, 0, 6, 3000), die = dieAt(FENCED, { at: [-1.15, -0.3, 4.4], q: qmul(qaxis([0.3, 1, 0.2], t * 0.5), facing([0.2, 0.1, -1], [0, 1, 0])), light: 1 }), out: Node[] = [...behind(t, { lamp: 0.55, x: 240, y: -60 })]
            out.push(cast('asking', t, { eye: e, lights: BELOW, dice: [die], blur: 0.17 }))
            const row = q.length < 24 ? 0 : 1, shown = row === 0 ? q : a2, line = letters(shown || ' ', 0, 0, 84, PALE, FONT.ui, 'left')
            const body: Node[] = [letters(q || ' ', -700, -120, 84, PALE, FONT.ui, 'left').opacity(lit).glow(10 + 24 * flash(question), ICE)]
            if (a2) body.push(letters(a2, -700, 70, 84, PALE, FONT.ui, 'left').opacity(lit).glow(10 + 24 * flash(question), ICE))
            const wide = shown ? line.bounds().width : 0
            body.push(...cursor(-700 + wide + 26, row === 0 ? -120 : 70, 116, t < question + 0.6 ? 0 : t, 1))
            return [...out, ...pane(0, 0, 0.3), framed(body, grow, 0, 0), ...motes(t, 40, 0.3, '#ffe1b0', [5, -7], 3), vignette(0.65), fade]
        }
        if (k === 1) {
            // The die, so near that it is a wall with two words in it.
            const g = lerp(-1.42, -1.6, u), far = lerp(2.75, 2.5, u), eye: V = [Math.cos(g) * far, Math.sin(g) * far, 1.5], die = dieAt(FENCED, { at: [0, 0, 1.45], q: facing([Math.cos(-1.6), Math.sin(-1.6), -0.05]), light: 0.12 + 1.0 * on(model) + 0.9 * flash(model) })
            const shot = above('model', t, { eye, target: [0, 0, 1.45], lens: 2000, dice: [die], prints: [], lamp: 0.35, words: 1 })
            return [room(), shot.node, ...beams(shot.eye, die, t, 0.8 * on(model)), vignette(0.75), fade]
        }
        if (k === 2) {
            // The knob, so near that it is a tower.
            const g = lerp(-2.05, -1.8, u), eye: V = [-3.3 + Math.cos(g) * 2.0, -0.2 + Math.sin(g) * 2.0, 1.15], turnedTo = knob([-3.3, -0.2, 0], -0.15, 0.66, 0.1 + 1.0 * on(heat) + 1.8 * flash(heat))
            const shot = above('knob', t, { eye, target: [-3.3, -0.15, 0.36], lens: 1900, center: [170, 60], dice: [turnedTo], prints: [], lamp: 0.75 })
            return [room(), shot.node, ...air(shot.eye, t, 0.5), letters('0.8', -560, -150, 150, HOT).opacity(on(heat)).glow(14 + 30 * flash(heat), '#ffb14a'), vignette(0.75), fade]
        }
        // The ring, from over it: it closes.
        const grow = ease(clamp((t - fence + 0.3) / 0.75)), el = lerp(0.98, 0.86, u), g = lerp(-1.3, -1.55, u), far = 6.1, eye: V = [Math.cos(g) * Math.cos(el) * far, Math.sin(g) * Math.cos(el) * far, 1.1 + Math.sin(el) * far], drop = Math.max(0, t - (cut - 0.36))
        const die = dieAt(FENCED, { at: [0, 0, Math.max(0.5, 1.45 - 12 * drop * drop)], q: qmul(qaxis([0, 0, 1], (t - fence) * 0.4 + 5 * drop), facing([Math.cos(-1.5), Math.sin(-1.5), -0.1])), light: 1 })
        const shot = above('closing', t, { eye, target: [0, 0, 1.0], lens: 1800, center: [0, 48], dice: [die], prints: promptPrints(0.5), lamp: 0.3, words: 2 })
        const arcs: Arc[] = FINAL.map((a) => ({ ...a, light: 0.75 + 0.6 * (t > fence + 0.4 ? Math.exp(-(t - fence - 0.4) * 2.4) : 0) })), ring = chance(shot.eye, [0, 0, 1.2], 1.75, arcs, 1.2, 1 - part(t, cut - 0.4, cut - 0.15), { high: 0.1, posts: 0.22, drawn: grow })
        return [room(), shot.table, ...ring.back, shot.dice, ...ring.front, ...beams(shot.eye, die, t, 0.6), vignette(0.78), fade]
    }))
    if (FINAL.length !== TWENTY) throw new Error('turn: the fence keeps another number of words')

    hear('same', question, 1, 0); hear('same', model, 1, 1); hear('same', heat, 1, 2); hear('same', fence, 1, 3); hear('fallin', cut - 0.4, 1); hear('edge', edge, 1); hear('split', split, 1); hear('boom', land, 1)
    // ── The edge ──
    const s0 = Math.sin(57 * Math.PI / 180), c0 = Math.cos(57 * Math.PI / 180), xe = (Y.h - O.h) / (2 * s0), ze = (Y.h + O.h) / (2 * c0), balance = Math.atan2(xe, ze), side = 57 * Math.PI / 180
    /** The pose with the edge on the glass at x = 0, leaning by an angle: to the left, on Yes, or to the right, on No. */
    const lean = (a: number): { at: V; q: Q } => ({ at: [-xe * Math.cos(a) + ze * Math.sin(a), 0, xe * Math.sin(a) + ze * Math.cos(a)], q: qaxis([0, 1, 0], a) })
    /** How far it has fallen, from 0 to 1: slow, then fast, a blow, and a small bounce. */
    const fallen = (t: number) => { const u = (t - split) / (land - split); if (u <= 0) return 0; if (u < 1) return (Math.cosh(3.4 * u) - 1) / (Math.cosh(3.4) - 1); const v = t - land; return 1 - 0.075 * Math.abs(Math.sin(v * 17)) * Math.exp(-v * 9) }
    const pose = (t: number, way: 1 | -1): { at: V; q: Q } => {
        if (t < edge) {
            const u = clamp((t - cut + 0.1) / (edge - cut + 0.1)), k = Math.pow(1 - u, 2.1), p = lean(balance)
            return { at: [p.at[0] + 0.9 * k, p.at[1] - 0.5 * k, p.at[2] + 7.2 * k], q: qmul(qaxis([0.5, 0.7, 0.25], 7.4 * Math.pow(1 - u, 1.5)), p.q) }
        }
        const teeter = 0.014 * Math.sin((t - edge) * 2.1) * part(t, edge, edge + 0.4) * (1 - part(t, split - 0.1, split + 0.1))
        return lean(balance + teeter + (way > 0 ? side - balance : -side - balance) * fallen(t))
    }
    const wordAt = (way: 1 | -1): Vec => { const p = lean(way > 0 ? side : -side), w = way > 0 ? Y : O, q = turned(p.q, [0, 1, 2].map((k) => w.ex[k]! * w.x + w.ey[k]! * w.y + w.n[k]! * w.h) as V); return [-(p.at[0] + q[0]) * K, -(p.at[1] + q[1]) * K] }
    const yesAt = wordAt(1), noAt = wordAt(-1)

    // ── Two answers, written at the same time ──
    const CAP = 62, LEFT = -850, RIGHT = 90, TOP = -250, LEADING = 122, STEP = 0.32
    const begin = land + 0.95, throwAt = (i: number) => (i === 0 ? land : begin + 0.2 + (i - 1) * STEP)
    const yesTimes = PAIR.yes.map((_, i) => throwAt(i)), noTimes = PAIR.no.map((_, i) => throwAt(i))
    const yes = sentence({ steps: PAIR.yes, times: yesTimes, x: LEFT, y: TOP, cap: CAP, width: LEFT + 790, leading: LEADING, first: land, look: 'throw', size: 0.42, hold: 0.04 })
    const no = sentence({ steps: PAIR.no, times: noTimes, x: RIGHT, y: TOP, cap: CAP, width: RIGHT + 800, leading: LEADING, first: land, look: 'throw', size: 0.42, hold: 0.04, tint: ICE_LIGHT })
    const half = (way: 1 | -1, nodes: Node[], x: number): Node => { const n = new Node().add(...nodes).at(x, 0); n.clipPath = polyPath(way > 0 ? [[-1010, -600], [0, -600], [0, 600], [-1010, 600]] : [[0, -600], [1010, -600], [1010, 600], [0, 600]], true); return n }

    yesTimes.forEach((x, i) => { if (i) hear('tap', x, 0.55, i) }); noTimes.forEach((x, i) => { if (i) hear('tapcold', x, 0.55, i) })
    // ── A thousand windows ──
    const COLS = 48, ROWS = 21, CW = 1010, CH = 1262, MIDX = 23, MIDY = 10, zoomFrom = thousand - 0.55, zoomTo = thousand + 3.2
    const z = (t: number) => { const u = clamp((t - zoomFrom) / (zoomTo - zoomFrom)); return Math.exp(lerp(0, Math.log(0.0402), ease(Math.pow(u, 0.92)))) * (1 - 0.02 * clamp((t - zoomTo + 0.6) / 3.2)) }
    // A thousand windows in 1,008 places. Eight stay dark. Our two are in the place of one Yes and one No of the thousand.
    const DARK = new Set([61, 190, 337, 452, 598, 701, 866, 951]), spoken = (w: readonly { word: string }[]): string[] => w.map((q) => q.word)
    const others = [...THOUSAND]
    for (const kind of [0, 1]) others.splice(others.map((a) => a.kind).lastIndexOf(kind as 0 | 1), 1)
    const cells: { x: number; y: number; answer: Answer; d: number; n: number }[] = []
    { let k = 0; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const n = y * COLS + x; if ((y === MIDY && (x === MIDX || x === MIDX + 1)) || DARK.has(n)) continue; cells.push({ x: (x - MIDX - 0.5) * CW, y: (y - MIDY) * CH, answer: others[k++]!, d: Math.hypot(x - MIDX - 0.5, (y - MIDY) * 1.2), n }) } if (k !== others.length) throw new Error(`turn: ${k} places for ${others.length} answers`) }
    cells.push({ x: -CW / 2, y: 0, answer: { kind: 0, words: spoken(PAIR.yes) }, d: -20, n: 2001 }, { x: CW / 2, y: 0, answer: { kind: 1, words: spoken(PAIR.no) }, d: -20, n: 2002 })
    if (cells.length !== 1000 || cells.filter((q) => q.answer.kind === 0).length !== YES_COUNT || cells.filter((q) => q.answer.kind === 1).length !== NO_COUNT) throw new Error(`turn: the wall has ${cells.length} windows`)
    const lit = (t: number, cell: { d: number; n: number }) => { const at = zoomFrom + 0.5 + 0.105 * cell.d + 0.5 * hash(cell.n); return { a: part(t, at, at + 0.14), flash: t < at ? 0 : Math.exp(-(t - at) * 3.2) } }
    cells.forEach((cell) => { if (cell.n % 5 === 0) hear('window', zoomFrom + 0.5 + 0.105 * cell.d + 0.5 * hash(cell.n), 1 / (1 + 0.05 * cell.d), cell.answer.kind) }); hear('wall', zoomFrom, 1)
    const COLOR = [GOLD, ICE, '#6d6a78'], GLOW = ['#ffd58a', '#b7dbff', '#8b8796'], texts = new Map<number, Node[]>()
    const answerText = (cell: (typeof cells)[number]): Node[] => {
        let made = texts.get(cell.n)
        if (!made) {
            const words = cell.answer.words, end = words.findIndex((w) => /[\n]/.test(w)), take = words.slice(0, end > 0 ? Math.min(end, 11) : 11).filter((w) => /^[\x20-\x7e]+$/.test(w))
            made = layout(take, -400, -330, CAP, 390, LEADING).map((p) => drawn(p.word, p.x, p.y, CAP, GLOW[cell.answer.kind]!))
            texts.set(cell.n, made)
        }
        return made
    }

    /** From far away a word is a short bar of its own color. */
    const bars = cells.map((cell) => {
        const words = cell.answer.words, end = words.findIndex((w) => /[\n]/.test(w)), take = words.slice(0, end > 0 ? Math.min(end, 13) : 13), out: [number, number, number][] = []
        let x = -400, y = -400
        for (const w of take) { const wide = w.trim().length * 46; if (x + wide > 400) { x = -400; y += LEADING } if (y > 480) break; out.push([x, y, wide]); x += wide + 40 }
        return out
    })
    s.add(dynamic((t) => {
        if (t < cut) return []
        const zoom = z(t), apart = 14 * ease(clamp((t - split) / 0.5)), blows = [{ at: edge, power: 0.32 }, { at: land, power: 1 }], [jx, jy] = jolt(t, blows)
        const push = 1 + 0.12 * ease(clamp((t - edge + 0.6) / (split - edge + 0.6))) * (1 - ease(clamp((t - land - 0.2) / 0.8)))
        const glowL = part(t, edge - 0.9, edge + 0.6), tint = (i: number): V | undefined => (i === 0 ? [lerp(1, ICE_LIGHT[0], glowL), lerp(0.7, ICE_LIGHT[1], glowL), lerp(0.3, ICE_LIGHT[2], glowL)] : undefined)
        const sideOf = (way: 1 | -1): Node[] => {
            const color = way > 0 ? GOLD : ICE, p = pose(t, way), landed = part(t, land - 0.02, land + 0.1), up = Math.max(0, t - land - 0.5), mine = way > 0 ? 1 : 0
            const e = under(0, 0, 6, 3000 * push, [jx, jy]), out: Node[] = [...behind(t, { lamp: (0.75 - 0.6 * glowL) * (1 - landed) })]
            // The light of the two words on the glass, left and right of the edge.
            out.push(haze(way > 0 ? -560 : 560, 0, 760, color, 0.5 * glowL * (0.9 + 0.1 * Math.sin(t * 5)) * (1 - 0.5 * part(t, land, land + 1))), haze(way > 0 ? -260 : 260, 0, 420, color, 0.28 * glowL * (1 - part(t, land, land + 1))))
            const q = up > 0 ? { at: [p.at[0], p.at[1], p.at[2] + up * up * 24] as V, q: qmul(qaxis([0.6, 0.4 * way, 0.1], up * up * 2.5), p.q) } : p
            if (q.at[2] < 26) {
                const others = part(t, edge - 0.2, edge + 0.6)
                const die: Die = dieAt(FENCED, { at: q.at, q: q.q, light: 1, tint, glow: (i) => (i === mine ? (1 + 0.35 * others) * (1 - part(t, land, land + 0.1)) : i < 2 ? (1 + 0.35 * others) * (1 - 0.8 * landed) : 1 - 0.55 * others - 0.35 * landed) })
                out.push(cast(`edge${way}`, t, { eye: e, lights: BELOW, dice: [die], blur: 0.11 }))
            }
            const word = way > 0 ? yesAt : noAt, size = (way > 0 ? Y : O).size * K
            out.push(...pane(way > 0 ? -260 : 260, 0, 0.9 * glowL * (t < land + 0.6 ? 1 : 0.2), 1, color), ...knock(0, 0, t, edge, 0.35, HOT))
            out.push(...knock(word[0], word[1], t, land, 1, color))
            // The word goes to the start of its line.
            const go = ease(clamp((t - land - 0.45) / 0.6)), first = (way > 0 ? yes : no).prints[0]!
            if (t > land) out.push(...pressed(way > 0 ? 'Yes' : 'No', lerp(word[0], first.x, go) + jx * (1 - go), lerp(word[1], first.y, go) + jy * (1 - go), lerp(size, CAP, go), t - land, { color: way > 0 ? undefined : ICE }))
            const line = way > 0 ? yes : no, now = t > begin - 0.12 ? line.at(t) : null, last = line.prints[line.prints.length - 1]!.at
            if (now && t < last + 0.9) {
                out.push(cast(`write${way}`, t, { eye: under(0, 0, 6, 3000), lights: BELOW, dice: [{ ...now.die, light: part(t, begin - 0.12, begin) * now.die.light }], blur: 0.09 }))
                const pp = project(under(0, 0, 6, 3000), now.die.at)
                if (pp) out.push(haze(pp.x, pp.y, 260, color, 0.3 * Math.exp(-now.die.at[2])))
            }
            for (const [k, w] of line.prints.entries()) if (k > 0 && t > w.at) out.push(...knock(w.x, w.y, t, w.at, 0.3, color), ...pressed(w.word, w.x, w.y, CAP, t - w.at, { color: way > 0 ? undefined : ICE }))
            return out
        }
        const out: Node[] = []
        if (t < split) { const a = sideOf(1), bb = sideOf(-1); out.push(half(1, a, 0), half(-1, bb, 0)) } else out.push(half(1, sideOf(1), -apart), half(-1, sideOf(-1), apart))
        // The seam: a line of light, and then two screens.
        const seam = part(t, split - 0.05, split + 0.1)
        if (seam > 0.01) out.push(rect(apart * 2 + 2, 1300, { fill: '#010206', stroke: null }), rect(3, 1300, { fill: linearGradient([0, -600], [0, 600], [[0, '#ffffff00'], [0.5, '#fff4dc'], [1, '#ffffff00']]), stroke: null }).at(0, 0).opacity(0.9 * Math.exp(-Math.max(0, t - split) * 4)).glow(18, HOT))
        // Said again: the first number is another one, and all of the others go down the seam, each for two words.
        const again1 = part(t, apartAt - 0.1, apartAt + 0.15) * (1 - part(t, every - 0.3, every - 0.1))
        for (const [side, value, color, line, word] of [[-1, PAIR.above, GOLD, yes, 'Yes'], [1, PAIR.below, ICE, no, 'No']] as const) if (again1 > 0.01) {
            const w = line.prints[0]!, beat = Math.exp(-Math.max(0, t - apartAt - 0.1) * 2), x = w.x + side * apart
            out.push(text(value.toFixed(4), { size: 84, color, font: FONT.code, weight: 700, anchor: 'center' }).at(side * 480, -410).opacity(again1).glow(14 + 20 * beat, color), haze(x, w.y, 200 + 120 * beat, color, 0.6 * again1 * (0.4 + 0.6 * beat)), drawn(word, x, w.y, CAP, '#ffffff').opacity(again1 * beat).glow(30, color))
        }
        const span = c.words(2).filter((w) => w.start >= every - 0.01), run = span[span.length - 1]!.end + 0.25 - every, beats = PAIR.yes.length - 1
        if (t > every - 0.1 && t < every + run + 0.6) for (let i = 1; i <= beats; i++) {
            const at = every + (i - 1) / beats * run, b = t < at ? 0 : Math.exp(-(t - at) * 5), show = t >= at && (i === beats ? t < at + 0.5 : t < at + run / beats) ? (i === beats ? 1 - part(t, at + 0.25, at + 0.5) : 1) : 0
            if (show > 0.01) out.push(text(PAIR.yes[i]!.u.toFixed(4), { size: 84, color: '#f4f8ff', font: FONT.code, weight: 700, anchor: 'center' }).at(0, -410).opacity(show).glow(18, '#cfe0ff'))
            if (b > 0.03) for (const [line, color] of [[yes, GOLD], [no, ICE]] as const) { const w = line.prints[i]; if (w) { const x = w.x + (line === yes ? -apart : apart); out.push(haze(x, w.y, 70 + w.wide * 0.5, color, 0.8 * b), drawn(w.word, x, w.y, CAP, '#ffffff').opacity(b).glow(24, color)) } }
        }
        // The numbers. The first one is on one side of the edge, or on the other. Each later one is the same for both.
        const firsts = part(t, land + 0.12, land + 0.3) * (1 - part(t, begin - 0.3, begin - 0.08))
        for (const [side, value, color] of [[-1, PAIR.above, GOLD], [1, PAIR.below, ICE]] as const) if (firsts > 0.01) out.push(text(value.toFixed(4), { size: 84, color, font: FONT.code, weight: 700, anchor: 'center' }).at(side * 480, -410).opacity(firsts).glow(14, color))
        for (let i = 1; i < PAIR.yes.length; i++) {
            const at = throwAt(i), from = at - 0.27, show = t >= from && t < from + STEP ? part(t, from, from + 0.05) * (i === PAIR.yes.length - 1 ? 1 - part(t, from + STEP - 0.08, from + STEP) : 1) : 0, u = clamp((t - from) / (at - from))
            if (t < from - 0.1 || t > at + STEP) continue
            if (show > 0.01) out.push(text(PAIR.yes[i]!.u.toFixed(4), { size: 70, color: '#f4f8ff', font: FONT.code, weight: 700, anchor: 'center' }).at(0, -410 - 8 * Math.exp(-Math.max(0, t - from) * 12)).opacity(show).glow(16, '#cfe0ff'))
            // The same light goes to both.
            if (u > 0 && u < 1) for (const [line, color] of [[yes, GOLD], [no, ICE]] as const) {
                const w = line.prints[i]
                if (!w) continue
                for (let k = 4; k >= 0; k--) { const v = easeOut(clamp(u - k * 0.035), 1.6), x = lerp(0, w.x, v), y = lerp(-370, w.y, Math.pow(v, 1.5)); out.push(haze(x, y, 60 - k * 8, color, 0.7 * (1 - k / 5))) ; if (k === 0) out.push(circle(6, { fill: '#ffffff', stroke: null }).at(x, y).glow(12, color)) }
            }
        }
        out.push(vignette(0.5 * (1 - clamp((t - zoomFrom) / 0.6))))
        if (t < zoomFrom) return [...out, sheet('#020308', 1 - part(t, cut, cut + 0.1))]

        // Back, and back.
        const far: Node[] = [rect(2100, 1240, { fill: radialGradient([0, 0], 1200, [[0, '#0a0c16'], [1, '#020308']]), stroke: null })]
        const world: Node[] = [], panels: Vec[][][] = [[], [], []], marks: Vec[][][] = [[], [], []], hot: Vec[][][] = [[], [], []]
        const w = 940, h = 1200, near = part(zoom, 0.14, 0.2), box = (x: number, y: number, hw: number, hh: number): Vec[] => [[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh]]
        for (const [i, cell] of cells.entries()) {
            const px = cell.x * zoom, py = cell.y * zoom, hw = w * zoom / 2, hh = h * zoom / 2, kind = cell.answer.kind
            if (px + hw < -965 || px - hw > 965 || py + hh < -545 || py - hh > 545) continue
            const l = lit(t, cell)
            if (l.a < 0.02) continue
            if (near > 0.01 && cell.n < 2000) {
                const color = COLOR[kind]!
                world.push(rect(w, h, { radius: 40, fill: radialGradient([0, 0], 700, [[0, mix('#0b0d18', color, 0.2)], [1, '#05060c']]), stroke: mix('#1a1d2a', color, 0.35), width: 6 }).at(cell.x, cell.y).opacity(l.a * near), framed(answerText(cell), 1, cell.x, cell.y).opacity(l.a * near))
            }
            if (near < 0.99) {
                panels[kind]!.push(box(px, py, hw, hh))
                if (l.a > 0.5) for (const [x, y, wide] of bars[i]!) marks[kind]!.push(box(px + (x + wide / 2) * zoom, py + y * zoom, wide * zoom / 2, CAP * zoom * 0.5))
            }
            if (l.flash > 0.12) hot[kind]!.push(box(px, py, hw, hh))
        }
        for (const k of [2, 1, 0] as const) {
            if (panels[k]!.length) far.push(faces(panels[k]!, mix('#05060c', COLOR[k]!, k === 2 ? 0.1 : 0.3), 1 - near))
            if (marks[k]!.length) far.push(faces(marks[k]!, GLOW[k]!, (k === 2 ? 0.45 : 0.95) * (1 - near)), ...(k < 2 ? [faces(marks[k]!, COLOR[k]!, (0.45 + 0.2 * Math.sin(t * 2.2 + k * Math.PI)) * (1 - near)).glow(8 + 5 * Math.sin(t * 2.2 + k * Math.PI), COLOR[k]!)] : []))
            if (hot[k]!.length) far.push(faces(hot[k]!, COLOR[k]!, 0.36).set('blend', 'screen'))
        }
        const mask = new Node().add(...out)
        mask.clipPath = polyPath([[-975, -545], [975, -545], [975, 545], [-975, 545]], true)
        mask.set('sx', zoom); mask.set('sy', zoom)
        far.push(framed(world, zoom, 0, 0))
        if (near > 0.01) far.push(mask.opacity(near))
        // Our two are two of them.
        const ours = part(t, zoomTo - 1.2, zoomTo - 0.4) * (1 - part(t, asking + 0.95, asking + 1.3))
        if (ours > 0.01) far.push(haze(0, 0, 300, '#fff0cf', 0.4 * ours), rect(1010 * 2 * zoom + 6, 1080 * zoom + 8, { radius: 4, fill: null, stroke: '#fff4dc', width: 3 }).opacity(ours).glow(14, '#fff0cf'))
        const a = part(t, asking + 1.35, asking + 1.8)
        if (a > 0.01) {
            far.push(rect(2100, 320, { fill: linearGradient([0, -160], [0, 160], [[0, '#02030800'], [0.35, '#020308e6'], [0.65, '#020308e6'], [1, '#02030800']]), stroke: null }).opacity(a))
            far.push(letters('308 Yes', -420, 0, 110, GOLD).opacity(a).glow(22, GOLD), letters('386 No', 440, 0, 110, ICE).opacity(a).glow(22, ICE))
        }
        return [...far, vignette(0.55)]
    }))
}
