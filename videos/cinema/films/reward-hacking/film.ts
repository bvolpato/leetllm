import { cinema } from '../../kit'
import { answers } from './scenes/answers'
import { fire } from './scenes/fire'
import { hide } from './scenes/hide'
import { line } from './scenes/line'
import { nights } from './scenes/nights'
import { steps } from './scenes/steps'
import { walk_ } from './scenes/walk'
import { window_ } from './scenes/window'
import timing from './timing.json'

export default cinema({
    title: 'The Boat That Refused to Win',
    description: 'A judge at a window, a boat that breaks its record each night, and nine steps to the left.',
    timing, bloom: 0, background: '#060505', sceneFade: 'cut',
    scenes: { fire, window: window_, nights, steps, line, answers, walk: walk_, hide },
})
