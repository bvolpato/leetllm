// Shots over the table: the felt, the window in it, the lamp, dust in its light.
import { circle, polyPath, radialGradient, rect } from 'vizmatic/stage'
import { Node, alpha, dots, faces, hash, haze, mix, strokes, type Vec } from '../../../kit'
import { DETAIL, cast, lookAt, project, type Die, type Eye, type Lights } from './cast'
import { field } from './letters'
import { ABOVE } from './light'
import { rows, type V } from './math'
import { table, type Print, type TableOptions } from './table'

export const PANE = { x: 0, y: 0, a: 2.75, b: 1.62, r: 0.28, glow: [0.022, 0.05, 0.095] as V }
/** What the model reads, where your side has it: the question, and the place of the answer. */
export function promptPrints(light = 0.8, row = 0.02): Print[] {
    const q = field('Q. Should I quit my job?', { cap: 48 }), a = field('A.', { cap: 48 }), size = 0.092, left = 1.768
    return [{ field: q, x: left - q.wide * size / 2, y: 0.824, size, light, color: [0.7, 0.86, 1] }, { field: a, x: left - a.wide * size / 2, y: row, size, light, color: [0.7, 0.86, 1] }]
}

export interface AboveOptions {
    eye: V; target: V; lens?: number; center?: [number, number]; roll?: number
    dice: Die[]; prints?: Print[]; lights?: Lights; lamp?: number; words?: number; stars?: number; pane?: typeof PANE | null; exposure?: number; felt?: V; detail?: number; cone?: [number, number]; grid?: TableOptions['grid']; far?: number
}
export function above(name: string, t: number, o: AboveOptions): { node: Node; eye: Eye; table: Node; dice: Node } {
    const lens = o.lens ?? 2100, eye = lookAt(o.eye, o.target, lens, o.center, o.roll), lights = o.lights ?? ABOVE
    const ground = table({ dice: o.dice, lights, pane: o.pane === undefined ? PANE : o.pane, prints: o.prints ?? [], pixel: 1 / lens, lamp: o.lamp ?? 1, words: o.words ?? 1, stars: o.stars ?? 0, felt: o.felt, cone: o.cone, grid: o.grid, far: o.far, edge: 1 / ((o.detail ?? 1) * 0.66 * DETAIL) })
    // The table is soft, so fewer pixels are enough for it. The dice are another picture over it.
    const felt = cast(`${name} table`, t, { eye, lights, dice: [], ground, exposure: o.exposure, detail: (o.detail ?? 1) * 0.66 }), dice = cast(name, t, { eye, lights, dice: o.dice, mirror: ground, exposure: o.exposure, detail: o.detail })
    return { node: new Node().add(felt, dice), eye, table: felt, dice }
}
/** The lamp, and the dust that its light shows. */
export function air(e: Eye, t: number, a: number, at: V = [0.6, 1.2, 7.5], color = '#ffd79c'): Node[] {
    const top = project(e, at), out: Node[] = []
    if (!top || a < 0.004) return out
    const x = top.x, y = top.y
    out.push(haze(x, y, 420, color, 0.22 * a), circle(34, { fill: radialGradient([0, 0], 34, [[0, '#fff6e2'], [0.6, alpha('#ffe1ae', 0.9)], [1, alpha('#ffcf86', 0)]]), stroke: null }).at(x, y).opacity(a))
    const groups: (readonly [number, number, number])[][] = [[], []]
    for (let i = 0; i < 170; i++) {
        const z = (hash(i * 1.3) * 5.5 + t * (0.03 + 0.05 * hash(i + 7))) % 5.5 + 0.1, rad = (0.3 + 3.4 * (1 - z / 7.5)) * Math.sqrt(hash(i + 31)), g = hash(i + 63) * 6.283 + t * 0.05 * (hash(i + 3) - 0.5)
        const p = project(e, [at[0] * (1 - 0.3) + Math.cos(g) * rad, at[1] + Math.sin(g) * rad, z])
        if (!p || p.depth < 1.2) continue
        const s = Math.min(7, 0.011 * p.scale * (0.5 + hash(i + 11))), twinkle = 0.55 + 0.45 * Math.sin(t * (0.6 + hash(i) * 1.4) + i)
        groups[p.depth < 4 ? 1 : 0]!.push([p.x, p.y, s * twinkle])
    }
    groups.forEach((g, i) => { if (g.length) out.push(dots(g, 1, color, (i ? 0.14 : 0.32) * a)) })
    return out
}
/** The light of the letters in the air: from each letter that looks to the side or up, a soft shaft goes out. */
export function beams(e: Eye, die: Die, t: number, a: number, reach = 2.2, least = 0.1): Node[] {
    const out: Node[] = [], m = rows(die.q)
    const world = (p: V): V => [die.at[0] + (m[0]! * p[0] + m[1]! * p[1] + m[2]! * p[2]) * die.size, die.at[1] + (m[3]! * p[0] + m[4]! * p[1] + m[5]! * p[2]) * die.size, die.at[2] + (m[6]! * p[0] + m[7]! * p[1] + m[8]! * p[2]) * die.size]
    die.cuts.forEach((cut, i) => {
        if (!cut || cut.size < least || cut.light * die.light < 0.02) return
        const n: V = [die.n[i * 3]!, die.n[i * 3 + 1]!, die.n[i * 3 + 2]!], h = die.h[i]!, w = cut.field.wide / 2, c = world([0, 1, 2].map((k) => n[k]! * h + cut.ex[k]! * cut.x + cut.ey[k]! * cut.y) as V), toEye = [e.eye[0] - c[0], e.eye[1] - c[1], e.eye[2] - c[2]] as V
        const nw: V = [m[0]! * n[0] + m[1]! * n[1] + m[2]! * n[2], m[3]! * n[0] + m[4]! * n[1] + m[5]! * n[2], m[6]! * n[0] + m[7]! * n[1] + m[8]! * n[2]], look = (nw[0] * toEye[0] + nw[1] * toEye[1] + nw[2] * toEye[2]) / Math.hypot(...toEye)
        const tint = cut.tint && cut.tint[2] > cut.tint[0] ? '#8fc4ff' : '#ffcf86'
        // The word, farther and farther out, wider and weaker: its light in the dust.
        const layers = 7
        for (let k = 1; k <= layers; k++) {
            const s = 1 + (reach - 1) * Math.pow(k / layers, 1.2), corner = (u: number, v: number) => project(e, world([0, 1, 2].map((q) => (n[q]! * h + cut.ex[q]! * (cut.x + u * cut.size) + cut.ey[q]! * (cut.y + v * cut.size)) * s) as V))
            const p = [corner(-w, -0.5), corner(w, -0.5), corner(w, 0.5), corner(-w, 0.5)]
            if (p.some((q) => !q)) continue
            const fade = Math.pow(1 - (k - 0.5) / layers, 1.6) * a * cut.light * die.light * 0.06 * (0.8 + 0.2 * Math.sin(t * 1.7 + i + k)) * (1 - 0.75 * Math.max(0, look))
            if (fade > 0.002) out.push(new Node(polyPath(p.map((q) => [q!.x, q!.y] as Vec), true)).fill(tint, fade).set('blend', 'screen').blur(6 + 5 * k))
        }
    })
    return out
}
/** A part of the ring of chance: from and to are parts of the whole, and the ring is all that can happen. */
export interface Arc { from: number; to: number; light: number; dust?: boolean; color?: string }
/**
 * The ring of chance around a die: each word has a piece that is as long as its odds. `zero` is the angle where it starts. It
 * is a band of light with a post where a piece ends. The far half goes behind the die.
 */
