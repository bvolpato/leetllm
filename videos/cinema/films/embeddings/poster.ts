import { film, linearGradient, rect, shader, text } from 'vizmatic/stage'
import { FONT } from '../../kit'
import { pose } from './lib/pose'
import { CLOUD, LACE, painted, SEASCAPE, STORM, tilesAt, WIND } from './lib/world'

// The poster: the board in the open Atlantic, and the three words of the film.
const X = 177.5, Y = 0, T0 = 28.12
const P = (t: number) => pose(STORM, X, Y, t * 0.55 + T0, -0.20, 1.5)
export default film({ title: 'embeddings-poster', fps: 30, bloom: 0.05, background: '#0a1114' }, (s) => {
    s.add(shader({
        name: 'poster', samples: 48,
        camera: () => { const z = STORM.height(X - 1.1, Y - 6.4, T0); return { eye: [X - 1.1, Y - 6.4, z + 1.05], target: [X + 0.02, Y, z + 0.52], lens: 2300, focus: 6.4, aperture: 0.008, roll: 0.012 } },
        textures: { ...tilesAt(STORM, T0, 0.55), cloud: CLOUD, lace: LACE, word: painted('PLYMOUTH') },
        uniforms: { WIND, FOAM: 1, BAT: (t: number) => P(t).at, BROT: (t: number) => P(t).sides, POSTS: (t: number) => P(t).posts },
        exposure: 1.1, grain: 0.05, vignette: 0.26, tone: 'film',
        glsl: `${SEASCAPE} vec3 light(Ray ray) { return seascape(ray); }`,
    }))
    // The foam at the foot of the picture is dark, so that pale letters read on water and on foam.
    s.add(rect(1940, 520, { fill: linearGradient([0, -260], [0, 200], [[0, '#0a141800'], [0.55, '#0a1418c8'], [1, '#0a1418f0']]), stroke: null }).at(0, 290))
    s.add(text('NOTHING UNDER IT', { size: 118, font: FONT.power, color: '#f1ece0', tracking: -0.01 }).at(0, 372))
    s.wait(0.1)
})
