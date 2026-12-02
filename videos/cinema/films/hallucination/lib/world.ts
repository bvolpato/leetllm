// The day: sun, sky, plain and dust. Every picture of the film is a sky, a scene of solids on the plain, and the dust in the air.
import { clamp, instances3d, mesh3d, part3d, pose3d, shader, solid3d, type Node, type Part3D, type Solid3D, type Vec3 } from 'vizmatic/stage'
import { hash } from '../../../kit'
import { aim } from './cane'
import { mix, mix3, type Cam } from './shot'

export interface Light { sun: Vec3; sunColor: Vec3; strength: number; top: Vec3; horizon: Vec3; ground: Vec3; fill: number; fog: Vec3; from: number; to: number; zenith: Vec3; rim: Vec3; storm: number; exposure: number }
const rgb = (hex: string): Vec3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as unknown as Vec3
const hex = (c: Vec3) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('')
const L = (sun: Vec3, sunColor: string, strength: number, top: string, horizon: string, ground: string, fill: number, fog: string, from: number, to: number, zenith: string, rim: string, storm: number, exposure: number): Light =>
    ({ sun, sunColor: rgb(sunColor), strength, top: rgb(top), horizon: rgb(horizon), ground: rgb(ground), fill, fog: rgb(fog), from, to, zenith: rgb(zenith), rim: rgb(rim), storm, exposure })
export const DAY = {
    noon: L([-0.22, -0.34, 1], '#fff2dc', 2.3, '#b9c2cc', '#e6d9c0', '#d8bb8c', 0.95, '#ecdcbb', 60, 620, '#6d98c6', '#f3ead6', 0, 0.92),
    morning: L([-1, -0.28, 0.3], '#ffd8a8', 2.3, '#b0b6c0', '#e0c6a6', '#9a7d5c', 0.62, '#ecd6b6', 40, 520, '#7fa3cc', '#f8e4c6', 0, 0.97),
    storm: L([-0.75, -0.75, 0.62], '#ffeac4', 2.5, '#757b86', '#a09a8e', '#a58660', 0.6, '#8b857c', 50, 640, '#2a313c', '#8a847a', 1, 0.95),
    wind: L([-0.78, -0.52, 0.60], '#ffeac8', 2.5, '#a0a5ae', '#bcb4a4', '#b3a085', 0.80, '#cbae84', 40, 460, '#3d4653', '#c8b08c', 0.9, 0.95),
    evening: L([-1, -0.5, 0.24], '#ffd09a', 2.5, '#a9aeb8', '#dcc4ae', '#8f7558', 0.62, '#ead2b4', 70, 900, '#7d9cc2', '#f8e0bf', 0, 0.97),
    dusk: L([-1, -0.25, 0.07], '#ff9f70', 0.55, '#777d98', '#a98d96', '#4f4550', 0.62, '#b5969a', 40, 560, '#3d4f80', '#e3a98c', 0, 0.95),
} as const
export function between(a: Light, b: Light, u: number): Light {
    const k = clamp(u)
    return Object.fromEntries(Object.keys(a).map((n) => { const p = a[n as keyof Light], q = b[n as keyof Light]; return [n, typeof p === 'number' ? mix(p, q as number, k) : mix3(p, q as Vec3, k)] })) as unknown as Light
}
type Lit = Light | ((t: number) => Light)
const at = (l: Lit, t: number) => (typeof l === 'function' ? l(t) : l)

