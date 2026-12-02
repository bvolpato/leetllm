// The poster: the one bead that burns, the gongs that nobody sees clearly from there, and the question.
import { film, text } from 'vizmatic/stage'
import { FONT } from '../../kit'
import { beadAt } from './lib/bench'
import { hall, LENGTH } from './lib/hall'
import { angleOf } from './scenes/blame'
import { HOME, R } from './scenes/turn'

export default film({ width: 1920, height: 1080, fps: 30, background: '#e8ecee', bloom: 0.2 }, (s) => {
    const lean = angleOf(496, 1), home = beadAt(R, lean, HOME)
    s.add(hall({
        from: LENGTH - 60, to: LENGTH - 11, sunPower: 4, lens: 2350, aperture: 0.006, exposure: 0.75, gongs: {}, haze: 0.2,
        macro: { rods: [{ at: R, lean: () => lean, stand: false }], beads: [{ rod: 0, place: () => HOME, heat: () => 1 }], axle: 0.24, sunlight: 0.25 },
        eye: [home[0] - 0.04, home[1] - 0.42, home[2] - 0.17], target: [home[0] - 0.085, home[1], home[2] + 0.02], focus: home,
    }))
    s.add(text('Who is\nto blame?', { size: 250, font: FONT.heart, color: '#fdf6ea', anchor: 'left', tracking: -0.015, leading: 0.98 } as never).at(-860, -120))
    s.wait(1)
})
