// The dark side of the die: everything else. Each star is a word, as bright and as near as its odds. And the fence.
import { hear } from '../lib/hear'
import { circle, dynamic, radialGradient, text, type SceneFunction } from 'vizmatic/stage'
import { FONT, Node, burst, dots, ease, easeOut, hash, haze, mix, sheet, strokes, vignette, type Vec } from '../../../kit'
import gpt2 from '../data/gpt2.json'
import more from '../data/more.json'
import { above, air, beams, chance, promptPrints, room, type Arc } from '../lib/above'
import { frame } from '../lib/body.ts'
import { TWENTY, dieAt, facing, form, oddsAt } from '../lib/die'
import { GOLD, HOT, ICE, PALE, clamp, drawn, lerp, letters, part } from '../lib/glass'
import { ABOVE } from '../lib/light'
import { layout } from '../lib/line'
import { qaxis, qframe, qmul, slerp, type Q, type V } from '../lib/math'
import { table } from '../lib/table'
import { cast, lookAt, project, type Die, type Eye } from '../lib/cast'

/** The stars of the dark side: one for each word that the fence will shut. */
export const SHUT = gpt2.vocabulary - gpt2.fenced.keep
const KNOWN = more.first.words.slice(gpt2.fenced.keep) as { word: string; rank: number; p: number }[]
const TAIL = [...(gpt2.tail as { word: string; rank: number; p: number }[])].sort((a, b) => a.rank - b.rank)
const SUSHI = TAIL.find((w) => w.word === 'sushi')!
if (Math.round(1 / SUSHI.p / 1e9) !== 207) throw new Error('fence: sushi has other odds')
const LEAK = Math.round(more.leak.share * 10)
if (LEAK !== 6) throw new Error(`fence: ${LEAK} answers in ten`)
/** The odds of a word by its place in the list. Between the places that were written down, they fall as a power. */
function oddsOf(rank: number): number {
    const k = rank - gpt2.fenced.keep
    if (k < KNOWN.length) return KNOWN[k]!.p
    let lo = 0, hi = TAIL.length - 1
    if (rank >= TAIL[hi]!.rank) return TAIL[hi]!.p
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TAIL[m]!.rank <= rank) lo = m; else hi = m }
    const a = rank < TAIL[0]!.rank ? KNOWN[KNOWN.length - 1]! : TAIL[lo]!, b = rank < TAIL[0]!.rank ? TAIL[0]! : TAIL[hi]!, u = (Math.log(rank) - Math.log(a.rank)) / (Math.log(b.rank) - Math.log(a.rank))
    return Math.exp(Math.log(a.p) + (Math.log(b.p) - Math.log(a.p)) * u)
}
const P0 = KNOWN[0]!.p
/** How far away a word is: a step for each time that it is ten times less likely. */
const depthOf = (p: number) => 2.2 + 3.2 * Math.log10(P0 / p)
const FLUX = (p: number) => Math.pow(p / P0, 0.34)
interface Star { x: number; y: number; z: number; flux: number; word?: string; rank: number; tint: number }
let field: Star[] | null = null
function stars(): Star[] {
    if (field) return field
    const picked = more.tens.words[more.tens.out.indexOf(true)]!.trim()
    field = Array.from({ length: SHUT }, (_, k): Star => {
        const rank = k + gpt2.fenced.keep, p = oddsOf(rank), z = depthOf(p), known = k < 60 ? KNOWN[k]!.word.trim() : '', word = /^[A-Za-z]{2,}$/.test(known) ? known : undefined
        let a = hash(k * 1.37) * Math.PI * 2, r = Math.sqrt(hash(k * 2.11 + 5)) * 1.25
        // The near ones stand clear of each other and of the middle.
        if (k < 60) { a = k * 2.399963 + 0.6; r = 0.46 + 0.56 * Math.sqrt((k + 0.5) / 60) }
        let x = Math.cos(a) * r * 1.06, y = Math.sin(a) * r * 0.5 - 0.09
        if (k >= 60) { x = (hash(k * 1.37) - 0.5) * 3.4; y = (hash(k * 2.11 + 5) - 0.5) * 2 }
        // A band, as in a galaxy, for half of the far ones.
        if (k >= 60 && hash(k * 1.93 + 4) < 0.5) { x = (hash(k * 1.7) - 0.5) * 3.4; y = (hash(k * 2.1 + 5) + hash(k * 6.7 + 1) + hash(k * 8.9 + 3) - 1.5) * 0.19 + x * -0.2 }
        if (word === picked) { x = -0.26; y = -0.02 }
        return { x: x * z, y: y * z, z, flux: FLUX(p), word, rank, tint: hash(k * 3.3) }
    })
    const s = field[SUSHI.rank - gpt2.fenced.keep]!
    s.x = 0; s.y = -0.12 * 2.8; s.word = 'sushi'
    return field
}

