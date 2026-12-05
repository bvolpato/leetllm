// What is true at each time of the film: which things exist, their text, ID, place, size and color, which pair is counted,
// which part of the strip is lit, which labels stand. Every time comes from the voice (times.ts), every number from the data
// (data.ts). Two views read it: the animatic draws it flat, and the film draws it as porcelain.
// Places are stage pixels from the middle of 1920 x 1080, y down. Nothing that is read stands lower than 400.
// The pictures stand side by side on one long table. At a border the camera goes on to the next one.
import { clamp, hit } from 'vizmatic/stage'
import { acts1 } from './state1'
import { acts2, WHY } from './state2'
import { acts3, RARE } from './state3'
import { T } from './times'
import { go, lerp, span, E, type Label, type Thing } from './things'

export interface Strip {
    a: number; build: number; question: number
    lit: { text: number; tokens: number; ids: number; model: number }
    arrows: [number, number, number]
    /** The box "vocabulary" under the arrow between tokens and token IDs. */
    vocabulary: number
    /** 1: the model does not exist yet. */
    ghost: number
    /** The arrows point backward: the model answers. */
    back: number
}
/** Where the camera looks, and how near. `el` is how steep it looks down, `dist` how far away it is (near: a wide lens), `open` how much depth is sharp. */
export interface View { x: number; y: number; k: number; el: number; dist: number; open: number }
/** `pan` is how far the camera is on its way to the next place of the table, and `place` is the place where it started. */
/** `over` are labels that lie on the picture and not on the table: they do not move with the camera. */
export interface State { t: number; view: View; things: Thing[]; over: Label[]; strip: Strip; pan: number; place: number }

/** From one place of the table to the next, in stage pixels. */
export const PLACE = 1960
/** A border: the camera goes on along the table, or it goes into a thing (`in`: the next picture comes out of it) or back (`out`). `a` and `b` are where it looks, before and after. */
interface Border { at: number; keep?: (id: string) => boolean; move?: 'in' | 'out'; a?: [number, number]; b?: [number, number] }
const B: Border[] = ([
    { at: T.hook.end - 0.2, keep: (id) => /^q0|^qt0/.test(id) }, { at: T.number.b4 - 0.45, move: 'in', a: [430, 134], b: [0, 60] }, { at: T.out.end - 0.35, move: 'in', a: [-480, 90], b: [0, 0] },
    { at: T.test.b1 - 0.5, move: 'in', a: [690, -190], b: [-200, -100], keep: (id) => id.startsWith('tov') }, { at: T.test.all - 0.55, move: 'out', a: [0, 0], b: [-225, 100], keep: (id) => id.startsWith('tov') }, { at: WHY }, { at: T.why.b1 - 0.35 }, { at: T.why.b2 - 0.45, move: 'in', a: [440, 100], b: [-480, 0] }, { at: T.why.end - 0.15 },
    { at: T.bpe.names[0]! - 1.15 }, { at: T.bpe.b7 - 0.45, move: 'out', a: [-142, 40], b: [0, 0] }, { at: T.bpe.b8 - 0.4 }, { at: T.bpe.b9 - 0.35 }, { at: T.bpe.b10 - 0.45, move: 'in', a: [0, 270], b: [0, -110] }, { at: T.bpe.b11 - 0.45 }, { at: T.bpe.end - 0.15 },
    { at: T.care.b1 - 0.4 }, { at: RARE, move: 'in', a: [-560, -60], b: [-560, -150] }, { at: T.care.b3 - 0.5 }, { at: T.care.end - 0.3, move: 'out', a: [0, 0], b: [-160, -250] }, { at: T.recap.b1 - 0.3 }, { at: T.recap.b2 - 0.4, move: 'in', a: [-420, 0], b: [0, 0] },
] as Border[]).sort((p, q) => p.at - q.at)
export const BORDERS = B.map((b) => b.at)
const WAY = 0.95, ZOOM = Math.log(2.1)
/** The time at which the picture changes in a move in or out: between two frames. */
const swapOf = (b: Border) => (Math.floor((b.at + WAY * 0.5) * 30) + 0.5) / 30

/** There in each of these spans. */
const during = (t: number, ...spans: [number, number][]) => Math.max(0, ...spans.map(([a, b]) => span(t, a, b, 0.3, 0.3)))

