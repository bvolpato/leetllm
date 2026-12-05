// Outside, in the rain of a gray day: the tower, the people who wait, and a phone on a wet ledge.
import { clamp, dynamic, figure3d, floor3d, group, instances3d, mesh3d, Node, part3d, polyPath, pose3d, prop3d, rect, rig3d, shader, solid3d, text, type Path, type Vec, type Vec3 } from 'vizmatic/stage'
import { FONT, hash } from '../../../kit'
import { BELL, METAL } from './bell'

export const GRAY = '#a9b5b4'
/** Rain over a picture, as thin streaks. */
export function rain(a: number, count = 260, slant = 0.06, seed = 0) {
    return dynamic((t) => [0, 1, 2].map((k) => {
        const lines: Path[] = []
        for (let i = 0; i < count / 3; i++) {
            const n = i * 3 + k + seed, v = 1500 + 900 * k + 500 * hash(n), long = 36 + 34 * k + 30 * hash(n + 9), y = ((hash(n + 0.5) * 1400 + t * v) % 1400) - 700, x = hash(n) * 2100 - 1050
            lines.push(polyPath([[x - slant * y, y], [x - slant * (y + long), y + long]]))
        }
        return new Node(lines.flat() as Path).stroke('#dfe8e6', 1 + k * 0.55, a * (0.5 - k * 0.10))
    }))
}

