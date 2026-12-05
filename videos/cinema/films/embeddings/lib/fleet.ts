// Many boards in one sea, each one with its name, and the ropes that pull at them.
// A board of the fleet is the board of lib/board.ts, at its own place, turned its own way, and of its own size.
import { group, numbers, picture, text, type Vec3 } from 'vizmatic/stage'
import { SIZE } from './board'
import type { Sea } from './ocean'
import { pose } from './pose'
import { PAINTER } from './world'

export interface Boat {
    name: string
    /** The name that a brush puts on after a plane has taken the old one off. */
    renamed?: string
    /** 0 to 1 is a plane shaving the old name off, from one end. 1 to 2 is a brush putting the new one on. */
    pass?: (t: number) => number
    /** Where it is on the water, in meters, as a function of the time. */
    at: (t: number) => readonly [number, number]
    /** Which way it looks, from the south. */
    turn?: (t: number) => number
    /** How large it is. 1 is the board of the hook. */
    size?: number
    /** How much of the slope of the water it takes. A board that stands on sand takes none. */
    lean?: number
    /** How deep it sits. A board on the sand is higher than the water. */
    sink?: (t: number) => number
}

const COLS = 4, ROWS = 24, CELL = [2.6, 0.66] as const
/** Every name that the fleet carries, each one once. A board reads its name by the number that it has here. */
export const nameTable = (boats: readonly Boat[]): string[] => [...new Set(boats.flatMap((b) => (b.renamed ? [b.name, b.renamed] : [b.name])))]
/** The names of the fleet, on one page: four columns of 24. The GLSL reads a name by its number. */
export function page(names: readonly string[]) {
    const nodes = names.slice(0, COLS * ROWS).map((raw, k) => {
        const name = raw.replace(/_/g, ' ').toUpperCase(), wide = 0.40 * Math.min(1, 8.7 / name.length)
        return text(name, { font: PAINTER, size: wide * 100 / 0.72, color: '#000000', tracking: 0.04 }).at(((k % COLS) - (COLS - 1) / 2) * CELL[0] * 100, (Math.floor(k / COLS) - (ROWS - 1) / 2) * CELL[1] * 100)
    })
    // Two dots hold the page open, so that every name keeps its place on it.
    const edge = [COLS * CELL[0] * 50, ROWS * CELL[1] * 50]
    return picture(group(...nodes, text('.', { size: 1, color: '#000000' }).at(-edge[0]!, -edge[1]!), text('.', { size: 1, color: '#000000' }).at(edge[0]!, edge[1]!)), { width: COLS * CELL[0], texels: 4096 })
}