function strip(t: number): Strip {
    const { cut, number: num, out, test, why, bpe, care, recap } = T
    return {
        a: span(t, cut.start - 0.3, recap.b2 - 0.4, 0.4, 0.4), build: clamp((t - cut.start + 0.3) / 1.2),
        question: t < bpe.start ? 1 : t < care.start ? 2 : 3,
        lit: {
            text: during(t, [cut.start, cut.seven], [out.back, out.b1], [recap.text - 0.1, recap.tokens - 0.1]),
            tokens: during(t, [cut.seven, num.step], [out.tokenizer, out.b1], [test.start, bpe.start], [bpe.b1, bpe.ids], [care.start, recap.start], [recap.tokens - 0.1, recap.ids - 0.1]),
            ids: during(t, [num.step, num.into], [out.ids, out.back], [out.b1, out.b2 + 0.1], [bpe.ids, bpe.b11], [recap.ids - 0.1, recap.model]),
            model: during(t, [num.into, out.ids], [out.b2, test.start], [recap.model, recap.b2]),
        },
        arrows: [during(t, [cut.before, cut.seven], [out.back, out.b1]), during(t, [num.step, num.into], [out.start, out.back]), during(t, [num.into, out.start], [out.start, out.back])],
        vocabulary: span(t, num.vocabulary, num.b2 + 0.4, 0.4) + span(t, bpe.who, care.start - 0.4, 0.4),
        ghost: go(t, bpe.who, 0.6) * (1 - go(t, care.start - 0.3, 0.3)),
        back: span(t, out.start, out.b2, 0.35),
    }
}

function raw(t: number): { things: Thing[]; view: View } {
    const view: View = { x: 0, y: 0, k: 1, el: E, dist: 70, open: 1 }
    return { things: [...acts1(t, view), ...acts2(t, view), ...acts3(t, view)].filter((x) => x.a > 0.004), view }
}
const smooth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)
const mixView = (p: View, q: View, u: number): View => ({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), k: lerp(p.k, q.k, u), el: lerp(p.el, q.el, u), dist: 1 / lerp(1 / p.dist, 1 / q.dist, u), open: lerp(p.open, q.open, u) })
/** What belongs to the picture before a border: it is gone when the next picture is there. */
const olds = new Map<number, Set<string>>()
function old(i: number): Set<string> {
    let o = olds.get(i)
    if (!o) { const b = B[i]!, stay = new Set(raw(b.at + WAY + 1).things.map((x) => x.id)); o = new Set(raw(b.at).things.map((x) => x.id).filter((id) => !stay.has(id) && !b.keep?.(id))); olds.set(i, o) }
    return o
}
export function state(t: number): State {
    const i = B.findIndex((b) => t >= b.at && t < b.at + WAY), place = B.filter((b) => !b.move && t >= b.at + WAY).length, past = B.findIndex((b) => t >= b.at + WAY && t < b.at + WAY + 1.2)
    let now = raw(t), pan = 0
    if (past >= 0) { const o = old(past); now = { ...now, things: now.things.filter((x) => !o.has(x.id)) } }
    if (i >= 0) {
        const b = B[i]!, before = raw(b.at), keep = b.keep ?? (() => false), o = old(i)
        if (b.move) {
            // Into the old picture faster and faster, and slower and slower to the new one. The change is at the fastest moment.
            const sw = swapOf(b), first = t < sw, u = first ? (t - b.at) / (sw - b.at) : 1 - (t - sw) / (b.at + WAY - sw), f = u * u, sign = b.move === 'in' ? 1 : -1, v = first ? before.view : now.view, at = first ? b.a ?? [0, 0] : b.b ?? [0, 0]
            const z = Math.exp(ZOOM * f * sign * (first ? 1 : -1)), pull = z > 1 ? 1 - 1 / z : 0
            now = { things: first ? before.things : now.things.filter((x) => !o.has(x.id)), view: { ...v, k: v.k * z, x: lerp(v.x, at[0], pull * 1.6), y: lerp(v.y, at[1], pull * 1.6) } }
        } else {
            const u = smooth(clamp((t - b.at) / WAY))
            pan = u * PLACE
            const move = (x: Thing, dx: number): Thing => ({ ...x, x: x.x + dx, ...(x.kind === 'rule' ? { to: [x.to[0] + dx, x.to[1]] as [number, number] } : {}) } as Thing)
            const things = [
                ...before.things.filter((x) => !keep(x.id)).map((x) => (x.kind === 'label' && x.over ? { ...x, a: x.a * (1 - u) } : x)),
                ...now.things.filter((x) => keep(x.id)).map((x) => move(x, pan)),
                ...now.things.filter((x) => !keep(x.id) && !o.has(x.id)).map((x) => move(x, PLACE)),
            ]
            now = { things, view: mixView(before.view, now.view, u) }
        }
    }
    now.things.sort((a, b) => (a.z ?? 0) - (b.z ?? 0))
    const over = now.things.filter((x): x is Label => x.kind === 'label' && x.over === true)
    return { t, view: now.view, things: now.things.filter((x) => !(x.kind === 'label' && x.over)), over, strip: strip(t), pan, place }
}
export { hit }
