import { hash, shader, type SceneClock, type Stage } from 'vizmatic/stage'
import facts from '../data/facts.json'
import type { Boat } from '../lib/fleet'
import { shot } from '../lib/shot'
import { hung, UNDER, type Hung } from '../lib/under'
import { CLOUD, LACE, STORM, tilesAt } from '../lib/world'

// The turn. At the water line the mist opens and the boards lean each its own way. Then the camera goes under,
// and every post ends two meters down, in nothing.
// Only the names that the film says are out at sea may stand here: the voice says none of these towns is there.
const NAMES = (facts.two_homes.names as { name: string; in_box: boolean }[]).filter((t) => t.in_box).map((t) => t.name)
const X0 = 60, Y0 = 40, T0 = 10
const BOARDS: Hung = (() => {
    const out: [number, number, number][] = [[X0 - 2.7, Y0 + 4.1, 0.5], [X0 + 3.5, Y0 + 4.3, -0.75], [X0 + 0.7, Y0 + 5.5, -0.30]]
    for (let i = 0; out.length < 18 && i < 900; i++) {
        const r = 4.4 + 1.9 * Math.sqrt(hash(i, 1)), a = (hash(i, 2) - 0.5) * 2.3, x = X0 + r * Math.sin(a), y = Y0 + r * Math.cos(a)
        if (out.every(([u, v]) => Math.hypot(u - x, v - y) > 3.1)) out.push([x, y, (hash(i, 3) - 0.5) * 3.0])
    }
    // Then a thin fringe of them, far out under the ceiling: forty-six in all.
    for (let i = 0; out.length < 46 && i < 4000; i++) {
        const r = 9 + 17 * Math.sqrt(hash(i, 11)), a = (hash(i, 12) - 0.5) * 2.9, x = X0 + r * Math.sin(a), y = Y0 + r * Math.cos(a)
        if (out.every(([u, v]) => Math.hypot(u - x, v - y) > 4.2)) out.push([x, y, (hash(i, 13) - 0.5) * 3.0])
    }
    return out
})()
const SNOW = 4000
const home = Float32Array.from({ length: SNOW * 3 }, (_, i) => [X0 + (hash(i, 5) - 0.5) * 18, Y0 + 2.2 + hash(i, 6) * 16, -14 + hash(i, 7) * 13.4][i % 3]!)
const size = Float32Array.from({ length: SNOW }, (_, i) => 0.0012 + 0.0040 * hash(i, 8) ** 5)
export const turn = (s: Stage, c: SceneClock) => {
    // The camera meets the water here. The picture of the air ends at that frame, and the picture under it starts.
    // Half a second of rest is between the last word and the water: the lens sinks to it, and nothing sounds.
    const cross = c.cue('Every one').start - 0.55, said = cross - 0.8, dive = cross
    // Over the water: the same boards, seen from the chop, each leaning its own way.
    const above: Boat[] = BOARDS.slice(0, 13).map(([x, y, a], i) => ({ name: NAMES[i % NAMES.length]!, at: () => [x, y - 6] as [number, number], turn: () => a, size: 1 }))
    const S0 = c.start - 0.4
    const surface = shot({
        name: 'turn', boats: above, from: 330, speed: 0.5, sea: STORM, samples: 14, foam: 1.2,
        camera: (t) => {
            const u = Math.max(0, Math.min(1, (t - S0) / Math.max(0.6, cross - S0)))
            const x = X0 - 1.2 + 0.5 * u, y = Y0 - 9.0 + 0.8 * u, z = STORM.height(x, y, t * 0.5 + 330)
            // It sinks toward the water, and it meets it on the last frame of the shot.
            return { eye: [x, y, z + 1.5 - 1.16 * u * u], target: [X0 + 0.6, Y0 - 1.0, z + 1.1 - 0.55 * u], lens: 1850, focus: 9, aperture: 0.02, roll: 0.01 }
        },
    })
    s.add(surface)
    s.at(cross + 0.26, () => s.remove(surface))
    // Under it: a silver ceiling with one window of sky, and posts that come down through it and stop.
    const under = shader({
        name: 'under', samples: 16,
        camera: (t) => {
            const u = Math.max(0, Math.min(1, (t - cross) / 3.4)), e = 1 - (1 - u) ** 2.2
            const deep = -4.6 - 4.0 * e
            return { eye: [X0, Y0 - 0.5 * e, deep], target: [X0, Y0 + 10, deep + 10 * Math.tan(0.60 - 0.075 * e)], lens: 900, focus: 6.5, aperture: 0.012 }
        },
        textures: { ...tilesAt(STORM, T0), cloud: CLOUD, lace: LACE, HANG: hung(STORM, BOARDS, T0) },
        // The water line goes up over the lens in half a second.
        uniforms: { DAYLIGHT: 1.0, CALM: 0.42, LINE: (t: number) => -0.14 + 1.28 * Math.max(0, Math.min(1, (t - cross + 0.24) / 0.48)) },
        points: { snow: { at: (t: number) => home.map((v, i) => v + (i % 3 === 2 ? -0.02 * (t - dive) : 0.05 * Math.sin(t * 0.4 + i))), color: '#bfe6da', strength: 1.4, size, fade: 0.17 } },
        exposure: 1.10, shutter: 1 / 60, grain: 0.06, vignette: 0.35, tone: 'film',
        glsl: `const int HUNGN = ${BOARDS.length}; ${UNDER}
        vec4 light(Ray ray) {
            float far; vec3 c = under(ray, far); Hit h = Hit(true, far, vec3(0.0), vec3(0.0, 0.0, 1.0), 0.0); seen(h, surface(vec3(0.0), 1.0));
            // In pixels of the stage, so that a small picture has the line at the same place as a large one.
            vec2 at = spot(ray.origin + ray.direction * 8.0), v = vec2(0.5 + at.x / 1920.0, 0.5 - at.y / 1080.0);
            float over = v.y - LINE - 0.035 * sin(v.x * 5.0 + time * 9.0) - 0.018 * noise(vec2(v.x * 9.0, time * 5.0));
            // The skin of the water on the glass: bright at its edge, and it bends what is near it.
            c += vec3(0.75, 0.95, 0.92) * exp(-abs(over) / 0.010) * step(0.0, 1.12 - LINE);
            return vec4(c, smoothstep(0.004, -0.004, over));
        }`,
    })
    s.at(cross - 0.25, () => s.add(under))
    s.at(said, () => c.mark('hush'))
    s.at(cross, () => c.mark('dive'))
    s.at(c.end - 0.02, () => s.remove(under))
}
