// The poster: the die on its edge, and two words.
import { dynamic, film } from 'vizmatic/stage'
import { Node, haze, heartItalic, vignette } from '../../kit'
import { cast, under } from './lib/cast'
import { UPRIGHT, dieAt, form } from './lib/die'
import { GOLD, HOT, ICE, ICE_LIGHT, behind, pane } from './lib/glass'
import { BELOW } from './lib/light'
import { qaxis } from './lib/math'

export default film({ width: 1920, height: 1080, fps: 30, background: '#020308', bloom: 0.26 }, (s) => {
    s.add(dynamic((t) => {
        const Y = UPRIGHT(1), O = UPRIGHT(0), a = 57 * Math.PI / 180, xe = (Y.h - O.h) / (2 * Math.sin(a)), ze = (Y.h + O.h) / (2 * Math.cos(a)), b = Math.atan2(xe, ze)
        const die = dieAt(form(0.8, 1), { at: [-xe * Math.cos(b) + ze * Math.sin(b), 0, xe * Math.sin(b) + ze * Math.cos(b)], q: qaxis([0, 1, 0], b), light: 1.15, tint: (i) => (i === 0 ? ICE_LIGHT : undefined), glow: (i) => (i < 2 ? 1.35 : 0.5) })
        const out: Node[] = [...behind(t, { lamp: 0.2 }), haze(-620, -90, 840, GOLD, 0.62), haze(620, -90, 840, ICE, 0.62), haze(-300, -90, 460, GOLD, 0.3), haze(300, -90, 460, ICE, 0.3)]
        out.push(cast('poster', t, { eye: under(0, 0, 6, 3180, [10, -92]), lights: BELOW, dice: [die], blur: 0.1 }), ...pane(0, -60, 0.5), vignette(0.6))
        out.push(heartItalic('Who rolled?', 0, 392, 190, HOT).glow(26, GOLD))
        return out
    }))
    s.wait(1)
})
