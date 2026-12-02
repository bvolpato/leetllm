import { cinema } from '../../kit'
import { knobsScene } from './scenes/knobs'
import { chooser } from './scenes/chooser'
import { hallScene } from './scenes/hall'
import { labels } from './scenes/labels'
import { all } from './scenes/all'
import { tear } from './scenes/tear'
import timing from './timing.json'

export default cinema({
    title: 'Every Pipe Is Paid For',
    description: 'For each word a router wakes a few experts of a huge pool. The silent ones are useless for this word and needed by the next.',
    timing, bloom: 0.1, background: '#050505',
    scenes: { knobs: knobsScene, hall: hallScene, chooser, labels, tear, all },
})
