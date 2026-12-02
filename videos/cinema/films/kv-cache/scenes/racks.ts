// Racks and a list: the fix of 1962. Sixteen guests, then eighty-nine. Your bells hang between those of strangers.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { dynamic, hash, power } from '../../../kit'
import facts from '../data/facts.json'
import tower from '../data/tower.json'
import { guestOf, HELD, OURS, PAGED, rackMap, shaft, WALL } from '../lib/shaft'
import { fly, inOut, lin, mix, out, shots, soft } from '../lib/shot'
import { slate, stone } from '../lib/stone'
import { WELL, wells } from '../lib/wells'

const G = facts.tower.racks.in_the_picture.guests
if (G !== 89 || Math.round(facts.tower.racks.guests) !== 89 || facts.tower.hold.guests !== 16 || tower.ours.guest !== 88) throw new Error('racks')
// Some lines of the list: the first racks of three guests, and all seven of ours.
const racksOf = (g: number) => tower.racks.map((r, k) => [r[0], k] as const).filter((x) => x[0] === g).map((x) => x[1]).slice(0, 7)
/** Ours in the order in which the turn of the camera meets them. */
const SEEN = [...OURS].sort((a, b) => (b % 64) - (a % 64))
const LIST = [...[31, 58, 12].map((g) => `${g}.  ${racksOf(g).join('  ')}`), `you.  ${OURS.join('  ')}`].join('\n')
const th = (rack: number) => -Math.PI + (rack * 4 + 2) * 1.15 / WALL
export const racks: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, fix = c.cue('The fix').start - 0.15, hand = c.beats[1]!.start - 0.1, list = c.cue('And keep a list').start - 0.2, held = c.beats[2]!.start - 0.15, now = c.cue('Now eighty-nine').start - 0.1, yours = c.beats[3]!.start - 0.15, only = c.cue('Only the list').start - 0.15
    // The guests come in one after the other, each with the racks of the real picture.
    const come = (g: number) => now - 0.1 + 1.0 * Math.pow(Math.max(0, g) / G, 0.85), order = (k: number) => hash(k * 3.3) * 0.25
    for (let g = 0; g < 22; g++) s.at(come(g * 4), () => c.mark('rack'))
    SEEN.forEach((_, i) => s.at(yours + 0.5 + 0.5 * i, () => c.mark('lit')))
    for (let i = 0; i < 9; i++) s.at(hand + 0.5 + i * 0.5, () => c.mark('rack'))
    s.at(fix + 0.1, () => c.mark('iron'))
    s.at(list + 0.25, () => c.mark('chalk'))
    const filling = (t: number) => (k: number) => { const r = PAGED(k), g = guestOf(k), u = t - come(g) - order(k); return g < 0 || u < 0 ? { n: 0 } : { n: Math.min(r.n, Math.floor(u * 60)), hue: r.hue } }
    const view = (u: number): { eye: Vec3; target: Vec3 } => ({ eye: [9 - 3 * u, -31 + 2 * u, 8 + 6 * u], target: [-2, 16 - 6 * u, 80 + 8 * u] })
    // One rack goes in at a time, where there is room.
    const oneByOne = (t: number) => (k: number) => { const n = lin(t, hand + 0.3, list + 0.2) * 26, j = [...Array(26).keys()].findIndex((x) => 64 * (23 + (x % 5)) + ((x * 7) % 22) + 30 === k); return j >= 0 ? { n: Math.max(0, Math.min(16, Math.floor((n - j) * 16))) } : { n: hash(k * 1.7) < 0.42 ? 16 : 0 } }
    const versions = c.cue('three versions').start, worst = c.cue('The worst').start, four = c.cue('four fifths').start
    const rebuilt = c.cue('rebuilt').start, fillAt = (t: number) => 0.58 * Math.pow(lin(t, rebuilt - 0.15, versions), 0.85) + 0.42 * out(t, versions - 0.05, versions + 0.8, 2.2)
    for (let k = 0; k < 14; k++) s.at(rebuilt + 0.2 * k, () => c.mark('rack'))
    s.at(four, () => c.mark('lights'))
    const three = wells('wells', {
        built: (t) => 0.30 + 0.70 * inOut(t, t0 - 0.6, rebuilt + 0.4), fill: fillAt, dark: (t) => soft(t, four - 0.05, four + 0.35),
        camera: (t) => { const u = soft(t, t0, versions + 0.6), v = inOut(t, worst + 0.1, four + 0.6); return { eye: [mix(mix(-16, 0, u), -9, v), mix(mix(-52, -56, u), -50, v), mix(mix(5, 17, u), 12, v)], target: [mix(mix(-4, 0, u), -7.5, v), 4, mix(mix(10, 13.2, u), 11.4, v)], lens: 1500, focus: 60, aperture: 0.0 } },
    })
    shots(s, c, [
        // Three versions of one system, rebuilt: three wells of 500 hooks. 20.4, 26.8 and 38.2 in a hundred (figure 2 of the paper).
        [t0, () => three],
        [fix, () => stone('iron', { kind: 'iron', text: 'MANCHESTER  1962', size: 0.40, font: 'sans', weight: 700, detail: 3072, exposure: 1.7, camera: fly({ eye: [-2.3, -5.6, 0.9], target: [-0.15, 0, 0.0], lens: 1500, aperture: 0.03 }, { eye: [-0.6, -4.9, 0.4], target: [0.15, 0, 0.0], lens: 1500, aperture: 0.03 }, fix, hand, soft) })],
        [hand, () => shaft('one', { racks: (t) => rackMap(oneByOne(t)), exposure: 1.9, rain: [0.78, 0.86, 0.87], set: { sway: (t) => 1.4 }, camera: (t) => { const u = soft(t, hand, list), a = th(38 + 3 * u), r = WALL - mix(27, 20, u); return { eye: [Math.sin(a - 0.12) * r, Math.cos(a - 0.12) * r, 150 - 3 * u], target: [Math.sin(a) * WALL, Math.cos(a) * WALL, 152], lens: 1300, focus: mix(28, 21, u), aperture: 0.03 } } })],
        [list, () => slate('slate', { text: LIST, size: 0.165, shown: (t) => 3 + 1.15 * lin(t, list + 0.25, held - 0.45), camera: fly({ eye: [-1.7, -2.7, 0.55], target: [-0.30, 0, 0.05], lens: 1500, aperture: 0.035, focus: [-0.6, 0, 0.1] }, { eye: [-1.25, -2.05, -0.55], target: [-0.10, 0, -0.36], lens: 1600, aperture: 0.035, focus: [-0.4, 0, -0.45] }, list, held) })],
        [held, () => shaft('held', { racks: (t) => (t < now - 0.1 ? rackMap((k) => { const r = HELD(k); return { ...r, n: Math.ceil(r.n * (1 - lin(t, now - 0.5, now - 0.12))) } }) : rackMap(filling(t))), exposure: 2.0, rain: [0.78, 0.86, 0.87], set: { sway: (t) => 1 + 2 * soft(t, now, yours) }, camera: (t) => ({ ...view(soft(t, held, yours)), lens: 900, focus: 60, aperture: 0 }) })],
        [yours, () => shaft('yours', {
            // A slow turn in the middle of the shaft: rack after rack of ours lights up.
            racks: (t) => rackMap((k) => ({ ...PAGED(k), mark: OURS.includes(k) ? soft(t, yours + 0.5 + 0.5 * SEEN.indexOf(k), yours + 1.0 + 0.5 * SEEN.indexOf(k)) : 0 })), exposure: 1.9, rain: [0.78, 0.86, 0.87], set: { dim: (t) => 1 - 0.72 * soft(t, yours + 0.2, yours + 1.4), sway: 1 },
            camera: (t) => { const u = soft(t, yours - 0.4, only + 0.5), a = th(mix(63, 37, u)), z = mix(42, 66, u); return { eye: [-Math.sin(a) * 20, -Math.cos(a) * 20, z - 4], target: [Math.sin(a) * WALL, Math.cos(a) * WALL, z + 4], lens: 1000, focus: 66, aperture: 0 } },
        })],
        [only, () => slate('slate2', { text: LIST, size: 0.165, shown: 9, camera: fly({ eye: [-1.9, -1.5, -0.85], target: [-1.02, 0, -0.50], lens: 1500, aperture: 0.03, focus: [-1.5, 0, -0.5] }, { eye: [-1.80, -1.38, -0.88], target: [-0.92, 0, -0.50], lens: 1500, aperture: 0.03, focus: [-0.9, 0, -0.5] }, only, c.end) })],
    ])
    const share = WELL.share.map((p, k) => ({ p, at: [(k - 1) * WELL.apart, -0.3, p / 100 * WELL.high + 3.4] as Vec3 }))
    const percent = dynamic((t) => share.flatMap(({ p, at }, k) => { const q = three.spot(at); const a = soft(t, versions + 0.40, versions + 0.65) * (k === 0 ? 1 : k === 2 ? 1 - soft(t, worst + 0.05, worst + 0.55) : 1 - 0.55 * soft(t, four, four + 0.4)); return q && a > 0.01 ? [power(`${Math.round(p)}%`, q[0], q[1], 96, k === 0 ? '#f3f6f4' : '#9fd8bf').opacity(a)] : [] }))
    s.at(versions, () => s.add(percent))
    s.at(fix, () => s.remove(percent))
    // The guests that are inside: sixteen, and then as many as have come. Nothing counts ahead of the picture.
    const n16 = power('16', -560, -240, 200, '#f3f6f4'), inside = (t: number) => Math.max(0, Math.min(G, [...Array(G).keys()].filter((g) => come(g) + 0.12 <= t).length))
    const many = dynamic((t) => [power(String(inside(t)), -560, -240, 200, '#9fd8bf')])
    c.show('sixteen guests', n16)
    s.at(now - 0.1, () => { s.remove(n16); s.add(many) })
    s.at(yours, () => s.remove(many))
}
