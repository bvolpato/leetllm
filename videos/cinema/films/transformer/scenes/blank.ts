import { solid3d, type SceneFunction } from 'vizmatic/stage'
import { blow, clamp, easeOut, part } from '../../../kit'
import { BRASS, GLASS, chimneyMesh, coreMesh, flameMesh, flicker, fontMesh, part3d, plate, pose3d, rig3d, tube, type Vec3 } from '../lib/lamp'
import { FIRE, R, angle, hoop, lights, wall } from '../lib/hoop'
import { outside } from '../lib/outside'
import { path } from '../lib/path'

/** A place on the ring at lamp i, which can be between two lamps. */
const ring = (i: number, r: number, z: number): Vec3 => [Math.cos(angle(i)) * r, Math.sin(angle(i)) * r, z]

export const blank: SceneFunction = (s, c) => {
    // Each lamp lights on its own word: the full stop has none, so it lights with "coast".
    const words = c.words(0).slice(2).map((w) => w.start), stop = words[6]! + 0.35
    const lit = [...words.slice(0, 7), stop, ...words.slice(7)]
    const silent = c.beats[0]!.end, an = c.cue('is: ann').end - 0.25, real = c.cue('This tower picked'), turnTo = words[7]! - 0.42
    const fire = (i: number, t: number) => { const a = t - lit[i]!; return a < 0 ? 0.14 : easeOut(a / 0.22) * (1 + 0.5 * Math.exp(-a * 5)) }
    // The first sentence in one frame, and then the second one, from a little above. Then the empty hook.
    const one = path([[c.start - 1, ring(3.4, R + 1.60, 0.72), ring(3.4, R - 0.45, -0.02), 1560], [turnTo, ring(3.6, R + 1.50, 0.69), ring(3.5, R - 0.42, -0.02), 1580]])
    const two = path([
        [turnTo, ring(10.9, R + 1.55, 0.72), ring(10.95, R - 0.42, -0.02), 1560], [silent - 0.05, ring(11.15, R + 1.48, 0.69), ring(11.1, R - 0.40, -0.02), 1580],
        [silent + 1.25, ring(14.6, R + 0.80, 0.22), ring(14.56, R - 0.02, 0.005), 1560], [an - 0.6, ring(14.62, R + 0.76, 0.22), ring(14.56, R - 0.02, 0.01), 1580],
        [an + 0.7, ring(14.62, R + 0.78, 0.25), ring(14.54, R - 0.02, 0.05), 1560], [real.start, ring(14.55, R + 0.74, 0.26), ring(14.54, R - 0.02, 0.05), 1580],
    ])
    const build = (cam: ReturnType<typeof path>) => {
        const scene = solid3d({
            ...cam, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, exposure: 1.3,
            sky: { top: '#1a1b18', horizon: '#20201b', ground: '#0c0c0a', strength: 0.55 },
            lights: (t) => [...lights({ fire: (i, u) => Math.min(1.3, fire(i, u)), strength: 0.15 })(t), { at: ring(15, R, FIRE), reach: 2.4, color: '#ffd8b0', strength: 0.5 * easeOut((t - an) / 0.25), size: 0.02, bounce: 0.02 }, { at: ring(14.2, R + 0.5, 0.5), reach: 1.6, color: '#ffe6cc', strength: 0.25 * part(t, silent, silent + 1), size: 0.1, bounce: 0.01 }],
            air: { sight: 90, color: '#ffeedd', strength: 0.14 }, aperture: 0.005, focus: (t) => cam.target(t),
        }).add(...hoop({ fire, face: cam.eye }), wall(3.7, 18, -3.0, 2.2))
        // The empty hook, and the lamp that comes on "an".
        const p = plate('an', 0.045), a = angle(15), swing = (t: number) => 0.55 * Math.exp(-Math.max(0, t - silent - 0.5) * 0.45) * Math.sin(Math.max(0, t - silent - 0.5) * 4.6) * (t < an - 0.4 ? 1 : 0)
        const here = (t: number): Vec3 => [Math.cos(a) * R, Math.sin(a) * R, 0.6 * Math.pow(1 - easeOut((t - an + 0.35) / 0.4), 2)]
        const gone = (t: number) => (t > an - 0.15 ? 0.0001 : 1)
        scene.add(
            rig3d([part3d(tube([[0, 0, 0.03], [0, 0, -0.10], ...Array.from({ length: 14 }, (_, k): Vec3 => { const q = Math.PI + (k / 13) * Math.PI * 1.15; return [0.05 + Math.cos(q) * 0.05, 0, -0.115 + Math.sin(q) * 0.05] })], 0.0095, { sides: 14 }), { color: '#c9a468', metal: 1, rough: 0.3 })], (t) => pose3d({ at: [Math.cos(a) * R, Math.sin(a) * R, -0.02], turn: [0, swing(t), a + Math.PI / 2], scale: gone(t) })),
            rig3d([
                part3d(fontMesh, BRASS), part3d(chimneyMesh, GLASS), part3d(flameMesh, { color: '#ffc26a', glow: (t: number) => 3 * easeOut((t - an) / 0.2) + 5 * blow(t, an, 0.6), rough: 1, shadow: false }, (t) => pose3d({ scale: [1, 1, 0.94 + 0.1 * flicker(t * 1.3, 15)] })), part3d(coreMesh, { color: '#fff3d6', glow: (t: number) => 5 * easeOut((t - an) / 0.2), rough: 1, shadow: false }),
                rig3d([part3d(p.back, { color: '#221d16', metal: 0.7, rough: 0.5 }), part3d(p.mesh, { color: '#ffb65c', glow: (t: number) => 0.1 + 1.3 * easeOut((t - an) / 0.2), rough: 1, shadow: false }, pose3d({ at: [0, -0.0025, 0], turn: [Math.PI / 2, 0, 0] }))], pose3d({ at: [0, -0.06, -0.076], turn: [-0.30, 0, -0.1] })),
            ], (t) => pose3d({ at: here(t), turn: [0, 0, a + Math.PI / 2 - 0.10], scale: t > an - 0.5 ? 1 : 0.0001 })),
            // A piece of the hoop for the last lamp.
            part3d(tube(Array.from({ length: 20 }, (_, k): Vec3 => { const b = angle(14.5) + (k / 19) * (angle(15.75) - angle(14.5)); return [Math.cos(b) * R, Math.sin(b) * R, -0.014] }), 0.016, { sides: 12 }), { color: '#2a2926', metal: 0.7, rough: 0.5 }),
        )
        return scene
    }
    const first = build(one), then = build(two)
    s.add(first)
    lit.forEach((t, i) => s.at(t, () => c.mark('lamp', { at: [-500 + 60 * i, 0] })))
    s.at(silent + 0.5, () => c.mark('hook'))
    s.at(an, () => c.mark('an'))
    s.at(turnTo, () => { s.remove(first); s.add(then) })
    // The tower that picked it too: its windows light from the foot to the top.
    const floors = c.cue('thirty six floors'), cut = real.start - 0.15
    const far = path([[cut, [5, -86, 4.5], [22, 0, 47], 1280], [c.end + 0.5, [8, -80, 5.0], [21, 0, 47], 1280]])
    const tower = outside({ ...far, beam: () => 1.02, on: () => 1, word: () => 0, lit: (t) => Array.from({ length: 37 }, (_, f) => (f < 1 || f > 35 ? 0 : 0.05 + 2.2 * easeOut((t - floors.start - (f / 36) * (floors.end - floors.start + 0.35)) / 0.15))), tall: 36 })
    s.at(floors.start, () => c.mark('windows'))
    s.at(cut, () => { s.remove(then); s.add(tower) })
    void clamp
}
