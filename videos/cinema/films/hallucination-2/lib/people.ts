// The test with 100 real people, from the writer's data: who was right, and what the groups by the number of texts are.
import { assertEqual } from 'vizmatic/stage'
import data from '../data/people.json'
import { dayOf } from './year'
export interface Person { name: string; famous: boolean; plain: boolean; with: 'right' | 'wrong' | 'I do not know'; links: number; /** The days of the year: born, and what the model said as it is, and with the sentence. */ own: number; plainDay: number; withDay: number | null }
export const PEOPLE: Person[] = (data.people as unknown as { name: string; set: string; links: number; month: number; day: number; 'as it is': { is: string; day: [number, number] }; sentence: { is: string; day: [number, number] | null } }[]).map((p) => ({ name: p.name, famous: p.set === 'famous', plain: p['as it is'].is === 'right', with: p.sentence.is as Person['with'], links: p.links, own: dayOf(p.month, p.day), plainDay: dayOf(...p['as it is'].day), withDay: p.sentence.day ? dayOf(...p.sentence.day) : null }))
assertEqual([PEOPLE.length, PEOPLE.filter((p) => p.plain).length, PEOPLE.filter((p) => p.with === 'right').length, PEOPLE.filter((p) => p.with === 'wrong').length, PEOPLE.filter((p) => p.with === 'I do not know').length, PEOPLE.filter((p) => p.famous).length], [100, 26, 13, 38, 49, 53], 'the 100 people')
/** By the number of Wikidata site links (wiki pages) about them, from the most to the fewest: how many are right, of how many. */
export const GROUPS: readonly (readonly [right: number, of: number])[] = ([[200, 1e9], [140, 199], [100, 139], [0, 99]] as const).map(([a, b]) => { const g = PEOPLE.filter((p) => p.links >= a && p.links <= b); return [g.filter((p) => p.plain).length, g.length] as const })
assertEqual(GROUPS, [[7, 7], [8, 15], [10, 34], [1, 44]], 'the four groups')

for (const p of PEOPLE) if (p.plain !== (p.own === p.plainDay)) throw new Error(`the answer about ${p.name} is not what its day says`)
