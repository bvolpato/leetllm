import { text, type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { FONT, blow, clamp, dynamic, lerp, part, smoothstep } from '../../../kit'
import { bay, cut, path3 } from '../lib/bay'
import { EYE, left, moored, night28 } from '../lib/data'

const boats = new Set(moored(night28, 2.75)), lamps = night28.map(([x, y], i) => ({ x, y, on: 1, ...(boats.has(i) ? { hull: 2.75 + 0.42 * Math.sin(i * 5.1) } : {}) }))
export const steps: SceneFunction = (s, c) => {
    const up = c.cue('get up').start, out = c.cue('Go outside').start, end = c.beats[0]!.end, back = c.beats[3]!.start - 0.35
    // The time when each of the nine steps lands.
    const lands = [out + 0.5, out + 1.2, ...Array.from({ length: 7 }, (_, i) => end - 0.35 + i * 0.74)], ninth = lands[8]!, hit = ninth + 1.0
    const walk = (t: number) => lands.reduce((sum, at) => sum + smoothstep(clamp((t - at + 0.62) / 0.68)), 0)
    const x = (t: number) => -0.8 * walk(t)
    const bob = (t: number) => (walk(t) > 0.01 && walk(t) < 8.99 ? 0.028 * Math.sin(walk(t) * Math.PI * 2 - 1.2) : 0)
    const rise = (t: number) => 0.26 * part(t, up, up + 1.0) * (1 - part(t, lands[1]! - 0.7, lands[1]! + 0.1))
    const moonlit = (t: number) => part(t, hit - 0.02, hit + 0.35)
    lands.forEach((at) => s.at(at, () => c.mark('step')))
    // After the hit: in among the poles, slowly, past lamps and wet hulls, until the voice has said that nobody is there. Then to the gate.
    const gone = hit + 1.25, among = c.beats[1]!.start - 1.75, rush = c.beats[1]!.end - 0.35
    s.at(lands[1]! - 0.85, () => c.mark('door')); s.at(hit, () => c.mark('moon')); s.at(rush, () => c.mark('fly'))
    for (const k of [0.3, 1.1, 1.7, 2.6]) s.at(among + k, () => c.mark('knock'))
    const near = path3([[gone, [-7.2, 0, EYE]], [gone + 0.85, [-3.6, 27, 1.75]], [among, [0.46, 54.5, 1.58]], [lerp(among, rush, 0.34), [0.40, 57.2, 1.55]], [lerp(among, rush, 0.67), [0.16, 60.0, 1.53]], [rush, [-0.06, 63.4, 1.52]], [rush + 0.45, [-0.5, 69, 1.50]], [rush + 0.8, [-0.70, 82, 1.42]], [rush + 1.15, [-0.5, 125, 1.4]], [rush + 1.6, [0.2, 232, 1.5]]])
    const fly = (t: number): Vec3 => { const g = rush + 1.6; if (t < g) return near(t); const k = Math.exp(-(t - g) * 1.75); return [0.2 * k + 1.5 * (1 - k), 371 - 139 * k, 2.3 - 0.8 * k] }
    const eye = (t: number): Vec3 => (t < gone ? [x(t), 0, EYE + rise(t) + bob(t)] : fly(t))
    const aim = path3([[hit - 3.6, [0, 420, 2]], [hit + 0.2, [13, 420, 2]], [gone, [13, 420, 2]], [among, [9, 420, 6]], [rush, [6, 420, 9]], [rush + 1.3, [0, 450, 7]], [rush + 3, [0, 460, 8]], [rush + 9, [0, 460, 8]]])
    const lens = (t: number) => lerp(2800, 1540, part(t, gone, among - 0.3)) + 120 * part(t, rush + 0.6, rush + 3.5)
    const focus = (t: number) => t < rush ? lerp(40, 5.6, part(t, gone, among)) : lerp(5.6, 60, part(t, rush, rush + 1.1))
    cut(s, bay('steps', {
        room: true, samples: 24, exposure: (t: number) => lerp(1.5, 1.35, moonlit(t)), lampLight: (t) => lerp(1, 1.7, moonlit(t)), lampSize: 0.046,
        camera: (t) => ({ eye: eye(t), target: aim(t), lens: lens(t), focus: focus(t), aperture: t < gone ? 0.004 : t < rush ? 0.0035 : 0.006, roll: t < gone ? 0.004 * Math.sin(walk(t) * Math.PI) : 0.012 * Math.sin(Math.PI * clamp((t - gone) / (rush - gone))) }),
        lamps: () => lamps,
        set: {
            moonlit, bareSea: (t: number) => (t < hit ? 1 : 0), pen: 1, moonRoad: 0.030, dusk: (t: number) => lerp(0.09, 0.05, moonlit(t)), front: (t: number) => -30 + 1500 * Math.pow(clamp((t - hit) / 2.2), 2), hutPower: (t: number) => lerp(2.2, 1.1, moonlit(t)), lampWood: (t: number) => 0.004 + 0.034 * moonlit(t), chairs: 0,
            inside: (t: number) => (x(t) > -2.0 ? 1 : 0), flicker: (t: number) => 1 + 0.05 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3),
        },
    }), 0, back)
    // From behind the lamps: the hut, and you, nine steps to the left of it, with your lantern on the boards.
    const you: Vec3 = [-7.2, 1.45, EYE]
    cut(s, bay('back', {
        room: true, lamps: () => lamps, exposure: 2.0, lampLight: 1.5, lampSize: 0.05, samples: 40,
        set: { moonlit: 1, front: 5000, land: 1, lampWood: 0.03, chairs: -1, porch: 1, people: 2, sitter: [0, 0, -90] as Vec3, walker: (t: number): Vec3 => [you[0] + 0.02 * Math.sin(t * 0.9), you[1], you[2]], facing: (t: number) => 0.30 + 0.12 * Math.sin(t * 0.5), stride: 0.22, lantern: 1.6, carry: 1, outGlow: 1, flicker: (t: number) => 1 + 0.05 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3) },
        camera: (t) => ({ eye: [lerp(0.5, 0.25, part(t, back, c.end)), lerp(64.6, 63.8, part(t, back, c.end)), 1.72], target: [lerp(-3.4, -3.7, part(t, back, c.end)), 1.0, 1.42], lens: lerp(13000, 13900, part(t, back, c.end)), focus: 62, aperture: 0.024 }),
        points: { carried: { at: () => { const k = [0.285, 0.112], a = 0.30; return [[you[0] + k[0]! * Math.cos(a) - k[1]! * Math.sin(a), you[1] + k[0]! * Math.sin(a) + k[1]! * Math.cos(a), you[2] - 1.035]] as Vec3[] }, color: '#ffb45c', strength: 70, size: 0.03 } },
    }), back)
    // How many of the hundred look like a finish from here. It stands over the gate.
    const number = (k: number) => text(String(k), { font: FONT.power, size: 128, color: k ? '#ffc98a' : '#d9dcd8' })
    const figures = new Map([...new Set(left.slice(0, 10))].map((k) => [k, number(k)])), from = c.start + 0.15
    s.add(dynamic((t) => {
        if (t < from || t > hit - 0.02) return []
        let k = 0
        while (k < 9 && t >= lands[k]!) k++
        const at = k ? lands[k - 1]! : from, e = eye(t), d = [0 - e[0], 420 - e[1]], a = aim(t)
        const sx = 2800 * (d[0]! / d[1]! - (a[0] - e[0]) / (a[1] - e[1]))
        // Behind the wall of the hut there is no number.
        return [figures.get(left[k]!)!.clone().at(sx, -150).scale(1 + 0.10 * blow(t, at, 0.35)).opacity(part(t, from, from + 0.3) * (x(t) < -0.70 && x(t) > -1.44 ? 0 : 1))]
    }))
    s.wait(0.1)
}
