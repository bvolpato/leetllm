// The light of the film. One lamp over the table, warm. The cold light comes from your side of the glass.
import type { Lights } from './cast'
import type { V } from './math'

export const LAMP: V = [3.4, 2.4, 1.35]
/** Seen from below. The sides are lit, so that the two flats beside an edge are not black. */
export const BELOW: Lights = {
    lamp: { at: [0, 0.6, 9], radius: 2.4, color: LAMP },
    windows: [
        { at: [2.9, 2.7, -7], a: [1.7, 0.25, 0], b: [-0.25, 1.7, 0], color: [0.34, 0.5, 0.82], panes: [2, 3] },
        { at: [8.5, 1.6, 3.2], a: [0, 2.4, 0], b: [0, 0, 2.2], color: [1.05, 0.72, 0.38], panes: [2, 2] },
        { at: [-8.5, -1.2, 3.0], a: [0, 3.0, 0], b: [0, 0, 2.0], color: [0.3, 0.46, 0.95], panes: [3, 2] },
        { at: [0, -9, 3], a: [4, 0, 0], b: [0, 0, 1.4], color: [0.18, 0.2, 0.3] },
    ],
    air: { top: [0.05, 0.04, 0.03], side: [0.028, 0.032, 0.05], low: [0.06, 0.085, 0.15] },
}
/** Over the table. */
export const ABOVE: Lights = {
    lamp: { at: [0.6, 1.2, 7.5], radius: 1.7, color: LAMP },
    windows: [
        { at: [-9, 2.6, 2.9], a: [0, 2.8, 0], b: [0, 0, 2.3], color: [0.26, 0.4, 0.82], panes: [2, 3] },
        { at: [9.5, 3.6, 2.5], a: [0, 2.6, 0], b: [0, 0, 1.9], color: [0.5, 0.33, 0.16], panes: [2, 2] },
        { at: [7, -8, 3.2], a: [1.6, 1.4, 0], b: [0, 0, 1.6], color: [0.3, 0.22, 0.13] },
        { at: [-1.2, -11, 4.6], a: [3.4, 0, 0], b: [0, 0, 3.0], color: [0.13, 0.19, 0.36], panes: [3, 2] },
    ],
    air: { top: [0.03, 0.028, 0.03], side: [0.02, 0.024, 0.04], low: [0.02, 0.03, 0.06] },
}