const SKY = `
vec3 fromSun(vec3 c) { return c; }
float bil(vec2 q) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * abs(noise(q)); q = q * 2.03 + vec2(3.1, 1.7); a *= 0.5; } return 1.0 - 1.7 * s; }
vec3 light(Ray r) {
    vec3 d = r.direction; float h = max(d.z, 0.0), a = atan(d.x, d.y);
    vec3 c = mix(fromScreen(rim), fromScreen(zenith), smoothstep(0.0, 0.5, pow(h, 0.72)));
    c += fromScreen(vec3(1.0, 0.86, 0.66)) * 0.25 * pow(max(dot(d, normalize(sun)), 0.0), 6.0) * (1.0 - storm);
    if (storm > 0.01) {
        // A thunderhead that stands on the plain: heaps of cloud with the sun on their left, a shelf, a black foot, curtains of rain.
        vec2 q = vec2(a * 2.4 + time * 0.010, d.z * 3.4 - time * 0.004); q += 0.22 * vec2(fbm(q * 1.3, 3), fbm(q * 1.3 + 7.0, 3));
        float n = bil(q), up = bil(q + vec2(-0.10, 0.13)), fine = bil(q * 3.1 + 2.0);
        float relief = clamp(0.5 + 1.9 * (n - up) + 0.35 * (fine - 0.55), 0.0, 1.0);
        float edge = 0.50 + 0.22 * fbm(vec2(a * 1.7 + 2.0, 0.3), 3) + 0.10 * (n - 0.5) + 0.03 * fine;
        float inside = smoothstep(edge + 0.02, edge - 0.05, d.z), high = smoothstep(0.10, edge, d.z);
        vec3 body = mix(vec3(0.022, 0.025, 0.032), vec3(0.22, 0.222, 0.23), relief * (0.16 + 0.84 * high * high));
        body += vec3(0.62, 0.55, 0.44) * (relief * relief) * smoothstep(edge - 0.20, edge, d.z) * 0.8;
        // The shelf: a long roll low over the plain.
        float roll = d.z - 0.155 - 0.03 * sin(a * 1.6 + 0.4) - 0.012 * (fine - 0.5);
        body = mix(body, vec3(0.16, 0.165, 0.175) * (0.6 + 0.9 * fine), exp(-roll * roll * 1500.0) * 0.38);
        float rain = smoothstep(0.15, 0.02, d.z) * (0.45 + 0.55 * smoothstep(-0.3, 0.4, fbm(vec2(a * 26.0 + d.z * 7.0, d.z * 1.4), 3)));
        body = mix(body, fromScreen(rim) * 0.42, rain * 0.6);
        float bolt = flash * exp(-abs(a - boltAt) * 2.6) * (0.25 + 0.9 * relief);
        body += bolt * vec3(0.80, 0.88, 1.1);
        c = mix(c, body, inside * storm);
        // The stroke itself: a thin, broken line from the cloud to the plain.
        float wob = 0.055 * noise(vec2(d.z * 9.0, boltAt * 40.0)) + 0.020 * noise(vec2(d.z * 31.0, boltAt * 70.0)) + 0.006 * noise(vec2(d.z * 90.0, 3.0));
        float gap = abs(a - boltAt - wob * smoothstep(0.0, 0.3, d.z));
        c += flash * flash * vec3(3.2, 3.5, 4.2) * (exp(-gap * 1500.0) + 0.10 * exp(-gap * 160.0)) * smoothstep(0.30, 0.22, d.z) * step(0.004, d.z) * strike;
    }
    if (wall > 0.001) {
        // A wall of dust that comes: it is the color of the plain, lit on its lumps.
        vec2 q = vec2(a * 3.4, d.z * 4.0 - time * 0.10);
        float n = 1.6 * bil(q * 0.9 + vec2(time * 0.05, -time * 0.12)) - 0.75, m = 1.4 * (bil(q * 0.9 + vec2(time * 0.05 - 0.09, 0.12 - time * 0.12)) - 0.5);
        float edge = wall * (0.34 + 0.20 * fbm(vec2(a * 2.1, time * 0.05), 3)) + 0.05 * wall * n;
        float k = smoothstep(edge + 0.02, edge - 0.03 - 0.05 * wall, d.z);
        vec3 body = fromScreen(fogc) * clamp(0.86 + 0.9 * (n - m) * 0.6 + 0.3 * smoothstep(edge - 0.16 * wall, edge, d.z), 0.35, 1.5);
        c = mix(c, body, k * min(1.0, wall * 6.0));
    }
    for (int i = 0; i < 2; i++) {
        float az = i == 0 ? smokeAz.x : smokeAz.y, tall = clamp(d.z, 0.0, 1.0), drift = 0.75 * tall + 0.02 * noise(vec2(tall * 14.0 - time * 0.5, float(i))), w = 0.003 + 0.10 * tall, u = (a - az - drift) / w;
        float s1 = exp(-u * u) * smoothstep(0.004, 0.03, tall) * smoothstep(0.34, 0.08, tall) * (0.45 + 0.75 * fbm(vec2(u * 1.1 + float(i) * 5.0, tall * 34.0 - time * 0.8), 4));
        c = mix(c, vec3(0.30, 0.285, 0.27) * (0.5 + 0.5 * luma(c) / 0.5), clamp(s1, 0.0, 1.0) * 0.75);
    }
    float mesa = 0.010 + 0.022 * smoothstep(0.12, 0.34, fbm(vec2(a * 3.2, 1.0))) + 0.006 * fbm(vec2(a * 17.0, 2.0));
    if (d.z < mesa && d.z > -0.2) { vec3 far = fromScreen(rim) * vec3(0.72, 0.62, 0.60); c = mix(far, c, 0.42); }
    c = mix(c, fromScreen(fogc), exp(-max(d.z, 0.0) * mix(75.0, 26.0, storm)));
    if (d.z < -0.0004) {
        float t = r.origin.z / -d.z, fp = footprint(t);
        vec2 p = (r.origin + d * t).xy;
        float big = fbm(p * 0.11, 4), mid = fbm(p * 0.9, 4), fine = noise(p * 13.0) * smoothstep(0.09, 0.02, fp), grit = noise(p * 46.0) * smoothstep(0.025, 0.005, fp);
        float rock = (noise(p * 6.3 + 3.0) + 0.3 * noise(p * 17.0)), stone = smoothstep(0.66, 0.74, rock) * smoothstep(0.12, 0.03, fp);
        float ruts = 0.0; for (int i = 0; i < 2; i++) { float lane = p.y + 2.6 + 4.2 * float(i) + 0.5 * sin(p.x * 0.11 + float(i)) + 0.12 * noise(vec2(p.x * 0.6, float(i))); vec2 rr = vec2(lane - 0.72, lane + 0.72); rr *= rr; ruts += exp(-rr.x * 160.0) + exp(-rr.y * 160.0); }
        float pr = prints(p);
        vec3 alb = fromScreen(dustc) * (0.97 + 0.26 * big + 0.16 * mid + 0.07 * fine + 0.10 * grit) * (1.0 - 0.10 * ruts * rutted);
        alb = mix(alb, fromScreen(vec3(0.46, 0.38, 0.31)) * (1.0 + 0.3 * fine), stone * 0.7);
        // Small waves of dust and the edges of prints, in the light of a low sun.
        float e = 0.022 + fp; vec2 g = vec2(0.0);
        g += 0.042 * vec2(noise((p + vec2(e, 0.0)) * 3.1) - noise(p * 3.1), noise((p + vec2(0.0, e)) * 3.1) - noise(p * 3.1)) * smoothstep(0.5, 0.1, fp);
        g += 0.024 * vec2(fbm((p + vec2(e, 0.0)) * 9.0, 3) - fbm(p * 9.0, 3), fbm((p + vec2(0.0, e)) * 9.0, 3) - fbm(p * 9.0, 3)) * smoothstep(0.1, 0.02, fp);
        g += 0.012 * vec2(cos((p.x * 0.35 + p.y + 0.6 * mid) * 26.0)) * vec2(0.35, 1.0) * smoothstep(0.05, 0.45, big + 0.1) * smoothstep(0.06, 0.02, fp);
        g -= 0.17 * vec2(prints(p + vec2(e, 0.0)) - pr, prints(p + vec2(0.0, e)) - pr) * smoothstep(0.2, 0.05, fp);
        // Crust that dried and opened.
        vec3 cell = voronoi(p * 2.3 + 0.35 * vec2(mid, big)); float crust = (0.25 + 0.75 * smoothstep(-0.05, 0.2, big)) * smoothstep(0.16, 0.05, fp), crack = smoothstep(0.055, 0.008, cell.y) * crust * (0.5 + 0.5 * smoothstep(-0.2, 0.3, mid));
        alb *= (1.0 - 0.42 * crack) * (1.0 + 0.10 * crust * (cell.z - 0.5));
        g += 0.010 * crust * (cell.z - 0.5) * vec2(noise(cell.zz * 31.0), noise(cell.zz * 57.0)) * smoothstep(0.08, 0.02, fp);
        vec3 s = normalize(sun); g *= clamp(s.z * 1.7, 0.16, 1.0);
        vec3 n = normalize(vec3(-g / e, 1.0));
        vec3 pv = vec3(p, 0.0) - poolAt; float pd = length(pv - s * dot(pv, s)) + 0.9 * noise(p * 0.22), inPool = smoothstep(poolR + 0.9, poolR - 0.9, pd);
        vec3 g3 = alb * (fromSun(lit) * inPool * max(dot(n, s), 0.0) + fromSun(under) * (0.75 + 0.25 * n.z));
        g3 *= 1.0 - 0.40 * max(pr, 0.0);
        if (doorOn > 0.001 && p.y < doorAt.y) {
            // The light of the room falls through the door, and the man stands in it.
            float u = (doorAt.y - doorL.y) / (p.y - doorL.y); vec3 q = mix(doorL, vec3(p, 0.0), u);
            float soft2 = 0.02 + 0.03 * (doorAt.y - p.y), beam = smoothstep(doorAt.x - soft2, doorAt.x + soft2, q.x) * smoothstep(doorAt.x + 0.9 * doorOpen + soft2, doorAt.x + 0.9 * doorOpen - soft2, q.x) * smoothstep(2.04 + soft2, 2.04 - soft2, q.z);
            vec2 to = p - doorL.xy; float along = clamp(dot(doorMan.xy - doorL.xy, to) / dot(to, to), 0.0, 1.0), off = length(doorL.xy + to * along - doorMan.xy), high = doorL.z * (1.0 - along);
            float body = smoothstep(0.17, 0.27 + soft2, off), legs = smoothstep(0.02, 0.10, abs(off - 0.09)), cut = along > 0.02 && along < 0.98 && high < 1.75 ? (high < 0.7 ? mix(legs, 1.0, smoothstep(0.17, 0.2, off)) : body) : 1.0;
            g3 += alb * vec3(1.0, 0.56, 0.22) * beam * cut * doorOn * 2.6 / (1.0 + 0.10 * dot(to, to));
        }
        c = mix(g3, fromScreen(fogc), smoothstep(haze.x, haze.y, t));
    } else if (d.z < 0.0) c = fromScreen(fogc);
    return c;
}`
/** Prints of boots in GLSL: `trail` is one walk from a place to another, and gives how deep the dust is pressed. */
export const BOOTS = `
float bootAt(vec2 q) { float sole = length(q * vec2(1.0 / 0.062, 1.0 / 0.115) - vec2(0.0, 0.5)) - 1.0, heel = length(q * vec2(1.0 / 0.048, 1.0 / 0.055) + vec2(0.0, 1.9)) - 1.0; float d = min(sole, heel); return smoothstep(0.16, -0.10, d) - 0.35 * smoothstep(0.22, 0.0, abs(d - 0.22)); }
float trail(vec2 p, vec2 a, vec2 b, float seed) {
    vec2 d = normalize(b - a), n = vec2(-d.y, d.x), q = p - a; float s = dot(q, d), l = length(b - a), o = dot(q, n), v = 0.0;
    if (abs(o) > 0.6 || s < -0.4 || s > l + 0.4) return 0.0;
    float k0 = floor(s / 0.72);
    for (float k = k0 - 1.0; k <= k0 + 1.0; k++) { if (k < 0.0 || k * 0.72 > l) continue; float side = mod(k, 2.0) * 2.0 - 1.0; vec2 c = vec2(o - side * 0.11 - 0.05 * (hash(k + seed) - 0.5), s - k * 0.72 - 0.06 * (hash(k * 3.0 + seed) - 0.5)); float w = 0.18 * side * (0.6 + hash(k + seed * 2.0)); c = vec2(c.x * cos(w) - c.y * sin(w), c.x * sin(w) + c.y * cos(w)); v = max(v, bootAt(c)); }
    return v;
}`
/** Dry lightning: 1 at a flash, gone in a fifth of a second, with a second stroke. */
export const strokeOf = (t: number, at: number) => { const u = t - at; return u < 0 || u > 0.5 ? 0 : Math.max(Math.exp(-u * 16), u > 0.09 ? 0.7 * Math.exp(-(u - 0.09) * 20) : 0) }