/** The tower from its foot, with its rows of louvres. \`full\` is how many of its floors have bells. */
export function tower(name: string, o: { camera: Parameters<typeof shader>[0]['camera']; exposure?: number }) {
    return shader({
        name, shutter: 1 / 60, samples: { film: 16 }, camera: o.camera, exposure: o.exposure ?? 1.15, grain: 0.08, vignette: 0.35,
        uniforms: { rainLight: [0.62, 0.70, 0.72], fireLight: [0, 0, 0], door_: 1 } as never,
        glsl: `${BELL}${METAL.split('Surface metalOf')[0]}
        vec3 skyAt(vec3 d) { float n = fbm(d.xy / max(d.z + 0.25, 0.12) * 0.7 + vec2(time * 0.012, 0.0), 5); return mix(vec3(0.34, 0.37, 0.375), vec3(0.17, 0.195, 0.20), smoothstep(-0.25, 0.4, n)) * (0.75 + 0.45 * smoothstep(0.5, -0.1, d.z)); }
        // A wall of the tower: u along it, p.z up. Stone in courses, a string course on each floor, and tall louvres with bells behind them.
        vec3 wallAt(vec3 p, vec3 d, vec3 n, float uu, float t, float pier) {
            vec3 tx = vec3(n.y, -n.x, 0.0);
            vec2 u = vec2(uu / 1.25, p.z / 0.62); u.x += 0.5 * mod(floor(u.y), 2.0) + 0.37 * pier; vec2 id = floor(u), f = abs(fract(u) - 0.5) * vec2(1.25, 0.62), e = vec2(0.625, 0.31) - f;
            float px = footprint(t), joint = smoothstep(0.05 + px, 0.0, min(e.x, e.y)) * smoothstep(0.30, 0.03, px);
            float g = fbm(vec3(p.xy * 1.2, p.z * 0.6), 5), run = fbm(vec2(uu * 1.6 + 7.0 * n.x, p.z * 0.07), 5), face = fbm(vec2(uu, p.z) * 3.0, 4);
            n = normalize(n + (0.30 * face) * tx + 0.30 * vec3(0.0, 0.0, 1.0) * fbm(p * 2.2 + 4.0, 4) + 0.55 * joint * vec3(0.0, 0.0, sign(fract(u.y) - 0.5)) + 0.25 * tx * (hash(id) - 0.5));
            float wet = smoothstep(-0.15, 0.20, run); vec3 col = mix(vec3(0.020, 0.021, 0.021), vec3(0.068, 0.071, 0.068), smoothstep(-0.35, 0.4, g + 0.4 * face)) * (0.65 + 0.6 * hash(id + 3.0)) * (1.0 - 0.7 * joint) * mix(1.0, 0.55, wet);
            vec2 w = vec2(abs(uu) - 3.1, mod(p.z - 7.0, 7.0) - 3.5);
            float arch = w.y > 1.4 ? length(vec2(w.x, w.y - 1.4)) - 1.05 : max(abs(w.x) - 1.05, -2.1 - w.y), open = (1.0 - pier) * step(7.0, p.z) * smoothstep(px, -px, arch), rim = (1.0 - pier) * step(7.0, p.z) * smoothstep(0.34, 0.28, arch) * smoothstep(-0.02, 0.03, arch);
            float slat = fract(w.y * 1.7); vec3 hole = mix(vec3(0.0025), vec3(0.050, 0.056, 0.054), smoothstep(0.50, 0.95, slat)) + vec3(0.012, 0.034, 0.027) * smoothstep(0.5, 0.2, slat) * step(0.4, hash(floor(vec2(w.y * 1.7, uu * 1.6))));
            float course = smoothstep(0.22, 0.14, abs(mod(p.z - 7.0, 7.0) - 0.1)); n = normalize(n + vec3(0.0, 0.0, 1.1) * course * step(0.0, mod(p.z - 7.0, 7.0) - 0.1) - vec3(0.0, 0.0, 0.7) * rim * 0.4);
            col = mix(col, col * 1.7, max(course, rim));
            vec3 r = reflect(d, n); float fr = fresnel(max(dot(n, -d), 0.0), 0.04), side = 0.30 + 0.70 * smoothstep(0.2, -0.8, dot(n, normalize(vec3(0.75, -0.2, 0.0))));
            vec3 c = col * skyAt(normalize(n + vec3(0.0, 0.0, 0.6))) * 2.3 * side + skyAt(r) * fr * (0.10 + 0.8 * wet) * (1.0 - joint) * side;
            c = mix(c, hole, open);
            // The fire behind the door, low down.
            float front = step(0.3, dot(n, vec3(0.0, -1.0, 0.0)));
            c += vec3(1.0, 0.36, 0.09) * 5.0 * exp(-length(vec2(uu * 0.9, max(p.z - 2.0, 0.0))) * 0.62) * col * front * door_ * (1.0 - pier);
            float da = p.z > 3.0 ? length(vec2(uu, p.z - 3.0)) - 1.7 : abs(uu) - 1.7; c = mix(c, vec3(1.0, 0.40, 0.11) * 2.6 * smoothstep(0.30, 0.45, abs(fract(uu * 1.4) - 0.5)) * (1.1 - 0.2 * p.z), smoothstep(px, -px, da) * front * (1.0 - pier) * door_);
            return c;
        }
        float boxHit(vec3 o, vec3 d, vec2 c0, vec2 h, float top, out vec3 n) {
            vec3 m = 1.0 / d, q = o - vec3(c0, top * 0.5), k = abs(m) * vec3(h, top * 0.5), t1 = -m * q - k, t2 = -m * q + k;
            float a = max(max(t1.x, t1.y), t1.z), b = min(min(t2.x, t2.y), t2.z); n = -sign(d) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz);
            return a > b || b < 0.0 ? 1e5 : a;
        }
        vec3 scene(Ray ray, out float t) {
            vec3 o = ray.origin, d = ray.direction, n, bn; float yaw = 0.62; o.xy = turn(o.xy, yaw); d.xy = turn(d.xy, yaw);
            t = boxHit(o, d, vec2(0.0), vec2(7.0), 150.0, bn); float pier = 0.0, uu = 0.0; vec2 mid = vec2(0.0);
            for (int i = 0; i < 4; i++) { vec2 c0 = vec2(i < 2 ? -7.0 : 7.0, i % 2 == 0 ? -7.0 : 7.0); float s = boxHit(o, d, c0, vec2(1.55), 150.0, n); if (s < t) { t = s; bn = n; pier = 1.0; mid = c0; } }
            vec3 c = skyAt(ray.direction);
            if (t < 1e4) { vec3 p = o + d * t; uu = abs(bn.x) > 0.5 ? p.y - mid.y : p.x - mid.x; c = wallAt(p, d, bn, uu, t, pier); }
            return c;
        }
        vec3 light(Ray ray) {
            float t; vec3 c = scene(ray, t);
            Hit g = ground(ray, 0.0);
            if (g.found && g.t < t) {
                t = g.t + 7.0 * max(g.t - 34.0, 0.0); float n0 = fbm(g.p.xy * 0.5, 4); vec3 n = normalize(vec3(0.02 * fbm(g.p.xy * 3.0 + time * 0.7, 3), 0.02 * fbm(g.p.xy * 3.0 + 9.0 - time * 0.6, 3), 1.0)), r = reflect(ray.direction, n); float t2;
                vec3 m = scene(Ray(g.p + vec3(0.0, 0.0, 0.01), r), t2); float f = fresnel(max(-ray.direction.z, 0.0), 0.03), puddle = smoothstep(-0.1, 0.12, n0);
                vec2 cb = g.p.xy / 0.7; cb.x += 0.5 * mod(floor(cb.y), 2.0); vec2 ce = 0.5 - abs(fract(cb) - 0.5); float stone2 = smoothstep(0.02, 0.10, min(ce.x, ce.y)) * smoothstep(60.0, 15.0, g.t);
                c = vec3(0.016, 0.017, 0.017) * (0.8 + n0 + 0.5 * hash(floor(cb))) * mix(1.0, 0.6 + 0.6 * stone2, smoothstep(60.0, 15.0, g.t)) + m * mix(0.05, 0.42, puddle) * (f + 0.10);
            }
            float mist = 1.0 - exp(-t * 0.0022 - max(ray.origin.z + ray.direction.z * min(t, 250.0) - 26.0, 0.0) * 0.022);
            return mix(c, skyAt(normalize(vec3(ray.direction.xy, abs(ray.direction.z) * 0.4))), mist);
        }`,
    })
}

