// A question goes out as a ring of light. Each stone has a label: a row of cuts. Where the two agree, the stone lights up.
import type { SceneFunction } from 'vizmatic/stage'
import { C, heartItalic, type Vec3 } from '../../../kit'
import { addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { TIRED, VALUE } from '../lib/model'
import { LABEL_STEP, LABEL_Z, addFly, nightNode, type Cam } from '../lib/night'
import { clamp, hash, lerp, smooth } from '../lib/noise'
import { cutTo, flicker, part, pulse, way } from '../lib/rig'
import { agree, answer, labelsOf, marksOf, ringAt, ringThere } from '../lib/show'
import { ANIMAL, END, IT, onFace } from '../lib/stones'

const F = flies(400)
const ASK = [1, 0.94, 0.84] as const
const TOO = 10

/** A place in front of a stone: to the right, in front, and up. */
const before = (k: number, x: number, off: number, z: number): Vec3 => onFace(k, x, z, off)

export const ask: SceneFunction = (s, c) => {
    const T = { ask: c.cue('ask').start, goes: c.cue('goes out').start, every: c.cue('every stone at once').start, which: c.cue('which of you').start, tired: c.cue('gets tired').start, label: c.beats[1]!.start, row: c.cue('a row of marks cut').start, too: c.cue('The question is').start, lay: c.beats[2]!.start, other: c.cue('the other').start, agree: c.cue('agree').start, lights: c.cue('lights up').start, dis: c.cue('Where they disagree').start, dark: c.cue('stays dark').start, eng: c.beats[3]!.start, query: c.cue('a query').start, key: c.cue('a key').start }
    const speed = 5.2, r1 = T.every + 0.1 - (ringThere(0, speed)), r2 = T.which - 0.15 - 0.2
    const low = way([{ t: c.start - 0.5, eye: [-0.6, -6.6, 1.25], target: [0.05, 0.5, 1.3], lens: 1380 }, { t: T.goes, eye: [-0.2, -6.9, 1.55], target: [0.05, 1.2, 1.5], lens: 1340 }, { t: T.every + 0.4, eye: [0.3, -9.2, 2.6], target: [0.1, 1.6, 1.4], lens: 1300 }, { t: T.label, eye: [0.8, -8.4, 2.3], target: [0.0, 1.8, 1.5], lens: 1300 }])
    const face = (k: number, from: number, to: number, x0: number, x1: number, d0: number, d1: number): ((t: number) => Cam) => way([{ t: from, eye: before(k, x0, d0, 1.22), target: before(k, 0.04, 0, 1.3), lens: 1500 }, { t: to, eye: before(k, x1, d1, 1.2), target: before(k, 0, 0, 1.3), lens: 1500 }])
    const track = way([{ t: T.label - 0.15, eye: before(3, 0.4, 3.0, 1.25), target: before(3, 0.1, 0, 1.28), lens: 1500 }, { t: T.row - 0.45, eye: before(2, 0.0, 2.75, 1.22), target: before(2, -0.1, 0, 1.28), lens: 1500 }, { t: T.row + 0.9, eye: before(ANIMAL, 0.4, 2.8, 1.2), target: before(ANIMAL, 0.06, 0, 1.3), lens: 1500 }, { t: T.dis, eye: before(ANIMAL, 0.1, 2.7, 1.2), target: before(ANIMAL, 0.02, 0, 1.3), lens: 1500 }])
    const two = face(TOO, T.dis - 0.1, T.eng, 0.75, 0.05, 2.95, 2.75), three = face(ANIMAL, T.eng - 0.1, c.end + 0.8, 0.12, -0.18, 2.75, 2.65)
    const cam = cutTo([0, low], [T.label - 0.15, track], [T.dis - 0.1, two], [T.eng - 0.1, three])
    const labels = labelsOf(TIRED), question = marksOf(TIRED.question), UP = 0.46, stop = (c.next ?? c.end) + 0.2
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const glow = glows(), marks = new Float32Array(13 * 8), near = t >= T.label - 0.15, hit1 = ringThere(r1, speed), hit2 = ringThere(r2, speed)
        for (let k = 0; k < 13; k++) {
            setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : near ? [0.004, 0.0045, 0.006] : [0.02, 0.024, 0.03])
            if (k === IT || near) continue
            const a = Math.pow(answer(TIRED, k), 1.6)
            addGlow(glow, k, VALUE[k]!, a * (1.5 * pulse(t, hit1, 0.14, 0.8) + 2.0 * pulse(t, hit2, 0.14, 1.2) + 0.35 * part(t, hit2, hit2 + 0.4)))
        }
        const lights = [], breath = flicker(t)
        let gone = 0
        const before3 = (x: number, z: number): Vec3 => before(TOO, x, 0.05, z)
        const reader: [Vec3, Vec3, number][] = []
        let onAsk = 0, drop = UP, stone: number = ANIMAL
        const each = new Array<number>(8).fill(1)
        if (near) {
            const second = t >= T.dis - 0.1 && t < T.eng - 0.1, third = t >= T.eng - 0.1
            stone = second ? TOO : ANIMAL
            const laid = second ? 1 : third ? 0 : part(t, T.lay + 0.15, T.other + 0.45)
            onAsk = second || third ? 1 : part(t, T.too - 0.1, T.too + 0.7)
            drop = UP * (1 - laid)
            const meet = second ? part(t, T.dis + 0.2, T.dis + 0.6) : third ? 0 : part(t, T.agree - 0.1, T.agree + 0.4), list = agree(TIRED, stone)
            for (let q = 0; q < 8; q++) { marks[stone * 8 + q] = Math.min(1.4, list[q]!) * meet * 1.6; each[q] = 1 - meet * (list[q]! > 0.04 ? 0.35 : 0.9) }
            if (second) {
                // The marks that disagree take light from the marks that agree, until there is none left: 5.3 for, and 6.5 against.
                const prod = TIRED.label[TOO]!.map((x, q) => x * TIRED.question[q]! / 8), pos = prod.reduce((a, x) => a + Math.max(0, x), 0), neg = prod.map((x, q) => ({ q, x: -x })).filter((e) => e.x > 0).sort((a, b) => b.x - a.x)
                let before = 0
                const t0 = T.dis + 0.5, t1 = T.dark + 0.62, all = neg.reduce((a, e) => a + e.x, 0)
                let eaten = 0
                for (const e of neg) {
                    const from = t0 + (t1 - t0) * before / all, to = t0 + (t1 - t0) * (before + e.x) / all, u = clamp((t - from) / (to - from))
                    before += e.x
                    eaten += e.x * u
                    each[e.q] = t < T.dis + 0.2 ? 1 : 1.15 * (1 - smooth((t - from) / Math.max(0.1, to - from)))
                    // The light goes over from the lit marks into the cut of the mark that takes it.
                    if (t > from - 0.15 && t < to + 0.1) for (let n = 0; n < 14; n++) {
                        const src = prod.findIndex((x, q) => x > 0.3 && q === [0, 1, 4, 2, 3, 5, 6, 7][n % 8]), a = src < 0 ? prod.indexOf(Math.max(...prod)) : src, v = (((t - from + hash(n * 3.3 + e.q) * 0.3) / 0.28) % 1 + 1) % 1, x = lerp((a - 3.5) * LABEL_STEP, (e.q - 3.5) * LABEL_STEP, v), bow = Math.sin(v * Math.PI) * (0.1 + 0.12 * hash(n + e.q)), y = LABEL_Z + lerp(labels[TOO]![a]! * 0.6, labels[TOO]![e.q]! * 0.55, v) + bow * (n % 2 ? 1 : -1), g = 3.2 * Math.sin(v * Math.PI) * (1 - v * 0.6)
                        reader.push([before3(x, y), before3(x - 0.012 * Math.sign(e.q - a), y), g * 0.16])
                    }
                }
                const left = Math.max(0, pos - eaten) / pos
                for (let q = 0; q < 8; q++) if (prod[q]! > 0) { marks[TOO * 8 + q] = marks[TOO * 8 + q]! * left; each[q] = each[q]! * left }
                gone = 1 - left
            }
            const full = second ? 0 : third ? 0.55 : part(t, T.lights - 0.2, T.lights + 0.4)
            // The two names: first the question, then the label.
            if (third) { onAsk *= 1 + 0.9 * pulse(t, T.query, 0.15, 0.7); for (let q = 0; q < 8; q++) marks[stone * 8 + q] = 0.95 * part(t, T.key - 0.15, T.key + 0.25) }
            addGlow(glow, stone, VALUE[stone]!, (second ? 0 : 2.1) * full + (second || third ? 0 : 1.2 * pulse(t, T.lights, 0.12, 0.5)))
            // A small light reads each label as the camera goes by, mark after mark.
            if (t < T.lay) for (const [k, from, to] of [[3, T.label - 0.1, T.label + 0.95], [2, T.label + 0.75, T.row - 0.1], [ANIMAL, T.row - 0.2, T.row + 1.7]] as const) {
                if (t < from || (t > to + 0.8 && k !== ANIMAL)) continue
                const u = Math.min(1.1, (t - from) / (to - from)), x = -0.8 + 1.6 * u
                for (let q = 0; q < 8; q++) { const d = x - (q - 3.5) * LABEL_STEP; marks[k * 8 + q] = Math.max(marks[k * 8 + q]!, (d > 0 ? 0.75 * Math.exp(-d * 2.2) + 0.16 : Math.exp(-d * d * 60)) * Math.min(1, (T.lay - t) * 2)) }
                if (u < 1.05) {
                    const p = before(k, x, 0.16, LABEL_Z + 0.02), p0 = before(k, x - 0.05, 0.16, LABEL_Z + 0.02), g = Math.min(1, u * 6) * Math.min(1, (1.05 - u) * 8)
                    reader.push([p, p0, g])
                    lights.push(light(before(k, x, 0.3, LABEL_Z + 0.05), ASK, 0.16 * g, false, 0.6))
                }
            }
            // A light that rakes over the stone, so that the cuts show.
            const rake = before(stone, second ? 1.2 : -1.05, second ? 0.6 : 0.8, 2.35)
            if (!second && t < T.row + 0.9) for (const k of [3, 2]) lights.push(light(before(k, -0.9, 0.8, 2.3), [0.86, 0.92, 1], 0.3 * (1 - part(t, T.row, T.row + 0.8)), false, 0.2))
            lights.push(light(rake, [0.86, 0.92, 1.0], (second ? 0.3 * (1 - 0.93 * gone) : 0.4), false, 0.3))
            lights.push(light(before(stone, 0, 0.5, LABEL_Z + drop), ASK, 0.16 * onAsk * (1 - gone), false, 0.5))
        } else {
            const call = pulse(t, T.ask, 0.3, 1.2) * 0.6 + pulse(t, r1, 0.12, 0.6) * 1.6 + pulse(t, r2, 0.12, 0.8) * 1.4 + 0.5
            lights.push(light(dot(0.24), ASK, 0.22 * call * breath, false, 1.6))
            lights.push(light([0, -1.3, 1.5], ASK, 0.5 * (call - 0.4), true, 1.2))
        }
        lights.push(...glowLights(glow, near ? 0.24 : 0.42))
        F.count = 0
        for (const [p, p0, g] of reader) addFly(F, p, p0, 6 * ASK[0] * g, 5.4 * ASK[1] * g, 4.4 * ASK[2] * g, near && stone === TOO ? 0.009 : 0.02)
        const ring = near ? null : ringAt(t, r2, speed, ASK, 0.8) ?? ringAt(t, r1, speed, ASK, 0.8)
        const call = near ? 0 : 0.7 + 1.6 * (pulse(t, T.ask, 0.3, 0.8) * 0.5 + pulse(t, r1, 0.1, 0.5) + pulse(t, r2, 0.1, 0.6))
        return { cam: cam(t), time: t, glow, cuts: cuts(0), lights, flies: F, exposure: near ? 1.12 : 1.08, eye: near ? null : eyeOf(ASK, call * breath), ring, labels, marks, focus: near ? { at: 2.9, open: 0.5 } : { at: 8, open: 0.25 }, moon: near && stone === TOO ? 0.3 * (1 - 0.7 * gone) : 1, ask: near && onAsk > 0 ? { stone, marks: question, each, on: onAsk * (1 - gone), drop, light: ASK } : { stone: END, marks: question, on: 0, drop: 0, light: ASK } }
    })
    c.take([node])
    c.keep([node])
    const query = heartItalic('query', 690, 10, 120, C.ink), key = heartItalic('key', 690, 290, 120, C.gold)
    c.show('a query', query)
    c.show('a key', key)
}
