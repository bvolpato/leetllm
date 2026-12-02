// A hollow. Every way is up. Then a lantern for each number of the model, and the floor of the hollow gives way.
// The training of all 4,321 numbers from the hollow is real: it sets how far each lantern is on its way, and how far the land sinks.
import { assertEqual, fadeOut, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
import { CURVE, REPORT } from '../data/runs'
import { air, blend } from '../lib/air'
import { night, rocks } from '../lib/cast'
import { powder } from '../lib/fall'
import { Walker, toLocal, type Act } from '../lib/hiker'
import { LOW_MOON, ground } from '../lib/land'
import { lanterns, stepsOf, wave } from '../lib/lanterns'
import type { Air, Blade, Frame3 } from '../lib/night'
import { hand, person, play, plus, ramp, track, v3, type Shot } from '../lib/shot'
import { line, number, soft, word, PALE, WARM } from '../lib/words'
import { GOLD } from './slope'
import { ICE } from './ravine'

assertEqual(REPORT.numbers, 4321, 'the numbers of the model')
assertEqual(REPORT.hollow > 1.8 && REPORT.valley < 0.72, true, 'the hollow is closed on the plane, and all directions go down from it')

/** How far the land has sunk after a step of the training, from 0 to 1. */
export const sinkOf = (step: number): number => { const k = clamp(step, 0, 120), i = Math.floor(k), c = lerp(CURVE[i]!, CURVE[Math.min(120, i + 1)]!, k - i); return clamp((CURVE[0]! - c) / (CURVE[0]! - CURVE[120]!)) }
export const PIT = air({ fog: 0.042, fogTop: 50, fogSoft: 10, fogNoise: 0.8, fogScale: 0.035, fogColor: [0.0035, 0.006, 0.0115], fogMoon: 0.02, fogBump: 10, moonPower: 0.1, skyLight: [0.0085, 0.0145, 0.029], groundLight: [0.004, 0.006, 0.01], lampFog: 0.85, exposure: 1.35, stars: 0.9, disc: 0.03, discPower: 1.6, haze: 0.0004, hazeHeight: 80 })
export const SEA_OF_LIGHT = air({ fog: 0.036, fogTop: 58, fogSoft: 11, fogNoise: 0.6, fogScale: 0.0055, fogBump: 20, fogMoon: 0.05, fogGlow: 1.6, fogColor: [0.0025, 0.0045, 0.009], moonPower: 0.26, skyLight: [0.009, 0.0145, 0.03], lightMap: 1.0, exposure: 1.4, bloom: 0.16, stars: 1.2, haze: 0.00012, hazeHeight: 110, discPower: 1.9, disc: 0.04, phase: 0.55, zenith: [0.0014, 0.003, 0.009], horizon: [0.011, 0.018, 0.037], moon: LOW_MOON, moonMap: 1, moonShade: 0.8 }, PIT)

/** From the last word before it to the first picture over the fog: four beats of the score, so a bar. sfx.py has the same number. */
export const HIT = 2.5
/** The speed of a push, in metres for each second, and when the stone is back. sfx.py has the same two times. */
const SHOVE = 1.8, BACK = [1.733, 1.683] as const
/** The moon over the hollow. */
const LAKE = air({ fog: 0, fogMoon: 0, fogColor: [0.004, 0.007, 0.014], moonPower: 0.34, skyLight: [0.011, 0.018, 0.036], haze: 0.0003, hazeHeight: 60, lampFog: 0.06, exposure: 1.45, wind: [0.5, 1.2] }, PIT)
const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
export const turn: SceneFunction = (s, c) => {
    const B = c.beats, worst = c.start, bottom = c.cue('the bottom of').start, put = c.start - 2, push = c.cue('Push the stone').start, every = c.cue('Every way').start, ask = B[1]!.start, warm = c.cue('Warm').start, stuck = B[3]!.start, but = B[4]!.start, two = c.words(4).find((w) => /directions/i.test(w.text))!.start - 0.25, thousands = c.cue('four thousand').start, light = B[5]!.start, each = B[6]!.start, pit = c.cue('And a pit').start, never = c.cue('almost never').start, more = B[7]!.start, gpt = c.cue('one hundred and seventy').start
    const H = 0.5, at0 = { x: 0.2, y: -1.15 }
    const walker = new Walker([{ x: at0.x + 0.14, y: at0.y - 0.02, t: -9, side: 0, yaw: Math.PI / 2 }, { x: at0.x - 0.0, y: at0.y + 0.04, t: -8, side: 1, yaw: Math.PI / 2 }, { x: at0.x + 0.14, y: at0.y - 0.02, t: -7, side: 0, yaw: Math.PI / 2 }].map((p) => ({ ...p, x: p.side === 0 ? at0.x - 0.12 : at0.x + 0.12 })) as never)
    void H
    const nest: Vec3 = [0, 0, 0], bare = (x: number, y: number) => night().ex.bare(x, y), stoneR = 0.1
    // The step of the training. The floor of the hollow holds, and then it gives way in a second and a half.
    const stepOf = (t: number) => (t < pit - 0.12 ? Math.max(0, t - each) * 1.05 : t < more - 0.12 ? 0.12 * ramp(t, never - 0.5, never - 0.1) + 45 * ramp(t, never - 0.1, never + 1.5) : 46 + (t - more) * 2)
    const sink = (t: number) => (t < pit - 0.12 ? 0 : sinkOf(stepOf(t)))
    // The stone stays. When the land sinks, the lowest place is somewhere else, and the stone goes there.
    const path: Vec3[] = []
    {
        let x = nest[0], y = nest[1], vx = 0, vy = 0
        for (let k = 0; k < 120 * 14; k++) { const q = sink(pit - 0.1 + k / 120), e = 0.16, gx = (ground(x + e, y, q) - ground(x - e, y, q)) / (2 * e), gy = (ground(x, y + e, q) - ground(x, y - e, q)) / (2 * e); if (q > 0.02) { vx += (-gx * 5 - vx * 1.1) / 120; vy += (-gy * 5 - vy * 1.1) / 120 } x += vx / 120; y += vy / 120; path.push([x, y, Math.hypot(x - nest[0], y - nest[1])]) }
    }
    // Pushes: a ball that rolls on the loss, with 5/7 of the pull of the earth and a drag of 0.5 for each second. Nothing else moves it.
    const DRAG = 0.5, PULL = 9.8 * 5 / 7, HZ = 240
    const rollOn = (vx: number, vy: number, seconds: number) => {
        let x = nest[0], y = nest[1], way = 0
        const out: [number, number, number][] = []
        for (let k = 0; k < seconds * HZ; k++) {
            const e = 0.1, gx = (bare(x + e, y) - bare(x - e, y)) / (2 * e), gy = (bare(x, y + e) - bare(x, y - e)) / (2 * e), q = 1 + gx * gx + gy * gy
            vx += (-PULL * gx / q - DRAG * vx) / HZ; vy += (-PULL * gy / q - DRAG * vy) / HZ
            x += vx / HZ; y += vy / HZ; way += Math.hypot(vx, vy) / HZ
            if (k % 4 === 0) out.push([x, y, way])
        }
        return out
    }
    const pushes = lazy(() => {
        const right = rollOn(SHOVE, 0, 2.4), left = rollOn(-SHOVE, 0, 2.4), back = (run: typeof right) => run.findIndex(([x], k) => k > 20 && Math.abs(x) < 0.04 && Math.abs(run[k - 1]![0]) >= 0.04) / 60
        assertEqual(Math.abs(back(right) - BACK[0]) < 0.05 && Math.abs(back(left) - BACK[1]) < 0.05, true, `a push against a wall is back when sfx.py says so: ${back(right)} and ${back(left)}`)
        return { right, left }
    })
    const t1 = push - 0.24, t2 = t1 + BACK[0], t3 = t2 + BACK[1]
    const shove = (t: number): { x: number; y: number; way: number; k: number } => {
        if (t < t1 || t >= t3) return { x: nest[0], y: nest[1], way: 0, k: 0 }
        const k = t < t2 ? 0 : 1, run = k === 0 ? pushes().right : pushes().left, q = run[Math.max(0, Math.min(run.length - 1, Math.floor((t - (k === 0 ? t1 : t2)) * 60)))]!
        return { x: q[0], y: q[1], way: q[2], k }
    }
    const stone = (t: number) => {
        if (t < pit - 0.2) { const q = shove(t), [dx, dy] = [[1, 0], [-1, 0]][q.k]!; return [rocks().mine([q.x, q.y, ground(q.x, q.y) + stoneR * 0.75], [-dy! * q.way / stoneR, dx! * q.way / stoneR, 0.5], 0.125)] }
        const q = path[Math.max(0, Math.min(path.length - 1, Math.round((t - pit + 0.1) * 120)))]!
        return [rocks().mine([q[0], q[1], ground(q[0], q[1], sink(t)) + stoneR * 0.75], [q[2] / stoneR * 0.6, q[2] / stoneR * 0.8, 0.5], 0.125)]
    }
    // Where the floor was: dust of snow hangs there for a moment, and then it comes down.
    const dust = (t: number): number[] => {
        const u = t - never - 0.06
        if (u < 0 || u > 4.5) return []
        const out: number[] = []
        for (let k = 0; k < 900; k++) {
            const h = (n: number) => { const v = Math.sin(k * 12.99 + n * 78.2) * 43758.5; return v - Math.floor(v) }, an = h(1) * 6.283, r = 2.3 * Math.sqrt(h(2)), x = nest[0] + Math.cos(an) * r + Math.sin(u * 1.3 + k) * 0.05, y = nest[1] + Math.sin(an) * r + Math.cos(u * 1.1 + k) * 0.05
            const old = ground(x, y) + 0.05 + 0.28 * h(3) * h(3), v = 0.25 + 0.9 * h(4), z = old - v * Math.max(0, u - 0.5) * (1 - Math.exp(-u)), low = ground(x, y, sink(t)) + 0.03
            if (z < low) continue
            const p = 0.2 * Math.min(1, u * 6) * (1 - u / 4.5)
            out.push(x, y, z, 0.004 + 0.004 * h(5), 0.95 * p, 0.82 * p, 0.7 * p, 0.95)
        }
        return out
    }
    /** The hiker pushes with the staff, and takes it away again. */
    const pusher = (t: number): Act => {
        const a = walker.act(t, { lamp: [0.42, 0.22, 1.1], nod: 0.34 }), hits = [[t1, 1, 0], [t2, -1, 0]] as const
        const near = hits.reduce((p, q) => (Math.abs(t - q[0]) < Math.abs(t - p[0]) ? q : p)), [at, dx, dy] = near, u = t - at, hit = u < 0 ? ramp(u, -0.28, 0) : 1 - ramp(u, 0.06, 0.34)
        const away = 0.42 - 0.3 * hit, tip: Vec3 = [nest[0] - dx * away, nest[1] - dy * away - (dx ? 0.1 * (1 - hit) : 0), 0], staff: Vec3 = [tip[0], tip[1], ground(tip[0], tip[1]) + 0.04 + 0.14 * (1 - hit)], hand = toLocal(a.at, a.heading, staff)
        return { ...a, staff, body: { ...a.body, hands: [{ at: [-0.26 + (hand[0] + 0.3) * 0.22, 0.34 + (hand[1] - 0.6) * 0.3, 1.02], elbow: [-0.3, -0.55, -1] }, a.body.hands[1]] as typeof a.body.hands } }
    }
    const squat = (t: number): Act => {
        const down = ramp(t, put - 1.1, put - 0.1), up = ramp(t, stuck - 0.3, stuck + 1.4), k = down * (1 - up), a = walker.act(t, { staff: false }), q = toLocal(a.at, a.heading, [nest[0], nest[1], ground(nest[0], nest[1]) + 0.2])
        const open = 1, rest = [-0.3, 0.14, 0.94] as Vec3
        return walker.act(t, { staff: false, crouch: 0.46 * k, nod: 0.32 * k + 0.1, lamp: [0.46 - 0.12 * (1 - k), 0.1 + 0.28 * (1 - k), 1.3 - 0.18 * (1 - k)], staffHand: v3(rest, plus(q, [-0.02, -0.06 - 0.12 * open, 0.06 + 0.18 * open]), down * (1 - up)) })
    }
    const still = (t: number): Act => {
        const q = sink(t), a = squat(t), fall = ramp(t, never, never + 0.5) * (1 - ramp(t, never + 1.25, never + 1.6)), bump = t > never + 1.4 ? Math.exp(-(t - never - 1.4) * 3.2) * Math.min(1, (t - never - 1.4) * 12) : 0
        if (t < pit - 0.2) return a
        const w = walker.act(t, { staff: false, lamp: [0.36 + 0.16 * fall, 0.4 - 0.1 * fall, 1.12 + 0.34 * fall], crouch: 0.1 * fall + 0.26 * bump, nod: 0.1 + 0.2 * bump, staffHand: v3([-0.3, 0.14, 0.94], [-0.62, 0.05, 1.5], fall) })
        return { ...w, at: [w.at[0], w.at[1], ground(w.at[0], w.at[1], q) + 0.0] }
    }
    const dim = (t: number) => lerp(1, 0.36, ramp(t, warm + 0.4, stuck + 1.6) * (1 - ramp(t, but - 0.1, but + 0.8)))
    const z0 = ground(0, 0)
    const orbit = (t: number, r: number, h: number, a: number): Vec3 => [Math.cos(a) * r, Math.sin(a) * r - 0.6, Math.max(z0 + h, ground(Math.cos(a) * r, Math.sin(a) * r - 0.6) + 0.5)]

    // ── The lanterns ──
    const lit = c.cue('lantern for').start - 0.05, drop = B[5]!.end, hit = drop + HIT
    const withLanterns = (t: number, f: Frame3, power = 1, half = 800, pool = 3.6, clear = 0): Frame3 => {
        const l = lanterns(t < lit ? 0 : 15 * ramp(t, lit, lit + 0.4) + wave(t - drop), stepOf(t), t, f.air.sink, clear, pool), g = l.glows
        if (power !== 1) for (let k = 0; k < g.length; k += 8) { g[k + 4]! *= power; g[k + 5]! *= power; g[k + 6]! *= power }
        const own = f.glows ?? [], all = new Float32Array(g.length + own.length)
        all.set(g); all.set(own as number[], g.length)
        return { ...f, glows: all, lamps: { list: l.lamps, half } }
    }
    // Up through the fog. At the hit, the eye comes out of it.
    const rise = track([[light - 0.2, [2.1, -4.9, z0 + 1.15]], [drop, [2.6, -6.4, z0 + 1.8]], [drop + 0.9, [3.2, -9.5, z0 + 4.6]], [drop + 1.6, [5, -27, z0 + 22]], [hit - 0.3, [4, -66, z0 + 52]], [hit, [0, -92, z0 + 74]], [hit + 0.8, [-17, -168, z0 + 130]], [hit + 1.8, [-38, -245, z0 + 176]], [each + 0.6, [-52, -290, z0 + 190]]])
    const riseTo = track([[light - 0.2, [0.4, 0, z0 + 1.1]], [drop, [0.6, 1, z0 + 1.2]], [drop + 0.9, [1.4, 8, z0 + 2.4]], [drop + 1.6, [5, 40, z0 + 10]], [hit - 0.3, [20, 110, z0 + 30]], [hit, [40, 180, z0 + 44]], [hit + 0.8, [100, 280, z0 + 46]], [hit + 1.8, [130, 330, z0 + 46]], [each + 0.6, [150, 375, z0 + 52]]])
    const airOf = (t: number): Air => blend(PIT, { ...SEA_OF_LIGHT, fogBump: 14 }, ramp(t, drop + 0.2, hit - 0.1))
    const high = track([[more - 0.3, [40, -240, z0 + 130]], [gpt + 1.4, [10, -330, z0 + 175]], [c.end + 0.5, [0, -360, z0 + 190]]]), highTo = track([[more - 0.3, [0, 380, z0 - 60]], [gpt + 1.4, [0, 460, z0 + 150]], [c.end + 0.5, [0, 500, z0 + 225]]])
    const cross = (t: number): Blade[] => {
        const u = ramp(t, two - 0.15, two + 0.35), v = ramp(t, two + 0.25, two + 0.75), b: Blade[] = [], C: Vec3 = [GOLD[0], GOLD[1], GOLD[2]]
        if (u > 0) b.push({ from: [0.2, -0.95], to: [0.2 + 3.4 * u, -0.95], width: 0.05, color: C }, { from: [0.2, -0.95], to: [0.2 - 3.4 * u, -0.95], width: 0.05, color: C })
        if (v > 0) b.push({ from: [0.2, -0.9], to: [0.2, -0.9 + 3.6 * v], width: 0.05, color: C }, { from: [0.2, -1.0], to: [0.2, -1.0 - 3.6 * v], width: 0.05, color: C })
        return b
    }
    const over = (u: number): Vec3 => v3([74, -124, z0 + 138], [66, -106, z0 + 124], u), overTo = (u: number): Vec3 => v3([-2, -4, z0], [-2, -8, z0], u)
    const shots: Shot[] = [
        // The hollow from over it, at its real scale: one line of equal height, which is closed on all sides.
        { from: -1, frame: person({ act: (t) => walker.act(t, { lamp: [0.34, 0.4, 1.1], nod: 0.2 }), air: LAKE, power: 6, rocks: 6, stones: stone, camera: (t) => { const u = ramp(t, worst - 1, push + 0.6); return { eye: plus(over(u), hand(t, 0.08)), target: overTo(u), lens: 1650, center: [0, 10] } }, flakes: 0, more: (t, a, lamp) => [...lamp, 0.45, 3.2, 1.6, 0.5, 4], contours: (t) => ({ low: z0 + 4.2, high: z0 + 4.2, step: z0 + 4.2, width: 0.16, power: 1.1 * ramp(t, bottom - 0.2, bottom + 0.7), top: GOLD, bottom: GOLD, reach: 260 }) }) },
        // Two pushes against the walls, in real time.
        { from: push - 0.5, frame: person({ act: pusher, air: PIT, power: 1.25, stones: stone, rocks: 0, camera: (t) => { const u = ramp(t, push, every); return { eye: plus([0.35 - 0.2 * u, 3.4 - 0.15 * u, z0 + 1.7], hand(t, 0.008, 2)), target: [0.05, -0.35, z0 + 0.55], lens: 1180, center: [0, 30] } }, flakes: 100 }) },
        // Every way is up: lines of equal height close around the hiker, one after the other. The cut is on the word.
        { from: every - 0.04, frame: person({ act: (t) => walker.act(t, { lamp: [0.34, 0.4, 1.1], nod: 0.25 }), air: LAKE, power: 6, stones: stone, rocks: 6, camera: (t) => { const u = ramp(t, every - 0.2, ask + 0.6); return { eye: plus(over(0.85 + 0.15 * u), hand(t, 0.06)), target: overTo(0.85 + 0.15 * u), lens: 1650, center: [0, 10] } }, flakes: 0, more: (t, a, lamp) => [...lamp, 0.45, 3.2, 1.6, 0.5, 4],
            contours: (t) => ({ low: z0 + 0.35, high: z0 + 0.35 + 9.3 * ramp(t, every - 0.04, every + 1.1), step: 1.55, width: 0.12, power: 0.7, top: ICE, bottom: GOLD, reach: 260 }) }) },
        { from: ask - 0.15, frame: person({ act: squat, air: PIT, power: (t) => 2.1 * dim(t), stones: stone, camera: (t) => { const u = ramp(t, ask, stuck); return { eye: plus([2.6 - 0.2 * u, 2.5, z0 + 0.75], hand(t, 0.008, 3)), target: [-0.2, -0.6, z0 + 1.05], lens: 1500, center: [270, 60] } }, flakes: 120 }) },
        { from: stuck - 0.1, frame: person({ act: still, air: PIT, power: (t) => 2.1 * dim(t), stones: stone, blades: cross, camera: (t) => { const u = ramp(t, stuck, but + 0.4), v = ramp(t, but, light); return { eye: plus([0.3, -5.6 - 1.6 * u + 0.4 * v, z0 + 2.2 + 6.2 * u - 1.2 * v], hand(t, 0.01, 4)), target: [0.1, -0.2 + 0.3 * u, z0 + 0.9 - 0.5 * u], lens: 1250, center: [0, 20] } }, flakes: 130 }) },
        { from: light - 0.15, frame: (t) => withLanterns(t, person({ act: still, air: airOf, power: 2.1, stones: stone, rocks: 24, camera: (q) => ({ eye: plus(rise(q), hand(q, 0.01, 5)), target: riseTo(q), lens: 1180 - 100 * ramp(q, drop + 1, hit + 1) }), flakes: 120 })(t), ramp(t, lit - 1, hit) * 0.4 + 0.7) },
        // Each on its own slope.
        { from: each - 0.1, frame: (t) => { const u = ramp(t, each - 0.6, pit + 0.4), f: Frame3 = { camera: { eye: plus(v3([-27, -96, z0 + 72], [-16, -84, z0 + 55], u), hand(t, 0.1, 6)), target: v3([34, -34, z0 + 12], [33, -26, z0 + 12], u), lens: 1350 }, air: { ...SEA_OF_LIGHT, fog: 0.01, fogTop: 14, fogBump: 4, fogSoft: 6, fogGlow: 0.5, moonPower: 0.2, lightMap: 0.85 }, lamp: null }, g = withLanterns(t, f, 1.1, 300, 1.7), st = stepsOf(30, -30, 150, stepOf(t), t), all = new Float32Array(g.glows!.length + st.length); all.set(g.glows!); all.set(st, g.glows!.length); return { ...g, glows: all } } },
        // The eye comes near, and stops. Then the floor goes.
        { from: pit - 0.1, frame: (t) => withLanterns(t, person({ act: still, air: (q) => ({ ...PIT, fog: 0.03, fogGlow: 0.2, sink: sink(q), lightMap: 0.25 }), power: 1.4, stones: stone, camera: (q, a) => { const low = still(q - 0.1).at[2], shake = q > never - 0.4 && q < never + 2 ? 0.02 * (1 - ramp(q, never + 1.2, never + 2)) * ramp(q, never - 0.4, never) : 0; return { eye: plus(v3([4.1, 5.5, z0 + 2.9], [2.7, 3.5, z0 + 1.9], ramp(q, pit - 1.2, never + 0.2)), [Math.sin(q * 61) * shake, Math.cos(q * 53) * shake, Math.sin(q * 71) * shake]), target: [-0.2, -0.75, lerp(z0 + 0.75, low + 1.1, ramp(q, never - 0.2, never + 0.3))], lens: 1150, center: [40, 10] } }, flakes: 150, more: (q) => [...dust(q), ...powder(q, never + 1.45, -1.2, -0.8, 0.8, 37, 0.9)] })(t), 1.2, 800, 3.6, 34) },
        { from: more - 0.1, frame: (t) => withLanterns(t, { camera: { eye: high(t), target: highTo(t), lens: 1080 }, air: { ...SEA_OF_LIGHT, lightMap: 0.5, fogGlow: 1.0, stars: 1.2 + 0.6 * ramp(t, more, gpt), starsMore: ramp(t, more + 0.6, gpt + 1.6), sink: 1 }, lamp: null }) },
    ]
    play(s, c, shots)
    const q1 = line('The sky is', -860, -260, 150, PALE, 'left'), a1 = soft('warm', -860, -90, 200, WARM, 'left')
    c.showWords(q1, { beat: 1 })
    word(s, c, a1, warm - 0.06, stuck - 0.2, 0.18)
    c.at(stuck - 0.2 - c.start, () => s.play(fadeOut(q1, { duration: 0.4 })))
    word(s, c, number('4,321', 0, -350, 210, PALE), thousands + 0.1, drop - 0.35)
    word(s, c, number('175 billion', -260, -330, 170, PALE), gpt - 0.05, c.end - 0.5)
    void rocks
}
