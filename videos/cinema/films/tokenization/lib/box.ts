// The numbering box of the printers: six brass wheels in a steel body. It is the only thing that the machine reads, and it counts the castings.
import digitsJson from '../assets/sheets/digits.json'
import { letters } from 'vizmatic/stage'
import { type Cam, CASLON, picture, sheet, type Picture } from './shop'

export const DIG = sheet('dig', digitsJson)
/** The six wheels of a number that counts: a wheel turns while the one at its right goes from 9 to 0. */
export function counting(n: number): number[] {
    return Array.from({ length: 6 }, (_, i) => { const p = Math.pow(10, 5 - i), v = n / p, w = Math.floor(v), f = v - w, edge = i === 5 ? 1 : 0.1; return (w % 10) + (f > 1 - edge ? (f - 1 + edge) / edge : 0) })
}
export const BOX = `
const float WR = 0.86, PHI = 1.02;
float wheelsOf(vec3 q) { float x = clamp(floor(q.x / 0.80 + 0.5) , -2.5, 2.5); x = clamp(floor(q.x / 0.80) + 0.5, -2.5, 2.5); vec3 w = vec3(q.x - x * 0.80, q.y, q.z - 1.62); float r = length(w.yz); return max(r - WR + 0.015 * smoothstep(0.30, 0.36, abs(w.x)), abs(w.x) - 0.365); }
float boxOf(vec3 q) {
    float far = sdBox(q - vec3(0.0, 0.0, 1.35), vec3(3.9, 1.7, 1.5)); if (far > 0.5) return far;
    float d = sdRoundBox(q - vec3(0.0, 0.0, 0.98), vec3(3.25, 1.28, 0.98), 0.10);
    d = max(d, -sdRoundBox(q - vec3(0.0, -0.10, 1.9), vec3(2.46, 0.98, 1.5), 0.05));
    d = min(d, max(sdRoundBox(q - vec3(0.0, -1.05, 1.16), vec3(2.6, 0.10, 0.62), 0.04), -1e3));
    // The cover of the wheels has a slot for one row of digits.
    vec2 w = vec2(q.y, q.z - 1.62); float e1 = -w.x * cos(PHI) + w.y * sin(PHI), e2 = w.x * sin(PHI) + w.y * cos(PHI), cov = max(abs(length(w) - WR - 0.075) - 0.035, abs(q.x) - 2.52); d = min(d, max(cov, -sdBox(vec2(e1 - 1.0, e2), vec2(0.6, 0.30))));
    // Screws, and the spring arm at the side.
    vec3 s = vec3(abs(q.x) - 2.86, q.y, q.z - 1.96); d = min(d, sdCylinder(s, 0.20, 0.06)); d = max(d, -sdBox(s - vec3(0.0, 0.0, 0.07), vec3(0.18, 0.03, 0.04)));
    d = min(d, sdCapsule(q, vec3(3.3, 0.3, 1.7), vec3(3.75, -0.6, 1.0), 0.10));
    return d;
}
Stuff wheelStuff(Hit hit, vec3 q) {
    float x = clamp(floor(q.x / 0.80) + 0.5, -2.5, 2.5); int k = int(x + 2.5); vec3 w = vec3(q.x - x * 0.80, q.y, q.z - 1.62);
    Stuff m = brass(vec3(w.x, atan(w.z, -w.y) * WR + float(k) * 3.0, float(k) * 1.7), hit.n, hit.t, 0.9); m.rough = max(m.rough, 0.36); m.metal = 0.75;
    if (abs(w.x) < 0.35) {
        float a = wheels[k] + (atan(w.z, -w.y) - PHI) / 0.6283185, i = floor(a + 0.5), n = mod(i, 10.0); vec2 u = vec2(w.x, (a - i) * 0.6283185 * WR) / 0.50; float d = dig_at(n, u) * 0.50, f = footprint(hit.t);
        float in_ = smoothstep(f, -f, d); m.color = mix(m.color, vec3(0.012, 0.010, 0.009), in_ * 0.95); m.metal *= 1.0 - 0.85 * in_; m.rough = mix(m.rough, 0.55, in_);
        // The groove between two digits.
        float g = smoothstep(0.46, 0.5, abs(a - i)); m.color *= 1.0 - 0.6 * g;
    } else m.color *= 0.4;
    return m;
}
`
export interface BoxPicture extends Omit<Picture, 'glsl' | 'camera'> { camera: Cam; wheels: (t: number) => number[]; before?: string; map?: string; stuff?: string; plain?: string; block?: string; extra?: string; plate?: string; at?: [number, number, number] }
export function box(name: string, o: BoxPicture) {
    return picture(name, {
        reach: 0.7, ...o,
        uniforms: { wheels: (t: number) => new Float32Array(o.wheels(t)), ...o.uniforms }, textures: { dig: DIG.texture, ...(o.plate ? { plate: letters(o.plate, { font: CASLON, weight: 700, size: 0.34, tracking: 0.22 }) } : {}), ...o.textures },
        glsl: `${DIG.glsl}${BOX}${o.before ?? ''}
        const float PLATEZ = ${(o.at && o.at[2] < 0) || !o.at ? '0.32' : '0.72'};
        const vec3 BOXAT = vec3(${(o.at ?? [0, 0, 0]).map((v) => v.toFixed(2)).join(', ')});
        float block(vec3 p) { float d = min(boxOf(p - BOXAT), wheelsOf(p - BOXAT)); ${o.block ?? ''} return d; }
        vec2 map(vec3 p) {
            vec2 m = vec2(boxOf(p - BOXAT) * 0.95, 1.0);
            m = near2(m, vec2(wheelsOf(p - BOXAT), 2.0));
            if (BOXAT.z > 0.1) m = near2(m, vec2(sdRoundBox(p - vec3(BOXAT.xy, BOXAT.z * 0.5), vec3(4.2, 1.8, BOXAT.z * 0.5), 0.05), 5.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, -12.0, -1.0), vec3(70.0, 26.0, 1.0), 0.15), 3.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 14.5, 0.3), vec3(70.0, 0.35, 1.0), 0.08), 4.0));
            ${o.map ?? ''}
            return m;
        }
        vec3 extra(vec3 p, vec3 n) { ${o.extra ?? 'return vec3(0.0);'} }
        vec3 plain(vec3 p, vec3 n, float id) { vec3 e = falling(p, n, 0.7, 0.7, 0.8); ${o.plain ?? ''} return (id < 1.5 ? vec3(0.06) : id < 2.5 ? vec3(0.45, 0.29, 0.11) : vec3(0.11)) * e; }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p;
            if (hit.id < 2.5) p -= BOXAT;
            if (hit.id < 1.5) { Stuff m = iron(p, hit.n, hit.t); m.color = mix(m.color, vec3(0.20, 0.195, 0.19), 0.65); float e = smoothstep(0.10, 0.0, abs(sdBox(p - vec3(0.0, 0.0, 0.98), vec3(3.2, 1.23, 0.93)))); m.rough = 0.84 + 0.06 * F(p * 2.0);
                ${o.plate ? 'if (hit.n.y < -0.6) { float w = plate(p.xz - vec2(0.0, PLATEZ)), f = footprint(hit.t), k = smoothstep(f, -f, w); m.color = mix(m.color, vec3(0.72, 0.50, 0.20), k); m.metal = mix(m.metal, 1.0, k); m.rough = mix(m.rough, 0.25, k); }' : ''}
                return m; }
            if (hit.id < 2.5) return wheelStuff(hit, p);
            if (hit.id < 3.5) return steel(p, hit.n, hit.t);
            if (hit.id < 4.5) return brass(p, hit.n, hit.t, 0.3);
            ${o.stuff ?? ''}
            return oak(p, hit.n, hit.t, 1.0);
        }`,
    })
}
