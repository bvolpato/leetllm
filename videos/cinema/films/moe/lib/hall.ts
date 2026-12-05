// The hall: raw concrete, a slot of daylight in the back wall, a slot for the sun in the right wall, and the organ on its terraces. Meters, z up.
// Rays meet cylinders, boxes and planes, and no field is marched: so a pipe is round at any size, and tin can show tin.
import { group, numbers, picture, rect, shader, text, type ShaderCamera, type Vec3 } from 'vizmatic/stage'
import { NUMBER } from './type'
import { NOISE, NOISE_GLSL } from './noise'
import { NO_WRECK, WRECK_GLSL, wreckAt } from './wreck'
import { SMALL, tubes, type Layout } from './organ'

type N = number | ((t: number) => number)
const f = (n: number) => n.toFixed(4)
/** The numbers of the plates, 8 in a row. A cell is one unit wide. */
const plateSheet = () => picture(group(rect(1600, 800, { fill: '#00000000', stroke: null }), ...Array.from({ length: 32 }, (_, i) => text(String(i + 1), { size: 108, font: NUMBER, color: '#000000' }).at((i % 8 - 3.5) * 200, (Math.floor(i / 8) - 1.5) * 200))), { width: 8, texels: 1600 })

const traceOf = (L: Layout, S: Layout | null) => `
const int ROWS = ${L.rows}, COLS = ${L.cols};
const bool PLATES = ${L.plates}; const float RINGH = ${L.plates ? '0.10' : '0.26'};
const float PITCH = ${f(L.pitch)}, ROWY = ${f(L.row)}, RISE = ${f(L.rise)}, CHEST = ${f(L.chest)}, CD = 0.25, CW = ${f(L.cols * L.pitch / 2 + 0.22)}, EDGE = 0.55;
const float HX = 12.5, YB = 35.0, YF = -22.0, ZT = 27.0, THICK = 0.8;
// The slots: the middle and the half size, on the wall.
#define COOL cool
#define WARM warm
const float FAR = 1e8;
// What a ray met.
float gT; vec3 gN; int gM; vec3 gQ, gO, gD, gL; vec4 gP, gI, gR;
const int WALL = 1, FLOOR = 2, TIN = 3, FOOT = 4, INNER = 5, BIRCH = 6, SLIDE = 7, SKY = 8, SUN = 9, WOOD = 10, TRACK = 11, EAR = 12, PAPER = 13;
void met(float t, vec3 n, int m) { gT = t; gN = n; gM = m; }
vec3 safe(vec3 d) { return vec3(abs(d.x) < 1e-5 ? 1e-5 : d.x, abs(d.y) < 1e-5 ? 1e-5 : d.y, abs(d.z) < 1e-5 ? 1e-5 : d.z); }
bool box(vec3 o, vec3 inv, vec3 lo, vec3 hi, float far, out float t, out vec3 n) {
    vec3 a = (lo - o) * inv, b = (hi - o) * inv, s = min(a, b), e = max(a, b);
    t = max(s.x, max(s.y, s.z)); float u = min(e.x, min(e.y, e.z));
    if (t > u || t < 1e-4 || t > far) return false;
    n = t == s.x ? vec3(-sign(inv.x), 0.0, 0.0) : t == s.y ? vec3(0.0, -sign(inv.y), 0.0) : vec3(0.0, 0.0, -sign(inv.z));
    return true;
}
// A pipe that stands on the place 0: P is its radius, its foot, its height and the radius of its tip.
bool tube_(vec3 o, vec3 d, float R, float z0, float z1, float far, out float t, out vec3 n) {
    float a = max(dot(d.xy, d.xy), 1e-9), b = dot(o.xy, d.xy), q = b * b - a * (dot(o.xy, o.xy) - R * R); if (q <= 0.0) return false; q = sqrt(q); t = (-b - q) / a; float z = o.z + d.z * t;
    if (t < 1e-4 || t > far || z < z0 || z > z1) return false; n = vec3((o.xy + d.xy * t) / R, 0.0); return true; }
bool pipe(vec3 o, vec3 d, vec4 P, float far, out float t, out vec3 n, out int m) {
    float a = max(dot(d.xy, d.xy), 1e-9), b = dot(o.xy, d.xy), oo = dot(o.xy, o.xy), q = b * b - a * (oo - P.x * P.x);
    if (q <= 0.0) return false;
    q = sqrt(q); t = (-b - q) / a;
    float t1 = (-b + q) / a;
    if (t1 < 1e-4 || t > far) return false;
    float z = o.z + d.z * t;
    if (t > 1e-4 && z > P.y && z < P.z) { n = vec3((o.xy + d.xy * t) / P.x, 0.0); m = TIN; return true; }
    if (P.x > 0.02 && d.z * (P.z - o.z) > 0.0) { float tr = (P.z - o.z) / d.z; vec2 e = o.xy + d.xy * tr; float ee = dot(e, e), in_ = P.x * 0.94; if (tr > 1e-4 && tr < far && ee < P.x * P.x && ee > in_ * in_ && z >= P.z) { t = tr; n = vec3(0.0, 0.0, -sign(d.z)); m = TIN; return true; } }
    float z1 = o.z + d.z * t1;
    if (min(min(z, z1), o.z) < P.y) {
        float k = (P.x - P.w) / P.y, w = P.w + k * o.z, A = a - k * k * d.z * d.z, B = b - k * d.z * w, C = oo - w * w, D = B * B - A * C;
        if (D > 0.0) { D = sqrt(D); float tc = (-B - D) / A, zc = o.z + d.z * tc; if (tc > 1e-4 && tc < far && zc > 0.0 && zc <= P.y) { t = tc; vec2 e = (o.xy + d.xy * tc) / (P.w + k * zc); n = normalize(vec3(e, -k)); m = FOOT; return true; } }
    }
    if (t1 < far && z1 > P.y && z1 < P.z && (z >= P.z || t < 1e-4)) { t = t1; n = -vec3((o.xy + d.xy * t1) / P.x, 0.0); m = INNER; return true; }
    return false;
}
void rows(vec3 o, vec3 d, vec3 inv, bool any) {
    const float RM = 0.27;
    float ye = o.y + d.y * min(gT, 200.0), lo = (min(o.y, ye) - EDGE - 0.05) / ROWY, hi = (max(o.y, ye) + EDGE + 0.02) / ROWY;
    int a = clamp(int(ceil(lo)), 0, ROWS), b = clamp(int(floor(hi)), -1, ROWS - 1);
    bool fwd = d.y >= 0.0;
    for (int j = 0; j < ROWS; j++) {
        int k = fwd ? a + j : b - j;
        if (k < a || k > b) break;
        float fk = float(k), y = fk * ROWY, z0 = fk * RISE;
        // The terrace: its front and its top.
        if (k > 0) { float tr = (y - EDGE - o.y) * inv.y; if (fwd && tr > 1e-4 && tr < gT && abs(o.x + d.x * tr) < CW + 0.6) { float z = o.z + d.z * tr; if (z < z0 && z > z0 - RISE) met(tr, vec3(0.0, -1.0, 0.0), FLOOR); } }
        float tt = (z0 - o.z) * inv.z;
        if (d.z < 0.0 && tt > 1e-4 && tt < gT) { float q = o.y + d.y * tt; if (abs(o.x + d.x * tt) < CW + 0.6 && q > y - EDGE && (q < y - EDGE + ROWY || k == ROWS - 1) && k > 0) met(tt, vec3(0.0, 0.0, 1.0), FLOOR); }
        float t0 = (y - RM - o.y) * inv.y, t1 = (y + RM - o.y) * inv.y;
        if (t0 > t1) { float s = t0; t0 = t1; t1 = s; }
        t0 = max(t0, 0.0); t1 = min(t1, gT);
        if (t0 >= t1) { if (t0 > gT) break; continue; }
        float za = o.z + d.z * t0 - z0, zb = o.z + d.z * t1 - z0;
        if (min(za, zb) > CHEST + high[k] || max(za, zb) < 0.0) continue;
        float t; vec3 n; int m;
        if (min(za, zb) < CHEST && box(o, inv, vec3(-CW, y - CD, z0), vec3(CW, y + CD, z0 + CHEST), gT, t, n)) { met(t, n, BIRCH); gQ = o + d * t - vec3(0.0, y, z0); gI = vec4(0.0, fk, 0.0, 0.0); if (any) return; t1 = min(t1, t); }
        // Only the part of the ray that is over the chest.
        float xa = o.x + d.x * t0, xb = o.x + d.x * t1;
        int i0 = int(floor(xa / PITCH)) + COLS / 2, i1 = int(floor(xb / PITCH)) + COLS / 2, st = d.x >= 0.0 ? 1 : -1;
        i0 = clamp(i0, 0, COLS - 1); i1 = clamp(i1, 0, COLS - 1);
        if ((xa < -CW && xb < -CW) || (xa > CW && xb > CW)) continue;
        bool low = min(za, zb) < CHEST + 0.40;
        for (int i = i0; ; i += st) {
            vec4 p = texelFetch(pipes, ivec2(i, k), 0);
            float r = abs(p.y);
            vec3 ol = o - vec3(p.x, y, z0 + CHEST);
            vec4 s = vec4(-1.0);
            // Does the ray come near the pipe at all?
            float ad = dot(d.xy, d.xy), cr = ol.x * d.y - ol.y * d.x;
            if (cr * cr < ad * r * r * 2.5) {
                s = texelFetch(state, ivec2(i, k), 0);
                if (s.x < 0.5) {
                    if (p.y > 0.0) {
                        vec4 P = vec4(r, p.z, p.w, r * 0.28 + 0.004);
                        // The ears: two thin plates that stand at the sides of the mouth.
                        if (p.w > 1.2 && r > 0.03) { float ez = p.z + 0.12 * r; for (int q = -1; q <= 1; q += 2) { float fx = float(q) * 0.78 * r; if (box(ol, inv, vec3(fx - 0.006, -1.02 * r, ez - 0.42 * r), vec3(fx + 0.006, -0.60 * r, ez + 0.95 * r), gT, t, n)) { met(t, n, EAR); gL = n; gQ = ol + d * t; gP = vec4(r, p.z, p.w, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; } } }
                        // A ring of coral felt under the mouth of a pipe that speaks.
                        if (s.y > 0.5 && p.z + 3.55 * r + RINGH < p.w) { float rr = r * 1.03 + 0.006, z0_ = p.z + 3.55 * r; if (tube_(ol, d, rr, z0_, z0_ + RINGH, gT, t, n)) { met(t, n, SLIDE); gQ = ol + d * t - vec3(0.0, 0.0, z0_); gP = vec4(rr, 0.0, RINGH, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; } }
                        if (pipe(ol, d, P, gT, t, n, m)) { met(t, n, m); gL = n; gR = vec4(0.0, 0.0, 0.0, 1.0); gO = ol; gD = d; gQ = ol + d * t; gP = vec4(P.xyz, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; }
                    } else if (s.y > 0.5 && box(ol, inv, vec3(-r * 1.06, -r * 1.26, p.z * 0.6 + 3.6 * r), vec3(r * 1.06, r * 1.26, p.z * 0.6 + 3.6 * r + RINGH), gT, t, n)) { met(t, n, SLIDE); gQ = ol + d * t - vec3(0.0, 0.0, p.z * 0.6 + 3.6 * r); gP = vec4(r, 0.0, RINGH, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; }
                    else if (box(ol, inv, vec3(-r, -r * 1.2, p.z * 0.6), vec3(r, r * 1.2, p.w), gT, t, n)) { met(t, n, WOOD); gL = n; gR = vec4(0.0, 0.0, 0.0, 1.0); gQ = ol + d * t; gP = vec4(r, p.z * 0.6, p.w, 0.0); gI = vec4(float(i), fk, s.y, s.z); gO = ol; gD = d; if (any) return; }
                    else if (pipe(ol, d, vec4(0.028, 0.001, p.z * 0.6, 0.02), gT, t, n, m)) { met(t, n, WOOD); gL = n; gR = vec4(0.0, 0.0, 0.0, 1.0); gQ = ol + d * t; gP = vec4(0.028, 0.0, p.z * 0.6, 1.0); gI = vec4(float(i), fk, 0.0, 0.0); if (any) return; }
                }
            }
            if (low && PLATES) {
                // The tracker of a voice goes down the front of the chest. It pulls when the voice is drawn.
                vec2 oc = ol.xy + vec2(0.115, CD + 0.016); float qb = dot(oc, d.xy), qq = qb * qb - ad * (dot(oc, oc) - 0.0042 * 0.0042);
                if (qq > 0.0) { float tq = (-qb - sqrt(qq)) / ad, zq = o.z + d.z * tq - z0; if (tq > 1e-4 && tq < gT && zq > 0.03 && zq < CHEST - 0.12) { s = texelFetch(state, ivec2(i, k), 0); met(tq, normalize(vec3(oc + d.xy * tq, 0.0)), TRACK); gQ = vec3(oc + d.xy * tq, zq); gI = vec4(float(i), fk, s.y, s.z); if (any) return; } }
                // The sleeve of a voice that was drawn stands up around its foot: it opens the wind.
                float R = (0.046 + 0.36 * r) * cup; if (cr * cr < ad * R * R) { if (s.x < 0.0) s = texelFetch(state, ivec2(i, k), 0); if (s.z > 0.004 && s.x < 1.5) { if (pipe(ol, d, vec4(R, 0.0005, s.z, R), gT, t, n, m)) { met(t, n, SLIDE); gQ = ol + d * t; gI = vec4(float(i), fk, s.y, s.z); gP = vec4(R, 0.0, s.z, m == INNER ? 1.0 : 0.0); if (any) return; } } }
            }
            if (i == i1) break;
        }
    }
}
${S ? ROWSB_(S) : ''}void shell(vec3 o, vec3 d, vec3 inv) {
    float t = -o.z * inv.z;
    if (d.z < 0.0 && t < gT) { float y = o.y + d.y * t; if (y < ROWY - EDGE) met(t, vec3(0.0, 0.0, 1.0), FLOOR); }
    t = (ZT - o.z) * inv.z; if (d.z > 0.0 && t < gT) met(t, vec3(0.0, 0.0, -1.0), WALL);
    t = (-HX - o.x) * inv.x; if (d.x < 0.0 && t < gT) met(t, vec3(1.0, 0.0, 0.0), WALL);
    t = (YF - o.y) * inv.y; if (d.y < 0.0 && t < gT) met(t, vec3(0.0, 1.0, 0.0), WALL);
    if (rollOn > 0.5) { vec3 pn; float pt; if (box(o, inv, vec3(-ROLLHW, rollY, ROLLZ - ROLLHH), vec3(ROLLHW, rollY + 0.015, ROLLZ + ROLLHH), gT, pt, pn)) { met(pt, pn, PAPER); gQ = o + d * pt; } }
    t = (HX - o.x) * inv.x;
    if (d.x > 0.0 && t < gT) {
        vec2 q = (o + d * t).yz - WARM.xy, h = WARM.zw;
        if (abs(q.x) > h.x || abs(q.y) > h.y) met(t, vec3(-1.0, 0.0, 0.0), WALL);
        else { float tb = (HX + THICK - o.x) * inv.x; vec2 e = (o + d * tb).yz - WARM.xy; if (abs(e.x) < h.x && abs(e.y) < h.y) met(tb, vec3(-1.0, 0.0, 0.0), SUN); else { vec2 u = (sign(d.yz) * h - q) / d.yz; float s = min(u.x, u.y); met(t + s, u.x < u.y ? vec3(0.0, -sign(d.y), 0.0) : vec3(0.0, 0.0, -sign(d.z)), WALL); } }
    }
    t = (YB - o.y) * inv.y;
    if (d.y > 0.0 && t < gT) {
        vec2 q = (o + d * t).xz - COOL.xy, h = COOL.zw;
        if (abs(q.x) > h.x || abs(q.y) > h.y) met(t, vec3(0.0, -1.0, 0.0), WALL);
        else { float tb = (YB + THICK - o.y) * inv.y; vec2 e = (o + d * tb).xz - COOL.xy; if (abs(e.x) < h.x && abs(e.y) < h.y) met(tb, vec3(0.0, -1.0, 0.0), SKY); else { vec2 u = (sign(d.xz) * h - q) / d.xz; float s = min(u.x, u.y); met(t + s, u.x < u.y ? vec3(-sign(d.x), 0.0, 0.0) : vec3(0.0, 0.0, -sign(d.z)), WALL); } }
    }
}
${WRECK_GLSL}
void trace(vec3 o, vec3 d, float far) { gT = far; gM = 0; gR = vec4(0.0, 0.0, 0.0, 1.0); d = safe(d); vec3 inv = 1.0 / d; shell(o, d, inv); rows(o, d, inv, false); ${S ? 'rowsSecond(o, d, inv, false);' : ''} wreck(o, d, inv, false); }
bool hidden(vec3 o, vec3 d, float far) { gT = far; gM = 0; d = safe(d); vec3 inv = 1.0 / d; rows(o, d, inv, true); if (gM != 0) return true; ${S ? 'rowsSecond(o, d, inv, true); if (gM != 0) return true;' : ''} wreck(o, d, inv, true); return gM != 0; }
// Is a place in the beam of the sun? How far it is from the edge of the beam, in meters.
float beam(vec3 p, vec3 s) { vec2 q = (p + s * ((HX + THICK - p.x) / s.x)).yz - WARM.xy, e = WARM.zw - abs(q), q2 = (p + s * ((HX - p.x) / s.x)).yz - WARM.xy; vec2 e2 = WARM.zw - abs(q2); return min(min(e.x, e.y), min(e2.x, e2.y)); }
`

