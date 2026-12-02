import { cinema } from '../../kit'
import { ask } from './scenes/ask'
import { end } from './scenes/end'
import { flip } from './scenes/flip'
import { hook } from './scenes/hook'
import { mix } from './scenes/mix'
import { split } from './scenes/split'
import { stakes } from './scenes/stakes'
import { stones } from './scenes/stones'
import { turn } from './scenes/turn'
import timing from './timing.json'

export default cinema({
    title: "How a Word Decides Where to Look",
    description: "Each word asks a question, every other word offers a label, and the match decides how much of it to copy.",
    timing,
    // The night makes its own bloom, in plain light.
    bloom: 0,
    scenes: { hook, stakes, stones, ask, split, mix, flip, turn, end },
})
