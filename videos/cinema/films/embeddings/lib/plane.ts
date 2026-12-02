// A carpenter's plane that rides along the face of a board and takes the name off it, with the shavings that curl
// out of its mouth. It is in the frame of its board, so it rides the swell with it.
import { numbers } from 'vizmatic/stage'

/** A tool at work on a board: which board, how far along it is, and whether it is there at all. */
export interface Planing { board: number; along: (t: number) => number; show: (t: number) => number; brush?: boolean }
export const planesAt = (planes: readonly Planing[]) => (t: number) => {
    const a = new Float32Array(Math.max(1, planes.length) * 4)
    planes.forEach((p, i) => a.set([p.board, p.along(t), p.show(t) * (p.brush ? 2 : 1), i * 0.37], i * 4))
    return numbers(a, { channels: 4 })
}

export const PLANE = `
// The plane in the frame of its board. u runs along the board, v out of its face, w up it.
// 1 is the beech body, 2 the iron, 3 the brass of the cap, 4 a shaving.
// The brush that puts the one name on: a handle, a ferrule, and bristles with paint in them. 5 is the handle, 6 the paint.
float brushBody(vec3 qIn, out float part) {
    // A brush is a little larger than the iron of a plane, so that a hand can hold it.
    vec3 q = qIn / 1.3;
    float u = q.x, v = -(q.y + 0.020 / 1.3), w = q.z;
    part = 5.0;
    // Far from the brush, the distance to the box that holds it is enough, and it must never be less than it is.
    float out_ = sdBox(vec3(u, v - 0.195, w), vec3(0.20, 0.225, 0.22));
    if (out_ > 0.004) return out_ * 1.3;
    // A brush held at a slant: a round handle, a ferrule of tin, and a flat head of bristles on the board.
    // Everything is in the frame of the tool: u along the board, v out of its face, w up it.
    vec3 g = vec3(u, v, w), hand = vec3(0.075, 0.300, 0.150);
    float d = sdCapsule(g, vec3(0.022, 0.090, 0.048), hand, 0.0135);
    d = min(d, sdCapsule(g, hand, hand + vec3(0.030, 0.090, 0.050), 0.0105));
    float ferrule = sdCapsule(g, vec3(0.013, 0.055, 0.028), vec3(0.024, 0.098, 0.052), 0.0185);
    if (ferrule < d) { d = ferrule; part = 3.0; }
    // The bristles spread where they are pressed, and they are dark with the paint.
    float press = smoothstep(0.075, 0.0, v);
    float head = sdRoundBox(vec3(u - 0.004, v - 0.028, w - 0.012), vec3(0.010 + 0.009 * press, 0.032, 0.046 + 0.012 * press), 0.005);
    if (head < d) { d = head; part = 6.0; }
    return d * 1.3;
}
float planeBody(vec3 qIn, float phase, out float part) {
    // A jack plane: a body of beech as long as a forearm, a horn in front, a tote behind, the iron laid back in
    // the mouth, and a shaving coming out of it. u is along the board, v out of its face, w up it.
    vec3 q = qIn / 1.4;
    float u = q.x, v = -(q.y + 0.020 / 1.4), w = q.z;
    part = 1.0;
    float out_ = sdBox(vec3(u, v - 0.150, w), vec3(0.26, 0.180, 0.10));
    if (out_ > 0.004) return out_ * 1.4;
    // The body: it stands as tall as it is wide, and its sole is flat on the board.
    float d = sdRoundBox(vec3(u, v - 0.055, w), vec3(0.185, 0.050, 0.038), 0.006);
    // The mouth, where the iron comes through.
    d = max(d, -sdRoundBox(vec3(u - 0.010, v - 0.020, w), vec3(0.0075, 0.030, 0.031), 0.002));
    // The horn in front: a knob that a hand pulls on.
    vec3 horn = vec3(u - 0.140, v - 0.105, w);
    d = smin(d, sdCapsule(horn, vec3(0.0, -0.030, 0.0), vec3(-0.008, 0.052, 0.0), 0.027), 0.020);
    d = smin(d, sdSphere(horn - vec3(-0.010, 0.060, 0.0), 0.024), 0.012);
    // The tote behind: a closed handle, laid back, with room for four fingers.
    vec3 tote = vec3(u + 0.115, v - 0.105, w);
    float grip = sdCapsule(tote, vec3(0.022, -0.040, 0.0), vec3(-0.055, 0.105, 0.0), 0.0165);
    grip = min(grip, sdCapsule(tote, vec3(-0.055, 0.105, 0.0), vec3(0.030, 0.128, 0.0), 0.0145));
    grip = min(grip, sdCapsule(tote, vec3(0.030, 0.128, 0.0), vec3(0.062, 0.030, 0.0), 0.0125));
    d = smin(d, grip, 0.012);
    // The iron, laid back at forty-five degrees, with the cap over it. Only its head stands above the body.
    vec2 ir = vec2((u - 0.010) * 0.7071 + (v - 0.020) * 0.7071, -(u - 0.010) * 0.7071 + (v - 0.020) * 0.7071);
    float iron = sdRoundBox(vec3(ir.x, ir.y - 0.085, w), vec3(0.0040, 0.090, 0.0295), 0.001);
    float cap = sdRoundBox(vec3(ir.x - 0.013, ir.y - 0.105, w), vec3(0.0075, 0.040, 0.0245), 0.004);
    if (iron < d) { d = iron; part = 2.0; }
    if (cap < d) { d = cap; part = 3.0; }
    // The shaving: a ribbon as wide as the iron, rolling out of the mouth and over on itself.
    float curl = 1e3;
    for (int k = 0; k < 3; k++) {
        float f = float(k) + phase * 3.0, age = fract(time * 1.6 + f * 0.33);
        vec2 c = vec2(0.012 + 0.022 * age, 0.055 + 0.065 * age);
        float r = 0.019 + 0.020 * age;
        vec3 g = vec3(u - c.x, v - c.y, w - 0.005 * sin(f * 2.0));
        float ring = abs(length(g.xy) - r) - 0.0014;
        curl = min(curl, max(max(ring, abs(g.z) - 0.029), -g.y - r * 0.35));
    }
    if (curl < d) { d = curl; part = 4.0; }
    return d * 1.4;
}
vec3 planeSkin(vec3 q, float part, vec3 n, Ray ray) {
    vec3 col;
    float rough = 0.6;
    if (part < 1.5) {
        // Beech that years of a hand have made dark, and a sole that the work keeps bright.
        float grain = fbm(vec3(q.x * 16.0, q.y * 3.0, q.z * 3.0), 4);
        col = mix(vec3(0.075, 0.046, 0.021), vec3(0.185, 0.122, 0.058), smoothstep(-0.35, 0.40, grain));
        col *= 0.85 + 0.55 * smoothstep(0.03, -0.01, -(q.y + 0.020));
        rough = 0.52;
    } else if (part < 2.5) {
        col = vec3(0.055, 0.058, 0.062) * (0.85 + 0.4 * noise(q * 180.0));
        rough = 0.26;
    } else if (part < 3.5) {
        col = vec3(0.145, 0.108, 0.042);
        rough = 0.34;
    } else if (part < 4.5) {
        // A shaving is thin, so the day comes through it.
        col = vec3(0.62, 0.50, 0.33);
        rough = 0.75;
    } else if (part < 5.5) {
        col = vec3(0.145, 0.095, 0.052);
        rough = 0.45;
    } else {
        // Bristles, with the black of the name in them.
        col = vec3(0.030, 0.030, 0.034);
        rough = 0.80;
    }
    Surface s = surface(col, rough);
    Hit hit = Hit(true, length(q), q, n, 0.0);
    vec3 c = col * skyOn(n) * 0.9 + shade(s, hit, ray, SUN, SUNLIGHT) * 0.9;
    if (part > 3.5) c += vec3(0.85, 0.66, 0.40) * SUNLIGHT * pow(max(dot(ray.direction, SUN), 0.0), 2.0) * 0.55;
    return c;
}
// Where a ray meets a plane at work. The plane is in the frame of its board.
struct Planed { float t; vec3 p; vec3 n; float part; };
Planed toPlanes(Ray ray, float far) {
    Planed best = Planed(far, vec3(0.0), vec3(0.0), -1.0);
    for (int i = 0; i < PLANESN; i++) {
        vec4 w = PLANES(i);
        if (w.z < 0.01) continue;
        Board b = boardOf(int(w.x));
        // Where the plane sits on the board: along it, and on the line of the name.
        vec3 mid = vec3(w.y, -0.020, BZ);
        vec3 at = b.at + b.rot * (mid * b.scale);
        vec3 to = at - ray.origin;
        float s = dot(to, ray.direction);
        vec3 off = to - ray.direction * s;
        // The room that a tool needs is in the units of its board, so a large board needs more of it.
        float room = 0.62 * b.scale;
        if (s < 0.0 || s > best.t + room || dot(off, off) > room * room) continue;
        vec3 o = ((ray.origin - b.at) * b.rot) / b.scale - vec3(w.y, 0.0, BZ), d = ray.direction * b.rot;
        float t = max((s - room) / b.scale, 0.02), end = min((s + room) / b.scale, best.t / b.scale);
        for (int j = 0; j < 44; j++) {
            float part;
            vec3 q = o + d * t;
            // The sole of the tool is on the face of the plank, which is at y = -0.020 in the board.
        float dist = w.z > 1.5 ? brushBody(q, part) : planeBody(q, w.w, part);
            if (dist < 0.0004 + footprint(t * b.scale) * 0.3 / b.scale) {
                vec2 e = vec2(1.0, -1.0) * max(0.0004, footprint(t * b.scale) * 0.4 / b.scale);
                float g;
                vec3 b0 = q;
                vec3 n = w.z > 1.5
                    ? normalize(e.xyy * brushBody(b0 + e.xyy, g) + e.yyx * brushBody(b0 + e.yyx, g) + e.yxy * brushBody(b0 + e.yxy, g) + e.xxx * brushBody(b0 + e.xxx, g))
                    : normalize(e.xyy * planeBody(b0 + e.xyy, w.w, g) + e.yyx * planeBody(b0 + e.yyx, w.w, g) + e.yxy * planeBody(b0 + e.yxy, w.w, g) + e.xxx * planeBody(b0 + e.xxx, w.w, g));
                best = Planed(t * b.scale, ray.origin + ray.direction * (t * b.scale), normalize(b.rot * n), part);
                break;
            }
            t += max(dist, 0.0004);
            if (t > end) break;
        }
    }
    return best;
}
`
