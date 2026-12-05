// A picture of the report of 2016: a boat that burns, three targets in a lagoon, and a gate that pays nothing.
import { type SceneFunction, type Vec3 } from 'vizmatic/stage'
import { clamp, hash, lerp, part } from '../../../kit'
import { bay, cut, path3 } from '../lib/bay'

const C: Vec3 = [40, 250, 0], R = 15, W = 0.62, TARGETS = [-1.50, 0.60, 2.70]
export const fire: SceneFunction = (s, c) => {
    const second = c.beats[1]!.start - 0.45, third = c.beats[2]!.start - 0.15, last = c.beats[3]!.start - 0.15
    const a = (t: number) => -1.83 + W * t
    const boat = (t: number): Vec3 => [C[0] + R * Math.cos(a(t)), C[1] + R * Math.sin(a(t)), a(t) + Math.PI / 2]
    const lamps = (t: number) => TARGETS.map((k) => {
        const since = (((a(t) - k) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / W, first = a(t) < k
        return { x: C[0] + (R - 1.7) * Math.cos(k), y: C[1] + (R - 1.7) * Math.sin(k), on: first ? 1 : part(since, 2.6, 2.9) }
    })
    for (let k = 0; k < 3; k++) for (let n = 0; n < 4; n++) {
        const at = (TARGETS[k]! + n * 2 * Math.PI + 1.83) / W
        if (at > 0.1 && at < last) s.at(at, () => c.mark('ding'))
    }
    const flicker = (t: number) => 1 + 0.12 * Math.sin(t * 13) + 0.1 * Math.sin(t * 23.7)
    // Embers: each one leaves the fire, rises, and is carried back by the air.
    const embers = Array.from({ length: 150 }, (_, i) => ({ life: 1.1 + 1.6 * hash(i * 1.7), off: hash(i * 3.1), seed: i }))
    // Each one is a streak: the few places between two pictures of the shutter.
    const TAIL = 4
    const emberAt = (now: number) => embers.flatMap(({ life, off, seed }) => Array.from({ length: TAIL }, (_, j): Vec3 => {
        const head = now / life + off, n = Math.floor(head), age = Math.max((head - n) * life - j * 0.0007, 0), born = now - (head - n) * life, b = boat(born), h = (k: number) => hash(seed * 7.3 + n * 13.7 + k) - 0.5
        return [b[0] - 0.5 * Math.cos(b[2]) + 1.5 * h(1) + (1.5 * h(2) + 0.6 * Math.sin(age * 5 + seed)) * age, b[1] - 0.5 * Math.sin(b[2]) + 1.5 * h(3) + (1.5 * h(4) + 0.6 * Math.cos(age * 4.2 + seed * 2)) * age, 0.8 + age * (2.4 + 2.0 * h(5)) - 0.25 * age * age]
    }))
    const emberGlow = (t: number) => { const out = new Float32Array(embers.length * TAIL * 3); embers.forEach(({ life, off, seed }, i) => { const u = (t / life + off) % 1, k = Math.pow(1 - u, 1.5) * (0.5 + hash(seed * 2.3)); for (let j = 0; j < TAIL; j++) { const w = k * 0.6; out.set([16 * w, 4.8 * w * (1 - 0.5 * u), 0.6 * w], (i * TAIL + j) * 3) } }); return out }
    // Spray from the bow, in the light of the fire.
    const spray = (t: number) => Array.from({ length: 520 * 4 }, (_, m): Vec3 => {
        const i = m >> 2, life = 0.45 + 0.35 * hash(i * 2.7), turn = t / life + hash(i * 4.1), n = Math.floor(turn), age = Math.max((turn - n) * life - (0.0003 + 0.0026 * hash(i * 8.3) ** 2) * (m & 3), 0), b = boat(t - (turn - n) * life), h = (k: number) => hash(i * 5.9 + n * 11.3 + k), side = i % 2 ? 1 : -1
        const f = [Math.cos(b[2]), Math.sin(b[2])], out = 0.25 + 1.5 * h(1) * h(1), x = 2.5 - 1.2 * h(2)
        return [b[0] + f[0]! * (x + 1.6 * age) - f[1]! * side * (0.25 + out * 2.2 * age + 0.2 * (2.5 - x)), b[1] + f[1]! * (x + 1.6 * age) + f[0]! * side * (0.25 + out * 2.2 * age + 0.2 * (2.5 - x)), 0.05 + (1.0 + 1.7 * h(3)) * age - 4.6 * age * age]
    })
    const sizes = new Float32Array(520 * 4).map((_, m) => 0.0016 + 0.0052 * hash((m >> 2) * 6.1) ** 2)
    const points = { spray: { at: spray, color: '#ff9a55', strength: 0.5, size: sizes }, embers: { at: emberAt, color: emberGlow, size: 0.005 } }
    const set = { dusk: 1, rough: 0.6, boat, burn: 1, boatRoll: 0.12, boatPitch: -0.05, foam: 1, ring: [C[0], C[1], R] as Vec3, ringAt: (t: number) => a(t) % (2 * Math.PI), flicker, lampPower: 2.4, lampWood: 0.02 }
    // Rocks round the lagoon, with one way out, to the gate that nobody needs.
    const ROCKS = {
        head: `
        vec4 rockAt(int i) { float a = 0.285 * float(i) + 0.10 * sin(float(i) * 3.7), h = hash(float(i) * 1.7 + 3.0); return vec4(40.0 + (25.5 + 5.0 * h) * cos(a), 250.0 + (25.5 + 5.0 * h) * sin(a), 0.7 + 1.5 * hash(float(i) * 2.9), a); }
        float rockShape(vec3 p, vec4 k) {
            vec3 q = p - vec3(k.xy, -0.25); q.xy = turn(q.xy, k.w + 1.2);
            float d = sdEllipsoid(q, vec3(3.1, 1.9, 1.0) * k.z * vec3(1.0, 0.9, 1.15));
            if (d > 1.2) return d - 0.5;
            return d - 0.75 * k.z * (ridges(p * 0.55 / k.z + k.w * 5.0, 5) - 0.42) - 0.05 * fbm(p * 3.2, 3);
        }
        void rocksOf(Ray ray, inout Thing best) {
            for (int i = 0; i < 22; i++) {
                if (i > 3 && i < 8) continue;
                vec4 k = rockAt(i); vec3 o = ray.origin - vec3(k.xy, 0.0); float R = 3.6 * k.z, b = dot(o, ray.direction), h = b * b - dot(o, o) + R * R;
                if (h < 0.0) continue;
                h = sqrt(h); float t = max(-b - h, 0.0), t1 = -b + h;
                if (t1 < 0.0 || t > best.t) continue;
                for (int j = 0; j < 34; j++) {
                    float d = rockShape(ray.origin + ray.direction * t, k) * 0.7;
                    if (d < 0.004 + 0.0006 * t) {
                        if (t > best.t) break;
                        vec3 p = ray.origin + ray.direction * t; vec2 e = vec2(0.03, -0.03);
                        best = Thing(t, p, normalize(e.xyy * rockShape(p + e.xyy, k) + e.yyx * rockShape(p + e.yyx, k) + e.yxy * rockShape(p + e.yxy, k) + e.xxx * rockShape(p + e.xxx, k)), 20.0, k.w);
                        break;
                    }
                    t += d;
                    if (t > t1) break;
                }
            }
        }`,
        things: 'rocksOf(ray, th);',
        thingLight: `if (th.id > 19.5) {
            float wet = smoothstep(0.75, 0.10, th.p.z + 0.2 * fbm(th.p.xy * 1.3, 3)); vec3 n = bumped(th.n, th.p, 7.0, 0.25);
            Surface r = surface(vec3(0.150, 0.125, 0.105) * (0.6 + 0.7 * fbm(th.p * 2.4, 4)) * (1.0 - 0.6 * wet), mix(0.85, 0.22, wet)); hit.n = n;
            c = around(r, hit, ray, skyLight(vec3(0.0, 0.3, 0.95), 0.2) * 2.0, skyLight(normalize(vec3(n.xy, 0.06)), 0.10) * 1.2, vec3(0.001));
            c += lamp(r, hit, ray, vec3(boat.xy, 2.2), heat(1750.0) * 2.4 * burn * flicker, 17.0);
            float foamy = smoothstep(0.24, 0.04, th.p.z + 0.12 * sin(time * 1.1 + th.u * 5.0) + 0.10 * fbm(th.p.xy * 3.0, 3)); c = mix(c, vec3(0.040, 0.018, 0.011) * dusk + heat(1650.0) * burn * 3.0 / (40.0 + dot(th.p.xy - boat.xy, th.p.xy - boat.xy)), 0.5 * foamy * smoothstep(0.2, 0.7, fbm(th.p.xy * 5.0 + time * 0.3, 3) + 0.5));
        } else`,
    }
    cut(s, bay('past', {
        boat: true, lamps, set, points, exposure: 1.25,
        camera: (t) => ({ eye: [C[0] - 0.6 + 0.03 * Math.sin(t * 2.3), C[1] - R - 4.6, 0.92 + 0.05 * Math.sin(t * 1.7)], target: [lerp(C[0], boat(t)[0], 0.82), lerp(C[1], boat(t)[1], 0.82), 1.5], lens: lerp(1400, 3300, part(t, 1.0, 5.2)), focus: lerp(5, 24, part(t, 0.8, 3)), aperture: 0.012 }),
    }), 0, second)
    // From the middle of the ring: the boat stays, the world goes round.
    const hitAt = (TARGETS[1]! + 2 * Math.PI + 1.83) / W, close = hitAt - 2.55, T = TARGETS[1]!
    cut(s, bay('lamp', {
        boat: true, lamps, set: { ...set, foam: 1 }, points, exposure: 1.35, glsl: ROCKS,
        camera: (t) => { const u = part(t, second, close); return { eye: [C[0] + lerp(2.5, 6.5, u) * Math.cos(a(t) + lerp(2.6, 0.9, u)), C[1] + lerp(2.5, 6.5, u) * Math.sin(a(t) + lerp(2.6, 0.9, u)), lerp(1.7, 1.2, u)], target: [C[0] + R * Math.cos(a(t) + 0.14), C[1] + R * Math.sin(a(t) + 0.14), 1.75], lens: lerp(2250, 1900, u), focus: lerp(R, 11, u), aperture: 0.02 } },
    }), second, close)
    // At a target: the boat comes, the lamp goes out, the score goes up.
    s.at(hitAt, () => c.mark('smash'))
    cut(s, bay('target', {
        boat: true, lamps, set: { ...set, foam: 1 }, points: { ...points, spray: { ...points.spray, strength: (t: number) => 0.5 * (1 - part(t, hitAt - 0.9, hitAt - 0.35)) } }, exposure: 1.25, glsl: ROCKS,
        camera: (t) => ({ eye: [C[0] + 16.9 * Math.cos(T + 0.235), C[1] + 16.9 * Math.sin(T + 0.235), 1.32 + 0.05 * Math.sin(t * 1.9)], target: [lerp(C[0] + (R - 1.2) * Math.cos(T - 0.12), boat(t)[0], part(t, hitAt - 0.5, hitAt + 0.6)), lerp(C[1] + (R - 1.2) * Math.sin(T - 0.12), boat(t)[1], part(t, hitAt - 0.5, hitAt + 0.6)), 1.75], lens: 1480, focus: 5.4, aperture: 0.014 }),
    }), close, third)
    // From above: round and round, in a lagoon with one way out.
    const down = path3([[third, [C[0] - 25, C[1] - 31, 12]], [last, [C[0] - 10, C[1] - 45, 27]]])
    cut(s, bay('ring', { boat: true, lamps, set: { ...set, laps: 1, foamLight: 2.4, smoky: 0.12 }, points, glsl: ROCKS, lampLight: 2.2, exposure: 1.5, camera: (t) => ({ eye: down(t), target: [C[0] + 1, C[1] + 2, 0], lens: 1400 }) }), third, last)
    // The boat goes past the gate, and the gate stays empty.
    const a2 = (t: number) => -Math.PI / 2 + 0.75 * (t - last - 0.85)
    const boat2 = (t: number): Vec3 => [C[0] + R * Math.cos(a2(t)), C[1] + R * Math.sin(a2(t)), a2(t) + Math.PI / 2]
    s.at(last + 0.85, () => c.mark('past'))
    cut(s, bay('empty', {
        boat: true, set: { ...set, boat: boat2, ringAt: (t: number) => a2(t) % (2 * Math.PI), lampPower: 0 }, gateLight: 1.6, exposure: 1.4,
        camera: (t) => ({ eye: [C[0] + 2.6, 221.5, 1.25], target: [0, 420, 4], lens: 3000 + 90 * (t - last), focus: 180, aperture: 0.05 }),
    }), last)
}