/** How a board stands at a time of the film: the one place where that is worked out. */
export const poseOf = (of: Sea, b: Boat, t: number, from: number, speed = 1) => {
    const [x, y] = b.at(t)
    return { p: pose(of, x, y, t * speed + from, b.turn?.(t) ?? 0, b.lean ?? 1.2, b.sink?.(t) ?? 0), scale: b.size ?? 1 }
}
/** The top of a post of a board, in the world: side is -1 or 1. This is where a rope is made fast. */
export function topOf(of: Sea, b: Boat, t: number, from: number, speed: number, side: number): Vec3 {
    const { p, scale } = poseOf(of, b, t, from, speed), [X, Y, Z] = [p.sides.slice(0, 3), p.sides.slice(3, 6), p.sides.slice(6, 9)]
    // In the board: out along it to the post, back to the face of the post, and up to where it is cut off.
    const q = [side * SIZE.post, 0.02 + SIZE.r, SIZE.z + 0.33 + 0.10]
    return [0, 1, 2].map((k) => p.at[k]! + scale * (X[k]! * q[0]! + Y[k]! * q[1]! + Z[k]! * q[2]!)) as unknown as Vec3
}
/** Where each board of the fleet is at a time of the film: four rows of four numbers for each. */
export const fleetAt = (of: Sea, boats: readonly Boat[], from: number, speed = 1, table: readonly string[] = []) => (t: number) => {
    const a = new Float32Array(boats.length * 16)
    boats.forEach((b, i) => {
        const { p, scale } = poseOf(of, b, t, from, speed)
        const name = table.indexOf(b.name), other = b.renamed ? table.indexOf(b.renamed) : -1
        a.set([...p.at, name < 0 ? i : name], i * 16)
        a.set([p.sides[0]!, p.sides[1]!, p.sides[2]!, other, p.sides[3]!, p.sides[4]!, p.sides[5]!, b.pass?.(t) ?? 0, p.sides[6]!, p.sides[7]!, p.sides[8]!, scale], i * 16 + 4)
    })
    return numbers(a, { channels: 4 })
}
/** Where the posts of each board stand, for the foam at their feet. */
export const feetAt = (of: Sea, boats: readonly Boat[], from: number, speed = 1) => (t: number) => {
    const a = new Float32Array(boats.length * 4)
    boats.forEach((b, i) => {
        const [x, y] = b.at(t), turn = b.turn?.(t) ?? 0, s = b.size ?? 1, c = Math.cos(turn), d = Math.sin(turn)
        a.set([x - c * SIZE.post * s, y - d * SIZE.post * s, x + c * SIZE.post * s, y + d * SIZE.post * s], i * 4)
    })
    return numbers(a, { channels: 4 })
}

