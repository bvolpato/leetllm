// The index of the court: a drawer of cards in the sun of a window. A pencil walks the names.
import { field3d, instances3d, mesh3d, part3d, pose3d, rig3d, solid3d, type Node, type SceneClock, type Vec3 } from 'vizmatic/stage'
import { hash, noise } from '../../../kit'
import { aim } from '../lib/cane'
import { OLD } from '../lib/near'
import { FAT, sign } from '../lib/sign'
import { mix, soft } from '../lib/shot'

const { box, lathe } = mesh3d
const NAMES: readonly [string, number][] = [['VARELA', -0.016], ['VARGAS', 0.0], ['VARNER', 0.016]]
/** Oak of an old drawer. */
const oak = (size: Vec3, at: Vec3, seed: number) => field3d({
    bound: [[-size[0] / 2 - 0.002, -size[1] / 2 - 0.002, -size[2] / 2 - 0.002], [size[0] / 2 + 0.002, size[1] / 2 + 0.002, size[2] / 2 + 0.002]], steps: 60, material: { color: '#ffffff', rough: 0.5 }, uniforms: { s3: size, seed },
    distance: `${OLD}
    float map(vec3 p) { float d = sdBox(p, s3 * 0.5 - 0.0016) - 0.0016; if (d < 0.002) { vec2 q = s3.x > s3.y ? vec2(p.z + p.y, p.x) : vec2(p.z + p.x, p.y); d += 0.00018 * (fib(q * 2.2, seed) - 0.5); } return d; }`,
    paint: `vec3 paint(vec3 p) { vec2 q = s3.x > s3.y ? vec2(p.z + p.y, p.x) : vec2(p.z + p.x, p.y); float g = fib(q * 2.2, seed), ring = 0.5 + 0.5 * sin((q.x * 130.0 + 2.2 * noise(q * vec2(9.0, 3.0))) * 3.0);
        vec3 c = mix(vec3(0.085, 0.040, 0.018), vec3(0.30, 0.155, 0.062), clamp(g * 0.75 + ring * 0.25, 0.0, 1.0));
        float worn = smoothstep(0.25, 0.6, fbm(p.xy * 40.0, 3) + 0.5 * smoothstep(0.012, 0.0, s3.z * 0.5 - p.z)); return mix(c, c * 1.5 + vec3(0.03, 0.02, 0.01), worn * 0.6); }`,
}, pose3d({ at }))
const paper = (u: number, v: number) => { const f = noise(u * 220, v * 160) * 0.5 + noise(u * 30, v * 24) * 0.5, edge = Math.min(u, 1 - u, 1 - v) ; return [0.90 + 0.10 * f - 0.18 * Math.exp(-edge * 30), 0.87 + 0.11 * f - 0.24 * Math.exp(-edge * 30), 0.79 + 0.12 * f - 0.30 * Math.exp(-edge * 30)] as const }

