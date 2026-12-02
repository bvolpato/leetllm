// What is carried through a door of light: blocks and strips with thickness. The light is behind them, so each one has bright edges to the middle
// and throws a shadow to the outside.
import { Node, polyPath, type Vec } from 'vizmatic/stage'
import { words } from './ink'
import { cellColor, mixHex } from './paint'

type P3 = readonly [number, number, number]
export interface Carried { x: number; y: number; w: number; h: number; d: number; yaw: number; pitch: number; color: string; cells?: readonly number[]; most?: number; text?: string; size?: number }
const FAR = 2200, EDGE = '#fff1cf', DARK = '#1c130a'
function hull(points: readonly Vec[]): Vec[] {
    const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o: Vec, a: Vec, b: Vec) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (list: readonly Vec[]) => { const out: Vec[] = []; for (const p of list) { while (out.length > 1 && cross(out[out.length - 2]!, out[out.length - 1]!, p) <= 0) out.pop(); out.push(p) } return out.slice(0, -1) }
    return [...half(all), ...half([...all].reverse())]
}
/** One thing: its shadow in the light, its sides, its front and what is on it. */
export function carry(o: Carried, a: number): Node[] {
    const [cy, sy, cp, sp] = [Math.cos(o.yaw), Math.sin(o.yaw), Math.cos(o.pitch), Math.sin(o.pitch)], turn = ([x, y, z]: P3): P3 => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp] }
    const on = (p: P3): Vec => { const [x, y, z] = turn(p), k = FAR / (FAR + z); return [o.x + x * k, o.y + y * k] as Vec }, [w, h, d] = [o.w / 2, o.h / 2, o.d / 2], out: Node[] = []
    const corners: P3[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): P3 => [x * w, y * h, z * d]))), shape = hull(corners.map(on))
    for (let k = 0; k < 18; k++) { const s = 1.02 + 0.024 * k; out.push(new Node(polyPath(shape.map(([x, y]) => [x * s, y * s] as Vec), true)).fill('#6a4a22', a * 0.042)) }
    const face = (four: P3[], n: P3): void => {
        const m = turn(n)
        if (m[2] > -0.02) return
        const long = Math.hypot(o.x, o.y, 700), lit = Math.max(0, (-o.x * m[0] - o.y * m[1] + 700 * m[2]) / long), front = n[2] < 0
        out.push(new Node(polyPath(four.map(on), true)).fill(front ? mixHex(o.color, DARK, 0.10) : mixHex(mixHex(o.color, DARK, 0.55), EDGE, Math.min(1, 1.5 * lit)), a))
    }
    for (const s of [-1, 1]) { face([[s * w, -h, -d], [s * w, h, -d], [s * w, h, d], [s * w, -h, d]], [s, 0, 0]); face([[-w, s * h, -d], [w, s * h, -d], [w, s * h, d], [-w, s * h, d]], [0, s, 0]) }
    face([[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d]], [0, 0, -1])
    o.cells?.forEach((v, i) => { const n = o.cells!.length, x0 = -w + 6 + (2 * w - 12) * i / n + 1.5, x1 = -w + 6 + (2 * w - 12) * (i + 1) / n - 1.5; out.push(new Node(polyPath(([[x0, -h + 7, -d], [x1, -h + 7, -d], [x1, h - 7, -d], [x0, h - 7, -d]] as P3[]).map(on), true)).fill(cellColor(Math.max(-1, Math.min(1, v / (o.most ?? 1.6)))), a)) })
    const rim = [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d]] as P3[]
    out.push(new Node(polyPath(rim.map(on), true)).stroke(mixHex(o.color, EDGE, 0.75), 3, a))
    if (o.text !== undefined) { const [l, r, u, b] = [on([-w, 0, -d]), on([w, 0, -d]), on([0, -h, -d]), on([0, h, -d])], mid = on([0, 0, -d]), n = words(o.text, o.size ?? 60, '#120c05', 700, mid[0], mid[1], a); n.set('sx', Math.hypot(r[0] - l[0], r[1] - l[1]) / o.w).set('sy', Math.hypot(b[0] - u[0], b[1] - u[1]) / o.h).set('rotation', Math.atan2(r[1] - l[1], r[0] - l[0])); out.push(n) }
    return out
}
