// The film in the solid view: at each time the state of the table, its drawings on the planes of the place, the light of the hour, the camera.
import { cameraPath, clamp, dynamic, group, image, letters, lerp, Node, numbers, picture, polyPath, rect, seededRandom, shader, smoothstep, type ShaderCamera, type Vec, type Vec3 } from 'vizmatic/stage'
import type { Tabletop, TablePicture } from 'vizmatic/tabletop'
import { HEADS } from './data'
import { H as UNITH, S as UNIT, W as UNITW } from './areas'
import { ices } from './fx'
import { arches, arcs, asked, bare, bits, carried, changed, clothDim, clumps, CLUMPS, comet, door, drain, half, lamps, LASTDOOR, pillars, shift, slip, snowTime, SPARKS, sparks, strand, throws, white } from './fx'
import { OWN, plateText, waysUp } from './p3'
import { carry } from './carry'
import { inkAt, OVERDEEP, put } from './paint'
import { finer, riding3 } from './rides'
import { elephant } from './shadows'
import { BLOCKS_AT } from './p1'
import { drawn, plane, words, type Layout } from './ink'
import { counted, field, manyCamera, manyWave } from './field'
import { ROW, ROWS24 } from './rows'
import { LINES } from './sets'
import { PLACE_GLSL } from './place'
import { PLATES } from './plates'
import { COL, SCREEN } from './theater'
import { cue, NAMED, NAMEOFF } from './times'

// ── The hours ───────────────────────────────────────────────────────────────
type V3 = readonly [number, number, number]
interface Mood { moods: V3; skyHigh: V3; skyLow: V3; warmAir: V3; sunAt: V3; sunColor: V3; key: V3; front: V3; glowColor: V3; mirror: V3; glow: number; lamps: number; stars: number; frosty: number; skyLight: number; snow: number }
const NIGHT: Mood = { moods: [1, 0, 0], skyHigh: [0.010, 0.032, 0.095], skyLow: [0.028, 0.058, 0.122], warmAir: [0.020, 0.014, 0.012], sunAt: [-0.75, -0.55, 0.62], sunColor: [0.05, 0.085, 0.16], key: [0.44, 0.25, 0.11], front: [0.09, 0.10, 0.125], glowColor: [1, 0.81, 0.57], mirror: [0.34, 0.34, 0.36], glow: 1.3, lamps: 1, stars: 1, frosty: 0.7, skyLight: 0.75, snow: 1 }
const MORNING: Mood = { ...NIGHT, moods: [0, 1, 0], skyHigh: [0.050, 0.094, 0.190], skyLow: [0.175, 0.195, 0.250], warmAir: [0.085, 0.045, 0.018], sunAt: [-0.80, -0.36, 0.36], sunColor: [1.15, 0.78, 0.46], key: [0, 0, 0], front: [0.065, 0.075, 0.095], glowColor: [1, 0.82, 0.58], mirror: [0.54, 0.56, 0.62], glow: 0.98, lamps: 0.6, stars: 0, frosty: 0.4, skyLight: 0.30, snow: 0.5 }
const NOON: Mood = { ...MORNING, sunAt: [-0.42, -0.60, 0.60], sunColor: [1.10, 0.96, 0.80], skyHigh: [0.060, 0.112, 0.215], skyLow: [0.200, 0.232, 0.290], glowColor: [1, 0.84, 0.62], lamps: 0.4 }
const AFTERNOON: Mood = { ...MORNING, moods: [0, 0.3, 0.7], skyHigh: [0.040, 0.070, 0.150], skyLow: [0.185, 0.155, 0.175], warmAir: [0.15, 0.06, 0.03], sunAt: [0.84, -0.34, 0.26], sunColor: [1.15, 0.58, 0.27], front: [0.10, 0.105, 0.125], mirror: [0.55, 0.52, 0.52], lamps: 0.8, skyLight: 0.42, glow: 1.02, snow: 0.5 }
const EVENING: Mood = { ...NIGHT, moods: [0.45, 0, 0.55], skyHigh: [0.018, 0.044, 0.115], skyLow: [0.085, 0.085, 0.130], warmAir: [0.07, 0.035, 0.02], key: [0.30, 0.18, 0.09], front: [0.11, 0.12, 0.145], sunColor: [0.05, 0.08, 0.14], glow: 1.15, stars: 0.4, snow: 0.6 }
const DAWN: Mood = { ...MORNING, moods: [0.55, 0.45, 0], skyHigh: [0.030, 0.062, 0.140], skyLow: [0.095, 0.120, 0.180], warmAir: [0.05, 0.028, 0.016], sunColor: [0.20, 0.20, 0.26], key: [0.20, 0.12, 0.06], glow: 1.06, lamps: 0.85, stars: 0.3, frosty: 0.6, skyLight: 0.42, snow: 0.6 }
const HOURS: [number, Mood][] = [[0, NIGHT], [cue('same 0', -0.4), DAWN], [cue('compare 0', -0.4), MORNING], [cue('share 0', -0.3), NOON], [cue('mix 0', -0.3), AFTERNOON], [cue('swap 0', -0.2), AFTERNOON], [cue('cut 0', -1.4), EVENING], [cue('scale 0', -0.6), NIGHT]]
const OVER = 3.2
function hour(t: number): Mood {
    let m = HOURS[0]![1]
    for (let i = 1; i < HOURS.length; i++) { const u = smoothstep(clamp((t - HOURS[i]![0] + OVER / 2) / OVER)); if (u <= 0) break; m = mixMood(m, HOURS[i]![1], u) }
    return m
}
const mixMood = (a: Mood, b: Mood, u: number): Mood => (u >= 1 ? b : Object.fromEntries(Object.entries(a).map(([k, v]) => { const w = (b as never as Record<string, number | V3>)[k]!; return [k, typeof v === 'number' ? lerp(v, w as number, u) : (v as V3).map((x, i) => lerp(x, (w as V3)[i]!, u))] })) as never)

