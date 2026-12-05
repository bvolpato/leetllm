import { solid3d, type SceneFunction } from 'vizmatic/stage'
import { clamp, easeOut, noise, part } from '../../../kit'
import { glove } from '../lib/glove'
import { BRASS, GLASS, box, chimneyMesh, coreMesh, flameMesh, flicker, fontMesh, instances3d, part3d, plate, pose3d, rig3d, type Vec3 } from '../lib/lamp'
import { stand, wall } from '../lib/hoop'
import { F, changed, second, windows } from '../lib/model'
import { GREEN, outside } from '../lib/outside'
import { path } from '../lib/path'
import { place, shelf, tintOf } from '../lib/shelf'

/** How bright a word is in the fog: the odds that the lens gives it. */
export const bright = (p: number) => 0.06 + 1.1 * Math.pow(p, 0.9)
const list = (f: (floor: number) => number) => Array.from({ length: 37 }, (_, i) => (i < 1 || i > 35 ? 0 : f(i)))

export const turn: SceneFunction = (s, c) => {
    const one = c.cue('From out here'), hit = c.cue('one word').end + 0.7, but = c.cue('But maybe'), put = c.cue('So from floor'), lampC = c.cue('on that lamp'), color = c.cue('a single color'), touch = c.cue('Touch nothing else')
    const climb = touch.end + 0.45, STEP = 0.15, black = climb + 10 * STEP + 0.25, said = black + 0.85
    const ride = c.cue('On the next ride'), lights = c.cue('it lights island'), nobody = c.cue('But nobody'), so = c.cue('So it says'), pen = c.cue('peninsula')
    const tried = c.cue('We tried'), words = ['Horse', 'Bread', 'River'].map((w) => c.cue(w)), every = c.cue('Every time'), best = c.cue('This sentence was'), sixty = c.cue('sixty more'), thirty = c.cue('Thirty two times'), saidAn = c.cue('it said ann'), right = c.cue('The right glass'), twenty = c.cue('twenty nine times')

    // ── The whole tower, and then its upper floors ──
    const cam = path([
        [one.start - 0.6, [0.5, -7.4, 84.2], [0.0, 0, 84.0], 1700], [hit - 0.45, [32, -158, 22], [29, 0, 44], 1500], [hit + 1.5, [32, -156, 23], [29, 0, 44.3], 1500],
        [hit + 4.4, [11.4, -58, 82], [10.6, 0, 77.2], 1620], [pen.start, [11.8, -56.5, 82], [10.8, 0, 77.2], 1620],
    ])

    const tower = outside({
        ...cam, beam: (t) => 0.95 + 0.17 * part(t, hit + 1.2, hit + 4.4), word: (t) => (t < said - 0.1 ? 0 : 1), tall: 30,
        on: (t) => (t < black ? 1 : t < said ? Math.max(0, 1 - (t - black) / 0.09) : easeOut((t - said) / 0.06, 2) * (1 + 0.7 * Math.exp(-(t - said) * 4)) * (1 - part(t, so.start - 0.4, so.start + 0.1))),
        rows: (t) => list((f) => bright(windows[f]!.p) * easeOut((t - hit - (f / 35) * 0.35) / 0.1) * (1 + 1.2 * Math.exp(-Math.max(0, t - hit) * 2.5)) * (f < 26 ? 1 - part(t, ride.start - 0.5, ride.start) : 1 - part(t, climb + (f - 26) * STEP, climb + (f - 26) * STEP + 0.10))),
        tint: (t) => Array.from({ length: 37 }, (_, f) => { const k = part(t, hit + 2, hit + 3.4), changedYet = t > climb + (f - 26) * STEP + 0.11, word = t > ride.start - 0.2 ? second[f]?.word ?? '' : changedYet && f >= 26 ? changed[f]?.word ?? '' : windows[f]?.word ?? ''; return /^island/.test(word) ? 1 : 1 - 0.70 * k }),
        rowsB: (t) => list((f) => (f < 26 ? 0 : bright(changed[f]!.p) * part(t, climb + (f - 26) * STEP + 0.12, climb + (f - 26) * STEP + 0.26)) * (1 - part(t, ride.start - 0.5, ride.start))),
        // The next ride: the light comes up from floor to floor.
        rowsC: (t) => { const at = 18 + 17.5 * clamp((t - ride.start - 0.1) / (lights.end - ride.start + 0.3)); return list((f) => (t < ride.start || f > at || f < 18 ? 0 : bright(second[f]!.p) * (1 + 1.5 * Math.exp(-(at - f) * 0.8)))) },
        lit: (t) => list((f) => (t < hit ? (f === 33 ? 0.6 : 0.06) : 0.55)), exposure: (t) => 1 + 0.12 * part(t, hit + 2, hit + 4),
    })
    s.add(tower)
    s.at(one.start, () => c.mark('back'))
    s.at(hit - 0.62, () => c.mark('hush'))
    s.at(hit, () => c.mark('hit'))
    for (let f = 26; f < 36; f++) s.at(climb + (f - 26) * STEP + 0.1, () => c.mark('row'))
    s.at(black, () => c.mark('black'))
    s.at(said, () => c.mark('a'))
    s.at(ride.start, () => c.mark('ride'))

    // ── Another glass on the lamp ──
    const inGlass = put.start - 0.25, outGlass = touch.start - 0.15, seat = lampC.end - 0.1
    const drop = (t: number) => 0.34 * (1 - easeOut((t - seat + 2.0) / 2.0, 2))
    const green = (t: number) => 1 - part(t, color.start, color.end + 0.45)
    const lampAt: Vec3 = [0, 0, 0], see = path([[inGlass, [-0.36, -1.04, 0.22], [0.055, 0, 0.118], 1750], [outGlass, [-0.31, -0.94, 0.21], [0.05, 0, 0.114], 1750]], 2)
    const number26 = plate('26', 0.26)
    const macro = solid3d({
        ...see, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, samples: { film: 16, draft: 8 }, exposure: 1.25, sky: { top: '#171815', horizon: '#191914', ground: '#090908', strength: 0.5 },
        lights: (t) => [{ at: [0, 0, 0.18] as Vec3, reach: 1.1, color: '#ffc98e', strength: 1.0 * flicker(t, 1), size: 0.02, shadow: true, bounce: 0.03 }, { at: [0.02, -0.02, 0.20] as Vec3, reach: 0.9, color: GREEN, strength: 1.3 * green(t), size: 0.03, bounce: 0.03 }, { at: [-0.7, -0.5, 0.7] as Vec3, reach: 2.4, color: '#e6e2d4', strength: 0.30, size: 0.3 }, { at: [0.55, 0.55, 0.95] as Vec3, reach: 2.6, color: '#ffdcb8', strength: 0.8, size: 0.1, bounce: 0.02 }],
        aperture: 0.006, focus: [0, -0.02, 0.2],
    }).add(
        part3d(fontMesh, BRASS, pose3d({ at: lampAt })), part3d(flameMesh, { color: '#ffc26a', glow: (t: number) => 1.7 * flicker(t, 1), rough: 1, shadow: false }, (t) => pose3d({ scale: [1, 1, 0.96 + 0.05 * flicker(t * 1.3, 3)] })),
        part3d(coreMesh, { color: GREEN, glow: (t: number) => 3.4 * green(t), rough: 1, shadow: false }, (t) => pose3d({ at: [0, 0, -0.145 * 0.7], scale: green(t) > 0.01 ? 1.7 : 0.001 })),
        part3d(chimneyMesh, { color: '#54300f', rough: 0.22, shadow: false, glow: 0.10, clear: () => 0.34 }, (t) => pose3d({ at: [0, 0, drop(t)] })),
        glove((t) => pose3d({ at: [0, 0, 0.30 + drop(t) + 0.35 * part(t, seat + 0.35, seat + 1.1)], turn: [0, 0, -0.12] }), 0.030),
        rig3d([wall(2.3, 16, -2.2, 2.2)], pose3d({ at: [0.1, -1.0, 0], turn: [0, 0, 0.13] })), ...stand(),
        // The number of the floor, on the wall.
        part3d(number26.mesh, { color: '#100e0b', rough: 1, shadow: false }, pose3d({ at: [-0.26, 1.21, 0.405], turn: [Math.PI / 2, 0, 0.10] })),
    )
    s.at(seat, () => c.mark('seat'))
    s.at(pen.start, () => c.mark('peninsula'))
    s.at(pen.start + 0.2, () => c.mark('ebb'))
    s.at(inGlass, () => { s.remove(tower); s.add(macro) })
    s.at(outGlass, () => { s.remove(macro); s.add(tower) })

    // ── The sea goes down ──
    const cut = so.start - 0.2
    const wide = path([[cut, [14, -138, 22], [34, 0, 37.5], 1160], [tried.start, [30, -132, 29], [36, 0, 35.5], 1160]])
    const land = outside({
        ...wide, beam: (t) => 0.72, word: () => 3, tall: 27, on: (t) => easeOut((t - pen.start + 0.05) / 0.07, 2) * (1 + 0.5 * Math.exp(-Math.max(0, t - pen.start) * 4)), tide: (t) => -2.2 * part(t, pen.start + 0.1, tried.start - 0.3), swell: (t) => 0.8 - 0.35 * part(t, pen.start, tried.start),
        rowsC: () => list((f) => (f < 18 ? 0 : bright(second[f]!.p))), tint: () => Array.from({ length: 37 }, (_, f) => (/^island/.test(second[f]?.word ?? '') ? 1 : 0.3)), lit: () => list(() => 0.5), exposure: 1.2,
    })
    s.at(cut, () => { s.remove(tower); s.add(land) })

    // ── Two hundred other glasses ── A shelf in front of the night. A lamp goes along behind it. The camera stands still on three of them.
    const pz = place(0)[2], px = (place(0)[0] + place(2)[0]) / 2, still = words[0]!.start - 0.45, VX = px + 0.11
    const along = path([[tried.start - 0.35, [px - 1.55, -1.62, pz + 0.34], [px - 0.85, 0, pz + 0.20], 1500], [still, [VX, -1.12, pz + 0.23], [VX + 0.02, 0, pz + 0.212], 1560], [best.start, [VX, -1.10, pz + 0.23], [VX + 0.02, 0, pz + 0.212], 1560]], 0.4)
    const lampX = (t: number) => px - 1.75 + 3.7 * part(t, tried.start - 0.3, still + 1.0)
    const flashes = [...words.map((w) => w.start + 0.46), every.start + 0.55], flash = (t: number) => Math.max(0, ...flashes.map((f, i) => (t < f ? 0 : easeOut((t - f) / 0.05, 2) * (i === 3 ? 1 : 1 - clamp((t - f - 0.52) / 0.08)))))
    // One arm. It takes a glass out to the left, holds it, puts it back, and goes to the next one. It is gone on "Every time".
    const out = (k: number, t: number) => { const w = words[k]; return w ? part(t, w.start - 0.02, w.start + 0.36) - part(t, w.start + 0.94, w.start + 1.22) : 0 }
    const held = (k: number, t: number): Vec3 => { const u = out(k, t); return [-(0.07 + 0.155 * k) * u, -0.22 * u - 0.10 * Math.sin(Math.PI * u), 0.075 * u + 0.05 * Math.sin(Math.PI * u)] }
    const armAt = (t: number): Vec3 => {
        const rest: Vec3 = [place(0)[0] - 0.55, -0.55, pz - 0.15], at = (k: number): Vec3 => { const p = place(k), h = held(k, t); return [p[0] + h[0], p[1] + h[1], p[2] + 0.170 + h[2]] }
        const go = (p: Vec3, q: Vec3, u: number, arc = 0): Vec3 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - arc * Math.sin(Math.PI * u), p[2] + (q[2] - p[2]) * u + 0.6 * arc * Math.sin(Math.PI * u)]
        const [w0, w1, w2] = words.map((w) => w.start) as [number, number, number]
        if (t < w0 + 0.02) return go(rest, at(0), part(t, w0 - 0.55, w0 - 0.08))
        if (t < w1 + 0.02) return go(at(0), at(1), part(t, w0 + 1.22, w1 - 0.06), 0.07)
        if (t < w2 + 0.02) return go(at(1), at(2), part(t, w1 + 1.22, w2 - 0.06), 0.07)
        return go(at(2), [rest[0] - 0.1, -0.75, pz - 0.3], part(t, w2 + 1.22, w2 + 1.60))
    }
    const la = 0.86, back = (a: number, r: number, z: number): Vec3 => [Math.cos(la) * a + Math.sin(la) * r, Math.sin(la) * a - Math.cos(la) * r, z]
    const night = outside({ eye: (t) => back(3, -3 + 0.9 * (lampX(t) - px) * (t < still + 1 ? 1 : 1), 91.2), target: (t) => back(60, -15.5 - 1.2 * (1 - part(t, tried.start, still)), 81.0), lens: () => 1500, tall: 35, beam: () => la, word: () => 0, shaft: 0.12, foam: 0, on: flash, lit: () => list(() => 0), swell: () => 1 })
    const rack = solid3d({
        ...along, tone: 'film', sun: null, detail: 1, shutter: 1 / 100, exposure: 1.2, sky: { top: '#131412', horizon: '#161713', ground: '#0a0908', strength: 0.5 },
        lights: (t) => [{ at: [lampX(t), 0.32, pz + 0.22] as Vec3, reach: 1.8, color: '#ffd8b0', strength: 0.9 * flicker(t, 2), size: 0.05, bounce: 0.02 }, { at: [px - 0.5, -0.9, pz + 0.7] as Vec3, reach: 2.6, color: '#ffe2c4', strength: 0.55, size: 0.2, bounce: 0.02 }, { at: [px + 0.6, 1.4, pz + 0.7] as Vec3, reach: 4, color: '#ffc98e', strength: 1.1 * flash(t), size: 0.3, bounce: 0.02 }],
        aperture: 0.004, focus: along.target,
    }).add(
        ...shelf({ light: (k, t) => { const d = place(k)[0] - lampX(t), z = place(k)[2] - pz; return 0.14 * part(t, still - 0.5, still + 0.5) + 0.95 * Math.exp(-(d * d) / 0.075 - (z * z) / 0.5) + 0.40 * Math.exp(-(d * d) / 1.2 - (z * z) / 0.9) + 0.62 * flash(t) * Math.exp(-((place(k)[0] - px) ** 2) / 1.2) }, move: held }),
        part3d(fontMesh, BRASS, (t) => pose3d({ at: [lampX(t), 0.30, pz] })), part3d(flameMesh, { color: '#ffc26a', glow: 3, rough: 1, shadow: false }, (t) => pose3d({ at: [lampX(t), 0.30, pz] })),
        glove((t) => pose3d({ at: armAt(t), scale: t > words[0]!.start - 0.6 && t < words[2]!.start + 1.65 ? 1 : 0.0001 }), 0.030, { left: true, arm: [0.66, -0.60, -0.42] }),
    )
    words.forEach((w) => s.at(w.start, () => c.mark('glass')))
    flashes.forEach((f) => s.at(f, () => c.mark('again')))
    const from = tried.start - 0.28
    s.at(from, () => { s.remove(land); s.add(night, rack) })

    // ── Sixty more sentences ──
    // The same order as in data/breadth.json: what each one says, and what it says with its own glass.
    const rowsOf = F.sixty, ROW = 12, LEVELS = 5, at = (i: number): Vec3 => [((i % ROW) - 5.5) * 0.235, Math.floor(i / ROW) * 0.40, Math.floor(i / ROW) * 0.165]
    const hit60 = (i: number) => rowsOf[i]!.an, goes = rowsOf.map((r, i) => (r.an && r.gone ? i : -1)).filter((i) => i >= 0), yes = rowsOf.map((r, i) => (r.an ? i : -1)).filter((i) => i >= 0)
    const litAt = (i: number) => (sixty.start - 0.1 + 0.9 * Math.abs(Math.sin(i * 12.9) * 0.5 + 0.5)), onAt = (i: number) => { const k = yes.indexOf(i); return k < 0 ? 1e9 : thirty.start + (k / 32) * (saidAn.end - thirty.start) }
    const offAt = (i: number) => { const k = goes.indexOf(i); return k < 0 ? 1e9 : right.start + 0.25 + (k / 29) * (twenty.end - right.start - 0.2) }
    void hit60
    const p = plate('an', 0.044), fireOf = (i: number, t: number) => part(t, litAt(i), litAt(i) + 0.25), an60 = (i: number, t: number) => part(t, onAt(i), onAt(i) + 0.12) * (1 - part(t, offAt(i), offAt(i) + 0.16))
    // Each lamp has a glass of its own, with its own word on it. All of them come down to wait, and those of the thirty-two go on.
    const own = c.cue('each with a glass'), onLamp = (i: number) => { const k = yes.indexOf(i); return k < 0 ? 1e9 : rowsOf[i]!.gone ? offAt(i) - 0.06 : right.start + 0.25 + (k / 32) * (twenty.end - right.start - 0.2) }
    // A glass stands beside its lamp, and then it goes over onto it.
    const glassAt = (i: number, t: number): Vec3 => { const q = at(i), u = part(t, onLamp(i) - 0.24, onLamp(i)); return [q[0] + 0.1175 * (1 - u), q[1] - 0.025 * (1 - u), q[2] - 0.170 * (1 - u) + 0.20 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0)] }
    const labelMesh = box(0.124, 0.004, 0.034, 0.0015), labelAt = (q: Vec3): Vec3 => [q[0], q[1] - 0.0735, q[2] + 0.094]
    const m61 = plate('island', 0.024)
    const nameOf = rowsOf.map((r) => plate(r.noun, 0.024))
    const FIRST: Vec3 = [-0.02, -0.46, 0.0]
    const grid = path([[best.start - 0.3, [-0.42, -1.50, 0.42], [0.05, -0.40, 0.13], 1650], [sixty.start - 0.1, [-0.34, -1.46, 0.42], [0.05, -0.40, 0.13], 1650], [own.start + 0.2, [-0.36, -2.42, 1.34], [0, 0.58, 0.26], 1560], [c.end + 0.4, [-0.10, -2.30, 1.34], [0, 0.58, 0.26], 1590]])
    const many = solid3d({
        ...grid, tone: 'film', sun: null, detail: 1, shutter: 1 / 60, exposure: 1.35, sky: { top: '#181916', horizon: '#1a1a16', ground: '#0a0a09', strength: 0.5 },
        lights: (t) => [{ at: [FIRST[0], FIRST[1], 0.18] as Vec3, reach: 1.3, color: '#ffd8b0', strength: 0.5 * flicker(t, 61), size: 0.02, bounce: 0.03 }, { at: [0.6, -1.3, 1.0] as Vec3, reach: 2.4, color: '#e6e2d4', strength: 0.22, size: 0.3 }, { at: [-1.6, 1.3, 1.9] as Vec3, reach: 4.5, color: '#ffdcb8', strength: 0.5 * part(t, sixty.start, sixty.start + 0.8), size: 0.3, bounce: 0.02 }, { at: [1.7, 1.2, 1.7] as Vec3, reach: 4.2, color: '#ffdcb8', strength: 0.35 * part(t, sixty.start, sixty.start + 0.8), size: 0.3, bounce: 0.02 }, ...Array.from({ length: 30 }, (_, k) => { const i = k * 2, f = Math.max(fireOf(i, t), fireOf(i + 1, t)); return { at: [(at(i)[0] + at(i + 1)[0]) / 2, at(i)[1], at(i)[2] + 0.18] as Vec3, reach: 1.1, color: '#ffd8b0', strength: 0.19 * f * flicker(t, i), size: 0.03, bounce: 0.02 } })],
        air: { sight: 90, color: '#ffeedd', strength: 0.10 }, aperture: 0.004, focus: grid.target,
    }).add(
        instances3d(fontMesh, BRASS, 60, (i) => ({ at: at(i) })), instances3d(flameMesh, { color: '#ffc26a', glow: 3, rough: 1, shadow: false }, 60, (i, t) => { const f = fireOf(i, t); return f < 0.03 ? null : { at: at(i), glow: 2.4 * f * flicker(t, i) } }),
        instances3d(chimneyMesh, { color: '#ffffff', rough: 0.06, shadow: false, glow: 0, clear: () => 0.40 }, 60, (i, t) => ({ at: glassAt(i, t), color: tintOf(i + 7), glow: 0.02 + (0.14 + 0.70 * part(t, onLamp(i), onLamp(i) + 0.2)) * fireOf(i, t) })),
        instances3d(chimneyMesh, GLASS, 60, (i, t) => ({ at: glassAt(i, t), scale: 1.01 })),
        // The noun of each sentence is on the base of its lamp.
        instances3d(labelMesh, { color: '#2a2016', metal: 0.4, rough: 0.5 }, 60, (i) => ({ at: labelAt(at(i)), turn: [-0.62, 0, 0] })),
        ...nameOf.map((m, i) => { const q = labelAt(at(i)); return part3d(m.mesh, { color: '#ffe2b4', glow: (t: number) => 0.04 + 0.75 * fireOf(i, t), rough: 1, shadow: false }, pose3d({ at: [q[0], q[1] - 0.0026, q[2] - 0.0015], turn: [Math.PI / 2 - 0.62, 0, 0], scale: [Math.min(1, 0.114 / (m.w - 0.03)), 1, 1] })) }),
        part3d(labelMesh, { color: '#2a2016', metal: 0.4, rough: 0.5 }, pose3d({ at: labelAt(FIRST), turn: [-0.62, 0, 0] })),
        part3d(m61.mesh, { color: '#ffe2b4', glow: 0.8, rough: 1, shadow: false }, pose3d({ at: [FIRST[0], labelAt(FIRST)[1] - 0.0026, labelAt(FIRST)[2] - 0.0015], turn: [Math.PI / 2 - 0.62, 0, 0] })),
        instances3d(p.back, { color: '#221d16', metal: 0.6, rough: 0.5 }, 60, (i) => ({ at: [at(i)[0], at(i)[1] - 0.105, at(i)[2] - 0.02] })),
        instances3d(p.mesh, { color: '#3a2a16', glow: 0, rough: 1, shadow: false }, 60, (i, t) => { const w = an60(i, t); return { at: [at(i)[0], at(i)[1] - 0.1085, at(i)[2] - 0.011], turn: [Math.PI / 2, 0, 0], color: w > 0.02 ? '#ffb65c' : '#2a2016', glow: 1.5 * w } }),
        // The lamp of this film, with the glass of its own word beside it.
        part3d(box(0.62, 0.34, 0.5, 0.012), { color: '#5a574f', rough: 0.9 }, pose3d({ at: [FIRST[0] + 0.05, FIRST[1] + 0.02, FIRST[2] - 0.295] })),
        part3d(fontMesh, BRASS, pose3d({ at: FIRST })), part3d(flameMesh, { color: '#ffc26a', glow: (t: number) => 2.6 * flicker(t, 61), rough: 1, shadow: false }, pose3d({ at: FIRST })),
        part3d(p.back, { color: '#221d16', metal: 0.6, rough: 0.5 }, pose3d({ at: [FIRST[0], FIRST[1] - 0.105, FIRST[2] - 0.02] })), part3d(p.mesh, { color: '#ffb65c', glow: 1.5, rough: 1, shadow: false }, pose3d({ at: [FIRST[0], FIRST[1] - 0.1085, FIRST[2] - 0.011], turn: [Math.PI / 2, 0, 0] })),
        part3d(chimneyMesh, { color: '#b8772a', rough: 0.06, shadow: false, glow: 0.35, clear: () => 0.40 }, pose3d({ at: [FIRST[0] + 0.15, FIRST[1], FIRST[2] - 0.173] })), part3d(chimneyMesh, GLASS, pose3d({ at: [FIRST[0] + 0.15, FIRST[1], FIRST[2] - 0.173], scale: 1.01 })),
        ...Array.from({ length: LEVELS }, (_, r) => part3d(box(5.4, 0.385, 0.5, 0.012), { color: '#5a574f', rough: 0.9, texture: (u: number, v: number) => 0.8 + 0.3 * noise(u * 40, v * 12) + 0.16 * (noise(u * 160, v * 50) - 0.5) }, pose3d({ at: [0, r * 0.40 + 0.07, r * 0.165 - 0.25 - 0.045] }))),
        // A wall of stone behind them, and the floor in front.
        rig3d([wall(4.6, 16, -2.6, 2.0)], pose3d({ at: [0, -2.20, 0], turn: [0, 0, 0.06] })),
        part3d(box(6, 3, 0.1, 0), { color: '#34322d', rough: 0.9 }, pose3d({ at: [0, -1.6, -0.60] })),
    )
    yes.forEach((i) => s.at(onAt(i), () => c.mark('in', { at: [at(i)[0] * 500, 0] })))
    goes.forEach((i) => s.at(offAt(i), () => c.mark('out', { at: [at(i)[0] * 500, 0] })))
    s.at(best.start - 0.25, () => { s.remove(night, rack); s.add(many) })
}
