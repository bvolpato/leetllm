// Three places of solids: two linemen at a pole in 1976, a door with a letter slot, and a wall of a hundred boxes.
import { figure3d, instances3d, mesh3d, part3d, polyPath, pose3d, shader, solid3d, type Node, type Path, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { SKY, hash, leafPoints, type V3 } from './world'
import { out } from './shot'

type Cam = (t: number) => ShaderCamera
const { box, extrude, lathe, tube, merge } = mesh3d
const SUN: Vec3 = [-0.40, 0.66, 0.64]
const eyeOf = (c: Cam) => (t: number) => c(t).eye as Vec3, targetOf = (c: Cam) => (t: number) => c(t).target as Vec3, lensOf = (c: Cam) => (t: number) => (c(t).lens as number) ?? 1800
/** Leaves between the sun and a place, out of the picture: their shadows lie on it. */
const leaves = (at: Vec3, from: Vec3, far: number, wide: number, n: number) => { const l = Math.hypot(...from), d = from.map((v) => v / l) as unknown as Vec3; return instances3d(extrude(leafPoints.flatMap((p) => polyPath(p.map(([x, y]) => [x * 0.15, y * 0.15] as const), true)) as unknown as Path, 0.001), { color: '#3f7a1e', rough: 0.8 }, n, (i, t) => { const r = (k: number) => hash(i * 3.3 + k); if (Math.sin(r(1) * 5 + r(2) * 3) < -0.75) return null; return { at: [at[0] + d[0] * far + (r(1) - 0.5) * wide, at[1] + d[1] * far + (r(2) - 0.5) * wide, at[2] + d[2] * far + (r(3) - 0.5) * wide], turn: [r(4) * 6.28, r(5) * 6.28 + 0.06 * Math.sin(t * 1.3 + i), r(6) * 6.28], scale: [0.7 + 0.8 * r(7), 0.7 + 0.8 * r(7), 1] } }) }
const sky = (name: string, camera: Cam) => shader({
    name, camera, samples: 6, grain: 0.05, vignette: 0.2, exposure: 1, shutter: 1 / 60, uniforms: { toSun: SUN.map((v) => v / Math.hypot(...SUN)) as unknown as V3, skyAt: (t) => 3.1 + 0.02 * t, storm: 0 },
    glsl: `${SKY}
        vec3 light(Ray ray) { vec3 c = heaven(ray.direction); float l = luma(c); return c * l / (l + 0.014) * 1.02; }`,
})
/** A pole against the sky. The second wire comes over its cross arm from the right: \`drawn\` 0 to 1. */
export function pole(o: { camera: Cam; drawn: (t: number) => number; from: number }): Node[] {
    const wood = { color: '#3f352b', rough: 0.85, texture: (u: number, v: number) => 0.75 + 0.35 * Math.abs(Math.sin(u * 60 + 3 * Math.sin(v * 9))) }, black = { color: '#14161a', rough: 0.35 }, glass = { color: '#3d5a52', rough: 0.12 }
    const pin = merge(lathe([[0.03, 0], [0.03, 0.12], [0, 0.12]]), lathe([[0.02, 0.10], [0.07, 0.11], [0.075, 0.17], [0.05, 0.19], [0.06, 0.24], [0.04, 0.28], [0, 0.285]]))
    const wireOf = (y: number, sag: number, side: number) => tube(Array.from({ length: 40 }, (_, i): Vec3 => { const u = i / 39; return [0, y + side * u * 70, 7.28 - 2.2 * sag * Math.sin(u * Math.PI * 0.5)] }), 0.018, { sides: 8 })
    const s = solid3d({ eye: eyeOf(o.camera), target: targetOf(o.camera), lens: lensOf(o.camera), tone: 'film', detail: 1, sun: { from: SUN, color: '#fff0d4', strength: 2.2 }, sky: { top: '#9fb4c4', horizon: '#b9c4c2', ground: '#4b5648', strength: 0.75 }, exposure: 1, aperture: 0.012, focus: [0, 0, 6.6], shutter: 1 / 60, corners: { strength: 0.7, reach: 0.1 } })
    s.add(part3d(lathe([[0.17, 0], [0.13, 7.6], [0, 7.65]], { sides: 40 }), wood), part3d(box(1.9, 0.11, 0.13, 0.012), wood, pose3d({ at: [0, -0.17, 7.0] })), part3d(tube([[-0.6, -0.16, 6.95], [0, -0.14, 6.45]], 0.018), black), part3d(tube([[0.6, -0.16, 6.95], [0, -0.14, 6.45]], 0.018), black))
    for (const x of [-0.8, 0.8]) s.add(part3d(pin, glass, pose3d({ at: [x, -0.17, 7.05] })))
    for (const side of [-1, 1]) s.add(part3d(wireOf(-0.17, 0.5, side), black, pose3d({ at: [-0.8, 0, 0] })))
    // The second wire: it comes up from below and gets tight.
    const second = (side: number) => part3d(wireOf(-0.17, 0.45, side), black, (t) => { const u = o.drawn(t); return pose3d({ at: [0.8, 0, -2.6 * (1 - u)] }) })
    s.add(second(-1), second(1))
    for (let i = 0; i < 9; i++) s.add(part3d(tube([[0.12 * (i % 2 ? 1 : -1), -0.05, 3.0 + i * 0.4], [0.33 * (i % 2 ? 1 : -1), -0.10, 3.0 + i * 0.4]], 0.016), black))
    // Hand over hand: while one hand holds the wire, the other one goes out along it.
    const pulls = (t: number) => (t - o.from) * 1.15, high = (t: number) => 7.27 - 1.05 * (1 - o.drawn(t))
    const hand = (k: number) => (t: number): Vec3 => { const u = pulls(t) + k * 0.5, f = u - Math.floor(u), out_ = f < 0.5 ? f * 2 : 2 - f * 2, e = o.drawn(t) > 0.985 ? 0.25 : out_ * out_ * (3 - 2 * out_); return [0.80 + (k ? 0.015 : -0.015), -0.30 - 0.34 * e, high(t) + (f < 0.5 ? 0.06 * Math.sin(f * 6.283) : 0)] }
    const work = { wear: 'shirt' as const, colors: { top: '#5d6870', bottom: '#39434c', hat: '#d8dbd8', shoes: '#241f1b', belt: '#6b5436' }, detail: 1 }
    const lean = (t: number) => 0.03 * Math.sin(pulls(t) * 6.283)
    s.add(
        figure3d({ ...work, hat: 'hard hat' as never, at: (t: number) => [0.30 + 0.5 * lean(t), -0.44, 5.36], turn: Math.PI + 0.12, pose: (t: number) => ({ base: 'climb', phase: 0.2, chest: [0.12 + lean(t), 0.10, -0.15 + 2 * lean(t)] }), hands: { right: hand(0), left: hand(1) }, feet: { right: [0.30, -0.16, 5.40], left: [-0.14, -0.16, 5.62] }, look: (t: number) => [0.8, -0.3, high(t)] } as never),
        figure3d({ ...work, hat: 'hard hat' as never, at: [-0.30, -0.44, 4.14], turn: Math.PI - 0.1, pose: (t: number) => ({ base: 'climb', phase: 0.7, chest: [0.1, 0.04 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 0.9)] }), hands: { right: () => [0.22, -0.12, 5.02], left: () => [-0.27, -0.12, 5.42] }, feet: { right: [0.04, -0.17, 3.84], left: [-0.30, -0.16, 4.20] }, look: (t: number) => [0.6, -0.2, high(t)] } as never),
    )
    // The straps that hold them: from a hip around the pole to the other hip. And a step under each foot.
    for (const [x, z] of [[0.26, 6.30], [-0.28, 5.08]] as const) { const k = [[x - 0.14, -0.38], ...Array.from({ length: 9 }, (_, n) => [-Math.cos(-0.35 + n / 8 * 3.84) * 0.158, Math.sin(-0.35 + n / 8 * 3.84) * 0.158]), [x + 0.14, -0.38]] as [number, number][], N = k.length - 1; s.add(part3d(tube(Array.from({ length: 37 }, (_, n): Vec3 => { const u = n / 36 * N, a = Math.min(N - 1, Math.floor(u)), f = u - a, p = k[a]!, q = k[a + 1]!; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, z + 0.10 * Math.sin(n / 36 * Math.PI)] }), 0.011, { sides: 8 }), { color: '#54432c', rough: 0.7 })) }
    for (const [x, z] of [[0.30, 5.40], [-0.14, 5.62], [0.04, 3.84], [-0.30, 4.20]] as const) s.add(part3d(tube([[Math.sign(x) * 0.10, -0.06, z - 0.03], [x + Math.sign(x) * 0.07, -0.17, z - 0.03]], 0.016), black))
    return [sky('pole-sky', o.camera), s]
}
/** The inside of the door of the hall: letters come through the slot and make a heap. */
export function door(o: { camera: Cam; from: number; rate: (t: number) => number; most?: number }): Node[] {
    const most = o.most ?? 420, green = { color: '#26382f', rough: 0.42, texture: (u: number, v: number) => 0.94 + 0.05 * Math.sin(v * 240 + 0.6 * Math.sin(u * 30)) * Math.sin(u * 7) }, steel = { color: '#a9aeb0', metal: 1, rough: 0.28 }
    const stone = { color: '#8b8f8a', rough: 0.5, texture: (u: number, v: number) => { const a = (u * 9) % 1, b = (v * 9) % 1; return (Math.min(a, b, 1 - a, 1 - b) < 0.012 ? 0.5 : 1) * (0.86 + 0.2 * hash(Math.floor(u * 9) * 7.1 + Math.floor(v * 9))) } }
    const scene = solid3d({
        eye: eyeOf(o.camera), target: targetOf(o.camera), lens: lensOf(o.camera), tone: 'film', detail: 1, sun: { from: [-0.75, -0.75, 0.55], color: '#fff0d2', strength: 2.1 }, sky: { top: '#a9bcab', horizon: '#849884', ground: '#39423a', strength: 0.42 },
        lights: [{ at: [0, 0.5, 0.98], reach: 1.5, color: '#f2fff0', strength: 1.6, size: 0.14, shadow: true, aim: [0, -0.6, 0.2], cone: 1.6, bounce: 0.02 }],
        air: { sight: 30, color: '#dfeadb', strength: 0.5 }, aperture: 0.012, focus: (t) => [0, -0.35, 0.3 + 0 * t], shutter: 1 / 60, corners: { strength: 0.85, reach: 0.06 }, exposure: 1.02,
    })
    scene.add(leaves([0, -0.2, 0.8], [-0.75, -0.75, 0.55], 5.2, 2.6, 90))
    // The door, with its panels and its slot.
    const panel = (x: number, z: number, w: number, h: number) => [part3d(box(w, 0.02, h, 0.008), green, pose3d({ at: [x, -0.052, z] })), part3d(merge([box(w + 0.07, 0.03, 0.03, 0.008), pose3d({ at: [0, 0, h / 2 + 0.02] })], [box(w + 0.07, 0.03, 0.03, 0.008), pose3d({ at: [0, 0, -h / 2 - 0.02] })], [box(0.03, 0.03, h + 0.07, 0.008), pose3d({ at: [w / 2 + 0.02, 0, 0] })], [box(0.03, 0.03, h + 0.07, 0.008), pose3d({ at: [-w / 2 - 0.02, 0, 0] })]), green, pose3d({ at: [x, -0.058, z] }))]
    scene.add(part3d(sheetFloor(), stone), part3d(box(1.7, 0.08, 0.85), green, pose3d({ at: [0, 0, 0.465] })), part3d(box(1.7, 0.08, 1.6), green, pose3d({ at: [0, 0, 1.77] })), part3d(box(0.66, 0.08, 0.10), green, pose3d({ at: [-0.52, 0, 0.94] })), part3d(box(0.66, 0.08, 0.10), green, pose3d({ at: [0.52, 0, 0.94] })))
    for (const x of [-0.42, 0.42]) scene.add(...panel(x, 0.46, 0.58, 0.56), ...panel(x, 1.7, 0.58, 0.95))
    scene.add(part3d(merge([box(0.46, 0.03, 0.035, 0.008), pose3d({ at: [0, 0, 0.062] })], [box(0.46, 0.03, 0.035, 0.008), pose3d({ at: [0, 0, -0.062] })], [box(0.035, 0.03, 0.16, 0.008), pose3d({ at: [0.21, 0, 0] })], [box(0.035, 0.03, 0.16, 0.008), pose3d({ at: [-0.21, 0, 0] })]), steel, pose3d({ at: [0, -0.055, 0.94] })))
    const wall = { color: '#5b665f', rough: 0.95, texture: (u: number, v: number) => 0.90 + 0.12 * (0.5 + 0.5 * Math.sin(u * 37 + 3 * Math.sin(v * 23))) * (0.5 + 0.5 * Math.sin(v * 41 + 2 * Math.sin(u * 19))) }
    scene.add(part3d(box(3, 0.5, 4), wall, pose3d({ at: [-2.35, 0.1, 2] })), part3d(box(3, 0.5, 4), wall, pose3d({ at: [2.35, 0.1, 2] })), part3d(box(0.05, 3.8, 0.2, 0.01), { color: '#3c4640', rough: 0.5 }, pose3d({ at: [-0.87, -2, 0.1] })))
    // When letter i leaves the slot: the time at which the sum of the rate reaches i.
    const born: number[] = []; let t = o.from, sum = 0
    while (born.length < most && t < o.from + 40) { sum += o.rate(t) / 120; while (born.length < sum && born.length < most) born.push(t); t += 1 / 120 }
    const heap = (n: number): { at: Vec3; turn: Vec3 } => { const r = (0.10 + 0.62 * Math.sqrt(hash(n + 0.3))) * Math.min(1, 0.55 + n / 260), a = hash(n + 0.7) * 6.283, x = Math.cos(a) * r * 1.25, y = -0.42 + Math.sin(a) * r * 0.75, h = Math.max(0, 0.30 * (n / 300) * (1 - r / 0.9)); return { at: [x, Math.min(y, -0.10), 0.006 + h + 0.0012 * (n % 9)], turn: [(hash(n + 1.1) - 0.5) * (0.10 + 1.1 * h), (hash(n + 1.7) - 0.5) * (0.10 + 1.1 * h), hash(n + 2.3) * 6.283] } }
    const env = merge(box(0.22, 0.115, 0.003, 0.001), [box(0.118, 0.002, 0.0012), pose3d({ at: [-0.052, 0.026, 0.0018], turn: [0, 0, 0.46] })], [box(0.118, 0.002, 0.0012), pose3d({ at: [0.052, 0.026, 0.0018], turn: [0, 0, -0.46] })])
    scene.add(instances3d(env, { color: '#eceae2', rough: 0.85, through: 0.2 }, born.length, (i, time) => {
        const age = time - born[i]!; if (age < 0) return null
        const e = heap(i), push = 0.16, fall = 0.48, tint = hash(i * 3.7), color: [number, number, number, number] = [226 + 16 * tint, 225 + 14 * tint, 216 + 18 * tint, 1]
        if (age < push) { const u = age / push; return { at: [0.04 * (hash(i) - 0.5), 0.10 - 0.20 * u, 0.94], turn: [0.1, 0, (hash(i + 9) - 0.5) * 0.3], color } }
        if (age < push + fall) { const u = (age - push) / fall, s = (p: number, q: number) => p + (q - p) * u; return { at: [s(0, e.at[0]), s(-0.10, e.at[1]), 0.94 + (e.at[2] - 0.94) * u * u], turn: [0.1 + e.turn[0] * u + 2.2 * Math.sin(u * 3.1) * (hash(i + 4) - 0.5), 2.6 * Math.sin(u * 3.1) * (hash(i + 5) - 0.5) + e.turn[1] * u, e.turn[2] * u], color } }
        return { at: e.at, turn: e.turn, color }
    }))
    return [scene]
}
const sheetFloor = () => mesh3d.sheet((u, v): Vec3 => [u * 6 - 3, v * 6 - 5.8, 0], 2, 2)
/** A wall of a hundred boxes, ten by ten. A letter that tries comes to a box and is thrown out, or stays: \`got\` says when. */
export function boxes(o: { camera: Cam; from: number; got: (i: number) => number; tries: (t: number) => number }): Node[] {
    const W = 0.30, H = 0.215, x = (i: number) => ((i % 10) - 4.5) * W, z = (i: number) => (9 - Math.floor(i / 10)) * H + 0.35, wood = { color: '#33443b', rough: 0.45, texture: (u: number, v: number) => 0.85 + 0.2 * Math.sin(u * 90 + 3 * Math.sin(v * 11)) }
    const scene = solid3d({
        eye: eyeOf(o.camera), target: targetOf(o.camera), lens: lensOf(o.camera), tone: 'film', detail: 1, sun: { from: [-0.8, -0.62, 0.62], color: '#fff0d2', strength: 2.2 }, sky: { top: '#a9bcab', horizon: '#849884', ground: '#39423a', strength: 0.42 },
        air: { sight: 40, color: '#dfeadb', strength: 0.4 }, aperture: 0.014, focus: [0, -0.1, 1.3], shutter: 1 / 60, corners: { strength: 0.9, reach: 0.07 }, exposure: 1.0,
    })
    scene.add(leaves([0, 0, 1.3], [-0.8, -0.62, 0.62], 7.5, 3.6, 110))
    for (let k = 0; k <= 10; k++) scene.add(part3d(box(0.016, 0.30, H * 10 + 0.02, 0.003), wood, pose3d({ at: [(k - 5) * W, 0, 0.35 + 4.5 * H] })), part3d(box(W * 10 + 0.02, 0.30, 0.016, 0.003), wood, pose3d({ at: [0, 0, 0.35 - H / 2 + k * H] })))
    scene.add(part3d(box(W * 10 + 0.1, 0.02, H * 10 + 0.1), { color: '#141c18', rough: 0.8 }, pose3d({ at: [0, 0.155, 0.35 + 4.5 * H] })), part3d(box(W * 10 + 0.22, 0.34, 0.07, 0.012), wood, pose3d({ at: [0, 0, 0.35 + 10 * H - H / 2 + 0.04] })), part3d(sheetFloor(), { color: '#8b8f8a', rough: 0.5 }))
    scene.add(part3d(box(9, 0.1, 5), { color: '#5b665f', rough: 0.95, texture: (u, v) => 0.90 + 0.12 * (0.5 + 0.5 * Math.sin(u * 37 + 3 * Math.sin(v * 23))) }, pose3d({ at: [0, 0.23, 2.5] })), leaves([1.6, 0.1, 1.8], [-0.8, -0.62, 0.62], 7.5, 3.0, 90))
    const env = box(0.235, 0.165, 0.006, 0.001)
    // Letters that stay, and letters that try.
    scene.add(instances3d(env, { color: '#f1efe8', rough: 0.85 }, 100, (i, t) => { const at = o.got(i); if (t < at) return null; const u = out(t, at, at + 0.22, 3); return { at: [x(i), -0.36 + 0.27 * u, z(i) - 0.012 + 0.03 * (1 - u)], turn: [1.5 - 0.22 * u + 0.4 * (1 - u), 0, (hash(i * 3.1) - 0.5) * 0.10], color: [236 + 14 * hash(i), 235 + 12 * hash(i), 226 + 16 * hash(i), 1] } }))
    scene.add(instances3d(env, { color: '#e9e8e2', rough: 0.85 }, 70, (k, t) => {
        const rate = o.tries(t); if (hash(k + 0.5) > rate) return null
        const per = 0.62 + 0.3 * hash(k * 1.9), q = (t - o.from) / per + hash(k * 7.7), n = Math.floor(q), u = q - n, i = Math.floor(hash(k * 13.1 + n * 3.3) * 100); if (t > o.got(i) - 0.1) return null
        if (u < 0.45) { const v = u / 0.45; return { at: [x(i), -0.75 + 0.62 * v * v, z(i) - H / 2 + 0.05 + 0.10 * (1 - v)], turn: [0.3 * (1 - v), 0, (hash(k) - 0.5) * 0.4] } }
        const v = (u - 0.45) / 0.55; return { at: [x(i) + 0.12 * v * (hash(k + n) - 0.5), -0.13 - 0.42 * v, z(i) - H / 2 + 0.05 + 0.18 * v - 1.1 * v * v], turn: [0.3 + 2.6 * v * (hash(k + 3) - 0.3), 1.4 * v * (hash(k + 4) - 0.5), (hash(k) - 0.5) * 0.4] }
    }))
    return [scene]
}
/** The stone floor under the rail: the hundred pegs fall, jump, and lie. One rolls to the lens. Meters. */
export function pegsFall(o: { camera: Cam; from: number }): Node[] {
    const G = 9.8, HIGH = 1.26
    const leg = (s: number) => [box(0.017, 0.0062, 0.074, 0.0016), pose3d({ at: [0, s * 0.0062, 0], turn: [s * 0.055, 0, 0] })] as const
    const wood = merge(box(0.0001, 0.0001, 0.0001), [...leg(1)] as never, [...leg(-1)] as never), ring = tube(Array.from({ length: 25 }, (_, i): Vec3 => [Math.cos(i / 24 * 6.283) * 0.0125, Math.sin(i / 24 * 6.283) * 0.0105, 0.009]), 0.0016, { sides: 8 })
    const at = (i: number, t: number) => {
        const r = (k: number) => hash(i * 3.71 + k), born = o.from + 0.02 + 0.34 * r(1), hit = born + Math.sqrt(2 * HIGH / G), x0 = (i - 49.5) * 0.066, y0 = (r(2) - 0.5) * 0.05, age = t - hit, hero = i === 52
        if (t < born) return { at: [x0, y0, HIGH + 0.05] as Vec3, turn: [0, 0, r(3) * 6.28] as Vec3 }
        if (age < 0) { const u = t - born; return { at: [x0, y0, HIGH - G / 2 * u * u + 0.02] as Vec3, turn: [u * (6 + 8 * r(4)), u * 9 * (r(5) - 0.5), r(3) * 6.28] as Vec3 } }
        // It jumps, each time lower, and slides on until it lies.
        let z = 0, left = age, v = 1.5 + 1.0 * r(6); for (let k = 0; k < 5; k++) { const T = 2 * v / G; if (left < T) { z = v * left - G / 2 * left * left; break } left -= T; v *= 0.36 }
        const a = r(7) * 6.283, far = (hero ? 0 : 0.05 + 0.24 * r(8)) * (1 - Math.exp(-age * 3)), still = Math.min(1, age / 0.85), spin = (1 - still) * (1 - still)
        const roll = hero ? 0.6103 * out(age, 0, 1.4, 2.2) : 0
        return { at: [x0 + Math.cos(a) * far, y0 + Math.sin(a) * far - roll, z + 0.0085 + 0.03 * spin * Math.abs(Math.sin(age * 19 + i))] as Vec3, turn: hero ? [Math.PI / 2, roll / 0.0105, Math.PI / 2 + 0.25] as Vec3 : [Math.PI / 2 + spin * 7 * (r(9) - 0.5), spin * 9 * (r(10) - 0.5), r(3) * 6.28 + far * 14] as Vec3 }
    }
    const slab = { color: '#59615f', rough: 0.42, texture: (u: number, v: number) => { const a = (u * 16) % 1, b = (v * 16) % 1; return (Math.min(a, b, 1 - a, 1 - b) < 0.010 ? 0.45 : 1) * (0.80 + 0.3 * hash(Math.floor(u * 16) * 7.1 + Math.floor(v * 16)) + 0.08 * Math.sin(u * 900) * Math.sin(v * 870)) } }
    const scene = solid3d({
        eye: eyeOf(o.camera), target: targetOf(o.camera), lens: lensOf(o.camera), tone: 'film', detail: 1, sun: { from: [-0.36, 0.74, 0.5], color: '#fff4e0', strength: 3.2 }, sky: { top: '#3f4d4a', horizon: '#2e3836', ground: '#141815', strength: 0.85 },
        air: { sight: 60, color: '#dfeae4', strength: 0.12 }, aperture: 0.006, focus: (t) => at(52, t).at, shutter: 1 / 60, corners: { strength: 0.9, reach: 0.02 }, exposure: 1.0,
    })
    // The wall with its windows throws the stripes, and leaves throw theirs.
    const dark = { color: '#1b211e', rough: 1 }, wall: Parameters<typeof scene.add>[0][] = [part3d(box(16, 0.2, 0.74), dark, pose3d({ at: [0, 1.6, 0.37] }))]
    for (let k = -7; k <= 7; k++) wall.push(part3d(box(0.34, 0.2, 5), dark, pose3d({ at: [k * 0.98 + 0.62, 1.6, 2.5] })), part3d(box(0.03, 0.06, 5), dark, pose3d({ at: [k * 0.98 + 0.13, 1.6, 2.5] })))
    for (let k = 0; k < 8; k++) wall.push(part3d(box(16, 0.06, 0.025), dark, pose3d({ at: [0, 1.6, 0.9 + k * 0.42] })))
    scene.add(part3d(mesh3d.sheet((u, v): Vec3 => [u * 16 - 8, v * 10 - 8, 0], 2, 2), slab), ...wall, leaves([0.2, 0, 0], [-0.36, 0.74, 0.5], 4.2, 2.6, 130))
    scene.add(instances3d(wood, { color: '#eda40d', rough: 0.5, texture: (u: number, v: number) => 0.86 + 0.2 * Math.sin(v * 60 + 3 * Math.sin(u * 5)) }, 100, at), instances3d(ring, { color: '#c9cdd0', metal: 1, rough: 0.25 }, 100, at))
    return [scene]
}
