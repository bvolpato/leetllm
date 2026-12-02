import type { SceneFunction } from 'vizmatic/stage'
import { part } from '../../../kit'
import { FLOOR, outside } from '../lib/outside'
import { path } from '../lib/path'

export const hook: SceneFunction = (s, c) => {
    // First the poster. On "We caught it" the fall to the window. Then out for "Outside", and in again for "Inside".
    const caught = c.cue('We caught it'), after = c.cue('the one after'), out = c.cue('Outside'), inside = c.cue('Inside'), lit = c.cue('already lit'), z = 33 * FLOOR
    const near = [0.62, -8.2, z + 0.10] as const, at = [-0.10, 0, z - 0.02] as const
    const cam = path([
        [0, [10.2, -45, 80], [10.0, 0, 83.4], 1480], [caught.start - 0.05, [9.4, -42, 81], [9.4, 0, 83.6], 1480],
        [after.start + 0.25, near, at, 2050], [out.start + 0.05, [0.55, -7.9, z + 0.08], at, 2080],
        [out.start + 1.75, [7.5, -27, 87.5], [24, 34, 91.5], 1330], [inside.start + 0.1, [8.0, -28, 87.5], [25, 34, 91.5], 1330],
        [lit.start - 0.25, near, at, 2050], [c.end + 1, [0.40, -7.2, z + 0.06], at, 2250],
    ])
    s.at(0.3, () => c.mark('sweep'))
    s.at(caught.start + 0.2, () => c.mark('fly'))
    s.at(after.start + 0.2, () => c.mark('lit'))
    s.at(out.start + 0.3, () => c.mark('fly'))
    s.at(inside.start + 0.5, () => c.mark('fly'))
    s.at(lit.start, () => c.mark('lit'))
    s.add(outside({
        ...cam, tall: 34, beam: (t) => 1.00 + 0.07 * (1 - Math.exp(-t * 0.9)),
        exposure: (t) => 1 + 0.35 * part(t, caught.start + 0.3, after.start) * (1 - part(t, out.start + 0.1, out.start + 1.2)) + 0.35 * part(t, inside.start + 0.5, lit.start),
        lit: () => Array.from({ length: 37 }, (_, f) => (f === 33 ? 0.6 : f > 0 && f < 36 ? 0.22 : 0)),
        inside: (t) => 0.5 + 0.5 * part(t, caught.start + 0.6, after.start + 0.3),
    }))
}
