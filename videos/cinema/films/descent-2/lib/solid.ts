// The solid view: at each time, what the painters of the picture ask for (land, block, planks, posts), as a place with light. Lines, arrows
// and numbers of the painters lie on it, as drawings.
import { clamp, dynamic, group, letters, Node, picture, radialGradient, rect, seededRandom, shader, smoothstep, text, type ShaderCamera } from 'vizmatic/stage'
import { CANYON_GLSL } from './canyon'
import { C, lerp, mixHex, said } from './draw'
import { asked, blank, eyeFar, up, type Asked, type View } from './land'
import { type Pic } from './kit'
import { cue, opens } from './times'

export type V3 = readonly [number, number, number]
// ── The hours of the afternoon ──────────────────────────────────────────────
export interface Mood { sunAt: V3; sunColor: V3; skyHigh: V3; skyLow: V3; frontDark: V3; frontPale: V3; frontUp: number; shelf: number; rainFar: number; bounce: V3; skyLight: number; hazeOf: number; wet: number; cloudColor: V3; /** The sun itself and its light in the air, curtains of rain far away, and how little water stands on the plain. */ sunGlow: number; curtains: number; pudLow: number }
const SLATE: Mood = { sunAt: [0.60, -0.70, 0.31], sunColor: [4.0, 2.75, 1.55], skyHigh: [0.16, 0.26, 0.46], skyLow: [0.50, 0.56, 0.62], frontDark: [0.022, 0.032, 0.050], frontPale: [0.125, 0.150, 0.185], frontUp: 0.055, shelf: 1, rainFar: 0.6, bounce: [0.40, 0.27, 0.12], skyLight: 0.62, hazeOf: 0.0018, wet: 0.2, cloudColor: [0.62, 0.65, 0.68], sunGlow: 0, curtains: 0, pudLow: 0.06 }
const GOLD: Mood = { ...SLATE, sunAt: [0.78, -0.40, 0.40], sunColor: [3.5, 2.6, 1.65], skyHigh: [0.13, 0.27, 0.56], skyLow: [0.62, 0.66, 0.66], frontUp: 0.42, rainFar: 0.2, skyLight: 0.6, wet: 0 }
const STORM: Mood = { ...SLATE, sunColor: [1.7, 1.25, 0.85], skyLow: [0.32, 0.36, 0.41], frontUp: -0.02, frontPale: [0.10, 0.12, 0.145], skyLight: 0.72, bounce: [0.22, 0.17, 0.10], wet: 0.5 }
const HIGH: Mood = { ...SLATE, sunAt: [-0.30, -0.70, 0.55], sunColor: [4.2, 3.7, 3.1], skyHigh: [0.015, 0.035, 0.11], skyLow: [0.07, 0.14, 0.30], frontUp: 3, rainFar: 0, skyLight: 0.5, hazeOf: 0.0006, wet: 0, cloudColor: [0.80, 0.82, 0.86] }
const RAIN: Mood = { ...STORM, sunAt: [0.80, 0.50, 0.12], sunColor: [1.5, 0.9, 0.45], skyHigh: [0.09, 0.12, 0.17], skyLow: [0.24, 0.26, 0.30], frontUp: -0.02, frontDark: [0.02, 0.026, 0.038], frontPale: [0.10, 0.11, 0.13], rainFar: 1, curtains: 1, skyLight: 0.85, hazeOf: 0.0040, wet: 1, cloudColor: [0.30, 0.34, 0.40] }
const LATE: Mood = { ...SLATE, sunAt: [0.52, -0.80, 0.20], sunColor: [5.0, 3.0, 1.35], skyHigh: [0.14, 0.25, 0.46], skyLow: [0.70, 0.60, 0.48], frontUp: 0.16, rainFar: 0.35, skyLight: 0.6, wet: 0.7 }
const mixMood = (a: Mood, b: Mood, u: number): Mood => (u <= 0 ? a : u >= 1 ? b : Object.fromEntries(Object.entries(a).map(([k, v]) => { const w = (b as never as Record<string, number | V3>)[k]!; return [k, typeof v === 'number' ? lerp(v, w as number, u) : (v as V3).map((x, i) => lerp(x, (w as V3)[i]!, u))] })) as never)
const DUSK: Mood = { ...SLATE, sunAt: [0.82, -0.44, 0.27], sunColor: [5.4, 2.7, 1.05], skyHigh: [0.05, 0.09, 0.20], skyLow: [0.40, 0.31, 0.30], skyLight: 0.42, bounce: [0.22, 0.13, 0.06], frontUp: 0.10, frontDark: [0.015, 0.022, 0.036], frontPale: [0.10, 0.11, 0.14], hazeOf: 0.0022 }
const NIGHT: Mood = { ...STORM, sunAt: [0.80, -0.50, 0.25], sunColor: [0.9, 0.62, 0.42], skyHigh: [0.04, 0.06, 0.10], skyLow: [0.16, 0.17, 0.20], skyLight: 0.55, frontDark: [0.012, 0.016, 0.024], frontPale: [0.06, 0.07, 0.09] }
/** The sun comes under the front from the east side: gold on one wall, and the other one in shade, under a dark sky. */
const EVE: Mood = { ...SLATE, sunAt: [0.84, -0.36, 0.32], sunColor: [5.0, 2.6, 1.0], skyHigh: [0.06, 0.09, 0.17], skyLow: [0.28, 0.23, 0.23], frontUp: 0.08, frontDark: [0.012, 0.017, 0.028], frontPale: [0.085, 0.090, 0.108], shelf: 0.5, skyLight: 0.72, bounce: [0.24, 0.15, 0.07], hazeOf: 0.0016, sunGlow: 1, curtains: 0.8, pudLow: 0.03, rainFar: 0.2, wet: 0 }
/** For things near: the sun along the wall, so that each grain has a shadow. */
export const RAKE = { ...EVE, sunAt: [0.10, -0.93, 0.34] as V3, sunColor: [4.2, 2.0, 0.75] as V3, skyLight: 0.55 }
const HOURS: readonly (readonly [at: number, mood: Mood, over: number])[] = [[-9, GOLD, 1], [cue('land 10', -0.5), EVE, 0.01], [opens('step'), { ...EVE, sunAt: [0.86, -0.36, 0.25], skyLight: 0.6 }, 0.01], [cue('rate 0'), NIGHT, 1.0], [cue('rate 4 end', -0.76), HIGH, 0.01], [cue('rate 6'), NIGHT, 0.2], [opens('floor'), RAIN, 0.5], [opens('recap'), { ...EVE, sunAt: [-0.86, 0.10, 0.30], sunColor: [5.2, 2.7, 1.05], skyLight: 0.62, skyLow: [0.26, 0.20, 0.19], frontUp: 0.05 }, 0.01]]
export function mood(t: number): Mood { let m = HOURS[0]![1]; for (const [at, next, over] of HOURS.slice(1)) { const u = smoothstep(clamp((t - at + over / 2) / over)); if (u <= 0) break; m = mixMood(m, next, u) } return m }

