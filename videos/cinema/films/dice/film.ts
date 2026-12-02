import { cinema } from '../../kit'
import { again } from './scenes/again'
import { answer } from './scenes/answer'
import { fence } from './scenes/fence'
import { heat } from './scenes/heat'
import { load } from './scenes/load'
import { safe } from './scenes/safe'
import { table } from './scenes/table'
import { turn } from './scenes/turn'
import { writeSounds } from './lib/hear'
import timing from './timing.json'

export default cinema({
    title: 'The Dice Inside Every Answer',
    description: 'The model gives a chance to each word. Something else throws the die. Why the same question can have two answers.',
    timing,
    // The scenes of this film were made for this fade. Render it with --fps 60: the throws are fast.
    sceneFade: 'picture',
    scenes: { answer, table, load, safe, heat, fence, turn, again: (s, c, film) => { again(s, c, film); writeSounds() } },
})
