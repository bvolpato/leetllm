import { text, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { FONT, blow, clamp, dynamic, ease, lerp, part, smoothstep } from '../../../kit'
import { bay, cut, path, path3, type Lamp } from '../lib/bay'
import { EYE, facts, lamps as lampsOf, night28 } from '../lib/data'
import { flicker } from './window'

type P = readonly [number, number]
const start: P[] = facts.start68.at.map((p) => [p[0]!, p[1]!]), then87: P[] = facts.start68.then87.map((p) => [p[0]!, p[1]!])
const NIGHTS = [1, 5, 10, 15, 20, 24, 26, 27, 28] as const, NIGHT = NIGHTS.map((n) => lampsOf(`one${n}`).map((p) => p as P))
/** Where the hundred lamps of a night are: between two nights of the data, they are on the way from one to the other. */
export const ofNight = (n: number): P[] => {
    let k = 0
    while (k < NIGHTS.length - 2 && n >= NIGHTS[k + 1]!) k++
    const u = clamp((n - NIGHTS[k]!) / (NIGHTS[k + 1]! - NIGHTS[k]!))
    return NIGHT[k]!.map((p, i) => [lerp(p[0], NIGHT[k + 1]![i]![0], u), lerp(p[1], NIGHT[k + 1]![i]![1], u)])
}
const blend = (a: readonly P[], b: readonly P[], u: (i: number) => number): P[] => a.map((p, i) => [lerp(p[0], b[i]![0], u(i)), lerp(p[1], b[i]![1], u(i))])

/** The light of the window, seen from far. */
export const HUT = 'c += GOLD * (lampAir(ray, hit.t + 3.0, vec3(0.0, 0.95, 2.0), 0.10) * 0.014);'
export const line: SceneFunction = (s, c) => {
    const [b0, b1, b2, b3] = c.beats
    const spot = c.cue('From one spot').start, back = b1!.start - 0.1, n68 = c.cue('sixty-eight').start, n87 = c.cue('eighty-seven').start, short = c.cue('stopped a little short').start, morning = c.cue('in the morning').start - 0.15, creep = b3!.start - 0.3
    const nightAt = path([[creep, [1]], [c.cue('a little closer').start - 0.3, [2]], [c.cue('every night').end + 1.2, [28]], [c.end, [28]]])
    const places = (t: number): P[] => {
        if (t < back) return night28
        if (t < short - 0.1) {
            const u = clamp((t - back) / 1.5), rewound = u < 0.8 ? ofNight(lerp(28, 1, smoothstep(u / 0.8))) : blend(ofNight(1), start, () => smoothstep((u - 0.8) / 0.2))
            return t < n87 - 0.6 ? rewound : blend(start, then87, (i) => smoothstep(clamp((t - n87 + 0.6 - 0.004 * i) / 0.7)))
        }
        // Some go first, and then the rest.
        if (t < creep) return blend(then87, ofNight(1), (i) => smoothstep(clamp((t - short - (i % 10 < 3 ? 0.02 * (i / 3) : 1.5 + 0.010 * i)) / 0.7)))
        return ofNight(nightAt(t)[0]!)
    }
    const lamps = (t: number): Lamp[] => places(t).map(([x, y]) => ({ x, y, on: 1 }))
    // The bell is the clock of the nights.
    for (let n = 2, t = creep; t < c.end; t += 1 / 60) if (nightAt(t)[0]! >= n) { s.at(t, () => c.mark('night')); n += 2 }
    s.at(back, () => c.mark('rewind')); s.at(spot, () => c.mark('gold')); s.at(short + 0.5, () => c.mark('bell'))
    // Your finger holds up the moon.
    const spot0 = spot - 0.35, tip = (t: number): Vec3 => { const u = part(t, c.start - 0.2, c.start + 1.1); return [lerp(-7.02, -7.199, u) + 0.0006 * Math.sin(t * 2.2), 0.50, lerp(1.86, 2.0575, u) + 0.0006 * Math.sin(t * 1.7)] }
    cut(s, bay('tourist', {
        room: true, lamps: () => night28.map(([x, y]) => ({ x, y, on: 1 })), exposure: 1.5,
        set: { moonlit: 1, front: 5000, lampWood: 0.02, chairs: -1, hands: 1, hand: tip, handLo: (t: number) => { const p = tip(t); return [p[0] - 0.10, p[1] - 0.46, p[2] - 0.50] }, handHi: (t: number) => { const p = tip(t); return [p[0] + 0.34, p[1] + 0.03, p[2] + 0.06] }, walker: [-8, 0, 2] as Vec3, outGlow: 1, lantern: 0, handDark: 1 },
        camera: (t) => ({ eye: [-7.2, 0, EYE], target: [4, 420, 40], lens: lerp(2500, 2750, part(t, c.start, spot0)), focus: lerp(0.60, 6, part(t, spot0 - 1.2, spot0 - 0.3)), aperture: 0.0012 }),
    }), 0, spot0)
    const eye = path3([[spot0, [-46, -62, 40]], [b0!.end, [-46, -60, 41]], [back, [-50, -62, 44]], [creep - 0.1, [-62, -76, 56]], [c.end, [-40, -44, 33]]])
    const aim = path3([[spot0, [6, 150, 0]], [b0!.end, [6, 154, 0]], [back, [7, 165, 0]], [creep - 0.1, [8, 200, 0]], [c.end, [4, 105, 0]]])
    const look = {
        room: true, lamps, lampLight: 16, lampSize: 0.10, gateLight: 8, gateSize: 0.2, exposure: 1.8,
        set: { moonlit: 1, front: 5000, land: 1, sheen: 1, hills: 1, porch: 1, outGlow: 0.5, moonRoad: 0.03, stripOn: (t: number) => part(t, spot, spot + 1.6), lampPower: 6, lampWood: 0.03, chairs: 0, flicker, haze: 0.0005, dusk: 0.04, mirror: 0 },
        camera: (t: number) => ({ eye: eye(t), target: aim(t), lens: 1300 }), glsl: { after: HUT },
    }
    cut(s, bay('air', look), spot0, back)
    // At the gate: who finished, and who stopped short.
    const air = bay('gate', {
        ...look, room: false, glsl: {}, lampLight: 2.2, lampSize: 0.07, gateLight: 2.5, gateSize: 0.16,
        set: { ...Object.fromEntries(Object.entries(look.set).filter(([k]) => k !== "porch" && k !== "outGlow")), chairs: 0, flicker: 1, lampPower: 2.2, lampWood: 0.02, mirror: 1, stripOn: 0.55, pen: 1, penLight: 2.6 } as never,
        camera: (t: number) => ({ eye: [lerp(-34, -26, part(t, back, morning)), lerp(318, 304, part(t, short - 0.5, short + 1.5)), lerp(17, 20, part(t, back, morning))], target: [3, lerp(414, 396, part(t, short - 0.5, short + 1.5)), 0], lens: 1350 }),
    })
    cut(s, air, back, morning)
    // Behind the line, with the eye of the gate: the boats that stopped short, and far behind them, at the end of the gold, your window.
    s.at(morning + 0.9, () => c.mark('bell'))
    cut(s, bay('agreed', {
        lamps: () => ofNight(1).map(([x, y]) => ({ x, y, on: 1 })), lampLight: 2.6, lampSize: 0.07, gateLight: 2, gateSize: 0.16, exposure: 1.8, samples: 20,
        set: { moonlit: 1, front: 5000, land: 1, sheen: 1, hills: 1, moonRoad: 0.03, haze: 0.0005, dusk: 0.04, stripOn: 0.8, lampPower: 2.4, lampWood: 0.03, pen: 1, penLight: 2.6 },
        points: { window: { at: [[-0.2, 0.7, 2.05], [0.2, 0.7, 2.05], [0.6, 0.7, 2.05]] as Vec3[], color: '#ffb45c', strength: (t: number) => 210 * (1 + 0.8 * blow(t, morning + 0.9, 0.5)), size: 0.35 } },
        camera: (t) => ({ eye: [lerp(-16, -13, part(t, morning, creep)), lerp(424, 420, part(t, morning, creep)), 7.4], target: [lerp(4, 3, part(t, morning, creep)), 300, -2], lens: 1900, focus: 52, aperture: 0.01 }),
    }), morning, creep)
    cut(s, bay('air2', { ...look, set: { ...look.set, stripOn: 1 } }), creep)
    const number = (k: number) => text(String(k), { font: FONT.power, size: 120, color: '#ffd9ac' }), figure = { 68: number(68), 87: number(87) }
    s.add(dynamic((t) => {
        if (t < n68 - 0.05 || t > short) return []
        const k = t < n87 - 0.05 ? 68 : 87, since = k === 68 ? n68 : n87, p = air.spot([0, 420, 0])
        return p ? [figure[k].clone().at(p[0], p[1] - 130).scale(1 + 0.12 * blow(t, since, 0.4)).opacity(part(t, since - 0.05, since + 0.15) * (1 - part(t, short - 0.3, short)))] : []
    }))
    const name = text('reward hacking', { font: FONT.heart, italic: true, size: 150, color: '#f3ead9' }).at(-470, 215)
    c.showWords(name)
}
