// The last word changes. Words listen in rounds, and the news is at every stone. So "it" asks something else, and the hundred lights cross over.
import type { SceneFunction } from 'vizmatic/stage'
import { power, type Vec3 } from '../../../kit'
import { REST, SHUTTER, addGlow, cutting, cuts, dot, eyeOf, flies, fullOf, glowLights, glows, light, setGlow } from '../lib/circle'
import { TIRED, VALUE, WIDE } from '../lib/model'
import { addFly, nightNode } from '../lib/night'
import { hash, lerp, smooth } from '../lib/noise'
import { cutTo, mix3, part, pulse, way } from '../lib/rig'
import { answer, heaps, homeShare, ringAt, ringThere, shares, tail } from '../lib/show'
import { IT, LAST, STONES, onFace } from '../lib/stones'
import { tint, trip, tripAt, type Trip } from '../lib/swarm'

const F = flies(1500)
const WHITE = [1, 0.9, 0.72] as const, COLD = [0.55, 0.8, 1.0] as const

export const flip: SceneFunction = (s, c) => {
    const T = { tired: c.cue('Tired becomes').start, becomes: c.cue('becomes').start, wide: c.cue('becomes wide').end - 0.25, listen: c.cue('Words listen').start, rounds: c.cue('in rounds').start, round: c.cue('By this one').start, every: c.cue('every stone').start, heard: c.cue('heard').start, word: c.cue('the new word').start, so: c.cue('So ours').start, asks: c.cue('asks').start, what: c.cue('What here').start, eighty: c.cue('Eighty-five').start, street: c.cue('the street').start, nobody: c.cue('Nobody').start, machine: c.cue('The machine').start, ask: c.cue('what to ask').start }
    const c1 = T.listen - 0.15, c2 = T.so - 0.12, c3 = T.nobody - 0.15
    const last = way([{ t: c.start - 0.5, eye: onFace(LAST, -1.0, 1.5, 3.9), target: onFace(LAST, 0.0, 1.62, 0), lens: 1560 }, { t: c1, eye: onFace(LAST, -0.25, 1.55, 3.0), target: onFace(LAST, 0.0, 1.7, 0), lens: 1560 }])
    // From high over the last stone: the news runs to every stone.
    const side = way([{ t: c1, eye: [-7.4, -11.4, 6.4], target: [0.9, -0.6, 0.9], lens: 1330 }, { t: c2, eye: [-5.9, -11.0, 5.2], target: [0.9, -0.2, 1.0], lens: 1330 }])
    const wide = way([{ t: c2, eye: [0.7, -8.2, 1.45], target: [0.1, 2, 1.9], lens: 1340 }, { t: T.eighty - 0.1, eye: [-0.3, -9.6, 2.0], target: [0.0, 2, 2.0], lens: 1330 }, { t: c3, eye: [0.6, -8.5, 1.8], target: [0.25, 2, 2.0], lens: 1340 }])
    const close = way([{ t: c3, eye: [-1.9, -6.3, 1.6], target: [0.7, 0.6, 1.5], lens: 1380 }, { t: T.machine, eye: [-0.9, -5.4, 1.4], target: [0.3, 0.3, 1.3], lens: 1400 }, { t: (c.next ?? c.end) - 0.35, ...REST }])
    const cam = cutTo([0, last], [c1, side], [c2, wide], [c3, close])
    // The new word goes out over the turf, and each stone lights up when it is there.
    const from0 = STONES[LAST]!.at, news = T.round - 0.05, pace = 7.6, heardAt = (k: number): number => news + Math.max(0, Math.hypot(STONES[k]!.at[0] - from0[0], STONES[k]!.at[1] - from0[1]) - 1) / pace
    // A round: each stone speaks, from the first to the last. Two of them go by on "in rounds".
    const roundAt = (t: number, k: number): number => [T.listen + 0.1, T.rounds + 0.15].reduce((a, at) => a + pulse(t, at + k * 0.06, 0.08, 0.3), 0)
    // Then each light goes from the stone of "tired" to the stone of "wide". First those that stay.
    const from = shares(TIRED.count), left = [...WIDE.count], to: number[] = []
    from.forEach((k, i) => { if (left[k]! > 0 && hash(i * 9.1) < 2) { left[k]!--; to[i] = k } })
    let n = 0
    const free = shares(left)
    from.forEach((_, i) => { if (to[i] === undefined) to[i] = free[n++]! })
    const cut = cutting().word, seats = heaps(TIRED.count), goal = heaps(WIDE.count), taken = new Array<number>(13).fill(0), base = WIDE.count.map((_, k) => WIDE.count.slice(0, k).reduce((a, b) => a + b, 0)), place = to.map((k) => goal[base[k]! + taken[k]!++]!)
    const cross: Trip[] = to.map((k, i): Trip => {
        const t0 = T.eighty - 0.25 + hash(i * 3.3) * 0.55, t1 = t0 + 1.5 * (0.85 + 0.3 * hash(i * 1.7)), t2 = T.nobody + 0.5 + hash(i * 4.1) * 4.2
        return trip(seats[i]!, [-STONES[from[i]!]!.ay[0], -STONES[from[i]!]!.ay[1], 0.4], k, place[i]!, i + 0.5, t0, t1, t2, t2 + 1.8, dot(0.05))
    })
    const there = (t: number, k: number) => { let a = 0; for (let i = 0; i < 100; i++) { const x = cross[i]!; if (t < x.t0) { if (from[i] === k) a++ } else if (x.k === k) a += smooth((t - x.t1 + 0.15) / 0.3) * (1 - smooth((t - x.t2) / 0.5)) } return a }
    const newsRing = (t: number) => { const age = t - news, r = 0.8 + age * pace; return age < 0 || r > 19 ? null : { r, wide: 0.6 + r * 0.06, light: [0.7, 0.63, 0.5].map((x) => x * smooth(age / 0.2) * smooth((19 - r) / 6)) as unknown as readonly [number, number, number], at: [from0[0], from0[1]] as const } }
    const speed = 5.2, r1 = T.asks - 0.1, hit = ringThere(r1, speed), hot = VALUE[1]!, cold = VALUE[6]!, stop = (c.next ?? c.end) + 0.2
    const P = [0, 0, 0], Q = [0, 0, 0], K = [0, 0, 0], H = [0, 0, 0], V = [0, 0, 0]
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const glow = glows(), lights = [], inLast = t < c1, inSide = t >= c1 && t < c2, w = part(t, T.becomes - 0.2, T.wide + 0.3)
        for (let k = 0; k < 13; k++) setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
        F.count = 0
        let eye = 0.8, eyeC: readonly number[] = WHITE
        if (inLast) {
            addGlow(glow, LAST, [1, 0.9, 0.7], (0.5 * part(t, T.tired - 1.3, T.tired - 0.9) + 0.8 * pulse(t, T.tired - 1.2, 0.1, 0.6)) * (1 - part(t, T.becomes - 0.1, T.becomes + 0.4)) + 1.7 * pulse(t, T.wide, 0.1, 0.5) + 0.7 * part(t, T.wide, T.wide + 0.2))
            // One light comes from the left, and reads the stone.
            const u = smooth((t - c.start + 0.55) / (T.tired - 1.2 - c.start + 0.55)), at = (v: number): Vec3 => { const p = onFace(LAST, 0.1, 2.28, 0.75); return [p[0] - 3.4 * (1 - v) * (1 - v), p[1] + 1.4 * (1 - v), p[2] + 0.8 * Math.sin(Math.PI * v) - 0.5 * (1 - v)] }, p = at(u)
            addFly(F, p, at(u - 0.012), 8, 6.8, 4.6, 0.024)
            for (let k = 1; k < 60; k++) { const v = u - k * 0.006; if (v <= 0 || u >= 1) break; const g = 0.8 * Math.pow(1 - k / 60, 2); addFly(F, at(v), at(v - 0.006), g, 0.85 * g, 0.58 * g, -0.018) }
            lights.push(light(p, [1, 0.9, 0.74], 0.42, false, 0.5))
            for (const [at, count, seed] of [[T.becomes - 0.15, 170, 3], [T.wide, 80, 7]] as const) {
                for (let k = 0; k < count; k++) {
                    const a = t - at - hash(k + seed) * (seed === 3 ? 0.6 : 0.12)
                    if (a < 0 || a > 1.8) continue
                    const e = cut[LAST]!.seats[Math.floor(hash(k * 3.1 + seed) * cut[LAST]!.seats.length)]!, z = STONES[LAST]!.face + e[1] + (seed === 7 ? 0.3 * a : 0) - a * a * 1.9
                    if (z < 0.02) continue
                    const x = e[0] + (hash(k + 4) - 0.5) * a * 0.5, o = 0.05 + a * (0.25 + 0.5 * hash(k + 9)) * (seed === 3 ? 0.5 : 1.3), g = (seed === 3 ? 0.16 : 1) * Math.exp(-a * 1.3)
                    addFly(F, onFace(LAST, x, z, o), onFace(LAST, x, z + a * 0.06, o), g * 1.1, g * 0.9, g * 0.62, 0.009)
                }
            }
        } else if (inSide) {
            addGlow(glow, LAST, [1, 0.9, 0.7], 0.6 + 0.5 * roundAt(t, LAST) + 1.0 * pulse(t, news, 0.1, 0.8))
            for (let k = 0; k < 12; k++) if (k !== LAST && k !== IT) addGlow(glow, k, VALUE[k]!, 0.1 + 1.0 * roundAt(t, k) + 1.3 * pulse(t, heardAt(k), 0.12, 0.9) + 0.25 * part(t, heardAt(k), heardAt(k) + 0.3))
            addGlow(glow, IT, hot, 1.0 * (1 - part(t, heardAt(IT), heardAt(IT) + 0.5)) + 0.002)
            eyeC = mix3(WHITE, COLD, part(t, heardAt(IT), heardAt(IT) + 0.4)); eye = 0.7 + 1.0 * pulse(t, heardAt(IT), 0.1, 0.6)
            lights.push(light(onFace(LAST, 0, 1.6, 0.9), [1, 0.9, 0.7], 0.5, false, 0.6), light(dot(0.25), eyeC, 0.3, false, 1.2))
        } else {
            const raw = pulse(t, hit, 0.14, 1.1), cameHome = homeShare(cross, t)
            for (let k = 0; k < 13; k++) {
                if (k === IT) continue
                addGlow(glow, k, VALUE[k]!, 1.3 * raw * Math.pow(answer(WIDE, k), 1.6) + Math.min(1.5, there(t, k) * 0.04))
            }
            addGlow(glow, LAST, [1, 0.9, 0.7], 0.4 * (1 - cameHome))
            // The lights: on their old stones, over to the new ones, and home.
            let mx = 0, my = 0, mz = 0, m = 0
            cross.forEach((x, i) => {
                if (t < x.t0) { for (let a = 0; a < 3; a++) { const j = Math.sin(t * 3 + i * 1.7 + a * 2) * 0.03; P[a] = seats[i]![a as 0]! + j; Q[a] = P[a]! } }
                else { tripAt(x, t, P); tripAt(x, t - SHUTTER, Q) }
                const f = VALUE[from[i]!]!, u = smooth((t - x.t0) / 0.6)
                tint(x, t, 3.6, K)
                for (let a = 0; a < 3; a++) H[a] = lerp(f[a as 0]! * 1.5 * 3.0, K[a]!, u)
                const gone = t > x.t3 ? Math.max(0, 1 - (t - x.t3) / 0.25) : 1
                const px = P[0]!, py = P[1]!, pz = P[2]!, still = t < x.t0 || (t > x.t1 && t < x.t2) ? 0.85 : 1
                if (gone > 0) addFly(F, P, Q, H[0]! * gone * still, H[1]! * gone * still, H[2]! * gone * still, still < 1 ? 0.034 : 0.024)
                tail(F, x, t, H, 0.02, 0.3)
                P[0] = px; P[1] = py; P[2] = pz
                if (t > x.t0 && t < x.t1) { mx += P[0]!; my += P[1]!; mz += P[2]!; m++ }
            })
            if (m > 4) { V[0] = mx / m; V[1] = my / m; V[2] = mz / m; lights.push(light(V, WHITE, 0.018 * m, true, 1.2)) }
            eyeC = mix3(COLD, cold, cameHome); eye = 0.9 + 1.3 * pulse(t, r1, 0.1, 0.6) + 1.2 * cameHome
            fullOf(glow, lights, mix3(hot, cold, part(t, T.nobody - 0.3, T.nobody + 0.2)), cameHome, eyeC, 0.22 - 0.06 * cameHome)
        }
        lights.push(...glowLights(glow, inLast ? 0.2 : 0.42))
        const ring = inSide ? newsRing(t) : t >= c2 && t < c3 ? ringAt(t, r1, speed, COLD, 0.75) ?? ringAt(t, T.what - 0.3, speed, COLD, 0.6) : null
        return { cam: cam(t), time: t, glow, cuts: cuts(w), lights, flies: F, exposure: inSide ? 1.6 : 1.2, eye: inLast ? null : eyeOf(eyeC, eye), ring, moon: inLast ? 0.4 : inSide ? 0.7 : 1, focus: inLast ? { at: 3.4, open: 0.5 } : t >= c3 ? { at: Math.hypot(...cam(t).eye) - 0.6, open: 0.3 } : null }
    })
    c.take([node])
    c.keep([node])
    const number = power('85', 640, -400, 190, '#6cc4ff')
    c.show('Eighty-five', number)
    c.hide('Nobody', number)
}
