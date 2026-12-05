import { registerFont } from 'vizmatic/stage'
const font = (name: string) => new URL(`../assets/fonts/${name}`, import.meta.url)
/** The letters on a bell, and what a hand writes. */
export const CAPITALS = registerFont('capitals', font('OldStandard-Bold.ttf')), HAND = registerFont('hand', font('HomemadeApple-Regular.ttf'))
