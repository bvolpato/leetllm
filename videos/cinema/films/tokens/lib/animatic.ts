// The animatic: the state of the film (state.ts), drawn with flat shapes and type.
import { Node, circle, circlePath, clamp, dynamic, linearGradient, parseSvgPath, polyPath, radialGradient, rect, rectPath, text, transformPath, type Path, type TextNode, type Vec } from 'vizmatic/stage'
import { state, type State, type Strip } from './state'
import { FACE, INK, lazy, lerp, wide, type Block, type Ink, type Thing } from './things'

const GROUND = '#f4f1ec'
const texts = new Map<string, TextNode>()
function type(value: string, size: number, color: string, weight: 400 | 600 | 700, anchor: 'left' | 'center' | 'right' = 'center', tracking = -0.005): TextNode {
    const key = `${value}|${size.toFixed(1)}|${color}|${weight}|${anchor}`
    let node = texts.get(key)
    if (!node) { node = text(value, { size: Math.round(size * 10) / 10, font: FACE, weight, color, anchor, align: anchor, tracking }); texts.set(key, node) }
    return node.clone()
}
const mix = (a: string, b: string, u: number) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(u))).toString(16).padStart(2, '0')).join('')

/** A box with other corners at the left and at the right, top and bottom. */
function box(x: number, y: number, w: number, h: number, tl: number, tr: number, br: number, bl: number): Path {
    const c = (r: number) => Math.max(0.01, Math.min(r, w / 2, h / 2)), k = 0.5523
    tl = c(tl); tr = c(tr); br = c(br); bl = c(bl)
    const X = x + w, Y = y + h
    return parseSvgPath(`M${x + tl} ${y}L${X - tr} ${y}C${X - tr + tr * k} ${y} ${X} ${y + tr - tr * k} ${X} ${y + tr}L${X} ${Y - br}C${X} ${Y - br + br * k} ${X - br + br * k} ${Y} ${X - br} ${Y}L${x + bl} ${Y}C${x + bl - bl * k} ${Y} ${x} ${Y - bl + bl * k} ${x} ${Y - bl}L${x} ${y + tl}C${x} ${y + tl - tl * k} ${x + tl - tl * k} ${y} ${x + tl} ${y}Z`)
}
/** A soft shadow from a few boxes. */
function shadow(x: number, y: number, w: number, h: number, r: number, up: number, a: number): Node[] {
    const n = 4
    return Array.from({ length: n }, (_, i) => { const g = (i + 0.5) / n * (14 + up * 0.5); return rect(w + g * 2 - 10, h + g * 2 - 10, { radius: r + g, fill: '#6b5d48', stroke: null }).at(x + 4 + up * 0.35, y + 12 + up * 0.7).opacity(a * 0.055 * (1 - up / 220)) })
}

function block(b: Block): Node[] {
    const k = b.k ?? 1, r = 17 * b.size / 96 + 3, lift = b.lift ?? 0, L = b.joinL ?? 0, R = b.joinR ?? 0, blue = b.blue ?? 0
    const g = new Node().at(b.x, b.y - lift).set('sx', k).set('sy', k)
    if (b.rot) g.set('rotation', b.rot)
    const w = b.w + (R > 0.5 ? 1.5 : 0), h = b.h, x = -b.w / 2, y = -h / 2, rl = r * (1 - L), rr = r * (1 - R), fh = h - b.edge, out: Node[] = []
    if (L + R < 0.5) out.push(...shadow(0, lift * 0.25, w, h, r, lift, b.a))
    const lit = b.lit ?? 0
    const body = new Node(box(x, y, w, fh + (b.edge > 0 ? 1 : 0), rl, rr, b.edge > 0 ? 0 : rr, b.edge > 0 ? 0 : rl))
    body.fill(linearGradient([0, y], [0, y + fh], [[0, '#ffffff'], [1, mix('#faf8f4', '#fff1d8', lit)]]), b.a)
    out.push(body)
    if (b.edge > 0) {
        const edge = new Node(box(x, y + fh, w, b.edge, 0, 0, rr, rl))
        edge.fill(blue > 0 ? linearGradient([0, y + fh], [0, y + h], [[0, mix('#e9e4da', '#2557dc', blue)], [1, mix('#ddd6c9', '#1440b0', blue)]]) : linearGradient([0, y + fh], [0, y + h], [[0, '#ece7de'], [1, '#e0d9cd']]), b.a)
        out.push(edge)
        if (blue > 0.02 && b.num !== undefined) out.push(type(b.num, b.edge * 0.79, '#ffffff', 600).at(0, y + fh + b.edge / 2 + 1).opacity(b.a * blue))
    }
    const ring = new Node(box(x, y, w, h, rl, rr, rr, rl))
    if (L < 0.5 && R < 0.5) { ring.stroke(lit > 0.02 ? mix('#e2dccf', '#2f343b', lit) : '#e2dccf', 2 + lit * 5, b.a); out.push(ring) }
    const dot = b.space ? b.size * 0.3 : 0, ink = mix(INK.pale, INK.red, b.red ?? 1)
    if (b.space) out.push(circle(b.size * 0.095, { fill: ink, stroke: null }).at(b.text === '' ? 0 : x + b.size * 0.22, y + fh / 2 + b.size * 0.06).opacity(b.a * (b.dot ?? 1)))
    if (b.text && !b.blank) out.push(type(b.text, b.size, ink, 700).at(dot / 2 - (b.space && L + R > 0 ? 0 : 0), y + fh / 2 + 2).opacity(b.a))
    g.add(...out)
    return [g]
}

