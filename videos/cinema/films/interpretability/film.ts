import { cinema } from '../../kit'
import './lib/truth'
import { card } from './scenes/card'
import { ear } from './scenes/ear'
import { end } from './scenes/end'
import { turn } from './scenes/turn'
import { twenty } from './scenes/twenty'
import { voice } from './scenes/voice'
import { water } from './scenes/water'
import { wires } from './scenes/wires'
import timing from './timing.json'

export default cinema({
    title: 'This Card Is Wrong',
    description: 'A wire inside an AI rings for the Golden Gate Bridge in six languages, so somebody hangs a card on it. Then they play the wire.',
    timing, bloom: 0.05, background: '#e4e7e9',
    credit: 'Photographs: dog Dirk Vorderstraße, CC BY 2.0, Lisbon Jakub Hałun, CC BY 4.0\nBird Gary Eslinger / USFWS, CC BY 2.0, Mike Budd / USFWS, public domain (cut out, changed)',
    scenes: { card, water, wires, ear, voice, twenty, turn, end },
})
