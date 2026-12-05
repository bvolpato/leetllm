// The strip: the three questions, and which one we answer.
import { Node, rect, text } from 'vizmatic/stage'
import { circle } from './draw'

const PARTS = ['1 What does it change?', '2 Which way?', '3 How far?'], size = 44, gap = 46
let made_: Node[][] | null = null
const texts = (): Node[][] => (made_ ??= PARTS.map((p) => [0, 1].map((on) => text(p, { size, font: 'sans', weight: 700, color: on ? '#ffd98a' : '#c6cdd8', anchor: 'center', align: 'center' }))))
const wide = (): number[] => texts().map((m) => m[0]!.bounds().width)
/** `now` is the part that is lit (or -1), `ring` how much of the way back from 3 to 2 is closed. */
export function strip(now: number, a = 1, ring = 0, both = false): Node[] {
    if (a < 0.01) return []
    const ws = wide(), all = ws.reduce((p, q) => p + q, 0) + gap * 2 + 3 * 34, g = new Node().at(0, 12).opacity(a)
    g.add(rect(all + 56, 76, { radius: 0, fill: '#0b0f15', stroke: null }).at(0, -514))
    let x = -all / 2
    const mid: number[] = []
    PARTS.forEach((_, i) => { const on = i === now || (both && i > 0); g.add(circle(9, { fill: on ? '#ffc14d' : '#5b6470', stroke: null }).at(x + 10, -508), texts()[i]![on ? 1 : 0]!.clone().at(x + 34 + ws[i]! / 2, -508)); if (on) g.add(rect(ws[i]!, 4, { fill: '#ffc14d', stroke: null }).at(x + 34 + ws[i]! / 2, -480)); mid.push(x + 34 + ws[i]! / 2); x += ws[i]! + 34 + gap })
    if (ring > 0.01) { const from = mid[2]!, to = mid[1]!, y = -466, e = from + (to - from) * ring; g.add(rect(Math.abs(from - e), 5, { radius: 2, fill: '#ffc14d', stroke: null }).at((from + e) / 2, y)); if (ring > 0.97) g.add(rect(5, 14, { fill: '#ffc14d', stroke: null }).at(to, y - 6)) }
    return [g]
}
