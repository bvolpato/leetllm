// What is on the glass, seen from your side: the dark behind it, dust and the marks of fingers, the cursor, the words.
import { circle, rect, linearGradient, radialGradient, text, type ColorInput, type FontFamily } from 'vizmatic/stage'
import { C, FONT, Node, TAU, alpha, blow, clamp, dots, easeOut, glyphs, haze, hash, lerp, mix, noise, part, strokes, type Vec } from '../../../kit'

/** The one warm color: what was said. The one cold color: what you bring, and the other answer. */
export const GOLD = '#ffc15a', HOT = '#fff0cf', ICE = '#8fc4ff', PALE = '#d6e6ff'
export const GOLD_LIGHT: [number, number, number] = [1, 0.7, 0.3], ICE_LIGHT: [number, number, number] = [0.36, 0.64, 1]

const ratios = new Map<string, { cap: number; mid: number }>()
/** How high a capital of a font is for a size of 1, and where its middle is. */
function capital(font: FontFamily): { cap: number; mid: number } {
    const key = String(font)
    let made = ratios.get(key)
    if (!made) {
        let y0 = Infinity, y1 = -Infinity
        for (const g of glyphs(text('H', { size: 200, font, color: '#fff' }))) for (const ring of g.path as unknown as { p: Float64Array }[]) for (let i = 1; i < ring.p.length; i += 2) { y0 = Math.min(y0, ring.p[i]!); y1 = Math.max(y1, ring.p[i]!) }
        ratios.set(key, made = { cap: (y1 - y0) / 200, mid: (y0 + y1) / 400 })
    }
    return made
}
/** A text whose capitals have a height, with the middle of the capitals at y. */
export function letters(value: string, x: number, y: number, cap: number, color: ColorInput, font: FontFamily = FONT.power, anchor: 'left' | 'center' | 'right' = 'center') {
    const c = capital(font), size = cap / c.cap
    // The middle of the box of a text is not the middle of its capitals when it has a part below the line.
    const node = text(value, { size, color, font, anchor }), all = glyphs(node)
    const low = Math.max(...all.flatMap((g) => (g.path as unknown as { p: Float64Array }[]).flatMap((r) => Array.from(r.p).filter((_, i) => i % 2 === 1))))
    return node.at(x, y + 0 * low - c.mid * size)
}
/** Letters as a drawing. For the words of a picture that nobody has to read: a page that is full, a wall of windows. */
export function drawn(value: string, x: number, y: number, cap: number, color: ColorInput, anchor: 'left' | 'center' | 'right' = 'center'): Node {
    const node = letters(value, 0, 0, cap, color, FONT.power, anchor), all = glyphs(node)
    // The glyphs are around the middle of the text.
    let x0 = Infinity, x1 = -Infinity
    for (const g of all) for (const r of g.path as unknown as { p: Float64Array }[]) for (let i = 0; i < r.p.length; i += 2) { x0 = Math.min(x0, r.p[i]!); x1 = Math.max(x1, r.p[i]!) }
    const shift = anchor === 'left' ? -x0 : anchor === 'right' ? -x1 : -(x0 + x1) / 2
    return new Node(all.flatMap((g) => g.path as unknown as never[]) as never).fill(color).at(x + shift, y - capital(FONT.power).mid * (cap / capital(FONT.power).cap))
}
/** A word that was just pressed: white, then gold leaf, lighter at the top where the lamp is. */
export function pressed(value: string, x: number, y: number, cap: number, age: number, options: { color?: string; a?: number; glow?: number; anchor?: 'left' | 'center' | 'right' } = {}): Node[] {
    if (age < 0) return []
    const cold = options.color === ICE, color = options.color ?? GOLD, k = Math.exp(-age * 2.2), a = options.a ?? 1, anchor = options.anchor ?? 'center'
    const [hi, mid, lo] = cold ? ['#e6f2ff', '#8fc4ff', '#4a86cf'] : ['#ffeec4', '#f6b550', '#b5741f'], w = (c: string) => mix(c, cold ? '#f4faff' : '#fff7e4', k)
    const paint = linearGradient([0, -cap * 0.62], [0, cap * 0.62], [[0, w(hi)], [0.42, w(mid)], [0.52, w(mix(mid, hi, 0.35))], [1, w(lo)]])
    const node = letters(value, x, y, cap, paint, FONT.power, anchor)
    const glow = (options.glow ?? 1) * (0.3 + 1.3 * k) * cap * 0.17
    return [node.opacity(a).glow(glow, color)]
}

/** The dark behind the glass, with the lamp far over it. */
export function behind(t: number, options: { lamp?: number; x?: number; y?: number; warm?: string } = {}): Node[] {
    const a = options.lamp ?? 1, x = options.x ?? 0, y = options.y ?? -40
    return [
        rect(2100, 1240, { fill: radialGradient([0, 0], 1250, [[0, '#0b0d18'], [0.45, '#060812'], [1, '#020308']]), stroke: null }),
        haze(x, y, 1150, options.warm ?? '#8a5a26', 0.36 * a), haze(x, y, 480, options.warm ?? '#b9803f', 0.16 * a),
        haze(x, y, 230, '#ffd89a', 0.42 * a), haze(x, y, 90, '#fff0cf', 0.4 * a),
        ...rays2(x, y, t, 0.03 * a),
    ]
}
function rays2(x: number, y: number, t: number, a: number): Node[] {
    if (a < 0.004) return []
    return Array.from({ length: 9 }, (_, i) => {
        const g = i / 9 * TAU + 0.2 * Math.sin(t * 0.13 + i), w = 0.05 + 0.07 * hash(i + 3), r = 700 + 380 * hash(i + 9), p = (d: number): Vec => [x + Math.cos(g + d) * r, y + Math.sin(g + d) * r]
        return [1, 0.5].map((k) => new Node([{ p: pathOf([[x, y], p(-w * k), p(w * k)]), closed: true, straight: true }] as never).fill(radialGradient([x, y], r, [[0, alpha('#ffd79c', 0.5)], [0.5, alpha('#ffcf8a', 0.12)], [1, alpha('#ffcf8a', 0)]]), a * (0.4 + 0.6 * noise(t * 0.4 + i * 5))).set('blend', 'screen'))
    }).flat()
}
function pathOf(points: readonly Vec[]): Float64Array {
    const out: number[] = [points[0]![0], points[0]![1]]
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]!; out.push(p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3, p[0] + (q[0] - p[0]) * 2 / 3, p[1] + (q[1] - p[1]) * 2 / 3, q[0], q[1]) })
    return Float64Array.from(out)
}

