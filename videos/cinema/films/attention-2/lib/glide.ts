// What the camera of the solid view does beyond that of the flat one: from afar to the stage, along it, and over it.
import { clamp, lerp, smoothstep } from 'vizmatic/stage'
import type { TablePicture } from 'vizmatic/tabletop'
import { PICTURES1, RIDDLE } from './p1'
import { EIGHT, GO, STAMP } from './areas'
import { ASKS, LEAVE, PICTURES2, UNROLL } from './p2'
import { CELLDOWN, DRAIN, GO2, GUESS, HUNDRED, LEAD, LIFTS, MACRO, ON, OWNAT, PICKS, PICTURES3, RESULT, SIX, TAKES, WAYS } from './p3'
import { DEAL, DOWN, IN, IN2, NOSE, PICTURES4, POUR, RISES, SECOND_AT, SLAM2, TREE2, USUAL, WAY2 } from './p4'
import { ANSWERS, ARCS, HEAD, LEARNED, N49, NOSE2, PICTURES5, RECAP, UP } from './p5'
import { AGAIN, ARRIVES, cue, LAND, NAMED, RISE, RUNS, SLAM } from './times'

export const PICTURES: readonly TablePicture[] = [...PICTURES1, ...PICTURES2, ...PICTURES3, ...PICTURES4, ...PICTURES5]
/** When the picture changes in each border: at its fastest moment, between two frames. */
export const half = (i: number): number => { const p = PICTURES[i]!, seconds = p.by === 'cut' ? 0 : p.seconds ?? 0.95; return (Math.floor((p.at! + seconds / 2) * 30) + 0.5) / 30 }

