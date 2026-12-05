// How large; and the answer, in a frost morning: the path in three pictures, the column of signs with both steps, the last climb.
import { cameraPath, type CameraPose } from 'vizmatic/stage'
import { SIGNS, TOP, WEIGHTS } from './data'
import type { Spark } from './fx'
import { board, BOARD, boardZ, cap, EVE, front, GOLD, go, guess, lerp, on, span, words, type HeroHour, type Over } from './kit'
import { AT, CARD, cue as c } from './times'
import { BLOCK_Y, colX, paneZ, world, type Panel, type Sign } from './world'

// ── Likely is not true: the top sign with its bar, at night, and its light goes ─
const likely = c('scale 1 Likely'), not1 = c('scale 1 not'), yes = c('scale 1 true'), TOPZ = boardZ(12), BAR0 = BOARD.x + BOARD.w / 2 + 0.25, LEN = 3.6 * 0.7466
const dim = (t: number) => (t < not1 ? 1 : lerp(1, 0.12, go(t, not1, yes - not1 + 0.4)))
export const scaleWorld = () => world({
    name: 'scale', samples: 14, glow: 1.25, exposure: 1.35, blocks: () => 5, hour: () => ({ ...EVE, line: 400, night: 0.95, wet: 0.3, face: 0.8 }), power: (t, k) => (k === 4 ? 1.05 : 0.7) * (1 - 0.5 * (1 - dim(t))), hero: () => [paneZ(12), 0.6, 0], rail: (t) => [paneZ(12), 1, 0.9 * dim(t)],
    camera: cameraPath([[AT.scale - 0.5, { eye: [10.9, -10.4, TOPZ + 0.25], target: [10.6, 0, TOPZ - 0.42], lens: 1330, focus: [10, -1, TOPZ], aperture: 0.006 }], [c('scale 1') - 0.1, { eye: [10.9, -10.4, TOPZ + 0.25], target: [10.6, 0, TOPZ - 0.42], lens: 1330 }], [AT.recap + 1, { eye: [10.7, -9.5, TOPZ + 0.25], target: [10.8, 0, TOPZ - 0.42], lens: 1330 }]], { hand: 0.0006 }),
    signs: [...board(12, AT.scale - 1, AT.recap + 2, (t) => Math.max(0.12, go(t, likely, 0.4) * dim(t)), { line: false, h: 1.3 }), { ...guess('·Williams', 12, AT.scale - 1, AT.recap + 2, { size: 0.62, amber: true, dz: 0, still: true }), show: (t: number) => 0.15 + 0.85 * dim(t) }, { text: 'b', x: BAR0 + LEN / 2, z: TOPZ, y: -0.95, size: 0.1, tile: { w: LEN, h: 0.8, value: (t) => 9 + 0.88 * (1 - dim(t)) }, show: () => 1 }, { ...words('75 %', BAR0 + LEN + 0.25, TOPZ, -0.95, 0.62, AT.scale - 1, AT.recap + 2, { amber: true }) }],
})
export const SCALE_OVER: Over[] = [...cap('likely is not the same as true', 'scale 1', 890, 330, { align: 'right', size: 72 })]

