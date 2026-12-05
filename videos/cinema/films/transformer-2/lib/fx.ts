// Small things in the air: dust in the last light, and sparks of the moments at which something strikes, breaks or lands.
export interface Spark { t: number; at: readonly [number, number, number]; n?: number; warm?: boolean; power?: number }
const rnd = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const EACH = 44, LIVE = 14, DUST = 260
/** Dust that hangs around the place that the camera looks at. */
export const dust = (eye: (t: number) => readonly [number, number, number], target: (t: number) => readonly [number, number, number]) => ({
    at: (t: number) => { const e = eye(t), g = target(t), l = Math.hypot(g[0] - e[0], g[1] - e[1], g[2] - e[2]), d = [(g[0] - e[0]) / l, (g[1] - e[1]) / l] as const; return Float32Array.from({ length: DUST * 3 }, (_, q) => { const i = Math.floor(q / 3), c = q % 3, far = 1.2 + 15 * rnd(i, 1) ** 1.5, side = (rnd(i, 2) - 0.5) * (2 + far * 1.2) + 0.5 * Math.sin(t * (0.1 + 0.2 * rnd(i, 3)) + i), up = (rnd(i, 4) - 0.35) * (1.5 + far * 0.7) + 0.25 * Math.sin(t * 0.3 + i * 1.7) + ((t * 0.05 * rnd(i, 6)) % 0.4); return c === 0 ? e[0] + d[0] * far - d[1] * side : c === 1 ? e[1] + d[1] * far + d[0] * side : Math.max(0.05, e[2] + (g[2] - e[2]) / l * far + up) }) },
    color: '#ffd9a8', strength: 0.10, size: 0.012,
})
/** Sparks: each one flies on its own way, falls, and goes out. */
export function sparks(all: readonly Spark[]) {
    const now = (t: number) => all.filter((s) => t >= s.t && t < s.t + 1.5).slice(-LIVE)
    return {
        at: (t: number) => { const list = now(t); return Float32Array.from({ length: LIVE * EACH * 3 }, (_, q) => { const i = Math.floor(q / 3), c = q % 3, s = list[Math.floor(i / EACH)]; if (!s || i % EACH >= (s.n ?? EACH)) return c === 2 ? -60 : 0; const u = t - s.t, a = rnd(i, 1) * 6.283, v = (0.6 + 3.2 * rnd(i, 2)) * (s.power ?? 1), drag = (1 - Math.exp(-u * 2.2)) / 2.2; return c === 0 ? s.at[0] + Math.cos(a) * v * drag : c === 1 ? s.at[1] - Math.abs(Math.sin(a)) * v * drag * 0.8 : Math.max(0.02, s.at[2] + (1.2 + 3.4 * rnd(i, 3)) * (s.power ?? 1) * drag - 4.2 * u * u * 0.5) }) },
        color: (t: number) => { const list = now(t); return Float32Array.from({ length: LIVE * EACH * 3 }, (_, q) => { const i = Math.floor(q / 3), s = list[Math.floor(i / EACH)]; if (!s) return 0; const u = (t - s.t) / (0.35 + 1.1 * rnd(i, 5)), f = u > 1 ? 0 : (1 - u) ** 1.5 * (0.5 + rnd(i, 7)); return f * (s.warm === false ? [0.12, 0.155, 0.20] : [1, 0.5, 0.12])[q % 3]! * 40 }) },
        size: 0.013, reach: 0.9,
    }
}
type P3 = readonly [number, number, number]
/** Light that runs along the arcs to its reader, and drops of it that fall as from a weld. `curve` gives an arc as its three points. */
export interface Run { curve: readonly [P3, P3, P3]; value: number; warm: boolean; head: number; power: number }
const RUNS = 480
export function flow(runs: (t: number) => readonly Run[]) {
    const pick = (list: readonly Run[], i: number): Run | undefined => { const sum = list.reduce((n, r) => n + r.value + 0.04, 0); let v = rnd(i, 21) * sum; for (const r of list) { v -= r.value + 0.04; if (v <= 0) return r } return list[list.length - 1] }
    const on = (c: Run['curve'], u: number, q: number) => (1 - u) * (1 - u) * c[0][q]! + 2 * u * (1 - u) * c[1][q]! + u * u * c[2][q]!
    const each = (t: number, f: (i: number, r: Run, drop: boolean, u: number, life: number) => number[], none: number[]) => { const list = runs(t).filter((r) => r.power > 0.03 && r.head > 0.02), out = new Float32Array(RUNS * 3); for (let i = 0; i < RUNS; i++) { const r = list.length ? pick(list, i) : undefined, drop = i % 3 === 0, life = (t * (drop ? 1.1 + rnd(i, 22) : 0.55 + 0.6 * rnd(i, 22)) + rnd(i, 23)) % 1, u = drop ? rnd(i, 24 + Math.floor(t * 1.3 + rnd(i, 23))) : life; out.set(r && u < r.head ? f(i, r, drop, u, life) : none, i * 3) } return out }
    return {
        at: (t: number) => each(t, (i, r, drop, u, life) => { const s = 0.02 + 0.10 * r.value, a = rnd(i, 25) * 6.283 + t * 9; return drop ? [on(r.curve, u, 0) + (rnd(i, 26) - 0.4) * 0.5 * life, on(r.curve, u, 1) - 0.35 * rnd(i, 27) * life, on(r.curve, u, 2) + 0.35 * life - 2.6 * life * life] : [on(r.curve, u, 0), on(r.curve, u, 1) + Math.cos(a) * s, on(r.curve, u, 2) + Math.sin(a) * s] }, [0, 0, -60]),
        color: (t: number) => each(t, (i, r, drop, _, life) => { const k = r.power * (drop ? 9 * (1 - life) ** 2 : 16 * (0.4 + rnd(i, 28))); return (r.warm ? [1, 0.52, 0.13] : [0.75, 0.88, 1]).map((v) => v * k) }, [0, 0, 0]),
        size: 0.011, reach: 0.5,
    }
}
/** The lights of a panel come loose, whirl about their own panel only, and land as the new numbers: from and to are lists of 768. */
export interface Swarm { x: number; z: number; shut: number; back: number; from: readonly number[]; to: readonly number[] }
const LIGHTS = 384
export function swarm(all: readonly Swarm[]) {
    const size = all.length * LIGHTS, ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k) }
    const each = (t: number, f: (s: Swarm, i: number, cell: number) => number[], none: number[]) => { const out = new Float32Array(size * 3); all.forEach((s, n) => { const live = t > s.shut && t < s.back + 0.75; for (let i = 0; i < LIGHTS; i++) out.set(live ? f(s, i, (i * 2 + 1) % 768) : none, (n * LIGHTS + i) * 3) }); return out }
    return {
        at: (t: number) => each(t, (s, i, cell) => {
            const cx = (((cell % 32) + 0.5) / 32 - 0.5) * 1.6, cz = (0.5 - (Math.floor(cell / 32) + 0.5) / 24) * 1.2, inn = ease((t - s.shut) / 0.34), home = ease((t - s.back + 0.12 * rnd(i, 31)) / 0.5), w = inn * (1 - home)
            const r = (0.10 + 0.62 * Math.sqrt(rnd(i, 32))) * ease((t - s.shut - 0.1) / 0.5), a = rnd(i, 33) * 6.283 + (t - s.shut) * (5 + 6 * rnd(i, 34)), z2 = cz * (0.5 + 0.5 * rnd(i, 35)) + 0.12 * Math.sin(t * 3 + i)
            return [s.x + cx * (1 - inn) + Math.cos(a) * r * w + cx * home * inn, -0.06 + Math.sin(a) * r * 0.85 * w - 0.1 * w, s.z + cz * (1 - w) + z2 * w]
        }, [0, 0, -60]),
        color: (t: number) => each(t, (s, i, cell) => { const u = ease((t - s.shut - 0.25) / Math.max(0.2, s.back - s.shut - 0.25)), v = s.from[cell]! * (1 - u) + s.to[cell]! * u, k = (1.2 + 9 * Math.abs(v) ** 1.5) * (0.15 + 0.85 * ease((t - s.shut - 0.1) / 0.35)) * (1 - 0.85 * ease((t - s.back) / 0.35)) * (1 - ease((t - s.back - 0.3) / 0.4)); return (v > 0 ? [1, 0.42, 0.08] : [0.12, 0.36, 1]).map((q) => q * k * (0.6 + 0.7 * rnd(i, 36))) }, [0, 0, 0]),
        size: 0.014, reach: 0.4,
    }
}
/** Lights that leave many places, fly, and become a line of letters: [from, to] boxes. */
export function gather(start: number, seconds: number, from: (i: number) => P3, to: (i: number) => P3, n = 420, wild = 1, tint?: (i: number) => P3, large?: number) {
    return {
        at: (t: number) => Float32Array.from({ length: n * 3 }, (_, q) => { const i = Math.floor(q / 3), c = q % 3, s = start + (wild < 0.5 ? (seconds - 0.35) * i / n : 0.35 * rnd(i, 41)), u = Math.max(0, Math.min(1, (t - s) / (wild < 0.5 ? 0.35 : seconds - 0.35))), e = u * u * (3 - 2 * u), a = from(i), b = to(i), swirl = wild * Math.sin(Math.PI * e) * (0.6 + 1.6 * rnd(i, 42)), w = rnd(i, 43) * 6.283 + t * 3; return t < start - 0.05 || t > start + seconds + 0.5 ? (c === 2 ? -60 : 0) : a[c]! + (b[c]! - a[c]!) * e + (c === 0 ? Math.cos(w) * swirl : c === 2 ? Math.sin(w) * swirl : -swirl * 0.8) }),
        color: (t: number) => Float32Array.from({ length: n * 3 }, (_, q) => { const i = Math.floor(q / 3), s = start + (wild < 0.5 ? (seconds - 0.35) * i / n : 0.35 * rnd(i, 41)), k = Math.max(0, Math.min(1, (t - s) / (wild < 0.5 ? 0.05 : 0.2))) * Math.max(0, Math.min(1, ((wild < 0.5 ? s + 0.5 : start + seconds + 0.45) - t) / (wild < 0.5 ? 0.15 : 0.45))) * 14; return (tint ? Math.max(0, Math.min(1, (s + seconds - 0.40 - t) / 0.15)) * 0.8 : 1) * (tint?.(i) ?? (rnd(i, 44) > 0.5 ? [1, 0.5, 0.12] : [0.25, 0.5, 1]))[q % 3]! * k }),
        size: large ?? (wild < 0.5 ? 0.008 : tint ? 0.009 : 0.02), reach: wild < 0.5 ? 0.15 : tint ? 0.3 : 0.8,
    }
}
