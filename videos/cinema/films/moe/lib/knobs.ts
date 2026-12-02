// Stop knobs on birch, in rows. Curved (the jamb of the great organ: 384 of them, 32 in a row; the player would sit at 0, 0) or flat (a board: 32 for one floor of the small organ, 24 rows of them for all its floors). Centimeters, z up.
import { group, numbers, picture, rect, shader, text, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { NUMBER } from './type'
import { NOISE, NOISE_GLSL } from './noise'

export const KCOLS = 32, KROWS = 12
/** The numbers of the plates, in a grid of 32 by `rows`. A cell is one unit. `from` is the number of the first one. */
const numbersSheet = (cols: number, rows: number, label: (n: number) => string) => picture(group(rect(cols * 100, rows * 100, { fill: '#00000000', stroke: null }), ...Array.from({ length: cols * rows }, (_, n) => text(label(n), { size: 47, font: NUMBER, color: '#000000' }).at((n % cols - (cols - 1) / 2) * 100, (Math.floor(n / cols) - (rows - 1) / 2) * 100))), { width: cols, texels: 4096 })
type N = number | ((t: number) => number)
export interface KnobOptions {
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** How far each knob is out, in rows of `cols` (row 0 is the bottom one): 0 is in and 1 is out. */
    state: Float32Array | ((t: number) => Float32Array)
    cols?: number; rows?: number; flat?: boolean
    /** What a plate says. The default is its number from 1. */
    label?: (n: number) => string
    sun?: Vec3 | ((t: number) => Vec3); sunPower?: N; exposure?: N; samples?: number; amb?: N; band?: readonly [number, number]; hum?: N
    /** A roll of paper under the board, with dark type on it: a drawing 200 wide, and what it is at a time. */
    roll?: (t: number) => ReturnType<typeof picture>
    points?: Parameters<typeof shader>[0]['points']
}
/** A state in which the knobs of `list` (column, row) are out. */
export const drawn = (list: readonly (readonly [number, number])[], cols = KCOLS, rows = KROWS, out = 1) => { const a = new Float32Array(cols * rows); for (const [c, r] of list) a[r * cols + c] = out; return a }
export function knobs(name: string, o: KnobOptions) {
    const rollOn = o.roll ? 1 : 0, blankRoll = () => picture(group(rect(10, 10, { fill: '#00000000', stroke: null })), { width: 200 }), C = o.cols ?? KCOLS, W = o.rows ?? KROWS, tex = (a: Float32Array) => numbers(a, { size: [C, W], channels: 1, smooth: false }), label = o.label ?? ((n: number) => String(n + 1))
    return shader({
        name, samples: o.samples ?? 16, shutter: 1 / 60, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.07, vignette: 0.35, glare: 0.05,
        uniforms: { hum: o.hum ?? 0, rollOn, sun: o.sun ?? [0.93, -0.12, 0.34], sunPower: o.sunPower ?? 5.2, amb: o.amb ?? 0.30, bandIn: o.band ?? [-130, -56] } as never,
        textures: { vol: NOISE, nums: numbersSheet(C, W, label), paper: o.roll ?? blankRoll(), kstate: typeof o.state === 'function' ? (t: number) => tex((o.state as (t: number) => Float32Array)(t)) : tex(o.state) } as never, points: o.points,
        glsl: `${NOISE_GLSL}
        const float R = 115.0, PX = 6.2, PZ = 6.2, OUT = 5.4, H = ${(W * 6.2).toFixed(1)}, HALF = ${(C / 2).toFixed(1)}, COLSF = ${C.toFixed(1)}, ROWSF = ${W.toFixed(1)};
        const bool FLAT = ${!!o.flat};
        const float ROLLW = HALF * PX + 1.0, ROLLH = ROLLW * 0.145, ROLLZ = -ROLLH - 6.0;
        const vec3 SUNC = vec3(1.0, 0.80, 0.56), DAYC = vec3(0.84, 0.95, 1.08), CORAL = vec3(1.0, 0.315, 0.205), IVORY = vec3(0.66, 0.585, 0.44);
        float fineAt(float t, float size) { return 1.0 - smoothstep(size * 0.3, size * 1.3, footprint(t)); }
        float outOf(vec2 id) { return texelFetch(kstate, ivec2(int(id.x), int(id.y)), 0).r; }
        // The place on the jamb: along it, up it, and how far in front of its face.
        vec3 onJamb(vec3 p) { if (FLAT) return vec3(p.x, p.z, -p.y); float rho = length(p.xy); return vec3(atan(p.x, p.y) * R, p.z, R - rho); }
        vec2 cellOf(vec2 q) { return vec2(clamp(floor(q.x / PX) + HALF, 0.0, COLSF - 1.0), clamp(floor(q.y / PZ), 0.0, ROWSF - 1.0)); }
        vec2 mid(vec2 id) { return vec2((id.x - HALF + 0.5) * PX, (id.y + 0.5) * PZ); }
        // A knob: a turned head, a neck, a shank with a collar, and a ring of felt in the jamb. a is the distance from its axis, h from the face, e how far it is out.
        vec2 knob(float a, float h, float e) {
            float k = h - e * OUT;
            float head = length(vec2(max(a - 1.02, 0.0), (k - 3.0) * 1.05)) - 0.86;
            head = smax(head, k - 3.72, 0.16);
            // A groove that the turner cut, and the seat of the ivory.
            head = max(head, -(length(vec2(a - 1.83, k - 2.72)) - 0.07));
            float neck = max(a - mix(0.80, 1.15, smoothstep(1.4, 2.5, k)), abs(k - 1.7) - 1.1);
            float d = smin(head, neck, 0.35);
            float face = length(vec2(a, k + 6.18)) - 10.0; face = max(face, a - 1.36); face = max(face, 3.5 - k);
            vec2 m = vec2(d, 1.0);
            if (face < m.x) m = vec2(face, 2.0);
            float collar = max(a - 0.98 + 0.05 * smoothstep(0.10, 0.0, abs(k + 0.55)), k + 0.30) - 0.04; collar = max(collar, -h - 1.0);
            if (collar < m.x) m = vec2(collar, 3.0);
            float felt = length(max(vec2(abs(a - 1.22) - 0.30, abs(h) - 0.12), 0.0)) - 0.06; if (felt < m.x) m = vec2(felt, 4.0);
            return m;
        }
        vec2 map(vec3 p) {
            vec3 q = onJamb(p);
            // The face, its frame at the bottom and the top, and its two ends.
            float edge = max(abs(q.y - H * 0.5) - H * 0.5 - 1.6, abs(q.x) - HALF * PX - 2.0), d = max(q.z, edge); if (FLAT) d = max(d, -q.z - 4.0);
            vec2 m = vec2(d, 0.0);
            float rail = length(max(vec2(abs(abs(q.y - H * 0.5) - H * 0.5 - 1.5) - 0.6, abs(q.z - 0.2) - 1.0), 0.0)) - 0.35; rail = max(rail, abs(q.x) - HALF * PX - 2.0);
            if (rail < m.x) m = vec2(rail, 5.0);
            if (q.z < 11.0 && q.z > -1.0 && edge < -0.01) {
                vec2 id = cellOf(q.xy), u = q.xy - mid(id); float e = outOf(id);
                if (!FLAT) u.x *= (R - q.z) / R;
                vec2 s = vec2(hash(id + 3.0), hash(id.yx + 8.0)) - 0.5;
                u += s * 0.10 * (q.z * 0.2);
                vec2 k = knob(length(u), q.z, e + (hash(id * 1.7) - 0.5) * 0.03);
                // A neighbor can be nearer than this one.
                float wall = min(PX * 0.5 - abs(u.x), PZ * 0.5 - abs(u.y)) + 1.0;
                if (k.x < m.x) m = k;
                m.x = min(m.x, max(wall, 0.5));
            } else if (q.z >= 11.0) m.x = min(m.x, max(q.z - 10.6, 0.3));
            m.x *= 0.92;
            if (FLAT && rollOn > 0.5) { vec3 c_ = p - vec3(0.0, -9.0, ROLLZ); float pap = sdRoundBox(c_, vec3(ROLLW, 0.2, ROLLH), 0.1); if (pap < m.x) m = vec2(pap, 6.0); float spool = length(vec2(abs(p.x) - ROLLW - 1.6, p.y + 9.0)) - 2.1; spool = max(spool, abs(p.z - ROLLZ) - ROLLH - 1.8); if (spool < m.x) m = vec2(spool, 5.0); }
            return m;
        }
        // The band of sun that comes through the slot.
        float band(vec3 p) { vec3 x = normalize(cross(sun, UP)); float u = dot(p, x); return smoothstep(bandIn.x - 3.0, bandIn.x + 3.0, u) * smoothstep(bandIn.y + 3.0, bandIn.y - 3.0, u); }
        vec3 back(vec3 d, float rough) {
            // What a mirror sees of the hall.
            float az = atan(d.x, d.y), s = 0.012 + rough * 0.5;
            vec3 c = mix(vec3(0.030, 0.032, 0.036), vec3(0.075, 0.08, 0.088), smoothstep(-0.1, 0.7, d.z)) * amb * 3.0;
            c += DAYC * 9.0 * smoothstep(0.028 + s, 0.028 - s, abs(az + 0.16)) * smoothstep(0.0, 0.12, d.z) * min(1.0, 0.028 / s);
            c += amb * vec3(0.42, 0.47, 0.54) * smoothstep(-0.1, -0.9, d.y) * (0.4 + 0.6 * smoothstep(-0.2, 0.6, d.z));
            c += vec3(0.80, 0.93, 1.08) * 3.4 * amb * smoothstep(0.10 + s, 0.10 - s, abs(atan(d.x, -d.y) + 0.65)) * smoothstep(0.0, 0.2, d.z) * smoothstep(0.95, 0.7, d.z);
            return c;
        }
        // The hall behind the jamb: a row of tin, a wall of boarded concrete, and a slot of daylight.
        vec3 hall(vec3 o, vec3 d) {
            vec3 c;
            float tw = (1500.0 - o.y) / max(d.y, 0.05); vec3 q = o + d * tw;
            float board = hash(vec2(floor(q.x / 15.0), floor(q.z / 245.0)));
            vec3 wall = vec3(0.20, 0.21, 0.222) * (0.75 + 0.35 * board) * amb * (1.2 + 1.8 * exp(-abs(q.x - 1750.0) / 220.0)); wall *= 1.0 - 0.4 * exp(-abs(mod(q.z, 245.0)) * 0.3);
            c = wall;
            return c;
        }
        vec3 wood(vec3 q, vec2 along, float f1, float f2, float seed, out float g) {
            vec4 w = V(vec3(q.x * 0.06, q.y * 0.5, q.z * 0.5) + seed), fi = V(vec3(q.x * 0.16, q.y * 3.2, q.z * 3.2) + seed * 3.0), bg = V(q * 0.045 + seed);
            float ring = 0.5 + 0.5 * sin(q.y * 5.0 + w.r * 9.0 + 3.0 * bg.g); g = fi.g;
            vec3 c = mix(vec3(0.40, 0.255, 0.135), vec3(0.74, 0.575, 0.385), clamp(0.5 + 0.55 * (ring - 0.5) * f2 + 0.8 * w.r + 0.55 * fi.r * f1, 0.0, 1.0));
            c *= 1.0 - 0.4 * smoothstep(0.38, 0.6, V(vec3(q.x * 0.5, q.y * 6.0, q.z * 6.0) + seed).a) * f1;
            return c * (0.9 + 0.3 * bg.r);
        }
        vec3 light(Ray ray) {
            vec3 toSun = normalize(sun); { float a = 6.2832 * random(0), r = sqrt(random(1)) * 0.010; vec3 x = normalize(cross(toSun, UP)), y = cross(x, toSun); toSun = normalize(toSun + (x * cos(a) + y * sin(a)) * r); }
            Hit hit = march(ray, FLAT ? 620.0 : 420.0, FLAT ? 340 : 150);
            if (!hit.found) return hall(ray.origin, ray.direction);
            vec3 p = hit.p, v = -ray.direction, n = hit.n, q = onJamb(p); float t = hit.t;
            vec3 er = FLAT ? vec3(0.0, 1.0, 0.0) : vec3(p.xy / length(p.xy), 0.0), ex = vec3(er.y, -er.x, 0.0), eh = -er;
            vec2 id = cellOf(q.xy), u = q.xy - mid(id); float a = length(u), e = outOf(id), k = q.z - e * OUT, seed = hash(id + 0.5);
            float f1 = fineAt(t, 0.03), f2 = fineAt(t, 0.15), g; vec3 c; float rough = 0.5, spec = 1.0;
            vec3 ra = (ex * u.x + UP * u.y) / max(a, 1e-3);
            if (hit.id > 5.5 && hit.id < 6.5) { vec4 fi = V2(p.xz * 0.09, 0.4), fi2 = V2(p.xz * 0.8, 0.9); c = vec3(0.64, 0.57, 0.42) * (0.94 + 0.12 * fi.r + 0.06 * fi2.g); vec4 tx = paper(vec2(p.x, p.z - ROLLZ) * 96.0 / ROLLW); c = mix(c, tx.a > 0.01 ? (tx.r > tx.b * 3.0 + 0.02 ? vec3(0.62, 0.10, 0.05) : vec3(0.030, 0.026, 0.023)) : vec3(0.03), clamp(tx.a * 2.6, 0.0, 1.0)); rough = 0.9; spec = 0.12; n = normalize(n + vec3(fi2.g, 0.0, fi2.a) * 0.05); }
            else if (hit.id < 0.5 || hit.id > 4.5) {
                // The jamb: birch in long sheets, dark around each knob where hands were.
                float sheet = floor(q.y / (PZ * 4.0));
                c = wood(vec3(q.x, q.y, 0.0), vec2(1.0, 0.0), f1, f2, sheet * 0.37 + 0.1, g) * vec3(0.56, 0.49, 0.43);
                n = normalize(n + UP * 0.05 * g * f1);
                float grime = smoothstep(3.0, 1.3, a + 0.5 * V(q * 0.3).r) * step(hit.id, 0.5); c *= 1.0 - 0.45 * grime;
                // Where the collar went in and out, it left its color.
                c *= 1.0 - 0.75 * smoothstep(0.10, 0.0, abs(mod(q.y, PZ * 4.0))) * step(hit.id, 0.5) * step(2.0, q.y) * f2;
                rough = 0.44 - 0.12 * grime; if (hit.id > 4.5) { c *= 0.75; rough = 0.34; }
            } else if (hit.id < 1.5) {
                // A turned head. The grain goes through it, its rim is worn bright, its neck is dark of hands.
                float th = atan(u.y, u.x); c = wood(vec3(k * 1.2, u.x + 0.3 * seed, u.y) + seed * 20.0, vec2(1.0, 0.0), f1, f2, seed * 7.0, g);
                float rim = smoothstep(1.55, 1.85, a) * smoothstep(2.3, 3.2, k), neck = smoothstep(2.4, 1.2, k), grime = V(vec3(u * 0.35, k * 0.3) + seed * 5.0).r;
                c *= mix(vec3(1.0), vec3(0.60, 0.52, 0.45), clamp(neck * 0.85 + 0.45 * smoothstep(0.0, 0.5, grime), 0.0, 1.0)); c = mix(c, vec3(0.76, 0.62, 0.45), 0.45 * rim * smoothstep(0.2, -0.3, grime));
                c *= 1.0 - 0.55 * smoothstep(0.14, 0.02, abs(a - 1.80) + abs(k - 2.72));
                c *= 0.90 + 0.20 * hash(id * 2.3);
                float lines = sin(k * 60.0 + seed * 9.0) * f1; n = normalize(n + eh * lines * 0.03 * smoothstep(0.5, 0.9, dot(n, ra) + 0.4) + (ex * g + UP * V(q * 3.0).g) * 0.035 * f1);
                rough = mix(0.36, 0.24, rim) + 0.12 * grime;
            } else if (hit.id < 2.5) {
                // Ivory with its number, yellow at the edge, with hair cracks.
                vec4 cr = V(vec3(u * 0.45, seed * 4.0)), fi = V(vec3(u.x * 0.8, u.y * 5.0, seed));
                c = IVORY * (0.96 + 0.16 * cr.r + 0.07 * fi.g * f1) * mix(vec3(1.0), vec3(0.88, 0.74, 0.52), smoothstep(0.7, 1.36, a)); c *= 1.0 - 0.5 * smoothstep(0.025, 0.0, cr.b) * step(0.15, cr.g) * f1;
                vec2 tu = turn(u, 0.16 * (seed - 0.5)); tu = clamp(tu, vec2(-1.3), vec2(1.3)); vec4 num = nums(vec2(tu.x / 2.7 + id.x - HALF + 0.5, tu.y / 2.7 + ROWSF * 0.5 - 0.5 - id.y)); float wear = smoothstep(0.5, 0.1, V(vec3(u * 0.8, seed * 9.0)).r);
                float far_ = smoothstep(0.045, 0.14, footprint(t)), worn = smoothstep(0.35, 0.75, V(vec3(id * 0.31, 2.0)).r + far_ * 0.9); c = mix(c, vec3(0.022, 0.019, 0.017), min(num.a * 1.5, 1.0) * (0.82 + 0.18 * wear) * (1.0 - far_) * (1.0 - 0.55 * worn)); c *= 1.0 - 0.30 * smoothstep(0.020, 0.0, abs(V2(u * 0.75 + seed * 3.0, 0.25).b - 0.06)) * f1 * step(0.2, V2(u * 0.9, seed).g); n = normalize(n + (ex * cr.g + UP * cr.a) * 0.02); rough = 0.30 + 0.15 * cr.r; spec = 1.0 - 0.8 * num.a;
                c *= 1.0 - 0.6 * smoothstep(0.06, 0.0, abs(a - 1.34));
            } else if (hit.id < 3.5) {
                // Coral lacquer, rubbed through at its end.
                vec4 w = V(vec3(u * 0.7, k * 0.25) + seed * 3.0); float rub = smoothstep(0.28, 0.5, w.r + 0.3 * smoothstep(-0.4, 0.6, k) + 0.2 * V(vec3(u * 3.0, k * 0.4)).g * f1);
                c = mix(CORAL * (0.94 + 0.2 * w.g), vec3(0.62, 0.45, 0.28), rub * 0.75); c *= 1.0 - 0.35 * smoothstep(0.08, 0.0, abs(k + 0.55)); rough = mix(0.14, 0.5, rub); n = normalize(n + (ex * w.g + eh * w.a) * 0.02);
            } else { vec4 w = V(q * 4.0); c = vec3(0.040, 0.038, 0.037) * (1.0 + 0.8 * w.g); rough = 0.95; n = normalize(n + (ex * w.g + UP * w.a + eh * w.r) * 0.4); spec = 0.2; }
            // Dust lies on what looks up.
            float dusty = smoothstep(0.35, 0.95, n.z) * (0.5 + 0.8 * V(q * 0.9).r); c = mix(c, vec3(0.50, 0.46, 0.40), clamp(dusty * 0.5, 0.0, 0.6)); rough = mix(rough, 0.9, clamp(dusty * 0.7, 0.0, 1.0));
            float open = occlusion(p, hit.n, 4.0), sd = max(dot(n, toSun), 0.0), lit = 0.0;
            if (dot(hit.n, toSun) > -0.05) lit = shadow(p + hit.n * 0.06, toSun, 60.0, 0.018, 40) * band(p);
            vec3 sunL = SUNC * sunPower * lit, e_ = sunL * sd;
            // The sky of the slot, the pale hall, and the birch around that the sun lights.
            vec3 day_ = vec3(0.74, 0.91, 1.12) * amb * (0.95 * max(dot(n, normalize(vec3(-0.45, -0.75, 0.55))), 0.0) + 0.28 * max(n.z, 0.0) + 0.10);
            vec3 bounce = SUNC * sunPower * band(p) * vec3(0.55, 0.42, 0.28) * 0.045 * (0.5 + 0.5 * dot(n, eh)) ;
            c *= e_ + (day_ + bounce) * open * (hit.id > 2.5 && hit.id < 3.5 ? 1.9 : 1.0);
            // The mirror.
            vec3 r = reflect(-v, n); float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0) * (1.0 - rough) * (1.0 - rough);
            c += spec * (back(r, rough * rough) * mix(0.25, 1.0, open) * open * fr + sunL * pow(max(dot(normalize(toSun + v), n), 0.0), mix(400.0, 12.0, sqrt(rough))) * mix(1.6, 0.06, sqrt(rough)) * fresnel(max(dot(normalize(toSun + v), v), 0.0), 0.04) * 4.0 * sd);
            c += vec3(0.10, 0.107, 0.118) * amb * (1.0 - exp(-t * 0.0012));
            ${o.points ? 'Surface s_ = surface(vec3(0.3), 0.8); seen(hit, s_);' : ''}
            return c;
        }`,
    })
}
