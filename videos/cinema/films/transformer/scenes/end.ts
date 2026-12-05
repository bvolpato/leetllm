import { fadeOut, solid3d, text, type SceneFunction } from 'vizmatic/stage'
import { FONT, clamp, easeOut, part } from '../../../kit'
import { glove } from '../lib/glove'
import { BRASS, chimneyMesh, coreMesh, flameMesh, flicker, fontMesh, part3d, plate, pose3d, rig3d, type Vec3 } from '../lib/lamp'
import { stand, wall } from '../lib/hoop'
import { windows } from '../lib/model'
import { GREEN, LAMP, outside } from '../lib/outside'
import { path } from '../lib/path'
import { well } from '../lib/well'
import { bright } from './turn'

const list = (f: (floor: number) => number) => Array.from({ length: 37 }, (_, i) => (i < 1 || i > 35 ? 0 : f(i)))
export const end: SceneFunction = (s, c, film) => {
    const guess = c.cue('guess the next word'), but = c.cue('But to get'), past = c.cue('look past it'), take = c.cue('So take the glass'), away = c.cue('glass away'), last = c.cue('The next word is all'), not = c.cue('It is not all')

    // ── Ride after ride ──
    // A train of hoops: slow, and then too fast to count.
    const way = (t: number) => { const u = Math.max(0, t - guess.start + 0.4); return 2.2 * (t - c.start) + 1.6 * u + 3.4 * u * u * u }
    const ride = well({
        eye: () => [0.26, 0.17, 30], target: () => [0.05, 0, 80], lens: () => 1080, roll: (t) => 0.06 * (t - c.start), train: 8,
        hoop: (t) => 33 + way(t), fire: (t) => 0.55 + 0.6 * part(t, guess.start, but.start), exposure: 0.44, shutter: 1 / 160,
    })
    s.add(ride)
    s.at(guess.start, () => c.mark('rides'))
    s.at(past.start, () => c.mark('past'))
    s.at(away.start, () => c.mark('away'))

    // ── Past the word ──
    const a = 0.92, d: Vec3 = [Math.cos(a), Math.sin(a), 0], r: Vec3 = [Math.sin(a), -Math.cos(a), 0]
    const on = (along: number, side: number, up: number): Vec3 => [LAMP[0] + d[0] * along + r[0] * side, LAMP[1] + d[1] * along + r[1] * side, LAMP[2] + up]
    const fly = path([[but.start - 0.3, on(34, -14, -6), on(150, -1, 1), 1500], [past.start - 0.9, on(62, -8, -5), on(152, 2, 0), 1500], [past.end + 0.4, on(118, 34, -4), on(236, -2, 0), 1450], [take.start + 0.2, on(124, 35, -4), on(238, -3, 0), 1450]], 0.5)
    const through = outside({ ...fly, tall: 34, beam: () => a, word: () => 0, on: () => 1, beyond: (t) => 0.12 + 1.2 * part(t, past.start - 0.4, past.end), shaft: 0.05, swell: () => 1 })
    s.at(but.start - 0.28, () => { s.remove(ride); s.add(through) })

    // ── The glass goes away ──
    const lift = (t: number) => 0.42 * Math.pow(clamp((t - away.start + 0.05) / 0.9), 1.8), green = (t: number) => part(t, away.start + 0.1, away.start + 0.7), cutA = away.end + 0.55
    const see = path([[take.start - 0.3, [-0.31, -0.94, 0.21], [0.05, 0, 0.114], 1750], [cutA, [-0.36, -1.02, 0.22], [0.055, 0, 0.118], 1750]], 2)
    const number26 = plate('26', 0.26)
    const macro = solid3d({
        ...see, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, samples: { film: 16, draft: 8 }, exposure: 1.15, sky: { top: '#171815', horizon: '#191914', ground: '#090908', strength: 0.5 },
        lights: (t) => [{ at: [0, 0, 0.18] as Vec3, reach: 1.1, color: '#ffc98e', strength: 1.1 * flicker(t, 1), size: 0.02, shadow: true, bounce: 0.04 }, { at: [0.02, -0.02, 0.20] as Vec3, reach: 0.9, color: GREEN, strength: 1.5 * green(t), size: 0.03, bounce: 0.04 }, { at: [-0.7, -0.5, 0.7] as Vec3, reach: 2.4, color: '#e6e2d4', strength: 0.30, size: 0.3 }, { at: [0.55, 0.55, 0.95] as Vec3, reach: 2.6, color: '#ffdcb8', strength: 0.8, size: 0.1, bounce: 0.02 }],
        aperture: 0.007, focus: [0, -0.02, 0.2],
    }).add(
        part3d(fontMesh, BRASS), part3d(flameMesh, { color: '#ffc26a', glow: (t: number) => 1.5 * flicker(t, 1), rough: 1, shadow: false }, (t) => pose3d({ scale: 0.98 + 0.03 * flicker(t * 1.3, 3) })),
        part3d(coreMesh, { color: GREEN, glow: (t: number) => 3.2 * green(t), rough: 1, shadow: false }, (t) => pose3d({ at: [0, 0, -0.145 * 0.7], scale: green(t) > 0.01 ? 1.7 : 0.001 })),
        part3d(chimneyMesh, { color: '#54300f', rough: 0.22, shadow: false, glow: 0.10, clear: () => 0.34 }, (t) => pose3d({ at: [0, 0, lift(t)] })),
        glove((t) => pose3d({ at: [0, 0, 0.30 + lift(t) + 0.25 * (1 - part(t, take.start - 0.3, away.start - 0.15))], turn: [0, 0, -0.12] }), 0.030),
        rig3d([wall(2.3, 16, -2.2, 2.2)], pose3d({ at: [0.1, -1.0, 0], turn: [0, 0, 0.13] })), ...stand(), part3d(number26.mesh, { color: '#100e0b', rough: 1, shadow: false }, pose3d({ at: [-0.26, 1.21, 0.405], turn: [Math.PI / 2, 0, 0.10] })),
    )
    s.at(take.start - 0.28, () => { s.remove(through); s.add(macro) })

    // ── Said and held ── The frame of the poster. The windows light again, and "islands" burns. Then dark, and the word.
    const near = cutA + 0.30, relight = near + 0.55, dark = c.beats[2]!.end + 0.85, climbs = dark + 0.95, island = climbs + 0.72
    const lamp = (t: number) => (t < near ? 0 : t < dark ? easeOut((t - near) / 0.06, 2) * (1 + 0.4 * Math.exp(-(t - near) * 4)) : t < island ? Math.max(0, 1 - (t - dark) / 0.1) : easeOut((t - island) / 0.07, 2) * (1 + 0.6 * Math.exp(-(t - island) * 3)))
    const held = (t: number) => 1 - clamp((t - dark) / 0.1)
    const far = path([[cutA, [10.4, -45, 79.5], [10.2, 0, 83.0], 1480], [film.end, [9.8, -42.5, 80.0], [9.8, 0, 83.0], 1480]])
    const tower = outside({
        ...far, beam: (t) => (t < climbs ? 1.02 : 1.19), word: (t) => (t < climbs ? 0 : 2), on: lamp, tall: (t) => (t < climbs ? 31 : 22), swell: () => 0.95,
        lit: (t) => list((f) => { const at = clamp((t - climbs) / (island - climbs)) * 36; return 0.22 * held(t) + (t > climbs ? (f <= at ? 0.7 : 0) + 2.8 * Math.exp(-((f - at) * (f - at)) / 10) * (t < island + 0.15 ? 1 : 0) : 0) }),
        rows: (t) => list((f) => (f < 25 ? 0 : bright(windows[f]!.p)) * easeOut((t - relight - (f - 25) * 0.16) / 0.12) * held(t) * (/^island/.test(windows[f]!.word) ? 0.75 + 0.45 * part(t, not.start - 0.1, not.start + 0.6) : 0.75)),
        tint: () => Array.from({ length: 37 }, (_, f) => (/^island/.test(windows[f]?.word ?? '') ? 1 : 0.3)),
    })
    for (let f = 25; f < 36; f++) s.at(relight + (f - 25) * 0.16, () => c.mark('row'))
    s.at(near, () => c.mark('an'))
    s.at(dark, () => c.mark('off'))
    s.at(climbs, () => c.mark('climb'))
    s.at(island, () => c.mark('island'))
    s.at(cutA, () => { s.remove(macro); s.add(tower) })
    const one = text('The next word is all it says.', { size: 62, font: FONT.heart, color: '#ffc46e', anchor: 'left' }).at(246, 250), two = text('It is not all it knows.', { size: 62, font: FONT.heart, color: '#6fe3b4', anchor: 'left' }).at(246, 330)
    c.showWords(one)
    c.showWords(two)
    s.at(dark - 0.12, () => s.play(fadeOut(one, { duration: 0.2 }), fadeOut(two, { duration: 0.2 })))
}
