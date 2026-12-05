// Where the camera stands, who is in the room, and what the clock of the voice says.
import type { SceneClock, Vec3 } from 'vizmatic/stage'
import type { Pose } from './shot'
import type { Said } from './voice'

/** The first frame: the mouth of linen, and two heads over the far edge. */
export const FIRST: Pose = { eye: [0, -16.5, 10.4], target: [0, 0, 2.9], lens: 1400, focus: 17.4, aperture: 0.14, center: [0, 80] }
export const COPY: Pose = { eye: [0.9, -18.2, 11.0], target: [0.7, 0, 2.2], lens: 1400, focus: 19, aperture: 0.15, center: [0, 70] }
export const STREET: Pose = { eye: [-3, -29, 25], target: [2, 36, 0], lens: 1220, focus: 60, aperture: 0.05, center: [0, -70] }
export const TURN: Pose = { eye: [0.05, -6.5, 1.60], target: [0.12, 1.0, 1.72], lens: 1640, focus: 6.4, aperture: 0.010 }
export const SEAT: Pose = { eye: [0.0, -6.45, 3.86], target: [0.1, -0.4, 1.12], lens: 1500, focus: 3.6, aperture: 0.0016, center: [0, -62] }
export const ROUND = [{ at: [-0.42, -0.28], yaw: Math.PI + 0.1, bend: 0.5 }, { at: [0.62, -0.30], yaw: Math.PI - 0.2, bend: 0.42 }, { at: [-1.35, -0.75], yaw: Math.PI / 2, bend: 0.25 }] as const
export const WASH = [{ at: [0.66, 2.95], yaw: 0.45, bend: 0.22, basin: true }, { at: [1.80, 2.45], yaw: 0.75, bend: 0.16, basin: true }, { at: [-0.90, 3.05], yaw: -0.30, bend: 0.2, basin: true }] as const

/** The start of a word of a beat, in seconds of the film. `n` is which one, when the beat has it more than one time. */
export function word(c: SceneClock, beat: number, w: string, n = 0, edge: 'start' | 'end' = 'start'): number {
    const found = c.words(beat).filter((x) => x.text.toLowerCase().replace(/[^a-z0-9-]/g, '') === w)[n]
    if (!found) throw new Error(`no word "${w}" in beat ${beat}`)
    return found[edge]
}
/** The takes of a scene, as the cloth says them. */
export const takes = (c: SceneClock, id: string, only?: readonly number[]): Said[] => c.beats.map((b, i) => ({ take: `${id}-${i}`, at: b.start })).filter((_, i) => !only || only.includes(i))
/** A place of a pose moved. */
export const moved = (p: Pose, d: Vec3, more: Partial<Pose> = {}): Pose => ({ ...p, eye: [p.eye[0] + d[0], p.eye[1] + d[1], p.eye[2] + d[2]], ...more })
