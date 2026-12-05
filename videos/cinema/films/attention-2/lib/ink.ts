// From the state of the table to the drawings of the place: what is let into the front of the slab (its color, its brass and height, and what
// gives light), and what is on the cloth (soft shadows, and print). And to the things that stand in it: blocks, plates, hands, piles.
import { circle, clamp, group, Node, parseSvgPath, polyPath, rect, rectPath, text, type Path, type TextNode, type Vec } from 'vizmatic/stage'
import type { Tabletop } from 'vizmatic/tabletop'
import { AIR, BLOCKDEEP, cellColor, HAND_AT, mixHex, painters, RIBS, weak } from './paint'

type State = ReturnType<Tabletop['state']>
type Atom = State['atoms'][number]
type Slab = Extract<Atom, { atom: 'slab' }>
export interface Planes { front: Node[]; matter: Node[]; light: Node[]; ink: Node[]; print: Node[] }
export interface Things3 { blocks: number[][]; /** How much each block is named now, and how much light it has. */ named: number[][]; sizes: number[][]; airs: number[][]; airsAt: number[][]; hands: number[][]; beam: number[]; over: Node[]; runs: number[][]; ribs: number[][]; ribsAt: number[][]; ribsOf: number[][] }
/** How a picture is laid out: where the cloth ends and the slab starts (in stage pixels), how deep blocks stand, and what the ground of the print is. */
export interface Layout { slabTop: number; blockY: number; wall?: 'graphite'; words: readonly string[]; lightPrint?: boolean; airY?: number; deep?: number; shift?: number }

const made = new Map<string, TextNode>(), shifts = new Map<number, number>()
export function words(value: string, size: number, color: string, weight: number, x: number, y: number, a = 1): Node {
    const key = `${value}|${size}|${color}|${weight}`
    let n = made.get(key)
    if (!n) made.set(key, n = text(value, { size, font: 'sans', weight: (weight > 650 ? 700 : 600), color, anchor: 'center', align: 'center' }))
    let shift = shifts.get(weight)
    if (shift === undefined) { const b = text('H', { size: 1000, font: 'sans', weight: (weight > 650 ? 700 : 600), anchor: 'center', align: 'center' }).bounds(); shifts.set(weight, shift = -(b.y + b.height / 2) / 1000) }
    return n.clone().at(x, y + shift * size).opacity(a)
}
const box = (x: number, y: number, w: number, h: number, r: number, color: string, a = 1) => rect(w, h, { radius: Math.min(r, w / 2, h / 2), fill: color, stroke: null }).at(x, y).opacity(a)
const hex = (g: number, b: number) => '#00' + [g, b].map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('')
/** The same drawing in one color, for the brass and the height. */
function tint(n: Node, color: string): Node { const c = n.clone(); const go = (m: Node) => { const k = m as unknown as { children: Node[] }; m.fill(color); for (const q of k.children ?? []) go(q) }; go(c); return c }
/** Print on a dark ground is light. */
const LIGHT: Record<string, string> = { '#17191d': '#fff3dc', '#1b1e23': '#fff3dc', '#56565a': '#cfd6e4', '#6f6d6a': '#cfd6e4', '#c8182a': '#ff7f72', '#d01c2e': '#ff7f72', '#0d6b4f': '#98e6c2', '#9a5600': '#ffc860', '#1d4f3a': '#98e6c2' }
const DEEP_INK: Record<string, string> = { '#17191d': '#0b0d12', '#9a5600': '#552c00', '#56565a': '#2c2e33' }
const pale = (c: string) => LIGHT[c] ?? (parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16) < 260 ? '#fff3dc' : c)
/** Print that gives light, but less than a beam. */
const soft = (c: string) => mixHex(c, '#000000', 0.16)
const BRASS = '#c99a4c', CLOTHS = ['cloth', 'cloth0', 'snowcloth', 'clothA', 'clothB', 'clothC', 'clothD', 'clothP'], SOFT = ['board', 'board2', 'cloth0', 'clothA', 'clothB', 'clothP', 'clothD', 'signs', 'scales', 'scales2', 'turn', 'usualcloth', 'three']
const SLABS = ['slab', 'slab0', 'slabA', 'slabB', 'slabC', 'bench']

