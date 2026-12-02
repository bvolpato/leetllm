// A tray, a case or a forme: many pieces in rows and columns, their faces up. Each has a state: there, hot, dusty, and how high it is.
import { numbers } from 'vizmatic/stage'
import { picture, type Cam, type Picture } from './shop'

export interface Grid extends Omit<Picture, 'glsl' | 'camera'> {
    camera: Cam
    sheet: { texture: unknown; glsl: string }
    /** the name of the sheet in the GLSL */
    face: string
    columns: number; rows: number
    /** the size of a place, half of a piece, and how many centimeters a cell of the sheet is high */
    cell: [number, number]; half: [number, number]; scale: number
    /** for each piece: 1 when it is there, how hot, how dusty, and how far up it is */
    state: (t: number) => Float32Array
    /** wooden walls between the pieces */
    wood?: boolean
    /** the feet are up: the sheet is stamped in them, and reads right */
    feet?: boolean
    /** a mark for the piece that gets other GLSL: \`m\`, \`s\` (its state), \`i\`, \`w\` (the distance to its face) */
    look?: string
    map?: string; stuff?: string; before?: string; block?: string; reachUp?: number
    /** where the bench ends, behind */
    edge?: number
}
export function grid(name: string, o: Grid) {
    const [cx, cy] = o.cell, still = o.state.length === 0
    const at = (t: number) => numbers(o.state(t), { size: [o.columns, o.rows], channels: 4, smooth: false })
    return picture(name, {
        reach: 0.6, ...o,
        textures: { [o.face]: o.sheet.texture, states: still ? at(0) : at, ...o.textures },
        glsl: `${o.sheet.glsl}
        const float HI = 2.34, REL = 0.14; const vec2 CELL = vec2(${cx.toFixed(3)}, ${cy.toFixed(3)}), HALF = vec2(${o.half.map((v) => v.toFixed(3)).join(', ')}), COUNT = vec2(${o.columns}.0, ${o.rows}.0); const float EDGE = ${(o.edge ?? cy * o.rows * 0.5 + 3).toFixed(2)};
        // Row 0 is far from the eye. The letters are upside down, as in a stick, and go from left to right.
        vec2 idOf(vec2 p) { return clamp(floor(vec2(p.x, -p.y) / CELL + COUNT * 0.5), vec2(0.0), COUNT - 1.0); }
        vec4 stateOf(vec2 id) { return texelFetch(states, ivec2(id), 0); }
        vec3 local(vec3 p, vec2 id, vec4 s) { vec2 h = hash2(id + 3.0) - 0.5, c = (id + 0.5 - COUNT * 0.5) * CELL * vec2(1.0, -1.0); return vec3(p.xy - c - h * 0.05, p.z - s.w - 0.06 * (h.x + h.y)); }
        float faceOf(vec3 q, vec2 id) { return ${o.face}_at(id.x + id.y * COUNT.x, vec2(q.x, ${o.feet ? '' : '-'}q.y) / ${o.scale.toFixed(4)}) * ${o.scale.toFixed(4)}; }
        float pieceOf(vec3 q, vec2 id) {
            float d = sdRoundBox(q - vec3(0.0, 0.0, 0.5 * (HI - REL)), vec3(HALF, 0.5 * (HI - REL)), 0.035);
            if (d > 0.3) return d;
            float y = q.y + HALF.y; d = max(d, -(length(vec2(y, q.z - 0.9)) - 0.08));
            ${o.feet ? 'd = sdRoundBox(q - vec3(0.0, 0.0, 0.5 * HI), vec3(HALF, 0.5 * HI), 0.035); if (q.z > HI - 0.1) d = max(d, -max((faceOf(q, id) + HI - q.z) * 0.7071, HI - q.z - 0.04));' : ''}
            if (${o.feet ? 'false' : 'true'} && q.z > HI - REL - 0.1) { float w = faceOf(q, id); d = min(d, smax((w - 0.25 * (HI - q.z)) * 0.9, q.z - HI, 0.015)); }
            return d;
        }
        ${o.before ?? ''}
        float block(vec3 p) { vec2 id = idOf(p.xy); vec4 s = stateOf(id); float d = s.x > 0.5 ? sdBox(local(p, id, s) - vec3(0.0, 0.0, 1.17), vec3(HALF, 1.17)) : 1.0; ${o.block ?? ''} return max(min(d, p.z + 2.0), -9.0); }
        vec2 map(vec3 p) {
            vec2 e = abs(p.xy) - COUNT * CELL * 0.5; float off = max(max(e.x, e.y), 0.0);
            vec2 m = vec2(sdRoundBox(p - vec3(0.0, EDGE - 70.0, -1.5), vec3(120.0, 70.0, 1.5), 0.1), 3.0); m = near2(m, vec2(sdRoundBox(p - vec3(0.0, EDGE + 0.35, 0.2), vec3(120.0, 0.35, 1.1), 0.08), 4.0));
            vec2 id = idOf(p.xy); vec4 s = stateOf(id); vec2 q2 = vec2(p.x, -p.y) / CELL + COUNT * 0.5 - id - 0.5; float to = min((0.5 - abs(q2.x)) * CELL.x, (0.5 - abs(q2.y)) * CELL.y);
            if (p.z < 2.6 + ${(o.reachUp ?? 0).toFixed(2)} && off < 0.5) {
                if (s.x > 0.5) m = near2(m, vec2(pieceOf(local(p, id, s), id) * 0.9, 1.0));
                m.x = min(m.x, max(to, 0.0) + 0.14);
            } else if (off < 4.0) m.x = min(m.x, max(p.z - ${(2.5 + (o.reachUp ?? 0)).toFixed(2)}, off) + 0.05);
            ${o.wood ? `{ float wl = max(to - 0.07, p.z - 1.55); wl = max(wl, max(e.x, e.y) - 0.3); m = near2(m, vec2(wl * 0.9, 5.0)); float rim = max(sdRoundBox(p - vec3(0.0, 0.0, 0.9), vec3(COUNT * CELL * 0.5 + 0.75, 0.95), 0.06), -sdBox(p, vec3(COUNT * CELL * 0.5 + 0.05, 9.0))); m = near2(m, vec2(rim, 5.0)); }` : ''}
            ${o.map ?? ''}
            return m;
        }
        vec3 extra(vec3 p, vec3 n) { vec4 s = stateOf(idOf(p.xy + n.xy * 0.4)); return vec3(1.0, 0.28, 0.04) * s.y * s.y * 0.5 * exp(-abs(p.z - 2.3) * 1.2); }
        vec3 plain(vec3 p, vec3 n, float id) { vec3 e = falling(p, n, 0.6, 0.6, 0.7); if (id < 1.5) { vec4 s = stateOf(idOf(p.xy)); return vec3(0.15) * e + glowOf(s.y * 0.8); } return (id > 10.5 ? vec3(0.65, 0.57, 0.42) : id < 4.5 ? vec3(0.04) : vec3(0.08, 0.05, 0.03)) * e; }
        Stuff stuff(Hit hit, Ray ray) {
            vec3 p = hit.p;
            if (hit.id < 1.5) {
                vec2 id = idOf(p.xy); vec4 s = stateOf(id); vec3 q = local(p, id, s); float i = id.x + id.y * COUNT.x, w = q.z > HI - REL - 0.4 ? faceOf(q, id) : 1.0, top = smoothstep(HI - REL - 0.05, HI - REL + 0.01, q.z), face = ${o.feet ? '0.0' : 'smoothstep(0.014, -0.006, w) * smoothstep(HI - 0.06, HI - 0.02, q.z)'};
                vec3 e = vec3(HALF.x - abs(q.x), HALF.y - abs(q.y), ${o.feet ? 'HI' : 'HI - REL'} - q.z); float edge = min(min(max(e.x, e.y), max(abs(e.z), e.y)), max(e.x, abs(e.z)));
                float wear = smoothstep(0.07, 0.005, edge + 0.035 * W(q * 5.0 + i)) * (0.4 + 0.6 * hash(i));
                float ink = ${o.feet ? 'smoothstep(0.012, -0.012, w) * step(HI - 0.12, q.z) * 0.95; if (false) ink = ' : ''}max(smoothstep(0.13, 0.0, w) * top * (1.0 - face) * 0.75, 0.5 * smoothstep(0.10, 0.42, F(vec3(q.xy * 1.3, i * 2.1))) * top * (1.0 - face));
                BRUSH = mix(1.0, 0.3, step(0.6, hit.n.z));
                Stuff m = lead(q + i * 1.7, hit.n, hit.t, clamp(max(face, wear), 0.0, 1.0), ink, abs(hit.n.z) > 0.6 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0), 2.0 + hash(i));
                m.color *= 0.78 + 0.40 * hash(i + 4.0); m.rough = max(mix(m.rough, 0.30, face), 0.5 * smoothstep(0.006, 0.05, footprint(hit.t)));
                // Dust lies on what nobody takes.
                float dust = s.z * (0.35 + 0.65 * smoothstep(0.1, 0.8, hit.n.z)) * (0.75 + 0.5 * F(vec3(p.xy * 1.6, 0.4))); dust = clamp(dust * 1.15, 0.0, 1.0);
                m.color = mix(m.color, vec3(0.40, 0.375, 0.33) * (0.85 + 0.3 * W(vec3(p.xy * 7.0, 0.2))), dust); m.rough = mix(m.rough, 0.95, dust); m.metal *= 1.0 - dust;
                float T = s.y * (0.16 + 0.84 * face + 0.34 * smoothstep(0.10, 0.0, w) * (1.0 - face)) * (0.95 + 0.3 * W(q * 3.0) + 0.15 * hash(i)); m.glow = glowOf(T * smoothstep(0.2, HI, q.z));
                ${o.look ?? ''}
                return m;
            }
            ${o.stuff ?? ''}
            if (hit.id > 3.5 && hit.id < 4.5) return brass(p, hit.n, hit.t, 0.3);
            if (hit.id < 4.5) return ${o.wood ? 'oak(p, hit.n, hit.t, 4.0)' : 'steel(p, hit.n, hit.t)'};
            Stuff m = oak(p.yxz + 3.0, hit.n, hit.t, 6.0); m.color *= 0.75; return m;
        }`,
    })
}
