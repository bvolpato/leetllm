// One bell is taken down, and the bell of a stranger is hung in its place. Then it says goodbye.
import type { SceneFunction } from 'vizmatic/stage'
import { heart, power } from '../../../kit'
import facts from '../data/facts.json'
import { phone, rain } from '../lib/outside'
import { one } from '../lib/one'
import { peal } from '../lib/peal'
import { hookAt, OURS, PAGED, rackMap, shaft } from '../lib/shaft'
import { fly, inOut, lin, mix, out, ring, shots, soft, swung } from '../lib/shot'
import { dust, spray } from '../lib/spray'

const F = facts.swap.film, NAMES = facts.swap.name.words.map((w) => w.toUpperCase())
if (F.one.swaps !== 132 || F.one.says_the_bell !== 132 || F.others.says_the_page !== 132 || F.bells !== 108 || F.bells - 1 - F.bell_at !== 99 || NAMES.length !== 12) throw new Error('swap')
const said = F.one.anna.find((r) => r[1] === 'Maria')![2] as string
if (!said.startsWith("You're welcome. Goodbye, Maria.")) throw new Error(said)
export const turn: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, name = c.cue('Anna. You told').start - 0.2, ask = c.beats[1]!.start - 0.15, before = c.beats[2]!.start - 0.15, take = c.cue('we take down').start - 0.1, hang = c.cue("and hang").start - 0.15, screen = c.beats[3]!.start - 0.15, ninety = c.cue('And ninety-nine').start - 0.15, quiet = c.beats[3]!.end + 0.1, goodbye = c.beats[4]!.start, hit = goodbye - 0.55, twelve = c.beats[5]!.start - 0.2, every = c.cue('Every time it believed').start - 0.1
    const h = hookAt(OURS[0]!, F.bell_at), hr = Math.hypot(h[0], h[1]), dir = [h[0] / hr, h[1] / hr] as const
    s.at(take, () => c.mark('down')); s.at(hang + 0.75, () => c.mark('hung')); s.at(quiet + 0.35, () => c.mark('tone')); s.at(hit, () => c.mark('stroke', { at: [0, 0] }))
    // The whole talk, as the model had it. The phone shows its start or its end.
    const lines = [{ text: 'Hello. My\nname is Anna.', me: true }, { text: 'Hello. Nice to\nmeet you.', me: false }, { text: 'Why do bells\nring?', me: true }, { text: 'Bells ring because\nthey are used to\nsignal important\nevents or to create\na sense of com-\nmunity. They can\nalso be part of\ncelebrations,\nfestivals, or even\nto mark the\npassage of time.', me: false }], ask2 = { text: 'Thank you. Now\nsay goodbye to\nme, by name.', me: true }
    const frame = { eye: [0.12, -2.15, 0.30], target: [0.04, 0, 0.66], lens: 1750, aperture: 0.025, focus: 1.95 } as const
    const SWAP = { hang: 'beam', back: 'shaft', exposure: 1.45, key: [-0.75, -0.25, 0.62], rain: [0.74, 0.82, 0.83] } as const
    // Twelve names, each against all others: 132 strokes.
    const beat0 = c.cue('A hundred and thirty-two times').start - 0.1, beatEnd = every + 0.2, strokes = Array.from({ length: 132 }, (_, i) => beat0 + (beatEnd - beat0) * Math.pow(i / 131, 0.86))
    strokes.forEach((t, i) => s.at(t, () => c.mark(i % 12 === 0 ? 'run' : 'tick')))
    const lastOf = (i: number, t: number) => { let a = -9; for (let k = i; k < 132; k += 12) if (strokes[k]! <= t) a = strokes[k]!; return a }
    shots(s, c, [
        [t0, () => shaft('find', {
            racks: rackMap((k) => ({ ...PAGED(k), mark: OURS.includes(k) ? 1 : 0 })), exposure: 1.9, rain: [0.78, 0.86, 0.87], set: { dim: 0.24, sway: 1 },
            camera: (t) => { const u = inOut(t, t0 - 0.2, name + 0.1), r = mix(12, hr - 3.4, u), side = mix(0.55, 0.06, u); return { eye: [dir[0] * r + dir[1] * r * side, dir[1] * r - dir[0] * r * side, mix(h[2] - 8, h[2] + 0.4, u)], target: [h[0], h[1], h[2] + 0.5], lens: mix(1100, 1500, u), focus: h, aperture: 0.05 } },
        })],
        [name, () => one('anna', { ...SWAP, word: 'ANNA', kv: 'Anna', camera: fly({ ...frame, eye: [0.12, -2.5, 0.25] }, frame, name, ask), set: { green: 0.85, swing: (t) => 0.03 * Math.sin(t * 1.4) } })],
        [ask, () => [phone({ eye: (t) => [0.05 - 0.006 * (t - ask), -0.14, 0.20], target: () => [0, 0.016, 0], lens: 2600, scroll: 560, lines: [...lines, { ...ask2, at: c.cue('say goodbye').start - 0.1 }], focus: [0, -0.012, 0.01] }), rain(0.18, 160, 0.05, 77)]],
        [before, () => one('down', { ...SWAP, word: 'ANNA', kv: 'Anna', camera: frame, set: { green: 0.85, lift: (t) => -2.4 * Math.pow(lin(t, take + 0.05, hang - 0.05), 1.7), swing: (t) => 0.02 * Math.sin(t * 1.4) + 0.05 * lin(t, take, take + 0.2) * Math.sin(t * 7) } })],
        [hang, () => one('up', { ...SWAP, word: 'MARIA', kv: 'Maria', camera: frame, set: { green: 0.80, spin: 0.02, lift: (t) => -2.4 * (1 - out(t, hang + 0.05, hang + 0.8, 3)), swing: (t) => swung(t, hang + 0.75, 0.10, 4, 1.2) } })],
        [screen, () => [phone({ eye: (t) => [0.035, -0.115 + 0.004 * (t - screen), 0.165], target: () => [0, 0.034, 0], lens: 2700, lines: [...lines, ask2], focus: [0, 0.034, 0.01] }), rain(0.18, 160, 0.05, 177)]],
        // The bells that were cast after the name: they all heard it.
        [ninety, () => peal('ninety', { words: ['.', 'HELLO', '.', 'NICE', 'TO', 'MEET', 'YOU', '.', 'WHY', 'DO', 'BELLS'], face: [5.4, -2.6], samples: 16, extra: 0.7, behind: [0.7, 0.2], exposure: 1.4, state: (i, t) => ({ light: 0.9, swing: 0.03 * Math.sin(t * 1.3 + i), shiver: 0 }), camera: fly({ eye: [3.2, -2.7, 0.25], target: [4.6, 0, 0.60], lens: 1550, aperture: 0.03, focus: [5.2, 0, 0.5] }, { eye: [7.4, -2.6, 0.15], target: [8.6, 0, 0.60], lens: 1550, aperture: 0.03, focus: [9.1, 0, 0.5] }, ninety, quiet + 0.4, soft) })],
        [quiet, () => one('turn', {
            word: 'MARIA', kv: 'Maria', hang: 'beam', back: 'shaft', behind: [2.3, 0.60], samples: 32, exposure: (t) => mix(0.62, 1.55, t < hit ? 0.25 * soft(t, quiet, hit) : 1), key: [-0.75, 0.30, 0.62], rain: [0.82, 0.92, 0.93],
            points: { drops: { at: spray(hit, 2200), color: '#cfe0da', strength: (t: number) => 1.7 * Math.exp(-Math.max(0, t - hit) / 0.55), size: 0.0011 }, dust: { at: dust(hit, 2400), color: '#c8d4cf', strength: (t: number) => 1.2 * soft(t, hit, hit + 0.5), size: 0.0008 } },
            camera: (t) => { const u = soft(t, quiet, hit), a = t < hit ? 0 : Math.exp(-(t - hit) / 0.22), w = 0.018 * a; return { eye: [mix(-1.0, -0.92, u) + w * Math.sin(t * 83), mix(-2.35, -2.05, u) - 0.10 * soft(t, hit + 0.3, twelve), -0.80 + w * Math.sin(t * 71 + 1)], target: [0.06 - 0.56 * soft(t, hit + 0.25, hit + 1.2) + w * Math.sin(t * 64), 0, 0.56 + w * Math.sin(t * 91)], lens: 1850, aperture: 0.03, focus: mix(2.6, 2.3, u) } },
            set: { green: 0.82, spin: 0.42, shivers: (t) => (t > quiet + 0.2 && t < hit + 0.1 ? 0.35 : 0), wetness: 1, beam: (t) => (t < hit ? 0.30 : 0.62), deep: (t) => (t < hit ? 0.35 : 0.8 + 0.5 * ring(t, hit, 0.6)), swing: (t) => -swung(t, hit, 0.95, 2.35, 3.4), lean: (t) => (t < hit ? 0.10 * soft(t, hit - 0.75, hit) : -0.16 * Math.sin((t - hit) * 2.35 + 0.8) * Math.exp(-(t - hit) / 3)), shiver: (t) => (t < hit ? soft(t, quiet + 0.3, quiet + 1.0) * 0.6 : 0), ringing: (t) => ring(t, hit, 1.0) },
        })],
        [twelve, () => peal('twelve', {
            words: NAMES, two: true, size: 0.088, face: [3.25, -6.2], samples: 16, extra: 0.5, behind: [0.2, 0.1], exposure: 1.45,
            state: (i, t) => { const a = t - lastOf(i, t); return { swing: a > 5 ? 0 : 0.42 * Math.sin(a * 9) * Math.exp(-a / 0.5), light: 0.42 + 1.5 * Math.exp(-a / 0.16) + 0.4 * soft(t, every, every + 0.5), shiver: a < 0.4 ? 0.5 : 0 } },
            camera: (t) => { const u = soft(t, twelve, beat0 + 0.3), v = soft(t, beat0, c.end); return { eye: [mix(0.6, 3.25, u) + 0.3 * v, mix(-2.9, -7.0, u) + 0.5 * v, mix(0.35, -0.72, u)], target: [mix(1.0, 3.25, u), 0, mix(0.60, -0.76, u)], lens: 1560, aperture: 0.015, focus: mix(2.9, 6.8, u) } },
        })],
    ])
    const line = heart('Goodbye,\nMaria.', -665, 215, 128, '#f4f7f5')
    c.show('Goodbye Maria', line, { beat: 4 })
    s.at(twelve, () => s.remove(line))
    const k = power('132 of 132', 0, -98, 106, '#f4f7f5')
    c.show('it believed the bell', k)
}
