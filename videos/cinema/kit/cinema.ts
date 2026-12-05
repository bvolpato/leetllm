import { clamp, dynamic, narrated, polyPath, radialGradient, rect, text, linearGradient, circle, smoothstep, Node, type NarratedOptions, type SceneFunction, type Vec } from 'vizmatic/stage'
import { C, FONT } from './index'

export interface CinemaOptions {
    title: string
    description: string
    timing: NarratedOptions['timing']
    scenes: Record<string, SceneFunction>
    /** How much light bleeds from bright things. Defaults to 0.24. */
    bloom?: number
    background?: string
    /** 'cut' for a straight cut between scenes, 'picture' for a fade of each scene as one picture. Defaults to 'cut'. */
    sceneFade?: NarratedOptions['sceneFade']
    /** A line under the mark on the end card, for what the film must name, such as a data set or a photograph. */
    credit?: string
}

/** The seconds of the end card. A script needs at least this much after the last word: timeline.gap + timeline.tail. */
export const END_CARD = 3

/** A LeetLLM film: no title card, the first frame is the picture, and the end card closes it. */
export function cinema({ title, description, timing, scenes, bloom = 0.24, background = C.bg, sceneFade = 'cut', credit }: CinemaOptions) {
    const ids = Object.keys(scenes), last = timing.scenes[timing.scenes.length - 1]!.id
    const all = Object.fromEntries(ids.map((id): [string, SceneFunction] => [id, id === last ? (s, c, film) => {
        scenes[id]!(s, c, film)
        // The card is dark then. What is under it leaves the stage, or it would show through when the card fades.
        const under = [...s.root.children]
        s.at(film.end - END_CARD, () => s.remove(...under))
        s.add(endCard(film.end, credit))
    } : scenes[id]!]))
    return narrated({ title, description, width: 1920, height: 1080, fps: 30, background, bloom, bleed: true, intro: false, firstSceneTransition: 'cut', lastSceneTransition: 'cut', sceneFade, timing, scenes: all })
}

/** The mark of LeetLLM: a hexagon of light, the network in it, and the name. */
function endCard(end: number, credit?: string) {
    const from = end - END_CARD, at = (k: number, r: number): Vec => [Math.sin(k / 6 * Math.PI * 2) * r, -Math.cos(k / 6 * Math.PI * 2) * r - 60]
    const hexagon = Array.from({ length: 7 }, (_, k) => at(k, 190))
    const inner: Vec[] = [[0, -160], [-92, -88], [92, -88], [0, -44], [-58, 34], [58, 34]]
    const edges: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5]]
    const name = text('LeetLLM', { size: 92, font: FONT.black, color: C.ink, tracking: -0.03 }).at(0, 250)
    const where = text('leetllm.com', { size: 36, font: FONT.code, color: C.muted }).at(0, 340)
    const line = credit === undefined ? null : text(credit, { size: 24, font: FONT.ui, color: C.dim, align: 'center', anchor: 'center', leading: 1.3 }).at(0, 452)
    const grow = (points: readonly Vec[], u: number): Vec[] => {
        const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1])), all = lengths.reduce((a, b) => a + b, 0)
        let left = all * clamp(u)
        const out: Vec[] = [points[0]!]
        for (let i = 0; i < lengths.length && left > 0; i++) {
            const k = Math.min(1, left / lengths[i]!), p = points[i]!, q = points[i + 1]!
            out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k])
            left -= lengths[i]!
        }
        return out
    }
    return dynamic((t) => {
        if (t < from - 0.6) return []
        const dark = smoothstep(clamp((t - from + 0.6) / 0.6)), u = (t - from) / END_CARD
        const out: Node[] = [rect(2100, 1240, { fill: '#03040a', stroke: null }).opacity(dark)]
        if (t < from) return out
        const breath = 1 + 0.02 * Math.sin(t * 2), ring = grow(hexagon, easeOutCubic(clamp(u / 0.3)))
        out.push(circle(560 * breath, { fill: radialGradient([0, 0], 560, [[0, '#2b7bff3a'], [0.45, '#5b3df51c'], [1, '#03040a00']]), stroke: null }).at(0, -60).opacity(smoothstep(clamp(u / 0.4))).set('blend', 'screen'))
        if (ring.length > 1) out.push(new Node(polyPath(ring, u > 0.3)).stroke(linearGradient([-190, -250], [190, 130], [[0, C.cyan], [1, C.violet]]), 26, 1).glow(26, C.cyan))
        for (const [i, [a, b]] of edges.entries()) {
            const k = easeOutCubic(clamp((u - 0.2 - i * 0.012) / 0.16))
            if (k > 0) out.push(new Node(polyPath(grow([inner[a]!, inner[b]!], k))).stroke('#8fb8ff', 7, 0.8))
        }
        for (const [i, p] of inner.entries()) {
            const k = easeOutCubic(clamp((u - 0.22 - i * 0.02) / 0.14))
            if (k > 0) out.push(circle(17 * k, { fill: '#ffffff', stroke: null }).at(p[0], p[1]).glow(18 * k, '#9fd0ff'))
        }
        const word = easeOutCubic(clamp((u - 0.34) / 0.18))
        out.push(name.clone().at(0, 250 + 24 * (1 - word)).opacity(word), where.clone().opacity(easeOutCubic(clamp((u - 0.46) / 0.16))))
        if (line) out.push(line.clone().opacity(easeOutCubic(clamp((u - 0.3) / 0.16))))
        // The card goes to black by itself: a film with a light background would flash.
        out.push(rect(2100, 1240, { fill: '#03040a', stroke: null }).opacity(smoothstep(clamp((t - (end - 0.45)) / 0.4))))
        return out
    })
}
const easeOutCubic = (u: number) => 1 - Math.pow(1 - u, 3)