export const MATTER = `
const vec3 SUNC = vec3(1.0, 0.82, 0.60), DAYC = vec3(0.84, 0.95, 1.08), CORAL = vec3(1.0, 0.34, 0.235), IVORY = vec3(0.80, 0.74, 0.60);
float fineAt(float t, float size) { return 1.0 - smoothstep(size * 0.3, size * 1.3, footprint(t)); }
struct Stuff { vec3 color; float rough; float metal; vec3 n; };
// Concrete that was cast between boards: each board has its tone and its grain, each lift its line, and water went down it.
Stuff boarded(vec3 p, vec3 n, float t) {
    vec2 u = abs(n.x) > 0.5 ? vec2(p.y, p.z) : abs(n.y) > 0.5 ? vec2(p.x + 40.0, p.z) : p.xy;
    vec3 X = abs(n.x) > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), Y = abs(n.z) > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
    const float B = 0.14, LIFT = 2.45;
    float lift = floor(u.y / LIFT), ly = u.y - lift * LIFT, id = floor(u.x / B + 0.37 * lift), lx = fract(u.x / B + 0.37 * lift) - 0.5, seed = hash(vec2(id, lift));
    float f1 = fineAt(t, 0.012), f2 = fineAt(t, 0.05), f3 = fineAt(t, 0.3);
    vec4 big = V2(u * 0.06, 0.31), mid = V2(u * vec2(0.9, 0.35), 0.1 + seed), gr = V2(vec2(u.x * 2.6 + seed * 3.0, u.y * 0.11), seed), fine = V2(u * 3.1, 0.7), rain = V2(vec2(u.x * 0.35, u.y * 0.012), 0.55);
    float tone = 0.40 + 0.07 * (hash(vec2(lift, floor(u.x / 5.6))) - 0.5) + 0.11 * (seed - 0.5) * f3 + 0.16 * big.r + 0.07 * mid.r + 0.05 * gr.a * f2 + 0.035 * fine.r * f1;
    // Streaks of lime and of dirt.
    tone *= 1.0 - 0.17 * smoothstep(0.05, 0.6, rain.r + 0.35 * big.g) ; tone += 0.07 * smoothstep(0.2, 0.6, V2(vec2(u.x * 0.8, u.y * 0.02), 0.2).r);
    float joint = smoothstep(0.5 - 0.06, 0.5, abs(lx)), seam = exp(-abs(ly) * 55.0) + exp(-abs(ly - LIFT) * 55.0);
    float ux = abs(fract(u.x / 5.6) - 0.5) * 5.6; seam += exp(-abs(ux - 2.8) * 70.0);
    tone *= (1.0 - 0.20 * joint * f2) * (1.0 - 0.35 * seam * f2) * (1.0 - 0.10 * exp(-ly * 3.0));
    // The holes of the ties.
    vec2 h = vec2(mod(u.x + 0.35, 1.26) - 0.63, mod(ly, 1.225) - 0.6); float hr = length(h), hole = smoothstep(0.024, 0.018, hr), tail = smoothstep(0.02, 0.0, abs(h.x)) * smoothstep(0.0, -0.06, h.y) * exp(h.y * 2.2) * 0.35;
    tone *= (1.0 - 0.75 * hole * f2) * (1.0 - tail * f2);
    float pits = smoothstep(0.62, 0.72, V2(u * 1.7, 0.9).g) * f1; tone *= 1.0 - 0.4 * pits;
    Stuff s; s.color = vec3(tone) * mix(vec3(1.0, 0.985, 0.95), vec3(0.96, 0.99, 1.01), 0.5 + 0.5 * big.g); s.metal = 0.0; s.rough = 0.86;
    vec2 e = vec2(0.10 * gr.a + 0.07 * gr.g, 0.02 * gr.r) * f2 + vec2(fine.g, fine.a) * 0.07 * f1 + vec2(sign(lx) * joint * 0.30, 0.0) * f2 + vec2((seed - 0.5) * 0.05, 0.0) * f3 + (h / max(hr, 1e-3)) * 0.8 * smoothstep(0.008, 0.0, abs(hr - 0.020)) * f2 + vec2(0.0, (exp(-abs(ly) * 60.0) - exp(-abs(ly - LIFT) * 60.0)) * 0.4) * f2;
    s.n = normalize(n + X * e.x + Y * e.y);
    return s;
}
// The floor: the sweeps of a trowel, hair cracks, dust, and where feet went it shines.
Stuff troweled(vec3 p, vec3 n, float t) {
    if (abs(n.z) < 0.5) { Stuff s = boarded(p + vec3(0.0, 0.0, 0.7), n, t); s.color *= 0.95; return s; }
    vec2 u = p.xy; float f1 = fineAt(t, 0.02), f2 = fineAt(t, 0.12);
    vec4 big = V2(u * 0.045, 0.2), mid = V2(u * 0.31, 0.6), fine = V2(u * 2.3, 0.4), arc = V2(vec2(length(u - vec2(1.5, -4.0) - 3.0 * floor(u / 3.0)) * 0.9, 0.1), 0.3);
    float tone = 0.30 + 0.14 * big.r + 0.09 * mid.r + 0.04 * fine.r * f1 + 0.03 * arc.r * f2;
    float crack = V2(u * 0.12 + 0.02 * mid.ga, 0.45).b; tone *= 1.0 - 0.5 * smoothstep(0.035, 0.0, crack) * step(0.1, big.g) * f2;
    float speck = smoothstep(0.55, 0.75, V2(u * 5.0, 0.8).g) * f1; tone += 0.10 * speck;
    Stuff s; s.color = vec3(tone) * vec3(1.0, 0.985, 0.96); s.metal = 0.0; s.rough = clamp(0.46 + 0.30 * mid.r + 0.25 * big.g, 0.22, 0.9);
    s.n = normalize(n + vec3(fine.g, fine.a, 0.0) * 0.06 * f1 + vec3(mid.g, mid.a, 0.0) * 0.018);
    return s;
}
// Birch: pale, with long fibers, small dark dashes, and hands.
Stuff birch(vec2 q, vec3 n, vec3 along, vec3 across, float t, float seed) {
    float f1 = fineAt(t, 0.006), f2 = fineAt(t, 0.03);
    vec4 w = V2(vec2(q.x * 0.22, q.y * 1.5) + seed, 0.3 + seed), fi = V2(vec2(q.x * 0.5, q.y * 9.0) + seed, 0.6), big = V2(q * 0.35 + seed, 0.8), dash = V2(vec2(q.x * 2.2, q.y * 22.0), 0.1 + seed);
    float ring = 0.5 + 0.5 * sin((q.y * 34.0 + 6.0 * w.r + 2.5 * w.g) * 2.0);
    vec3 c = mix(vec3(0.47, 0.365, 0.255), vec3(0.70, 0.60, 0.465), clamp(0.5 + 0.35 * (ring - 0.5) * f2 + 0.45 * w.r + 0.28 * fi.r * f2, 0.0, 1.0));
    c *= 1.0 - 0.35 * smoothstep(0.42, 0.62, dash.g) * f1; c *= 0.92 + 0.28 * big.r;
    Stuff s; s.color = c; s.metal = 0.0; s.rough = 0.52 + 0.1 * fi.r; s.n = normalize(n + across * (0.05 * fi.g * f2 + 0.03 * dash.a * f1) + along * 0.012 * w.g);
    return s;
}
`

