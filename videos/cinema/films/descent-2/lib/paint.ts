// Letters that lie on the things of the place, paper, lines of light, sparks and grit: drawings that go through the same camera as the shader.
import { concat, fontFor, glyphPath, linearGradient, Node, pathBounds, polyPath, radialGradient, rect, text, transformPath, warpPath, type Path, type ShaderCamera, type Vec } from 'vizmatic/stage'
import { aim, type P3, type View } from './land'
import { row } from './times'

export type Eye = (p: P3) => [number, number]
export const eyeOf = (v: View): Eye => (p) => aim(v, p[0], p[1], p[2] * 400)
const sub = (a: readonly number[], b: readonly number[]) => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!], dot = (a: readonly number[], b: readonly number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!, norm = (a: readonly number[]) => { const l = Math.hypot(a[0]!, a[1]!, a[2]!); return [a[0]! / l, a[1]! / l, a[2]! / l] }, cross = (a: readonly number[], b: readonly number[]) => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!]
/** The eye of a camera of a shader. */
export function eyeOfCamera(c: ShaderCamera): Eye { const { eye, target, lens = 1700, center = [0, 0] } = c as unknown as { eye: number[]; target: number[]; lens?: number; center?: number[] }, W = norm(sub(target, eye)), R = norm(cross(W, [0, 0, 1])), U = cross(R, W); return (p) => { const d = sub(p, eye), w = Math.max(0.02, dot(d, W)); return [center[0]! + lens * dot(d, R) / w, center[1]! - lens * dot(d, U) / w] } }
export const along = (p: P3, d: P3, u: number): P3 => [p[0] + d[0] * u, p[1] + d[1] * u, p[2] + d[2] * u]

