// Painted letters that stand a little off the board: from the outlines of a font, so they read from near and from far.
import { mesh3d, pose3d, registerFont, text, transformPath, type Mesh3D, type Path } from 'vizmatic/stage'
import { FONT, glyphs } from '../../../kit'

const font = (name: string) => new URL(`../fonts/${name}`, import.meta.url)
export const SLAB = registerFont('slab', font('HoltwoodOneSC-Regular.ttf'))
export const FAT = registerFont('fat', font('AlfaSlabOne-Regular.ttf'))

const made = new Map<string, Mesh3D>()
/** Letters that look to -y, with their middle at 0, 0. `high` is how high the line is, and `wide` is the most that it may take. */
export function sign(value: string, high: number, wide: number, o: { family?: typeof SLAB; depth?: number; tracking?: number; italic?: boolean } = {}): Mesh3D {
    const key = [value, high, wide, String(o.family === FAT), o.depth, o.tracking, o.italic].join('|'), old = made.get(key)
    if (old) return old
    const node = text(value, { size: 100, font: o.family ?? SLAB, color: '#ffffff', tracking: o.tracking ?? 0.02, ...(o.italic ? { font: FONT.heart, italic: true } : {}) })
    const all = glyphs(node), xs: number[] = [], ys: number[] = []
    const rings: { p: Float64Array; closed: boolean }[] = []
    for (const g of all) for (const ring of transformPath(g.path, [1, 0, 0, 1, 0, 0]) as unknown as { p: Float64Array; closed: boolean }[]) {
        rings.push(ring)
        for (let i = 0; i < ring.p.length; i += 2) { xs.push(ring.p[i]!); ys.push(ring.p[i + 1]!) }
    }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const k = Math.min(high / (y1 - y0), wide / (x1 - x0))
    const path = transformPath(rings as unknown as Path, [k, 0, 0, k, -k * (x0 + x1) / 2, -k * (y0 + y1) / 2])
    const mesh = mesh3d.merge([mesh3d.extrude(path, o.depth ?? 0.03, { pieces: 5 }), pose3d({ turn: [Math.PI / 2, 0, 0] })])
    made.set(key, mesh)
    return mesh
}
