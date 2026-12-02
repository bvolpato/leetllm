// All of Macbeth around a bell: 114,688 places, 512 around and 224 down, one for each byte that the model keeps of "Hello".
import { group, letters, numbers, rect, text } from 'vizmatic/stage'
import macbeth from '../data/macbeth.json'
import facts from '../data/facts.json'

const COLS = 512, ROWS = 224, PLACES = facts.size.bytes_per_word
if (PLACES !== COLS * ROWS || macbeth.text.length !== facts.size.macbeth_bytes.mit) throw new Error('Macbeth does not fit')
const codes = new Float32Array(PLACES)
for (let i = 0; i < macbeth.text.length; i++) { const c = macbeth.text.charCodeAt(i); codes[i] = c >= 33 && c < 127 ? c - 32 : 0 }
/** The turn of the bell that brings a phrase to the front, and its height. */
export function phrase(words: string) {
    const i = macbeth.text.indexOf(words)
    if (i < 0) throw new Error(`Macbeth has no ${words}`)
    const row = Math.floor(i / COLS), col = i % COLS + words.length / 2
    return { th: (col / COLS - 0.5) * Math.PI * 2, z: 0.90 - 0.84 * (row + 0.5) / ROWS }
}
export function macbethParts() {
    const cells = Array.from({ length: 95 }, (_, k) => text(String.fromCharCode(32 + k), { font: 'mono', weight: 700, size: 92 }).at((k % 16) * 100 + 50, Math.floor(k / 16) * 130 + 65)).filter((_, k) => k > 0)
    const corner = (x: number, y: number) => rect(1, 1, { fill: '#fff', stroke: null }).at(x, y)
    return {
        textures: { codes: numbers(codes, { size: [COLS, ROWS], smooth: false }), atlas: letters(group(...cells, corner(0.5, 0.5), corner(1599.5, 779.5)), { size: 6 * 1.3, detail: 2048 }) },
        before: `
        // Less than 0 in the letters of the play, at a place around the bell.
        float play(float th, float z) {
            float u = fract(th / 6.2831853 + 0.5) * ${COLS}.0, v = (0.90 - z) / 0.84 * ${ROWS}.0;
            if (v < 0.0 || v >= ${ROWS}.0) return 1.0;
            float c = texelFetch(codes, ivec2(int(u), int(v)), 0).x; if (c < 0.5) return 1.0;
            vec2 f = vec2(fract(u), fract(v)); f.x = (f.x - 0.5) * 0.92 + 0.5;
            vec2 k = vec2(mod(c, 16.0), floor(c / 16.0));
            return atlas(vec2(k.x + f.x - 8.0, 3.9 - (k.y + f.y) * 1.3));
        }`,
        surface: `
        if (hit.id < 1.5 && length(q.xy) > bellR(q.z) - 0.02 && w > 0.012) {
            float th2 = atan(q.x, -q.y), d0 = play(th2, q.z), ink = smoothstep(0.03, -0.05, d0);
            float fine = smoothstep(2.0, 0.5, hit.t);
            glow = glow * mix(1.0, 0.25, 0.8) + glowOf(clamp(written * (0.80 + 0.25 * fbm(q * 5.0, 3)), 0.0, 1.0)) * ink * mix(1.0, 1.2, fine);
            s.color *= 1.0 - 0.6 * ink;
        }`,
    }
}