/** The fleet in the GLSL. It needs FLEET (and FLEETN), NAMES, and the board of lib/board.ts. */
export const FLEET = `
float NAMEI = -1.0, NAMEJ = -1.0, PASS = 0.0;
// One name of the page, as a distance from its letters.
float letterAt(float which, vec2 w) {
    vec2 c = vec2((mod(which, ${COLS}.0) - ${((COLS - 1) / 2).toFixed(1)}) * ${CELL[0].toFixed(2)}, -(floor(which / ${COLS}.0) - ${((ROWS - 1) / 2).toFixed(1)}) * ${CELL[1].toFixed(2)});
    return abs(w.y) > 0.31 || abs(w.x) > 1.28 ? 0.05 : (0.5 - NAMES(w + c).a) * 0.008;
}
// How far the plane has gone along the board, and how far the brush has come after it.
float shavedTo() { return -BW + 2.0 * BW * clamp(PASS, 0.0, 1.0); }
float paintedTo() { return -BW + 2.0 * BW * clamp(PASS - 1.0, 0.0, 1.0); }
float nameAt(vec2 w) {
    if (NAMEI < 0.0) return max(max(abs(w.y) - 0.17, abs(w.x) - 0.75), 0.02 * sin(w.x * 41.0) - 0.004);
    // What the plane has not reached yet is still the old name. What the brush has reached is the new one.
    float d = max(letterAt(NAMEI, w), shavedTo() - w.x);
    if (NAMEJ >= 0.0 && PASS > 1.0) d = min(d, max(letterAt(NAMEJ, w), w.x - paintedTo()));
    return d;
}
struct Board { vec3 at; mat3 rot; float scale; float name; float name2; float pass; };
Board boardOf(int i) {
    vec4 a = FLEET(i * 4), x = FLEET(i * 4 + 1), y = FLEET(i * 4 + 2), z = FLEET(i * 4 + 3);
    return Board(a.xyz, mat3(x.xyz, y.xyz, z.xyz), z.w, a.w, x.w, y.w);
}
// The place in the board, in the units of the board.
vec3 inside(Board b, vec3 p) { return ((p - b.at) * b.rot) / b.scale; }
struct Seen { float t; vec3 p; vec3 n; vec3 q; float id; float name; float name2; float pass; };
// The nearest board on a ray. With fine, it marches the shape of the board; a box is enough for a shadow.
Seen toFleet(Ray ray, float far, bool fine, int steps) {
    Seen best = Seen(far, vec3(0.0), vec3(0.0), vec3(0.0), -1.0, -1.0, -1.0, 0.0);
    for (int i = 0; i < FLEETN; i++) {
        Board b = boardOf(i);
        // The ball holds the posts too, down to 0.8 under the water line. A smaller one cut them off at a slant.
        vec3 w = b.at + b.rot[2] * (0.36 * b.scale) - ray.origin;
        float s = dot(w, ray.direction);
        if (s < -2.0 * b.scale || s > best.t + 2.0 * b.scale) continue;
        vec3 off = w - ray.direction * s;
        float reach = 1.84 * b.scale;
        if (dot(off, off) > reach * reach) continue;
        vec3 o = inside(b, ray.origin), d = (ray.direction * b.rot);
        // The whole board, or, for a shadow, the planks only: the posts are thin, and the box of a post that goes
        // two meters under the sand would throw a band across the shoal.
        vec3 lo = vec3(-BW - 0.05, -0.12, fine ? -BD - 0.02 : BZ - BH - 0.03), hi = vec3(BW + 0.05, 0.30, BZ + BH + 0.30);
        vec3 ta = (lo - o) / d, tb = (hi - o) / d, m = min(ta, tb), M = max(ta, tb);
        float t0 = max(max(m.x, m.y), max(m.z, 0.0)) * b.scale, t1 = min(min(M.x, M.y), M.z) * b.scale;
        if (t0 > t1 || t0 > best.t) continue;
        if (!fine) {
            vec3 q = o + d * (t0 / b.scale);
            best = Seen(t0, ray.origin + ray.direction * t0, normalize(b.rot * vec3(0.0, -sign(d.y), 0.0)), q, q.z > BZ - BH - 0.02 ? 0.0 : 1.0, b.name, b.name2, b.pass);
            continue;
        }
        float t = t0 / b.scale, end = min(t1 / b.scale, (best.t) / b.scale);
        for (int k = 0; k < steps; k++) {
            float id, dist = boardShape(o + d * t, id);
            if (dist < 0.0008 + footprint(t * b.scale) * 0.3 / b.scale) {
                vec3 q = o + d * t;
                vec2 e = vec2(1.0, -1.0) * max(0.0012, footprint(t * b.scale) * 0.5 / b.scale);
                float g;
                vec3 n = normalize(e.xyy * boardShape(q + e.xyy, g) + e.yyx * boardShape(q + e.yyx, g) + e.yxy * boardShape(q + e.yxy, g) + e.xxx * boardShape(q + e.xxx, g));
                best = Seen(t * b.scale, ray.origin + ray.direction * (t * b.scale), normalize(b.rot * n), q, id, b.name, b.name2, b.pass);
                break;
            }
            t += dist;
            if (t > end) break;
        }
    }
    return best;
}
vec3 fleetLight(Seen h, Ray ray, bool full) {
    NAMEI = h.name;
    NAMEJ = h.name2;
    PASS = h.pass;
    float rough;
    vec3 ln = h.n, col = boardSkin(h.q, h.id, h.p.z - seaLow(h.p.xy), ln, rough);
    vec3 n = normalize(ln);
    Surface s = surface(col, rough);
    Hit hit = Hit(true, h.t, h.p, n, h.id);
    float open = full ? 0.80 : 0.7, sun = full ? 0.85 : 0.6;
    vec3 r = reflect(ray.direction, n), c = col * skyOn(n) * open + shade(s, hit, ray, SUN, SUNLIGHT) * sun;
    float f = fresnel(max(dot(n, -ray.direction), 0.0), 0.04) * (1.0 - rough) * (1.0 - rough);
    return c + f * open * (r.z > 0.0 ? skySoft(r, rough * 0.5) : DEEP * 2.0);
}
// Foam where the posts of the fleet come through the water.
float fleetFoam(vec2 p) {
    float sum = 0.0;
    for (int i = 0; i < FLEETN; i++) {
        vec4 f = FEET(i);
        vec2 a = p - f.xy, b = p - f.zw;
        float r = min(length(a), length(b));
        if (r > 2.2) continue;
        float w = 0.12 * noise(p * 5.0 + time * 0.4) + 0.05 * noise(p * 13.0);
        sum = max(sum, smoothstep(0.42, 0.14, r + w) + 0.42 * exp(-r * 1.5));
        // What the wind draws out of the collar.
        vec2 q = min(abs(dot(a, vec2(-WIND.y, WIND.x))), abs(dot(b, vec2(-WIND.y, WIND.x)))) < 0.5 ? a : b;
        sum = max(sum, 0.38 * smoothstep(0.55, 0.0, min(abs(dot(a, vec2(-WIND.y, WIND.x))), abs(dot(b, vec2(-WIND.y, WIND.x)))) + w) * exp(-max(dot(q, WIND), 0.0) * 0.5) * step(0.0, dot(q, WIND)));
    }
    return clamp(sum, 0.0, 1.0);
}
`

