// The renderer of night.c for a film: one picture for each moment, as a node of the stage.
import { Node, dynamic, rect, type Mesh3D, type Pose3D, type Vec3 } from 'vizmatic/stage'
import { WASM } from './night.wasm'

interface Exports {
    memory: WebAssembly.Memory
    alloc(size: number): number
    uniforms(): number
    materials(): number
    frame_size(w: number, h: number, ss: number): number
    land_grids(near: number, n1: number, h1: number, far: number, n2: number, h2: number, sink: number, n3: number, h3: number, way: number, n4: number, h4: number): void
    bake_land(nA: number, halfA: number, nB: number, halfB: number, snowline: number): void
    bake_tiles(): void
    bake_moon(slot: number, x: number, y: number, z: number, n: number, sink: number): void
    ground(x: number, y: number, morph: number): number
    bare(x: number, y: number): number
    begin(x: number, y: number, z: number, reach: number): void
    prints(at: number, count: number, x: number, y: number): void
    draw_land(q: number, ratio: number, far: number): void
    draw(p: number, n: number, shade: number, uv: number, nv: number, i: number, ni: number, m: number, mat: number, flags: number): void
    draw_fog(steps: number, lampSteps: number, far: number): void
    shade(): void
    glows(at: number, count: number, soft: number): void
    lamps(at: number, count: number, half: number): void
    finish(): void
    depth_at(x: number, y: number): number
}

const AT = {
    eye: 0, right: 3, up: 6, forward: 9, focal: 12, cx: 13, cy: 14, time: 15, lamp: 16, lampPower: 19, lampColor: 20, moon: 24, moonPower: 27, moonColor: 28, moonShade: 31,
    skyLight: 32, groundLight: 35, fog: 38, fogTop: 39, fogSoft: 40, fogNoise: 41, fogColor: 42, fogScale: 45, haze: 46, hazeHeight: 47, zenith: 48, horizon: 51, stars: 54, disc: 55, discPower: 56, clouds: 57,
    exposure: 58, saturation: 59, contrast: 60, bloom: 61, vignette: 62, grain: 63, sink: 64, snow: 65, blades: 66, blade0: 67, focus: 102, blur: 103, lampShade: 104, lampFog: 105, phase: 106, fogMoon: 107, wind: 108, sunny: 110,
    sparkle: 112, starTurn: 114, starsMore: 115, tintLow: 116, tintHigh: 119, lightMap: 122, fogGlow: 123, fogBump: 125, moonMap: 126, contour: 128, starTrail: 139,
} as const

/** The air, the lights and the film stock of a shot. */
export interface Air {
    moon: Vec3; moonPower: number; moonColor: Vec3; moonShade: number; /** Which of the baked shadows of the land goes with this light. */ moonMap: number
    skyLight: Vec3; groundLight: Vec3
    fog: number; fogTop: number; fogSoft: number; fogNoise: number; fogColor: Vec3; fogScale: number; fogMoon: number; fogBump: number; fogGlow: number
    haze: number; hazeHeight: number
    zenith: Vec3; horizon: Vec3; stars: number; starTurn: number; starsMore: number; /** How long a star leaves its light, in radians. */ starTrail: number; disc: number; discPower: number; clouds: number; sunny: number
    exposure: number; saturation: number; contrast: number; bloom: number; vignette: number; grain: number
    sink: number; snow: number; sparkle: number; lightMap: number
    wind: readonly [number, number]; lampFog: number; phase: number
    tintLow: Vec3; tintHigh: Vec3
}
export interface Camera3 { eye: Vec3; target: Vec3; lens: number; roll?: number; center?: readonly [number, number] }
export interface Blade { from: readonly [number, number]; to: readonly [number, number]; width: number; color: Vec3 }
export interface Solid { mesh: number; pose: Pose3D; material: number; flags?: number }
export interface Frame3 {
    camera: Camera3
    air: Air
    lamp?: { at: Vec3; power: number; color?: Vec3; shade?: boolean } | null
    solids?: readonly Solid[]
    /** Where the solids are that throw a shadow in the moon, and how far around it. */
    focus?: { at: Vec3; reach: number }
    prints?: { list: readonly number[]; at: readonly [number, number] } | null
    blades?: readonly Blade[]
    /** Lines of equal height, from `low` to `high`, with `step` metres between them, within `reach` of the ravine. */
    contours?: { low: number; high: number; step: number; width: number; power: number; top: Vec3; bottom: Vec3; reach: number } | null
    /** x, y, z, size, r, g, b, least pixels for each. */
    glows?: Float32Array | readonly number[]
    /** x, y, reach, r, g, b for each, and half of the width of the map. */
    lamps?: { list: Float32Array; half: number } | null
    blur?: { at: number; amount: number } | null
    fogSteps?: number
    lampSteps?: number
    far?: number
    /** Draw no land: a shot of a thing. */
    land?: boolean
}

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
/** NIGHT_SIZE=0.5 draws at half of the size, for a look at motion. */
const SIZE = Number(env['NIGHT_SIZE'] ?? 1)
export const WIDE = Math.round(1920 * SIZE / 4) * 4, TALL = Math.round(1080 * SIZE / 4) * 4

