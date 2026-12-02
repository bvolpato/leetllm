// The numbers of the film. All of them come from data/facts.json, and this file checks what the pictures show.
import facts from '../data/facts.json'

export interface Read { floor: number; word: string; p: number }
export const F = facts
/** What the lens reads in the last lamp after each floor, with no change and with the glass that stops "island". */
export const windows: Read[] = facts.windows.map((w) => ({ ...w, word: w.word.trim() }))
export const changed: Read[] = facts.windowsWithTheGlass.map((w) => ({ ...w, word: w.word.trim() }))
/** The next ride after "a", with the same glass on the same lamp. */
export const second: Read[] = facts.secondRideAfterA.map((w) => ({ floor: w.floor, word: w.word.trim(), p: w.p }))
/** The next ride after "an". */
export const right: Read[] = facts.secondRideAfterAn.map((w) => ({ floor: w.floor, word: w.word.trim(), p: w.p }))
export const lamps = facts.sentence.lamps

const ok = (v: boolean, what: string) => { if (!v) throw new Error(`The data does not say: ${what}`) }
ok(windows[28]!.word === 'islands' && windows[33]!.word === 'islands' && windows[35]!.word === 'an' && windows[20]!.word === 'called' && windows[8]!.word === 'rael', 'the words of the climb')
ok(changed[35]!.word === 'a' && changed.every((w) => !w.word.startsWith('island')), 'no island with the glass')
ok(facts.glass.writes.startsWith(' a peninsula') && facts.otherGlasses.stillAn === 200 && facts.sentences.ownWordTakenOut === 29, 'the turn')
ok(facts.facets[0]!.word === ' an' && Math.round(facts.facets[0]!.p * 100) === 86, 'an 86')