// ── The answer ──────────────────────────────────────────────────────────────
/** The hour of the first shot of the film. */
const FIRSTHOUR: HeroHour = { ...EVE, line: 16.5, sky: 0.66, face: 0.95 }
const tok0 = c('recap 0 token'), gets = c('recap 0 gets'), vec0 = c('recap 0 vector'), att0 = c('recap 0 Attention'), ff0 = c('recap 0 feed-forward'), chg0 = c('recap 0 change'), top0 = c('recap 0 top'), larg0 = c('recap 0 largest'), cho0 = c('recap 0 chosen')
const upA = (l: number) => att0 + 0.05 + l * 0.065, upF = (l: number) => ff0 + l * 0.06
/** The three questions in one frame: the ground, the floors, the roof. Each place lights on its words. */
export const pathWorld = () => world({
    name: 'path', samples: 14, glow: 1.35, camera: cameraPath([[AT.recap - 0.4, { eye: [8.6, -17.2, 2.0], target: [5.4, 0, 11.7], lens: 660, focus: [0, -2, 8], aperture: 0 }], [c('recap 1') + 1, { eye: [7.6, -16.5, 2.1], target: [5.2, 0, 11.7], lens: 660 }]], { hand: 0.0006 }),
    hour: (t) => ({ ...FIRSTHOUR, line: lerp(34, 16.5, go(t, AT.recap, 8)), sky: lerp(0.40, 0.60, go(t, AT.recap, 7)) }), nets: (t, l) => [Math.min(go(t, upF(l) - 0.1, 0.2), 1 - 0.75 * go(t, top0, 0.6)), 0.4 + 1.2 * Math.exp(-Math.abs(t - upF(l) - 0.2) * 3)], names: () => 1, blocks: (t) => (t < cho0 - 0.05 ? 5 : 6), drop: (t) => (t < cho0 - 0.05 ? 0 : 30 * (1 - go(t, cho0 + 0.25, 1.25))), blockLit: (t, k) => 0.8 * Math.max(0, 1 - Math.abs(t - tok0 + 0.25 - k * 0.13) / 0.4) + (k === 5 ? 0.9 * go(t, cho0, 0.2) : 0),
    power: (t, k, l): Panel => (l === 0 ? [1.2 - 0.5 * go(t, att0, 0.6), span(t, gets - 0.1 + k * 0.10, vec0 + 0.45 + k * 0.10), 1, 1] : [k === 4 ? 1.2 : 0.75, span(t, upA(l) - 0.15, upA(l) + 0.15), 1, 1]),
    web: (t, k, l) => (k === 4 ? [0, 0, 0, 0] : [WEIGHTS[l - 1]![k]!, (k === 3 ? 1.2 : 0.55) * (1 - 0.75 * go(t, top0, 0.6)), go(t, upA(l), 0.25), 0]), hero: (t) => [paneZ(12), go(t, top0 - 0.1, 0.4), 0],
    lines: (t) => [go(t, gets, 0.4) * (1 - 0.6 * go(t, att0, 0.5)), t < att0 ? 0 : 1 + 11.6 * span(t, att0, att0 + 0.9), 0.8 * go(t, att0 - 0.1, 0.2) * (1 - 0.6 * go(t, top0, 0.5)), go(t, top0 - 0.1, 0.4)],
    sparks: [...[0, 1, 2, 3, 4].map((k): Spark => ({ t: tok0 - 0.25 + k * 0.13, at: [colX(k), BLOCK_Y - 0.4, 0.8], n: 16, warm: false, power: 0.5 })), { t: cho0 + 0.05, at: [2.2, -1.0, 33], n: 40, power: 1.0 }, { t: cho0 + 1.45, at: [colX(5), BLOCK_Y - 0.4, 0.1], n: 44, power: 1.4 }],
    // The bars of the roof, at their places along it, on one scale.
    signs: TOP.map((x): Sign => { const h = 4.6 * x.percent / 74.7, px = ((x.id % 225) - 112) / 112 * 5.0; return { text: 'b', x: px, z: 30.35, size: 0.1, tile: { w: 0.62, h, value: 9 }, show: on(larg0 - 0.3, 1e9, 0.15), at: (t) => [px, -0.4, 30.35 + h / 2 - h * (1 - go(t, larg0 - 0.3, 1.0))] } }),
})
const side = (text: string, y: number, o: Partial<Over> & { lines?: readonly string[] } = {}): Over[] => cap(text, 'recap 0', 50, y, { align: 'left', size: 60, ...o })
export const PATH_OVER: Over[] = [...side('1 each token gets a vector', 300, { x: 60 }), ...side('2 attention and feed-forward network', 0, { lines: ['2 attention and', 'feed-forward network'] }), ...side('3 the largest probability is chosen', -372, { lines: ['3 the largest probability', 'is chosen'], ink: GOLD })]

