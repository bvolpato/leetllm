// The fall of our front: what leans, what shakes, and the dust that it throws.
import { field3d, pose3d, rig3d, type Part3D } from 'vizmatic/stage'
import { FALL_TIME, hinge } from './town'
import { nearPost } from './near'
import { soft } from './shot'

export { FALL_TIME, hinge }
/** The eye of the camera is kicked for two frames, and then it sways. */
export const kick = (t: number, hit: number, size: number): [number, number] => {
    const u = t - hit
    if (u < 0) return [0, 0]
    const hard = u < 2 / 30 ? 1 : Math.exp(-(u - 2 / 30) * 14)
    return [size * hard * (Math.floor(u * 30) % 2 ? -0.6 : 0.5), size * hard * (Math.floor(u * 30) % 2 ? 0.8 : -1) + size * 0.16 * Math.sin(u * 13) * Math.exp(-u * 2.6)]
}
/** A sack of sand: coarse cloth that sags over what is under it, with a seam and two ears. */
const sack = (k: number, seed: number): Part3D => field3d({
    bound: [[-0.5, -0.36, -0.02], [0.5, 0.36, 0.34]], steps: 60, step: 0.7, material: { color: '#ffffff', rough: 1 }, uniforms: { seed: seed + k * 3 },
    distance: `float map(vec3 p) {
        vec3 q = p - vec3(0.0, 0.0, 0.105); q.xy = turn(q.xy, 0.25 * sin(seed * 3.0)); q.z += 0.05 * q.x * q.x * 2.0 + 0.012 * sin(q.x * 7.0 + seed);
        float d = sdRoundBox(q, vec3(0.30, 0.17, 0.075), 0.072);
        d -= 0.016 * smoothstep(0.30, 0.0, abs(q.x)) * smoothstep(0.2, 0.0, abs(q.y));
        vec3 e = vec3(abs(q.x) - 0.36, q.y, q.z); d = smin(d, sdEllipsoid(e, vec3(0.07, 0.05, 0.028)), 0.05);
        d += 0.010 * noise(vec3(q.x * 9.0 + seed, q.y * 7.0, q.z * 14.0)) + 0.005 * noise(q * 31.0);
        d += 0.0016 * sin(q.x * 260.0) * sin(q.y * 260.0 + q.z * 260.0);
        return max(d, -p.z) * 0.8;
    }`,
    paint: `vec3 paint(vec3 p) { float w = 0.5 + 0.5 * sin(p.x * 260.0) * sin((p.y + p.z) * 260.0); float m = fbm(p * 9.0 + seed, 3); vec3 c = mix(vec3(0.20, 0.155, 0.095), vec3(0.40, 0.33, 0.22), clamp(0.35 + 0.4 * w + 0.5 * m, 0.0, 1.0)); return mix(c, vec3(0.5, 0.39, 0.25), 0.6 * exp(-p.z * 14.0)); }`,
}, pose3d({ at: [k * 0.16 - 0.04, k * 0.05, k * 0.165], turn: [0, 0.10 * k, 0.5 - 0.8 * k + 0.2 * seed] }))
/** The props stay behind when the front goes: they crack loose, and lie down where the wall was. */
export const props = (hit: number): Part3D => rig3d([-2.8, 2.8].map((x, k) => rig3d([
    rig3d([nearPost([0.11, 0.11, 4.5], x, pose3d({ at: [0, -1.5, 1.6], turn: [0.75, 0, 0] }))], (t) => pose3d({ turn: [0.82 * Math.pow(soft(t, hit - 1.1 + k * 0.12, hit - 0.35 + k * 0.12), 2), 0, 0] })),
    sack(0, x), sack(1, x),
], pose3d({ at: [x, 3.1, 0] }))))

/** Dust of the blow: a ring that runs out from the edges of the wall, puffs through its holes, and wind along the ground. */
export const RING = `
float ringDust(vec3 p) {
    float d = 0.0, h = max(p.z, 0.0);
    if (since > 0.0 && h < 9.0) {
        vec2 q = abs(p.xy - vec2(0.0, -3.85)) - vec2(3.75, 3.85);
        float e = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        float run = 10.5 * (1.0 - exp(-since * 1.5)), w = 0.6 + 1.5 * since;
        float ring = exp(-pow(max(abs(e - run) - 0.2, 0.0) / w, 2.0)) + 0.5 * smoothstep(run, run - 2.5, e) * smoothstep(-0.3, 0.6, e);
        float hole = exp(-dot(p.xy - vec2(0.0, -4.5), p.xy - vec2(0.0, -4.5)) * 1.6) * 0.5 + exp(-pow(abs(p.y + 1.55), 2.0) * 3.0) * step(abs(p.x), 3.6) * 0.4;
        float high = 0.5 + 2.9 * (1.0 - exp(-since * 1.7)) * (0.65 + 0.6 * noise(p.xy * 0.4 + 3.0));
        vec2 away = normalize(p.xy + vec2(0.001, 3.9));
        vec3 f = vec3(p.xy * 0.62 - away * since * 2.0, p.z * 0.7 - since * 1.1);
        float n = fbm(f, 5) + 0.45 * fbm(f * 2.7 + 5.0, 4);
        float lump = smoothstep(-0.10, 0.34, n);
        // For a moment the air over the wall is clean, so that one sees who stands in the window.
        float clear2 = mix(1.0, smoothstep(0.55, 1.5, since), max(smoothstep(5.2, 3.6, abs(p.x)) * smoothstep(2.0, 0.0, p.y), smoothstep(3.4, 1.8, abs(p.x))));
        ring *= clear2; hole *= smoothstep(0.5, 1.0, since);
        d += ring * exp(-pow(h / high, 1.8)) * lump * 6.5 * exp(-since * 1.05) * smoothstep(0.0, 0.05, since);
        d += hole * exp(-h / (0.3 + 1.6 * min(since, 1.2))) * lump * 2.4 * exp(-since * 1.1);
    }
    return d;
}
float windDust(vec3 p) {
    float n = fbm(vec3(p.x * 0.5, p.y * 0.14 + time * 1.5, p.z * 0.8), 4);
    return wind * 0.16 * exp(-max(p.z, 0.0) * 1.9) * smoothstep(-0.02, 0.5, n);
}`
