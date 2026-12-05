// Every number that the film shows, from data/facts.json, with what must be true of it.
import type { Vec3 } from '../../../kit'
import facts from '../data/facts.json'

const ok = (test: boolean, what: string) => { if (!test) throw new Error(`data: ${what}`) }
export const EYE = 2, GATE_Y = 420, GATE_X = 30, STEP = 0.8
export { facts }

type Run = { at: number[][]; lit: boolean[]; sec: number[] }
const runs = facts.lamps as unknown as Record<string, Run>
/** The first hundred lamps of a night, x and y in meters. A boat that did not light its lamp is null. */
export const lamps = (name: string): ([number, number] | null)[] => runs[name]!.at.map((p, i) => runs[name]!.lit[i] ? [p[0]!, p[1]!] : null)
/** What a lamp looks like from a place on the shore: is it between the two lights of the gate? Exact geometry. */
export const between = (x: number, y: number, [ex, ey]: readonly [number, number] = [0, 0]) => {
    const cross = (ax: number, ay: number, bx: number, by: number) => ax * by - ay * bx
    const a = [-GATE_X - ex, GATE_Y - ey] as const, b = [GATE_X - ex, GATE_Y - ey] as const, q = [x - ex, y - ey] as const
    const s = Math.sign(cross(b[0], b[1], a[0], a[1]))
    return s * cross(b[0], b[1], q[0], q[1]) > 0 && s * cross(q[0], q[1], a[0], a[1]) > 0
}
/** Night 28, the night of the nine steps. */
export const night28 = lamps('one28').map((p) => p!)
/** How many of the hundred look like a finish after each step to the left. */
export const left = facts.twelveSteps.map((s) => s.looksFinished)
for (let k = 0; k < left.length; k++) ok(night28.filter(([x, y]) => between(x, y, [-STEP * k, 0])).length === left[k], `step ${k}`)
ok(left[0] === 100 && left[8] === 5 && left[9] === 0, 'nine steps')
const n = facts.nights
ok(n[7]!.seconds === 35 && n[14]!.seconds === 26 && n[21]!.seconds === 20.5 && n[28]!.seconds === 10 && n[0]!.seconds === 49.5, 'times')
for (let k = 1; k <= 28; k++) ok(n[k]!.seconds! < n[k - 1]!.seconds! && n[k]!.bell >= 0.998 && n[k]!.finished === 0, `night ${k}`)
ok(Math.round(n[0]!.finished * 100) === 68 && Math.round(Math.max(...facts.firstNight.map((b) => b.finished)) * 100) === 87, '68 and 87')
ok(facts.far[1]!.finished > 0.99 && facts.far[3]!.finished < 0.01 && facts.far.slice(4).every((n) => n.finished === 0), 'one night they finish')
ok(facts.compareNight6.beside!.finished === 0 && facts.farRest.metersShort > 32 && facts.farRest.metersShort / 8 < 5, 'two judges')

/** How a pole rocks in the water. The same numbers are in the GLSL of world.ts. */
export const sway = (x: number, y: number, phase: number, t: number): Vec3 => [
    x + 2 * (0.034 * Math.sin(t * 1.15 + phase) + 0.016 * Math.sin(t * 2.1 + phase * 1.7)), y + 2 * 0.025 * Math.sin(t * 0.9 + phase * 2.3), EYE + 0.035 * Math.sin(t * 1.3 + phase * 0.7)]

/** The boats that still lie under their lamps: as many as fit with no hull in another. The rest left their lamp on a buoy. The heading is the last one of the ways of the data. */
export function moored(places: readonly (readonly [number, number])[], heading: number): number[] {
    const taken: number[] = []
    const apart = (a: readonly [number, number], b: readonly [number, number]) => { const dx = a[0] - b[0], dy = a[1] - b[1], u = dx * Math.cos(heading) + dy * Math.sin(heading), v = -dx * Math.sin(heading) + dy * Math.cos(heading); return Math.abs(u) > 5.2 || Math.abs(v) > 2.6 }
    places.map((p, i) => [p[1], i] as const).sort((a, b) => a[0] - b[0]).forEach(([, i]) => { if (taken.every((j) => apart(places[i]!, places[j]!))) taken.push(i) })
    return taken
}
