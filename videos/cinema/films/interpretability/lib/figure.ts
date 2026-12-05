// A woman in a long coat and rubber boots, from behind, and her bow. Meters. She looks to +y of her own place, and x is at her right.
import type { Vec3 } from 'vizmatic/stage'
import { val, type T } from './world'

export interface Pose {
    at: Vec3; yaw: number
    /** The way of a step, in radians, and how long a step is, from 0 to 1. */
    walk?: number; stride?: number
    /** Her wrists, in the world. Without them, her arms hang and swing. */
    right?: Vec3; left?: Vec3
    /** The bow, in the world: its frog and its head. */
    bow?: [Vec3, Vec3]
    nod?: number; look?: number; lean?: number
}
export function figureUniforms(p: T<Pose>) {
    const of = <X,>(f: (p: Pose) => X) => (t: number) => f(val(p, t))
    const own = (q: Pose, w: Vec3): Vec3 => { const x = w[0] - q.at[0], y = w[1] - q.at[1], c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [c * x + s * y, -s * x + c * y, w[2] - q.at[2]] }
    const hang = (q: Pose, side: 1 | -1): Vec3 => { const a = -Math.sin(q.walk ?? 0) * (q.stride ?? 0) * side; return [0.205 * side, 0.015 + 0.22 * a, 0.768 + 0.06 * Math.abs(a)] }
    return {
        figAt: of((q) => [...q.at, q.yaw] as [number, number, number, number]), figWalk: of((q) => [q.walk ?? 0, q.stride ?? 0, q.nod ?? 0, q.look ?? 0] as [number, number, number, number]),
        figWR: of((q) => (q.right ? own(q, q.right) : hang(q, 1))), figWL: of((q) => (q.left ? own(q, q.left) : hang(q, -1))), figLean: of((q) => q.lean ?? 0),
        bowA: of((q) => q.bow?.[0] ?? [0, 0, -9]), bowB: of((q) => q.bow?.[1] ?? [0, 0, -9.7]),
    }
}
export const FIGURE = `
// The joint between two bones of these lengths: the knee goes forward, the elbow goes down and out.
vec3 joint(vec3 a, vec3 b, float la, float lb, vec3 way) {
    vec3 d = b - a; float l = clamp(length(d), 0.02, la + lb - 0.002), k = clamp((la * la - lb * lb + l * l) / (2.0 * l), -la, la);
    d = normalize(d); way = normalize(way - d * dot(way, d));
    return a + d * k + way * sqrt(max(0.0, la * la - k * k));
}
float cone(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 q = p - a, e = b - a; float h = clamp(dot(q, e) / dot(e, e), 0.0, 1.0); return length(q - e * h) - mix(ra, rb, h); }
float leg(vec3 p, float side, float ph, float stride) {
    float swing = cos(ph), lift = max(0.0, -sin(ph)) * stride, pitch = -0.75 * lift;
    vec3 hip = vec3(0.085 * side, 0.0, 0.86), foot = vec3(0.080 * side, 0.30 * swing * stride, 0.078 + 0.15 * lift), knee = joint(hip, foot, 0.41, 0.40, vec3(0.06 * side, 1.0, 0.1));
    float d = cone(p, hip, knee, 0.085, 0.062);
    // The shaft of the boot, wide at its rim, and the foot with its heel and its sole.
    vec3 rim = mix(foot, knee, 0.86);
    float shaft = cone(p, foot + vec3(0.0, -0.004, -0.02), rim, 0.046, 0.066);
    d = min(d, min(shaft, length(p - rim) - 0.068));
    vec3 q = p - foot; q.yz = turn(q.yz, pitch);
    q.x -= 0.010 * side * smoothstep(-0.05, 0.15, q.y);
    float toe = sdEllipsoid(q - vec3(0.0, 0.075, -0.052), vec3(0.049, 0.125, 0.047)), heel = sdEllipsoid(q - vec3(0.0, -0.030, -0.050), vec3(0.043, 0.055, 0.052));
    float boot = smin(toe, heel, 0.045);
    boot = smin(boot, shaft, 0.030);
    boot = min(boot, max(sdEllipsoid(vec3(q.x, q.y - 0.045, q.z + 0.085), vec3(0.053, 0.152, 0.030)), abs(q.z + 0.086) - 0.010));
    return min(d, boot);
}
float sleeve(vec3 p, vec3 a, vec3 b) {
    vec3 q = p - a, e = b - a; float l = length(e), h = clamp(dot(q, e) / (l * l), 0.0, 1.0);
    return length(q - e * h) - mix(0.054, 0.041, h) - 0.007 * smoothstep(0.83, 0.87, h) - 0.005 * sin(h * 23.0 + 3.0 * sin(h * 8.0)) * (1.0 - h) * smoothstep(0.0, 0.1, h);
}
// Four fingers around the stick, and the thumb under it. a: the frog, d: the way of the bow.
float grip(vec3 p, vec3 a, vec3 d, vec3 wrist) {
    vec3 back = normalize(wrist - a - d * dot(wrist - a, d)), n = cross(d, back);
    vec3 palm = a + back * 0.046 + d * 0.012;
    float e = sdCapsule(p, palm - d * 0.018, palm + d * 0.022, 0.0175);
    e = smin(e, cone(p, palm + back * 0.012, wrist, 0.020, 0.027), 0.022);
    for (int i = 0; i < 4; i++) {
        float k = float(i); vec3 s = a + d * (-0.010 + 0.0175 * k), root = s + back * 0.034 - n * 0.013, mid = s - n * 0.0175 + back * 0.004, tip = s - back * 0.0135 - n * (0.002 - 0.004 * k * 0.3);
        e = smin(e, min(cone(p, root, mid, 0.0092, 0.0084), cone(p, mid, tip, 0.0084, 0.0070)), 0.007);
    }
    return smin(e, cone(p, a + back * 0.030 + n * 0.012 + d * 0.018, a + n * 0.0105 - back * 0.002 + d * 0.016, 0.0100, 0.0082), 0.006);
}
vec2 figBow(vec3 w) {
    vec3 ax = bowB - bowA; float L = length(ax); ax /= L;
    vec3 q = w - bowA, up = normalize(UP - ax * dot(UP, ax)), sd = cross(ax, up);
    float x = dot(q, ax), z = dot(q, up), y = dot(q, sd), u = clamp(x / L, 0.0, 1.0);
    // The stick bends in toward the hair, and the head comes down to it.
    float camber = 0.0115 + 0.0065 * (4.0 * (u - 0.5) * (u - 0.5)), stick = max(length(vec2(y, z - camber)) - mix(0.0046, 0.0031, u), abs(x - L * 0.5) - L * 0.5);
    vec2 m = vec2(stick, 6.0);
    float hair = max(max(abs(z) - 0.0011, abs(y) - 0.0048), abs(x - L * 0.5) - L * 0.5 + 0.012);
    if (hair < m.x) m = vec2(hair, 7.0);
    float h = x - L, head = max(max(abs(y) - 0.0048, abs(z - 0.0085) - 0.0110), max(abs(h + 0.006) - 0.0125 - 0.35 * (z - 0.0085), 0.0 - 0.02));
    if (head < m.x) m = vec2(head, 8.0);
    float frog = sdRoundBox(vec3(x - 0.004, y, z - 0.0075), vec3(0.023, 0.0062, 0.0092), 0.003);
    if (frog < m.x) m = vec2(frog, 8.0);
    return m;
}
// 1 boots, 2 coat, 3 skin, 4 scarf, 5 hair, 6 wood, 7 the hair of the bow, 8 ebony.
vec2 figMap(vec3 w) {
    vec3 p = w - figAt.xyz;
    p.xy = turn(p.xy, -figAt.w);
    // Far from the body, the arm and the bow, a bound is enough.
    float far = min(length(p.xy) - 0.40, sdCapsule(p, vec3(0.15, 0.0, 1.35), figWR, 0.20));
    if (bowA.z > -5.0) far = min(far, sdCapsule(w, bowA, bowB, 0.05));
    if (far > 0.10) return vec2(far, 2.0);
    float ph = figWalk.x, st = figWalk.y, bob = 0.022 * st * cos(2.0 * ph);
    vec2 m = vec2(min(leg(p, 1.0, ph, st), leg(p, -1.0, ph + 3.14159, st)), 1.0);
    p.z -= bob - 0.01 * st;
    p.y -= figLean * max(0.0, p.z - 0.9);
    p.x -= 0.016 * st * sin(ph);
    // A coat to the calves: shoulders, a belt, and a wide hem that swings.
    float z = p.z, hem = smoothstep(1.0, 0.40, z), a = atan(p.x, -p.y);
    vec2 c = p.xy; c.y += 0.030 * hem; c.x -= 0.020 * hem * st * sin(ph + 0.8); c.y += 0.035 * hem * st * cos(2.0 * ph);
    float r = 0.150 + 0.030 * smoothstep(1.05, 1.26, z) + 0.120 * pow(hem, 1.15) - 0.085 * smoothstep(1.30, 1.45, z);
    r += hem * 0.016 * sin(a * 7.0 + 2.0 * sin(a * 3.0) + 1.5 * st * sin(ph)) + 0.004 * sin(a * 13.0 + z * 9.0) * (0.4 + hem);
    float coat = max((length(c * vec2(1.0, 1.30)) - r) * 0.72, max(0.405 + 0.012 * sin(a * 7.0) - z, z - 1.44));
    coat = smin(coat, cone(vec3(abs(p.x), p.yz), vec3(0.0, -0.004, 1.395), vec3(0.142, 0.0, 1.352), 0.066, 0.062), 0.085);
    vec3 sR = vec3(0.152, 0.0, 1.352), sL = vec3(-0.152, 0.0, 1.352), eR = joint(sR, figWR, 0.315, 0.285, vec3(0.55, -0.25, -0.9)), eL = joint(sL, figWL, 0.315, 0.285, vec3(-0.55, -0.25, -0.9));
    float arms = min(smin(cone(p, sR, eR, 0.060, 0.052), sleeve(p, eR, figWR), 0.025), smin(cone(p, sL, eL, 0.060, 0.052), sleeve(p, eL, figWL), 0.025));
    coat = smin(coat, arms, 0.032);
    if (coat < 0.05) {
        coat += 0.008 * noise(vec3(p.xy * 7.0, z * 2.2)) + 0.0035 * noise(vec3(p.xy * 18.0, z * 7.0));
        float behind = step(p.y, 0.0) * step(abs(p.x), 0.22);
        coat -= 0.006 * smoothstep(0.030, 0.022, abs(z - 1.055 - 0.004 * noise(p.xy * 8.0))) * step(length(p.xy), 0.26);
        coat += behind * 0.007 * smoothstep(0.010, 0.0, abs(p.x - 0.006)) * step(z, 0.90) + behind * 0.003 * smoothstep(0.006, 0.0, abs(p.x)) * step(1.08, z);
    }
    if (coat < m.x) m = vec2(coat, 2.0);
    vec3 h = p - vec3(0.0, 0.0, 1.45);
    h.yz = turn(h.yz, -figWalk.z); h.xy = turn(h.xy, -figWalk.w * smoothstep(0.02, 0.10, h.z));
    float scarf = length(vec2(length(h.xy * vec2(1.0, 1.08)) - 0.064, (h.z - 0.002) * 0.72)) - 0.037 + 0.007 * sin(atan(h.x, h.y) * 5.0 + h.z * 60.0) + 0.004 * noise(h * 40.0);
    float head = smin(sdEllipsoid(h - vec3(0.0, 0.022, 0.132), vec3(0.071, 0.086, 0.104)), sdCapsule(h, vec3(0.0, 0.0, 0.0), vec3(0.0, 0.01, 0.10), 0.046), 0.02);
    vec3 b = h - vec3(0.004, -0.078, 0.196);
    float hair = smin(sdEllipsoid(h - vec3(0.0, 0.006, 0.142), vec3(0.082, 0.094, 0.104)), sdEllipsoid(b, vec3(0.044, 0.038, 0.041)), 0.016);
    if (hair < 0.04) hair += 0.0022 * noise(vec3(h.x * 120.0 + 2.0 * noise(h * 18.0), h.y * 70.0, h.z * 24.0)) ;
    vec3 dR = normalize(figWR - eR), dL = normalize(figWL - eL);
    float skin = head;
    if (bowA.z < -5.0) skin = min(skin, min(sdCapsule(p, figWR, figWR + dR * 0.075, 0.027), sdCapsule(p, figWR + dR * 0.06, figWR + dR * 0.14, 0.021)));
    skin = min(skin, min(sdCapsule(p, figWL, figWL + dL * 0.075, 0.027), sdCapsule(p, figWL + dL * 0.06, figWL + dL * 0.14, 0.021)));
    if (bowA.z > -5.0) {
        vec3 wr = figWR; wr.xy = turn(wr.xy, figAt.w); wr += figAt.xyz;
        vec3 ax = normalize(bowB - bowA), up = normalize(UP - ax * dot(UP, ax));
        float far = length(w - bowA) - 0.16;
        skin = min(skin, far > 0.03 ? far : grip(w, bowA + ax * 0.030 + up * 0.0135, ax, wr));
        vec2 k = figBow(w);
        if (k.x < m.x) m = k;
    }
    if (skin < m.x) m = vec2(skin, 3.0);
    if (scarf < m.x) m = vec2(scarf, 4.0);
    if (hair < m.x) m = vec2(hair, 5.0);
    return m;
}
float figure_(vec3 o, vec3 d, float tmax, bool mirror, out vec3 c) {
    c = vec3(0.0);
    float R = bowA.z > -5.0 ? 1.25 : 0.62;
    vec2 w = o.xy - figAt.xy;
    float q = dot(d.xy, d.xy), b = dot(w, d.xy), k = b * b - q * (dot(w, w) - R * R);
    if (k < 0.0) return -1.0;
    float t = max(0.0, (-b - sqrt(k)) / q), end = min(tmax, (-b + sqrt(k)) / q);
    if (d.z > 1e-4) end = min(end, (1.80 - o.z) / d.z); else if (d.z < -1e-4) t = max(t, (1.80 - o.z) / d.z);
    vec2 m = vec2(1.0, 0.0);
    for (int i = 0; i < (mirror ? 36 : 80) && t < end; i++) {
        m = figMap(o + d * t);
        if (m.x < 0.0006 + 0.00035 * t) break;
        t += max(m.x * 0.80, 0.0012);
    }
    if (t >= end || m.x > 0.006) return -1.0;
    vec3 p = o + d * t, n = vec3(0.0);
    float eps = 0.0009 + 0.0006 * t;
    for (int i = 0; i < 4; i++) { vec3 e = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0); n += e * figMap(p + e * eps).x; }
    n = normalize(n);
    vec3 f = p - figAt.xyz; float wool = noise(f * 260.0) + 0.6 * noise(f * 520.0);
    vec3 tint = m.y < 1.5 ? vec3(0.030, 0.034, 0.032) : m.y < 2.5 ? vec3(0.050, 0.054, 0.060) * (1.0 + 0.30 * wool) : m.y < 3.5 ? vec3(0.40, 0.255, 0.19) : m.y < 4.5 ? vec3(0.30, 0.285, 0.26) * (1.0 + 0.25 * wool) : m.y < 5.5 ? vec3(0.060, 0.040, 0.026) : m.y < 6.5 ? vec3(0.15, 0.062, 0.028) : m.y < 7.5 ? vec3(0.70, 0.66, 0.56) : vec3(0.030, 0.028, 0.027);
    if (m.y > 1.5 && m.y < 4.5 && abs(m.y - 3.0) > 0.4) n = normalize(n + 0.16 * vec3(noise(f * 240.0), noise(f * 240.0 + 5.0), noise(f * 240.0 + 9.0)));
    float s = dot(n, toSun), rim = pow(1.0 - max(0.0, dot(n, -d)), 3.0);
    c = tint * (0.62 * mist(normalize(n + vec3(0.0, 0.0, 0.4))) + SUNRAY * 2.4 * dim * max(0.0, s));
    c += mist(normalize(d + n * 0.6)) * rim * (m.y < 1.5 ? 0.05 : m.y > 5.5 ? 0.10 : m.y > 2.5 && m.y < 3.5 ? 0.10 : m.y > 4.5 ? 0.09 : 0.20);
    if (m.y < 1.5 || m.y > 5.5) c += mist(reflect(d, n)) * fresnel(max(0.0, dot(n, -d)), 0.04) * (m.y < 1.5 ? 0.75 : 0.6);
    // The hem and the boots are wet.
    c *= mix(0.6, 1.0, smoothstep(0.0, 0.55, f.z));
    return t;
}
`