export class Night {
    readonly ex: Exports
    private readonly u: number
    private readonly rgba: number
    private scratch = 0
    private scratchSize = 0
    private readonly pose: number
    private readonly meshes: { p: number; n: number; s: number; uv: number; i: number; nv: number; ni: number }[] = []
    private readonly mats = new Map<string, number>()
    private matCount = 1
    constructor() {
        const bytes = Uint8Array.from(atob(WASM), (ch) => ch.charCodeAt(0))
        this.ex = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports as unknown as Exports
        this.u = this.ex.uniforms()
        this.rgba = this.ex.frame_size(WIDE, TALL, 2)
        this.pose = this.ex.alloc(48)
    }
    f32(at: number, count: number) { return new Float32Array(this.ex.memory.buffer, at, count) }
    give(values: ArrayLike<number>): number { const at = this.ex.alloc(values.length * 4); this.f32(at, values.length).set(values); return at }
    bytes(values: Uint8Array): number { const at = this.ex.alloc(values.length); new Uint8Array(this.ex.memory.buffer, at, values.length).set(values); return at }
    /** Put a mesh in the memory of the renderer. The shade is from 0 to 1 for each point: it makes the color darker. */
    mesh(mesh: Mesh3D, shade?: ArrayLike<number>, uv?: ArrayLike<number>): number {
        const ni = mesh.i.length, i = this.ex.alloc(ni * 4)
        new Uint32Array(this.ex.memory.buffer, i, ni).set(mesh.i)
        const p = this.give(mesh.p), n = this.give(mesh.n), s = shade ? this.give(shade) : 0, t = uv ? this.give(uv) : 0
        return this.meshes.push({ p, n, s, uv: t, i, nv: mesh.p.length / 3, ni }) - 1
    }
    /** New points for a mesh that bends. */
    bend(id: number, p: Float32Array, n: Float32Array): void {
        const m = this.meshes[id]!
        this.f32(m.p, p.length).set(p)
        this.f32(m.n, n.length).set(n)
    }
    material(o: { color: Vec3; rough?: number; shine?: number; metal?: number; wrap?: number; glow?: number; fuzz?: number; snow?: number; relief?: number; /** Creases and threads, for a mesh with a uv in metres. */ cloth?: number }): number {
        const key = JSON.stringify(o), old = this.mats.get(key)
        if (old !== undefined) return old
        const id = this.matCount++
        if (id > 60) throw new Error('night: 60 materials at most')
        this.f32(this.ex.materials() + id * 48, 12).set([...o.color, o.rough ?? 0.7, o.shine ?? 0.1, o.metal ?? 0, o.wrap ?? 0.08, o.glow ?? 0, o.fuzz ?? 0, o.snow ?? 0, o.relief ?? 0, o.cloth ?? 0])
        this.mats.set(key, id)
        return id
    }
    private room(count: number): number {
        if (count > this.scratchSize) { this.scratchSize = count * 2; this.scratch = this.ex.alloc(this.scratchSize * 4) }
        return this.scratch
    }
    picture(f: Frame3, time: number): { width: number; height: number; data: Uint8ClampedArray } {
        const { ex } = this, u = this.f32(this.u, 512), put = (at: number, v: number | readonly number[]) => { if (typeof v === 'number') u[at] = v; else u.set(v, at) }
        const { air } = f, low = f.land === false ? -1e9 : ex.ground(f.camera.eye[0], f.camera.eye[1], air.sink) + 0.28
        // The eye stays over the land.
        const c: Camera3 = f.camera.eye[2] >= low ? f.camera : { ...f.camera, eye: [f.camera.eye[0], f.camera.eye[1], low] }, view = viewOf(c)
        put(AT.eye, c.eye); put(AT.right, view.right); put(AT.up, view.up); put(AT.forward, view.forward)
        put(AT.focal, c.lens * SIZE); put(AT.cx, (c.center?.[0] ?? 0) * SIZE); put(AT.cy, (c.center?.[1] ?? 0) * SIZE); put(AT.time, time)
        for (const key of Object.keys(air) as (keyof Air)[]) put(AT[key], air[key] as number | readonly number[])
        put(AT.lamp, f.lamp?.at ?? [0, 0, 0]); put(AT.lampPower, f.lamp?.power ?? 0); put(AT.lampColor, f.lamp?.color ?? LAMP); put(AT.lampShade, f.lamp && f.lamp.shade !== false ? 1 : 0)
        put(AT.blades, f.blades?.length ?? 0)
        f.blades?.forEach((b, k) => put(AT.blade0 + k * 8, [...b.from, ...b.to, b.width, ...b.color]))
        const q = f.contours
        put(AT.contour, q ? [q.power, q.low, q.high, q.step, q.width, ...q.top, ...q.bottom] : [0])
        put(140, q?.reach ?? 0)
        put(AT.focus, f.blur?.at ?? 10); put(AT.blur, (f.blur?.amount ?? 0) * SIZE)
        const focus = f.focus ?? { at: f.lamp?.at ?? c.target, reach: 4 }
        ex.begin(...focus.at, focus.reach)
        if (f.prints) { const at = this.room(f.prints.list.length); this.f32(at, f.prints.list.length).set(f.prints.list); ex.prints(at, f.prints.list.length / 6, ...f.prints.at) }
        for (const s of f.solids ?? []) {
            const m = this.meshes[s.mesh]!
            this.f32(this.pose, 12).set(s.pose)
            ex.draw(m.p, m.n, m.s, m.uv, m.nv, m.i, m.ni, this.pose, s.material, s.flags ?? 0)
        }
        if (f.land !== false) ex.draw_land(5, 1.015, f.far ?? 2600)
        // Each frame has its own light map. A frame with no lamps clears it, so that no frame has the light of the one before it.
        const few = f.lamps ?? { list: new Float32Array(0), half: 1 }, at6 = this.room(few.list.length)
        this.f32(at6, few.list.length).set(few.list)
        ex.lamps(at6, few.list.length / 6, few.half)
        ex.draw_fog(f.fogSteps ?? 20, f.lampSteps ?? 9, 1400)
        ex.shade()
        if (f.glows?.length) {
            const at = this.room(f.glows.length), g = this.f32(at, f.glows.length)
            g.set(f.glows)
            for (let k = 7; k < g.length; k += 8) g[k]! *= SIZE
            ex.glows(at, f.glows.length / 8, 0.25)
        }
        ex.finish()
        return { width: WIDE, height: TALL, data: new Uint8ClampedArray(ex.memory.buffer, this.rgba, WIDE * TALL * 4).slice() }
    }
    ground(x: number, y: number, sink = 0): number { return this.ex.ground(x, y, sink) }
}
export const LAMP: Vec3 = [1, 0.43, 0.115]

