// The branch in front of the window.
import { Node, letters, parseSvgPath, polyPath, type Vec } from 'vizmatic/stage'

/** A branch in front of the window, as a shape: its shadow lies on the wall. */
export function leaves() {
    const g = new Node(), hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
    const stem: Vec[] = Array.from({ length: 20 }, (_, i) => [i * 34 - 320, -60 * Math.sin(i / 19 * 1.9) + i * 9])
    g.add(new Node(polyPath(stem)).stroke('#000000', 12))
    for (let i = 1; i < 20; i++) for (const side of [-1, 1]) {
        const [x, y] = stem[i]!, k = 0.8 + 0.5 * hash(i * 2 + side), a = side * (0.75 + 0.5 * hash(i * 5 + side)) + 0.25
        const leaf = new Node(parseSvgPath('M0 0C40 -46 120 -46 170 0C120 40 44 34 0 0Z')).fill('#000000')
        g.add(leaf.set('sx', k).set('sy', k * (0.7 + 0.4 * hash(i * 7))).set('rotation', a).at(x, y))
    }
    return letters(g, { size: 4.2, detail: 768 })
}
