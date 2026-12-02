import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { easeOut, label, part } from '../../../kit'
import { F } from '../lib/model'
import { CELL, facet, facets } from '../lib/facets'
import { path } from '../lib/path'
import { well } from '../lib/well'

export const lens: SceneFunction = (s, c) => {
    const many = c.cue('A hundred and fifty'), shines = c.cue('The last lamp'), best = c.cue('The brightest'), down = c.cue('But a lens'), carried = c.cue('carried')
    const back = down.start - 0.15, cut = carried.end + 0.62, y0 = facet(0, 0)[1]
    // Near, over the words. Out to the barrel in its room. In again to the facet that blazes. Out, and a hand takes the pane.
    const cam = path([
        [c.start - 0.6, [-96, y0 - 40, -30], [-58, y0 + 6, 2], 2000], [many.start - 0.5, [20, y0 - 44, 10], [5, y0, 4], 2000],
        [many.end - 0.1, [170, -2640, 250], [40, 0, 10], 1500], [shines.start + 0.8, [140, -2540, 230], [30, 0, 5], 1500],
        [best.start + 0.15, [14, y0 - 56, 6], [0.5, y0, 0.2], 2100], [back - 0.1, [9, y0 - 50, 4], [0.5, y0, 0.2], 2100],
        [back + 0.85, [210, -1900, 110], [60, -560, -130], 1430], [back + 1.15, [200, -1890, 105], [55, -600, -130], 1430], [cut - 0.34, [5, -1610, 5], [1, -600, 1], 1500], [cut + 0.1, [4, -1607, 4], [1, -600, 1], 1500],
    ], 0.5)
    const pull = (t: number) => (t < back + 0.82 ? 0 : 60 * easeOut((t - back - 0.82) / 0.12) + 878 * part(t, back + 0.95, cut - 0.36))
    const glass = facets({
        ...cam, aperture: (t) => 1.2 + 5 * part(t, many.start, many.end) * (1 - part(t, shines.start + 0.8, best.start)) + 4 * part(t, back, back + 0.8) - 4.4 * part(t, back + 1.1, cut - 0.4), focus: (t) => (t > back ? Math.max(60, Math.abs(cam.eye(t)[1] - (y0 - pull(t)))) : cam.target(t)),
        lampZ: (t) => -560 + 560 * easeOut((t - shines.start + 0.1) / 2.2, 2), lamp: (t) => 0.55 + 0.75 * part(t, shines.start - 0.2, shines.start + 0.8) - 0.85 * part(t, best.start, best.start + 1.0) + 0.55 * part(t, back, back + 0.8),
        odds: (t) => easeOut((t - best.start) / 0.5) * (1 + 0.5 * Math.exp(-Math.max(0, t - best.start) * 2)) * (1 - 0.35 * part(t, back, back + 0.8)),
        hand: (t) => (t < back - 0.2 ? -1 : easeOut((t - back - 0.15) / 0.75, 2)), pull,
    })
    s.add(glass)
    s.at(many.start, () => c.mark('glitter'))
    s.at(shines.start, () => c.mark('rise'))
    s.at(best.start + 0.1, () => c.mark('blaze'))
    s.at(back + 0.82, () => c.mark('unhook'))
    s.at(cut + 0.1, () => c.mark('stairs'))
    // The odds, beside their facets.
    const rows: [number, number, number, number][] = [[0, 0, 0, 84], [1, -2, 1, 50], [-2, 2, 2, 50]]
    const labels = dynamic((t) => {
        const u = part(t, best.start + 0.35, best.start + 0.8) * (1 - part(t, back - 0.25, back - 0.02))
        if (u <= 0) return []
        return rows.flatMap(([col, row, k, size]) => {
            const p = facet(col, row), q = glass.spot([p[0], p[1], p[2] + CELL[1] * 0.5 + 0.25])
            return q ? [label(`${Math.round(F.facets[k]!.p * 100)}%`, q[0], q[1] - size * 0.42, size, k ? '#f0c489' : '#fff0d0').opacity(u)] : []
        })
    })
    s.add(labels)
    const shaft = well({
        eye: () => [0.35, 0.15, 91.5], target: () => [0.1, 0.05, 0], lens: () => 1400, roll: (t) => 0.10 * (t - cut), hoop: () => 0.6, fire: () => 1.1,
        keeper: (t) => 84.6 - 1.9 * (t - cut), exposure: 1.35,
    })
    s.at(cut, () => { s.remove(glass, labels); s.add(shaft) })
}
