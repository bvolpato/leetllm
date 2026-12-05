// What the blows do to the hall: chips of concrete that fly, and rings of dust that run out along the floor.
import { CHEST, RISE, ROW, rnd } from './layout'
import type { Puff } from './hall'
import { IMPACTS } from './wreck'

const floorAt = (y: number) => Math.max(0, Math.min(23, Math.floor((y + 0.55) / ROW))) * RISE
/** The blows that a viewer sees: the long pipes, and the short ones that fall to the floor in front. */
export const BLOWS = IMPACTS.filter((m) => m.h > 4.2 || (m.at[1] < 1.2 && m.h > 0.8)).map((m, i) => ({ ...m, i, z: floorAt(m.at[1]) }))
/** Chips: each blow of a long pipe throws some, and they bounce one time and lie. */
export function chips(each = 26) {
    const seeds = BLOWS.filter((m) => m.h > 4.2).flatMap((m) => Array.from({ length: each }, (_, n) => ({ m, a: rnd(m.i, n, 1) * 6.283, v: 0.6 + 2.6 * rnd(m.i, n, 2) ** 2, u: 1.2 + 3.2 * rnd(m.i, n, 3), o: rnd(m.i, n, 4) })))
    return (t: number): (readonly [number, number, number])[] => seeds.map(({ m, a, v, u, o }) => {
        const s = t - m.time
        if (s < 0) return [0, 0, -50]
        const T = 2 * u / 9.81, b = 0.34 * u, T2 = 2 * b / 9.81, along = s < T ? s : s < T + T2 ? T + (s - T) * 0.5 : T + T2 * 0.5, z = s < T ? u * s - 4.905 * s * s : s < T + T2 ? b * (s - T) - 4.905 * (s - T) ** 2 : 0
        return [m.at[0] + (o - 0.5) * m.h * 0.35 + Math.cos(a) * v * along, m.at[1] + Math.sin(a) * v * along - 0.25 * along, m.z + 0.012 + Math.max(0, z)]
    })
}
/** The dust ring of the pipe of ten meters, which falls last: it runs out along the floor in front of the chest. */
export function ringOf(time: number): Puff[] {
    const last = IMPACTS.find((m) => m.h >= 10)!, s = time - last.time
    if (s < 0 || s > 6) return []
    return Array.from({ length: 22 }, (_, n): Puff => { const a = Math.PI + (n + 0.5) / 22 * Math.PI + (rnd(n, 91) - 0.5) * 0.1, r = 0.4 + 3.6 * (1 - Math.exp(-s * 1.5)) * (0.8 + 0.4 * rnd(n, 92)); return [last.at[0] + Math.cos(a) * r * 1.5, last.at[1] - 0.5 + Math.sin(a) * r, 0.28 + 0.25 * (1 - Math.exp(-s)), 0.34 + 0.5 * (1 - Math.exp(-s * 0.9)), 0.22 * Math.min(1, s / 0.05) * Math.exp(-s * 0.55), s * 0.2, 0.5, n * 0.7] })
}
/** The blow of the pipe of ten meters. */
export const LAST_BLOW = IMPACTS.find((m) => m.h >= 10)!.time
export { CHEST }