/** The door in the rain: a chain across it, and the people who wait, from behind. */
export function door(o: { eye: (t: number) => Vec3; target: (t: number) => Vec3; lens?: number; focus?: Vec3; aperture?: number }) {
    const { box, lathe, merge, sheet, tube } = mesh3d, stone = { color: '#22262a', rough: 0.30 }
    const blocks = instances3d(box(1.16, 0.5, 0.54, 0.03), stone, 22 * 14, (i) => {
        const r = Math.floor(i / 22), k = i % 22, x = (k - 10.5) * 1.18 + (r % 2 ? 0.59 : 0), z = 0.28 + r * 0.56
        if (Math.abs(x) < 1.95 && z < 3.2) return null
        return { at: [x, 0.18 + 0.05 * hash(i), z], color: [26 + 22 * hash(i * 3), 29 + 22 * hash(i * 3), 31 + 22 * hash(i * 3), 1] }
    })
    const arch = part3d(merge(...Array.from({ length: 11 }, (_, i): [ReturnType<typeof box>, ReturnType<typeof pose3d>] => { const a = Math.PI * (i + 0.5) / 11; return [box(0.62, 0.62, 0.46, 0.03), pose3d({ at: [Math.cos(a) * 1.60, 0.02, 2.05 + Math.sin(a) * 1.45], turn: [0, -(a - Math.PI / 2), 0] })] }), [box(0.5, 0.62, 2.1, 0.03), pose3d({ at: [-1.6, 0.08, 1.03] })], [box(0.5, 0.62, 2.1, 0.03), pose3d({ at: [1.6, 0.08, 1.03] })]), { color: '#30353a', rough: 0.35 })
    const planks = instances3d(box(0.278, 0.08, 3.36, 0.012), { color: '#1c1511', rough: 0.45 }, 9, (i) => ({ at: [(i - 4) * 0.30, 0.42, 1.74], color: [26 + 10 * hash(i), 19 + 7 * hash(i), 15 + 5 * hash(i), 1] }))
    const bands = part3d(merge(...[0.7, 1.6, 2.5].flatMap((z): [ReturnType<typeof box>, ReturnType<typeof pose3d>][] => [[box(2.6, 0.03, 0.09, 0.01), pose3d({ at: [0, 0.36, z] })]])), { color: '#3a3d40', metal: 1, rough: 0.4 })
    // The chain hangs across the door.
    const link = tube(Array.from({ length: 25 }, (_, i): Vec3 => { const a = i / 24 * Math.PI * 2; return [Math.cos(a) * 0.075 + Math.sign(Math.cos(a)) * 0.035, Math.sin(a) * 0.045, 0] }), 0.018, { sides: 10 }), N = 22
    const sag = (u: number): Vec3 => [(u - 0.5) * 2.9, -0.28, 1.30 - 0.36 * (1 - (2 * u - 1) ** 2)]
    const chain = instances3d(link, { color: '#8b9090', metal: 1, rough: 0.28 }, N, (i, t) => { const p = sag((i + 0.5) / N), a = sag(i / N), b = sag((i + 1) / N), sway = 0.02 * Math.sin(t * 1.3 + i * 0.1); return { at: [p[0], p[1] + sway, p[2]], turn: [i % 2 ? Math.PI / 2 : 0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0] } })
    const fireIn = part3d(box(2.5, 0.02, 3.3), { color: '#ff7a26', glow: (t: number) => 5.5 + 0.8 * Math.sin(t * 7) * Math.sin(t * 3.1), rough: 1, shadow: false }, pose3d({ at: [0, 0.48, 1.68] }))
    const rings = part3d(merge([lathe([[0.02, -0.04], [0.06, -0.04], [0.06, 0.04], [0.02, 0.04]]), pose3d({ at: [-1.45, -0.26, 1.30], turn: [Math.PI / 2, 0, 0] })], [lathe([[0.02, -0.04], [0.06, -0.04], [0.06, 0.04], [0.02, 0.04]]), pose3d({ at: [1.45, -0.26, 1.30], turn: [Math.PI / 2, 0, 0] })]), { color: '#6b6f70', metal: 1, rough: 0.4 })
    const floor = part3d(sheet((u, v): Vec3 => [u * 30 - 15, v * 24 - 20, 0], 2, 2), { color: '#15181a', rough: 0.16, mirror: 0.42, shadow: false })
    const looks = [['coat', 'woman', 'bun', '#39443f'], ['coat', 'man', 'short', '#23282b'], ['hoodie', 'man', 'side', '#2f3536'], ['coat', 'woman', 'long', '#4a4038'], ['coat', 'man', 'short', '#1d2225'], ['hoodie', 'woman', 'bob', '#34403c'], ['coat', 'man', 'side', '#2a2f31']] as const
    const places: [number, number, number][] = [[-1.0, -2.0, -0.18], [1.05, -2.3, 0.16], [-1.75, -3.2, -0.12], [1.75, -3.6, 0.12], [2.7, -4.4, 0.25], [-1.35, -5.0, -0.06], [-2.7, -4.0, -0.2]]
    const people = looks.map(([wear, body, hair, top], i) => {
        const [x, y, turn] = places[i]!
        const who = figure3d({ wear, body, hair, colors: { top, bottom: '#17191b', shoes: '#0c0d0e', shirt: '#1b1f20', tie: '#1b1f20', belt: '#101213' }, hairColor: ['#2b2320', '#1a1715', '#4b3a2c', '#6a5238'][i % 4], at: [x, y, 0], turn: Math.PI + turn, pose: i === 3 || i === 1 ? 'phone' : (t: number) => ({ base: 'stand', pelvis: [0, 0.03 * Math.sin(t * 0.7 + i * 2), 0], head: [i % 2 ? -0.18 : 0.05, 0, 0.16 * Math.sin(t * 0.5 + i)] }) } as never)
        return who
    })
    const phones = [1, 3].map((i) => prop3d.phone({ place: people[i]!.grip('right'), screen: '#dfe9e6' }))
    const glow = [1, 3].map((i) => (t: number) => ({ at: people[i]!.spot('right hand', t) as Vec3, reach: 0.9, color: '#cfe4dd', strength: 0.7, size: 0.08 }))
    return solid3d({
        shutter: 1 / 60, eye: o.eye, target: o.target, lens: o.lens ?? 1500, tone: 'film', sun: null, detail: 1, exposure: 1.1,
        sky: { top: '#a9b0b0', horizon: '#3c4242', ground: '#0a0b0b', strength: 0.42 },
        lights: [{ at: [-6, -3, 9], reach: 26, color: '#d3d9d7', strength: 0.95, size: 1.6, shadow: true, bounce: 0.03 }, { at: [0, 0.05, 0.10], reach: 3.6, color: '#ff8a3a', strength: 2.2, size: 0.5, bounce: 0.04 }, { at: [0, -0.1, 1.6], reach: 3.0, color: '#ff7a2a', strength: 0.7, size: 0.6, bounce: 0.02 }, ...glow],
        air: { sight: 70, color: '#8f9a98', strength: 0.5 }, focus: o.focus ?? [0, -0.3, 1.2], aperture: o.aperture ?? 0.02, corners: { strength: 0.8, reach: 0.25 },
    }).add(floor, part3d(box(30, 0.1, 9), { color: '#0b0d0e', rough: 0.6 }, pose3d({ at: [0, 0.62, 4.5] })), blocks, arch, fireIn, planks, bands, chain, rings, ...people, ...phones)
}