export function viewOf(c: Camera3) {
    const f0: Vec3 = [c.target[0] - c.eye[0], c.target[1] - c.eye[1], c.target[2] - c.eye[2]], fl = Math.hypot(...f0), forward: Vec3 = [f0[0] / fl, f0[1] / fl, f0[2] / fl]
    let rx = forward[1], ry = -forward[0]
    const rl = Math.hypot(rx, ry) || 1
    rx /= rl; ry /= rl
    const r: Vec3 = [rx, ry, 0], up: Vec3 = [ry * forward[2], -rx * forward[2], rx * forward[1] - ry * forward[0]], k = Math.cos(c.roll ?? 0), s = Math.sin(c.roll ?? 0)
    return {
        forward,
        right: [r[0] * k + up[0] * s, r[1] * k + up[1] * s, r[2] * k + up[2] * s] as Vec3,
        up: [up[0] * k - r[0] * s, up[1] * k - r[1] * s, up[2] * k - r[2] * s] as Vec3,
    }
}
/** Where a place is on the stage, and the pixels of one metre there. Null behind the eye. */
export function project(c: Camera3, p: Vec3): { x: number; y: number; depth: number; scale: number } | null {
    const v = viewOf(c), q: Vec3 = [p[0] - c.eye[0], p[1] - c.eye[1], p[2] - c.eye[2]], d = q[0] * v.forward[0] + q[1] * v.forward[1] + q[2] * v.forward[2]
    if (d < 0.05) return null
    const k = c.lens / d
    return { x: (c.center?.[0] ?? 0) + (q[0] * v.right[0] + q[1] * v.right[1] + q[2] * v.right[2]) * k, y: (c.center?.[1] ?? 0) - (q[0] * v.up[0] + q[1] * v.up[1] + q[2] * v.up[2]) * k, depth: d, scale: k }
}

/** A node that shows the picture of each moment. The picture is made when a painter reads it, so a check of the layout costs nothing. */
export function nightNode(night: () => Night, frame: (t: number) => Frame3 | null): Node {
    type Lazy = { width: number; height: number; readonly data: Uint8ClampedArray }
    let now = 0, last: { t: number; pixels: Lazy } | null = null
    const make = (t: number): Lazy => {
        let data: Uint8ClampedArray | null = null
        return { width: WIDE, height: TALL, get data() { if (!data) { const f = frame(t); data = f ? night().picture(f, t).data : new Uint8ClampedArray(WIDE * TALL * 4) } return data } }
    }
    const picture = rect(1920, 1080, { fill: '#000000', stroke: null })
    picture.rawOps = function (matrix, alpha, ops, blend) {
        if (last?.t !== now) last = { t: now, pixels: make(now) }
        const { pixels } = last, [a, b, c, d, e, g] = matrix
        ops.push({ kind: 'image', image: { src: '', width: 1920, height: 1080, pixels }, matrix: [a, b, c, d, e - a * 960 - c * 540, g - b * 960 - d * 540], alpha, blend: blend ?? 'normal', node: this } as never)
    }
    return dynamic((t) => { now = t; return [picture] })
}
