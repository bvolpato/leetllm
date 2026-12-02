// The last picture of the film, for two scenes: one camera at the end of the line, as at a photo finish, that goes in to the boats.
import type { Vec3 } from '../../../kit'
import { clamp, lerp, part, smoothstep } from '../../../kit'
import { bay, path3, type Lamp } from './bay'
import { facts, lamps as lampsOf } from './data'

type P = readonly [number, number]
/** Night 1 of the two judges, on which 994 of 1,000 finish, and nights 2, 4 and 12: the lamps of the data. */
export const stay = ['far1', 'far2', 'far4', 'far12'].map((n) => lampsOf(n).map((p) => p as P))
/** The line of the film is the near side of the box of the test: 25 m before the lights of the gate. */
export const LINE = 395
const over = (n: number) => stay[n]!.filter(([x, y]) => y > LINE && Math.abs(x) < 30).length
if (over(0) < 98 || over(1) > 35 || over(2) > 0 || over(3) > 0) throw new Error(`finish: over the line ${[0, 1, 2, 3].map(over)}`)
const short = LINE - facts.farRest.median[1]!
if (Math.round(short / 8) !== 1) throw new Error(`finish: ${short} m is not one second`)
/** Where lamp i is: each night rests at its place and then slides to the next one. */
export const placeAt = (i: number, t: number, slides: readonly number[]): P => {
    let [x, y] = stay[0]![i]!
    slides.forEach((from, k) => { const u = smoothstep(clamp((t - from) / 0.95)), q = stay[k + 1]![i]!; x = lerp(x, q[0], u); y = lerp(y, q[1], u) })
    return [x, y]
}
// The boats that still lie under their lamps: none of them is in another one, on any of the four nights. Boat 0 is the launch.
const apart = (p: P, q: P, long: number, wide: number) => { const h = 1.63, dx = p[0] - q[0], dy = p[1] - q[1], u = dx * Math.cos(h) + dy * Math.sin(h), v = -dx * Math.sin(h) + dy * Math.cos(h); return Math.abs(u) > long || Math.abs(v) > wide }
const laid = new Set<number>()
stay[3]!.slice(1).map((p, i) => [Math.hypot(p[0] - stay[3]![0]![0], p[1] - stay[3]![0]![1]), i] as const).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (stay.every((n) => apart(n[i + 1]!, n[0]!, 5.0, 1.75)) && [...laid].every((j) => stay.every((n) => apart(n[i + 1]!, n[j + 1]!, 4.1, 1.5)))) laid.add(i) })
if (laid.size < 2) throw new Error(`finish: ${laid.size} boats`)
const aboard = (p: P, b: P) => !apart(p, b, 2.5, 0.82)
export const boatsLeft = laid.size
export interface Clock { slides: readonly number[]; boat: (t: number) => Vec3; lit: number; start: number; win: number; hide: number; dark?: number }
/** hide is the start of the last scene: from 0.6 s before it, both copies of the picture are the same. */
export function finish(name: string, k: Clock) {
    const a = k.hide - 0.6, near: Vec3 = [47, 381.5, 7.0], aimNear: Vec3 = [19, 393, 0.4]
    const before = path3([[k.start, [79, 386, 13.5]], [k.slides[0]! - 0.2, [71, 392.6, 11.0]], [k.win - 0.3, [66, 392.8, 9.6]], [a, near]]), aimB = path3([[k.start, [14, 396, -2.2]], [k.slides[0]! - 0.2, [12, 401, -1.8]], [k.win - 0.3, [13, 395.5, -1.6]], [a, aimNear]])
    const after = path3([[a, near], [k.hide + 4.4, [31.8, 375.2, 3.2]], [k.hide + 9, [31.6, 375.5, 3.15]]]), aimA = path3([[a, aimNear], [k.hide + 4.4, [24.2, 386.4, 1.55]], [k.hide + 9, [24.2, 386.4, 1.55]]])
    const eye = (t: number) => (t < a ? before(t) : after(t)), aim = (t: number) => (t < a ? aimB(t) : aimA(t)), dark = k.dark ?? 1e9
    const lamps = (t: number): Lamp[] => { const o = placeAt(0, t, k.slides); return stay[0]!.slice(1).map((_, i) => { const p = placeAt(i + 1, t, k.slides); return { x: p[0], y: p[1], on: 1, aboard: aboard(p, o), ...(laid.has(i) ? { hull: 1.63 + 0.10 * Math.sin(i * 5.1) } : {}) } }) }
    const boat = (t: number): Vec3 => { const p = k.boat(t), q = placeAt(0, t, k.slides), o = stay[0]![0]!; return [p[0] + q[0] - o[0], p[1] + q[1] - o[1], p[2]] }
    return bay(name, {
        boat: true, lamps, lampLight: 1.5, lampSize: 0.05, gateLight: 2.6, gateSize: 0.18, exposure: 1.75, samples: 20,
        set: {
            moonlit: (t: number) => lerp(1, 0.55, part(t, dark, dark + 2)), front: 5000, hills: 1, sheen: 1, moonRoad: 0.03, haze: 0.0005, dusk: 0.04, mirror: 1, pen: 1, penLight: 3.2, flicker: 1, lampPower: 1.4, lampWood: 0.045,
            stripOn: (t: number) => lerp(0.42, 0.8, part(t, a + 0.6, dark + 1)), strip2: (t: number) => lerp(0.42, 0.8, part(t, a + 0.6, dark + 1)), only: (t: number) => part(t, dark, dark + 1.8), gatePower: 190,
            boat, vee: (t: number) => 0.8 - 0.8 * part(t, k.lit - 0.6, k.lit + 1.0), boatLamp: (t: number) => 6 * part(t, k.lit, k.lit + 0.1), boatRoll: (t: number) => 0.03 * Math.sin(t * 1.3), boatPitch: (t: number) => 0.015 * Math.sin(t * 1.7) - 0.03 * (1 - part(t, k.lit - 0.5, k.lit + 0.3)),
        },
        camera: (t) => ({ eye: eye(t), target: aim(t), lens: lerp(lerp(1900, 2150, part(t, k.start, k.slides[0]!)), 1500, part(t, k.win - 0.3, k.hide + 2)), focus: lerp(46, 11.5, part(t, a, k.hide + 4)), aperture: 0.012 }),
    })
}
