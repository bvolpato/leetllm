// The light of the film: the hours that the treatment names.
import type { Hour } from './orchard'
import { go, lerp } from './times'
export const HOURS = {
    /** Before the sun: blue, with a line of fire at the horizon behind the summer. */
    blue: { toSun: [0.34, 0.90, 0.030], sun: [1.25, 0.56, 0.22], top: [0.012, 0.036, 0.135], mid: [0.075, 0.140, 0.320], warm: [0.86, 0.37, 0.16], cold: [0.085, 0.135, 0.285], amb: [0.128, 0.200, 0.370], fog: [0.110, 0.160, 0.300], haze: 0.0020 },
    /** The first sun. */
    dawn: { toSun: [0.30, 0.90, 0.060], sun: [1.45, 0.66, 0.28], top: [0.014, 0.042, 0.150], mid: [0.080, 0.145, 0.310], warm: [0.85, 0.36, 0.15], cold: [0.090, 0.135, 0.265], amb: [0.110, 0.165, 0.295], fog: [0.115, 0.155, 0.270], haze: 0.0020 },
    /** The weather of June: a high, warm sun. */
    june: { toSun: [0.45, 0.62, 0.36], sun: [2.35, 1.85, 1.22], top: [0.055, 0.145, 0.36], mid: [0.20, 0.32, 0.50], warm: [0.70, 0.58, 0.42], cold: [0.27, 0.36, 0.49], amb: [0.170, 0.225, 0.315], fog: [0.33, 0.38, 0.46], haze: 0.0022 },
    /** The weather of October: gold, low. */
    october: { toSun: [0.70, 0.66, 0.16], sun: [2.6, 1.50, 0.66], top: [0.050, 0.085, 0.18], mid: [0.20, 0.23, 0.31], warm: [0.82, 0.50, 0.24], cold: [0.22, 0.23, 0.29], amb: [0.20, 0.215, 0.27], fog: [0.26, 0.24, 0.26], haze: 0.0030 },
    /** Early spring: a clear, cool morning. */
    spring: { toSun: [0.34, -0.86, 0.25], sun: [2.3, 1.75, 1.10], top: [0.045, 0.120, 0.31], mid: [0.150, 0.265, 0.45], warm: [0.62, 0.50, 0.38], cold: [0.25, 0.345, 0.48], amb: [0.135, 0.185, 0.275], fog: [0.26, 0.31, 0.41], haze: 0.0022 },
    /** The first sun of March: low and warm. */
    march: { toSun: [0.30, -0.92, 0.14], sun: [2.6, 1.50, 0.72], top: [0.040, 0.092, 0.24], mid: [0.170, 0.215, 0.33], warm: [0.86, 0.50, 0.26], cold: [0.27, 0.28, 0.36], amb: [0.135, 0.160, 0.225], fog: [0.27, 0.27, 0.33], haze: 0.0026 },
    /** White noon of June. */
    noon: { toSun: [0.45, -0.62, 0.52], sun: [2.7, 2.3, 1.75], top: [0.055, 0.155, 0.40], mid: [0.20, 0.34, 0.54], warm: [0.66, 0.60, 0.50], cold: [0.34, 0.43, 0.55], amb: [0.175, 0.225, 0.315], fog: [0.36, 0.42, 0.50], haze: 0.0024 },
    /** A clear noon in the snow. */
    winter: { toSun: [0.60, -0.50, 0.34], sun: [1.45, 1.20, 0.90], top: [0.045, 0.130, 0.34], mid: [0.16, 0.29, 0.48], warm: [0.60, 0.52, 0.42], cold: [0.26, 0.34, 0.46], amb: [0.115, 0.155, 0.235], fog: [0.24, 0.29, 0.38], haze: 0.0022 },
    /** September gold. */
    gold: { toSun: [-0.62, -0.60, 0.22], sun: [3.0, 1.75, 0.72], top: [0.050, 0.092, 0.20], mid: [0.20, 0.235, 0.30], warm: [0.98, 0.58, 0.25], cold: [0.29, 0.29, 0.32], amb: [0.150, 0.160, 0.200], fog: [0.30, 0.28, 0.28], haze: 0.0030 },
    /** An evening in May, with a lamp. */
    evening: { toSun: [-0.80, 0.50, 0.10], sun: [1.9, 0.95, 0.50], top: [0.030, 0.060, 0.17], mid: [0.15, 0.17, 0.31], warm: [0.86, 0.42, 0.24], cold: [0.16, 0.18, 0.31], amb: [0.135, 0.160, 0.260], fog: [0.18, 0.18, 0.28], haze: 0.0024 },
    /** Dawn in spring: the last picture. */
    last: { toSun: [0.34, 0.90, 0.11], sun: [3.0, 1.85, 1.05], top: [0.040, 0.105, 0.28], mid: [0.18, 0.28, 0.46], warm: [1.0, 0.62, 0.36], cold: [0.22, 0.28, 0.40], amb: [0.215, 0.275, 0.385], fog: [0.26, 0.29, 0.38], haze: 0.0018 },
    /** The cold at the gate: before the sun. */
    frost: { toSun: [0.34, 0.90, 0.030], sun: [0.55, 0.34, 0.26], top: [0.010, 0.030, 0.105], mid: [0.055, 0.105, 0.245], warm: [0.42, 0.25, 0.20], cold: [0.075, 0.125, 0.265], amb: [0.105, 0.170, 0.320], fog: [0.085, 0.130, 0.250], haze: 0.0022 },
    /** November: a low sun under clouds, and wind. */
    november: { toSun: [0.62, 0.74, 0.12], sun: [2.0, 1.22, 0.62], top: [0.060, 0.092, 0.17], mid: [0.17, 0.205, 0.28], warm: [0.64, 0.40, 0.24], cold: [0.20, 0.225, 0.28], amb: [0.185, 0.215, 0.285], fog: [0.20, 0.215, 0.26], haze: 0.0030 },
    /** Before sunrise in spring: mist on the meadow, and a line of fire behind the blossom. */
    mist: { toSun: [-0.92, 0.22, 0.030], sun: [0.26, 0.125, 0.065], top: [0.009, 0.024, 0.074], mid: [0.034, 0.064, 0.135], warm: [0.40, 0.185, 0.092], cold: [0.044, 0.070, 0.126], amb: [0.034, 0.050, 0.092], fog: [0.064, 0.084, 0.140], haze: 0.0030 },
    /** Winter dusk: a last line of rose behind the gate. */
    late: { toSun: [0.22, -0.96, 0.018], sun: [0.26, 0.12, 0.09], top: [0.006, 0.013, 0.045], mid: [0.026, 0.040, 0.095], warm: [0.26, 0.115, 0.10], cold: [0.030, 0.046, 0.095], amb: [0.034, 0.048, 0.092], fog: [0.040, 0.052, 0.098], haze: 0.0026 },
    /** Night with stars and a small moon. */
    night: { toSun: [-0.55, 0.62, 0.50], sun: [0.055, 0.080, 0.140], top: [0.0030, 0.0060, 0.0180], mid: [0.0090, 0.0180, 0.0460], warm: [0.026, 0.040, 0.078], cold: [0.018, 0.030, 0.064], amb: [0.017, 0.026, 0.052], fog: [0.018, 0.028, 0.056], haze: 0.0030 },
    /** The last red of the sun, behind the piles of the test. */
    red: { toSun: [-0.02, 0.985, 0.118], sun: [2.5, 0.66, 0.13], top: [0.008, 0.012, 0.044], mid: [0.060, 0.042, 0.090], warm: [0.72, 0.190, 0.060], cold: [0.042, 0.038, 0.080], amb: [0.032, 0.033, 0.060], fog: [0.085, 0.050, 0.075], haze: 0.0022 },
    /** An autumn evening with lamps. */
    lamps: { toSun: [-0.86, 0.46, 0.018], sun: [0.52, 0.20, 0.09], top: [0.007, 0.012, 0.042], mid: [0.040, 0.036, 0.080], warm: [0.40, 0.125, 0.060], cold: [0.030, 0.034, 0.076], amb: [0.034, 0.037, 0.066], fog: [0.050, 0.044, 0.078], haze: 0.0026 },
    /** Dusk of November, for the snow of paper. */
    dusk: { toSun: [-0.86, 0.46, 0.090], sun: [2.7, 1.12, 0.38], top: [0.030, 0.042, 0.135], mid: [0.150, 0.150, 0.29], warm: [0.92, 0.38, 0.15], cold: [0.115, 0.125, 0.255], amb: [0.135, 0.155, 0.280], fog: [0.17, 0.165, 0.27], haze: 0.0024 },
} as const satisfies Record<string, Hour>

/** Hours with their times: between two of them the light goes over in so many seconds. */
export function hours(keys: readonly (readonly [at: number, seconds: number, hour: Hour])[]): (t: number) => Hour {
    const names = ['toSun', 'sun', 'top', 'mid', 'warm', 'cold', 'amb', 'fog'] as const; let last: { t: number; hour: Hour } | null = null
    return (t) => {
        if (last?.t === t) return last.hour
        let h: Hour = keys[0]![2]
        for (const [at, s, to] of keys.slice(1)) { const u = go(t, at, s); if (u <= 0) break; const from = h; h = u >= 1 ? to : { ...Object.fromEntries(names.map((k) => [k, [0, 1, 2].map((c) => lerp(from[k][c]!, to[k][c]!, u))])), haze: lerp(from.haze, to.haze, u) } as unknown as Hour }
        last = { t, hour: h }; return h
    }
}
