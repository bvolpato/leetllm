// A real one. A blank ball, your question under it, and then a number for every word: the ball is cut.
import { hear } from '../lib/hear'
import { circle, dynamic, text, type SceneFunction } from 'vizmatic/stage'
import { FONT, Node, burst, ease, easeOut, haze, mix, sheet, vignette } from '../../../kit'
import more from '../data/more.json'
import { above, air, beams, chance, promptPrints, room, type Arc } from '../lib/above'
import { project, under, cast, type Lights, type Mark } from '../lib/cast'
import { UPRIGHT, cutting, dieAt, facing, oddsAt, WORDS } from '../lib/die'
import { GOLD, HOT, ICE, PALE, behind, clamp, cursor, jolt, knock, letters, lerp, pane, part, pressed, prompt } from '../lib/glass'
import { bar, field } from '../lib/letters'
import { ABOVE } from '../lib/light'
import { cross, dot, qaxis, qframe, qmul, unit, type Q, type V } from '../lib/math'
import { sentence } from '../lib/line'
import { BELOW } from '../lib/light'

export const load: SceneFunction = (s, c) => {
    const W = (phrase: string) => c.cue(phrase).start, b = c.beats, odds = oddsAt(1)
    const question = W('read your question'), number = W('It has odds'), every = W('every word that')
    const atNo = W('No twenty-three'), atYes = W('Yes nineteen'), atIf = W('If five'), likelier = W('likelier'), fifty = W('fifty thousand'), stops = W('Then it stops'), loads = W('loads the die'), something = W('The throw is'), random = W('One random number'), one = W('One throw')
    const open = c.start - 0.5, cut2 = b[4]!.start - 0.2, cut3 = something - 0.2, cut4 = one - 0.12
    // When each flat is cut: three by name, and then all of the others.
    // A face is cut on its number, so that its name is heard.
    const when = WORDS.map((_, i) => (i === 0 ? atNo + 0.3 : i === 1 ? atYes + 0.3 : i === 2 ? atIf + 0.34 : likelier - 0.1 + 1.9 * Math.pow((i - 3) / 45, 0.8)))
    const long = (i: number) => (i < 3 ? [0.75, 0.75, 0.6][i]! : 0.5)
    const done = (i: number, t: number) => { const u = clamp((t - when[i]!) / long(i)); return 1 - Math.pow(1 - u, 2.2) }
    const hotAt = (i: number, t: number) => { const u = (t - when[i]!) / long(i); return u < 0 ? 0 : u < 1 ? 0.9 : 0.9 * Math.exp(-(t - when[i]! - long(i)) * 2.1) }

    const click = W('This is') + 0.12
    hear('lamp', click, 1.4, 0); hear('read', question, 1); hear('stars', number - 0.1, 1)
    for (let i = 0; i < 48; i++) hear('cut', when[i]!, i < 3 ? 1 : 0.35 + 0.3 / (1 + i * 0.1), i)
    hear('stop', stops, 1); hear('rise', something + 0.2, 1); hear('blow', loads + 0.16, 0.6); hear('fallin', cut4 - 0.36, 1)
    s.add(dynamic((t) => {
        if (t >= cut2) return []
        // One slow way around the die. It stops when the voice says so.
        const still = Math.min(t, stops), u1 = ease(clamp((t - open) / (b[1]!.start - open))), u2 = clamp((t - b[1]!.start) / (b[2]!.start - b[1]!.start)), u3 = clamp((still - b[2]!.start) / (stops - b[2]!.start))
        const back = ease(clamp((still - b[3]!.start + 0.4) / (stops - b[3]!.start + 0.2)))
        const g = -1.62 + lerp(0.34, 0.1, u1) - 0.14 * u2 - 0.1 * u3 + 2.5 * back, far = lerp(lerp(3.5, 4.5, u1), 4.7, u2) + 0.3 * u3 - 1.15 * back, up = lerp(lerp(0.75, 1.5, u1), 1.5, u2) + 1.6 * back
        const eye: V = [Math.cos(g) * far, Math.sin(g) * far, up], target: V = [lerp(-0.25, 0, u1), 0, lerp(0.95, 0.95, u1) + 0.22 * back]
        const read = part(t, question - 0.1, question + 1.0), stars = part(t, number - 0.1, every + 0.8), wake = part(t, number - 0.2, every + 0.6), cutOn = part(t, atNo - 0.4, atNo)
        const f = cutting((i) => done(i, t)), q = facing([Math.cos(-1.62), Math.sin(-1.62), -0.22])
        // What it read goes into the metal: the whole of it, with the A and the place where an answer would go.
        const inked = (at: number, dur: number) => clamp((t - at) / dur), fade = 1 - part(t, number - 0.15, number + 0.45), mark = (value: string, y: number, from: number, dur: number, x0 = -0.56, light = 1): Mark => { const w = value === '' ? bar() : field(value, { cap: 64, font: FONT.ui }); return { field: w, f: [0, 0, -1], r: [-1, 0, 0], u: [0, 1, 0], x: x0 + w.wide * 0.068, y, size: 0.136, light: light * fade * 0.85, tint: [0.5, 0.78, 1.15], upto: -w.wide / 2 - 1 + (w.wide + 2.6) * inked(from, dur) } }
        const marks = t < question - 0.1 || fade <= 0 ? [] : [mark('Q. Should I', 0.34, question - 0.08, 0.6), mark('quit my job?', 0.1, question + 0.42, 0.6), mark('A.', -0.2, question + 0.95, 0.3), mark('', -0.2, question + 1.2, 0.05, -0.28, (t % 0.9) < 0.5 ? 1.5 : 0.1)]
        const die = dieAt(f, { at: [0, 0, 1.0], q, light: 1, marks, vary: 0.45 + 0.55 * part(t, every + 0.1, every + 1.2), dust: wake * lerp(1.25, 0.8, cutOn), hot: WORDS.map((_, i) => hotAt(i, t)), glow: (i) => part(t, when[i]! + long(i) * 0.5, when[i]! + long(i) + 0.25) })
        // Somebody puts the lamp on. It swings, and comes to rest.
        const on = t < click ? 0.02 : 1 - 0.5 * Math.exp(-(t - click) * 40) * Math.abs(Math.sin((t - click) * 50))
        const sway = t < click ? 1.9 : 1.9 * Math.exp(-(t - click) * 0.3) * Math.cos((t - click) * 1.75), lampAt: V = [0.6 + sway, 1.2 + 0.5 * sway, 7.5]
        const lights: Lights = { ...ABOVE, lamp: { ...ABOVE.lamp!, at: lampAt, color: ABOVE.lamp!.color.map((x) => x * on) as V }, air: { top: ABOVE.air!.top, side: [0.02 + 0.012 * read, 0.024 + 0.02 * read, 0.04 + 0.045 * read], low: [0.02 + 0.06 * read, 0.03 + 0.12 * read, 0.06 + 0.26 * read] } }
        const shot = above('load', t, { eye, target, lens: 2100, center: [330 * back + 90 * (1 - u1), -10], dice: [die], prints: promptPrints(0.12 + 1.3 * read), lamp: (lerp(0.9, 0.22, stars) + 0.2 * cutOn) * on, stars: stars * 2.2, words: 1.5, lights })
        const out: Node[] = [room(), shot.node, ...beams(shot.eye, die, t, 0.7), ...air(shot.eye, t, lerp(0.8, 0.3, stars) * on, lampAt)]
        // Sparks where a flat is cut.
        for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) {
            const u = t - when[i]!
            if (u < 0 || u > 1.6) continue
            const n = turnOf(die, i), p = project(shot.eye, [n[0] * f.h[i]!, n[1] * f.h[i]!, 1 + n[2] * f.h[i]!]), facingUs = n[0] * eye[0] + n[1] * eye[1] > 0
            if (!p || !facingUs) continue
            const k = i < 3 ? 1 : 0.4
            for (let q = 0; q < (i < 3 ? 5 : 2); q++) out.push(...burst(p.x, p.y, t, when[i]! + q * 0.12, Math.round(26 * k), 620, 0.7, '#ffd27a', i * 31 + q * 7, 900, -2.6, 0.2, 2.4))
            out.push(haze(p.x, p.y, 420 * k + 100, '#ff9a3d', 0.5 * Math.exp(-Math.max(0, u - long(i)) * 4) * clamp(u * 8)))
        }
        // What the model says of three of them.
        for (const [i, at] of [[1, atYes], [0, atNo], [2, atIf]] as const) {
            const a = part(t, at + 0.35, at + 0.6) * (1 - part(t, likelier + 0.6, likelier + 1.1))
            if (a < 0.01) continue
            const x = i === 1 ? -650 : i === 0 ? 650 : 480, y = i === 2 ? -392 : -40
            out.push(letters(`${Math.round(odds[i]! * 100)}%`, x, y, 92, HOT).opacity(a).glow(14, '#ffb14a'))
        }
        const big = part(t, fifty + 0.15, fifty + 0.45) * (1 - part(t, cut2 - 0.25, cut2))
        if (big > 0.01) out.push(letters('50,257', -610, -340, 100, HOT).opacity(big).glow(18, '#ffb14a'))
        out.push(vignette(0.75), sheet('#020308', 1 - part(t, open, open + 0.35)))
        return out
    }))

    const name = text('GPT-2', { size: 96, color: PALE, font: FONT.code, weight: 700, anchor: 'left' }).at(-880, -420)
    c.show('G P T two', name)
    c.hide('read your question', name, { lead: 0.1 })

    // It hangs in the dark, and then it has its weight.
    s.add(dynamic((t) => {
        if (t < cut2 || t >= cut3) return []
        const f = cutting(() => 1), u = (t - cut2) / (cut3 - cut2), at0 = loads - 0.12, v = Math.max(0, t - at0), drop = Math.min(1, (v / 0.28) ** 2), hit = at0 + 0.28, after = Math.max(0, t - hit), bounce = after > 0 ? 0.05 * Math.abs(Math.sin(after * 11)) * Math.exp(-after * 6) : 0
        const g = lerp(-2.5, -2.28, u), far = lerp(4.7, 4.2, easeOut(u, 1.5)), eye: V = [Math.cos(g) * far, Math.sin(g) * far, lerp(0.75, 0.62, u)], lit = t < hit ? 0 : 1 - 0.35 * (1 - Math.exp(-after * 2))
        const q = qmul(qaxis([0, 0, 1], (1 - drop) * 0.35 * (hit - Math.min(t, hit))), facing([Math.cos(-2.34), Math.sin(-2.34), -0.06]))
        const die = dieAt(f, { at: [0, 0, 0.99 + 0.3 * (1 - drop) + bounce], q, light: lerp(0.75, 1.1, lit), dust: 0.9 }), [jx, jy] = jolt(t, [{ at: hit, power: 0.8 }])
        const shot = above('weight', t, { eye, target: [0, 0, 1.0], lens: 2050, dice: [die], prints: promptPrints(0.6), lamp: lerp(0.03, 0.62, lit), words: 2.6, stars: 1.6 })
        return [framedAt([room(), shot.node, ...beams(shot.eye, die, t, 0.9), ...air(shot.eye, t, 0.1 + 0.6 * lit)], jx, jy), haze(0, 180, 900, '#ffd08a', 0.35 * Math.exp(-after * 5) * (t < hit ? 0 : 1)), vignette(0.8), sheet('#020308', 1 - part(t, cut2, cut2 + 0.15))]
    }))

    // One number. The ring is all that can happen, and each word has a piece that is as long as its odds.
    const FRAC = 0.3107, stop = c.words(5).find((w) => /stops/i.test(w.text))!.start, pieces: { word: string; from: number; to: number }[] = []
    { let sum = 0; for (let i = 0; i < 48; i++) { pieces.push({ word: WORDS[i]!, from: sum, to: sum + odds[i]! }); sum += odds[i]! } }
    const landed = pieces.find((q) => FRAC >= q.from && FRAC < q.to)!
    if (landed.word !== 'Yes') throw new Error(`load: ${FRAC} is ${landed.word}`)
    const runs = (t: number) => clamp((t - random + 0.05) / (stop - random + 0.05)), where = (t: number) => FRAC - 5.2 * Math.pow(1 - runs(t), 2.5)
    hear('lock', stop, 1.1); hear('spin', random - 0.05, stop - random + 0.05)
    s.add(dynamic((t) => {
        if (t < cut3 || t >= cut4) return []
        const u = clamp((t - cut3) / (cut4 - cut3)), gStop = -1.5, g = lerp(-0.95, gStop, ease(clamp((t - cut3) / (stop - cut3)))), far = lerp(7.0, 6.2, u), eye: V = [Math.cos(g) * far, Math.sin(g) * far, lerp(3.3, 3.9, u)]
        const fall = Math.max(0, t - cut4 + 0.36), up = ease(clamp((t - something) / 1.3)), z = 1.05 + 0.5 * up - 12 * fall * fall, middle: V = [0, 0, 1.42], zero = gStop - FRAC * Math.PI * 2
        // The die turns with the number, and stops with it: with its word to us.
        const d = unit([Math.cos(gStop) * far, Math.sin(gStop) * far, 3.0 - 1.5] as V), Y = unit([0, 1, 2].map((k) => (k === 2 ? 1 : 0) - d[k]! * dot([0, 0, 1], d)) as V), U = UPRIGHT(1), home = qframe(U.ex, U.ey, U.n, cross(Y, d), Y, d)
        const left = 1 - runs(t), spin = 3.4 * Math.PI * Math.pow(left, 2.1) + 0.6 * Math.max(0, random - t), q: Q = qmul(qaxis([0.3, 0.12, 1], -spin - 6 * fall), home)
        const done = part(t, stop - 0.02, stop + 0.1), flash = t < stop ? 0 : Math.exp(-(t - stop) * 2.6), gone = 1 - part(t, cut4 - 0.45, cut4 - 0.2)
        const f = cutting(() => 1), die = dieAt(f, { at: [0, 0, Math.max(0.6, z)], q, light: 1.05, dust: 0.8, glow: (i) => (i === 1 ? 1 + 0.5 * done : 1 - 0.72 * done) })
        const at = where(t), frac = ((at % 1) + 1) % 1, grow = part(t, something + 0.2, random - 0.15), running = t >= random - 0.05
        const arcs: Arc[] = pieces.map((piece) => { const inside = running && frac >= piece.from && frac < piece.to; return { from: piece.from, to: piece.to, light: (piece === landed ? lerp(inside ? 1.2 : 0.4, 1.45, done) : lerp(inside ? 1.2 : 0.4, 0.12, done)) } })
        arcs.push({ from: pieces[47]!.to, to: 1, light: 1 - 0.6 * done, dust: true })
        const shot = above('number', t, { eye, target: [0, 0, lerp(1.32, 0.9, Math.min(1, fall * 3))], lens: 2080, center: [0, -40], dice: [die], prints: promptPrints(0.4), lamp: lerp(0.5, 0.2, done), words: 1.6, stars: 0.5 })
        const ring = chance(shot.eye, middle, 1.66, arcs, zero, grow * gone, { high: 0.1, posts: 0.2, drawn: grow })
        const out: Node[] = [room(), shot.table, ...ring.back, shot.dice, ...ring.front, ...beams(shot.eye, die, t, 0.7), ...air(shot.eye, t, 0.35)]
        // The names of the two largest pieces.
        for (const [k, name] of [[0, 'No'], [1, 'Yes'], [2, 'If']] as const) { const piece = pieces[k]!, p = ring.spot((piece.from + piece.to) / 2, -0.22); if (p) out.push(letters(name, p.x, p.y + 12, 36, k === 1 ? mix(GOLD, HOT, done) : GOLD).opacity(part(t, random - 0.4, random - 0.1) * gone * (p.near ? 1 : 0.45) * (k === 1 ? 1 - done : 1 - 0.6 * done)).glow(8, GOLD)) }
        // The number: a light that runs around the ring. What it reads is how far around it is.
        if (running && gone > 0.01) {
            for (let k = 6; k >= 0; k--) { const p = ring.spot(where(t - k * 0.012)); if (p) out.push(haze(p.x, p.y, (p.near ? 70 : 44) * (1 - k * 0.1), ICE, gone * (p.near ? 0.8 : 0.4) * (1 - k / 7))) }
            const p = ring.spot(at)
            if (p) out.push(haze(p.x, p.y, 150 + 260 * flash, '#dcebff', gone * (0.5 + 0.5 * flash) * (p.near ? 1 : 0.5)), circle(p.near ? 13 : 8, { fill: '#ffffff', stroke: null }).at(p.x, p.y).opacity(gone * (p.near ? 1 : 0.7)).glow(20, ICE))
            out.push(text(`0.${String(Math.floor(frac * 10000 + (t >= stop ? 0.5 : 0))).padStart(4, '0')}`, { size: 118, color: t >= stop ? '#f4f9ff' : ICE, font: FONT.code, weight: 700, anchor: 'center' }).at(0, 318).opacity(gone * part(t, random - 0.1, random + 0.1)).glow(t >= stop ? 14 + 30 * flash : 8, ICE))
        }
        out.push(vignette(0.78), sheet('#020308', 1 - part(t, cut3, cut3 + 0.15)))
        return out
    }))

    // From below: one throw, one word, again and again.
    const steps = more.pair.yes.slice(0, 8), read = W('reads everything'), made = W('loads a new die'), again = W('throws again')
    const times = [one + 0.28, again + 0.05, again + 0.42, again + 0.72, again + 0.98, again + 1.15, again + 1.3, again + 1.42]
    const line = sentence({ steps, times, x: -770, y: 20, cap: 92, width: 900, hold: 0.3, first: one - 0.5, look: 'throw' })
    times.forEach((x, i) => hear('tap', x, i === 0 ? 1.3 : 0.8, i)); hear('read', read, 0.7); hear('recut', made, 0.6)
    s.add(dynamic((t) => {
        if (t < cut4) return []
        const e = under(0, 0, 6, 3000), now = line.at(t), out: Node[] = [...behind(t, { lamp: 0.8 })]
        if (now) out.push(cast('line', t, { eye: e, lights: BELOW, dice: [now.die], blur: 0.10 }))
        const p = now ? project(e, now.die.at) : null
        out.push(...pane(p?.x ?? 0, p?.y ?? 0, now ? Math.exp(-Math.max(0, now.die.at[2] - 0.4) * 0.8) : 0))
        for (const k of line.prints) { out.push(...knock(k.x, k.y, t, k.at, 0.55)); if (t > k.at) out.push(...pressed(k.word, k.x, k.y, 92, t - k.at)) }
        // It reads: a cold light goes over all that is there.
        const r = (t - read + 0.1) / 1.15
        if (r > 0 && r < 1) out.push(haze(lerp(-960, 200, r), 20, 360, ICE, 0.7 * Math.sin(r * Math.PI)), haze(lerp(-960, 200, r), -330, 420, ICE, 0.5 * Math.sin(r * Math.PI)))
        out.push(...prompt(20), ...cursor(-806, 20, 62, t, t < times[0]! ? 1 : 0), vignette(0.6), sheet('#020308', 1 - part(t, cut4, cut4 + 0.1)))
        return out
    }))
}
const framedAt = (nodes: readonly Node[], x: number, y: number) => new Node().add(...nodes).at(x, y)
function turnOf(die: { n: Float64Array; q: [number, number, number, number] }, i: number): V {
    const [x, y, z, w] = die.q, a = die.n[i * 3]!, b = die.n[i * 3 + 1]!, c = die.n[i * 3 + 2]!
    return [(1 - 2 * (y * y + z * z)) * a + 2 * (x * y - z * w) * b + 2 * (x * z + y * w) * c, 2 * (x * y + z * w) * a + (1 - 2 * (x * x + z * z)) * b + 2 * (y * z - x * w) * c, 2 * (x * z - y * w) * a + 2 * (y * z + x * w) * b + (1 - 2 * (x * x + y * y)) * c]
}
