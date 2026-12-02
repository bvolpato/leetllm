// A stone rolls, so the ground is tilted. The tilt is all that you are ever told. Step, feel, step.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
import { air } from '../lib/air'
import { rocks } from '../lib/cast'
import { crumbs, powder } from '../lib/fall'
import { Walker, lean, toLocal, type Act, type Print } from '../lib/hiker'
import { ground } from '../lib/land'
import type { Blade } from '../lib/night'
import { hand, person, play, plus, ramp, track, v3, type Shot } from '../lib/shot'
import { at, tumble, WALK_WAY } from '../lib/ways'
import { soft, word } from '../lib/words'

export const FOGGY = air({ fog: 0.05, fogNoise: 0.85, fogScale: 0.04, fogColor: [0.005, 0.008, 0.015], fogMoon: 0.03, moonPower: 0.14, skyLight: [0.011, 0.018, 0.036], groundLight: [0.005, 0.007, 0.012], lampFog: 0.75, exposure: 1.3, stars: 0.15, discPower: 4, wind: [1.1, 0.5] })
export const GOLD: Vec3 = [2.6, 1.45, 0.5]

/** A place beside the hiker: forward, to the right, and up from the ground. */
export const beside = (p: { x: number; y: number; heading: number }) => (f: number, r: number, up: number): Vec3 => {
    const c = Math.cos(p.heading), s = Math.sin(p.heading), x = p.x + c * f + s * r, y = p.y + s * f - c * r
    return [x, y, ground(x, y) + up]
}

