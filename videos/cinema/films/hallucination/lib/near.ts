// The same front for a near eye: boards, a door and trims as distances, so that grain, nails, and the edge of old paint have a relief that the sun can rake.
import { field3d, type Part3D, type Pose3D } from 'vizmatic/stage'
import { H, HD, HDOOR, HH, HOLES, HW, HWIN, TOP, W } from './wood'

const BOARD = W / Math.round(W / 0.21)
const f = (n: number) => n.toFixed(4)
/** Old wood and old paint, in meters of the surface. `k` is the board. */
export const OLD = `
float fib(vec2 q, float k) {
    q.x += 0.016 * noise(vec2(q.y * 0.7 + k * 9.0, k)) + 0.004 * noise(vec2(q.y * 4.0 + k, q.x * 9.0)) + k * 0.731; q.y += 1.7 * k;
    float n = 0.34 * noise(vec2(q.x * 42.0, q.y * 0.9)) + 0.28 * noise(vec2(q.x * 115.0, q.y * 2.3)) + 0.22 * noise(vec2(q.x * 290.0, q.y * 5.0)) + 0.16 * noise(vec2(q.x * 640.0, q.y * 14.0));
    return clamp(0.5 + 0.75 * n, 0.0, 1.0);
}
float openOf(vec2 q, float k) { float n = noise(vec2(q.x * 19.0 + k * 3.1 + 0.4 * noise(vec2(q.y * 1.1, k)), q.y * 0.42 + k * 2.3)); return smoothstep(0.035, 0.0, abs(n)) * smoothstep(0.0, 0.35, noise(vec2(q.x * 5.0 + k, q.y * 0.9))); }
float peelOf(vec2 q, float k, float edge, float less) {
    float big = noise(q * vec2(1.3, 0.8) + vec2(4.0, k * 0.4)), mid = fbm(q * vec2(7.0, 2.0) + k * 3.1, 3), small = fbm(q * vec2(34.0, 11.0) + k, 3);
    float n = 0.42 * big + 0.55 * mid + 0.42 * small + 0.35 * (fib(q, k) - 0.5) + 0.55 * exp(-q.y * 1.5) + 0.26 * exp(-edge * 60.0) - less;
    return smoothstep(0.0, 0.035, n);
}`
const holes = (list: readonly (readonly [number, number, number, number])[]) => list.map(([x, z, w, h]) => `d = max(d, -(sdBox(vec3(p.x - ${f(x)}, 0.0, p.z - ${f(z)}), vec3(${f(w / 2)}, 1.0, ${f(h / 2)}))));`).join('\n')
const RAILS = [0.28, 2.75, 3.5, 5.62, 6.9]
/** The painted boards of a front. */
export const nearBoards = (paint: string, less = 0.34, pose?: Pose3D): Part3D => field3d({
    bound: [[-W / 2 - 0.02, -0.06, -0.02], [W / 2 + 0.02, 0.06, H + 0.02]], steps: 90, step: 0.85,
    material: { color: '#ffffff', rough: 0.86 }, uniforms: { ink: paint, less },
    distance: `${OLD}
    float map(vec3 p) {
        float k = floor((p.x + ${f(W / 2)}) / ${f(BOARD)}), lx = p.x + ${f(W / 2)} - (k + 0.5) * ${f(BOARD)};
        lx += 0.006 * (hash(k * 2.3) - 0.5) * p.z * 0.3;
        float off = 0.012 * (hash(k * 9.1) - 0.5) + 0.006 * noise(vec2(p.z * 0.8, k * 3.0));
        vec2 b = vec2(abs(lx) - (${f(BOARD / 2)} - 0.0015 - 0.0035 * hash(k + 0.5)), abs(p.y - off) - 0.022);
        float d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 0.003;
        d = max(d, max(0.05 * hash(k * 7.7) - p.z, p.z - ${f(H)}));
        ${holes(HOLES)}
        if (d < 0.012) {
            float edge = ${f(BOARD / 2)} - abs(lx), pe = peelOf(p.xz, k, edge, less), g = fib(p.xz, k);
            d -= 0.0011 * (1.0 - pe) * (1.0 + 0.2 * noise(p.xz * 60.0)) + 0.0016 * (g - 0.6) * (0.25 + 0.75 * pe) - 0.004 * openOf(p.xz, k);
            ${RAILS.map((r) => `{ vec2 n = vec2(abs(lx) - ${f(BOARD * 0.26)}, p.z - ${f(r)} - 0.008 * (hash(k * 3.0 + ${f(r)}) - 0.5)); d = min(d, length(vec3(n.x, (p.y - off + 0.0245) * 1.6, n.y)) - 0.0058); }`).join('\n')}
        }
        return d;
    }`,
    paint: `
    vec3 paint(vec3 p) {
        float k = floor((p.x + ${f(W / 2)}) / ${f(BOARD)}), lx = p.x + ${f(W / 2)} - (k + 0.5) * ${f(BOARD)}, edge = ${f(BOARD / 2)} - abs(lx);
        float pe = peelOf(p.xz, k, edge, less), g = fib(p.xz, k), tone = 0.88 + 0.16 * hash(k * 3.7);
        float lip = smoothstep(0.02, 0.4, pe) * smoothstep(0.98, 0.5, pe);
        vec3 wood = mix(vec3(0.12, 0.10, 0.085), vec3(0.40, 0.365, 0.32), g) * (0.85 + 0.25 * noise(p.xz * vec2(3.0, 0.8) + k)) * (1.0 - 0.6 * openOf(p.xz, k));
        vec3 c = ink * tone * (1.0 + 0.10 * fbm(p.xz * vec2(1.1, 0.6) + k, 3) + 0.06 * noise(p.xz * 45.0) + 0.05 * (g - 0.5)) * (1.0 - 0.35 * openOf(p.xz, k));
        c = mix(c, wood, pe); c = mix(c, vec3(0.80, 0.80, 0.76) * tone, lip * 0.55);
        float streak = smoothstep(0.1, 0.6, noise(vec2(p.x * 9.0, p.z * 0.3 + 4.0))) * 0.16;
        c *= 1.0 - streak;
        ${RAILS.map((r) => `{ vec2 n = vec2(abs(lx) - ${f(BOARD * 0.26)}, p.z - ${f(r)} - 0.008 * (hash(k * 3.0 + ${f(r)}) - 0.5)); float run = exp(-abs(n.x + 0.003 * noise(vec2(p.z * 12.0, k))) * 230.0) * smoothstep(0.0, -0.01, n.y) * exp(n.y * 6.5) * (0.3 + 0.7 * hash(k * 1.7 + ${f(r)} + sign(lx))); c = mix(c, vec3(0.30, 0.12, 0.05), run * 0.75); if (length(n) < 0.0068) c = vec3(0.10, 0.06, 0.04); }`).join('\n')}
        float dusty = exp(-p.z * 2.4) * (0.55 + 0.5 * noise(p.xz * vec2(5.0, 3.0)));
        c = mix(c, vec3(0.62, 0.47, 0.29), clamp(dusty, 0.0, 0.85));
        return c;
    }`,
}, pose)
/** The door of our front. Its hinge is at its left edge. */
export const nearDoor = (paint: string, less = 0.5, pose?: Pose3D): Part3D => field3d({
    bound: [[-0.6, -0.06, -0.01], [0.6, 0.05, 2.2]], steps: 90, step: 0.85, material: { color: '#ffffff', rough: 0.6 }, uniforms: { ink: paint, less },
    distance: `${OLD}
    float panelOf(vec2 q, vec2 half2) { return length(max(abs(q) - half2, 0.0)) + min(max(abs(q.x) - half2.x, abs(q.y) - half2.y), 0.0); }
    float map(vec3 p) {
        float d = sdBox(p - vec3(0.0, 0.0, 1.09), vec3(0.57, 0.022, 1.09)) - 0.002;
        vec2 q = vec2(abs(p.x) - 0.265, p.z), a = q - vec2(0.0, p.z < 1.0 ? 0.58 : 1.55); vec2 h2 = vec2(0.185, p.z < 1.0 ? 0.33 : 0.46);
        float e = panelOf(a, h2);
        // A moulding, a groove, and a panel that stands in it.
        float sink = 0.013 * smoothstep(0.004, -0.010, e) - 0.006 * smoothstep(0.012, 0.0, abs(e + 0.004)) - 0.010 * smoothstep(-0.034, -0.075, e);
        d += sink;
        if (d < 0.012) { float k = 3.0 + step(0.0, p.x) + 2.0 * step(1.0, p.z), pe = peelOf(p.xz, k, max(0.0, abs(e)), less), g = fib(p.xz, k); d -= 0.0009 * (1.0 - pe) + 0.0012 * (g - 0.6) * (0.3 + 0.7 * pe) - 0.003 * openOf(p.xz, k); }
        return d;
    }`,
    paint: `
    vec3 paint(vec3 p) {
        vec2 q = vec2(abs(p.x) - 0.265, p.z), a = q - vec2(0.0, p.z < 1.0 ? 0.58 : 1.55); vec2 h2 = vec2(0.185, p.z < 1.0 ? 0.33 : 0.46);
        float e = panelOf(a, h2), k = 3.0 + step(0.0, p.x) + 2.0 * step(1.0, p.z), pe = peelOf(p.xz, k, max(0.0, abs(e)), less), g = fib(p.xz, k);
        float lip = smoothstep(0.02, 0.4, pe) * smoothstep(0.98, 0.5, pe);
        vec3 wood = mix(vec3(0.10, 0.08, 0.065), vec3(0.34, 0.29, 0.24), g) * (1.0 - 0.6 * openOf(p.xz, k));
        vec3 c = ink * (1.0 + 0.16 * fbm(p.xz * vec2(1.4, 0.8), 3) + 0.08 * noise(p.xz * 50.0) + 0.08 * (g - 0.5)) * (1.0 - 0.4 * openOf(p.xz, k));
        c = mix(c, wood, pe); c = mix(c, vec3(0.62, 0.44, 0.38), lip * 0.5);
        // Where hands were: the paint is darker and it shines.
        c *= 1.0 - 0.35 * exp(-dot(p.xz - vec2(0.46, 1.06), p.xz - vec2(0.46, 1.06)) * 60.0) - 0.22 * exp(-dot(p.xz - vec2(0.0, 1.42), p.xz - vec2(0.0, 1.42)) * 70.0);
        float ledge = smoothstep(0.02, 0.0, abs(e + 0.002)) * smoothstep(-h2.y * 0.86, -h2.y * 0.99, a.y), dusty = exp(-p.z * 3.0) * 0.6 + ledge * 0.16 * (0.5 + 0.5 * noise(p.xz * 14.0));
        return mix(c, vec3(0.62, 0.47, 0.29), clamp(dusty, 0.0, 0.8));
    }`,
}, pose)
/** Every cream board of a front, as trimMesh has them. The two sides are the same, so the list is one half of it. */
const trims: readonly (readonly [x: number, y: number, z: number, w: number, d: number, h: number])[] = (() => {
    const out: [number, number, number, number, number, number][] = []
    for (const [i, [x, z, w, h]] of HOLES.entries()) {
        if (x < 0) continue
        const t = 0.11, d = 0.1, y = -0.05, hood = i === 0 ? 0.5 : 0.24
        out.push([x + w / 2 + t / 2, y, z, t, d, h + 0.1], [x, y, z + h / 2 + t / 2, w + 2 * t, d, t])
        if (x > 0) out.push([x - w / 2 - t / 2, y, z, t, d, h + 0.1])
        if (i > 0) out.push([x, -0.08, z - h / 2 - 0.035, w + 0.36, 0.17, 0.07])
        out.push([x, -hood / 2, z + h / 2 + 0.17, w + 0.5, hood, 0.08], [x, -hood * 0.3, z + h / 2 + 0.1, w + 0.36, hood * 0.6, 0.07])
        if (i > 1) { const across = w > 1.5 ? 3 : 2; for (let k = 1; k < across; k++) out.push([x - w / 2 + k * w / across, 0, z, 0.045, 0.05, h]); out.push([x, 0, z, w, 0.05, 0.045]) }
    }
    out.push([W / 2 - 0.17, -0.07, H / 2, 0.34, 0.12, H], [W / 2 - 0.17, -0.09, 0.25, 0.46, 0.18, 0.5], [W / 2 - 0.17, -0.09, H - 0.08, 0.46, 0.18, 0.16])
    out.push([0, -0.07, 3.16, W, 0.1, 0.16], [0, -0.17, 3.27, W + 0.1, 0.34, 0.1])
    out.push([0, -0.3, TOP - 0.07, W + 0.5, 0.62, 0.14], [0, -0.21, TOP - 0.2, W + 0.3, 0.44, 0.12], [0, -0.1, TOP - 0.34, W + 0.1, 0.2, 0.16])
    out.push([0, -0.07, 7.02, W - 0.9, 0.05, 0.07], [0, -0.07, 5.78, W - 0.9, 0.05, 0.07], [W / 2 - 0.45, -0.07, 6.4, 0.07, 0.05, 1.3])
    return out
})()
/** The cream boards of a front. */
export const nearTrim = (paint: string, less = 0.5, pose?: Pose3D): Part3D => field3d({
    bound: [[-W / 2 - 0.3, -0.66, -0.01], [W / 2 + 0.3, 0.04, TOP + 0.02]], steps: 90, step: 0.9, material: { color: '#ffffff', rough: 0.8 }, uniforms: { ink: paint, less },
    distance: `${OLD}
    float bx(vec3 p, vec3 c, vec3 h) { return sdBox(p - c, h); }
    float map(vec3 p) {
        vec3 q = vec3(abs(p.x), p.yz); float d = 9.0;
        ${trims.map(([x, y, z, w, dd, h]) => `d = min(d, bx(q, vec3(${f(x)}, ${f(y)}, ${f(z)}), vec3(${f(w / 2 - 0.004)}, ${f(dd / 2 - 0.004)}, ${f(h / 2 - 0.004)})));`).join('\n        ')}
        for (int i = 0; i < 7; i++) d = min(d, bx(q, vec3(float(i) * ${f((W - 0.4) / 12)}, -0.18, ${f(TOP - 0.42)}), vec3(0.061, 0.176, 0.146)));
        d -= 0.004;
        if (d < 0.012) {
            bool lies = false; vec2 s = vec2(p.x + p.y * 1.7, p.z);
            float k = floor(p.x * 1.7 + 40.0) + floor(p.z * 0.6) * 7.0, pe = peelOf(s * 1.3, k, 0.03 + 0.03 * noise(s * 3.0), less), g = fib(s, k);
            d -= 0.0010 * (1.0 - pe) + 0.0012 * (g - 0.6) * (0.3 + 0.7 * pe) - 0.003 * openOf(s, k);
        }
        return d;
    }`,
    paint: `
    vec3 paint(vec3 p) {
        vec2 s = vec2(p.x + p.y * 1.7, p.z);
        float k = floor(p.x * 1.7 + 40.0) + floor(p.z * 0.6) * 7.0, pe = peelOf(s * 1.3, k, 0.03 + 0.03 * noise(s * 3.0), less), g = fib(s, k);
        float lip = smoothstep(0.02, 0.4, pe) * smoothstep(0.98, 0.5, pe);
        vec3 wood = mix(vec3(0.12, 0.10, 0.085), vec3(0.38, 0.345, 0.30), g) * (1.0 - 0.6 * openOf(s, k));
        vec3 c = ink * (1.0 + 0.12 * fbm(s * vec2(1.4, 0.9), 3) + 0.06 * noise(s * 40.0) + 0.05 * (g - 0.5)) * (1.0 - 0.35 * openOf(s, k));
        c = mix(c, wood, pe); c *= 1.0 + 0.12 * lip;
        c *= 1.0 - 0.20 * smoothstep(0.1, 0.6, noise(vec2(s.x * 11.0, s.y * 0.5)));
        float dusty = exp(-p.z * 2.4) * (0.6 + 0.5 * noise(s * vec2(5.0, 3.0)));
        return mix(c, vec3(0.62, 0.47, 0.29), clamp(dusty, 0.0, 0.85));
    }`,
}, pose)
/** The back of a front: boards that lie, studs, rails and two braces, all bare. */
export const nearBack = (pose?: Pose3D): Part3D => field3d({
    bound: [[-W / 2 - 0.02, 0.02, -0.02], [W / 2 + 0.02, 0.36, H + 0.02]], steps: 80, step: 0.9, material: { color: '#ffffff', rough: 0.95 },
    distance: `${OLD}
    float sheath(vec3 p) {
        float bh = ${f(H / 30)}, k = floor(p.z / bh), lz = p.z - (k + 0.5) * bh;
        vec2 b = vec2(abs(lz) - (bh * 0.5 - 0.002), abs(p.y - 0.042 - 0.006 * hash(k * 3.0)) - 0.011);
        float d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 0.002, cut = p.x - (mod(k, 4.0) - 1.5) * 1.1;
        d = max(d, 0.0022 - abs(cut)); d = max(d, abs(p.x) - ${f(W / 2 - 0.02)}); d = max(d, max(-p.z, p.z - ${f(H - 0.02)}));
        ${holes(HOLES)}
        ${HOLES.slice(2).map(([x, z, w, h]) => `d = min(d, sdBox(p - vec3(${f(x)}, 0.05, ${f(z)}), vec3(${f(w / 2)}, 0.009, ${f(h / 2 + 0.04)})));`).join('\n        ')}
        return d;
    }
    float frame(vec3 p) {
        float ax = abs(p.x), d = 9.0;
        ${[3.5, 2.1, 0.85].map((x) => `d = min(d, sdBox(vec3(ax - ${f(x)}, p.y - 0.13, p.z - ${f(H / 2)}), vec3(0.046, 0.066, ${f(H / 2 - 0.03)})));`).join(' ')}
        ${[0.25, 2.75, 3.5, 5.6, 7.0].map((z) => `d = min(d, sdBox(p - vec3(0.0, 0.232, ${f(z)}), vec3(${f(W / 2)}, 0.036, 0.056)));`).join(' ')}
        vec3 q = vec3(ax - 2.8, p.y - 0.30, p.z - 1.75); q.xz = turn(q.xz, 0.42); d = min(d, sdBox(q, vec3(0.044, 0.036, 2.2)));
        return d - 0.003;
    }
    vec2 wayOf(vec3 p) { float s = sheath(p), fr = frame(p); if (s < fr) return vec2(p.x, p.z); return p.y > 0.185 ? vec2(p.x, p.z + p.y) : vec2(p.z, p.x + p.y); }
    float map(vec3 p) {
        float d = min(sheath(p), frame(p));
        if (d < 0.01) { vec2 w = wayOf(p), q = vec2(w.y * 1.4, w.x); float k = floor(w.y * 4.17), g = fib(q, k); d += 0.0024 * (0.6 - g) + 0.004 * openOf(q * vec2(0.45, 0.7), k); }
        return d;
    }`,
    paint: `
    vec3 paint(vec3 p) {
        vec2 w = wayOf(p), q = vec2(w.y * 1.4, w.x); float k = floor(w.y * 4.17), g = fib(q, k), m = fbm(q * vec2(3.0, 0.7) + k, 3);
        vec3 c = mix(vec3(0.085, 0.072, 0.06), vec3(0.31, 0.275, 0.235), clamp(g * 0.9 + 0.2 * m, 0.0, 1.0)) * (0.80 + 0.34 * hash(k * 1.3 + floor(w.x * 0.45))) * (1.0 - 0.45 * openOf(q * vec2(0.45, 0.7), k));
        float knot = voronoi(vec2(w.x * 0.8, w.y * 4.0) + k).x; c *= 1.0 - 0.5 * smoothstep(0.10, 0.03, knot);
        return mix(c, vec3(0.5, 0.39, 0.26), 0.5 * exp(-p.z * 3.0));
    }`,
}, pose)
/** The small house of bare boards. It is hollow, its door and its window are open holes. */
export const nearHouse = (pose?: Pose3D): Part3D => field3d({
    bound: [[-HW / 2 - 0.45, -0.6, -0.02], [HW / 2 + 0.45, HD + 0.4, HH + 1.65]], steps: 110, step: 0.85, material: { color: '#ffffff', rough: 0.95 },
    distance: `${OLD}
    const float SN = ${f(1.5 / Math.hypot(1.5, HW / 2))}, CS = ${f(HW / 2 / Math.hypot(1.5, HW / 2))};
    float roofT(vec3 p) { return abs(p.x) * SN + (p.z - ${f(HH + 1.5)}) * CS; }
    vec2 wallAt(vec3 p) { float fx = ${f(HW / 2)} - abs(p.x), fy = min(p.y, ${f(HD)} - p.y); return fx < fy ? vec2(p.y + 3.0 * sign(p.x), p.z) : vec2(p.x, p.z); }
    float walls(vec3 p) {
        float d = sdBox(p - vec3(0.0, ${f(HD / 2)}, 2.0), vec3(${f(HW / 2)}, ${f(HD / 2)}, 2.0)); d = max(d, roofT(p));
        d = max(d, -sdBox(p - vec3(0.0, ${f(HD / 2)}, 2.0), vec3(${f(HW / 2 - 0.06)}, ${f(HD / 2 - 0.06)}, 2.2)));
        vec2 w = wallAt(p); float k = floor(w.x / 0.2), lx = w.x - (k + 0.5) * 0.2;
        d += 0.012 * (hash(k * 5.3) - 0.5) + 0.012 * smoothstep(0.0965, 0.0995, abs(lx));
        d = max(d, -sdBox(p - vec3(${f(HDOOR[0])}, 0.0, ${f(HDOOR[1])}), vec3(${f(HDOOR[2] / 2)}, 0.2, ${f(HDOOR[3] / 2)})));
        d = max(d, -sdBox(p - vec3(${f(HWIN[0])}, 0.0, ${f(HWIN[1])}), vec3(${f(HWIN[2] / 2)}, 0.2, ${f(HWIN[3] / 2)})));
        return d;
    }
    float roof(vec3 p) {
        float t = roofT(p) - 0.03, s = abs(p.x) * CS - (p.z - ${f(HH + 1.5)}) * SN, k = floor(s / 0.22), ls = s - (k + 0.5) * 0.22;
        t += 0.016 * (hash(k * 3.1 + sign(p.x)) - 0.5) - 0.05 * ls;
        float d = max(abs(t) - 0.018, abs(s - 1.55) - 1.60); d = max(d, abs(p.y - ${f(HD / 2)}) - ${f(HD / 2 + 0.3)} + 0.05 * hash(k * 7.0 + sign(p.x)));
        return max(d, abs(ls) - 0.1085);
    }
    float extra(vec3 p) {
        float d = sdBox(p - vec3(${f(HDOOR[0] - 0.51)}, -0.035, 1.05), vec3(0.05, 0.035, 1.05)); d = min(d, sdBox(p - vec3(${f(HDOOR[0] + 0.51)}, -0.035, 1.05), vec3(0.05, 0.035, 1.05))); d = min(d, sdBox(p - vec3(${f(HDOOR[0])}, -0.04, 2.12), vec3(0.62, 0.045, 0.06)));
        d = min(d, sdBox(p - vec3(${f(HWIN[0])}, -0.05, ${f(HWIN[1] - HWIN[3] / 2 - 0.04)}), vec3(0.52, 0.07, 0.035))); d = min(d, sdBox(p - vec3(${f(HWIN[0])}, -0.035, ${f(HWIN[1] + HWIN[3] / 2 + 0.05)}), vec3(0.50, 0.035, 0.05)));
        float ax = abs(p.x - ${f(HWIN[0])}); d = min(d, sdBox(vec3(ax - 0.45, p.y + 0.035, p.z - ${f(HWIN[1])}), vec3(0.05, 0.035, 0.45))); d = min(d, sdBox(vec3(ax, p.y - 0.02, p.z - ${f(HWIN[1])}), vec3(0.018, 0.018, 0.43))); d = min(d, sdBox(vec3(ax, p.y - 0.02, p.z - ${f(HWIN[1])}), vec3(0.4, 0.018, 0.018)));
        d = min(d, sdBox(p - vec3(${f(HDOOR[0])}, -0.28, 0.06), vec3(0.66, 0.28, 0.06)));
        return d - 0.003;
    }
    float kindOf(vec3 p) { float a = walls(p), b = roof(p), c = extra(p); return b < a && b < c ? 1.0 : c < a ? 2.0 : 0.0; }
    vec3 wayOf(vec3 p) { float n = kindOf(p); if (n > 1.5) return vec3(p.z > 2.0 || p.z < 0.15 ? p.zx : p.xz, n); if (n > 0.5) { float s = abs(p.x) * CS - (p.z - ${f(HH + 1.5)}) * SN; return vec3(s + 5.0 * sign(p.x), p.y, n); } return vec3(wallAt(p), n); }
    float map(vec3 p) {
        float d = min(min(walls(p), roof(p)), extra(p));
        if (d < 0.012) { vec3 w = wayOf(p); float k = floor(w.x / 0.2), g = fib(w.xy, k); d += 0.0030 * (0.6 - g) + 0.006 * openOf(w.xy, k); }
        return d;
    }`,
    paint: `
    vec3 paint(vec3 p) {
        vec3 w = wayOf(p); float k = floor(w.x / (w.z > 0.5 && w.z < 1.5 ? 0.22 : 0.2)), g = fib(w.xy, k), m = fbm(w.xy * vec2(2.0, 0.6) + k, 3);
        vec3 c = mix(vec3(0.12, 0.105, 0.09), vec3(0.46, 0.43, 0.385), clamp(g * 0.9 + 0.22 * m, 0.0, 1.0)) * (0.80 + 0.32 * hash(k * 1.9 + w.z)) * (1.0 - 0.55 * openOf(w.xy, k));
        if (w.z > 0.5 && w.z < 1.5) c *= vec3(0.74, 0.70, 0.68);
        float ax = abs(fract(w.x / 0.2) - 0.5); if (w.z < 0.5) for (int i = 0; i < 2; i++) { vec2 n = vec2((ax - 0.27) * 0.2, w.y - 0.35 - 1.75 * float(i)); float run = exp(-abs(n.x) * 240.0) * smoothstep(0.0, -0.01, n.y) * exp(n.y * 7.0) * hash(k + float(i)); c = mix(c, vec3(0.22, 0.10, 0.05), run * 0.7); if (length(n) < 0.006) c = vec3(0.06, 0.04, 0.035); }
        c *= 1.0 - 0.28 * smoothstep(0.15, 0.6, noise(vec2(w.x * 8.0, w.y * 0.35))) * step(w.z, 0.5);
        return mix(c, vec3(0.55, 0.43, 0.29), clamp(exp(-p.z * 2.6) * (0.6 + 0.4 * m), 0.0, 0.8));
    }`,
}, pose)
/** The door of the small house. Its hinge is at its left edge. */
export const nearHouseDoor = (pose?: Pose3D): Part3D => field3d({
    bound: [[-0.5, -0.06, 0], [0.5, 0.05, 2.06]], steps: 70, step: 0.9, material: { color: '#ffffff', rough: 0.93 },
    distance: `${OLD}
    float map(vec3 p) { float k = floor(p.x / 0.152), lx = p.x - (k + 0.5) * 0.152; float d = sdBox(p - vec3(0.0, 0.0, 1.02), vec3(0.446, 0.018 + 0.003 * hash(k), 1.0)); 
        d += 0.010 * smoothstep(0.0725, 0.0755, abs(lx)); d = min(d, sdBox(p - vec3(0.0, -0.026, 0.45), vec3(0.42, 0.012, 0.07)) - 0.003); d = min(d, sdBox(p - vec3(0.0, -0.026, 1.62), vec3(0.42, 0.012, 0.07)) - 0.003);
        if (d < 0.01) { bool rail = p.y < -0.0225; vec2 q = rail ? vec2(p.z, p.x) : p.xz; float g = fib(q, k); d += 0.0026 * (0.6 - g) + 0.005 * openOf(q, k); } return d; }`,
    paint: `vec3 paint(vec3 p) { bool rail = p.y < -0.0225; float k = rail ? 9.0 : floor(p.x / 0.152); vec2 q = rail ? vec2(p.z, p.x) : p.xz; float g = fib(q, k), m = fbm(q * vec2(3.0, 0.8) + k, 3);
        vec3 c = mix(vec3(0.10, 0.085, 0.07), vec3(0.38, 0.345, 0.30), clamp(g * 0.9 + 0.2 * m, 0.0, 1.0)) * (0.82 + 0.3 * hash(k * 2.7)) * (1.0 - 0.5 * openOf(q, k)); c *= 1.0 - 0.3 * exp(-dot(p.xz - vec2(0.36, 1.0), p.xz - vec2(0.36, 1.0)) * 50.0); return mix(c, vec3(0.5, 0.39, 0.26), 0.6 * exp(-p.z * 3.2)); }`,
}, pose)
/** Four planks that lie on each other, painted or bare, `w` wide. Their middle is at 0, 0, 0. */
export const nearPlanks = (w: number, paint: string | null, seed: number, pose?: Pose3D): Part3D => field3d({
    bound: [[-w / 2 - 0.02, -0.06, -0.5], [w / 2 + 0.02, 0.06, 0.5]], steps: 60, step: 0.88, material: { color: '#ffffff', rough: 0.9 }, uniforms: { ink: paint ?? '#8f887d', less: paint ? 0.42 : -3.0, half2: w / 2, seed },
    distance: `${OLD}
    float map(vec3 p) {
        float k = clamp(floor(p.z / 0.24 + 2.0), 0.0, 3.0), lz = p.z - (k - 1.5) * 0.24 - 0.004 * p.x * sin(k * 3.0 + seed);
        vec3 b = vec3(abs(p.x - 0.012 * sin(k * 5.0 + seed)) - half2 + 0.03 * hash(k + seed), abs(p.y - 0.008 * sin(k * 7.0 + seed)) - 0.018, abs(lz) - 0.1155);
        float d = length(max(b, 0.0)) + min(max(b.x, max(b.y, b.z)), 0.0) - 0.004;
        if (d < 0.012) { vec2 q = vec2(lz + k * 0.7, p.x + k * 1.9 + seed); float edge = 0.115 - abs(lz), pe = peelOf(q + vec2(0.0, 3.0), k + seed, edge, less), g = fib(q, k + seed); d -= 0.0011 * (1.0 - pe) + 0.0022 * (g - 0.6) * (0.3 + 0.7 * pe) - 0.004 * openOf(q, k + seed); vec2 n = vec2(abs(p.x) - half2 + 0.22, abs(lz) - 0.06); d = min(d, length(vec3(n.x, (p.y + 0.021) * 1.6, n.y)) - 0.006); }
        return d;
    }`,
    paint: `vec3 paint(vec3 p) {
        float k = clamp(floor(p.z / 0.24 + 2.0), 0.0, 3.0), lz = p.z - (k - 1.5) * 0.24 - 0.004 * p.x * sin(k * 3.0 + seed); vec2 q = vec2(lz + k * 0.7, p.x + k * 1.9 + seed); float edge = 0.115 - abs(lz), pe = peelOf(q + vec2(0.0, 3.0), k + seed, edge, less), g = fib(q, k + seed), m = fbm(q * vec2(4.0, 0.8) + k, 3);
        vec3 wood = mix(vec3(0.11, 0.095, 0.08), vec3(0.42, 0.385, 0.335), clamp(g * 0.9 + 0.2 * m, 0.0, 1.0)) * (0.8 + 0.3 * hash(k * 2.1 + seed)) * (1.0 - 0.55 * openOf(q, k + seed));
        vec3 c = mix(ink * (0.9 + 0.14 * hash(k * 3.7 + seed)) * (1.0 + 0.12 * m + 0.06 * noise(q * 40.0)) * (1.0 - 0.35 * openOf(q, k + seed)), wood, pe);
        vec2 n = vec2(abs(p.x) - half2 + 0.22, lz); float run = exp(-abs(n.x) * 220.0) * smoothstep(0.06, 0.04, n.y) * exp((n.y - 0.06) * 7.0) * hash(k + seed); c = mix(c, vec3(0.24, 0.10, 0.05), run * 0.6); if (length(vec2(n.x, abs(lz) - 0.06)) < 0.007) c = vec3(0.08, 0.05, 0.04);
        return c;
    }`,
}, pose)
/** A post or a shelf of bare wood. `size` is its width, depth and height. */
export const nearPost = (size: readonly [number, number, number], seed: number, pose?: Pose3D): Part3D => field3d({
    bound: [[-size[0] / 2 - 0.02, -size[1] / 2 - 0.02, -size[2] / 2 - 0.02], [size[0] / 2 + 0.02, size[1] / 2 + 0.02, size[2] / 2 + 0.02]], steps: 60, step: 0.9, material: { color: '#ffffff', rough: 0.93 }, uniforms: { s3: size, seed },
    distance: `${OLD}
    vec2 alongOf(vec3 p) { return s3.z > s3.x ? vec2(p.x + p.y * 1.3, p.z) : vec2(p.y + p.z * 1.3, p.x); }
    float map(vec3 p) { float d = sdBox(p, s3 * 0.5 - 0.006) - 0.006; if (d < 0.01) { vec2 q = alongOf(p); d += 0.0024 * (0.6 - fib(q, seed)) + 0.004 * openOf(q, seed); } return d; }`,
    paint: `vec3 paint(vec3 p) { vec2 q = alongOf(p); float g = fib(q, seed), m = fbm(q * vec2(4.0, 0.8) + seed, 3); vec3 c = mix(vec3(0.085, 0.07, 0.054), vec3(0.36, 0.31, 0.245), clamp(g * 0.9 + 0.2 * m, 0.0, 1.0)) * (1.0 - 0.55 * openOf(q, seed)); return c; }`,
}, pose)
