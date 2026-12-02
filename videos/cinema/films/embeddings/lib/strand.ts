// Dry land in the sea: pale sand that stands out of the water, a water line with foam that comes and goes, boards that
// stand on the sand or float, their long shadows, and the furrows that their posts drag.
// Meters, seconds, z is up. The still water is z = 0. The land is one grid that the film and the GPU both read.
import { group, numbers, picture, shader, text, type Node, type Vec3 } from 'vizmatic/stage'
import { BOARD, SIZE } from './board'
import { nameTable, type Boat } from './fleet'
import { OCEAN, type Sea } from './ocean'
import { PLANE, planesAt, type Planing } from './plane'
import type { Eye } from './shot'
import { SKY } from './sky'
import { WATER } from './water'
import { CLOUD, LACE, PAINTER, SHOALSEA, tilesAt, WIND } from './world'

// ---- the land
export interface Land { x: number; y: number; wide: number; deep: number; nx: number; ny: number; z: Float32Array; at: (x: number, y: number) => number }
/** A land from a function of the place: how high the ground is over the still water. */
export function land(x: number, y: number, wide: number, deep: number, step: number, f: (x: number, y: number) => number): Land {
    const nx = Math.round(wide / step), ny = Math.round(deep / step), z = new Float32Array(nx * ny)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) z[j * nx + i] = f(x + (i + 0.5) * step, y + (j + 0.5) * step)
    const cell = (i: number, j: number) => z[Math.max(0, Math.min(ny - 1, j)) * nx + Math.max(0, Math.min(nx - 1, i))]!
    return {
        x, y, wide, deep, nx, ny, z,
        at: (px, py) => {
            const u = (px - x) / step - 0.5, v = (py - y) / step - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
            return (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b
        },
    }
}

// ---- the boards
/** A board of the strand. On sand it stands, and it walks as a heavy thing is walked: on one post and then on the other. */
export interface Post extends Boat {
    /** How far it leans on its own, along itself and through itself, in radians. */
    tip?: (t: number) => readonly [number, number]
    /** Where its furrow begins, and which way it looked there. A board that never moved has none. */
    from?: readonly [number, number, number]
    /** How much the water boils where it comes up or goes down, 0 to 1. */
    stir?: (t: number) => number
    /** How fast it goes, in meters for each second of the film: what the water does behind it. */
    going?: (t: number) => readonly [number, number]
}
const smooth = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
/** How much of the sea is left over a ground of this height. */
const left = (bed: number) => smooth(0.10, 2.4, -bed)
export interface Place { land: Land; sea: Sea; from: number; speed: number; swell: number }
/** How a board stands at a time: its place, its three sides. */
export function stand(of: Place, b: Post, t: number) {
    const [x, y] = b.at(t), bed = of.land.at(x, y), k = left(bed) * of.swell, w = of.sea.floats(x, y, t * of.speed + of.from - 0.25)
    const turn = b.turn?.(t) ?? 0, c = Math.cos(turn), s = Math.sin(turn), lean = (b.lean ?? 1) * k, [tx, ty] = b.tip?.(t) ?? [0, 0]
    const X0: Vec3 = [c, s, (w.sx * c + w.sy * s) * lean + tx], Y0: Vec3 = [-s, c, (-w.sx * s + w.sy * c) * lean * 0.8 + ty]
    const unit = (v: Vec3): Vec3 => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n] }
    const X = unit(X0), d = Y0[0] * X[0] + Y0[1] * X[1] + Y0[2] * X[2], Y = unit([Y0[0] - d * X[0], Y0[1] - d * X[1], Y0[2] - d * X[2]])
    const Z: Vec3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]
    // It stands on the ground until the water carries it.
    const wl = w.z * k, z = bed > wl ? bed : wl
    return { at: [x, y, z - (b.sink?.(t) ?? 0)] as Vec3, X, Y, Z, turn, size: b.size ?? 1 }
}
/** Five rows for each board: where it is, its three sides, and a ball that holds what is over the ground of it. */
const boardsAt = (of: Place, boats: readonly Post[], table: readonly string[]) => (t: number) => {
    const a = new Float32Array(boats.length * 20)
    boats.forEach((b, i) => {
        const { at, X, Y, Z, size } = stand(of, b, t), name = table.indexOf(b.name), other = b.renamed ? table.indexOf(b.renamed) : -1
        a.set([...at, name, ...X, other, ...Y, b.pass?.(t) ?? 0, ...Z, size], i * 20)
        a.set([at[0] + Z[0] * 0.36 * size, at[1] + Z[1] * 0.36 * size, at[2] + Z[2] * 0.36 * size, 1.84 * size], i * 20 + 16)
    })
    return numbers(a, { channels: 4 })
}
/** Three rows for each board: its posts, the way it came, and how it goes. */
const trailsAt = (boats: readonly Post[]) => (t: number) => {
    const a = new Float32Array(boats.length * 12)
    boats.forEach((b, i) => {
        const [x, y] = b.at(t), turn = b.turn?.(t) ?? 0, s = b.size ?? 1, r = SIZE.post * s, go = b.going?.(t) ?? [0, 0], f = b.from ?? [x, y, turn]
        const off = (0.02 + SIZE.r) * s
        a.set([x - Math.sin(turn) * off, y + Math.cos(turn) * off, Math.cos(turn) * r, Math.sin(turn) * r], i * 12)
        a.set([f[0] - Math.sin(f[2]) * off, f[1] + Math.cos(f[2]) * off, Math.cos(f[2]) * r, Math.sin(f[2]) * r], i * 12 + 4)
        a.set([go[0], go[1], s, b.from ? 1 : 0.45 * Math.max(0, Math.min(1, b.stir?.(t) ?? 0))], i * 12 + 8)
    })
    return numbers(a, { channels: 4 })
}
const COLS = 6, ROWS = 24, CELL = [2.6, 0.66] as const
/** The names, on one page: six columns of 24. */
function names(list: readonly string[]) {
    if (list.length > COLS * ROWS) throw new Error(`The page holds ${COLS * ROWS} names, and there are ${list.length}.`)
    const nodes = list.map((raw, k) => {
        const name = raw.replace(/_/g, ' ').replace('ST JOHN S', "ST JOHN'S").toUpperCase(), wide = 0.40 * Math.min(1, 8.7 / name.length)
        return text(name, { font: PAINTER, size: wide * 100 / 0.72, color: '#000000', tracking: 0.04 }).at(((k % COLS) - (COLS - 1) / 2) * CELL[0] * 100, (Math.floor(k / COLS) - (ROWS - 1) / 2) * CELL[1] * 100)
    })
    const edge = [COLS * CELL[0] * 50, ROWS * CELL[1] * 50]
    return picture(group(...nodes, text('.', { size: 1, color: '#000000' }).at(-edge[0]!, -edge[1]!), text('.', { size: 1, color: '#000000' }).at(edge[0]!, edge[1]!)), { width: COLS * CELL[0], texels: 4096 })
}

