// Two more places: the inside of the bus along its windows, and the bus that stands beside ours.
import { shader, type ShaderNumbers, type ShaderOptions } from 'vizmatic/stage'
import { streetLights } from './lights'
import { CITY, WALL, glass } from './pane'

type T<V> = V | ((t: number) => V)
export const ROW = (count: number, whole = false) => `
int tile = 0;
float paneW(vec2 uv) {
    ${whole ? `return drawings(vec2((clamp(uv.x, 0.001, 0.999) + float(tile)) / ${count}.0, uv.y));` : `vec2 p = uv * vec2(44.0, 36.0) - vec2(8.0, 4.0);
    if (p.x < 0.15 || p.y < 0.15 || p.x > 27.85 || p.y > 27.85) return 0.0;
    return drawings(vec2((p.x + 28.0 * float(tile)) / (28.0 * ${count}.0), p.y / 28.0));`}
}
const int COUNT = ${count};
`
const STREET_UNIFORMS = { shift: 99, wide: 0, signAt: 1, signOn: 0, signZ: 99, blaze: 0, fog: [0, 0, 99, 6] as [number, number, number, number], puff: [0, 0, 0] as [number, number, number], see: 0, lampR: 0.6, lampScale: 1, soften: 0, neonOn: 0, leak: 0, rest: 0, alone: 1, rimKeep: 0, truth: 0, turnB: 0, peel: 99, pole: [0, 0, 1, 0] as [number, number, number, number], seat: [0, -30, 0, 0] as [number, number, number, number], cityOn: 1, lampBus: 1, blur: 1, cityAt: [0, 0] as [number, number] }
export interface Street { camera: ShaderOptions['camera']; drawings: T<ShaderNumbers>; count: number; /** The drawings are whole panes, with the mist around the picture. */ whole?: boolean; uniforms?: ShaderOptions['uniforms']; exposure?: T<number>; samples?: ShaderOptions['samples']; glsl?: string; textures?: ShaderOptions['textures'] }

