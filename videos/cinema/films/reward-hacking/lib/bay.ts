// One picture of the bay: the sea, the sky, the gate, the poles with lamps, and what a shot adds.
import { letters, picture, rect, shader, type Node, type Stage, type Vec3 } from 'vizmatic/stage'
import { EYE, sway } from './data'
import { ROOM } from './room'
import { BOAT } from './boat'
import { WORLD } from './world'

type F<T> = T | ((t: number) => T)
const get = <T>(v: F<T>, t: number): T => typeof v === 'function' ? (v as (t: number) => T)(t) : v
/** A lamp on a pole: where it stands, how it rocks, and how bright it is. */
export interface Lamp { x: number; y: number; on: number; phase?: number; hull?: number; bare?: boolean; aboard?: boolean }
export interface Camera { eye: Vec3; target: Vec3; lens: number; focus?: number; aperture?: number; roll?: number }
export interface Look {
    camera: (t: number) => Camera
    lamps?: (t: number) => readonly Lamp[]
    /** Uniforms that differ from the calm night. */
    set?: Record<string, F<number | number[] | Vec3>>
    textures?: Record<string, unknown>
    room?: boolean; boat?: boolean; samples?: number; exposure?: F<number>; lampSize?: number; gateSize?: number; lampLight?: F<number>; gateLight?: F<number>
    /** GLSL of the shot: functions, light on the water, things, and air. */
    points?: Record<string, unknown>
    glsl?: { head?: string; things?: string; thingLight?: string; water?: string; after?: string }
    grain?: number; vignette?: number; glare?: number
}
const CALM = {
    toMoon: [0.0005, 0.9905, 0.1375], moonlit: 0, front: -1e4, dusk: 0.05, rough: 0.46, mirror: 1, moonRoad: 0.045, hutPower: 0, lampPower: 1.15, lampWood: 0.004, gatePower: 110, haze: 0.0009,
    stripOn: 0, judge: [0, 0], strip2: 0, judge2: [300, 200], only: 0, land: 0, sheen: 0, hills: 0, bareSea: 0, pen: 0, penLight: 0.6,
}
const INSIDE = { arm: 0, swing: 0, chairs: 1, flicker: 1, hands: 0, hand: [0, 0, 0] as Vec3, handLo: [0, 0, 0] as Vec3, handHi: [1, 1, 1] as Vec3, inside: 1, grip: 0, shut: 0, engraved: 0, people: 0, sitter: [0, 0, 2] as Vec3, sitLean: 0, walker: [0, 0, 2] as Vec3, facing: 0, bow: 0, stride: 0, who: 0, carry: 0, lean: 1, outGlow: 0, lantern: 0, porch: 0, handDark: 0, seaLamp: 0, seaLampAt: [0, 420, 2] as Vec3, glass: 0, mist: 0.6 }
const AFLOAT = { boat: [0, 0, 0] as Vec3, boatPitch: 0, boatRoll: 0, boatLamp: 0, burn: 0, wind: 1, ring: [0, 0, 0] as Vec3, ringAt: 0, foam: 0, vee: 0, laps: 0, foamLight: 1, smoky: 1 }
/** A lamp that stands over a boat has no buoy: its pole is in the boat. */
const inHull = (h: Lamp, l: Lamp) => { const dx = l.x - h.x, dy = l.y - h.y, u = dx * Math.cos(h.hull!) + dy * Math.sin(h.hull!) - 0.25, v = -dx * Math.sin(h.hull!) + dy * Math.cos(h.hull!); return Math.abs(u) < 1.9 && Math.abs(v) < 0.68 * (1 - Math.pow(Math.max(u / 2, 0), 2.5)) }
const FAR_AWAY: readonly Lamp[] = [{ x: 0, y: -900, on: 0 }]

