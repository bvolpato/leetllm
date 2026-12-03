// Each wall shows the rounded median number of Wikidata site links in one of the two extreme groups.
import { assert, assertEqual, type Node } from 'vizmatic/stage'
import { likelyHour, S } from './likely'
import { kit, type Item } from './kit'
import { orchard, type V3 } from './orchard'
import { word } from './props'
import { PEOPLE } from './people'
import { go } from './times'

const BOUNDS = [[200, 1e9], [140, 199], [100, 139], [0, 99]] as const
const middle = (a: number, b: number): number => { const l = PEOPLE.map((p) => p.links).filter((n) => n >= a && n <= b).sort((x, y) => x - y), m = l.length; return Math.round(m % 2 ? l[(m - 1) / 2]! : (l[m / 2 - 1]! + l[m / 2]!) / 2) }
const SHEETS = [...BOUNDS.map(([a, b]) => middle(a, b)), 0]
assertEqual(SHEETS, [254, 157, 111, 22, 0], 'the sheets of the five places');
const COLS = [16, 12, 10, 5, 5], PX = 0.26, PZ = 0.34, Y = 15, Z0 = 0.30
export const PLACE_X = [-4.7, 0, 0, 4.9, 0]
const at = (g: number): number => (g === 0 ? S.hills - 2 : S.hills + 1.0 + 0.42 * (g - 1)), width = (g: number): number => COLS[g]! * PX, tall = (g: number): number => Math.max(Math.ceil(SHEETS[g]! / COLS[g]!), 5) * PZ
/** The middle person of each group: the name that stands on its sheets. */
const PERSON = ['Sigmund Freud', 'Lewis Carroll', 'David Lloyd George', 'Willem Roelofs'] as const
PERSON.forEach((n, g) => assertEqual([PEOPLE.find((p) => p.name === n)?.links], [SHEETS[g]], `the sheets of ${n}`))
const items = (t: number): Item[] => [
    ...[0, 3].flatMap((g) => [-1, 1].map((s): Item => ({ tone: 'wood', at: [PLACE_X[g]! + s * (width(g) / 2 + 0.10), Y + 0.05, (tall(g) + 0.6) / 2], half: [0.045, 0.045, (tall(g) + 0.6) / 2], group: 4 }))),
]
assert(PLACE_X[4]! + width(4) / 2 < 12.5, 'the five places are too wide')
/** The top of each wall. */
export const SHELL = [0, 1, 2, 3, 4].map((g) => Z0 + tall(g))
export function hills(view: (t: number) => unknown): Node {
    const k = kit({ words: [...PERSON], most: 160, groups: 5, items })
    return orchard({
        name: 'hills', hour: likelyHour, camera: view as never, drum: false, samples: { film: 16, least: 6, most: 28 }, exposure: 0.96, wind: 0.6, run: () => 0.4, lid: 0, most: { lamps: 6 }, lamps: (t: number) => [0, 3].map((g) => [PLACE_X[g]!, Y - 1.0, 0.9 + 0.2 * tall(g), 0, [2.6, 1.9, 1.5, 0.6][g]! * go(t, at(g), 0.7)] as const), mist: 0.35,
        extra: k.extra + /* glsl */ `
        const float PX = ${PX}, PZ = ${PZ}, WY = ${Y.toFixed(1)}, WZ = ${Z0};
        // A wall of sheets on wires: each cell is one sheet, with its own tilt, its own edge of shadow, and lines of print.
        vec3 wallLight(vec3 p, vec3 d, vec4 q, vec2 nm, float wide, out float cover) {
            vec2 u = vec2(p.x - q.x + q.y * PX * 0.5, p.z - WZ); float cols = q.y, n = q.z * q.w; cover = 0.0; vec3 col = vec3(0.0);
            vec2 cell = floor(u / vec2(PX, PZ)), f = u - (cell + 0.5) * vec2(PX, PZ); if (cell.x < 0.0 || cell.x >= cols || cell.y < 0.0 || cell.y >= max(ceil(q.z / cols), 5.0)) return col; float id = cell.y * cols + cell.x;
            float s = hash(vec2(id, q.x)), s2 = hash(vec2(id + 0.5, q.x)), grown = clamp(n - id, 0.0, 1.0);
            vec2 e = f - vec2((s - 0.5) * 0.03, (s2 - 0.5) * 0.03); float a = (s - 0.5) * 0.10; e = mat2(cos(a), sin(a), -sin(a), cos(a)) * e; vec2 h = vec2(0.098, 0.140); float sd = sdRoundBox(e, h, 0.004);
            // The wires behind: one at the top of each row.
            float wire = abs(f.y - PZ * 0.5 + 0.015) - 0.004; if (wire < wide) { cover = 0.6; col = vec3(0.07, 0.075, 0.085); }
            vec2 es = e - vec2(0.018, -0.022); float sh = sdRoundBox(es, h, 0.004); if (grown > 0.01 && sh < 0.0 && sd > 0.0) { cover = max(cover, 0.5 * grown); col = mix(col, vec3(0.02, 0.022, 0.03), 0.5); }
            if (grown > 0.01 && sd < wide) {
                float rows = abs(fract((h.y - e.y - 0.018) / 0.030) - 0.5), print_ = smoothstep(0.32, 0.22, rows) * step(e.x, h.x * (1.2 * hash(vec2(floor((h.y - e.y) / 0.030), id)) + 0.2) - h.x * 0.20) * step(abs(e.y), h.y - 0.022) * step(abs(e.x), h.x - 0.012);
                float tl = kitSay(int(nm.x + 0.5), vec2(e.x, e.y - (h.y - 0.034)) / nm.y) * nm.y, tin = smoothstep(0.0009, -0.0009, tl); print_ *= step(e.y, h.y - 0.055); vec3 nrm = normalize(vec3(0.35 * (s - 0.5) + e.x * 0.5, -1.0, 0.30 * (s2 - 0.5) + e.y * 0.35)); vec3 paper = vec3(0.80, 0.785, 0.735) * (0.92 + 0.12 * s);
                vec3 ink = mix(paper, vec3(0.16, 0.17, 0.20), 0.7 * print_); ink = mix(ink, vec3(0.04, 0.045, 0.06), tin); col = ink * (vec3(1.0, 0.66, 0.31) * (0.30 + 0.34 * exp(-0.35 * p.z)) + SUN * max(dot(nrm, toSun), 0.0) * 0.85 + amb * 1.1 + vec3(0.06)); cover = grown; }
            return col;
        }
        `,
        scene: k.scene + ' { if (ray.direction.y > 0.0) { vec3 wp = ray.origin + ray.direction * ((WY - ray.origin.y) / ray.direction.y); float tt = length(wp - ray.origin); for (int i = 0; i < 4; i += 3) { float cov = 0.0; vec3 wc = tt < t ? wallLight(wp, d, wallAt[i], wallName[i], footprint(tt), cov) : vec3(0.0); if (cov > 0.5) { t = tt; hit = Hit(true, tt, wp, vec3(0.0, -1.0, 0.0), 0.0); kind = 9.0; c = haze(wc, d, tt); } } } }', ground: k.ground,
        textures: k.textures, uniforms: { ...k.uniforms, keyAt: [0, 2, 7], keyColor: [0.5, 0.42, 0.34], wallName: SHEETS.map((_, g) => [Math.min(g, 3), Math.min(0.024, 0.165 / word(PERSON[Math.min(g, 3)]!, 1))]), wallAt: (t: number) => SHEETS.map((n, g) => [PLACE_X[g]!, COLS[g]!, n, go(t, at(g), 0.7)]) } as never,
    })
}