// The sea of lib/ocean.ts, with the ground in it: waves die where it is shallow.
const LOWSEA = OCEAN.split('// Where a ray meets')[0]!
    .replace('float seaLow(', 'float openLow(').replace('float seaHigh(', 'float openHigh(').replace('vec2 lowSlope(', 'vec2 openSlope(').replace('vec2 seaSlope(', 'vec2 openSea(')
/** The sky of the film, with the sun and the day where a shot wants them. */
const skyWith = (sun: Vec3, day: readonly [number, number], bars: number) => {
    const n = Math.hypot(...sun), d = Math.hypot(...day)
    return SKY.replace(/const vec3 SUN = [^;]+;/, `const vec3 SUN = vec3(${sun.map((v) => (v / n).toFixed(5)).join(', ')});`)
        .replace('#define SUNLIGHT sunLight()', '#define SUNLIGHT (sunLight() * SUNUP)')
        .replace(/const vec2 DAY = [^;]+;/, `const vec2 DAY = vec2(${day.map((v) => (v / d).toFixed(5)).join(', ')});`)
        .replace('* shafts(d);', '* shafts(d) * (1.0 - CLEAR);')
        // Bars of cloud lie in the slit. A clear sky has none high up.
        .replace('smoothstep(0.004, 0.018, el));', `smoothstep(0.004, 0.018, el) * mix(1.0, smoothstep(${bars.toFixed(3)}, ${(bars * 0.3).toFixed(3)}, el), CLEAR));`)
}

