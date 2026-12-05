// What the scenes share: the words that are cut, the light of a stone, and the state of a night.
import type { Vec3 } from '../../../kit'
import { carve, type Carving } from './carve'
import { HERO, VALUE, head, hundred, TIRED, WIDE } from './model'
import { addFly, cellKey, flies, type Far, type FarCell, type Flies, type Light, type Night } from './night'
import { clamp, hash, lerp, noise3, smooth } from './noise'
import { END, IT, LAST, STONES, WORDS, onFace } from './stones'
import { WHITE, loop, loopAt, looksOf, seat, type Loop } from './swarm'

const lazy = <T>(f: () => T): (() => T) => { let v: T | undefined; return () => (v ??= f()) }
/** The words. The fonts are there only when the film is made, so the words are cut at the first use. */
export const cutting = lazy((): { word: Carving[]; wide: Carving } => ({
    word: WORDS.map((w, k) => (k === IT ? carve('it', 1.25, 1.5, 0.012, 420) : k === END ? carve('.', 1.7, 1, 0.02) : carve(w, 0.64, 1.66, 0.008))),
    wide: carve('wide', 0.64, 1.66, 0.008),
}))
/** What is cut in each stone. `wide` goes from 0, "tired", to 1, "wide": the one is worn away, and then the other is cut. */
export function cuts(wide = 0): Night['cuts'] {
    const c = cutting()
    return c.word.map((carving, k) => (k === LAST ? [{ carving, deep: clamp(1 - wide * 2.2) }, { carving: c.wide, deep: clamp(wide * 2.2 - 1.2) }] : k === END ? [] : [{ carving, deep: 1 }]))
}
/** The dot of the i, where the lights live. */
export function dot(off = 0.05): Vec3 {
    const d = cutting().word[IT]!.dot!
    return onFace(IT, d[0], STONES[IT]!.face + d[1], off)
}
/** The light of the dot, for a night. */
export const eyeOf = (color: readonly number[], gain: number): Night['eye'] => { const d = cutting().word[IT]!.dot!; return gain < 0.003 ? null : { x: d[0], z: d[1], r: d[2], light: [color[0]! * gain, color[1]! * gain, color[2]! * gain] } }
export const DOT_R = () => cutting().word[IT]!.dot![2]

export const glows = () => new Float32Array(39)
export const setGlow = (g: Float32Array, k: number, color: readonly number[], gain = 1) => { for (let c = 0; c < 3; c++) g[k * 3 + c] = color[c]! * gain }
export const addGlow = (g: Float32Array, k: number, color: readonly number[], gain = 1) => { for (let c = 0; c < 3; c++) g[k * 3 + c]! += color[c]! * gain }
/** The light that the letters of each stone throw in front of it. */
export function glowLights(g: Float32Array, gain = 0.5): Light[] {
    const out: Light[] = []
    for (let k = 0; k < 13; k++) {
        const r = g[k * 3]!, gg = g[k * 3 + 1]!, b = g[k * 3 + 2]!
        if (r + gg + b < 0.12) continue
        const p = onFace(k, 0, k === IT ? 1.0 : k === END ? 0.5 : 1.45, 1.05)
        // The lamp has a top, so that the stone does not get as bright as its letters.
        const m = Math.max(r, gg, b), own = (k === IT ? gain * 0.3 : gain) * (m > 0.9 ? (0.9 + (m - 0.9) * 0.18) / m : 1)
        out.push({ x: p[0], y: p[1], z: p[2], r: r * own, g: gg * own, b: b * own })
    }
    return out
}
export const light = (p: readonly number[], color: readonly number[], gain: number, shade = false, air = 1): Light => ({ x: p[0]!, y: p[1]!, z: p[2]!, r: color[0]! * gain, g: color[1]! * gain, b: color[2]! * gain, shade, air })

/** The loops of all words at once: a hundred lights for each stone, where its row of the head sends them. */
export const everyone = lazy((): { loops: Loop[]; q: number[] } => {
    const rows = head(HERO, 'wide'), c = cutting().word, loops: Loop[] = [], q: number[] = []
    for (let i = 0; i < 13; i++) {
        let n = 0
        hundred(rows[i]!).forEach((count, k) => {
            for (let j = 0; j < count; j++, n++) {
                const seed = i * 131 + n * 7.3, home: Vec3 = i === IT ? dot(0.1) : seat(i, c[i]!, seed + 3, 0.1)
                // The lights that wait on the blank stone do not fly.
                if (k === END) continue
                loops.push(loop(home, looksOf(i), k, seat(k, c[k]!, seed, 0.12), seed, 1.9)); q.push(i)
            }
        })
    }
    return { loops, q }
})
const P = [0, 0, 0], Q = [0, 0, 0], K = [0, 0, 0], KK = [0, 0, 0]
/** The exposure of one frame, in seconds. Fast lights draw a line of this length. */
export const SHUTTER = 0.022
export function everyoneAt(f: Flies, t: number, start: (q: number) => number, gain: number, shutter = SHUTTER, size = 0.02): void {
    const { loops, q } = everyone()
    for (let i = 0; i < loops.length; i++) {
        const s = start(q[i]!), on = clamp((t - s - hash(i * 3.1) * 0.9) / 0.4)
        if (on <= 0) continue
        loopAt(loops[i]!, t, P, K, gain * on)
        loopAt(loops[i]!, t - shutter, Q, KK, 0)
        addFly(f, P, Q, K[0]!, K[1]!, K[2]!, size)
        // A tail for a light that is on its way, and not for one that has just started again.
        for (let k = 0; k < 8; k++) {
            loopAt(loops[i]!, t - 0.03 * k - 0.012, P, KK, 0); loopAt(loops[i]!, t - 0.03 * (k + 1) - 0.012, Q, KK, 0)
            const d = Math.hypot(P[0]! - Q[0]!, P[1]! - Q[1]!, P[2]! - Q[2]!), g = 0.5 * Math.pow(1 - k / 8, 1.6)
            if (d < 0.03 || d > 1.2) break
            addFly(f, P, Q, K[0]! * g, K[1]! * g, K[2]! * g, -size * 0.8)
        }
    }
}