const BACKCUT = PICTURES[7]!.at!
const go = (t: number, at: number, seconds: number) => smoothstep(clamp((t - at) / seconds))
type Key = readonly [at: number, seconds: number, k: number, x: number, z: number, tilt: number, turn: number]
/** k: 1 is 100 pixels for a unit. The camera goes to each key in its seconds. */
const KEYS: readonly Key[] = [
    [-1, 0, 0.34, -1.6, 2.3, 0.040, -0.20],
    // Through the falling snow to the little theater, then along the blocks as they land.
    [-0.15, 3.3, 0.92, 0, 0.1, 0.087, 0],
    [cue('hook 0 We give', 0.1), 1.2, 1.40, -3.1, -0.9, 0.10, -0.10],
    [LAND[1]! + 0.1, 1.15, 1.34, 2.7, -0.9, 0.11, 0.10],
    [cue('hook 0 end', -0.95), 1.0, 0.94, 0, 0.1, 0.087, 0],
    // The riddle: near on the block, then the cloth with its three shadows.
    [RIDDLE.lift - 0.2, 1.2, 1.50, 3.3, -0.8, 0.10, 0.09],
    [cue('hook 1 It can', -0.2), 1.0, 0.95, 0, 0.1, 0.085, 0],
    [RIDDLE.pick, 1.6, 1.0, 0.1, 0.1, 0.085, 0.02],
    [cue('hook 2 How'), 3.0, 0.97, 0, 0.1, 0.087, 0],
    // Along the channel with the light.
    [cue('hook 3'), 1.5, 1.30, -0.6, -1.25, 0.12, -0.09],
    [RUNS - 0.2, ARRIVES - RUNS + 0.5, 1.30, 2.4, -1.25, 0.12, 0.10],
    [ARRIVES + 0.2, 1.3, 0.94, 0, 0.1, 0.087, 0],
    // The cut: near on the shutter, wide when the snow slides, near where the light stops, then up to the cloth.
    [SLAM - 0.75, 0.62, 2.5, -1.2, -2.55, 0.14, -0.12],
    [SLAM + 0.18, 0.40, 0.76, 0, 0.7, 0.072, -0.04],
    [SLAM + 0.7, 1.6, 0.80, 0.1, 0.6, 0.075, 0.02],
    [cue('hook 4 This', -0.1), 1.3, 1.34, 1.9, -1.3, 0.12, 0.08],
    [cue('hook 4 The translator', -0.1), 1.1, 0.96, 0.2, 0.15, 0.085, 0.02],
    [cue('hook 5 Taking', -0.2), 1.4, 1.06, 0.6, -0.2, 0.09, 0.05],
    [NAMED - 0.6, 1.2, 0.94, 0, 0.1, 0.080, 0],
    [RISE - 0.3, 3.4, 1.10, 0, 1.0, 0.05, 0.05],
    [half(2), 0, 0.95, -0.5, 0.60, 0.05, -0.05],
    [cue('hook 6'), 8.5, 1.0, 0, 0.50, 0.055, 0.03],
    [half(3), 0, 0.82, 0, 0.35, 0.075, 0.03],
    [cue('same 0'), 2.0, 0.94, 0, 0, 0.087, 0],
    [UNROLL[0]! - 0.4, 0.8, 1.12, -1.9, -0.5, 0.10, -0.08],
    [UNROLL[1]!, 1.3, 1.12, 1.9, -0.5, 0.10, 0.06],
    [cue('same 1 Trunk', -0.2), 1.0, 0.94, 0, 0, 0.087, 0],
    [cue('same 2 So our', -0.3), 1.4, 1.42, -3.7, 1.35, 0.07, -0.06],
    [cue('same 2 The other', -0.3), 1.6, 0.92, 0, 0.1, 0.08, -0.03],
    [LEAVE - 0.2, 1.9, 0.96, 10.6, -0.2, 0.08, -0.10],
    [cue('same 2 end', -1.75), 1.5, 2.4, 13.7, -1.6, 0.06, -0.16],
    [half(4), 0, 1.5, -13.2, -1.2, 0.06, 0.16],
    [cue('compare 0', -0.1), 2.0, 0.94, 0, 0, 0.087, 0],
    [cue('compare 0 How', -0.1), 2.4, 1.0, -0.6, 0, 0.09, -0.04],
    [cue('compare 1 its list', -0.2), 1.2, 1.12, 1.9, -0.4, 0.11, 0.07],
    [cue('compare 1 Each', -0.2), 1.4, 0.94, 0, 0, 0.10, -0.05],
    [cue('compare 2 Both'), 2.6, 0.96, 0, -0.1, 0.13, 0.04],
    [cue('compare 1 a label', -0.2), 2.0, 0.98, 0.2, -0.1, 0.10, 0.03],
    [cue('compare 2 The better', -0.2), 1.6, 0.86, -0.3, 0.4, 0.075, -0.05],
    [cue('compare 3', -0.5), 1.4, 0.94, 0, 0, 0.087, 0],
    // With the query: near where it leaves trunk, along to elephant, still at the sum, and then over all seven.
    [ASKS - 0.55, 0.7, 1.16, 2.2, -0.1, 0.10, 0.08],
    [ASKS + 0.12, 1.25, 1.04, -1.2, 0.05, 0.085, -0.06],
    [EIGHT - 0.6, 0.7, 0.98, -2.2, 0.9, 0.06, -0.12],
    [EIGHT + 0.12, 2.1, 1.22, -3.3, 1.25, 0.065, 0.10],
    [cue('compare 5', -0.2), 1.0, 0.90, -0.6, 0.5, 0.075, -0.04],
    [STAMP[0]! + 0.05, 1.5, 0.92, 0.8, 0.5, 0.075, 0.06],
    [GO + 0.2, 1.9, 0.94, 10.6, 0.1, 0.08, -0.10],
    [cue('compare 6 end', -1.55), 1.4, 2.2, 13.7, -1.0, 0.06, -0.16],
    // Share: out of the arch, low over the lamps, wide and held for the guess, far when all light goes, near on what it leaves.
    [half(5), 0, 1.5, -13.2, -1.2, 0.06, 0.16],
    [cue('share 0', -0.1), 2.0, 0.94, 0, 0, 0.087, 0],
    [cue('share 0 How', 0), 2.6, 1.02, 0.6, -0.45, 0.12, 0.07],
    [cue('share 1', -0.2), 1.8, 0.94, 0, 0.05, 0.085, -0.04],
    [HUNDRED - 0.1, 1.4, 0.90, 0, -0.05, 0.095, 0.02],
    [GUESS + 0.2, 3.6, 0.96, 0, 0.1, 0.085, 0],
    [DRAIN - 0.15, 1.0, 0.78, -0.5, 0.75, 0.06, -0.06],
    [DRAIN + 1.25, 2.2, 0.90, -0.9, 0.3, 0.075, 0.03],
    [LEAD - 1.3, 1.2, 1.12, 1.95, 1.05, 0.065, 0.06],
    [LEAD + 0.2, 2.6, 1.17, 1.95, 1.10, 0.062, -0.03],
    [GO2 - 0.6, 0.9, 0.90, 0.4, 0.2, 0.08, 0.04],
    [GO2 + 0.4, 2.0, 0.94, 1.4, 0.1, 0.085, -0.06],
    // The third time that a door comes, it takes a second.
    [cue('share 4 end', -1.15), 0.62, 1.1, 10.8, -0.1, 0.08, -0.10],
    [cue('share 4 end', -0.62), 0.45, 2.1, 13.7, -1.0, 0.06, -0.16],
    // Mix: the lamps and their lists, the light on its way, the frame of the hook, one number, and through the arch with the light.
    [half(6), 0, 1.5, -13.2, -1.2, 0.06, 0.16],
    [cue('mix 0', -0.15), 1.3, 0.94, 0, 0, 0.087, 0],
    [cue('mix 0 What', -0.1), 2.2, 1.02, -0.5, -0.25, 0.10, -0.06],
    [cue('mix 1 token', -0.3), 1.2, 1.14, -1.5, -0.75, 0.13, -0.10],
    [cue('mix 1 its', -0.2), 1.7, 1.12, 1.4, -0.75, 0.13, 0.08],
    [TAKES - 0.3, 0.9, 1.20, -1.4, -1.0, 0.12, -0.10],
    [BACKCUT, 0, 2.0, 2.8, -1.4, 0.12, 0.06],
    [BACKCUT + 0.05, 1.7, 1.28, 0.6, -1.25, 0.12, -0.06],
    [cue("mix 3 elephant's", 0), 2.4, 1.22, 1.4, -1.15, 0.12, 0.08],
    [cue('mix 3 end', -0.9), 0.85, 0.94, 0, 0.0, 0.087, 0],
    [half(8), 0, 0.96, 0, -0.1, 0.087, -0.05],
    [cue('mix 4 first', -0.3), 1.6, 1.06, -0.75, -0.1, 0.10, -0.07],
    [MACRO.off - 0.3, 0.1, 1.0, 0.4, 0, 0.09, 0.06],
    [SIX, 1.8, 0.94, 0, 0, 0.087, -0.03],
    [SIX + 1.85, 2.0, 1.10, 1.5, -0.35, 0.10, 0.06],
    [cue('mix 5 The same', 0), 2.4, 1.06, 0.4, -0.5, 0.12, -0.07],
    [RESULT - 0.2, 1.8, 1.02, 0.9, -0.6, 0.12, 0.08],
    [LIFTS - 0.15, 0.65, 1.0, 10.0, -0.4, 0.08, -0.10],
    [LIFTS + 0.38, 0.55, 1.8, 13.6, -1.0, 0.06, -0.16],
    [half(9), 0, 1.02, 0.3, -0.35, 0.10, 0.06],
    [CELLDOWN[23]!.down, 2.4, 1.05, 0, -0.35, 0.12, -0.05],
    [ON - 0.2, 1.5, 0.96, 0, 0.35, 0.075, 0.04],
    // Two sentences: the first one near, then both, then the one that is changed.
    [half(10), 0, 1.30, -4.3, 0.2, 0.09, 0.10],
    [cue('swap 0 what'), 2.4, 1.24, -4.1, 0.2, 0.085, 0.04],
    [SECOND_AT, 1.3, 0.93, 0, 0.05, 0.085, 0],
    [cue('swap 1 We ask', -0.1), 1.8, 0.96, 0.4, 0.0, 0.09, -0.04],
    [cue('swap 2', -0.2), 1.6, 1.10, 2.2, -0.05, 0.085, 0.07],
    [cue('swap 2 Its value', -0.3), 1.4, 0.94, 0, -0.15, 0.10, -0.04],
    [cue('swap 2 The translator', -0.2), 1.8, 1.20, 3.4, 0.5, 0.07, -0.05],
    [cue('swap 3', -0.1), 1.6, 0.92, -0.2, 0.0, 0.085, 0.04],
    [IN - 0.2, 1.4, 1.02, -0.9, -0.2, 0.10, -0.06],
    [cue('swap 3 Nothing', -0.2), 1.5, 1.12, -2.8, -0.1, 0.10, 0.06],
    [cue('swap 3 elephant still', -0.3), 1.6, 1.26, -4.6, -0.1, 0.095, 0.10],
    [cue('swap 3 What', -0.4), 3.4, 1.20, -4.2, 0.8, 0.075, -0.05],
    [TREE2 - 0.6, 1.6, 1.22, -3.9, 0.6, 0.07, -0.03],
    [WAY2, 1.4, 0.96, 1.6, 0.0, 0.085, -0.05],
    [IN2 + 0.3, 1.5, 1.06, 2.0, -0.15, 0.10, 0.06],
    [NOSE - 0.5, 1.5, 1.18, 3.6, 0.6, 0.07, -0.04],
    [cue('swap 6', -0.6), 1.5, 0.92, 0, 0.05, 0.085, 0],
    // The cut, in the frame of the hook, and what the other six do.
    [half(11), 0, 1.26, 0.4, -1.2, 0.12, -0.06],
    [SLAM2 - 0.62, 0.55, 1.9, -0.9, -2.2, 0.14, -0.10],
    [SLAM2 + 0.16, 0.42, 0.80, 0, 0.6, 0.072, -0.04],
    [cue('cut 0 Nothing', -0.3), 1.6, 1.16, 1.4, -0.9, 0.11, 0.07],
    [cue('cut 0 end', -0.5), 0.5, 2.3, -0.9, -2.4, 0.13, 0],
    [half(12), 0, 2.2, -3.9, -1.9, 0.12, 0.06],
    [cue('cut 1', -0.08), 1.0, 0.90, 0, 0.25, 0.08, 0],
    [DEAL + 0.6, 2.0, 0.94, 0.1, 0.1, 0.085, 0.05],
    [POUR - 0.2, 1.6, 1.06, 1.2, -0.5, 0.12, -0.06],
    [RISES, 1.8, 0.96, -0.2, 0.3, 0.08, 0.04],
    [USUAL + 0.4, 2.6, 1.02, -0.8, 0.5, 0.075, 0.02],
    // The frame of the head as a thing, its 49 connections, and up to the 96.
    [half(13), 0, 0.72, 0, 0.2, 0.05, -0.16],
    [HEAD - 0.4, 2.2, 0.98, 0, 0.25, 0.05, -0.05],
    [LEARNED - 0.2, 4.2, 1.05, 0, 0.35, 0.05, 0.09],
    [half(14), 0, 1.06, 0.3, 2.4, 0.05, -0.08],
    [ARCS - 0.1, 2.9, 1.04, 0.6, 2.6, 0.05, 0.05],
    [N49, 1.6, 1.02, 0.4, 2.4, 0.05, -0.02],
    [UP - 0.1, 0.9, 0.80, 0, 6.0, -0.02, 0],
    // Near on each of the three arches, with the step in its light, and through the last one.
    // All three doors in one frame, from the left to the right, and through the last one.
    [half(16), 0, 0.92, -0.6, 0.45, 0.055, -0.07],
    [cue('recap 0', 0.1), 5.5, 1.0, -0.2, 0.45, 0.055, -0.03],
    [RECAP.lit[1]! - 0.3, 4.0, 1.03, 0.15, 0.40, 0.055, 0.03],
    [RECAP.lit[2]! - 0.2, 3.0, 1.06, 0.4, 0.35, 0.055, 0.06],
    [RECAP.through + 0.1, 0.9, 3.4, 5.6, -0.9, 0.05, 0],
    [half(17), 0, 1.10, 0, 0.0, 0.087, 0.0],
    [cue('recap 2', 0), 1.7, 1.08, 0.4, -0.15, 0.095, 0.03],
    [ANSWERS, 1.6, 1.0, 0.2, 0.0, 0.09, -0.02],
    [NOSE2 + 0.2, 2.6, 0.92, 0, 0.1, 0.087, 0],
]
/** What shakes the camera: each block that lands, and the shutter. */
const SHAKES: readonly (readonly [number, number])[] = [...LAND.map((at, i) => [at, i === 1 || i === 4 ? 0.045 : 0.022] as const), [SLAM, 0.16], [EIGHT, 0.05], [SLAM2, 0.14], [DOWN, 0.03]]
export function GLIDE(t: number): { k: number; x: number; z: number; tilt: number; turn: number } {
    let v: readonly number[] = KEYS[0]!.slice(2)
    for (const [at, seconds, ...to] of KEYS.slice(1)) { const u = seconds === 0 ? (t >= at ? 1 : 0) : go(t, at, seconds); if (t < at) break; v = v.map((a, i) => lerp(a, to[i]!, u)) }
    const shake = (w: number) => SHAKES.reduce((s, [at, big]) => { const d = t - at; return d > 0 && d < 0.8 ? s + big * Math.exp(-d * 8) * Math.sin(d * w) : s }, 0)
    return { k: v[0]! / 0.94, x: v[1]! + shake(71), z: v[2]! + shake(58), tilt: v[3]!, turn: v[4]! }
}
/** How much the shadows on the cloth are like ink in water, while one becomes another. */
const FLOWS: readonly (readonly [at: number, seconds: number, size: number])[] = [[RIDDLE.pick + 0.05, 1.3, 0.9], [cue('hook 4 writes', 0.3), 1.2, 0.6], [cue('same 2 no trunk', -0.1), 1.2, 0.28], [AGAIN + 0.2, 1.0, 1], [PICKS + 0.4, 1.3, 0.55], [cue('swap 2 writes', -0.1), 1.2, 0.8], [cue('swap 3 What', -0.2), 1.0, 0.6], [TREE2, 1.2, 0.9], [NOSE - 0.1, 1.4, 1], [SLAM2 + 1.5, 1.2, 0.9], [USUAL, 1.3, 0.55]]
export const FLOW = (t: number): number => FLOWS.reduce((v, [at, s, size]) => { const u = (t - at) / s; return u > 0 && u < 1 ? Math.max(v, size * Math.sin(Math.PI * u) ** 1.5) : v }, 0)
