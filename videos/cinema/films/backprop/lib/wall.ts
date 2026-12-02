// The far wall: a gong for each word. Twelve number words are near, a few plain ones stand for the other 50,245.
import { mesh3d, part3d, pose3d, type Node, type Part3D, type Vec3 } from 'vizmatic/stage'
import { gongs, type Hit } from './gong'
import { LENGTH } from './hall'

export const WORDS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE'] as const
export type Word = (typeof WORDS)[number]
// The even numbers climb from the left to the right.
export const PLACE: Record<Word, { x: number; z: number; r: number }> = {
    ONE: { x: -2.95, z: 2.75, r: 0.95 }, TWO: { x: -1.55, z: 1.5, r: 0.62 }, FOUR: { x: -0.3, z: 1.82, r: 0.55 }, SIX: { x: 0.85, z: 2.18, r: 0.49 }, EIGHT: { x: 1.9, z: 2.56, r: 0.44 }, TEN: { x: 2.85, z: 2.94, r: 0.4 }, TWELVE: { x: 3.7, z: 3.32, r: 0.36 },
    THREE: { x: 0.75, z: 1.0, r: 0.5 }, FIVE: { x: 1.85, z: 1.32, r: 0.46 }, SEVEN: { x: 2.85, z: 1.72, r: 0.42 }, NINE: { x: 3.72, z: 2.18, r: 0.38 }, ELEVEN: { x: -1.0, z: 3.5, r: 0.4 },
}
export const idx = (w: Word) => WORDS.indexOf(w)
// The odd ones hang behind: their ropes pass behind the gongs over them, also when those swing.
const BACK: readonly Word[] = ['THREE', 'FIVE', 'SEVEN', 'NINE']
export const near = (w: Word) => ({ word: w, at: [PLACE[w].x, BACK.includes(w) ? 0.3 : 0, PLACE[w].z] as Vec3, r: PLACE[w].r })
export const ALL = WORDS.map(near)
export const PLAIN = [[-4.14, 0.45, 1.35, 0.27], [-0.35, 0.45, 3.15, 0.3], [0.6, 0.45, 3.55, 0.36], [1.55, 0.45, 3.72, 0.28], [-3.9, 0.3, 3.75, 0.3], [4.15, 0.45, 1.2, 0.3], [0.0, 0.45, 0.55, 0.28]] as const
const { lathe, merge } = mesh3d
/** The gongs of the hall, as a layer between the shed and the machine. */
export const wallLayer = (o: { hits?: readonly Hit[]; rest?: number }, view: { camera: never; sun: (t: number) => Vec3; exposure: (t: number) => number; shutter?: number }): Node =>
    gongs({ name: 'wall', gongs: ALL, hits: [...(o.hits ?? [])], sway: 0.012, rest: o.rest ?? 0.8, behind: PLAIN, layer: { depth: LENGTH }, camera: view.camera, sun: view.sun, exposure: view.exposure, shutter: view.shutter, samples: 12 })
/** A rope before a gong, from the beam down to a hand. `pulled` is how far it is drawn. */
export function rope(w: Word, pulled: (t: number) => number, low = 0.75): Part3D {
    const { x, r } = PLACE[w], y = LENGTH - 0.9
    return part3d(merge([lathe([[0, 0], [0.014, 0], [0.014, 3.9], [0, 3.9]], { sides: 12 }), pose3d({})], [lathe([[0, -0.1], [0.022, -0.09], [0.026, 0], [0.02, 0.02], [0, 0.02]], { sides: 16 }), pose3d({})]), { color: '#8f7c5d', rough: 0.95, texture: (u, v) => 0.75 + 0.25 * Math.sin((v * 260 + u * 2) * Math.PI) }, (t) => pose3d({ at: [x + r * 0.25, y, low - 0.35 * pulled(t)] }))
}
