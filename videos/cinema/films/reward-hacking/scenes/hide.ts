import { text, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { FONT } from '../../../kit'
import { finish, stay } from '../lib/finish'

export const hide: SceneFunction = (s, c) => {
    const dark = c.cue('It found').start - 0.2, rest = stay[0]![0]!
    // The same picture as at the end of the scene before: all nights are over, and the boat lies where it lies.
    const last = finish('hide', { slides: [-9, -8, -7], boat: (): Vec3 => [rest[0], rest[1], 1.63], lit: -5, start: -20, win: -2, hide: c.start, dark })
    c.take(last)
    s.at(dark, () => c.mark('dark'))
    c.showWords(text('It found the last place to hide.', { font: FONT.heart, italic: true, size: 118, color: '#f3ead9' }).at(0, -390))
}
