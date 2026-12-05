// Your screen, from your side. Something behind it is thrown, two times, and lands on two answers.
import { hear } from '../lib/hear'
import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { Node, ease, easeIn, easeOut, motes, sheet, vignette } from '../../../kit'
import { above, air, promptPrints, room } from '../lib/above'
import { cast, project, under } from '../lib/cast'
import { dieAt, form, fieldOf, UPRIGHT } from '../lib/die'
import { flight, ramp, when } from '../lib/fly'
import { GOLD_LIGHT, behind, clamp, cursor, framed, jolt, knock, lerp, pane, part, pressed, prompt } from '../lib/glass'
import { BELOW } from '../lib/light'
import { qaxis, qmul, type V } from '../lib/math'

/** The eye under the glass: pixels of one unit on the glass. */
export const DEEP = 6, LENS = 3000, K = LENS / DEEP
/** The row of the answer on the glass. */
export const ANSWER_ROW = 30

export const toWorld = (sx: number, sy: number) => ({ x: -sx / K, y: -sy / K })

export const answer: SceneFunction = (s, c) => {
    const FENCED = form(0.8, 1)
    const W = (phrase: string, beat?: number) => c.cue(phrase, beat as never).start
    const yes = W('yes'), no = W('no'), b = c.beats, behindGlass = W('behind the glass')
    // Where the two words land on the screen.
    const A = { x: -40, y: 30 }, B = { x: 330, y: 30 }, ROW = ANSWER_ROW
    const one = flight('yes', { ...toWorld(A.x, A.y), tilt: 0.02 }), two = flight('no', { ...toWorld(B.x, B.y), tilt: -0.025 })
    const q0 = b[0]!.end
    // Time is slow while it falls, and quick when it comes to rest on the word.
    const hit = (f: typeof one, i: number) => f.hits[i]!.t
    const t1 = ramp([[0, 0.47], [q0 + 0.02, hit(one, 0)], [q0 + 1.0, hit(one, 2)], [yes - 0.75, hit(one, 6)], [yes, hit(one, 8)], [yes + 0.3, one.rest], [yes + 1.2, one.rest + 0.2]])
    const start2 = b[2]!.start - 0.35, bang2 = W('word for word') - 0.0
    const t2 = ramp([[start2, 0.46], [bang2, hit(two, 0)], [bang2 + 0.85, hit(two, 1)], [no - 0.5, hit(two, 5)], [no, hit(two, 7)], [no + 0.3, two.rest], [no + 1, two.rest + 0.2]])
    const blows = [
        ...one.hits.map((h) => ({ at: when(t1, h.t, 0, yes + 1), power: Math.min(1, h.v / 20), f: one, t: t1 })),
        ...two.hits.map((h) => ({ at: when(t2, h.t, start2, no + 1), power: Math.min(1, h.v / 20), f: two, t: t2 })),
    ].filter((h) => h.power > 0.1)
    for (const h of blows) hear('blow', h.at, h.power)
    hear('land', yes + 0.02, 1); hear('land', no + 0.02, 1.1)
    const lift1 = b[2]!.start - 0.62, lift2 = b[3]!.start - 0.5
    const printed1 = yes + 0.28, printed2 = no + 0.2
    const size1 = UPRIGHT(1).size * K, size2 = UPRIGHT(0).size * K, gone = lift1 + 0.75
    const dive = behindGlass - 0.35, cut = dive + 0.95

    const die = (t: number) => {
        const second = t >= gone, f = second ? two : one, u = (second ? t2 : t1)(t), lift = second ? lift2 : lift1
        const up = Math.max(0, t - lift), p = f.at(u), rise = 1.2 * up * up * 9 + up * 0.6, end = t > lift
        const q = end ? qmul(qaxis([0.8, 0.5, 0.1], up * up * 2.2), f.q(f.rest)) : f.q(u)
        const at: V = end ? [p[0], p[1], p[2] + rise] : p
        return { at, q, gone: at[2] > 30 || (second && t < start2 - 0.02 && false), face: f.face }
    }
    const shown = (t: number) => { if (t < gone) return true; return t < lift2 + 1.4 }

    s.add(dynamic((t) => {
        const [jx, jy] = jolt(t, blows), d = die(t), on = shown(t) && d.at[2] < 34
        // The word that is on the glass shines, and the others go out.
        const landed = t > printed1 && t < lift1 ? part(t, yes, yes + 0.3) : t > printed2 ? part(t, no, no + 0.3) : 0
        const e = under(0, 0, DEEP, LENS, [jx, jy]), out: Node[] = [...behind(t, { lamp: 0.75 + 0.25 * Math.sin(t * 0.7) })]
        const spot = project(e, d.at), near = on && spot ? Math.exp(-Math.max(0, d.at[2]) * 0.42) : 0
        if (on) {
            const shape = dieAt(FENCED, { at: d.at, q: d.q, light: 1, glow: (i) => (i === d.face ? (1 + 0.5 * landed) * (1 - part(t, (t < gone ? yes : no) + 0.15, (t < gone ? yes : no) + 0.5) * (t < gone || t > no ? 1 : 0)) : 1 - 0.75 * landed) })
            out.push(cast('under', t, { eye: e, lights: BELOW, dice: [shape], blur: t < yes ? 0.028 : 0.05 }))
        }
        const px = spot?.x ?? 0, py = spot?.y ?? 0
        out.push(...pane(px, py, near * 1.1, 1))
        for (const h of blows) { const p = project(e, [...h.f.at(h.t(h.at)).slice(0, 2), 0] as unknown as V); if (p) out.push(...knock(p.x, p.y, t, h.at, h.power * 0.9)) }
        // The words that were pressed. The first one goes to the left to make place.
        const go = ease(clamp((t - b[2]!.start + 0.1) / 0.7)), k = lerp(1, 0.72, go)
        if (t > printed1) out.push(...pressed('Yes', lerp(A.x, -420, go) + jx, lerp(A.y, B.y, go) + jy, size1 * k, t - printed1, { a: part(t, printed1, printed1 + 0.08) * lerp(1, 0.9, go), glow: 1.1 }))
        if (t > printed2) out.push(...pressed('No', B.x + jx, B.y + jy, size2 * lerp(1, 1, 0), t - printed2, { a: part(t, printed2, printed2 + 0.08), glow: 1.1 }))
        // Your question, and the place where the answer will be.
        out.push(...prompt(ROW, 1 - part(t, dive, dive + 0.5)))
        // The cursor is where the answer goes: after the A, and after the word that is there.
        out.push(...cursor(-806, ROW, 62, t, (t < printed1 ? 1 : 0) * (1 - part(t, dive, dive + 0.3))))
        out.push(...cursor(-232, ROW, 62, t, part(t, b[2]!.start + 0.6, b[2]!.start + 0.8) * (t < no ? 1 : 0)))
        out.push(...motes(t, 40, 0.35, '#ffe1b0', [5, -7], 3), vignette(0.6))
        // Into the glass: the hole of the o is the way through.
        const z = clamp((t - dive) / 0.95), zoom = 1 + 24 * easeIn(z, 3.4), hole = { x: B.x + size2 * 0.83, y: B.y + size2 * 0.11 }
        const all = framed(out, zoom, -hole.x * (zoom - 1), -hole.y * (zoom - 1))
        return t < cut ? [all, sheet('#020308', part(t, cut - 0.22, cut))] : []
    }))

    hear('lift', lift1, 0.7); hear('lift', lift2, 0.7); hear('dive', cut, 1)
    // The other side. The same throw again, as it was: from the hand of nobody, under a lamp.
    const thrown = W('thrown'), from3 = cut - 0.2
    const t3 = ramp([[cut - 0.1, 0.36], [thrown + 0.05, hit(two, 0)], [thrown + 0.6, hit(two, 1)], [thrown + 1.95, two.rest], [thrown + 2.8, two.rest + 0.3]])
    for (const h of two.hits) hear('blow', when(t3, h.t, cut - 0.1, thrown + 2), Math.min(1, h.v / 26))
    s.add(dynamic((t) => {
        if (t < cut) return []
        const u = easeOut((t - from3) / (c.end - from3 + 1.2), 2.2), p = two.at(t3(t)), q = two.q(t3(t))
        const shape = dieAt(FENCED, { at: p, q, light: 1 })
        const eye: V = [lerp(-0.9, 2.9, u), lerp(-1.3, -5.6, u), lerp(0.34, 2.3, u)], target: V = [lerp(-0.6, 0, u), lerp(0.1, 0.1, u), lerp(0.25, 0.62, u)]
        const shot = above('through', t, { eye, target, lens: lerp(1500, 2050, u), dice: [shape], prints: [...promptPrints(0.8, -ROW / K), { field: fieldOf(1), x: 420 / K, y: -ROW / K, size: size1 * 0.72 / K, light: 0.9, color: GOLD_LIGHT }, { field: fieldOf(0), x: -B.x / K, y: -B.y / K, size: size2 / K, light: 1.0, color: GOLD_LIGHT }] })
        const [jx, jy] = jolt(t, two.hits.map((h) => ({ at: when(t3, h.t, cut - 0.1, thrown + 2), power: h.v / 40 })))
        return [new Node().add(room(), shot.node, ...air(shot.eye, t, 0.9)).at(jx, jy), vignette(0.7), sheet('#020308', 1 - part(t, cut, cut + 0.3))]
    }))
}
