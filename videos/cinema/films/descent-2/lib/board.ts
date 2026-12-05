// The board at the basin: the riddle and the last picture are one place.
import { basin } from './basin'
import { clock, during, go, lerp, lerp3, smooth, type Node } from './draw'
import { eyeOfCamera } from './paint'
import { cue, opens, row } from './times'
import type { P3 } from './land'

const TEXTS = ['in 38 years', '98 years ago', 'in 78 minutes'] as const, NOTES = ['training: step by step', 'one number changed', 'real: 74 minutes', '78, not 74', '14 steps, real 74', '600 steps, real 74'] as const
const uniq = [...new Set(['AFTER 3m 20s', 'in 75 minutes', ...NOTES, ...TEXTS.flatMap((s) => [...s].map((_, i) => s.slice(0, i + 1).trimEnd()))])], index = (s: string) => uniq.indexOf(s)
const says = [cue('hook 1 in 38', -0.45), cue('hook 2 98', -0.45), cue('hook 3 in 78', -0.45)], away = cue('hook 0 erupts', -0.1), home = row('recap.14').on, hum = cue('recap 2 small step'), burst = cue('recap 2 and again')
const last = (t: number) => t > opens('land')
/** What is on the card: each word when the voice says it. */
const WRITTEN = [[['in ', cue('hook 1 in 38')], ['38 ', cue('hook 1 38')], ['years', cue('hook 1 years')]], [['98 ', cue('hook 2 98')], ['years ', cue('hook 2 years')], ['ago', cue('hook 2 ago')]], [['in ', cue('hook 3 in 78')], ['78 ', cue('hook 3 78')], ['minutes', cue('hook 3 minutes')]]] as const
const which = (t: number): number => (last(t) ? 2 : says.filter((q) => t >= q).length - 1)
const typed = (t: number): string => { const n = which(t); return n < 0 ? '' : last(t) ? (t >= row('recap.75').on ? 'in 75 minutes' : TEXTS[2]) : WRITTEN[n]!.map(([w, at]) => w.slice(0, Math.max(0, Math.ceil((t - at + 0.1) / 0.05)))).join('') }
// The card comes out of the slot, flies to its nail, and the first, empty one is taken by the wind.
const SLOT: P3 = [-0.41, -0.60, -0.33]
const off = (t: number): P3 => { const n = which(t); if (n < 0) { const u = Math.max(0, t - away); return [0.5 * u + 1.6 * u * u, -0.1 * u - 0.5 * u * u, 0.5 * u + 0.35 * Math.sin(u * 5) * u] } const u = last(t) ? 1 : smooth((t - says[n]!) / 0.55); return [lerp(SLOT[0], 0, u), lerp(SLOT[1], 0, u) - 0.25 * u * (1 - u), lerp(SLOT[2], 0, u) + 0.35 * u * (1 - u)] }
const grow = (t: number): number => { const n = which(t); return n < 0 ? (t > away + 1.4 ? 0.001 : 1) : last(t) ? 1 : lerp(0.03, 1, smooth((t - says[n]!) / 0.55)) }
const notes: readonly (readonly [number, string])[] = [[0, 'hook.steps'], [1, 'hook.one'], [2, 'hook.74']]
const noteAt = (t: number): readonly [number, number] => { for (const [n, id] of last(t) ? [] : notes) { const r = row(id), a = during(t, r.on, r.off - 0.2, 0.2); if (a > 0.01) return [index(NOTES[n]!), a] } for (const [n, id, end] of [[4, 'recap.14', 'recap.75'], [5, 'recap.75', '']] as const) { const r = row(id), a = during(t, r.on, (end ? row(end).on : r.off) - 0.2, 0.2); if (last(t) && a > 0.01) return [index(NOTES[n]!), a] } return [0, 0] }
// ── The camera ──────────────────────────────────────────────────────────────
interface Key { t: number; s: number; eye: P3; to: P3; ap: number; f: number }
export const WIDE = { eye: [0.48, -3.80, 1.64] as P3, to: [0.62, 0.4, 1.98] as P3 }
const K: Key[] = [
    { t: 0, s: 0, ...WIDE, ap: 0.006, f: 14 },
    { t: cue('hook 0 Our model', -0.5), s: 1.6, eye: [-0.20, -1.62, 1.36], to: [-0.34, 0, 1.33], ap: 0.010, f: 1.15 },
    { t: cue('hook 0 when', -0.3), s: 1.3, eye: [0.18, -2.5, 1.70], to: [0.04, 0, 1.74], ap: 0.010, f: 2.5 },
    { t: cue('hook 1 in 38', -0.5), s: 1.1, eye: [-0.02, -1.80, 1.75], to: [-0.12, 0, 1.75], ap: 0.010, f: 1.8 },
    { t: cue('hook 2', -0.2), s: 1.0, eye: [-0.12, -2.42, 1.50], to: [-0.13, 0, 1.53], ap: 0.006, f: 2.1 },
    { t: cue('hook 2 One step', -0.2), s: 1.0, eye: [0.02, -2.05, 1.68], to: [-0.10, 0, 1.69], ap: 0.010, f: 2.0 },
    { t: cue('hook 3', -0.2), s: 0.9, eye: [0.02, -1.95, 1.40], to: [-0.12, 0, 1.43], ap: 0.006, f: 1.6 },
    { t: cue('hook 3 and train', 0), s: 1.0, eye: [0.10, -2.2, 1.68], to: [-0.02, 0, 1.69], ap: 0.010, f: 2.15 },
    { t: cue('hook 4', -0.35), s: 1.5, eye: [1.25, -0.10, 1.95], to: [1.75, 4, 1.85], ap: 0.075, f: 16 },
]
const L: Key[] = [
    { t: home, s: 0, eye: [0.10, -2.2, 1.68], to: [-0.02, 0, 1.69], ap: 0.010, f: 2.15 },
    { t: cue('recap 2', -0.3), s: 2.4, ...WIDE, ap: 0.006, f: 3.6 },
    { t: burst - 0.2, s: 0.9, ...WIDE, ap: 0.006, f: 14 },
]
export function camera(t: number) {
    const keys = last(t) ? L : K
    let k = keys[0]!, eye = k.eye, to = k.to, ap = k.ap, f = k.f
    for (const q of keys.slice(1)) { const u = smooth((t - q.t) / q.s); if (u <= 0) break; eye = lerp3(eye, q.eye, u); to = lerp3(to, q.to, u); ap = lerp(ap, q.ap, u); f = lerp(f, q.f, u); k = q }
    const d = 0.012 * Math.sin(t * 0.7)
    return { eye: [eye[0] + d, eye[1], eye[2] + 0.006 * Math.sin(t * 0.9)] as P3, target: [to[0] + d * 0.5, to[1], to[2]] as P3, lens: 1800, aperture: ap, focus: f }
}
export function boardNode() {
    const busy = (t: number) => Math.max(during(t, cue('hook 0 Our model'), away, 0.5), during(t, says[0]! - 0.6, says[0]! + 1.6), during(t, cue('hook 2 step by'), says[1]! + 1.4), during(t, cue('hook 3 and train'), says[2]! + 1.4))
    return basin({
        words: uniq, off, grow, prev: (t) => (last(t) ? -1 : which(t) > 0 ? index(TEXTS[which(t) - 1]!) : -1), note: noteAt, camera,
        card: (t) => { const s = typed(t).trimEnd(); return [s ? index(s) : -1, 0.215, index(TEXTS[Math.max(0, which(t))]!)] },
        swing: (t) => { const n = which(t), u = n < 0 ? t : t - says[n]! - 0.5; return u < 0 ? 0.16 * Math.sin(Math.PI * Math.max(0, u + 0.5) / 0.5) : 0.07 * Math.exp(-u * 2.6) * Math.sin(u * 11) + 0.02 * Math.sin(t * 2.1) + (n < 0 && t > away ? 1.4 * (t - away) : 0) + (last(t) ? 0.05 * go(t, burst, 1) * Math.sin(t * 7) : 0) },
        water: (t) => (last(t) ? 1.2 * go(t, hum, 0.8) + 11 * go(t, burst - 0.1, 1.5) : 8.5 * (1 - smooth((t - 0.2) / 3.4)) + 0.4), stand: (t) => (last(t) ? go(t, burst + 0.4, 1.2) : 0), slot: (t) => 0.25 + 1.2 * busy(t), hour: (t) => (last(t) ? 1 : 0.6), wheel: (t) => 0.5 * go(t, cue('hook 3 We change', 0.1), 0.3), bead: (t) => lerp(-0.09, 0.05, go(t, cue('hook 2 step by', 0.15), 0.18)),
    })
}
/** The watch on its nail at the board. */
export function watch(t: number): Node[] {
    const on = last(t) ? home - 1 : cue('hook 3 The real', -0.25), u = smooth((t - on) / 0.45), at: P3 = [0.63, -0.10, lerp(2.6, 1.46, u)], eye = eyeOfCamera(camera(t)), p = eye(at), q = eye([at[0] + 0.10, at[1], at[2]])
    return u < 0.01 || (!last(t) && t > cue('hook 4', 0.5)) ? [] : clock(p[0], p[1], Math.abs(q[0] - p[0]), 74 * (last(t) ? 1 : go(t, cue('hook 3 74', -0.35), 0.5)))
}
export { burst, home, hum }