/** Haze that stands far away. What is soft in front of it has it behind its edges. */
const haze = (color: (t: number) => string) => part3d(mesh3d.sheet((u, v): Vec3 => [Math.cos(u * 6.2832) * 1600, Math.sin(u * 6.2832) * 1600, -2 + v * 190], 64, 4), { color, rough: 1, shadow: false, clear: (_u, v) => Math.pow(Math.max(0, 1 - v), 1.6) })
export interface WorldOptions { light: Lit; parts: readonly Part3D[]; flash?: (t: number) => number; bolt?: number; wall?: (t: number) => number; strike?: number; ruts?: number; door?: { on: (t: number) => number; open: (t: number) => number; lamp: Vec3; at: Vec3; man: Vec3 }; smoke?: readonly [number, number]; pool?: { at: Vec3; radius: number; sun: Vec3 }; aperture?: number; focus?: Vec3 | ((t: number) => Vec3); reach?: number; far?: boolean; samples?: number; shutter?: number; plain?: boolean; prints?: string; ground?: Part3D; lamps?: readonly object[]; exposure?: (t: number) => number; corners?: number; cornersReach?: number; soft?: number; uniforms?: Record<string, unknown> }
export function world(cam: Cam, o: WorldOptions): [Node, Solid3D] {
    const l = (t: number) => at(o.light, t), fl = o.flash ?? (() => 0)
    const sky = shader({
        camera: (t) => ({ eye: cam.eye(t), target: cam.target(t), lens: typeof cam.lens === 'number' ? cam.lens : cam.lens(t), ...(o.aperture ? { aperture: o.aperture, focus: typeof o.focus === 'function' ? o.focus(t) : o.focus } : {}) }),
        uniforms: { sun: (t: number) => l(t).sun, zenith: (t: number) => l(t).zenith, rim: (t: number) => l(t).rim, fogc: (t: number) => l(t).fog, storm: (t: number) => l(t).storm, flash: fl, boltAt: o.bolt ?? 0.25, wall: o.wall ?? (() => 0), strike: o.strike ?? 1, lit: (t: number) => { const k = l(t), f = fl(t); return mix3([0, 0, 0], mix3(k.sunColor, [0.9, 0.95, 1], clamp(f)), k.strength * (1 + 0.9 * f) * k.exposure) }, under: (t: number) => { const k = l(t); return mix3([0, 0, 0], mix3(k.top, k.horizon, 0.4), k.fill * k.exposure * (1 + 1.2 * fl(t))) }, haze: (t: number) => [l(t).from, l(t).to], dustc: [0.80, 0.69, 0.53], rutted: o.ruts ?? 0, doorOn: o.door?.on ?? 0, doorOpen: o.door?.open ?? 0, doorL: o.door?.lamp ?? [0, 0, 0], doorAt: o.door?.at ?? [0, 0, 0], doorMan: o.door?.man ?? [0, 0, 0], smokeAz: o.smoke ?? [99, 99], poolAt: o.pool?.at ?? [0, 0, 0], poolR: o.pool ? o.pool.radius : 9000, ...(o.uniforms ?? {}) } as never,
        samples: { film: o.aperture ? 16 : 6, draft: 2 }, shutter: 1 / 60, tone: 'film', glsl: (o.prints ?? 'float prints(vec2 p) { return 0.0; }') + SKY,
    })
    const solids = solid3d({
        eye: cam.eye, target: cam.target, lens: cam.lens, detail: 1, tone: 'film', soft: o.soft ?? 0.02, corners: { strength: o.corners ?? 0.65, reach: o.cornersReach ?? 0.22 },
        exposure: (t) => l(t).exposure * (o.exposure?.(t) ?? 1),
        sun: (t) => { const k = l(t), f = fl(t); return { from: k.sun, color: hex(mix3(k.sunColor, [0.9, 0.95, 1], clamp(f))), strength: k.strength * (1 + 0.9 * f) } },
        sky: (t) => { const k = l(t), f = fl(t); return { top: hex(mix3(k.top, [0.8, 0.88, 1], f * 0.6)), horizon: hex(mix3(k.horizon, [0.8, 0.85, 0.95], f * 0.5)), ground: hex(k.ground), strength: k.fill * (1 + 1.2 * f) } },
        fog: (t) => { const k = l(t); return { color: hex(mix3(k.fog, [0.75, 0.8, 0.9], fl(t) * 0.4)), from: k.from, to: k.to } },
        ...(o.lamps ? { lights: o.lamps as never } : {}), ...(o.aperture ? { aperture: o.aperture, focus: o.focus } : {}), ...(o.samples ? { samples: { film: o.samples, draft: 4 } } : {}), shutter: o.shutter ?? 1 / 60,
    })
    solids.add(catcher(o.reach), ...(o.far === false ? [] : [haze((t) => hex(mix3(l(t).fog, l(t).rim, 0.5)))]), ...o.parts)
    if (o.pool) {
        // The cloud that keeps the sun from the rest: a disc with a hole, far up, that only throws its shadow.
        const { at: mid, radius, sun } = o.pool, l = Math.hypot(...sun), n: Vec3 = [sun[0] / l, sun[1] / l, sun[2] / l]
        solids.add(part3d(mesh3d.lathe([[90, 0], [radius, 0]], { sides: 96 }), { color: '#000000', rough: 1 }, aim([mid[0] + n[0] * 70, mid[1] + n[1] * 70, mid[2] + n[2] * 70], [mid[0] + n[0] * 71, mid[1] + n[1] * 71, mid[2] + n[2] * 71])))
    }
    return [sky, solids]
}
/** The plain catches the shadows of what stands on it. Its dust is in the picture behind. */
const catcher = (reach = 1400) => part3d(mesh3d.sheet((u, v): Vec3 => [(u - 0.5) * reach, (v - 0.5) * reach, 0], 2, 2), { color: '#3a2c22', rough: 1, catcher: 0.62, shadow: false })

