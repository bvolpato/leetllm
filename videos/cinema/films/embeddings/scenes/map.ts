import { hash, shader, type SceneClock, type Stage } from 'vizmatic/stage'
import facts from '../data/facts.json'
import shots from '../data/shots.json'
import { landAt, MAP, mapTextures, marks, plane, type Mark } from '../lib/map'
import { glide, keys } from '../lib/shot'
import { STORM } from '../lib/world'

// The world comes up out of the water. The sand is the real coast of Natural Earth. Each board is one of the 1,682
// cities, where the ruler of data/globe.py reads it: the board is the guess, and the sand is the truth.
// The plane comes in over the south of Italy and flies west-north-west, past Corsica toward France and Spain. At the
// moment when the sand is there, each board within nine units of the plane (900 km) that is in the frame stands on land:
// 19 of the 19 that are drawn, and 26 of 26 before they are thinned (data/check/mapcam.py). The place was chosen for that:
// of all 1,682 cities, 63 percent are read on land. At the end it looks to the west, where the deep is.
const AZ0 = 284 * Math.PI / 180, AZ1 = 270 * Math.PI / 180, SUN = 228 * Math.PI / 180, REVEAL = plane(42.5, 10)
const EYE: [number, number] = [REVEAL[0] - 4.6 * Math.sin(AZ0), REVEAL[1] - 4.6 * Math.cos(AZ0)]
/** A place on the flight, in units of 100 km from where it starts. */
const along = (d: number): [number, number] => [EYE[0] + Math.sin(AZ0) * d, EYE[1] + Math.cos(AZ0) * d]
const MID = along(4.2), AHEAD = along(7.5)
const CITIES = facts.cities_at as [string, number, number, number][]
const FOLD = shots.fold as number[]
// Every board is the same size: a board does not grow because it is wrong.
const ALL: (Mark & { fold: number })[] = CITIES.map(([name, la, lo], i) => {
    const [x, y] = plane(la, lo), ray = Math.atan2(y - MID[1], x - MID[0])
    return { name, x, y, size: 0.55, turn: ray - Math.PI / 2 + (hash(i, 3) - 0.5) * 1.1, fold: FOLD[i] ?? 0 }
}).filter((m) => Number.isFinite(m.x) && Math.abs(m.x) < 33 && m.y > -19 && m.y < 35)
// Near the plane, two boards that stand on one another read as one thing. The nearer one stays.
const THINNED = (() => {
    const near = (m: { x: number; y: number }) => Math.hypot(m.x - MID[0], m.y - MID[1])
    const order = [...ALL].sort((a, b) => near(a) - near(b)), kept: typeof ALL = []
    for (const m of order) {
        const d = near(m)
        if (d > 9) { kept.push(m); continue }
        if (kept.every((k) => Math.hypot(k.x - m.x, k.y - m.y) > 1.35 - 0.085 * d || near(k) > 9)) kept.push(m)
    }
    return kept
})()
void landAt
export const map = (s: Stage, c: SceneClock) => {
    const ask = c.start, take = c.cue('Take seventeen hundred').start, never = c.cue('never seen').start
    const none = c.cue('No map ever went in').start, half = c.cue('Half of them').start, real = c.cue('the real coast').start
    // Ten waves, one for each fold: a city is placed by a ruler that was fitted without it. They come while the voice
    // counts the cities, and the last one lands on the line that says no map ever went in.
    const up = glide([[take - 0.15, 0], [take + 1.2, 0.17], [never, 0.72], [none + 0.2, 0.86], [none + 2.3, 1], [c.end, 1]])
    // Then the sand comes up under them: it is seen first on 'half of them', and it is all there on 'the real coast'. Water
    // takes the light, so the last meters are the ones that are seen: it comes fast from far down, and slowly at the end.
    const rise = (t: number) => Math.max(0, Math.min(1, (t - half + 1.6) / (real + 0.3 - half + 1.6))), sand = (t: number) => 1 - (1 - rise(t)) ** 3.6
    // The plane comes in fast, flies on, and at the end it looks to the west, out over the deep.
    const west = keys([[real + 1.5, 0], [c.end - 0.1, 1]])
    const go = glide([[ask - 0.6, -1.4], [take, 1.2], [none, 3.6], [real, 4.6], [c.end, 5.1]])
    const h = glide([[ask - 0.6, 5.8], [take, 4.5], [none, 3.6], [real, 3.3], [c.end, 4.0]])
    s.add(shader({
        name: 'map', samples: 14,
        camera: (t) => {
            const a = AZ0 + (AZ1 - AZ0) * west(t), d = go(t), z = h(t)
            const e: [number, number, number] = [...along(d), z]
            const pitch = -0.375 + 0.21 * west(t)
            return { eye: e, target: [e[0] + Math.sin(a) * 10, e[1] + Math.cos(a) * 10, z + 10 * Math.tan(pitch)], lens: 1350 }
        },
        textures: {
            ...mapTextures, ...marks(THINNED, AHEAD, (t: number) => up(t)),
            OC0: (t: number) => STORM.at(t * 0.6).OC0, OC1: (t: number) => STORM.at(t * 0.6).OC1,
        },
        uniforms: {
            LOW: [Math.sin(SUN) * 0.988, Math.cos(SUN) * 0.988, 0.155], BIG: 0.45, BOB: 1, CLOUDLOW: 1.2,
            CLOUDAT: [-0.06, 0.12], AIR: 34, MURK: (t: number) => 0.92 - 0.92 * Math.max(0, Math.min(1, (t - ask) / 2.2)), YAW: (t: number) => AZ0 + (AZ1 - AZ0) * west(t) + 1.25, SAND: (t: number) => sand(t),
        },
        exposure: 1.0, shutter: 1 / 60, grain: 0.05, vignette: 0.25, tone: 'film',
        glsl: `${MAP}
        vec3 light(Ray ray) {
            vec3 c = mapLight(ray);
            // The scene begins in the ceiling of the storm. The plane comes down out of it, and the cloud tears.
            if (MURK > 0.0) {
                vec3 d = ray.direction, q = vec3(d.xy * 2.2, d.z * 3.4 + time * 1.5);
                float n = 0.5 + 0.85 * fbm(q * 1.3, 5), m = MURK * MURK * (3.0 - 2.0 * MURK), thick = smoothstep(0.0, 0.55, m * 1.9 - 0.75 + 0.75 * n);
                vec3 grey = mix(vec3(0.085, 0.100, 0.112), vec3(0.36, 0.38, 0.385), smoothstep(0.25, 0.85, n) * (0.55 + 0.45 * d.z + 0.35 * (1.0 - m)));
                c = mix(c, grey, thick * smoothstep(0.0, 0.10, MURK));
            }
            return c;
        }`,
    }))
    s.at(none, () => c.mark('rise'))
}
