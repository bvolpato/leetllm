import { mesh3d, part3d, pose3d, rig3d, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { CROSSING, COLORS, FACTS, PLACES, LOTS, farStreet, frontOf, houseOf, townOf } from '../lib/town'
import { FAT, sign } from '../lib/sign'
import { hash, lens } from '../../../kit'
import { BOOTS, DAY, between, billow, dust, litter, puffs, world } from '../lib/world'
import { RING, hinge, kick, props } from '../lib/fall'
import { fly, lin, mix, mix3, out, path, shots, soft, type Cam } from '../lib/shot'
import { manOf } from '../lib/man'
import { LAST, NUMBER, VARGHESE, at1339, frontFor, tenantOf } from '../lib/sets'
import * as M from '../lib/wood'
import { drawer } from './drawer'

const TOWN = CROSSING
/** The blow goes outward from our lot: it meets the near edge first, and then runs up the last streets. */
export const gust = (i: number, from: number) => {
    const p = PLACES[i]!, x = CROSSING[0] + p.x, y = CROSSING[1] + p.y
    return from + 3.75 + 3.2 * Math.pow(lin(Math.hypot(x * 0.8, y), 34, 225), 0.92) + 0.25 * hash(i * 12.9)
}
const FALSE = LOTS.map((l, i) => i).filter((i) => !LOTS[i]!.stands)
/** A bluff over our lot. All of the 214 are in the picture from there. */
const BLUFF: Vec3 = [-12, -90, 62], AIM: Vec3 = [0, 108, 0], LONG = 1500
{ const v = lens({ eye: BLUFF, target: AIM, focal: LONG }), seen = FALSE.filter((i) => { const q = v(CROSSING[0] + PLACES[i]!.x, CROSSING[1] + PLACES[i]!.y, 2); return q && Math.abs(q.x) < 935 && Math.abs(q.y) < 530 }).length; if (seen !== 214) throw new Error(`look: ${seen} of 214 are in the picture`) }
/** Twelve false lots for a street at the edge of town. */
const EDGE = ['Wortley v. Bakst', 'Looney v. Moore', 'Crocker v. Beatty', 'Fish v. Brown', 'Murphy v. Dulay', 'Sullivan v. Deloach', 'Coffey v. Braddy', 'Rolling v. Crosby', 'Jackson v. West', 'Davis v. Barrow', 'Schlein v. Mills', 'Williams v. Fountain']
for (const n of EDGE) { const l = LOTS.find((q) => q.name === n)!; if (l.stands || !l.lives_there || l.lives_there === l.name) throw new Error(`look: ${n} has no other house behind it`) }
export const look: SceneFunction = (s, c) => {
    const nobody = c.cue('Nobody').start, said = c.cue('by that name').end, hit = said + 1.55, calm = c.cue('In our town').start, behind = c.cue('And behind').start, judge = c.cue('The judge').start, els = c.cue('house somebody else').start + 1.25, year9 = c.cue('the right year').start
    s.at(hit, () => c.mark('slam', { at: [0, 0] })); s.at(nobody + 0.35, () => c.mark('cloth', { at: [200, -200] })); s.at(nobody + 0.5, () => c.mark('lean'))
    for (const l of LAST) s.at(hit + l.after, () => c.mark('near', { at: [l.x * 60, 100] }))
    for (const [k, i] of FALSE.filter((_, k) => k % 8 === 0).entries()) { const p = PLACES[i]!; s.at(gust(i, hit) + 0.15, () => c.mark(k % 3 ? 'far' : 'far2', { at: [Math.max(-900, Math.min(900, p.x * 3.4)), 0] })) }
    for (let k = 0; k < 18; k++) s.at(hit + 1.75 + 0.28 + (k < 12 ? 0.155 * k : 1.86 + 0.26 * (k - 12)), () => c.mark(k < 6 ? 'domino' : 'domino2', { at: [(k % 2 ? 1 : -1) * (620 - 30 * k), 100] }))
    s.at(said + 0.05, () => c.mark('hush')); s.at(said + 0.75, () => c.mark('rest')); s.at(calm - 1.9, () => c.mark('dustwall'))
    const looked = c.cue('looked').start, nameEnd = c.cue('the name').end
    for (const t of [looked - 0.15, looked + 0.2, looked + 0.45, nameEnd + 0.35]) s.at(t, () => c.mark('tabs', { at: [0, 100] }))
    shots(s, c, [
        [0, () => drawer(c.beats[0]!.start - 0.4, c)],
        // The man, the front, and the town that stands behind it.
        [nobody - 0.12, () => {
            const still: Cam = {
                eye: (t) => { const [a, b] = kick(t, hit, 0.07); return [0.5 + a, mix(-14.9, -14.2, soft(t, nobody, hit)), 2.35 + b] },
                target: (t) => { const [a, b] = kick(t, hit, 0.12); return [0.1 + a * 0.6, 0, mix(3.15, 2.45, soft(t, hit + 0.1, hit + 2.6)) + b] }, lens: 1560,
            }
            const sun: Vec3 = [-0.30, -0.24, 1], pool = { at: [0, -2.6, 0] as Vec3, radius: 6.4, sun }
            const windy = (t: number) => Math.min(1, 0.45 + 0.35 * soft(t, nobody, hit) + 0.5 * soft(t, hit, hit + 0.5))
            const man = manOf({ at: [0, -4.4, 0], windy, stick: true, scarf: 'wind', more: { pose: (t: number) => ({ base: 'stand', head: [0.02 - 0.22 * soft(t, nobody + 0.2, nobody + 1.3) * (1 - soft(t, hit - 0.35, hit)) + 0.08 * out(t, hit + 0.9, hit + 1.5), 0, 0.16 * soft(t, hit + 2.2, hit + 3.2)], chest: [0.012 * Math.sin(t * 1.7), 0.014 * Math.sin(t * 0.9), 0] }) } })
            const front = frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: [NUMBER], number: () => NUMBER, lean: (t) => hinge(t - hit), cloth: (t) => lin(t, nobody + 0.25, nobody + 1.15) })
            const near = LAST.flatMap((l, k) => [frontFor(l.name, l.paint, pose3d({ at: [l.x, 0.4 * (k % 2), 0] }), { lean: (t) => hinge(t - hit - l.after), cloth: (t) => lin(t, hit - 0.4 + l.after * 0.3, hit + 0.5 + l.after * 0.3), mid: k > 1 }), tenantOf(l.name, pose3d({ at: [l.x + (k % 2 ? 0.9 : -0.7), 7.6 + k, 0] }))])
            const light = (t: number) => ({ ...DAY.wind, sun, strength: 3.7, from: 60, to: 900 })
            const [sky, solids] = world(still, {
                light, pool, wall: (t) => 0.06 + 0.06 * lin(t, hit - 1, hit + 2), smoke: [-0.16, 0.33], reach: 220,
                parts: [front, props(hit), at1339(), ...man, ...near, ...townOf({ at: TOWN, dim: 0.62, casts: true, hit: (i) => (LOTS[i]!.stands ? Infinity : gust(i, hit)) }), ...litter([0, -3], 26, 700, (x, y) => Math.abs(x) < 3.9 && y > -8 && y < 0.3)],
                prints: `${BOOTS} float prints(vec2 p) { return trail(p, vec2(0.5, -19.0), vec2(0.02, -4.5), 3.0); }`, ruts: 1, shutter: 1 / 60, aperture: 0.02, focus: [0, -4.4, 1.2],
            })
            const blows = LAST.map((l) => l.after)
            const air = dust(still, {
                far: 30, steps: 44, color: [1.0, 0.89, 0.70], shade: [0.36, 0.30, 0.245], pool,
                uniforms: { since: (t: number) => t - hit, wind: (t: number) => mix(0.8, 1.6, soft(t, hit - 2, hit + 2)), full: 0, sideX: LAST.map((l) => l.x), sideT: (t: number) => blows.map((b) => t - hit - b) },
                air: `${RING}
                float air(vec3 p) {
                    float d = ringDust(p) + windDust(p) + 0.004 * exp(-p.z * 0.12);
                    for (int i = 0; i < 4; i++) { float u = sideT[i]; if (u > 0.0) { float e = abs(p.x - sideX[i]) - 3.7, run = 5.0 * (1.0 - exp(-u * 1.4)); float n = fbm(vec3(p.xy * 0.6, p.z * 0.7 - u), 4); d += 4.0 * exp(-u * 1.0) * smoothstep(run + 1.0, run - 1.0, max(e, p.y - 1.0)) * exp(-p.z / (0.4 + 2.2 * (1.0 - exp(-u * 1.6)))) * smoothstep(-0.1, 0.35, n) * smoothstep(-9.5 - run, -7.0, p.y); } }
                    float n = fbm(vec3(p.x * 0.35, p.y * 0.3 + time * 2.2, p.z * 0.4), 4);
                    return d + full * 0.55 * smoothstep(-0.4, 0.5, n);
                }`,
            })
            return [sky, solids, air]
        }],
        // Down a street at the edge: the fronts of both sides go down, one after the other, away from the eye.
        [hit + 1.75, () => {
            const t0 = hit + 1.75, wide = 8.2, names = EDGE, at = (k: number) => t0 + 0.28 + 0.155 * k
            const row = names.flatMap((name, k) => { const side = k % 2 ? 1 : -1, pose = pose3d({ at: [side * wide, Math.floor(k / 2) * 10.2, 0], turn: [0, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2] }); return [frontFor(name, [COLORS.rose, COLORS.mint, COLORS.cream, COLORS.oxblood][(k * 3) % 4]!, pose, { mid: k > 1, lean: (t) => hinge(t - at(k)), cloth: () => 1 }), k < 10 ? houseOf(pose3d(pose, { at: [0.6 * Math.sin(k * 3), 7.2, 0] })) : part3d(M.farHouse, { color: '#8f887d', rough: 0.95 }, pose3d(pose, { at: [0.6 * Math.sin(k * 3), 7.2, 0] }))] })
            const jolt = (t: number) => names.reduce((v, _, k) => { const q = kick(t, at(k), 0.10 / (1 + k * 0.6)); return [v[0] + q[0], v[1] + q[1]] as [number, number] }, [0, 0] as [number, number])
            const cam: Cam = { eye: (t) => { const j = jolt(t); return [0.9 + j[0], -13.5 + 1.2 * lin(t, t0, t0 + 2.6), 4.2 + j[1]] }, target: (t) => { const j = jolt(t); return [0.3 + j[0], 24, 3.4 + j[1]] }, lens: 1250 }
            const far = farStreet({ from: 10.2 * 6, count: 12, half: wide, step: 10.2, hit: (i) => at(12) + 0.13 * i })
            const [sky, solids] = world(cam, { light: { ...DAY.storm, sun: [-0.55, -0.6, 0.75], strength: 2.0, from: 60, to: 460 }, uniforms: { dustc: [0.72, 0.63, 0.49] }, wall: () => 0, reach: 320, aperture: 0.004, focus: [0, 14, 2], corners: 0.6, shutter: 1 / 60, parts: [...row, ...far, ...litter([0, 0], 18, 400, (x) => Math.abs(x) > 7)] })
            const src = [...names.map((_, k) => [(k % 2 ? 1 : -1) * (wide - 4.4), Math.floor(k / 2) * 10.2, at(k)] as const), ...Array.from({ length: 24 }, (_, i) => [(i % 2 ? 1 : -1) * (wide - 4.4), 61.2 + Math.floor(i / 2) * 10.2, at(12) + 0.13 * i] as const)]
            return [sky, solids, puffs(cam, src, { size: 0.5 })]
        }],
        // From the bluff: the blow runs up the last streets, and its dust hits the lens. It tears open on the same view, in the same light.
        [hit + 4.1, () => {
            const full = calm - 0.62, clears = (t: number) => soft(t, behind - 1.35, behind - 0.2), cam = path([[hit + 4, { eye: BLUFF, target: AIM, lens: LONG }], [full - 0.3, { eye: BLUFF, target: AIM, lens: LONG }], [behind + 0.3, { eye: [-8, -72, 50], target: [0, 78, 0], lens: LONG }]], 3)
            const [sky, solids] = world(cam, { light: (t) => between({ ...DAY.storm, sun: [-0.72, -0.42, 0.5], strength: 1.75, fill: 0.5, from: 420, to: 2600 }, { ...DAY.evening, sun: [-0.80, -0.44, 0.42], strength: 2.15, fill: 0.56, from: 420, to: 2600, fog: [0.80, 0.76, 0.70], rim: [0.86, 0.83, 0.78], zenith: [0.40, 0.55, 0.76] }, clears(t)), uniforms: { dustc: (t: number) => mix3([0.60, 0.525, 0.42], [0.66, 0.565, 0.435], clears(t)) }, wall: () => 0, reach: 1800, far: false, aperture: 0.004, focus: [0, 60, 0], corners: 0.6, cornersReach: 0.4, soft: 0.05,
                parts: [frontOf({ paint: COLORS.mint, lean: () => Math.PI / 2, cloth: () => 1 }), props(-100), at1339(), ...LAST.flatMap((l, k) => [frontFor(l.name, l.paint, pose3d({ at: [l.x, 0.4 * (k % 2), 0] }), { lean: () => Math.PI / 2, cloth: () => 1, mid: true }), tenantOf(l.name, pose3d({ at: [l.x + (k % 2 ? 0.9 : -0.7), 7.6 + k * 0.5, 0] }))]), ...manOf({ at: [0, -4.4, 0], windy: (t) => 1 - 0.7 * soft(t, calm - 0.5, calm + 1), stick: true, scarf: 'wind' }), ...townOf({ at: TOWN, casts: true, back: '#7a6c5c', hit: (i) => (LOTS[i]!.stands ? Infinity : gust(i, hit)) })] })
            const src = FALSE.map((i) => { const p = PLACES[i]!, side = p.face === 0 ? -1 : 1; return [CROSSING[0] + p.x, CROSSING[1] + p.y + side * 5, gust(i, hit)] as const }).sort((a, b) => a[1] - b[1])
            return [sky, solids, puffs(cam, [...LAST.map((l) => [l.x, -5, hit + l.after] as const), ...src], { left: (t) => 1 - soft(t, full - 0.1, full + 0.45) }), billow((t) => 0.76 * lin(t, full - 1.15, full - 0.1) * (1 - soft(t, full - 0.1, full + 1.0)))]
        }],
        // Past the fallen fronts: in each lot a small house, with another name.
        [behind - 0.1, () => world(path([[behind - 0.2, { eye: [-24, -5.5, 1.7], target: [-15.5, 9, 1.5], lens: 1400 }], [els - 0.3, { eye: [-6.5, -4.4, 1.7], target: [-1.6, 9, 1.6], lens: 1400 }], [els + 0.6, { eye: [-1.8, 2.2, 1.6], target: [-0.35, 9, 1.95], lens: 1500 }], [judge, { eye: [-1.2, 4.4, 1.65], target: [-0.1, 9, 2.1], lens: 1550 }]], 0.6), {
            light: DAY.evening, reach: 220, aperture: 0.01, focus: (t) => mix3([-15, 8, 1.6], [-0.2, 9, 2.1], soft(t, behind + 0.8, behind + 3.4)), ruts: 1,
            parts: [frontOf({ paint: COLORS.mint, name: VARGHESE, lean: () => Math.PI / 2, cloth: () => 1 }), props(-100), at1339(), ...LAST.flatMap((l, k) => [frontFor(l.name, l.paint, pose3d({ at: [l.x, 0.4 * (k % 2), 0] }), { lean: () => Math.PI / 2, cloth: () => 1, mid: k > 1 }), tenantOf(l.name, pose3d({ at: [l.x + (k % 2 ? 0.9 : -0.7), 7.6 + k * 0.5, 0] }))]), ...townOf({ at: TOWN, hit: (i) => (LOTS[i]!.stands ? Infinity : -1e6) }), ...litter([-6, 2], 24, 500, (_x, y) => y < 0.6 && y > -8)],
        })],
        // The nine of the judge: on each page another case, and in each the right year.
        [judge - 0.1, () => {
            const nine = FACTS.nine.rows, gap = 6.1, year = year9
            const names = nine.map((r) => { const l = r.lives_there[r.lives_there.length > 1 && r.address.startsWith('738') ? 1 : 0]!; return l.name.replace('United States', 'U.S.').replace('Services, Inc.', '').replace(', Inc.', '').replace(' Insurance', '').replace(' of Indians', '').replace('Local Union No. 435', '').replace('National Labor Relations Board', 'N.L.R.B.').trim() })
            const parts = nine.flatMap((r, k) => {
                const x = k * gap, pose = pose3d({ at: [x, 0.5 * Math.sin(k * 2.1), 0], turn: [0, 0, 0.05 * Math.sin(k * 1.7)] }), paint = [COLORS.mint, COLORS.rose, COLORS.cream, COLORS.oxblood][k % 4]!, n = r.address.replace(/ [A-Z].*? (\d+)$/, ' \u00b7 $1')
                return [houseOf(pose, names[k]!.toUpperCase().replace(' V. ', ' v. ')), part3d(mesh3d.box(0.76, 0.06, 0.36, 0.01), { color: '#b3a894', rough: 0.95 }, pose3d(pose, { at: [1.82, -0.06, 0.62] })), part3d(sign(String(r.year), 0.21, 0.62, { family: FAT, depth: 0.008 }), { color: '#2d2824', rough: 0.9 }, pose3d(pose, { at: [1.82, -0.092, 0.62] })),
                    rig3d([part3d(mesh3d.box(2.5, 0.05, 0.86, 0.008), { color: paint, rough: 0.88 }), part3d(sign(n, 0.28, 2.1, { family: FAT, depth: 0.01 }), { color: paint === COLORS.oxblood ? '#e9dcbc' : '#5e231f', rough: 0.8 }, pose3d({ at: [0, -0.026, 0.18] })), part3d(sign(String(r.year), 0.2, 1.2, { family: FAT, depth: 0.01 }), { color: paint === COLORS.oxblood ? '#e9dcbc' : '#5e231f', rough: 0.8 }, pose3d({ at: [0, -0.026, -0.2] }))], pose3d(pose, { at: [-1.1, -0.62, 0.40], turn: [-0.45, 0.02 * Math.sin(k), 0.06] }))]
            })
            const at = (u: number) => mix(0.6, 8 * gap - 1.0, u), way = (t: number) => lin(t, judge + 0.4, year + 0.9)
            return world({ eye: (t) => [at(way(t)) - 4.6, -9.4, 1.75], target: (t) => [at(way(t)) + 0.9, 0, 1.5], lens: 1560 }, { light: DAY.evening, reach: 420, aperture: 0.006, focus: (t) => [at(way(t)), -0.4, 1.2], parts: [...parts, ...litter([24, -3], 40, 800, (_x, y) => y > -1.2)], shutter: 1 / 200 })
        }],
    ])
}
