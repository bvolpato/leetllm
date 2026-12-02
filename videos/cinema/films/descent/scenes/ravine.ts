// The ravine, three ways: gradient descent crosses it, momentum rolls through it, and Adam steps down it.
// Each place is a real one: ZIG, ROLL and OWN come from data/make.py.
import { assertEqual, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
import { OWN, REPORT, ROLL, ZIG } from '../data/runs'
import { air, blend } from '../lib/air'
import { hiker } from '../lib/cast'
import { Leaper, Walker, toLocal, type Act, type Leap } from '../lib/hiker'
import { CAGE } from '../lib/lantern'
import { ground, SX } from '../lib/land'
import type { Blade, Frame3 } from '../lib/night'
import { roll } from '../lib/roll'
import { flakes, flame, hand, person, play, plus, ramp, v3, type Shot } from '../lib/shot'
import { number, small, soft, word, COLD, PALE, WARM } from '../lib/words'
import { GOLD } from './slope'
import { THIN } from './stride'

assertEqual(REPORT.gdWalked > 600 && REPORT.gdDirect === 99, true, 'more than six hundred metres for about one hundred')
assertEqual(REPORT.momentumSteps / REPORT.gdSteps < 0.34, true, 'a third of the steps')
assertEqual(REPORT.adamStep[0] < REPORT.gdStep[0] && REPORT.adamStep[1] > REPORT.gdStep[1], true, 'Adam steps shorter where it is steep, and longer where it is gentle')

export const ICE: Vec3 = [0.3, 0.85, 2.6]
const DEEP = air({ fog: 0.026, fogNoise: 0.85, fogScale: 0.035, fogColor: [0.005, 0.008, 0.016], fogMoon: 0.035, moonPower: 0.2, skyLight: [0.012, 0.02, 0.04], groundLight: [0.005, 0.007, 0.012], lampFog: 1.0, exposure: 1.35, stars: 0.6, disc: 0.03, discPower: 2, wind: [0.3, 1.4] })
const HIGH = air({ fog: 0.0035, fogTop: 60, fogSoft: 20, moonPower: 0.16, fogMoon: 0.1, lampFog: 0 }, THIN)

const at = (run: readonly (readonly number[])[], k: number) => { const r = run[Math.max(0, Math.min(run.length - 1, k))]!; return [r[0]! * SX, r[1]! * SX] as const }
const on = (p: readonly [number, number], up = 0): Vec3 => [p[0], p[1], ground(...p) + up]
/** Leaps along a run, with the time of each landing. */
function bounds(run: readonly (readonly number[])[], from: number, lands: readonly number[], high: number, air2: number, heading: number, twist = 0): Leap[] {
    return lands.map((land, k) => { const a = at(run, from + k), b = at(run, from + k + 1), right = b[0] > a[0]; return { from: a, to: b, lift: land - air2, land, high, side: (right ? 1 : 0) as 0 | 1, heading: heading + (right ? -twist : twist) } })
}
/** A way in light on the land: places along a run up to a step. */
function trace(run: readonly (readonly number[])[], upTo: number, color: Vec3, power: number, size: number, t: number, every = 0.28): number[] {
    const out: number[] = []
    for (let k = 0; k < Math.min(run.length - 1, upTo); k++) {
        const a = at(run, k), b = at(run, k + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / every))
        for (let i = 0; i < n; i++) {
            const u = i / n
            if (k + u > upTo) break
            const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), p = power * (1 + 2.5 * Math.exp(-(upTo - k - u) * 0.5))
            out.push(x, y, ground(x, y) + 0.12, size, color[0] * p, color[1] * p, color[2] * p, 1.1)
        }
    }
    void t
    return out
}

