// The path of the film on a bar of dark enamel at the top: three questions, and the one that is now gives light. They come from the three steps before the gate.
import { group, rect, text, textWidth, Node, polyPath, type Vec } from 'vizmatic/stage'
import { view } from './hook'
import { clamp, cue, go, lerp, row, smooth } from './times'
import { KNOLL, R } from './year'

const PARTS = ['map.one', 'map.two', 'map.three'] as const, SIZE = 44, PAD = 34, GAP = 46, Y = -500
export const STRIP_ON = row('map.three').on + 1.15
const widths = (): number[] => PARTS.map((p) => textWidth(row(p).text, SIZE, { font: 'sans', weight: 700 }) + PAD)
/** Where a place of the world is on the picture. */
function project(p: readonly [number, number, number], t: number): [number, number, number] { const v = view(t), f = [0, 1, 2].map((k) => v.target[k]! - v.eye[k]!), l = Math.hypot(...f as [number, number, number]), F = f.map((q) => q / l), r = [F[1]!, -F[0]!, 0], rl = Math.hypot(r[0]!, r[1]!), X = r.map((q) => q / rl), U = [X[1]! * F[2]! - X[2]! * F[1]!, X[2]! * F[0]! - X[0]! * F[2]!, X[0]! * F[1]! - X[1]! * F[0]!], d = [0, 1, 2].map((k) => p[k]! - v.eye[k]!), dot = (a: readonly number[]) => a[0]! * d[0]! + a[1]! * d[1]! + a[2]! * d[2]!, z = dot(F); return [dot(X) / z * v.lens, -dot(U) / z * v.lens, v.lens / z] }
const ends = (): readonly [number, number][] => [[cue('likely 0') - 0.1, cue('points 0') - 0.1], [cue('points 0') - 0.1, cue('source 0') - 0.1], [cue('source 0') - 0.1, cue('recap 0') - 0.1]]
export function strip(t: number): Node[] {
    if (t < STRIP_ON - 0.1 || t > cue('recap 3') - 0.2) return []
    const w = widths(), all = w.reduce((p, q) => p + q) + GAP * 2, out: Node[] = [], come = go(t, STRIP_ON + 1.02, 0.35), off = 1 - go(t, cue('recap 3') - 0.6, 0.4)
    out.push(rect(all + 26, 62, { radius: 13, fill: '#08110f', stroke: '#b9c0c4', width: 2 }).at(0, Y).opacity(0.86 * come * off))
    let x = -all / 2
    PARTS.forEach((id, i) => {
        const cx = x + w[i]! / 2, u = smooth(clamp((t - STRIP_ON - 0.12 * (2 - i)) / 0.75)), now = ends()[i]!, lit = t > now[0] && t < now[1]; x += w[i]! + GAP
        const from = project([0, -R + 10.0 - 0.92 * i, KNOLL - 1.11 + 0.38 * i - 0.19], Math.min(t, STRIP_ON + 1)), k0 = 0.155 * from[2] / 0.715, px = lerp(from[0], cx, u), py = lerp(from[1], Y, u) - 60 * Math.sin(Math.PI * u), size = lerp(k0, SIZE, u)
        if (lit) out.push(rect(w[i]!, 50, { radius: 9, fill: '#f6b23c', stroke: null }).at(cx, Y).opacity(off))
        out.push(text(row(id).text, { size: 60, font: 'sans', weight: 700, color: lit ? '#14171c' : u < 0.5 ? '#ffd58a' : '#dfe4e6', anchor: 'center', align: 'center' }).at(px, py + 1).scale(size / 60).opacity(Math.min(1, Math.max(0, (t - STRIP_ON + 0.1) * 8)) * off))
        if (i < 2) out.push(new Node(polyPath([[0, -8], [10, 0], [0, 8]] as Vec[])).stroke('#8d979c', 5).at(cx + w[i]! / 2 + GAP / 2 - 5, Y).opacity(come * off))
    })
    return [group(...out)]
}
