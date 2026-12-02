// What was counted: a pile of a hundred sheets, and beside it a small case of our own that fills from it. One sheet can slide out, and its lines glow.
// 400,000 characters are a hundred sheets of 4,000. The top sheet has words of the pile (text8), and the one sheet has lines of its Shan part.
import riversJson from '../assets/sheets/rivers.json'
import smallJson from '../assets/sheets/small.json'
import pileJson from '../data/pile.json'
import { numbers } from 'vizmatic/stage'
import { PAGES } from './data'
import { grid } from './grid'
import { print, setLines } from './page'
import { sheet, type Cam } from './shop'
import { LOWER } from './stick'

const SMALL = sheet('eng', smallJson), RIV = riversJson as { w: number; h: number; reach: number; data: string; lead: number; rows: number }
const rivers = (() => { const b = Uint8Array.from(atob(RIV.data), (c) => c.charCodeAt(0)); return numbers(Float32Array.from(b, (v) => -(v - 128) / 127 * RIV.reach), { size: [RIV.w, RIV.h] }) })()
const L = setLines(pileJson.text, 0, 0.36, () => 0, 7.4), TOP = { ...L, em: 0.36, measure: 7.4, lead: 0.60 }
if (pileJson.sheets !== 100 || pileJson.characters !== 400000 || pileJson.sheet !== 4000) throw new Error('a hundred sheets')
type N = number | ((t: number) => number)
export const STACK = [-13.4, 1.4] as const
export function pile(name: string, o: { camera: Cam; /** how many pieces are in the case, 0 to 40 */ filled: N; /** how far the one sheet is out, in centimeters */ out: N; /** how much its lines glow */ lit: N; samples?: number; day?: number; exposure?: N }) {
    const num = (v: N, t: number) => (typeof v === 'function' ? v(t) : v), ink = print('albedo', TOP), rows = Math.min(L.rows, 17)
    void rows
    return grid(name, {
        sheet: SMALL, face: 'eng', columns: 5, rows: 8, cell: [2.75, 1.42], half: [1.22, 0.60], scale: 1.12, wood: true, edge: 11, samples: o.samples ?? 16, camera: o.camera, day: o.day ?? 2.6, card: 0.4, fire: 5.5, tilt: 0.14, spin: 0.16, back: 0.03, exposure: o.exposure ?? 1.1, reachUp: 2.2,
        state: (t) => { const a = new Float32Array(160), n = num(o.filled, t); for (let i = 0; i < 40; i++) { const u = Math.max(0, Math.min(1, n - (i * 7) % 40)); a.set([u > 0.001 ? 1 : 0, 0, 0, 0.1 + 2.0 * (1 - u) * (1 - u)], i * 4) } return a },
        uniforms: { pulled: o.out, glow_: o.lit }, textures: { low: LOWER.texture, albedo: ink.texture, riv: rivers },
        before: `${LOWER.glsl}${ink.glsl}
        const vec2 STACK = vec2(${STACK[0].toFixed(2)}, ${STACK[1].toFixed(2)}), PAGE = vec2(4.5, 5.6); const float SHEET = 0.046, TOPZ = 4.6, ONE = ${(99 - PAGES.shan_page).toFixed(1)};
        float rivAt(vec2 u) { float k = 0.82 / ${RIV.lead}.0; vec2 px = vec2(u.x / k + ${RIV.w / 2}.0, -u.y / k); if (px.x < 4.0 || px.y < 4.0 || px.x > ${RIV.w - 4}.0 || px.y > ${RIV.h - 4}.0) return 1.0; return riv(px / vec2(${RIV.w}.0, ${RIV.h}.0)) * k; }
        float stackOf(vec3 p) {
            vec3 q = vec3(p.xy - STACK, p.z); float far = sdBox(q - vec3(0.0, 0.0, 0.5 * TOPZ), vec3(PAGE + 0.15, 0.5 * TOPZ)); if (far > 0.5) return far;
            float i = floor(clamp(q.z, 0.0, TOPZ - 0.001) / SHEET); vec2 h = hash2(vec2(i, 3.0)) - 0.5; vec2 u = turn(q.xy, 0.030 * h.x) - 0.13 * h;
            return max(sdBox(u, PAGE), q.z - TOPZ - 0.02 * sin(q.x * 0.6) * sin(q.y * 0.5)) * 0.65;
        }
        // The one sheet: it slides to us, level where the pile holds it, and it bends where nothing does.
        vec3 toOne(vec3 p) { vec3 q = vec3(p.xy - STACK, p.z - (ONE + 0.5) * SHEET); float free = clamp(-PAGE.y - q.y, 0.0, pulled); q.y += pulled; q.z += 0.030 * free * free; return q; }
        float oneOf(vec3 p) { vec3 q = toOne(p); float far = sdBox(q, vec3(PAGE, 0.06)); if (far > 0.4) return far * 0.72; return max(abs(q.z) - 0.018, sdBox(q.xy, PAGE) + 0.01 * W(vec3(q.xy * 3.0, 0.0))) * 0.8; }
        `,
        map: `m = near2(m, vec2(stackOf(p), 11.0)); if (pulled > 0.01) m = near2(m, vec2(oneOf(p), 12.0));`,
        block: `d = min(d, stackOf(p)); if (pulled > 0.3) d = min(d, oneOf(p));`,
        stuff: `
            if (hit.id > 11.5) {
                vec3 q = toOne(p); Stuff m = paper(vec3(q.xy, 0.0), hit.n, hit.t); float d = rivAt(q.xy - vec2(0.0, 1.35)), f = footprint(hit.t) + 0.003, k = smoothstep(f, -f, d);
                float near_ = smoothstep(0.082, 0.0, d); m.color = mix(m.color, vec3(0.05, 0.022, 0.010), 0.75 * glow_ * near_ * near_ * (1.0 - k)); m.color = mix(m.color, vec3(0.016), k);
                // The glow of all lines together, with no edge.
                vec2 g = (q.xy - vec2(0.0, -0.9)) / vec2(4.6, 3.6); m.glow = k * glowOf(1.05 * glow_ * (0.88 + 0.24 * W(vec3(p.xy * 3.0, time)))) * 2.2 + vec3(1.0, 0.22, 0.025) * glow_ * (0.075 * exp(-dot(g, g) * 1.6) + 0.08 * near_) * (1.0 - k); return m;
            }
            if (hit.id > 10.5) {
                vec2 u = p.xy - STACK; float i = floor(clamp(p.z, 0.0, TOPZ - 0.001) / SHEET); bool top = hit.n.z > 0.75 && p.z > TOPZ - 0.06; Stuff m = paper(top ? vec3(u, 0.0) : vec3(u.x + u.y, p.z * 3.0, i), hit.n, hit.t);
                if (top) { float d = albedo_print(u - vec2(0.0, 0.2)).x, f = footprint(hit.t) + 0.002, k = smoothstep(f, -f, d); m.color = mix(m.color, vec3(0.016), k); return m; }
                // The edges: each sheet has its own tone, and the one sheet glows.
                float fz = fract(p.z / SHEET), seam = smoothstep(0.30, 0.05, min(fz, 1.0 - fz)) * smoothstep(0.03, 0.012, footprint(hit.t)); m.color *= (0.72 + 0.36 * hash(i + 7.0)) * (1.0 - 0.55 * seam);
                float e1 = (p.z - (ONE + 0.5) * SHEET) / (0.5 * SHEET + 0.4 * footprint(hit.t)), one = exp(-e1 * e1); m.glow = vec3(1.0, 0.30, 0.04) * glow_ * (2.6 * one * step(pulled, 0.4) + 0.22 * exp(-abs(p.z - (ONE + 0.5) * SHEET) * 2.2)) ; return m;
            }`,
    })
}
