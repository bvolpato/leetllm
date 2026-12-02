// The window of the bus as one picture of the film: the state of both panes, the camera, the sign, and what it sees.
import { letters, shader, type ShaderNode, type ShaderNumbers, type ShaderOptions, type Vec } from 'vizmatic/stage'
import { MEAN, places } from './model'
import { streetLights } from './lights'
import { CITY, HH, PLAIN, WALL, glass } from './pane'

type T<V> = V | ((t: number) => V)
export interface BusWindow {
    camera: ShaderOptions['camera']
    a: T<ShaderNumbers>
    b?: T<ShaderNumbers>
    /** Where the middle of the other pane is, in places to the right of ours. 99 takes it away. */
    shift?: T<number>
    /** The other pane turns over around its middle: pi shows it from behind. */
    turnB?: T<number>
    /** How far the window goes on to the right of our pane. */
    wide?: T<number>
    wideL?: T<number>
    /** 0 nothing, 1 cat, 2 flower, 3 fish: the roll stands between them while it turns. */
    sign?: T<number>
    signOn?: T<number>
    signZ?: number
    /** The tubes of the bus, the street, and a sign of the street that comes on. */
    lamp?: T<number>
    city?: T<number>
    neon?: T<number>
    /** 1: our line where the other pane has none is dull green, and their line alone is a thin edge of water. alone: how bright it is. */
    rest?: T<number>
    alone?: T<number>
    /** The water at the edge of a line stays when the mist is gone. */
    rimKeep?: T<number>
    /** The true line over all: its picture is in b. */
    truth?: T<number>
    /** How much of our line shines through the mist of the other pane. */
    leak?: T<number>
    /** The beams through both panes. */
    blaze?: T<number>
    drive?: T<number>
    blur?: T<number>
    /** Where the neon of the street is, as slopes: what the camera sees behind the middle of the glass. */
    cityAt?: T<[number, number]>
    /** Breath on dry glass: x, z, how far the mist has come, how soft its edge is. 99 is mist everywhere. */
    fog?: T<[number, number, number, number]>
    /** A puff that passes over the mist: x, z, strength. */
    puff?: T<[number, number, number]>
    /** What it sees: its guess, how much we see of it, how wide a lamp is, and how out of focus the glass is. */
    guess?: T<ShaderNumbers>
    see?: T<number>
    lampR?: T<number>
    lampScale?: T<number>
    soften?: T<number>
    /** How far the foil of a new pane is peeled off. 99 is no foil. */
    peel?: T<number>
    /** A steel pole: x, y, how thick, how soft. And the back of a seat: x, y, z of its top, how soft. */
    pole?: [number, number, number, number]
    seat?: [number, number, number, number]
    exposure?: T<number>
    samples?: ShaderOptions['samples']
    glsl?: string
    /** The whole GLSL, in place of all that is here. */
    whole?: string
    uniforms?: ShaderOptions['uniforms']
    textures?: ShaderOptions['textures']
    points?: ShaderOptions['points']
    name?: string
}
export type { Vec }
const word = (w: string) => letters(w, { font: 'sans', weight: 700, size: 3.6, tracking: 0.16, detail: 1024 })
let made: Record<string, ReturnType<typeof word>> | undefined
const WORDS = () => made ??= { wordCat: word('CAT'), wordFlower: word('FLOWER'), wordFish: word('FISH') }
export const BODY = `
vec3 light(Ray ray) {
    vec4 f = front(ray);
    if (truth > 0.001) { vec2 tp = meet(ray, 0.0).xz; float tk = inkB(tp), tb = smoothstep(0.28, 0.46, tk) * smoothstep(0.68, 0.52, tk), ti = smoothstep(0.44, 0.60, tk); return wall(ray) * (1.0 - 0.20 * truth) + vec3(0.55, 0.95, 0.80) * (tb * 0.34 + ti * 0.015) * truth; }
    return f.w > 0.995 ? f.rgb : (wall(ray) + beams(meet(ray, 0.0).xz, random(1))) * (1.0 - f.w) + f.rgb;
}`
export function busWindow(o: BusWindow): ShaderNode {
    return shader({
        name: o.name ?? 'window', camera: o.camera, samples: o.samples ?? 16, shutter: 1 / 60, exposure: o.exposure ?? 1.5, glare: 0.10, vignette: 0.35, grain: 0.06,
        uniforms: {
            turnB: o.turnB ?? 0, shift: o.shift ?? 99, wide: o.wide ?? 60, wideL: o.wideL ?? 60, signAt: o.sign ?? 1, signOn: o.signOn ?? 1, signZ: o.signZ ?? HH + 7.4, lampBus: o.lamp ?? 1, cityOn: o.city ?? 1, neonOn: o.neon ?? 0, blaze: o.blaze ?? 0, leak: o.leak ?? 0, rest: o.rest ?? 0, alone: o.alone ?? 1, rimKeep: o.rimKeep ?? 0, truth: o.truth ?? 0,
            drive: o.drive ?? ((t: number) => t * 0.006), blur: o.blur ?? 1, cityAt: o.cityAt ?? [0, 0], fog: o.fog ?? [0, 0, 99, 6], puff: o.puff ?? [0, 0, 0], see: o.see ?? 0, lampR: o.lampR ?? 0.62, lampScale: o.lampScale ?? 1, soften: o.soften ?? 0, peel: o.peel ?? 99, pole: o.pole ?? [0, 0, 1, 0], seat: o.seat ?? [0, -30, 0, 0], ...o.uniforms,
        },
        textures: { ...streetLights(), paneA: o.a, paneB: o.b ?? o.a, guess: o.guess ?? places(MEAN), ...WORDS(), ...o.textures },
        ...(o.points ? { points: o.points } : {}),
        glsl: o.whole ?? CITY + glass('A') + glass('B') + PLAIN + WALL + (o.glsl ?? BODY),
    })
}
