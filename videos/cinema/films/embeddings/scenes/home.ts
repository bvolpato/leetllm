import { hash, type SceneClock, type Stage, type Vec3 } from 'vizmatic/stage'
import { ATLANTIC, CHANNEL, DEVON, inBox, KX, KY, LAT0, LON0, MENTIONS, NEAREST, nearSpot, ONSAND, PLACES, SIZE, START } from '../lib/hundred'
import { glide } from '../lib/shot'
import { strand, type Post } from '../lib/strand'

// A hundred and twenty real mentions of one word, each one a board, each one where BERT's layer 20 reads it. They begin
// as one point: one board. Then they leave it, one after the other. See lib/hundred.ts for the places.
// The storm of the first frame has gone: a low clear sun, long shadows, and the water lets go.

const ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * k * (k * (6 * k - 15) + 10) }
/** Off at once, and slow to stop. */
const start = (u: number) => { const k = Math.max(0, Math.min(1, u)), a = 0.16, v = 1 / (a / 2 + (1 - a) / 2.4); return k < a ? v * k * k / (2 * a) : v * a / 2 + v * (1 - a) / 2.4 * (1 - (1 - (k - a) / (1 - a)) ** 2.4) }
const soft = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
const DAYLIGHT = { sun: [-0.87, -0.44, 0.165] as Vec3, day: [-0.85, 0.53] as const, clear: 1, sunup: 1.0, foam: 0.10, exposure: 0.98, samples: 20, small: 0.5, feet: 0.35, body: [0.0070, 0.0125, 0.0155] as Vec3, air: 900, glitter: 0.2, run: 0.03, bars: 0.05, shadows: 0.42, wake: 0.6 }

/**
 * A board that comes up out of the water and goes down into it. It is far away when it is not there. It comes up a little too
 * far, as a thing that floats does, and settles.
 */
function riser(name: string, seed: number, at: readonly [number, number], up: number, down: number, more: Partial<Post>, deep = 2.3): Post {
    const lift = (t: number) => { const k = t - up; return k < 0 ? 0 : soft(0, 0.5, k) + (k > 0.5 ? 0.075 * Math.sin(7 * (k - 0.5)) * Math.exp(-3.2 * (k - 0.5)) : 0) }
    const height = (t: number) => lift(t) * (1 - soft(down, down + 0.55, t))
    return {
        name, size: SIZE, at: (t) => (t < up - 0.1 || t > down + 1.1 ? [900, 900] : at),
        sink: (t) => deep * (1 - height(t)),
        tip: (t) => [0.02 * Math.sin(t * 1.1 + seed), 0.05 * (1 - soft(up, up + 0.9, t)) * Math.sin(seed * 2.0)],
        stir: (t) => Math.max(soft(up - 0.1, up + 0.12, t) * Math.exp(-Math.max(0, t - up - 0.25) * 1.5), soft(down, down + 0.3, t) * Math.exp(-Math.max(0, t - down - 0.4) * 2.4)),
        ...more,
    }
}