/** Soft balls of dust: a place and a radius, how thick, how far it rose, the size of its noise and a seed. */
export type Puff = readonly [x: number, y: number, z: number, radius: number, thick: number, rise: number, size: number, seed: number]
const puffTexture = (puffs?: (t: number) => readonly Puff[]) => { const make = (list: readonly Puff[]) => numbers(Float32Array.from([list.length, 0, 0, 0, 0, 0, 0, 0, ...list.flat()]), { size: [2, list.length + 1], channels: 4, smooth: false }); return puffs ? (t: number) => make(puffs(t)) : make([]) }
export interface HallOptions {
    /** Which organ: the small one (768 pipes) or the great one (1,000). */
    layout?: Layout
    puffs?: (t: number) => readonly Puff[]
    /** A roll of paper on the front of the lowest chest: a drawing 5.2 wide and 0.32 high (dark type), at a time. */
    roll?: (t: number) => ReturnType<typeof picture>
    /** Half the width, the height of the middle, half the height and the place in front of the roll. */
    rollHalf?: number; rollZ?: number; rollHigh?: number; rollY?: number
    /** A second organ in the same hall, smaller: its place, its scale, its layout and its state. */
    second?: { layout: Layout; at: Vec3; scale: number; state: Float32Array }
    /** The window in the back wall: middle x, middle z, half width, half height. */
    cool?: readonly [number, number, number, number] | ((t: number) => readonly [number, number, number, number])
    /** How wide the sleeves (cups) are. */
    cup?: N
    camera: ShaderCamera | ((t: number) => ShaderCamera)
    /** For each pipe, in rows of 32: 1 when it is gone, how much it speaks, how far its slide stands up, and one number more. */
    state: Float32Array | ((t: number) => Float32Array)
    /** The time of the fall at a time of the film: less than 0 is before it. */
    fall?: (t: number) => number
    sun?: Vec3 | ((t: number) => Vec3); sunPower?: N; day?: N; amb?: N; front?: N; settle?: N; warm?: readonly [number, number, number, number] | ((t: number) => readonly [number, number, number, number]); exposure?: N; samples?: number; haze?: N
    glsl?: string; uniforms?: Record<string, unknown>; textures?: Record<string, unknown>; points?: Parameters<typeof shader>[0]['points']
}
export function hall(name: string, o: HallOptions) {
    const L = o.layout ?? SMALL, size = [L.cols, L.rows] as [number, number], tube = tubes(L)
    const state = typeof o.state === 'function' ? (t: number) => numbers((o.state as (t: number) => Float32Array)(t), { size, channels: 4, smooth: false }) : numbers(o.state, { size, channels: 4, smooth: false })
    let last: { t: number; w: ReturnType<typeof wreckAt> } | null = null
    const at = (t: number) => (last && last.t === t ? last.w : (last = { t, w: wreckAt(o.fall!(t), t) }).w), wreck = (pick: (w: ReturnType<typeof wreckAt>) => ReturnType<typeof wreckAt>['list']) => (o.fall === undefined ? pick(NO_WRECK) : (t: number) => pick(o.fall!(t) < 0 ? NO_WRECK : at(t)))
    return shader({
        name, samples: o.samples ?? 16, shutter: 1 / 60, camera: o.camera, exposure: o.exposure ?? 1, grain: 0.06, vignette: 0.3, glare: 0.06,
        uniforms: { sun: o.sun ?? [0.83, -0.22, 0.50], sunPower: o.sunPower ?? 2.6, day: o.day ?? 9, warm: o.warm ?? [-2.6, 10.5, 1.1, 9.5], amb: o.amb ?? 0.4, front: o.front ?? 0.55, cool: o.cool ?? [-2.4, 16, 0.9, 9.6], cup: o.cup ?? 1, ROLLHW: o.rollHalf ?? 2.6, ROLLZ: o.rollZ ?? 0.46, ROLLHH: o.rollHigh ?? 0.16, rollY: o.rollY ?? -0.300, secondOn: o.second ? 1 : 0, secondAt: o.second?.at ?? [0, 0, 0], secondS: o.second?.scale ?? 1, haze: o.haze ?? 0.03, rollOn: o.roll ? 1 : 0, settle: o.settle ?? 0, high: tube.high, ...(o.second ? { highB: tubes(o.second.layout).high } : {}), ...o.uniforms } as never,
        textures: { vol: NOISE, puffs: puffTexture(o.puffs), pipes: tube.data, state, plates: plateSheet(), ...(o.second ? { pipesB: tubes(o.second.layout).data, stateB: numbers(o.second.state, { size: [o.second.layout.cols, o.second.layout.rows], channels: 4, smooth: false }) } : {}), paper: o.roll ?? picture(group(rect(10, 10, { fill: '#00000000', stroke: null })), { width: 5.2 }), wreckList: wreck((w) => w.list), wreckBox: wreck((w) => w.boxes), ...o.textures } as never, points: o.points,
        glsl: `${NOISE_GLSL}${traceOf(L, o.second?.layout ?? null)}${MATTER}
        vec3 SUNDIR;
        vec3 ambient(vec3 p, vec3 n) { float back = smoothstep(28.0, -10.0, p.y); return amb * (vec3(0.30, 0.315, 0.335) * (0.7 + 0.3 * n.z) + vec3(0.22, 0.24, 0.265) * max(-n.y, 0.0) + vec3(0.16, 0.12, 0.08) * max(-n.x, 0.0)) * (0.45 + 0.55 * back); }
        // A slot, as a surface of some roughness sees it in its mirror.
        float softbox(vec2 u, vec2 h, vec2 s) { vec2 c = clamp(0.5 - (abs(u) - h) / (2.0 * s), 0.0, 1.0); c = c * c * (3.0 - 2.0 * c); return c.x * c.y * min(1.0, h.x / s.x) * min(1.0, h.y / s.y); }
        vec3 slotsSeen(vec3 p, vec3 r, float rough, vec3 ng, vec2 wide) {
            vec3 c = vec3(0.0); vec2 k = (0.03 + rough * rough * 1.5) * wide;
            if (r.y > 0.03) { float t = (YB - p.y) / r.y; vec3 q = p + r * t; float w = softbox(q.xz - COOL.xy, COOL.zw, k * t); if (w > 0.002) { vec3 a = vec3(COOL.x + clamp(q.x - COOL.x, -COOL.z, COOL.z), YB, clamp(q.z, 7.0, 25.0)) - p; a = normalize(a); if (dot(a, ng) > 0.0 && !hidden(p, a, 60.0)) c += DAYC * day * w; } }
            if (r.x > 0.03) { float t = (HX - p.x) / r.x; vec3 q = p + r * t; float w = softbox(q.yz - WARM.xy, WARM.zw, k * t); if (w > 0.002) { vec3 a = vec3(HX, WARM.x + clamp(q.y - WARM.x, -WARM.z, WARM.z), clamp(q.z, 1.0, 17.0)) - p; a = normalize(a); if (dot(a, ng) > 0.0 && !hidden(p, a, 60.0)) c += SUNC * sunPower * 0.9 * w; } }
            return c;
        }
        // The slot of daylight, with one shadow for each sample.
        vec3 fromSlot(vec3 p, vec3 n, float u, float v) {
            vec3 q = vec3(COOL.x + (u * 2.0 - 1.0) * COOL.z, YB, COOL.y + (v * 2.0 - 1.0) * COOL.w), l = q - p; float r2 = dot(l, l); l /= sqrt(r2);
            float c = dot(n, l) * l.y; if (c <= 0.0) return vec3(0.0);
            if (hidden(p + n * 0.004, l, 60.0)) return vec3(0.0);
            return DAYC * day * c * COOL.z * COOL.w * 4.0 / (3.1416 * r2);
        }
        vec3 slotSoft(vec3 p, vec3 n) { vec3 q = vec3(COOL.x, YB, clamp(p.z + 4.0, 8.0, 24.0)), l = q - p; float r2 = dot(l, l) + 8.0; l /= sqrt(r2); return DAYC * day * max(dot(n, l), 0.0) * max(l.y, 0.0) * COOL.z * COOL.w * 4.0 / (3.1416 * r2); }
        float sunAt(vec3 p, vec3 n) { float c = dot(n, SUNDIR); if (c <= 0.0 || beam(p, SUNDIR) < 0.0) return 0.0; return hidden(p + n * 0.003, SUNDIR, 60.0) ? 0.0 : c; }
        vec3 skyOf(int m, vec3 p) { if (m == SKY) { float mull = cool.z > 2.0 ? max(smoothstep(0.10, 0.05, abs(mod(p.x - cool.x + 0.0, 2.6) - 1.3)), smoothstep(0.07, 0.03, abs(mod(p.z - cool.y, 3.0) - 1.5))) : 0.0; return DAYC * day * mix(0.8, 1.1, p.z / 26.0) * (1.0 - 0.75 * mull); } float bar = smoothstep(0.055, 0.035, abs(mod(p.z - 0.55, 2.0) - 1.0)) + smoothstep(0.05, 0.03, abs(p.y - WARM.x + 0.24 + 0.012 * p.z)); return mix(vec3(1.0, 0.74, 0.46), vec3(1.0, 0.90, 0.76), smoothstep(0.0, 9.0, p.z)) * sunPower * 1.1 * (1.0 - 0.93 * min(bar, 1.0)); }
        // What a place gives back that is seen in tin, or that lights another place.
        float SUNK = 1.0;
        vec3 bounce(vec3 p, vec3 n) { return SUNC * sunPower * 0.030 * exp(-max(-beam(p, SUNDIR), 0.0) / 1.1) * (0.6 + 0.4 * dot(n, normalize(vec3(0.3, -0.5, 0.2)))); }
        vec3 plainly(vec3 p, vec3 d, bool mirror) {
            if (gM == SKY || gM == SUN) return mirror ? skyOf(gM, p) : vec3(0.0);
            vec3 n = gN, al = gM == WALL ? vec3(0.38) : gM == FLOOR ? vec3(0.30) : gM == BIRCH || gM == WOOD ? vec3(0.55, 0.42, 0.28) : gM == SLIDE ? CORAL : gM == TRACK ? vec3(0.5, 0.4, 0.28) : vec3(0.42, 0.42, 0.43);
            int m = gM; vec3 e = ambient(p, n) * 0.8 + slotSoft(p, n) * 0.45; if (m == WALL && n.x > 0.5) e += front * vec3(0.80, 0.86, 0.95) * (0.10 + 0.9 * smoothstep(0.35, 0.65, V2(vec2(p.y * 0.035 + 0.2, 0.3), 0.4).r + 0.5)) * 0.5;
            if (m == WALL && n.y > 0.5) e += front * vec3(0.92, 0.97, 1.03) * (0.25 + 1.2 * smoothstep(9.0, 1.0, abs(p.x + 4.0))) * (0.3 + 0.7 * smoothstep(0.0, 9.0, p.z));
            if (m == TIN || m == FOOT) { vec3 r = reflect(d, n); float k = smoothstep(0.75, 0.99, dot(r, normalize(vec3(COOL.x, YB, clamp(p.z, 8.0, 24.0)) - p))); e += DAYC * day * 0.03 * k + ambient(p, r); }
            float sc = dot(n, SUNDIR); if (sc > 0.0) { float bm = beam(p, SUNDIR); if (bm > 0.0) e += SUNC * sunPower * sc * SUNK * (m == TIN || m == FOOT ? 0.35 : m == WALL ? 0.8 : 0.5) * smoothstep(0.0, 0.3, bm); }
            return al * e;
        }
        vec3 cosine(vec3 n, float u, float v) { float a = 6.2832 * u, r = sqrt(v); vec3 t = normalize(abs(n.z) < 0.9 ? cross(n, vec3(0.0, 0.0, 1.0)) : cross(n, vec3(1.0, 0.0, 0.0))), b = cross(n, t); return normalize(t * r * cos(a) + b * r * sin(a) + n * sqrt(max(1.0 - v, 0.0))); }
        // Tin: spots of the cast, long waves of the hammer, the breath of years, a seam, and lips that were pressed in.
        float inner_ = 0.0;
        Stuff tin(inout vec3 p, vec3 n, float t, out float mouth) {
            float r = gP.x, seed = hash(gI.xy + 3.0); vec3 q = gQ; mouth = 0.0;
            float f1 = fineAt(t, 0.006), f2 = fineAt(t, 0.03), half_ = 0.66 * r, cut = 0.36 * r, flatY = -0.75 * r;
            float lipTop = cut + 3.1 * r, z = q.z - gP.y;
            vec3 m = gL;
            bool lip = false;
            if (gM != INNER && gP.w <= 0.0 && q.y < 0.0 && abs(q.x) < r * 0.75 && z < lipTop && z > -2.4 * r && gD.y > 0.0) {
                float tp = (flatY - gO.y) / gD.y; vec3 qp = gO + gD * tp; float zp = qp.z - gP.y, ax = abs(qp.x);
                float up = half_ * sqrt(clamp(1.0 - pow(max(zp - cut, 0.0) / (3.1 * r), 2.0), 0.0, 1.0)), dn = half_ * sqrt(clamp(1.0 - pow(max(-zp, 0.0) / (2.4 * r), 2.0), 0.0, 1.0));
                if (zp > 0.0 && zp < cut && ax < half_) { mouth = 1.0; m = normalize(vec3(0.0, -1.0, 0.9)); q = qp; }
                else if (zp >= cut && ax < up) { lip = true; m = normalize(vec3(0.0, -1.0, -0.10)); q = qp; m = normalize(m + vec3(sign(qp.x) * smoothstep(0.14 * r, 0.0, up - ax) * -0.8, 0.0, 0.0)); }
                else if (zp <= 0.0 && ax < dn) { lip = true; m = normalize(vec3(0.0, -1.0, 0.12)); q = qp; m = normalize(m + vec3(sign(qp.x) * smoothstep(0.14 * r, 0.0, dn - ax) * -0.8, 0.0, 0.0)); }
            }
            float th = atan(q.x, -q.y); vec2 u = vec2(th * r, q.z) ;
            vec4 big = V(q * vec3(0.5, 0.5, 0.28) + seed * 7.0), mid = V(q * vec3(2.2, 2.2, 1.1) + seed * 3.0), sp = V2(u * 5.5 + seed, seed), dust = V(q * 9.0);
            // The spots of the cast.
            float spot = smoothstep(-0.30, 0.35, sp.r + 0.35 * V2(u * 2.1 + seed, seed + 0.4).r), tint = 0.5 + 0.5 * big.r;
            vec3 c = mix(vec3(0.40, 0.405, 0.415), vec3(0.67, 0.665, 0.65), mix(0.45, spot, 0.80 * f2));
            c *= 0.93 + 0.13 * hash(gI.yx + 9.0); c *= 0.84 + 0.28 * smoothstep(-0.35, 0.45, V(q * vec3(1.5, 1.5, 0.6) + seed * 5.0).r); c = mix(c, c * vec3(0.86, 0.845, 0.83), smoothstep(-0.1, 0.5, big.g));
            float old = smoothstep(0.0, 0.55, mid.r + 0.25 * big.g - 0.10 + 0.30 * exp(-q.z * 3.0));
            Stuff s; s.metal = 1.0; s.rough = clamp(0.36 + 0.16 * old + 0.035 * (1.0 - spot) * f2 + 0.05 * sp.g * f1, 0.10, 0.7); c *= 1.0 - 0.24 * old;
            float joint = smoothstep(0.006, 0.002, abs(z)) * (1.0 - float(lip)), seam = smoothstep(0.004, 0.001, abs(abs(th) - 2.6) * r);
            s.rough += 0.2 * max(joint, seam); c *= 1.0 - 0.25 * max(joint, seam) * f2;
            // A rim that was rolled at the top, and the waves that a hand can feel.
            float fell = gI.z < -0.5 ? 1.0 : 0.0; vec4 dent = V(q * vec3(1.6, 1.6, 0.7) + seed * 11.0);
            m = normalize(m + vec3(big.g, big.a, 0.45 * big.r) * (0.030 + 0.05 * fell) + vec3(mid.g, mid.a, 0.6 * mid.r) * 0.020 * f2 + vec3(sp.g, sp.a, sp.r) * 0.012 * f1 + (1.0 - fell) * smoothstep(0.34, 0.52, dent.r) * vec3(dent.g, dent.a, dent.b) * 0.11 + fell * (vec3(dent.g, dent.a, dent.r) * 0.05 * smoothstep(-0.1, 0.5, dent.r) + (smoothstep(0.05, 0.0, abs(dent.g - 0.25)) * 0.16) * vec3(dent.a, dent.g, dent.a)));
            if (gM == INNER) { float deep = (gP.z - gQ.z) / r; c = vec3(0.46, 0.46, 0.47) * (0.85 + 0.2 * mid.r); s.metal = 0.0; s.rough = 0.8; c *= 1.0; inner_ = exp(-deep * 0.35); }
            if (mouth > 0.5) { c = vec3(0.02); s.metal = 0.0; s.rough = 0.9; }
            if (fell > 0.5 && (gP.w > 0.0 || gI.w > 0.5)) { float away = abs(q.z - (gP.w > 0.0 ? gP.w : gP.z)) / r, fold = exp(-away * 1.1); vec4 cr = V(vec3(q.xy * 1.3 / r * 0.12, q.z / r * 0.22) + seed * 5.0); m = normalize(m + fold * (vec3(cr.g, cr.a, cr.r * 2.2) * 1.1 + vec3(0.0, 0.0, sin(away * 5.0 + 4.0 * cr.g) * 0.35))); c *= 1.0 - 0.45 * exp(-away * 7.0); s.rough += 0.12 * fold; }
            if (lip) { s.rough = 0.65; s.metal = 0.45; c *= 0.55; }
            s.color = c; s.n = qr(gR, m); return s;
        }
        Stuff stuffOf(inout vec3 p, vec3 d, float t, out float mouth) {
            mouth = 0.0;
            if (gM == WALL) return boarded(p, gN, t);
            if (gM == FLOOR) return troweled(p, gN, t);
            if (gM == BIRCH) {
                vec3 q = gQ; float f2 = fineAt(t, 0.03);
                if (gN.y < -0.5) {
                    // Boards of the front, the plates, and the rail that they hang on.
                    float bz = floor(q.z / 0.2), ez = abs(fract(q.z / 0.2) - 0.5);
                    Stuff s = birch(vec2(q.x, q.z), gN, vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), t, hash(vec2(bz, gI.y)) * 5.0 + floor(q.x / 2.1) * 0.37);
                    float gap = smoothstep(0.485, 0.497, ez);
                    // A frame with panels that lie back in it, a plinth, screws, and what brooms and shoes left.
                    float bay = PITCH * 4.0, bx = abs(fract(q.x / bay) - 0.5) * bay, stile = bay * 0.5 - bx - 0.055, railz = min(q.z - 0.16, 0.60 - q.z), in_ = min(stile, railz), panel = smoothstep(0.0, 0.004, in_), bev = smoothstep(0.026, 0.0, abs(in_ - 0.013)) * step(0.0, in_);
                    s.color *= 1.0 - 0.8 * gap * f2 * panel; s.color = mix(s.color, s.color * vec3(0.90, 0.86, 0.80), panel);
                    s.color *= 1.0 - 0.75 * smoothstep(0.005, 0.001, abs(in_)) * fineAt(t, 0.01);
                    vec3 bn = in_ == stile ? vec3(sign(fract(q.x / bay) - 0.5) * -1.0, 0.0, 0.0) : vec3(0.0, 0.0, railz == q.z - 0.16 ? 1.0 : -1.0);
                    s.n = normalize(s.n + bn * bev * 0.75);
                    vec2 sc = vec2(bx - (bay * 0.5 - 0.027), mod(q.z, 0.11) - 0.055); float sr = length(sc); s.color = mix(s.color, vec3(0.42, 0.33, 0.20), smoothstep(0.0075, 0.006, sr)); s.color *= 1.0 - 0.6 * smoothstep(0.0025, 0.0, abs(sr - 0.0075)) - 0.5 * smoothstep(0.0012, 0.0, abs(sc.y + 0.3 * sc.x)) * step(sr, 0.006);
                    float plinth = smoothstep(0.104, 0.10, q.z); s.color *= mix(1.0, 0.52, plinth); s.n = normalize(s.n + vec3(0.0, 0.0, 0.8) * smoothstep(0.008, 0.0, abs(q.z - 0.104)));
                    float gr_ = V2(q.xz * vec2(0.35, 0.8), 0.15).r; s.color *= 1.0 - 0.5 * smoothstep(0.26, 0.0, q.z + 0.16 * gr_); s.color *= 1.0 - 0.30 * smoothstep(0.1, 0.5, V2(q.xz * vec2(0.22, 0.5), 0.75).r);
                    // A rail of darker wood, and a plate of ivory for each voice, with its number.
                    float rail = smoothstep(0.003, 0.0, abs(q.z - 0.70) - 0.052); s.color = mix(s.color, s.color * vec3(0.62, 0.55, 0.48), rail); s.n = normalize(s.n + vec3(0.0, 0.0, sign(q.z - 0.70) * smoothstep(0.006, 0.0, abs(abs(q.z - 0.70) - 0.052)) * 0.7));
                    int col = int(floor(q.x / PITCH)) + COLS / 2;
                    if (PLATES && col >= 0 && col < COLS) { float cx = texelFetch(pipes, ivec2(col, int(gI.y)), 0).x; vec2 u = vec2(q.x - cx, q.z - 0.70); float e = length(u / vec2(0.050, 0.031)) - 1.0;
                        if (e < 0.06) { float in_ = smoothstep(0.0, -0.03, e); vec2 cell = vec2(mod(float(col), 8.0), floor(float(col) / 8.0)); vec4 num = plates((u / 0.050 * 0.5 + vec2(cell.x - 3.5, 1.5 - cell.y))); s.color = mix(s.color * 0.55, IVORY * (0.86 + 0.2 * V2(u * 3.0, 0.2 + float(col) * 0.1).r), in_); s.color = mix(s.color, vec3(0.03, 0.026, 0.022), num.a * in_ * 0.9); s.rough = mix(s.rough, 0.28, in_); s.n = normalize(gN + vec3(u.x, 0.0, u.y) * 4.0 * in_); } }
                    return s;
                }
                Stuff s = birch(gN.z > 0.5 ? q.xy : q.yz, gN, gN.z > 0.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0), gN.z > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0), t, gI.y * 0.7); return s;
            }
            if (gM == WOOD) { Stuff s = birch(vec2(gQ.z, abs(gL.x) > 0.5 ? gQ.y : gQ.x), gL, vec3(0.0, 0.0, 1.0), abs(gL.x) > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), t, hash(gI.xy) * 5.0); s.color *= vec3(0.84, 0.77, 0.70);
                float z = gQ.z - gP.y, r = gP.x; if (gP.w < 0.5 && gL.y < -0.5) { if (z > 0.5 * r && z < 1.0 * r && abs(gQ.x) < 0.78 * r) { s.color = vec3(0.012); s.rough = 1.0; } else if (z < 0.5 * r) s.color *= 0.8; if (z > 1.0 * r && z < 3.4 * r && abs(gQ.x) < 0.78 * r) s.n = normalize(s.n + vec3(0.0, 0.0, -0.28)); }
                s.n = qr(gR, s.n); return s; }
            if (gM == PAPER) { Stuff s; vec2 u = vec2(gQ.x, gQ.z - ROLLZ) * (2.6 / ROLLHW); vec4 fi = V2(gQ.xz * 0.9, 0.4), fi2 = V2(gQ.xz * 7.0, 0.9), tx = paper(u); s.color = vec3(0.70, 0.62, 0.46) * (0.94 + 0.12 * fi.r + 0.05 * fi2.g); s.color = mix(s.color, tx.a > 0.01 ? (tx.r > tx.b * 3.0 + 0.02 ? vec3(0.62, 0.10, 0.05) : vec3(0.030, 0.026, 0.023)) : vec3(0.03), clamp(tx.a * 2.6, 0.0, 1.0)); s.metal = 0.0; s.rough = 0.9; s.n = normalize(gN + vec3(fi2.g, 0.0, fi2.a) * 0.04); return s; }
            if (gM == EAR) { Stuff s; s.color = vec3(0.24, 0.24, 0.245); s.metal = 1.0; s.rough = 0.55; s.n = gN; return s; }
            if (gM == TRACK) { Stuff s; bool on = gI.w > 0.004; float v = V(vec3(gI.x, gI.y, gQ.z * 2.0)).r; s.color = on ? CORAL * (0.9 + 0.2 * v) : vec3(0.60, 0.46, 0.30) * (0.9 + 0.3 * v); s.metal = 0.0; s.rough = on ? 0.3 : 0.6; s.n = gN; return s; }
            if (gM == SLIDE) {
                // Coral lacquer over birch, with a lip of bare wood, and worn where it slides.
                Stuff s; vec4 v = V(vec3(gQ.xy * 6.0, gQ.z * 1.2)); float f1 = fineAt(t, 0.006), top = gP.z - gQ.z, worn = smoothstep(0.30, 0.55, V(vec3(gQ.xy * 14.0, gQ.z * 1.5 + gI.x)).r + 0.25 * smoothstep(0.02, 0.0, top)) * f1;
                s.color = mix(CORAL * (0.92 + 0.22 * v.r), vec3(0.66, 0.50, 0.33), worn * 0.8); s.metal = 0.0; s.rough = mix(0.22, 0.5, worn); s.n = normalize(gN + 0.02 * vec3(v.g, v.a, v.r));
                if (top < 0.008) s.color = vec3(0.66, 0.50, 0.33); float ring = smoothstep(0.004, 0.001, abs(top - 0.03)); s.n = normalize(s.n + vec3(0.0, 0.0, ring * 0.5)); s.color *= 1.0 - 0.3 * ring; if (gP.w > 0.5) s.color *= 0.5; return s; }
            return tin(p, gN, t, mouth);
        }
        ${o.glsl ?? ''}
        vec3 light(Ray ray) {
            vec3 o = ray.origin, d = ray.direction;
            vec3 up_ = normalize(cross(sun, vec3(0.0, 0.0, 1.0))), vp = cross(up_, sun);
            float ja = 6.2832 * random(0), jr = sqrt(random(1)) * 0.006;
            SUNDIR = normalize(sun + (up_ * cos(ja) + vp * sin(ja)) * jr);
            trace(o, d, FAR);
            float t = gT, gotT = gT; vec3 gotN = gN; int m = gM; vec3 p = o + d * t, c;
            if (m == SKY || m == SUN) c = skyOf(m, p);
            else {
                vec3 ng = gN; float mouth; Stuff s = stuffOf(p, d, t, mouth);
                vec3 n = s.n; if (dot(n, -d) < 0.03) n = normalize(n - d * (0.03 - dot(n, -d)));
                vec3 q = p + ng * 0.004;
                // Light that falls: the sun, the slot, and the hall around.
                vec3 e = SUNC * sunPower * (dot(n, SUNDIR) > 0.0 ? sunAt(q, ng) / max(dot(ng, SUNDIR), 0.05) * dot(n, SUNDIR) : 0.0);
                float es = luma(e);
                vec3 day_ = s.metal < 0.5 || s.rough > 0.5 ? fromSlot(q, n, random(2), random(3)) : vec3(0.0);
                vec3 gi = vec3(0.0);
                if (s.metal < 0.5 && t > 26.0) gi = ambient(q, n) * 0.75;
                else if (s.metal < 0.5) { vec3 gd = cosine(n, random(1), random(0)); SUNK = 0.10; trace(q, gd, 5.0); gi = (gM == 0 ? ambient(q, gd) * 0.8 : min(plainly(q + gd * gT, gd, false), vec3(0.5))) + bounce(q, n) * (gM == 0 ? 1.0 : 0.6); SUNK = 1.0; }
                c = s.color * (1.0 - s.metal) * (e + day_ + gi);
                // What it mirrors.
                vec3 f0 = mix(vec3(0.04), s.color, s.metal);
                float nv = max(dot(n, -d), 0.0); vec3 F = f0 + (max(vec3(1.0 - s.rough), f0) - f0) * pow(1.0 - nv, 5.0);
                float keep = s.metal > 0.5 ? 1.0 : smoothstep(0.85, 0.45, s.rough); F *= keep;
                if (max(F.x, max(F.y, F.z)) > 0.015 && mouth < 0.5) {
                    bool tin_ = s.metal > 0.5; float rough = s.rough;
                    vec3 rd = reflect(d, normalize(n + (vec3(random(1), random(2), random(3)) - 0.5) * rough * (tin_ ? 0.22 : 0.30))); if (dot(rd, ng) < 0.0) rd = reflect(rd, ng);
                    vec3 sb = slotsSeen(q, reflect(d, n), rough, ng, tin_ ? vec2(1.0) : vec2(0.7, 3.2));
                    trace(q, rd, FAR); vec3 rc = gM == 0 ? vec3(0.0) : plainly(q + rd * gT, rd, false); rc = min(rc, vec3(2.2)) + min(sb, vec3(4.5));
                    if (s.metal > 0.5) {
                        // The sun in rough metal.
                        vec3 hv = normalize(SUNDIR - d); float a = max(s.rough * s.rough, 0.02), nh = max(dot(n, hv), 0.0), dd = nh * nh * (a * a - 1.0) + 1.0; c += F * SUNC * sunPower * min(a * a / (3.1416 * dd * dd) * 0.25 / max(nv, 0.15), 6.0) * (es > 0.0 ? max(dot(n, SUNDIR), 0.0) : 0.0);
                        c += s.color * (e * 0.065 + (ambient(q, n) + slotSoft(q, n) * 0.5 + bounce(q, n)) * 0.20);
                    }
                    c += F * rc;
                }
                if (m == SLIDE) c += s.color * (ambient(q, n) * 1.1 + bounce(q, n) * 0.8);
                if (mouth > 0.5) c = s.color * (e + ambient(p, n));
                c += s.color * inner_ * ambient(q, n) * 0.7;
            }
            // Air: the beam with the shadows of the pipes in it, and the glow of the slot.
            {
                float far = min(t, 70.0), A = haze;
                vec3 air = vec3(0.0);
                // The part of the ray that is in the beam.
                vec3 s = SUNDIR; vec2 a0 = (o + s * ((HX - o.x) / s.x)).yz - WARM.xy, g = d.yz - s.yz * (d.x / s.x); g = vec2(abs(g.x) < 1e-5 ? 1e-5 : g.x, abs(g.y) < 1e-5 ? 1e-5 : g.y);
                vec2 b0 = (-WARM.zw - a0) / g, b1 = (WARM.zw - a0) / g; float l0 = max(max(min(b0.x, b1.x), min(b0.y, b1.y)), 0.0), l1 = min(min(max(b0.x, b1.x), max(b0.y, b1.y)), far);
                if (l1 > l0) {
                    float ts = mix(l0, l1, random(2)); vec3 pa = o + d * ts;
                    float cs = dot(d, s), ph = 0.12 + 0.95 * pow(0.5 + 0.5 * cs, 5.0);
                    float th = (0.75 + 1.3 * V(pa * 0.09 + vec3(0.0, 0.0, -time * 0.006)).r + 0.6 * V(pa * 0.31 + vec3(time * 0.01, 0.0, -time * 0.01)).r) * mix(1.0, 0.25 + 2.2 * exp(-max(pa.z - 0.26 * max(pa.y, 0.0), 0.0) * 0.38), settle);
                    if (!hidden(pa, s, 60.0)) air += SUNC * sunPower * (l1 - l0) * A * ph * th * exp(-ts * A * 0.5);
                }
                // The glow of the slot: a line of light, seen through the air.
                { vec2 oo = vec2(COOL.x, YB) - o.xy, dd = d.xy; float dl = max(length(dd), 1e-3); dd /= dl; float along = dot(oo, dd), h = sqrt(max(dot(oo, oo) - along * along, 0.0) + 2.5), z1 = o.z + d.z / dl * clamp(along, 0.0, far * dl);
                  float g = (atan((far * dl - along) / h) + atan(along / h)) / h / dl, up = smoothstep(-6.0, 9.0, z1);
                  air += DAYC * day * min(COOL.z, 4.0) * 2.0 / 6.2832 * g * A * 0.55 * up * (0.75 + 0.6 * V((o + d * min(far, 22.0)) * 0.045 + vec3(0.0, time * 0.004, 0.0)).r); }
                // Dust that was thrown up, and dust that a lip blows: soft balls on the ray.
                int nPuff = int(texelFetch(puffs, ivec2(0, 0), 0).x);
                float cut_ = 1.0; vec3 lit_ = vec3(0.0);
                for (int i = 1; i <= nPuff; i++) {
                    vec4 b = texelFetch(puffs, ivec2(0, i), 0), k = texelFetch(puffs, ivec2(1, i), 0); vec3 oc = b.xyz - o; float al = dot(oc, d); if (al < -b.w || al - b.w * 1.5 > far) continue;
                    vec3 cl = oc - d * al; float q2 = dot(cl, cl) / (b.w * b.w); if (q2 > 4.0) continue;
                    vec3 pa = o + d * clamp(al, 0.0, far); vec3 np = (pa - vec3(0.0, -k.y * 0.4, k.y)) * k.z + k.w; float nz = V(np).r + 0.55 * V(np * 2.7 + 3.0).r + 0.35 * V(np * 7.1 + 1.0).r;
                    float den = k.x * b.w * exp(-q2 * 1.6) * max(0.0, 0.30 + 2.1 * nz) * smoothstep(-0.8, 0.8, (far - al) / b.w) * smoothstep(-0.8, 0.8, al / b.w);
                    float sunny = smoothstep(-0.25, 0.25, beam(pa, SUNDIR));
                    lit_ += cut_ * den * (SUNC * sunPower * sunny * (0.36 + 0.7 * pow(0.5 + 0.5 * dot(d, SUNDIR), 4.0)) * 0.62 + DAYC * day * 0.020 + vec3(0.30, 0.32, 0.35) * amb * 1.3);
                    cut_ *= exp(-den * 0.8);
                }
                c = c * cut_ + lit_;
                air += vec3(0.10, 0.107, 0.118) * amb * 0.9 * (1.0 - exp(-far * A * 0.5));
                c = c * exp(-far * A * 0.5) + air;
            }
            ${o.points ? 'seen(Hit(gotT < 1e7, gotT, o + d * gotT, gotN, 0.0), surface(vec3(0.3), 0.8), 1.0);' : ''}
            return c;
        }`,
    })
}

