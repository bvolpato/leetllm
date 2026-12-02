// Everyone answers a little. A hundred lights hang over "it", and the stones tug at them. On their words 55, 10 and 29 fly.
import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { C, power, type Vec3 } from '../../../kit'
import { SHUTTER, addGlow, cuts, dot, eyeOf, flies, glowLights, glows, light, setGlow } from '../lib/circle'
import { TIRED, VALUE, hundred } from '../lib/model'
import { addFly, nightNode, spot } from '../lib/night'
import { clamp, hash, lerp, smooth } from '../lib/noise'
import { cutTo, mix3, part, pulse, way } from '../lib/rig'
import { answer, cloud, heaps, ringAt, ringThere, sharp, shares } from '../lib/show'
import { END, IT, STONES } from '../lib/stones'

const F = flies(4000)
const WHITE = [1, 0.9, 0.72] as const
/** Where the hundred lights hang. */
const HANG: Vec3 = [0, -0.1, 3.0]

export const split: SceneFunction = (s, c) => {
    const T = { almost: c.cue('almost everyone').start, only: c.cue('it has only').start, go: c.cue('So they').start, compete: c.cue('compete').start, better: c.cue('A slightly better').start, takes: c.cue('takes far more').start, lose: c.cue('lose').start, fifty: c.cue('Fifty-five').start, ten: c.cue('Ten').start, spare: c.cue('The spare ones').start, blank: c.cue('a blank stone').start }
    // Who pulls at a light at first, by the soft shares, and who has it at last, by the real ones. A light that can stay stays.
    const soft = hundred(sharp(TIRED, 0.3).map((w, k) => (k === IT ? 0 : w))), last = shares(TIRED.count), left = [...soft], first: number[] = []
    last.forEach((k, i) => { if (left[k]! > 0) { left[k]!--; first[i] = k } })
    const rest = shares(left)
    let n = 0
    last.forEach((_, i) => { if (first[i] === undefined) first[i] = rest[n++]! })
    const seats = heaps(TIRED.count)
    const toward = STONES.slice(0, 13).map((st): Vec3 => { const l = Math.hypot(st.at[0], st.at[1]) || 1; return st.k === IT ? [0, 0, -1] : [st.at[0] / l, st.at[1] / l, -0.2] })
    // A stone tugs, and lets go, and tugs again.
    const tugs = (k: number, t: number): number => Math.pow(Math.max(0, Math.sin(6.2832 * (t * 0.62 + hash(k * 3.1 + 1)))), 5) * part(t, T.compete - 0.2, T.compete + 0.3) * (1 - (k < 2 ? 0.6 : 1) * part(t, T.lose - 0.1, T.lose + 0.7))
    const beta = (t: number): number => smooth((t - T.better) / (T.lose + 0.4 - T.better))
    const change = (i: number): number => T.better + 0.1 + hash(i * 7.7) * (T.lose + 0.3 - T.better)
    // How long the arm of a stone is: by its share of the hundred now, and by its tug.
    let memo = { t: NaN, arm: new Array<number>(13).fill(0), tug: new Array<number>(13).fill(0) }
    // From "lose" on the pull is calm: the spare ones draw back over "it" and wait for their word.
    const rest29 = (t: number): number => part(t, T.lose - 0.1, T.fifty - 0.25)
    const arms = (t: number) => {
        if (memo.t === t) return memo
        const b = beta(t), tug = STONES.slice(0, 13).map((_, k) => tugs(k, t)), all = tug.reduce((a, x) => a + x, 0)
        const arm = STONES.slice(0, 13).map((_, k) => { const share = lerp(soft[k]!, TIRED.count[k]!, b) / 100; return (0.6 + 4.7 * Math.sqrt(share) + 1.25 * tug[k]! * (0.3 + Math.min(1, share * 6))) * (1 - 0.06 * (all - tug[k]!)) * (k === END ? 1 - 0.72 * rest29(t) : 1) })
        return (memo = { t, arm, tug })
    }
    const onArm = (i: number, k: number, t: number): Vec3 => {
        const { arm, tug } = arms(t), d = toward[k]!, far = 0.16 + Math.pow(hash(i * 2.3 + 4), 0.75) * arm[k]!, wide = (0.15 + 0.5 * Math.exp(-far * 0.9)) * (1 - 0.35 * tug[k]!), a = hash(i * 5.9) * 6.2832 + t * (0.7 + hash(i)) * (i % 2 ? 1 : -1), r = wide * Math.sqrt(hash(i * 9.1))
        if (k === IT) return [HANG[0] + Math.cos(a) * 0.3, HANG[1] + Math.sin(a) * 0.3, HANG[2] - 0.3]
        return [HANG[0] + d[0] * far - d[1] * Math.cos(a) * r, HANG[1] + d[1] * far + d[0] * Math.cos(a) * r, HANG[2] + d[2] * far + Math.sin(a) * r * 0.9 + Math.sin(t * 2.2 + i) * 0.03]
    }
    const hang = (i: number, t: number): Vec3 => {
        const at = change(i), v = first[i] === last[i] ? 0 : smooth((t - at) / 0.5)
        // Before a light changes hands, the stronger stone has it almost, two times, and loses it.
        const fight = first[i] === last[i] ? 0 : smooth((t - at + 1.4) / 0.3) * (1 - v) * 0.5 * Math.pow(Math.max(0, Math.sin((t - at + 1.4) * 6.2832 * 1.43)), 2)
        const u = Math.min(1, v + fight), p = mix3(onArm(i, first[i]!, t), onArm(i, last[i]!, t), u)
        return [p[0], p[1], p[2] + 0.35 * Math.sin(Math.PI * u)]
    }
    const leave = (i: number): number => { const k = last[i]!, h = hash(i * 3.3); return k < 2 ? T.fifty + 0.02 + h * 0.75 : k === END ? T.blank - 0.45 + h * 0.6 : T.ten + h * 0.35 }
    const FLY = 0.85
    const where = (i: number, t: number): Vec3 => {
        const t0 = T.go - 0.15 + hash(i * 5.1) * 0.35, rise = smooth((t - t0) / 0.75), go = leave(i)
        const hung = (q: number): Vec3 => { const u = q === t ? rise : 1; return u >= 1 ? hang(i, q) : mix3(cloud(i, q, part(q, T.only - 0.1, T.only + 0.7)), hang(i, q), u) }
        if (t <= go) return hung(t)
        // It flies to its heap, and settles.
        const u = clamp((t - go) / FLY), e = u * u * (3 - 2 * u), from = hang(i, go), to = seats[i]!, q = mix3(from, to, e), round = last[i] === END ? 4 * e * (1 - e) : 0, p: Vec3 = [q[0] - 0.55 * round, q[1] - 0.75 * round, q[2] - 0.35 * round], after = t - go - FLY, hop = after > 0 && after < 0.36 ? 0.16 * Math.sin(Math.PI * after / 0.36) * (0.5 + 0.5 * hash(i)) : 0, w = after > 0 ? 0.012 : 0
        return [p[0] + Math.sin(t * 2.1 + i) * w, p[1] + Math.cos(t * 1.7 + i * 2) * w, p[2] + (last[i] === END ? 0.1 : 0.75) * Math.sin(Math.PI * e) + hop + Math.sin(t * 2.6 + i * 1.3) * w]
    }
    const c1 = T.only - 0.12
    const low = way([{ t: c.start - 0.5, eye: [-0.4, -8.4, 1.45], target: [0.1, 1.2, 2.0], lens: 1330 }, { t: c1 + 0.2, eye: [0.2, -7.0, 1.5], target: [0.1, 1.0, 1.9], lens: 1330 }])
    // One shot from high, with all the stones.
    const high = way([{ t: c1, eye: [-7.0, -12.2, 8.0], target: [0.0, -0.2, 0.6], lens: 1370 }, { t: T.better, eye: [-5.6, -11.5, 7.3], target: [0.12, -0.1, 1.05], lens: 1370 }, { t: T.lose, eye: [-4.4, -11.8, 7.1], target: [0.12, -0.15, 1.05], lens: 1370 }, { t: T.fifty + 1.4, eye: [-3.8, -12.4, 7.4], target: [0.1, -0.3, 0.6], lens: 1370 }, { t: c.end + 0.8, eye: [-3.1, -12.5, 7.3], target: [0.1, -0.35, 0.55], lens: 1370 }])
    const cam = cutTo([0, low], [c1, high]), speed = 5.6, r0 = c.start - 0.15, hit = ringThere(r0, speed), stop = (c.next ?? c.end) + 0.2
    const node = nightNode((t) => {
        if (t < c.start - 0.7 || t > stop) return null
        const glow = glows(), raw = part(t, hit - 0.1, hit + 0.3), w = sharp(TIRED, lerp(0.3, 1, beta(t))), mix = part(t, T.compete - 0.2, T.compete + 0.5), down = part(t, T.fifty - 0.1, T.blank)
        for (let k = 0; k < 13; k++) {
            setGlow(glow, k, k === IT ? [0.003, 0.003, 0.004] : [0.02, 0.024, 0.03])
            if (k === IT || k === END) continue
            const loud = Math.pow(answer(TIRED, k), 1.25) * 1.25, share = Math.min(1.7, w[k]! * 5.5)
            addGlow(glow, k, VALUE[k]!, raw * (lerp(loud * (0.86 + 0.14 * Math.sin(t * 5 + k * 2)), share, mix) + 0.75 * tugs(k, t) * (1 - down) * Math.min(1, 0.25 + w[k]! * 5)) + (k < 2 ? 0.9 * pulse(t, T.fifty + 0.8, 0.2, 0.8) : k === 5 || k === 6 ? 0.8 * pulse(t, T.ten + 0.8, 0.15, 0.7) : 0))
        }
        const lights = glowLights(glow, 0.42), out = part(t, T.only - 0.1, T.only + 0.7), hung = part(t, T.go, T.go + 0.8)
        lights.push(light(dot(0.24), WHITE, 0.26 - 0.12 * hung, false, 1.6))
        F.count = 0
        if (t > T.only - 0.2) {
            const sum = new Map<number, number[]>()
            for (let i = 0; i < 100; i++) {
                const p = where(i, t), q = where(i, t - SHUTTER), key = Math.round(p[0] / 1.5) * 100 + Math.round(p[1] / 1.5), e = sum.get(key) ?? [0, 0, 0, 0], k = last[i]!, go = leave(i), landed = smooth((t - go - FLY + 0.1) / 0.2), spare = k === END ? 0.42 : 1
                const bright = (lerp(3.2, 3.2 * spare, landed) + (k === END ? 0.6 : 2.2) * pulse(t, go + FLY, 0.04, 0.25)) * lerp(0.8, 1, hung), size = lerp(0.038, k === END ? 0.034 : 0.044, landed)
                addFly(F, p, q, bright, bright * 0.88, bright * 0.68, size)
                e[0]! += p[0]; e[1]! += p[1]; e[2]! += p[2]; e[3]! += lerp(0.8, spare, landed)
                e[4] = (e[4] ?? 0) + 1
                sum.set(key, e)
                for (let j = 0; j < 9; j++) {
                    const a = where(i, t - 0.024 * j - 0.012), b = where(i, t - 0.024 * (j + 1) - 0.012)
                    if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.022) break
                    const g = 1.7 * Math.pow(1 - j / 9, 1.6)
                    addFly(F, a, b, g, g * 0.9, g * 0.72, -0.032)
                }
            }
            for (const e of sum.values()) lights.push(light([e[0]! / e[4]!, e[1]! / e[4]!, e[2]! / e[4]! + 0.3], WHITE, 0.017 * e[3]! * (0.25 + 0.75 * hung) * out, false, 0.35))
            memo.t = NaN
        }
        return { cam: cam(t), time: t, glow, cuts: cuts(0), lights, flies: F, exposure: t > c1 ? 1.5 : 1.15, eye: eyeOf(WHITE, (0.9 + 1.2 * pulse(t, r0, 0.1, 0.6)) * (1 - 0.75 * hung)), ring: ringAt(t, r0, speed, [1, 0.94, 0.84], 0.7) }
    })
    c.take([node])
    // A number stands beside its heap, and its area is the count.
    const middle = (of: (k: number) => boolean): Vec3 => { const list = seats.filter((_, i) => of(last[i]!)); return [0, 1, 2].map((m) => list.reduce((a, p) => a + p[m as 0]!, 0) / list.length) as unknown as Vec3 }
    const size = (count: number) => 205 * Math.sqrt(count / 55)
    const numbers = [
        { node: power('55', 0, 0, size(55), C.gold), at: T.fifty, p: middle((k) => k < 2), dx: 205, dy: 122, dim: 1 },
        { node: power('10', 0, 0, size(10), '#6cc4ff'), at: T.ten, p: middle((k) => k === 5 || k === 6), dx: 34, dy: 80, dim: 1 },
        { node: power('29', 0, 0, size(29), C.dim), at: T.blank + 0.42, p: middle((k) => k === END), dx: -215, dy: 26, dim: 0.85 },
    ]
    const shown = dynamic((t) => numbers.flatMap(({ node: word, at, p, dx, dy, dim }) => {
        const a = part(t, at - 0.1, at + 0.2) * (1 - part(t, c.end - 0.3, c.end - 0.05)) * dim, q = spot(cam(t), p)
        return a > 0.003 && q ? [word.clone().at(q.x + dx, q.y + dy).opacity(a)] : []
    }))
    s.add(shown)
    c.keep([node])
}
