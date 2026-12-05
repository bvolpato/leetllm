// The rings of the small shaft, by the voice: they are made, asked, broken, kept, changed. Also their splinters, sparks, and light.
import { hash } from 'vizmatic/stage'
import { A_, BLIND, D_, DIGITS, waveAt } from '../lib/again'
import { ANIMALS, ANNA, DIGIT, FOX, HER, KEYS, PASSES, QUERY, SHARES, TEN, TOKENS, VALUES } from '../lib/data'
import more from '../data/rows.json'
import { POUR, SAME } from '../lib/cost'
import { brick, CLOSEUP, CUTS, FOXED, FOXIN, FROST, NINETY, ONLY, PASS as BUILT, SHATTER, STACK, T as K } from '../lib/keep'
import { clamp } from '../lib/kit'
import { FELL, LIGHTS, PASS, S, WROTE } from '../lib/look'
import { SEC } from '../lib/rows'
import { cue, on } from '../lib/times'
import { burst, embers, motes, stream, type Emitter, type V3 } from './air'
import type { FlyPose } from './fly'
import { spin, type Piece } from './pieces'
import type { Extra, Fx } from './relief'
import type { Ring } from './well'

const R = 22.4, TAU = Math.PI * 2, rnd = (i: number, k: number) => hash(i * 1.91 + k * 13.7, k + 2), ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x) }, go = (t: number, at: number, s: number) => ease((t - at) / s), fade = (t: number, at: number, k: number) => (t < at ? 0 : Math.exp(-(t - at) * k)), span = (t: number, a: number, b: number, s = 0.4) => go(t, a, s) * (1 - go(t, b, s))
const nums = (k: readonly number[], v: readonly number[]) => ({ key: k.map((x) => x / 2.6), value: v.map((x) => x / 0.22) })
const P = (x: number, y: number, h = 0.4): V3 => [x / 100, R - h, -y / 100], within = (x: number, y: number, w: number, hh: number, h = 0.4) => (i: number): V3 => P(x + (rnd(i, 1) - 0.5) * w, y + (rnd(i, 2) - 0.5) * hh, h)
const GOLD: V3 = [2.6, 1.5, 0.45], WARM: V3 = [3.2, 1.3, 0.24], AMBER: V3 = [2.4, 1.0, 0.18], TEAL: V3 = [0.35, 1.5, 1.7], RED: V3 = [2.8, 0.25, 0.15], ICE: V3 = [0.9, 1.2, 1.5], DUST: V3 = [0.34, 0.31, 0.27]
/** Question one and two: the middle of the shaft, the radii, and half of the height. */
export const SMALL = [-2.10, 2.86, 2.24, 0.262] as const
export const Z = (i: number) => -SEC.y(i) / 100
const at3 = (a: number, r: number, z: number, cx: number = SMALL[0]): V3 => [cx + r * Math.sin(a), R - r * Math.cos(a), z]
/** When ring i breaks: the first one first, and the others after it. */
const BREAK = (t: number, i: number): number => t + i * 0.034
const KEEP0 = cue('keep 0') - 0.4, TEST0 = cue('keep 6')

