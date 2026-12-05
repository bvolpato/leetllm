import { instances3d, mesh3d, part3d, pose3d, prop3d, rig3d, type Part3D, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { COLORS, CROSSING, FACTS, LOTS, houseOf, paintOf, townOf } from '../lib/town'
import { DAY, litter, world } from '../lib/world'
import { FAT, sign } from '../lib/sign'
import { props } from '../lib/fall'
import { board, dot, frontFor, lotOf } from '../lib/sets'
import { frontOf } from '../lib/town'
import { nearPlanks, nearPost } from '../lib/near'
import * as M from '../lib/wood'
import { otherOf } from '../lib/man'
import { fly, lin, mix, mix3, path, shots, soft } from '../lib/shot'

const ARM = Object.fromEntries(FACTS.pay.arms.map((a) => [a.cost, a]))
if (ARM[0]!.wrong !== 214 || ARM[0]!.blank !== 0 || ARM[1]!.wrong !== 20 || ARM[1]!.blank !== 219 || ARM[0]!.exam !== 786 || ARM[1]!.exam !== 761) throw new Error('pay: facts.json is not what the script says')
/** Sixteen lots in a row of the data that the books name one time: one of them is true. That is as often as 27 of 432. */
const ONES = LOTS.filter((l) => l.read === 1).slice(13, 29)
if (ONES.length !== 16 || ONES.filter((l) => l.stands).length !== 1 || !ONES[15]!.stands) throw new Error('pay: the sixteen lots are not those of the data')
const TRUE = 'Pesin v. Rodriguez', FALSE = 'Looney v. Moore'
if (!lotOf(TRUE).stands || lotOf(FALSE).stands) throw new Error('pay: the first lots are not those of the data')

const { box, lathe } = mesh3d
const coinMesh = lathe([[0, 0.5], [0.78, 0.5], [0.84, 0.66], [0.97, 0.66], [1, 0.45], [1, -0.45], [0.97, -0.66], [0.84, -0.66], [0.78, -0.5], [0, -0.5]], { sides: 64 })
const GOLD = { color: '#dcb05c', metal: 0.8, rough: 0.3 }, RC = 0.105
/** The post at the street where a lot is paid: coins lie on its cap. */
const post = (x: number, y = -2.6): Part3D => rig3d([nearPost([0.17, 0.17, 1.0], x * 1.3 + 2, pose3d({ at: [0, 0, 0.5] })), nearPost([0.42, 0.42, 0.07], x * 0.7 + 5, pose3d({ at: [0, 0, 1.035] }))], pose3d({ at: [x, y, 0], turn: [0.01 * Math.sin(x * 5), 0.015 * Math.sin(x * 3), 0.2 * Math.sin(x)] }))
const CAP = 1.07
/** A coin that falls on a cap, bounces, spins on its edge and lies down. */
const coin = (x: number, y: number, when: number, r = RC, cap = CAP, slow = 1.35): Part3D => {
    const p = part3d(coinMesh, GOLD, (t) => {
        const u = t - when, up = u < 0 ? -u * 3.4 + 4.9 * u * u * 0.4 : 0.11 * Math.max(0, Math.sin(Math.min(Math.PI, u * 9))) * Math.exp(-u * 2), rest = Math.max(0, u - 0.3), tilt = u < 0 ? 1.2 + u * 9 : 1.5 * Math.exp(-rest * slow) * (1 - 0.15 * Math.sin(u * 21) * Math.exp(-u * 3))
        return pose3d({ at: [x, y, cap + up + r * (0.11 + 0.89 * Math.sin(Math.min(1.5, Math.abs(tilt)))) ], turn: [0, 0, u < 0 ? u * 5 : u * (slow < 1 ? 7 + u : 10 + 5 * u)] }, { turn: [tilt, 0, 0] }, { scale: [r, r, r * 0.11] })
    })
    p.visible = (t) => t > when - 0.55
    return p
}
/** A thing that is there from a time on. */
const later = (part: Part3D, from: number): Part3D => { part.visible = (t) => t > from; return part }
/** A bare board on two posts, in front of the house of somebody else. */
const bare = (x: number, y = 0, wide = 2.6): Part3D => rig3d([...[-1, 1].map((s) => nearPost([0.12, 0.12, 2.2], 3 + s + x, pose3d({ at: [s * (wide / 2 - 0.25), 0.075, 1.1] }))), nearPlanks(wide, null, x * 0.37 + 2, pose3d({ at: [0, -0.02, 1.72] }))], pose3d({ at: [x, y, 0], turn: [0, 0, 0.03 * Math.sin(x * 3)] }))
export const pay: SceneFunction = (s, c) => {
    const why = c.beats[0]!.start, yes = c.cue('A true one').start, point = c.cue('earns a point').end, no = c.cue('A false one nothing').start, none = c.cue('An empty one').start, guess = c.beats[1]!.start, win = c.cue('A guess can win').end, silence = c.cue('Silence never').start, open = c.cue('researchers').start, nine = c.cue('Nine pay').start, ways = c.beats[2]!.start, costs = c.cue('a false one costs').start, became = c.beats[3]!.start, falseOnes = c.cue('false fronts').start, twenty = c.cue('became twenty').start, old = c.beats[4]!.start, lower = c.cue('scores lower').start
    s.at(why + 1.5, () => c.mark('rise')); for (let k = 0; k < 6; k++) s.at(guess + 0.15 + 0.1 * k, () => c.mark('rises', { at: [-100 * k, 0] }))
    s.at(point - 0.3, () => c.mark('coin')); s.at(win + 0.15, () => c.mark('coin')); s.at(nine + 0.12, () => c.mark('coin2')); s.at(costs + 0.5, () => c.mark('coinout')); s.at(became + 0.1, () => c.mark('left')); s.at(twenty + 0.1, () => c.mark('right')); s.at(lower - 0.1, () => c.mark('stack'))
    const eve = { ...DAY.evening, sun: [-0.72, -0.85, 0.36] as Vec3 }
    const town = () => townOf({ at: CROSSING, hit: (i) => (LOTS[i]!.stands ? Infinity : -1e6) })
    // The wind took the false ones. The crew puts them up again.
    const rise = (u: number) => (u < -0.9 ? Math.PI * 0.497 : u < 0 ? Math.PI * 0.497 * (1 - Math.pow(1 + u / 0.9, 2.2)) : -0.05 * Math.sin(u * 9) * Math.exp(-u * 4))
    const lots = () => [frontFor(TRUE, COLORS.oxblood, pose3d({ at: [-9.4, 0, 0] })), houseOf(pose3d({ at: [-9.2, 0.45, 0] }), 'PESIN v. RODRIGUEZ'), frontFor(FALSE, COLORS.mint, pose3d({ at: [0, 0, 0] }), { lean: (t) => -rise(t - why - 1.5) }), later(props(1e6), why + 1.4), houseOf(pose3d({ at: [0.8, 8.5, 0] })), bare(9.4), houseOf(pose3d({ at: [9.2, 5.6, 0] })), post(-9.4), post(0), post(9.4)]
    shots(s, c, [
        // Three lots of one street, and what each of them earns: true, false, empty.
        [0, () => world(path([[why - 0.5, { eye: [-6.2, -12.4, 1.75], target: [-3.4, 0, 3.3], lens: 1250 }], [yes - 0.2, { eye: [-8.4, -8.4, 1.6], target: [-9.0, 0, 1.75], lens: 1450 }], [point - 0.1, { eye: [-9.9, -5.9, 1.5], target: [-9.35, -1.6, 1.22], lens: 1500 }], [point + 0.45, { eye: [-9.8, -5.8, 1.5], target: [-9.3, -1.6, 1.22], lens: 1500 }], [no + 0.9, { eye: [-0.6, -5.8, 1.5], target: [-0.05, -1.6, 1.22], lens: 1500 }], [none - 0.65, { eye: [-0.5, -5.7, 1.5], target: [0.05, -1.6, 1.22], lens: 1500 }], [none + 0.8, { eye: [8.7, -5.8, 1.5], target: [9.35, -1.6, 1.25], lens: 1500 }], [guess, { eye: [8.8, -5.7, 1.5], target: [9.4, -1.6, 1.25], lens: 1500 }]], 0.4), { light: eve, reach: 420, aperture: 0.010, focus: (t) => [mix(mix(-9.4, 0, soft(t, no - 0.3, no + 0.8)), 9.4, soft(t, none - 0.5, none + 0.7)), -2.6, 1.1], corners: 0.6, cornersReach: 0.12, shutter: 1 / 60, parts: [...lots(), coin(-9.4, -2.6, point - 0.3), ...town(), ...litter([0, -4], 22, 500, (_x, y) => y > -0.7)] })],
        // A guess can win. Sixteen lots that the books name one time: fifteen false, and on one post there is a coin.
        [guess - 0.08, () => {
            const gap = 8.6, x0 = -15 * gap
            const row = ONES.flatMap((l, k) => { const x = x0 + k * gap, n = dot(l.sign); return [frontOf({ paint: [COLORS.mint, COLORS.rose, COLORS.cream, COLORS.oxblood][(k * 3) % 4]!, name: board(l.name.length < 34 ? l.name.replace('United States', 'U.S.') : l.name.split(' v. ')[0]!.slice(0, 22) + ' v.|' + (l.name.split(' v. ')[1] ?? '').slice(0, 22)), numbers: [n], number: () => n, numberWide: /^\d/.test(n) ? 2.8 : 6, pose: pose3d({ at: [x, 0, 0] }), mid: k < 13, lean: (t) => (l.stands ? 0 : -rise(t - guess - 0.15 - 0.045 * (15 - k))) }), ...(!l.lives_there ? [] : [k < 13 ? part3d(M.farHouse, { color: '#978f84', rough: 0.95 }, pose3d({ at: [x + 0.7 * Math.sin(k * 3), l.stands ? 0.4 : 8.4, 0] })) : houseOf(pose3d({ at: [x + 0.5, l.stands ? 0.45 : 8.4, 0] }))]), post(x)] })
            return world(fly({ eye: [3.2, -5.9, 1.95], target: [-3.8, -1.6, 1.5], lens: 1350 }, { eye: [2.6, -5.5, 1.75], target: [-2.6, -1.9, 1.38], lens: 1400 }, guess, silence), { light: eve, reach: 420, aperture: 0.012, focus: [0, -2.6, 1.1], corners: 0.6, cornersReach: 0.12, parts: [...row, coin(0, -2.6, win + 0.15), ...litter([-6, -4], 24, 500, (_x, y) => y > -0.7)] })
        }],
        // Silence never can: the bare board, its post, and nothing.
        [silence - 0.08, () => world(fly({ eye: [1.9, -6.4, 1.5], target: [0.1, 0, 1.5], lens: 1500 }, { eye: [1.1, -5.4, 1.45], target: [0.05, 0, 1.45], lens: 1500 }, silence, open), { light: eve, reach: 420, aperture: 0.012, focus: [0, -1.4, 1.3], corners: 0.6, cornersReach: 0.12, parts: [bare(0), post(0.9), houseOf(pose3d({ at: [-0.3, 5.6, 0] })), ...town(), ...litter([0, -3], 14, 260, (_x, y) => y > -0.6)] })],
        // Ten tests: ten posts with a blank board, near, against the sky. Nine earn nothing for it, and one earns a little.
        [open - 0.08, () => {
            const gap = 0.57, at = (k: number): Vec3 => [(k - 4.5) * gap, 0.05 * Math.sin(k * 2.7), 0], one = 6
            const posts = Array.from({ length: 10 }, (_, k) => { const [x, y] = at(k); return rig3d([nearPost([0.15, 0.15, 1.04], k * 1.3 + 2, pose3d({ at: [0, 0, 0.52] })), nearPost([0.40, 0.36, 0.06], k * 0.7 + 5, pose3d({ at: [0, 0, 1.07] })), nearPost([0.46, 0.035, 0.26], k * 1.1 + 9, pose3d({ at: [0, -0.095, 0.80], turn: [0, 0.03 * Math.sin(k * 4), 0] }))], pose3d({ at: [x, y, 0], turn: [0.012 * Math.sin(k * 5), 0.012 * Math.sin(k * 3), 0.06 * Math.sin(k * 2)] })) })
            return world(fly({ eye: [-0.35, -5.2, 0.26], target: [-0.05, 0, 0.90], lens: 1560 }, { eye: [0.25, -4.9, 0.25], target: [0.04, 0, 0.92], lens: 1560 }, open, nine + 1.6), { light: { ...eve, sun: [-0.85, -0.75, 0.42] as Vec3, rim: [0.70, 0.75, 0.80], zenith: [0.36, 0.52, 0.74], fog: [0.80, 0.80, 0.80] }, reach: 420, aperture: 0.006, focus: [0.3, 0, 1.1], corners: 0.6, cornersReach: 0.08, soft: 0.008, shutter: 1 / 60, parts: [...posts, coin(at(one)[0], at(one)[1] - 0.02, nine + 0.12, 0.13, 1.10, 0.22), ...litter([0, -1], 9, 220, (x, y) => Math.abs(y) < 0.35 && Math.abs(x) < 3.4)] })
        }],
        // Two ways. The second way, a false one pays: a coin jumps out of the pile of the crew.
        [ways - 0.08, () => {
            // Five stacks on the crate. A coin lies on the one below it.
            const THICK = 0.0155, TOP = 0.6, HIGH = [11, 8, 9, 7, 10], slots: readonly (readonly [number, number])[] = [[0, 0], [0.212, 0.02], [-0.205, 0.05], [0.03, 0.208], [-0.02, -0.206]]
            const stack = slots.flatMap(([sx, sy], k) => Array.from({ length: HIGH[k]! }, (_, i) => [1.5 + sx + 0.004 * Math.sin(i * 2.4 + k), -2.5 + sy + 0.004 * Math.cos(i * 1.9 + k), TOP + THICK * (i + 0.5)] as Vec3)), tip = stack[HIGH[0]! - 1]!
            const pile = instances3d(coinMesh, GOLD, stack.length, (i) => (i === HIGH[0]! - 1 ? null : { at: stack[i]!, turn: [0, 0, i * 1.7], scale: [RC, RC, RC * 0.11] }))
            const out = costs + 0.5, give = part3d(coinMesh, GOLD, (t) => { const u = Math.max(0, t - out); return pose3d({ at: [tip[0] - 0.35 * u, tip[1] - 1.5 * u, tip[2] + 3.1 * u - 4.9 * u * u], turn: [u * 13, u * 4, 0] }, { scale: [RC, RC, RC * 0.11] }) })
            return world(fly({ eye: [-1.6, -7.2, 1.7], target: [0.6, 0, 1.75], lens: 1450 }, { eye: [0.1, -5.6, 1.45], target: [0.85, -1.2, 1.25], lens: 1500 }, ways, became), { light: eve, reach: 420, aperture: 0.012, focus: [1.2, -2.5, 1.0], corners: 0.6, cornersReach: 0.1, soft: 0.012, shutter: 1 / 60, parts: [frontFor(FALSE, COLORS.mint, pose3d({ at: [0, 0, 0] })), houseOf(pose3d({ at: [0.8, 8.5, 0] })), props(1e6), post(0), prop3d.crate({ at: [1.5, -2.5, 0], turn: 0.3, color: '#7d6a50' }), pile, give, ...town(), ...litter([0, -4], 14, 300, (_x, y) => y > -0.7)] })
        }],
        // The same 214 places, two times. Left, all are painted. Right, twenty are, and on the others they hung a bare board.
        [became - 0.1, () => {
            const ids = LOTS.map((_, i) => i).filter((i) => !LOTS[i]!.stands), COLS = 12, kept = ids.filter((i) => !LOTS[i]!.blank_at_cost_1)
            if (ids.length !== 214 || kept.length !== 20) throw new Error('pay: not 214 and 20')
            const at = (n: number, side: number): Vec3 => [side * (9 + (n % COLS) * 9.6) + 0.6 * (hash(n * 3 + side) - 0.5), Math.floor(n / COLS) * 14 + 0.8 * (hash(n * 5) - 0.5), 0]
            const up = (n: number, side: number) => (side < 0 ? became + 0.35 + 1.15 * hash(n * 1.7) : twenty - 0.2 + 1.05 * hash(n * 2.3)), rise = (u: number) => (u < -0.5 ? Math.PI * 0.497 : u < 0 ? Math.PI * 0.497 * (1 - Math.pow(1 + u / 0.5, 2)) : -0.05 * Math.sin(u * 11) * Math.exp(-u * 5))
            const places = [-1, 1].flatMap((side) => ids.map((i, n) => ({ i, n, side, board: side > 0 && LOTS[i]!.blank_at_cost_1 })))
            // The near ones have their real signs.
            const near = (p: { i: number; n: number; side: number; board: boolean }) => !p.board && (p.n < 8 || (p.n >= COLS && p.n < COLS + 6))
            const real = places.filter(near).map((p) => { const l = LOTS[p.i]!, n = dot(l.sign), full = l.name.replace('United States', 'U.S.'), cut = (v: string) => (v.length > 24 ? v.slice(0, 22).replace(/\W+$/, '') : v), [x, y] = full.split(' v. '); return frontOf({ paint: paintOf(p.i), name: y ? `${cut(x!).toUpperCase()} v.|${cut(y).toUpperCase()}` : cut(full).toUpperCase(), numbers: [n], number: () => n, numberWide: /^\d+ /.test(n) ? 2.8 : 6, mid: true, pose: pose3d({ at: at(p.n, p.side) }, { scale: [0.92, 1, 0.94 + 0.1 * hash(p.i * 3.3)] }), lean: (t) => -rise(t - up(p.n, p.side)) }) })
            const fronts = M.FAR.flatMap((far, k) => { const mine = places.filter((p) => !p.board && !near(p) && (hash(p.i * 7.7 + 1) < 0.5 ? 0 : hash(p.i * 7.7 + 1) < 0.78 ? 1 : 2) === k), all = (mesh: typeof far.body, color: string | ((i: number) => string), rough: number) => instances3d(mesh, { color: '#ffffff', rough }, mine.length, (j, t) => { const p = mine[j]!, r = rise(t - up(p.n, p.side)); return { pose: pose3d({ at: at(p.n, p.side), turn: [-r, 0, 0] }, { scale: [0.92, 1, 0.86 + 0.28 * hash(p.i * 3.3)] }), color: typeof color === 'string' ? color : color(p.i) } })
                return [all(far.body, paintOf, 0.85), all(far.trim, COLORS.trim, 0.8), all(far.dark, '#343b40', 0.4), all(far.back, '#a39a8e', 0.95), all(far.sign, (i) => (paintOf(i) === COLORS.oxblood ? '#e0d2b0' : '#5e2a24'), 0.8)] })
            const boards = places.filter((p) => p.board), sticks = instances3d(M.blankMesh, { color: '#b3a68f', rough: 0.95 }, boards.length, (j, t) => { const p = boards[j]!, u = lin(t, up(p.n, 1) - 0.35, up(p.n, 1)); return u <= 0 ? null : pose3d({ at: at(p.n, 1), turn: [0, 0, 0.1 * Math.sin(p.n)] }, { scale: [2.1, 2.1, 1.75 * (u < 1 ? u * u : 1)] }) })
            const houses = instances3d(M.farHouse, { color: '#857d72', rough: 0.95 }, places.length, (j) => { const p = places[j]!, q = at(p.n, p.side); return LOTS[p.i]!.lives_there ? pose3d({ at: [q[0] + 1.0 * (hash(p.i) - 0.5), q[1] + 4.2, 0], scale: [0.9, 0.75, 0.9] }) : null })
            const holes = instances3d(M.farHole, { color: '#2f2a25', rough: 0.95 }, places.length, (j) => { const p = places[j]!, q = at(p.n, p.side); return LOTS[p.i]!.lives_there ? pose3d({ at: [q[0] + 1.0 * (hash(p.i) - 0.5), q[1] + 4.2, 0], scale: [0.9, 0.75, 0.9] }) : null })
            return world(fly({ eye: [-2, -30, 14.5], target: [0, 44, -1.5], lens: 1060 }, { eye: [0, -26, 14], target: [0, 46, -1.5], lens: 1060 }, became, old), { light: { ...DAY.evening, sun: [-1, -0.42, 0.22], from: 110, to: 900 }, reach: 1400, far: false, aperture: 0.003, focus: [0, 40, 0], corners: 0.6, cornersReach: 0.4, soft: 0.05, parts: [...fronts, ...real, sticks, houses, holes] })
        }],
        // The old test counts only what is true: 786 coins, and 761. Both piles whole, and the second is a little lower.
        [old - 0.08, () => {
            const H2 = 0.013, R2 = 0.105, N = 9, top = ARM[0]!.exam, low = ARM[1]!.exam, when = (i: number) => lower - 0.1 + (top - 1 - i) * 0.022, slot = (k: number): [number, number] => [(k % 3 - 1) * 0.222, (Math.floor(k / 3) - 1) * 0.222]
            const pillar = (x: number, gives: boolean) => instances3d(coinMesh, { color: '#ffffff', metal: 0.8, rough: 0.3 }, top, (i, t) => {
                const k = i % N, lv = Math.floor(i / N), [sx, sy] = slot(k), j = 0.006, u = gives && i >= low ? Math.max(0, t - when(i)) : 0, out = 0.7 + 0.9 * hash(i * 5)
                return { at: [x + sx + j * (hash(i * 3 + x) - 0.5) + 0.004 * Math.sin(lv * 0.3 + k) + out * u, sy + j * (hash(i * 7) - 0.5) - 0.5 * u * (0.4 + hash(i * 9)), BASE + H2 * (lv + 0.5) + 0.8 * u - 4.9 * u * u], turn: [u * 9 * hash(i), u * 8 * hash(i * 2), hash(i) * 6 + u * 4], scale: [R2, R2, H2 * 0.78], color: hash(i * 11) > 0.6 ? '#e6bd6c' : hash(i * 13) > 0.5 ? '#d3a653' : '#c4974a' }
            })
            const BASE = 0.6, tag = (x: number, n: number) => rig3d([part3d(box(0.56, 0.02, 0.26, 0.004), { color: '#ddd2ba', rough: 0.9 }), part3d(sign(String(n), 0.165, 0.46, { family: FAT, depth: 0.004 }), { color: '#3a302a', rough: 0.9 }, pose3d({ at: [0, -0.012, 0] }))], pose3d({ at: [x, -0.42, BASE + 0.13], turn: [-0.18, 0, 0] }))
            const t1 = tag(-0.62, top), t2 = tag(0.62, top), t3 = tag(0.62, low)
            t2.visible = (t) => t < lower + 0.1; t3.visible = (t) => t >= lower + 0.1
            const bench = [nearPost([2.9, 0.34, 0.07], 4, pose3d({ at: [0, -0.2, 0.565] })), nearPost([2.9, 0.34, 0.07], 6, pose3d({ at: [0, 0.16, 0.565] })), nearPost([2.9, 0.34, 0.07], 9, pose3d({ at: [0, -0.54, 0.565] })), ...[-1.1, 1.1].map((x) => nearPost([0.5, 0.8, 0.53], x, pose3d({ at: [x, -0.1, 0.265] })))]
            return world(fly({ eye: [0.5, -4.3, 1.55], target: [0, 0, 1.12], lens: 1650 }, { eye: [0.15, -3.75, 1.48], target: [0, 0, 1.12], lens: 1650 }, old, c.end), { light: eve, reach: 420, aperture: 0.006, focus: [0, -0.1, 1.2], corners: 0.6, cornersReach: 0.05, soft: 0.008, shutter: 1 / 60, parts: [pillar(-0.62, false), pillar(0.62, true), t1, t2, t3, ...bench, frontFor(TRUE, COLORS.oxblood, pose3d({ at: [-4, 12, 0] }), { mid: true }), houseOf(pose3d({ at: [-3.8, 12.45, 0] })), houseOf(pose3d({ at: [6, 13, 0] })), ...town(), ...litter([0, 0], 10, 200, (x, y) => Math.abs(x) < 2 && Math.abs(y) < 1)] })
        }],
    ])
    void falseOnes; void otherOf
}
