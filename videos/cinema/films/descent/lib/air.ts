import type { Vec3 } from 'vizmatic/stage'
import type { Air } from './night'
import { MOON } from './land'

const l = Math.hypot(...MOON)
export const MOON_DIR: Vec3 = [MOON[0] / l, MOON[1] / l, MOON[2] / l]
/** A night in fog. The other airs of the film change some of it. */
export const NIGHT: Air = {
    moon: MOON_DIR, moonPower: 0.2, moonColor: [0.4, 0.62, 1.04], moonShade: 1, moonMap: 0,
    skyLight: [0.02, 0.032, 0.06], groundLight: [0.008, 0.011, 0.018],
    fog: 0.02, fogTop: 400, fogSoft: 30, fogNoise: 0.8, fogColor: [0.012, 0.018, 0.03], fogScale: 0.03, fogMoon: 0.02, fogBump: 0, fogGlow: 0,
    haze: 0.0004, hazeHeight: 120,
    zenith: [0.0025, 0.005, 0.014], horizon: [0.011, 0.02, 0.043], stars: 1, starTurn: 0, starsMore: 0, starTrail: 0, disc: 0.02, discPower: 6, clouds: 0, sunny: 0,
    exposure: 1.25, saturation: 1.05, contrast: 0.18, bloom: 0.1, vignette: 0.35, grain: 0.018,
    sink: 0, snow: 1, sparkle: 1, lightMap: 0, wind: [1.1, 0.4], lampFog: 1, phase: 0.35,
    tintLow: [0.94, 0.99, 1.08], tintHigh: [1.04, 1.0, 0.95],
}
export const air = (change: Partial<Air>, base: Air = NIGHT): Air => ({ ...base, ...change })
const mixOf = (a: number | readonly number[], b: number | readonly number[], t: number): number | number[] => typeof a === 'number' ? a + ((b as number) - a) * t : a.map((x, k) => x + ((b as readonly number[])[k]! - x) * t)
/** One air on its way to another. */
export function blend(a: Air, b: Air, t: number): Air {
    if (t <= 0) return a
    if (t >= 1) return b
    return Object.fromEntries((Object.keys(a) as (keyof Air)[]).map((k) => [k, mixOf(a[k] as number | readonly number[], b[k] as number | readonly number[], t)])) as unknown as Air
}
