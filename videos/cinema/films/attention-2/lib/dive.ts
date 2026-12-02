// A shot that goes into the stage: when it starts and ends, and how long its ways in and out are. 1 is in.
import { clamp, smoothstep } from 'vizmatic/stage'

export interface Dive { on: number; in: number; off: number; out: number }
export const dive = ({ on, in: a, off, out: b }: Dive, t: number): number => Math.min(a > 0 ? smoothstep(clamp((t - on) / a)) : t >= on ? 1 : 0, b > 0 ? 1 - smoothstep(clamp((t - off) / b)) : t < off ? 1 : 0)
