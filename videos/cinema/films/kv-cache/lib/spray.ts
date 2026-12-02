// Drops that leave the lip of a wet bell when it is struck.
import { hash } from '../../../kit'
import type { Vec3 } from 'vizmatic/stage'

export function spray(at: number, n = 900, lip = 0.5, tilt: (t: number) => number = () => 0) {
    return (t: number) => {
        const age = t - at
        if (age < 0 || age > 3) return Array.from({ length: n }, (): Vec3 => [0, 0, -99])
        return Array.from({ length: n }, (_, i): Vec3 => {
            const a = hash(i) * 6.2832, up = hash(i + 0.3), v = 0.8 + 6.5 * Math.pow(hash(i + 0.7), 3), late = hash(i + 0.11) * 0.05, s0 = Math.max(0, age - late), K = 3.2, s = s0, run = (1 - Math.exp(-K * s0)) / K
            const r = lip - 0.06 * up + v * run * 0.7, z = 0.02 + 0.5 * up * up * up + (0.1 + 2.0 * hash(i + 0.5) ** 2) * run - 1.1 * s * s
            const c = Math.cos(tilt(at)), k = Math.sin(tilt(at)), x = Math.cos(a) * r, y = Math.sin(a) * r, zz = z - 1.22
            return [x * c - zz * k, y, 1.22 + x * k + zz * c]
        })
    }
}

/** Embers that rise from the pit. */
export function embers(n: number, from = -0.5) {
    const color = new Float32Array(n * 3), size = new Float32Array(n)
    for (let i = 0; i < n; i++) { const k = 0.4 + 1.2 * hash(i + 5); color.set([14 * k, 4.6 * k, 0.9 * k], i * 3); size[i] = 0.0022 + 0.0035 * hash(i + 8) ** 2 }
    return {
        at: (t: number) => Array.from({ length: n }, (_, i): Vec3 => {
            const life = 1.6 + 2.2 * hash(i + 0.2), u = ((t / life + hash(i)) % 1 + 1) % 1, s = u * life, a = hash(i + 0.4) * 6.283, r = 0.62 * Math.sqrt(hash(i + 0.6)), gone = u > 0.55 + 0.45 * hash(i + 0.9)
            return gone ? [0, 0, -99] : [Math.cos(a) * r + 0.10 * Math.sin(s * 3.1 + i) + 0.22 * s * Math.cos(a * 3), Math.sin(a) * r + 0.10 * Math.cos(s * 2.7 + i), from + (0.35 + 0.65 * hash(i + 0.7)) * s + 0.05 * Math.sin(s * 5 + i)]
        }), color, size,
    }
}

/** Dust that a stroke shakes from the beams: it falls slowly, and turns in the air. */
export function dust(at: number, n: number) {
    return (t: number) => {
        const age = t - at
        if (age < 0) return Array.from({ length: n }, (): Vec3 => [0, 0, -99])
        return Array.from({ length: n }, (_, i): Vec3 => {
            const v = 0.06 + 0.34 * hash(i + 0.5) ** 2, start = 2.1 * hash(i + 0.9) ** 0.6, s = Math.max(0, age - 0.25 * hash(i + 0.2)), slow = 0.5 * (1 - Math.exp(-s * 3))
            return [(hash(i) - 0.5) * 4.6 + 0.12 * Math.sin(s * 0.9 + i) + 0.05 * Math.sin(s * 2.3 + i * 2), (hash(i + 0.3) - 0.62) * 3.0 + 0.10 * Math.cos(s * 0.8 + i), 1.75 - start * 1.3 * hash(i + 0.77) - v * s * 1.2 - slow * hash(i + 0.4) * 0.5]
        })
    }
}
