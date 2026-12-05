// The check, two times: the same track, the same speed, the same stop. `tau` is the time from the last "=", and all that is
// before it is the same in both shots, frame for frame.
import type { Vec3 } from 'vizmatic/stage'
import { beatsOf, type Lapse } from './act'
import { faceAt } from './pass'
import { CHECK_US, LINE_FORGED, NEW, OLD, atWall, rowOf, signsOf, startOf } from './sums'
import { lin, soft } from './shot'
import { placed, type Placed, type Row } from './text'

export const TOP: Row = rowOf(LINE_FORGED, OLD)
/** The ten lines that are right, and the start of the last one, are the same in both checks. The order of the new row goes on from the old one. */
export const BOTTOM = (check: readonly string[]): Row => rowOf(check, NEW, 500)
const B = placed(BOTTOM(CHECK_US), 1), T = placed(TOP, 0)
export const before = (i: number) => B.filter((p) => p.x < startOf(i) - 0.2).length
const L10 = signsOf(BOTTOM(CHECK_US), 1, 10), old10 = signsOf(TOP, 0, 10), old5 = signsOf(TOP, 0, 5)
export const LAST = L10, OLD_SUM = old10.slice(-3), FORGED = old5.slice(-3)
/** Where our glove left a fibre. */
export const FIBRE: Vec3 = [FORGED[1]!.x + 0.10, FORGED[1]!.foot + 0.09, 1]
export const stopY = L10[L10.length - 1]!.x
const y5 = FORGED[1]!.x + 0.1, y10 = L10[2]!.x
/** When each sign of "275 + 13 =" is done. */
export const SAID = [-1.85, -1.55, -1.2, -0.95, -0.6, -0.3, 0] as const
const y = (tau: number) => y5 + (y10 - y5) * soft(tau, -3.5, -1.75) + (stopY - y10) * soft(tau, -2.0, 0.15)
/** The frame of the stop: both sums, the whole sign before them, and the back. */
export const STOP = { off: 1.38, behind: 1.16, ahead: -0.10, lens: 1400 }
export const trackCam = (tau: number) => { const p = atWall(y(tau), STOP), yy = y(tau), rush = Math.sin(Math.PI * lin(tau, -3.5, -1.75)); return { eye: [p.eye[0] + 0.9 * rush, p.eye[1] - 0.6 * rush, p.eye[2]] as Vec3, target: [p.target[0] + 0.5 * rush, p.target[1] + 3.6 * rush, p.target[2]] as Vec3, lens: p.lens!, focus: [faceAt(yy, 1.5), yy - 0.15, 1.5] as Vec3, aperture: 0.005 } }
/** Lines 6 to 9 come under the camera as it flies, and then the last one, sign by sign, with the voice. */
export function trackLapse(at: number): Lapse {
    const fly = B.filter((p) => p.x > startOf(6) - 0.2 && p.x < startOf(10) - 0.2), signs: Placed[] = [...fly, ...L10.slice(0, 7)]
    // Each one is done when the camera is there.
    const when = (p: Placed) => { let a = -3.6, b = -1.5; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (y(m) < p.x - 0.25) a = m; else b = m } return a }
    const times = [...fly.map((p) => at + Math.min(when(p), -2.02)), ...SAID.map((v) => at + v)]
    for (let i = 1; i < times.length; i++) times[i] = Math.max(times[i]!, times[i - 1]! + 0.004)
    return { signs, times, from: at - 3.6 }
}
void beatsOf
