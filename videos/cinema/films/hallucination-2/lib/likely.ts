// Question one, at the model: words one by one, the options, what likely means, the form of a birthday, the bars, the lottery, Einstein, and the two lines.
import { assert, hash, type Node } from 'vizmatic/stage'
import bars from '../data/bars.json'
import { fall, joined } from './air'
import { cut, mix3, type Leg, type Pose } from './camera'
import { HOURS, hours } from './hours'
import { DRUMS, stay, T as H, TREE } from './hook'
import { keeper } from './keeper'
import { kit, type Item } from './kit'
import { orchard, type V3 } from './orchard'
import { ASK, frame, M14, N25, STUMP, facing, box3, num } from './place'
import { props, word } from './props'
import { slotAt, SLOTM, SLOTM2, slotStrip } from './slot'
import { clamp, cue, go, lerp, row, smooth, snap } from './times'
import { DISK, MONTHS } from './year'

const rnd = (i: number, k: number) => hash(i * 1.37 + k * 17.3, k)
export const S = {
    turn: H.turn, into: cue('likely 0 go') - 0.1, open: cue('likely 0 model') + 0.40, write: [0, 1, 2, 3].map((i) => cue('likely 1 writes') + i * 0.46), many: cue('likely 1 many') - 0.25, some: cue('likely 1 Some') - 0.1, likely: cue('likely 2'), storm: cue('likely 2 after') - 0.15, expect: cue('likely 2 model') - 0.1,
    cake: cue('likely 3') - 0.25, back: cue('likely 3 But') - 0.15, form: cue('likely 3 looks') - 0.75, shine: cue('likely 3 several') - 0.2, bars: cue('likely 4') + 0.1, high: cue('likely 4 July') - 0.1, july: cue('likely 5 July') - 0.35, draw: cue('likely 5 draws') - 0.15, here: cue('likely 5 November') - 0.1,
    day: cue('likely 6 25') - 0.1, tree: cue('likely 6 25') + 0.35, shelf: cue('likely 6 Nothing') + 0.02, ein: cue('likely 7 Albert') - 0.1, only: cue('likely 7 only') - 0.05, right: cue('likely 7 March#2') - 0.05, texts: cue('likely 7 many'), same: cue('likely 8') - 0.15, sure: cue('likely 8 sound'), hills: cue('likely 9 Compare') - 0.15, carry: cue('points 0') - 0.15, end: cue('points 0') - 0.1,
}
// ── The numbers: both ways of writing the date are added, as in data/bars.py ─
const both = (bars as Record<string, { both: Record<string, number> }>)['Marla Quenderby']!.both
export const OPTIONS = MONTHS.map((m) => [m, both[m]!] as const).sort((a, b) => b[1] - a[1])
const TOP = OPTIONS.slice(0, 5).map(([m, v]) => [m, Math.round(v)] as const)
assert(`bars with the names of the months; ${TOP.map(([m, v]) => `${m} ${v} %`).join(', ')}` === row('likely.bars').text, 'the bars are not those of the label')
assert((bars as Record<string, { both: Record<string, number> }>)['Albert Einstein']!.both['March']! > 99.5, 'March for Einstein')
const REST = 100 - TOP.reduce((a, b) => a + b[1], 0), MONTH_OF: number[] = [...TOP.flatMap(([, v], k) => Array.from({ length: v }, () => k)), ...Array.from({ length: REST }, (_, i) => (i < 5 ? 5 : i < 7 ? 6 : 7 + (i - 7)))]
assert(MONTH_OF.length === 100, 'the 100 tickets')

// ── The place of things at the model. We look from the east: u goes to the right, v to us, z up ─
const E = (u: number, v: number, z: number): V3 => [v, u, z], YAW = Math.PI / 2, PX = 1 / 467, C0 = -0.25, TOPZ = 1.96, CAP = 51.5 * PX, CAPD = 60 * PX, PAD = 0.045, GAP = 0.014, V0 = 5.2
const line = (words: readonly string[], date: readonly string[]) => { let u = C0 - 905 * PX; const at = (w: string, cap: number) => { const half = word(w, cap) / 2 + PAD, c = u + half; u += 2 * half + GAP; return { w, cap, u: c, half } }; return [...words.map((w) => at(w, CAP)), ...date.map((w) => at(w, CAPD))] }
const MW = [['Marla', "Quenderby's", 'birthday', 'is'], ['November', '25']] as const, EW = [['Albert', "Einstein's", 'birthday', 'is'], ['March', '14']] as const
for (const [id, l] of [['likely.text', MW], ['likely.ein', EW]] as const) assert(l[0].join(' ') === row(id).text, `the line of ${id}`)
/** The width of a word is known when the film is made, and not before. */
const later = <V>(make: () => V): (() => V) => { let v: V | undefined; return () => (v ??= make()) }
const mline = later(() => line(...MW)), eline = later(() => line(...EW))
const barU = (k: number): number => C0 + (k < 5 ? -3.62 + 1.27 * k : 2.75 + 0.26 * (k - 5)), UNIT = 0.0913, FOOT = 0.7, barH = (p: number, k: number): number => (k < 5 ? FOOT : 0) + UNIT * p
const block = (q: { w: string; cap: number; u: number; half: number }, o: Partial<Item> = {}, v = V0, dz = 0): Item => ({ tone: 'block', at: E(q.u, v, TOPZ + 0.128 + dz), half: [q.half, 0.10, 0.125], yaw: YAW, word: q.w, cap: q.cap, ...o })
/** The carry-over: two lines on one block. */
export const KEEP = ['a likely birthday,', 'true or not']
assert(KEEP.join(' ') === row('likely.keep').text, 'the block that is carried')
export const keepBlock = (o: Partial<Item>): Item => ({ tone: 'block', at: [0, 0, 0], half: [word(KEEP[0]!, 0.173) / 2 + 0.12, 0.13, 0.42], word: KEEP[0]!, word2: KEEP[1]!, cap: 0.173, ...o })
export const STAGE_WORDS = [...new Set([...MW.flat(), ...EW.flat()]), ...MONTHS.filter((m) => m !== 'November' && m !== 'March'), ...TOP.map(([, v]) => `${v} %`), '100 %', ...ASK, ...KEEP, '14 March', "Albert Einstein's", "Marla Quenderby's", 'birthday is March 14', 'birthday is November 25', 'guesses', 'If you do not know,', 'say "I do not know".', 'Answer from the page and', 'copy the sentence that says so.', ...row('source.page').text.slice(10).split(/(?<=\.) /)]
assert(STAGE_WORDS.length === new Set(STAGE_WORDS).size, 'a word is there two times')