export function bay(name: string, look: Look) {
    const lamps = look.lamps ?? (() => FAR_AWAY), phase = (l: Lamp, i: number) => l.phase ?? i * 2.399
    const bounds = (t: number, k: 0 | 1) => { const all = lamps(t); return [k ? Math.max(...all.map((l) => l.x)) : Math.min(...all.map((l) => l.x)), k ? Math.max(...all.map((l) => l.y)) : Math.min(...all.map((l) => l.y)), k ? 2 : 0] as Vec3 }
    const hullsOf = (t: number) => { const all = lamps(t).map((l, i) => [l, i] as const).filter(([l]) => l.hull !== undefined); return all.length ? all : [[{ x: 0, y: -900, on: 0, hull: 0 }, 0] as const] }
    const uniforms: Record<string, never> = { ...CALM, ...(look.room ? INSIDE : {}), ...(look.boat ? { flicker: 1, ...AFLOAT } : {}), polesLo: (t: number) => bounds(t, 0), polesHi: (t: number) => bounds(t, 1), lampMid: (t: number) => { const on = lamps(t).filter((l) => l.on > 0.01), all = on.length ? on : lamps(t); return [all.reduce((m, l) => m + l.x, 0) / all.length, all.reduce((m, l) => m + l.y, 0) / all.length] }, ...look.set } as never
    const g = look.glsl ?? {}
    return shader({
        name, shutter: 1 / 60, samples: look.samples ?? 16, camera: look.camera as never, uniforms,
        textures: {
            poles: (t: number) => lamps(t).map((l, i): Vec3 => [l.x, l.y, phase(l, i)]), lampOn: (t: number) => { const all = lamps(t), hulls = all.filter((l) => l.hull !== undefined); return all.map((l): Vec3 => [l.on, l.hull !== undefined || l.aboard || hulls.some((h) => inHull(h, l)) ? 1 : 0, l.bare ? 1 : 0]) },
            hulls: (t: number) => hullsOf(t).map(([l]): Vec3 => [l.x, l.y, l.hull!]), hullPhase: (t: number) => hullsOf(t).map(([l, i]): Vec3 => [phase(l, i), 0, 0]), ...(look.room ? { chalk: picture(rect(10, 10, { fill: '#00000000', stroke: null }), { width: 0.1 }), word: letters('REWARD', { font: 'serif', weight: 700, size: 0.024, tracking: 0.12 }) } : {}), ...look.textures,
        } as never,
        points: {
            lamps: {
                at: (t) => lamps(t).map((l, i) => sway(l.x, l.y, phase(l, i), t)), size: look.lampSize ?? 0.05,
                color: (t) => { const all = lamps(t), out = new Float32Array(all.length * 3), k = 24 * get(look.lampLight ?? 1, t); all.forEach((l, i) => out.set([k * l.on, 0.46 * k * l.on, 0.115 * k * l.on], i * 3)); return out },
            },
            gates: { at: [[-30, 420, EYE], [30, 420, EYE]], color: '#ff4a22', strength: (t: number) => 170 * get(look.gateLight ?? 1, t), size: look.gateSize ?? 0.12 },
            ...(look.points as Record<string, never>),
        },
        exposure: look.exposure ?? 1, grain: look.grain ?? 0.06, vignette: look.vignette ?? 0.25, glare: look.glare ?? 0.06,
        glsl: WORLD + (look.boat ? BOAT : '') + (look.room ? ROOM : '') + (g.head ?? '') + `
        vec3 outside(Ray ray, inout Hit hit) {
            Thing th = Thing(1e5, vec3(0.0), vec3(0.0), 0.0, 0.0);
            polesOf(ray, th, 1.0);
            skiffsOf(ray, th);
            gateOf(ray, th);
            penOf(ray, th);
            if (hutPower > 0.0) postsOf(ray, th);
            ${look.boat ? 'boatOf(ray, th);' : ''}
            ${g.things ?? ''}
            Hit sea_ = ground(ray, 0.0);
            vec3 c; hit.found = false; hit.t = 1e5;
            if (th.id > 0.5 && (!sea_.found || th.t < sea_.t)) {
                hit.found = true; hit.t = th.t; hit.p = th.p; hit.n = th.n;
                ${look.boat ? 'if (th.id > 9.5 && th.id < 11.5) c = boatLight(th, ray); else' : ''}
                ${g.thingLight ?? ''}
                c = thingLight(th, ray) + lampsOn(th, ray);
            } else if (sea_.found && sea_.t < 60000.0) {
                hit.found = true; hit.t = sea_.t; hit.p = sea_.p; hit.n = UP;
                c = land > 0.0 && shoreOf(sea_.p.xy) > 0.0 ? landLight(ray, sea_.t, sea_.p) : waterLight(ray, sea_.t, sea_.p) + stripLight(sea_.p, ray);
                ${look.boat ? `
                if (foam > 0.0 || burn > 0.0 || vee > 0.0 || boatLamp > 0.0) {
                    float fo = max(max(foam * foamOf(hit.p.xy), vee * veeOf(hit.p)), washOf(hit.p, max(foam, vee)));
                    vec3 f = vec3(boat.xy, 1.4), to = f - hit.p; float d2 = dot(to, to);
                    vec3 fire = heat(1650.0) * burn * flicker * 17.0 / (d2 + 14.0) * (0.55 + 0.6 * valueNoise(hit.p.xy * 11.0));
                    float wide = footprint(hit.t) / max(-ray.direction.z, 0.02); vec3 n = sea(hit.p.xy + vec2(0.3, -0.55) * time, wide * 0.5);
                    if (length(hit.p.xy - boat.xy) < 16.0 && hit.t < 60.0) {
                        // The boat and its fire, in the moving mirror.
                        vec3 nn = normalize(n + vec3(0.0, 0.0, 0.08)), rr = reflect(ray.direction, nn); rr.z = abs(rr.z) + 0.01;
                        Ray up = Ray(hit.p + vec3(0.0, 0.0, 0.02), normalize(rr)); Thing b2 = Thing(40.0, vec3(0.0), vec3(0.0), 0.0, 0.0);
                        boatOf(up, b2);
                        float fr = fresnel(max(dot(nn, -ray.direction), 0.02), 0.03);
                        if (b2.id > 0.5) c = c * (1.0 - fr) + boatLight(b2, up) * fr;
                        if (burn > 0.0) { vec4 fl = fireOf(up, b2.t, 12); c = c * mix(1.0, fl.a, fr) + fl.rgb * fr; }
                    }
                    c = mix(c, foamLight * vec3(0.55) * (fire * (0.3 + 0.7 * to.z / sqrt(d2)) + skyLight(vec3(0.0, 0.3, 0.9), 0.2) * 2.0 + vec3(0.30, 0.115, 0.065) * dusk + PEWTER * 0.12 * moonOn(hit.p.xy) + GOLD * boatLamp * 1.2 / (d2 + 3.0)), fo * 0.85);
                    for (int k = 0; k < 3; k++) {
                        vec3 l = vec3(boat.xy - (0.2 + 0.7 * float(k)) * 0.5 * vec2(cos(boat.z), sin(boat.z)), 0.5 + 1.0 * float(k)) - hit.p; float e2 = dot(l, l); l /= sqrt(e2);
                        c += heat(1500.0 + 250.0 * float(2 - k)) * burn * flicker * (hit.t < 60.0 ? 26.0 : 90.0) * glint(-ray.direction, l, n.xy / n.z, 0.006) / e2 / max(l.z - ray.direction.z, 0.05) * (1.0 - fo);
                    }
                    vec3 l = vec3(boat.xy, 2.0) - hit.p; float e2 = dot(l, l); l /= sqrt(e2);
                    c += GOLD * boatLamp * 2.4 * glint(-ray.direction, l, n.xy / n.z, 0.0012) / e2 / max(l.z - ray.direction.z, 0.03);
                }` : ''}
                ${g.water ?? ''}
            } else c = skyLight(ray.direction, 0.0);
            if (hit.found) c = mix(c, skyLight(normalize(vec3(ray.direction.xy, 0.004)), 0.02), fog(ray, hit.t, haze, 0.0));
            return c;
        }
        vec3 light(Ray ray) {
            Hit hit; hit.found = false; hit.t = 1e5; vec3 c;
            ${look.boat ? `if (burn > 0.0) {
                // Hot air bends what is behind it.
                vec3 f = vec3(boat.xy - 0.5 * vec2(cos(boat.z), sin(boat.z)), 2.6), o = ray.origin; float tf = dot(f - o, ray.direction); vec3 q = o + ray.direction * tf - f;
                float k = exp(-0.22 * dot(q.xy, q.xy)) * smoothstep(-1.4, -0.4, q.z) * smoothstep(6.0, 1.0, q.z) * step(0.0, tf);
                ray.direction = normalize(ray.direction + 0.0035 * k * burn * vec3(noise(vec3(q.xy * 2.2, q.z * 1.6 - time * 4.5)), noise(vec3(q.xy * 2.2 + 5.0, q.z * 1.6 - time * 4.5)), 0.7 * noise(vec3(q.xy * 2.2 + 9.0, q.z * 1.6 - time * 4.5))));
            }` : ''}
            ${look.room ? `
            Thing in_ = Thing(1e5, vec3(0.0), vec3(0.0), 0.0, 0.0);
            // The window from outside: wet glass, with the mist of a breath on its other side.
            vec4 wet = vec4(0.0); bool pane = false; vec3 at = vec3(0.0);
            if (glass > 0.5 && ray.origin.y > 0.67) {
                float tg = (0.668 - ray.origin.y) / ray.direction.y; at = ray.origin + ray.direction * tg;
                if (tg > 0.0 && abs(at.x) < 0.795 && at.z > 1.515 && at.z < 2.555) {
                    walls(ray, in_);
                    if (in_.t > tg) {
                        pane = true; wet = rainOn(at.xz);
                        vec3 d = normalize(ray.direction + vec3(-wet.x, 0.0, -wet.y) * 0.75 * smoothstep(0.0, 0.3, wet.z));
                        ray = Ray(at + d * 0.002, d);
                    }
                    in_ = Thing(1e5, vec3(0.0), vec3(0.0), 0.0, 0.0);
                }
            }
            if (inside > 0.5 && inBox(ray, vec3(min(-1.85, walker.x - 0.4), -3.0, 0.3), vec3(max(1.85, walker.x + 0.4), max(0.9, walker.y + 0.4), 3.4), 1e5)) { walls(ray, in_); shapes(ray, in_, 56); }
            if (porch > 0.5) porchOf(ray, in_);
            Hit sea0 = ground(ray, 0.0);
            if (in_.id > 0.5 && (porch < 0.5 || !sea0.found || in_.t < sea0.t)) { hit.found = true; hit.t = in_.t; hit.p = in_.p; hit.n = in_.n; hit.id = in_.id; c = roomLight(ray, hit).rgb; }
            else c = outside(ray, hit);
            if (porch > 0.5 && hit.found && hit.p.z < 0.02 && hit.p.y > 2.3 && hit.p.y < 60.0 && abs(hit.p.x) < 16.0) {
                // The hut, the boards and who stands on them, in the moving mirror.
                float wide = footprint(hit.t) / max(-ray.direction.z, 0.02); vec3 n = sea(hit.p.xy + vec2(0.3, -0.55) * time, wide * 0.5), r = reflect(ray.direction, n); r.z = abs(r.z) + 0.004;
                Ray up = Ray(hit.p + vec3(0.0, 0.0, 0.02), normalize(r)); Thing m = Thing(90.0, vec3(0.0), vec3(0.0), 0.0, 0.0);
                porchOf(up, m); if (inside > 0.5) { walls(up, m); shapes(up, m, 26); }
                if (m.id > 0.5) { Hit h2 = hit; h2.t = m.t; h2.p = m.p; h2.n = m.n; h2.id = m.id; c = mix(c, roomLight(up, h2).rgb, fresnel(max(dot(n, -ray.direction), 0.02), 0.03)); }
            }
            if (inside > 0.5) c += flameGlow(ray, hit.t);
            if (pane) {
                // Mist on the glass takes the light of the lamp. Where a drop ran, it is clear.
                float m = mist * (1.0 - wet.w) * smoothstep(-0.5, 0.6, fbm(at.xz * 3.0, 4) + 0.6 - 0.5 * (at.z - 1.5));
                vec3 veil = heat(2200.0) * flicker * (0.020 + 0.16 * exp(-2.6 * length(at.xz - FLAME.xz)) + 0.030 * smoothstep(0.9, 0.0, length(at.xz - vec2(0.0, 2.1))));
                c = mix(c, veil, m * 0.75);
                // A drop has a dark rim and a small bright sky in it.
                c *= 1.0 - 0.55 * smoothstep(0.30, 0.0, wet.z) * step(0.001, wet.z);
                c += PEWTER * moonlit * 0.16 * smoothstep(0.35, 0.0, length(wet.xy - vec2(-0.25, 0.50))) * step(0.05, wet.z) + heat(2200.0) * 0.22 * smoothstep(0.30, 0.0, length(wet.xy - vec2(0.40, -0.35))) * step(0.05, wet.z);
                hit.found = false;
            }` : 'c = outside(ray, hit);'}
            ${look.boat ? 'if (burn > 0.0) { vec4 f = fireOf(ray, hit.t, 44); c = c * f.a + f.rgb; }' : ''}
            ${g.after ?? ''}
            seen(hit, surface(vec3(0.0), 1.0));
            return c;
        }`,
    })
}
/** A path through values at times, smooth, with a rest at both ends. */
export function path(keys: readonly (readonly [number, readonly number[]])[]) {
    return (t: number): number[] => {
        let i = 0
        while (i < keys.length - 2 && t >= keys[i + 1]![0]) i++
        const [t0, p1] = keys[i]!, [t1, p2] = keys[i + 1]!, dt = t1 - t0, u = Math.min(1, Math.max(0, (t - t0) / dt))
        const slope = (j: number, k: number) => { const a = keys[j - 1], b = keys[j + 1]; return a && b ? (b[1][k]! - a[1][k]!) / (b[0] - a[0]) : 0 }
        const u2 = u * u, u3 = u2 * u
        return p1.map((p, k) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * dt * slope(i, k) + (3 * u2 - 2 * u3) * p2[k]! + (u3 - u2) * dt * slope(i + 1, k))
    }
}
export const path3 = (keys: readonly (readonly [number, Vec3])[]) => path(keys) as unknown as (t: number) => Vec3