const rock = mesh3d.paint(mesh3d.ball(1, { sides: 10 } as never), ([x, y, z]) => { const g = 170 + 60 * Math.sin(x * 9 + z * 4) * Math.sin(y * 7 + x * 3); return [g, g * 0.97, g * 0.92, 1] })
const tuft = mesh3d.merge(...Array.from({ length: 26 }, (_, k) => { const a = k * 2.4, l = 0.10 + 0.20 * hash(k * 3.1), w = 0.03 + 0.10 * hash(k * 1.7); return [mesh3d.tube([[0.012 * Math.cos(a), 0.012 * Math.sin(a), 0], [Math.cos(a) * w * 0.35, Math.sin(a) * w * 0.35, l * 0.62], [Math.cos(a + 0.3) * w, Math.sin(a + 0.3) * w, l * (0.8 + 0.2 * hash(k))]], (u: number) => 0.0026 * (1 - u) + 0.0004, { sides: 4 }), pose3d()] as const }))
/** Stones and dry grass around a place, and none where `clear` says so. */
export function litter(mid: readonly [number, number], reach: number, count: number, clear: (x: number, y: number) => boolean = () => false, seed = 0): Part3D[] {
    const spot = (i: number): Vec3 => { const a = hash(i * 1.37 + seed) * 6.283, r = reach * Math.pow(hash(i * 2.91 + seed), 0.62); return [mid[0] + Math.cos(a) * r, mid[1] + Math.sin(a) * r, 0] }
    return [
        instances3d(rock, { color: '#a08a6e', rough: 1 }, count, (i) => { const p = spot(i), s = 0.012 + 0.05 * Math.pow(hash(i * 5.7), 4); return clear(p[0], p[1]) ? null : { at: [p[0], p[1], s * 0.3], turn: [hash(i) * 6, hash(i * 2) * 6, hash(i * 3) * 6], scale: [s * (0.8 + hash(i * 7)), s, s * 0.7] } }),
        instances3d(tuft, { color: '#9c8a5e', rough: 1, through: 0.25 }, Math.round(count / 5), (i) => { const p = spot(i + 5000); return clear(p[0], p[1]) ? null : { at: p, turn: [0.25, 0.1 * hash(i), hash(i * 3) * 6], scale: 0.6 + 1.0 * hash(i * 9), color: hash(i * 4) > 0.5 ? '#a8946a' : '#86795a' } }),
    ]
}

