import { cinema } from '../../kit'
import { filed } from './scenes/filed'
import { flash } from './scenes/flash'
import { front } from './scenes/front'
import { knock } from './scenes/knock'
import { look } from './scenes/look'
import { pay } from './scenes/pay'
import { raise } from './scenes/raise'
import { street } from './scenes/street'
import timing from './timing.json'

export default cinema({
    title: 'Why AI Lies With Confidence',
    description: 'A boom town of perfect house fronts stands through every test that you can make from the street. Then somebody looks up one name.',
    timing, bloom: 0.08, background: '#d8bd90',
    scenes: { front, filed, raise, street, flash, look, pay, knock },
})