/** The second organ: the same code, with another layout. Its text is made by the letters of the first. */
const ROWSB_ = (S: Layout) => `const int ROWS2 = ${S.rows}, COLS2 = ${S.cols};
const bool PLATES2 = ${S.plates}; const float RINGH2 = ${S.plates ? '0.10' : '0.26'};
const float PITCH2 = ${f(S.pitch)}, ROWY2 = ${f(S.row)}, RISE2 = ${f(S.rise)}, CHEST2 = ${f(S.chest)}, CD2 = 0.25, CW2 = ${f(S.cols * S.pitch / 2 + 0.22)}, EDGE2 = 0.55;
void rowsB(vec3 o, vec3 d, vec3 inv, bool any) {
    const float RM = 0.27;
    float ye = o.y + d.y * min(gT, 200.0), lo = (min(o.y, ye) - EDGE2 - 0.05) / ROWY2, hi = (max(o.y, ye) + EDGE2 + 0.02) / ROWY2;
    int a = clamp(int(ceil(lo)), 0, ROWS2), b = clamp(int(floor(hi)), -1, ROWS2 - 1);
    bool fwd = d.y >= 0.0;
    for (int j = 0; j < ROWS2; j++) {
        int k = fwd ? a + j : b - j;
        if (k < a || k > b) break;
        float fk = float(k), y = fk * ROWY2, z0 = fk * RISE2;
        // The terrace: its front and its top.
        if (k > 0) { float tr = (y - EDGE2 - o.y) * inv.y; if (fwd && tr > 1e-4 && tr < gT && abs(o.x + d.x * tr) < CW2 + 0.6) { float z = o.z + d.z * tr; if (z < z0 && z > z0 - RISE2) met(tr, vec3(0.0, -1.0, 0.0), FLOOR); } }
        float tt = (z0 - o.z) * inv.z;
        if (d.z < 0.0 && tt > 1e-4 && tt < gT) { float q = o.y + d.y * tt; if (abs(o.x + d.x * tt) < CW2 + 0.6 && q > y - EDGE2 && (q < y - EDGE2 + ROWY2 || k == ROWS2 - 1) && k > 0) met(tt, vec3(0.0, 0.0, 1.0), FLOOR); }
        float t0 = (y - RM - o.y) * inv.y, t1 = (y + RM - o.y) * inv.y;
        if (t0 > t1) { float s = t0; t0 = t1; t1 = s; }
        t0 = max(t0, 0.0); t1 = min(t1, gT);
        if (t0 >= t1) { if (t0 > gT) break; continue; }
        float za = o.z + d.z * t0 - z0, zb = o.z + d.z * t1 - z0;
        if (min(za, zb) > CHEST2 + highB[k] || max(za, zb) < 0.0) continue;
        float t; vec3 n; int m;
        if (min(za, zb) < CHEST2 && box(o, inv, vec3(-CW2, y - CD2, z0), vec3(CW2, y + CD2, z0 + CHEST2), gT, t, n)) { met(t, n, BIRCH); gQ = o + d * t - vec3(0.0, y, z0); gI = vec4(0.0, fk, 0.0, 0.0); if (any) return; t1 = min(t1, t); }
        // Only the part of the ray that is over the chest.
        float xa = o.x + d.x * t0, xb = o.x + d.x * t1;
        int i0 = int(floor(xa / PITCH2)) + COLS2 / 2, i1 = int(floor(xb / PITCH2)) + COLS2 / 2, st = d.x >= 0.0 ? 1 : -1;
        i0 = clamp(i0, 0, COLS2 - 1); i1 = clamp(i1, 0, COLS2 - 1);
        if ((xa < -CW2 && xb < -CW2) || (xa > CW2 && xb > CW2)) continue;
        bool low = min(za, zb) < CHEST2 + 0.40;
        for (int i = i0; ; i += st) {
            vec4 p = texelFetch(pipesB, ivec2(i, k), 0);
            float r = abs(p.y);
            vec3 ol = o - vec3(p.x, y, z0 + CHEST2);
            vec4 s = vec4(-1.0);
            // Does the ray come near the pipe at all?
            float ad = dot(d.xy, d.xy), cr = ol.x * d.y - ol.y * d.x;
            if (cr * cr < ad * r * r * 2.5) {
                s = texelFetch(stateB, ivec2(i, k), 0);
                if (s.x < 0.5) {
                    if (p.y > 0.0) {
                        vec4 P = vec4(r, p.z, p.w, r * 0.28 + 0.004);
                        // The ears: two thin plates that stand at the sides of the mouth.
                        if (p.w > 1.2 && r > 0.03) { float ez = p.z + 0.12 * r; for (int q = -1; q <= 1; q += 2) { float fx = float(q) * 0.78 * r; if (box(ol, inv, vec3(fx - 0.006, -1.02 * r, ez - 0.42 * r), vec3(fx + 0.006, -0.60 * r, ez + 0.95 * r), gT, t, n)) { met(t, n, EAR); gL = n; gQ = ol + d * t; gP = vec4(r, p.z, p.w, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; } } }
                        // A ring of coral felt under the mouth of a pipe that speaks.
                        if (s.y > 0.5 && p.z + 3.55 * r + RINGH2 < p.w) { float rr = r * 1.03 + 0.006, z0_ = p.z + 3.55 * r; if (tube_(ol, d, rr, z0_, z0_ + RINGH2, gT, t, n)) { met(t, n, SLIDE); gQ = ol + d * t - vec3(0.0, 0.0, z0_); gP = vec4(rr, 0.0, RINGH2, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; } }
                        if (pipe(ol, d, P, gT, t, n, m)) { met(t, n, m); gL = n; gR = vec4(0.0, 0.0, 0.0, 1.0); gO = ol; gD = d; gQ = ol + d * t; gP = vec4(P.xyz, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; }
                    } else if (s.y > 0.5 && box(ol, inv, vec3(-r * 1.06, -r * 1.26, p.z * 0.6 + 3.6 * r), vec3(r * 1.06, r * 1.26, p.z * 0.6 + 3.6 * r + RINGH2), gT, t, n)) { met(t, n, SLIDE); gQ = ol + d * t - vec3(0.0, 0.0, p.z * 0.6 + 3.6 * r); gP = vec4(r, 0.0, RINGH2, 0.0); gI = vec4(float(i), fk, s.y, s.z); if (any) return; }
                    else if (box(ol, inv, vec3(-r, -r * 1.2, p.z * 0.6), vec3(r, r * 1.2, p.w), gT, t, n)) { met(t, n, WOOD); gL = n; gR = vec4(0.0, 0.0, 0.0, 1.0); gQ = ol + d * t; gP = vec4(r, p.z * 0.6, p.w, 0.0); gI = vec4(float(i), fk, s.y, s.z); gO = ol; gD = d; if (any) return; }
                    else if (pipe(ol, d, vec4(0.028, 0.001, p.z * 0.6, 0.02), gT, t, n, m)) { met(t, n, WOOD); gL = n; gR = vec4(0.0, 0.0, 0.0, 1.0); gQ = ol + d * t; gP = vec4(0.028, 0.0, p.z * 0.6, 1.0); gI = vec4(float(i), fk, 0.0, 0.0); if (any) return; }
                }
            }
            if (low && PLATES2) {
                // The tracker of a voice goes down the front of the chest. It pulls when the voice is drawn.
                vec2 oc = ol.xy + vec2(0.115, CD2 + 0.016); float qb = dot(oc, d.xy), qq = qb * qb - ad * (dot(oc, oc) - 0.0042 * 0.0042);
                if (qq > 0.0) { float tq = (-qb - sqrt(qq)) / ad, zq = o.z + d.z * tq - z0; if (tq > 1e-4 && tq < gT && zq > 0.03 && zq < CHEST2 - 0.12) { s = texelFetch(stateB, ivec2(i, k), 0); met(tq, normalize(vec3(oc + d.xy * tq, 0.0)), TRACK); gQ = vec3(oc + d.xy * tq, zq); gI = vec4(float(i), fk, s.y, s.z); if (any) return; } }
                // The sleeve of a voice that was drawn stands up around its foot: it opens the wind.
                float R = (0.046 + 0.36 * r) * cup; if (cr * cr < ad * R * R) { if (s.x < 0.0) s = texelFetch(stateB, ivec2(i, k), 0); if (s.z > 0.004 && s.x < 1.5) { if (pipe(ol, d, vec4(R, 0.0005, s.z, R), gT, t, n, m)) { met(t, n, SLIDE); gQ = ol + d * t; gI = vec4(float(i), fk, s.y, s.z); gP = vec4(R, 0.0, s.z, m == INNER ? 1.0 : 0.0); if (any) return; } } }
            }
            if (i == i1) break;
        }
    }
}

void rowsSecond(vec3 o, vec3 d, vec3 inv, bool any) { float g0 = gT; vec3 o2 = (o - secondAt) / secondS; float lim = g0 / secondS; gT = lim; rowsB(o2, d, inv, any); if (gT < lim) gT *= secondS; else gT = g0; }
`