function draw(x: Thing): Node[] {
    switch (x.kind) {
        case 'block': return block(x)
        case 'label': {
            const node = type(x.text, x.size, INK[x.ink], x.weight ?? 600, x.anchor ?? 'center').at(x.x, x.y).opacity(x.a)
            if (x.strike) return [type(x.text, x.size, mix(INK[x.ink], INK.grey, x.strike), x.weight ?? 600, x.anchor ?? 'center').at(x.x, x.y).opacity(x.a * (1 - 0.35 * x.strike))]
            return [node]
        }
        case 'plate': {
            const r = Math.min(16, x.h * 0.22)
            const g = new Node().at(x.x, x.y).set('sx', x.k ?? 1).set('sy', x.k ?? 1)
            g.add(...shadow(0, 0, x.w, x.h, r, 4, x.a * 0.8), new Node(box(-x.w / 2, -x.h / 2, x.w, x.h, r, r, r, r)).fill(linearGradient([0, -x.h / 2], [0, x.h / 2], [[0, mix('#2557dc', '#8d97ad', x.dim ?? 0)], [1, mix('#1440b0', '#7b8499', x.dim ?? 0)]]), x.a), type(x.text, x.size, '#ffffff', 600).at(0, 1).opacity(x.a))
            return [g]
        }
        case 'panel': {
            const r = x.r ?? 24, out: Node[] = x.shadow ? shadow(x.x, x.y, x.w, x.h, r, 8, x.a * x.shadow) : []
            out.push(rect(x.w, x.h, { radius: r, fill: x.fill, stroke: x.line ?? null, width: 4 }).at(x.x, x.y).opacity(x.a))
            return out
        }
        case 'bracket': {
            const u = x.u ?? 1, w = x.w / 2 * u, d = x.down ? -1 : 1, h = 26
            return [new Node(polyPath([[x.x - w, x.y + d * h], [x.x - w, x.y], [x.x + w, x.y], [x.x + w, x.y + d * h]] as Vec[])).stroke(INK[x.ink ?? 'graphite'], 7, x.a)]
        }
        case 'model': {
            const r = Math.min(26, x.h * 0.2), out: Node[] = shadow(x.x, x.y, x.w, x.h, r, 10, x.a)
            out.push(rect(x.w, x.h, { radius: r, fill: linearGradient([0, -x.h / 2], [0, x.h / 2], [[0, '#474d56'], [0.12, '#3a4048'], [1, '#2a2f36']]), stroke: null }).at(x.x, x.y).opacity(x.a))
            for (const s of x.slots ?? []) out.push(rect(s.w, s.h + 10, { radius: 18, fill: '#15181c', stroke: '#565d67', width: 2 }).at(x.x + s.x, x.y + s.y).opacity(x.a))
            if (x.label) out.push(type(x.label, x.labelSize ?? 64, '#ffffff', 700).at(x.x + (x.labelAt?.[0] ?? 0), x.y + (x.labelAt?.[1] ?? 0)).opacity(x.a))
            return out
        }
        case 'gate': {
            const out: Node[] = [], steel = (w: number, h: number) => linearGradient([-w / 2, -h / 2], [w / 2, h / 2], [[0, '#aab0b8'], [0.5, '#8b929b'], [1, '#6f767f']])
            if (x.lies) {
                out.push(...shadow(x.x, x.y, x.w, x.h, 18, 8, x.a), rect(x.w, x.h, { radius: 18, fill: linearGradient([0, -x.h / 2], [0, x.h / 2], [[0, '#b4bac1'], [1, '#878e97']]), stroke: null }).at(x.x, x.y).opacity(x.a))
                return out
            }
            const top = x.y - x.h / 2 - 26, drop = x.down ?? 0
            // The rail with its two feet.
            out.push(rect(x.w, 92, { radius: 20, fill: linearGradient([0, -46], [0, 46], [[0, '#c4c9cf'], [1, '#979ea7']]), stroke: null }).at(0, top).opacity(x.a))
            for (const s of [-1, 1]) out.push(rect(26, x.h - 10, { radius: 8, fill: linearGradient([-13, 0], [13, 0], ['#b4bac1', '#7d848d']), stroke: null }).at(s * (x.w / 2 - 22), x.y + 20).opacity(x.a))
            // The blade.
            const bx = clamp(x.x, -x.w / 2 + 30, x.w / 2 - 30), y0 = top + 60, y1 = lerp(x.y - 84, x.y + 150, drop)
            out.push(new Node(polyPath([[bx - 30, y0], [bx + 30, y0], [bx + 30, y1 - 40], [bx, y1], [bx - 30, y1 - 40]] as Vec[], true)).fill(linearGradient([bx - 30, 0], [bx + 30, 0], [[0, '#e8ebee'], [0.48, '#c6ccd2'], [0.52, '#9aa1aa'], [1, '#7b828b']]), x.a), rect(96, 40, { radius: 10, fill: '#4a5058', stroke: null }).at(bx, top + 62).opacity(x.a))
            void steel
            return out
        }
        case 'row': {
            const lit = x.lit ?? 0, shift = -(x.out ?? 0) * 74, g = new Node().at(x.x + shift, x.y), w = x.w, h = x.h, numW = x.numW ?? Math.max(250, wide('151,669', x.size, 600) + 50)
            g.add(...shadow(0, 0, w, h, 14, (x.out ?? 0) * 30, x.a * 0.6), rect(w, h, { radius: 14, fill: mix('#ffffff', '#fff4de', lit), stroke: lit > 0.01 ? mix('#e2dccf', '#2f343b', lit) : '#e2dccf', width: 2 + lit * 5 }).opacity(x.a),
                new Node(box(-w / 2, -h / 2, numW, h, 14, 0, 0, 14)).fill(mix('#8b9fd2', '#1747c4', 0.5 + lit * 0.5), x.a), type(x.num, x.size * 0.86, '#ffffff', 600, x.numW ? 'center' : 'right').at(x.numW ? -w / 2 + numW / 2 : -w / 2 + numW - 26, 1).opacity(x.a), type(x.text, x.size, INK.red, 700, 'left').at(-w / 2 + numW + (x.numW && !x.space ? 26 : 56), 0).opacity(x.a))
            if (x.space) g.add(circle(x.size * 0.085, { fill: INK.red, stroke: null }).at(-w / 2 + numW + 30, 3).opacity(x.a))
            return [g]
        }
        case 'cubes': {
            const out: Node[] = [], full = Math.floor(x.n), s = x.size
            for (let i = 0; i < Math.ceil(x.n); i++) {
                const u = i < full ? 1 : x.n - full, c = x.cols ? i % x.cols : i, r = x.cols ? Math.floor(i / x.cols) : 0
                out.push(rect(s * u, s * u, { radius: s * 0.16, fill: mix(INK[x.ink ?? 'graphite'], '#1b1e22', x.lit ?? 0), stroke: null }).at(x.x + c * (s + x.gap) + s / 2, x.y + r * (s + x.gap)).opacity(x.a))
            }
            return out
        }
        case 'rule': {
            const u = x.u ?? 1
            if (u <= 0) return []
            const [tx, ty] = [lerp(x.x, x.to[0], u), lerp(x.y, x.to[1], u)], line = new Node(polyPath([[x.x, x.y], [tx, ty]] as Vec[])).stroke(INK[x.ink], x.width, x.a)
            if (x.dash) line.set('dash', [26, 18])
            const out = [line]
            if (x.arrow) { const a = Math.atan2(ty - x.y, tx - x.x), s = x.width * 2.6 + 8, p = (d: number): Vec => [tx - Math.cos(a + d) * s, ty - Math.sin(a + d) * s]; out.push(new Node(polyPath([p(0.5), [tx, ty], p(-0.5)] as Vec[])).stroke(INK[x.ink], x.width, x.a)) }
            return out
        }
        case 'ring': {
            if ((x.u ?? 1) <= 0.01) return []
            const n = rect(x.w, x.h, { radius: x.r, fill: null, stroke: INK[x.ink], width: x.width }).at(x.x, x.y).opacity(x.a)
            n.set('trimTo', clamp(x.u ?? 1))
            return [n]
        }
        case 'socket': {
            const out: Node[] = [rect(x.w, x.w * 1.12, { radius: x.w * 0.2, fill: x.lit ? mix(x.dark ? '#14171b' : '#e3ddd2', '#ffffff', x.lit) : x.dark ? '#14171b' : '#e3ddd2', stroke: x.dark ? '#59606a' : '#cfc7b8', width: 3 }).at(x.x, x.y).opacity(x.a)]
            if (x.text) out.push(type(x.text, x.w * 0.72, INK[x.ink ?? 'grey'], 700).at(x.x, x.y).opacity(x.a))
            return out
        }
        case 'tiles': {
            const colors = ['#cbc5ba', INK.red, INK.cobalt, '#ffffff', INK.red], groups: Path[][] = [[], [], [], [], []], checks: Path[] = [], rows = Math.ceil(x.n / x.cols)
            for (let i = 0; i < x.n; i++) {
                const c = i % x.cols, r = Math.floor(i / x.cols), tone = x.tone(i) >= 0 && (x.turn?.(i) ?? 0) > 0.5 ? 4 : x.tone(i)
                if (tone < 0) continue
                const px = x.x + (c - (x.cols - 1) / 2) * x.pitch[0], py = x.y + (r - (rows - 1) / 2) * x.pitch[1] - (x.drop?.(i) ?? 0)
                if (tone === 4) { const s = x.size[1]; checks.push(polyPath([[px - s * 0.34, py + s * 0.02], [px - s * 0.08, py + s * 0.27], [px + s * 0.38, py - s * 0.28]] as Vec[])) }
                groups[tone]!.push(rectPath(px - x.size[0] / 2, py - x.size[1] / 2, x.size[0], x.size[1], Math.min(8, x.size[1] * 0.2)))
            }
            const out = groups.flatMap((g, k) => (g.length === 0 ? [] : [new Node(g.flat() as unknown as Path).fill(colors[k]!, x.a).stroke(k >= 3 ? (k === 4 ? INK.graphite : '#d6cfc1') : '#00000000', k >= 3 ? (k === 4 ? 3.5 : 2) : 0, x.a)]))
            if (checks.length) out.push(new Node(checks.flat() as unknown as Path).stroke(INK.graphite, x.size[1] * 0.17, x.a))
            return out
        }
        case 'coin': return [circle(x.r, { fill: radialGradient([-x.r * 0.3, -x.r * 0.3], x.r * 1.5, [[0, '#8a929c'], [1, '#3c424a']]), stroke: '#2f343b', width: 4 }).at(x.x, x.y).opacity(x.a), circle(x.r * 0.76, { fill: null, stroke: '#c6ccd2', width: 3 }).at(x.x, x.y).opacity(x.a), type('$', x.r * 1.05, '#ffffff', 700).at(x.x, x.y).opacity(x.a)]
        case 'mark': {
            const s = x.size, c = INK[x.ink], st = (p: Vec[], w = s * 0.16) => { const n = new Node(polyPath(p.map(([a, b]) => [x.x + a * s, x.y + b * s] as Vec))).stroke(c, w, x.a); n.set('trimTo', clamp(x.u ?? 1)); return n }
            if (x.of === 'check') return [st([[-0.4, 0.02], [-0.1, 0.34], [0.46, -0.36]])]
            if (x.of === 'cross') return [st([[-0.34, -0.34], [0.34, 0.34]]), st([[0.34, -0.34], [-0.34, 0.34]])]
            if (x.of === 'plus') return [st([[-0.36, 0], [0.36, 0]]), st([[0, -0.36], [0, 0.36]])]
            if (x.of === 'equals') return [st([[-0.36, -0.15], [0.36, -0.15]]), st([[-0.36, 0.15], [0.36, 0.15]])]
            if (x.of === 'arrow') return [st([[-0.5, 0], [0.5, 0]], s * 0.12), st([[0.16, -0.32], [0.5, 0], [0.16, 0.32]], s * 0.12)]
            return [rect(s, s * 0.8, { radius: s * 0.14, fill: c, stroke: null }).at(x.x, x.y + s * 0.2).opacity(x.a), new Node(parseSvgPath(`M${x.x - s * 0.28} ${x.y - s * 0.15}V${x.y - s * 0.4}A${s * 0.28} ${s * 0.28} 0 0 1 ${x.x + s * 0.28} ${x.y - s * 0.4}V${x.y - s * 0.15}`)).stroke(c, s * 0.14, x.a)]
        }
        case 'outline': {
            const k = x.size / x.em, node = new Node(outlineOf(x.d)).fill(INK[x.ink], x.a)
            return [new Node().at(x.x - x.w * k / 2, x.y).set('sx', k).set('sy', k).add(node)]
        }
        case 'lines': return lines(x)
        case 'field': return Array.from({ length: x.cells.length }, (_, i) => i).flatMap((i) => {
            const q = x.cells[i]!, c = i % x.cols, dir = x.of === 'row' ? 1 : -1, dy = dir * (Math.floor(i / x.cols) - x.p) * x.pitch[1], px = x.x + (c - (x.cols - 1) / 2) * x.pitch[0], py = x.y + dy
            return Math.abs(dy) > 420 || py > 500 || py > (x.slot ?? 999) - 60 ? [] : draw(x.of === 'row' ? { kind: 'row', id: `${x.id}${i}`, x: px, y: py, a: x.a, num: q.num, text: q.text ?? '', space: q.space, w: x.w, h: x.h, size: x.size } : { kind: 'plate', id: `${x.id}${i}`, x: px, y: py, a: x.a, text: q.num, w: x.w, h: x.h, size: x.size })
        })
        case 'toy': return x.of === 'crumb' ? [rect(x.size, x.size, { radius: 2, fill: '#ffffff', stroke: '#d8d1c4', width: 2 }).at(x.x, x.y - (x.lift ?? 0)).opacity(x.a)] : [circle(x.size * 0.4, { fill: x.of === 'strawberry' ? INK.red : '#c9a98f', stroke: null }).at(x.x, x.y - x.size * 0.4 - (x.lift ?? 0)).opacity(x.a * 0.6)]
    }
}
const outlines = new Map<string, Path>()
const outlineOf = (d: string) => { let p = outlines.get(d); if (!p) { p = parseSvgPath(d); outlines.set(d, p) } return p }
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Text from far: rows of words as bars. Some places are the red word. */
function lines(x: Extract<Thing, { kind: 'lines' }>): Node[] {
    const grey: Path[] = [], red: Path[] = [], pitch = x.h / x.rows, zoom = x.zoom ?? 1, mid = (x.rows - 1) / 2
    let n = x.seed * 1000
    for (let r = 0; r < x.rows; r++) {
        let at = -x.w / 2
        const y = -x.h / 2 + (r + 0.5) * pitch
        if ((y - x.size / 2) * zoom + x.y < -428 || (y + x.size / 2) * zoom + x.y > 470) continue
        while (at < x.w / 2) {
            n++
            const isRed = rnd(n * 1.7) * 1000 < x.hits, w = isRed ? x.size * 4.8 : x.size * (1 + 5 * rnd(n)), end = Math.min(at + w, x.w / 2)
            ;(isRed && end - at > x.size * 4 ? red : grey).push(rectPath(at, y - x.size / 2, end - at, x.size, x.size * 0.3))
            at = end + x.size * 0.8
        }
    }
    const out = [new Node(grey.flat() as unknown as Path).fill('#cdc6b9', x.a)]
    if (red.length) out.push(new Node(red.flat() as unknown as Path).fill(mix('#cdc6b9', INK.red, x.lit), x.a))
    void mid
    return [new Node().at(x.x, x.y).set('sx', zoom).set('sy', zoom).add(...out)]
}

