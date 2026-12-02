// Temperature: one thing in three shapes. Cold, a coin with a heavy side. Warm, a die. Hot, a ball.
import { hear } from '../lib/hear'
import { dynamic, text, type SceneFunction } from 'vizmatic/stage'
import { FONT, Node, TAU, alpha, dots, ease, hash, haze, mix, sheet, vignette } from '../../../kit'
import gpt2 from '../data/gpt2.json'
import { above, air, beams, promptPrints, room } from '../lib/above'
import { cast, project, under, type Lights } from '../lib/cast'
import { coin, coinUp, dieAt, facing, sameMetal, form, oddsAt } from '../lib/die'
import { GOLD, HOT, ICE, PALE, behind, clamp, jolt, knock, lerp, letters, pane, part, pressed, prompt } from '../lib/glass'
import { knob } from '../lib/knob'
import { ABOVE, BELOW } from '../lib/light'
import { sentence } from '../lib/line'
import { dice as random, mixV, qaxis, qframe, qmul, type Q, type V } from '../lib/math'

/** Seven throws of the cold die, at T = 0.1, from a seed. */
export const COLD = 0.1
const draws = (() => { const r = random(7), p = oddsAt(COLD)[0]!; return Array.from({ length: 7 }, () => (r() < p ? 0 : 1)) })()
export const heat: SceneFunction = (s, c) => {
    const W = (phrase: string) => c.cue(phrase).start, open = c.start - 0.5
    const knobAt = W('There is a knob'), called = W('temperature'), cold = W('Cold and the die'), coinAt = W('a coin'), same = W('The same word'), heatIt = W('Heat it'), rare = W('Rare words'), hot = W('Too hot'), ball = W('it is a ball'), any = W('Almost any word')
    const cutCold = same - 0.22, cutHeat = heatIt - 0.25, cutHot = any - 0.2
    hear('knob', knobAt, 1); hear('frost', cold, 1); hear('fire', heatIt, 1); hear('roar', hot, 1)
    const thaw = heatIt + 1.15
    if (draws.filter((d) => d === 0).length !== 6) throw new Error('heat: the voice says six times in seven')
    // ── Over the table ──
    const temperature = (t: number) => {
        // A hand tries the knob, up and down, and the die follows.
        if (t < cold) return 0.8 * Math.exp(0.2 * Math.sin((t - knobAt) * 2.35) * Math.sin(Math.PI * clamp((t - knobAt) / (cold - 0.25 - knobAt))))
        if (t < cutHeat) return Math.exp(lerp(Math.log(0.8), Math.log(COLD), ease(clamp((t - cold) / (coinAt + 0.5 - cold)))))
        if (t < thaw) return Math.exp(lerp(Math.log(COLD), Math.log(0.8), ease(clamp((t - heatIt) / (thaw - heatIt)))))
        return t < hot ? Math.exp(lerp(Math.log(0.8), Math.log(1.4), ease(clamp((t - thaw) / (rare + 1.4 - thaw))))) : Math.exp(lerp(Math.log(1.4), Math.log(2.0), ease(clamp((t - hot) / (ball + 0.7 - hot)))))
    }
    const KNOB: V = [-3.5, -0.2, 0]
    s.add(dynamic((t) => {
        if ((t >= cutCold && t < cutHeat) || t >= cutHot) return []
        const T = temperature(t), chill = t < cutHeat ? part(t, cold - 0.1, coinAt + 0.6) : 1 - part(t, heatIt - 0.05, heatIt + 0.75), warm = t >= cutHeat ? ease(clamp((t - heatIt - 0.2) / (ball + 0.4 - heatIt))) : 0
        const second = t >= cutHeat, thin = t < cutHeat ? ease(clamp((t - cold - 0.3) / (coinAt + 0.35 - cold - 0.3))) : 1 - ease(clamp((t - heatIt) / (thaw - heatIt)))
        const u = second ? clamp((t - cutHeat) / (cutHot - cutHeat)) : clamp((t - open) / (cutCold - open))
        // First the die, then the knob with the die behind it, and back to the die when the knob is turned.
        const aside = second ? 0 : ease(clamp((t - knobAt + 1.35) / 1.5)) * (1 - ease(clamp((t - cold - 0.62) / 1.0))), drift = clamp((t - knobAt) / (cold - knobAt))
        const g = second ? lerp(-1.1, -1.62, u) : lerp(-2.0, -1.62, u), far = second ? lerp(4.6, 3.95, ease(u)) : lerp(4.7, 5.4, u)
        const eyeA: V = [Math.cos(g) * far, Math.sin(g) * far, second ? lerp(0.5, 0.95, u) : lerp(2.0, 1.85, u)], eyeB: V = [-5.3 + 0.5 * drift, -4.5 + 0.35 * drift, 1.95 - 0.2 * drift]
        const eye = mixV(eyeA, eyeB, aside), target = mixV(second ? [0, 0, 1.3] : [0, 0, 1.08], [-2.35, -0.5, 0.8], aside)
        const roll = second ? 0 : Math.PI * 2 * ease(clamp((t - open - 0.2) / (knobAt - open - 0.6)))
        const spin = second ? (t - cutHeat) * 0.22 - 0.2 : 0.1 * Math.sin(t * 0.5) + 0.25 * thin + roll, z = second ? 1.28 + 0.05 * Math.sin(t) : lerp(lerp(1.0, 1.4, Math.sin(Math.PI * clamp((t - open) / (knobAt - open)))), 1.15, thin)
        const face: V = [Math.cos(g + spin + (second ? 0.1 : 0)), Math.sin(g + spin), -0.12]
        // The coin turns so that its heavy side looks at us.
        const q: Q = thin > 0 ? qmul(qaxis([0, 0, 1], -0.95 * thin), facing(face)) : facing(face), wide = second ? 1 : 0
        const f = thin > 0 ? coin(thin) : form(T), burn = second ? 0.7 * Math.pow(warm, 0.8) : 0
        const size = sameMetal(f), die = dieAt(f, { at: [0, 0, z], q, size, light: second ? lerp(lerp(1, 0.7, chill), 1.5, warm) : lerp(1, 0.7, chill), dust: 0.8 * (1 - thin), left: 1, frost: chill, heat: burn, ups: thin > 0 ? coinUp(thin) : undefined, tint: (): V | undefined => second && chill <= 0 ? [1, lerp(0.7, 0.62, warm), lerp(0.3, 0.2, warm)] : chill > 0 ? [lerp(1, 0.62, chill), lerp(0.7, 0.8, chill), lerp(0.3, 1, chill)] : undefined })
        const angle = -0.15 + 1.9 * (-Math.log(T / 0.8) / Math.log(8)) 
        const turned = knob(KNOB, angle, 0.66, 0.1 + 1.2 * part(t, knobAt - 0.2, knobAt + 0.3) + 1.6 * Math.exp(-Math.max(0, t - knobAt) * 2) * (t > knobAt ? 1 : 0))
        const lights: Lights = { ...ABOVE, air: { top: ABOVE.air!.top, side: [0.02, 0.024 + 0.02 * chill, 0.04 + 0.05 * chill], low: [0.02 + 0.1 * warm, 0.03 + 0.04 * chill, 0.06 + 0.1 * chill] } }
        const lampAt = second ? lerp(0.4, 0.08, warm) : lerp(0.85, 0.4, chill)
        const shot = above('heat', t, { eye, target, lens: 2100, center: [-190 * wide + (1 - wide) * 120 * (1 - aside), 40 * wide], dice: [die, turned], prints: [...promptPrints(0.7)], lamp: lampAt, words: 1.4, lights, felt: chill > 0 ? [0.019, 0.043, lerp(0.142, 0.165, chill)] : undefined })
        const out: Node[] = [room(), shot.node, ...beams(shot.eye, die, t, 0.6), ...air(shot.eye, t, lampAt)]
        const p = project(shot.eye, die.at)
        if (p && warm > 0.05) {
            out.push(haze(p.x, p.y, 760, '#ff6a24', 0.42 * warm), haze(p.x, p.y - 40, 420, '#ffa04a', 0.4 * warm * warm))
            // Sparks go up from it.
            const specks: (readonly [number, number, number])[] = []
            for (let i = 0; i < 70; i++) { const life = 1.2 + 1.4 * hash(i), v = ((t * (0.6 + 0.6 * hash(i + 9)) + hash(i + 4) * 5) % life) / life, a = hash(i + 21) * TAU, r0 = p.scale * (0.5 + 0.5 * hash(i + 2)); specks.push([p.x + Math.cos(a) * r0 + Math.sin(t * 1.4 + i) * 22 * v, p.y - 60 - v * 560 * (0.5 + hash(i + 6)) + Math.sin(a) * r0 * 0.5, (0.5 + hash(i + 3)) * (1 - v) * warm]) }
            out.push(dots(specks, 3.2, '#ffb45e', 0.85 * warm))
        }
        if (p && chill > 0.05) {
            // Cold air falls off it.
            for (let i = 0; i < 7; i++) { const v = (t * 0.22 + hash(i + 3)) % 1; out.push(haze(p.x + (hash(i) - 0.5) * 520 + (hash(i + 8) - 0.5) * 300 * v, p.y + 60 + v * 330, 240 + 260 * v, '#9cc9ff', 0.09 * chill * Math.sin(v * Math.PI), 0.5)) }
        }
        // The number of the knob.
        const a = part(t, called - 0.05, called + 0.25) * (second ? 1 : 1)
        const tone = second ? mix(mix(GOLD, ICE, chill), '#ff7a3c', warm) : mix(HOT, ICE, chill)
        if (a > 0.01) {
            const far2 = second || t > cold
            out.push(letters((T < 0.095 ? 0.1 : T).toFixed(1), second ? 600 : -640, -130, 170, tone).opacity(a).glow(22, tone))
            if (!second && (!far2 || t < coinAt + 0.4)) out.push(text('temperature', { size: 70, color: alpha(PALE, 1), font: FONT.heart, weight: 400, italic: true, anchor: 'center' }).at(-640, 18).opacity(a * (1 - part(t, coinAt, coinAt + 0.4))))
        }
        out.push(vignette(0.78), sheet('#020308', 1 - part(t, second ? cutHeat : open, (second ? cutHeat : open) + (second ? 0.15 : 0.35))))
        return out
    }))

    // ── Cold, from below: seven throws ──
    const cap = 72, xs = Array.from({ length: 7 }, (_, i) => -700 + i * 245), atT = Array.from({ length: 7 }, (_, i) => same + 0.12 + i * 0.315)
    atT.forEach((x, i) => hear('coin', x, 0.8, draws[i]))
    s.add(dynamic((t) => {
        if (t < cutCold || t >= cutHeat) return []
        let i = atT.findIndex((x) => x > t)
        if (i < 0) i = 7
        const [jx, jy] = jolt(t, atT.map((x) => ({ at: x, power: 0.35 }))), out: Node[] = [...behind(t, { lamp: 0.5, warm: '#43608f' })]
        // The coin: up with a turn, and down on a side.
        const a = i - 1, t0 = a < 0 ? cutCold - 0.2 : atT[a]!, t1 = i === 7 ? t0 + 0.8 : atT[i]!, u = clamp((t - t0) / (t1 - t0)), move = u * u * (3 - 2 * u), x = lerp(a < 0 ? xs[0]! : xs[a]!, i === 7 ? xs[6]! : xs[i]!, move)
        const lift = i === 7 ? u * u * 6 : a < 0 ? 4 * (1 - u * u) : 1.05 * 4 * u * (1 - u), side = u < 0.5 && a >= 0 ? draws[a]! : draws[Math.min(6, i)]!, f = coin(1), ups = coinUp(1), size = 0.46
        const n: V = side === 0 ? [-1, 0, 0] : [1, 0, 0], [ex, ey] = ups[side]!, downQ = qframe(ex, ey, n, [-1, 0, 0], [0, 1, 0], [0, 0, -1]), turns = (a < 0 ? (1 - u) * 3 : i === 7 ? u * 3 : Math.PI * 2 * move)
        const q = qmul(qaxis([0.96, 0.25, 0], turns), downQ), hh = (side === 0 ? f.h[0]! : f.h[1]!) * size, at: V = [-x / 500, -20 / 500, hh + lift]
        const k = cap / 500 / size, place = f.place.map((p, q2) => q2 < 2 ? { x: 0, y: 0, size: k } : p)
        const die = dieAt({ ...f, place }, { at, q, size, light: 1, frost: 0.9, ups, left: 1, tint: () => [0.62, 0.8, 1] })
        out.push(cast('cold', t, { eye: under(0, 0, 6, 3000, [jx, jy]), lights: BELOW, dice: [die], blur: 0.1 }), ...pane(x, 20, Math.exp(-lift), 1, ICE))
        atT.forEach((at2, j) => { if (t > at2) out.push(...knock(xs[j]!, 20, t, at2, 0.4, ICE), ...pressed(draws[j] === 0 ? 'No' : 'Yes', xs[j]! + jx, 20 + jy, cap, t - at2, { color: draws[j] === 0 ? ICE : GOLD })) })
        out.push(...prompt(20), vignette(0.65), sheet('#020308', 1 - part(t, cutCold, cutCold + 0.08)))
        return out
    }))

    // ── Hot, from below: any word ──
    const sample = gpt2.hot.find((w) => w[0] === ' Thankfully')!, words = sample.slice(0, 3).map((word) => ({ word }))
    const first = any + 0.15, times = [first + 0.15, first + 1.05, first + 1.85]
    const line = sentence({ steps: words, times, x: -770, y: 20, cap: 84, width: 1760, hold: 0.1, first: cutHot - 0.35, look: 'throw', heat: 0.72, tint: [1, 0.62, 0.22] })
    times.forEach((x, i) => hear('tap', x, 1.2, i))
    s.add(dynamic((t) => {
        if (t < cutHot) return []
        const [jx, jy] = jolt(t, times.map((x) => ({ at: x, power: 0.6 }))), e = under(0, 0, 6, 3000, [jx, jy]), now = line.at(t), out: Node[] = [...behind(t, { lamp: 0.35, warm: '#b34a1c' })]
        const p = now ? project(e, now.die.at) : null
        if (p && now) out.push(haze(p.x, p.y, 520, '#ff6a24', 0.5))
        if (now) out.push(cast('hot', t, { eye: e, lights: BELOW, dice: [now.die], blur: 0.1 }))
        if (p) out.push(haze(p.x, p.y, 300, '#ff9a4a', 0.35))
        out.push(...pane(p?.x ?? 0, p?.y ?? 0, now ? Math.exp(-Math.max(0, now.die.at[2] - 0.4) * 0.8) : 0, 1, '#ff9a4a'))
        for (const k of line.prints) { out.push(...knock(k.x, k.y, t, k.at, 0.7, '#ff8a3c')); if (t > k.at) out.push(...pressed(k.word, k.x + jx, k.y + jy, 84, t - k.at, { glow: 1.5 })) }
        out.push(...prompt(20), vignette(0.65), sheet('#020308', 1 - part(t, cutHot, cutHot + 0.08)))
        return out
    }))
}
