import { shader, type SceneClock, type Stage } from 'vizmatic/stage'
import { pose } from '../lib/pose'
import { CLOUD, LACE, painted, SEASCAPE, STORM, tilesAt, WIND } from '../lib/world'
import { keys } from '../lib/shot'

// The first frame: the board PLYMOUTH in the open Atlantic, with a swell climbing behind it.
// The sea is the swell of data/ocean.ts at a moment that was chosen for its wave: x 177.5, y 0, t 28.12.
const X = 177.5, Y = 0, T0 = 28.12, SPEED = 0.55
const P = (t: number) => pose(STORM, X, Y, t * SPEED + T0, -0.20, 1.5)
export const sea = (s: Stage, c: SceneClock) => {
    const k = (t: number) => t - c.start
    // One move: the camera comes in a little, and sinks toward the water while the voice says what is under it.
    const back = keys([[0, 0.60], [c.cue('nothing under it').start - c.start, 0.52], [c.cue('A machine put it here').start - c.start, 0.40], [c.end - c.start, 0.10]])
    const high = keys([[0, 0.88], [c.cue('nothing under it').start - c.start + 1.2, 0.62], [c.cue('open water').end - c.start, 0.72], [c.end - c.start, 0.86]])
    // Later the lens goes up with the board when the swell lifts it, so that the name stays in the frame.
    const follow = keys([[0, 0], [c.cue('A machine put it here').start - c.start - 0.5, 0], [c.cue('A machine put it here').start - c.start + 2.0, 0.85], [c.end - c.start, 0.85]])
    s.add(shader({
        name: 'sea', samples: 16,
        camera: (t) => {
            const u = k(t), z = STORM.height(X - 0.6 - back(u), Y - 5.8 - back(u) * 1.6, t * SPEED + T0)
            return { eye: [X - 0.6 - back(u), Y - 5.8 - back(u) * 1.6, z + high(u)], target: [X + 0.02, Y, z + 0.56 + follow(u) * (P(t).at[2] + 0.80 - z - 0.56)], lens: 2450, focus: 5.8, aperture: 0.006, roll: 0.012 + 0.004 * Math.sin(u * 0.4) }
        },
        textures: { ...tilesAt(STORM, T0, SPEED), cloud: CLOUD, lace: LACE, word: painted('PLYMOUTH') },
        // The break of 0:15 runs on as lace, and not as a sheet.
        uniforms: { WIND, FOAM: (t: number) => 1 - 0.45 * follow(k(t)), BAT: (t: number) => P(t).at, BROT: (t: number) => P(t).sides, POSTS: (t: number) => P(t).posts },
        exposure: 1.15, shutter: 1 / 60, grain: 0.05, vignette: 0.2, tone: 'film',
        glsl: `${SEASCAPE} vec3 light(Ray ray) { return seascape(ray); }`,
    }))
    s.at(c.start, () => c.mark('swell'))
}
