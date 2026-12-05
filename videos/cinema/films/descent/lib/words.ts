// The few words that the film puts in the picture.
import { Node, fadeIn, fadeOut, text, type SceneClock, type Stage, type TextNode } from 'vizmatic/stage'
import { FONT, heart, heartItalic, label } from '../../../kit'

/** The warm color of the film is the lamp: you. The cold one is the mountain. */
export const WARM = '#ffc874', COLD = '#c3d6ff', PALE = '#f6f1e6'
type Anchor = 'left' | 'center' | 'right'
const shade = (node: TextNode, glow = 30): TextNode => node.glow(glow, '#05070d')
export const line = (value: string, x: number, y: number, size = 92, color = PALE, anchor: Anchor = 'center'): TextNode => shade(heart(value, x, y, size, color, anchor))
export const soft = (value: string, x: number, y: number, size = 92, color = WARM, anchor: Anchor = 'center'): TextNode => shade(heartItalic(value, x, y, size, color, anchor))
export const small = (value: string, x: number, y: number, size = 46, color = COLD, anchor: Anchor = 'center'): TextNode => shade(label(value, x, y, size, color, anchor))
export const number = (value: string, x: number, y: number, size = 150, color = PALE, anchor: Anchor = 'center'): TextNode => shade(text(value, { size, color, font: FONT.power, anchor, tracking: -0.01 }).at(x, y))
/** A word that is in the picture from one film time to another. */
export function word(s: Stage, c: SceneClock, node: Node, from: number, until: number | null, fade = 0.35): void {
    c.at(from - c.start, () => s.play(fadeIn(node, { duration: fade })))
    if (until !== null) c.at(until - c.start, () => s.play(fadeOut(node, { duration: 0.4 })))
}