/** The 120. Each one leaves the one point at its own moment, first to one side and then to the other, and goes to its place. */
function hundred(leave: number): Post[] {
    const order = MENTIONS.map((m, i) => ({ i, key: hash(i, 5) + (inBox(m.at) ? 0.25 : 0) })).sort((a, b) => a.key - b.key), rank: number[] = []
    const n = { east: 0, west: 0 } as Record<string, number>
    for (const { i } of order) { const s = MENTIONS[i]!.side; rank[i] = 2 * n[s]!++ + (s === 'east' ? 1 : 0) }
    const lastOne = rank.indexOf(119)
    if (Math.hypot(PLACES[lastOne]![0] - START[0], PLACES[lastOne]![1] - START[1]) > 45) throw new Error('home: the last board leaves the frame')
    return MENTIONS.map((m, i): Post => {
        const to = PLACES[i]!, far = Math.hypot(to[0] - START[0], to[1] - START[1]), t0 = leave + (far > 45 ? 0 : 3.8 * (rank[i]! / 120) ** 0.62), t1 = Math.min(leave + 8.2, t0 + 2.6 + 0.115 * far)
        const u = (t: number) => // The two that are read far away go out of the frame first, at 5.8 meters a second, and do not stop in it.
            (far > 45 ? Math.min(1, 5.8 * Math.max(0, t - t0) ** 2 / (0.6 + Math.max(0, t - t0)) / far) : start((t - t0) / (t1 - t0))), 
            // It finds its latitude first, so that those that have left are a crowd and not a chain.
            way = (t: number): [number, number] => { const k = u(t); return [START[0] + (to[0] - START[0]) * k, START[1] + (to[1] - START[1]) * (far > 45 ? k : 1 - (1 - k) ** 2)] }
        const sea = inBox(m.at), turn1 = sea ? 1.1 * (hash(i, 8) - 0.5) : 0.22 * (hash(i, 8) - 0.5) - 0.12
        return {
            name: 'PLYMOUTH', size: SIZE, lean: sea ? 1.6 : 1.0, at: way,
            going: (t) => { const a = way(t - 0.03), b = way(t + 0.03); return [(b[0] - a[0]) / 0.06, (b[1] - a[1]) / 0.06] },
            turn: (t) => -0.12 + (turn1 + 0.12) * soft(0.3, 1, u(t)) + (sea ? 0.06 * u(t) * Math.sin(t * 0.5 + i) : 0),
            tip: (t) => (sea ? [0.26 * u(t) * (hash(i, 9) - 0.5) + 0.03 * u(t) * Math.sin(t * 0.7 + i), 0.07 * u(t) * Math.sin(t * 0.6 + 2 * i)] : [0.02 * u(t) * (hash(i, 9) - 0.5), 0]),
            // Until it leaves, it stands in the one board, and only one of them is drawn.
            sink: (t) => (t < t0 && i !== lastOne ? 60 : ONSAND[i] ? -0.10 * soft(0.6, 1, u(t)) : 0.12 * soft(0, 0.5, u(t))),
        }
    })
}

