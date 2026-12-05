// The stadium in the solid view: the light of each hour, and one picture that is driven by what stands on the track at a time.
import { group, letters, numbers, picture, rect, shader, textWidth, type Node, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { coatFigure, type CoatFigurePlace } from 'vizmatic/parts'
import { FONT, hash } from './draw'
import { PLATES } from './data'
import { hound, type HoundPlace } from './hound'
import { BAR_H, LANE_W, PLACE_GLSL, READ } from './place'

export type V3 = readonly [number, number, number]
export type V4 = readonly [number, number, number, number]
export interface Light { sun: V3; sunCol: V3; sunSeen: number; skyTop: V3; skyLow: V3; cloud: V3; cloudy: readonly [number, number]; cinder: V3; step: V3; chalk: V3; mist: readonly [number, number]; mistTint: number; wet: number; lamps: number; lampCol: V3; exposure: number; grass: number; hazy: number }
const CLOUD: Light = { sun: [0.35, -0.45, 0.82], sunCol: [0, 0, 0], sunSeen: 0, skyTop: [0.42, 0.47, 0.53], skyLow: [0.66, 0.69, 0.71], cloud: [0.60, 0.63, 0.66], cloudy: [0.05, 0.75], cinder: [0.020, 0.020, 0.021], step: [0.15, 0.152, 0.15], chalk: [0.62, 0.61, 0.58], mist: [0.0012, 0.10], mistTint: 0.9, wet: 0.9, lamps: 0, lampCol: [0.75, 0.88, 1.0], exposure: 1, grass: 1, hazy: 1 }
export const LIGHT = {
    cloud: CLOUD,
    dawn: { ...CLOUD, sun: [0.80, 0.44, 0.27], sunCol: [2.7, 1.62, 0.78], sunSeen: 1, skyTop: [0.095, 0.165, 0.30], skyLow: [0.30, 0.265, 0.26], cloud: [0.42, 0.335, 0.295], cloudy: [0.05, 0.6], mist: [0.0007, 0.10], wet: 1.1, step: [0.125, 0.130, 0.136] },
    blue: { ...CLOUD, sun: [0.9, 0.3, 0.05], skyTop: [0.015, 0.040, 0.115], skyLow: [0.085, 0.105, 0.165], cloud: [0.10, 0.085, 0.125], cloudy: [0.02, 0.7], cinder: [0.018, 0.019, 0.022], step: [0.085, 0.092, 0.105], mist: [0.016, 0.50], exposure: 1.25, grass: 0.7 },
    first: { ...CLOUD, sun: [0.985, 0.10, 0.13], sunCol: [3.6, 2.1, 1.0], sunSeen: 1, skyTop: [0.16, 0.22, 0.34], skyLow: [0.62, 0.42, 0.28], cloud: [0.70, 0.45, 0.30], cloudy: [0.15, 0.5], mist: [0.004, 0.30] },
    rain: { ...CLOUD, skyTop: [0.07, 0.085, 0.105], skyLow: [0.11, 0.13, 0.15], cloud: [0.10, 0.115, 0.13], lamps: 0.5, wet: 1.2 },
    cold: { ...CLOUD, sun: [0.90, 0.30, 0.10], sunCol: [0.9, 0.95, 1.1], sunSeen: 1, skyTop: [0.10, 0.17, 0.28], skyLow: [0.30, 0.37, 0.46], cloud: [0.34, 0.40, 0.48], cloudy: [0.02, 0.7], mist: [0.0022, 0.14], cinder: [0.026, 0.028, 0.032], wet: 0.5, step: [0.12, 0.13, 0.14] },
    sun: { ...CLOUD, sun: [0.955, 0.20, 0.20], sunCol: [2.7, 1.7, 0.85], sunSeen: 1, skyTop: [0.13, 0.18, 0.26], skyLow: [0.40, 0.30, 0.21], cloud: [0.50, 0.38, 0.27], cloudy: [0.02, 0.7], mist: [0.0010, 0.12], cinder: [0.030, 0.026, 0.023], wet: 0.55, step: [0.12, 0.115, 0.105] },
    night: { ...CLOUD, skyTop: [0.006, 0.010, 0.018], skyLow: [0.014, 0.020, 0.030], cloud: [0.01, 0.013, 0.02], lamps: 1, wet: 1.1, mist: [0.0025, 0.10], mistTint: 0.4, hazy: 1.6, step: [0.10, 0.105, 0.112] },
    rise: { ...CLOUD, sun: [0.97, 0.20, 0.09], sunCol: [3.2, 1.7, 0.8], sunSeen: 1, skyTop: [0.14, 0.19, 0.30], skyLow: [0.58, 0.37, 0.25], cloud: [0.66, 0.40, 0.28], cloudy: [0.1, 0.55], mist: [0.006, 0.4] },
} satisfies Record<string, Light>
/** A light between two. */
export const between = (a: Light, b: Light, u: number): Light => (u <= 0 ? a : u >= 1 ? b : Object.fromEntries(Object.entries(a).map(([k, v]) => { const w = (b as never as Record<string, number | readonly number[]>)[k]!; return [k, typeof v === 'number' ? v + ((w as number) - v) * u : (v as readonly number[]).map((x, i) => x + ((w as readonly number[])[i]! - x) * u)] })) as never)
export interface Pose { eye: V3; target: V3; lens: number; center?: readonly [number, number]; aperture?: number; focus?: number | V3; roll?: number }
/** The camera of the reading view, and ways to move from it. */
export function readPose(o: { tilt?: number; zoom?: number; turn?: number; far?: number; aperture?: number; down?: number; right?: number; x?: number } = {}): Pose {
    const tilt = o.tilt ?? READ.tilt, far = o.far ?? READ.far, z = o.zoom ?? 1, turn = o.turn ?? 0, c = far * Math.cos(tilt), x = o.x ?? 50
    return { eye: [x + c * Math.sin(turn), -c * Math.cos(turn), BAR_H / 2 + far * Math.sin(tilt)], target: [x, 0, BAR_H / 2], lens: READ.lens * z * far / READ.far, center: [o.right ?? 0, o.down ?? READ.down], aperture: o.aperture ?? 0.05, focus: far }
}
/** The place of a point of the flat view on the plane y = `y`, and how many meters a pixel is there. */
export function onPlane(px: number, py: number, y = 0): { x: number; z: number; k: number } {
    const c = Math.cos(READ.tilt), s = Math.sin(READ.tilt), eye = [50, -READ.far * c, BAR_H / 2 + READ.far * s], v = -(py - READ.down) / READ.lens, dy = c + s * v, dz = -s + c * v, d = (y - eye[1]!) / dy
    return { x: eye[0]! + d * px / READ.lens, z: eye[2]! + d * dz, k: d / READ.lens }
}
export function mixPose(a: Pose, b: Pose, u: number): Pose {
    if (u <= 0) return a
    if (u >= 1) return b
    const v = (p: V3, q: V3): V3 => [0, 1, 2].map((i) => p[i]! + (q[i]! - p[i]!) * u) as never, g = (p: number, q: number) => Math.exp(Math.log(p) + (Math.log(q) - Math.log(p)) * u), len = (p: Pose) => Math.hypot(...p.eye.map((e, i) => e - p.target[i]!)), f = (p: Pose) => (typeof p.focus === 'number' ? p.focus : p.focus ? Math.hypot(...p.eye.map((e, i) => e - (p.focus as V3)[i]!)) : len(p))
    // The distance to the target goes as a factor, so that a way from far to near keeps its speed.
    const target = v(a.target, b.target), da = len(a), db = len(b), d = g(da, db), w = v(a.eye.map((e, i) => (e - a.target[i]!) / da) as never, b.eye.map((e, i) => (e - b.target[i]!) / db) as never), l = Math.hypot(...w)
    return { eye: target.map((e, i) => e + w[i]! / l * d) as never, target, lens: g(a.lens, b.lens), center: [0, 1].map((i) => (a.center?.[i] ?? 0) + ((b.center?.[i] ?? 0) - (a.center?.[i] ?? 0)) * u) as never, aperture: (a.aperture ?? 0) + ((b.aperture ?? 0) - (a.aperture ?? 0)) * u, focus: g(f(a), f(b)), roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * u }
}
/** A camera through poses: [at, seconds, pose]. The first one is there from the start. */
export const fly = (t: number, first: Pose, ...next: readonly (readonly [at: number, seconds: number, pose: Pose, ease?: (u: number) => number])[]): Pose => next.reduce((p, [at, s, q, e]) => { const u = Math.max(0, Math.min(1, s <= 0 ? (t >= at ? 1 : 0) : (t - at) / s)); return u <= 0 ? p : mixPose(p, q, e ? e(u) : u * u * u * (u * (6 * u - 15) + 10)) }, first)

export interface Bar3 { x0: number; x1: number; y?: number; z?: number; rest?: boolean; lit?: number; dim?: number; hero?: number }
export interface Sign { text: string; x: number; y: number; z: number; cap: number; on?: number }
export interface Block3 { text: string; at: V3; half: V3; lit?: number; face?: 0 | 1 }
/** What stands on the track at a time. */
export interface World {
    light: Light; pose: Pose; bars: readonly Bar3[]; litSpan?: V4; slots?: readonly number[]; gate?: boolean; gateX?: number; gateTop?: number; laneY?: number; ball?: V4; plumb?: number; blocks?: readonly Block3[]; blockLight?: number; dew?: number; red?: number
    board?: { at: V3; half: number; tall: number; yaw?: number; posts?: boolean; glow?: number; face: () => Node }; sign?: { y: number; z: number; half: number; face: () => Node }; dial?: { at: V3; r: number; way: V3; face: () => Node }
    signs?: readonly Sign[]; signDeep?: number; signYaw?: number; signWire?: number; wireFoot?: number; letterLight?: number; letterGlow?: number; wires?: readonly V4[]; span?: readonly [number, number]
    ground?: () => readonly Node[]; inkLight?: number; ends?: readonly V4[]; shock?: number; ring?: readonly [number, number]; dust?: readonly [number, number, number, number, number]; frost?: number; frostFrom?: number; steam?: number; wave?: V4; plates?: 'rest' | 'two' | 'end' | 'none'; flags?: number; bends?: number; standY?: number; masts?: readonly (readonly [number, number])[]; rim?: number; belt?: V3; hail?: readonly (readonly [number, number, number, number])[]
    chips?: readonly (readonly [p: V3, size: number, strength: number])[]; men?: readonly CoatFigurePlace[]; dogs?: readonly HoundPlace[]
}
const CLEAR = '#00000000'
/** A drawing in the places of the flat view. */
export const sheet = (nodes: readonly Node[]): Node => group(rect(2100, 1240, { fill: CLEAR, stroke: null }), ...nodes)
/** The tones of plates from one meter to another: how pale, how it leans, how dark its joint is. */
export function plateTones(from: number, to: number, list: readonly (readonly [number, number])[], n = 4096) {
    const out = new Float32Array(n * 4)
    let i = 0
    for (let k = 0; k < n; k++) {
        const a = from + (to - from) * k / n, b = from + (to - from) * (k + 1) / n
        while (i < list.length - 1 && list[i]![1] <= a) i++
        let sum = 0, lean = 0, count = 0, joint = 0
        for (let j = i; j < list.length && list[j]![0] < b && count < 40; j++) { sum += hash(j * 1.7 + 0.3); lean += hash(j * 3.3); count++; if (list[j]![0] >= a) joint = 1 }
        const beyond = list.length === 0 || a > list[list.length - 1]![1]
        out[k * 4] = beyond ? 0.5 + 0.12 * (hash(k * 0.77) - 0.5) : sum / Math.max(1, count); out[k * 4 + 1] = beyond ? 0.5 : lean / Math.max(1, count); out[k * 4 + 2] = beyond ? 0.2 : Math.min(1, joint / Math.max(1, count * 0.7)); out[k * 4 + 3] = 1
    }
    return out
}
export const restList = PLATES.slice(5).map((p): readonly [number, number] => [p[2], p[2] + p[1]])
/** The plates at 2: each share is the root of the first one. */
const twoList = (() => { const roots = PLATES.slice(5).map((q) => Math.sqrt(q[1])), from = 22.5445, sum = roots.reduce((a, b) => a + b, 0) / 0.745; let x = from; return roots.map((v): readonly [number, number] => { const l = x; x += v * (100 - from) / sum; return [l, x] }) })()
const SPANS = { rest: [93.73, 100, restList], two: [22.5445, 100, twoList], end: [98.8, 100, restList], none: [93.73, 100, restList] } as const
/** A text as signs: its words, and each digit for itself, so that numbers can count. Its middle is at x. */
export function signed(text: string, x: number, y: number, z: number, cap: number, on = 1, yaw = 0): Sign[] {
    const size = cap / 0.727, w = (s: string) => textWidth(s, size, { font: FONT, weight: 700 }), parts = text.match(/\d|[^\d\s]+|\s+/g) ?? [text], all = w(text)
    let at = -all / 2
    return parts.flatMap((p): Sign[] => { const l = w(p), c = at + l / 2; at += l; return p.trim() ? [{ text: p, x: x + c * Math.cos(yaw), y: y + c * Math.sin(yaw), z, cap, on }] : [] })
}
const PEOPLE = `
bool people(Ray r, float far, out Hit m) { m = meetAll(r, far); return m.found && m.t < far; }
vec3 peopleLight(Hit m, Ray r) {
    Surface s = vzSkin(m, r); vec3 v = -r.direction; float back = pow(1.0 - max(0.0, dot(v, m.n)), 2.5);
    float sn = sunSeen > 0.0 ? sunTo(m.p + m.n * 0.03, toSun) : 0.0;
    return shade(s, m, r, toSun, sunCol * sunSeen) * sn + s.color * (ambient(m.n) * 0.9 + amberLight(m.p, m.n) * 1.3) + s.color * lamps(m.p, m.n, s.rough, v) + back * (skyLow * 0.06 + lampCol * lampsOn * 0.10 + amberLight(m.p, m.n) * 0.06);
}`
/** One hundred balls: each stays over its own meter, so a ray looks at the few meters that it crosses. */
const HAIL = `
    if (hailOn > 0.5) {
        float t0, t1;
        if (inBox(r, vec3(-1.0, -1.1, 4.0), vec3(101.0, 1.1, 46.0), t0, t1) && t0 < h.t) {
            float xa = r.origin.x + r.direction.x * t0, xb = r.origin.x + r.direction.x * t1, a = min(xa, xb), b = max(xa, xb);
            for (int k = int(max(0.0, floor(a - 0.6))); k <= int(min(99.0, floor(b + 0.6))); k++) {
                vec4 q = texelFetch(hailBalls, ivec2(k, 0), 0); if (q.w == 0.0) continue;
                Hit e = hitBall(r, q.xyz, 0.46); if (e.found && e.t < h.t) { h = e; h.id = PEARL; hitK = q.w > 1.5 ? 1 : 0; }
            }
        }
    }`
const NOBODY = 'bool people(Ray r, float far, out Hit m) { return false; } vec3 peopleLight(Hit m, Ray r) { return vec3(0.0); }'
/** The picture of the stadium. `words` are all texts of its signs and blocks. */
export function world(at: (t: number) => World, words: readonly string[], o: { name?: string; people?: boolean; dogs?: number; men?: number; samples?: number; most?: number; chips?: number; hail?: boolean } = {}): Node {
    const list = [...new Set([...words.flatMap((w) => w.match(/\d|[^\d\s]+/g) ?? []), '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '-']), ], blocks = [...new Set(words), '-'], all = [...list, ...blocks.filter((b) => !list.includes(b))]
    let last = NaN, now_: World | null = null
    const now = (t: number): World => { if (t !== last || !now_) { now_ = at(t); last = t } return now_ }
    const G = <T>(f: (w: World, t: number) => T) => ((t: number) => f(now(t), t)) as never, norm = (v: V3): Vec3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] }
    const index = (s: string): number => { const i = all.indexOf(s); if (i < 0) throw new Error(`the world has no word ${JSON.stringify(s)}`); return i }
    const tones = Object.fromEntries(Object.entries(SPANS).map(([k, [a, b, l]]) => [k, plateTones(a, b, l)])) as Record<string, Float32Array>, chips = o.chips ?? 0, AWAY: Vec3 = [0, 900, 0]
    const signs = (w: World): Sign[] => (w.signs && w.signs.length ? [...w.signs] : [{ text: '-', x: 0, y: 900, z: -90, cap: 0.01, on: 0 }]), blocksOf = (w: World): Block3[] => (w.blocks && w.blocks.length ? [...w.blocks] : [{ text: '-', at: [0, 900, -90], half: [0.1, 0.1, 0.1] }])
    const parts = o.people ? [coatFigure({ at: ((t: number) => { const m = now(t).men ?? []; return Array.from({ length: o.men ?? 1 }, (_, i) => m[i] ?? { at: [0, 900, 0], scale: 0 }) }) as never, head: 'hat', color: '#1b1d20', height: 1.8, wind: 0.25 }), hound((t) => { const d = now(t).dogs ?? []; return Array.from({ length: o.dogs ?? 1 }, (_, i) => d[i] ?? { at: [0, 900, 0], scale: 0 }) }, o.dogs ?? 1)] : []
    const L = <K extends keyof Light>(k: K) => G((w) => { const v = w.light[k]; return (typeof v === 'number' ? v : [...(v as readonly number[])]) as never })
    return shader({
        name: o.name ?? 'stadium', glsl: PLACE_GLSL.replace('/*PEOPLE*/', o.people ? PEOPLE : NOBODY).replace('/*HAIL*/', o.hail ? HAIL : ''), ...(o.people ? { parts } : {}), camera: G((w) => ({ ...w.pose, aperture: w.pose.aperture ?? 0, center: w.pose.center ?? [0, 0] })), samples: { film: o.samples ?? 16, draft: 4, most: o.most ?? 40 }, mostLight: 12, exposure: L('exposure'), vignette: 0.22, grain: 0.03, glare: 0.07,
        ...(chips ? { points: { chips: { at: ((t: number) => Array.from({ length: chips }, (_, i) => (now(t).chips?.[i]?.[0] ?? AWAY) as Vec3)) as never, color: '#ffe6ba', strength: ((t: number) => now(t).chips?.[0]?.[2] ?? 1) as never, size: Array.from({ length: chips }, (_, i) => (i % 3 === 0 ? 0.05 + 0.11 * hash(i + 700) ** 2 : 0.018 + 0.035 * hash(i + 900))) } } } : {}),
        uniforms: {
            toSun: G((w) => norm(w.light.sun)), sunCol: L('sunCol'), sunSeen: L('sunSeen'), skyTop: L('skyTop'), skyLow: L('skyLow'), cloudCol: L('cloud'), cloudy: L('cloudy'), cinderCol: L('cinder'), stepCol: L('step'), lineCol: L('chalk'), mist: L('mist'), mistTint: L('mistTint'), wet: L('wet'), lampsOn: L('lamps'), lampCol: L('lampCol'), grassTint: L('grass'), hazy: L('hazy'),
            bars: G((w) => w.bars.map((b) => [b.x0, b.x1, b.y ?? 0, b.rest ? 1 : 0])), barsB: G((w) => w.bars.map((b) => [b.lit ?? 0, b.dim ?? 0, b.hero ?? 0, b.z ?? 0])), lit: G((w) => [...(w.litSpan ?? [0, 0, 0, 0])]), gateUp: G((w) => [w.gateX ?? -4.7, (w.laneY ?? 0) - 5.5 * LANE_W - 1, (w.laneY ?? 0) + LANE_W * 0.9, w.gate === false ? 0 : 1]), laneY: G((w) => w.laneY ?? 0), slots: G((w) => [...(w.slots ?? [0, 0, 0, 0, 0, 0])]), gateTop: G((w) => w.gateTop ?? 9.5),
            ballAt: G((w) => [...(w.ball ?? [0, 900, -50, 0])]), plumb: G((w) => w.plumb ?? 0), blocks: G((w) => blocksOf(w).map((b) => [...b.at, index(b.text)])), blocksB: G((w) => blocksOf(w).map((b) => [...b.half, b.face ?? 0])), blocksC: G((w) => new Float32Array([...blocksOf(w).map((b) => b.lit ?? 0), 0])), blockLight: G((w) => w.blockLight ?? 1), dew: G((w) => w.dew ?? 0), redGlow: G((w) => w.red ?? 0),
            boardAt: G((w) => (w.board ? [...w.board.at, w.board.half] : [0, 0, 0, 0])), boardTall: G((w) => w.board?.tall ?? 0.5), boardYaw: G((w) => w.board?.yaw ?? 0), boardGlow: G((w) => w.board?.glow ?? 0), boardPosts: G((w) => (w.board?.posts === false ? 0 : 1)), gateSign: G((w) => (w.sign ? [w.sign.y, w.sign.z, 0, w.sign.half] : [0, 0, 0, 0])), dialAt: G((w) => (w.dial ? [...w.dial.at, w.dial.r] : [0, 0, -50, 0])), dialWay: G((w) => (w.dial ? norm(w.dial.way) : [0, -1, 0])),
            signs: G((w) => signs(w).map((s) => [s.x, s.y, s.z, s.cap])), signWord: G((w) => new Float32Array([...signs(w).map((s) => index(s.text)), 0])), signGlow: G((w) => new Float32Array([...signs(w).map((s) => s.on ?? 1), 0])), signDeep: G((w) => w.signDeep ?? 0.16), signYaw: G((w) => w.signYaw ?? 0), signWire: G((w) => w.signWire ?? 0), wireFoot: G((w) => w.wireFoot ?? 0), letterLight: G((w) => w.letterLight ?? 1), letterGlow: G((w) => w.letterGlow ?? 0),
            groundInk: G((w) => (w.ground ? 1 : 0)), inkLight: G((w) => w.inkLight ?? 1), ends: G((w) => (w.ends && w.ends.length ? w.ends.map((e) => [...e]) : [[0, -90, 0, 0]])), shock: G((w) => w.shock ?? 0), ring_: G((w) => [...(w.ring ?? [0, 0])]), dustAt: G((w) => (w.dust ?? [0, 0, 0, 0, 1]).slice(0, 4)), dustSize: G((w) => w.dust?.[4] ?? 1), frost: G((w) => w.frost ?? 0), frostFrom: G((w) => w.frostFrom ?? -50), steam: G((w) => w.steam ?? 0), wave: G((w) => [...(w.wave ?? [0, 0, 1, 0])]), wires: G((w) => (w.wires && w.wires.length ? w.wires.map((e) => [...e]) : [[0, 0, 0, 0]])), plateSpan: G((w) => { const [a, b] = SPANS[w.plates ?? 'rest']; return w.span ? [...w.span] : [a, b] }), flags: G((w) => w.flags ?? 0), bends: G((w) => w.bends ?? 1), standY: G((w) => w.standY ?? 22), masts: G((w) => (w.masts ?? [[4, 74], [96, 74], [-60, -20], [160, -20]]).map((m) => [...m])), rim: G((w) => w.rim ?? 0), belt: G((w) => [...(w.belt ?? [0, 0, 0])]), heroLine: 0, chalkAcross: [0, 0], hailOn: G((w) => (w.hail && w.hail.length ? 1 : 0)), slotsOn: G((w) => (w.slots ?? [0]).reduce((a, b) => a + b, 0)),
        },
        textures: {
            name: letters(all, { font: FONT, weight: 700, size: 1, detail: 4096 }), written: G((w) => picture(sheet(w.ground?.() ?? []), { width: 21, texels: 2940 })), dialPic: G((w) => picture(w.dial?.face() ?? rect(10, 10, { fill: '#222222', stroke: null }), { width: 2, texels: 1200 })), boardPic: G((w) => picture(w.board?.face() ?? w.sign?.face() ?? rect(10, 5, { fill: '#222222', stroke: null }), { width: 2, texels: 1600 })),
            plateTone: G((w) => numbers(tones[w.plates ?? 'rest']!, { size: [4096, 1], channels: 4 })), ...(o.hail ? { hailBalls: G((w) => numbers(Float32Array.from({ length: 400 }, (_, i) => w.hail?.[i >> 2]?.[i & 3] ?? (i % 4 === 1 ? 900 : 0)), { size: [100, 1], channels: 4, smooth: false })) } : {}),
        },
    } as never)
}
