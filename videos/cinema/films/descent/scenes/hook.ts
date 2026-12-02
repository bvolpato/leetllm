// A crag over a drop. A stone slips. Nothing comes back.
import { mesh3d, pose3d, type Vec3 } from 'vizmatic/stage'
import type { SceneFunction } from 'vizmatic/stage'
import { clamp, lerp } from '../../../kit'
import { air } from '../lib/air'
import { hiker, night, rocks } from '../lib/cast'
import { ground } from '../lib/land'
import { surface } from '../lib/figure'
import { Walker, type Print } from '../lib/hiker'
import { flakes, hand, person, play, plus, ramp, track, v3, type Shot } from '../lib/shot'
import type { Solid } from '../lib/night'

/** Where the hiker stands: on a slab that looks out over the ravine. East is down. */
export const CRAG = { x: -54, y: -108 }
const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
export const cragTop = lazy(() => ground(CRAG.x - 1.2, CRAG.y) + 0.35)
const noise = (x: number, y: number, z: number) => Math.sin(x * 3.1 + Math.sin(y * 2.3) * 1.3) * Math.sin(y * 2.7 + Math.sin(z * 3.9)) * Math.sin(z * 2.9 + x * 1.7)
/** A slab of rock that breaks off at the west. Its top is flat enough to stand on. */
const slab = lazy(() => {
    const f = (x: number, y: number, z: number) => {
        // Layers of rock, each with an edge of its own.
        const layer = Math.floor((z + 0.12 * y) / 0.42), soft = 0.16 * Math.sin(layer * 2.7) + 0.1 * Math.sin(layer * 5.1 + y * 1.3), edge = -1.75 + 0.35 * Math.sin(y * 1.7) + 0.2 * Math.sin(y * 4.3 + 1) + 0.08 * Math.sin(y * 9.7) + (z < -0.1 ? soft : 0), under = -0.55 - 0.62 * (x - edge) - 0.15 * Math.sin(y * 2.1)
        let d = Math.max(z + 0.04 * Math.sin(x * 2.1 + y) + 0.03 * Math.sin(y * 5.1 - x * 2), (edge - x) * 0.9, under - z, Math.abs(y) - 2.6 - 0.3 * Math.sin(x * 2), x - 3.4)
        d = Math.max(d, -0.82 * x + 0.1 * y - 0.56 * z - 2.05, -0.5 * x - 0.72 * y - 0.48 * z - 2.2, -0.55 * x + 0.75 * y - 0.36 * z - 2.45)
        return (d + 0.05 * noise(x * 1.3, y * 1.2, z * 1.2) + 0.022 * noise(x * 3.7, y * 3.9, z * 3.5)) * 0.7
    }
    const m = surface(f, [-3, -3.4, -4.4], [3.8, 3.4, 0.5], 0.06)
    return { id: night().mesh(m.mesh, m.shade), mat: night().material({ color: [0.15, 0.137, 0.125], rough: 0.85, shine: 0.07, wrap: 0.04, snow: 0.9, relief: 0.9 }) }
})
export const crag = (): Solid => ({ mesh: slab().id, pose: pose3d({ at: [CRAG.x, CRAG.y, cragTop()], turn: [0, 0, Math.PI] }), material: slab().mat })
void mesh3d

const AIR = air({ fog: 0.075, fogNoise: 0.85, fogScale: 0.045, fogColor: [0.006, 0.0095, 0.017], fogMoon: 0.035, moonPower: 0.26, skyLight: [0.015, 0.023, 0.043], groundLight: [0.014, 0.011, 0.01], wind: [1.3, 0.5], disc: 0.035, discPower: 7, exposure: 1.3, lampFog: 0.5, stars: 0.25 })
export const CRAG_AIR = AIR

