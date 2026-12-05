import { solid3d, type SceneFunction } from 'vizmatic/stage'
import { clamp, easeOut, part } from '../../../kit'
import { R, angle, hoop, lights, wall } from '../lib/hoop'
import type { Vec3 } from '../lib/lamp'
import { F, windows } from '../lib/model'
import { room, type Row, type Shown } from '../lib/room'
import { path } from '../lib/path'

const S = (u: number) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10) }
export const climb: SceneFunction = (s, c) => {
    const eight = c.cue('Floor eight'), read = c.cue('nothing we can read'), twenty = c.cue('Floor twenty called'), called = c.words('Floor twenty called')[2]!, f28 = c.cue('Floor twenty eight'), islands = c.words(3)[0]!
    const flick = c.cue('It flickers'), back = c.cue('It comes back'), f33 = c.cue('On floor thirty three'), burns = c.cue('it burns'), two = c.cue('Two floors up'), gone = c.cue("it's gone"), reads = c.cue('the lens reads'), had = c.cue('It had the second')
    void read; void twenty
    // Where the hoop is: the time at which it leaves a floor and the time at which it is at the next one.
    const show28 = f28.end + 0.15
    const stops: [number, number, number][] = [[c.start - 1, c.start - 0.9, 5], [eight.start - 0.5, eight.start + 0.4, 8], [eight.end + 2.0, called.start - 0.15, 20], [f28.start - 0.9, f28.start + 0.5, 28],
        [flick.start - 0.25, flick.start + 0.25, 29], [back.start - 0.75, back.start - 0.25, 30], [back.start + 0.35, back.start + 0.75, 31], [f33.start - 0.5, f33.start - 0.1, 32], [f33.start + 0.4, f33.start + 0.95, 33], [two.start - 0.1, two.start + 0.5, 34], [gone.end - 0.1, reads.start, 35]]
    const rise = (t: number) => { let v = 5; for (const [a, b, f] of stops) v = v + (f - v) * S((t - a) / (b - a)); return v }
    // What the lens reads, from the data, when the hoop stands still.
    const at: [number, number, Row, number][] = [
        [eight.start + 0.55, eight.end + 1.9, 'rael', windows[8]!.p], [called.start - 0.1, f28.start - 0.95, 'called', windows[20]!.p], [show28, flick.start - 0.25, 'islands', windows[28]!.p],
        [flick.start + 0.25, back.start - 0.75, 'called', windows[29]!.p], [back.start - 0.25, back.start + 0.35, 'islands', windows[30]!.p], [back.start + 0.75, f33.start - 0.5, 'surrounded', windows[31]!.p],
        [f33.start - 0.1, f33.start + 0.4, 'islands', windows[32]!.p], [f33.start + 0.95, two.start - 0.1, 'islands', 0.67], [two.start + 0.5, gone.end - 0.1, 'called', windows[34]!.p * 0.75], [reads.start + 0.2, 1e9, 'an', windows[35]!.p],
    ]
    const word = (t: number): Shown => {
        for (const [a, b, row, p] of at) if (t >= a - 0.05 && t < b + 0.18) {
            const slow = row === 'islands' && a === show28 ? 0.35 : 0.16, burn = row === 'islands' && a === f33.start + 0.95 ? 1 + 1.3 * part(t, burns.start - 0.2, burns.end + 0.3) : 1
            return { row, on: (row === 'islands' && p === 0.67 ? 0.98 : 0.12 + p) * burn * easeOut((t - a) / slow) * (1 - clamp((t - b) / 0.14)) }
        }
        return { row: 'is', on: 0 }
    }
    // The s of "islands" has its own odds: on floor 33 "islands" has 67 and "island" 31.
    const ess = (t: number) => (t >= f33.start + 0.9 && t < two.start ? F.floor33.islands / (F.floor33.islands + F.floor33.island) : 1)
    const cam = path([
        [c.start - 1, [0.66, -1.98, 1.50], [-0.04, 2.2, 1.64], 1540], [f28.start - 0.6, [0.58, -1.84, 1.50], [0.02, 2.2, 1.62], 1570], [islands.end + 0.3, [0.50, -1.50, 1.50], [0.24, 2.2, 1.56], 1620], [flick.start, [0.50, -1.50, 1.50], [0.22, 2.2, 1.56], 1620],
        [f33.start, [0.54, -1.60, 1.50], [0.16, 2.2, 1.57], 1620], [burns.end + 0.6, [0.52, -1.05, 1.50], [0.40, 2.3, 1.52], 1640], [two.start + 0.6, [0.56, -1.60, 1.5], [0.14, 2.2, 1.58], 1620], [had.end, [0.48, -1.36, 1.5], [0.26, 2.2, 1.55], 1640],
    ])
    for (const [a] of stops.slice(1)) s.at(a, () => c.mark('floor'))
    for (const [a, , row] of at) if (a !== show28) s.at(a, () => c.mark(row === 'islands' ? 'island' : 'word'))
    s.at(show28, () => c.mark('islands'))
    s.at(burns.start, () => c.mark('burn'))
    // First the lamp itself, with all the others behind it.
    const ring = (i: number, r: number, z: number): Vec3 => [Math.cos(angle(i)) * r, Math.sin(angle(i)) * r, z], cut = eight.start - 0.55
    const near = path([[c.start - 1, ring(12.4, R + 1.15, 0.30), ring(13.4, R - 0.15, 0.10), 1500], [cut + 0.3, ring(13.6, R + 0.62, 0.20), ring(13.85, R, 0.085), 1650]])
    const last = solid3d({
        ...near, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, samples: { film: 16, draft: 8 }, exposure: 1.15, sky: { top: '#131412', horizon: '#161713', ground: '#080807', strength: 0.5 },
        lights: lights({ fire: (i) => (i === 14 ? 1.25 : 0.7) }), air: { sight: 90, color: '#ffeedd', strength: 0.14 }, aperture: 0.010, focus: near.target,
    }).add(...hoop({ fire: (i) => (i === 14 ? 1.2 : 0.7), face: near.eye }), wall(3.7, 18, -3.0, 2.2))
    s.add(last)
    const tower = (room({ ...cam, rise, word, s: ess, numbers: [8, 20, 28, 29, 30, 31, 33, 35] }))
    s.at(cut, () => { s.remove(last); s.add(tower) })
}