export function drawn(state: State, t: number, o: Layout): { planes: Planes; things: Things3 } {
    const p: Planes = { front: [], matter: [], light: [], ink: [], print: [] }, th: Things3 = { blocks: [], named: [], sizes: [], airs: [], airsAt: [], hands: [], beam: [0, 0, 0, 0], over: [], runs: [], ribs: [], ribsAt: [], ribsOf: [] }
    let upper = 0
    const signs = new Map<string, number[]>()
    const seen = new Set<string>(), cloth = (y: number) => !o.wall && y < o.slabTop, index = (s: string) => o.words.indexOf(s)
    const put = (c: Node, g: number, b: number) => { p.front.push(c); p.matter.push(tint(c, hex(g, b))) }
    const lamp = (id: string) => /^(lamp|well|vl)\./.test(id)
    for (const atom of state.atoms) {
        // What is past the edges of the drawing is not drawn.
        if ('x' in atom && o.shift && /^(slab|words)$/.test(atom.atom) && Math.abs(atom.x - o.shift * 100) + (('w' in atom ? atom.w : 0) ?? 0) / 2 > 1090 && !CLOTHS.includes(atom.of) && !SLABS.includes(atom.of)) continue
        const r = RIBS.get(atom.of)
        if (r) { if (atom.atom === 'slab' && atom.a > 0.02 && !seen.has(atom.of)) { seen.add(atom.of); th.ribs.push([(atom.x - atom.w / 2) / 100, -(atom.y - atom.lift) / 100, atom.w / 100, r.row]); th.ribsAt.push([r.depth ?? (atom.y < o.slabTop ? -1.25 : -2.12), atom.a, atom.lit, weak(atom.of, t)]); th.ribsOf.push([r.w / 100, r.h / 200, r.glow, r.roll ? 1 : 0]) } continue }
        const k = weak(atom.of, t), a = atom.a * k
        const painter = painters.get(atom.of)
        if (painter && !seen.has(atom.of) && atom.kind === 'card') {
            seen.add(atom.of)
            const body = atom as Slab, linen = CLOTHS.includes(atom.of), nodes = atom.of.startsWith('!hand') || ['!bulb', '!door', 'glow', 'heads', 'bits', 'ices', 'arch0', 'arch1', 'arch2'].includes(atom.of) ? [] : painter({ x: body.x, y: body.y - body.lift, w: body.w, h: body.h, a: linen || SOFT.includes(atom.of) ? 1 - (1 - a) * 0.9 : a, t })
            // The body of a thing that is drawn over comes first.
            if (!linen) slab(body, a)
            if (SOFT.includes(atom.of)) p.ink.push(...nodes)
            else if (atom.of === 'wall') for (const n of nodes) put(n, 1, 0.75)
            else p.light.push(...nodes)
            if (atom.of.startsWith('!hand')) { const h = HAND_AT.get(atom.of); if (h) th.hands.push([h.x / 100, -2.35, -h.y / 100, h.k * (h.flip ? -1 : 1)]) }
            continue
        }
        switch (atom.atom) {
            case 'slab': slab(atom, a); break
            case 'words': {
                if (atom.of === 'hook.name' || /^(map|recap)\.(one|two|three|compare|share|mix)$/.test(atom.of)) break
                if (atom.kind === 'vector') { p.light.push(words(atom.text, atom.size, '#f2efe6', 700, atom.x, atom.y - atom.lift, Math.min(1, a * 1.7))); break }
                if (atom.over) { th.over.push(words(atom.text, atom.size, '#fff3dc', atom.weight, atom.x, atom.y, atom.a)); break }
                const y = atom.y - atom.lift
                if (cloth(y) && !lamp(atom.of)) p.print.push(words(atom.text, atom.size, o.lightPrint ? pale(atom.ink) : DEEP_INK[atom.ink] ?? atom.ink, 700, atom.x, y, a))
                else {
                    // In the air a label has a plate of graphite.
                    if (o.wall && atom.kind === 'label') { const b = signs.get(atom.of) ?? [1e9, 1e9, -1e9, -1e9, 0]; signs.set(atom.of, [Math.min(b[0]!, atom.x - atom.w / 2 - atom.size * 0.3), Math.min(b[1]!, y - atom.size * 0.68), Math.max(b[2]!, atom.x + atom.w / 2 + atom.size * 0.3), Math.max(b[3]!, y + atom.size * 0.68), a]) }
                    p.light.push(words(atom.text, atom.size, atom.of === 'cut.hundred' ? '#191004' : atom.ink === '#1d1609' ? atom.ink : soft(pale(atom.ink)), atom.weight, atom.x, y, a))
                }
                break
            }
            case 'line': { const n = new Node(polyPath([[atom.x, atom.y], [atom.tx, atom.ty]] as Vec[])); if (cloth((atom.y + atom.ty) / 2) && !lamp(atom.of)) p.print.push(n.stroke(o.lightPrint ? pale(atom.ink) : atom.ink, atom.width, a)); else if (atom.kind === 'paper') { p.front.push(n.stroke('#4a4438', atom.width, a)) } else p.light.push(n.stroke(pale(atom.ink), atom.width, a)); break }
            case 'ring': { if (atom.drawn < 0.02) break; const n = rect(atom.w, atom.h, { radius: atom.round, fill: null, stroke: cloth(atom.y) ? atom.ink : pale(atom.ink), width: atom.width }).at(atom.x, atom.y).opacity(a); n.set('trimTo', clamp(atom.drawn)); (cloth(atom.y) ? p.print : p.light).push(n); break }
            case 'cells': {
                for (let i = 0; i < atom.n; i++) {
                    const x = atom.x + (i % atom.cols - (atom.cols - 1) / 2) * atom.pitch[0], y = atom.y - atom.lift, v = atom.values[i]!, [w, h] = atom.size
                    const deep = AIR.get(atom.of)
                    if (deep !== undefined && a > 0.25) { th.airs.push([x / 100, -y / 100, w / 200 + 0.035, h / 200 + 0.035]); th.airsAt.push([deep, 0.07, 1, 0]) }
                    put(box(x, y, w + 5, h + 5, 10, BRASS, a), 1, 0.72)
                    put(box(x, y, w - 3, h - 3, 8, '#0c0e12', a), 0, 0.45)
                    p.light.push(box(x, y, w - 3, h - 3, 8, mixHex('#1d222b', cellColor(v), 0.35 + 0.65 * Math.min(1, Math.abs(v)) ** 0.5), a))
                }
                break
            }
            case 'beam': {
                const path = () => new Node(parseSvgPath(`M${atom.x} ${atom.y}Q${atom.mx} ${atom.my} ${atom.tx} ${atom.ty}`))
                if (cloth(atom.y)) { (o.lightPrint ? p.ink : p.print).push(path().stroke(atom.ink, atom.width * (o.lightPrint ? 1.3 : 1), a * (o.lightPrint ? 1 : 0.8))); break }
                if (Math.abs(atom.y - atom.ty) < 1 && Math.abs(atom.my - atom.y) < 1) th.runs.push([atom.x / 100, atom.tx / 100, -atom.y / 100, atom.width / 100 + Math.floor(Math.min(a, 1) * 99) * 10 + (atom.ink === '#8f9bb0' ? 1000 : 0)])
                else p.light.push(path().stroke(atom.ink, atom.width * 1.5, a * 0.10), path().stroke(atom.ink, atom.width, a * 0.75), path().stroke('#fff6df', atom.width * 0.55, a))
                if (th.beam[3]! < atom.width / 100 * a) th.beam = [atom.x / 100, atom.tx / 100, -atom.y / 100, atom.width / 100 * a]
                break
            }
            case 'tiles': {
                const rows = Math.ceil(atom.n / atom.cols), groups = new Map<number, Path[]>()
                atom.tones.forEach((tone, i) => { if (tone === 0) return; const x = atom.x + (i % atom.cols - (atom.cols - 1) / 2) * atom.pitch[0], y = atom.y + (Math.floor(i / atom.cols) - (rows - 1) / 2) * atom.pitch[1]; groups.set(tone, [...groups.get(tone) ?? [], rectPath(x - atom.size[0] / 2, y - atom.size[1] / 2, atom.size[0], atom.size[1], 5)]) })
                for (const [tone, paths] of groups) { const c = ['', '#b7ab93', '#e9d3a6', '#c8182a', '#8a5f18', '#f0a020', '#1d6b50'][tone]!, n = new Node(paths.flat() as unknown as Path).fill(c, a); if (cloth(atom.y)) p.print.push(n); else p.light.push(n) }
                break
            }
        }
    }
    // The block that is named has the light. The others are brown while it has it: nearly half as bright.
    const most = th.named.reduce((m, [own, , a]) => Math.max(m, own! * a!), 0)
    th.named = th.named.map(([own, spot]) => [own!, Math.max(own!, Math.min(1 - 0.67 * most, 0.45 + 0.55 * spot!))])
    for (const [x0, y0, x1, y1, a] of signs.values()) put(box((x0! + x1!) / 2, (y0! + y1!) / 2, x1! - x0!, y1! - y0!, 18, '#0e1116', a!), 0, 0.45)
    return { planes: p, things: th }

    function slab(s: Slab, a: number): void {
        if (CLOTHS.includes(s.of) || SLABS.includes(s.of) || s.of.startsWith('!') || s.h <= 4) return
        const x = s.x, y = s.y - s.lift
        if (s.kind === 'block') {
            const word = s.prints[0]?.text, k = word === undefined ? -1 : index(word)
            if (/^tw/.test(s.of)) { p.light.push(words(word!, s.prints[0]!.size, s.prints[0]!.ink === '#1d4f3a' ? '#123f2c' : '#a3121f', 700, x, y, a)); return }
            if (word !== undefined && k < 0) throw new Error(`the block ${JSON.stringify(word)} has no letters in the place: add it to WORDS`)
            if (s.a > 0.03) { th.named.push([clamp(s.lit / 0.85), clamp((weak(s.of, t) - 0.36) / 0.64), s.a]); th.blocks.push([x / 100, s.w / 200, k < 0 ? -1 : k + (s.dot ? 100 : 0), Math.min(s.a, 0.999)]); th.sizes.push([-(y - (o.wall ? 0 : s.front * 0.3)) / 100, s.h / 200, (s.prints[0]?.size ?? 60) * 0.727 / 100, BLOCKDEEP.get(s.of) ?? (!o.wall && y > o.slabTop + 100 ? Math.min(o.blockY, -2.3) : o.blockY)]) }
            return
        }
        if (s.kind === 'model') return
        // A lamp: what is let into the front behind its glass.
        if (/^fl\d/.test(s.of)) { put(box(x, y, s.w + 6, s.h - 4, 14, '#6e5326', a), 1, 0.62); put(box(x, y, s.w - 10, s.h - 18, 9, '#08090c', a), 0, 0.35); return }
        if (s.kind === 'plate' || lamp(s.of)) {
            const brass = s.color ?? BRASS
            // The name of a line of the stage gives light: it can always be read.
            if (s.of.startsWith('name.')) { put(box(x, y, s.w, s.h, 10, BRASS, a), 1, 0.7); p.light.push(box(x, y, s.w - 8, s.h - 8, 8, '#e8b04a', a)); for (const pr of s.prints) p.light.push(words(pr.text, pr.size, '#140d04', 700, x + pr.dx, y + pr.dy, a * pr.a)); return }
            if (s.kind === 'plate' && !s.prints[0]?.text.trim() && false) return
            if (s.kind === 'plate' || s.of.startsWith('lamp.')) {
                const own = AIR.get(s.of)
                if (own !== undefined && a > 0.2) { th.airs.push([x / 100, -y / 100, s.w / 200, s.h / 200]); th.airsAt.push([own, 0.11, 0.5 + 0.5 * a, 0]) }
                else if (a > 0.3 && (s.kind === 'plate' ? cloth(y) || o.wall || o.airY !== undefined : true)) { th.airs.push([x / 100, -y / 100, s.w / 200, s.h / 200]); th.airsAt.push([s.of.startsWith('lamp.') ? -2.74 : /^gate/.test(s.of) ? -2.80 : (o.airY ?? -1.1) - 1.6 * clamp(o.shift ?? 0), 0.11, 0.5 + 0.5 * a, s.of.startsWith('lamp.') ? 1 : 0]) } else if (/^gate/.test(s.of) && a > 0.3) { th.airs.push([x / 100, -y / 100, s.w / 200, s.h / 200]); th.airsAt.push([-2.80, 0.10, 0.5 + 0.5 * a, 0]) }
                // A lamp that is carried is brass by itself: nothing of it stays on the front behind it.
                if (!s.of.startsWith('lamp.')) put(box(x, y, s.w, s.h, 10, brass, a), 1, 0.7)
            } else put(box(x, y, s.w, s.h, 8, '#0d0f13', a), 0, 0.4)
            for (const pr of s.prints) { const n = words(pr.text, pr.size, '#120c05', 700, x + pr.dx, y + pr.dy, a * pr.a); p.front.push(n); p.matter.push(words(pr.text, pr.size, hex(0, 0.45), 700, x + pr.dx, y + pr.dy, a * pr.a)) }
            return
        }
        if (s.kind === 'bars' && /^sc\d/.test(s.of)) return
        if (s.kind === 'bars') { const c = s.color ?? '#f0a020'; if (cloth(y)) p.print.push(box(x, y, s.w, s.h, 5, c, a * 0.92)); else p.light.push(box(x, y, s.w, s.h, 5, mixHex(c, '#ffc860', s.lit * 0.5), a)); return }
        if (s.kind === 'socket') { put(box(x, y, s.w, s.h, s.round, '#07080a', a), 0, 0.3); if (s.lit > 0.03) p.light.push(rect(s.w - 6, s.h - 6, { radius: s.round, fill: null, stroke: '#ffd78a', width: 4 }).at(x, y).opacity(a * s.lit)); for (const pr of s.prints) p.light.push(words(pr.text, pr.size, '#fff3dc', 700, x, y, a)); return }
        if (s.kind === 'paper') { put(box(x, y, s.w, s.h, 2, '#ddd3bb', a), 0, 0.62); return }
        if (s.kind === 'card') {
            const c = (s.color ?? (s.skin === 'dark' ? '#0d0f13' : '#e9d3a6')).toLowerCase()
            if (/^(gate|shutter)1/.test(s.of)) upper = y
            else if (/^(gate|shutter)2/.test(s.of)) {
                // A shutter: a blade of brass between two rails, with a knob.
                const base = (y + upper) / 2, hook = s.of === 'shutter2', open = clamp(((y - upper) / 2 - (hook ? 17 : 15)) / (hook ? 26 : 22)), w = s.w * 1.2, low = base + 25 - 48 * open
                for (const d of [-1, 1]) { put(box(x + d * (w / 2 + 5), base - 6, 8, 74, 3, BRASS, a), 1, 0.9); put(box(x + d * w / 2, base - 6, 3, 70, 1, '#050608', a), 0, 0.3) }
                for (const [cx, cy, hw, hh, deep, thick] of [[x, low - 25, w / 2, 25, -1.99, 0.035], [x, low - 7, w / 2 - 4, 4, -2.04, 0.03], [x, low + 9, 5, 9, -2.04, 0.04], [x, low + 20, 10, 5, -2.06, 0.06]] as const) { th.airs.push([cx / 100, -cy / 100, hw / 100, hh / 100]); th.airsAt.push([deep, thick, Math.max(0.05, a), 1]) }
            }
            else if (c === '#b98d3c') put(box(x, y, s.w, s.h, s.round, '#c99a4c', a), 1, 0.7)
            else if (c === '#f0a020' || c === '#8d8474') p.light.push(box(x, y, s.w, s.h, 5, c === '#f0a020' ? '#ffac2b' : '#6b6254', a))
            else if (c === '#efe8d8' || c === '#e2d3c4') { p.light.push(box(x, y, s.w, s.h, 4, mixHex(c === '#efe8d8' ? '#ecdcb6' : '#d9b79a', '#fff0c8', s.lit * 0.6), a)) }
            else if (/^d\d/.test(s.of)) { put(box(x, y, s.w, s.h, 8, '#3d3226', a), 0, 0.75); put(box(x, y + 8, 46, 10, 5, BRASS, a), 1, 0.95); if (s.lit > 0.03) p.light.push(rect(s.w - 4, s.h - 4, { radius: 8, fill: null, stroke: '#ffd78a', width: 5 }).at(x, y).opacity(a * s.lit)) }
            else { put(box(x, y, s.w, s.h, s.round, c, a), 0, 0.36); if (s.lit > 0.03) p.light.push(rect(s.w - 4, s.h - 4, { radius: s.round, fill: null, stroke: '#ffd78a', width: 4 }).at(x, y).opacity(a * s.lit)) }
        }
    }
}
/** A drawing with a fixed size, so that its place on the plane does not change. */
export const plane = (nodes: readonly Node[], w = 2200, h = 1300, y = 0): Node => { const g = new Node(); g.add(rect(w, h, { fill: '#00000001', stroke: null }), ...(y === 0 ? nodes : [group(...nodes).at(0, -y)])); return g }
void circle
