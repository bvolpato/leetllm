// Grass and daisies as two drawings, that the pictures of the place read: a card that stands, and a tile from above. Both repeat.
import { circle, group, hash, linearGradient, Node, parseSvgPath, picture, type Node as N } from 'vizmatic/stage'

const mix = (a: number[], b: number[], u: number) => `#${a.map((v, i) => Math.round((v + (b[i]! - v) * u) * 255).toString(16).padStart(2, '0')).join('')}`
const DARK = [0.06, 0.15, 0.03], MID = [0.30, 0.50, 0.10], PALE = [0.66, 0.74, 0.24]
export const CARD = { w: 8, h: 1.9 }, TURF = 9
const petals = (r: number, n: number, seed: number) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + seed, k = r * (0.92 + 0.12 * hash(i, seed)), w = r * 0.19, c = Math.cos(a), s = Math.sin(a); return `M${c * r * 0.2} ${s * r * 0.2}Q${c * k * 0.6 - s * w} ${s * k * 0.6 + c * w} ${c * k} ${s * k}Q${c * k * 0.6 + s * w} ${s * k * 0.6 - c * w} ${c * r * 0.2} ${s * r * 0.2}Z` }).join('')
export function daisy(r: number, seed: number): N { const g = group(new Node(parseSvgPath(petals(r, 19, seed))).fill('#f7f5ee', 1).stroke('#cfcdc2', r * 0.02, 0.7), new Node(parseSvgPath(petals(r * 0.8, 14, seed + 0.2))).fill('#ffffff', 0.85), circle(r * 0.27, { fill: '#f2b21d', stroke: null }), circle(r * 0.15, { fill: '#e39a08', stroke: null }).at(-r * 0.03, r * 0.04)); return g }
/** Blades that stand, with daisies on stems: 800 by 190 px for 8 by 1.9 units, with its foot at the lower edge. */
export function card(): N {
    const out: N[] = [], blade = (x: number, h: number, bend: number, w: number, u: number, dx: number) => { const y0 = 95, x0 = x - 400 + dx; return new Node(parseSvgPath(`M${x0 - w} ${y0}Q${x0 - w * 0.8 + bend * 0.2} ${y0 - h * 0.55} ${x0 + bend} ${y0 - h}Q${x0 + w * 0.9 + bend * 0.3} ${y0 - h * 0.5} ${x0 + w} ${y0}Z`)).fill(linearGradient([x0, y0], [x0 + bend, y0 - h], [[0, mix(DARK, MID, 0.05)], [0.45, mix(DARK, MID, 0.4 + 0.5 * u)], [1, mix(MID, PALE, 0.2 + 0.7 * u)]]), 1) }
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 110; i++) { const k = layer * 200 + i, x = (i + hash(k, 1)) / 110 * 800, h = (34 + 112 * hash(k, 2) ** 2.2 + 18 * layer * 0.4) * (0.8 + 0.4 * Math.sin(x / 800 * Math.PI * 4 + layer)), bend = (hash(k, 3) - 0.45) * h * 0.55; for (const dx of x < 90 ? [0, 800] : x > 710 ? [0, -800] : [0]) out.push(blade(x, h, bend, 2.2 + 2.6 * hash(k, 4), hash(k, 5) * (0.6 + 0.2 * layer), dx)) }
    for (let i = 0; i < 4; i++) { const x = 70 + (i + 0.8 * hash(i, 11)) / 4 * 660, h = 72 + 82 * hash(i, 12), lean = (hash(i, 13) - 0.5) * 24, x0 = x - 400, y1 = 95 - h; out.push(new Node(parseSvgPath(`M${x0} 95Q${x0} ${95 - h * 0.5} ${x0 + lean} ${y1}`)).stroke('#4d7a22', 2.6, 1)); out.push(daisy(13 + 6 * hash(i, 14), hash(i, 15) * 6).scale([1, 0.55 + 0.4 * hash(i, 16)]).at(x0 + lean, y1)) }
    return group(...out)
}
/** Grass from above: 900 by 900 px for 9 by 9 units. */
export function turf(): N {
    const groups = new Map<string, string[]>()
    for (let i = 0; i < 5200; i++) { const x = hash(i, 1) * 900 - 450, y = hash(i, 2) * 900 - 450, clump = 0.5 + 0.5 * Math.sin(x / 900 * Math.PI * 4 + 2 * Math.sin(y / 900 * Math.PI * 2)), a = (hash(i, 3) - 0.5) * 2.4 + 0.9 + clump, l = 18 + 30 * hash(i, 4), u = i / 5200, w = 2.2 + 2.2 * hash(i, 6), c = Math.cos(a) * l, s = Math.sin(a) * l; const color = u < 0.35 ? mix(DARK, MID, 0.15 + 0.3 * hash(i, 5)) : mix(MID, PALE, (u - 0.35) * 0.9 * hash(i, 5)), list = groups.get(color) ?? []; for (const dx of x > 400 ? [0, -900] : x < -400 ? [0, 900] : [0]) for (const dy of y > 400 ? [0, -900] : y < -400 ? [0, 900] : [0]) list.push(`M${x + dx - s / l * w} ${y + dy + c / l * w}Q${x + dx + c * 0.6} ${y + dy + s * 0.6} ${x + dx + c} ${y + dy + s + l * 0.12}Q${x + dx + c * 0.5} ${y + dy + s * 0.5} ${x + dx + s / l * w} ${y + dy - c / l * w}Z`); groups.set(color, list) }
    return group(new Node(parseSvgPath('M-450 -450L450 -450L450 450L-450 450Z')).fill(mix(DARK, MID, 0.12), 1), ...[...groups].map(([color, d]) => new Node(parseSvgPath(d.join(''))).fill(color, 1)))
}

/** The two drawings as textures, with their places: a drawing is as wide as its marks. */
const made = (node: N) => { const b = node.bounds(); return { texture: picture(node, { width: b.width / 100 }), at: [(b.x + b.width / 2) / 100, -(b.y + b.height / 2) / 100, b.width / 100, b.height / 100] as [number, number, number, number] } }
export const grassTextures = () => { const a = made(card()), b = made(turf()); return { textures: { card: a.texture, turf: b.texture }, uniforms: { cardAt: a.at, turfAt_: b.at } } }