/** Along the windows of the bus: seats, people from behind, poles, tubes in the ceiling, and a window with a picture beside each seat. */
export function inside(o: Street) {
    return shader({
        name: 'inside', camera: o.camera, samples: o.samples ?? 16, shutter: 1 / 60, exposure: o.exposure ?? 1.5, glare: 0.09, vignette: 0.4, grain: 0.06,
        uniforms: { ...STREET_UNIFORMS, drive: (t: number) => t * 0.03, ...o.uniforms }, textures: { ...streetLights(), drawings: o.drawings, ...o.textures },
        glsl: CITY + ROW(o.count, o.whole) + glass('W') + INSIDE,
    })
}
const INSIDE = `
const float P = 62.0;
vec2 wayOut(vec2 p, vec2 b, float r) { vec2 e = vec2(0.05, 0.0); return normalize(vec2(sdRoundBox(p + e.xy, b, r) - sdRoundBox(p - e.xy, b, r), sdRoundBox(p + e.yx, b, r) - sdRoundBox(p - e.yx, b, r)) + 1e-5); }
// 1 the bar, 2 steel, 4 a strap.
vec2 map(vec3 p) {
    if (p.y > -1.5) return vec2(1.0 - min(0.0, -1.5 - p.y), 0.0);
    float i = floor(p.x / P + 0.5), lx = p.x - i * P;
    // A bar to lean on under the windows, with its arms. Poles from the floor to the ceiling.
    float bar = length(p.yz - vec2(-7.5, -25.0)) - 1.9, arm = sdRoundBox(vec3(lx - 26.0, p.y + 4.5, p.z + 25.0), vec3(0.8, 3.0, 0.8), 0.4);
    vec2 m = vec2(min(bar, 1e3), 1.0);
    if (arm < m.x) m = vec2(arm, 2.0);
    float pole_ = p.x < eye.x + 95.0 ? 1e3 : length(vec2(lx - 26.0, p.y + 40.0)) - 0.9;
    if (pole_ < m.x) m = vec2(pole_, 2.0);
    // Straps.
    vec3 q = vec3(mod(p.x + 9.0, 18.0) - 9.0, p.y + 46.0, p.z - 30.0);
    if (p.x > eye.x + 25.0) {
        float strap = min(sdRoundBox(q - vec3(0.0, 0.0, 14.0), vec3(0.9, 0.25, 10.0), 0.1), sdTorus(q.xzy - vec3(0.0, 0.0, 0.0), 3.4, 0.55));
        if (strap < m.x) m = vec2(strap, 4.0);
        float rail_ = length(p.yz - vec2(-46.0, 54.0)) - 0.9;
        if (rail_ < m.x) m = vec2(rail_, 2.0);
    }
    return m;
}
vec3 side(vec3 w, vec3 a, vec3 ro) {
    float i = floor(w.x / P + 0.5);
    vec2 p = vec2(w.x - i * P, w.z);
    float hole = sdRoundBox(p, vec2(24.0, 19.0), 3.0);
    if (hole < 0.0) {
        tile = int(mod(i + 400.0 - float(COUNT) * floor((i + 400.0) / float(COUNT)), float(COUNT)));
        vec2 q = vec2(a.x - i * P, a.z);
        vec3 dir = a - ro;
        vec2 d = dir.xz / dir.y * 0.35 - cityAt + vec2(i * 0.7, 0.0);
        vec3 c = throughW(q, vec2(mod(d.x + 0.35, 0.7) - 0.35, d.y), city(vec2(mod(d.x + 0.35, 0.7) - 0.35, d.y)), glow(vec2(0.0, d.y)), 0.0);
        return c * (0.4 + 0.6 * smoothstep(0.0, -2.5, hole));
    }
    float dirt = smoothstep(0.05, 0.55, fbm(vec2(w.x * 0.55, w.z * 0.045) + 5.0, 3)), sx = abs(fract((w.x + 31.0) / P) * P - P * 0.5);
    vec3 base = vec3(0.150, 0.190, 0.172) * (0.9 + 0.2 * nz(w.xz * 0.02).b) * (1.0 - 0.4 * dirt) * (1.0 - 0.8 * smoothstep(0.22, 0.06, sx));
    float sl = w.z - 24.5, slot = sdRoundBox(vec2((fract(w.x / 2.1) - 0.5) * 2.1, sl), vec2(0.62, 0.30), 0.28);
    if (abs(sl) < 1.0) base *= smoothstep(-0.05, 0.1, slot) * 0.9 + 0.1;
    if (hole < 1.6) return vec3(0.004, 0.006, 0.0055) * lampBus + vec3(0.05, 0.10, 0.085) * lampBus * smoothstep(0.5, 0.0, abs(hole - 0.9)) * smoothstep(-0.3, 0.8, wayOut(p, vec2(24.0, 19.0), 3.0).y);
    float up = smoothstep(-70.0, 50.0, w.z);
    return base * vec3(0.16, 0.27, 0.235) * lampBus * (0.05 + 0.75 * up * up) * smoothstep(1.4, 3.5, hole);
}
vec3 light(Ray ray) {
    Hit hit = march(ray, 700.0, 72);
    float tw = (-2.0 - ray.origin.y) / ray.direction.y, tc = (62.0 - ray.origin.z) / ray.direction.z;
    vec3 c;
    vec3 rose = vec3(0.50, 0.018, 0.035);
    float far;
    if (hit.found && (ray.direction.y <= 0.0 || hit.t < tw)) {
        far = hit.t;
        vec3 n = hit.n, l = normalize(vec3(-0.15, -0.25, 1.0));
        float open = occlusion(hit.p, n, 6.0), edge = pow(1.0 - max(0.0, dot(n, -ray.direction)), 3.0), to = max(0.0, n.y);
        vec3 col = hit.id < 1.5 ? vec3(0.045, 0.030, 0.032) : hit.id < 2.5 ? vec3(0.30, 0.34, 0.33) : vec3(0.03, 0.03, 0.03);
        c = col * (0.04 + max(0.0, dot(n, l))) * vec3(0.30, 0.50, 0.44) * lampBus * open;
        c += (rose * 0.30 * cityOn + vec3(0.05, 0.11, 0.09) * lampBus) * edge * (0.25 + 0.75 * to) * open * (hit.id > 2.5 ? 1.3 : 0.8);
        if (hit.id > 1.5 && hit.id < 2.5) c += vec3(0.35, 0.65, 0.55) * lampBus * pow(max(0.0, dot(reflect(ray.direction, n), normalize(vec3(0.0, -0.5, 0.9)))), 24.0) + rose * 0.5 * pow(max(0.0, dot(reflect(ray.direction, n), vec3(0.0, 1.0, 0.0))), 6.0);
    } else if (ray.direction.y > 0.0 && (ray.direction.z <= 0.0 || tw < tc)) {
        far = tw;
        vec3 w = ray.origin + ray.direction * tw, a = ray.origin + ray.direction * (tw - ray.origin.y * 0.0 + 2.0 / ray.direction.y);
        c = side(w, a, ray.origin);
    } else if (ray.direction.z > 0.0) {
        far = tc;
        vec3 p = ray.origin + ray.direction * tc;
        float tube = abs(p.y + 34.0), dash = smoothstep(0.46, 0.45, abs(fract(p.x / 70.0) - 0.5));
        c = vec3(0.10, 0.125, 0.115) * lampBus * (0.10 + 0.9 * exp(-tube * 0.10));
        c = mix(c, vec3(1.5, 2.4, 2.1) * lampBus, smoothstep(2.4, 2.0, tube) * dash);
    } else { far = 500.0; c = vec3(0.002, 0.004, 0.004); }
    // Damp air.
    return mix(c, vec3(0.012, 0.026, 0.022) * lampBus, 1.0 - exp(-far * 0.0016));
}`

