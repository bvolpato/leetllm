// What happens on the page: the A that burns. And the light of the three questions on the turf.
import { hash } from 'vizmatic/stage'
import { ASK, FLIP, PEN } from '../lib/hook'
import { clamp } from '../lib/kit'
import { cue } from '../lib/times'
import { burst, embers, motes, type Emitter, type V3 } from './air'
import type { Extra, Fx } from './relief'

const R = 22.4, rnd = (i: number, k: number) => hash(i * 1.91 + k * 13.7, k + 2)
const P = (x: number, y: number, h = 0.5): V3 => [x / 100, R - h, -y / 100]
const within = (x: number, y: number, w: number, hh: number, h = 0.4) => (i: number): V3 => P(x + (rnd(i, 1) - 0.5) * w, y + (rnd(i, 2) - 0.5) * hh, h)
const WARM: V3 = [3.4, 1.35, 0.24]
export const extra = (t: number): Extra[] => {
    const out: Extra[] = [], halo = (x: number, y: number, w: number, h: number, a: number, color: V3, reach = 1.6) => { if (a > 0.01) out.push({ kind: 'halo', x: x / 100, y: -y / 100, w: w / 200, h: h / 200, color, a, reach }) }, flick = 0.9 + 0.1 * Math.sin(t * 13) * Math.sin(t * 7.3)
    if (t < cue('hook 4')) { halo(-735, -260, 90, 110, 0.6 * clamp((t - FLIP + 0.1) / 0.25) * (1 - clamp((t - FLIP - 1.2) / 0.6)) * flick, [1, 0.45, 0.10], 1.6); return out }
    return out
}
/** Light on the turf from the three lights of the plan. */
export const mouthExtra = (t: number): Extra[] => ASK.on.flatMap((at, i): Extra[] => { const u = t - at, said = t < (ASK.on[i + 1] ?? 1e9) ? 1 : 0.45; return u < 0 || t > ASK.fly + 0.2 ? [] : [{ kind: 'halo', x: (ASK.x - 70) / 100, y: -ASK.y[i]! / 100, w: 0.1, h: 0.1, color: [1.0, 0.62, 0.22], a: (1.0 + 1.6 * Math.exp(-u * 3)) * clamp(u / 0.1), reach: 1.9 }, { kind: 'halo', x: 3.6, y: -ASK.y[i]! / 100, w: 3.4, h: 0.3, color: [1.0, 0.75, 0.42], a: 1.15 * said * clamp(u / 0.4), reach: 0.75 }] })
export const fx = (of: string, t: number): Fx | undefined => {
    if (of === 'bigA') return { burn: clamp((t - FLIP) / 1.4) }
    if (of === 'biga') return { write: clamp((t - PEN - 0.05) / 0.5) }
    return undefined
}
/** The A that burns on the page. */
export const paperAir: Emitter[] = [embers(FLIP, FLIP + 1.3, 260, within(-735, -262, 90, 110, 0.3), { rise: [0.5, -0.9, 1.5], life: 1.5, size: 0.03 }), burst(FLIP, 90, within(-735, -220, 90, 40, 0.3), { speed: 2.4, g: [0, 0, 1], color: WARM, life: 0.9 }), motes(60, [-9, 10, -5], [9, 21.5, 5], [0.9, 0.75, 0.5], 0.016, () => 0.6, 7)]
