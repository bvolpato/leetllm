import { mesh3d, solid3d, type SceneFunction } from 'vizmatic/stage'
import { arrive, clamp, easeOut, part } from '../../../kit'
import { part3d, pose3d, type Vec3 } from '../lib/lamp'
import { PEG, R, angle, cones, hoop, lights, pegs, wall } from '../lib/hoop'
import { F } from '../lib/model'
import { path } from '../lib/path'
import { room } from '../lib/room'
import { well } from '../lib/well'

const ring = (i: number, r: number, z: number): Vec3 => [Math.cos(angle(i)) * r, Math.sin(angle(i)) * r, z]
export const floors: SceneFunction = (s, c) => {
    const reads = c.cue('The lens reads'), climb = c.cue('Then they climb'), every = c.cue('every floor'), talk = c.cue('First they talk'), turns = c.cue('Each lamp turns'), takes = c.cue('and takes some'), att = c.cue('That is attention')
    const bellsC = c.cue('Then the bells'), alone = c.cue('thinks alone'), finds = c.cue('What it finds'), watch = c.cue('Watch the lamp'), listening = c.cue('It has been listening'), twelve = c.cue('Floor twelve'), hold = c.cue('Hold up'), chinese = c.cue("It's Chinese")
    const wallC = c.cue('Now put a wall'), gone = c.cue('That word is gone'), goneAt = c.words('That word is gone')[3]!, tk = c.cue('Talk Think'), th = { start: c.words('Talk Think')[1]!.start }, times = c.cue('Thirty six times'), that = c.cue('That is a transformer')

    // ── The ground floor ──
    const low = path([[c.start - 1, [0.64, -1.96, 1.50], [-0.05, 2.2, 1.62], 1540], [climb.start, [0.50, -1.80, 1.5], [0.0, 2.2, 1.60], 1600]])
    const ground = room({ ...low, rise: () => 0, numbers: [], up: (t) => part(t, reads.start - 1.5, reads.start - 0.4), word: (t) => ({ row: 'is', on: part(t, reads.start - 0.4, reads.end - 0.1) }) })
    s.add(ground)
    s.at(reads.start - 1.0, () => c.mark('raise'))
    s.at(reads.start, () => c.mark('read'))
    s.at(climb.start, () => c.mark('hoist'))
        s.at(bellsC.start + 1.0, () => c.mark('bells'))
    s.at(finds.start + 0.2, () => c.mark('lift'))
    s.at(listening.start + 0.3, () => c.mark('listen'))
    s.at(hold.start, () => c.mark('raise'))
    s.at(chinese.start, () => c.mark('chinese'))
    s.at(wallC.start + 0.71, () => c.mark('slam'))
    s.at(goneAt.start, () => c.mark('gone'))
    s.at(tk.start, () => c.mark('tick'))
    s.at(th.start, () => c.mark('bells'))
    s.at(times.start, () => c.mark('shaft'))

    // ── Talk, then think ──
    const z = (t: number) => 1.5 * part(t, climb.start - 0.1, every.start + 0.2)
    // What each lamp of the second sentence looks at on the second floor: the strongest look of the 32 heads at an earlier lamp.
    const second = [9, 10, 11, 12, 13, 14].map((i) => { const row = F.talk[1]![i]!.slice(0, i); let best = 0; row.forEach((w, j) => { if (w > row[best]!) best = j }); return { from: best, to: i, w: row[best]! } })
    const STEP = (takes.end - turns.start + 0.9) / 6, go = (k: number) => turns.start + 0.05 + k * STEP, peg = 3
    const mirror = (t: number) => part(t, talk.start - 0.35, talk.start + 0.1) * (1 - part(t, att.end + 0.1, att.end + 0.5))
    const gaze = (i: number, t: number) => {
        const k = second.findIndex((x) => x.to === i)
        if (k < 0) return i >= 8 ? { up: mirror(t), to: i, u: 0 } : { up: 0, to: i, u: 0 }
        const g = go(k), u = arrive((t - g - (k === peg ? 0.46 : 0)) / 0.26)
        // One mirror tries to look ahead. It hits its peg.
        if (k === peg && t < g + 0.46) { const v = clamp((t - g + 0.05) / 0.12), shake = t > g + 0.07 ? 0.06 * Math.exp(-(t - g - 0.07) * 10) * Math.sin((t - g) * 80) : 0; return { up: mirror(t), to: i + 1, u: PEG * v - Math.abs(shake) } }
        return { up: mirror(t), to: second[k]!.from, u: t < g ? 0 : clamp(u, 0, 1.06) }
    }
    const arriveAt = (k: number) => go(k) + (k === peg ? 0.92 : 0.5)
    const on = (k: number, t: number) => easeOut((t - go(k) - (k === peg ? 0.68 : 0.22)) / 0.30, 2)
    const shown = (k: number, t: number) => part(t, go(k) + 0.1, go(k) + 0.25) * (k < 5 ? 0.30 + 0.70 * (1 - part(t, go(k + 1) - 0.05, go(k + 1) + 0.25)) : 1) * (1 - part(t, att.end - 0.1, att.end + 0.3))
    const bells = (t: number) => Math.min(1, easeOut((t - bellsC.start - 0.35) / 0.75, 2.2)) * (1 - part(t, finds.start + 0.1, finds.start + 1.2))
    const fire = (i: number, t: number) => {
        const k = second.findIndex((l) => l.to === i), got = k < 0 ? 0 : 0.45 * part(t, arriveAt(k), arriveAt(k) + 0.35) * (1 + 0.6 * Math.exp(-Math.max(0, t - arriveAt(k)) * 3))
        const think = (0.2 + 0.8 * Math.pow(Math.abs(Math.sin(t * 4.2 + i * 1.9)), 2)) * part(t, alone.start - 0.2, alone.start + 0.3) * (1 - part(t, finds.start, finds.start + 0.8))
        return (i < 8 ? 0.45 : 0.62) + got + 0.55 * think + 0.45 * part(t, finds.start + 0.2, finds.start + 1.2)
    }
    const grow = (i: number, t: number) => (i < 9 ? 0.2 : 0.4) * part(t, finds.start + 0.2, finds.end)
    const flat = path([
        [climb.start - 0.3, ring(9.6, R + 1.75, 0.55), ring(10.6, R - 0.5, 0.02), 1480], [every.start + 0.1, ring(9.9, R + 1.65, 0.62), ring(10.7, R - 0.5, 0.02), 1480],
        [talk.start + 0.5, ring(11.0, R + 1.12, 1.66), ring(11.0, R - 0.47, 0.02), 1560], [att.end, ring(11.2, R + 1.08, 1.62), ring(11.1, R - 0.47, 0.02), 1590],
        [bellsC.start + 0.4, ring(10.2, R + 1.50, 0.52), ring(11.1, R - 0.35, 0.17), 1420], [watch.start, ring(11.0, R + 1.25, 0.46), ring(11.7, R - 0.2, 0.14), 1480],
    ], 0.6)
    const lift = (f: (t: number) => Vec3) => (t: number): Vec3 => { const p = f(t); return [p[0], p[1], p[2] + z(t)] }
    const move = { ...flat, eye: lift(flat.eye), target: lift(flat.target) }
    const hall = solid3d({
        ...move, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, samples: { film: 16, draft: 8 }, exposure: 1.3, sky: { top: '#1a1b18', horizon: '#20201b', ground: '#0c0c0a', strength: 0.55 },
        lights: (t) => lights({ fire: (i, u) => Math.min(1.4, fire(i, u)), green: (i, u) => 0.25 * grow(i, u), z, strength: 0.15 })(t), air: { sight: 90, color: '#ffeedd', strength: 0.12 }, aperture: 0.004, focus: move.target,
    }).add(...hoop({ z, fire, green: grow, bells, look: gaze, face: move.eye }), ...cones(second, on, shown, z), ...pegs(z), wall(3.7, 18, -3.0, 2.2))
    second.forEach((_, k) => { s.at(go(k) + (k === peg ? 0.46 : 0), () => c.mark('turn', { at: [-300 + k * 140, 0] })); s.at(arriveAt(k), () => c.mark('grow', { at: [-300 + k * 140, 0] })) })
    s.at(go(peg) + 0.07, () => c.mark('peg'))
    s.at(climb.start - 0.28, () => { s.remove(ground); s.add(hall) })

    // ── "sides" listens to "all" ──
    const pair = [{ from: 12, to: 13, w: 0.95 }], cutWall = wallC.start + 0.55
    const near = path([[watch.start - 0.3, ring(13.4, R + 0.95, 0.20), ring(12.75, R, 0.06), 1650], [twelve.start, ring(13.2, R + 0.80, 0.17), ring(12.62, R, 0.07), 1700], [wallC.start - 0.2, ring(12.1, R + 0.95, 0.24), ring(12.5, R, 0.07), 1700], [gone.start, ring(12.2, R + 0.86, 0.22), ring(12.5, R, 0.07), 1720]])
    const drop = (t: number) => easeOut((t - cutWall) / 0.16, 3)
    const close = solid3d({
        ...near, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, samples: { film: 16, draft: 8 }, exposure: 1.3, sky: { top: '#1a1b18', horizon: '#20201b', ground: '#0c0c0a', strength: 0.55 },
        lights: lights({ fire: (i, t) => (i === 13 ? 0.8 + 0.5 * part(t, listening.start, listening.end) * (1 - part(t, cutWall, cutWall + 0.4)) : 0.9) }), air: { sight: 90, color: '#ffeedd', strength: 0.14 }, aperture: 0.010, focus: near.target,
    }).add(...hoop({ fire: (i, t) => (i === 13 ? 0.8 + 0.5 * part(t, listening.start, listening.end) * (1 - part(t, cutWall, cutWall + 0.4)) : 0.9), look: (i, t) => ({ up: i === 13 ? part(t, watch.start, watch.start + 0.5) : 0, to: i === 13 ? 12 : i, u: i === 13 ? part(t, listening.start - 0.2, listening.start + 0.3) : 0 }), face: near.eye }),
        ...cones(pair, (_, t) => easeOut((t - listening.start - 0.2) / 0.5, 2), (_, t) => part(t, listening.start + 0.1, listening.start + 0.4) * (1 - clamp((t - cutWall - 0.08) / 0.06))),
        part3d(mesh3d.box(0.36, 0.012, 0.62, 0.004), { color: '#39352e', metal: 0.8, rough: 0.5 }, (t) => { const p = ring(12.5, R, 0.22 + 1.6 * (1 - drop(t)) + 0.012 * Math.exp(-Math.max(0, t - cutWall - 0.16) * 9) * Math.sin((t - cutWall) * 60)); return pose3d({ at: p, turn: [0, 0, angle(12.5)] }) }), wall(3.7, 18, -3.0, 2.2))
    s.at(watch.start - 0.28, () => { s.remove(hall); s.add(close) })

    // ── Floor twelve ──
    const look = path([[twelve.start - 0.3, [0.66, -1.98, 1.50], [-0.04, 2.2, 1.64], 1540], [wallC.start, [0.40, -1.55, 1.5], [0.12, 2.2, 1.58], 1640], [c.end, [0.42, -1.56, 1.5], [0.12, 2.2, 1.58], 1650]])
    const floor12 = room({
        ...look, rise: () => 12, numbers: [12], plate: 'sides', up: (t) => part(t, hold.start - 0.2, hold.end + 0.1),
        word: (t) => (t < goneAt.start + 0.15 ? { row: '包围', on: 1.05 * easeOut((t - chinese.start + 0.12) / 0.5) * (1 - part(t, goneAt.start - 0.1, goneAt.start + 0.12)) } : { row: 'ward 邊', on: 0.17 * part(t, goneAt.start + 0.3, goneAt.start + 0.8) }), fire: (t) => 1 - 0.15 * part(t, goneAt.start - 0.05, goneAt.start + 0.2),
    })
    s.at(twelve.start - 0.22, () => { s.remove(close); s.add(floor12) })
    s.at(wallC.start - 0.2, () => { s.remove(floor12); s.add(close) })
    s.at(gone.start - 0.1, () => { s.remove(close); s.add(floor12) })

    // ── Thirty-six times ──
    const climbZ = (t: number) => 74 * Math.pow(clamp((t - times.start) / (that.end + 1.0 - times.start)), 1.6)
    const up = well({
        eye: (t) => [0.15, 0.1, 0.2 + climbZ(t)], target: (t) => [0.02, 0, 60 + climbZ(t)], lens: () => 1150, roll: (t) => 0.06 * (t - tk.start),
        hoop: (t) => 3.2 + 0.8 * part(t, tk.start, th.start) + climbZ(t) * 1.04,
        bells: (t) => (t < times.start ? part(t, th.start - 0.15, th.start + 0.15) : Math.pow(Math.abs(Math.sin((t - times.start) * (3 + (t - times.start) * 1.4))), 2)), fire: (t) => 0.5 + 0.4 * part(t, times.start, that.end), exposure: 0.48,
    })
    s.at(tk.start - 0.3, () => { s.remove(floor12); s.add(up) })
}