/** The fonts of the letters: called inside of the film. */
export const loadFonts = (): void => { fontFor('sans', 700); fontFor('sans', 600) }
// ── Letters ─────────────────────────────────────────────────────────────────
const made = new Map<string, { path: Path; w: number }>()
/** A line of letters, 100 high, with the middle of its capitals at y = 0 and its left edge at x = 0. */
export function letterPath(s: string, weight: 600 | 700 = 700): { path: Path; w: number } {
    const key = `${weight}|${s}`, old = made.get(key)
    if (old) return old
    const font = fontFor('sans', weight), k = 100 / font.unitsPerEm, parts: Path[] = []
    let x = 0, last = -1
    for (const ch of s) { const g = font.glyphFor(ch.codePointAt(0)!); if (last >= 0) x += font.kern(last, g) * k; parts.push(transformPath(glyphPath(font, g, 100), [1, 0, 0, 1, x, 36])); x += font.advance(g) * k; last = g }
    const one = { path: concat(...parts), w: x }
    made.set(key, one)
    return one
}
export interface Place { at: P3; right: P3; up: P3; size: number; align?: 'left' | 'center' | 'right' }
const GROUND_UP: P3 = [0, 1, 0]
/** On flat ground, read from the south: to the right is east. Turned by `turn` degrees. */
export const onGround = (x: number, y: number, size: number, turn = 0, z = 0.01, align: Place['align'] = 'center'): Place => { const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180); return { at: [x, y, z], right: [c, s, 0], up: [-s, c, 0], size, align } }
/** Letters on a thing: painted, cut into it, or made of light. `part` of them are there. */
export function painted(eye: Eye, s: string, p: Place, color: string, a = 1, style: 'paint' | 'cut' | 'light' | 'road' = 'paint', weight: 600 | 700 = 700): Node[] {
    if (a < 0.01 || !s) return []
    const { path, w } = letterPath(s, weight), k = p.size / 100, dx = p.align === 'left' ? 0 : p.align === 'right' ? -w : -w / 2
    const warp = (ox: number, oy: number) => warpPath(path, (x, y) => { const X = (x + dx + ox) * k, Y = -(y + oy) * k; return eye([p.at[0] + p.right[0] * X + p.up[0] * Y, p.at[1] + p.right[1] * X + p.up[1] * Y, p.at[2] + p.right[2] * X + p.up[2] * Y]) as Vec }, 2)
    if (style === 'cut') return [new Node(warp(0, 3.2)).fill('#fff0c8', 0.40 * a), new Node(warp(0, -2.2)).fill('#000000', 0.55 * a), new Node(warp(0, 0)).fill(color, a)]
    if (style === 'light') { const q = warp(0, 0); return [new Node(q).stroke('#ff9a2e', 18, 0.10 * a), new Node(q).stroke('#ffb84e', 8, 0.22 * a), new Node(q).fill(color, a)] }
    if (style === 'road') { const q = warp(0, 0); return [new Node(q).stroke('#150b04', 13, 0.20 * a), new Node(q).stroke('#150b04', 6, 0.50 * a), new Node(q).fill(color, a)] }
    return [new Node(warp(0, 0)).fill(color, a)]
}
void [GROUND_UP, pathBounds]
/** A quadrilateral of the place. */
export const quad = (eye: Eye, corners: readonly P3[], color: string, a = 1): Node[] => (a < 0.01 ? [] : [new Node(polyPath(corners.map((c) => eye(c)) as Vec[], true)).fill(color, a)])
const blendHex = (p: string, q: string, u: number): string => '#' + [1, 3, 5].map((i) => Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - u) + parseInt(q.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('')
/** A sheet of paper at a place, with its soft shadow on the ground under it. `w` to the right, `h` up from the place in its middle. */
export function sheet(eye: Eye, p: Omit<Place, 'size'>, w: number, h: number, a = 1, o: { color?: string; shade?: number; shadow?: P3; thick?: number } = {}): Node[] {
    if (a < 0.01) return []
    const { color = '#f1e6cb', shade = 0, shadow = [0.10, -0.06, -0.004], thick = 0.012 } = o, c = (u: number, v_: number, d: P3 = [0, 0, 0]): P3 => [0, 1, 2].map((i) => p.at[i]! + p.right[i]! * w * u + p.up[i]! * h * v_ + d[i]!) as unknown as P3, box = (d: P3 = [0, 0, 0], g = 0) => [c(-0.5 - g / w, 0.5 + g / h, d), c(0.5 + g / w, 0.5 + g / h, d), c(0.5 + g / w, -0.5 - g / h, d), c(-0.5 - g / w, -0.5 - g / h, d)]
    const out: Node[] = []
    const soft = 0.05 * Math.min(w, h) + 0.55 * Math.hypot(...shadow)
    for (let i = 0; i < 9; i++) out.push(...quad(eye, box(shadow, soft * (0.5 - i / 9)), '#120a04', 0.062 * a))
    const l0 = eye(c(-0.5, 0)), l1 = eye(c(0.5, 0)), mid = eye(c(0, 0)), hi = eye(c(0, 0.5)), dl = Math.hypot(l1[0] - l0[0], l1[1] - l0[1]) || 1, nx = (l1[1] - l0[1]) / dl, ny = -(l1[0] - l0[0]) / dl, half = (hi[0] - mid[0]) * nx + (hi[1] - mid[1]) * ny, top: [number, number] = [mid[0] + nx * half, mid[1] + ny * half], low_: [number, number] = [mid[0] - nx * half, mid[1] - ny * half], face = linearGradient(top, low_, [[0, blendHex(color, '#ffffff', 0.45)], [0.35, color], [0.8, blendHex(color, '#7a5a2a', 0.10)], [1, blendHex(color, '#5a3d16', 0.22)]])
    if (thick > 0.001) out.push(...quad(eye, box([0, 0, 0]).map((q) => [q[0], q[1], q[2] - thick] as P3), '#9c8a63', a))
    out.push(new Node(polyPath(box().map((q) => eye(q)) as Vec[], true)).fill(face, a), new Node(polyPath(box([0, 0, 0], -0.012 * Math.min(w, h)).map((q) => eye(q)) as Vec[], true)).stroke('#ffffff', 2, 0.35 * a))
    if (shade > 0.01) out.push(...quad(eye, box(), '#1a1208', shade * a))
    return out
}

// ── Captions ────────────────────────────────────────────────────────────────
const clamp = (u: number) => Math.max(0, Math.min(1, u)), ease = (u: number) => { const c = clamp(u); return c * c * (3 - 2 * c) }
/** A label of the writer, and how much of it is there at a time. */
export function tag(t: number, id: string, o: { on?: number; off?: number; inn?: number; out?: number } = {}): { text: string; px: number; a: number; on: number } { const r = row(id), on = o.on ?? r.on, off = o.off ?? r.off; return { text: r.text, px: r.px, a: ease((t - on) / (o.inn ?? 0.22)) * (1 - ease((t - off + (o.out ?? 0.25)) / (o.out ?? 0.25))), on } }
const flat = new Map<string, Node>()
/** Letters that stand in the free air of the picture, with nothing behind them. */
export function free(s: string, size: number, x: number, y: number, ink = '#f7f1e2', a = 1, align: 'left' | 'center' | 'right' = 'center', weight: 600 | 700 = 700): Node[] {
    if (a < 0.01) return []
    const key = `${s}|${size}|${ink}|${align}|${weight}`
    let n = flat.get(key)
    if (!n) { if (flat.size > 900) flat.clear(); flat.set(key, n = text(s, { size, font: 'sans', weight, color: ink, anchor: align, align })) }
    return [n.clone().at(x, y + size * 0.012).opacity(a)]
}
/** A caption that the voice says: one at a time, in its own place. Lines are split at "|" of `lines`. */
export function say(t: number, id: string, x: number, y: number, ink = '#f7f1e2', o: { align?: 'left' | 'center' | 'right'; size?: number; lines?: string[]; on?: number; off?: number } = {}): Node[] {
    const g = tag(t, id, o), size = o.size ?? g.px, lines = o.lines ?? [g.text]
    const words = lines.flatMap((s, i) => free(s, size, x, y + (i - (lines.length - 1) / 2) * size * 1.14, ink, g.a, o.align ?? 'center'))
    const paper = ['rate.scale', 'rate.large', 'recap.large', 'recap.last'].includes(id)
    const slate = ['real.nomap', 'real.slopes', 'real.too', 'real.005', 'step.move'].includes(id)
    if ((!slate && !paper) || words.length === 0) return words
    const width = Math.max(...words.map(word => word.bounds().width)) + 48
    const backing = rect(width, lines.length * size * 1.14 + 18, {fill: paper ? '#f6eedb' : '#202633', stroke: null, radius: 4})
    return [backing.at(x, y).opacity(0.94 * g.a), ...words]
}

// ── Light ───────────────────────────────────────────────────────────────────
const line = (pts: readonly (readonly [number, number])[], color: string, w: number, a: number): Node[] => (pts.length > 1 && a > 0.004 ? [new Node(polyPath(pts as Vec[])).stroke(color, w, a)] : [])
const many = (all: readonly (readonly (readonly [number, number])[])[], color: string, w: number, a: number): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap((p) => polyPath(p as Vec[])) as unknown as Path).stroke(color, w, a)] : [])
const discs = (all: readonly (readonly [number, number, number])[], color: string, a: number): Node[] => (all.length && a > 0.004 ? [new Node(all.flatMap(([x, y, r]) => polyPath(Array.from({ length: 10 }, (_, i): Vec => [x + Math.cos(i * 0.6283) * r, y + Math.sin(i * 0.6283) * r]), true)) as unknown as Path).fill(color, a)] : [])
const screen = (nodes: Node[]): Node[] => { for (const n of nodes) (n as unknown as { set(k: string, v: unknown): void }).set('blend', 'screen'); return nodes }
/** A line of light. */
export const beam = (pts: readonly (readonly [number, number])[], w: number, a = 1, color = '#ffb84e', core = '#fffaf0'): Node[] => [...screen([...line(pts, color, w * 9, 0.045 * a), ...line(pts, color, w * 6.4, 0.06 * a), ...line(pts, color, w * 4.3, 0.09 * a), ...line(pts, color, w * 2.8, 0.15 * a), ...line(pts, color, w * 1.6, 0.45 * a)]), ...line(pts, core, w * 0.75, a)]
export const halo = (x: number, y: number, r: number, color: string, a: number): Node[] => (a > 0.01 ? screen([new Node(polyPath(Array.from({ length: 40 }, (_, i): Vec => [x + Math.cos(i * 0.15708) * r, y + Math.sin(i * 0.15708) * r]), true)).fill(radialGradient([x, y], r, [[0, `${color}c0`], [0.25, `${color}66`], [0.6, `${color}1e`], [1, `${color}00`]]), a)]) : [])
export const hash = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
export interface Source { at: P3; since: number; size: number; way: P3 }
const fly = (q: Source, k: number, fall: number) => { const sp = q.size * (1.0 + 4.4 * hash(k + 0.3)), an = hash(k + 0.6) * 6.283, d = [0, 1, 2].map((m) => q.way[m]! + (m === 0 ? Math.cos(an) : m === 1 ? Math.sin(an) : 0.9 * hash(k + 0.8)) * 0.55); return (w: number): P3 => [q.at[0] + d[0]! * sp * w, q.at[1] + d[1]! * sp * w, q.at[2] + d[2]! * sp * w - q.size * fall * w * w] }
/** Sparks of metal: points with a bright head and a tail that fades. */
export function sparks(eye: Eye, sources: readonly Source[], n = 24, a = 1): Node[] {
    const tails: [number, number][][][] = [[], [], [], []], heads: [number, number, number][] = [], glow: [number, number, number][] = []
    sources.forEach((q, j) => { for (let i = 0; i < n; i++) { const k = i + j * 57, life = 0.22 + 0.8 * hash(k) ** 1.5, u = q.since; if (u < 0.01 || u > life) continue; const f = fly(q, k, 2.6), old = u / life, hot = 1 - old; for (let g = 0; g < 4; g++) { const w0 = Math.max(0, u - 0.075 * (4 - g) / 4), w1 = Math.max(0, u - 0.075 * (3 - g) / 4); tails[g]!.push([eye(f(w0)), eye(f(w1))]) } const p = eye(f(u)); heads.push([p[0], p[1], 1.3 + 2.0 * hot]); glow.push([p[0], p[1], 4 + 9 * hot]) } })
    return screen([...many(tails[0]!, '#c8400e', 1.2, 0.35 * a), ...many(tails[1]!, '#f0701c', 1.8, 0.55 * a), ...many(tails[2]!, '#ffa23c', 2.4, 0.8 * a), ...many(tails[3]!, '#ffd98a', 3.0, a), ...discs(glow, '#ff8a2a', 0.22 * a), ...discs(heads, '#fff6dc', a)])
}
/** Grit: small pieces of stone with edges, that fly, turn and fall. */
export function grit(eye: Eye, sources: readonly Source[], n = 20, a = 1, px = 1): Node[] {
    const all: Vec[][][] = [[], [], []], lit: Vec[][] = []
    sources.forEach((q, j) => { for (let i = 0; i < n; i++) { const k = i + j * 71 + 900, life = 0.5 + 0.9 * hash(k), u = q.since; if (u < 0.01 || u > life) continue; const p = eye(fly(q, k, 3.4)(u)), r = px * (0.9 + 4.6 * hash(k + 0.2) ** 3), an = hash(k + 0.4) * 6.28 + u * 9 * (hash(k + 0.7) - 0.5), pts = [0, 1, 2, 3, 4].map((m): Vec => { const w = an + m * 1.2566, d = r * (0.6 + 0.6 * hash(k + m * 0.13)); return [p[0] + Math.cos(w) * d, p[1] + Math.sin(w) * d * 0.8] }); all[Math.floor(hash(k + 0.9) * 3)]!.push(pts); if (r > 2) lit.push([pts[0]!, pts[1]!, pts[2]!]) } })
    const draw = (list: Vec[][], color: string, o: number): Node[] => (list.length ? [new Node(list.flatMap((p) => polyPath(p, true)) as unknown as Path).fill(color, o * a)] : [])
    return [...draw(all[0]!, '#4a3014', 0.95), ...draw(all[1]!, '#8a6430', 0.95), ...draw(all[2]!, '#b98d4c', 0.95), ...draw(lit, '#f0d08a', 0.55)]
}
export { discs, line, linearGradient, many, rect, screen }