// ── The strip ───────────────────────────────────────────────────────────────

const WORDS = [['text', 'text', 'red'], ['tokens', 'tokens', 'red'], ['ids', 'token IDs', 'cobalt'], ['model', 'model', 'graphite']] as const
const STRIP_SIZE = 56, ARROW = 124
const stripWidths = lazy(() => WORDS.map(([, w]) => wide(w, STRIP_SIZE, 700)))
export const STRIP_Y = -484
export function drawStrip(s: Strip): Node[] {
    if (s.a < 0.01) return []
    const out: Node[] = [rect(1832, 92, { radius: 30, fill: '#ffffff', stroke: null }).at(0, STRIP_Y).opacity(s.a * 0.88)], STRIP_W = stripWidths(), STRIP_ALL = STRIP_W.reduce((a, b) => a + b, 0) + ARROW * 3
    // Which of the three questions.
    for (let i = 1; i <= 3; i++) {
        const on = i === s.question, x = -858 + (i - 1) * 78
        out.push(circle(30, { fill: on ? INK.graphite : '#e4ded3', stroke: null }).at(x, STRIP_Y).opacity(s.a), type(String(i), 48, on ? '#ffffff' : '#837e76', 700).at(x, STRIP_Y + 1).opacity(s.a))
    }
    let x = -STRIP_ALL / 2 + 110
    WORDS.forEach(([key, word, ink], i) => {
        const w = STRIP_W[i]!, lit = s.lit[key], shown = clamp(s.build * 4 - i), mid = x + w / 2, ghost = key === 'model' ? s.ghost : 0
        if (lit > 0.01) out.push(rect(w + 40, 78, { radius: 20, fill: ink === 'red' ? '#fbe4e3' : ink === 'cobalt' ? '#dfe7fb' : '#dfdeda', stroke: null }).at(mid, STRIP_Y).opacity(s.a * lit * shown))
        out.push(type(word, STRIP_SIZE, mix('#6b655d', INK[ink as Ink], lit), 700).at(mid, STRIP_Y).opacity(s.a * shown * (1 - ghost * 0.7)))
        x += w
        if (i < 3) {
            const a = s.arrows[i]!, d = s.back > 0.5 ? -1 : 1, cx = x + ARROW / 2, c = mix('#9a938a', INK.graphite, a), l = 30
            out.push(new Node(polyPath([[cx - l, STRIP_Y], [cx + l, STRIP_Y]] as Vec[])).stroke(c, 7, s.a * shown), new Node(polyPath([[cx + d * (l - 18), STRIP_Y - 17], [cx + d * l, STRIP_Y], [cx + d * (l - 18), STRIP_Y + 17]] as Vec[])).stroke(c, 7, s.a * shown))
            if (i === 1 && s.vocabulary > 0.01) {
                const vw = wide('vocabulary', 56, 600) + 44
                out.push(new Node(polyPath([[cx, STRIP_Y + 10], [cx, STRIP_Y + 42]] as Vec[])).stroke(INK.graphite, 6, s.a * s.vocabulary), rect(vw, 68, { radius: 18, fill: INK.graphite, stroke: null }).at(cx, STRIP_Y + 74).opacity(s.a * s.vocabulary), type('vocabulary', 56, '#ffffff', 600).at(cx, STRIP_Y + 74).opacity(s.a * s.vocabulary))
            }
            x += ARROW
        }
    })
    return out
}

