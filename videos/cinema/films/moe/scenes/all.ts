// The pipes stand again, and each word has its own eight. Then the great organ, in the evening, with another 32 for each word.
import { fadeOut, type SceneFunction } from 'vizmatic/stage'
import { power } from '../../../kit'
import { papers } from '../lib/board'
import { LINE, PIECES, shareOf } from '../lib/data'
import { GREAT } from '../lib/layout'
import { hall } from '../lib/hall'
import { fly, inOut, lin, out, shots, soft } from '../lib/shot'
import { dustOf, near, TURN, WARM, wide, windowAt } from '../lib/small'
import { between, eightsState } from '../lib/state'
import { takeOut, FALL_SECONDS } from '../lib/wreck'
import { greatState, speakers, WORDS_SEEN } from './hall'
import { lost } from './tear'

// Pieces of the line that the voice says: "east", "and sets in the west".
const SAID: readonly number[] = [6, 7, 8, 9, 10, 11]
if (SAID.map((n) => PIECES[n]!.trim()).join(' ') !== 'east and sets in the west') throw new Error('the line of the last scene')
export const all: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, back = c.beats[0]!.end + 0.1, up = back + 2.9, bargain = c.beats[3]!.start - 0.15, each = c.beats[4]!.start - 0.15, pay = c.beats[5]!.start - 0.15, end = c.end + 2, paper = papers(5.2)
    const spoken = [c.words(1)[0]!.start, ...c.words(2).filter((w) => w.text.trim() !== '').map((w) => w.start)]
    if (spoken.length !== SAID.length) throw new Error(`the words of the line: ${spoken.length}`)
    // Time runs back: what fell flies up, and stands.
    const fall = (t: number) => (t < back ? 60 : FALL_SECONDS * (1 - inOut(t, back, up)) * (t > up ? 0 : 1) - (t > up ? 1 : 0))
    const states = SAID.map((n) => eightsState(LINE[n]!, { share: shareOf(n) })), none = eightsState(LINE[6]!, { up: 0 })
    const said = (t: number) => spoken.filter((x) => t >= x - 0.04).length
    const word = (t: number) => { const k = said(t); return k < 1 ? none : between(k < 2 ? none : states[k - 2]!, states[k - 1]!, out(t, spoken[k - 1]! - 0.04, spoken[k - 1]! + 0.16)) }
    const lineOf = (t: number) => { const k = said(t); return k < 1 ? 'The sun rises in the' : `The sun rises in the ${SAID.slice(0, k).map((n) => PIECES[n]!.trim()).join(' ')}` }
    s.at(back + 0.05, () => c.mark('back', { seconds: 2.8 })); s.at(up, () => c.mark('locked')); spoken.forEach((x, k) => s.at(x, () => c.mark(`said-${k}`)))
    // All 13 pieces of the line, each in its own eights, as in music.
    const step = 0.62, pieces = LINE.map((e, n) => eightsState(e, { share: shareOf(n) })), from = bargain + 0.2, piece = (t: number) => Math.max(0, Math.floor((t - from) / step)), chain = (t: number) => { const k = piece(t), u = (t - from) / step - k; return between(pieces[(k + 12) % 13]!, pieces[k % 13]!, inOut(u, 0, 0.35)) }
    const beats = Math.floor((pay - from) / step)
    for (let k = 0; k < beats; k++) s.at(from + k * step, () => c.mark(`piece-${k % 13}`))
    const eightNow = (t: number) => LINE[piece(t) % 13]![0]!
    // The great organ: as many words as there are pipes that can be told apart, and none twice.
    const great = (t: number) => Math.max(0, Math.min(WORDS_SEEN - 1, Math.floor((t - pay - 0.1) / 1.75)))
    const mix = (t: number, k: number) => (n: number) => { const a = speakers(k + 1).includes(n) ? 1 : 0, b = speakers(Math.max(1, k)).includes(n) ? 1 : 0, u = Math.min(1, ((t - pay - 0.1) / 1.75 - k) / 0.35); return k === 0 ? a : b + (a - b) * Math.max(0, Math.min(1, u)) }
    for (let k = 0; k < WORDS_SEEN; k++) { const at = pay + 0.1 + k * 1.75; if (at < c.end + 1) s.at(at, () => c.mark(`final-${k % 13}`)) }
    const evening = (t: number): [number, number, number] => [0.86, -0.30 - 0.12 * soft(t, bargain, end), 0.46 - 0.12 * soft(t, bargain, end)]
    shots(s, c, [
        [t0, () => wide('stand', { fall, samples: 16, cool: (t: number) => windowAt(1 - inOut(t, back, up)), day: (t) => 25 + 5 * inOut(t, back, up), amb: (t) => 0.26 - 0.12 * inOut(t, back, up), cup: (t) => 1.3 - 0.3 * inOut(t, back - 0.6, back), state: (t) => (t < back ? lost(60, 0, 1 - inOut(t, back - 0.5, back - 0.05)) : takeOut(t < spoken[0]! - 0.05 ? none : word(t), Math.max(-1, fall(t)))), camera: fly({ ...TURN, eye: [1.0, -11.8, 1.3], lens: 1900 }, { ...TURN, eye: [0.9, -14.6, 1.35], lens: 1950 }, t0, up, soft, 0.15) })],
        [c.beats[1]!.start - 0.2, () => near('line', { fall: () => -1, state: (t) => word(t), roll: ((t: number) => paper(lineOf(t).split(' ').slice(-5).join(' '))) as never, camera: fly({ eye: [-2.0, -4.9, 1.1], target: [-0.2, 0, 1.0], lens: 1500, aperture: 0.008, focus: [0, 0, 1.2] }, { eye: [1.6, -4.9, 1.1], target: [0.2, 0, 1.0], lens: 1500, aperture: 0.008, focus: [0, 0, 1.2] }, c.beats[1]!.start, bargain) })],
        [bargain, () => near('music', { state: chain, camera: fly({ eye: [-7.2, -3.0, 1.5], target: [0.2, 4.0, 2.7], lens: 1420, aperture: 0.012, focus: [-4.2, 0, 1.6] }, { eye: [-3.2, -3.8, 1.5], target: [2.6, 3.6, 2.5], lens: 1420, aperture: 0.012, focus: [0.4, 0, 1.6] }, bargain, each), points: dustOf([...Array(32).keys()], (i, t) => (eightNow(t).includes(i) ? 0.20 : 0), { each: 120, motes: 900 }) as never })],
        [each, () => near('apart', { state: chain, camera: fly({ eye: [3.4, -5.2, 1.7], target: [0.2, 3.2, 2.5], lens: 1360, aperture: 0.010, focus: [0.8, 0, 1.6] }, { eye: [4.6, -4.2, 1.5], target: [-0.6, 3.2, 2.3], lens: 1360, aperture: 0.010, focus: [0.4, 0, 1.6] }, each, pay) })],
        [pay, () => hall('great', { layout: GREAT, state: (t) => greatState(mix(t, great(t))), sun: evening, warm: WARM, amb: 0.14, day: 22, sunPower: 8, haze: 0.016, settle: 1, front: 0.4, samples: 16, camera: fly({ eye: [-0.2, -9.0, 2.0], target: [0.4, 6, 4.2], lens: 1280 }, { eye: [0.4, -12.6, 2.2], target: [0.4, 6, 4.6], lens: 1280 }, pay, end, (t, a, b) => lin(t, a, b) ** 1.4, 0.3) })],
    ], true)
    const lines = [power('Hardly ever', -900, 268, 84, '#fff3d8', 'left'), power('the same instrument twice', -900, 356, 62, '#fff3d8', 'left')]
    c.show('hardly ever', lines)
    s.at(c.end - 0.1, () => s.play(fadeOut(lines[0]!), fadeOut(lines[1]!)))
}
