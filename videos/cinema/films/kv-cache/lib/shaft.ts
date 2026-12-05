// The shaft of the tower: 32 floors of 64 racks, a rack is 16 hooks. Each hook is the hook of data/tower.json.
// The shaft is a cylinder around z with radius WALL. A bell is one unit high, a rack is 4 hooks wide and 4 high.
import { numbers, shader, type Vec3 } from 'vizmatic/stage'
import tower from '../data/tower.json'
import { BELL, METAL } from './bell'

export const WALL = 256 * 1.15 / (2 * Math.PI), HIGH = 192
export const OURS = tower.ours.racks
/** The place of a hook: the rack (0 to 2,047) and the hook in it. The axis of its bell, at the lip. */
export function hookAt(rack: number, hook = 0): Vec3 {
    const col = (rack % 64) * 4 + (hook % 4), row = Math.floor(rack / 64) * 4 + 3 - Math.floor(hook / 4), th = (col + 0.5) * 1.15 / WALL - Math.PI, r = WALL - 0.95
    return [Math.sin(th) * r, Math.cos(th) * r, row * 1.5 + 0.22]
}
type Rack = { n: number; mark?: number; hue?: number }
/** The racks as a texture: bells, a mark of light, a hue. */
export function rackMap(of: (rack: number) => Rack) {
    const out = new Float32Array(64 * 32 * 4)
    for (let k = 0; k < 2048; k++) { const r = of(k); out.set([r.n, r.mark ?? 0, r.hue ?? 0, 0], k * 4) }
    return numbers(out, { size: [64, 32], channels: 4, smooth: false })
}
/** Reserved hooks: guest g holds two floors, and has `hold[g]` bells there. */
export const HELD = (rack: number): Rack => {
    const g = Math.floor(rack / 128), k = (rack % 64 + g * 23) % 64 + (Math.floor(rack / 64) % 2) * 64
    return { n: Math.max(0, Math.min(16, (tower.hold[g] ?? 0) - k * 16)), hue: g / 16 }
}
export const PAGED = (rack: number): Rack => ({ n: tower.racks[rack]![1]!, hue: (tower.racks[rack]![0]! * 0.618) % 1 })
export const guestOf = (rack: number) => tower.racks[rack]![0]!
if (tower.hold.length !== 16 || tower.racks.length !== 2048) throw new Error('tower.json changed')