/** The glass itself: dust that is in focus, hair-fine scratches, and the marks of fingers. Near a light they show. */
export function pane(x: number, y: number, light: number, base = 1, color = GOLD): Node[] {
    const out: Node[] = [], lit = (px: number, py: number) => Math.exp(-((px - x) ** 2 + (py - y) ** 2) / (520 * 520)) * light
    const groups: (readonly [number, number, number])[][] = [[], [], []]
    for (let i = 0; i < 220; i++) {
        const px = hash(i * 1.7) * 1960 - 980, py = hash(i * 2.3 + 9) * 1120 - 560, k = lit(px, py), g = k > 0.5 ? 2 : k > 0.14 ? 1 : 0
        groups[g]!.push([px, py, 0.5 + 1.3 * Math.pow(hash(i * 3.1), 3)])
    }
    groups.forEach((g, i) => { if (g.length) out.push(dots(g, 1.25, i === 0 ? PALE : mix(PALE, color, 0.6), [0.10, 0.26, 0.5][i]! * base)) })
    const lines: Vec[][] = Array.from({ length: 14 }, (_, i) => { const px = hash(i + 50) * 1900 - 950, py = hash(i + 70) * 1060 - 530, g = hash(i + 90) * TAU, l = 50 + 190 * hash(i + 110), b = (hash(i + 130) - 0.5) * 0.5; return Array.from({ length: 9 }, (_, k) => { const u = k / 8 - 0.5; return [px + Math.cos(g + b * u) * l * u, py + Math.sin(g + b * u) * l * u] as Vec }) })
    out.push(strokes(lines, PALE, 1.0, 0.045 * base))
    return out
}
/** The place where the next word will come. */
export function cursor(x: number, y: number, h: number, t: number, a: number): Node[] {
    const on = (t % 0.9) < 0.5 ? 1 : 0.12
    return a * on < 0.01 ? [] : [rect(Math.max(5, h * 0.09), h, { radius: 3, fill: PALE, stroke: null }).at(x, y).opacity(a * on).glow(10, ICE)]
}
/** A blow on the glass: a ring that runs out, dust that jumps, and a flash. */
export function knock(x: number, y: number, t: number, at: number, power: number, color = GOLD): Node[] {
    const u = t - at
    if (u < 0 || u > 1.4) return []
    const out: Node[] = [haze(x, y, 620, alpha(color, 0.55), power * Math.exp(-u * 7)), haze(x, y, 1200, alpha(color, 0.22), power * Math.exp(-u * 4))]
    for (const [k, w] of [[1, 5], [0.72, 2.5]] as const) {
        const v = u / (0.75 * k + 0.2)
        if (v < 1) out.push(circle(1100 * k * easeOut(v, 2.2) * (0.5 + 0.5 * power), { fill: null, stroke: color, width: w * 7 * (1 - v * 0.6) }).at(x, y).opacity(0.055 * power * Math.pow(1 - v, 2)).set('blend', 'screen'))
    }
    const specks: (readonly [number, number, number])[] = []
    for (let i = 0; i < 46; i++) { const g = hash(i + at * 7) * TAU, r0 = 60 + 320 * Math.sqrt(hash(i * 3 + 1)), life = 0.35 + 0.6 * hash(i + 5); if (u > life) continue; const d = r0 + 120 * power * (1 - Math.exp(-u * 5)) * hash(i + 8); specks.push([x + Math.cos(g) * d, y + Math.sin(g) * d, (0.6 + hash(i + 2)) * (1 - u / life)]) }
    if (specks.length) out.push(dots(specks, 2.4, HOT, 0.8 * power))
    return out
}
/** How far a blow moves the picture. */
export function jolt(t: number, blows: readonly { at: number; power: number }[]): Vec {
    let x = 0, y = 0
    for (const { at, power } of blows) { const u = t - at; if (u < 0 || u > 0.8) continue; const k = power * 13 * Math.exp(-u * 8); x += Math.sin(u * 71 + at * 9) * k; y += Math.cos(u * 83 + at * 5) * k }
    return [x, y]
}
/** Nodes as one, larger or smaller, with their origin at a place. */
export function framed(nodes: readonly Node[], z: number, x: number, y: number): Node {
    const all = new Node().add(...nodes)
    all.set('sx', z)
    all.set('sy', z)
    return all.at(x, y)
}
/** What the model reads: the question, and an A with a place for the answer, on the row of the answer. */
export const prompt = (row: number, a = 1): Node[] => a < 0.01 ? [] : [letters('Q. Should I quit my job?', -884, -412, 45, PALE, FONT.ui, 'left').opacity(a), letters('A.', -884, row, 45, PALE, FONT.ui, 'left').opacity(a)]
export { blow, clamp, lerp, part, C, linearGradient }