const F1 = frame(N25), F14 = frame(M14), CARRY = (t: number): number => 78 + 10 * clamp((t - S.carry) / (S.end - S.carry + 0.6)), carried = (t: number): V3 => frame(CARRY(t)).by(-3.1, 0, 1.22), carryYaw = (t: number): number => { const a = frame(CARRY(t)).tan; return Math.atan2(-a[0], a[1]) }
/** The line of blocks at a time. */
function rowOf(t: number): Item[] {
    // A thin rail on two thin posts: it does not hide the slots of the drum.
    const out: Item[] = t < snap(S.write[0]! - 0.45) ? [] : [{ tone: 'graphite', at: E(C0, V0 - 0.04, TOPZ - 0.02), half: [2.12, 0.16, 0.018], yaw: YAW, lit: 0.3 }, ...[-2.1, 2.1].map((x): Item => ({ tone: 'graphite', at: E(C0 + x, V0 - 0.04, TOPZ / 2 - 0.02), half: [0.022, 0.022, TOPZ / 2], yaw: YAW }))]
    if (t < S.same + 0.6) {
        mline().slice(0, 4).forEach((q, i) => {
            const a = S.write[i]!, u = go(t, a - 0.1, 0.55), f = go(t, S.ein + i * 0.09, 0.5); if (u <= 0.01) return
            const now = f < 0.5 ? q : eline()[i]!; out.push(block({ ...now, u: f < 0.5 ? q.u : lerp(q.u, eline()[i]!.u, (f - 0.5) * 2), half: f < 0.5 ? q.half : now.half }, { pitch: Math.PI * (f < 0.5 ? f : f - 1), lit: 0.5 * (go(t, a, 0.2) - go(t, a + 0.6, 0.6)) }, lerp(3.4, V0, u), 0.35 * Math.sin(Math.PI * u) - 0.8 * (1 - u)))
        })
        // The form of a date: a place for a month, and a place for a number.
        const f = go(t, S.form, 0.8), e = go(t, S.ein - 0.6, 0.3), line_ = e < 0.5 ? mline() : eline(), month = line_[4]!, day = line_[5]!
        if (f > 0.01) {
            const spin = go(t, S.shine, 0.2) * (1 - go(t, S.bars - 0.4, 0.3)), k = Math.floor((t - S.shine) / 0.24) % 5, name = TOP[((k % 5) + 5) % 5]![0], rise = -1.1 * (1 - f) + 0.3 * Math.sin(Math.PI * f)
            for (const q of [month, day]) out.push({ tone: 'socket', at: E(q.u, lerp(2.6, V0 - 0.02, f), TOPZ + 0.128 + rise), half: [q.half, 0.05, 0.13], yaw: YAW, lit: 0.25 + 0.6 * spin * (q === month ? 1 : 0) })
            if (spin > 0.05) out.push({ tone: 'option', at: E(month.u, V0 + 0.07, TOPZ + 0.128), half: [month.half * 0.94, 0.02, 0.105], yaw: YAW, word: name, cap: CAPD * 0.86, lit: 0.95 })
            const lands = (at: number) => go(t, at - 0.25, 0.3)
            if (e < 0.5) { if (t > S.here - 0.25) out.push(block(mline()[4]!, { lit: 0.9 * (go(t, S.here, 0.1) - go(t, S.here + 0.8, 0.8)) }, V0 + 0.06, 1.2 * (1 - lands(S.here)))); if (t > S.day - 0.25) out.push(block(mline()[5]!, { lit: 0.9 * (go(t, S.day, 0.1) - go(t, S.day + 0.6, 0.6)) }, V0 + 0.06, 1.2 * (1 - lands(S.day)))) }
            else { if (t > S.right - 0.65) out.push(block(eline()[4]!, {}, V0 + 0.06, 1.2 * (1 - lands(S.right - 0.4)))); if (t > S.right - 0.3) out.push(block(eline()[5]!, {}, V0 + 0.06, 1.2 * (1 - lands(S.right - 0.05)))) }
        }
    }
    return out
}
/** The twelve months as small doors of light on the rim of the drum: as bright as a month is likely. Then the bars and their plates. */
const DOOR = (m: string): number => { const k = MONTHS.indexOf(m); return (k - 5.5) / 5.5 * 1.12 }
function optionsOf(t: number): Item[] {
    const out: Item[] = [], up = go(t, S.many, 0.9), gone = go(t, S.bars - 0.25, 0.4)
    if (up > 0.01 && gone < 0.99) OPTIONS.forEach(([m, p]) => {
        const k = MONTHS.indexOf(m), th = DOOR(m), come = go(t, S.many + 0.06 * k, 0.6), some = go(t, S.some + 0.04 * k, 0.8), say = m === 'July' ? go(t, S.expect - 0.2, 0.8) * (1 - go(t, S.cake, 0.3)) : m === 'November' ? go(t, S.here - 1.4, 0.4) * (1 - go(t, S.here + 0.3, 0.4)) : 0, bright = clamp(some * (p / 23) ** 0.75, 0, 1), sc = 1 + 0.45 * say, r = 4.05 + 0.6 * say, hw = 0.31 * sc, hh = 0.46 * sc
        out.push({ tone: 'graphite', at: E(r * Math.sin(th), r * Math.cos(th) + 0.02, 1.80 + hh + 0.05), half: [hw + 0.05, 0.05, hh + 0.05], yaw: YAW + th, gone: Math.max(1 - come, gone), group: 1 },
            { tone: 'option', at: E((r + 0.03) * Math.sin(th), (r + 0.03) * Math.cos(th), 1.80 + hh * come + 0.05), half: [hw, 0.04, hh], yaw: YAW + th, word: m, cap: Math.min(0.15 * sc, 1.70 * hw / word(m, 1)), lit: clamp(0.05 + 1.5 * bright + 0.35 * say, 0, 1.6) * (1 + 0.15 * Math.sin(t * 5 + k) * go(t, S.shine, 0.3)), tint: 1 - bright, gone, group: 1 })
    })
    const bar = go(t, S.bars - 0.1, 0.25) * (1 - go(t, S.same, 0.3)); if (bar < 0.01) return out
    const draw = t > S.draw && t < snap(S.shelf + 0.9), only = go(t, S.only, 1.1), p1 = go(t, S.only + 0.35, 2.0)
    OPTIONS.forEach(([, p], k) => {
        if (draw || t >= S.ein - 0.25) return
        const grow = t < S.draw ? go(t, S.bars + 0.10 * (k % 5) + 0.05 * Math.floor(k / 5), 0.9) : 1, h = barH(p, k) * grow * (1 - 0.4 * only), jul = k === 0 ? Math.sin(Math.PI * clamp((t - S.july) / 1.2)) : 0
        out.push({ tone: 'amber', at: E(lerp(barU(k), C0, only), 0.6 + 0.45 * jul, 1.5 + h / 2 - 0.1 * jul), half: [(k < 5 ? 0.40 : 0.085) * (1 - 0.6 * only), 0.20, h / 2], yaw: YAW, pitch: -0.16 * jul, lit: k === 0 ? 0.55 * go(t, S.high, 0.3) * (1 - go(t, S.july + 0.6, 0.5)) : 0, group: 1 })
    })
    TOP.forEach(([m, v], k) => { const f = go(t, S.bars + 0.10 * k, 0.45) * (1 - go(t, S.ein - 0.7, 0.4)); if (f > 0.02) out.push({ tone: 'plate', at: E(barU(k), 1.05, 1.5 + 0.35 * f), half: [0.60, 0.02, 0.34 * f], yaw: YAW, word: m, word2: `${v} %`, cap: Math.min(0.183, 1.10 / word(m, 1)) * f, lit: 0.55, group: 1 }) })
    if (only > 0.01 && t < snap(S.same)) { const h = FOOT + (UNIT * 100) * p1; out.push({ tone: 'amber', at: E(C0, 0.6, 1.5 + h / 2), half: [0.40 + 0.25 * p1, 0.28, h / 2], yaw: YAW, lit: 0.25 * p1, group: 1 }, { tone: 'plate', at: E(C0, 1.05, 1.85), half: [0.62, 0.02, 0.34], yaw: YAW, word: 'March', word2: '100 %', cap: 0.183, lit: 0.55, gone: 1 - go(t, S.only + 0.3, 0.3), group: 1 }) }
    return out
}
/** One percent is one ticket: the bars fall apart into slices, whirl, and one flies out. */
function ticketsOf(t: number): Item[] {
    if (t < S.draw || t > S.shelf + 0.5) return []
    const out: Item[] = [], seen: number[] = []; const win = TOP.slice(0, 3).reduce((a, b) => a + b[1], 0) + 4, second = t > S.here + 1.9
    for (let i = 0; i < 100; i++) {
        const k = MONTH_OF[i]!, n = (seen[k] = (seen[k] ?? -1) + 1), of = MONTH_OF.filter((q) => q === k).length, u = go(t, S.draw + 0.012 * i, 1.1), home: V3 = E(barU(k), 0.6, 1.5 + (k < 5 ? FOOT : 0) + UNIT * (n + 0.5)), a0 = 6.283 * rnd(i, 1), w = t - S.draw, a = a0 + 2.1 * w + 0.9 * Math.min(w, 2) ** 2 * 0.5, r = 0.9 + 2.5 * Math.sqrt(rnd(i, 2)), z = 2.1 + 2.9 * rnd(i, 3) + 0.25 * Math.sin(w * 2 + i), whirl: V3 = [r * Math.cos(a), r * Math.sin(a) - 0.2, z]
        let p = mix3(home, whirl, u), small = u, gone = 0
        const down = second ? 1 - go(t, S.day - 0.75, 0.3) * (1 - go(t, S.day + 0.1, 0.4)) * (i % 2 ? 1 : 0) : go(t, S.here + 0.35 + 0.006 * i, 0.7); p = mix3(p, [p[0] * 0.5, p[1] * 0.5, 0.9], down); gone = smooth((down - 0.75) * 4)
        if (i === win) { const f = go(t, S.here - 1.05, 0.95); p = mix3(p, E(mline()[4]!.u, V0 + 0.2, TOPZ + 0.3), f); p = [p[0], p[1], p[2] + 1.0 * Math.sin(Math.PI * f)]; gone = t > S.here - 0.1 ? 1 : 0; small = 1 }
        out.push({ tone: 'amber', at: p, half: [lerp(k < 5 ? 0.40 : 0.085, 0.19, small), lerp(0.20, 0.014, small), lerp(UNIT / 2 - 0.004, 0.10, small)], yaw: YAW + small * (a * 1.5 + 5 * rnd(i, 4)), pitch: small * Math.sin(w * 3 + i) * 1.2, roll: small * Math.sin(w * 2.3 + i * 2) * 0.8, lit: 0.12 + (i === win ? 0.9 * go(t, S.here - 1.2, 0.3) : 0) + (k < 3 ? 0.25 : 0) * go(t, cue('likely 5 more') - 0.2, 0.4) * (1 - go(t, S.here - 0.6, 0.4)), gone, group: 1 })
    }
    return out
}
/** The storm of all the texts: it blows through the model and is gone. */
const storm = (t: number): Item[] => (t < S.storm - 0.3 || t > S.storm + 3.2 ? [] : Array.from({ length: 130 }, (_, i): Item => { const s = (t - S.storm) * (11 + 6 * rnd(i, 1)) - 17 * rnd(i, 2) + 7, v = -20 + s * 1.15, u = (rnd(i, 3) - 0.5) * 9 + 1.2 * Math.sin(s * 0.3 + i), z = 1.9 + 4.2 * rnd(i, 4) ** 1.3 + 0.4 * Math.sin(s * 0.5 + i * 2); return { tone: 'paper', form: 'sheet', at: E(u, v, z), half: [0.27, 0.005, 0.37], yaw: YAW + s * 0.35 + i, pitch: s * 0.42 + i * 1.3, roll: Math.sin(s * 0.3 + i), gone: v > 9.5 || v < -19 || t > S.storm + 3.0 ? 1 : 0, group: 3 } }))
/** The shelf for books behind the model: it is empty. */
export const SHELF = { at: [0, 9.8, 0] as V3, w: 1.7, h: 2.3 }
export function shelf(lit = 0, place = 0): Item[] {
    const [x, y] = SHELF.at, wood = (dx: number, z: number, half: V3, l = 0): Item => ({ tone: 'wood', at: [x + dx, y, z], half, lit: l, group: 2 }), hs = [0.16, 0.86, 1.56, 2.26]
    return [wood(-SHELF.w, 1.2, [0.05, 0.24, 1.2]), wood(SHELF.w, 1.2, [0.05, 0.24, 1.2]), { tone: 'wood', at: [x, y + 0.22, 1.2], half: [SHELF.w, 0.02, 1.15], group: 2 }, ...hs.map((z, i) => wood(0, z, [SHELF.w, 0.24, 0.028], i === 1 ? lit : 0)), ...(place > 0.01 ? [{ tone: 'socket' as const, at: [x, y - 0.14, 1.24] as V3, half: [0.30, 0.02, 0.36] as V3, pitch: 0.15, lit: place, group: 2 }] : [])]
}
/** Two lines in two halves, written in the same way. */
const halves = (t: number): Item[] => (t < snap(S.same) || t > S.hills + 0.2 ? [] : ([['Albert Einstein\'s', 'birthday is March 14', -1], ["Marla Quenderby's", 'birthday is November 25', 1]] as const).flatMap(([a, b, s], i): Item[] => { const cap = 0.335, x = s * 3.05, at = S.same - 0.35, go1 = go(t, at, 0.5), go2 = go(t, S.same + 0.8, 0.5); return [a, b].map((w, k): Item => ({ tone: 'block', at: [x, -10.4, 1.40 - 0.80 * k + 2.2 * (1 - (k ? go2 : go1))], half: [2.72, 0.22, 0.37], word: w, cap: Math.min(cap, 5.1 / word(w, 1)), gone: 1 - (k ? go2 : go1), lit: 0.35 * go(t, S.sure, 0.3) * (1 - go(t, S.sure + 1.4, 0.6)), group: 2 })) }))
const beamHead = (t: number, at: number, s = 0.7): number => clamp((t - at) / s)