/** Cut to a picture, and away from it. The first picture of a scene is there when the scene opens: 0 is not the start of the film. */
export function cut(s: Stage, node: Node, from: number, to?: number) {
    if (from > 0) s.at(from, () => s.add(node)); else s.add(node)
    if (to !== undefined) s.at(to, () => s.remove(node))
}
/** A boat on a way of the data, a place each half second, that comes to rest at `stop`: x, y and heading. */
export function trail(way: readonly (readonly number[])[], stop: number, speed: number) {
    const n = way.length - 1
    const at = (k: number): [number, number] => {
        const i = Math.max(0, Math.min(n - 1, Math.floor(k))), u = k - i, p = (j: number) => way[Math.max(0, Math.min(n, j))]!
        const f = (a: number, b: number, c: number, d: number) => b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
        return [0, 1].map((m) => f(p(i - 1)[m]!, p(i)[m]!, p(i + 1)[m]!, p(i + 2)[m]!)) as [number, number]
    }
    return (t: number): Vec3 => {
        // It slows down over the last two seconds.
        const left = Math.max(stop - t, 0), k = n - 2 * (left > 2 ? left - 1 : left * left / 4)
        const p = at(Math.max(k, 0)), q = at(Math.max(Math.min(k, n - 0.6) - 2.2, 0)), r = at(Math.max(Math.min(k, n - 0.6), 0.5))
        return [p[0], p[1], Math.atan2(r[1] - q[1], r[0] - q[0])]
    }
}
