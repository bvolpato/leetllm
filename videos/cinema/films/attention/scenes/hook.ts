// One light leaves the dot of the i and reads the sentence. The last stone changes, and the light jumps.
import type { SceneFunction } from 'vizmatic/stage'
import type { Vec3 } from '../../../kit'
import { DOT_R, SHUTTER, addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { VALUE } from '../lib/model'
import { addFly, nightNode, type Cam } from '../lib/night'
import { clamp, hash, lerp, smooth } from '../lib/noise'
import { cutTo, flicker, hop, part, pulse, way } from '../lib/rig'
import { ANIMAL, IT, LAST, STONES, STREET, angleOf, onFace } from '../lib/stones'

const F = flies(3000)
const HOT: Vec3 = [1, 0.85, 0.58]

export const hook: SceneFunction = (s, c) => {
    const words = c.words(1), T = {
        move: c.cue('move').start, read: words.map((w) => w.start), tired: words[11]!.start, change: c.cue('change').start, one: c.cue('one word').start, wide: c.cue('wide').start,
        there: c.beats[4]!.start, jump: c.beats[4]!.start + 0.22, from: c.cue('From the animal').start, to: c.cue('to the street').start,
    }
    const wideCut = T.there - 0.12, face = (k: number): Vec3 => onFace(k, 0, STONES[k]!.face + 0.06, 0.42), perch = (k: number): Vec3 => onFace(k, 0, STONES[k]!.face + 0.66, 0.5), D = dot(0.05), D0 = dot(0.0)
    // Where the light is: in the dot, then at each stone on its word, then at the animal, then at the street.
    const first: { t: number; p: Vec3 }[] = [...words.map((w, k) => ({ t: w.start + 0.05, p: k === IT ? ([0.6, 0.3, 2.05] as Vec3) : face(k) })), { t: T.one + 0.4, p: onFace(LAST, 0.1, 2.5, 0.9) }, { t: T.wide + 0.1, p: onFace(LAST, 0.0, 2.35, 0.8) }]
    const lands = T.jump + 1.05, again = T.from - 0.28, go2 = T.to - 0.3, lands2 = T.to + 0.62, second: { t: number; p: Vec3 }[] = [{ t: wideCut - 1, p: perch(ANIMAL) }, { t: T.jump, p: perch(ANIMAL) }, { t: lands, p: perch(STREET) }, { t: lands + 99, p: perch(STREET) }], third: { t: number; p: Vec3 }[] = [{ t: again - 1, p: perch(ANIMAL) }, { t: go2, p: perch(ANIMAL) }, { t: lands2, p: perch(STREET) }, { t: lands2 + 99, p: perch(STREET) }]
    const way1 = hop(first), way2 = hop(second, 0.16, 0.2), way3 = hop(third, 0.1, 0.24), take = T.move - 0.05, there = T.read[0]! + 0.05, F0 = face(0)
    // Out of the dot, around the stone, and up to the first word.
    const out = (t: number): Vec3 => { const u0 = clamp((t - take) / (there - take)), u = u0 * u0 * (3 - 2 * u0), v = 1 - u, a: Vec3 = [D[0] - 0.2, D[1] - 1.3, D[2] + 0.5], b: Vec3 = [-4.6, -2.6, 2.5]; return [0, 1, 2].map((k) => v * v * v * D[k]! + 3 * v * v * u * a[k]! + 3 * v * u * u * b[k]! + u * u * u * F0[k]!) as unknown as Vec3 }
    const place = (t: number): Vec3 => { const p = t < there ? out(t) : t < wideCut ? way1(t) : t < again ? way2(t) : way3(t), w = 0.03 * clamp((t - take) / 0.5); return [p[0] + Math.sin(t * 6.1) * w, p[1] + Math.sin(t * 5.3 + 2) * w, p[2] + Math.sin(t * 7.7 + 1) * w] }

    // ── The camera.
    const near = way([{ t: 0, eye: [0.26, -3.0, 1.06], target: [-0.03, 0, 1.3], lens: 1600 }, { t: 1.2, eye: [0.42, -3.05, 1.06], target: [-0.04, 0, 1.3], lens: 1600 }, { t: T.move + 0.1, eye: [0.55, -3.0, 1.1], target: [-0.08, 0, 1.3], lens: 1600 }])
    const yaw = (t: number): number => {
        let i = 0
        const at = T.read, n = at.length
        while (i < n - 2 && t > at[i + 1]!) i++
        const a = i === IT ? (angleOf(7) + angleOf(9)) / 2 : angleOf(i), j = Math.min(n - 1, i + 1), b = j === IT ? (angleOf(7) + angleOf(9)) / 2 : angleOf(j)
        return lerp(a, b, clamp((t - at[i]!) / (at[j]! - at[i]!)))
    }
    const inside = (t: number): Cam => {
        let a = 0
        for (let k = 0; k < 15; k++) a += yaw(t - 0.3 + k * 0.045) / 15
        const push = part(t, T.tired + 0.1, T.change + 0.5), push2 = part(t, T.change, wideCut), r = 1.2 + 2.1 * push + 0.5 * push2, d: Vec3 = [Math.sin(a), Math.cos(a), 0]
        return { eye: [d[0] * r, d[1] * r, lerp(1.62, 1.66, push)], target: [d[0] * RINGS, d[1] * RINGS, lerp(1.78, 1.74, push)], lens: lerp(1500, 1620, push), roll: Math.sin(t * 2) * 0.004 }
    }
    const RINGS = 7.6
    // From the near view to the middle of the circle, after the light.
    const follow = (t: number): Cam => {
        const t0 = T.move + 0.05, t1 = T.read[0]! + 0.08, u0 = clamp((t - t0) / (t1 - t0)), u = u0 * u0 * u0 * (u0 * (u0 * 6 - 15) + 10), a = near(t), b = inside(t), v = 1 - u
        const mid: Vec3 = [-1.9, -3.1, 1.5], q = (p: Vec3, m: Vec3, r: Vec3, k: 0 | 1 | 2) => v * v * p[k] + 2 * v * u * m[k] + u * u * r[k]
        const eye: Vec3 = [q(a.eye, mid, b.eye, 0), q(a.eye, mid, b.eye, 1), q(a.eye, mid, b.eye, 2)], see = place(t + 0.05)
        // Look at the light, a little late, and at last at the first word.
        const s1 = smooth((t - t0 - 0.05) / 0.55) * 0.92, s2 = smooth((t - t1 + 0.75) / 0.75), far = Math.hypot(see[0] - eye[0], see[1] - eye[1], see[2] - eye[2]), k = Math.max(1, 3.2 / far)
        const look: Vec3 = [eye[0] + (see[0] - eye[0]) * k, eye[1] + (see[1] - eye[1]) * k, eye[2] + (see[2] - eye[2]) * k - 0.2]
        const c1 = [0, 1, 2].map((i) => lerp(a.target[i as 0]!, look[i as 0]!, s1)), tm = [0, 1, 2].map((i) => lerp(c1[i]!, b.target[i as 0]!, s2)) as unknown as Vec3
        return { eye, target: tm, lens: lerp(a.lens, b.lens, u), roll: -0.05 * Math.sin(Math.PI * u) }
    }
    const wide = way([{ t: wideCut, eye: [-0.3, -5.9, 1.12], target: [-0.16, 2, 2.0], lens: 1250 }, { t: lands, eye: [0.06, -5.6, 1.14], target: [0.1, 2, 2.0], lens: 1250 }, { t: again, eye: [0.2, -5.4, 1.15], target: [0.14, 2, 2.0], lens: 1250 }])
    // The jump again, with "it" in front of both gates.
    const turn2 = way([{ t: again, eye: [-0.42, -4.0, 1.0], target: [-0.3, 2, 2.2], lens: 1130 }, { t: lands2, eye: [0.3, -3.85, 1.02], target: [0.22, 2, 2.2], lens: 1130 }, { t: c.next ?? c.end + 1, eye: [0.52, -3.7, 1.04], target: [0.3, 2, 2.2], lens: 1130 }])
    const cam = cutTo([0, near], [T.move + 0.05, follow], [T.read[0]! + 0.08, inside], [wideCut, wide], [again, turn2])

    const end = c.end + 1.2
    const node = nightNode((t) => {
        if (t > end) return null
        const glow = glows(), lights = [], p = place(t), isWide = t >= wideCut, sit = clamp((T.move - t) / 0.12)
        for (let k = 0; k < 13; k++) setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
        if (!isWide) {
            T.read.forEach((at, k) => { if (k !== IT) addGlow(glow, k, HOT, 1.5 * pulse(t, at, 0.09, 0.5) + 0.3 * part(t, at, at + 0.2)) })
            // The last stone: its word is worn away, and another word is cut.
            addGlow(glow, LAST, HOT, 0.5 * part(t, T.tired, T.tired + 0.3) * (1 - part(t, T.change, T.change + 0.7)) + 1.6 * pulse(t, T.wide, 0.1, 0.5) + 0.75 * part(t, T.wide, T.wide + 0.2))
        } else {
            const two = t >= again, left = two ? 1 - part(t, go2, go2 + 0.5) : 1 - part(t, T.jump, T.jump + 0.6), right = two ? part(t, lands2 - 0.06, lands2 + 0.12) : part(t, lands - 0.06, lands + 0.12)
            for (const k of [0, 1]) addGlow(glow, k, VALUE[k]!, 2.0 * left * part(t, wideCut - 0.5, wideCut + 0.1) + 0.12)
            for (const k of [5, 6]) addGlow(glow, k, VALUE[k]!, 2.1 * right + 1.8 * pulse(t, t >= again ? lands2 : lands, 0.06, 0.4))
            addGlow(glow, LAST, HOT, 0.6)
            const warm = left, cold = right, hit = pulse(t, two ? lands2 : lands, 0.06, 0.5), start = pulse(t, two ? again : wideCut - 0.1, 0.1, 0.5)
            setGlow(glow, IT, [0.012 + warm * (0.95 + 0.5 * start) + cold * 0.02, 0.012 + warm * (0.36 + 0.2 * start) + cold * (0.4 + 0.2 * hit), 0.014 + warm * 0.06 + cold * (0.95 + 0.6 * hit)], 1.0)
            // The stone takes the color of the side that it looks to.
            lights.push(light([-2.2, -1.3, 1.5], VALUE[ANIMAL]!, 0.75 * warm, false, 0.3), light([2.2, -1.3, 1.5], VALUE[STREET]!, 0.75 * cold, false, 0.3))
        }
        // The light in the dot, before it goes.
        const breath = flicker(t)
        if (sit > 0 && !isWide) lights.push(light(dot(0.24), HOT, lerp(0.13, 0.2, part(t, 0.25, 1.6)) * sit * breath, false, 1.2))
        const fly = isWide ? 1 : 1 - sit, onLeft = isWide ? (t >= again ? 1 - part(t, go2 + 0.1, lands2) : 1 - part(t, T.jump + 0.1, lands)) : 0, color: Vec3 = isWide ? [lerp(0.25, 1.0, onLeft), lerp(0.68, 0.66, onLeft), lerp(1.2, 0.24, onLeft)] : HOT
        lights.push(...glowLights(glow, isWide ? 0.42 : 0.2))
        if (fly > 0) lights.push(light(p, color, (isWide ? (t >= again ? 0.16 + 0.9 * part(t, go2, go2 + 0.25) * (1 - part(t, lands2 - 0.1, lands2 + 0.35)) : 0.16 + 0.9 * part(t, T.jump, T.jump + 0.25) * (1 - part(t, lands - 0.1, lands + 0.35))) : lerp(0.75, 0.34, part(t, T.tired + 0.1, T.change))) * fly * breath, true, isWide ? 1.3 : 0.8))
        F.count = 0
        const big = isWide ? 0.042 : 0.026
        if (sit < 0.9 || isWide) addFly(F, p, place(t - SHUTTER), color[0] * 9, color[1] * 9, color[2] * 9, big)
        // What it leaves behind on its way.
        for (let k = 1; k < 190; k++) {
            const age = k * 0.0055, q = place(t - age), q0 = place(t - age - 0.006), v = Math.hypot(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2])
            if (v < 0.006 || (isWide && t - age < wideCut) || (t >= again && t - age < again)) continue
            const a = Math.pow(1 - k / 190, 2.4) * 0.8
            addFly(F, q, q0, color[0] * a, color[1] * a, color[2] * a, -0.02)
            if (k % 6 === 0) { const h = hash(Math.floor((t - age) * 60) * 1.7), fall = age * age * 0.5; const e: Vec3 = [q[0] + (h - 0.5) * 0.3 * age, q[1] + (hash(h * 99) - 0.5) * 0.3 * age, q[2] - fall]; addFly(F, e, e, color[0] * a * 2, color[1] * a * 2, color[2] * a * 2, 0.011) }
        }
        // The dust of the word that is worn away, and of the word that is cut.
        if (!isWide) for (const [at, n, seed] of [[T.change, 190, 3], [T.wide, 90, 7]] as const) {
            const age = t - at
            if (age < 0 || age > 2.4) continue
            for (let k = 0; k < n; k++) {
                const born = hash(k + seed) * 0.75 * (seed === 3 ? 1 : 0.15), a = age - born
                if (a < 0) continue
                const q = cuts(0)[LAST]![0]!.carving.seats, e = q[Math.floor(hash(k * 3.1 + seed) * q.length)]!, out = 0.05 + a * (0.25 + 0.5 * hash(k + 9)) * (seed === 3 ? 0.5 : 1.3), x = e[0] + (hash(k + 4) - 0.5) * a * 0.5, z = STONES[LAST]!.face + e[1] + (seed === 7 ? 0.3 * a : 0) - a * a * 1.9
                if (z < 0.02) continue
                const w = onFace(LAST, x, z, out), w0 = onFace(LAST, x, z + a * 0.06, out), g = (seed === 3 ? 0.16 : 1.0) * Math.exp(-a * 1.3)
                addFly(F, w, w0, g * 1.1, g * 0.9, g * 0.62, 0.009)
            }
        }
        // The hundred lights that live in the dot. They turn around each other, and they want to get out.
        if (t < T.read[0]!) for (let k = 0; k < 100; k++) {
            // They circle the dot at their own distance. At "move" they run back in, and one goes out.
            const in1 = part(t, T.move - 0.35, T.move + 0.1), reach = (DOT_R() * 0.7 + 0.36 * Math.pow(hash(k + 5), 0.8)) * (1 - 0.8 * in1)
            const at = (q: number): Vec3 => {
                const a = q * (0.5 + 1.1 * hash(k)) * (k % 2 ? 1 : -1) + k * 2.39996, tilt = hash(k + 3) * 3.14 + q * 0.1, cx = Math.cos(a) * reach, cy = Math.sin(a) * reach * (0.5 + 0.5 * hash(k + 4)), w = Math.sin(q * (2 + hash(k + 8)) + k) * 0.015
                return [D0[0] + cx * Math.cos(tilt) - cy * Math.sin(tilt) + w, D0[1] - 0.05 - 0.16 * hash(k + 7) - 0.05 * Math.sin(a), D0[2] + cx * Math.sin(tilt) + cy * Math.cos(tilt) + w]
            }
            const g = 0.5 + 0.9 * hash(k + 6)
            addFly(F, at(t), at(t - SHUTTER * 1.6), HOT[0] * g * 3.0, HOT[1] * g * 2.7, HOT[2] * g * 2.2, 0.0085)
        }
        return { cam: cam(t), time: t, glow, cuts: cuts(0.5 * part(t, T.change, T.change + 0.95) + 0.5 * part(t, T.wide - 0.22, T.wide + 0.14)), lights, flies: F, exposure: t < T.read[0]! ? 1.2 : isWide ? 1.25 : 1.1, eye: isWide ? null : eyeOf(HOT, (lerp(0.5, 1.2, part(t, 0.6, 1.8)) * breath - 0.03) * sit + 0.03), moon: lerp(1, 0.3, part(t, T.tired - 0.4, T.tired + 0.4) * (isWide ? 0 : 1)), focus: isWide ? { at: 6.5, open: 0.12 } : t < T.read[0]! ? { at: lerp(2.0, 6.2, part(t, T.move + 0.5, T.read[0]!)), open: 0.6 } : { at: lerp(6.0, 3.4, part(t, T.tired, T.change)), open: 0.45 } }
    })
    s.add(node)
    c.keep([node])
}