export const hook: SceneFunction = (s, c) => {
    const t0 = 0, near1 = c.cue('found').start - 0.18, fall = c.cue('mountain').start - 0.38, night1 = c.beats[1]!.start
    const top = cragTop(), east: Vec3 = [1, 0.12, 0], heading = Math.atan2(east[1], east[0])
    // The hiker came one step too far. The foot goes back.
    const spot = (f: number, r: number) => ({ x: CRAG.x + Math.cos(heading) * f + Math.sin(heading) * r, y: CRAG.y + Math.sin(heading) * f - Math.cos(heading) * r })
    const prints: Print[] = [{ ...spot(-0.4, 0.14), t: -10, side: 1, yaw: heading }, { ...spot(0.25, -0.12), t: -9, side: 0, yaw: heading }, { ...spot(1.26, 0.06), t: fall - 0.42, side: 1, yaw: heading }, { ...spot(0.42, -0.14), t: fall + 0.62, side: 0, yaw: heading }, { ...spot(0.45, 0.14), t: fall + 1.1, side: 1, yaw: heading }]
    const test: Print[] = [{ ...spot(0.42, -0.14), t: -9, side: 0, yaw: heading }, { ...spot(0.45, 0.14), t: -8, side: 1, yaw: heading }, { ...spot(0.5, -0.13), t: -7, side: 0, yaw: heading }]
    const floor = () => top, walker = new Walker(prints, 0.5, () => 0, floor), tester = new Walker(test, 0.5, () => 0, floor)
    const onSlab = (w: Walker, out = 0) => (t: number) => w.act(t, { lamp: [0.34 + 0.2 * out, 0.5 - 0.1 * out, 1.2 + 0.1 * out + 0.12 * ramp(t, fall, fall + 0.4)], look: -0.12 * ramp(t, fall, fall + 0.3), nod: 0.2 * ramp(t, fall, fall + 0.35), crouch: 0.07 * ramp(t, fall - 0.05, fall + 0.18) * (1 - 0.6 * ramp(t, fall + 0.8, fall + 2)) })
    // The stone: it leaves the edge under the boot, turns over, and is gone.
    const edge: Vec3 = [CRAG.x + 1.66, CRAG.y + 0.1, top - 0.02]
    const stoneAt = (t: number): { at: Vec3; turn: Vec3 } => { const u = t - fall, q = Math.max(0, u), slide = Math.min(1, Math.max(0, u + 0.42) / 0.42); return { at: [edge[0] + 0.16 * slide + 1.15 * q, edge[1] + 0.3 * q, edge[2] + 0.06 - 4.9 * q * q], turn: [q * 5 + slide * 0.5, q * 7.5 + slide * 0.2, 0.4 + q * 3] } }
    const stones = (t: number): Solid[] => { if (t > fall + 1.6) return []; const a = stoneAt(t), out = [rocks().mine(a.at, a.turn, 0.17)]; for (let k = 0; k < 16; k++) { const d = 0.02 + (k % 8) * 0.03, u = Math.max(0, t - fall - d + 0.1); if (u > 0) out.push(rocks().mine([edge[0] + 0.1 + (0.6 + (k % 7) * 0.17) * u, edge[1] - 0.2 + (k * 0.37 % 0.5) + 0.2 * u, edge[2] - 0.03 - 4.9 * u * u], [u * 9 + k, u * 6, k], 0.014 + 0.013 * (k % 4))) } return out }

    const nobody = c.cue('nobody').start
    const eyeA = track([[t0, [CRAG.x + 3.2, CRAG.y - 2.95, top + 0.1]], [fall, [CRAG.x + 3.05, CRAG.y - 2.65, top + 0.16]], [nobody + 0.5, [CRAG.x + 2.9, CRAG.y - 2.5, top + 0.2]]])
    // Breath in the cold.
    const breath = (t: number, at: Vec3): number[] => { const out: number[] = []; for (let k = 0; k < 2; k++) { const u = ((t + 0.4) / 2.6 + k) % 2; if (u > 0.75) continue; for (let i = 0; i < 9; i++) { const v = u * (0.55 + i * 0.07), p = 0.012 * Math.sin(Math.PI * Math.min(1, u / 0.75)) * (1 - i * 0.07); out.push(at[0] + 0.3 + v * 0.62, at[1] - 0.1 - v * 0.3 + Math.sin(i * 2.1 + t) * 0.03 * v, at[2] - 0.06 + v * 0.1 + Math.cos(i * 1.7 + t) * 0.04 * v, 0.03 + v * 0.1, p * 1.0, p * 0.62, p * 0.3, 2) } } return out }
    const shots: Shot[] = [
        // A face in the dark.
        { from: t0, frame: person({
            // The lantern comes up from the ground, and its light finds the face.
            act: (t) => { const u = ramp(t, t0 - 0.25, near1 - 0.15), q = u * u * (3 - 2 * u); return tester.act(t, { lamp: [0.36 - 0.02 * q, 0.34 + 0.2 * q, 0.86 + 0.6 * q], nod: 0.34 - 0.3 * q, look: -0.06 - 0.3 * q, staffHand: [-0.34, 0.3, 1.1] }) }, air: { ...AIR, lampFog: 0.6, moonPower: 0.5, saturation: 0.98 }, power: 0.72,
            camera: (t) => { const u = (t - t0) / 1.6; return { eye: plus([CRAG.x + 2.5 - 0.3 * u, CRAG.y - 1.35 + 0.1 * u, top + 1.18 + 0.05 * u], hand(t, 0.008, 9)), target: [CRAG.x + 0.6, CRAG.y - 0.05, top + 1.42], lens: 1650, center: [20, -10] } },
            stones: () => [crag()], flakes: 240, blur: () => ({ at: 2.25, amount: 3.2 }), more: (t, a) => breath(t, [a.at[0], a.at[1], a.at[2] + 1.62]),
        }) },
        // From under the edge: the hiker over us, the fog behind with the lamp in it.
        { from: near1, frame: person({
            act: onSlab(walker), air: AIR, power: 2.9,
            camera: (t) => ({ eye: plus(eyeA(t), hand(t, 0.012)), target: [CRAG.x + 1.12, CRAG.y + 0.05, top + 0.7 - 0.16 * ramp(t, fall + 0.05, fall + 0.5) * (1 - ramp(t, fall + 0.6, fall + 1.4))], lens: 1330, center: [80, 20] }),
            stones: (t) => [crag(), ...stones(t)], flakes: 210,
        }) },
        // From far: one point of light in the dark, and the stone that still falls.
        { from: nobody - 0.12, frame: person({
            act: onSlab(walker), air: { ...AIR, fog: 0.03, fogNoise: 0.7, fogScale: 0.02 }, power: 6, rocks: 6,
            camera: (t) => { const u = 1 - Math.pow(1 - clamp((t - nobody + 0.12) / 3.0), 1.7); return { eye: plus([CRAG.x + 9 + 34 * u, CRAG.y - 9 - 26 * u, top - 1.6 - 9 * u], hand(t, 0.03, 2)), target: [CRAG.x + 1.5 + 3 * u, CRAG.y + 1.5 * u, top + 0.6 - 4.5 * u], lens: 1350, center: [0, -40] } },
            stones: () => [crag()], flakes: 0, more: (t, a, lamp) => [...lamp, 0.34, 1.5, 0.75, 0.24, 3],
        }) },
        // From behind: the lamp, three metres of rock, and nothing.
        { from: night1 - 0.12, frame: person({
            act: onSlab(tester, 1), air: AIR, power: 2.2,
            camera: (t) => { const u = (t - night1) / 3.2; return { eye: plus([CRAG.x - 3.5 + 1.15 * u, CRAG.y + 1.0 - 0.55 * u, top + 1.85 - 0.1 * u], hand(t, 0.015, 3)), target: [CRAG.x + 1.6, CRAG.y + 0.1, top + 0.72], lens: 1450, center: [-170, 60] } },
            stones: () => [crag()], flakes: 230,
        }) },
        // The boot at the edge, and the point of the staff.
        { from: c.cue('By feeling').start - 0.1, frame: person({
            act: (t) => {
                const a = onSlab(tester)(t), u = ramp(t, c.cue('feeling').start - 0.2, c.cue('ground').start + 0.15), slip = Math.sin(Math.max(0, t - c.cue('feeling').start) * 7) * 0.02 * u
                const f = a.body.feet[1], reach = { ...f, at: [f.at[0] - 0.02, f.at[1] + 0.52 * u, f.at[2] + 0.1 * Math.sin(Math.PI * u) + slip * 0.4] as Vec3, pitch: 0.3 * Math.sin(Math.PI * u) - 0.1 * u + slip * 2 }
                return { ...a, body: { ...a.body, pelvis: [0, -0.02 + 0.05 * u, a.body.pelvis[2] - 0.05 * u] as Vec3, feet: [a.body.feet[0], reach] as typeof a.body.feet } }
            }, air: AIR, power: 2.0,
            camera: (t) => { const u = (t - night1 - 3) / 2; return { eye: plus([CRAG.x + 1.1, CRAG.y - 2.35 + 0.2 * u, top + 0.42], hand(t, 0.008, 5)), target: [CRAG.x + 0.72, CRAG.y + 0.05, top + 0.16], lens: 1750, center: [-120, 70] } },
            stones: () => [crag()], flakes: 90, blur: () => ({ at: 2.4, amount: 5 }),
        }) },
    ]
    play(s, c, shots, { first: true })
    void hiker; void flakes; void clamp; void lerp; void v3
}
