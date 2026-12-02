// The sound under the cloth: how loud it is at a time, and 10 ms of it, held still as a scope does. Made by data/ripples.py.
import { clamp } from '../../../kit'
import raw from '../data/ripples.json'

interface Sound { env: Uint8Array; wide: Uint8Array; wave: Int8Array; seconds: number }
const bytes = (b: string) => { const s = atob(b), out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out }
export const N = raw.samples
const sounds: Record<string, Sound> = Object.fromEntries(Object.entries(raw.sounds as Record<string, { env: string; wide: string; wave: string; seconds: number }>).map(([k, v]) => [k, { env: bytes(v.env), wide: bytes(v.wide), wave: new Int8Array(bytes(v.wave).buffer), seconds: v.seconds }]))
export const secondsOf = (name: string) => sounds[name]!.seconds

/** A take and when it starts. */
export interface Said { take: string; at: number }
export interface Voice { open: (t: number) => number; wide: (t: number) => number; wave: (t: number) => Float32Array }
/** What the cloth does for takes one after the other. Before the first word it takes a breath that is there at `breath`. */
export function voice(list: readonly Said[], gain = 1, breath = -9): Voice {
    const at = (t: number) => list.find((s) => t >= s.at - 0.05 && t < s.at + sounds[s.take]!.seconds + 0.1)
    const each = (t: number, f: (s: Sound, i: number, u: number) => void) => {
        const s = at(t)
        if (!s) return
        const d = sounds[s.take]!, x = clamp((t - s.at) * raw.rate, 0, d.env.length - 1), i = Math.floor(x)
        f(d, i, x - i)
    }
    const open = (t: number) => { let o = 0; each(t, (d, i, u) => { o = (d.env[i]! * (1 - u) + (d.env[i + 1] ?? 0) * u) / 255 }); const b = (t - breath) / 0.28; o = 1.2 * Math.pow(o * gain, 0.8) * (1 - 0.12 * o); return clamp(Math.max(o, Math.abs(b) < 1 ? 0.62 * (1 - b * b) ** 2 : 0)) }
    return {
        open,
        /** How far the corners of the mouth are: 0 is round, 1 is wide. */
        wide: (t) => { let w = 0.5; each(t, (d, i, u) => { w = (d.wide[i]! * (1 - u) + (d.wide[i + 1] ?? 128) * u) / 255 }); return w },
        wave: (t) => {
            const out = new Float32Array(N)
            each(t, (d, i, u) => { for (let k = 0; k < N; k++) out[k] = ((d.wave[i * N + k] ?? 0) * (1 - u) + (d.wave[(i + 1) * N + k] ?? 0) * u) / 127 * gain })
            // A cloth is slower than the sound: what is sharper than it can follow is gone.
            const calm = out.map((v, k) => { const a = 0.25 * (out[k - 1] ?? v) + 0.5 * v + 0.25 * (out[k + 1] ?? v); return Math.sign(a) * Math.pow(Math.abs(a), 0.75) * 0.85 })
            return calm
        },
    }
}