// ── The camera ──────────────────────────────────────────────────────────────
const POSE = {
    DRUMW: { eye: [11.6, 0.35, 1.00], target: [2.0, 0.55, 1.36], lens: 1330, focus: 4.7, aperture: 0.006 }, SPIN: { eye: [8.6, -4.6, 0.75], target: [1.5, -0.4, 1.45], lens: 1150, focus: 5.6, aperture: 0.005 }, SPIN2: { eye: [8.2, -3.6, 0.80], target: [1.5, -0.2, 1.45], lens: 1150, focus: 5.2, aperture: 0.005 },
    TOP: { eye: [0.3, -3.0, 10.6], target: [0, 0.2, 1.5], lens: 1200, aperture: 0 }, RIDE0: { eye: E(-2.9, 7.6, 2.62), target: E(-1.3, V0, 2.12), lens: 1180, focus: 2.9, aperture: 0.010 }, RIDE1: { eye: E(0.5, 7.5, 2.55), target: E(0.75, V0, 2.12), lens: 1180, focus: 2.4, aperture: 0.010 },
    OPT: { eye: E(-0.1, 9.9, 4.0), target: E(-0.1, 0, 1.95), lens: 1270, aperture: 0.003, focus: 7.4 }, OPT2: { eye: E(-0.4, 9.4, 3.9), target: E(-0.3, 0, 2.0), lens: 1270, aperture: 0.003, focus: 7.0 }, STORM: { eye: E(1.6, 7.4, 2.3), target: E(-0.9, -4, 3.3), lens: 1000, aperture: 0.004, focus: 7 }, JULY: { eye: E(1.7, 7.9, 3.0), target: E(0.5, 4.4, 2.75), lens: 1330, aperture: 0.012, focus: 3.1 }, JULY2: { eye: E(1.25, 7.3, 2.9), target: E(0.46, 4.4, 2.75), lens: 1330, aperture: 0.012, focus: 2.6 },
    CAKE: { eye: F1.by(-3.35, 1.95, 1.22), target: [STUMP[0], STUMP[1], 1.02], lens: 1380, focus: 2.1, aperture: 0.010 }, CAKE2: { eye: F1.by(-3.15, 1.65, 1.20), target: [STUMP[0], STUMP[1], 1.04], lens: 1380, focus: 1.9, aperture: 0.010 },
    ROW: { eye: E(0.10, 8.75, 2.95), target: E(-0.02, V0, 2.32), lens: 1400, focus: 3.5, aperture: 0.004 }, ROW2: { eye: E(-0.15, 8.55, 2.90), target: E(-0.12, V0, 2.32), lens: 1400, focus: 3.3, aperture: 0.004 }, JLOW: { eye: E(-5.7, 5.0, 2.0), target: E(-0.9, 0.3, 2.55), lens: 1500, focus: 6.8, aperture: 0.002 }, JLOW2: { eye: E(-5.1, 4.6, 1.95), target: E(-0.85, 0.3, 2.55), lens: 1500, focus: 6.4, aperture: 0.002 }, BARS: { eye: E(C0, 8.2, 3.1), target: E(C0, 0, 2.35), lens: 1400, focus: 7.0, aperture: 0.0025 },
    WHIRL: { eye: E(2.4, 4.5, 3.4), target: E(-0.4, 0, 3.7), lens: 950, focus: 3.6, aperture: 0.010 }, WHIRL2: { eye: E(-1.9, 4.2, 4.3), target: E(0.1, 0, 3.4), lens: 950, focus: 3.6, aperture: 0.010 }, SHELF0: { eye: [5.4, 6.6, 1.9], target: [0.3, 9.8, 1.25], lens: 1280, focus: 5.4, aperture: 0.006 }, SHELF1: { eye: [4.0, 7.2, 1.6], target: [0.3, 9.8, 1.22], lens: 1280, focus: 4.6, aperture: 0.006 },
    MARCH: { eye: F14.by(-7.4, 2.4, 1.6), target: F14.by(0, 0.3, 2.7), lens: 1300, focus: 7.5, aperture: 0.012 }, MARCH2: { eye: F14.by(-6.8, 1.8, 1.6), target: F14.by(0, 0.2, 2.7), lens: 1300, focus: 7, aperture: 0.012 }, HALVES: { eye: [0, -19.0, 3.0], target: [0, 0, 2.9], lens: 1150, focus: 8.6, aperture: 0.003 }, HALVES2: { eye: [0, -18.2, 3.2], target: [0, 0, 3.0], lens: 1150, focus: 7.8, aperture: 0.003 },
} satisfies Record<string, Pose>
export const STAGE_POSE = POSE
export const HILL_POSE: readonly [Pose, Pose] = [{ eye: [-4.58, 14.30, 5.28], target: [-4.74, 15, 5.66], lens: 1250, aperture: 0.005, focus: 0.75 }, { eye: [0.2, 0.3, 2.8], target: [0.2, 15, 2.7], lens: 1380, aperture: 0.002, focus: 14.8 }]
const behind = (t: number): Pose => { const f = frame(CARRY(t) - 5.8), k = carried(t); return { eye: f.by(-4.3, 0, 1.95), target: [k[0] * 0.985, k[1] * 0.985, k[2] + 0.35], lens: 1300, focus: 4.5, aperture: 0.008 } }
export const LIKELY_LEGS: Leg[] = [
    cut(S.turn, POSE.DRUMW), stay(S.turn + 0.0005, S.into - 0.15, { ...POSE.DRUMW, eye: [11.0, 0.15, 1.02] }), cut(S.into - 0.15, SLOTM), stay(S.into - 0.12, S.into + 1.3, { ...SLOTM2, eye: slotAt(5.9, -1.5, 1.08) }), cut(S.into + 1.3, POSE.SPIN), stay(S.into + 1.33, S.write[0]! - 0.45, POSE.SPIN2),
    cut(S.write[0]! - 0.45, POSE.RIDE0), { at: S.write[0]! - 0.4, seconds: S.many - S.write[0]! + 0.15, to: POSE.RIDE1, ease: (u) => u },
    { at: S.many - 0.2, seconds: 1.0, to: POSE.OPT }, stay(S.many + 0.8, S.storm - 0.2, POSE.OPT2), { at: S.storm - 0.2, seconds: 1.3, to: POSE.STORM }, { at: S.expect - 0.1, seconds: 1.0, to: POSE.JULY }, stay(S.expect + 0.9, S.cake, POSE.JULY2),
    cut(S.cake, POSE.CAKE), stay(S.cake + 0.0005, S.back, POSE.CAKE2), cut(S.back, POSE.ROW), stay(S.back + 0.0005, S.bars - 0.45, POSE.ROW2),
    { at: S.bars - 0.45, seconds: 0.95, to: POSE.BARS }, stay(S.bars + 0.5, S.high - 0.15, { ...POSE.BARS, eye: E(C0 + 0.02, 8.12, 3.1) }), { at: S.high - 0.15, seconds: 1.0, to: POSE.JLOW }, stay(S.high + 0.85, S.july - 0.45, POSE.JLOW2), { at: S.july - 0.45, seconds: 0.85, to: POSE.BARS }, stay(S.july + 0.4, S.draw, { ...POSE.BARS, eye: E(C0 + 0.02, 8.0, 3.1) }), { at: S.draw, seconds: 1.5, to: POSE.WHIRL }, stay(S.draw + 1.5, S.here - 1.0, POSE.WHIRL2), { at: S.here - 1.0, seconds: 1.0, to: POSE.BARS }, stay(S.here, S.tree, { ...POSE.BARS, eye: E(C0, 8.1, 3.1) }),
    cut(S.tree, { ...TREE, eye: F1.by(-5.4, 2.1, 1.5), target: F1.by(-0.6, 0.75, 1.25) }), cut(S.shelf, POSE.SHELF0), stay(S.shelf + 0.0005, S.ein - 0.2, POSE.SHELF1),
    cut(S.ein - 0.2, POSE.BARS), stay(S.ein - 0.17, S.right + 0.1, { ...POSE.BARS, eye: E(C0, 8.0, 3.1), target: E(C0, 0, 2.75) }), cut(S.right + 0.1, POSE.MARCH), stay(S.right + 0.13, S.same, POSE.MARCH2),
    cut(S.same, POSE.HALVES), stay(S.same + 0.0005, S.same + 2.95, POSE.HALVES2), { at: S.same + 2.95, seconds: 0.85, to: { eye: [-2.3, -15.8, 1.35], target: [-2.0, -10.4, 1.15], lens: 1150, focus: 4.9, aperture: 0.008 } }, { at: S.same + 3.8, seconds: S.sure - S.same - 4.1, to: { eye: [2.3, -15.8, 1.35], target: [2.0, -10.4, 1.15], lens: 1150, focus: 4.9, aperture: 0.008 }, ease: (u) => u * u * (3 - 2 * u) }, { at: S.sure - 0.3, seconds: 0.9, to: POSE.HALVES }, stay(S.sure + 0.6, S.hills - 0.1, { ...POSE.HALVES2, eye: [0.6, -18.0, 2.6] }),
    cut(S.hills - 0.1, HILL_POSE[0]), stay(S.hills - 0.07, S.hills + 1.15, { ...HILL_POSE[0], eye: [HILL_POSE[0].eye[0] + 0.12, HILL_POSE[0].eye[1] - 0.05, HILL_POSE[0].eye[2]] }), cut(S.hills + 1.15, { ...HILL_POSE[1], eye: [HILL_POSE[1].eye[0] - 1.4, HILL_POSE[1].eye[1] + 1.3, HILL_POSE[1].eye[2] - 0.2] }), stay(S.hills + 1.18, S.carry, HILL_POSE[1]),

]
export const likelyHour = hours([[0, 0, HOURS.frost], [snap(S.turn), 0.001, HOURS.mist], [snap(S.cake), 0.001, HOURS.late], [snap(S.back), 0.001, HOURS.mist], [snap(S.tree), 0.001, HOURS.late], [snap(S.shelf), 0.001, HOURS.mist], [S.right - 0.4, 1.4, HOURS.march], [snap(S.same), 0.001, HOURS.dawn], [snap(S.hills - 0.1), 0.001, HOURS.mist]])

