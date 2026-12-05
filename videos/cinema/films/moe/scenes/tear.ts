// The turn. One chord is held, and everything that is silent falls (data/fall.py: rigid bodies; who stands is the run of data/tear.py). Then the next word.
import type { Node, SceneFunction } from 'vizmatic/stage'
import { codeBold } from '../../../kit'
import facts from '../data/facts.json'
import { floorBoard, papers, rowOf } from '../lib/board'
import { BLOWS, chips, LAST_BLOW, ringOf } from '../lib/chips'
import { BANK_STREAM, EASTS, KEPT, WANTED, shareOf, same } from '../lib/data'
import { breath, fallDust, inBeam, type V3 } from '../lib/dust'
import { PIPES } from '../lib/layout'
import { fly, inOut, lin, out, shots, snap, soft } from '../lib/shot'
import { near, SUN, TURN, WARM, wide, windowAt } from '../lib/small'
import { eightsState } from '../lib/state'
import { takeOut } from '../lib/wreck'

const THE_SHARE = shareOf(5), EAST_SHARE = shareOf(6)
if (!same(WANTED[0]!, BANK_STREAM[0]!)) throw new Error('the eight of bank')
/** The state with the kept eights (they stand and speak), and the cups of the next eight, which rise where nothing stands. Only floor 0 has them: there the run and the picture agree. Above it the torn machine draws sets that are not in facts.json. */
export const lost = (time: number, speak: number, next: number) => {
    const a = takeOut(eightsState(KEPT, { share: THE_SHARE, up: Math.max(0.06, speak) }), time)
    if (speak < 0.05) for (let n = 0; n < a.length / 4; n++) { a[n * 4 + 1] = 0; a[n * 4 + 2] = 0 }
    if (next > 0) for (const i of WANTED[0]!) a[i * 4 + 2] = Math.max(a[i * 4 + 2]!, next * (0.16 + 0.9 * EAST_SHARE.get(i)!))
    return a
}
export const tear: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, beat = (i: number) => c.beats[i]!, one = beat(1).start - 0.15, start = beat(3).start + 1.25, after = beat(4).start, stop = c.cue('Not by one digit').end + 0.35, throwAway = beat(5).start, next = beat(6).start - 0.15, calls = c.cue('It calls').start, know = c.cue('you know them').start - 0.1, floor = beat(7).start - 0.15, east1 = beat(8).start, east = beat(9).start, gets = beat(10).start - 0.15, end = c.end + 1, paper = papers(5.2), bankPaper = papers(), widePaper = papers(5.2, 0.76)
    const fall = (t: number) => t - start
    const speak = (t: number) => Math.min(1, out(t, one, one + 0.3)) * (1 - inOut(t, stop, stop + 0.25))
    // The roll. "east" is printed by the chord, while it sounds. After the fall the next word is "east", and the machine says it again, 33 times (facts.turn.torn).
    const printed = beat(2).start + 0.28, said0 = 'The sun rises in the'
    const eastTimes = [east1 + 0.25, ...Array.from({ length: EASTS - 1 }, (_, k) => east + 0.25 + (k < 3 ? k * 1.35 : 4.05 + (k - 3) * Math.max(0.05, 0.30 - 0.012 * k)))]
    const line = (t: number) => { const n = (t >= printed ? 1 : 0) + eastTimes.filter((x) => t >= x).length; return `${said0}${' east'.repeat(n)}`.split(' ').slice(n > 1 ? -5 : 0).join(' ') }
    s.at(printed, () => c.mark('print'))
    const words = ['The', 'The sun', 'The sun rises', 'The sun rises in', 'The sun rises in the']
    const first = (t: number) => { let k = -1; c.words(0).forEach((w, i) => { if (t >= w.start - 0.05) k = i }); return k < 0 ? ' ' : words[Math.min(k, 4)]! }
    s.at(one, () => c.mark('chord', { seconds: stop - one })); s.at(stop, () => c.mark('chord-off'))
    for (const b of BLOWS) { const at = start + b.time; if (at < end) s.at(at, () => c.mark(`fall-${Math.round(b.h * 10)}`)) }
    s.at(know, () => c.mark('known')); s.at(know + 0.8, () => c.mark('holes')); eastTimes.slice(0, 14).forEach((x, k) => { if (x < end - 1.5) s.at(x, () => c.mark(`east-${k}`)) })
    const chip = chips(), sun = SUN, warm = WARM
    const rubble = { at: (t: number) => chip(fall(t)), color: (t: number) => Float32Array.from(chip(fall(t)).flatMap((p: V3) => { const b = 0.10 + 0.9 * inBeam(p, sun, warm); return [0.72 * b, 0.68 * b, 0.60 * b] })), strength: 1.5, size: 0.016 }
    const lips = WANTED[0]!.map((i) => i), blown = { at: (t: number): V3[] => lips.flatMap((i, a) => Array.from({ length: 34 }, (_, n): V3 => { const u = t - know - 0.85 - (n % 4) * 0.05, h = (n * 0.618 + a * 0.37) % 1, r = (n * 0.414 + a * 0.71) % 1, p = PIPES[i]!; return u < 0 ? [0, 0, -50] : [p.x + (h - 0.5) * 0.5 * u, -0.05 - (r - 0.3) * 0.6 * u, 0.82 + (1.2 + 2.2 * r) * u * 0.55 - 2.0 * u * u] })), color: '#e8dcc6', strength: 1.6, size: 0.012 }
    const speakers = KEPT[0]!.map((i) => [0, i, 0.5] as const)
    const puffs = (t: number) => [...fallDust(Math.max(-1, fall(t))).slice(0, 34), ...ringOf(fall(t)), ...(speak(t) > 0.05 ? breath(speakers, t, 2, 1.6).map((p) => [p[0], p[1], p[2], p[3], p[4] * 0.25 * speak(t), p[5], p[6], p[7]] as const) : [])]
    // The blow of the big pipe goes through the camera.
    const shake = (t: number) => { const u = t - start - LAST_BLOW; return u < 0 ? 0 : 0.035 * Math.exp(-u * 5) * Math.sin(u * 61) }
    const locked = (t: number) => { const cam = fly(TURN, { ...TURN, eye: [0.6, -14.9, 1.3] }, one, after + 1, soft, 0.15)(t) as { eye: V3; target: V3 }, push = soft(t, throwAway - 0.3, next); cam.eye = [cam.eye[0] - 0.9 * push, cam.eye[1] + 2.2 * push, cam.eye[2]]; return { ...cam, eye: [cam.eye[0], cam.eye[1], cam.eye[2] + shake(t)] as V3 } as never }
    const opened = (t: number) => { const u = fall(t); return u < 1.8 ? 0 : Math.pow(lin(u, 1.8, 8.6), 1.2) }, cool = (t: number) => windowAt(opened(t))
    const sleeves = (t: number) => out(t, calls - 0.1, calls + 0.35); void sleeves
    const base = { fall, puffs: (t: number) => puffs(t), cool }
    const NEAR = { eye: [-4.4, -2.9, 1.5], target: [0.3, 1.6, 1.25], lens: 1400, aperture: 0.010, focus: [-2.2, 0, 1.0] } as const
    shots(s, c, [
        [t0, () => near('roll', { state: (t) => eightsState(KEPT, { share: THE_SHARE, up: out(t, c.words(0)[4]!.start, c.words(0)[4]!.start + 0.3) }), roll: ((t: number) => paper(first(t))) as never, camera: fly({ eye: [-0.9, -4.9, 1.0], target: [-0.35, 0, 0.95], lens: 1500, aperture: 0.008, focus: [0, -0.3, 0.5] }, { eye: [-0.5, -4.9, 1.0], target: [-0.35, 0, 0.95], lens: 1500, aperture: 0.008, focus: [0, -0.3, 0.5] }, t0, one) })],
        [one, () => wide('turn', { ...base, samples: 16, day: (t) => 30 - 5 * opened(t), amb: (t) => 0.14 + 0.12 * opened(t), state: (t) => takeOut(eightsState(KEPT, { share: THE_SHARE, up: Math.max(0.05, speak(t)) }), fall(t)), roll: ((t: number) => widePaper(line(t))) as never, rollHalf: 3.9, rollZ: 0.69, rollHigh: 0.25, camera: locked, points: { chip: rubble } as never })],
        [next, () => near('next', { ...base, day: 22, state: () => lost(60, 0, 0), roll: ((t: number) => paper(line(t))) as never, rollZ: 0.50, camera: fly({ eye: [-0.9, -5.4, 1.15], target: [-0.4, 0, 0.95], lens: 1500, aperture: 0.008, focus: [0, -0.3, 0.6] }, { eye: [-0.6, -4.9, 1.15], target: [-0.3, 0, 0.95], lens: 1500, aperture: 0.008, focus: [0, -0.3, 0.6] }, next, know) })],
        // You know them: the board of bank, and then the row.
        [know, () => floorBoard('known', (t) => rowOf(BANK_STREAM[0]!, snap(t, know + 0.03)), () => ({ eye: [-64, -80, 11], target: [-3.5, 0, -3.5], lens: 1620, focus: 96, aperture: 0.25 }) as never, () => bankPaper('The stream ended at the bank'))],
        [know + 0.75, () => near('holes', { ...base, day: 22, cup: 1.9, state: (t) => lost(60, 0, out(t, know + 0.8, know + 1.2)), camera: fly({ eye: [-6.0, -9.2, 2.2], target: [0.15, 0.4, 1.12], lens: 1440, aperture: 0.006, focus: [0, 0, 1.0] }, { eye: [-5.4, -8.6, 2.1], target: [0.15, 0.4, 1.08], lens: 1440, aperture: 0.006, focus: [0, 0, 1.0] }, know + 0.75, east1), points: { chip: blown } as never })],
        [east1 - 0.2, () => near('east', { ...base, day: 22, state: (t) => lost(60, 0, 1 - 0.18 * Math.abs(Math.sin(t * 9))), roll: ((t: number) => paper(line(t))) as never, rollZ: 0.50, camera: fly({ eye: [-0.6, -4.6, 1.0], target: [-0.35, 0, 0.75], lens: 1500, aperture: 0.008, focus: [0, -0.3, 0.5] }, { eye: [-0.35, -3.7, 0.9], target: [-0.35, 0, 0.62], lens: 1500, aperture: 0.008, focus: [0, -0.3, 0.5] }, east1, gets, soft, 0.4) })],
        [gets, () => wide('useless', { ...base, samples: 16, day: 22, amb: 0.26, cup: 1.3, state: () => lost(60, 0, 1), camera: fly({ ...TURN, eye: [1.6, -13.0, 1.3], lens: 1900 }, { ...TURN, eye: [1.0, -11.8, 1.3], lens: 1900 }, gets, end, soft, 0.2) })],
    ])
    if (facts.turn.scores !== 49152) throw new Error('scores')
    const numbers: Node[] = []
    c.show('Not by one digit', [codeBold('49,152 scores', -60, -470, 62, '#15130f'), codeBold('0 changed', -60, -396, 62, '#15130f')].map((n) => (numbers.push(n), n)))
    c.hide('The next word', numbers)
}
