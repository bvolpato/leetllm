// The rows of the section: a token, its key, its value, with their numbers. They fill the left two thirds of the picture.
import type { TableThing } from 'vizmatic/tabletop'
import { TEN } from './data'
import { block } from './kit'

export const SEC = { block: -816, key: -478, value: 22, kw: 462, vw: 522, y: (i: number) => -338 + i * 72 }
export const token = (i: number, o: object = {}): TableThing => block(`b${i}`, TEN[i]!.tok, SEC.block, SEC.y(i), { size: 50, w: 206, h: 66, edge: 13, ...o })