export const slope: SceneFunction = (s, c) => {
    const here = at(WALK_WAY, 27), pos = beside(here), go = c.cue('let go').start + 0.15, rolls = c.cue('It rolls').start - 0.1, which = c.cue('which way').start, tilt = c.beats[2]!.start, only = c.cue('the only thing').start, walk = c.beats[3]!.start
    const heard = c.words(3), said = heard.filter((w) => /step/i.test(w.text)).map((w) => w.start + 0.1), felt = heard.filter((w) => /feel/i.test(w.text)).map((w) => w.start)
    // A person who feels the way in the dark: the same boot leads, the other one closes up behind it, and then the boot feels again.
    const STRIDE = 0.46, start = 27.0
    const marks: { t: number; s: number; side: 0 | 1 }[] = [{ t: -9, s: start - 0.04, side: 0 }, { t: -8, s: start + 0.06, side: 1 }]
    said.forEach((t, k) => { const f = start + 0.06 + STRIDE * (k + 1); marks.push({ t, s: f, side: 0 }, { t: t + 0.78, s: f - 0.06, side: 1 }) })
    marks.push({ t: said[2]! + 1.7, s: start + 0.06 + STRIDE * 4, side: 0 })
    const prints: Print[] = marks.map(({ t, s: q, side }) => { const p = at(WALK_WAY, q), n = at(WALK_WAY, q + 0.4), h = Math.atan2(n.y - p.y, n.x - p.x), o = side === 0 ? -1 : 1; return { x: p.x + Math.sin(h) * 0.11 * o, y: p.y - Math.cos(h) * 0.11 * o, t, side, yaw: h } })
    const walker = new Walker(prints, 0.72)
    /** How much the boot and the lantern feel the ground, from 0 to 1. */
    const feeling = (t: number) => felt.reduce((m, f) => Math.max(m, ramp(t, f - 0.12, f + 0.3) * (1 - ramp(t, f + 0.62, f + 1.0))), 0)
    const tread = (t: number): Act => {
        const f = feeling(t), a = walker.act(t, { hips: 0.86, lamp: [0.32, 0.4 + 0.2 * f, 1.12 - 0.2 * f], nod: 0.12 + 0.18 * f, crouch: 0.03 * f }), tap = f * (0.5 + 0.5 * Math.sin(t * 8.5))
        const lead = a.body.feet[0], l = lean(a.at[0], a.at[1], a.heading, 0, 0.3)
        // The boot goes forward over the snow, and presses.
        const probe = { ...lead, at: [lead.at[0], lead.at[1] + 0.2 * f, lead.at[2] + l.forward * 0.2 * f + 0.035 * tap] as Vec3, pitch: (lead.pitch ?? 0) + 0.18 * tap }
        return { ...a, body: { ...a.body, feet: [probe, a.body.feet[1]] as typeof a.body.feet } }
    }
    const loose = [...said, ...felt.map((t) => t + 0.1)].map((t, k) => { const w = k < said.length ? prints[2 + k * 2]! : prints[Math.min(prints.length - 1, 2 + (k - said.length) * 2)]!; return crumbs(w.x + Math.cos(w.yaw!) * 0.22, w.y + Math.sin(w.yaw!) * 0.22, t, k < said.length ? 12 : 7, 40 + k * 13) })
    // The stone.
    const p0 = pos(0.8, -0.08, 0), fallen = tumble(p0[0], p0[1], 7, 1 / 120, 0.25, 3.6), R = 0.11
    const stoneAt = (t: number) => { const u = t - rolls, k = Math.max(0, Math.min(fallen.length - 1, u * 120)), i = Math.floor(k), q = fallen[i]!, n = fallen[Math.min(fallen.length - 1, i + 1)]!, w = k - i, held = clamp((go - t) / 0.2), shake = u < 0 && t > go ? Math.sin((t - go) * 26) * 0.03 * Math.exp(-(t - go) * 5) : 0; return { at: [lerp(q.x, n.x, w), lerp(q.y, n.y, w), lerp(q.z, n.z, w) + R * 0.8 + held * 0.0] as Vec3, way: lerp(q.way, n.way, w), shake } }
    const stones = (t: number) => { const q = stoneAt(t), a = here.heading; return t > rolls + 6 ? [] : [rocks().mine(q.at, [-Math.sin(a) * q.way / R + q.shake, Math.cos(a) * q.way / R, 0.6], 0.13)] }
    // It leaves a groove in the snow.
    const groove = (t: number): number[] => { const out: number[] = [], k = Math.max(0, Math.min(fallen.length - 1, (t - rolls) * 120)); for (let i = 0; i < k; i += 3) { const a = fallen[i]!, b = fallen[i + 3]!; const h = Math.atan2(b.y - a.y, b.x - a.x); out.push(a.x, a.y, Math.cos(h), Math.sin(h), 0.1, 0.035) } return out }
    const kneel = (t: number) => {
        const k = 1 - ramp(t, tilt - 0.9, tilt - 0.05), down = ramp(t, c.start - 0.9, c.start + 0.55), a = walker.act(t, { staff: false }), open = ramp(t, go, go + 0.45), q = stoneAt(c.start)
        const hand3 = plus(toLocal(a.at, a.heading, q.at), [-0.02, -0.07 - 0.1 * open, 0.1 + 0.2 * open + 0.16 * (1 - down)])
        return walker.act(t, { crouch: 0.47 * k, staff: false, staffHand: hand3, lamp: [0.5, 0.06, 1.3], nod: 0.35, look: 0.05 })
    }
    const blade = (from: number) => (t: number): Blade[] => { const u = ramp(t, from, from + 0.7); if (u <= 0) return []; const a = pos(0.42, 0, 0), b = pos(0.42 + 3.6 * u, 0, 0); return [{ from: [a[0], a[1]], to: [b[0], b[1]], width: 0.034, color: GOLD }] }
    const tr = (t: number) => ramp(t, walk, c.end)
    const shots: Shot[] = [
        { from: -1, frame: person({ act: kneel, air: FOGGY, power: 1.5, stones, prints, camera: (t) => { const u = (t - c.start) / 3; return { eye: plus(pos(1.75 - 0.15 * u, 2.5 - 0.35 * u, 0.3 + 0.1 * u), hand(t, 0.008)), target: pos(0.42, -0.05, 0.5), lens: 1300, center: [40, 60] } }, flakes: 100, blur: (t, a, cam) => ({ at: Math.hypot(cam.eye[0] - p0[0], cam.eye[1] - p0[1]), amount: 4 }) }) },
        { from: rolls - 0.15, frame: person({ act: kneel, air: FOGGY, power: 1.5, stones, prints, groove, blades: blade(which - 0.1), camera: (t) => { const u = ramp(t, rolls - 0.4, tilt), q = pos(0, 0, 0); const e = pos(4.5 - 0.3 * u, 0.75 + 0.2 * u, 0.3 + 0.16 * u), g = pos(1.2, 0.0, 0.0); return { eye: plus(e, hand(t, 0.008, 2)), target: [g[0], g[1], q[2] - 0.12 + 0.2 * u], lens: 1600, center: [40, 20] } }, flakes: 160, rocks: 0, blur: (t, a, cam) => { const q = stoneAt(t).at; return { at: Math.max(1.4, Math.min(5.2, Math.hypot(cam.eye[0] - q[0], cam.eye[1] - q[1]))), amount: 3 } } }) },
        { from: tilt - 0.12, frame: person({ act: (t) => walker.act(t, { hips: 0.86, lamp: [0.34, 0.46, 1.14], nod: 0.15 }), air: FOGGY, power: (t) => 1.5 - 1.15 * ramp(t, only - 0.1, only + 0.9) * (1 - ramp(t, walk - 0.35, walk)), prints, blades: blade(-1), camera: (t) => { const u = ramp(t, tilt - 0.5, walk), z = pos(0, 0, 0)[2]; const e = pos(1.35, 5.4 - 0.5 * u, 0), g = pos(1.35, 0, 0); return { eye: plus([e[0], e[1], z + 0.35], hand(t, 0.01, 3)), target: [g[0], g[1], z + 0.35], lens: 1420, center: [0, 60] } }, flakes: 150 }) },
        { from: walk - 0.1, frame: person({ act: tread, air: FOGGY, power: 1.5, prints, stones: (t) => loose.flatMap((q) => q(t)), more: (t) => said.flatMap((q, k) => powder(t, q, prints[2 + k * 2]!.x, prints[2 + k * 2]!.y, 0.2, 3 + k, 0.1)),
            blades: (t, a) => { const k = 0.3 + 0.9 * feeling(t) + 0.3 * said.reduce((m, q) => Math.max(m, Math.exp(-Math.abs(t - q) * 3)), 0), m = at(WALK_WAY, start + 0.3 + (a.at[0] - here.x) * Math.cos(here.heading) + (a.at[1] - here.y) * Math.sin(here.heading)), q = beside(m), x = q(0.12, 0, 0), y = q(1.2, 0, 0); return [{ from: [x[0], x[1]], to: [y[0], y[1]], width: 0.028, color: [GOLD[0] * k, GOLD[1] * k, GOLD[2] * k] }] },
            camera: (t, a) => { const u = tr(t), m = { x: a.at[0], y: a.at[1], heading: here.heading }, q = beside(m), e = q(2.5 - 0.4 * u, 2.9, 0), g = q(0.45, 0, 0); return { eye: plus([e[0], e[1], a.at[2] + 0.55], hand(t, 0.012, 5)), target: [g[0], g[1], a.at[2] + 0.72], lens: 1400, center: [0, 20] } }, flakes: 160 }) },
    ]
    play(s, c, shots)
    word(s, c, soft('the gradient', 860, -330, 140, undefined, 'right'), c.cue('gradient').start - 0.06, walk - 0.4)
    void track; void v3
}