/** A phone on a wet ledge of black stone. The bubbles come at their times. */
export function phone(o: { eye: (t: number) => Vec3; target: (t: number) => Vec3; lens?: number; lines: { text: string; me: boolean; at?: number }[]; scroll?: number; aperture?: number; focus?: Vec3 }) {
    const { ball, box, sheet } = mesh3d, W = 390, H = 780
    const screen = group(rect(W, H, { fill: '#0c1211', stroke: null }))
    let y = -H / 2 + 92 - (o.scroll ?? 0)
    const parts: { node: Node; at: number }[] = []
    for (const l of o.lines) {
        const rows = l.text.split('\n'), h = 38 + rows.length * 43, w = 330, x = l.me ? W / 2 - w / 2 - 16 : -W / 2 + w / 2 + 16
        // Only what is on the screen is drawn: a bubble is cut at its edges.
        const top = Math.max(y, -H / 2 + 6), low = Math.min(y + h, H / 2 - 6)
        if (low - top > 24) {
            const b = group(rect(w, low - top, { radius: 26, fill: l.me ? '#8fd0b4' : '#26302d', stroke: null }).at(x, (top + low) / 2))
            rows.forEach((row, k) => { const at = y + 19 + 43 * (k + 0.5); if (at > -H / 2 + 34 && at < H / 2 - 30) b.add(text(row, { size: 32, font: FONT.ui, weight: 700, color: l.me ? '#06100d' : '#eef4f1', anchor: 'left' }).at(x - w / 2 + 22, at)) })
            parts.push({ node: b, at: l.at ?? -1 })
        }
        y += h + 22
    }
    screen.add(dynamic((t) => parts.filter((p) => t >= p.at).map((p) => p.node.clone().opacity(clamp((t - p.at) / 0.18)))))
    const it = prop3d.phone({ place: pose3d({ at: [0, -0.0735, 0.006], turn: [-Math.PI / 2, 0, 0] }), screen } as never)
    const ledge = part3d(box(1.2, 0.8, 0.2, 0.01), { color: '#0d0f10', rough: 0.42, texture: (u: number, v: number) => 0.8 + 0.4 * hash(Math.floor(u * 90) + Math.floor(v * 60) * 91) }, pose3d({ at: [0, 0.1, -0.1] }))
    const drops = instances3d(ball(1), { color: '#cfdad8', rough: 0.04, metal: 0, glass: true, shadow: false } as never, 420, (i) => {
        const x = (hash(i) - 0.5) * 0.5, y2 = (hash(i + 0.3) - 0.5) * 0.46, r = 0.0007 + 0.0022 * Math.pow(hash(i + 0.6), 3), on = Math.abs(x) < 0.036 && Math.abs(y2) < 0.072
        return { at: [x, y2, (on ? 0.0118 : 0.0002) + r * 0.25], scale: [r, r, r * 0.6] }
    })
    return solid3d({
        shutter: 1 / 60, eye: o.eye, target: o.target, lens: o.lens ?? 1700, tone: 'film', sun: null, detail: 2, exposure: 1.05,
        sky: { top: '#aeb9b8', horizon: '#4b5454', ground: '#101213', strength: 0.5 },
        lights: [{ at: [-0.9, 0.9, 0.8], reach: 4, color: '#c6d2d0', strength: 0.8, size: 0.5, shadow: true, bounce: 0.05 }],
        focus: o.focus ?? [0, 0.02, 0.01], aperture: o.aperture ?? 0.004, corners: { strength: 0.7, reach: 0.02 }, soft: 0.004,
    }).add(ledge, it, drops)
}