// ── The pictures: what each one is made of ──────────────────────────────────
export interface Set3 { slab: readonly [top: number, low: number, half: number]; cloth: readonly [half: number, low: number, top: number]; post: number; beam: number; roof?: number; fence?: number; layout: Omit<Layout, 'words'>; k?: number; bulb?: boolean; split?: boolean; dim?: number; lit?: number; ground?: number; tilt?: number; slots?: readonly (readonly [number, number])[]; soft?: number; drift?: boolean; flakes?: 'open' | 'edge' | 'none'; field?: boolean; wall?: boolean; float?: number; arch?: string; many?: boolean; fuse?: boolean; ices?: boolean; arcs?: boolean; frame?: boolean; arms?: boolean; lamps?: string; runs?: { ends: readonly [number, number]; top: readonly [number, number] }; hot?: readonly [number, number, number, number]; glow?: number; inkLight?: number }
export interface Show { pictures: readonly TablePicture[]; sets: readonly Set3[]; words: readonly string[]; glide?: (t: number) => Partial<{ k: number; x: number; z: number; tilt: number; turn: number; roll: number; open: number }>; flow?: (t: number) => number }

/** Which picture is on the screen: in a border, the old one stays until the fastest moment. */
export function pictureAt(pictures: readonly TablePicture[], t: number): number {
    let i = 0
    while (i + 1 < pictures.length && t >= pictures[i + 1]!.at!) i++
    const p = pictures[i]!, seconds = p.by === 'cut' ? 0 : p.seconds ?? 0.95
    if (i > 0 && t < p.at! + seconds) { const half = (Math.floor((p.at! + seconds / 2) * 30) + 0.5) / 30; if (t < half) return i - 1 }
    return i
}
const D = 30, FRONT = -1.95, STAGEX = new Float32Array(COL.map(({ x }) => x / 100))
/** The weights of all 96 heads of the sentence: 16 heads by 6 layers, and 7 by 7 in each. */
export const WEIGHTS_OF = Float32Array.from({ length: 112 * 42 }, (_, i) => { const x = i % 112, y = Math.floor(i / 112); return HEADS[Math.floor(y / 7)]![Math.floor(x / 7)]![y % 7]![x % 7]! / 100 })
export function solid(table: Tabletop, show: Show, name: string): { node: Node; over: Node } {
    const named = (t: number) => t > NAMED - 0.2 && t < NAMEOFF, signs = show.words.indexOf('1 compare')
    const set = (t: number) => show.sets[pictureAt(show.pictures, t)]!, now = (t: number) => { const s = set(t); return drawn(table.state(t), t, { ...s.layout, ...(named(t) ? { lightPrint: true } : {}), shift: shift(t), words: show.words }) }
    let last = -1, cached: ReturnType<typeof now> | null = null
    const at = (t: number) => { if (last !== t || !cached) { cached = now(t); last = t } return cached }
    const lit = (t: number): Mood => { const m = hour(t), k = 1 - drain(t); if (k > 0.999) return m; const f = (v: V3, by: number): V3 => [v[0] * by, v[1] * by, v[2] * by]; return { ...m, skyHigh: f(m.skyHigh, 0.12 + 0.88 * k), skyLow: f(m.skyLow, 0.10 + 0.90 * k), sunColor: f(m.sunColor, k * k), key: f(m.key, k), front: f(m.front, 0.15 + 0.85 * k), warmAir: f(m.warmAir, k), mirror: f(m.mirror, 0.2 + 0.8 * k), glow: m.glow * (0.16 + 0.84 * k), lamps: m.lamps * (0.3 + 0.7 * k) } }, L = <T>(f: (m: Mood, t: number) => T) => (t: number) => f(lit(t), t), S = <T>(f: (s: Set3, t: number) => T) => (t: number) => f(set(t), t)
    const list = (all: number[][], none: number[]) => (all.length ? all : [none]) as never
    let iceAt = -1, iceNow: ReturnType<typeof ices> = []
    const ice = (t: number) => { if (iceAt !== t) { iceNow = ices(t); iceAt = t } return iceNow }
    const linesOf = (kind: string | undefined) => ((kind === 'recap' ? LINES.recap : LINES.map) as readonly (readonly string[])[]).map((l) => [0, 1].map((k) => (l[k] ? show.words.indexOf(l[k]!) : -1))) as never
    const camera = (t: number): ShaderCamera => {
        const s = set(t), { view, pan } = table.state(t), g = show.glide?.(t) ?? {}, k = (g.k ?? 1) * 0.94, zoom = view.zoom, face = s.float ?? FRONT, near = Math.pow(g.k ?? 1, 0.62), far = D / Math.pow(zoom, 0.55) / near, lens = D * 100 * k * Math.pow(zoom, 0.45) / near, tilt = g.tilt ?? 0.087
        const x = (view.x + pan) / 100 + (g.x ?? 0), z = -view.y / 100 + (g.z ?? 0), turn = (g.turn ?? 0) + 0.006 * Math.sin(t * 0.21)
        return riding3({ eye: [x + far * Math.sin(turn), face - far * Math.cos(turn) * Math.cos(tilt), z + far * Math.sin(tilt)], target: [x, face, z], lens, aperture: (s.float ? 0.36 : 0.10) * (g.open ?? 1) / Math.pow(zoom, 0.3) / near, focus: far }, t)
    }
    const rand = seededRandom(7), seeds = Array.from({ length: 620 }, () => [rand(), rand(), rand(), rand()] as const)
    const flakeAt = (t: number): { at: Vec3[]; color: Float32Array } => {
        const s = set(t), lens = camera(t).eye as Vec3, eye = lens[1] + 2.5, m = lit(t), w = snowTime(t), color = new Float32Array(620 * 3), base = (0.35 + 1.2 * m.skyLow[1]) * (0.25 + 0.75 * (1 - drain(t))), shafts = s.float ? [] : pillars(t), none = s.flakes === 'none', fly = carried(t).filter((q) => q[2]! < 0.1)
        if (!s.float && fly.length) { const w = comet(t); shafts.push({ x: w[0]!, z: w[2]! - 1.0, high: 1.6, strong: 1.3 * Math.min(1, fly[0]![3]!), warm: 0 }) }
        return { color, at: seeds.map(([a, b, c, d], i): Vec3 => {
            if (none || i > 620 * Math.max(m.snow, shafts.length ? 0.8 : 0)) return [0, -500, 0]
            const y = eye + (((b * 34 - eye) % 34) + 34) % 34, x = lerp(-19, 19, a) + 0.5 * Math.sin(w * 0.5 + d * 40), z = ((((c * 17 - w * (0.55 + 0.35 * d)) % 17) + 17) % 17) - 5.2
            const inside = y > -2.1 && Math.abs(x) < s.post + 0.8 && z < s.beam + (s.roof ?? 1) + 1.2
            const screen = (D + FRONT) / Math.max(4, y + 32), near = s.flakes === 'edge' && Math.abs(x * screen) < 8.9 && z < 4.6
            let r = base * 0.87, g = base * 0.91, u = base * 0.96, lights = 0
            for (const q of shafts) { const k = q.strong * Math.exp(-(((x - q.x) / 0.9) ** 2)) * (z > q.z && z < q.z + q.high + 0.4 ? 1 : 0); lights += k; r += k * (q.warm ? 1.6 : 0.5); g += k * (q.warm ? 1.0 : 0.9); u += k * (q.warm ? 0.4 : 1.6) }
            color[i * 3] = r; color[i * 3 + 1] = g; color[i * 3 + 2] = u
            return inside || (near && lights < 0.15) || Math.hypot(x - lens[0], y - lens[1], z - lens[2]) < 1.4 ? [0, -500, 0] : [x, y, z]
        }) }
    }
    let fl = -1, flNow: ReturnType<typeof flakeAt> | null = null, sp = -1, spNow: ReturnType<typeof sparks> | null = null, cl = -1, clNow: ReturnType<typeof clumps> | null = null
    const flakes = (t: number) => { if (fl !== t || !flNow) { flNow = flakeAt(t); fl = t } return flNow }, spark = (t: number) => { if (sp !== t || !spNow) { spNow = sparks(t); if (set(t).field) spNow = { ...spNow, at: spNow.at.map((): Vec3 => [0, -600, 0]) }; sp = t } return spNow }, clump = (t: number) => { if (cl !== t || !clNow) { const q = set(t); clNow = q.float || q.field ? { at: Array.from({ length: CLUMPS }, (): Vec3 => [0, -600, 0]), size: new Float32Array(CLUMPS).fill(0.01) } : clumps(t, q.post, q.beam, q.roof ?? 1); cl = t } return clNow }
    // What is drawn on the front follows the plates when they travel, and near shots have a finer part of it.
    const front = (t: number): readonly [number, number, number] => (shift(t) > 0 ? [shift(t), 0, 1] : finer(t))
    const P = (f: 'front' | 'matter' | 'light' | 'ink' | 'print', texels: number) => (t: number) => { const [x, z, k] = f === 'ink' || f === 'print' ? [0, 0, 1] as const : front(t), every = at(t).planes[f], all = k === 1 ? every : every.filter((n) => { const b = n.bounds(), l = (b.x - x * 100) * k, u = (b.y + z * 100) * k; return l > -1095 && l + b.width * k < 1095 && u > -645 && u + b.height * k < 645 }); return picture(plane(x !== 0 || k !== 1 ? [group(...all).set('sx', k).set('sy', k).at(-x * 100 * k, z * 100 * k)] : all), { width: 22, texels }) }
    const n = shader({
        name, glsl: PLACE_GLSL, camera, samples: { film: 20, draft: 4, most: 40 }, mostLight: 10, vignette: 0.20, grain: 0.03, glare: 0.06,
        uniforms: {
            floatAt: S((s) => s.float ?? 99), slabAt: S((s): V3 => [s.slab[0], s.slab[1], -1.1]), slabHalf: S((s) => s.slab[2]), cloth: S((s): V3 => [s.cloth[0], s.cloth[1], s.cloth[2]]), clothAt: 2, postX: S((s) => s.post), beamZ: S((s) => s.beam), roofUp: S((s) => s.roof ?? 0), fenceAt: S((s) => s.fence ?? 0), groundZ: S((s, t) => (s.ground ?? -4.42) - 0), driftOn: S((s) => (s.drift ? 1 : 0)),
            splitAt: (t: number) => { const s = set(t); return (s.split ? [0.16, 0] : [0, 0]) as never }, slots: S((s) => (s.slots ?? [[99, 1]]).map((q) => [...q]) as never), sheetOf: [D / (D + 2 - FRONT), -0.131 * D * Math.sin(0.087), 0], frontAt: (t: number) => [front(t)[0], front(t)[1]] as never, frontZoom: (t: number) => front(t)[2], blockMin: S((s) => (s.float ? 0.80 : 0.98)), strand: (t: number) => (set(t).runs ? strand(t) : [0, 0, 0, 0]) as never, bits: (t: number) => list(set(t).fuse ? bits(t).at : [], [0, 99, 0.1, 0.1]), bitsOf: (t: number) => list(set(t).fuse ? bits(t).of : [], [0, 0, 0, 0]), bitsOn: S((s) => (s.fuse ? 1 : 0)), icesOn: S((s) => (s.ices ? 1 : 0)), iceUnit: [UNIT, UNITW, UNITH], ices: (t: number) => list(set(t).ices ? ice(t).map((q) => [q.x0, q.z0, q.x1, q.z1]) : [], [0, 0, 0.1, 0.1]), iceWords: (t: number) => list(set(t).ices ? ice(t).map((q) => [q.word ? show.words.indexOf(q.word[0]) : 0, q.word?.[1] ?? 0, q.word?.[2] ?? Math.min(0.24, (q.x1 - q.x0) * 0.42), q.word?.[3] ?? 0]) : [], [0, 0, 0.1, 0]), icesOf: (t: number) => list(set(t).ices ? ice(t).map((q) => [q.y, q.half, q.light, q.kind]) : [], [99, 0.1, 0, 0]), fuseZ: -OWN.y / 100,
            blocks: (t: number) => list(at(t).things.blocks, [0, 0.1, 0, 0]), named: (t: number) => list(at(t).things.named, [0, 1]), sizes: (t: number) => list(at(t).things.sizes, [99, 0.1, 0.1, 0]), airs: (t: number) => list(at(t).things.airs, [0, 99, 0, 0]), airsAt: (t: number) => list(at(t).things.airsAt, [0, 0, 1, 0]), handsAt: (t: number) => list(at(t).things.hands, [0, 99, 0, 0]), beamAt: (t: number) => at(t).things.beam as never, runs: (t: number) => list(at(t).things.runs, [0, 0, 99, 0]), runEnds: S((s) => (s.bulb ? [BLOCKS_AT[1]![0], BLOCKS_AT[4]![0]] : s.runs ? [...s.runs.ends] : [99, 99]) as never), runTop: S((s, t) => (s.runs ? [s.runs.top[0], s.arch ? lerp(-2.98, s.runs.top[1], waysUp(t)) : s.runs.top[1]] : [s.slab[0], s.slab[0]]) as never), piles: [[0, 99, 1, 0]] as never, piles2: new Float32Array([1]), cubeOf: 0.19, lamps: (t: number) => list(lamps(set(t).lamps, t), [0, -99, 0, 0]), lampsOnStage: S((s) => (s.lamps ? 1 : 0)), lampY: S((s) => (s.lamps === 'recap' ? -20.15 : -2.32)), lampLong: S((s) => (s.lamps === 'swap' ? 1.62 : 1)), changed: (t: number) => changed(t), halfDim: (t: number) => (set(t).split ? half(t) : [1, 1]) as never,
            bulb: S((s, t) => (s.bulb ? [8.2, -1.62, s.slab[0] + 1.9, 1 - 0.9 * drain(t)] : [0, 0, 0, 0]) as never), glow: (t: number) => lit(t).glow * (set(t).glow ?? 1), glowColor: L((m) => m.glowColor), moods: L((m) => m.moods), skyHigh: L((m) => m.skyHigh), skyLow: L((m) => m.skyLow), warmAir: L((m) => m.warmAir), sunAt: L((m) => m.sunAt), sunColor: L((m) => m.sunColor), keyAt: S((s): V3 => (s.float ? [-12, -36, 8] : [-11, -17, 4.2])), keyColor: L((m) => m.key), frontColor: L((m) => m.front), mirrorColor: L((m) => m.mirror), lampsOn: L((m) => m.lamps), starsOn: L((m) => m.stars), frosty: L((m) => m.frosty), bareFront: (t: number) => bare(t), skyLight: L((m) => m.skyLight), bounce: 1, farDim: (t: number) => 1 - 0.86 * drain(t), slip: (t: number) => slip(t), carried: (t: number) => list(set(t).float || set(t).field ? [] : carried(t), [0, 99, 0, 0]), pillars: (t: number) => { const all = set(t).float ? [] : pillars(t); return list(all.map((q) => [q.x, q.z, q.high, (q.warm ? 1 : -1) * Math.max(q.strong, 1e-4)]), [0, 99, 0.1, 0.0001]) }, wallOn: 0, wallAt: [-9.05, 4.2, 0.9, 0.92], wave: [-1, 46, 0], ringAt: -1, wallLight: 1, flow: (t: number) => show.flow?.(t) ?? 0, handTurn: S((s) => (s.bulb || s.arms ? [Math.cos(0.7), Math.sin(0.7)] : [1, 0]) as never), handArm: S((s): V3 => (s.bulb || s.arms ? [-7.0, -11.2, 4.4] : [-21.5, -4.4, -1.6])), brassLine: 1,
            shadowSoft: S((s) => s.soft ?? 0.04), clothDim: (t: number) => (set(t).dim ?? 1) * clothDim(t), web: (t: number) => [set(t).arcs ? arcs(t)[0] : 0, 0, 40, 1] as never, oneAt: [0, 0], webMask: (t: number) => [2, arcs(t)[1], 0] as never, webZ: 0.26, webX: STAGEX, nameAt: (t: number) => [0, 2.72, 1.62, t < NAMEOFF ? t - NAMED + 0.3 : -9] as never, nameOf: show.words.indexOf('ATTENTION'), printGlow: (t: number) => (named(t) ? 0.55 : 0), ribs: (t: number) => list(at(t).things.ribs, [0, 99, 0.1, 0]), ribsAt: (t: number) => list(at(t).things.ribsAt, [0, 0, 0, 0]), ribsOf: (t: number) => list(at(t).things.ribsOf, [1, 0.1, 0, 0]), signBoard: S((s) => (s.arch === 'map' || s.arch === 'recap' ? 1 : 0)), signLines: (t: number) => linesOf(set(t).arch), throws: (t: number) => list(throws(t), [0, 0, 1, 0]), throwFrom: [BLOCKS_AT[4]![0], -0.6], qAt: (t: number) => asked(t).slice(0, 4) as never, qY: (t: number) => asked(t)[4]!, qOf: show.words.indexOf('?'), archAt: (t: number) => list(arches(set(t).arch, t).map(([x, y, k, a]) => [x!, y!, k! + signs, a!]), [0, 999, 0, 0]), archTurn: S((s) => (s.arch === 'map' || s.arch === 'recap' ? 0 : 1.05)), white: (t: number) => white(t), litInk: S((s) => s.lit ?? 0), inkLight: S((s) => s.inkLight ?? 1.5), lampAt: S((s) => [...(s.hot ?? [0.6, 2.8, 8.4, 3.2])] as never), shadeWay: L((m): [number, number] => { const l = Math.hypot(m.sunAt[0], m.sunAt[2]); return [-m.sunAt[0] / l, -m.sunAt[2] / l] }), fadeTo: 1,
        },
        textures: {
            weightsOf: numbers(WEIGHTS_OF, { size: [112, 42], smooth: false }), listsOf: numbers(Float32Array.from(ROWS24.flat()), { size: [24, ROWS24.length], smooth: false }),
            words: letters([...show.words], { font: 'sans', weight: 700 }), front: P('front', 2200), matter: P('matter', 1400), lightInk: P('light', 2880), sheetInk: P('ink', 1400), sheetText: P('print', 2880),
            blueFar: picture(PLATES[0]!, { width: 19.2 }), blueNear: picture(PLATES[1]!, { width: 19.2 }), dayFar: picture(PLATES[2]!, { width: 19.2 }), dayNear: picture(PLATES[3]!, { width: 19.2 }), eveFar: picture(PLATES[4]!, { width: 19.2 }), eveNear: picture(PLATES[5]!, { width: 19.2 }),
        },
        points: {
            flakes: { at: (t: number) => flakes(t).at, color: (t: number) => flakes(t).color, size: seeds.map(([, , , d]) => 0.016 + 0.03 * d * d) },
            sparks: { at: (t: number) => spark(t).at, color: (t: number) => spark(t).color, size: (t: number) => spark(t).size, strength: 2.2 },
            clumps: { at: (t: number) => clump(t).at, color: '#e6edf8', size: (t: number) => clump(t).size, strength: (t: number) => 0.25 + 1.1 * lit(t).skyLow[1] },
        },
    })
    // The 96 theaters from the air are a picture of their own. Print on it lies on the picture.
    const sky = (t: number) => { const s = set(t); return s.field ? 1 : 0 }
    const m = field((t) => manyCamera(t), { many: true, wave: manyWave, weights: WEIGHTS_OF, rows: 6 })
    // What is carried through a door of light is seen in it: lists, plates, the mix, and at the end the elephant.
    const through = dynamic((t) => {
        const d = door(t)
        if (!d || d.a < 0.02) return []
        const { i, u, a } = d, x = lerp(-900, 900, u), g = new Node()
        const turned = (px: number, k: number): { yaw: number; pitch: number } => ({ yaw: -0.00042 * px + 0.16 * Math.sin(k * 2.7 + 2.2 * u), pitch: 0.12 * Math.sin(k * 1.9 + 1.6 * u) })
        if (i === 0) for (const k of [0, 2, 4, 6, 1, 3, 5]) { const big = 1 + 0.35 * Math.sin(k * 2.3), px = x + (k - 3) * 360; g.add(...carry({ x: px, y: -20 + 190 * Math.sin(k * 2.1 + 2 * u), w: 330 * big, h: 92 * big, d: 60 * big, color: '#3a2d20', cells: ROWS24[k]!, ...turned(px, k) }, a)) }
        else if (i < 3) for (let k = 0; k < 7; k++) { const px = x + (k - 3) * 300, py = -10 + 170 * Math.sin(k * 1.7 + 2 * u), big = 1.35 + 0.35 * Math.sin(k * 2.3); g.add(...carry({ x: px, y: py, w: 190 * big, h: 88 * big, d: 46 * big, color: '#cf9f50', text: plateText(k, i === 2), size: 56 * big, ...turned(px, k) }, a)) }
        else if (i === 3) g.add(...carry({ x: x * 0.8, y: -10, w: 1300, h: 104, d: 74, yaw: -0.30 * (u - 0.5), pitch: 0.16, color: '#3a2d20', cells: ROWS24[ROW.mix]! }, a))
        else { const p = onScreen(Math.max(t, LASTDOOR + 0.02), [0.34, 2, 0.066]); const k_ = 1.12 / 0.884 * p[2] / 100; for (let n_ = 7; n_ >= 0; n_--) g.add(put(elephant(inkAt(n_ === 0 ? 0.75 : 0.95 - 0.05 * n_, '#f3dcae', n_ === 0 ? '#9a6a2c' : '#6e4a1e'), { trunk: 1 }), p[0] + 2.2 * n_, p[1] + 1.4 * n_, k_, a * (n_ > 5 ? 0.35 : 1))) }
        return [g]
    })
    /** Where a place of the stage is in the frame, and how many pixels one unit has there. */
    function onScreen(t: number, at_: Vec3): readonly [number, number, number] {
        const c = camera(t), e = c.eye as Vec3, sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], g = sub(c.target as Vec3, e), l = Math.hypot(g[0], g[1], g[2]), to: Vec3 = [g[0] / l, g[1] / l, g[2] / l], h = Math.hypot(to[0], to[1]), r: Vec3 = [to[1] / h, -to[0] / h, 0], u: Vec3 = [r[1] * to[2] - r[2] * to[1], r[2] * to[0] - r[0] * to[2], r[0] * to[1] - r[1] * to[0]], d = sub(at_, e), deep = dot(d, to), lens = c.lens as number
        return [lens * dot(d, r) / deep, -lens * dot(d, u) / deep, lens / deep]
    }
    // Words that lie on the picture: at their place of the frame, or at a place of the front of the stage, and always whole.
    const over = dynamic((t) => { const lines = new Map<string, number>(); return table.state(t).atoms.flatMap((a) => {
        if (a.atom !== 'words' || !a.over) return []
        const own = SCREEN.get(a.of)
        if (own) { const k_ = lines.get(a.of) ?? 0, is = <T,>(v: T | ((t: number) => T)): T => (typeof v === 'function' ? (v as (t: number) => T)(t) : v), ox = is(own.x), ink = is(own.ink); lines.set(a.of, k_ + 1); const y = is(own.y) + k_ * a.size * 1.25; return [...(own.pill ? [rect(a.w + a.size * 0.8, a.size * 1.5, { radius: 22, fill: '#10151f', stroke: null }).at(ox, y).opacity(a.a * 0.72)] : []), words(a.text, a.size, ink, 700, ox, y, a.a)] }
        const c = camera(t), e = c.eye as Vec3, sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], unit = (p: Vec3): Vec3 => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l] }
        const to = unit(sub(c.target as Vec3, e)), r = unit([to[1], -to[0], 0]), u: Vec3 = [r[1] * to[2] - r[2] * to[1], r[2] * to[0] - r[0] * to[2], r[0] * to[1] - r[1] * to[0]], d = sub([a.x / 100, OVERDEEP.get(a.of) ?? -2.6, -a.y / 100], e), deep = dot(d, to), lens = c.lens as number, k = Math.min(1.12, Math.max(0.92, lens / deep / 100)), w = (a.w + a.size * 0.8) * k
        const x = Math.max(-940 + w / 2, Math.min(940 - w / 2, lens * dot(d, r) / deep)), y = Math.max(-400, Math.min(404, -lens * dot(d, u) / deep))
        // A number at its own plate has no plate of its own.
        const plain = a.of.startsWith('n.')
        return [...(plain ? [rect(w * 0.86, a.size * 1.1 * k, { radius: 30, fill: '#0b0e15', stroke: null }).at(x, y).opacity(a.a * 0.34)] : [rect(w, a.size * 1.5 * k, { radius: 24, fill: '#10151f', stroke: null }).at(x, y).opacity(a.a * 0.78)]), words(a.text, a.size, plain ? '#f4f7ff' : '#fff3dc', plain ? 700 : a.weight, x, y, a.a).set('sx', k).set('sy', k)]
    }) })
    /** How many connections are cut so far, one at a time. */
    const counter = (t: number): Node[] => { const { n: n_, a } = counted(t), text = `${n_.toLocaleString('en-US')} of 4,704`; return a < 0.01 ? [] : [rect(680, 112, { radius: 24, fill: '#0a1120', stroke: null }).at(0, 400).opacity(a * 0.66), words(text, 76, '#ffffff', 700, 0, 400, a)] }
    return { over: group(through, over), node: group(dynamic((t) => (sky(t) ? [m] : [n])), dynamic((t) => (sky(t) ? table.state(t).atoms.flatMap((a) => (a.atom !== 'words' ? [] : [rect(a.w + 80, a.size * 1.4, { radius: 24, fill: '#0a1120', stroke: null }).at(a.x, a.y).opacity(a.a * 0.66), words(a.text, a.size, '#ffcf6e', 700, a.x, a.y, a.a)])).concat(counter(t)) : []))) }
}
/** The path of the film over the picture. Each name comes from its arch, at its word, and stays. */
export function strip(parts: readonly string[], now: (t: number) => readonly number[], born: readonly number[], from: readonly (readonly [number, number])[], off: number): Node {
    const SIZE = 44, pad = 34, gap = 58, TOP = -499
    return dynamic((t) => {
        const out = clamp((off - t) / 0.4)
        if (t < born[0]! || out < 0.01) return []
        const lit = now(t), ws = parts.map((p) => words(p, SIZE, '#ffffff', 700, 0, 0).bounds().width + pad), all = ws.reduce((x, y) => x + y, 0) + gap * (parts.length - 1), g = new Node(), last = born[born.length - 1]!, base = clamp((t - last - 0.4) / 0.4)
        g.add(rect(all + 34, 66, { radius: 14, fill: '#33251a', stroke: '#5d4730', width: 2 }).at(0, TOP).opacity(0.88 * out * base))
        let x = -all / 2
        parts.forEach((p, i) => {
            const u = smoothstep(clamp((t - born[i]! - 0.12) / 0.7)), on_ = lit.includes(i), w = ws[i]!, px = lerp(from[i]![0], x + w / 2, u), py = lerp(from[i]![1], TOP, u) - 40 * Math.sin(Math.PI * u), a = out * clamp((u - 0.30) / 0.2)
            if (on_) g.add(rect(w, 54, { radius: 11, fill: '#f1c15c', stroke: null }).at(px, py).opacity(a * base))
            else if (u < 1) g.add(rect(w, 54, { radius: 11, fill: '#ffcf6e', stroke: null }).at(px, py).opacity(a * 0.9 * (1 - u)))
            g.add(words(p, SIZE, on_ && base > 0.5 ? '#171a20' : u < 0.5 ? '#171a20' : '#f0e2c8', 700, px, py, a))
            x += w
            if (i < parts.length - 1) { const m = x + gap / 2; g.add(new Node(polyPath([[m - 14, TOP], [m + 12, TOP]] as Vec[])).stroke('#b79e78', 5, out * base), new Node(polyPath([[m + 3, TOP - 9], [m + 13, TOP], [m + 3, TOP + 9]] as Vec[])).stroke('#b79e78', 5, out * base)); x += gap }
        })
        return [g]
    })
}
void image
