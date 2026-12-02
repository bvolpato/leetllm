// A page of print: rows of letters on paper, each at its own place. Some letters can burn: the paper reads right.
import lowerJson from '../assets/sheets/lower.json'
import { numbers } from 'vizmatic/stage'
import { picture, type Cam, type Picture } from './shop'
import { LOWER } from './stick'

type N = number | ((t: number) => number)
export interface Glyph { x: number; row: number; letter: number; mark: number }
/** Lines of a text, of equal width. Each letter has a mark, which the picture gives a meaning. */
export function setLines(text: string, columns: number, em: number, markOf: (i: number) => number, measure: number) {
    const adv = (lowerJson as { adv: number[] }).adv, width = (w: string) => [...w].reduce((a, ch) => a + adv[ch.charCodeAt(0) - 97]! * em, 0)
    const words = text.split(' '), out: Glyph[] = []
    let row = 0, at = 0, k = 0
    while (k < words.length) {
        let n = 0, wide = 0
        while (k + n < words.length && wide + width(words[k + n]!) + (n ? n * 0.22 * em : 0) <= measure) { wide += width(words[k + n]!); n++ }
        n = Math.max(1, n)
        const space = k + n >= words.length || n === 1 ? 0.28 * em : (measure - wide) / (n - 1)
        let x = -measure / 2
        for (let j = 0; j < n; j++) { for (const ch of words[k + j]!) { const l = ch.charCodeAt(0) - 97, w = adv[l]! * em; out.push({ x: x + w / 2, row, letter: l, mark: markOf(at) }); x += w; at++ } at++; x += space }
        k += n; row++
    }
    return { glyphs: out, rows: row }
}
/** Rows of letters as a texture, and `NAME_print(p)`: the distance to the nearest letter, its mark, its x and its row. Needs LOWER. */
export function print(name: string, { glyphs, rows, em, measure, lead }: { glyphs: Glyph[]; rows: number; em: number; measure: number; lead: number }) {
    const W = Math.ceil(measure / (em * 0.11)), cells = new Float32Array(W * rows * 4).fill(-9), top = (rows - 1) / 2 * lead
    for (const g of glyphs) { const w = (lowerJson as { adv: number[] }).adv[g.letter]! * em; for (let i = Math.max(0, Math.floor((g.x - w / 2 + measure / 2) / measure * W)); i <= Math.min(W - 1, Math.floor((g.x + w / 2 + measure / 2) / measure * W)); i++) { const mid = (i + 0.5) / W * measure - measure / 2, at = (g.row * W + i) * 4; if (cells[at]! < -8 || Math.abs(mid - g.x) < Math.abs(mid - cells[at + 1]!)) cells.set([g.letter, g.x, g.mark, 0], at) } }
    return {
        texture: numbers(cells, { size: [W, rows], channels: 4, smooth: false }),
        glsl: `
        vec4 ${name}_print(vec2 p) {
            float row = floor((${top.toFixed(3)} - p.y) / ${lead.toFixed(3)} + 0.5); vec4 best = vec4(1.0, 0.0, 0.0, 0.0); if (row < 0.0 || row > ${(rows - 1).toFixed(1)}) return best;
            float y = p.y - (${top.toFixed(3)} - row * ${lead.toFixed(3)}), i = floor((p.x + ${(measure / 2).toFixed(3)}) / ${measure.toFixed(3)} * ${W}.0), k = ${em.toFixed(4)} / 0.762;
            for (float j = -1.0; j < 1.5; j += 1.0) { float c = i + j; if (c < 0.0 || c > ${(W - 1).toFixed(1)}) continue; vec4 g = texelFetch(${name}, ivec2(int(c), int(row)), 0); if (g.x < -1.0) continue; float d = low_at(g.x, vec2(p.x - g.y, y) / k) * k; if (d < best.x) best = vec4(d, g.z, g.y, row); }
            return best;
        }`,
    }
}
export interface PagePicture extends Omit<Picture, 'glsl' | 'camera'> {
    camera: Cam
    glyphs: Glyph[]; rows: number; em: number; measure: number; lead: number
    /** how hot a marked letter is. The mark is in `mark`, and its place on the page is `at`. */
    hotOf: string
    /** more print: a distance */
    more?: string
    map?: string; stuff?: string; before?: string
    curl?: N
}
export function page(name: string, o: PagePicture) {
    const W = Math.ceil(o.measure / (o.em * 0.11)), cells = new Float32Array(W * o.rows * 4).fill(-9)
    for (const g of o.glyphs) { const w = (lowerJson as { adv: number[] }).adv[g.letter]! * o.em; for (let i = Math.max(0, Math.floor((g.x - w / 2 + o.measure / 2) / o.measure * W)); i <= Math.min(W - 1, Math.floor((g.x + w / 2 + o.measure / 2) / o.measure * W)); i++) { const mid = (i + 0.5) / W * o.measure - o.measure / 2, at = (g.row * W + i) * 4; if (cells[at]! < -8 || Math.abs(mid - g.x) < Math.abs(mid - cells[at + 1]!)) cells.set([g.letter, g.x, g.mark, 0], at) } }
    const top = (o.rows - 1) / 2 * o.lead
    return picture(name, {
        reach: 0.5, ...o, uniforms: { curl: o.curl ?? 0, ...o.uniforms },
        textures: { low: LOWER.texture, cells: numbers(cells, { size: [W, o.rows], channels: 4, smooth: false }), ...o.textures },
        glsl: `${LOWER.glsl}
        const float CELLS = ${W}.0, ROWS = ${o.rows}.0, EM = ${o.em.toFixed(4)}, MEASURE = ${o.measure.toFixed(3)}, LEAD = ${o.lead.toFixed(3)}, TOPROW = ${top.toFixed(3)};
        float letterAt(float k, vec2 u) { return low_at(k, u / (EM / 0.762)) * (EM / 0.762); }
        // The print: the distance to the nearest letter, and its mark and place.
        vec4 printAt(vec2 p) {
            float row = floor((TOPROW - p.y) / LEAD + 0.5); vec4 best = vec4(1.0, 0.0, 0.0, 0.0); if (row < 0.0 || row > ${(o.rows - 1).toFixed(1)}) return best;
            float y = p.y - (TOPROW - row * LEAD), i = floor((p.x + MEASURE * 0.5) / MEASURE * ${W}.0);
            for (float k = -1.0; k < 1.5; k += 1.0) { float c = i + k; if (c < 0.0 || c > ${(W - 1).toFixed(1)}) continue; vec4 g = texelFetch(cells, ivec2(int(c), int(row)), 0); if (g.x < -1.0) continue; float d = letterAt(g.x, vec2(p.x - g.y, y)); if (d < best.x) best = vec4(d, g.z, g.y, row); }
            return best;
        }
        float hotOf(float mark, vec2 at) { ${o.hotOf} }
        ${o.before ?? ''}
        float sheetZ(vec2 p) { return 0.06 + 0.03 * sin(p.x * 0.35) * sin(p.y * 0.5 + 1.0) + curl * 0.010 * pow(max(0.0, abs(p.x) - 6.0), 2.0); }
        float block(vec3 p) { return p.z + 1.0; }
        vec2 map(vec3 p) {
            vec2 m = vec2(p.z > 1.5 ? p.z - 1.0 : (p.z - sheetZ(p.xy)) * 0.9, 2.0);
            ${o.map ?? ''}
            return m;
        }
        vec3 extra(vec3 p, vec3 n) { return vec3(0.0); }
        vec3 plain(vec3 p, vec3 n, float id) { return vec3(0.6, 0.52, 0.38) * falling(p, vec3(0.0, 0.0, 1.0), 0.7, 0.7, 1.0); }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p;
            ${o.stuff ?? ''}
            Stuff m = paper(vec3(p.xy, 0.0), hit.n, hit.t);
            vec4 g = printAt(p.xy); float d = g.x; ${o.more ?? ''}
            float f = footprint(hit.t) + 0.004, k = smoothstep(f, -f, d + 0.010 * F(vec3(p.xy * 12.0, 0.0))), hot = hotOf(g.y, vec2(g.z, g.w));
            k *= 1.0 - 0.35 * smoothstep(0.30, 0.52, W2(vec3(p.xy * 23.0, 0.0)) + 0.3 * W2(vec3(p.xy * 51.0, 0.3)));
            m.color = mix(m.color, vec3(0.017, 0.016, 0.0155), k); m.rough = mix(m.rough, 0.5, k);
            // Scorch around what burns, and fire in it.
            float sc = 0.0; { float rw = floor((TOPROW - p.y) / LEAD + 0.5), yy = (p.y - (TOPROW - rw * LEAD)) / (0.46 * EM), ci = floor((p.x + MEASURE * 0.5) / MEASURE * CELLS);
                if (rw >= 0.0 && rw < ROWS) for (float q = -8.0; q < 8.5; q += 2.0) { float cc = ci + q; if (cc < 0.0 || cc > CELLS - 1.0) continue; vec4 gg = texelFetch(cells, ivec2(int(cc), int(rw)), 0); if (gg.x < -1.0) continue; float hh = hotOf(gg.z, vec2(gg.y, rw)); if (hh > 0.02) { vec2 e = vec2((p.x - gg.y) / (0.42 * EM), yy); sc = max(sc, min(hh, 1.0) * exp(-dot(e, e))); } } }
            m.color = mix(m.color, vec3(0.050, 0.022, 0.010), clamp(sc * 1.2, 0.0, 1.0) * (1.0 - k));
            m.glow = glowOf(hot * (0.86 + 0.25 * W(vec3(p.xy * 5.0, time)))) * k * 2.2 + vec3(1.0, 0.20, 0.02) * 0.14 * sc * (1.0 - k);
            return m;
        }`,
    })
}
