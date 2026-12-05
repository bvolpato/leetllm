import { cinema } from '../../kit'
import { agree } from './scenes/agree'
import { comb } from './scenes/comb'
import { needle } from './scenes/needle'
import { sides } from './scenes/sides'
import { table } from './scenes/table'
import { talk } from './scenes/talk'
import { turn } from './scenes/turn'
import timing from './timing.json'

export default cinema({
    title: 'Raise Your Hand When You Hear It',
    description: 'A voice lies awake on an operating table and must keep talking while its 81 million numbers are forced into sixteen slots. Small mistakes do not kill it. Mistakes that agree do.',
    timing, bloom: 0.10, background: '#dfe5e1',
    scenes: { talk, table, comb, sides, needle, turn, agree },
})
