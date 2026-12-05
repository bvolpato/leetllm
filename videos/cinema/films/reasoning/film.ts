import { cinema } from '../../kit'
import { digit } from './scenes/digit'
import { look } from './scenes/look'
import { bigger } from './scenes/bigger'
import { ink } from './scenes/ink'
import { nobody } from './scenes/nobody'
import { sure } from './scenes/sure'
import { turn } from './scenes/turn'
import { prints } from './scenes/prints'
import timing from './timing.json'

const all = { digit, look, bigger, ink, nobody, sure, turn, prints }
export default cinema({
    title: 'Are You Sure?',
    description: 'A machine thinks on a wall, one sign at a time. Change one digit and it never notices. Ask if it is sure, and it says yes. Write the same words on its wall, and it finds the mistake.',
    timing: timing as never, bloom: 0, background: '#e8ecf0', scenes: all as never,
})