const STRAND = `
float sq(float x) { return x * x; }
float bedAt(vec2 p) { return LAND((p - LANDAT.xy) / LANDAT.zw); }
float calmAt(vec2 p) { return SWELL * smoothstep(0.10, 2.4, -bedAt(p)); }
// Water runs up the sand and back.
float swash(vec2 p, float bed) {
    float near_ = smoothstep(-0.7, -0.05, bed);
    if (near_ <= 0.0) return 0.0;
    float k = noise(p * 0.16) * 3.0 + noise(p * 0.5 + 4.0);
    return near_ * RUN * (0.5 + 0.5 * sin(time * 0.85 + k * 2.2) + 0.3 * sin(time * 1.9 + k * 4.0));
}
float seaLow(vec2 p) { float b = bedAt(p); return SWELL * smoothstep(0.10, 2.4, -b) * openLow(p) + swash(p, b); }
float seaHigh(vec2 p) { float b = bedAt(p), k = SWELL * smoothstep(0.10, 2.4, -b); return k * openHigh(p) + swash(p, b); }
vec2 lowSlope(vec2 p) { return calmAt(p) * openSlope(p); }
vec2 seaSlope(vec2 p, float wide, out float lost) {
    float b = bedAt(p), k = SWELL * smoothstep(0.10, 2.4, -b), j = k * (1.0 - SMALL) + SMALL;
    vec2 s = k * openSlope(p) * exp(-wide * wide * 0.2);
    float low; vec2 all = openSea(p, wide, low);
    lost = low * j * j * 0.7;
    return s + (all - openSlope(p)) * j * mix(0.45, 1.0, smoothstep(0.0, 0.8, -b));
}
`
const FLEETGL = `
float NAMEI = -1.0, NAMEJ = -1.0, PASS = 0.0, RAG = 0.0;
float letterAt(float which, vec2 w) {
    vec2 c = vec2((mod(which, ${COLS}.0) - ${((COLS - 1) / 2).toFixed(1)}) * ${CELL[0].toFixed(2)}, -(floor(which / ${COLS}.0) - ${((ROWS - 1) / 2).toFixed(1)}) * ${CELL[1].toFixed(2)});
    return abs(w.y) > 0.31 || abs(w.x) > 1.28 ? 0.05 : (0.5 - NAMES(w + c).a) * 0.011;
}
// Sand takes the old paint off in rags, and the new paint comes up in the wood in the same way.
float shavedTo() { return -BW - 0.3 + (2.0 * BW + 0.6) * clamp(PASS, 0.0, 1.0) + RAG; }
float paintedTo() { return -BW - 0.3 + (2.0 * BW + 0.6) * clamp(PASS - 1.0, 0.0, 1.0) + RAG; }
float nameAt(vec2 w) {
    if (NAMEI < 0.0) return 0.05;
    float d = max(letterAt(NAMEI, w), shavedTo() - w.x);
    if (NAMEJ >= 0.0 && PASS > 1.0) d = min(d, max(letterAt(NAMEJ, w), w.x - paintedTo()));
    return d;
}
struct Board { vec3 at; mat3 rot; float scale; float name; float name2; float pass; };
Board boardOf(int i) {
    vec4 a = FLEET(i * 5), x = FLEET(i * 5 + 1), y = FLEET(i * 5 + 2), z = FLEET(i * 5 + 3);
    return Board(a.xyz, mat3(x.xyz, y.xyz, z.xyz), z.w, a.w, x.w, y.w);
}
vec3 inside(Board b, vec3 p) { return ((p - b.at) * b.rot) / b.scale; }
struct Seen { float t; vec3 p; vec3 n; vec3 q; float id; float name; float name2; float pass; };
const Seen NOBOARD = Seen(0.0, vec3(0.0), vec3(0.0), vec3(0.0), -1.0, -1.0, -1.0, 0.0);
// The nearest board on a ray: first a ball, then a box, then the shape itself. Not fine, a board is four flat sides.
Seen toFleet(Ray ray, float far, bool fine) {
    Seen best = NOBOARD;
    best.t = far;
    best.name = -9.0;
    for (int i = 0; i < FLEETN; i++) {
        vec4 ball = FLEET(i * 5 + 4);
        vec3 w = ball.xyz - ray.origin;
        float s = dot(w, ray.direction);
        if (s < -ball.w || s - ball.w > best.t || dot(w, w) - s * s > ball.w * ball.w) continue;
        Board b = boardOf(i);
        vec3 o = inside(b, ray.origin), d = ray.direction * b.rot;
        vec3 lo = vec3(-BW - 0.05, -0.10, -0.80), hi = vec3(BW + 0.05, 0.32, BZ + BH + 0.28), ta = (lo - o) / d, tb = (hi - o) / d, m = min(ta, tb), M = max(ta, tb);
        float t0 = max(max(m.x, m.y), max(m.z, 0.0)), t1 = min(min(M.x, M.y), min(M.z, best.t / b.scale));
        if (t0 > t1) continue;
        if (!fine) {
            // Planks, then posts, as flat things.
            float tp = (-0.02 * sign(-d.y) - o.y) / d.y;
            vec3 q = o + d * tp;
            if (tp > 0.0 && tp < t1 + 0.1 && abs(q.x) < BW && abs(q.z - BZ) < BH) { best = Seen(tp * b.scale, ray.origin + ray.direction * tp * b.scale, b.rot * vec3(0.0, -sign(d.y), 0.0), q, 0.0, b.name, b.name2, b.pass); continue; }
            float tq = (0.15 - o.y) / d.y;
            q = o + d * tq;
            if (tq > 0.0 && tq < t1 + 0.1 && abs(abs(q.x) - BP) < BR && q.z < BZ + BH + 0.18 && q.z > -0.9) best = Seen(tq * b.scale, ray.origin + ray.direction * tq * b.scale, b.rot * vec3(0.0, -sign(d.y), 0.0), q, 1.0, b.name, b.name2, b.pass);
            continue;
        }
        float t = t0;
        for (int k = 0; k < 56; k++) {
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
            if (t > t1) break;
        }
    }
    return best;
}
// How much of the sun comes to a place past the boards. The sun is as wide as it is.
float sunShade(vec3 p, float far) {
    vec3 l = normalize(SUN + 0.011 * vec3(random(20) - 0.5, random(21) - 0.5, 0.7 * (random(22) - 0.5)));
    for (int i = 0; i < FLEETN; i++) {
        vec4 ball = FLEET(i * 5 + 4);
        vec3 w = ball.xyz - p;
        float s = dot(w, l);
        if (s < -ball.w || s > far || dot(w, w) - s * s > ball.w * ball.w) continue;
        Board b = boardOf(i);
        vec3 o = inside(b, p), d = l * b.rot;
        float tp = -o.y / d.y, tq = (0.15 - o.y) / d.y;
        vec3 q = o + d * tp;
        if (tp > 0.03 && abs(q.x) < BW && abs(q.z - BZ) < BH) return 0.0;
        q = o + d * tq;
        if (tq > 0.03 && abs(abs(q.x) - BP) < BR && q.z < BZ + BH + 0.15 && q.z > -0.4) return 0.0;
    }
    return 1.0;
}
vec3 boardLight(Seen h, Ray ray, float sun) {
    NAMEI = h.name; NAMEJ = h.name2; PASS = h.pass;
    RAG = PASS > 0.0 && PASS < 2.0 ? 0.55 * fbm(h.q.xz * vec2(4.0, 10.0), 4) : 0.0;
    float rough;
    vec3 ln = h.n, col = boardSkin(h.q, h.id, h.p.z - max(seaLow(h.p.xy), bedAt(h.p.xy) - 0.25), ln, rough);
    vec3 n = normalize(ln);
    Surface s = surface(col, rough);
    Hit hit = Hit(true, h.t, h.p, n, h.id);
    // What the ground sends back: the sand is bright in the sun.
    float over = bedAt(h.p.xy), ground = smoothstep(-0.1, 0.1, over);
    vec3 below = mix(DEEP * 2.0, vec3(0.50, 0.42, 0.31) * SUNLIGHT * 0.22, ground) * (0.5 - 0.5 * n.z) * exp(-max(h.p.z - over, 0.0) * 0.5);
    vec3 r = reflect(ray.direction, n), lit = shade(s, hit, ray, SUN, SUNLIGHT), flat_ = col * SUNLIGHT * max(dot(n, SUN), 0.0);
    // Paint that the sun has dried: black stays black when the sun is low and comes along it.
    if (h.id < 0.5) lit = mix(flat_, max(lit, flat_), 0.22);
    vec3 c = col * (skyOn(n) * 0.80 + below) + lit * sun * 0.9;
    float f = fresnel(max(dot(n, -ray.direction), 0.0), 0.04) * (1.0 - rough) * (1.0 - rough);
    return c + f * 0.8 * (r.z > 0.0 ? skySoft(r, rough * 0.5) : DEEP * 2.0);
}
// ---- what the posts do to the ground and to the water
// The furrows: how deep (x), and which way they slope (yz). w is how fresh the turned sand is.
vec4 furrows(vec2 p) {
    float h = 0.0, dug = 0.0;
    vec2 g = vec2(0.0);
    for (int i = 0; i < FLEETN; i++) {
        vec4 how = TRAIL(i * 3 + 2);
        vec4 now = TRAIL(i * 3);
        if (how.w < 0.5) {
            // A board that has not moved stands in its own hollow.
            vec2 a = abs(p - now.xy) ;
            if (max(a.x, a.y) > 1.3 * how.z + 0.4) continue;
            for (int k = -1; k <= 1; k += 2) {
                vec2 d = p - now.xy - now.zw * float(k);
                float r = length(d) / how.z;
                h += 0.035 * exp(-sq((r - 0.26) / 0.10)) - 0.03 * smoothstep(0.24, 0.12, r);
                g += d / max(r * how.z, 0.01) * 0.035 * exp(-sq((r - 0.26) / 0.10)) * -2.0 * (r - 0.26) / 0.01 / how.z;
            }
            continue;
        }
        vec4 was = TRAIL(i * 3 + 1);
        vec2 ab = now.xy - was.xy, ap = p - was.xy;
        float u = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
        vec2 off = ap - ab * u;
        if (dot(off, off) > 2.2 * how.z * how.z) continue;
        for (int k = -1; k <= 1; k += 2) {
            vec2 a = was.xy + was.zw * float(k), b = now.xy + now.zw * float(k), seg = b - a, d0 = p - a;
            float v = clamp(dot(d0, seg) / max(dot(seg, seg), 1e-4), 0.0, 1.0), along = v * length(seg);
            vec2 d = d0 - seg * v;
            float r = length(d) / how.z;
            if (r > 0.55) continue;
            // A heavy post that is walked goes deep and shallow in turn, and the sand falls in at the sides.
            float deep = 0.060 + 0.022 * sin(along * 9.0 + float(k) * 1.6) + 0.03 * noise(p * 5.0), w = 0.125 + 0.03 * noise(p * 7.0 + 3.0);
            float groove = exp(-pow(r / w, 4.0)), lip = exp(-sq((r - w - 0.10) / 0.075));
            h += (-deep * groove + 0.030 * lip) * how.z;
            g += d / max(r * how.z, 0.01) * (deep * groove * 4.0 * pow(r / w, 3.0) / w - 0.030 * lip * 2.0 * (r - w - 0.10) / 0.0056);
            dug = max(dug, smoothstep(0.42, 0.16, r));
        }
    }
    return vec4(h, g, dug);
}
// Foam: where the posts come through the water, and what they leave behind when they move.
float postFoam(vec2 p) {
    float sum = 0.0;
    for (int i = 0; i < FLEETN; i++) {
        vec4 now = TRAIL(i * 3), how = TRAIL(i * 3 + 2);
        float s = how.z, v = length(how.xy), len = 0.6 + 1.15 * v;
        vec2 q = p - now.xy;
        if (dot(q, q) > (1.8 * s + len) * (1.8 * s + len)) continue;
        // A board that breaks the water lifts it along its whole length.
        if (how.w > 0.01 && how.w < 0.5) { float along_ = clamp(dot(q, now.zw) / dot(now.zw, now.zw), -1.2, 1.2), r_ = length(q - now.zw * along_) / s; sum = max(sum, 0.44 * how.w / 0.45 * smoothstep(0.62, 0.0, r_ + 0.30 * noise(p * 4.0 + time))); }
        float w = 0.10 * noise(p * 6.0 / s + time * 0.4) + 0.05 * noise(p * 15.0 / s);
        for (int k = -1; k <= 1; k += 2) {
            vec2 d = q - now.zw * float(k);
            float r = length(d) / s;
            sum = max(sum, smoothstep(0.34, 0.13, r + w) * FEETFOAM + 0.25 * FEETFOAM * exp(-r * 2.0));
            if (how.w > 0.01 && how.w < 0.5) sum = max(sum, how.w / 0.45 * (0.56 * smoothstep(0.75, 0.10, r + 1.6 * w) + 0.26 * exp(-abs(r - 1.1) * 4.0)));
            if (v > 0.05) {
                vec2 dir = how.xy / v;
                float back = dot(d, -dir), side = abs(dot(d, vec2(-dir.y, dir.x)));
                // Two arms that open, and the broken water between them.
                float go = smoothstep(0.05, 0.9, v) * WAKE, arm = exp(-sq((side - 0.10 * s - 0.20 * max(back, 0.0)) / (0.07 + 0.07 * max(back, 0.0))));
                float body = smoothstep(0.16 * s + 0.14 * max(back, 0.0), 0.0, side + w * 0.4);
                sum = max(sum, go * step(0.0, back) * exp(-back / len * 2.2) * max(0.80 * body, 0.65 * arm));
                // It pushes water in front of it.
                sum = max(sum, go * 0.9 * smoothstep(0.50, 0.15, length(d + dir * -0.16 * s) / s + w));
            }
        }
    }
    return clamp(sum, 0.0, 1.0);
}
`
const SHOT = `
// The sand, fine: what the wind made of it where it is dry, and what the water made of it where it is wet.
float relief(vec2 p, float bed, float wide) {
    float dry = smoothstep(0.14, 0.34, bed), h = 0.0;
    h += 0.060 * fbm(p * 0.55 + 3.0, 4) * smoothstep(-0.2, 0.3, bed);
    float fine = 1.0 - smoothstep(0.015, 0.07, wide);
    if (fine > 0.0) {
        // Ripples of wind, long in one direction and broken, where the sand is loose.
        float ph = dot(p, vec2(0.86, 0.51)) * 21.0 + 2.6 * noise(p * vec2(0.8, 1.3)) + 1.1 * noise(p * 2.7);
        float crest = 1.0 - abs(sin(ph * 0.5));
        h += fine * dry * 0.013 * (crest * crest) * smoothstep(-0.25, 0.25, noise(p * 0.42 + 9.0));
        // Wet sand has rills that run down to the water.
        h += fine * (1.0 - dry) * 0.006 * noise(p * vec2(3.0, 9.0));
        h += fine * 0.0035 * noise(p * 24.0);
    }
    return h;
}
float sandAt(vec2 p, float wide) { float b = bedAt(p); return b < -0.8 ? b : b + relief(p, b, wide); }
// Where a ray meets the water or the sand.
float toStrand(Ray ray, float far) {
    float t = 0.05, before, d = 1.0, top = TOP;
    if (ray.origin.z > top) { if (ray.direction.z >= 0.0) return -1.0; t = (top - ray.origin.z) / ray.direction.z; }
    if (ray.direction.z > 0.0) far = min(far, (top - ray.origin.z) / ray.direction.z);
    before = t;
    for (int i = 0; i < 110 && t < far; i++) {
        vec3 p = ray.origin + ray.direction * t;
        d = p.z - max(seaLow(p.xy), bedAt(p.xy) + 0.02);
        if (d < 0.0) break;
        before = t;
        t += max(d * 0.8, 0.012 + (t < 60.0 ? 0.0045 : 0.02) * t);
    }
    // Far away a ray runs along the crests, or it ends in a trough. There the sea is flat.
    if (d >= 0.0) return ray.direction.z < -1e-4 && t < 1400.0 ? max(-ray.origin.z / ray.direction.z, before) : -1.0;
    for (int i = 0; i < 8; i++) {
        float m = 0.5 * (before + t);
        vec3 p = ray.origin + ray.direction * m;
        if (p.z < max(m < 24.0 ? seaHigh(p.xy) : seaLow(p.xy), sandAt(p.xy, footprint(m)))) t = m; else before = m;
    }
    return t;
}
float landShade(vec3 p) {
    float s = 0.5, k = 1.0;
    for (int i = 0; i < 7; i++) { vec3 q = p + SUN * s; k = min(k, 0.5 + (q.z - bedAt(q.xy) + 0.02) / (0.022 * s)); s *= 1.7; if (k < 0.0 || q.z > TOP) break; }
    return clamp(k, 0.0, 1.0);
}
// z is the height over the still water, wet is how wet it is, and turned is how much a post has just dug it.
vec3 sandSkin(vec2 p, float z, float wide, float turned, out float wet, out float rough) {
    float fine = 1.0 - smoothstep(0.004, 0.03, wide);
    wet = smoothstep(0.17, 0.05, z + 0.05 * noise(p * 0.7) + 0.02 * noise(p * 4.0));
    vec3 c = mix(vec3(0.50, 0.425, 0.315), vec3(0.72, 0.645, 0.515), smoothstep(-0.35, 0.40, fbm(p * 0.45, 5)));
    c *= 0.90 + 0.14 * noise(p * 5.0) + fine * 0.16 * noise(p * 70.0);
    // Dark grains gather in the hollows, and shells lie on it.
    c *= 1.0 - 0.20 * smoothstep(0.1, 0.5, noise(p * vec2(2.2, 6.0) + 3.0));
    float shell = smoothstep(0.10, 0.06, voronoi(p * 7.0).x) * step(0.86, voronoi(p * 7.0).z) * fine;
    c = mix(c, vec3(0.80, 0.78, 0.72), shell * 0.8);
    // The line of weed that the last tide left.
    float line = exp(-sq((z - 0.215 - 0.05 * noise(p * 0.35)) / 0.028)) * smoothstep(0.0, 0.5, noise(p * 2.6) + 0.5 * noise(p * 9.0));
    c = mix(c, vec3(0.085, 0.075, 0.050), 0.75 * line * smoothstep(0.12, 0.02, wide));
    // Sand that has just been turned is damp and darker.
    c *= mix(1.0, 0.66, turned * (1.0 - wet));
    c *= mix(1.0, 0.46, wet);
    rough = mix(0.95, 0.30, wet);
    return c;
}
vec3 sandLight(vec3 p, Ray ray, float t) {
    float wide = footprint(t) / max(-ray.direction.z, 0.08), e = max(0.012, wide * 0.6), bed = bedAt(p.xy);
    vec4 f = t < 60.0 ? furrows(p.xy) : vec4(0.0);
    float h = sandAt(p.xy, wide);
    vec3 n = normalize(vec3(-(vec2(sandAt(p.xy + vec2(e, 0.0), wide), sandAt(p.xy + vec2(0.0, e), wide)) - h) / e - f.yz * exp(-wide * 7.0), 1.0));
    float wet, rough;
    vec3 col = sandSkin(p.xy, bed + f.x * 1.6, wide, f.w, wet, rough);
    float sun = sunShade(p + vec3(0.0, 0.0, 0.012), 40.0) * landShade(p) * mix(SIDES.y, SIDES.x, smoothstep(-6.0, 6.0, p.x));
    // Low light on grains: a flat plain still shines, and the slopes that look to the sun shine most.
    float nl = max(dot(n, SUN), 0.0), open = 1.0 - 0.55 * smoothstep(0.0, -0.06, f.x);
    vec3 c = col * (skyOn(n) * 0.92 * open + SUNLIGHT * (nl * 1.55 + 0.05) * sun);
    if (wet > 0.01) {
        vec3 r = reflect(ray.direction, normalize(mix(vec3(0.0, 0.0, 1.0), n, 0.25)));
        float fr = fresnel(max(dot(n, -ray.direction), 0.02), 0.03) * wet;
        c = mix(c, skySoft(vec3(r.xy, max(r.z, 0.01)), 0.10) * 0.85, fr * 0.85);
    }
    // Water stands in what a post dug near the sea.
    float pool = smoothstep(-0.012, -0.035, f.x) * smoothstep(0.30, 0.12, bed);
    if (pool > 0.01) { vec3 r = reflect(ray.direction, vec3(0.0, 0.0, 1.0)); c = mix(c, col * 0.3 * skyOn(vec3(0.0, 0.0, 1.0)) + skySoft(r, 0.02) * (0.05 + 0.95 * pow(1.0 - max(-ray.direction.z, 0.0), 5.0)), pool * 0.9); }
    return c;
}
// The water, with the ground that can be seen in it.
vec3 strandSea(Ray ray, float t) {
    vec3 p = ray.origin + ray.direction * t, v = -ray.direction;
    float bed = sandAt(p.xy, footprint(t)), depth = max(p.z - bed, 0.0);
    vec2 low = lowSlope(p.xy);
    float wide = footprint(t) / max(dot(normalize(vec3(-low, 1.0)), v), 0.09), lost, milk;
    vec2 sl = seaSlope(p.xy, wide, lost);
    vec3 n = normalize(vec3(-sl, 1.0));
    float sg = sqrt(lost + 0.0004), all = 0.0;
    vec3 m = n;
    for (int i = 0; i < 3; i++) {
        float a = 6.2832 * random(6 + i * 3), g = sg * sqrt(-log(max(random(7 + i * 3), 1e-4)));
        vec3 k = normalize(vec3(-sl - g * vec2(cos(a), sin(a)), 1.0));
        float see = max(dot(k, v), 0.0);
        all += see;
        if (see > 0.0 && random(8 + i * 3) * all <= see) m = k;
    }
    if (dot(m, v) < 0.025) m = normalize(m + v * (0.025 - dot(m, v)));
    vec3 r = reflect(ray.direction, m);
    float f = 0.02 + 0.98 * pow(1.0 - max(dot(m, v), 0.0), 5.0 * exp(-2.2 * sqrt(lost))) / (1.0 + 9.0 * lost);
    vec3 mirror = normalize(vec3(r.xy, max(r.z, 0.004)));
    vec3 back = skySoft(mirror, 0.02 + 0.6 * sqrt(lost));
    float open = smoothstep(-0.12, 0.03, r.z);
    Seen k = NOBOARD;
    k.name = -9.0;
    if (t < 140.0) k = toFleet(Ray(p + vec3(0.0, 0.0, 0.01), mirror), 14.0, false);
    if (k.name > -5.0) back = boardLight(k, Ray(p, mirror), 0.75) * (k.id > 0.5 ? 0.35 : 1.0);
    vec3 c = mix(DEEP * 1.4, back, open) * f;
    // What comes out of it. The sun goes in, and a shadow lies in the water as it does on milk, but thinner.
    float sun = sunShade(p, 30.0);
    vec3 d = refract(ray.direction, normalize(vec3(-sl * 0.6, 1.0)), 0.75);
    float way = depth / max(-d.z, 0.35);
    vec3 in_ = skyOn(vec3(0.0, 0.0, 1.0)) * 1.15 + SUNLIGHT * SUN.z * 1.9 * mix(0.15, 1.0, sun);
    vec3 takes = exp(-TAKEN * (way + depth * 1.1));
    c += BODY * in_ * (1.0 - exp(-way * 0.75)) * (1.0 - f);
    if (depth < 5.0) {
        vec2 q = p.xy + d.xy * way;
        float wet, rough;
        vec3 ground = sandSkin(q, bedAt(q), wide + 0.01, 0.0, wet, rough) * 1.05;
        // The sun through the waves draws bright lines on the sand.
        float net = pow(max(0.0, 1.0 - abs(noise(q * 1.7 + 0.25 * vec2(sin(time * 0.7), cos(time * 0.6))))), 6.0) * smoothstep(0.1, 0.6, depth) * (1.0 - smoothstep(0.02, 0.12, wide));
        c += ground * takes * (in_ * 0.75 + SUNLIGHT * 0.16 * net * sun) * (1.0 - f);
    }
    // Foam: the edge of the water on the sand, a line or two behind it, and what the posts stir up.
    float edge = smoothstep(0.075, 0.0, depth + 0.022 * noise(p.xy * 3.0)) * smoothstep(-0.35, 0.25, noise(p.xy * 0.35 + 2.0) + 0.3 * noise(p.xy * 1.3));
    float lines = smoothstep(0.35, 0.95, sin(depth * 13.0 - time * 0.9 + 3.0 * noise(p.xy * 0.22))) * smoothstep(0.42, 0.06, depth) * smoothstep(0.0, 0.45, noise(p.xy * 0.5 + 7.0)) * 0.55;
    float near_ = t < 80.0 ? postFoam(p.xy) : 0.0, k2 = SWELL * smoothstep(0.1, 2.4, -bed);
    float foam = foamAt(p.xy, wide, clamp(near_ + edge + lines, 0.0, 1.0), milk) * mix(1.0, 1.0, k2);
    if (foam > 0.004) {
        float q = lace(p.xy / 1.9 + 0.37).y;
        vec3 fn = normalize(vec3(-sl * 0.9, 1.0));
        vec3 white = vec3(0.80, 0.82, 0.81) * (skyOn(fn) * 1.0 + SUNLIGHT * max(dot(fn, SUN), 0.0) * 1.1 * sun) * (0.55 + 0.55 * q);
        c = mix(c, white, foam * mix(0.60, 0.95, smoothstep(0.25, 0.9, foam)));
    }
    c *= mix(1.0 - SHADOWS * min(SUNUP, 1.0), 1.0, sun);
    // The sun in the water.
    vec3 hv = normalize(v + SUN);
    vec2 gl = hv.xy / hv.z - sl;
    float s2 = 0.004 + lost * 0.6;
    c += SUNLIGHT * GLITTER * sun * exp(-dot(gl, gl) / (2.0 * s2)) / (6.2832 * s2) / (4.0 * pow(hv.z, 4.0)) * (0.02 + 0.98 * pow(1.0 - max(dot(hv, v), 0.0), 5.0)) / max(dot(n, v), 0.15) * SUN.z;
    return c;
}
vec3 seaHaze(vec3 d) { return mix(vec3(0.30, 0.31, 0.30) * (0.45 + 1.1 * pow(toward(d), 10.0)), vec3(0.66, 0.62, 0.55) * (0.55 + 0.75 * pow(toward(d), 6.0)), CLEAR); }
#ifdef GUSTS
// Sand in the wind: it runs low over the ground, and in a gust it stands up as a curtain. GUST: where the gust is, how strong it is, and the sand that always runs.
vec4 blown(Ray ray, float far) {
    float sum = 0.0, end = min(far, 22.0), step_ = end / 12.0;
    for (int i = 0; i < 12; i++) {
        float t = (float(i) + random(40)) * step_;
        vec3 p = ray.origin + ray.direction * t;
        float over = p.z - max(bedAt(p.xy), 0.0);
        if (over > 2.6 || over < 0.0 || bedAt(p.xy) < 0.02) continue;
        float u = (p.x - GUST.x + 0.5 * over) / 0.85, stands = GUST.y * exp(-u * u) * exp(-over * 1.5), runs = GUST.z * exp(-over * 11.0);
        if (stands > 0.01) sum += step_ * stands * 1.5 * smoothstep(0.30, 0.95, 0.5 + fbm(vec3(p.x * 0.9 - time * 6.0, p.y * 1.6 - time * 1.5, p.z * 4.6 - 0.5 * p.x), 3));
        if (runs > 0.01) sum += step_ * runs * smoothstep(0.35, 0.9, 0.5 + fbm(vec3(p.x * 1.4 - time * 4.4, p.y * 3.6 - time * 1.2, 1.0), 3));
    }
    return vec4(vec3(0.58, 0.49, 0.37) * (skyOn(vec3(0.0, 0.0, 1.0)) + SUNLIGHT * 0.30), 1.0 - exp(-sum));
}
#endif
vec3 strand(Ray ray) {
    float t = toStrand(ray, 1500.0), far = t < 0.0 ? 260.0 : t;
#if PLANESN > 0
    Planed pl = toPlanes(ray, far);
    far = min(far, pl.t);
#endif
    Seen b = toFleet(ray, far, true);
    vec3 c;
    float way = t;
    if (b.name > -5.0) { c = boardLight(b, ray, sunShade(b.p + b.n * 0.02, 20.0)); way = b.t; }
#if PLANESN > 0
    else if (pl.part >= 0.0) { c = planeSkin(pl.p, pl.part, pl.n, ray); way = pl.t; }
#endif
    else if (t < 0.0) {
        c = skyLight(ray.direction.z > 0.0 ? ray.direction : normalize(vec3(ray.direction.xy, 0.001)));
        way = 0.0;
    }
    else {
        vec3 p = ray.origin + ray.direction * t;
        float w = footprint(t);
        c = sandAt(p.xy, w) > seaLow(p.xy) - 0.004 ? sandLight(p, ray, t) : strandSea(ray, t);
    }
    c = mix(c, seaHaze(ray.direction), 1.0 - exp(-way / AIR));
#ifdef GUSTS
    vec4 g = blown(ray, way > 0.0 ? way : 200.0);
    c = mix(c, g.rgb, g.a);
#endif
    return c;
}
`
export interface StrandOptions {
    name: string
    place: Place
    boats: readonly Post[]
    planes?: readonly Planing[]
    camera: (t: number) => Eye & { center?: readonly [number, number] }
    samples?: number
    exposure?: number
    /** 0 is the storm, 1 is a clear day. */
    clear?: number | ((t: number) => number)
    /** Where the sun is, how strong it is, and where the day is brightest at the horizon. */
    sun?: Vec3
    sunup?: number | ((t: number) => number)
    day?: readonly [number, number]
    /** How far up the sky the bars of cloud go when it is clear. */
    bars?: number
    foam?: number
    /** Foam at posts that stand still. */
    feet?: number
    /** How much of the small waves stays when the long ones are gone. */
    small?: number
    /** How far the water runs up the sand. */
    run?: number
    /** What the water takes of the light for each meter, and what it gives back. */
    taken?: Vec3
    body?: Vec3
    glitter?: number
    /** Sand in the wind: where the gust is, how strong it is, and how much sand runs over the ground. */
    gust?: (t: number) => readonly [number, number, number]
    /** How white the water is behind a board that moves. */
    wake?: number
    /** How much of the sun comes to the sand in the east and in the west. */
    sides?: (t: number) => readonly [number, number]
    /** How dark a shadow is on the water. */
    shadows?: number
    /** How far one sees, in meters. */
    air?: number
    vignette?: number
}
/** One shot of dry land in the sea. */
export function strand(o: StrandOptions): Node {
    const { place, boats } = o, table = nameTable(boats), planes = o.planes ?? []
    let top = 1.2
    for (const v of place.land.z) if (v + 0.2 > top) top = v + 0.2
    return shader({
        name: o.name, samples: o.samples ?? 14,
        camera: (t) => ({ lens: 1400, aperture: 0, ...o.camera(t) }),
        textures: {
            ...tilesAt(place.sea as typeof SHOALSEA, place.from, place.speed), cloud: CLOUD, lace: LACE,
            NAMES: names(table), FLEET: boardsAt(place, boats, table), TRAIL: trailsAt(boats),
            LAND: numbers(place.land.z, { size: [place.land.nx, place.land.ny] }),
            ...(planes.length > 0 ? { PLANES: (t: number) => planesAt(planes)(t) } : {}),
        },
        uniforms: {
            WIND, FOAM: o.foam ?? 0.6, LANDAT: [place.land.x, place.land.y, place.land.wide, place.land.deep], SWELL: place.swell, RUN: o.run ?? 0.045, SMALL: o.small ?? 0.5,
            CLEAR: o.clear ?? 0, SUNUP: o.sunup ?? 1, TOP: top, FEETFOAM: o.feet ?? 0.8, AIR: o.air ?? 320, GLITTER: o.glitter ?? 0.3, SHADOWS: o.shadows ?? 0.1, WAKE: o.wake ?? 1, SIDES: o.sides ?? [1, 1], ...(o.gust ? { GUST: o.gust } : {}),
            TAKEN: o.taken ?? [0.80, 0.60, 0.585], BODY: o.body ?? [0.0150, 0.0205, 0.0228],
        },
        exposure: o.exposure ?? 1.1, shutter: 1 / 60, grain: 0.05, vignette: o.vignette ?? 0.22, tone: 'film',
        glsl: `${o.gust ? '#define GUSTS 1\n' : ''}#define PLANESN ${planes.length}
const int FLEETN = ${boats.length}; ${LOWSEA} ${STRAND} ${skyWith(o.sun ?? [-0.986, -0.08, 0.1464], o.day ?? [0.149, 0.989], o.bars ?? 0.16)} ${WATER} ${BOARD} ${FLEETGL} ${planes.length > 0 ? PLANE : ''} ${SHOT}
vec3 light(Ray ray) { return strand(ray); }`,
    })
}
