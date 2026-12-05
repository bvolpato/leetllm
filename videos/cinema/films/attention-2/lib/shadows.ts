// The shadows on the cloth, as shapes of one color with cuts in it, like the figures of a shadow theater. The ground is at y = 0, and up is
// minus. An elephant is about 330 high, and its nose is a part of its own: a trunk, or a tree.
import { circle, ellipse, Node, parseSvgPath, polyPath, type Path, type Vec } from 'vizmatic/stage'
import { mixHex } from './paint'

type P = [number, number]
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
function curve(p: P, a: P, b: P, q: P, n = 26): P[] { return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * v * p[0] + 3 * v * v * u * a[0] + 3 * v * u * u * b[0] + u * u * u * q[0], v * v * v * p[1] + 3 * v * v * u * a[1] + 3 * v * u * u * b[1] + u * u * u * q[1]] }) }
/** A line that gets thinner, as a closed shape. `to` is how much of it is there. */
function taper(points: P[], w: (u: number) => number, to = 1): Path {
    const n = Math.max(2, Math.round((points.length - 1) * to) + 1), left: Vec[] = [], right: Vec[] = []
    for (let i = 0; i < n; i++) {
        const p = points[i]!, a = points[Math.max(0, i - 1)]!, b = points[Math.min(points.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, half = w(i / (points.length - 1)) / 2
        left.push([p[0] - dy / l * half, p[1] + dx / l * half]); right.push([p[0] + dy / l * half, p[1] - dx / l * half])
    }
    return polyPath([...left, ...right.reverse()], true)
}
const line = (p: P, q: P, n = 8): P[] => Array.from({ length: n + 1 }, (_, i) => [lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)])
export interface Ink { dark: string; pale: string }
const fill = (path: Path, color: string) => new Node(path).fill(color)
const svg = (d: string, color: string) => fill(parseSvgPath(d), color)
const cut = (d: string, color: string, width: number) => new Node(parseSvgPath(d)).stroke(color, width)
const spot = (x: number, y: number, r: number, color: string) => circle(r, { fill: color, stroke: null }).at(x, y)
const oval = (x: number, y: number, rx: number, ry: number, turn: number, color: string) => ellipse(rx, ry, { fill: color, stroke: null }).at(x, y).set('rotation', turn)

/** A tree that grows up from 0, 0. `grown` is how much of it is there. */
export function tree({ dark, pale }: Ink, grown = 1, bark = true): Node {
    const g = new Node(), k = Math.max(0.02, grown)
    g.set('sx', k).set('sy', k)
    g.add(svg('M-46 6C-30 -6 -27 -40 -25 -90C-24 -130 -27 -150 -30 -175L30 -175C26 -150 24 -130 26 -90C28 -40 34 -8 54 6Z', dark))
    g.add(fill(taper(curve([0, -130], [-20, -165], [-60, -185], [-92, -215]), (u) => lerp(26, 9, u)), dark), fill(taper(curve([4, -140], [25, -170], [60, -190], [88, -222]), (u) => lerp(26, 9, u)), dark))
    for (const [x, y, r] of [[0, -262, 74], [-72, -232, 52], [74, -236, 54], [-112, -214, 34], [116, -216, 36], [-44, -306, 48], [48, -306, 46], [0, -330, 40], [0, -214, 56], [-30, -206, 34], [32, -208, 34]] as const) g.add(spot(x, y, r, dark))
    for (const [x, y, r] of [[-20, -250, 9], [44, -262, 8], [-78, -240, 7], [86, -230, 8], [10, -300, 8], [-40, -296, 6], [56, -300, 6], [-6, -226, 7]] as const) g.add(spot(x, y, r, pale))
    if (bark) g.add(cut('M-8 -150C-12 -120 -6 -100 -9 -70M10 -120C6 -90 12 -60 8 -30M-14 -50C-16 -34 -12 -22 -18 -8', pale, 4))
    return g
}
/** Where the trunk belongs, and is not yet: its outline in dashes, from a face at 0, 0. */
function trunkOpen(ink: Ink, a: number): Node {
    const g = new Node(), points = [...curve([-18, -14], [42, 26], [92, 20], [96, -50]), ...curve([96, -50], [99, -112], [72, -150], [128, -168]).slice(1)], n = points.length, color = mixHex(ink.pale, ink.dark, 0.88 * a), side = (d: number): P[] => points.map((p, i) => { const q = points[Math.max(0, i - 1)]!, r = points[Math.min(n - 1, i + 1)]!, l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, h = lerp(66, 20, Math.min(1, i / (n - 1) * 1.15)) / 2 * d; return [p[0] - (r[1] - q[1]) / l * h, p[1] + (r[0] - q[0]) / l * h] })
    const round = [...side(1), ...side(-1).reverse()].slice(3, -3)
    for (let i = 0; i + 3 < round.length; i += 5) g.add(new Node(polyPath(round.slice(i, i + 4) as Vec[])).stroke(color, 8.5))
    return g
}
/** A tree that grows out of a face at 0, 0, to the right and up. */
function treeNose(ink: Ink, grown: number, sway = 0): Node { const g = new Node(); const t = tree(ink, 0.82 * grown); t.set('rotation', 62 * Math.PI / 180 + sway).at(-8, 0); g.add(t); return g }
/** An elephant's trunk, raised, from a face at 0, 0. */
function trunkNose({ dark, pale }: Ink, grown: number, k = 1, touch = 0, at: P = [150, 290]): Node {
    const g = new Node(), up_ = [...curve([-18, -14], [42, 26], [92, 20], [96, -50]), ...curve([96, -50], [99, -112], [72, -150], [128, -168]).slice(1)], down = curve([-18, -14], [60, 10], [at[0] - 30, at[1] * 0.35], at, up_.length - 1), points = up_.map((p, i): P => [lerp(p[0], down[i]![0], touch), lerp(p[1], down[i]![1], touch)])
    g.set('sx', k).set('sy', k)
    g.add(fill(taper(points, (u) => lerp(66, 20, Math.min(1, u * 1.15)), Math.max(0.06, grown)), dark))
    if (grown > 0.95) for (const u of [0.3, 0.38, 0.46, 0.54, 0.62, 0.7]) { const i = Math.round(u * (points.length - 1)), p = points[i]!, q = points[i + 1]!, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), h = lerp(66, 20, Math.min(1, u * 1.15)) * 0.28; g.add(new Node(polyPath([[p[0] - dy / l * h, p[1] + dx / l * h], [p[0] + dy / l * h, p[1] - dx / l * h]] as Vec[])).stroke(pale, 3)) }
    return g
}
export interface Nose { trunk?: number; tree?: number; /** How far the tree leans, in radians, and how much of its ink is there. */ sway?: number; treeInk?: number; /** A rim of light on the body, from 0 to 1. */ rim?: number; /** How far the trunk is on its way to leaves, and the leaves to a tree: 0 to 1. */ leaves?: number; /** The outline of a trunk that is not there. */ open?: number; /** How far the trunk reaches down, to a place from the face. */ touch?: number; at?: [number, number]; /** How far the ear is open, in radians, and how far the far legs are in a step. */ ear?: number; step?: number }
const weaker = (ink: Ink, a: number): Ink => ({ dark: mixHex(ink.pale, ink.dark, a), pale: ink.pale })
const ROUGH = Array.from({ length: 110 }, (_, i) => { const h = (k: number) => { const s = Math.sin((i + 1) * k) * 43758.5453; return s - Math.floor(s) }; return [h(12.99), h(78.23), h(37.72), h(91.17)] as const })
/** The trunk breaks into leaves, they whirl, and they come together as a tree. 0, 0 is the face. */
function breaking(ink: Ink, u: number): Node {
    const g = new Node(), points = [...curve([-18, -14], [42, 26], [92, 20], [96, -50]), ...curve([96, -50], [99, -112], [72, -150], [128, -168]).slice(1)], an = 62 * Math.PI / 180
    ROUGH.forEach(([a, b, c, d], i) => {
        const p = points[Math.floor(i / 110 * points.length)]!, v = Math.max(0, Math.min(1, (u - 0.05 - 0.38 * c) / 0.50)), w = v * v * (3 - 2 * v), r = 84 * Math.sqrt(a), th = b * 6.283, lx = r * Math.cos(th) * 0.82, ly = (-262 + r * Math.sin(th)) * 0.82
        const q: P = [lx * Math.cos(an) - ly * Math.sin(an) - 8, lx * Math.sin(an) + ly * Math.cos(an)], s = Math.sin(Math.PI * w), whirl = 130 * s, at: P = [lerp(p[0] + (a - 0.5) * 34, q[0], w) + whirl * Math.cos(d * 6.283 + 6 * w), lerp(p[1] + (b - 0.5) * 34, q[1], w) + whirl * 0.8 * Math.sin(d * 6.283 + 6 * w) + 50 * s]
        g.add(oval(at[0], at[1], 10 + 7 * d, 5 + 3 * a, d * 6 + u * 9, ink.dark))
    })
    return g
}
export function elephant(ink: Ink, nose: Nose): Node {
    const { dark, pale } = ink, g = new Node(), body = 'M-178 0C-176 -50 -190 -90 -186 -138C-182 -204 -130 -250 -52 -254C10 -256 58 -248 92 -236C118 -264 172 -276 208 -250C238 -228 244 -190 234 -156C226 -126 204 -112 176 -112C162 -112 150 -112 142 -116C140 -70 144 -36 148 0L84 0C84 -38 80 -70 66 -92C20 -78 -60 -78 -100 -92C-108 -60 -112 -30 -110 0Z'
    if ((nose.rim ?? 0) > 0.01) g.add(cut(body, mixHex(pale, '#e89a1c', nose.rim!), 26))
    // The far legs, the tail, the body, the head.
    const about = (n: Node, x: number, y: number, turn: number): Node => { const q = new Node(); n.at(-x, -y); q.add(n); return q.at(x, y).set('rotation', turn) }, step = nose.step ?? 0
    g.add(about(svg('M-92 -100L-44 -100C-46 -60 -48 -30 -46 -6L-96 -6C-92 -40 -90 -70 -92 -100Z', dark), -68, -100, 0.30 * step), about(svg('M26 -100L74 -100C70 -60 70 -30 74 -6L24 -6C28 -40 28 -70 26 -100Z', dark), 50, -100, -0.34 * step))
    g.add(fill(taper(curve([-172, -186], [-206, -160], [-198, -120], [-214, -86]), (u) => lerp(12, 5, u)), dark), oval(-216, -78, 8, 16, 0.3, dark))
    g.add(svg(body, dark))
    // A tusk, the ear and the eye.
    g.add(svg('M190 -118C216 -104 250 -108 272 -138C256 -96 222 -78 184 -98Z', dark))
    g.add(about(cut('M124 -226C74 -240 48 -196 64 -152C74 -124 98 -112 116 -126C134 -140 140 -164 136 -186', pale, 6), 124, -226, nose.ear ?? 0), spot(186, -206, 7, pale), cut('M-160 -4L-150 -4M-140 -4L-130 -4M98 -4L108 -4M118 -4L128 -4', pale, 5))
    if ((nose.trunk ?? 0) > 0.01) { const t = trunkNose(ink, nose.trunk!, 1, nose.touch ?? 0, nose.at); t.at(226, -176); g.add(t) }
    if ((nose.open ?? 0) > 0.02) { const t = trunkOpen(ink, nose.open!); t.at(226, -176); g.add(t) }
    if ((nose.tree ?? 0) > 0.01) { const t = treeNose(weaker(ink, nose.treeInk ?? 1), nose.tree!, nose.sway); t.at(222, -176); g.add(t) }
    const leaves = nose.leaves ?? 0
    if (leaves > 0.005 && leaves < 1) { const t = breaking(ink, leaves); t.at(222, -176); g.add(t) }
    return g
}
/** What the nose is, at `u` of the way from a trunk to a tree. */
export const broken = (u: number): Nose => ({ trunk: u < 0.45 ? 1 - u / 0.45 : 0, leaves: u, tree: u > 0.72 ? 0.8 + 0.2 * Math.min(1, (u - 0.72) / 0.28) : 0, treeInk: Math.max(0.05, Math.min(1, (u - 0.72) / 0.2)) })
export function camel(ink: Ink, nose: Nose): Node {
    const { dark, pale } = ink, g = new Node(), leg = (x: number, d: number) => fill(taper([...line([x, -150], [x + d, -74]), ...line([x + d, -74], [x + d * 0.4, 0]).slice(1)], (u) => (u < 0.5 ? lerp(40, 18, u * 2) : lerp(18, 20, u))), dark)
    g.add(leg(-112, 10), leg(-76, -8), leg(44, 8), leg(84, -6))
    for (const x of [-108, -80, 46, 82]) g.add(oval(x + 4, -4, 18, 8, 0, dark))
    g.add(svg('M-140 -140C-146 -190 -120 -212 -96 -214C-76 -262 -50 -292 -14 -292C18 -292 34 -250 52 -216C84 -212 104 -196 116 -168C112 -130 80 -118 30 -120C-20 -110 -80 -112 -110 -118Z', dark))
    g.add(fill(taper([...curve([88, -166], [150, -110], [176, -160], [184, -262])], (u) => lerp(70, 36, u)), dark))
    g.add(svg('M162 -258C158 -292 186 -306 214 -298C240 -292 262 -280 274 -262C282 -248 270 -232 252 -232C226 -230 206 -232 190 -226Z', dark), svg('M170 -290L160 -316L186 -300Z', dark))
    g.add(fill(taper(curve([-138, -176], [-160, -160], [-154, -130], [-160, -108]), (u) => lerp(9, 5, u)), dark), oval(-161, -100, 7, 13, 0.1, dark))
    g.add(spot(216, -276, 5, pale), cut('M240 -246L266 -248', pale, 4))
    if ((nose.trunk ?? 0) > 0.01) { const t = trunkNose(ink, nose.trunk!, 0.8); t.at(264, -256); g.add(t) }
    if ((nose.tree ?? 0) > 0.01) { const t = treeNose(ink, nose.tree!); t.set('sx', 0.8).set('sy', 0.8).at(262, -254); g.add(t) }
    return g
}
/** A car from the side, with its trunk open at the left. */
export function car({ dark, pale }: Ink): Node {
    const g = new Node()
    g.add(svg('M-236 -44L-230 -104C-200 -114 -160 -116 -118 -116C-92 -160 -60 -184 10 -184C70 -184 104 -160 136 -118C190 -114 226 -100 236 -78L240 -44Z', dark), fill(taper(line([-124, -118], [-226, -206]), (u) => lerp(16, 12, u)), dark), fill(taper(line([-214, -196], [-238, -190]), () => 12), dark))
    g.add(svg('M-84 -120C-66 -152 -42 -166 -6 -166L-6 -120ZM14 -166C62 -166 84 -150 108 -120L14 -120Z', pale), svg('M-222 -96L-136 -106L-136 -84L-222 -84Z', pale))
    for (const x of [-140, 146]) g.add(spot(x, -42, 44, dark), spot(x, -42, 18, pale))
    return g
}
/** A sleeve and a hand that comes from the left, with its finger at 0, 0. */
export function hand(): Node {
    const g = new Node()
    g.add(svg('M-620 -62L-150 -50C-142 -30 -142 26 -150 46L-620 66Z', '#27344c'), svg('M-166 -54L-132 -50C-124 -30 -124 26 -132 48L-166 50Z', '#3b4c6b'))
    g.add(svg('M-136 -40C-110 -54 -70 -56 -44 -44C-20 -34 -4 -22 6 -8C12 2 4 12 -8 8L-46 -4C-30 8 -18 18 -12 28C-8 38 -18 44 -28 38L-60 22C-52 32 -48 40 -52 48C-58 54 -70 50 -80 44C-104 44 -124 42 -136 40Z', '#d8a57c'))
    return g
}
/** A balance: at the left end an elephant's trunk, at the right end a tree. A lean over zero is to the trunk. The pivot is at 0, 0. */
export function balance(ink: Ink, half: number, lean: number): Node {
    const { dark } = ink, g = new Node(), an = -lean * 0.13, lx = -half * Math.cos(an), ly = -half * Math.sin(an), rx = half * Math.cos(an), ry = half * Math.sin(an), pan = (x: number, y: number) => [new Node(polyPath([[x - 66, y + 96], [x, y], [x + 66, y + 96]] as Vec[])).stroke(dark, 4), new Node(parseSvgPath(`M${x - 82} ${y + 96}L${x + 82} ${y + 96}C${x + 70} ${y + 122} ${x - 70} ${y + 122} ${x - 82} ${y + 96}Z`)).fill(dark)]
    g.add(new Node(polyPath([[0, -6], [0, 222]] as Vec[])).stroke(dark, 16), svg('M-70 234L70 234L40 212L-40 212Z', dark), new Node(polyPath([[lx, ly], [rx, ry]] as Vec[])).stroke(dark, 14), spot(0, 0, 16, dark), ...pan(lx, ly), ...pan(rx, ry))
    const strong = (a: number) => weaker(ink, Math.max(0.35, Math.min(1, a))), t = trunkNose(strong(0.65 + lean * 0.5), 1, 0.62), w = tree(strong(0.75 - lean * 0.5), 0.34)
    t.at(lx - 22, ly + 88); w.at(rx, ry + 97); g.add(t, w)
    return g
}
/** A twig that fell. */
export function twig({ dark }: Ink): Node { const g = new Node(); g.add(fill(taper(line([0, 0], [46, -18]), (u) => lerp(8, 3, u)), dark), oval(50, -26, 13, 7, -0.5, dark), oval(26, -20, 11, 6, -1.2, dark)); return g }
