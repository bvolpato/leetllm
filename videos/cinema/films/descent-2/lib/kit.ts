// A picture: what it is made of, when it opens, and its painters.
import type { Node } from './draw'
import type { View } from './land'
export type Painter = (t: number) => Node[]
export interface Pic { set: 'canyon' | 'basin' | 'row'; at: number; back?: Painter; front?: Painter }
/** The canyon from its mouth, along its floor: the start is high on the left wall, and the lowest place is down on the floor. */
export const AIR: View = { az: 18.6, el: 9, k: 34, a: 16, b: 12, z: 0, x: -40, y: 226 }