/** The bus beside ours, from our window: a row of windows with mist, lines, and people who draw. */
export const BESIDE = `
float limb2(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * h) - mix(ra, rb, h); }
const float BP = 54.0;
vec3 beside(Ray ray) {
    float t = (busY - ray.origin.y) / ray.direction.y;
    vec3 p = ray.origin + ray.direction * t;
    float x = p.x - busX, i = floor(x / BP + 0.5);
    vec2 q = vec2(x - i * BP, p.z - busZ);
    float hole = sdRoundBox(q, vec2(23.0, 18.5), 4.0);
    vec3 c;
    if (hole < 0.0 && abs(i - busMid) < busHalf + 0.5) {
        int k = int(mod(i + 400.0, float(COUNT)));
        tile = k;
        float stip = grain(q), open = opened(inkW(q), q, stip);
        float near_ = 0.0;
        for (int j = 0; j < 8; j++) { float an = float(j) * 0.785 + 0.3; near_ += inkW(q + vec2(cos(an), sin(an)) * (1.3 + 0.9 * float(j & 1))); }
        near_ *= 0.125;
        // Behind their glass there is a warm room on wheels: lamps, coats, a strip of light.
        vec2 in_ = q * 0.011 + vec2(float(k) * 0.37, 0.0);
        vec3 lampIn = vec3(0.52, 0.045, 0.055) * (0.5 + 0.6 * smoothstep(-22.0, 22.0, q.y)) + city(in_ * 1.4 + vec2(0.1, 0.02)) * 1.2 + vec3(0.50, 0.16, 0.09) * exp(-dot(q - vec2(-4.0, 9.0), q - vec2(-4.0, 9.0)) * 0.006);
        vec3 mist = vec3(0.022, 0.054, 0.044) * (0.30 + 0.95 * smoothstep(-20.0, 24.0, q.y)) * (0.7 + 0.5 * stip) + vec3(0.16, 0.010, 0.018) * near_ * near_ + vec3(0.016, 0.003, 0.004);
        c = mix(mist, lampIn * 1.15, open);
        // The one who draws, behind the mist: a head, shoulders, an arm, and a finger on the glass.
        vec4 who = tips[k];
        if (who.w > 0.5) {
            vec2 tip = who.xy, head = vec2(clamp(tip.x * 0.4 + 11.0, 6.0, 15.0), -5.0 + 0.06 * tip.y), sh = head + vec2(-1.5, -9.5);
            float body = min(sdEllipsoid(vec3(q - head, 0.0), vec3(4.2, 5.0, 4.0)), sdRoundBox(q - head - vec2(1.0, -16.0), vec2(8.5, 9.0), 5.0));
            body = smin(body, limb2(q, head + vec2(0.0, -4.0), head + vec2(0.0, -8.0), 2.0, 3.0), 2.0);
            vec2 elbow = mix(sh, tip, 0.5) + vec2(1.0, -5.5);
            float arm = smin(limb2(q, sh, elbow, 2.6, 2.1), limb2(q, elbow, tip + vec2(0.9, -1.8), 2.0, 1.2), 1.0);
            float finger = limb2(q, tip + vec2(1.2, -2.2), tip + vec2(0.15, -0.35), 1.1, 0.75);
            float dark = max(smoothstep(2.4, -2.0, min(body, arm)) * 0.82, smoothstep(0.6, -0.5, finger) * 0.9);
            c *= 1.0 - dark;
        }
        c *= (0.35 + 0.65 * smoothstep(0.0, -2.4, hole)) * (abs(i - 0.5) < 1.0 ? 1.0 + 0.5 * pair : 1.0 - 0.80 * pair);
    } else {
        // Wet paint: the street is in it, long and broken. Seams, rivets, dirt from the road, water that runs.
        float edge = smoothstep(2.2, 0.0, hole), y = p.z - busZ, bow = smoothstep(16.0, 30.0, abs(y)) * sign(y), sx = abs(fract(x / BP) - 0.5) * BP, streak = nz(vec2(x * 0.035, y * 0.0022 - time * 0.004)).r;
        vec3 base = vec3(0.012, 0.018, 0.018) * (0.7 + 0.5 * nz(p.xz * 0.02).b) * (1.0 - 0.45 * smoothstep(-20.0, -36.0, y));
        vec2 m = vec2(ray.direction.x / ray.direction.y * 0.25 + x * 0.0016, 0.02 + bow * 0.12 + y * 0.0015);
        vec3 wetLight = street(far(vec2(m.x, m.y) + 0.012 * (vec2(streak, nz(p.xz * 0.06).r) - 0.5))).rgb * vec3(0.035, 0.030, 0.033) + haze(far(m + 0.02 * (vec2(streak, nz(p.xz * 0.03).r) - 0.5))).rgb * 0.85;
        c = base + wetLight * (0.35 + 0.65 * abs(bow)) * (0.55 + 0.9 * streak);
        c *= 1.0 - 0.75 * smoothstep(0.35, 0.10, sx);
        c *= 1.0 - 0.6 * smoothstep(0.5, 0.15, abs(y + 26.0)); c += vec3(0.05, 0.004, 0.010) * smoothstep(0.35, 0.1, abs(y + 26.6));
        float rv = length(vec2(fract(x / 4.5) - 0.5, (abs(y + 29.0)) / 4.5)) * 4.5; c += vec3(0.02, 0.03, 0.028) * smoothstep(0.5, 0.2, rv) - 0.01 * smoothstep(0.8, 0.5, rv);
        c += vec3(0.03, 0.055, 0.048) * edge * 0.5;
        c *= 1.0 - 0.8 * smoothstep(1.6, 0.0, hole);
        if (abs(i - busMid) > busHalf + 0.5) c = city(ray.direction.xz / ray.direction.y - cityAt);
    }
    return c;
}`
export function besideBus(o: Street & { tips: T<[number, number, number, number][]> }) {
    return shader({
        name: 'beside', camera: o.camera, samples: o.samples ?? 16, shutter: 1 / 60, exposure: o.exposure ?? 1.5, glare: 0.09, vignette: 0.4, grain: 0.06,
        uniforms: { ...STREET_UNIFORMS, drive: (t: number) => t * 0.006, busY: 40, busX: 0, busZ: 0, busMid: 0, busHalf: 9, pair: 0, ours: 0, markX: 0, tips: o.tips, ...o.uniforms }, textures: { ...streetLights(), drawings: o.drawings, ...o.textures },
        glsl: CITY + ROW(o.count) + glass('W') + BESIDE + (o.glsl ?? `
// We look through our own window: the rain is on it.
vec3 light(Ray ray) {
    float t = -ray.origin.y / ray.direction.y;
    vec2 p = (ray.origin + ray.direction * t).xz;
    vec3 r = rainOn(p), c;
    if (r.z < 0.004) c = beside(ray);
    else {
        float l = length(r.xy);
        vec2 n = r.xy * (0.26 + 1.05 * l * l * l);
        c = beside(Ray(ray.origin, normalize(ray.direction + vec3(-n.x * 0.30, 0.0, -n.y * 0.24)))) * (1.0 - 0.65 * smoothstep(0.55, 1.0, l) * smoothstep(-0.5, 0.6, r.y));
        c += haze(far(vec2(0.0))).rgb * 0.8 * smoothstep(0.6, 0.98, l) * smoothstep(0.2, -0.9, r.y);
        c = mix(beside(ray), c, smoothstep(0.004, 0.10, r.z));
    }
    // The same two on our own glass: a thin line of water and what shines through it. They stand still, and the bus rolls in behind them.
    if (ours > 0.001) {
        float tb = (busY - ray.origin.y) / ray.direction.y;
        vec2 bp = (ray.origin + ray.direction * tb).xz - vec2(markX, busZ);
        float bi = floor(bp.x / BP + 0.5);
        if (bi > -0.5 && bi < 1.5) {
            tile = int(mod(bi + 400.0, float(COUNT)));
            vec2 bq = vec2(bp.x - bi * BP, bp.y);
            float bk = inkW(bq), edge = smoothstep(0.30, 0.44, bk) * smoothstep(0.62, 0.48, bk), in_ = smoothstep(0.44, 0.60, bk);
            c = mix(c, veil(p, haze(far(vec2(0.0))).rgb, grain(p)), ours * 0.40 * smoothstep(21.0, 15.0, length(bq)));
            c += (vec3(0.16, 0.30, 0.26) * edge * (0.6 + 0.8 * nz(p * 0.06).r) + vec3(0.55, 0.06, 0.08) * in_ * 0.35) * ours;
        }
    }
    // Mist at the edges of our glass.
    float e = smoothstep(24.0, 40.0, length((p - eye.xz) * vec2(0.8, 1.15)) + 3.0 * noise(p * 0.12) + noise(p * 0.5));
    return mix(c, veil(p, haze(far(vec2(0.0))).rgb, grain(p)), e * 0.9);
}`),
    })
}
export { WALL }