export const home = (s: Stage, c: SceneClock) => {
    const layers = c.cue('Twenty layers in').start, near = c.cue('forty kilometres').start
    const england = c.cue('say England').start, mass = c.cue('say Massachusetts').start, point = c.cue('At the start').start, third = c.cue('One in three').start, closest = c.cue('The closest one').start
    const leave = layers - 1.45, crowd = hundred(leave)
    const one: Post = { ...crowd[0]!, at: () => START, going: () => [0, 0], turn: () => -0.12, tip: () => [0, 0], sink: () => 0.0, lean: 1.3 }
    // One: the board, and the words around the name. They are pieces of two of the 120 mentions: the one that comes nearest
    // on the side of England, and the one that comes nearest on the side of Massachusetts. That one is a list: the
    // comma stays, because Plymouth Colony was not a part of the Massachusetts Bay Colony.
    const said = (cue: string, n: number) => c.cue(cue).start + n
    const around = [said('words around the name', -0.10), said('around the name', -0.05), said('the name first', 0.0)]
    const again = c.cue('The same word').start, pieces = said('a hundred and twenty', -0.15), gone = said('Sixty from pages that say England', -0.45)
    const THEATRE = ['THE DRUM', 'THEATRE', 'IN'], COLONY = ['MASSACHUSETTS', 'BAY', 'COLONY,']
    for (const [words, side] of [[THEATRE, 'east'], [COLONY, 'west']] as const) {
        const best = MENTIONS.filter((m) => m.side === side).sort((p, q) => p.km_home - q.km_home)[0]!
        if (!best.text.toUpperCase().endsWith([...words, 'PLYMOUTH'].join(' '))) throw new Error(`home: the nearest mention in the ${side} does not say ${words.join(' ')} PLYMOUTH`)
    }
    const APART = 2.95 * SIZE
    const row = (words: readonly string[], up: (i: number) => number, down: (i: number) => number) => words.map((name, i) => riser(name, i + name.length, [START[0] - APART * (words.length - i), START[1] + 0.16 * Math.sin(i * 2.3 + words[0]!.length)], up(i), down(i), { size: SIZE, lean: 1.3, turn: () => -0.10 + 0.07 * Math.sin(i * 1.9 + 1) }))
    const words = [...row(THEATRE, (i) => around[i]!, (i) => again + 0.02 + 0.13 * i), ...row(COLONY, (i) => pieces + 0.34 * i, (i) => gone + 0.10 * i)]
    // Then back, along one line, so that the horizon stays where it is. Both coasts come into the frame.
    const pitch = 0.325, z = 0.85
    const line = (back: (t: number) => number, down: (d: number) => number, over: (t: number) => number = () => 0, lens: (t: number) => number = () => 1080, up: (t: number) => number = () => pitch) => (t: number) => {
        const d = Math.exp(back(t)), x = START[0] - over(t)
        return { eye: [x, START[1] - d * Math.cos(up(t)), z + d * Math.sin(up(t))] as Vec3, target: [x, START[1], z] as Vec3, lens: lens(t), focus: d, aperture: 0.008, center: [0, down(d)] as const }
    }
    const low = (d: number) => 90 * soft(5, 30, d)
    // The lens goes to the middle of the four boards while they stand, and back to the one.
    const over = (t: number) => APART * 1.5 * (soft(around[0]! - 1.3, around[0]! + 0.5, t) - soft(gone - 0.3, gone + 1.5, t))
    const open = strand({ ...DAYLIGHT, name: 'home-one', place: ATLANTIC, boats: [one, ...words], samples: 16,
        // The weather goes: the sun comes to the board, then to the sand of England, then to the sand of Massachusetts.
        clear: (t) => 0.5 + 0.5 * soft(c.start, c.start + 4, t), sunup: (t) => 0.08 + 0.92 * soft(c.start + 0.4, c.start + 2.8, t),
        sides: (t) => [0.12 + 0.88 * soft(england - 0.1, england + 1.0, t), 0.12 + 0.88 * soft(mass - 0.1, mass + 0.8, t)],
        // A wide lens goes back less far: the board stays a board while both coasts come into the frame.
        camera: line(glide([[c.start, Math.log(3.5)], [around[0]! - 1.3, Math.log(4.1)], [around[0]! + 0.6, Math.log(6.2)], [gone - 0.2, Math.log(6.7)], [england - 0.4, Math.log(13.5)], [point, Math.log(15.5)]]),
            (d) => 80 * soft(4, 6.2, d) + 60 * soft(7, 13, d), over, (t) => 1080 - 330 * soft(gone - 0.2, england - 0.2, t), (t) => pitch - 0.05 * soft(around[0]! - 1.3, around[0]! + 0.6, t) + 0.10 * soft(gone - 0.2, england - 0.2, t)) })
    s.add(open)
    for (const t of [...around, pieces, pieces + 0.34, pieces + 0.68]) s.at(t + 0.12, () => c.mark('word-up'))
    for (const t of [again + 0.2, gone + 0.15]) s.at(t, () => c.mark('word-down'))
    // Two: the one point again, and board after board leaves it. The lens goes back with them until both coasts hold them.
    const split = strand({ ...DAYLIGHT, name: 'home-split', place: ATLANTIC, boats: crowd, camera: line(glide([[point - 0.6, Math.log(7.6)], [leave, Math.log(9.4)], [leave + 1.5, Math.log(15)], [leave + 3.6, Math.log(31)], [leave + 6.0, Math.log(43)], [near, Math.log(47)]]), low) })
    s.at(point - 0.6, () => { s.remove(open); s.add(split) })
    // On the words 'one in three is still out at sea' forty boards stand in the open water, and no more: all have arrived.
    const there = crowd.filter((b) => { const [x, y] = b.at(third), lon = x / KX + LON0, lat = y / KY + LAT0; return inBox([lat, lon]) }).length
    if (there !== 40) throw new Error(`home: ${there} boards stand in the open water on 'one in three', and the data says 40`)
    // Three: some of those that are still out at sea, from the height of a swimmer.
    const lost = strand({
        ...DAYLIGHT, name: 'home-lost', place: ATLANTIC, boats: crowd,
        camera: (t) => { const k = (t - third) / 3; return { eye: [6.5 - 0.6 * k, 2.2 + 0.2 * k, 0.95], target: [1.3, 10.5, 1.0], lens: 1300, focus: 6, aperture: 0.012 } },
    })
    s.at(third - 0.15, () => { s.remove(split); s.add(lost) })
    // Four: from over the two crowds down to the coast of England, where the closest one is.
    const goal = PLACES[NEAREST]!
    const coast = strand({
        ...DAYLIGHT, name: 'home-coast', place: ATLANTIC, boats: crowd,
        camera: (t) => {
            const k = soft(closest - 1.0, near - 0.5, t), w = line(() => Math.log(45), low)(t), e: Vec3 = [goal[0] + 1.9, goal[1] - 13.5, 4.2], g: Vec3 = [goal[0], goal[1], 0.9]
            return { ...w, eye: [0, 1, 2].map((n) => w.eye[n]! + (e[n]! - w.eye[n]!) * k) as unknown as Vec3, target: [0, 1, 2].map((n) => w.target[n]! + (g[n]! - w.target[n]!) * Math.min(1, k * 1.15)) as unknown as Vec3, focus: 45 + (14 - 45) * k, center: [0, 90 * (1 - k)] }
        },
    })
    s.at(closest - 0.2, () => { s.remove(lost); s.add(coast) })
    // Five: the one that came nearest, on a nearer map. The last meters, and then it touches the ground, short of the sand.
    const ground = near + 1.1, home = (t: number): [number, number] => { const k = 1 - start((t - near + 1.4) / (ground - near + 1.9)); return [0.5 * k, -1.7 * k] }
    const others = MENTIONS.map((m, i) => ({ i, at: nearSpot(m.at) })).filter((o) => o.i !== NEAREST && Math.abs(o.at[0]) < 30 && o.at[1] > -20 && o.at[1] < 40)
    const still = (t: number) => 1 - soft(ground - 0.3, ground + 0.5, t)
    const alone = c.cue('Alone').start, sentence = c.cue('In a sentence').start
    // The words of its sentence come back on 'in a sentence', in the shallow water on its left.
    const back = ([[-9.5, -1.35], [-6.3, -0.95], [-3.15, -0.6]] as const).map((at, i) => riser(THEATRE[i]!, i + 40, at, sentence + 0.05 + 0.34 * i, 1e6, { size: 1, lean: 0.4, turn: () => [0.27, 0.19, 0.11][i]! }, 2.6))
    const final: Post[] = [
        { name: 'PLYMOUTH', size: 1, lean: 1.2, at: home, going: (t) => { const a = home(t - 0.03), b = home(t + 0.03); return [(b[0] - a[0]) / 0.06, (b[1] - a[1]) / 0.06] }, turn: (t) => 0.10 + 0.10 * still(t) * Math.sin(t * 0.9), tip: (t) => [0.03 * still(t) * Math.sin(t * 1.3), 0.02 * still(t)], sink: (t) => -0.12 + 0.12 * still(t) },
        ...others.map((o): Post => ({ name: 'PLYMOUTH', size: 1, lean: 0.8, at: () => o.at, turn: () => 0.3 * (hash(o.i, 8) - 0.5), tip: () => [0.03 * (hash(o.i, 9) - 0.5), 0], sink: () => (DEVON.at(...o.at) > 0 ? -0.12 : 0.05) })),
        ...back,
    ]
    const last = strand({
        ...DAYLIGHT, name: 'home-last', place: CHANNEL, boats: final, samples: 20, taken: [0.62, 0.42, 0.40],
        // A last cloud goes over it on 'alone', and the sun comes back on 'in a sentence'.
        sunup: (t) => 1 - 0.72 * soft(alone - 0.2, alone + 1.6, t) + 0.82 * soft(sentence - 0.1, sentence + 1.4, t),
        camera: (t) => {
            // Near, for where it stops. On 'alone' the lens goes back, and there is water where its sentence was.
            const k = soft(near - 0.8, alone + 1, t), w = ease((t - alone - 0.2) / (sentence + 0.3 - alone)), x = 2.5 - 0.5 * k, y = -5.5 + 0.5 * k, f = 1950 + 130 * k
            const m = (a: number, b: number) => a + (b - a) * w
            return { eye: [m(x, 0.3), m(y, -9.1), m(1.12, 1.35)], target: [m(0, -3.75), m(0, 0.2), m(0.92, 0.85)], lens: m(f, 1430), focus: m(Math.hypot(x, y), 9.2), aperture: m(0.014, 0.008) }
        },
    })
    for (let i = 0; i < 3; i++) s.at(sentence + 0.17 + 0.34 * i, () => c.mark('word-up'))
    s.at(near - 0.8, () => { s.remove(coast); s.add(last) })
    s.at(ground, () => c.mark('ground'))
}