// ── Dust ────────────────────────────────────────────────────────────────────
/** Dust in the air over the picture: GLSL with `float air(vec3 p)`, how thick it is at a place. */
export function dust(cam: Cam, o: { air: string; uniforms?: Record<string, unknown>; color?: Vec3; shade?: Vec3; sun?: Vec3; far?: number; steps?: number; block?: string; pool?: { at: Vec3; radius: number; sun: Vec3 }; lens?: string; samples?: number }): Node {
    return shader({
        camera: (t) => ({ eye: cam.eye(t), target: cam.target(t), lens: typeof cam.lens === 'number' ? cam.lens : cam.lens(t) }),
        uniforms: { sunlit: o.color ?? [0.95, 0.80, 0.58], shade: o.shade ?? [0.50, 0.40, 0.30], toSun: o.pool?.sun ?? o.sun ?? [-0.6, -0.55, 0.8], poolAt: o.pool?.at ?? [0, 0, 0], poolR: o.pool ? o.pool.radius : 9000, ...(o.uniforms ?? {}) } as never,
        samples: { film: o.samples ?? 6, draft: 2 }, tone: 'plain', glsl: `
        ${o.air}
        vec4 light(Ray r) {
            float T = 1.0; vec3 sum = vec3(0.0); float far = ${(o.far ?? 60).toFixed(1)};
            float top = 7.0; if (r.direction.z < -0.001) far = min(far, r.origin.z / -r.direction.z);
            ${o.block ?? ''}
            float dt = far / ${(o.steps ?? 40).toFixed(1)}, t = dt * random(1);
            vec3 ts = normalize(toSun);
            for (int i = 0; i < ${o.steps ?? 40}; i++) {
                vec3 p = r.origin + r.direction * t;
                float d = air(p);
                if (d > 0.002) {
                    float s = clamp(exp(-(air(p + ts * 0.35) * 0.5 + air(p + ts * 0.9) * 0.7) * 0.8) * 0.85 + 0.3 * smoothstep(0.0, 2.5, p.z), 0.0, 1.0);
                    vec3 pv = p - poolAt; s *= mix(0.05, 1.0, smoothstep(poolR + 0.5, poolR - 0.5, length(pv - ts * dot(pv, ts))));
                    float k = 1.0 - exp(-d * dt);
                    sum += T * k * mix(shade, sunlit, s); T *= 1.0 - k;
                    if (T < 0.02) break;
                }
                t += dt;
            }
            ${o.lens ?? ''}
            return vec4(fromScreen(sum / max(1.0 - T, 0.001)), 1.0 - T);
        }`,
    })
}
/** A puff of dust for each of many falls: the place of it, and the time when it starts. */
export function puffs(cam: Cam, sources: readonly (readonly [number, number, number])[], o: { color?: Vec3; shade?: Vec3; size?: number; left?: (t: number) => number } = {}): Node {
    return shader({
        camera: (t) => ({ eye: cam.eye(t), target: cam.target(t), lens: typeof cam.lens === 'number' ? cam.lens : cam.lens(t) }),
        uniforms: { sunlit: o.color ?? [0.93, 0.82, 0.64], shade: o.shade ?? [0.45, 0.38, 0.31], big: o.size ?? 1, left: o.left ?? (() => 1) }, textures: { srcs: sources.map((v) => [...v] as [number, number, number]) }, samples: { film: 4, draft: 1 }, tone: 'plain',
        glsl: `vec4 light(Ray r) {
            float T = 1.0; vec3 sum = vec3(0.0);
            for (int i = 0; i < srcsCount; i++) {
                vec3 s = srcs(i); float u = time - s.z;
                if (u < 0.0 || u > 12.0) continue;
                float R = big * (2.6 + 8.5 * (1.0 - exp(-1.1 * u))); vec3 c = vec3(s.xy + vec2(1.2, -1.5) * u, 0.6 + R * 0.36), d = c - r.origin;
                float t = dot(d, r.direction); if (t < 0.0) continue;
                vec3 q = r.origin + r.direction * t - c; if (abs(q.x) > R * 2.0 || abs(q.z) > R * 1.6) continue;
                q.z *= 1.45; float g = exp(-dot(q, q) / (R * R) * 1.7);
                if (g < 0.02) continue;
                vec3 at = r.origin + r.direction * t;
                float n = 0.5 + 0.95 * fbm(vec3(at.x * 0.17, at.z * 0.22 - u * 0.35, float(i) * 1.7), 4);
                float a = clamp(g * g * n * 2.1, 0.0, 0.96) * exp(-u * 0.26) * left * smoothstep(0.0, 0.14, u) * smoothstep(-0.3, 0.8, at.z);
                sum += T * a * mix(shade, sunlit, clamp(0.42 + 0.5 * q.z / R - 0.25 * q.x / R + 0.5 * (n - 0.55), 0.0, 1.0)); T *= 1.0 - a;
                if (T < 0.02) break;
            }
            return vec4(fromScreen(sum / max(1.0 - T, 0.001)), 1.0 - T);
        }`,
    })
}
/**
 * A cloud of dust that hits the lens: lumps with a lit side and a dark side, which roll up and to the right, grow, and tear open.
 * `cover` is how much of the picture they take, from 0 to 1. Also at 1 they have their shape.
 */