export function drawer(from: number, c: SceneClock): Node[] {
    const looked = c.cue('looked').start, name = c.cue('the name').end
    const scene = solid3d({
        eye: (t) => [mix(0.098, 0.070, soft(t, from, name + 0.8)), mix(-0.292, -0.262, soft(t, from, name + 0.8)), mix(0.232, 0.222, soft(t, from, name + 0.8))], target: (t) => [0.004, mix(-0.004, 0.006, soft(t, from, name)), 0.098], lens: 2350, detail: 1, tone: 'film', exposure: 0.95,
        sun: { from: [-0.80, -0.55, 0.62], color: '#ffe4bc', strength: 2.7 }, sky: { top: '#59616c', horizon: '#544c42', ground: '#2c2017', strength: 1.15 }, soft: 0.0016, corners: { strength: 0.9, reach: 0.02 },
        aperture: 0.0042, focus: (t) => [0, mix(-0.016, 0.012, soft(t, looked - 0.2, name)), 0.125], samples: { film: 32, draft: 6 },
    })
    const cards = instances3d(box(0.130, 0.00045, 0.082), { color: '#e9dfc6', rough: 0.9, texture: paper }, 120, (i) => {
        const y = -0.118 + i * 0.0026 + 0.0006 * (hash(i * 3.7) - 0.5)
        if (NAMES.some(([, at]) => Math.abs(y - at) < 0.0022)) return null
        const tone = 225 + 30 * hash(i * 9.1)
        return { at: [0.0012 * (hash(i * 5) - 0.5), y + 0.004, 0.052 + 0.0022 * (hash(i * 2.3) - 0.5)], turn: [-0.12 + 0.05 * (hash(i * 7) - 0.5) + (y < -0.02 ? 0.2 : 0), 0.006 * (hash(i) - 0.5), 0.012 * (hash(i * 4) - 0.5)], color: [tone, tone * 0.985, tone * 0.95, 1] }
    })
    const named = NAMES.map(([word, y], k) => rig3d([
        part3d(box(0.130, 0.0006, 0.082), { color: '#efe6cf', rough: 0.9, texture: paper }, pose3d({ at: [0, 0, 0.041] })),
        part3d(box(0.041, 0.0006, 0.016), { color: '#efe6cf', rough: 0.9, texture: paper }, pose3d({ at: [(k - 1) * 0.0425, 0, 0.0885] })),
        part3d(sign(word, 0.0082, 0.0365, { family: FAT, depth: 0.00025, tracking: 0.03 }), { color: '#2a2420', rough: 0.8 }, pose3d({ at: [(k - 1) * 0.0425, -0.0003, 0.0885] })),
    ], pose3d({ at: [0, y, 0.013], turn: [-0.10 + (k - 1) * 0.02, 0, 0] })))
    // Behind: the cabinet that the drawer came out of, and the frame of the window that cuts the sun.
    const wall = [...Array.from({ length: 10 }, (_, i) => oak([0.172, 0.02, 0.104], [-0.36 + (i % 5) * 0.18, 0.44, 0.06 + Math.floor(i / 5) * 0.112], 11 + i)), part3d(box(1.4, 0.02, 0.6), { color: '#1c0f07', rough: 0.7 }, pose3d({ at: [0, 0.458, 0.2] })),
        instances3d(box(0.05, 0.014, 0.022, 0.004), { color: '#a07c40', metal: 1, rough: 0.35 }, 10, (i) => ({ at: [-0.36 + (i % 5) * 0.18, 0.424, 0.075 + Math.floor(i / 5) * 0.112] }))]
    const frame = rig3d([part3d(box(0.6, 0.02, 0.05), { color: '#222', rough: 1 }), part3d(box(0.03, 0.02, 1.4), { color: '#222', rough: 1 }, pose3d({ at: [-0.135, 0, 0] })), part3d(box(1.2, 0.02, 0.8), { color: '#222', rough: 1 }, pose3d({ at: [0, 0, -0.52] }))], pose3d({ at: [-0.80, -0.62, 0.70], turn: [0, 0, -0.95] }))
    // The pencil: it goes over the tabs, and comes back to the place where the name should be.
    const tabs = NAMES.map(([, y], k): Vec3 => [(k - 1) * 0.0425 + 0.004, y - 0.004, 0.1125])
    const gap: Vec3 = [0.021, 0.006, 0.1015]
    const tip = (t: number): Vec3 => {
        const at = [from, looked - 0.15, looked + 0.2, looked + 0.45, name + 0.35], p = [[-0.07, -0.05, 0.125], tabs[0]!, tabs[1]!, tabs[2]!, gap] as Vec3[]
        let k = 0
        while (k < 3 && t > at[k + 1]!) k++
        const u = soft(t, Math.max(at[k]!, at[k + 1]! - 0.28), at[k + 1]!), a = p[k]!, b = p[k + 1]!
        return [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u) + 0.008 * Math.sin(u * Math.PI)]
    }
    const pencil = rig3d([
        part3d(lathe([[0, 0], [0.0006, 0.0012], [0.0012, 0.004]], { sides: 18 }), { color: '#26262a', rough: 0.4 }),
        part3d(lathe([[0.0012, 0.004], [0.0037, 0.015]], { sides: 18 }), { color: '#d8b483', rough: 0.8 }),
        part3d(lathe([[0.0037, 0.015], [0.0039, 0.016], [0.0039, 0.15]], { sides: 6 }), { color: '#7c2f2a', rough: 0.32 }),
        part3d(lathe([[0.0041, 0.15], [0.0043, 0.152], [0.0041, 0.163], [0, 0.163]], { sides: 24 }), { color: '#b9924a', metal: 1, rough: 0.3 }),
    ], (t) => { const p = tip(t); return aim(p, [p[0] + 0.085, p[1] - 0.055 + 0.004 * Math.sin(t * 3), p[2] + 0.10]) })
    scene.add(oak([0.008, 0.30, 0.066], [-0.0685, 0.03, 0.033], 1), oak([0.008, 0.30, 0.066], [0.0685, 0.03, 0.033], 2), oak([0.150, 0.016, 0.098], [0, -0.128, 0.049], 3), oak([0.9, 0.7, 0.03], [0, 0.1, -0.016], 5), ...wall, frame, cards, ...named, pencil)
    return [scene]
}
