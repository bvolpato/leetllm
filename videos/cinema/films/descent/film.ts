import { cinema } from '../../kit'
import { hook } from './scenes/hook'
import { stakes } from './scenes/stakes'
import { slope } from './scenes/slope'
import { stride } from './scenes/stride'
import { ravine } from './scenes/ravine'
import { turn } from './scenes/turn'
import { landing } from './scenes/landing'
import timing from './timing.json'

export default cinema({
    title: 'Walking Downhill in the Dark',
    description: 'An AI walks down a mountain that nobody has ever seen. It only feels the slope under its boots.',
    timing,
    scenes: { hook, stakes, slope, stride, ravine, turn, landing },
})