export function chance(e: Eye, middle: V, radius: number, arcs: readonly Arc[], zero: number, a: number, options: { high?: number; posts?: number; drawn?: number } = {}) {
    const out = { back: [] as Node[], front: [] as Node[] }, high = options.high ?? 0.085, drawn = options.drawn ?? 1
    const at = (f: number, z = 0, r = radius): V => { const g = zero + f * Math.PI * 2; return [middle[0] + Math.cos(g) * r, middle[1] + Math.sin(g) * r, middle[2] + z] }
    const near = (f: number) => { const g = zero + f * Math.PI * 2; return Math.cos(g) * (e.eye[0] - middle[0]) + Math.sin(g) * (e.eye[1] - middle[1]) > 0 }
    const spot = (f: number, z = high / 2) => { const p = project(e, at(f, z)); return p ? { ...p, near: near(f) } : null }
    if (a < 0.01) return { ...out, spot }
    const bright: Record<string, Vec[][]> = {}, specks: Record<'back' | 'front', (readonly [number, number, number])[]> = { back: [], front: [] }
    const post: Record<'back' | 'front', Record<string, Vec[][]>> = { back: {}, front: {} }
    for (const arc of arcs) {
        const long = arc.to - arc.from, gap = Math.min(0.0035, long * 0.18), from = arc.from + gap, to = Math.min(arc.to - gap, drawn)
        if (to <= from) continue
        if (arc.dust) {
            for (let k = 0, n = Math.ceil(long * 900); k < n; k++) { const f = from + (to - from) * (k + 0.5) / n, p = project(e, at(f, high * 0.5 + (hash(k * 7.7) - 0.5) * high * 1.6, radius + (hash(k * 3.1) - 0.5) * 0.12)); if (p) specks[near(f) ? 'front' : 'back'].push([p.x, p.y, (0.4 + hash(k) * 1.1) * arc.light]) }
            continue
        }
        const level = Math.round(Math.min(1.6, arc.light) * 8)
        const steps = Math.max(1, Math.ceil((to - from) * 170))
        for (let k = 0; k < steps; k++) {
            const f0 = from + (to - from) * k / steps, f1 = from + (to - from) * (k + 1) / steps, c = [project(e, at(f0)), project(e, at(f1)), project(e, at(f1, high)), project(e, at(f0, high))]
            if (c.some((q) => !q)) continue
            const key = `${near((f0 + f1) / 2) ? 'front' : 'back'} ${level} ${arc.color ?? ''}`
            ;(bright[key] ??= []).push(c.map((q) => [q!.x, q!.y] as Vec))
        }
        if (options.posts && arc.to <= drawn + 1e-6) { const p = project(e, at(arc.to)), q = project(e, at(arc.to, options.posts)); if (p && q) (post[near(arc.to) ? 'front' : 'back'][String(level)] ??= []).push([[p.x, p.y], [q.x, q.y]]) }
    }
    for (const [key, shapes] of Object.entries(bright)) {
        const [side, level, color] = key.split(' '), l = Number(level) / 8, c = color || '#ffcf86', k = side === 'front' ? 1 : 0.62, list = out[side as 'back' | 'front']
        list.push(faces(shapes, l > 0.9 ? mix(c, '#fff3d6', Math.min(1, (l - 0.9) * 1.1)) : c, (0.1 + 0.8 * Math.min(1, l)) * a * k))
        if (l > 0.3) list.push(faces(shapes, c, 0.5 * Math.min(1, l) * a * k).glow(16 * Math.min(1.4, l), c))
    }
    for (const side of ['back', 'front'] as const) {
        for (const [level, lines] of Object.entries(post[side])) { const l = Number(level) / 8; out[side].push(strokes(lines, l > 0.4 ? '#fff0cf' : '#8a6a3c', side === 'front' ? 5 : 3.5, (0.35 + 0.6 * Math.min(1, l)) * a * (side === 'front' ? 1 : 0.6), l > 0.4 ? 9 * l : 0)) }
        if (specks[side].length) out[side].push(dots(specks[side], 1.9, '#ffe0a8', (side === 'front' ? 0.9 : 0.5) * a))
    }
    return { ...out, spot }
}
/** Nearly black, for the room over the table. */
export const room = (a = 1) => rect(2100, 1240, { fill: '#04060c', stroke: null }).opacity(a)