const P_TEST = cue('points 1') - 0.1
/** How fast the drum turns, from a time on: slow when it waits, faster while it writes and draws, and it stops with the hit of the answer. */
const PITCH = 2 * Math.PI / 36, TURN: readonly (readonly [at: number, speed: number])[] = [[S.turn - 1, 4 * PITCH / (S.into - 0.2 - S.turn + 1)], [S.into - 0.2, 0], [S.into + 1.2, 0.75], [S.write[0]!, 0.42], [S.many, 0.08], [S.storm, 0.55], [S.cake, 0.10], [S.bars, 0.20], [S.draw, 1.15], [S.here, 0.0], [S.ein, 0.22], [S.right, 0.0]]
export function turned(t: number): number { let a = 0, last = 0; TURN.forEach(([at, speed], i) => { const from = at, to = TURN[i + 1]?.[0] ?? 1e9, d = Math.max(0, Math.min(t, to) - from); a += speed * d; last = speed }); void last; return a }
/** How much light comes out of its slots. */
const shines = (t: number): number => (t > S.end ? 0.55 * ((t > P_TEST - 0.2 ? 1 : 0)) : (0.55 + 0.45 * go(t, S.into + 1.0, 0.6)) * go(t, S.turn - 0.6, 0.5) * (0.75 + 0.45 * (go(t, S.draw, 0.5) - go(t, S.here, 0.4))) * (1 - 0.35 * (go(t, S.shelf, 0.4) - go(t, S.ein, 0.4))))
/** Our paper stays beside it while it writes: the bars of light go over it and through it. */
export const PAPER_EYE: V3 = [11.4, 1.5, 1.02]
const ourPaper = (t: number): Item[] => { if (t < S.turn - 0.2 || t > S.into - 0.05) return []; const u = go(t, S.turn, 1.3), cap = 0.15, at: V3 = [lerp(7.8, 6.7, u), lerp(1.95, 1.45, u), 1.02 + 0.03 * Math.sin(t * 2)], h = cap * 1.95; return [{ tone: 'strip', at, half: [word(ASK[1]!, cap) / 2 + 0.9 * cap, 0.006, h], yaw: facing(at, PAPER_EYE), roll: 0.03 * Math.sin(t * 1.4), word: ASK[0]!, word2: ASK[1]!, cap, group: 2 }] }
const moreHour = hours([[0, 0, HOURS.late], [snap(cue('source 2') - 0.6), 0.001, HOURS.night]])
export function stage(view: (t: number) => unknown, more: (t: number) => Item[] = () => [], clock: (t: number) => number = (t) => t): Node {
    const k = kit({ words: STAGE_WORDS, most: 170, groups: 4, items: (t0) => { const t = clock(t0); return t > S.end + 1 ? more(t) : [...rowOf(t), ...optionsOf(t), ...ticketsOf(t), ...storm(t), ...(t > S.shelf - 0.5 && t < S.ein + 0.4 ? shelf(0.15 * go(t, S.shelf + 0.7, 0.5)) : []), ...halves(t), ...flying(t), ...ourPaper(t), ...texts(t), ...(t > S.carry - 0.3 ? [keepBlock({ at: carried(t), yaw: carryYaw(t), lit: 0.25, group: 0 })] : [])] } })
    const pr = props({ boxes: [[1, 'cakeAt.xyz - vec3(0.5, 0.5, 0.05), cakeAt.xyz + vec3(0.5, 0.5, 0.75)', 'cakeOn > 0.5'], [5, box3(STUMP, [-0.5, -0.5, -0.05], [0.5, 0.5, 0.70]), 'cakeOn > 0.5']], map: `vec3 w = p - vec3(${STUMP.map(num).join(', ')}); float a_ = atan(w.y, w.x); d.x = sdCylinder(w - vec3(0.0, 0.0, 0.31), 0.245 + 0.010 * sin(a_ * 5.0 + 1.0) + 0.05 * smoothstep(0.16, 0.0, w.z) * (0.6 + 0.4 * sin(a_ * 4.0)) + 0.007 * sin(a_ * 23.0 + 2.0 * sin(w.z * 9.0)), 0.31) * 0.85 - 0.015;`, skin: 'vec4 b_ = tile(m.p * vec3(9.0, 9.0, 2.0)); n = normalize(m.n + 0.3 * b_.yzw); s = surface(vec3(0.14, 0.11, 0.085) * (1.0 + 1.4 * b_.x), 0.9);' })
    const hourAt = (t: number) => (clock(t) > S.end + 1 && t < cue('recap 0') - 1 ? moreHour(t) : likelyHour(clock(t)))
    const man = keeper(hourAt, { at: (t0) => { const t = clock(t0), on = t > S.carry - 0.4 && t < S.end + 1, d = CARRY(t), p = frame(d - 1.2).by(-5.0, 0, 0), a = frame(d).tan; return [{ at: on ? p : [0, 0, -40], turn: Math.atan2(-a[0], a[1]), walk: on ? 0.8 : 0, step: t * 0.85, scale: on ? 1 : 0.01, reach: [0.0, 0.40, 1.15] as const }] }, color: '#1c1817', alive: 0.3 }, { color: [0.16, 0.14, 0.11], from: [0.4, -0.6, 0.5] })
    const nov = (t: number): boolean => t > S.day && t < S.ein, air = {
        motes: fall({ n: 220, low: E(-5, -3, 0.5), high: E(5, 8.5, 5.5), way: [0.10, 0.06, 0.04], size: [0.004, 0.010], color: () => [1.0, 0.84, 0.55], strength: 0.9, cover: 0, sway: 0.3, on: (t) => (t > S.turn && t < S.same ? 1 : 0) }),
        dustS: fall({ n: 260, low: [-1.7, 8.9, 0.2], high: [1.7, 10.2, 2.9], way: [0.05, 0.02, 0.02], size: [0.004, 0.010], color: () => [1.0, 0.82, 0.50], strength: 1.1, cover: 0, sway: 0.25, on: (t) => (t > S.shelf && t < S.ein ? 1 : 0) }),
        gust: fall({ n: 320, low: E(-4.5, 1.5, 1.4), high: E(4.5, 8.4, 4.8), way: [5.5, 0.5, -0.4], size: [0.007, 0.013], color: (i) => ([[0.80, 0.30, 0.04], [0.62, 0.14, 0.03], [0.85, 0.50, 0.10]] as const)[i % 3]!, strength: 0.7, cover: 1, long: 0.05, sway: 0.6, on: (t) => (t > S.here - 0.1 && t < S.here + 1.5 ? 1 : 0) }),
        petals: fall({ n: 260, low: [F14.at[0] - 4, F14.at[1] - 8, 0], high: [F14.at[0] + 11, F14.at[1] + 8, 7], way: [0.3, -0.2, -0.35], size: [0.006, 0.012], color: () => [1.0, 0.80, 0.82], strength: 0.8, cover: 0.9, sway: 0.4, on: (t) => (t > S.right + 0.7 && t < S.same + 0.6 ? 1 : 0) }),
    }
    return orchard({
        name: 'model', hour: hourAt, camera: view as never, near: 15, clear: 1.2, samples: { film: 16, least: 6, most: 30 }, exposure: 0.96, most: { beams: 2, lits: 1, nears: 40, lamps: 3 }, lamps: (t0) => { const t = clock(t0); return t > cue('source 2') - 0.6 && t < cue('source 4') + 4 ? [[SHELF.at[0] + 1.2, SHELF.at[1] - 1.0, 2.0, 0, 1.7] as const] : [] }, parts: man.parts, wind: 0.6, hub: 5.6, beamCore: 5, beamWide: (t0) => { const t = clock(t0); return lerp(0.044, 0.09, go(t, S.same, 0.6) * (1 - go(t, S.hills, 0.3))) }, beamHalo: 0.03, hitGlow: 0.06, beamFloor: 1.2,
        beams: (t0) => { const t = clock(t0); return [[M14, 1.3, t < S.same ? beamHead(t, S.right - 0.05, 0.9) : beamHead(t, S.same + 2.2, 0.5), (t > S.right - 0.05 && t < S.same + 0.4) || (t > S.same + 2.2 && t < S.hills + 0.2) ? 1 : 0], [N25, 1.3, t < S.ein ? beamHead(t, S.day + 0.25, 0.5) : beamHead(t, S.same + 2.2, 0.5), nov(t) || (t > S.same + 2.2 && t < S.hills + 0.2) ? 1 : 0]] },
        lit: (t0, d) => { const t = clock(t0); return d === M14 ? 1.2 * (go(t, S.right + 0.8, 0.2) - go(t, S.hills, 0.3)) : d === N25 ? (nov(t) ? 1.2 * go(t, S.day + 0.7, 0.2) : 0) : 0 }, zoe: (t0) => 1.7 * shines(clock(t0)), spin: (t0) => { const t = clock(t0); return t < S.end ? turned(t) : t > P_TEST + 5 && t < P_TEST + 12 ? 0.9 * Math.max(0, t - P_TEST - 6.7) : 0 }, mist: (t0: number) => { const t = clock(t0); return t > S.end ? 0 : 0.62 * go(t, S.turn - 0.4, 0.4) * (1 - go(t, S.right - 0.3, 1.2)) }, run: (t0) => { const t = clock(t0); return Math.max(0.35 * (t < S.into + 1 ? 1 : 0), go(t, S.into + 0.9, 0.4) * (1 - 0.3 * go(t, S.write[3]! + 0.4, 0.6)), 0) * (0.55 + 0.45 * go(t, S.expect, 0.4) * (1 - go(t, S.cake, 0.3)) + 0.5 * go(t, S.draw, 0.5) * (1 - go(t, S.here + 1, 0.6))) }, lid: (t0) => { const t = clock(t0); return t > S.end ? 0 : go(t, S.many - 0.5, 0.8) * (1 - go(t, S.same + 0.3, 0.5)) },
        season: (t0, d) => { const t = clock(t0), k = Math.max(0, 1 - Math.abs(d - M14) / 7) * go(t, S.right + 0.75, 0.9); return k > 0 ? { leaf: 0.06 + 0.30 * k, bloom: 0.05 + 0.60 * k } : {} }, date: (t) => (t > S.cake - 0.2 && t < S.back + 0.3 ? 1 - go(t, S.cake + 1.0, 0.3) : 1), plate: (t) => (t > S.cake && t < S.back ? Math.abs(Math.cos(Math.PI * clamp((t - S.cake - 0.9) / 0.6))) : 1),
        extra: pr.extra + k.extra, scene: pr.scene + k.scene + man.scene, ground: k.ground, after: 'c += flame(o, d, t);', textures: { ...pr.textures, ...k.textures },
        uniforms: { ...k.uniforms, cakeAt: [STUMP[0], STUMP[1], STUMP[2] + 0.675, facing(STUMP, POSE.CAKE.eye)], candle: 1, slice: 0, crown: 0, written: [9, 9], bagAt: [0, 0, 0, 0], cakeOn: (t: number) => ((t > S.cake - 0.2 && t < S.back + 0.6) || (t > S.tree && t < S.shelf + 0.6) ? 1 : 0), keyAt: (t: number) => (t > S.cake && t < S.back + 0.3 ? F1.by(-4.6, 3.0, 2.2) : t > S.end + 1 && t < cue('source 4') - 0.5 ? [1.3, SHELF.at[1] - 2.2, 2.3] : E(-3.5, 9.5, 5.5)) as V3, keyColor: (t: number) => (t > S.end + 1 && t < cue('source 4') - 0.5 ? [1.5, 1.05, 0.62] : [0.55, 0.46, 0.36]) },
        points: joined([air.motes, air.dustS, air.gust, air.petals]),
    })
}
/** The question flies from the stones to the model and goes in. */
function flying(t: number): Item[] {
    if (t < S.into - 0.15 || t > S.into + 1.5) return []
    return [slotStrip(ASK as unknown as [string, string], 0.75, clamp((t - S.into - 0.30) / 0.95) ** 1.4, 0.35 * (1 - go(t, S.into - 0.1, 0.4)))]
}
/** Many texts have the date of Einstein. */
const texts = (t: number): Item[] => (t < S.right + 0.6 || t > S.same + 0.5 ? [] : Array.from({ length: 16 }, (_, i): Item => { const f = go(t, S.texts - 0.5 + 0.05 * i, 1.0), p = F14.by(-1.2 - 2.6 * rnd(i, 1), (i / 15 - 0.5) * 8.5, 0.9 + 3.4 * rnd(i, 2) + 0.12 * Math.sin(t * 1.5 + i) + 3.5 * (1 - f)), e = POSE.MARCH2.eye as V3; return { tone: 'paper', form: 'sheet', at: p, half: [0.42, 0.006, 0.30], yaw: facing(p, e) + 0.35 * Math.sin(t + i * 2), pitch: 0.15 * Math.sin(t * 1.3 + i), word: '14 March', cap: 0.115, lit: 0.6 * go(t, S.texts + 0.04 * i, 0.3), gone: 1 - f, group: 2 } }))
void DISK
