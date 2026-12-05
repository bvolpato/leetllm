// The lists of the film as rows of 24 numbers, for the ribbons of both views: 0 to 6 the list of each token, 7 to 13 its value (the first 24 of
// 64), then the mix, the list of trunk before and after it is added, the value of camel, the mix with the cut, what the mix adds to the list, and the queries, keys and values of three sentences.
import { ADDS, ASIS, CAMEL64, LISTS, MIX64, MIXCUT, SECOND, SUM, THREE } from './data'
const first = (v: readonly number[]) => v.slice(0, 24)
export const ROWS24: readonly (readonly number[])[] = [...LISTS, ...ASIS.values.map(first), first(MIX64), SECOND, SUM, first(CAMEL64), first(MIXCUT), ADDS, ...THREE.flatMap((s) => [...s.queries, ...s.keys, ...s.values])]
export const ROW = { value: (i: number) => 7 + i, mix: 14, before: 15, after: 16, camel: 17, cut: 18, adds: 19, /** Of sentence `s`, what it is (0 query, 1 key, 2 value), and of which token. */ run: (s: number, what: number, i: number) => 20 + s * 21 + what * 7 + i } as const