export const fence: SceneFunction = (s, c) => {
    const W = (phrase: string) => c.cue(phrase).start, odds = oddsAt(0.8)
    const open = c.start - 0.5, dark = W('a dark side'), here = W('Here is'), fifty = W('fifty thousand'), most = W('Most of them'), sushi = W('Sushi'), once = W('Once in'), together = W('But together'), win = W('they win'), oneIn = W('one throw in ten'), many = W('And an answer'), dozen = W('After a dozen'), six = W('six answers in ten'), put = W('So put up'), light = W('Light the faces'), tenths = W('of the chance'), close = W('Close the rest'), twenty = W('Twenty words')
    const cut1 = here - 0.25, cut2 = put - 0.2
    // ── From over it, down and around to the back ──
    s.add(dynamic((t) => {
        if (t >= cut1) return []
        const u = ease(clamp((t - open - 0.1) / (cut1 - open))), g = lerp(-2.2, -1.75 + Math.PI * 0.94, u), el = lerp(1.12, 0.1, u), far = lerp(6.2, 3.9, u), eye: V = [Math.cos(g) * Math.cos(el) * far, Math.sin(g) * Math.cos(el) * far, 1.4 + Math.sin(el) * far]
        const q = facing([Math.cos(-1.75), Math.sin(-1.75), -0.12]), f = form(0.8), deep = part(t, dark - 0.6, dark + 0.5)
        const die = dieAt(f, { at: [0, 0, 1.45], q: qmul(qaxis([0, 0, 1], 0.05 * Math.sin(t)), q), light: lerp(1, 0.85, deep), dust: lerp(0.6, 1.5, deep), left: 0.22 })
        const shot = above('back', t, { eye, target: [0, 0, 1.35], lens: 2100, dice: [die], prints: promptPrints(0.6), lamp: lerp(0.7, 0.03, deep), words: 2, stars: 2.5 * deep + 0.5 })
        const p = project(shot.eye, die.at)
        return [room(), shot.node, ...beams(shot.eye, die, t, 0.7), ...(p ? [haze(p.x, p.y, 500, '#ffcf86', 0.25 * deep)] : []), vignette(0.8), sheet('#020308', Math.max(1 - part(t, open, open + 0.35), part(t, cut1 - 0.3, cut1)))]
    }))

    // ── Everything else ──
    // In, past the ones that are likely, to the ones that are not. And out again.
    const END = depthOf(SUSHI.p) - 2.8
    const deepAt = (t: number) => {
        if (t < together) { const a = clamp((t - cut1) / (most + 0.4 - cut1)), b = clamp((t - most) / (sushi - most)); return lerp(-1.9, 4.6, Math.pow(a, 1.5)) + (END - 4.6) * ease(b) + 0.3 * Math.max(0, t - sushi) }
        return lerp(END + 0.3 * (together - sushi), -0.55, easeOut(clamp((t - together + 0.02) / (win + 0.25 - together)), 2.6)) - 0.1 * Math.max(0, t - win)
    }
    const tens = more.tens, ten = more.leak.ten.rows, burning = tens.out.indexOf(true), pops = tens.words.map((_, i) => oneIn - 0.1 + i * 0.085), burn = W('throw in ten') + 0.4
    // The throws of ten answers: ten dice on the felt, and each one is thrown a dozen times.
    const DX = 1.46, DY = 2.15, SIZE = 0.6, PLACES = [0, 2, 1, 3, 5, 4, 7, 6, 9, 8], SPOKEN = 6, placeOf = (r: number): V => { const k = PLACES.indexOf(r); return [(k % 5 - 2) * DX, k < 5 ? DY : 0, 0] }
    const eyeTen = (t: number): Eye => { const u = ease(clamp((t - many + 0.3) / (cut2 - many + 0.6))), g = lerp(-1.66, -1.5, u), far = lerp(7.1, 6.5, u); return lookAt([Math.cos(g) * far, 0.8 + Math.sin(g) * far, lerp(4.1, 3.6, u)], [0, 0.82, 0.36], 1720, [0, -92]) }
    const popAt = (r: number, k: number) => many + 0.45 + k * ((dozen + 0.5 - many - 0.45) / 12) + r * 0.028
    hear('stars', cut1, 1.2); hear('dark', dark - 0.4, 1); hear('alone', sushi, 1); hear('swell', together, 1); pops.forEach((x, i) => hear('ten', x, i === burning ? 1 : 0.6, i)); hear('burn', burn, 1)
    ten.forEach((row, r) => row.out.forEach((o, k) => { if (r % 2 === 0 || o) hear(o ? 'spark' : 'throwtick', popAt(r, k), o ? 0.8 : 0.35, (r * 5 + k) % 20) }))
    for (let i = 0; i < 12; i++) hear('star', cut1 + 0.5 + i * 0.3, 0.6, i)
    s.add(dynamic((t) => {
        if (t < cut1 || t >= many + 0.6) return []
        const c0 = deepAt(t), speed = (deepAt(t + 0.008) - deepAt(t - 0.008)) / 0.016, out: Node[] = [], tilt = 0.012 * (t - cut1), C = Math.cos(tilt), S = Math.sin(tilt)
        const swell = part(t, win, oneIn + 0.2), hushed = 1 - part(t, many - 0.4, many + 0.04), thrown = 0.55 * part(t, pops[0]!, pops[9]!), alone = part(t, sushi - 0.1, sushi + 0.35) * (1 - part(t, together - 0.3, together - 0.02))
        for (let i = 0; i < 7; i++) { const u = (i - 3) * 260; out.push(haze(u, u * -0.2 + 22 * Math.sin(i * 2.1), 480, i % 2 ? '#6a4a2c' : '#3a3764', 0.24 * hushed * (1 - 0.5 * swell))) }
        const groups: (readonly [number, number, number])[][] = [[], [], [], []], shine: Node[] = [], lines: Vec[][] = [], names: Node[] = []
        const all = stars(), picked = tens.words[burning]!.trim(), burned = part(t, burn - 0.05, burn + 0.1), lucky = all.find((w) => w.word === picked)!, lm = 900 / Math.max(0.4, lucky.z - c0), boxes: [number, number, number, number][] = burned > 0 ? [[(lucky.x * C - lucky.y * S) * lm, (lucky.x * S + lucky.y * C) * lm - 66, 390, 48]] : t > fifty - 0.2 && t < most + 0.3 ? [[0, 0, 430, 100]] : []
        let labels = 0
        // Where the near ones are, so that no name lies on a star.
        const spots: [number, number, number][] = []
        for (let k = 0; k < 60; k++) { const q = all[k]!, d = q.z - c0; if (d < 0.25) continue; const m = 900 / d; spots.push([(q.x * C - q.y * S) * m, (q.x * S + q.y * C) * m, k]) }
        for (let k = 0; k < all.length; k++) {
            const q = all[k]!, d = q.z - c0
            if (d < 0.25) continue
            const m = 900 / d, x = (q.x * C - q.y * S) * m, y = (q.x * S + q.y * C) * m
            if (x > 985 || x < -985 || y > 560 || y < -560) continue
            const near = k < 400, boost = near ? 1 + (1.5 - Math.min(1.2, k / 300)) * swell : 1
            const r = Math.min(k < 60 ? 15 : 7, Math.max(0.75 + 0.75 * q.tint * q.tint + 4 / (d + 4), 11 * q.flux * boost * 2.6 / Math.max(0.9, d)))
            groups[k < 60 ? 3 : k < 400 ? 2 : q.z < 16 ? 1 : 0]!.push([x, y, r * (k < 60 && r > 2.4 ? 0.42 : 1) * (0.9 + 0.1 * Math.sin(t * 2.2 + q.tint * 60))])
            if (k < 60 && r > 2.4) shine.push(haze(x, y, r * 7.5, '#ffb95c', 0.26 * (1 + 1.1 * swell) * hushed * (1 - alone)), haze(x, y, r * 2.1, '#fff0d0', 0.85 * hushed * (1 - 0.8 * alone)))
            if (Math.abs(speed) > 5 && d < 22 && (k < 900 || q.tint < 0.12)) { const d2 = Math.max(0.3, d + speed * 0.02), m2 = 900 / d2; lines.push([[x, y], [(q.x * C - q.y * S) * m2, (q.x * S + q.y * C) * m2]]) }
            // Its name, when it is near enough to read and there is room.
            if (q.word && q.rank !== SUSHI.rank && labels < 13) {
                const cap = Math.min(64, 54 * Math.pow(q.flux, 0.35) * 2.4 / d), a = part(cap, 11, 18) * (1 - part(cap, 52, 64)) * hushed * (1 - alone) * (Math.abs(speed) > 12 ? 0.25 : 1), half = q.word.length * cap * 0.52
                const ly = [y - r - cap * 0.95, y + r + cap * 0.95].find((v) => !boxes.some((b) => Math.abs(b[0] - x) < b[2] + half + 14 && Math.abs(b[1] - v) < b[3] + cap * 0.7 + 8) && !spots.some((p) => p[2] !== k && Math.abs(p[0] - x) < half + 12 && Math.abs(p[1] - v) < cap * 0.5 + 12))
                if (a > 0.03 && ly !== undefined && !(burned > 0.02 && q.word === picked)) {
                    boxes.push([x, ly, half, cap * 0.6])
                    labels++
                    const node = drawn(q.word, x, ly, cap, mix('#ffe7bd', '#fff6e2', swell)).opacity(a * (0.75 + 0.25 * swell) * (1 - thrown))
                    names.push(cap > 30 ? node.glow(cap * 0.22 * (0.6 + swell), '#ffb14a') : node)
                }
            }
        }
        const tone = ['#aab4e2', '#dfd6cc', '#ffdfa6', '#fff0cf'], level = [0.78, 0.85, 0.95, 1]
        groups.forEach((g, i) => { if (g.length) out.push(dots(g, 1, tone[i]!, level[i]! * (i < 2 ? 1 - 0.55 * Math.max(swell, alone * 0.5) : 1 - 0.6 * alone) * hushed, i === 3 ? 10 * (1 + swell) : 0)) })
        out.push(...shine)
        if (lines.length) out.push(strokes(lines, '#ffe6bd', 1.6, 0.34 * hushed))
        out.push(...names)
        if (swell > 0.01) out.push(haze(0, 0, 1000, '#ffcf86', 0.2 * swell * hushed * (0.92 + 0.08 * Math.sin(t * 3))))
        // One of the far ones.
        if (alone > 0.01) {
            const q = all[SUSHI.rank - gpt2.fenced.keep]!, d = Math.max(0.4, q.z - c0), m = 900 / d, x = (q.x * C - q.y * S) * m, y = (q.x * S + q.y * C) * m
            out.push(haze(x, y, 120, '#ffd9a0', 0.5 * alone), circle(5, { fill: '#fff6e4', stroke: null }).at(x, y).opacity(alone).glow(14, GOLD), letters('sushi', x, y + 105, 92, HOT).opacity(alone).glow(16, '#ffb14a'))
            const a = part(t, once - 0.05, once + 0.25) * alone
            if (a > 0.01) out.push(text('1 in 207 billion', { size: 74, color: ICE, font: FONT.code, weight: 700, anchor: 'center' }).at(x, y + 232).opacity(a).glow(10, ICE))
        }
        const count = part(t, fifty - 0.05, fifty + 0.3) * (1 - part(t, most - 0.1, most + 0.25))
        if (count > 0.01) out.push(letters(SHUT.toLocaleString('en-US'), 0, 0, 120, HOT).opacity(count).glow(24, '#ffb14a'))

        // Ten throws come near. Nine are words that stay. One burns.
        const into = part(t, many - 0.15, many + 0.5), view = eyeTen(t)
        for (let i = 0; i < 10; i++) {
            const a = part(t, pops[i]!, pops[i]! + 0.12)
            if (a < 0.01 || t > many + 0.6) continue
            const g = (i - 4.5) / 4.5, x0 = g * 690, y0 = 300 + 24 * (1 - g * g), home = project(view, [placeOf(i)[0], placeOf(i)[1], 0.5]), x = lerp(x0, home?.x ?? x0, into), y = lerp(y0, home?.y ?? y0, into), fly = 1 - easeOut(clamp((t - pops[i]!) / 0.3), 3), r = 19 + 70 * fly, hot = i === burning ? part(t, burn - 0.05, burn + 0.1) * (1 - clamp(into * 8)) : 0, k = i === burning ? 1 : 1 - 0.45 * part(t, burn, burn + 0.2)
            const gone = 1 - part(t, many + 0.3, many + 0.55)
            out.push(haze(x, y - 120 * fly, 90 + 90 * hot, hot > 0 ? '#fff0d0' : GOLD, gone * a * (0.5 * k + 0.5 * hot)), circle(r * (1 + 0.5 * hot), { fill: radialGradient([0, 0], r * (1 + 0.5 * hot), [[0, mix('#ffe9bd', '#ffffff', hot)], [0.45, mix('#f0b455', '#fff6e0', hot)], [0.8, mix('#c98a35', '#ffd58a', hot) + '90'], [1, '#c98a3500']]), stroke: null }).at(x, y - 120 * fly).opacity(gone * a * (hot > 0 ? 1 : 0.95 * k)).glow(10 + 34 * hot, GOLD))
            if (i === burning && hot > 0.01) {
                // The word that it met.
                const q = all.find((w) => w.word === tens.words[burning]!.trim())!, d = Math.max(0.4, q.z - c0), m = 900 / d, wx = (q.x * C - q.y * S) * m, wy = (q.x * S + q.y * C) * m
                out.push(strokes([[[x, y], [lerp(x, wx, hot), lerp(y, wy, hot)]]], '#fff0d0', 3, 0.7 * hot, 14), haze(wx, wy, 240, '#fff0d0', 0.6 * hot), letters(q.word!, wx, wy - 66, 64, '#fffaf0').opacity(hot).glow(26, '#ffb14a'))
            }
        }
        out.push(vignette(0.85), sheet('#020308', 1 - part(t, cut1, cut1 + 0.5)))
        return out
    }))

    // ── Ten answers, a dozen throws each. A die that lands on a word from outside burns. ──
    const FACES = form(0.8), down = (r: number, k: number): { q: Q; z: number } => {
        // What is under it: one of the likely flats, or the dust on its back.
        const outside = k >= 0 && ten[r]!.out[k]!, u = hash(r * 31.7 + k * 5.3 + 2), f = outside ? -1 : u < 0.4 ? 0 : u < 0.72 ? 1 : 2 + Math.floor(u * 97) % 6, n: V = f < 0 ? [0, 0, 1] : [FACES.n[f * 3]!, FACES.n[f * 3 + 1]!, FACES.n[f * 3 + 2]!], [ex, ey] = frame(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])
        return { q: qmul(qaxis([0, 0, 1], hash(r * 7.1 + k * 3.7) * Math.PI * 2), qframe(ex, ey, n, [-1, 0, 0], [0, 1, 0], [0, 0, -1])), z: (f < 0 ? 1 : FACES.h[f]!) * SIZE }
    }
    const lands = ten.map((row, r) => [-1, ...row.out.map((_, k) => k)].map((k) => down(r, k))), firstOut = ten.map((row) => row.out.indexOf(true))
    const spoken = layout(ten[SPOKEN]!.words, 0, 0, 34, 4000, 80), whole = spoken[spoken.length - 1]!, shift = -(spoken[0]!.x - spoken[0]!.wide / 2 + whole.x + whole.wide / 2) / 2
    s.add(dynamic((t) => {
        const a = part(t, many + 0.02, many + 0.42)
        if (a < 0.01 || t >= cut2) return []
        const e = eyeTen(t), told = part(t, six - 0.05, six + 0.35), burnt = ten.map((_, r) => (firstOut[r]! < 0 ? 0 : part(t, popAt(r, firstOut[r]!), popAt(r, firstOut[r]!) + 0.3)))
        const dice = ten.map((row, r): Die => {
            const k = row.out.findIndex((_, i) => popAt(r, i) > t), next = k < 0 ? 12 : k, before = lands[r]![next]!, after = lands[r]![Math.min(12, next + 1)]!
            const t0 = next === 0 ? many + 0.2 : popAt(r, next - 1), t1 = next === 12 ? t0 + 1 : popAt(r, next), u = next === 12 ? 0 : clamp(((t - t0) / (t1 - t0) - 0.1) / 0.9), move = u * u * (3 - 2 * u), lift = 0.42 * 4 * u * (1 - u), at = placeOf(r), q = slerp(before.q, after.q, move)
            const b = burnt[r]!, flick = 0.94 + 0.06 * Math.sin(t * 9 + r * 2.1), hit = row.out.reduce((m, o, i) => (o && t > popAt(r, i) ? Math.max(m, Math.exp(-(t - popAt(r, i)) * 3)) : m), 0)
            return dieAt(FACES, { at: [at[0], at[1], lerp(before.z, after.z, move) + lift], q, size: SIZE, left: 1, light: (1 - 0.72 * told * (1 - b)) * (1 + 0.6 * b), heat: b > 0 ? Math.min(0.86, (0.56 + 0.16 * hit) * b * flick) : 0, dust: 0.8, tint: () => (b > 0 ? [1, lerp(0.7, 0.62, b), lerp(0.3, 0.2, b)] : undefined) })
        })
        const over = { ...ABOVE.lamp!, at: [0, 0.9, 7.5] as V }, ground = table({ dice, lights: { ...ABOVE, lamp: over }, pane: null, pixel: 1 / 1720, words: 0, lamp: lerp(0.62, 0.24, told), cone: [0.87, 0.99] })
        const lights = { ...ABOVE, lamp: { ...over, color: over.color.map((c) => c * (1 - 0.62 * told)) as V } }, out: Node[] = [room(), cast('ten table', t, { eye: e, lights, dice: [], ground, detail: 0.66 }), cast('ten', t, { eye: e, lights, dice, mirror: ground })]
        ten.forEach((row, r) => {
            const b = burnt[r]!, at = placeOf(r), p = project(e, [at[0], at[1], 0.5])
            if (!p || b < 0.01) return
            const size = p.scale * SIZE
            out.push(haze(p.x, p.y, size * 3.1, '#ff7a2c', 0.4 * b), haze(p.x, p.y - size * 0.3, size * 1.7, '#ffb15a', 0.3 * b))
            row.out.forEach((o, i) => { if (o) out.push(...burst(p.x, p.y, t, popAt(r, i), 34, 520, 0.8, '#ffd27a', r * 13 + i, 420, -2.9, -0.25, 2.2)) })
            const specks: (readonly [number, number, number])[] = []
            for (let i = 0; i < 16; i++) { const n = r * 40 + i, life = 0.9 + 0.9 * hash(n), v = ((t * (0.6 + 0.6 * hash(n + 9)) + hash(n + 4) * 5) % life) / life, g = hash(n + 21) * 6.283; specks.push([p.x + Math.cos(g) * size * 0.8 + Math.sin(t * 1.6 + n) * 10 * v, p.y - size * 0.3 - v * size * 2.6, (0.5 + hash(n + 3)) * (1 - v)]) }
            out.push(dots(specks, 2.6, '#ffb45e', 0.9 * b))
        })
        out.push(vignette(0.8))
        // The word that each of the six picked up.
        ten.forEach((row, r) => {
            const b = burnt[r]!, at = placeOf(r), p = project(e, at[1] > 1 ? [at[0], at[1], 1.5] : [at[0], at[1] - 0.35, 0])
            if (p && b > 0.01) out.push(letters(row.words[firstOut[r]!]!.trim(), p.x, at[1] > 1 ? p.y : p.y + 84, 36, '#fff3d8').opacity(b).glow(16, '#ff9a3d'))
        })
        // One of the answers, as it was thrown.
        ten[SPOKEN]!.words.forEach((_, k) => {
            const at = popAt(SPOKEN, k), w = spoken[k]!, o = ten[SPOKEN]!.out[k]!, n = part(t, at, at + 0.1)
            if (n > 0.01) out.push(letters(w.word, w.x + shift, 346, 34, o ? '#fffaf0' : '#e3ad58').opacity(n).glow(o ? 20 : 5, o ? '#ff9a3d' : GOLD))
        })
        return [new Node().add(...out).opacity(a), sheet('#020308', part(t, cut2 - 0.25, cut2))]
    }))

    // ── The fence. The ring is all that can happen. ──
    const LAST = tenths + 0.25, at = Array.from({ length: TWENTY }, (_, i) => light + 0.1 + (LAST - light - 0.1) * Math.pow(i / (TWENTY - 1), 0.75))
    const shutAt = close + 0.1, inside = odds.slice(0, TWENTY).reduce((a, b) => a + b, 0)
    at.forEach((x, i) => hear('tick', x, i < 2 ? 1 : 0.6, i)); hear('shut', shutAt, 1); hear('lock', shutAt + 1.1, 1.2); hear('closing', put + 0.4, 1)
    s.add(dynamic((t) => {
        if (t < cut2) return []
        const u = clamp((t - cut2) / (c.end - cut2)), shut = ease(clamp((t - shutAt) / 1.1)), hero = ease(clamp((t - shutAt - 0.5) / 2.0))
        const g = -1.95 + 0.42 * u + 0.25 * hero, far = lerp(6.6, 5.9, ease(u)) + 0.6 * hero, eye: V = [Math.cos(g) * far, Math.sin(g) * far, lerp(3.7, 3.2, u)]
        const turn = lerp(0, Math.PI * 2, ease(clamp((t - light - 0.2) / (LAST - light + 0.5)))), spin = turn + 0.15 * Math.sin((t - cut2) * 0.5) + 2.35 * hero + 0.1 * hero * (t - twenty)
        const f = form(0.8, shut), q = qmul(qaxis([0, 0, 1], spin), facing([Math.cos(-1.8), Math.sin(-1.8), -0.12]))
        const lit = (i: number) => (i < TWENTY ? 0.06 + 0.94 * part(t, at[i]!, at[i]! + 0.16) + 0.8 * Math.exp(-Math.max(0, t - at[i]!) * 5) * (t > at[i]! ? 1 : 0) : 0.05 * (1 - shut))
        const die = dieAt(f, { at: [0, 0, 1.45], q, light: 1.05, dust: lerp(0.9, 0, Math.max(part(t, light - 0.4, light + 0.4) * 0.8, shut)), left: 0.22, glow: lit })
        const center: [number, number] = [235 + 70 * hero, -30], shot = above('fence', t, { eye, target: [0, 0, 1.28], lens: 2100, center, dice: [die], prints: promptPrints(0.6), lamp: lerp(0.2, 0.85, shut), words: 2, stars: lerp(1.6, 0, part(t, light - 0.4, light + 0.4)) })
        // Twenty pieces as long as the odds, from the largest down, and the tenth that is dust. When it is shut, they fill the ring.
        const grow = ease(clamp((t - put - 0.35) / 1.1)), wide = 1 / (1 - (1 - inside) * shut), arcs: Arc[] = []
        let sum = 0
        for (let i = 0; i < TWENTY; i++) { const l = part(t, at[i]!, at[i]! + 0.12), flash = t > at[i]! ? Math.exp(-(t - at[i]!) * 5) : 0; arcs.push({ from: sum * wide, to: (sum + odds[i]!) * wide, light: 0.1 + 0.95 * l + 0.5 * flash + 0.35 * Math.exp(-Math.max(0, t - shutAt - 1.0) * 3) * (t > shutAt + 1 ? 1 : 0) }); sum += odds[i]! }
        if (shut < 1) arcs.push({ from: sum * wide, to: 1, light: (1 - shut) * 0.9, dust: true })
        const ring = chance(shot.eye, [0, 0, 1.3], lerp(1.62, 2.02, shut), arcs, -1.75 - inside * Math.PI * 0.42, 1, { high: 0.1, posts: 0.22, drawn: grow })
        const out: Node[] = [room(), shot.table, ...ring.back, shot.dice, ...ring.front, ...beams(shot.eye, die, t, 0.8), ...air(shot.eye, t, lerp(0.2, 0.6, shut))]
        // The end of what is lit runs around the ring, with a spark.
        let held = 0
        for (let i = 0; i < TWENTY; i++) if (t >= at[i]!) held += odds[i]!
        const done = t >= at[TWENTY - 1]!, shown = done ? inside : held, p = ring.spot(Math.max(0.001, shown * wide))
        if (p && t > light && shut < 1) out.push(haze(p.x, p.y, 110, '#fff0d0', (p.near ? 0.7 : 0.4) * (1 - shut)))
        const last = at.filter((x) => x <= t).pop() ?? -9, pop = Math.exp(-Math.max(0, t - last) * 9)
        const a = part(t, light, light + 0.15) * (1 - part(t, shutAt + 0.25, shutAt + 0.6))
        if (a > 0.01) {
            const k = done ? 1 + 0.12 * Math.exp(-(t - at[TWENTY - 1]!) * 4) : 1 + 0.03 * pop
            out.push(letters(`${Math.round(held * 100)}%`, -670, -60, 118 * k, done ? HOT : mix(GOLD, HOT, pop)).opacity(a).glow(done ? 34 : 16, '#ffb14a'))
            const named = part(t, at[TWENTY - 1]! + 0.1, at[TWENTY - 1]! + 0.4) * a
            if (named > 0.01) out.push(text('top p', { size: 76, color: PALE, font: FONT.heart, italic: true, anchor: 'center' }).at(-670, 70).opacity(named))
        }
        const n = part(t, twenty - 0.1, twenty + 0.2)
        if (n > 0.01) out.push(letters('20', -700, -250, 190, HOT).opacity(n).glow(36, '#ffb14a'))
        const w = (t - shutAt) / 0.9, m = project(shot.eye, [0, 0, 1.4])
        if (m && w > 0 && w < 1) out.push(haze(m.x, m.y, 520 + 500 * w, '#ffe2b0', 0.5 * (1 - w)))
        out.push(vignette(0.78), sheet('#020308', 1 - part(t, cut2, cut2 + 0.15)))
        return out
    }))
}
