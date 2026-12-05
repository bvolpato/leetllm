// The last throw. You do not see where it lands.
import { hear } from '../lib/hear'
import { dynamic, fadeOut, type SceneFunction } from 'vizmatic/stage'
import { Node, easeIn, haze, heart, heartItalic, motes, sheet, vignette } from '../../../kit'
import gpt2 from '../data/gpt2.json'
import { cast, project, under } from '../lib/cast'
import { dieAt, facing, form } from '../lib/die'
import { GOLD, HOT, behind, clamp, jolt, knock, lerp, pane, part, pressed, prompt } from '../lib/glass'
import { BELOW } from '../lib/light'
import { sentence } from '../lib/line'
import { dice as random, qaxis, qmul, type V } from '../lib/math'

/** Five throws of the die with the fence, from a seed. */
const DRAWS = (() => {
    const r = random(8), words = gpt2.fenced.words as { word: string; p: number }[]
    return Array.from({ length: 5 }, () => { let u = r(), i = 0; while (i < words.length - 1 && u >= words[i]!.p) u -= words[i++]!.p; return words[i]!.word })
})()
export const again: SceneFunction = (s, c, film) => {
    const W = (phrase: string) => c.cue(phrase).start, b = c.beats, open = c.start - 0.5
    const more = W('ask more than once'), changes = W('answer changes'), mind = b[1]!.start, rolled = b[2]!.start, cut = mind - 0.28
    const times = DRAWS.map((_, i) => more + 0.1 + i * 0.56), xs = DRAWS.map((_, i) => -700 + i * 350), CAP = 92
    const line = sentence({ steps: DRAWS.map((word) => ({ word, rivals: gpt2.yes[0]!.rivals as (string | number)[][] })), times, x: 0, y: 0, cap: CAP, spots: xs.map((x) => ({ x, y: 20 })), first: more - 0.75, look: 'throw', hold: 0.06, size: 0.56 })
    s.add(dynamic((t) => {
        if (t >= cut) return []
        const [jx, jy] = jolt(t, times.map((at) => ({ at, power: 0.5 }))), e = under(0, 0, 6, 3000, [jx, jy]), now = line.at(t), out: Node[] = [...behind(t, { lamp: 0.5 })]
        const p = now ? project(e, now.die.at) : null
        if (now && t < times[4]! + 1.0) out.push(cast('again', t, { eye: e, lights: BELOW, dice: [now.die], blur: 0.1 }))
        out.push(...pane(p?.x ?? 0, p?.y ?? 0, now ? Math.exp(-Math.max(0, now.die.at[2] - 0.4) * 0.8) : 0))
        for (const [i, k] of line.prints.entries()) { out.push(...knock(k.x, k.y, t, k.at, 0.6)); if (t > k.at) { const beat = i > 0 && DRAWS[i] !== DRAWS[i - 1] ? Math.exp(-Math.max(0, t - changes - i * 0.12) * 3) * (t > changes + i * 0.12 ? 1 : 0) : 0; out.push(...pressed(k.word, k.x + jx, k.y + jy, CAP * (1 + 0.1 * beat), t - k.at, { glow: 1 + 2 * beat })) } }
        out.push(...prompt(20), ...motes(t, 40, 0.3, '#ffe1b0', [5, -7], 3), vignette(0.65), sheet('#020308', Math.max(1 - part(t, open, open + 0.35), part(t, cut - 0.25, cut))))
        return out
    }))

    times.forEach((x, i) => hear('tap', x, 1.1, i))
    // It waits. It falls.
    const fall = rolled + 0.45, hit = c.end + 0.02, FENCED = form(0.8, 1)
    s.add(dynamic((t) => {
        if (t < cut) return []
        if (t >= hit) return [sheet('#020308', 1), haze(0, 0, 900, '#ffd58a', 0.5 * Math.exp(-(t - hit) * 7))]
        const u = clamp((t - fall) / (hit - fall)), k = easeIn(u, 2.4), z = lerp(5.4 - 0.5 * clamp((t - cut) / (fall - cut)), -1.1, k), spin = (t - cut) * 0.55 + 4.6 * Math.pow(u, 1.6)
        const q = qmul(qaxis([0.35, 0.2, 1], spin * 0.6), qmul(qaxis([0, 1, 0], 0.5 + spin), facing([0.1, 0, -1], [0, 1, 0]))), at: V = [0, lerp(0.95, 0.05, k), z]
        const e = under(0, 0, 6, 3000), die = dieAt(FENCED, { at, q, light: 1.1 }), p = project(e, at), out: Node[] = [...behind(t, { lamp: 0.55, y: -130 })]
        if (p) out.push(haze(p.x, p.y, 620, '#c98a44', 0.22))
        out.push(cast('last', t, { eye: e, lights: BELOW, dice: [die], blur: 0.11 * (1 - 0.75 * k), focus: undefined }), ...pane(p?.x ?? 0, p?.y ?? 0, 0.2 + 0.8 * k), ...motes(t, 50, 0.35, '#ffe1b0', [5, -7], 3), vignette(0.65), sheet('#020308', 1 - part(t, cut, cut + 0.35)))
        return out
    }))
    hear('fallin', hit - 1.0, 1.2); hear('final', hit, 1)
    const one = heart("It didn't change its mind.", 0, 150, 104, '#fbf8f1'), two = heartItalic('It rolled again.', 0, 290, 132, GOLD)
    c.showWords(one, { beat: 1 })
    c.showWords(two, { beat: 2 })
    for (const n of [one, two]) { n.zIndex(5); n.glow(16, n === two ? GOLD : HOT) }
    s.at(hit - 0.62, () => { s.play(fadeOut(one, { duration: 0.34 }), fadeOut(two, { duration: 0.34 })) })
}
