// The far world as plates: the town, and the firs with the street lamp, in the blue hour, in the morning and in the evening. look/plates.ts draws them.
import { image } from 'vizmatic/stage'
const at = (name: string) => image(new URL(`../plates/${name}.png`, import.meta.url).pathname, { width: 1920, height: 1080 })
export const PLATES = ['blue-far', 'blue-near', 'day-far', 'day-near', 'eve-far', 'eve-near'].map(at)
