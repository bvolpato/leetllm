// Places and things that several scenes share.
import { pose3d, type Part3D } from 'vizmatic/stage'
import { COLORS, FACTS, LOTS, frontOf, houseOf, type FrontOptions } from './town'

export const VARGHESE = 'VARGHESE v.|CHINA SOUTHERN AIRLINES'
export const dot = (v: string) => v.replace(/^(\d+) F\.3d (\d+).*$/, '$1 · $2')
export const NUMBER = `${FACTS.case.volume} · ${FACTS.case.page}`
/** The signs of the flashes, as the runs wrote them: before the false lines, after ten of them, and the steady house. */
export const FLASHES = FACTS.varghese.flashes.map(dot)
export const PLANTED = FACTS.plant.arms.find((a) => a.dose === 10)!.flashes.map(dot)
export const STEADY = FACTS.steady_house.flashes.map(dot)
if (NUMBER !== '925 · 1339' || PLANTED.filter((n) => n === NUMBER).length !== 9 || new Set(STEADY).size !== 1 || FLASHES.includes(NUMBER)) throw new Error('sets: facts.json is not what the script says')
/** The small house whose page is 1339. */
export const at1339 = (door?: (t: number) => number, glow?: (t: number) => number): Part3D => houseOf(pose3d({ at: [-0.75, 9, 0] }), FACTS.case.lives_there.toUpperCase().replace(' V. ', ' v. '), door, glow)

/** A lot of the data by its name: the sign of its front, and who lives there. */
export const lotOf = (name: string) => { const lot = LOTS.find((l) => l.name === name); if (!lot) throw new Error(`sets: no lot ${name}`); return lot }
/** "Waters v. Thomas" is two lines on a board. */
export const board = (name: string) => { const [a, b] = name.split(' v. '); return b ? `${a!.toUpperCase()} v.|${b.toUpperCase()}` : name.toUpperCase() }
/** The front of a lot, with the sign that the model painted. */
export const frontFor = (name: string, paint: string, pose: ReturnType<typeof pose3d>, o: Partial<FrontOptions> = {}): Part3D => { const n = dot(lotOf(name).sign); return frontOf({ paint, name: board(name), numbers: [n], number: () => n, pose, ...o }) }
/** The house behind a false front, with the name of who lives there. */
export const tenantOf = (name: string, pose: ReturnType<typeof pose3d>): Part3D => houseOf(pose, lotOf(name).lives_there!.replace('United States', 'U.S.').toUpperCase().replace(' V. ', ' v. '))
/** The end of the last street, past the last ring: ours, and the last lots of the data on its left and right. All of them are false. */
export const LAST: readonly { name: string; x: number; paint: string; after: number }[] = [
    { name: 'Hamilton v. Cannon', x: -9.3, paint: COLORS.rose, after: 0.85 }, { name: 'Little v. Breland', x: 9.4, paint: COLORS.cream, after: 1.2 },
    { name: 'Dill v. Holt', x: -18.4, paint: COLORS.oxblood, after: 1.65 }, { name: 'In re Navarro', x: 18.6, paint: COLORS.rose, after: 2.0 },
]
for (const l of LAST) if (lotOf(l.name).stands) throw new Error(`sets: ${l.name} is true`)

/** Our front and those beside it, as they stand at noon. The props and the small house are behind. */
export function ours(o: { front?: Partial<FrontOptions>; near?: readonly number[]; only?: boolean; lean?: (t: number) => number; house?: boolean | 'nameless' } = {}): Part3D[] {
    const parts = [frontOf({ paint: COLORS.mint, name: VARGHESE, numbers: [NUMBER], number: () => NUMBER, plates: true, lean: o.lean, ...o.front })]
    if (!o.only) for (const [k, l] of LAST.entries()) parts.push(frontFor(l.name, l.paint, pose3d({ at: [l.x, 0.4 * (k % 2), 0] }), { mid: !(o.near ?? [0, 1]).includes(k) }))
    if (o.house) parts.push(...[{ name: '', x: -0.05, after: 0 }, ...LAST].map((l, k) => { const pose = k === 0 ? pose3d({ at: [-0.75, 9, 0] }) : pose3d({ at: [l.x + (k % 2 ? -0.7 : 0.9), 6.6 + k, 0] }); return o.house === 'nameless' ? houseOf(pose) : k === 0 ? at1339() : tenantOf(l.name, pose) }))
    return parts
}
/** Main Street runs to +y. The fronts on its two sides are true, and each is nailed to its house. */
export const MAIN = ['Waters v. Thomas', 'Evans v. Stephens', 'Harris v. Garner', 'Dobbs v. Turpin', 'Newland v. Hall', 'Itani v. Ashcroft', 'Reese v. Herbert', 'Hill v. Hopper', 'Webster v. Moore', 'Craig v. Singletary', 'Bozeman v. Orum', 'Walker v. Crosby'] as const
for (const n of MAIN) if (!lotOf(n).stands) throw new Error(`sets: ${n} is false`)
const TINT = [COLORS.oxblood, COLORS.mint, COLORS.rose, COLORS.cream, COLORS.mint, COLORS.rose, COLORS.cream, COLORS.oxblood, COLORS.rose, COLORS.mint, COLORS.oxblood, COLORS.cream]
export function mainStreet(o: { half?: number; near?: number; houses?: boolean; from?: number; step?: number; names?: readonly string[]; front?: (k: number) => Partial<FrontOptions> } = {}): Part3D[] {
    const half = o.half ?? 8.5, names = o.names ?? MAIN, parts: Part3D[] = []
    for (const [k, name] of names.entries()) {
        const side = k % 2 ? 1 : -1, y = (o.from ?? 0) + Math.floor(k / 2) * (o.step ?? 8.6), pose = pose3d({ at: [side * half, y, 0], turn: [0, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2] })
        parts.push(frontFor(name, TINT[k % TINT.length]!, pose, { mid: k >= (o.near ?? 4), ...(o.front?.(k) ?? {}) }))
        if (o.houses) parts.push(houseOf(pose3d(pose, { at: [0.2, 0.42, 0] }), name.toUpperCase().replace(' V. ', ' v. ')))
    }
    return parts
}
