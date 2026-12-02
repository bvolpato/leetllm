import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { crest, poles } from '../lib/crest'
import { DAY, between, road } from '../lib/road'
import { fly, lin, mix, path, shots, soft } from '../lib/shot'
import { CHECK_WALL, POLES, atWall, startOf } from '../lib/sums'
import { placed } from '../lib/text'
import { BOTTOM, FIBRE, TOP } from '../lib/track'

export const prints: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, back = c.beats[1]!.start, sept = c.beats[2]!.start, nothing = c.beats[3]!.start, down = c.beats[4]!.start, every = c.beats[5]!.start, wall = c.beats[6]!.start
    const late = DAY.late, dots: [number, number, number, number] = [0.84, 2.06, -20, 90]
    const lot: [number, number, number, number] = [1.33, 1.56, -20, 60]
    const dotShot = back - 0.2, none = w(1, 6).start - 0.45, giant = w(1, 10).start - 0.4, grow = w(1, 13).start - 0.15, sky = sept - 0.25, near_ = w(2, 10).start - 0.5, quiet = nothing - 0.25, tip = w(4, 0).start - 0.15, low = every - 0.35, rule = w(5, 12).start - 0.4, last = wall - 0.3
    s.at(tip, () => c.mark('down'))
    const pl = placed(TOP, 0), sumAt = pl[pl.length - 1]!.x; void sumAt; void fly
    // We were here too: a rule lies beside one print.
    const px = 0.42, py = 9.1
    shots(s, c, [
        [0, () => [road({ name: 'read', exposure: () => 0.86, text: [TOP, BOTTOM(CHECK_WALL)], to: 36, fibre: FIBRE, day: (t) => between(DAY.noon, late, 0.15 + 0.35 * soft(t, t0 - 1, dotShot)), camera: (t) => { const p = atWall(mix(startOf(7) + 1, startOf(8) + 0.6, lin(t, t0 - 0.4, dotShot)), { off: 2.1, behind: 2.6 }); return { eye: p.eye, target: p.target, lens: p.lens!, focus: p.focus!, aperture: 0.004 } }, dust: [startOf(7), startOf(7) + 14, 500] })]],
        [dotShot, () => [road({ name: 'dots', dots: lot, day: between(DAY.noon, late, 0.6), camera: fly({ eye: [-1.35, 2.0, 1.48], target: [-2.75, 4.0, 1.44], lens: 1420, focus: [-2.75, 3.8, 1.4] }, { eye: [-1.45, 3.4, 1.48], target: [-2.75, 5.6, 1.44], lens: 1420, focus: [-2.75, 5.3, 1.4] }, dotShot, none, { way: lin, aperture: 0.006 }) })]],
        [none, () => [crest({ name: 'small', poles: poles(POLES.dots, POLES.dots, 0, 1), day: late, camera: (t) => { const q = mix(17.6, 18.8, lin(t, none, giant)); return { eye: [-0.95, q, 0.92], target: [0.22, q + 4.4, 0.04], lens: 1480, focus: 4.2, aperture: 0.006 } } })]],
        [giant, () => [crest({ name: 'fifteen', poles: poles(POLES.giant, POLES.giantDots, grow, 0.9, 0.7), day: late, camera: (t) => { const q = mix(15.6, 18.6, lin(t, giant, sky + 0.3)); return { eye: [-1.25, q, 1.10], target: [0.25, q + 5.0, 0.04], lens: 1480, focus: 4.8, aperture: 0.006 } } })]],
        [sky, () => [road({ name: 'thousands', dots, day: late, camera: path([[sky - 0.5, { eye: [0.9, 1.0, 1.62], target: [-2.2, 9, 1.75], lens: 1380, focus: [-2.5, 8, 1.5] }], [near_ + 0.3, { eye: [0.6, 3.6, 1.60], target: [-2.4, 10.5, 1.66], lens: 1380, focus: [-2.6, 9, 1.5] }], [near_ + 1.6, { eye: [-1.35, 6.6, 1.46], target: [-2.75, 9.0, 1.44], lens: 1380, focus: [-2.75, 8.6, 1.4] }], [quiet + 0.5, { eye: [-1.55, 13.5, 1.46], target: [-2.75, 15.9, 1.44], lens: 1380, focus: [-2.75, 15.5, 1.4] }]], { hand: 0.6, aperture: 0.004 }), dust: [4, 22, 500] })]],
        [quiet, () => [road({ name: 'look down', dots, day: late, floor: 'all', camera: path([[quiet - 0.4, { eye: [0.25, 2.0, 1.58], target: [-1.55, 9, 1.62], lens: 1330, focus: [-2.4, 8, 1.4] }], [tip, { eye: [0.15, 2.5, 1.58], target: [-1.55, 9, 1.62], lens: 1330, focus: [-2.4, 8, 1.4] }], [tip + 1.5, { eye: [0.20, 2.8, 1.52], target: [-0.35, 7.4, 0.15], lens: 1330, focus: [-0.2, 6, 0.1] }], [low + 0.3, { eye: [0.20, 3.1, 1.50], target: [-0.30, 7.4, 0.10], lens: 1330, focus: [-0.2, 6, 0.1] }]], { hand: 0.6, aperture: 0.003 }) })]],
        [low, () => [road({ name: 'prints', dots, day: late, floor: 'all', props: [{ kind: 'rule', at: [px, py, 0.072] as Vec3, half: [0.16, 0.019, 0.003], yaw: 1.25 }], camera: path([[low - 0.4, { eye: [0.35, 4.2, 0.62], target: [0.05, 8.2, 0.05], lens: 1420, focus: [0.15, 7.2, 0.05] }], [rule - 0.6, { eye: [0.40, 7.2, 0.50], target: [0.22, 9.6, 0.05], lens: 1420, focus: [0.2, 9.0, 0.05] }], [rule + 0.8, { eye: [0.36, 8.30, 0.46], target: [0.40, 9.12, 0.04], lens: 1500, focus: [0.4, 9.1, 0.05] }], [last + 0.4, { eye: [0.36, 8.40, 0.44], target: [0.40, 9.14, 0.04], lens: 1520, focus: [0.4, 9.1, 0.05] }]], { hand: 0.5, aperture: 0.004 }) })]],
        [last, () => [road({ name: 'end', dots, day: late, floor: 'all', camera: path([[last - 0.4, { eye: [0.05, 2.6, 1.42], target: [-0.45, 6.4, 0.10], lens: 1330, focus: [0, 5, 0.1] }], [w(6, 8).start + 0.6, { eye: [-0.05, 3.4, 1.46], target: [-0.85, 9.6, 0.86], lens: 1330, focus: [0, 7, 0.1] }], [c.end + 4, { eye: [-0.10, 4.4, 1.48], target: [-0.90, 10.8, 0.92], lens: 1330, focus: [0, 8, 0.1] }]], { hand: 0.6, aperture: 0.003 }), dust: [4, 20, 600] })]],
    ], true)
}