export const ravine: SceneFunction = (s, c) => {
    const B = c.beats, DOWN = Math.PI / 2 - 0.1
    const t0 = c.start, gorge = B[1]!.start, walls = c.cue('Steep walls').start, flat = c.cue('a floor that').start, feel = c.cue('only feel').start
    const crosses = c.words(2).filter((w) => /cross/i.test(w.text)).map((w) => w.start + 0.18), walk = B[3]!.start, letGo = B[4]!.start, goes = c.cue('go of').start + 0.35, heavy = B[5]!.start, left = c.cue('Left, right').start, smallPush = c.cue('The small push').start, third = B[6]!.start, idea = B[7]!.start, adamB = B[8]!.start

    // ── Into it ──
    const enter = new Leaper(bounds(ZIG, 0, [t0 + 0.55, t0 + 1.1, t0 + 1.62, t0 + 2.12, t0 + 2.6], 0.5, 0.34, 2.45, 0.1))
    // ── Across it: three crossings on the words, then faster and faster ──
    const T = REPORT.trap, lands = [...crosses]
    for (let k = 0; k < 7; k++) lands.push(lands[lands.length - 1]! + Math.max(0.36, 0.78 - k * 0.11))
    const cross = new Leaper(bounds(ZIG, T, lands, 0.75, 0.46, DOWN, 0.5)), stander = new Leaper(bounds(ZIG, T - 1, [t0 - 9], 0.75, 0.46, DOWN, 0.1))
    const here = at(ZIG, T), mid: readonly [number, number] = [(at(ZIG, T)[0] + at(ZIG, T + 1)[0]) / 2, here[1]]
    const stay = (t: number) => stander.act(t)
    // The slope at the boots, as its two parts: across and along.
    const parts = (t: number, show: number, lenA: number, lenB: number): Blade[] => {
        const u = ramp(t, show, show + 0.6)
        return u <= 0 ? [] : [
            { from: [here[0] - 0.3, here[1] + 0.12], to: [here[0] - 0.3 - lenA * u, here[1] + 0.12], width: 0.045, color: [ICE[0] * 1.1, ICE[1] * 1.1, ICE[2] * 1.1] },
            { from: [here[0] + 0.02, here[1] + 0.3], to: [here[0] + 0.02, here[1] + 0.3 + lenB * u], width: 0.045, color: GOLD },
        ]
    }
    // ── From over it ──
    const above = (x: number, y: number, h: number) => ({ eye: [x, y, h] as Vec3, target: [x + 0.02, y, h - 10] as Vec3, roll: 0, lens: 1300, center: [0, 0] as [number, number] })
    void above
    const top = (t: number, u: number): Frame3['camera'] => ({ eye: [-1.5 + hand(t, 0.2)[0], -67, 108 - 4 * u], target: [-1.5 + hand(t, 0.2)[0], -66.9, 0], lens: 1300, roll: Math.PI / 2, center: [0, -20] })
    const zigged = (t: number) => Math.pow(ramp(t, crosses[2]! + 0.3, walk + 3.0), 0.9) * (ZIG.length - 1)
    const flatFrame = (more: (t: number) => number[]) => (t: number): Frame3 => ({ camera: top(t, ramp(t, walk - 1, walk + 4)), air: HIGH, lamp: null, glows: more(t), fogSteps: 18 })
    // ── It rolls ──
    const ball = roll(ROLL, goes + 0.1, 0.209), lanternAt = (t: number) => ball.at(t), start = at(ROLL, 0)
    const kneeler = new Walker([{ x: start[0] + 0.5, y: start[1] - 0.12, t: -9, side: 0, yaw: 2.6 }, { x: start[0] + 0.42, y: start[1] + 0.18, t: -8, side: 1, yaw: 2.6 }, { x: start[0] + 0.5, y: start[1] - 0.12, t: -7, side: 0, yaw: 2.6 }])
    const kneel = (t: number): Act => {
        const open = ramp(t, goes, goes + 0.35), a0 = kneeler.act(t, { staff: false }), p = ball.at(goes), hold = toLocal(a0.at, a0.heading, p)
        const a = kneeler.act(t, { crouch: 0.5, staff: false, lamp: [hold[0] - 0.02, hold[1] - 0.05 - 0.14 * open, hold[2] + 0.17 + 0.5 * (1 - 1) + 0.16 * open + 0.5], staffHand: [-0.3, 0.35, 0.72], nod: 0.3 })
        // The hand goes down to the lantern, wherever the hips are.
        return { ...a, empty: true, body: { ...a.body, hands: [a.body.hands[0], { ...a.body.hands[1], at: [hold[0] - 0.03, hold[1] - 0.1 - 0.16 * open, hold[2] + 0.2 + 0.2 * open] }] } }
    }
    const ballSolids = (t: number) => hiker().lantern.solids(ball.pose(t), 1, false)
    /** The trail of light of the lantern. */
    const trail = (t: number, seconds = 1.4, power = 1) => { const out: number[] = []; for (let q = t - 0.02; q > t - seconds && q > goes; q -= 0.0035) { const p = ball.at(q), k = power * Math.exp(-(t - q) * 2.6) * 0.11; out.push(p[0], p[1], p[2], 0.045, 1.9 * k, 1.05 * k, 0.36 * k, 1.4) } return out }
    // Snow that it throws to its sides.
    const spray = (t: number) => { const out: number[] = []; for (let k = 0; k < 170; k++) { const age = ((t * 1.9 + k * 0.618) % 1) * 0.5, q = t - age; if (q < goes + 0.4) continue; const p = ball.at(q), v = ball.speed(q), l = Math.hypot(v[0], v[1]) || 1, h = (n: number) => { const w = Math.sin(k * 12.9 + Math.floor(t * 1.9 + k * 0.618) * 7.7 + n * 78.2) * 43758.5; return w - Math.floor(w) }, side = h(1) < 0.5 ? -1 : 1, out1 = side * (0.3 + 1.3 * h(2)) * Math.min(1, l / 9), k2 = (1 - age / 0.5) * 0.4; out.push(p[0] - v[1] / l * out1 * age + v[0] * 0.25 * age, p[1] + v[0] / l * out1 * age + v[1] * 0.25 * age, p[2] - 0.1 + (0.5 + 1.8 * h(3)) * age - 4.9 * age * age, 0.006, 0.8 * k2, 0.5 * k2, 0.26 * k2, 0.9) } return out }
    const pushes = (t: number): Blade[] => {
        const k = Math.max(0, Math.min(ROLL.length - 2, Math.floor(ball.step(t)))), u = ball.step(t) - k, g0 = ROLL[k]!, g1 = ROLL[k + 1]!, p = ball.at(t), show = ramp(t, left - 0.4, left), push = -lerp(g0[3]!, g1[3]!, clamp(u)) * 2.4, along = (ball.speed(t)[1]) * 0.209 * 0.8
        return [
            { from: [p[0] + Math.sign(push) * 0.16, p[1]], to: [p[0] + Math.sign(push) * 0.16 + push * show, p[1]], width: 0.04, color: [ICE[0] * 1.3, ICE[1] * 1.3, ICE[2] * 1.3] },
            { from: [p[0], p[1] + 0.18], to: [p[0], p[1] + 0.18 + along * show], width: 0.045, color: [GOLD[0] * 1.2, GOLD[1] * 1.2, GOLD[2] * 1.2] },
        ]
    }
    const rollFrame = (camera: (t: number, p: Vec3) => Frame3['camera'], o: { blades?: boolean; air?: typeof DEEP; power?: number } = {}) => (t: number): Frame3 => {
        const p = lanternAt(t), cam = camera(t, p)
        return { camera: cam, air: o.air ?? DEEP, lamp: { at: p, power: (o.power ?? 2.6) * (1 + 0.03 * Math.sin(t * 17)) }, focus: { at: p, reach: 1.5 }, solids: ballSolids(t), blades: o.blades ? pushes(t) : [], glows: [...flame(p, t), ...clearOf(cam.eye, [...trail(t), ...spray(t)]), ...flakes(t, cam, p, 120)] }
    }
    /** Points of light very near the eye would be large balls, so they go out. */
    const clearOf = (eye: Vec3, list: number[]): number[] => { for (let k = 0; k < list.length; k += 8) { const d = Math.hypot(list[k]! - eye[0], list[k + 1]! - eye[1], list[k + 2]! - eye[2]), q = clamp((d - 0.9) / 1.0); for (let i = 4; i < 7; i++) list[k + i]! *= q; list[k + 3]! *= 0.5 + 0.5 * q } return list }
    const smoothY = (t: number) => { let y = 0, x = 0; for (let k = -4; k <= 4; k++) { const p = ball.at(t - 0.12 + k * 0.08); y += p[1]; x += p[0] } return [x / 9, y / 9] as const }
    // ── Each direction its own step ──
    const n0 = adamB + 5.3, runner = new Leaper(Array.from({ length: 21 }, (_, k) => { const a = at(OWN, k), b = at(OWN, k + 1), land = n0 + (k + 1) * 0.4; return { from: a, to: b, lift: land - 0.31, land, high: 0.5, side: (k % 2) as 0 | 1, heading: Math.atan2(b[1] - a[1], (b[0] - a[0]) * 0.35) } }))
    const shortA = c.cue('step short').start, longB = c.cue('step long').start
    const own = (t: number): Blade[] => {
        const u = ramp(t, idea + 0.1, idea + 0.8), a = ramp(t, shortA - 0.1, shortA + 0.5), b = ramp(t, longB - 0.1, longB + 0.6), p = runner.act(t).at, show = u * (1 - 0.0)
        const A = lerp(REPORT.gdStep[0], REPORT.adamStep[0], a) * show, Bn = lerp(REPORT.gdStep[1], REPORT.adamStep[1], b) * show, x = t < n0 ? here[0] : p[0], y = t < n0 ? here[1] : p[1]
        return [
            { from: [x - 0.3, y + 0.12], to: [x - 0.3 - A, y + 0.12], width: 0.05, color: [ICE[0] * 1.2, ICE[1] * 1.2, ICE[2] * 1.2] },
            { from: [x + 0.02, y + 0.32], to: [x + 0.02, y + 0.32 + Bn], width: 0.05, color: [GOLD[0] * 1.15, GOLD[1] * 1.15, GOLD[2] * 1.15] },
        ]
    }
    const side = (dx: number, dy: number, up: number): Vec3 => [here[0] + dx, here[1] + dy, ground(here[0], here[1]) + up]
    const shots: Shot[] = [
        { from: -1, frame: person({ act: (t) => enter.act(t), air: DEEP, power: 2.4, camera: (t, a) => { const u = (t - t0) / 3; return { eye: plus([-4.6, -101.5 + 1.4 * u, ground(-4.6, -101) + 1.5], hand(t, 0.02)), target: [a.at[0] * 0.6 - 1.2, a.at[1], a.at[2] + 1.1], lens: 1150 } }, flakes: 140 }) },
        // The walls.
        { from: gorge - 0.12, frame: person({ act: stay, air: DEEP, power: 2.3, rocks: 26, blades: (t) => parts(t, 1e9, 0, 0), camera: (t) => { const u = ramp(t, gorge, flat + 0.6); return { eye: plus(side(0.35, -6.4 + 1.2 * u, 1.0 + 2.3 * u), hand(t, 0.012)), target: side(-1.6, 12, 2.2 - 0.4 * u), lens: 1000, center: [60, 40] } }, flakes: 150 }) },
        { from: flat - 0.12, frame: person({ act: stay, air: DEEP, power: 1.25, blades: (t) => parts(t, feel - 0.75, REPORT.gdStep[0], REPORT.gdStep[1]), camera: (t) => { const u = ramp(t, flat, B[2]!.start); return { eye: plus(side(-0.9 - 0.3 * u, 5.0 - 0.5 * u, 2.3), hand(t, 0.01, 3)), target: side(-1.1, 0.2, 0.42), lens: 1250, center: [0, 20] } }, flakes: 120 }) },
        // Cross it.
        { from: B[2]!.start - 0.15, frame: person({ act: (t) => cross.act(t), air: DEEP, power: 2.4, camera: (t, a) => { const u = ramp(t, B[2]!.start, crosses[2]! + 1), e: [number, number, number] = [mid[0] + 0.2, here[1] + 7.6 + 1.7 * u, 0]; e[2] = ground(e[0], e[1]) + 0.95; return { eye: plus(e, hand(t, 0.012, 5)), target: [mid[0] * 0.8 + a.at[0] * 0.2, here[1] + 1.5 * u, ground(...here) + 0.95], lens: 1500, center: [0, 40] } }, flakes: 160 }) },
        { from: walk - 0.6, frame: flatFrame((t) => [...trace(ZIG, zigged(t), GOLD, 0.42, 0.16, t), ...(() => { const u = ramp(t, c.cue('one hundred').start - 0.1, c.cue('one hundred').start + 0.8), out: number[] = [], a = at(ZIG, 0), b = at(ZIG, ZIG.length - 1); for (let k = 0; k < 130 * u; k++) { const q = k / 130, x = lerp(a[0], b[0], q) + 8, y = lerp(a[1], b[1], q); out.push(x, y, ground(x, y) + 1, 0.2, 0.5, 0.95, 2.1, 1.4) } return out })()]) },
        // Let go.
        { from: letGo - 0.2, frame: person({ act: kneel, air: DEEP, power: 1.2, free: lanternAt, stones: ballSolids, camera: (t) => { const u = ramp(t, letGo, goes + 0.6), q = ball.at(goes), e: [number, number, number] = [q[0] - 1.2, q[1] + 1.35, 0]; e[2] = ground(e[0], e[1]) + 0.34; return { eye: plus(e, hand(t, 0.006)), target: [q[0] + 0.1 - 0.1 * u, q[1] - 0.06, q[2] + 0.2 - 0.08 * u], lens: 1350, center: [40, 60] } }, flakes: 90 }) },
        { from: goes + 0.75, frame: person({ act: (t) => ({ ...kneel(t), body: kneel(t).body }), air: DEEP, power: 3.2, free: lanternAt, stones: ballSolids, camera: (t) => { const q = ball.at(goes), u = ramp(t, goes + 0.6, heavy), e: [number, number, number] = [q[0] + 1.9, q[1] - 3.1, 0]; e[2] = ground(e[0], e[1]) + 1.5 + 0.2 * u; return { eye: plus(e, hand(t, 0.012, 2)), target: [q[0] - 3.6, q[1] + 2.2 + u, q[2] - 0.6 - 1.2 * u], lens: 1150, center: [60, 0] } }, flakes: 100, more: (t) => [...trail(t, 1.2, 1.2), ...spray(t)] }) },
        { from: heavy - 0.1, frame: rollFrame((t, p) => { const [x, y] = smoothY(t), z = ground(x, y); return { eye: plus([lerp(x, p[0], 0.6), y - 1.15, z + 0.52], hand(t, 0.012)), target: [p[0], p[1] + 1.0, p[2] + 0.02], lens: 1180, center: [0, 90] } }, { power: 1.7 }) },
        { from: left - 0.15, frame: rollFrame((t, p) => { const [x, y] = smoothY(t + 0.1); return { eye: plus([-0.8 + x * 0.45, y - 1.9, ground(x, y) + 3.3], hand(t, 0.02, 2)), target: [p[0] * 0.8 - 0.1, p[1] + 0.95, p[2]], lens: 1200, center: [0, 20] } }, { blades: true, power: 0.85 }) },
        { from: smallPush - 0.1, frame: rollFrame((t, p) => { const [x, y] = smoothY(t + 0.12), e: [number, number, number] = [x * 0.6 + 0.95, y + 3.7, 0]; e[2] = ground(e[0], e[1]) + 0.36; return { eye: plus(e, hand(t, 0.012, 4)), target: [p[0] * 0.8, p[1], p[2] + 0.12], lens: 1250, center: [0, 60] } }, { blades: true, power: 1.1 }) },
        { from: third - 0.15, frame: flatFrame((t) => [...trace(ZIG, 1e9, ICE, 0.13, 0.13, t), ...trace(ROLL, ramp(t, third - 0.1, third + 2.2) * REPORT.momentumSteps, GOLD, 0.75, 0.2, t)]) },
        { from: idea - 0.2, frame: person({ act: (t) => runner.act(Math.min(t, n0 - 0.5), { lamp: [0.36, 0.44, 1.3], nod: 0.2 }), air: DEEP, power: 1.25, blades: own, camera: (t) => { const u = ramp(t, idea - 0.2, adamB); return { eye: plus(side(-2.2 + 1.2 * u, 5.0 - 0.5 * u, 1.5 + 0.5 * u), hand(t, 0.01, 8)), target: side(-0.9, 0.5, 0.65), lens: 1250, center: [0, 20] } }, flakes: 120 }) },
        { from: adamB - 0.15, frame: person({ act: (t) => runner.act(Math.min(t, n0 - 0.5), { lamp: [0.36, 0.44, 1.3], nod: 0.3 }), air: DEEP, power: 0.8, blades: own, camera: (t) => { const u = ramp(t, adamB - 0.2, n0); return { eye: plus(side(-2.0 + 0.9 * u, 4.5 + 0.3 * u, 3.3 - 0.2 * u), hand(t, 0.01, 8)), target: side(-1.0 + 0.3 * u, 0.85 + 0.2 * u, 0.4), lens: 1200, center: [0, 10] } }, flakes: 90,
            // What the step was before: a row of points.
            more: (t) => { const out: number[] = [], a = ramp(t, shortA + 0.2, shortA + 0.8), b = ramp(t, longB + 0.1, longB + 0.6); for (let k = 1; k < 24; k++) { const x = here[0] - 0.3 - k / 24 * REPORT.gdStep[0], y = here[1] + 0.12; out.push(x, y, ground(x, y) + 0.03, 0.018, ICE[0] * 0.5 * a, ICE[1] * 0.5 * a, ICE[2] * 0.5 * a, 1.2) } const x = here[0] + 0.02; for (const dx of [-0.16, -0.08, 0, 0.08, 0.16]) { const y = here[1] + 0.32 + REPORT.gdStep[1]; out.push(x + dx, y, ground(x + dx, y) + 0.04, 0.02, 1.6 * b, 0.9 * b, 0.3 * b, 1.3) } return out } }) },
        { from: n0 - 0.35, frame: person({ act: (t) => runner.act(t), air: DEEP, power: 2.8, blades: own, camera: (t, a) => { const u = ramp(t, n0, c.end), e: [number, number, number] = [a.at[0] * 0.3 + 2.6 - 1.6 * u, a.at[1] + 6.2 + 2.5 * u, 0]; e[2] = ground(e[0], e[1]) + 0.75 + 1.3 * u; return { eye: plus(e, hand(t, 0.02, 9)), target: [a.at[0] * 0.5 - 0.4, a.at[1] + 0.4, a.at[2] + 1.05], lens: 1300, center: [0, 30] } }, flakes: 170 }) },
    ]
    play(s, c, shots)
    word(s, c, number('648 m', -900, -400, 130, PALE, 'left'), c.cue('six hundred').start - 0.05, letGo - 0.5)
    word(s, c, small('walked', -330, -392, 54, WARM, 'left'), c.cue('six hundred').start + 0.1, letGo - 0.5)
    word(s, c, number('99 m', 690, 280, 130, PALE, 'right'), c.cue('one hundred').start - 0.05, letGo - 0.5)
    word(s, c, small('closer', 720, 288, 54, COLD, 'left'), c.cue('one hundred').start + 0.1, letGo - 0.5)
    word(s, c, soft('momentum', -880, -330, 160, undefined, 'left'), c.cue('is momentum').start + 0.1, third - 0.3)
    word(s, c, number('174 steps', -900, -380, 120, COLD, 'left'), third + 0.1, idea - 0.4)
    word(s, c, number('54', -900, 270, 170, WARM, 'left'), c.cue('third').start, idea - 0.4)
    word(s, c, soft('Adam', -880, -330, 190, undefined, 'left'), c.cue('Adam').start - 0.06, c.end - 0.5)
    void blend; void CAGE
}