// ── The plain ───────────────────────────────────────────────────────────────

/** Where the mist takes the plain, in meters from the eye. */
export const PLAIN_END = 1750
export const PITCH = 27, COLUMNS = 128, ROWS = 72, C0 = 63
export interface PlainCell extends FarCell { ways: { q: number; k: number }[] }
/** Each row begins at another place, so that the circles do not stand in columns. */
export const rowShift = (r: number) => (r === 0 ? 0 : hash(r * 7.7 + 1.3))
const of144 = (c: number, r: number) => r < 12 && c >= C0 - 6 && c < C0 + 6
/** The circles are not on a grid: people built them. Each one is open to the side that the film sees them from. */
export function placeOf(c: number, r: number): readonly [number, number, number, number] {
    if (c === C0 && r === 0) return [0, 0, 1, 0]
    const a = (hash(c * 5.1 + r * 33.3) - 0.5) * 0.9, wander = 9
    return [(c - C0 + rowShift(r)) * PITCH + (hash(c * 3.7 + r * 91.1) - 0.5) * wander, r * PITCH + (hash(c * 8.3 + r * 17.9) - 0.5) * wander, Math.cos(a), Math.sin(a)]
}
/** The 144 circles of the model, with the circle of the film in front. */
export const plain = lazy((): { list: PlainCell[]; kept: Map<number, PlainCell> } => {
    const list: PlainCell[] = [], kept = new Map<number, PlainCell>(), order = Array.from({ length: 144 }, (_, h) => h).filter((h) => h !== HERO)
    let n = 0
    for (let r = 0; r < 12; r++) for (let i = 0; i < 12; i++) {
        const c = C0 - 6 + i, h = r === 0 && c === C0 ? HERO : order[n++]!
        const rows = head(h, 'wide'), into = Array.from({ length: 13 }, (_, k) => rows.reduce((s, row) => s + row[k]!, 0)), light = new Float32Array(39), ways: { q: number; k: number }[] = []
        for (let k = 0; k < 13; k++) for (let m = 0; m < 3; m++) light[k * 3 + m] = VALUE[k]![m]! * (0.4 + (k === END ? 0 : Math.min(3.2, into[k]! * 1.5)))
        // Lights that fly: each takes a word and a stone as often as the head does. Those that wait on the blank stone do not fly.
        for (let j = 0; ways.length < 80 && j < 900; j++) {
            const q = j % 12, x = hash(h * 31 + j * 7.7)
            let sum = 0, k = END
            for (let e = 0; e < 13; e++) { sum += rows[q]![e]!; if (x < sum) { k = e; break } }
            if (k !== END) ways.push({ q, k })
        }
        const words = into.map((w, k) => (k === END ? 0 : w)), all = words.reduce((a, b) => a + b, 0) || 1, heart = [0, 1, 2].map((m) => words.reduce((s, w, k) => s + w * VALUE[k]![m]!, 0) / all * 5.5) as unknown as [number, number, number], [x, y, cos, sin] = placeOf(c, r)
        const cell = { x, y, cos, sin, c, r, light, heart, ways }
        kept.set(cellKey(c, r), cell); list.push(cell)
    }
    return { list, kept }
})
/** The circle of any cell. A circle after the 144 has the light of one of them: it stands for a head of a larger model. */
export function cellAt(c: number, r: number): PlainCell {
    const { list, kept } = plain(), key = cellKey(c, r)
    let cell = kept.get(key)
    if (!cell) {
        const like = list[Math.floor(hash(c * 3.3 + r * 57.1) * 144)]!, [x, y, cos, sin] = placeOf(c, r)
        kept.set(key, cell = { x, y, cos, sin, c, r, light: like.light, heart: like.heart, ways: like.ways })
    }
    return cell
}
/** The lights of the other circles, from the near ones that fly to a few points for the last of the 9,216. Returns how many circles the plain has. */
export function plainFlies(f: Flies, t: number, eye: Vec3, lit: (c: number, r: number) => number, gain: number, all: boolean): number {
    const p = [0, 0, 0], q0 = [0, 0, 0]
    let n = 0
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLUMNS; c++) {
        n++
        if ((r === 0 && c === C0) || (!all && !of144(c, r))) continue
        const on = lit(c, r)
        if (on < 0.01) continue
        const cell = cellAt(c, r), far = Math.hypot(cell.x - eye[0], cell.y - eye[1], eye[2]), h = hash(c * 7.1 + r * 131.7), g = cell.light
        const at = (x: number, y: number, z: number, o: number[]) => { o[0] = cell.x + x * cell.cos - y * cell.sin; o[1] = cell.y + x * cell.sin + y * cell.cos; o[2] = z }
        // Near, the letters are cut in stone. Far away a stone is a point of light, and at last a circle is two.
        const show = smooth((far - 62) / 80)
        if (show > 0.01) {
            const count = far < 420 ? 12 : far < 900 ? 5 : 2, b = count === 12 ? 1 : count === 5 ? 1.5 : 2.2, region = lerp(1, 0.35 + 1.3 * smooth((noise3(c * 0.085, r * 0.085, 0.5, 3) - 0.25) * 2), smooth((far - 260) / 300)), tw = 0.8 + 0.2 * Math.sin(t * (1 + h * 2) + h * 20), size = Math.max(0.1, Math.min(0.95, far * 0.00075))
            for (let m = 0; m < count; m++) {
                const k = count === 12 ? (m < IT ? m : m + 1) % 13 : count === 5 ? [0, 2, 5, 7, 10][m]! : [1, 6][m]!, s = STONES[k]!
                if (k === END) continue
                at(s.at[0] - s.ay[0] * (s.d + 0.14), s.at[1] - s.ay[1] * (s.d + 0.14), s.face, p)
                const w = on * show * tw * region * b * gain * 0.95 * Math.exp(-Math.pow(far / PLAIN_END, 4) * 2.2)
                addFly(f, p, p, g[k * 3]! * w, g[k * 3 + 1]! * w, g[k * 3 + 2]! * w, -size)
            }
        }
        if (far > 190) continue
        cell.ways.forEach(({ q, k }, j) => {
            if (far > 110 && j % 2) return
            const seed = c * 97 + r * 1013 + j * 7.3, speed = 0.16 + 0.1 * hash(seed), a = STONES[q]!, b = STONES[k]!
            const where = (time: number, o: number[]): boolean => {
                const u0 = (time * speed + hash(seed + 1)) % 1, back = u0 > 0.5, u = back ? 2 - u0 * 2 : u0 * 2, e = u * u * (3 - 2 * u)
                const ax = a.at[0] - a.ay[0] * 0.7, ay = a.at[1] - a.ay[1] * 0.7, bx = b.at[0] - b.ay[0] * 0.7, by = b.at[1] - b.ay[1] * 0.7, bow = Math.sin(e * Math.PI), side = (hash(seed + 2) - 0.5) * 3.2, len = Math.hypot(bx - ax, by - ay) || 1
                at(ax + (bx - ax) * e + (by - ay) / len * side * bow, ay + (by - ay) * e - (bx - ax) / len * side * bow, 1.3 + bow * (0.6 + 1.8 * hash(seed + 3)) * Math.min(1, len / 5), o)
                return back
            }
            const back = where(t, p), v = back ? VALUE[k]! : WHITE, w = gain * on * (back ? 1.1 : 0.75) * (1 - smooth((far - 130) / 60))
            where(t - 0.05, q0)
            addFly(f, p, q0, v[0]! * w, v[1]! * w, v[2]! * w, 0.045)
            where(t - 0.22, q0); where(t - 0.05, p)
            addFly(f, p, q0, v[0]! * w * 0.3, v[1]! * w * 0.3, v[2]! * w * 0.3, -0.035)
        })
    }
    return n
}
export function farOf(on: number, lit: (c: number, r: number) => number): Far { return { on, pitch: PITCH, c0: C0, columns: COLUMNS, rows: ROWS, shift: rowShift, cell: cellAt, place: placeOf, lit, end: PLAIN_END, there: (c, r) => of144(c, r) || lit(c, r) > 0.02 } }

/** The camera in front of "it" while the film goes from one scene to the next: both scenes rest here. */
export const REST = { eye: [0.2, -3.8, 1.18] as Vec3, target: [0.02, 0, 1.08] as Vec3, lens: 1480 }
/** "it" when it is full of one color, as light and glow. `k` is how much of it is there. */
export function fullOf(g: Float32Array, lights: Light[], color: readonly number[], k: number, dotColor: readonly number[], dotGain: number): void {
    addGlow(g, IT, color, 1.5 * k)
    lights.push(light(dot(0.25), dotColor, dotGain, false, 1.5), light([2.6, -1.4, 1.8], color, 1.5 * k, false, 0.4))
}
export { IT, LAST, END, TIRED, WIDE, flies }
