// The land of the film: the loss of a tiny language model on a plane of two of its directions (data/make.py).
import { HALF, NEAR, NEAR_AFTER, OTHERS } from '../data/land'
import { LEAP, OWN, ROLL, WALK, ZIG } from '../data/runs'
import { Night } from './night'
import type { Vec3 } from 'vizmatic/stage'

/** Metres for one unit of the plane, metres for one unit of loss, and the loss of the hollow, which has the height 0. */
export const SX = 3.2, SZ = 4.2, BASE = 1.8607
export const metres = (a: number, b: number): readonly [number, number] => [a * SX, b * SX]

const loss = (g: { n: number; lo: number; hi: number; data: string }): Float32Array => {
    const bytes = Uint8Array.from(atob(g.data), (ch) => ch.charCodeAt(0)), out = new Float32Array(g.n * g.n)
    for (let k = 0; k < out.length; k++) out[k] = g.lo + (bytes[k * 2]! + bytes[k * 2 + 1]! * 256) / 65535 * (g.hi - g.lo)
    return out
}
/** Where people walk, the land is the loss and nothing else. Away from it, weather makes rocks of it. 0 on a way, 255 far from it. */
function ways(n: number, half: number): Uint8Array {
    const out = new Float32Array(n * n).fill(1e9), list = [WALK, ZIG, ROLL, OWN, LEAP.slice(0, 5)].flatMap((run) => run.map((r) => metres(r[0]!, r[1]!))), res = 2 * half / (n - 1), reach = 13
    for (const [x, y] of list) {
        const i0 = Math.max(0, Math.floor((x - reach + half) / res)), i1 = Math.min(n - 1, Math.ceil((x + reach + half) / res)), j0 = Math.max(0, Math.floor((y - reach + half) / res)), j1 = Math.min(n - 1, Math.ceil((y + reach + half) / res))
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i * res - half - x, j * res - half - y), o = j * n + i; if (d < out[o]!) out[o] = d }
    }
    return Uint8Array.from(out, (d) => { const t = Math.max(0, Math.min(1, (d - 2) / 9)); return 255 * t * t * (3 - 2 * t) })
}

const low = (a: number, e: number): Vec3 => [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]
/** The lights of the sky: the moon of the night, the moon of the turn, which is low over the ridges, and the sun of the morning. */
export const MOON: Vec3 = [0.55, 0.66, 0.46], LOW_MOON = low(1.12, 0.135), SUN = low(1.57, 0.2)
/** The world is one land. Near the middle it is the plane of the film. Past its walls there are other planes of the same model,
 *  each in its own valley: a place belongs to the valley whose floor it is nearest to, so that walls meet in ridges. */
