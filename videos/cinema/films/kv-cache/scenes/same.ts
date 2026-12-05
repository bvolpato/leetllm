// The first bell comes out the same each time. The last word changes, and nothing before it moves. Then the fire goes out.
import type { SceneFunction, Vec3 } from 'vizmatic/stage'
import { label, power } from '../../../kit'
import facts from '../data/facts.json'
import { one } from '../lib/one'
import { peal } from '../lib/peal'
import { pins } from '../lib/pins'
import { COLD, NONE, row, STEP, type Cell } from '../lib/row'
import { fly, inOut, lin, mix, shots, soft } from '../lib/shot'
import { FIRST } from './again'
import { PIT } from './hook'

const f = facts.frozen
if (f.numbers_before !== 5619712 || f.moved !== 0 || f.places !== 99) throw new Error('frozen')
export const same: SceneFunction = (s, c) => {
    const t0 = c.start - 0.3, hellos = [0, 1, 2].map((i) => c.words(0).filter((w) => w.text.toLowerCase().startsWith('hello'))[i]!.start), changed = c.beats[1]!.start - 0.15, two = c.beats[2]!.start - 0.15, but = c.cue('But it can never').start - 0.1, past = c.beats[3]!.start - 0.15
    // The castings of one bell, always the same.
    const casts = [t0 - 0.6, hellos[0]! - 0.28, hellos[1]! - 0.28, hellos[2]! - 0.28, hellos[2]! + 0.85, hellos[2]! + 1.5, hellos[2]! + 2.1]
    for (const t of casts.slice(1)) s.at(t, () => c.mark('note-0-1'))
    const last = (t: number) => Math.max(...casts.filter((x) => x <= t), t0 - 5), age = (t: number) => t - last(t), until = (t: number) => Math.min(...casts.filter((x) => x > t), 1e9) - t
    const heat = (t: number) => Math.min(1.12, 0.30 + 0.85 * Math.exp(-age(t) / 0.42)), lev = (t: number) => (age(t) < 0.26 ? 0.05 + 1.25 * age(t) / 0.26 : until(t) < 0.12 ? 1.3 * until(t) / 0.12 : 2)
    const later = c.cue('The same word').start - 0.12, differ = c.cue('a different bell').start + 0.12, not = c.cue('Not one had moved').start
    const swap = c.cue('changed the last word').start + 0.15, end = (STEP * 98)
    const lastCell = (t: number): Cell => { const u = t - swap; return u < 0 ? COLD : u < 0.35 ? { level: 1.2 * (1 - u / 0.35), hot: 1, pour: 0, melt: 1 } : u < 0.5 ? NONE : u < 0.95 ? { level: 1.25 * (u - 0.5) / 0.45, hot: 1, pour: 1, melt: 0 } : { level: 2, hot: 0.2 + 0.8 * Math.exp(-(u - 0.95) / 1.2), pour: 0, melt: 0 } }
    s.at(swap, () => c.mark('melt-1')); s.at(swap + 0.5, () => c.mark('note-5-1')); s.at(past + 0.4, () => c.mark('cools'))
    for (let k = 0; k < 26; k++) s.at(differ + 1.05 * Math.pow(k / 26, 0.9), () => c.mark('pin'))
    s.at(not, () => c.mark('brake'))
    // From the changed word back to the first one. The camera brakes hard, and is dead still on "Not". Only the lamp moves then.
    const dash = swap + 1.35, way = (t: number) => { const u = lin(t, dash, not + 0.02); return u < 0.22 ? 2.35 * u * u / 0.44 * 1.0 : 1 - Math.pow(1 - (u - 0.22) / 0.78, 2.6) * (1 - 2.35 * 0.22 * 0.22 / 0.44) }
    const x0 = end + 2.3, x1 = -0.36, rowOf = (name: string, word: string) => row(name, {
        face: [end + 2.0, -2.3], face2: [x1, -2.0], split: 50, pins: true, count: 99, places: [98, 97, 96, 95, 94, 93, 0, 2, 3, 4, 5], words: [word, 'BY', ',', 'ME', 'TO', 'GOODBYE', 'HELLO', 'MY', 'NAME', 'IS', 'ANNA'],
        cells: (i, t) => (i === 98 ? lastCell(t) : COLD), river: 0, gutter: (t) => (t > swap + 0.4 && t < swap + 1.2 ? 0.8 : 0), fire: 1, rain: [0.34, 0.38, 0.385], exposure: 1.45, samples: 32, shutter: 1 / 24, smear: (t) => { const v = Math.abs(way(t + 1 / 60) - way(t - 1 / 60)) * (x0 - x1) / STEP; return soft(v, 0.30, 0.46) },
        lampAt: (t): Vec3 => { const u = way(t), over = t < not ? 0 : Math.sin((t - not) / (two - not) * Math.PI * 2); return [mix(end + 0.6, -0.15, u) + 1.05 * over, -1.5, 1.35 - 0.25 * Math.abs(over)] }, lampPower: (t) => mix(1.7, 2.3, soft(t, not - 0.5, not)),
        camera: (t) => { const u = way(t); return { eye: [mix(x0, x1, u), mix(-2.2, -1.95, u) - 10.5 * u * (1 - u), mix(0.92, 0.70, u)], target: [mix(x0 - 3.0, x1 - 0.02, u), 0, mix(0.58, 0.60, u)], lens: 1600, aperture: 0.02, focus: mix(3.1, 1.80, u) + 10.5 * u * (1 - u) } },
    })
    shots(s, c, [
        [t0, () => one('same', {
            ...PIT, ground: -0.5, exposure: 1.25, rain: [0.30, 0.335, 0.34], fire: [1.0, 0.36, 0.09],
            camera: fly({ eye: [0.10, -2.05, 0.46], target: [0, 0, 0.50], lens: 1900, aperture: 0.02 }, { eye: [0.10, -1.75, 0.50], target: [0, 0, 0.53], lens: 1900, aperture: 0.02 }, t0, changed, soft, 0.2),
            set: { hot: heat, level: lev, pour: (t) => (age(t) < 0.3 ? 1 : 0), spin: -0.05, dots: 1.0 },
        })],
        [changed, () => rowOf('row-name', 'NAME')],
        [swap + 0.42, () => rowOf('row-letter', 'LETTER')],
        [two, () => peal('two', {
            // The same word at two places of the talk, left and right, under one lamp that rolls over both.
            words: ['HELLO', 'HELLO'], kv: ['Hello', 'Hello, said again by the machine'], dots: 0.25, studs: 1, green: 0.0, step: 0.99, beam: false, rain: [0.80, 0.84, 0.84], extra: 0.0, state: () => ({}), exposure: 1.5,
            key: (t) => { const a = mix(-1.25, 1.15, inOut(t, two, later)); return [Math.sin(a), -0.34, 0.34] },
            camera: (t) => { const u = soft(t, two, later + 0.3); return { eye: [mix(0.40, 0.50, u), mix(-1.98, -1.80, u), 0.44], target: [0.495, 0, 0.47], lens: 1750, aperture: 0.008, focus: mix(1.62, 1.45, u) } },
        })],
        [later, () => pins('pins', {
            // A patch of the skin. On "different", pin by pin, the early bell becomes the later one.
            turnover: (t) => lin(t, differ, differ + 1.15), lamp: (t) => [mix(-1.15, -0.65, soft(t, later, but)) + 0.10 * Math.sin(t * 1.3), -0.42, 0.55],
            camera: (t) => { const u = soft(t, later, but); return { eye: [mix(0.30, 0.16, u), mix(-1.28, -1.12, u), mix(-0.22, -0.14, u)], target: [0.0, 0, 0.0], lens: 1650, aperture: 0.016, focus: mix(1.30, 1.12, u) } },
        })],
        [but, () => row('later', {
            // The row as it is made: what is later is not there yet.
            face: [7.8, -3.5], count: 11, words: FIRST, river: (t) => 1 - 0.97 * soft(t, past + 0.5, c.end - 0.6), gutter: (t) => 1 - soft(t, past + 0.5, past + 2.5), exposure: (t) => mix(1.3, 1.75, soft(t, past + 0.6, c.end - 0.5)), rain: (t) => { const u = soft(t, past + 0.4, c.end - 0.8); return [mix(0.24, 0.95, u), mix(0.27, 1.06, u), mix(0.275, 1.08, u)] },
            cells: (i, t) => (i > 5 ? NONE : { level: 2, hot: (i === 5 ? 0.62 : 0.26 + 0.05 * i) * (1 - 0.95 * soft(t, past + 0.2, past + 3.2)), pour: 0, melt: 0 }),
            camera: fly({ eye: [9.2, -2.5, 1.35], target: [6.6, 0, 0.30], lens: 1500, aperture: 0.02, focus: [7.5, 0, 0.2] }, { eye: [7.0, -3.9, 0.95], target: [4.2, 0, 0.62], lens: 1500, aperture: 0.02, focus: [5, 0, 0.6] }, but + 0.6, c.end, inOut),
        })],
    ])
    const many = power('5,619,712', -500, -425, 118, '#f3f6f4'), none = label('moved: 0', -500, -330, 68, '#9fd8bf')
    c.show('five million numbers', many)
    c.show('Not one had moved', none)
    s.at(two, () => s.remove(many, none))
}
