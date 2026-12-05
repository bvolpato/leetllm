// The pass: a road that was cut through four meters of snow, on a clear April morning. The unit is a meter. x goes to the
// right, y along the road, z up. The wall at the left has the sun on it and the sums in it. Its signs go on with y.
import type { Vec3 } from 'vizmatic/stage'
import { CREST, FLOOR, FLOORS, LONG, WALL, WALLS, WX } from './ground'
import { FORMS, SUGAR } from './tiles'

/** Made when a shot needs them, so a part of the film starts in seconds. */
export const passTextures = (floor: 'path' | 'all' | 'new' = 'path') => ({ sugar: SUGAR, forms: FORMS, wallL: () => WALLS(0), wallR: () => WALLS(1), crest: CREST, floorT: () => FLOORS(floor) })

/** How far the face of the left wall is from the middle of the road, as the picture has it: x at a place along it and a height. */
export function faceAt(y: number, z: number): number {
    const { array } = WALLS(0), u = ((y / LONG) % 1 + 1) % 1 * WALL.nx - 0.5, v = z / WALL.high * WALL.ny - 0.5, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j, at = (a: number, b: number) => array[(Math.min(WALL.ny - 1, Math.max(0, b)) * WALL.nx + (a + WALL.nx) % WALL.nx) * 4]!
    const h = (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy
    return -WX - 0.065 * z + h
}
export const PASS = `
const float WX = ${WX.toFixed(2)}, LONG = ${LONG.toFixed(3)};
float topOf(float y, float side) { vec4 c = textureLod(crest, vec2(y / LONG, 0.5), 0.0); return side < 0.0 ? c.x : c.y; }
// The numbers of a wall: how far its face stands out, its dust, its ice, how coarse it is.
vec4 wallOf(vec2 p, float side) { vec2 u = vec2(p.x / LONG + 0.31 * step(0.0, side), clamp(p.y, 0.01, ${(WALL.high - 0.01).toFixed(2)}) / ${WALL.high.toFixed(2)}); return side < 0.0 ? wallL(u) : wallR(u); }
float relief(vec2 p, float side, float fine) {
    float h = wallOf(p, side).x;
    if (fine > 0.0) { vec4 d = forms(p / 0.193); h += fine * (0.0030 * d.x + 0.0026 * d.z); }
    if (fine > 1.0) { vec4 d = forms(p.yx / 0.071 + 0.3); h += (fine - 1.0) * (0.0009 * d.z + 0.0007 * d.x + 0.0011 * max(sugar(p / 0.121).x, sugar(turn(p, 0.7) / 0.187 + 0.3).x)); }
    if (side < 0.0 && p.y > CUTS.x && p.y < CUTS.y && fine > 0.0) {
        vec2 g = cutAt(p);
        if (g.x < 0.06) {
            vec4 k = forms(p / 0.61);
            float e = g.x + (0.0030 * k.w + 0.0022 * forms(p / 0.11).x) / cutGrow, u = clamp(1.0 - e * e / 0.000350, 0.0, 1.0);
            float lip = smoothstep(0.0145, 0.019, e) * smoothstep(0.040, 0.018, e);
            h += lip * (0.0030 + 0.006 * k.z + 0.003 * forms(p / 0.23).z) - 0.050 * min(cutGrow, 3.0) * pow(u, 0.40);
        }
    }
    // Dots: a fingertip in the snow, thousands of them.
    if (side < 0.0 && p.y > DOTS.x && p.y < DOTS.y && p.x > DOTS.z && p.x < DOTS.w && fine > 0.0) {
        vec2 c = vec2(0.15, 0.17), k = floor(p / c), q = p - (k + 0.5 + 0.16 * (hash2(k) - 0.5)) * c;
        if (k.y * c.y > DOTS.x + 0.01 && (k.y + 1.0) * c.y < DOTS.y - 0.01) { float e = length(q * vec2(1.0, 0.9)) + 0.002 * forms(p / 0.2).w, u = clamp(1.0 - e * e / 0.00036, 0.0, 1.0); h += 0.004 * smoothstep(0.016, 0.021, e) * smoothstep(0.04, 0.02, e) - 0.036 * pow(u, 0.45); }
    }
    return h;
}
float lean(float z) { return 0.065 * max(z, 0.0); }
float wallAt(vec3 p, float side, float fine) {
    float q = (side < 0.0 ? p.x + WX : WX - p.x) + lean(p.z);
    if (q > 0.45) return q - 0.30;
    vec4 c = textureLod(crest, vec2(p.y / LONG, 0.5), 0.0);
    float up = p.z - (side < 0.0 ? c.x : c.y);
    if (up > 0.7) return up - 0.3;
    // Far from the face, what is fine does not matter.
    float coarse = q - wallOf(p.yz, side).x;
    float f = coarse > 0.06 ? coarse - 0.03 : q - relief(p.yz, side, fine);
    // The crest is round and soft, and a lip of it hangs over.
    if (up < -0.6) return f;
    return smax(f - 0.10 * smoothstep(-0.55, -0.1, up) * (side < 0.0 ? c.z : c.w), up, 0.35);
}
// The road: wet black asphalt in two tracks, slush beside them, and lumps of snow at the foot of the walls: its height, its slush, how trodden it is, its water.
vec4 floorOf(vec2 p) { return floorT(vec2(p.x / ${FLOOR.wide.toFixed(3)} + 0.5, p.y / LONG)); }
float groundAt(vec2 p, float fine) { float h = floorOf(p).x; if (fine > 0.0) { vec4 d = forms(p / 0.11); h += fine * (0.0022 * d.x + 0.0030 * d.z); } return fine > 1.0 ? h + (fine - 1.0) * 0.0014 * sugar(p / 0.16).x : h; }
float solid(vec3 p, float fine) {
    float side = p.x < 0.0 ? -1.0 : 1.0, w = wallAt(p, side, fine), g = p.z > 0.75 ? p.z - 0.55 : p.z - groundAt(p.xy, fine);
    return min(w, g);
}
// A soft direction of the surface and a fine one. One loop, so that the compiler writes the wall one time.
void normals(vec3 p, float es, float en, float fine, out vec3 ns, out vec3 n) {
    ns = vec3(0.0); n = vec3(0.0);
    for (int i = 0; i < 8; i++) {
        vec3 d = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0);
        bool soft = i < 4;
        float w = solid(p + d * (soft ? es : en), soft ? 0.0 : fine);
        if (soft) ns += d * w; else n += d * w;
    }
    ns = normalize(ns); n = normalize(n);
}
// Where a ray meets the snow or the road. It starts where the open road ends.
float toSolid(Ray ray, float far, float fine) {
    float t = 0.0;
    vec3 o = ray.origin, d = ray.direction;
    if (d.z < -0.001) t = (o.z - 0.53) / -d.z; else t = far;
    if (abs(d.x) > 1e-4) t = min(t, (WX - 0.30 - sign(d.x) * o.x) / abs(d.x));
    t = max(t, 0.0);
    // Over the crests there is only sky.
    float w = 1.0, wide = 0.0;
    if (t >= far || (d.z > 0.0 && o.z + d.z * t > 4.9)) return far;
    for (int i = 0; i < 84; i++) {
        w = solid(o + d * t, fine); wide = footprint(t);
        if (w < max(0.0006, wide * 0.6)) return t;
        t += max(w * 0.75, max(0.0012, wide * 0.5));
        if (t > far || (d.z > 0.0 && o.z + d.z * t > 4.9)) return far;
    }
    // A ray that runs along a wall for too long ends on it, and one in the open does not.
    return w < wide * 10.0 + 0.02 ? t : far;
}
// The shadow of the wall at the right, which is between the sun and the road.
float openSky(vec3 p) {
    if (L.x < 0.01) return 1.0;
    float t = (WX + 0.15 - p.x) / L.x, z = p.z + L.z * t;
    if (t < 0.0) return 1.0;
    return smoothstep(-0.10, 0.10, z - topOf(p.y + L.y * t, 1.0) - 0.06);
}
float nearSun(vec3 p, vec3 n, float soft, int steps, float far) {
    float open = 1.0, t = 0.002 + 0.005 * random(8);
    for (int i = 0; i < steps; i++) {
        float d = solid(p + L * t, t < 0.12 ? 1.0 : 0.0);
        open = min(open, 0.5 + d / (2.0 * soft * t + 0.0016));
        if (open <= 0.0) return 0.0;
        t += max(d * 0.8, 0.0035 + 0.16 * t);
        if (t > far) break;
    }
    return clamp(open, 0.0, 1.0);
}
vec3 skyAt(vec3 d) {
    float h = max(d.z, 0.0), s = max(dot(d, L), 0.0);
    vec3 c = mix(SKYLOW, SKYHIGH, pow(smoothstep(0.0, 0.50, h), 0.55));
    c += SUNC * 0.4 * (0.16 * pow(s, 9.0) + 0.9 * pow(s, 90.0));
    // High thin cloud, and spindrift over the crests.
    vec2 q = d.xy / max(h + 0.12, 0.05);
    c += vec3(0.10, 0.115, 0.13) * smoothstep(0.10, 0.55, forms(q / 5.0).x + 0.6 * forms(q / vec2(1.4, 3.0)).w) * smoothstep(0.05, 0.4, h);
    return c;
}
`