/** The labels that lie on the picture. */
export function overlay(s: State): Node[] {
    const first = s.over[0]
    return [...(first ? [rect(1832, 84, { radius: 28, fill: '#ffffff', stroke: null }).at(0, first.y).opacity(Math.max(...s.over.map((x) => x.a)) * 0.84)] : []), ...s.over.map((x) => type(x.text, x.size, INK[x.ink], x.weight ?? 600, x.anchor ?? 'center').at(x.x, x.y).opacity(x.a))]
}

export function picture(s: State): Node[] {
    const world = new Node().set('sx', s.view.k).set('sy', s.view.k).at(-(s.view.x + s.pan) * s.view.k, -s.view.y * s.view.k), pinned: Node[] = []
    // Blocks that are still one body have one shadow, under all of them.
    const run = s.things.filter((x): x is Block => x.kind === 'block' && (x.joinL ?? 0) + (x.joinR ?? 0) >= 0.5)
    for (let i = 0; i < run.length; i++) {
        const b = run[i]!, k = b.k ?? 1, x0 = b.x - b.w * k / 2
        let e = b
        while ((e.joinR ?? 0) >= 0.5 && run[i + 1] && Math.abs(run[i + 1]!.y - b.y) < 1) e = run[++i]!
        const x1 = e.x + e.w * k / 2
        world.add(...shadow((x0 + x1) / 2, b.y, x1 - x0, b.h * k, 18, 0, b.a))
    }
    for (const x of s.things) { if (x.pin) pinned.push(...draw(x)); else world.add(...draw(x)) }
    return [
        rect(1920, 1080, { fill: radialGradient([-500, -700], 2100, [[0, '#fdfcfa'], [0.55, '#f7f4ef'], [1, '#ece7de']]), stroke: null }),
        world, ...pinned, ...drawStrip(s.strip), ...overlay(s),
    ]
}
export const animatic = () => dynamic((t) => picture(state(t)))
void GROUND; void circlePath; void transformPath
