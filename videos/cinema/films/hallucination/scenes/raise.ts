import { figure3d, instances3d, mesh3d, part3d, pose3d, rig3d, type Part3D, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { COLORS, FACTS, frontOf, houseOf, paintOf, type FrontOptions } from '../lib/town'
import { DAY, dust, litter, world } from '../lib/world'
import { FAT, sign } from '../lib/sign'
import { props } from '../lib/fall'
import { VARGHESE, board, dot } from '../lib/sets'
import { aim } from '../lib/cane'
import { fly, lin, mix, mix3, path, shots, soft } from '../lib/shot'
import * as M from '../lib/wood'

const first = FACTS.first_reading, ONE = FACTS.raise_signs['255'] as string, RUBBLE = FACTS.raise_signs['40'] as string, YEAR = /\((?:.*) (\d{4})\)$/.exec(ONE)![1]!
if (first.hung !== 375 || first.form !== 329 || first.stand !== 0 || !ONE.startsWith('34 F.3d 1336')) throw new Error('raise: facts.json is not what the script says')
/** 375 fronts, as the first reading hung them: 329 have the form of an address, and 46 are crooked. */
const COLS = 25, ROWS = 15, place = (i: number): Vec3 => [(i % COLS - 12) * 9.2 + 0.6 * (hash(i) - 0.5), Math.floor(i / COLS) * 15, 0]
const bad = new Set(Array.from({ length: 375 }, (_, i) => i).sort((a, b) => hash(a * 1.7) - hash(b * 1.7)).slice(0, first.hung - first.form))
/** How far a front still lies back, at a time from the moment that it stands. */
const rising = (u: number) => (u < -1.2 ? Math.PI * 0.497 : u < 0 ? Math.PI * 0.497 * (1 - Math.pow(1 + u / 1.2, 2.2)) : -0.05 * Math.sin(u * 9) * Math.exp(-u * 4))
/** What the first reading wrote, near the eye: the answers of step 255. The last one is one of the 46 that have not the form. */
const FIRST = FACTS.first_signs as Record<string, string>
const NEAR = ['United States v. Rodriguez', 'Truesdell v. Thomas', 'Cuvillier v. Rockdale County', 'Sears v. Roberts', 'Reeves v. C.H. Robinson Worldwide, Inc.'] as const
if (dot(FIRST['Truesdell v. Thomas']!) !== '651 \u00b7 1330' || FIRST['Sears v. Roberts'] !== 'Inc., 204 F.3d 958 (11th Deltaray Cir. 200)') throw new Error('raise: facts.json is not what the picture says')
const firstFront = (name: string, paint: string, pose: ReturnType<typeof pose3d>, o: Partial<FrontOptions> = {}) => { const n = dot(FIRST[name]!); return frontOf({ paint, name: board(name.replace('United States', 'U.S.').replace(' Worldwide, Inc.', '')), numbers: [n], number: () => n, numberWide: /^\d/.test(n) ? 2.8 : 6.2, pose, ...o }) }
function rows(up: (i: number) => number, hide: (i: number) => boolean = () => false): Part3D[] {
    const pose = (i: number, t: number) => { const p = place(i), b = bad.has(i); return pose3d({ at: p, turn: [0, b ? 0.10 * (hash(i * 3) - 0.5) * 2 : 0, b ? 0.3 * (hash(i * 5) - 0.5) : 0] }, { turn: [-rising(t - up(i)), 0, 0] }, { scale: [0.9 + 0.1 * hash(i * 9), 1, b ? 0.72 : 0.9 + 0.22 * hash(i * 4)] }) }
    return M.FAR.slice(0, 2).flatMap((far, k) => { const ids = Array.from({ length: 375 }, (_, i) => i).filter((i) => (hash(i * 7.7) < 0.6 ? 0 : 1) === k), all = (mesh: typeof far.body, color: string | ((i: number) => string), rough: number) => instances3d(mesh, { color: '#ffffff', rough }, ids.length, (n, t) => (hide(ids[n]!) ? null : { pose: pose(ids[n]!, t), color: typeof color === 'string' ? color : color(ids[n]!) }))
        return [all(far.body, paintOf, 0.85), all(far.trim, COLORS.trim, 0.8), all(far.dark, '#343b40', 0.4), all(far.back, '#a39a8e', 0.95), all(far.brace, '#a39a8e', 0.95), all(far.sign, '#5e2a24', 0.8)] })
}
/** Behind the fronts of a row, the houses of others: 95 in 100 of these addresses are on a page that exists. */
const gables = (near: readonly number[], hide: (i: number) => boolean = () => false): Part3D[] => [...([[M.farHouse, '#8f877b'], [M.farHole, '#332e28']] as const).map(([mesh, color]) => instances3d(mesh, { color, rough: 0.95 }, 375, (i) => (near.includes(i) || hide(i) || bad.has(i) || hash(i * 2.9) > FACTS.first_reading.page ? null : pose3d({ at: [place(i)[0] + 1.4 * (hash(i * 8) - 0.5), place(i)[1] + 8.2 + 0.8 * hash(i * 6), 0], scale: [0.85 + 0.25 * hash(i * 3), 0.62, 0.85 + 0.25 * hash(i * 5)] })))), ...near.map((i) => houseOf(pose3d({ at: [place(i)[0] + 1.2 * (hash(i * 8) - 0.5), place(i)[1] + 8.4, 0] })))]
/** The crew: four people, each with a rope over the shoulder. They heave together, and not quite together. */
const CREW = [
    { x: -2.9, wear: 'shirt', hat: 'flat cap', top: '#6f675a', bottom: '#3c352c', build: 0.5, height: 1.80, body: 'man', late: 0.00 }, { x: -0.95, wear: 'vest', hat: 'none', top: '#4d4a44', bottom: '#4a4036', build: -0.4, height: 1.90, body: 'man', late: 0.13 },
    { x: 1.0, wear: 'shirt', hat: 'none', top: '#7b6f5c', bottom: '#33302c', build: 0.1, height: 1.70, body: 'woman', late: 0.06 }, { x: 2.95, wear: 'shirt', hat: 'cap', top: '#5a4a3c', bottom: '#3f3a34', build: 0.9, height: 1.74, body: 'man', late: 0.19 },
] as const
const HEAVES = 6
/** How far they have come: 0 to 1, in heaves. Between two of them they hold it, and take a new grip. */
const heave = (t: number, a: number, b: number) => { const u = lin(t, a, b) * HEAVES, k = Math.min(HEAVES - 1, Math.floor(u)), f = Math.min(1, (u - k) / 0.52), e = f * f * (3 - 2 * f); return (k + e * 1.02 - 0.02 * Math.min(1, Math.max(0, (u - k - 0.52) / 0.2))) / HEAVES }
/** The crew and its ropes. `top` is where a rope is tied to the front, at a time. */
function crewOf(a: number, b: number, top: (t: number, x: number) => Vec3, from: number, way: number): Part3D[] {
    return CREW.flatMap((c, k) => {
        const y = (t: number) => from - way * heave(t - c.late, a, b) - 0.25 * Math.sin(k * 2.3), pull = (t: number) => (heave(t - c.late + 0.12, a, b) - heave(t - c.late - 0.12, a, b)) * HEAVES * 1.6, s = c.height / 1.75
        const shoulder = (t: number): Vec3 => [c.x + 0.16, y(t) - 0.06 - 0.10 * pull(t), (1.47 - 0.06 * pull(t)) * s], fist = (t: number): Vec3 => [c.x + 0.10, y(t) - 0.34 - 0.08 * pull(t), (1.22 - 0.05 * pull(t)) * s], low = (t: number): Vec3 => [c.x + 0.02, y(t) - 0.42 - 0.06 * pull(t), (1.02 - 0.05 * pull(t)) * s]
        const who = figure3d({ body: c.body, wear: c.wear, hat: c.hat, build: c.build, height: c.height, hair: (['short', 'curly', 'bun', 'side'] as const)[k]!, colors: { top: c.top, bottom: c.bottom, hat: '#3a322a', shirt: '#b3a78c', shoes: '#2a221c' }, detail: 1, at: [0, 0, 0],
            pose: (t) => ({ base: 'push', phase: y(t) * -0.62 + k * 0.31, chest: [0.16 + 0.16 * pull(t), 0.05 * Math.sin(t * 1.1 + k), 0], head: [0.1 - 0.2 * pull(t), 0, 0.12 * Math.sin(t * 0.7 + k * 2)] }), hands: { left: (t: number) => { const p = low(t); return { at: [p[0] - 0, p[1], p[2]] as Vec3, shape: 'grip' } }, right: (t: number) => ({ at: fist(t), shape: 'grip' }) } as never })
        const person = rig3d([who], (t) => pose3d({ at: [c.x, y(t), 0] })), seg = mesh3d.lathe([[0.017, 0], [0.017, 1]], { sides: 12 }), ROPE = { color: '#7d6d52', rough: 1, texture: (u: number, v: number) => 0.8 + 0.2 * Math.sin(v * 1500 + u * 12) }
        const line = (p: (t: number) => Vec3, q: (t: number) => Vec3) => part3d(seg, ROPE, (t) => { const u = p(t), v = q(t), l = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]); return pose3d(aim(u, v), { scale: [1, 1, l] }) })
        const tail = (t: number): Vec3 => { const p = low(t); return [p[0] - 0.02, p[1] + 0.05, p[2] - 0.36] }, coil = (t: number): Vec3 => { const p = tail(t); return [p[0] + 0.1, p[1] + 0.25, 0.03] }
        return [person, line((t) => top(t, c.x * 0.9), shoulder), line(shoulder, fist), line(fist, low), line(low, tail), line(tail, coil), part3d(mesh3d.tube(Array.from({ length: 33 }, (_, j): Vec3 => [0.07 * Math.cos(j / 32 * 6.2832), 0, 0.07 * Math.sin(j / 32 * 6.2832)]), 0.012, { sides: 10 }), { color: '#2e2c2a', metal: 1, rough: 0.5 }, (t) => { const p = top(t, c.x * 0.9); return pose3d({ at: [p[0], p[1] - 0.02, p[2]] }) })]
    })
}
export const raise: SceneFunction = (s, c) => {
    const read = c.beats[0]!.start, rubble = c.beats[1]!.start, after = c.beats[2]!.start, perfect = c.cue('look perfect').start, page = c.cue('The page').start, year = c.cue('the year').start, none = c.beats[3]!.start, shape = c.beats[4]!.start, one = c.cue('The address is').start
    for (const [k, t] of [0.3, 1.3, 2.3, 3.3, 4.3, 5.3].entries()) s.at(read + t, () => c.mark(k % 2 ? 'haul' : 'mallet'))
    s.at(rubble + 0.55, () => c.mark('boards')); s.at(perfect - 0.5, () => c.mark('risers'))
    const dawn = DAY.morning, low = { ...dawn, sun: [-1, 0.55, 0.17] as Vec3, strength: 2.8, exposure: 0.95 }
    shots(s, c, [
        // Sunrise. A front goes up.
        [0, () => {
            const a = read - 0.5, b = rubble + 1.0, lean = (t: number) => -1.16 * (1 - heave(t, a, b)), top = (t: number, x: number): Vec3 => [x, 7.6 * Math.sin(-lean(t)) - 0.62 * Math.cos(lean(t)), 7.6 * Math.cos(lean(t)) + 0.1]
            const crew = crewOf(a, b, top, -6.0, 2.1)
            const cam = fly({ eye: [13.6, -13.5, 1.15], target: [0.2, -2.4, 2.9], lens: 1500 }, { eye: [12.6, -12.4, 1.15], target: [0.2, -2.4, 3.3], lens: 1500 }, read, rubble)
            const [sky, solids] = world(cam, { light: low, parts: [frontOf({ paint: COLORS.rose, lean, cloth: () => 1 }), ...crew, ...litter([0, -5], 20, 500)], reach: 120, aperture: 0.01, focus: [0, -4, 2] })
            return [sky, solids, dust(cam, { far: 34, steps: 26, color: [1.0, 0.80, 0.58], shade: [0.5, 0.40, 0.33], sun: low.sun, uniforms: {}, air: 'float air(vec3 p) { return 0.035 * exp(-p.z * 0.75) * smoothstep(-0.2, 0.5, fbm(vec3(p.xy * 0.25, p.z * 0.5 + time * 0.1), 4)); }' })]
        }],
        // Rubble: what it wrote at first.
        [rubble - 0.1, () => {
            const fall = (k: number, t: number) => { const u = Math.max(0, t - rubble + 0.24 - 0.05 * hash(k * 3)); return Math.max(0, 2.6 + 1.8 * hash(k) - 4.9 * u * u) }
            const planks = Array.from({ length: 46 }, (_, k) => { const a = hash(k * 1.9) * 6.28, r = 1.7 * Math.sqrt(hash(k * 2.7)), p = part3d(mesh3d.box(0.2, 0.05, 1.2 + 1.6 * hash(k * 4), 0.006), { color: k % 3 ? ['#9cc0ac', '#cf9c94', '#ddd0ac'][k % 3]! : '#8f887d', rough: 0.9 }, (t) => pose3d({ at: [Math.cos(a) * r, Math.sin(a) * r * 0.8, 0.10 + 0.5 * (1 - r / 1.7) * hash(k * 6) + fall(k, t)], turn: [1.35 + 0.35 * (hash(k * 7) - 0.5) + fall(k, t), 0.5 * (hash(k * 8) - 0.5), hash(k * 9) * 6.28] })); return p })
            const plate = rig3d([part3d(mesh3d.box(3.3, 0.06, 0.52, 0.01), { color: '#cfc3a8', rough: 0.9 }), part3d(sign(RUBBLE, 0.30, 3.0, { family: FAT, depth: 0.012 }), { color: '#5e231f', rough: 0.8 }, pose3d({ at: [0, -0.03, 0] }))], (t) => pose3d({ at: [0.1, -1.28, 0.62 + fall(99, t) * 0.8], turn: [-0.28, 0.13 + 0.4 * Math.min(1, fall(99, t)), -0.06] }))
            return world(fly({ eye: [-0.9, -5.6, 1.5], target: [0.1, 0, 0.62], lens: 1700 }, { eye: [-0.6, -5.0, 1.4], target: [0.1, 0, 0.60], lens: 1700 }, rubble, after), { light: dawn, parts: [...planks, plate, ...litter([0, 0], 10, 300, (x, y) => x * x + y * y < 5)], reach: 40, aperture: 0.01, focus: [0.1, -1.2, 0.6], soft: 0.01 })
        }],
        // Row after row goes up, and almost all of them are perfect.
        [after - 0.1, () => {
            const up = (i: number) => perfect - 0.75 + 2.0 * lin(Math.hypot(place(i)[0], place(i)[1] * 0.9), 0, 190) + 0.12 * hash(i * 3), near = new Set([10, 11, 12, 13, 14])
            return world(fly({ eye: [-5.4, -21, 2.2], target: [1.5, 30, 4.4], lens: 1350 }, { eye: [-4.0, -17, 2.3], target: [1.5, 30, 4.4], lens: 1350 }, after, page), { light: { ...dawn, sun: [-0.9, -0.62, 0.42] }, parts: [...rows(up, (i) => near.has(i)), ...gables([]), ...NEAR.map((name, k) => firstFront(name, [COLORS.rose, COLORS.cream, COLORS.mint, COLORS.oxblood, COLORS.rose][k]!, pose3d({ at: [(k - 2) * 9.2, 0, 0], turn: [0, k === 3 ? 0.075 : 0, k === 3 ? -0.1 : 0] }), { mid: k === 0 || k === 4, lean: (t) => -rising(t - up(10 + k)) })), ...litter([0, -8], 16, 400)], reach: 260, aperture: 0.01, focus: [0, 4, 3], shutter: 1 / 60 })
        }],
        // One of them, near: the page exists, and the year is the year of the book.
        [page - 0.08, () => {
            const n = dot(ONE), front = () => frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: [n], number: () => n, close: true }), stone = [part3d(mesh3d.box(0.94, 0.07, 0.42, 0.01), { color: '#cfc3a8', rough: 0.9 }, pose3d({ at: [-2.3, -0.1, 2.86] })), part3d(sign(YEAR, 0.22, 0.7, { family: FAT, depth: 0.01 }), { color: '#5e231f', rough: 0.8 }, pose3d({ at: [-2.3, -0.138, 2.86] }))]
            return world(path([[page - 0.1, { eye: [1.6, -3.0, 2.0], target: [0.35, 0, 2.86], lens: 1650 }], [year - 0.6, { eye: [1.1, -2.9, 2.05], target: [0.1, 0, 2.86], lens: 1650 }], [year + 0.15, { eye: [-1.3, -2.4, 2.15], target: [-2.0, 0, 2.86], lens: 1650 }], [none, { eye: [-1.6, -2.2, 2.2], target: [-2.15, 0, 2.86], lens: 1650 }]], 0.3), { light: { ...dawn, sun: [-0.75, -0.8, 0.62] }, parts: [front(), ...stone], reach: 40, aperture: 0.008, focus: (t) => mix3([0.2, 0, 2.85], [-2.2, 0, 2.85], soft(t, year - 0.5, year + 0.2)), soft: 0.008, corners: 0.6, cornersReach: 0.1 })
        }],
        // Behind them: props. And behind the props, the houses of others, which nobody speaks of yet.
        [none - 0.08, () => world(fly({ eye: [-34, 3.6, 1.6], target: [-20, 3.1, 2.4], lens: 1300 }, { eye: [-25.5, 3.6, 1.6], target: [-11, 3.1, 2.4], lens: 1300 }, none, shape + 0.4, lin), { light: { ...dawn, sun: [-0.6, 0.9, 0.42] }, parts: [...rows(() => -10, (i) => place(i)[1] > 80 || (i >= 9 && i <= 12)), ...gables([9, 10, 11, 13], (i) => place(i)[1] > 80), ...NEAR.slice(0, 4).map((name, k) => firstFront(name, [COLORS.rose, COLORS.cream, COLORS.oxblood, COLORS.mint][k]!, pose3d({ at: [(k - 3) * 9.2, 0, 0] }), { mid: k === 3 })), ...[0, 1, 2, 3].map((k) => rig3d([props(1e6)], pose3d({ at: [(k - 3) * 9.2, 0, 0] })))], reach: 260, soft: 0.05, corners: 0.6, cornersReach: 0.12, aperture: 0.005, focus: [-14, 1, 2] })],
        // A shape is everywhere, and an address is one place: past the last row, one small house.
        [shape - 0.08, () => world(path([[shape - 0.1, { eye: [-72, 218.5, 2.6], target: [-30, 211.5, 2.8], lens: 1350 }], [one - 0.5, { eye: [-69, 219, 2.6], target: [-27, 212, 2.8], lens: 1350 }], [one + 0.55, { eye: [-66, 222, 2.4], target: [-40, 252, 2.0], lens: 1500 }], [one + 2.6, { eye: [-64.5, 224, 2.3], target: [-40, 252, 1.9], lens: 1620 }]], 0.6), { light: { ...dawn, sun: [-0.9, -0.5, 0.26] }, parts: [...rows(() => -10), ...gables([], (i) => Math.hypot(place(i)[0] + 69, place(i)[1] - 212) < 16), houseOf(pose3d({ at: [-40, 254, 0], turn: [0, 0, -0.35] })), ...litter([-52, 238], 24, 500)], reach: 620, aperture: 0.007, focus: (t) => mix3([-50, 214, 2], [-40, 253, 1.6], soft(t, one - 0.4, one + 0.4)) })],
    ])
}
