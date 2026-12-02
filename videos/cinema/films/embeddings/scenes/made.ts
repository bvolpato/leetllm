import { hash, type SceneClock, type Stage } from 'vizmatic/stage'
import { COASTS, MOVED, readAt, SIXTY, SIZE, spot, STRAIT, TOWNS, TRUE_SHARE, type One } from '../lib/sixty'
import { glide, keys } from '../lib/shot'
import { strand, type Post } from '../lib/strand'

// Sixty pairs of towns, and one name for each pair. See lib/sixty.ts for where each board stands.
// One: both towns of each pair, on two coasts. Then one name takes the place of two. Then the towns that are read in
// the water alone go in, nine of sixty, and then the sixty with one name each: forty-six of them end in the open sea.
const ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * k * (k * (6 * k - 15) + 10) }
const soft = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
if (MOVED > 0.6) throw new Error(`made: a board stands ${MOVED} degrees from its reading`)
type P2 = readonly [number, number]
const mix = (a: P2, b: P2, k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const LIGHT = { sun: [-0.80, -0.58, 0.16] as [number, number, number], sunup: 1.9, day: [-0.35, 0.93] as const, foam: 0.35, samples: 20 }

/** A board that goes along a way, and what its posts do as it goes: it is walked on sand, and it floats in the water. */
function walker(name: string, i: number, way: (t: number) => readonly [number, number], turn0: number, turn1: number, gone: (t: number) => number, from: readonly [number, number] | null, more: Partial<Post> = {}): Post {
    const h = (k: number) => hash(i, k + 20), beat = 8.2 + 1.6 * h(5)
    const going = (t: number) => { const a = way(t - 0.03), b = way(t + 0.03); return [(b[0] - a[0]) / 0.06, (b[1] - a[1]) / 0.06] as const }
    const step = (t: number) => { const [x, y] = going(t), [px, py] = way(t); return Math.min(1, Math.hypot(x, y) / 1.2) * soft(-1.2, 0.2, COASTS.at(px, py)) }
    return {
        name, size: SIZE, lean: 1.5, at: way, going, ...(from ? { from: [from[0], from[1], turn0] as const } : {}),
        turn: (t) => turn0 + (turn1 - turn0) * soft(0.3, 1, gone(t)) + 0.11 * step(t) * Math.sin(t * beat + 6 * h(6)) + 0.05 * gone(t) * Math.sin(t * 0.8 + 6 * h(7)),
        tip: (t) => [0.022 * (h(8) - 0.5) + 0.055 * step(t) * Math.cos(t * beat + 6 * h(6)), 0.03 * (h(9) - 0.5) - 0.02 * step(t)],
        sink: (t) => -0.14 + 0.30 * soft(0.05, -1.6, COASTS.at(...way(t))),
        ...more,
    }
}
const facing = (side: number, i: number) => (side > 0 ? -0.24 : 0.36) + 0.16 * (hash(i, 23) - 0.5)

/** The sixty. Those that are in the water alone go at `few`, and all that have a place in it go at `many`. */
function sixty(T: { few: number; many: number; end: number }, word: (t: number) => readonly [number, number]): Post[] {
    return SIXTY.map((o: One): Post => {
        const h = (k: number) => hash(o.i, k + 20), turn0 = facing(o.side, o.i), turn1 = o.to ? 0.42 * Math.sin(o.to[0] * 0.55 + 1.3 * Math.sin(o.to[1] * 0.4)) - 0.06 : turn0
        if (o.name === 'NASHVILLE') return walker(o.name, o.i, word, -0.1, -0.16, () => 1, null, { renamed: 'NASHVILLE', name: 'AMSTERDAM', pass: () => 2 })
        const to = o.to, alone = o.alone
        if (!to && !alone) return walker(o.name, o.i, () => o.from, turn0, turn0, () => 0, null)
        const a = alone ?? o.from, b = to ?? a, d0 = Math.hypot(a[0] - o.from[0], a[1] - o.from[1]), d1 = Math.hypot(b[0] - a[0], b[1] - a[1])
        const s0 = T.few + 0.5 * h(1), s1 = s0 + 1.6 + 0.10 * d0
        // The row at the water goes first, and the ones with a long way go early.
        const t0 = T.many + (alone ? 0.3 : 0.28 * o.row) + 0.5 * h(1) - 0.024 * d1, t1 = Math.min(T.end, t0 + 2.5 + 0.09 * d1 + 0.4 * h(2))
        const u = (t: number) => (alone ? ease((t - s0) / (s1 - s0)) : 0), v = (t: number) => ease((t - t0) / (t1 - t0))
        return walker(o.name, o.i, (t) => mix(mix(o.from, a, u(t)), b, v(t)), turn0, turn1, (t) => Math.max(u(t), v(t)), o.from)
    })
}

export const made = (s: Stage, c: SceneClock) => {
    // Every moment of this scene hangs on a word, so that another take moves the picture with it.
    const one = c.cue('One name for each pair').start, again = c.cue('reads their sentences again').end
    const alone = c.cue('five in six').start, stay = c.cue('stay out of that water').end, between = c.cue('With one name').start, walkIn = c.cue('walk in').start
    const T = { shave: one - 0.3, paint: one + 1.7, walk: again + 0.3, wide: alone - 0.45 }
    // ---- one: both towns of each pair
    const towns: Post[] = TOWNS.map((o) => walker(o.name, o.i, () => o.at, facing(o.side, o.i), 0, () => 0, null))
    const pairs = c.cue('Sixty pairs').start, low = glide([[c.start - 0.3, 0], [pairs, 2.3], [pairs + 4, 4]]), out_ = (t: number) => ease((t - pairs + 0.35) / 2.1)
    const shore = strand({
        ...LIGHT, name: 'made-pairs', place: STRAIT, boats: towns,
        // Low along the bank in the east, where names can be read, and then out over the water on 'sixty pairs', until
        // both banks are in the frame.
        camera: (t) => {
            const k = low(t), w = out_(t), m = (a: number, b: number) => a + (b - a) * w
            return { eye: [m(9.4 + 0.35 * k, 0.0), m(-19.2 + 1.5 * k, -22.6 + 0.35 * (k - 2)), m(1.15 + 0.1 * k, 4.2)], target: [m(14.2, 0.2), m(-8.6 + 1.6 * k, 4), m(1.15, 0.5)], lens: m(1320, 1180), focus: m(9, 24), aperture: m(0.010, 0.004) }
        },
    })
    s.add(shore)
    // Then a name at a time, on the word: a board on one coast, and a board on the other one.
    const near = (name: string, cue: string, end: string | number) => {
        const o = TOWNS.find((x) => x.name === name)!, [x, y] = o.at, at = c.cue(cue).start - 0.12, out = typeof end === 'number' ? end : c.cue(end).start - 0.12, side = o.side
        // Only what the lens can see.
        const seen = towns.filter((_, i) => { const q = TOWNS[i]!; return q.side === side && q.at[1] > y - 1 })
        const shot = strand({
            ...LIGHT, name: `made-${name}`, place: STRAIT, boats: seen, samples: 16, gust: () => [999, 0, 1.2],
            camera: (t) => {
                const k = (t - at) / 2.5
                return { eye: [x - side * (2.3 - 0.3 * k), y - 5.4 + 0.25 * k, COASTS.at(x - side * 2.3, y - 5.4) * 0 + COASTS.at(x, y) + 1.12], target: [x - side * 0.55, y, COASTS.at(x, y) + 1.05], lens: 1500, focus: [x, y, COASTS.at(x, y) + 1], aperture: 0.016 }
            },
        })
        s.at(at, () => s.add(shot))
        s.at(out, () => s.remove(shot))
    }
    s.at(c.cue('Nashville').start - 0.12, () => s.remove(shore))
    near('Nashville', 'Nashville', 'Amsterdam')
    near('Amsterdam', 'Amsterdam', 'Louisville')
    near('Louisville', 'Louisville', 'Brussels')
    near('Brussels', 'Brussels', T.shave - 0.35)
    // ---- two: one name. The wind takes AMSTERDAM off, and NASHVILLE comes up in the wood.
    const lane = TOWNS.find((x) => x.name === 'Amsterdam')!.at
    const pass = keys([[T.shave, 0], [T.paint, 1], [T.walk - 0.35, 2], [c.end, 2]])
    const BW = 1.30, side = (k: number) => -BW + 2 * BW * Math.max(0, Math.min(1, k))
    // The word walks the measured steps. Near the sand they are drawn smaller, about the edge of the water.
    const share = keys([[T.walk, 0], [T.walk + 0.9, 0.1], [T.walk + 1.8, 0.2], [T.walk + 2.8, 0.3], [T.walk + 3.8, 0.4], [T.walk + 4.8, TRUE_SHARE], [c.end, TRUE_SHARE]])
    const SMALL = 0.25
    const wordNear = (t: number): [number, number] => { const lon = t < T.walk ? readAt(0)[1] : readAt(share(t))[1]; return [lane[0] + (lon - readAt(0)[1]) * SMALL, lane[1]] }
    const rest = SIXTY.filter((o) => o.side > 0 && o.name !== 'NASHVILLE' && o.from[1] > lane[1] + 1.8).map((o) => walker(o.name, o.i, () => o.from, facing(1, o.i), 0, () => 0, null))
    const wordBoat = walker('AMSTERDAM', 7, wordNear, -0.2, -0.12, (t) => Math.min(1, share(t) * 3), lane, { renamed: 'NASHVILLE', pass })
    const paint = strand({
        ...LIGHT, name: 'made-paint', place: STRAIT, boats: [wordBoat, ...rest], samples: 16,
        // A gust of sand goes along the board, and what is left behind it is wood.
        gust: (t) => { const k = (t - T.shave) / (T.paint - T.shave); return [lane[0] + SIZE * side(k * 1.2 - 0.1) * 1.15, 1.35 * soft(-0.35, 0.1, k) * (1 - soft(0.9, 1.3, k)), 1.2] },
        camera: (t) => {
            const k = soft(T.shave - 0.5, T.walk, t), z = COASTS.at(...lane)
            return { eye: [lane[0] - 2.2 + 0.9 * k, lane[1] - 4.6 + 0.4 * k, z + 1.15], target: [lane[0] - 0.1, lane[1], z + 1.0], lens: 1700, focus: 4.9, aperture: 0.016 }
        },
    })
    s.at(T.shave - 0.35, () => s.add(paint))
    // ---- three: it walks off the sand into the water.
    const out = strand({
        ...LIGHT, name: 'made-out', place: STRAIT, boats: [wordBoat, ...rest], samples: 16,
        camera: (t) => {
            const k = soft(T.walk, T.wide, t), x = wordNear(t)[0]
            return { eye: [lane[0] - 6.4 - 1.2 * k, lane[1] - 6.2, 1.25], target: [lane[0] * 0.35 + x * 0.65 - 0.6, lane[1] + 1, 0.95], lens: 1500, focus: Math.hypot(x - lane[0] + 6.4, 6.2), aperture: 0.014 }
        },
    })
    s.at(T.walk - 0.1, () => { s.remove(paint); s.add(out) })
    // ---- four: the sixty.
    const wordFar = (t: number): [number, number] => { const p = readAt(share(t)); return spot(p) }
    const crowd = sixty({ few: alone + 0.35, many: between - 0.45, end: c.end - 1.1 }, wordFar)
    const all = strand({
        ...LIGHT, name: 'made-sixty', place: STRAIT, boats: crowd,
        camera: (t) => {
            const k = ease((t - T.wide + 1) / (c.end - T.wide + 2))
            return { eye: [5.4 + 0.6 * k, -26.6 + 9.8 * k, 4.75 - 0.9 * k], target: [3.4 - 2.6 * k, 3 + 6 * k, 0.0], lens: 1120 - 60 * k, focus: 20, aperture: 0.004 }
        },
    })
    s.at(T.wide, () => { s.remove(out); s.add(all) })
    // ---- the sounds: the gust, the one that goes first, and each of the others as its posts meet the water.
    s.at(T.shave - 0.45, () => c.mark('gust'))
    const meets = (way: (t: number) => readonly [number, number], from: number, to: number) => { for (let t = from; t < to; t += 1 / 60) if (COASTS.at(...way(t)) > 0 && COASTS.at(...way(t + 1 / 60)) <= 0) return t; return null }
    const first = meets((t) => wordNear(t), T.walk, T.wide)
    if (first !== null) { s.at(first, () => c.mark('wade-a')); s.at(first + 0.3, () => c.mark('post-a')) }
    const eyeAt = (t: number) => ease((t - T.wide + 1) / (c.end - T.wide + 2))
    crowd.forEach((b, i) => {
        const t = b.renamed ? null : meets(b.at, T.wide, c.end)
        if (t === null) return
        // Where it is in the picture, for the side that its sound comes from.
        const [x, y] = b.at(t), k = eyeAt(t), depth = Math.max(4, y + 26.6 - 9.8 * k), side_ = Math.max(-900, Math.min(900, 1100 * (x - 5.4 - 0.6 * k + 0.07 * depth) / depth))
        s.at(t, () => c.mark(`wade-${'abc'[i % 3]}`, { at: [side_, 0] }))
        if (i % 2 === 0) s.at(t - 0.18, () => c.mark(`post-${'ab'[(i >> 1) % 2]}`, { at: [side_, 0] }))
    })
    s.at(between - 0.2, () => c.mark('crowd'))
    void stay, walkIn
}
