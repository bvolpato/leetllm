import { cinema } from '../../kit'
import { blank } from './scenes/blank'
import { hook } from './scenes/hook'
import { climb } from './scenes/climb'
import { night } from './scenes/night'
import { lens } from './scenes/lens'
import { floors } from './scenes/floors'
import { end } from './scenes/end'
import { turn } from './scenes/turn'
import timing from './timing.json'

export default cinema({
    title: 'The Machine That Guesses One Word',
    description: 'A lighthouse can only say one word at a time. Carry its lens down the stairs, and you find that it had the second word first.',
    timing,
    scenes: { hook, night, blank, lens, floors, climb, turn, end },
    bloom: 0.12,
    background: '#000000',
})
