// All together, then shorter and shorter steps, and the morning.
// SHRINK and FIXED are real runs near the bottom. Each step has the slope of three random sentences: one run has a schedule, one has not.
// GUESSES are slopes of one place near the bottom, each from three other sentences.
import { assertEqual, fadeOut, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
import { FIXED, GUESSES, REPORT, SHRINK, WORDS } from '../data/runs'
import { air, blend } from '../lib/air'
import { Hiker, Walker, type Print } from '../lib/hiker'
import { night, rocks } from '../lib/cast'
import { SUN, ground, SX } from '../lib/land'
import { lanterns } from '../lib/lanterns'
import type { Air, Blade, Frame3 } from '../lib/night'
import { flakes, flame, hand, person, play, plus, ramp, v3, type Shot } from '../lib/shot'
import { line, soft, word, PALE } from '../lib/words'
import { ICE } from './ravine'
import { GOLD, beside } from './slope'
import { at, tumble, WALK_WAY } from '../lib/ways'
import { crumbs, powder } from '../lib/fall'
import { PIT } from './turn'

assertEqual(WORDS[WORDS.length - 1], 'blue', 'the model says blue at the bottom')
const strides = FIXED.slice(122, 130).map((p, k) => Math.hypot(p[0]! - FIXED[121 + k]![0]!, p[1]! - FIXED[121 + k]![1]!) * SX)
assertEqual(Math.min(...strides) > 0.4 && Math.max(...strides) > 0.85, true, 'the steps that are shown as long are long')
assertEqual(REPORT.fixedDance > 2 && REPORT.shrinkDance < 0.1, true, 'long steps dance, and the schedule comes to rest')

const SUNK = 1
const g1 = (x: number, y: number) => ground(x, y, SUNK)
const TOGETHER = air({ fog: 0.03, fogTop: 46, fogNoise: 0.85, fogGlow: 0.3, lightMap: 0.5, moonPower: 0.12, lampFog: 0.9, sink: SUNK, exposure: 1.4 }, PIT)
/** First light: the sky is grey, and the fog has no color. */
const DAWN = air({ sink: SUNK, fog: 0.012, fogTop: 30, fogSoft: 14, fogNoise: 0.7, fogScale: 0.016, fogColor: [0.085, 0.095, 0.115], fogMoon: 0.0, haze: 0.0006, hazeHeight: 160, skyLight: [0.11, 0.125, 0.16], groundLight: [0.07, 0.07, 0.08], zenith: [0.06, 0.075, 0.105], horizon: [0.2, 0.19, 0.2], stars: 0, disc: 0.0, discPower: 0, moonPower: 0.0, moonColor: [1, 0.72, 0.45], exposure: 1.05, saturation: 1.0, contrast: 0.1, bloom: 0.08, vignette: 0.25, grain: 0.012, sparkle: 0, tintLow: [0.99, 1, 1.02], tintHigh: [1.02, 1, 0.98] })
const DAY = air({ moon: SUN, moonMap: 2, moonShade: 1, fog: 0.011, fogTop: 24, fogSoft: 14, fogBump: 10, fogScale: 0.008, fogNoise: 0.75, fogColor: [0.085, 0.15, 0.28], fogMoon: 0.28, haze: 0.00045, hazeHeight: 90, skyLight: [0.1, 0.175, 0.33], groundLight: [0.05, 0.06, 0.085], zenith: [0.012, 0.075, 0.33], horizon: [0.19, 0.39, 0.75], moonPower: 2.3, moonColor: [1, 0.74, 0.43], disc: 0.02, discPower: 9, sunny: 1, exposure: 0.8, saturation: 1.18, contrast: 0.26, bloom: 0.16, phase: 0.6 }, DAWN)

/** The sun at the end: low, and along the slope, so that each grain has a shadow. */
const RAKE: Vec3 = (() => { const a = 3.3, e = 0.3; return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)] })()
/** A sea of cloud in the first sun. The mountain is still under it. */
const CLOUD = { ...DAY, fog: 0.05, fogTop: 84, fogSoft: 9, fogBump: 24, fogScale: 0.0055, fogNoise: 0.6, fogColor: [0.1, 0.16, 0.28] as Vec3, fogMoon: 0.62, haze: 0.00022, hazeHeight: 160, discPower: 7, phase: 0.55 }
const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
export const landing: SceneFunction = (s, c, whole) => {
    const B = c.beats, t0 = c.start, guess = c.cue('But each slope').start, aGuess = c.cue('is a guess').start, few = c.cue('from only a few').start, dance = c.cue('With long steps').start, around = c.cue('around the bottom').start, sched = c.cue('So a schedule').start, rest = c.cue('come to rest').start, morning = B[1]!.start, ask = c.cue('The sky is').start, blue = c.cue('Blue').start, nobody = B[3]!.start, only = c.cue('You only need').start, next = c.cue('next step').start
    // The plane of these runs goes through the valley, which is a little to the side of the hollow.
    const [SHIFT_X, SHIFT_Y] = REPORT.shift
    const P = (run: readonly (readonly number[])[], k: number) => { const r = run[Math.min(run.length - 1, k)]!; return [r[0]! * SX + SHIFT_X, r[1]! * SX + SHIFT_Y] as const }
    // ── All together ──
    const downhill = Array.from({ length: 9 }, (_, k): Print => ({ x: 1.6 - k * 0.12 + (k % 2 ? 0.12 : -0.12), y: -19.5 + k * 0.82, t: t0 - 1.2 + k * 0.68, side: (k % 2) as 0 | 1, yaw: Math.PI / 2 + 0.1 }))
    const walker = new Walker(downhill, 0.6, () => SUNK, g1)
    let crowd: Hiker[] | null = null
    const others = [[3.6, -3.2, 0.2], [-2.6, -4.6, 0.55], [7.2, -2.2, 0.8], [1.6, -9.5, 0.35], [6.4, -11, 0.1]] as const
    const friends = (t: number) => {
        crowd ??= others.map(() => new Hiker(night(), 0.36))
        const solids: Frame3['solids'] = [], glow: number[] = []
        for (const [k, [dx, dy, ph]] of others.entries()) {
            const w = new Walker(downhill.map((p, i) => ({ ...p, x: p.x + dx, y: p.y + dy, t: p.t + ph * 0.6 + 0.04 * Math.sin(i + k), side: p.side })), 0.6, () => SUNK, g1), a = w.act(t, { lamp: [0.3, 0.38, 1.1], nod: 0.15 }), h = crowd[k]!.solids(a)
            ;(solids as unknown[]).push(...h.solids)
            glow.push(...flame(h.lamp, t + k, 0.7).slice(0, 8), ...h.lamp, 0.085, 0.5, 0.26, 0.085, 1.5)
        }
        return { solids, glow }
    }
    const light = (t: number, f: Frame3): Frame3 => {
        const l = lanterns(5000, 8, t, SUNK, 130), g = l.glows, own = f.glows ?? [], all = new Float32Array(g.length + own.length)
        all.set(g); all.set(own as number[], g.length)
        return { ...f, glows: all, lamps: { list: l.lamps, half: 700 } }
    }
    // ── A guess ──
    const gp: readonly [number, number] = [REPORT.guessAt[0] + SHIFT_X, REPORT.guessAt[1] + SHIFT_Y], guesser = new Walker([{ x: gp[0] + 0.1, y: gp[1] + 1.0, t: -9, side: 0, yaw: -1.6 }, { x: gp[0] - 0.14, y: gp[1] + 0.98, t: -8, side: 1, yaw: -1.6 }, { x: gp[0] + 0.1, y: gp[1] + 1.0, t: -7, side: 0, yaw: -1.6 }], 0.6, () => SUNK, g1)
    const GUESS_EVERY = 0.36, guessNo = (t: number) => Math.floor((t - aGuess) / GUESS_EVERY)
    /** The slope that three sentences give, as a line of light at its true direction: 9 m for a slope of 1. Guesses that are old go out. */
    const guessed = (t: number): Blade[] => {
        const n = guessNo(t), out: Blade[] = []
        for (let k = Math.max(0, n - 2); k <= n; k++) {
            const g = GUESSES[((k * 5) % (GUESSES.length - 1))]!, u = ramp(t, aGuess + k * GUESS_EVERY, aGuess + k * GUESS_EVERY + 0.14), fade = k === n ? 1 : 0.3 / (n - k), len = 9
            if (u > 0) out.push({ from: [gp[0], gp[1]], to: [gp[0] - g[0]! * len * u, gp[1] - g[1]! * len * u], width: 0.035, color: [GOLD[0] * 1.2 * fade, GOLD[1] * 1.2 * fade, GOLD[2] * 1.2 * fade] })
        }
        return out.slice(-3)
    }
    // ── Long steps ── the places of the run that has no schedule, at its steps 122 to 129. They are 0.6 to 0.9 m long.
    const FROM = 18, LONG = 121, small: Print[] = Array.from({ length: 9 }, (_, i) => { const k = LONG + i, [x, y] = P(FIXED, k), [nx, ny] = P(FIXED, k + 1), [ox, oy] = P(FIXED, k - 1), h = Math.atan2(ny - oy, nx - ox), side = (i % 2) as 0 | 1, o = side === 0 ? -1 : 1; return { x: x + Math.sin(h) * 0.1 * o, y: y - Math.cos(h) * 0.1 * o, t: dance - 0.95 + i * 0.46, side, yaw: h } })
    const stepper = new Walker(small, 0.4, () => SUNK, g1)
    const trace = (run: readonly (readonly number[])[], first: number, upTo: number, color: Vec3, power: number, size: number, dots: number): number[] => {
        const out: number[] = []
        for (let k = first; k < Math.min(run.length - 1, upTo); k++) {
            const a = P(run, k), b = P(run, k + 1), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1))
            for (let i = 0; i < n; i++) { const u = i / n; if (k + u > upTo) break; const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), p = power * (1 + 2 * Math.exp(-(upTo - k - u) * 0.6)); out.push(x, y, g1(x, y) + 0.06, size, color[0] * p, color[1] * p, color[2] * p, 1) }
            out.push(a[0], a[1], g1(...a) + 0.07, size * dots, color[0] * power * 2.4, color[1] * power * 2.4, color[2] * power * 2.4, 1.4)
        }
        return out
    }
    // ── The morning ──
    const end = P(SHRINK, SHRINK.length - 1), face = 1.28, up: Print[] = [{ x: end[0] - 0.12, y: end[1], t: -9, side: 0, yaw: face }, { x: end[0] + 0.12, y: end[1] + 0.04, t: -8, side: 1, yaw: face }, { x: end[0] - 0.12, y: end[1], t: -7, side: 0, yaw: face }]
    const morner = new Walker(up, 0.6, () => SUNK, g1), zE = g1(...end)
    const CLEAR: Air = { ...DAY, discPower: 1.0, fogMoon: 0.1, zenith: [0.008, 0.07, 0.36], horizon: [0.13, 0.35, 0.8], haze: 0.0003 }
    const sky = (t: number): Air => ({ ...blend(DAWN, CLEAR, ramp(t, blue - 0.1, blue + 1.5)), moon: SUN, moonMap: 2 })
    // ── The next step ── the place of the stone of the third scene, in the first sun.
    const here = at(WALK_WAY, 27), pos = beside(here), down2 = c.words(3).filter((w) => /down/i.test(w.text)).pop()!.start, stepAt = next + 0.36
    const last: Print[] = [{ s: 25.5, t: only - 2.2, side: 0 as const }, { s: 25.46, t: only - 1.4, side: 1 as const }, { s: 25.94, t: only - 0.3, side: 0 as const }, { s: 25.9, t: only + 0.45, side: 1 as const }, { s: 26.4, t: stepAt, side: 0 as const }, { s: 26.35, t: stepAt + 0.95, side: 1 as const }].map(({ s: q, t, side }) => { const p = at(WALK_WAY, q), h = at(WALK_WAY, q + 0.2).heading, o = side === 0 ? -1 : 1; return { x: p.x + Math.sin(h) * 0.12 * o, y: p.y - Math.cos(h) * 0.12 * o, t, side, yaw: h } })
    const stepOn = new Walker(last, 0.8), boot = last[4]!, R = 0.11, st0: readonly [number, number] = [boot.x + Math.cos(boot.yaw!) * 0.36 - Math.sin(boot.yaw!) * 0.02, boot.y + Math.sin(boot.yaw!) * 0.36 + Math.cos(boot.yaw!) * 0.02]
    const way = lazy(() => tumble(st0[0], st0[1], 6, 1 / 120, 0.3, 4.2)), trickle = lazy(() => crumbs(boot.x + Math.cos(boot.yaw!) * 0.2, boot.y + Math.sin(boot.yaw!) * 0.2, stepAt, 16, 71, 0.03))
    const stones = (t: number) => { const k = Math.max(0, Math.min(way().length - 1, (t - down2 + 0.06) * 120)), q = way()[Math.floor(k)]!, shiver = t > stepAt && t < down2 ? Math.sin((t - stepAt) * 30) * 0.05 * Math.exp(-(t - stepAt) * 4) : 0, h = here.heading; return [rocks().mine([q.x, q.y, q.z + R * 0.8], [-Math.sin(h) * q.way / R + shiver, Math.cos(h) * q.way / R, 0.6], 0.135), ...trickle()(t)] }
    const groove = (t: number): number[] => { const out: number[] = [], k = Math.max(0, Math.min(way().length - 4, (t - down2) * 120)); for (let i = 0; i < k; i += 3) { const a = way()[i]!, b = way()[i + 3]!; out.push(a.x, a.y, Math.cos(Math.atan2(b.y - a.y, b.x - a.x)), Math.sin(Math.atan2(b.y - a.y, b.x - a.x)), 0.1, 0.035) } return out }
    const z27 = pos(0, 0, 0)[2], SLOPE_SUN: Air = { ...DAY, sink: 0, moonMap: 0, moonShade: 0, fog: 0.2, fogTop: z27 - 4.4, fogSoft: 1.6, fogBump: 2.2, fogScale: 0.012, fogNoise: 0.55, fogMoon: 0.5, fogColor: [0.11, 0.17, 0.29], haze: 0.0002, hazeHeight: 60, discPower: 4, moon: RAKE, moonPower: 1.5, skyLight: [0.06, 0.12, 0.26], exposure: 0.52, sparkle: 1, wind: [1.4, 0.6] }
    const shots: Shot[] = [
        { from: -1, frame: (t) => { const fr = friends(t), f = person({ act: (q) => walker.act(q, { lamp: [0.36, 0.46, 1.28], nod: 0.15 }), air: TOGETHER, power: 1.7, prints: downhill, rocks: 14, camera: (q, a) => { const u = (q - t0) / 3; return { eye: plus([a.at[0] - 2.2 + 0.8 * u, a.at[1] + 5.2 + 0.2 * u, Math.max(g1(a.at[0] - 2.2, a.at[1] + 5.2) + 0.8, a.at[2] + 0.9)], hand(q, 0.015)), target: [a.at[0] + 0.9, a.at[1] - 1.0, a.at[2] + 1.25], lens: 1250, center: [0, 40] } }, flakes: 160 })(t); return light(t, { ...f, solids: [...f.solids!, ...fr.solids!], glows: [...(f.glows as number[]), ...fr.glow] }) } },
        { from: guess - 0.1, frame: (t) => person({ act: (q) => guesser.act(q, { hips: 0.9, lamp: [0.42, 0.3 + 0.05 * Math.sin(q * 3), 1.06], nod: 0.4 }), air: { ...TOGETHER, fog: 0.02 }, power: 1.0, rocks: 10, blades: guessed, camera: (q) => { const u = ramp(q, guess, dance); return { eye: plus([gp[0] + 0.7 - 0.2 * u, gp[1] - 3.5 + 0.25 * u, g1(...gp) + 1.9], hand(q, 0.008, 2)), target: [gp[0] + 0.1, gp[1] + 0.3, g1(...gp) + 0.62], lens: 1250, center: [0, 30] } }, flakes: 110 })(t) },
        { from: dance - 0.12, frame: (t) => person({ act: (q) => stepper.act(q, { lamp: [0.34, 0.42, 1.08], nod: 0.28 }), air: { ...TOGETHER, fog: 0.02 }, power: 1.3, prints: small, rocks: 10, camera: (q) => { const m = P(FIXED, LONG + 5), u = ramp(q, dance, around + 0.4); return { eye: plus([m[0] + 3.6 - 0.8 * u, m[1] - 3.2 - 0.6 * u, zE + 2.1 + 0.9 * u], hand(q, 0.01, 2)), target: [m[0] - 0.1, m[1] + 0.2, zE + 0.5], lens: 1180, center: [0, 20] } }, flakes: 110 })(t) },
        // One picture: a blue line that never rests, and a gold one that does.
        { from: around - 0.05, frame: person({ act: (q) => morner.act(q, { lamp: [0.3, 0.3, 1.0] }), air: { ...PIT, sink: SUNK, fog: 0.008, moonPower: 0.12 }, power: (q) => 0.85 * ramp(q, rest - 0.6, rest + 0.2) + 0.02, rocks: 14, camera: (q) => { const u = ramp(q, around, morning); return { eye: plus([SHIFT_X + 7.4 - 0.8 * u, -4.4 + 0.5 * u, zE + 9.4 - 0.7 * u], hand(q, 0.015, 3)), target: [SHIFT_X - 0.25, 0.15, zE - 0.1], lens: 1300, center: [0, 10] } }, flakes: 0,
            more: (q) => [...trace(FIXED, FROM, FROM + ramp(q, around - 0.6, sched + 0.1) * 84 + ramp(q, sched, morning + 0.6) * 46, ICE, 0.2 * (1 - 0.45 * ramp(q, sched, sched + 0.5)), 0.04, 1.25), ...trace(SHRINK, FROM, FROM + Math.pow(ramp(q, sched - 0.05, rest + 0.1), 0.8) * (SHRINK.length - 1 - FROM), GOLD, 0.32, 0.05, 1.5)] }) },
        // The sky.
        { from: morning - 0.15, frame: person({ act: (t) => morner.act(t, { lamp: [0.27, 0.22, 0.98], bendBack: -0.1 * ramp(t, morning + 0.6, ask), nod: -0.42 * ramp(t, morning + 0.6, ask + 0.4), staff: true }), air: sky, power: (t) => 1.1 * (1 - ramp(t, blue - 0.4, blue + 0.8)), rocks: 0, camera: (t) => { const u = (t - morning) / 7; return { eye: plus([end[0] - 2.1 + 0.25 * u, end[1] - 4.2 + 0.4 * u, zE + 0.5], hand(t, 0.01, 4)), target: [end[0] + 1.2, end[1] + 6, zE + 4.3 + 0.3 * u], lens: 1050, center: [-130, 20] } }, flakes: 0, over: { lampSteps: 10 } }) },
        // From over it: the same place as the lanterns, in the morning. It is still under the fog.
        { from: nobody - 0.15, frame: (t) => { const u = ramp(t, nobody - 0.4, only + 0.2); return { camera: { eye: plus(v3([-52, -290, zE + 198], [-44, -262, zE + 186], u), hand(t, 0.05, 5)), target: [110, 375, zE + 74], lens: 1080 }, air: CLOUD, lamp: null, fogSteps: 44 } } },
        // The next step: the place and the view of the third scene, in the first sun. A boot comes down, the stone rolls, and under it is the fog.
        { from: only - 0.12, frame: person({ act: (t) => stepOn.act(t, { hips: 0.88, lamp: [0.27, 0.2, 0.96], nod: 0.24 - 0.3 * ramp(t, down2 + 0.4, down2 + 2.2) }), air: SLOPE_SUN, power: 0, prints: last, groove, stones, rocks: 9, camera: (t) => { const u = ramp(t, stepAt + 0.2, stepAt + 4.2); return { eye: plus(v3(pos(0.75, 4.6, 0.55), pos(0.6, 6.4, 1.5), u), hand(t, 0.006, 6)), target: v3(pos(0.35, 0, 0.75), [pos(2.5, -1, 0)[0], pos(2.5, -1, 0)[1], z27 - 0.75], u), lens: 1350, center: [-60 + 70 * u, 130 - 10 * u] } }, flakes: 60, flakeMoon: 0.6, more: (t) => powder(t, stepAt, boot.x, boot.y, 0.2, 77, 0.22) }) },
    ]
    play(s, c, shots, { last: true })
    const q1 = line('The sky is', -560, -300, 150, PALE, 'left'), a1 = soft('blue', -560, -130, 200, '#ffffff', 'left')
    c.showWords(q1, { beat: 1 })
    word(s, c, a1, blue - 0.06, nobody - 0.4, 0.18)
    c.at(nobody - 0.4 - c.start, () => s.play(fadeOut(q1, { duration: 0.4 })))
    const lastLine = line('You only need to feel', 880, -380, 112, PALE, 'right'), lastLine2 = soft('the next step down.', 880, -245, 132, '#ffe2b0', 'right')
    c.showWords(lastLine, { beat: 3 })
    c.showWords(lastLine2, { beat: 3 })
    // The line leaves as the end card comes.
    c.at(whole.end - 3.75 - c.start, () => s.play(fadeOut(lastLine, { duration: 0.6 }), fadeOut(lastLine2, { duration: 0.6 })))
    void clamp; void flakes; void rocks
}
