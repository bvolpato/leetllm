// The length of a step. Too long: you bounce. Too short: the night goes by.
// The leaps are the first three real steps of gradient descent with a rate of 12.5, and the small steps are real steps with 0.01.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { assertEqual } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
import { CREEP, LEAP, REPORT } from '../data/runs'
import { air, blend } from '../lib/air'
import { crumbs, fillPath, powder } from '../lib/fall'
import { Leaper, Walker, hang, type Leap } from '../lib/hiker'
import { ground, SX } from '../lib/land'
import type { Blade } from '../lib/night'
import { hand, person, play, plus, ramp, v3, type Shot } from '../lib/shot'
import { steps, wayOf } from '../lib/ways'
import { soft, word } from '../lib/words'
import { FOGGY, GOLD } from './slope'

assertEqual(REPORT.leap[0] < REPORT.leap[1] && REPORT.leap[1] < REPORT.leap[2] && REPORT.leap[2] < REPORT.leap[3], true, 'each leap lands higher than the last')
assertEqual(REPORT.leapMetres[0] < REPORT.leapMetres[1] && REPORT.leapMetres[1] < REPORT.leapMetres[2], true, 'each leap is longer than the last')

/** The fog has thinned: the moon shows both walls. */
export const THIN = air({ fog: 0.009, fogNoise: 0.8, fogScale: 0.02, fogColor: [0.005, 0.008, 0.016], fogMoon: 0.05, moonPower: 0.27, skyLight: [0.011, 0.02, 0.044], groundLight: [0.005, 0.007, 0.013], lampFog: 2.2, exposure: 1.4, stars: 0.8, disc: 0.03, discPower: 2 })