/** A rope from a board to a coast. */
export interface Rope {
    /** Where it is made fast: the top of the post, which is where the knot is. */
    from: (t: number) => Vec3
    toward: (t: number) => readonly [number, number]
    /** 0 is slack and falls in at the post, 1 is hauled tight and touches the water far out. */
    tight: (t: number) => number
    /** How hard it thrums, 0 to 1. A rope that has just taken the load thrums. */
    thrum?: (t: number) => number
    /** How far it runs before the mist has it, in meters. */
    reach?: number
    /** The other end, when the rope goes from one board to another one and not out to a coast. */
    to?: (t: number) => Vec3
}
export const ropesAt = (ropes: readonly Rope[]) => (t: number) => {
    const a = new Float32Array(Math.max(1, ropes.length) * 12)
    ropes.forEach((r, i) => {
        const f = r.from(t), w = r.toward(t), to = r.to?.(t)
        a.set([...f, r.tight(t)], i * 12)
        a.set([w[0], w[1], r.thrum?.(t) ?? 0, r.reach ?? 140], i * 12 + 4)
        a.set([...(to ?? [0, 0, 0]), to ? 1 : 0], i * 12 + 8)
    })
    return numbers(a, { channels: 4 })
}

/** Ropes that go from a board out to a coast, over the water and through it. Needs ROPES and ROPESN. */
export const ROPES = `
// Wet hemp, three strands laid up right-handed. ROPER is the radius of the whole rope.
const float LAYR = 0.464, LAYD = 0.536, TWIST = 11.0;   // a strand, its place, and the turns of the lay for each meter
const int ROPESEG = 20;

vec4 ropeOf(int i) { return ROPES(i * 3); }
vec4 ropeWay(int i) { return ROPES(i * 3 + 1); }
vec4 ropeEnd(int i) { return ROPES(i * 3 + 2); }
// How far along the rope a step is: short near the board, long out in the mist. A span is cut even.
float ropeU(int i, int k) { float u = float(k) / float(ROPESEG); return ropeEnd(i).w > 0.5 ? u : pow(u, 1.9); }
// The line of the rope. u is 0 at the post and 1 in the mist.
vec3 ropeAt(int i, float u) {
    vec4 a = ropeOf(i), b = ropeWay(i), e = ropeEnd(i);
    float tight = clamp(a.w, 0.0, 1.0), reach = b.w;
    // A rope between two boards is a span: it hangs between the two posts and never reaches the water.
    if (e.w > 0.5) {
        vec3 p = mix(a.xyz, e.xyz, u);
        float span = length(e.xyz - a.xyz);
        p.z -= (0.16 + 0.34 * (1.0 - tight)) * span * u * (1.0 - u);
        if (b.z > 0.001) p += vec3(0.0, 0.0, 1.0) * 0.02 * b.z * sin(3.1416 * u) * sin(18.8 * time);
        return p;
    }
    vec3 p = a.xyz + vec3(b.xy * reach * u, 0.0);
    float water = seaLow(p.xy) - 0.13;
    // It leaves the post, falls, and meets the water along itself, and not at an angle. A tight rope reaches far.
    float ut = (0.8 + 9.5 * tight) / reach;
    float x = min(u / ut, 1.0), fall = (1.0 - x) * (1.0 - x) * (1.0 + x);
    p.z = water + (a.z - water) * fall;
    // What is slack hangs below the line, and it hangs most in the middle of the span.
    p.z -= (0.12 + 0.75 * (1.0 - tight)) * x * (1.0 - x) * 4.0 * min(ut * reach, 10.0) * 0.16;
    // A rope that has just taken the load thrums. Two centimetres, eighteen times in a second.
    if (b.z > 0.001) {
        float env = b.z * sin(3.1416 * min(x, 1.0)) * exp(-u * reach * 0.06);
        float w = sin(18.8 * time + u * reach * 2.1);
        vec3 side = normalize(vec3(-b.y, b.x, 0.0));
        p += (side * 0.6 + vec3(0.0, 0.0, 1.0)) * 0.02 * env * w;
    }
    return p;
}
// The rope near a place, inside one of its pieces: three strands, and the hairs that have come out of them.
float ropeBody(vec3 p, vec3 a, vec3 ba, float base, out float lay, out float along, out float fuzz) {
    float bb = dot(ba, ba);
    vec3 oa = p - a;
    float h = clamp(dot(oa, ba) / bb, 0.0, 1.0), len = sqrt(bb);
    vec3 axis = ba / len, r = oa - ba * h;
    vec3 x = normalize(cross(axis, vec3(0.0, 0.0, 1.0)) + vec3(1e-4, 1e-4, 0.0)), y = cross(axis, x);
    vec2 q = vec2(dot(r, x), dot(r, y));
    along = base + h * len;
    float d = 1e3, turn = along * TWIST;
    for (int k = 0; k < 3; k++) {
        float ang = 2.0944 * float(k) + turn;
        float dk = length(q - LAYD * ROPER * vec2(cos(ang), sin(ang))) - LAYR * ROPER;
        if (dk < d) { d = dk; lay = float(k) + fract(ang * 0.159); }
    }
    // Hairs: the rope is not a clean cylinder, and its edge is ragged.
    fuzz = 0.34 * ROPER * smoothstep(0.1, 0.8, noise(vec3(q * 40.0, along * 26.0)) + 0.25 * noise(vec3(q * 9.0, along * 5.0)));
    return d - fuzz * 0.5;
}
// Drops that hang under a wet rope, and the ones that have just jumped off it.
float ropeDrops(vec3 p, int i, float along, float u, float thrum, float wet) {
    float d = 1e3;
    for (int k = 0; k < 2; k++) {
        float n = floor(along * 1.4) + float(k) * 0.37;
        vec3 h = hash3(vec3(n, float(i), 1.0));
        if (h.x > 0.35 + 0.5 * wet) continue;
        float s = (floor(along * 1.4) + 0.2 + 0.6 * h.y) / 1.4;
        vec3 at = ropeAt(i, clamp(s / (ropeWay(i).w), 0.0, 1.0));
        // It swells under the rope, and when the rope thrums it is thrown off and falls.
        float life = 1.1 + 1.4 * h.z, age = fract(time / life + h.y);
        float jump = step(0.25, thrum) * age, fallen = 4.9 * jump * jump * 0.2;
        vec3 c = at - vec3(0.0, 0.0, ROPER * 0.9 + fallen);
        c.xy += vec2(h.x - 0.5, h.z - 0.5) * 0.10 * jump;
        d = min(d, length(p - c) - (0.006 + 0.004 * h.z) * (1.0 - 0.5 * jump));
    }
    return d;
}
struct Rope { float t; vec3 p; vec3 n; float wet; float lay; float fuzz; };
float knotOf(vec3 p, int i);
Rope toRopes(Ray ray, float far) {
    Rope best = Rope(far, vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0);
    for (int i = 0; i < ROPESN; i++) {
        // The knot at the post, where the rope is made fast.
        vec3 kw = ropeOf(i).xyz - ray.origin;
        float ks = dot(kw, ray.direction);
        vec3 koff = kw - ray.direction * ks;
        if (ks > 0.0 && ks < best.t + 0.4 && dot(koff, koff) < 0.16) {
            float t = max(ks - 0.42, 0.02), end = min(ks + 0.42, best.t);
            for (int j = 0; j < 30; j++) {
                vec3 q = ray.origin + ray.direction * t;
                float d = knotOf(q, i);
                if (d < 0.0004 + footprint(t) * 0.3) {
                    vec2 e = vec2(1.0, -1.0) * max(0.0005, footprint(t) * 0.5);
                    vec3 n = normalize(e.xyy * knotOf(q + e.xyy, i) + e.yyx * knotOf(q + e.yyx, i) + e.yxy * knotOf(q + e.yxy, i) + e.xxx * knotOf(q + e.xxx, i));
                    best = Rope(t, q, n, smoothstep(0.35, -0.05, q.z - seaLow(q.xy)), fract((atan(q.y - ropeOf(i).y, q.x - ropeOf(i).x) * (BR + ROPER) * TWIST * 0.5) / 6.2832 * 3.0), 0.22 * ROPER);
                    break;
                }
                t += max(d, 0.0006);
                if (t > end) break;
            }
        }
        float base = 0.0;
        for (int k = 0; k < ROPESEG; k++) {
            vec3 a = ropeAt(i, ropeU(i, k)), b = ropeAt(i, ropeU(i, k + 1));
            vec3 ba = b - a;
            float len = length(ba);
            // Does the ray come near this piece at all?
            vec3 oa = ray.origin - a;
            float bb = dot(ba, ba), bd = dot(ba, ray.direction), bo = dot(ba, oa), od = dot(oa, ray.direction);
            float den = bb - bd * bd;
            float s = abs(den) < 1e-6 ? 0.0 : clamp((bo * bd - od * bb) / den, 0.0, 1e9);
            float hh = clamp((bo + s * bd) / bb, 0.0, 1.0);
            vec3 near_ = ray.origin + ray.direction * s - (a + ba * hh);
            float room = ROPER * 2.2 + footprint(s) * 2.0;
            if (s > 0.02 && s < best.t && dot(near_, near_) < room * room) {
                // Then look at the strands of it.
                float t = max(s - ROPER * 3.0 - footprint(s) * 3.0, 0.02), end = min(s + ROPER * 3.0 + len * 0.05 + footprint(s) * 3.0, best.t);
                for (int j = 0; j < 24; j++) {
                    vec3 q = ray.origin + ray.direction * t;
                    float lay, along, fuzz;
                    float d = min(ropeBody(q, a, ba, base, lay, along, fuzz), ropeDrops(q, i, along, 0.0, ropeWay(i).z, 1.0));
                    if (d < 0.0004 + footprint(t) * 0.3) {
                        vec2 e = vec2(1.0, -1.0) * max(0.0005, footprint(t) * 0.5);
                        float l2, a2, f2;
                        vec3 n = normalize(e.xyy * ropeBody(q + e.xyy, a, ba, base, l2, a2, f2) + e.yyx * ropeBody(q + e.yyx, a, ba, base, l2, a2, f2)
                                         + e.yxy * ropeBody(q + e.yxy, a, ba, base, l2, a2, f2) + e.xxx * ropeBody(q + e.xxx, a, ba, base, l2, a2, f2));
                        best = Rope(t, q, n, smoothstep(0.35, -0.05, q.z - seaLow(q.xy)), lay, fuzz);
                        break;
                    }
                    t += max(d, 0.0006);
                    if (t > end) break;
                }
            }
            base += len;
        }
    }
    return best;
}
// Where the rope lies in the water, the sea breaks over it.
float ropeFoam(vec2 p) {
    float sum = 0.0;
    for (int i = 0; i < ROPESN; i++) {
        vec4 a = ropeOf(i), b = ropeWay(i);
        if (ropeEnd(i).w > 0.5) continue;
        float u = clamp(dot(p - a.xy, b.xy) / b.w, 0.0, 1.0);
        vec3 q = ropeAt(i, u);
        float off = length(p - q.xy), over = q.z - seaLow(p.xy);
        // Where it lies in the water the sea breaks over it, and where it goes in there is spray.
        float along = smoothstep(0.34, 0.05, off) * smoothstep(0.30, 0.04, abs(over)) * (0.55 + 0.5 * noise(vec3(p * 9.0, time)));
        float ut = (0.8 + 9.5 * clamp(a.w, 0.0, 1.0)) / b.w;
        float enters = smoothstep(0.55, 0.08, off + 0.08 * noise(vec3(p * 6.0, time * 0.7))) * exp(-pow((u - ut) / (ut * 0.55 + 0.004), 2.0));
        sum = max(sum, max(along, enters));
    }
    return clamp(sum, 0.0, 1.0);
}
vec3 ropeLight(Rope h, Ray ray) {
    // Hemp: pale and dusty when it is dry, dark and shining when the sea has had it.
    float fine = 0.5 + 0.5 * sin(h.lay * 6.2832);
    vec3 dry = vec3(0.150, 0.118, 0.076) * (0.72 + 0.5 * fine) * (0.85 + 0.3 * noise(h.p * 90.0));
    vec3 col = mix(dry, dry * vec3(0.34, 0.33, 0.32), h.wet);
    Surface s = surface(col, mix(0.92, 0.30, h.wet));
    Hit hit = Hit(true, h.t, h.p, h.n, 0.0);
    vec3 c = col * skyOn(h.n) * 0.90 + shade(s, hit, ray, SUN, SUNLIGHT) * 0.85;
    // The hairs catch the day from behind.
    c += vec3(0.34, 0.28, 0.19) * SUNLIGHT * (h.fuzz / ROPER) * pow(max(dot(ray.direction, SUN), 0.0), 3.0) * 0.30;
    return c;
}
// The knot: three turns of the rope around the post, and the end tucked under them. The strands of the lay
// run on around the turns, so that it is the same rope and not a ring.
float knotOf(vec3 p, int i) {
    vec4 a = ropeOf(i);
    vec3 q = p - a.xyz;
    if (dot(q, q) > 0.36) return length(q) - 0.5;
    float phi = atan(q.y, q.x), d = 1e3;
    for (int k = 0; k < 3; k++) {
        // The turns go round and down, as a rope does when it is taken round a post.
        vec3 c = q + vec3(0.0, 0.0, 0.066 * float(k) - 0.066 + phi * 0.0085);
        float ring = BR + ROPER * 0.88 + 0.005 * sin(phi * 3.0 + float(k));
        // The three strands of the lay, as ribs that run along the turn.
        float along = phi * ring + float(k) * 0.9;
        float ribs = 0.80 + 0.20 * cos(3.0 * along * TWIST * 0.5);
        d = min(d, sdTorus(c, ring, ROPER * 0.86 * ribs));
    }
    // The end, taken under the turns and hanging down the post.
    vec3 e = q - vec3(0.02, -BR - ROPER * 0.7, -0.085);
    d = min(d, sdCapsule(e, vec3(0.0), vec3(0.035, 0.015, -0.115), ROPER * 0.80));
    // It is hairy too, like the rest of it.
    return d - 0.22 * ROPER * smoothstep(0.15, 0.8, noise(q * 95.0));
}
`