export interface Shaft {
    camera: Parameters<typeof shader>[0]['camera']
    racks: ReturnType<typeof rackMap> | ((t: number) => ReturnType<typeof rackMap>)
    rain?: Vec3 | ((t: number) => Vec3)
    fire?: Vec3 | ((t: number) => Vec3)
    exposure?: number | ((t: number) => number)
    set?: Partial<Record<'sway' | 'dim' | 'haze' | 'struck', number | ((t: number) => number)>>
    points?: Parameters<typeof shader>[0]['points']
    samples?: number
    after?: string
    /** a chain along the hooks: from one column to another (0 to 256), and its height */
    chain?: { from: number; to: number | ((t: number) => number); end: number; z: number; lit?: number | ((t: number) => number) }
}
export function shaft(name: string, o: Shaft) {
    return shader({
        name, shutter: 1 / 60, samples: { film: o.samples ?? 16 }, camera: o.camera, textures: { racks: o.racks } as never, points: o.points,
        uniforms: { rainLight: o.rain ?? [0.62, 0.70, 0.72], fireLight: o.fire ?? [0, 0, 0], sway: 0, dim: 1, haze: 1, struck: 0, chainA: o.chain?.from ?? 0, chainB: o.chain?.to ?? -1, chainEnd: o.chain?.end ?? 0, chainZ: o.chain?.z ?? 0, chainLit: o.chain?.lit ?? 0, ...o.set } as never,
        exposure: o.exposure ?? 1.3, grain: 0.08, vignette: 0.4,
        glsl: `${BELL}
        const float WALL = ${WALL.toFixed(5)};
        // The cell of a place: the place in it, the column and the row.
        vec3 cellOf(vec3 p, out vec2 id, out float inside) {
            float th = atan(p.x, p.y) + 3.14159265, u = th * WALL / 1.15, v = p.z / 1.5;
            id = vec2(floor(u), floor(v)); inside = WALL - length(p.xy);
            return vec3((fract(u) - 0.5) * 1.15, 0.95 - inside, fract(v) * 1.5 - 0.22);
        }
        vec4 rackOf(vec2 id) {
            if (id.y < 0.0 || id.y > 127.5) return vec4(0.0);
            return texelFetch(racks, ivec2(int(mod(floor(id.x / 4.0), 64.0)), int(floor(id.y / 4.0))), 0);
        }
        float has(vec2 id, vec4 k) { float hook = mod(id.x, 4.0) + 4.0 * (3.0 - mod(id.y, 4.0)); return step(hook + 0.5, k.x); }
        vec2 map(vec3 p) {
            vec2 id; float inside; vec3 q = cellOf(p, id, inside);
            if (inside > 2.0) return vec2(inside - 1.8, 0.0);
            vec2 m = vec2(inside, 1.0);
            vec4 k = rackOf(id); float on = has(id, k);
            vec3 f3 = vec3(mod(id.x, 4.0) * 1.15 + q.x + 0.575, q.y, mod(id.y, 4.0) * 1.5 + q.z + 0.22);
            // The rack: a bar over each row, posts at its sides, and a ledge of stone under each floor.
            float d = sdBox(vec2(q.y, q.z - 1.27), vec2(0.055, 0.045)) - 0.008; if (d < m.x) m = vec2(d, 2.0);
            d = min(f3.x, 4.6 - f3.x); d = max(sdBox(vec2(d - 0.0, q.y), vec2(0.045, 0.06)), -10.0); if (d < m.x) m = vec2(d, 2.0);
            d = min(f3.z, 6.0 - f3.z); d = sdBox(vec2(q.y - 0.1, d), vec2(0.95, 0.13)) - 0.03; if (d < m.x) m = vec2(d, 3.0);
            if (on > 0.5) {
                vec3 b = q; b.z -= 1.22; b.xz = turn(b.xz, sway * 0.05 * sin(time * (1.1 + 0.7 * hash(id)) + 40.0 * hash(id + 7.0))); b.z += 1.22;
                d = bell(b, 1.0) * 0.9; if (d < m.x) m = vec2(d, 4.0);
            } else {
                vec3 h = q - vec3(0.0, 0.0, 1.06);
                h.z -= 0.2; h.xz = turn(h.xz, (0.03 + 0.05 * sway) * sin(time * (1.3 + hash(id)) + 50.0 * hash(id + 3.0))); h.z += 0.2;
                d = min(max(sdTorus(h.xzy, 0.095, 0.024), -max(-h.x, h.z - 0.0)), sdCapsule(h, vec3(0.0, 0.0, 0.095), vec3(0.0, 0.0, 0.2), 0.020)); if (d < m.x) m = vec2(d, 5.0);
            }
            ${o.chain ? `{
                float col = (atan(p.x, p.y) + 3.14159265) * WALL / 1.15, x = col * 1.15, s4 = fract(x / 4.6), zc = chainZ - 0.60 * (1.0 - (2.0 * s4 - 1.0) * (2.0 * s4 - 1.0));
                if (x > chainA * 1.15 && x < chainB * 1.15) { float kk = floor(x / 0.30); vec3 c = vec3(x - (kk + 0.5) * 0.30, q.y + 0.58, p.z - zc); if (mod(kk, 2.0) > 0.5) c.yz = c.zy; c.x = sign(c.x) * max(abs(c.x) - 0.10, 0.0); d = sdTorus(c, 0.088, 0.032); if (d < m.x) m = vec2(d, 6.0); }
                float near2 = floor(x / 4.6 + 0.5) * 4.6; if (near2 > chainA * 1.15 - 0.1 && near2 < chainEnd * 1.15 + 0.1) { vec3 hk = vec3(x - near2, q.y, p.z - chainZ); d = min(sdCapsule(hk, vec3(0.0, -0.02, 0.02), vec3(0.0, -0.66, 0.02), 0.045), sdCapsule(hk, vec3(0.0, -0.66, 0.02), vec3(0.0, -0.70, 0.17), 0.045)); if (d < m.x) m = vec2(d, 5.0); }
                vec3 tg = vec3(x - chainB * 1.15, q.y + 0.60, p.z - zc + 0.12); tg.z += 0.34; d = sdRoundBox(tg, vec3(0.24, 0.035, 0.30), 0.03); d = min(d, sdCapsule(tg, vec3(0.0, 0.0, 0.3), vec3(0.0, 0.0, 0.46), 0.03)); if (d < m.x) m = vec2(d, 7.0);
            }` : ''}
            float edge = max(0.06, min((0.575 - abs(q.x)), min(q.z + 0.22, 1.28 - q.z)) + 0.04);
            m.x = min(m.x, max(edge, 0.06));
            return m;
        }
        ${METAL}
        float down(float z) { return exp((z - ${HIGH.toFixed(1)}) / 95.0); }
        vec3 light(Ray ray) {
            // The shaft is empty in the middle: start where the racks start.
            float a = dot(ray.direction.xy, ray.direction.xy), b = dot(ray.origin.xy, ray.direction.xy), k = dot(ray.origin.xy, ray.origin.xy) - (WALL - 2.0) * (WALL - 2.0), t0 = k < 0.0 ? (-b + sqrt(max(b * b - a * k, 0.0))) / max(a, 1e-5) : 0.0;
            float tTop = ray.direction.z > 0.0 ? (${HIGH.toFixed(1)} - ray.origin.z) / ray.direction.z : 1e5, far = min(tTop, 420.0);
            vec3 air = rainLight * (0.016 + 0.05 * down(ray.origin.z + max(ray.direction.z, 0.0) * 90.0)) * vec3(0.88, 1.0, 0.96);
            // The top of the tower is open, and its end is lost in a bright mist.
            float cloud = fbm(vec3(ray.direction.xy * 5.0, time * 0.05), 4), up = smoothstep(0.80, 1.0, ray.direction.z + 0.03 * cloud);
            air += rainLight * vec3(0.94, 1.0, 0.98) * (0.50 + 0.35 * cloud) * up * up * smoothstep(10.0, 90.0, float(${HIGH.toFixed(1)}) - ray.origin.z) * mix(0.15, 1.0, dim); vec3 c = air;
            float t = far;
            if (t0 < far) {
                Ray r2 = Ray(ray.origin + ray.direction * t0, ray.direction);
                Hit hit = march(r2, far - t0, 110);
                if (hit.found) {
                    t = t0 + hit.t;
                    vec2 id; float inside; vec3 q = cellOf(hit.p, id, inside), n = hit.n;
                    vec4 rk = rackOf(id);
                    vec3 out3 = vec3(hit.p.xy / length(hit.p.xy), 0.0), side = vec3(out3.y, -out3.x, 0.0);
                    Surface s;
                    float near_ = smoothstep(26.0, 8.0, t);
                    if (hit.id > 6.5) s = surface(vec3(0.85, 0.58, 0.28) * (0.9 + 0.3 * noise(hit.p * 14.0)), 0.32, 1.0);
                    else if (hit.id > 5.5) s = surface(vec3(0.46, 0.44, 0.42) * (0.8 + 0.5 * noise(hit.p * 9.0)), 0.30, 1.0);
                    else if (hit.id > 4.5) s = surface(vec3(0.20, 0.19, 0.18) * (0.8 + 0.5 * noise(hit.p * 9.0)), 0.30, 1.0);
                    else if (hit.id > 3.5) {
                        float h = hash(id + 2.0), g = 0.35 + 0.65 * smoothstep(0.15, 0.6, h);
                        s = surface(mix(vec3(0.20, 0.12, 0.06), vec3(0.16, 0.35, 0.28) * (0.7 + 0.6 * hash(id + 9.0)), g), mix(0.36, 0.75, g), 1.0 - g);
                        if (near_ > 0.0) { Surface m2 = metalOf(q, 1.0, g, h * 20.0); s.color = mix(s.color, m2.color, near_); s.rough = mix(s.rough, m2.rough, near_); s.metal = mix(s.metal, m2.metal, near_); }
                    } else if (hit.id > 2.5) s = surface(vec3(0.030, 0.031, 0.031) * (1.0 + fbm(hit.p * 1.5)), 0.45, 0.0);
                    else if (hit.id > 1.5) s = surface(vec3(0.085, 0.082, 0.080), 0.40, 1.0);
                    else {
                        // Wet black stone.
                        float u0 = atan(hit.p.x, hit.p.y) * WALL, f = fbm(vec3(hit.p.xy * 0.8, hit.p.z * 0.3), 4), run = smoothstep(-0.1, 0.35, fbm(vec2(u0 * 1.3, hit.p.z * 0.16), 4)); vec2 u = vec2(u0 / 1.9, hit.p.z / 0.9); u.x += 0.5 * mod(floor(u.y), 2.0); vec2 e = (0.5 - abs(fract(u) - 0.5)) * vec2(1.9, 0.9);
                        s = surface(vec3(0.0085, 0.0090, 0.0090) * (1.1 + 1.5 * f) * (1.0 - 0.6 * smoothstep(0.06, 0.0, min(e.x, e.y))), mix(0.65, 0.22, run), 0.0);
                        n = normalize(-out3 + 0.16 * vec3(noise(hit.p * 2.3), noise(hit.p * 2.3 + 5.0), noise(hit.p * 2.3 + 9.0)) * near_);
                    }
                    hit.n = n; hit.t = t; vec3 v = -ray.direction, r = reflect(ray.direction, n);
                    float open = hit.id < 1.5 && hit.id > 0.5 ? 0.5 : occlusion(hit.p, n, 0.8), L = down(hit.p.z) * dim;
                    vec3 toTop = normalize(vec3(0.0, 0.0, ${(HIGH + 30).toFixed(1)}) - hit.p);
                    float lit = 1.0;
                    if (hit.id < 1.5) lit = 0.25; else if (t < 60.0) lit = shadow(hit.p + n * 0.03, toTop, 7.0, 0.10, 26);
                    c = s.color * (1.0 - s.metal) * (0.05 + 0.10 * max(n.z, 0.0)) * rainLight * L * open * 2.0;
                    c += room(r, s.rough) * mix(vec3(0.04), s.color, s.metal) * open * L;
                    c += shade(s, hit, ray, toTop, rainLight * 3.0 * L) * lit;
                    c += shade(s, hit, ray, normalize(toTop + side * 0.9 - out3 * 0.3), rainLight * 0.8 * L) * open;
                    float low = exp(-max(hit.p.z, 0.0) / 26.0);
                    c += (s.color * (0.15 + 0.85 * max(-n.z, 0.0)) * (1.0 - 0.5 * s.metal)) * fireLight * low * open;
                    c += shade(s, hit, ray, normalize(vec3(0.0, 0.0, -8.0) - hit.p), fireLight * 1.6 * low) * open;
                    if (hit.id > 5.5) c += shade(s, hit, ray, normalize(-out3 * 0.8 + vec3(0.0, 0.0, 0.7) - side * 0.4), vec3(1.0, 0.94, 0.84) * (1.0 + 4.0 * chainLit)) * mix(0.5, 1.0, open);
                    // A marked rack has a light of its own.
                    if (rk.y > 0.001 && hit.id > 1.5) c += shade(s, hit, ray, normalize(-out3 * 0.9 + vec3(0.0, 0.0, 0.8) + side * 0.5), vec3(1.0, 0.94, 0.84) * 3.2 * rk.y) * mix(0.5, 1.0, open) + s.color * 0.10 * rk.y;
                }
            }
            float zz = ray.origin.z + ray.direction.z * t, fog = 1.0 - exp(-t * 0.0050 * haze * (1.0 + 3.2 * smoothstep(70.0, 190.0, zz) * step(0.3, ray.direction.z)));
            c = mix(c, air * (0.6 + 0.4 * dim), fog);
            ${o.after ?? ''}
            return c;
        }`,
    })
}