export function billow(cover: (t: number) => number): Node {
    return shader({
        uniforms: { cover }, samples: { film: 6, draft: 2 }, tone: 'plain', shutter: 1 / 60,
        glsl: `
        float bl(vec2 q) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { float v = noise(q); s += a * sqrt(v * v + 0.004); q = mat2(0.8, -0.6, 0.6, 0.8) * q * 2.03 + vec2(3.1, 1.7); a *= 0.52; } return 1.55 * s; }
        vec4 paint(vec2 at) {
            if (cover < 0.004) return vec4(0.0);
            vec2 p = at / 540.0; float k = time * 1.5;
            vec4 sum = vec4(0.0);
            // Far, middle and near lumps: the near ones are large and fast.
            for (int i = 0; i < 3; i++) {
                float fi = float(i), z = 1.75 - 0.5 * fi;
                vec2 q = p * z + vec2(-k * (0.5 + 0.45 * fi), k * (0.55 + 0.5 * fi)) + fi * vec2(7.3, 2.9);
                q += 0.22 * vec2(noise(q * 0.9 + 3.0), noise(q * 0.9 + 11.0));
                float n = bl(q), lit = clamp(0.5 + 1.1 * (n - bl(q + vec2(-0.12, -0.16))), 0.0, 1.0), big = 0.5 + 0.5 * noise(q * 0.42);
                // It comes from below, and leaves at the top.
                float edge = cover * 2.35 - 0.62 - 0.34 * (0.5 - 0.5 * p.y) - 0.16 * fi, a = smoothstep(0.0, 0.5, edge + 0.75 * (n - 0.5) + 0.6 * (big - 0.5)) * (0.88 - 0.14 * fi);
                vec3 c = fromScreen(mix(vec3(0.50, 0.41, 0.30), vec3(0.90, 0.79, 0.61), smoothstep(0.05, 1.0, lit) * (0.5 + 0.5 * n)) * (0.80 + 0.22 * big) * (1.0 - 0.10 * fi));
                sum.rgb += (1.0 - sum.a) * a * c; sum.a += (1.0 - sum.a) * a;
            }
            return vec4(sum.rgb / max(sum.a, 0.001), sum.a);
        }`,
    })
}
