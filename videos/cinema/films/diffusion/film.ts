import { cinema } from '../../kit'
import { hook } from './scenes/hook'
import { school } from './scenes/school'
import { lie } from './scenes/lie'
import { breath } from './scenes/breath'
import { word } from './scenes/word'
import { copy } from './scenes/copy'
import { turn } from './scenes/turn'
import { end } from './scenes/end'
import timing from './timing.json'

export default cinema({
    title: 'Nobody Drew This Cat',
    description: 'A machine that learned to see through mist is told a lie about a window that nobody has touched. It finds the cat. So does a machine that learned from other people.',
    timing, credit: 'Drawings: Quick, Draw! by Google, CC BY 4.0', bloom: 0.12, background: '#030605',
    scenes: { hook, school, lie, breath, word, copy, turn, end },
})
