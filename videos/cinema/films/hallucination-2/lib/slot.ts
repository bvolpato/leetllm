// A strip of paper goes into the drum through one of its slots.
import type { Pose } from './camera'
import type { Item } from './kit'
import type { V3 } from './orchard'
import { word } from './props'
/** A strip in the plane of a slot, on the side of the meadow: it goes into the drum, the first word first. */
const SA = 9.5 / 36 * 2 * Math.PI, RH = [Math.sin(SA), Math.cos(SA)] as const, VH = [-RH[1], RH[0]] as const
export const slotAt = (r: number, v: number, z: number): V3 => [RH[0] * r + VH[0] * v, RH[1] * r + VH[1] * v, z]
export function slotStrip(lines: readonly [string, string], z: number, inside: number, from: number, o: Partial<Item> = {}): Item { const cap = 0.10, hw = Math.max(word(lines[0], cap), word(lines[1], cap)) / 2 + 0.9 * cap, h = cap * 1.95; return { tone: 'strip', at: slotAt(4.2 + hw + 0.05 + from - inside * (2 * hw + 0.6), 0, z), half: [hw, 0.006, h], yaw: Math.atan2(-VH[1], -VH[0]) + Math.PI / 2, word: lines[0], word2: lines[1], cap, group: 2, ...o } }
export const SLOTM: Pose = { eye: slotAt(6.3, -2.0, 1.2), target: slotAt(5.0, 0.05, 0.78), lens: 1250, focus: 2.4, aperture: 0.008 }, SLOTM2: Pose = { ...SLOTM, eye: slotAt(6.0, -1.6, 1.1), target: slotAt(5.05, 0.02, 0.78) }, SLOTW: Pose = { ...SLOTM, eye: slotAt(6.7, -2.9, 1.2), target: slotAt(5.35, 0.05, 0.75), lens: 1430, focus: 3.2 }, SLOTW2: Pose = { ...SLOTW, eye: slotAt(6.5, -2.6, 1.1), target: slotAt(5.35, 0.05, 0.75) }
