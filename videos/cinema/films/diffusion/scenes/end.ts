import { group, type SceneFunction } from 'vizmatic/stage'
import { watchers } from '../lib/watcher'
import { busWindow } from '../lib/bus'
import { hundred, through } from '../lib/last'
import { HUNDRED, LIKE, MEAN, RUN, between, pane, paneAt, places, row } from '../lib/model'
import { breaths, fly, lin, mix, shots, soft } from '../lib/shot'
import { AFTER_B, drawn } from '../lib/strangers'
import { besideBus } from '../lib/street'

const WHO = [17, 32, 55, 36, 44, 40, 26, 57]
export const end: SceneFunction = (s, c) => {
    const start = c.start - 0.3, look = c.beats[1]!.start, chance = c.cue('By pure chance').start, lie_ = c.cue('already lie').start, more = c.cue('More than like').start, you = c.beats[2]!.start, face = c.cue('You have seen a face').start, scattered = c.beats[3]!.start, strangers = c.cue('Strangers taught').start, nobody = c.beats[4]!.start, everybody = c.beats[5]!.start
    const u = (i: number, t: number, t0: number, rate: number) => Math.min(1, 0.12 * i % 0.4 + (t - t0) * rate)
    const crowd = (t0: number, rate: number) => ({
        drawings: (t: number) => row(WHO.map((w, i) => drawn(AFTER_B[w]!, u(i, t, t0, rate) * 1.02))), count: WHO.length,
        tips: (t: number) => WHO.map((w, i) => { const p = AFTER_B[w]!.tip(u(i, t, t0, rate)); return [p[0], p[1], p[2], 1] as [number, number, number, number] }),
    })
    const cat50 = paneAt(RUN.A, 50), mist0 = paneAt(RUN.A, 0)
    const mark = (name: string, t: number) => s.at(t, () => c.mark(name))
    mark('hundred', chance + 0.1); mark('hundredEnd', lie_ - 0.1); mark('stay', lie_ + 0.3); mark('cloud', you); mark('crowd', strangers); mark('lastBreath', everybody + 0.1); mark('filmEnd', everybody + 3.6)
    const side_ = fly({ eye: [-20, -50, -5], target: [2.5, 0, 0.8], lens: 1640 }, { eye: [-27, -45, 1], target: [2.5, 0, 1], lens: 1640 }, start, look, soft)
    const cloud_ = fly({ eye: [-16, -44, -14], target: [2, 0, 2], lens: 1640 }, { eye: [-9, -50, -10], target: [3, 0, 1.5], lens: 1640 }, you - 0.2, scattered, soft)
    /** Which real cat lies over the drops: -1 is ours. A frame has one. */
    const back = you - 1.25
    const real = (time: number) => { const t = Math.floor(time * 30 + 0.5) / 30; return t < more + 0.05 || t >= back ? -1 : Math.min(LIKE.length - 1, Math.floor((t - more - 0.05) / (back - more - 0.05) * LIKE.length)) }
    shots(s, c, [
        // Both panes, from the side. The neon goes down.
        [start, () => group(busWindow({
            name: 'both', camera: side_, cityAt: [0.35, 0.02], drive: 1.4,
            a: cat50, b: paneAt(RUN.B, 50), shift: 0, wide: 105, rest: 1, alone: 0.35, neon: (t) => mix(0.52, 0, soft(t, start + 1.6, look)), blaze: (t) => mix(0.50, 0.0, soft(t, start + 1.2, look)), lamp: 0.7,
        }), watchers({ camera: side_, people: [{ at: [17, -12, -2], look: 0.3 }], rose: (t) => mix(1.0, 0.3, soft(t, start + 1.2, look)), green: 0.6 }))],
        // The mist again, before the first breath. Its hundred clearest drops.
        [look - 0.14, () => hundred({
            name: 'hundred', camera: fly({ eye: [9, -56, -6], target: [0.5, 0, 0.3], lens: 1640 }, { eye: [0, -43, 0.6], target: [0, 0, 0.6], lens: 1640 }, look - 0.2, more + 1, soft), cityAt: [-0.1, 0.06],
            a: mist0, city: (t) => mix(1, 0.22, soft(t, look, chance)), lamp: (t) => mix(1, 0.55, soft(t, look, chance)),
            // First what stays on our line. Then real cats over the same drops, one after the other: few stay. Then ours again.
            b: (t) => { const k = real(t); return k < 0 ? cat50 : pane(LIKE[k]!.ink, 0) },
            stay: (t) => { const k = real(t); return k < 0 ? HUNDRED.map((d) => d.on) : LIKE[k]!.on },
            lit: (t) => lin(t, chance + 0.1, lie_ - 0.1), keep: (t) => 0.93 * soft(t, lie_ + 0.2, lie_ + 1.4),
            real: (t) => (real(t) < 0 ? 0 : 1), ownLine: (t) => (real(t) < 0 ? (t < more ? 0.35 * soft(t, lie_ + 0.9, lie_ + 1.6) : 1.0 * soft(t, back - 0.05, back + 0.35)) : 0),
        })],
        // A face in a cloud: the average of all cats, as a breath on cold glass.
        [you - 0.14, () => group(busWindow({
            name: 'cloud', camera: cloud_, cityAt: [0.2, 0.25],
            a: cat50, fog: [0, 0, -40, 4], city: (t) => 0.75, lamp: 0.75,
            glsl: CLOUD, uniforms: { face: (t: number) => soft(t, face - 0.3, face + 1.6) }, textures: { cloudCat: pane(between(MEAN, RUN.guessA[6]!, 0.55), 0) },
        }), watchers({ camera: cloud_, people: [{ at: [17.5, -12, -8], look: 0.2, figure: { pose: (t: number) => ({ base: 'stand', head: [-0.30, 0.03 * Math.sin(t), 0.25] }) } }], rose: 0.5, green: 0.8 }))],
        // Chance, and strangers.
        [scattered - 0.14, () => busWindow({
            name: 'scatter', samples: 16, camera: fly({ eye: [13, -11, -4], target: [3, 0, 0], lens: 1500, aperture: 0.4 }, { eye: [4, -13, 2], target: [-3, 0, 2], lens: 1500, aperture: 0.4 }, scattered - 0.2, strangers, lin), cityAt: [-0.7, 0.05],
            a: (t) => paneAt(RUN.A, mix(14, 0, soft(t, scattered - 0.2, scattered + 1.4))),
        })],
        [strangers - 0.14, () => besideBus({
            camera: fly({ eye: [34, -40, 1], target: [30, 40, 0], lens: 1500 }, { eye: [22, -30, 0], target: [20, 40, 0], lens: 1500 }, strangers - 0.2, nobody, soft), ...crowd(strangers - 1.6, 0.26),
            uniforms: { busX: (t: number) => mix(6, 0, soft(t, strangers, nobody)), busHalf: 12 },
        })],
        // Nobody drew this cat: the other bus draws up behind the mist, and one sees it only in our line. Then the mist goes from the
        // rim inwards, and our line goes last, as a rim of water over the strangers who draw.
        [nobody - 0.14, () => through({
            name: 'last', camera: (t) => t < everybody - 0.1 ? fly({ eye: [3, -62, 1], target: [0, 0, 0.6], lens: 1640 }, { eye: [0, -53, 0.5], target: [0, 0, 0.6], lens: 1640 }, nobody - 0.2, everybody - 0.1, soft)(t) : fly({ eye: [0, -53, 0.5], target: [0, 0, 0.6], lens: 1640 }, { eye: [0, -45, 0.3], target: [0, 0, 0.5], lens: 1640 }, everybody - 0.1, everybody + 3.6, soft)(t),
            a: cat50, sign: 0, cityAt: [0, 0], ...crowd(everybody - 1.8, 0.20), busX: (t) => mix(-440, 0, soft(t, nobody + 0.5, everybody - 0.15)) + mix(-3, 5, lin(t, everybody, everybody + 4)),
            beside: 1, rimKeep: 1, uniforms: { busHalf: 5 },
            fog: (t) => [0, 0, t < everybody - 0.05 ? 99 : mix(46, 3, soft(t, everybody - 0.05, everybody + 2.0)), 13], lamp: (t) => mix(0.9, 0.6, soft(t, everybody, everybody + 2)),
        })],
    ], true)
    void breaths; void places
}
const CLOUD = `
vec3 light(Ray ray) {
    vec3 w = meet(ray, -2.0), a = meet(ray, 0.0);
    vec3 wallLight = wall(ray);
    float hole = sdRoundBox(w.xz, vec2(82.0, 18.0), 2.6);
    if (hole > 0.0 || abs(abs(a.x) - 22.4) < 0.9) return wallLight;
    // The night over the street, lit from below, and a cloud in it.
    vec2 d = (a - eye).xz / (a - eye).y - cityAt, p = a.xz * 0.9 + vec2(time * 0.10, 0.0), g = vec2(44.0, 36.0), o = vec2(22.0, 18.0);
    vec2 warp = 2.6 * vec2(fbm(p * 0.09, 4), fbm(p * 0.09 + 7.0, 4));
    float n = fbm(p * 0.085, 6) + 0.35 * noise(p * 0.5) * 0.4, cat = max(0.0, cloudCat((a.xz * 0.86 + warp + o) / g) - 0.10) * 1.9;
    float high = max(0.0, cloudCat((a.xz * 0.86 + warp + vec2(-0.5, -1.3) + o) / g) - 0.10) * 1.9;
    float other = smoothstep(0.02, 0.50, n + 0.10), dense = mix(other * 0.75, clamp(smoothstep(0.10, 0.95, cat * (0.70 + 1.9 * (n + 0.25))) + 0.35 * other * smoothstep(0.0, 0.25, cat) + 0.30 * other, 0.0, 1.0), face * 0.92);
    vec3 night = mix(vec3(0.050, 0.006, 0.018), vec3(0.004, 0.010, 0.010), smoothstep(-22.0, 16.0, a.z));
    // Lit by the street from below: its under side is rose, its top has the last grey of the sky.
    float under = clamp(0.5 + 1.6 * (cat - high) * face + 1.2 * (n - fbm((p + vec2(0.0, -2.0)) * 0.085, 6)), 0.0, 1.0);
    vec3 lit = mix(vec3(0.030, 0.050, 0.046), vec3(0.30, 0.048, 0.060), under) * (0.65 + 0.6 * (n + 0.4));
    vec3 c = mix(night, lit, dense);
    float stip = grain(a.xz), edge = smoothstep(14.0, 24.0, length(a.xz * vec2(0.9, 1.05)) + 2.5 * noise(a.xz * 0.12) + 0.8 * noise(a.xz * 0.5));
    return mix(c, veil(a.xz, glow(d), stip), edge * (abs(a.x) > 22.0 ? 1.0 : 0.96)) * (0.45 + 0.55 * smoothstep(0.0, -2.2, hole));
}`