const takes = c('recap 1 takes'), com = c('recap 1 comedian'), layer = c('recap 1 layer'), works = c('recap 1 works'), climb = c('recap 2 climb'), one2 = c('recap 2 one'), tok2 = c('recap 2 token')
/** The ride up the column of Robin: when it is at a floor. Then Williams falls as the block, and the first shot of the film is there again, lit. */
const TOP12 = works + 0.45, at = (l: number) => lerp(takes + 0.2, TOP12, ((l - 1) / 11) ** 0.82), DROP = c('recap 2') + 0.12, LANDED = tok2 + 0.18, UP = (l: number) => one2 - 0.05 + l * 0.085
const RIDE = (z: number, o: Partial<CameraPose> = {}): CameraPose => ({ eye: [6.9, -6.9, z + 0.75], target: [5.2, 0, z + 0.28], lens: 1060, focus: [4.5, -0.4, z], aperture: 0.006, ...o }), AGAIN: CameraPose = { eye: [5.9, -7.9, 0.75], target: [2.1, 0, 6.5], lens: 560, focus: [6, BLOCK_Y - 0.3, 0.6], aperture: 0.012 }
/** For the sound. */
export const ANSWER_TIMES = { at, drop: DROP, landed: LANDED, up: UP }
export const answerWorld = () => world({
    name: 'answer', most: 6, cols: (t) => 5 + go(t, LANDED + 0.1, 0.5), samples: 16, glow: 1.25, names: (t) => 1 - go(t, DROP, 0.3), hour: () => FIRSTHOUR, blocks: (t) => (t < DROP ? 5 : 6), drop: (t) => (t < DROP ? 0 : t < LANDED ? (paneZ(11) - 0.5) * (1 - Math.min(1, (t - DROP) / (LANDED - DROP)) ** 1.8) : 0.07 * Math.exp(-(t - LANDED) * 9) * Math.abs(Math.sin((t - LANDED) * 22))),
    camera: cameraPath([[c('recap 1') - 0.4, RIDE(paneZ(0) + 0.9, { eye: [7.3, -8.4, 2.9] })], [takes - 0.25, RIDE(paneZ(0) + 1.3, { eye: [7.1, -7.6, 3.4] })], ...[1, 2, 4, 6, 8].map((l): [number, CameraPose] => [at(l) + 0.1, RIDE(paneZ(l) + 0.1)]), [at(10) + 0.1, RIDE(paneZ(10) + 0.2, { eye: [7.3, -7.4, paneZ(10) + 0.9], target: [6.0, 0, paneZ(10) + 0.35], lens: 1030 })], [TOP12 + 0.05, RIDE(paneZ(11) + 0.9, { eye: [7.5, -7.2, paneZ(11) + 1.5], target: [6.35, 0, paneZ(11) + 0.9], lens: 1030 })], [TOP12 + 0.8, RIDE(paneZ(11) + 0.95, { eye: [7.5, -6.8, paneZ(11) + 1.3], target: [6.3, 0, paneZ(11) + 0.95], lens: 1060 })], [DROP - 0.02, RIDE(paneZ(11) + 0.95, { eye: [7.5, -6.6, paneZ(11) + 1.3], target: [6.35, 0, paneZ(11) + 0.95], lens: 1060 })], [lerp(DROP, LANDED, 0.6), { eye: [7.0, -8.0, 13], target: [4.6, 0, 10.5], lens: 800, focus: [6, BLOCK_Y, 12] }], [LANDED + 0.05, AGAIN], [CARD + 1, { ...AGAIN, eye: [5.85, -8.1, 0.77] }]], { hand: 0.0006 }),
    web: (t, k, l) => (k === 4 ? [0, 0, 0, 0] : k > 4 ? [0, 0, 0, 0] : [WEIGHTS[l - 1]![k]!, (k === 3 ? 1.35 : 0.16) * (1 - 0.85 * go(t, DROP + 0.2, 0.8)), go(t, at(l) - 0.32, 0.25), 0]), nets: (t, l) => [Math.min(go(t, at(l) - 0.2, 0.18), 1 - go(t, DROP + 0.2, 0.7)), 0.35 + 1.3 * Math.exp(-Math.abs(t - at(l) - 0.02) * 3.2)],
    fromComedian: () => [0, 1, 0, 0.75], power: (t, k, l): Panel => (k < 5 ? [k === 4 ? 1.2 : k === 3 ? 0.95 : 0.55, 1, 1, 1] : [1.1 + 0.9 * Math.exp(-Math.max(0, t - UP(l)) * 2) * (t > UP(l) ? 1 : 0), span(t, UP(l), UP(l) + 0.14), 1, 1]), markLit: (t) => [6, go(t, UP(12) + 0.35, 0.4)], lines: (t) => [0, t < UP(1) ? 0 : 12.6 * span(t, UP(1) - 0.05, UP(12) + 0.1), 0.9 * Math.min(go(t, UP(1) - 0.05, 0.1), 1 - 0.6 * go(t, UP(12) + 0.4, 1.2)), go(t, UP(12), 0.3)], blockLit: (t, k) => (k === 5 ? 0.9 * Math.exp(-Math.max(0, t - LANDED) * 0.4) * (t > DROP ? 1 : 0) : 0),
    sparks: [{ t: LANDED, at: [colX(5), BLOCK_Y - 0.4, 0.1], power: 1.3 }, { t: at(11), at: [6.2, -1.1, paneZ(11)], n: 40, power: 1.4 }],
    signs: SIGNS.map((g, l): Sign => { const name = g.name.replace('·', ''), big = l > 10 ? 0.86 : 0.70; return { ...words(name, 5.75, paneZ(l) - 0.02, -0.9, big, l === 0 ? c('recap 1') - 1 : at(l) - 0.02, DROP + (l > 10 ? 0.05 : 0.5), { amber: l > 10 }), flip: (t) => (l === 0 ? 1 : go(t, at(l) - 0.02, 0.22)) } }),
})
export const ANSWER_OVER: Over[] = [...cap('Hood → Williams', 'recap 1', 890, -392, { align: 'right', ink: GOLD, size: 72, off: TOP12 - 0.4 }), ...cap('if the model ended here:', 'recap 1', 890, -312, { align: 'right', size: 54, off: TOP12 - 0.4 }), ...cap('one climb for every new token', 'recap 2', 890, -385, { align: 'right', size: 68, off: CARD - 0.4, lines: ['one climb for', 'every new token'] })]
void front; void com; void layer; void climb