function lookRings(t: number): Ring[] {
    const turn = Math.PI / 2 * go(t, S.turn, 0.9) + Math.PI * go(t, S.behind, 1.1) + Math.PI / 2 * go(t, S.back, 1.0), asked = span(t, S.cmp, S.end), out: Ring[] = []
    for (let i = 0; i < 6; i++) {
        const w = SHARES[i]! / 100, born = go(t, FELL[i]! + 0.3, 0.45), from = i === 3 ? S.into + 0.62 : S.into + 0.75 + Math.abs(i - 3) * 0.05, fill = clamp((t - from) / 0.75)
        const litK = 0.5 * span(t, cue('look 3 key') - 0.1, S.behind) + (t > PASS(i) ? w * 0.9 * fade(t, PASS(i), 1.1) + 0.25 * w : 0) * asked + (0.9 * w * go(t, S.bright, 0.7) + 0.9 * w * go(t, S.rab, 0.3)) * (1 - go(t, S.only + 0.6, 0.8)) + 0.8 * span(t, S.keys, KEEP0 - 0.4, 0.3)
        const litV = 0.55 * span(t, S.behind + 0.5, S.back) + 1.3 * w * span(t, S.home, S.end) + 0.8 * span(t, S.values, KEEP0 - 0.4, 0.3)
        out.push({ z: Z(i) + 1.2 * (1 - born) * (1 - born), show: born * (i === 3 ? 1 : 1 - 0.45 * span(t, S.bright, S.end, 0.6)), fill: t < from ? 0 : Math.max(0.002, fill), lit: 0.9 * fade(t, from + 0.5, 2.2) + 0.9 * fade(t, cue('look 1 Each') + 0.1 + (5 - i) * 0.2, 1.4) * (1 - go(t, S.make - 0.6, 0.5)), litK, litV, red: 0, turn, ...(i === 3 ? { name: ['\u00b7rabbit', span(t, S.rab - 0.3, S.home - 0.75, 0.25)] as const, side: -0.56 } : {}), ...nums(KEYS[i]!, VALUES[i]!) })
    }
    // The query: light at the newest token. It goes up to each key, and back.
    const q = QUERY.map((v) => v / 2.4), rest = span(t, S.q, S.end), takes = t > S.only + 0.5, top = PASS(0) + 0.2, climb = t < PASS(5) ? 0 : (Math.min(t, top) - PASS(5)) / 0.34 * 0.72 * (1 - ease((t - top) / 0.8))
    if (rest > 0.01) out.push({ z: Z(5) + climb, show: rest, fill: 1, lit: 0.5 + 0.7 * fade(t, S.q, 2) + 0.3 * span(t, S.ask, S.cmp, 0.3) + 0.45 * span(t, S.cmp, top, 0.25), red: 0, turn: t * 0.25, wide: 0.70 + 0.06 * span(t, S.cmp, top + 0.5, 0.3), kind: takes ? 2 : 1, key: takes ? VALUES[3]!.map((x) => x / 0.22) : q, value: takes ? VALUES[3]!.map((x) => x / 0.22) : q })
    return out
}
function keptRings(t: number): Ring[] {
    return Array.from({ length: 9 }, (_, i): Ring => {
        let fill = 0, show = 0, lit = 0, z = Z(i), crack = 0, wide = 1, litK = 0, litV = 0
        if (t < K.said[0]! - 0.1) { show = i < 6 && t < BREAK(K.none, i) ? 1 : 0; fill = show; crack = clamp((t - K.none + 0.16) / 0.14); lit = 0.9 * fade(t, K.six + i * 0.15, 3); litK = 0.5 * fade(t, cue('keep 0 key') - 0.05, 1.2); litV = 0.5 * fade(t, cue('keep 0 value') - 0.05, 1.2) }
        else if (t < K.keeps - 0.4) BUILT.forEach((p, k) => { if (i < PASSES.none[k]! && t >= p.from && t < BREAK(p.to, i)) { crack = clamp((t - p.to + 0.16 - i * 0.012) / 0.14); const each = k === 0 ? 0.075 : 0.022, u = clamp((t - p.from - i * each) / (k === 0 ? 0.28 : 0.16)); show = u > 0 ? 1 : 0; fill = u; lit = 0.8 * fade(t, p.from + i * each + 0.2, 2.6) } })
        else if (i < 6) { const u = clamp((t - K.keeps - i * 0.09) / 0.35); show = u > 0 ? 1 : 0; fill = u; lit = Math.max(0.8 * fade(t, K.keeps + 0.4 + i * 0.09, 1.8) * (u > 0 ? 1 : 0), 0.35 * span(t, K.memory, K.k - 0.2), 0.6 * fade(t, K.one[0]!, 2)); litK = 0.9 * span(t, K.k - 0.1, K.v - 0.1, 0.25); litV = 0.9 * span(t, K.v - 0.1, K.now, 0.25) }
        else {
            const first = K.one[i - 5]!, again = K.again[i - 6]!, rises = go(t, K.fall + (8 - i) * 0.12, 0.5), end = t < K.fall ? first : again, long = t < K.fall ? 0.42 : 0.62, u = clamp((t - end + long) / (long - 0.10))
            show = t > first - 0.42 ? 1 : 0; fill = 1; wide = 0.66 + 0.34 * ease((t - end + 0.10) / 0.10); lit = t > end ? 2.3 * fade(t, end, 2.6) : 0.5
            if (t < K.fall) z += 6.4 * (1 - u * u); else if (t < end - long) { z += 6.6 * rises; wide = 1 - 0.34 * Math.min(1, rises * 3); lit = 0.3 * rises } else if (t < end) z += 6.6 * (1 - u * u)
            if (i === 8) { litK = 1.1 * span(t, K.key - 0.1, K.value - 0.15, 0.25); litV = 1.1 * span(t, K.value - 0.1, K.end, 0.25) }
        }
        return { z, show, fill, lit, litK, litV, red: 0, turn: 0, crack, wide, ...nums(TEN[i]!.key, TEN[i]!.value) }
    })
}
function testRings(t: number): Ring[] {
    const wrote = FOXED, out: Ring[] = [0, 1, 2, 3, 4, 5].map((i): Ring => ({ z: Z(i), show: i === 5 ? 0.55 : i === 3 && t > SHATTER ? 0 : 1, fill: i === 5 ? 0 : 1, lit: (i < 5 ? 0.45 * span(t, cue('keep 7 stored') - 0.2, cue('keep 8') + 0.2) : 0) + (i === 3 ? 0.6 * span(t, cue('keep 9 one') - 0.1, FROST, 0.6) : 0), red: 0, turn: 0, frost: i === 3 ? clamp((t - FROST) / (SHATTER - 0.45 - FROST)) : 0, crack: i === 3 ? clamp((t - SHATTER + 0.5) / 0.45) : 0, ...(i === 3 ? { name: ['\u00b7rabbit', span(t, CLOSEUP.from, SHATTER - 0.5, 0.3)] as const } : {}), ...nums(KEYS[i]!, VALUES[i]!) }))
    if (t > FOXIN - 0.75) { const u = clamp((t - FOXIN + 0.75) / 0.75), w = 1 - u ** 1.7; out.push({ z: Z(3) + 0.25 * w, dx: 2.4 * w, dy: -11 * w, show: 1, fill: 1, lit: t > FOXIN ? 1.9 * fade(t, FOXIN, 1.6) + 0.12 : 0.5, litV: 1.4 * span(t, wrote - 0.8, cue('keep 12')), red: 0, turn: 0, name: ['\u00b7fox', span(t, FOXIN - 0.7, cue('keep 12'), 0.2)], ...nums(FOX.key_paper, FOX.value) }) }
    const q = QUERY.map((v) => v / 2.4), ask = span(t, wrote - 1.5, wrote + 0.8, 0.3)
    if (ask > 0.01) out.push({ z: Z(5), show: ask, fill: 1, lit: 0.9, red: 0, turn: t * 0.3, wide: 0.70, kind: t > wrote - 0.2 ? 2 : 1, key: t > wrote - 0.2 ? FOX.value.map((x) => x / 0.22) : q, value: t > wrote - 0.2 ? FOX.value.map((x) => x / 0.22) : q })
    return out
}
/** The ring of the run: only its halves. No numbers of these animals are in the data of the film. The first three fall in. Its name is the one that is written, in each frame. */
const ninetyRings = (t: number): Ring[] => { const k = NINETY.run(t), at = NINETY.at(k), one = (i: number) => `\u00b7${NINETY.pairs[i]![1]}`, gap = k < 89 ? NINETY.at(k + 1) - at : 1, u = k < 3 ? clamp((t - at) / Math.min(0.24, gap * 0.8)) : 1; return [{ z: -NINETY.y / 100 + (k === 0 ? 5.5 : 1.3) * (1 - u) * (1 - u), show: t > at ? 1 : 0, fill: 1, lit: 0.22 + 0.9 * fade(t, at + (k < 3 ? 0.2 : 0), 7) + 0.8 * fade(t, NINETY.end, 1.6), red: 0, turn: 0, kind: 3, name: [one(k), 1], key: [0, 0, 0, 0], value: [0, 0, 0, 0] }] }
/** The key of rabbit stays. Its value runs out, and the value of fox comes in. */
function onlyRings(t: number): Ring[] {
    const gone = clamp((t - ONLY.out) / 0.7), u = clamp((t - ONLY.in) / 0.65), w = 1 - u ** 1.7, shine = Math.max(span(t, ONLY.go, ONLY.write + 0.8, 0.3), span(t, ONLY.take, cue('again 0')))
    const out: Ring[] = [0, 1, 2, 4, 5].map((i): Ring => ({ z: Z(i), show: i === 5 ? 0.55 : 1, fill: i === 5 ? 0 : 1, lit: 0, red: 0, turn: 0, ...nums(KEYS[i]!, VALUES[i]!) }))
    out.push({ z: Z(3), show: 1, fill: 1, half: -1, lit: 0.08, litK: 0.35 * span(t, ONLY.out, ONLY.in + 0.4), red: 0, turn: 0, ...nums(KEYS[3]!, VALUES[3]!) })
    if (gone < 1) out.push({ z: Z(3) - 0.4 * gone * gone, dx: 7.5 * gone * gone, dy: -1.2 * gone, show: 1, fill: 1, half: 1, lit: 0.1, red: 0, turn: 0, ...nums(KEYS[3]!, VALUES[3]!) })
    if (t > ONLY.in) out.push({ z: Z(3) + 0.2 * w, dx: 2.8 * w, dy: -10 * w, show: 1, fill: 1, half: 1, lit: 0.1 + (u >= 1 ? 1.6 * fade(t, ONLY.in + 0.65, 1.6) : 0.3), litV: 0.2 + 1.1 * shine, red: 0, turn: 0, ...nums(KEYS[3]!, FOX.value) })
    const q = QUERY.map((v) => v / 2.4), ask = span(t, ONLY.go - 0.3, ONLY.write + 1.2, 0.25), got = t > ONLY.write - 0.3, v = FOX.value.map((x) => x / 0.22)
    if (ask > 0.01) out.push({ z: Z(5), show: ask, fill: 1, lit: 0.9, red: 0, turn: t * 0.3, wide: 0.70, kind: got ? 2 : 1, key: got ? v : q, value: got ? v : q })
    return out
}
/** The cache is emptied: ring after ring, from the first one. */
const DRAIN = (i: number) => POUR.from + i * 0.16
const emptyRings = (t: number): Ring[] => [0, 1, 2, 3, 4, 5].map((i): Ring => ({ z: Z(i), show: 1 - 0.75 * go(t, DRAIN(i) + 0.5, 0.5), fill: 1 - clamp((t - DRAIN(i)) / 0.8), lit: 0.30 * (1 - go(t, DRAIN(i), 0.8)), red: 0, turn: 0, ...nums(KEYS[i]!, VALUES[i]!) }))
export const smallRings = (t: number): Ring[] => (t < KEEP0 ? lookRings(t) : t < TEST0 ? keptRings(t) : t < CUTS.ninety ? testRings(t) : t < CUTS.only ? ninetyRings(t) : t < cue('again 0') + 1 ? onlyRings(t) : emptyRings(t))
/** The top of the model, how bright it is, and how far its light runs round. */
export const smallModel = (t: number): [number, number, number] => {
    if (t > CUTS.ninety && t < CUTS.only) { const on_ = span(t, NINETY.at(0), NINETY.end + 0.2); return [-NINETY.y / 100 - 1.05, 0.6 + 0.7 * on_, on_] }
    const n = t > TEST0 ? 6 : t > K.keeps - 0.3 ? 6 + [1, 2, 3].reduce((s, k) => s + go(t, K.one[k]! - 0.32, 0.22), 0) : t > BUILT[0]!.from ? 6 + [1, 2, 3].reduce((s, k) => s + go(t, BUILT[k]!.from - 0.12, 0.2), 0) - 3 * go(t, K.keeps - 0.95, 0.6) : 6
    const works = Math.max(span(t, cue('look 0 writes') - 0.2, cue('look 1') - 0.4), span(t, S.make, S.into + 1.2), span(t, S.q - 1.2, S.q + 1.2), span(t, S.lead, S.word + 1.2), t > K.said[0]! - 0.3 && t < TEST0 ? 1 : 0, span(t, FOXED - 1.6, FOXED + 1.4), span(t, ONLY.go - 0.2, ONLY.write + 1.2), 0.6 * span(t, SAME, cue('cost 4')))
    return [Z(0) - 0.72 * (n - 1) - 0.36, 0.45 + 0.9 * works, works]
}
/** A ring of light runs down the shaft when a ring locks. */
export const smallBand = (t: number): [number, number, number, number] => { let out: [number, number, number, number] = [0, 0, 1, 0]; for (const [at, z] of [[FOXIN, Z(3)], [ONLY.in + 0.65, Z(3)]] as const) { const u = t - at; if (u > 0 && u < 1.2) out = [z - 0.1 - 3.2 * u, 3.6 * Math.exp(-u * 1.8), 0.26 + 0.45 * u, 0] } return out }
// ── Question three ──────────────────────────────────────────────────────────
export const SIX = [0.45, 3.15, 2.48, 0.335] as const
export const Z3 = (i: number) => -A_.y(i) / 100
const RULE8 = cue('again 8') - 0.5
/** How far a change is in ring i: after Her only the last one, after Anna one after the other. */
const flipAt = (i: number, t: number): number => t < D_.now - 0.2 ? (i === 5 ? (t < D_.back ? clamp((t - D_.her) / 0.6) : 1 - clamp((t - D_.back) / 0.6)) : 0) : t < D_.rule ? clamp((t - waveAt(i)) / 0.6) : 1 - clamp((t - D_.rule - i * 0.05) / 0.6)
export const readable = (t: number): boolean => t > DIGITS.her.from && t < DIGITS.until
const near_ = (t: number): boolean => t > DIGITS.her.from && t < DIGITS.her.to || t > DIGITS.anna.from && t < DIGITS.anna.to
export const zmid = (Z3(2) + Z3(3)) / 2
const ZD = (t: number, i: number): number => (near_(t) ? zmid + (2.5 - i) * DIGITS.pitch : Z3(i))
export const changeDigits = (t: number) => [0, 1, 2, 3, 4, 5].map((i) => [DIGIT.text[i]!, t < D_.now - 0.2 && i === 5 ? DIGIT.her[5]! : DIGIT.anna[i]!] as const)
const NAMED = TOKENS.map((one) => (one.dot ? '\u00b7' : '') + one.text)
export const NAMES = [...ANIMALS.map((x) => `\u00b7${x}`), ...ANIMALS, '\u00b7rabbit', '\u00b7fox'], NAMES3 = [...NAMED, 'Anna', '\u00b7Her']
export function changeRings(t: number): Ring[] {
    const made = [D_.makes + 0.1, D_.makes + 0.55, D_.makes + 1.0, cue('again 0 all before') + 0.95, D_.never + 1.75, D_.never + 2.1]
    return Array.from({ length: 6 }, (_, i): Ring => {
        if (t > RULE8) return { z: Z3(i), show: i < 3 ? 1 : 0.35, fill: i < 3 ? 1 : 0, lit: i < 3 ? 0.06 + 0.8 * fade(t, D_.carry + i * 0.12, 0.9) : 0, red: 0, turn: 0, ...nums(KEYS[i]!, VALUES[i]!) }
        let fill = 1, lit = 0.06, red = 0, turn = 0, show = 1, crack = 0, set = nums(KEYS[i]!, VALUES[i]!)
        if (t < D_.makes - 0.35) lit = 0.45 * fade(t, cue('again 0 the K') - 0.1, 0.9) + 0.06
        else if (t < D_.her - 0.2) { fill = clamp((t - made[i]!) / 0.5); lit = 0.9 * fade(t, made[i]! + 0.3, 1.8) }
        const u = t > D_.now - 0.2 && t < D_.rule ? clamp((t - waveAt(i)) / 0.6) : t >= D_.rule ? 1 - clamp((t - D_.rule - i * 0.05) / 0.6) : 0
        if (u > 0) { turn = TAU * ease(u); if (u > 0.5) { const more_ = ANNA[i]!; set = nums(more_.key_paper, more_.value) } }
        if (t > waveAt(i) && t < D_.rule) { red = fade(t, waveAt(i) + 0.25, 3.4) * ease((t - waveAt(i)) / 0.12) || ease((t - waveAt(i)) / 0.12) * (t < waveAt(i) + 0.25 ? 1 : 0); lit += 0.35 * red }
        // Her: only the last ring turns.
        if (i === 5) { const h = t < D_.back ? clamp((t - D_.her) / 0.6) : 1 - clamp((t - D_.back) / 0.6); if (t < D_.now - 0.3 && h > 0) { turn = TAU * ease(h); if (h > 0.5) set = nums(HER.key_paper, HER.value); lit += 0.5 * fade(t, D_.her + 0.3, 1.2) } }
        // Rabbit becomes fox: from there on the rings break, and are made again.
        if (i > 2 && t > D_.from - 0.3) { const b = D_.from + 0.02 + (i - 3) * 0.05, again = D_.make + (i - 3) * 0.16; crack = clamp((t - b + 0.2) / 0.18) * (t < b ? 1 : 0); show = t < b ? 1 : t < again ? 0 : 1; if (t >= again) { fill = clamp((t - again) / 0.4); lit = 0.9 * fade(t, again + 0.3, 1.1) + 0.1; const row = more.fox[i]!; set = nums(row.key_paper, row.value) } }
        else if (t > D_.rule + 0.8) lit += 0.4 * span(t, on('again.rule'), D_.fox, 0.3)
        if (readable(t)) { turn = 0; if (t < D_.rule && t > waveAt(i)) red = Math.max(red, 0.22); lit += near_(t) && t < D_.back ? 0.55 * fade(t, on('again.zero') + 0.1 + i * 0.36, 2.2) * (i < 5 ? 1 : 0) : 0 }
        const f = flipAt(i, t), name: Ring['name'] = readable(t) ? [NAMED[i]!, 1, t < D_.now - 0.2 ? (i === 5 ? '\u00b7Her' : NAMED[i]!) : i === 0 ? 'Anna' : NAMED[i]!, (i === 5 && t < D_.now - 0.2) || (i === 0 && t > D_.now - 0.2) ? ease(f) : 0] : undefined
        return { z: ZD(t, i), show, fill, lit, red, turn, crack, flip: f, ...(name ? { name } : {}), ...set }
    })
}
export const changeModel = (t: number): [number, number, number] => { const works = Math.max(span(t, D_.makes - 0.3, D_.never + 2.8), span(t, D_.make - 0.3, D_.make + 1.4), span(t, D_.her - 0.1, D_.her + 0.8)); return [ZD(t, 5) - 0.46, 0.4 + 0.8 * works, works] }
export const changeBand = (t: number): [number, number, number, number] => { const z = on('again.zero') + 0.1; if (t > z - 0.2 && t < z + 2.0) { const v = (t - z) / 0.36; return [ZD(t, 0) - (ZD(t, 0) - ZD(t, 1)) * v, 0.42 * clamp((t - z + 0.2) * 5) * clamp((4.6 - v) * 2), 0.16, 0] } const u = t - waveAt(0); return u < 0 || u > 2.8 ? [0, 0, 1, 1] : [ZD(t, 0) + 0.3 - (ZD(t, 0) - ZD(t, 5)) / 5 * (u / D_.wave), 0.9 * clamp(u * 6) * clamp((2.6 - u) * 2), 0.24, 1] }
// ── Splinters ───────────────────────────────────────────────────────────────
const onRing = (s: number, z: number, [cx, ro, ri]: readonly number[]): V3 => { const a = rnd(s, 1) * TAU, r = ri! + (ro! - ri!) * rnd(s, 2); return [cx! + r * Math.cos(a), R + r * Math.sin(a), z + (rnd(s, 3) - 0.5) * 0.5] }
const WARMG: V3 = [1.6, 0.70, 0.16], COOL: V3 = [0.30, 1.05, 1.25], CLEAR: V3 = [0.75, 1.1, 1.15]
interface Blow { t: number; z: readonly number[]; many: number; size: readonly number[]; stack?: number; cold?: boolean }
const rows = (n: number, from = 0) => Array.from({ length: n }, (_, i) => Z(i + from))
const BLOWS: Blow[] = [{ t: K.none, z: rows(6), many: 80, size: SMALL }, ...BUILT.map((p, k) => ({ t: p.to, z: rows(PASSES.none[k]!), many: [90, 100, 120, 190][k]!, size: SMALL, stack: k })), { t: SHATTER, z: [Z(3)], many: 70, size: SMALL, cold: true }], BLOWS3: Blow[] = [{ t: D_.from + 0.02, z: [Z3(3), Z3(4), Z3(5)], many: 110, size: SIX }]
const blown = (blows: readonly Blow[], eye: (t: number) => V3) => (t: number): Piece[] => {
    const out: Piece[] = []
    for (const [k, b] of blows.entries()) {
        const u0 = t - b.t
        if (u0 < 0 || u0 > 1.9) continue
        const e = eye(b.t + 0.6), n = b.z.length
        for (let i = 0; i < b.many; i++) {
            const u = u0 - (i % n) * 0.034; if (u < 0) continue
            const s = k * 211 + i, p = onRing(s, b.z[i % n]!, b.size), side: V3 = [p[0] - b.size[0]!, p[1] - R, 0], kind = i % 10, col = b.cold ? ICE : kind % 3 === 0 ? CLEAR : side[0] < 0 ? WARMG : COOL, big = 0.13 + 0.36 * rnd(s, 4) ** 2
            let at: V3, a = Math.min(1, u * 20)
            if (kind < 5 && b.stack !== undefined) { const r = s % n, end = brick(true, b.stack, r) - b.t, v = clamp((u - 0.10) / Math.max(0.15, end - 0.10)), w = ease(v); if (u > end) continue; const q: V3 = [p[0] + side[0] * 0.9 * u, p[1] + side[1] * 0.9 * u - 1.6 * u, p[2] + (0.6 + 1.5 * rnd(s, 5)) * u - 2.2 * u * u], to: V3 = [STACK.x[b.stack]! / 100 + (rnd(s, 6) - 0.5) * 0.7, R - 0.35, -STACK.y(r) / 100]; at = [q[0] + (to[0] - q[0]) * w, q[1] + (to[1] - q[1]) * w - 1.4 * w * (1 - w), q[2] + (to[2] - q[2]) * w + 1.2 * w * (1 - w)] }
            else if (kind < 8 && !(b.cold && kind > 1)) { const T = 0.7 + 0.8 * rnd(s, 7), v = u / T; if (v > 1.02) continue; const w = Math.pow(v, 1.15), to: V3 = [e[0] + (rnd(s, 8) - 0.5) * 5, e[1] - 1.5, e[2] + (rnd(s, 9) - 0.5) * 3.2]; at = [p[0] + (to[0] - p[0]) * w, p[1] + (to[1] - p[1]) * w, p[2] + (to[2] - p[2]) * w + 0.8 * v * (1 - v)] }
            else { at = [p[0] + side[0] * (0.8 + 1.4 * rnd(s, 10)) * u, p[1] + side[1] * (0.8 + 1.4 * rnd(s, 11)) * u - 0.8 * u, p[2] + (1.2 + 2.2 * rnd(s, 12)) * u - 4.4 * u * u]; a *= clamp((1.6 - u) / 0.5) }
            { const now = eye(t); a *= clamp((Math.hypot(at[0] - now[0], at[1] - now[1], at[2] - now[2]) - 4.5) / 3.5) }
            out.push({ at, ...spin(rnd(s, 13) * 6 + u * (3 + 8 * rnd(s, 14)), rnd(s, 15) * 6 + u * (2 + 7 * rnd(s, 16))), size: big, a, color: col, seed: rnd(s, 17) * 9 })
        }
    }
    return out
}
export const smallPieces = (eye: (t: number) => V3) => blown(BLOWS, eye)
export const changePieces = (eye: (t: number) => V3) => blown(BLOWS3, eye)
// ── The labels of paper, and K and V ────────────────────────────────────────
export const TAGS = { words: TOKENS.map((one) => (one.dot ? '\u00b7' : '') + one.text), at: (t: number) => Array.from({ length: 6 }, (_, i) => [1.50 * go(t, S.behind + i * 0.06, 0.7), go(t, S.tag + i * 0.07, 0.3) * (1 - go(t, S.behind + 0.9 + i * 0.05, 0.35)), Z(i)]).flat() }
export const KV: [readonly string[], (i: number, t: number) => FlyPose | null, (s: string) => number, 'sans'] = [['K', 'V'], (i, t) => { const at = i === 0 ? K.k : K.v, a = span(t, at - 0.1, K.now - 0.3, 0.3); return a < 0.01 ? null : { at: at3(i === 0 ? -0.62 : 0.62, SMALL[1] + 0.35, Z(2.5)), right: [1, 0, 0], up: [0, 0, 1], size: 1.15 + 0.25 * fade(t, at - 0.1, 4), a, glow: 0.9 + 1.6 * fade(t, at - 0.1, 2) } }, () => 75, 'sans']
// ── What happens to a thing, and light on the cliff ─────────────────────────
export const wellFx = (of: string, t: number): Fx | undefined => {
    if (/^mk(\.|$)/.test(of)) return { cast: go(t, S.cast, 1.0) }
    if (/^mv(\.|$)/.test(of)) return { cast: -go(t, S.cast + 0.15, 1.0) }
    if (of === 'wa') { const u = (t - ONLY.write - 0.05) / 0.6; return { write: clamp(u), hot: 1.6 * Math.exp(-Math.max(0, u - 0.6) * 1.8) } }
    if (of === 'wrote') { const u = t - S.word; return { hot: 1.4 * Math.exp(-Math.max(0, u) * 1.5) } }
    if (of === 'fox') { const u = (t - FOXED - 0.05) / 0.75; return { write: clamp(u), hot: 2.0 * Math.exp(-Math.max(0, u - 0.6) * 1.6) } }
    return undefined
}
export const wellExtra = (t: number): Extra[] => {
    const out: Extra[] = [], halo = (x: number, y: number, w: number, h: number, a: number, color: V3, reach = 1.6) => { if (a > 0.01) out.push({ kind: 'halo', x: x / 100, y: -y / 100, w: w / 200, h: h / 200, color, a, reach }) }
    const cast = span(t, S.cast, S.into + 0.3); halo(490, -92, 660, 110, 0.30 * cast, [1, 0.55, 0.12], 1.1); halo(490, 106, 720, 110, 0.26 * cast, [0.15, 0.8, 0.95], 1.1)
    if (t > S.word && t < KEEP0) halo(WROTE.x, WROTE.y, 560, 190, (2.4 * fade(t, S.word, 2.4) + 0.35) * (1 - go(t, cue('look 8') - 0.3, 0.4)), [1, 0.72, 0.4], 2.4)
    const fox = FOXED; if (t > fox && t < CUTS.ninety) halo(560, -20, 600, 260, 2.2 * fade(t, fox, 2.2) + 0.5, [1, 0.62, 0.3], 2.4)
    if (t > ONLY.write && t < cue('again 0')) halo(600, -50, 480, 210, 2.0 * fade(t, ONLY.write, 2.2) + 0.4, [1, 0.62, 0.3], 2.2)
    BUILT.forEach((_, k) => { const a = brick(true, k, 0), u = t - a; if (u > -0.1 && u < 1) halo(STACK.x[k]!, STACK.y(PASSES.none[k]! / 2), 90, PASSES.none[k]! * 62, 0.5 * Math.exp(-Math.max(0, u) * 3), [0.6, 0.9, 0.8], 1.0) })
    return out
}
export const changeExtra = (t: number): Extra[] => (t > D_.never && t < D_.never + 1.6 ? [{ kind: 'halo', x: BLIND.x / 100, y: -(BLIND.y + 40) / 100, w: 1.2, h: 0.15, color: [1, 0.55, 0.15], a: 0.9 * clamp((t - D_.never - 0.2) / 0.2) * (1 - clamp((t - D_.never - 1.4) / 0.2)), reach: 0.8 }] : [])
// ── The air ─────────────────────────────────────────────────────────────────
/** A light for each of the 128 queries: it starts at the newest token, goes to its ring, and comes back into the word. */
const THE = P(SEC.block + 60, SEC.y(5), 0.5), OURS_ = LIGHTS.findIndex((l) => l.ours)
const queries: Emitter = { n: 128, from: S.end, to: S.word + 0.2, at: (i, t) => {
    const l = LIGHTS[i]!, start = i === OURS_ ? S.others : S.others + (i % 37) * 0.022, back = S.lead + 0.15 + (i % 29) * 0.03, a = TAU * l.turn + 0.22 * (t - start), ring = at3(a, SMALL[1] + 0.14, Z(l.r) + 0.18 * (rnd(i, 3) - 0.5)), u = ease((t - start) / 0.95), v = ease((t - back) / (S.word - back))
    if (t < start) return null
    const bow = (p: V3, q: V3, e: number, h: number): V3 => { const k = 4 * e * (1 - e); return [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e - 1.8 * k * h, p[2] + (q[2] - p[2]) * e + 0.7 * k * h] }
    const p = v > 0 ? bow(ring, P(WROTE.x + (rnd(i, 5) - 0.5) * 460, WROTE.y + (rnd(i, 6) - 0.5) * 130, 0.5), v, 0.6 + rnd(i, 7)) : bow(THE, ring, u, 0.5 + rnd(i, 4)), big = 0.055 + 0.075 * l.v / 100
    return { at: p, light: (l.ours ? [3.6, 2.6, 1.6] : [2.6, 1.4, 0.40]) as unknown as V3, size: big * (l.ours ? 1.5 : 1) }
} }
const value3 = (i: number, spread = 1): V3 => at3(0.35 + 2.3 * rnd(i, 1) * spread, SMALL[1] - 0.3, Z(3) + (rnd(i, 2) - 0.5) * 0.4), low3 = (i: number): V3 => at3(rnd(i, 3) * TAU, SMALL[1] * 0.70, Z(5) + 0.1), lock = (t: number, z: number): Emitter => burst(t, 240, (i): V3 => { const a = rnd(i, 1) * TAU; return [SMALL[0] + 2.8 * Math.cos(a), R + 2.8 * Math.sin(a), z - 0.25] }, { speed: 2.2, up: [0, 0, 0.5], g: [0, 0, -2.4], color: GOLD, life: 1.1, size: 0.022 })
const slot3 = (i: number): V3 => at3(rnd(i, 1) * 2.2 - 1.1, SMALL[1], Z(5) - 0.6), cells = (v: readonly number[], m: number) => (k: number): V3 => { const x = clamp(Math.abs(v[k % 4]!) / m), g = 0.5 + 2.0 * x; return v[k % 4]! > 0 ? [g * 0.15, g * 1.2, g * 1.3] : [g * 0.2, g * 0.35, g * 1.8] }
export const smallAir: Emitter[] = [
    motes(170, [-9, 10, -5], [9, 24, 4.2], [0.9, 0.85, 0.66], 0.016, () => 0.5, 31),
    // What the model writes comes out of its slots.
    ...([[cue('look 0 a word or'), 480, -240], [cue('look 0 part of'), 330, -20], [cue('look 0 part of') + 0.28, 690, -20]] as const).flatMap(([at, x, y]) => [stream(at - 0.5, at, 80, slot3, within(x, y, 300, 110), { color: () => GOLD, life: 0.6, bow: [0, -1.2, 0.6], arrive: true, size: 0.032 }), burst(at + 0.05, 130, within(x, y, 360, 120), { speed: 2.6, g: [0, 0, -3.5], color: GOLD, life: 1.0, size: 0.024 })]),
    ...FELL.flatMap((at, i) => [burst(at + 0.16, 60, within(SEC.block, SEC.y(i) + 28, 190, 16), { speed: 1.3, g: [0, 0, -2.2], color: DUST, life: 1.2, size: 0.02 }), burst(at + 0.7, 70, (k): V3 => at3(rnd(k, 1) * TAU, SMALL[1], Z(i)), { speed: 0.8, g: [0, 0, -1], color: [0.5, 0.9, 0.95], life: 0.8, size: 0.016 })]),
    // Two lists: numbers stream out of the token, are cast in glass, and go into the ring.
    stream(S.key - 0.2, S.key + 0.7, 110, within(250, -296, 280, 60), within(490, -92, 620, 90), { color: (k) => (KEYS[3]![k % 4]! > 0 ? [2.6, 0.9, 0.15] : [0.2, 0.7, 2.4]), life: 0.6, bow: [0, -0.8, 0.1], arrive: true, size: 0.026 }), stream(S.value - 0.2, S.value + 0.7, 110, within(250, -296, 280, 60), within(490, 106, 680, 90), { color: (k) => (VALUES[3]![k % 4]! > 0 ? [2.6, 0.9, 0.15] : [0.2, 0.7, 2.4]), life: 0.7, bow: [0, -1.0, 0.1], arrive: true, size: 0.026 }),
    embers(S.cast, S.cast + 1.0, 150, within(490, -60, 660, 60), { color: AMBER, rise: [0, -0.4, 1.2], life: 0.9, size: 0.024 }), embers(S.cast + 0.15, S.cast + 1.1, 150, within(490, 140, 700, 60), { color: TEAL, rise: [0, -0.4, 1.0], life: 0.9, size: 0.024 }), burst(S.into + 0.75, 260, (k): V3 => onRing(k, Z(3), SMALL), { speed: 2.4, g: [0, 0, -2], color: (k) => (k % 2 ? AMBER : TEAL), life: 1.1, size: 0.022 }),
    // The query and the keys.
    stream(S.q - 0.7, S.q + 0.1, 170, within(SEC.block + 60, SEC.y(5), 120, 50), low3, { color: () => GOLD, life: 0.7, bow: [0, -1.4, 0.2], arrive: true }), burst(S.q, 240, low3, { speed: 2.4, g: [0, 0, -2], color: GOLD, life: 1.2, size: 0.022 }),
    ...SHARES.map((v, i) => burst(PASS(i), Math.round(24 + v * 2), (k): V3 => at3(-0.3 - 2.4 * rnd(k + i * 9, 1), SMALL[1], Z(i)), { speed: 1.2 + v / 60, g: [0, 0, -2], color: GOLD, life: 0.9, size: 0.020 })),
    burst(S.rab, 360, (k): V3 => at3(-0.2 - 2.6 * rnd(k, 1), SMALL[1], Z(3)), { speed: 4.0, g: [0, 0, -2.5], color: WARM, life: 1.6, size: 0.032 }), embers(S.rab - 0.1, S.only + 0.4, 220, (k): V3 => at3(-0.2 - 2.6 * rnd(k, 1), SMALL[1], Z(3) + 0.2), { rise: [0.1, -0.5, 1.7], life: 1.7, size: 0.032 }),
    ...SHARES.map((v, i) => stream(i === 3 ? S.home : S.home + 0.3, S.end - 0.2, Math.max(4, Math.round(v * 4.4)), (k): V3 => { const p = value3(k + i * 31); return [p[0], p[1], p[2] + Z(i) - Z(3)] }, low3, { color: cells(VALUES[i]!, 0.22), life: 1.15, bow: [0.2, -1.1, 0.1], jitter: 0.14, size: 0.036 })),
    queries, burst(S.word, 460, within(WROTE.x, WROTE.y, 560, 180), { speed: 5.0, g: [0, 0, -3], color: WARM, life: 1.5, size: 0.034 }),
    burst(S.keys, 200, (k): V3 => at3(-0.3 - 2.4 * rnd(k, 1), SMALL[1], Z(k % 6)), { speed: 1.4, g: [0, 0, -1.5], color: AMBER, life: 1.0, size: 0.02 }), burst(S.values, 200, (k): V3 => at3(0.3 + 2.4 * rnd(k, 1), SMALL[1], Z(k % 6)), { speed: 1.4, g: [0, 0, -1.5], color: TEAL, life: 1.0, size: 0.02 }),
    // Break, build and lock.
    ...BLOWS.map((b, k) => burst(b.t, b.many * 3, (i): V3 => onRing(i + k * 999, b.z[i % b.z.length]!, SMALL), { speed: 2.6 + b.many / 70, g: [0, 0, -3], color: (i) => (b.cold ? ICE : i % 3 === 0 ? [1.2, 1.5, 1.5] : i % 3 === 1 ? [2.2, 0.9, 0.2] : [0.4, 1.4, 1.7]), life: 1.7, size: 0.017 })),
    { ...motes(300, [-6, 18, -4.8], [2, 24, 4], [0.8, 1.0, 0.95], 0.018, (_, t) => (0.35 * clamp((t - K.none) / 0.4) + 0.65 * clamp((t - K.lost) / 0.4)) * (1 - clamp((t - K.keeps - 0.4) / 1.6)), 9, [0.02, -0.02, -0.12]), from: K.none, to: K.keeps + 2.2 },
    ...BUILT.flatMap((_, k) => Array.from({ length: PASSES.none[k]! }, (_, i) => burst(brick(true, k, i), 14, within(STACK.x[k]!, STACK.y(i), 96, 54), { speed: 1.4, g: [0, 0, -2], color: TEAL, life: 0.7, size: 0.018 }))),
    ...[1, 2, 3].flatMap((k) => [lock(K.one[k]!, Z(5 + k)), lock(K.again[k - 1]!, Z(5 + k))]), lock(FOXIN, Z(3)),
    // The test.
    { ...motes(140, [SMALL[0] - 3, 19, Z(3) - 0.5], [SMALL[0] + 3, 24, Z(3) + 0.6], ICE, 0.014, (_, t) => clamp((t - FROST) / 0.8) * (1 - clamp((t - SHATTER - 1.0) / 0.8)), 5, [0.05, 0.02, -0.4]), from: FROST, to: SHATTER + 1.8 },
    stream(FOXED - 0.9, FOXED - 0.25, 200, (k): V3 => value3(k), low3, { color: cells(FOX.value, 0.22), life: 0.55, bow: [0.2, -1.0, 0], arrive: true, size: 0.034 }), stream(FOXED - 0.5, FOXED + 0.05, 200, slot3, within(560, -20, 500, 200), { color: () => WARM, life: 0.5, bow: [0, -1.4, 0.4], arrive: true, size: 0.034 }), burst(FOXED, 420, within(560, -20, 600, 250), { speed: 5, g: [0, 0, -2.6], color: WARM, life: 1.6, size: 0.034 }),
    // Ninety lights. Then only the value of fox.
    ...[0, 1, 2].map((i) => lock(NINETY.at(i) + 0.22, -NINETY.y / 100)), ...Array.from({ length: 90 }, (_, i) => burst(NINETY.at(i) + 0.46, 8, within(...NINETY.circle(i), 16, 16), { speed: 1.0, g: [0, 0, -1.6], color: [0.5, 2.2, 1.4], life: 0.6, size: 0.014 })), burst(NINETY.end + 0.4, 500, (k): V3 => P(NINETY.x + NINETY.r * Math.sin(k / 500 * TAU), NINETY.y - NINETY.r * Math.cos(k / 500 * TAU), 0.3), { speed: 1.6, g: [0, 0, -1.2], color: [0.6, 2.4, 1.6], life: 1.3, size: 0.022 }),
    burst(ONLY.out + 0.05, 160, (k): V3 => at3(0.1 + 2.9 * rnd(k, 1), SMALL[1], Z(3)), { speed: 1.0, g: [0, 0, -2], color: TEAL, life: 0.9, size: 0.02 }), burst(ONLY.in + 0.65, 220, (k): V3 => at3(0.1 + 2.9 * rnd(k, 1), SMALL[1], Z(3)), { speed: 1.8, g: [0, 0, -2], color: TEAL, life: 1.0, size: 0.022 }),
    stream(ONLY.go, ONLY.write - 0.15, 200, (k): V3 => value3(k), low3, { color: cells(FOX.value, 0.22), life: 0.5, bow: [0.2, -1.0, 0], arrive: true, size: 0.034 }), stream(ONLY.write - 0.4, ONLY.write + 0.1, 180, slot3, within(600, -50, 400, 160), { color: () => WARM, life: 0.5, bow: [0, -1.4, 0.4], arrive: true, size: 0.034 }), burst(ONLY.write, 320, within(600, -50, 480, 200), { speed: 4, g: [0, 0, -2.6], color: WARM, life: 1.4, size: 0.032 }),
    // The cache is emptied.
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => [-1, 1].map((side) => burst(DRAIN(i) + 0.15, 170, (k): V3 => at3(side * (0.1 + 2.9 * rnd(k + i * 7, 1)), SMALL[1] + 0.1, Z(i)), { speed: 0.7, up: [side * 0.5, -0.4, 0.2], g: [0, 0, -4.2], color: side < 0 ? AMBER : TEAL, life: 1.7, size: 0.028 }))),
]
export const changeAir: Emitter[] = [
    motes(160, [-9, 10, -5], [9, 24, 4.2], [1.0, 0.75, 0.5], 0.016, () => 0.5, 33), ...Array.from({ length: 6 }, (_, i) => burst(waveAt(i) + 0.1, 200, (k): V3 => onRing(k + i * 77, Z3(i), SIX), { speed: 2.3, g: [0, 0, -3], color: (k) => (k % 2 ? RED : [2.6, 1.2, 0.3]), life: 0.9, size: 0.018 })),
    ...[4, 5].map((i) => { const to = (BLIND.y + 14 - A_.y(i)) / (A_.y(3) - A_.y(i)), x = -694 + 406 * to * 0.94; return embers(D_.never + 0.35, D_.never + 1.4, 46, within(x, BLIND.y + 16, 24, 8, 0.2), { color: [3, 1.3, 0.3], rise: [0.5, -0.8, -1.6], life: 0.7, size: 0.02, wander: 0.9 }) }),
    burst(D_.from + 0.02, 330, (i): V3 => onRing(i, Z3(3 + i % 3), SIX), { speed: 4, g: [0, 0, -3], color: (i) => (i % 2 ? [2.2, 0.9, 0.2] : [0.4, 1.4, 1.7]), life: 1.6, size: 0.018 }), ...[3, 4, 5].map((i) => burst(D_.make + (i - 3) * 0.16 + 0.3, 160, (k): V3 => onRing(k, Z3(i), SIX), { speed: 1.6, g: [0, 0, -1.5], color: GOLD, life: 0.9, size: 0.02 })),
    ...Array.from({ length: 18 }, (_, i) => burst(D_.rule + 0.9 + i * 0.012, 12, () => P(-900 + i * 76, A_.y(3) - 48, 0.3), { speed: 1.4, g: [0, 0, -3], color: RED, life: 0.7, size: 0.02 })),
    embers(D_.carry + 0.9, D_.carry + 2.3, 120, (i) => P(-880 + rnd(i, 4) * 1340, A_.y(3) - 48 - 620 * clamp(rnd(i, 5)), 0.3), { color: [2.6, 0.9, 0.3], rise: [0, -0.2, 1.8], life: 1.0, size: 0.022 }),
]