const soft = (z: number) => (z < 46 ? z : 46 + 150 * (1 - Math.exp(-(z - 46) / 150)))
const FAR_HALF = 2200, FAR_N = 441
export interface Valley { x: number; y: number; turn: number; plane: number }
export const VALLEYS: readonly Valley[] = (() => {
    const out: Valley[] = [], step = 430, rand = (n: number) => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s) }
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
        if (i === 0 && j === 0) continue
        const n = j * 13 + i + 100, x = (i + (j % 2 ? 0.5 : 0)) * step + (rand(n) - 0.5) * 120, y = j * step * 0.9 + (rand(n + 0.5) - 0.5) * 120
        if (Math.hypot(x, y) < 300) continue
        out.push({ x, y, turn: rand(n + 7) * Math.PI * 2, plane: Math.floor(rand(n + 3) * OTHERS.count) })
    }
    return out
})()
function composer() {
    const raw = Uint8Array.from(atob(OTHERS.data), (ch) => ch.charCodeAt(0)), N = OTHERS.n, planes = new Float32Array(N * N * OTHERS.count)
    for (let k = 0; k < planes.length; k++) planes[k] = OTHERS.lo + (raw[k * 2]! + raw[k * 2 + 1]! * 256) / 65535 * (OTHERS.hi - OTHERS.lo)
    const valley = (v: Valley, x: number, y: number): number => {
        const c = Math.cos(v.turn), s = Math.sin(v.turn), dx = x - v.x, dy = y - v.y, a = (dx * c + dy * s) / SX, b = (-dx * s + dy * c) / SX
        const fx = Math.max(0, Math.min(N - 1.001, (a / OTHERS.half + 1) / 2 * (N - 1))), fy = Math.max(0, Math.min(N - 1.001, (b / OTHERS.half + 1) / 2 * (N - 1))), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, w = fy - j, o = v.plane * N * N + j * N + i
        const L = (planes[o]! * (1 - u) + planes[o + 1]! * u) * (1 - w) + (planes[o + N]! * (1 - u) + planes[o + N + 1]! * u) * w, past = Math.max(0, Math.abs(a) - OTHERS.half, Math.abs(b) - OTHERS.half)
        return soft(SZ * 1.45 * (L - BASE)) + past * 0.8
    }
    return (x: number, y: number, main: number): number => {
        let z = main
        for (const v of VALLEYS) {
            const d = Math.hypot(x - v.x, y - v.y)
            if (d > 520) continue
            const q = valley(v, x, y), k = 9, h = Math.max(k - Math.abs(z - q), 0) / k
            z = Math.min(z, q) - h * h * k * 0.25
        }
        return z
    }
}
let made: Night | undefined
export function theNight(): Night {
    if (made) return made
    const night = new Night(), { ex } = night, near = loss(NEAR), after = loss(NEAR_AFTER), n2 = NEAR_AFTER.n, half = HALF.near * SX, mix = composer()
    // How far the land sinks while the other directions are walked. The small grid has each second place of the near one.
    const sink = new Float32Array(after.length)
    for (let j = 0; j < n2; j++) for (let i = 0; i < n2; i++) sink[j * n2 + i] = Math.max(-14, Math.min(6, (after[j * n2 + i]! - near[j * 2 * NEAR.n + i * 2]!) * SZ))
    const high = new Float32Array(near.length), res = 2 * half / (NEAR.n - 1)
    for (let j = 0; j < NEAR.n; j++) for (let i = 0; i < NEAR.n; i++) high[j * NEAR.n + i] = mix(i * res - half, j * res - half, soft(SZ * (near[j * NEAR.n + i]! - BASE)))
    const far = new Float32Array(FAR_N * FAR_N), step = 2 * FAR_HALF / (FAR_N - 1)
    for (let j = 0; j < FAR_N; j++) for (let i = 0; i < FAR_N; i++) {
        const x = i * step - FAR_HALF, y = j * step - FAR_HALF, a = (x + half) / res, b = (y + half) / res
        far[j * FAR_N + i] = mix(x, y, a >= 0 && b >= 0 && a <= NEAR.n - 1 && b <= NEAR.n - 1 ? soft(SZ * (near[Math.round(b) * NEAR.n + Math.round(a)]! - BASE)) : 190)
    }
    ex.land_grids(night.give(high), NEAR.n, half, night.give(far), FAR_N, FAR_HALF, night.give(sink), n2, half, night.bytes(ways(256, 256)), 256, 256)
    ex.bake_land(2048, 256, 1024, 1900, 1.0)
    ex.bake_tiles()
    for (const [slot, d] of [MOON, LOW_MOON, SUN].entries()) { const l = Math.hypot(...d); ex.bake_moon(slot, d[0] / l, d[1] / l, d[2] / l, 1024, slot === 0 ? 0 : 1) }
    // Where the film walks, the land is the loss: the places of each run have the height of their loss.
    for (const run of [WALK, ZIG, ROLL, OWN, LEAP.slice(0, 5)]) for (const r of run) {
        const want = SZ * (r[2]! - BASE), got = ex.bare(r[0]! * SX, r[1]! * SX)
        if (Math.abs(want - got) > 0.5 + want * 0.03) throw new Error(`land: the run is at ${want.toFixed(2)} m, and the land is at ${got.toFixed(2)} m (${r[0]}, ${r[1]})`)
    }
    return (made = night)
}
export const ground = (x: number, y: number, sink = 0): number => theNight().ground(x, y, sink)
