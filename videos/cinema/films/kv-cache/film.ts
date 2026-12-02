import { cinema } from '../../kit'
import { again } from './scenes/again'
import { end } from './scenes/end'
import { full } from './scenes/full'
import { hook } from './scenes/hook'
import { racks } from './scenes/racks'
import { ring } from './scenes/ring'
import { same } from './scenes/same'
import { turn } from './scenes/turn'
import timing from './timing.json'

export default cinema({
    title: 'It Reads You Once',
    description: 'An AI reads each word of yours one time and casts a bell from it: a key and a value. From then on it believes the bell and not the word.',
    timing, bloom: 0.10, background: '#030404',
    scenes: { hook, again, same, ring, full, racks, turn, end },
})
