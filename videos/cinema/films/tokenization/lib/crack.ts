// One letter of Shan, whole, and the three pieces that it goes in as: each on a body of its own, with its number.
import { letters, registerFont } from 'vizmatic/stage'
import digitsJson from '../assets/sheets/digits.json'
import splinters from '../data/splinters.json'
import { picture, sheet, type Cam } from './shop'

const PADAUK = registerFont('padauk', { 400: new URL('../assets/fonts/Padauk-Regular.ttf', import.meta.url) })
const dig = sheet('dig', digitsJson)
/** The letter of the article, and the numbers of the pieces that have a byte of it. */
export const LETTER = (() => {
    const at = 115, ch = [...splinters.text][at]!, mine = splinters.pieces.map(([a, b], k) => [a!, b!, k] as const).filter(([a, b]) => Array.from({ length: b - a }, (_, i) => splinters.owner[a + i]).includes(at))
    return { ch, ids: mine.map(([, , k]) => splinters.ids[k]!) }
})()
if (LETTER.ids.join() !== '86089,223,114') throw new Error(`the letter: ${LETTER.ids.join()}`)
/** So high that the letter is as wide as the three bodies: each byte has a third of it. */
const SIZE = 5.9
type N = number | ((t: number) => number)
export function crack(name: string, o: { camera: Cam; /** 0 whole, 1 in three */ open: N; /** how much the cracks show before that */ line: N; samples?: number }) {
    return picture(name, {
        reach: 0.6, samples: o.samples ?? 16, camera: o.camera, day: 3.4, card: 0.8, back: 0.06, bulb: 2.4, lampAt: [4, 50, 46], tilt: 0.16, spin: 0.2, exposure: 1.1,
        uniforms: { open_: o.open, line: o.line, ids: LETTER.ids }, textures: { dig: dig.texture, kha: letters(LETTER.ch, { font: PADAUK, size: SIZE, fat: 0.05 }) },
        glsl: `${dig.glsl}
        const float HI = 2.34, REL = 0.20, WX = 0.80, DEEP = 2.15;
        float number_(float n, vec2 u) { float count = n > 9999.5 ? 5.0 : n > 999.5 ? 4.0 : n > 99.5 ? 3.0 : 2.0, c = floor(u.x / 0.62 + count * 0.5); if (c < 0.0 || c > count - 0.5) return 0.4; float d = floor(mod(n / pow(10.0, count - 1.0 - c) + 0.0001, 10.0)); return dig_at(d, vec2(u.x - (c + 0.5 - count * 0.5) * 0.62, u.y)); }
        float shift(float j) { return j * 1.28 * open_; }
        // The body that a place is in, and the place in it. The break follows a rough line.
        vec4 bodyAt(vec3 p) {
            float best = 1e3, id = 0.0; for (float j = -1.0; j < 1.5; j += 1.0) { float x = p.x - shift(j), e = abs(x - j * 2.0 * WX) - WX; if (e < best) { best = e; id = j; } }
            vec3 q = vec3(p.x - shift(id), p.y, p.z); q.xy = turn(q.xy - vec2(id * 2.0 * WX, 0.0), 0.06 * id * open_) + vec2(id * 2.0 * WX, 0.0); return vec4(q, id);
        }
        float rough_(vec3 q) { return (0.05 * W(vec3(q.yz * 2.2, 1.0)) + 0.03 * W(vec3(q.yz * 6.0, 2.0))); }
        float faceOf(vec3 q) { return kha(vec2(q.x, -q.y)); }
        float threeOf(vec3 p) {
            float far = sdBox(p - vec3(0.0, 0.0, 1.2), vec3(3.0 * WX + 1.5 * open_ + 0.1, DEEP + 0.2, 1.3)); if (far > 0.5) return far;
            vec4 b = bodyAt(p); vec3 q = b.xyz; float j = b.w, l = j < -0.5 ? -3.0 * WX : j * 2.0 * WX - WX + rough_(q), r = j > 0.5 ? 3.0 * WX : j * 2.0 * WX + WX + rough_(q);
            // Inside of the whole, the cracks are only a hair.
            float gap = 0.012 * line + 0.02 * open_; l += gap; r -= gap;
            float dx = max(l - q.x, q.x - r), body = max(max(dx, abs(q.y) - DEEP), max(q.z - HI + REL, -q.z));
            body = max(body, -(length(vec2(q.y + DEEP, q.z - 0.62)) - 0.10)); body = max(body, -(length(vec2(q.y + DEEP, q.z - 0.92)) - 0.10));
            if (q.z > HI - REL - 0.1) body = min(body, max(smax((faceOf(q) - 0.26 * (HI - q.z)) * 0.92, q.z - HI, 0.018), dx));
            return body * 0.82;
        }
        float block(vec3 p) { return sdBox(p - vec3(0.0, 0.0, 1.17), vec3(3.0 * WX + 1.28 * open_, DEEP, 1.17)); }
        vec2 map(vec3 p) {
            vec2 m = vec2(threeOf(p), 1.0); m = near2(m, vec2(sdRoundBox(p - vec3(0.0, -12.0, -1.0), vec3(70.0, 26.0, 1.0), 0.15), 3.0));
            m = near2(m, vec2(sdRoundBox(p - vec3(0.0, 14.5, 0.3), vec3(70.0, 0.35, 1.0), 0.08), 4.0)); return m;
        }
        vec3 extra(vec3 p, vec3 n) { return vec3(0.0); }
        vec3 plain(vec3 p, vec3 n, float id) { vec3 e = falling(p, n, 0.7, 0.7, 0.8); return (id < 1.5 ? vec3(0.16) : vec3(0.06)) * e; }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p; if (hit.id > 3.5) return brass(p, hit.n, hit.t, 0.3); if (hit.id > 1.5) return steel(p, hit.n, hit.t);
            vec4 b = bodyAt(p); vec3 q = b.xyz; float j = b.w, w = faceOf(q), face = smoothstep(0.014, -0.006, w) * smoothstep(HI - 0.06, HI - 0.02, q.z), top = smoothstep(HI - REL - 0.05, HI - REL + 0.01, q.z);
            float inner = step(0.7, abs(hit.n.x)) * step(abs(abs(q.x) - WX), 0.16), edge = smoothstep(0.08, 0.01, min(abs(abs(q.y) - DEEP), abs(q.x - sign(q.x) * 3.0 * WX))) * step(0.6, hit.n.z);
            float ink = smoothstep(0.16, 0.0, w) * top * (1.0 - face) * 0.8;
            Stuff m = lead(q * 1.0 + 5.0, hit.n, hit.t, clamp(max(face, 0.7 * edge), 0.0, 1.0), ink * (1.0 - inner), abs(hit.n.z) > 0.6 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0), 4.0 + j);
            // A fresh break is bright and full of crystals.
            if (inner > 0.5) { vec4 c = V(q * 1.7); m.color = mix(vec3(0.42), vec3(0.80, 0.79, 0.77), smoothstep(-0.2, 0.4, c.g)); m.rough = 0.34 + 0.2 * c.r; m.metal = 1.0; m.n = bump(m.n, q * 26.0, 0.5); }
            if (hit.n.y < -0.6 && open_ > 0.02) { float k = 0.42; vec2 u = vec2(q.x - j * 2.0 * WX, q.z - 1.55) / k; float d = number_(ids[int(j + 1.5)], u) * k, f = footprint(hit.t), in_ = smoothstep(f, -f, d) * smoothstep(0.0, 0.5, open_); m.color = mix(m.color, vec3(0.011), in_ * 0.92); m.metal *= 1.0 - 0.8 * in_; m.rough = mix(m.rough, 0.6, in_); }
            return m;
        }`,
    })
}
