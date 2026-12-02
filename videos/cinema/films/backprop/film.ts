import { cinema } from '../../kit'
import { one } from './scenes/one'
import { weeks } from './scenes/weeks'
import { pull } from './scenes/pull'
import { law } from './scenes/law'
import { blame } from './scenes/blame'
import { turn } from './scenes/turn'
import { hair } from './scenes/hair'
import timing from './timing.json'

export default cinema({
    title: 'Who Is to Blame?',
    description: 'The chain rule sends blame backward through the machine, and each part learns its own share in one sweep.',
    timing, bloom: 0.14, background: '#e8ecee',
    scenes: { one, weeks, pull, law, blame, turn, hair },
})