const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
export const stride: SceneFunction = (s, c) => {
    const P = LEAP.slice(0, 5).map((r) => [r[0]! * SX, r[1]! * SX] as const), head = (a: readonly [number, number], b: readonly [number, number]) => Math.atan2(b[1] - a[1], b[0] - a[0])
    const enormous = c.cue('enormous').start, fly = c.cue('fly').start, land = c.cue('land higher').start, steep = c.beats[2]!.start, longer = c.cue('longer').start

    const w2 = c.words(2), up1 = w2.filter((w) => /higher/i.test(w.text)), h1 = up1[0]!.start, h2 = up1[1]!.start, tiny = c.beats[3]!.start, rate = c.beats[4]!.start
    const leaps: Leap[] = [
        { from: P[0]!, to: P[1]!, lift: fly - 0.15, land: land + 0.1, high: 4.2, side: 1, heading: head(P[0]!, P[1]!) },
        { from: P[1]!, to: P[2]!, lift: longer - 0.15, land: h1 + 0.05, high: 6.5, side: 0, heading: head(P[1]!, P[2]!) },
        { from: P[2]!, to: P[3]!, lift: h1 + 0.42, land: h2 + 0.1, high: 11, side: 1, heading: head(P[2]!, P[3]!) },
    ]
    const leaper = new Leaper(leaps, true), act = (t: number) => leaper.act(t)
    // The light that the flame leaves in the air: where it is at each moment of a leap.
    const flight = lazy(() => leaps.map((l) => fillPath(Array.from({ length: Math.ceil((l.land - l.lift) * 90) + 1 }, (_, k) => { const t = Math.min(l.land, l.lift + k / 90); return [t, hang(act(t), (dt) => act(t + dt)).lamp] as const }), 0.07)))
    const arc = (t: number, power = 1) => {
        const out: number[] = []
        for (const way of flight()) for (const { t: at, p } of way) {
            if (at > t - 0.02) break
            const age = t - at, k = power * (0.075 + 0.8 * Math.exp(-age * 2.6)) * Math.min(1, age * 40)
            out.push(...p, 0.038, 1.9 * k, 1.07 * k, 0.4 * k, 1.3)
        }
        return out
    }
    // Snow that a landing throws up.
    const burst = (t: number) => leaps.flatMap((l, j) => powder(t, l.land, l.to[0], l.to[1], 0.9 + 0.35 * j, 5 + j, 1.8))
    const clumps = lazy(() => leaps.map((l, j) => crumbs(l.to[0], l.to[1], l.land, 16, 90 + j * 17, 0.05)))
    const mid = (k: number): Vec3 => { const a = P[k]!, b = P[k + 1]!; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (ground(...a) + ground(...b)) / 2] }
    const start: Vec3 = [...P[0]!, ground(...P[0]!)] as unknown as Vec3, hd = leaps[0]!.heading, f: Vec3 = [Math.cos(hd), Math.sin(hd), 0], r: Vec3 = [Math.sin(hd), -Math.cos(hd), 0], off = (a: number, b: number, z: number): Vec3 => [start[0] + f[0] * a + r[0] * b, start[1] + f[1] * a + r[1] * b, start[2] + z]
    const shaken = (t: number, size: number): Vec3 => leaps.reduce((v, l) => { const u = t - l.land; return u < 0 || u > 0.8 ? v : plus(v, [Math.sin(u * 47), Math.cos(u * 41), Math.sin(u * 53)], size * Math.exp(-u * 6)) }, [0, 0, 0] as Vec3)

    // Small steps: each is a real one, so small that forty of them are one boot.
    const small = wayOf(CREEP), many = Array.from({ length: 34 }, (_, k) => tiny - 2 + k * 0.28), walker = new Walker(steps(small, many, 0.05, 0.085, 0, 0.12), 0.3)
    const creepAt = small[0]!, cz = ground(creepAt.x, creepAt.y), ch = Math.atan2(small[12]!.y - small[0]!.y, small[12]!.x - small[0]!.x)
    const near0 = (a: number, b: number, z: number): Vec3 => [creepAt.x + Math.cos(ch) * a + Math.sin(ch) * b, creepAt.y + Math.sin(ch) * a - Math.cos(ch) * b, cz + z]
    const moving = (t: number) => {
        // The moon goes over the sky while the hiker does not move.
        const u = clamp((t - tiny - 0.9) / 4.2), a = lerp(1.52, 0.2, u), el = 0.1 + 0.36 * Math.sin(Math.PI * clamp(u * 0.96 + 0.02)), dir: Vec3 = [Math.cos(a) * Math.cos(el), Math.sin(a) * Math.cos(el), Math.sin(el)], run = ramp(t, tiny + 0.7, tiny + 1.4)
        return air({ moon: dir, moonShade: 0, starTurn: 0.2 + u * 1.7, starTrail: 0.34 * run, stars: 1.3 + 0.5 * run, clouds: 0.22, moonPower: 0.22, fog: 0.03, fogTop: 40, fogSoft: 9, fogNoise: 0.6, fogScale: 0.009, fogBump: 9, fogMoon: 0.06, wind: [26, 9], disc: 0.03, discPower: 2.2, lampFog: 0.9, haze: 0.0004, hazeHeight: 80 }, THIN)
    }
    const long = c.cue('Too long').start, climb = c.cue('you bounce').start, short = c.cue('Too short').start
    const measure = (t: number): Blade[] => {
        const g0 = LEAP[0]!, full = Math.hypot(P[1]![0] - P[0]![0], P[1]![1] - P[0]![1]), u = ramp(t, long - 0.4, climb + 0.1), w = ramp(t, short - 0.3, short + 0.25), e = ramp(t, rate + 0.1, rate + 0.8)
        void g0
        const len = lerp(lerp(2.2, full * 1.04, u), 0.3, w) * e
        return len < 0.03 ? [] : [{ from: [start[0] + f[0] * 0.34, start[1] + f[1] * 0.34], to: [start[0] + f[0] * (0.34 + len), start[1] + f[1] * (0.34 + len)], width: lerp(lerp(0.05, 0.09, u), 0.035, w), color: [GOLD[0] * 1.5, GOLD[1] * 1.5, GOLD[2] * 1.5] }]
    }
    // The step that is asked for: first as long as a boot, then over the valley.
    const asked = (t: number): Blade[] => {
        const full = Math.hypot(P[1]![0] - P[0]![0], P[1]![1] - P[0]![1]), len = lerp(0.75, full * 1.03, ramp(t, enormous - 0.15, enormous + 0.55)) * ramp(t, c.start + 0.2, c.start + 0.8)
        return len < 0.03 ? [] : [{ from: [start[0] + f[0] * 0.34, start[1] + f[1] * 0.34], to: [start[0] + f[0] * (0.34 + len), start[1] + f[1] * (0.34 + len)], width: 0.06, color: [GOLD[0] * 1.1, GOLD[1] * 1.1, GOLD[2] * 1.1] }]
    }
    // Beside a leap, on the side that looks down the valley.
    const side = (k: number, o: number): readonly [number, number] => { const h = leaps[k]!.heading, x = -Math.sin(h), y = Math.cos(h), up = y > 0 ? 1 : -1; return [x * up * o, y * up * o] }
    const LEAP_AIR = air({ lampFog: 0.35, fogNoise: 0.7 }, THIN), LEAP2 = air({ lampFog: 0.05 }, LEAP_AIR)
    const shots: Shot[] = [
        { from: -1, frame: person({ act, air: blend(FOGGY, THIN, 0.75), power: 1.8, blades: asked, camera: (t) => { const u = ramp(t, c.start - 0.3, fly), k = ramp(t, enormous - 0.4, enormous + 0.8); return { eye: plus(off(-2.2 - 1.6 * k, 2.1 - 0.6 * k, 1.5 - 0.3 * k), hand(t, 0.012)), target: v3(off(1.4, -0.1, 0.5), off(5, -0.4, 1.9), k), lens: 1300, center: [-60, 50] } }, flakes: 150 }) },
        // A leap fills a third of the frame: the eye goes along beside it.
        { from: fly - 0.5, frame: person({ act, air: LEAP_AIR, power: 2.2, rocks: 16, stones: (t) => clumps()[0]!(t), camera: (t, a) => { const m = mid(0), u = ramp(t, fly - 0.6, land + 0.6), q = side(0, t < fly ? 1 : 1); return { eye: plus(plus([lerp(m[0], a.at[0], 0.72) + q[0] * 6.4, lerp(m[1], a.at[1], 0.72) + q[1] * 6.4, lerp(m[2], a.at[2], 0.8) + 0.5 + 0.5 * u], hand(t, 0.02)), shaken(t, 0.07)), target: [lerp(m[0], a.at[0], 0.95), lerp(m[1], a.at[1], 0.95), a.at[2] + 1.0], lens: 1500, center: [0, 20] } }, flakes: 110, more: (t) => [...arc(t), ...burst(t)] }) },
        { from: steep - 0.1, frame: person({ act, air: LEAP2, power: 4.2, rocks: 16, stones: (t) => [...clumps()[0]!(t), ...clumps()[1]!(t)], camera: (t, a) => { const m = mid(1), far = 6.0 + 1.0 * Math.sin(Math.PI * clamp((t - longer) / (h1 - longer))), q = side(1, 1); return { eye: plus(plus([lerp(m[0], a.at[0], 0.8) + q[0] * far, lerp(m[1], a.at[1], 0.8) + q[1] * far, Math.max(a.at[2] + 0.7, ground(lerp(m[0], a.at[0], 0.8) + q[0] * far, lerp(m[1], a.at[1], 0.8) + q[1] * far) + 0.9)], hand(t, 0.03)), shaken(t, 0.1)), target: [lerp(m[0], a.at[0], 0.96), lerp(m[1], a.at[1], 0.96), a.at[2] + 1.05], lens: 1500, center: [0, 20] } }, flakes: 80, more: (t) => [...arc(t, 0.6), ...burst(t)] }) },
        // The longest one starts beside the hiker, and ends so far away that the three arcs are one picture.
        { from: h1 + 0.28, frame: person({ act, air: LEAP_AIR, power: (t) => lerp(2.6, 8, ramp(t, h2 + 0.3, h2 + 1.1)), rocks: 10, stones: (t) => clumps()[2]!(t), camera: (t, a) => {
            const m = mid(2), u = ramp(t, h2 + 0.22, h2 + 1.15), q = side(2, 1), near = [a.at[0] + q[0] * 7.0, a.at[1] + q[1] * 7.0, a.at[2] + 0.5] as Vec3, wide: Vec3 = [m[0] - 1, m[1] + 48, m[2] + 7], e = v3(near, wide, u)
            return { eye: plus(plus([e[0], e[1], Math.max(e[2], ground(e[0], e[1]) + 1.2)], hand(t, 0.03 + 0.03 * u)), shaken(t, 0.45)), target: v3([a.at[0], a.at[1], a.at[2] + 1.0], [lerp(m[0], a.at[0], 0.22), m[1] - 3, m[2] + 5], u), lens: lerp(1500, 1330, u), center: [0, 20 * (1 - u)] }
        }, flakes: 0, more: (t, a, lamp) => [...arc(t, 0.7 + 0.6 * ramp(t, h2 + 0.3, h2 + 1.1)), ...burst(t), ...lamp, 0.3, 1.6 * ramp(t, h2 + 0.4, h2 + 1.1), 0.8 * ramp(t, h2 + 0.4, h2 + 1.1), 0.27 * ramp(t, h2 + 0.4, h2 + 1.1), 3] }) },
        { from: tiny - 0.1, frame: person({ act: (t) => walker.act(t, { lamp: [0.3, 0.38, 1.08], nod: 0.3 }), air: moving, power: 1.4, prints: walker.prints, camera: (t) => { const u = ramp(t, tiny - 0.2, rate); return { eye: plus([creepAt.x - 3.5 + 0.2 * u, creepAt.y - 3.2 + 0.2 * u, cz + 0.5], hand(t, 0.004)), target: [creepAt.x + 5.4, creepAt.y + 7.2, cz + 4.7], lens: 1080, center: [60, 20] } }, flakes: 40 }) },
        { from: rate - 0.1, frame: person({ act: (t) => leaper.act(Math.min(t, 0), { nod: 0.3 * ramp(t, short - 0.3, short + 0.4) }), air: THIN, power: (t) => 1.5 - 1.0 * ramp(t, short + 0.2, c.end), camera: (t) => { const u = ramp(t, rate - 0.4, short), k = ramp(t, short - 0.4, c.end + 0.6); return { eye: plus(v3(off(-2.9, 2.5, 1.9), off(-1.9, 2.3, 1.6), k), hand(t, 0.012, 7)), target: v3(off(5.5, -0.8, 1.6 - 0.1 * u), off(1.4, -0.3, 0.6), k), lens: 1180, center: [0, 40 - 30 * k] } }, blades: measure, flakes: 120 }) },
    ]
    play(s, c, shots)
    word(s, c, soft('learning rate', -880, -330, 150, undefined, 'left'), c.cue('learning rate').start - 0.06, short - 0.4)
    void blend
}
