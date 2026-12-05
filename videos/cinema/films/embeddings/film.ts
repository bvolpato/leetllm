import { cinema } from '../../kit'
import { deep } from './scenes/deep'
import { home } from './scenes/home'
import { made } from './scenes/made'
import { map } from './scenes/map'
import { rule } from './scenes/rule'
import { sea } from './scenes/sea'
import { turn } from './scenes/turn'
import { why } from './scenes/why'
import timing from './timing.json'

export default cinema({
    title: 'A Town in the Middle of the Sea',
    description: 'A machine that only read sentences knows roughly where cities are, and puts Plymouth in the open Atlantic.',
    timing,
    bloom: 0.05,
    background: '#0a1114',
    scenes: { sea, rule, map, deep, why, made, turn, home },
})