// ── A frame ─────────────────────────────────────────────────────────────────
export function pictureAt(pictures: readonly Pic[], t: number): number { let i = 0; while (i + 1 < pictures.length && t >= pictures[i + 1]!.at!) i++; return i }
interface Frame { t: number; ask: Asked; nodes: Node[]; front: Node[] }
/** What the painter asks for at a time, and what it draws over it. */
export function framer(pictures: readonly Pic[]): (t: number) => Frame {
    const made = new Map<number, Frame>()
    return (t) => {
        const old = made.get(t)
        if (old) return old
        const pic = pictures[pictureAt(pictures, t)]!, ask = blank()
        asked.now = pic.set === 'canyon' ? ask : null
        const nodes = pic.back?.(t) ?? [], front = pic.front?.(t) ?? [], one = { t, ask, nodes, front }
        asked.now = null
        if (made.size > 24) made.delete(made.keys().next().value!)
        made.set(t, one)
        return one
    }
}
const NONE: View = { az: 18.6, el: 9, k: 34, a: 16, b: 12, z: 0, x: 0, y: 200 }
export function cameraOf(v: View): ShaderCamera { const c = Math.PI / 180, el = Math.min(v.el, 89.4) * c, far = eyeFar(v), W = [-Math.sin(v.az * c) * Math.cos(el), Math.cos(v.az * c) * Math.cos(el), -Math.sin(el)] as const, z = up(v.z); return { eye: [v.a - W[0] * far, v.b - W[1] * far, z - W[2] * far], target: [v.a, v.b, z], lens: v.k * far, center: [v.x, v.y], aperture: far * 0.0016, focus: far } }
export const WORDS = ['−381.6', '−133', '+100', '1 What does it change?', '2 Which way?', '3 How far?', '0.05', '0.2', 'GRADIENT', 'DESCENT', '0', '3.6', '0 minutes', 'prediction = weight 1 × minutes + weight 2', 'real 79: too low by 79', 'second: too low by 54', '79', '54', '13.9', '29'] as const
export const wordAt = (w: (typeof WORDS)[number]): number => WORDS.indexOf(w)
const t_ = (s: string, size: number, color = '#f4f6fb') => text(s, { size, font: 'sans', weight: 700, color, anchor: 'center', align: 'center' })
/** The two numbers on the face of the block. One unit is 200 pixels. */
function faceOf(ask: Asked): Node {
    const g = new Node(), one = ask.cubes[0], K = 400
    g.add(rect(K * 1.02, K * 0.76, { fill: '#00000001', stroke: null }))
    if (!one) return g
    const v = ask.view, px = v ? one[3] * v.k : 0, show = px > 84 && ask.face
    ;(ask.pair ?? [one[0], one[1]]).forEach((n, i) => { const value = Math.abs(n) < 0.005 ? 0 : n, x = (i - 0.5) * 0.46 * K, u = Math.min(1, Math.abs(value) / 4) * 0.85; g.add(rect(0.43 * K, 0.37 * K, { fill: radialGradient([x * 0, 0], 0.26 * K, [[0, mixHex('#12161d', value > 0 ? C.plus : C.minus, u)], [1, mixHex('#07090c', value > 0 ? C.plus : C.minus, u * 0.75)]]), stroke: null }).at(x, 0.05 * K)); if (show) { const s = said(value, Math.abs(value) < 1 || Math.abs(value - 19.08) < 0.0001 || Math.abs(value - 6.65) < 0.0001 ? 2 : 1), z = Math.min(100, 300 / s.length), hot = value > 0 && u > 0.5; g.add(rect(z * 2.4, z * 2.2, { fill: radialGradient([0, 0], z * 1.15, [[0, hot ? '#00000000' : '#d8b98a30'], [1, '#d8b98a00']]), stroke: null }).at(x, 0.05 * K), t_(s, z, hot ? '#150a02' : '#f6f2e6').at(x, 0.05 * K + z * 0.02 + 0.03 * K * ask.names)) } if (ask.names > 0.01) g.add(t_(i === 0 ? 'weight 1' : 'weight 2', 31, '#f2e6cc').at(x, 0.05 * K - 0.128 * K).opacity(ask.names)) })
    return g
}
/** A page of paper: 1000 pixels are its width. */
function pageOf(ask: Asked, i: number): Node { const g = new Node(), p = ask.pages[i]; g.add(rect(1000, 1000 * (p ? p.half[1] / p.half[0] : 1), { fill: '#00000001', stroke: null })); if (p) g.add(p.draw()); return g }
// ── Sparks, stones and dust ─────────────────────────────────────────────────
const N = 420, rnd = seededRandom(11), seeds = Array.from({ length: N }, () => [rnd(), rnd(), rnd(), rnd()] as const)
/** The places of sparks or of broken stone at this time: they fly, and fall by their weight. */
function sparksOf(a: Asked, kind: 'sparks' | 'stone'): V3[] {
    const list = a.bursts.filter((b) => b.kind === kind && b.since >= 0 && b.since < 1.7), out: V3[] = []
    for (let i = 0; i < N; i++) { const b = list[i % Math.max(1, list.length)], [p, q, r, s] = seeds[i]!; if (!b) { out.push([0, 0, -900]); continue } const life = 0.5 + 1.1 * r, u = b.since; if (u > life) { out.push([0, 0, -900]); continue } const way = b.way ?? [0, 0, 1], v = b.size * (0.6 + 2.4 * q), an = p * 6.283, g = b.size * 3.2; out.push([b.at[0] + (way[0] * 1.2 + Math.cos(an) * 0.9 * s) * v * u, b.at[1] + (way[1] * 1.2 + Math.sin(an) * 0.9 * s) * v * u, b.at[2] + (way[2] * 1.3 + 0.5 * s) * v * u - g * u * u]) }
    return out
}
const sizesOf = (a: Asked, k: number): number => Math.min((a.bursts[0]?.size ?? 1) * 0.045 * k, 3.4 / (a.view?.k ?? 34))
/** Dust in soft balls. */
function dustOf(a: Asked): [number[], number[]][] {
    return dustOnly(a).flatMap((b, j) => Array.from({ length: 6 }, (_, i): [number[], number[]] => { const [p, q, r] = seeds[(i + j * 7) % N]!, u = b.since, k = 1 - Math.exp(-u * 2.2); return [[b.at[0] + (p - 0.5) * 3.2 * b.size * k, b.at[1] + (q - 0.5) * 3.2 * b.size * k, b.at[2] + b.size * (0.15 + 0.7 * r * k)], [0.55 * Math.min(1, u * 8) * Math.max(0, 1 - u / 2.4), i * 3.1 + j]].map((v, n) => (n === 0 ? [...v, b.size * (0.35 + 1.0 * k)] : v)) as [number[], number[]] })).concat(a.bursts.filter((b) => b.kind === 'cloud').map((b, i): [number[], number[]] => [[...b.at, b.size], [b.a ?? 0.8, b.since + i * 2.7, 1]])).slice(-60)
}
function dustOnly(a: Asked) { return a.bursts.filter((b) => b.kind === 'dust' && b.since >= 0 && b.since < 2.4) }
export function canyonNode(frame: (t: number) => Frame, name: string): Node {
    const A = <T>(f: (a: Asked, t: number) => T) => (t: number) => f(frame(t).ask, t), moodAt = (t: number): Mood => { const own = frame(t).ask.mood, m = mood(t); return own ? { ...m, ...own } as Mood : m }, M = (f: (m: Mood) => number | V3) => (t: number) => f(moodAt(t)) as never, V = (f: (v: View, a: Asked) => number) => A((a) => f(a.view ?? NONE, a)), list = (all: readonly (readonly number[])[], none: readonly number[]) => (all.length ? all.map((x) => [...x]) : [[...none]]) as never
    const zoomed = (v: View) => Math.max(1, 30 / v.k)
    return shader({
        name: `canyon ${name}`, glsl: CANYON_GLSL, camera: (t) => cameraOf(frame(t).ask.view ?? NONE), samples: { film: 16, draft: 4, most: 32 }, mostLight: 9, vignette: 0.22, grain: 0.03, glare: 0.05,
        uniforms: {
            sunAt: (t: number) => ((frame(t).ask.view?.el ?? 0) > 80 ? [0.45, -0.40, 0.80] : moodAt(t).sunAt) as never, sunColor: (t: number) => moodAt(t).sunColor.map((c) => c * (1 + 0.0 * clamp(((frame(t).ask.view?.el ?? 0) - 78) / 8))) as never, skyHigh: M((m) => m.skyHigh), skyLow: M((m) => m.skyLow), frontDark: M((m) => m.frontDark), frontPale: M((m) => m.frontPale), frontUp: M((m) => m.frontUp), shelf: M((m) => m.shelf), rainFar: M((m) => m.rainFar), bounce: M((m) => m.bounce), skyLight: (t: number) => moodAt(t).skyLight * (1 - 0.15 * clamp(((frame(t).ask.view?.el ?? 0) - 78) / 8)), hazeOf: (t: number) => moodAt(t).hazeOf * (frame(t).ask.section ? 0.35 : 1) / zoomed(frame(t).ask.view ?? NONE), hazeFrom: V((v) => eyeFar(v) * (v.el > 60 ? 4 : 0.9)), wet: M((m) => m.wet), cloudColor: M((m) => m.cloudColor),
            rimHigh: V((v, a) => (a.rim > 0 ? a.rim : a.section || v.el > 50 || v.z > 12000 ? 1e9 : v.k > 100 ? 25 : 16.5)), rimWave: V((v, a) => (a.rim > 0 ? a.rim / 60 : a.section || v.el > 50 || v.z > 12000 ? 0 : 1)), seamWide: V((v) => Math.max(0.045, (v.el > 55 ? 0.9 : 1.5) / v.k)), rimUp: A((a) => a.rimUp), puddles: A((a) => (a.rise >= 0 || a.box ? 1 : 0)), sunny: A((a) => a.sunny), slotLight: A((a) => a.slot), sunGlow: M((m) => m.sunGlow), curtains: M((m) => m.curtains), pudLow: M((m) => m.pudLow), carves: A((a) => list(a.carves.map(([x, y, z, w]) => [x, y, z, w]), [0, 0, 1, 0])), carves2: A((a) => list(a.carves.map(([, , , , l, d, q]) => [l, d, q]), [0, 0, 0])), rods: A((a) => list(a.rods.map(([x0, x1, y, r]) => [x0, x1, y, r]), [0, 0, 0, 0])), rods2: A((a) => list(a.rods.map(([, , , , f, b, h, u]) => [f, b, h, u]), [0, 0, 0, 1])), pages: A((a) => list(a.pages.map((q) => [...q.at, q.yaw]), [0, 0, 0, 0])), pages2: A((a) => list(a.pages.map((q) => [...q.half, q.tilt]), [0, 0, 0])), voidOn: A((a) => a.empty), skySpin: V((v) => (Math.cos(v.az * Math.PI / 180) < -0.2 ? 1 : 0)), quietAt: A((a) => [...a.quiet] as never), quietWay: A((a) => [...a.quietWay] as never), bedAmp: V((v) => (v.el > 60 ? 0.22 : 1)), faceShade: A((a) => (a.section ? 0 : 1)), rods3: A((a) => (a.rods.length ? a.rods.map((q) => q[8] ?? q[3]) : [0]) as never), chunks: A((a) => list(a.chunks.map(([x, y, z, k]) => [x, y, z, k]), [0, 0, 0, 0])), chunks2: A((a) => list(a.chunks.map(([, , , , q, w]) => [q, w]), [0, 0])), craters: A((a) => list(a.craters.map((q) => [...q]), [0, 0, 0, 0])), trees: A((a) => list(a.trees.map((q) => [...q]), [0, 0, 0, 0])),hillsOn: A((a) => a.hills), wheelTurn: A((a) => a.wheel.turn), wheelWord: A((a) => a.wheel.word), wheelLit: A((a) => a.wheel.lit), seamStep: A((a) => a.seams), seamOn: V((v, a) => (a.section ? 0.4 : v.el > 55 ? 0.8 : 1)), grain: V((v) => Math.max(0.02, Math.min(8, 60 / v.k) ** (v.k > 60 ? 0.6 : 1))), zoomed: V(zoomed), crustOf: V((v) => Math.min(0.34 * Math.max(1, 30 / v.k), 11 / v.k)), bedOn: V((v) => clamp(1.15 - v.k / 260, 0.25, 1)), postWide: V((v) => 5.5 / v.k), blockYaw: V((v, a) => a.yaw !== null ? a.yaw * Math.PI / 180 : v.az * Math.PI / 180 + (v.el > 30 && v.el < 60 ? -0.1 : 0)), planksLit: A((a) => a.lit), blockRoll: A((a) => a.roll), cloudOn: A((a) => a.cloud), deckZ: A((a) => a.deck), baseZ: A((a) => (a.box && !a.section ? up(a.box.low) : -1e5)),
            cuts: A((a) => (a.section ? [[-0.3194, 0.9476, -0.3194 * 13.8889 + 0.9476 * 29, 1]] : a.box && a.box.b0 >= -20 && (a.view?.el ?? 90) < 60 ? [[0, 1, a.box.b0, 1]] : [[0, 1, 0, 0]]) as never),
            cubes: A((a) => list(a.cubes.map(([x, y, z, s]) => [x, y, z, s]), [0, 0, 0, 0])), cubes2: A((a) => list(a.cubes.map(([, , , , w, f]) => [w, f]), [0, 0])),
            planks: A((a) => list(a.planks.map(([x, y, z, long]) => [x, y, z, long]), [0, 0, 0, 1])), planks2: A((a) => list(a.planks.map(([, , , , s, w, warm, n]) => [s, w, warm, n]), [0, 0, 0, 0])),
            riseOn: A((a) => (a.rise >= 0 ? 1 : 0)), riseTime: A((a) => Math.max(0, a.rise)), waveFrom: [0, 0], spotAt: [0, 0], lightOn: A((a) => 1 - a.dark), lampOn: A((a) => a.lamp), lampAt: A((a) => a.lampAt.slice(0, 3) as never), lampReach: A((a) => a.lampAt[3]), litZ: A((a) => (a.litLoss < 0 ? -9 : up(a.litLoss))), flash: A((a) => a.flash),
            rings: A((a) => list(a.bursts.filter((b) => b.kind === 'stone' && b.since >= 0 && b.since < 1.6).slice(0, 3).map((b) => [...b.at, b.since + 0.001]), [0, 0, 0, 0])),
            balls: A((a) => list(dustOf(a).map((d) => d[0]!), [0, 0, -99, 0.1])), balls2: A((a) => list(dustOf(a).map((d) => [d[1]![0]!, d[1]![1]!, d[1]![2] ?? 0]), [0, 0, 0])),
            posts: A((a) => list(a.posts.map(([x, y, l, s]) => [x, y, up(l), s]), [0, 0, 0, 0])), plates: A((a) => list(a.stones.map(([x, y, z, n]) => [x, y, z, n]), [0, 0, 0, 0])), plates2: A((a) => list(a.stones.map(([, , , , w, l, r, g]) => [w, l, r, g]), [0, 0, 0, 0])),
        },
        points: { sparks: { at: A((a) => sparksOf(a, 'sparks')) as never, color: '#ffc46a', strength: 8, size: A((a) => sizesOf(a, 0.75)) as never }, stones: { at: A((a) => sparksOf(a, 'stone')) as never, color: '#8a6a3c', strength: 0.5, size: A((a) => sizesOf(a, 1.6)) as never } },
        textures: { name: letters([...WORDS], { font: 'sans', weight: 700 }), face: (t) => picture(faceOf(frame(t).ask), { width: 1.02, texels: 640 }), pageA: (t) => picture(pageOf(frame(t).ask, 0), { width: 2, texels: 900 }), pageB: (t) => picture(pageOf(frame(t).ask, 1), { width: 2, texels: 500 }) },
    })
}
export { dynamic, group }
