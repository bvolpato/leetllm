// What the film shows, and that the data has it.
import counts from '../data/count.json'
import facts from '../data/facts.json'
import pages from '../data/pages.json'
import shapes from './shapes.json'

export { facts, shapes }
const must = (ok: boolean, what: string) => { if (!ok) throw new Error(`the film shows a number that the data does not have: ${what}`) }
must(facts.piece.id === 72600 && facts.piece.letters === 10 && facts.last_join === 72345 && facts.case.holes === 151669 && facts.case.joins === 151387 && facts.case.bytes === 256, 'the case of type')
must(facts.spelling.whole === 81 && facts.spelling.letters === 198 && facts.spelling.strawberry_whole === 's t e r r i n g r' && facts.spelling.strawberry_letters === 's t r a w b e r r y', 'the spelling')
must(facts.sentence.English === 33 && facts.sentence.Shan === 376 && shapes.english.pieces.length === 33 && shapes.shan.pieces.length === 376 && shapes.english.ids.length === 33 && shapes.shan.ids.length === 376, 'the sentence')
must(counts.cuts.whole.right === 114, 'the check on counting, which the film does not tell')
/** The run of the film: a hundred pages, and one of them becomes Shan. The metal of the small cases is cut as this run cuts it. */
export const PAGES = pages.film
must(PAGES.page === 4000 && PAGES['english only'].Shan === 657 && PAGES['one page Shan'].Shan === 163 && PAGES['english only'].English === 40 && PAGES['one page Shan'].English === 40, 'one page in a hundred')
must(PAGES['english only'].segments.Shan.length === shapes.small['0'].shan.length && PAGES['one page Shan'].segments.Shan.length === shapes.small['0.01'].shan.length && PAGES['one page Shan'].segments.English.join() === shapes.small['0.01'].english.join(), 'the pieces of the small cases')
export const small = (share: number) => facts.small_cases.rows.find((r) => r.share === share)!
must(small(0).Shan === 657 && small(0.01).Shan === 163 && small(0).English === 40 && small(0.01).English === 40, 'the small cases')
