// The keeper of the ring: a person in a long coat, from behind, in the light of the hour.
import { definePart } from 'vizmatic/stage'
import { coatFigure, type CoatFigureOptions } from 'vizmatic/parts'
import { unit, type Hour } from './orchard'

export function keeper(hour: (t: number) => Hour, figure: CoatFigureOptions, key: { color: readonly [number, number, number]; from: readonly [number, number, number] }) {
    const world = definePart({
        name: 'hourWorld', kind: 'world', uniforms: { way: (t: number) => [...unit(hour(t).toSun)], light_: (t: number) => [...hour(t).sun], up_: (t: number) => [...hour(t).amb], side_: (t: number) => [...hour(t).warm], keyTo: [...unit(key.from)], keyOf: [...key.color] } as never,
        glsl: `
        vec3 env(vec3 p, vec3 d, float rough) { return mix(up_ * 0.6, up_ * 1.6, smoothstep(-0.3, 0.6, d.z)); }
        vec3 toSun(vec3 p) { return way; }
        vec3 sun(vec3 p) { return light_; }
        vec3 fill(vec3 p, vec3 n) { return up_ * (0.85 + 0.45 * n.z) + keyOf * pow(max(0.0, 0.5 + 0.5 * dot(n, keyTo)), 2.0); }`,
    })
    return { parts: [world, coatFigure({ wind: 0.35, head: 'hat', ...figure })], scene: '{ Hit k_ = meetAll(ray, t); if (k_.found && k_.t < t) { t = k_.t; hit = k_; kind = 9.0; c = haze(lit(k_, ray), d, t); } }' }
}
