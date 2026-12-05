// The eight words that the machine is shown, spelled out: eight strips of paper that fall on the stone. The paper reads right.
import cut from '../data/cut.json'
import lowerJson from '../assets/sheets/lower.json'
import { print, type Glyph } from './page'
import { picture, type Cam } from './shop'
import { LOWER } from './stick'

export const SHOWN = (cut as unknown as { shots: string[] }).shots
if (SHOWN.length !== 8) throw new Error('the machine is shown eight words')
const EM = 0.86, GAP = 0.34, LEAD = 2
/** A word, letter by letter, with room between. */
const glyphs: Glyph[] = SHOWN.flatMap((word, row) => {
    const adv = (lowerJson as { adv: number[] }).adv, w = [...word].map((ch) => adv[ch.charCodeAt(0) - 97]! * EM), all = w.reduce((a, b) => a + b + GAP, -GAP)
    let x = -all / 2
    return [...word].map((ch, i) => { const g = { x: x + w[i]! / 2, row, letter: ch.charCodeAt(0) - 97, mark: 0 }; x += w[i]! + GAP; return g })
})
const rnd = (k: number, s: number) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v) }
/** falls: when each strip lies on the stone. */
export function proofs(name: string, o: { camera: Cam; falls: readonly number[]; samples?: number; day?: number; card?: number; spin?: number; tilt?: number; exposure?: number }) {
    const ink = print('strips', { glyphs, rows: 8, em: EM, measure: 11, lead: LEAD })
    const where = (t: number): [number, number, number, number][] => o.falls.map((at, k) => { const u = Math.max(0, (at - t) / 0.2), w = Math.max(0, 1 - (t - at) / 0.35); return [0.5 * (rnd(k, 1) - 0.5) - 0.6 * u, 4.75 - 1.36 * k + 0.1 * (rnd(k, 2) - 0.5) - 1.2 * u, 0.02 + 0.014 * k + 5.5 * u * u + (t > at ? 0.05 * w * w * Math.abs(Math.sin((t - at) * 26)) : 0), 0.035 * (rnd(k, 3) - 0.5) + 0.5 * u] })
    return picture(name, {
        reach: 0.5, samples: o.samples ?? 16, camera: o.camera, day: o.day ?? 3.2, card: o.card ?? 0.45, spin: o.spin ?? 0.24, tilt: o.tilt ?? 0.16, exposure: o.exposure ?? 1.1,
        uniforms: { strip: where }, textures: { low: LOWER.texture, strips: ink.texture },
        glsl: `${LOWER.glsl}${ink.glsl}
        vec3 toStrip(int k, vec3 p) { vec3 q = p - strip[k].xyz; q.xy = turn(q.xy, strip[k].w); return q; }
        float stripOf(int k, vec3 p) {
            vec3 q = toStrip(k, p); float z = q.z - 0.016 * pow(max(abs(q.x) - 3.4, 0.0), 2.0) - 0.02 * sin(q.x * 0.7 + float(k) * 2.0);
            float far = sdBox(vec3(q.xy, z), vec3(6.0, 0.62, 0.05)); if (far > 0.3) return far;
            return max(abs(z) - 0.010, sdRoundBox(q.xy, vec2(5.9, 0.555), 0.02) + 0.02 * W(vec3(q.xy * 3.0, float(k)))) * 0.85;
        }
        float block(vec3 p) { float d = 5.0; for (int k = 0; k < 8; k++) d = min(d, stripOf(k, p)); return d; }
        vec2 map(vec3 p) {
            vec2 m = vec2(sdRoundBox(p - vec3(0.0, -20.0, -1.0), vec3(60.0, 28.0, 1.0), 0.1), 20.0); m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 8.4, 0.3), vec3(60.0, 0.35, 1.0), 0.08), 21.0));
            for (int k = 0; k < 8; k++) m = near2(m, vec2(stripOf(k, p), float(k) + 1.0));
            return m;
        }
        vec3 extra(vec3 p, vec3 n) { return vec3(0.0); }
        vec3 plain(vec3 p, vec3 n, float id) { return (id < 9.5 ? vec3(0.7, 0.62, 0.46) : vec3(0.05)) * falling(p, vec3(0.0, 0.0, 1.0), 0.7, 0.7, 0.9); }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p; if (hit.id > 20.5) return brass(p, hit.n, hit.t, 0.3); if (hit.id > 10.0) return steel(p, hit.n, hit.t);
            int k = int(hit.id - 0.5); vec3 q = toStrip(k, p); Stuff m = paper(vec3(q.xy + float(k) * 7.0, 0.0), hit.n, hit.t);
            float d = strips_print(vec2(q.x, ${((8 - 1) / 2 * LEAD).toFixed(2)} - float(k) * ${LEAD.toFixed(2)} + q.y + 0.02)).x, f = footprint(hit.t) + 0.003, ink = smoothstep(f, -f, d + 0.012 * F(vec3(q.xy * 12.0, float(k))));
            ink *= 1.0 - 0.45 * smoothstep(0.30, 0.52, W2(vec3(q.xy * 23.0, float(k))) + 0.3 * W2(vec3(q.xy * 51.0, 0.3)));
            m.color = mix(m.color, vec3(0.013), ink); m.rough = mix(m.rough, 0.4, ink); return m;
        }`,
    })
}
