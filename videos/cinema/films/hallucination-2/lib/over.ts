// The labels of the writer over the picture: plates of enamel: light letters on dark, and what people read or ask on white. Their words, sizes and times come from data/check.json.
import { group, rect, text, textWidth, type Node } from 'vizmatic/stage'
import { go, row } from './times'

export interface Over { id: string; x: number; y: number; align?: 'left' | 'center' | 'right'; ink?: string; /** A plate of white enamel: red letters are text as people read it. */ plate?: 'red' | 'dark'; words?: string; size?: number; dark?: string; /** How dark it is behind the letters. */ deep?: number; /** Later than the writer has it, where the thing itself shows the words before. */ on?: number; off?: number; /** Its words in lines. */ lines?: readonly string[]; /** Its words as the voice says them. */ live?: (t: number) => string; /** A place of the picture that it stands at: x and y are from there. It is not there when the place is out of the frame. */ spot?: (t: number) => readonly [number, number] | null }
export function overlay(given: readonly Over[], t: number): Node[] {
    const back: Node[] = [], ahead: Node[] = [], list = given.flatMap((o) => (o.lines ? o.lines.map((words, i): Over => ({ ...o, words, y: o.y + i * row(o.id).px * 1.22, lines: undefined as never })) : [o]))
    for (const o of list) {
        const r = row(o.id), a = Math.min(go(t, (o.on ?? r.on) - 0.05, 0.25), 1 - go(t, (o.off ?? r.off) - 0.1, 0.3)); if (a < 0.02) continue
        const sp = o.spot?.(t); if (o.spot && (!sp || Math.abs(sp[0]) > 1010)) continue
        const said = o.live?.(t) ?? o.words ?? r.text, size = o.size ?? r.px, w = textWidth(said, size, { font: 'sans', weight: 700 }), pw = o.plate ? w + size * 0.95 : w + size * 0.62, cx = Math.max(-912 + pw / 2, Math.min(912 - pw / 2, (o.align === 'left' ? o.x + w / 2 : o.align === 'right' ? o.x - w / 2 : o.x) + (sp ? sp[0] : 0))), cy = o.y + (sp ? Math.max(-380 - o.y, Math.min(380 - o.y, sp[1])) : 0), letters_ = (color: string) => text(said, { size, font: 'sans', weight: 700, color, anchor: 'center', align: 'center' })
        if (o.plate) {
            const W = w + size * 0.95, H = size * 1.5, rad = size * 0.22
            back.push(group(rect(W + 8, H + 8, { radius: rad + 4, fill: '#05070c', stroke: null }).at(5, 9).opacity(0.28), rect(W + 4, H + 4, { radius: rad + 2, fill: '#05070c', stroke: null }).at(3, 5).opacity(0.35), rect(W, H, { radius: rad, fill: '#d9d8d1', stroke: null }), rect(W - 3, H - 5, { radius: rad - 1, fill: '#f1f0ea', stroke: null }).at(0, -1.5), rect(W - size * 0.20, H - size * 0.20, { radius: rad * 0.7, fill: null, stroke: '#16213f', width: Math.max(2, size * 0.035) })).at(cx, cy).opacity(a))
            ahead.push(letters_(o.plate === 'red' ? '#b3121c' : '#131c36').at(cx, cy + 1).opacity(a)); continue
        }
        // A plate of dark enamel, as the bar of the questions has: its letters are read over each picture.
        const H2 = size * 1.20; back.push(group(rect(pw + 2, H2 + 2, { radius: size * 0.19, fill: '#4a5563', stroke: null }).opacity(0.55), rect(pw, H2, { radius: size * 0.18, fill: '#0a1120', stroke: null }).opacity(0.90)).at(cx, cy).opacity(a))
        ahead.push(letters_(o.ink ?? '#f8f4ea').at(cx, cy).opacity(a))
    }
    return [...back, ...ahead]
}
