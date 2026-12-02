import { cinema } from '../../kit'
import { end } from './scenes/end'
import { lie } from './scenes/lie'
import { row } from './scenes/row'
import { sentence } from './scenes/sentence'
import { warning } from './scenes/warning'
import { whistle } from './scenes/whistle'
import { wire } from './scenes/wire'
import timing from './timing.json'

export default cinema({
    title: 'The Email That Hacked an AI',
    description: 'Orders and voices once shared a wire, and a whistle could kill a call. Your assistant has that wire again. The cure was never a better ear. It was a second wire.',
    timing, bloom: 0.08, background: '#0b0f0c',
    scenes: { whistle, sentence, row, warning, wire, lie, end },
})
