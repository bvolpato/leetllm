// The tower is the model. The bells get heavier than it. People wait, and inside it is almost empty.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { hash, power } from '../../../kit'
import facts from '../data/facts.json'
import towerData from '../data/tower.json'
import weights from '../data/weights.json'
import { door, rain, tower } from '../lib/outside'
import { HELD, rackMap, shaft, WALL } from '../lib/shaft'
import { fly, inOut, lin, mix, shots, soft } from '../lib/shot'
import { stone } from '../lib/stone'

const CROSS = facts.size.words_until_the_notes_outweigh_the_model
if (CROSS !== 10395 || Math.abs(facts.tower.hold.in_the_picture - 0.169) > 0.002) throw new Error('full')
const nums = Array.from({ length: 8 }, (_, r) => weights.first.slice(r * 5, r * 5 + 5).map((x) => (x < 0 ? '-' : ' ') + Math.abs(x).toFixed(4)).join('  ')).join('\n')
// Guest 8 has 153 bells, on floors 16 and 17. Its bells end at rack 17, and the bells of the next guest begin at rack 49 of floor 18.
const BELLS = towerData.hold[8]!, A0 = 18 * 4, A1 = 50 * 4
if (BELLS !== 153 || HELD(16 * 64 + 17).n !== 9 || HELD(16 * 64 + 18).n !== 0 || HELD(18 * 64 + 49).n !== 16 || HELD(18 * 64 + 48).n !== 0) throw new Error('guest')
// Drops that fall down the open shaft.
const fallen = (t: number) => Array.from({ length: 420 }, (_, i): Vec3 => { const a = hash(i) * 6.2832, r = 30 * Math.sqrt(hash(i + 0.5)), v = 26 + 8 * hash(i + 0.7); return [Math.cos(a) * r, Math.sin(a) * r, 120 - ((hash(i + 0.3) * 130 + t * v) % 130)] })
export const full: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, every = c.cue('every number').start - 0.25, reads = c.beats[1]!.start - 0.1, weigh = c.cue('the bells weigh').start - 0.2, runs = c.beats[2]!.start - 0.2, look = c.beats[3]!.start - 0.1, empty = c.beats[4]!.start, held = c.beats[5]!.start - 0.1, shut = c.cue('nobody has said').end - 0.15, run = (t: number) => { const u = lin(t, held + 1.1, shut); return u * u * u * (u * (6 * u - 15) + 10) }
    s.at(weigh + 0.35, () => c.mark('crack')); s.at(reads, () => c.mark('fill')); s.at(look, () => c.mark('look')); s.at(shut, () => c.mark('shut')); s.at(held + 1.1, () => c.mark('links'))
    const breakAt = weigh + 0.35, shake = (t: number) => (t < breakAt ? 0 : Math.exp(-(t - breakAt) / 0.35) * Math.sin(t * 61) * 0.012)
    const drops = rain(0.42), count = (t: number) => mix(0, 1, soft(t, reads, weigh + 0.4)) * CROSS
    shots(s, c, [
        [t0, () => [tower('tower', { exposure: 0.95, camera: fly({ eye: [-7, -38, 1.6], target: [0, 0, 12.5], lens: 1050 }, { eye: [-4, -29, 1.6], target: [0, 0, 19], lens: 1050 }, t0, every, soft) }), drops]],
        [every, () => stone('weights', { kind: 'stone', text: nums, size: 0.16, font: 'mono', leading: 1.6, weight: 600, detail: 3072, exposure: 1.7, camera: fly({ eye: [-2.3, -3.3, 0.9], target: [-0.5, 0, 0.15], lens: 1700, aperture: 0.03 }, { eye: [-1.0, -3.0, 0.3], target: [0.1, 0, 0.0], lens: 1700, aperture: 0.03 }, every, reads) })],
        [reads, () => shaft('fill', {
            // Macbeth goes in, a bell for each word: rack after rack, floor after floor.
            racks: (t) => rackMap((k) => ({ n: Math.max(0, Math.min(16, Math.floor(count(t) - k * 16))) })), exposure: 2.5, rain: [0.80, 0.88, 0.89], set: { sway: 1, haze: 0.7 },
            camera: fly({ eye: [10, -33, 4], target: [-6, 30, 22], lens: 1050 }, { eye: [8, -32, 9], target: [-6, 30, 36], lens: 1050 }, reads, weigh),
        })],
        [weigh, () => stone('crack', { kind: 'stone', text: nums, size: 0.16, font: 'mono', leading: 1.6, weight: 600, detail: 3072, exposure: 1.7, crack: (t) => 0.02 + 1.3 * soft(t, breakAt, breakAt + 0.9), camera: (t) => ({ eye: [-0.8 + shake(t), -2.9, 0.3 + shake(t * 1.3)], target: [0.42 + shake(t + 3), 0, 0.12], lens: 1500, aperture: 0.025, focus: 3.0 }) })],
        [runs, () => [door({ eye: (t) => [mix(-0.5, 0.15, soft(t, runs, look)), mix(-8.2, -6.6, soft(t, runs, look)), 1.62], target: () => [0.0, -0.2, 1.62], lens: 1650 }), rain(0.5, 320, 0.06, 900)]],
        [look, () => shaft('held', {
            racks: rackMap(HELD), exposure: 2.1, rain: [0.78, 0.86, 0.87], set: { sway: 1 }, points: { fall: { at: fallen, color: '#dfe9e6', strength: 1.0, size: 0.022 } },
            camera: (t) => { const u = inOut(t, look - 0.2, empty - 0.35), v = soft(t, empty - 0.5, held + 1.0), a = 0.16 * v, r = mix(30, 27, v); return { eye: [r * Math.sin(a) + 4, -r * Math.cos(a), 5 + 7 * v], target: [0, mix(46, 8, u), mix(9, 92, u)], lens: mix(1150, 880, u), focus: 60, aperture: 0, roll: 0.04 * v } },
        })],
        // One guest: 153 bells, and 1,895 hooks that are held. A chain runs along them, and shuts under the bells of the next guest.
        [held, () => shaft('guest', {
            racks: rackMap(HELD), exposure: 3.0, rain: [0.78, 0.86, 0.87], set: { sway: 1.3 }, chain: { from: A0, to: (t) => mix(A0 + 1, A1, run(t)), end: A1, z: 107.35, lit: (t) => (t < shut ? 0 : Math.exp(-(t - shut) / 0.4)) },
            camera: (t) => { const u = run(t), far = 4 * u * (1 - u), col = mix(A0 - 4, A1 - 5, u), a = -Math.PI + (col + 0.5) * 1.15 / WALL, b = -Math.PI + (col + 3.0) * 1.15 / WALL, r = WALL - mix(10.2, 19, far) + 1.8 * soft(t, shut - 0.8, c.end), k = t < shut ? 0 : 0.05 * Math.exp(-(t - shut) / 0.2) * Math.sin(t * 60); return { eye: [Math.sin(a) * r, Math.cos(a) * r, mix(101.8, 106.0, u) + k], target: [Math.sin(b) * WALL, Math.cos(b) * WALL, mix(101.4, 108.0, soft(t, held + 0.8, shut)) + k], lens: mix(860, 1000, u), focus: mix(10, 18, far), aperture: 0.02 } },
        })],
    ])
    s.at(every, () => s.remove(drops))
    const has = power(String(BELLS), -560, -150, 130, '#9fd8bf'), holds = power((2048 - BELLS).toLocaleString('en-US'), -620, -265, 150, '#f3f6f4')
    c.show('Each guest holds', has)
    s.at(held + 1.9, () => s.remove(has))
    s.at(shut, () => s.add(holds))
}
