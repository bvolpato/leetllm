import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { crumbs, cutBy, visitor, type Visit } from '../lib/act'
import { crest, poles } from '../lib/crest'
import { road, type Actor, type Prop } from '../lib/road'
import { fly, lin, mix, out, path, shots, soft } from '../lib/shot'
import { FALLS, POLES, atWall } from '../lib/sums'
import { placed, type Row } from '../lib/text'
import { faceAt } from '../lib/pass'

export const look: SceneFunction = (s, c) => {
    const w = (k: number, i: number) => c.words(k)[i]!, t0 = c.beats[0]!.start, then = c.beats[1]!.start, each = c.beats[2]!.start, hard = c.beats[3]!.start, two = c.beats[4]!.start, says = c.beats[5]!.start
    // Clean snow, and five who come: each looks, cuts one sign, and goes. The beat of the line never changes.
    const row: Row = { parts: [['15 + 10 =', 3.2]], foot: 1.42, high: 0.26 }, P = placed(row, 0), first = w(0, 11).start, BEAT = (each + 3.6 - first) / 4
    const V: Visit[] = P.slice(0, 5).map((at, i) => ({ signs: [{ at, from: first + i * BEAT, to: first + i * BEAT + 0.62 }], stop: first + i * BEAT - 0.75, go: first + i * BEAT + 0.82, from: first + i * BEAT - 5.5, to: first + i * BEAT + 8 }))
    for (const v of V) s.at(v.signs[0]!.from, () => c.mark('finger'))
    const done = cutBy(V), all = (t: number): Actor[] => V.map((v) => visitor(v, t)), y = P[0]!.x
    const second = then + 0.15, third = w(1, 7).start - 0.15, side = each - 0.1, plank = hard - 0.3, rise = w(3, 5).start - 0.5, wallCut = rise + 0.15
    const base = { text: [row], to: 12, done, actors: all, crumbs: crumbs(V) }
    // ── The question ─────────────────────────────────────────────────────
    let low = 0
    const tags: Prop[] = FALLS.map((f, i) => { const z = (low + f / 2) / 100; low += f; const yy = 5.6 + (i % 2 ? 0.30 : 0); return { kind: 'tag', at: (t: number): Vec3 => [faceAt(yy, z) + 0.045 + 0.5 * (1 - out(t, rise - 0.5 + i * 0.05, rise - 0.2 + i * 0.05)) * 0, yy, z], half: [0.125, 0.006, 0.058], yaw: Math.PI / 2, text: String(f), high: 0.078 } })
    const ask: Prop = { kind: 'plank', at: [-1.62, 3.9, 0.92], half: [0.80, 0.02, 0.34], yaw: 0.42, lines: ['What is 15 + 10 + 33 + 33', '+ 14 + 20 + 48 + 18 + 38', '+ 13 + 33 + 13 ?'], high: 0.082 }, stick: Prop = { kind: 'plank', at: [-1.63, 3.93, 0.3], half: [0.045, 0.02, 0.34], yaw: 0.42 }
    // ── Two, nine, zero: three who each have one look ────────────────────
    const R: Row = { parts: [['290', 4.2]], foot: 1.36, high: 0.34 }, Q = placed(R, 0), G: Visit[] = Q.map((at, i) => { const b = w(4, i).start; return { signs: [{ at, from: b - 0.28, to: b + 0.28 }], stop: i ? b - 0.30 : b - 3, go: b + 0.32 } }), cutG = cutBy(G)
    for (const g of G) s.at(g.signs[0]!.from, () => c.mark('finger'))
    const turnG = (t: number): Actor[] => G.map((g) => visitor(g, t))
    // ── The snow says ────────────────────────────────────────────────────
    const R2: Row = { parts: [['290', 4.68]], foot: 2.97, high: 0.30 }, slide = w(5, 1).start, click = w(5, 4).end - 0.12
    const probe = (t: number) => mix(3.4, 0, out(t, slide - 0.2, click, 2.4))
    s.at(slide, () => c.mark('probe')); s.at(click, () => c.mark('click'))
    const field = w(5, 5).start - 0.35
    shots(s, c, [
        [0, () => [road({ ...base, name: 'comes', camera: fly({ eye: [-0.95, 0.2, 1.22], target: [-2.35, 4.2, 1.38], lens: 1380, focus: [-2.4, 3.3, 1.4] }, { eye: [-0.85, 1.85, 1.34], target: [-2.55, 4.15, 1.42], lens: 1380, focus: [-2.5, 3.5, 1.4] }, t0 + 0.8, first - 0.2, { aperture: 0.004 }), dust: [1, 14, 500] })]],
        [second, () => [road({ ...base, name: 'hand', camera: fly({ ...atWall(y + 0.36, { off: 0.95, behind: 1.15, lens: 1400 }) }, { ...atWall(y + 0.55, { off: 0.98, behind: 1.25, lens: 1400 }) }, second, third, { aperture: 0.006 }) })]],
        [third, () => [road({ ...base, name: 'three', camera: fly({ eye: [0.5, -0.6, 1.5], target: [-1.9, 4.4, 1.35], lens: 1500, focus: [-2.3, 4, 1.4] }, { eye: [0.35, 0.1, 1.5], target: [-1.9, 5.0, 1.35], lens: 1500, focus: [-2.3, 4.2, 1.4] }, third, side, { aperture: 0.004 }), dust: [1, 12, 400] })]],
        [side, () => [road({ ...base, name: 'same', camera: fly({ eye: [1.45, 2.1, 1.34], target: [-2.7, 4.35, 1.30], lens: 1330, focus: [-2.4, 4.2, 1.4] }, { eye: [1.30, 2.35, 1.34], target: [-2.7, 4.55, 1.30], lens: 1330, focus: [-2.4, 4.4, 1.4] }, side, plank, { aperture: 0.004 }) })]],
        [plank, () => [road({ name: 'ask', props: [ask, stick, ...tags], camera: fly({ eye: [-0.75, 1.7, 1.16], target: [-1.75, 4.1, 0.96], lens: 1520 }, { eye: [-0.78, 2.15, 1.16], target: [-1.72, 4.1, 0.98], lens: 1520 }, plank - 0.3, wallCut + 0.3, { way: lin, aperture: 0.004, hand: 0.5 }) })]],
        [wallCut, () => [road({ name: 'layers', props: tags, camera: path([[wallCut - 0.3, { eye: [-1.18, 4.35, 0.50], target: [-2.75, 5.72, 0.36], lens: 1900 }], [w(3, 12).end, { eye: [-1.16, 4.42, 2.45], target: [-2.75, 5.76, 2.52], lens: 1900 }], [two, { eye: [-1.10, 4.42, 2.62], target: [-2.75, 5.78, 2.68], lens: 1900 }]], { hand: 0.5, aperture: 0.004 }) })]],
        [two - 0.1, () => [road({ name: 'guess', text: [R], to: 12, done: cutG, actors: turnG, crumbs: crumbs(G), camera: fly(atWall(Q[1]!.x + 0.30, { off: 2.05, behind: 0.80, lens: 1330, high: 1.48, ahead: 0.05 }), atWall(Q[1]!.x + 0.34, { off: 1.95, behind: 0.74, lens: 1350, high: 1.49, ahead: 0.05 }), two, says, { aperture: 0.006 }), dust: [4, 10, 200] })]],
        [says - 0.12, () => [road({ name: 'probe', text: [R2], to: 12, props: [{ kind: 'pole', at: (t: number): Vec3 => [faceAt(4.45, 2.9) + 0.07, 4.45, 1.46 + probe(t)], half: [0.021, 0.021, 1.46] }, { kind: 'tag', at: (t: number): Vec3 => [Math.max(faceAt(4.2, 2.8), faceAt(4.36, 2.8), faceAt(4.45, 2.9)) + 0.09, 4.30, 2.81 + probe(t)], half: [0.15, 0.008, 0.075], yaw: Math.PI / 2, text: '288', high: 0.105 }], camera: fly({ eye: [-1.50, 3.60, 2.94], target: [-2.80, 4.68, 2.97], lens: 1500 }, { eye: [-1.56, 3.68, 2.94], target: [-2.80, 4.70, 2.97], lens: 1600 }, slide, field, { aperture: 0.004 }) })]],
        [field, () => [crest({ name: 'winters', poles: poles(POLES.none, POLES.look, field - 0.1, 2.4), camera: (t) => { const u = soft(t, field - 0.6, c.end + 0.4), yy = mix(-1.4, 11.5, u); return { eye: [-1.25, yy, 1.10], target: [0.30, yy + 6.2, 0.14], lens: 1480, focus: 5, aperture: 0.005 } } })]],
    ])
    void lin
}
