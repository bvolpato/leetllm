import { cinema } from '../../kit'
import { hook } from './scenes/hook'
import { pieces } from './scenes/pieces'
import { press } from './scenes/press'
import { times } from './scenes/times'
import { seam } from './scenes/seam'
import { bill } from './scenes/bill'
import { end } from './scenes/end'
import timing from './timing.json'

export default cinema({
    title: 'AI Cannot Read',
    description: 'A model never gets your letters. It gets numbered pieces that somebody cut by counting, and the cut decides what it can see and what a language costs.',
    timing, bloom: 0.06, background: '#040303',
    scenes: { hook, pieces, press, times, seam, bill, end },
})
