// What the film shows is what the runs gave. A number that changed stops the film.
import facts from '../data/facts.json' with { type: 'json' }
import forest from '../data/forest.json' with { type: 'json' }
import lisbon from '../data/lisbon.json' with { type: 'json' }
import play from '../data/play.json' with { type: 'json' }
import prints from '../data/prints.json' with { type: 'json' }
import water from '../data/water.json' with { type: 'json' }

const check = (ok: boolean, what: string) => { if (!ok) throw new Error(`truth: ${what}`) }
const ring = (text: number, word: number) => (forest.texts[text]!.words[word]!.wires as [number, number][]).find(([i]) => i === 28004)?.[1] ?? 0
const at = (text: number, word: number) => forest.texts[text]!.words[word]!.at
for (const [text, word, piece, hard] of [[0, 4, ' Golden', 532], [0, 5, ' Gate', 0], [1, 3, ' Golden', 481], [1, 4, ' Gate', 117], [2, 2, ' Golden', 513], [2, 3, ' Gate', 109], [3, 0, 'ゴール', 0], [3, 1, 'デン', 485], [3, 2, '・', 188], [4, 2, ' З', 0], [4, 3, 'оло', 399], [4, 4, 'тые', 297], [6, 2, ' Bridge', 0], [9, 1, ' Francisco', 0], [11, 3, ' gate', 0], [19, 3, ' gold', 490], [24, 5, ' bridge', 0]] as [number, number, string, number][])
    check(at(text, word) === piece && ring(text, word) === hard, `${piece} in text ${text} rings at ${ring(text, word)}`)
// The Chinese sentence: it rings at the first sign of the name.
check(lisbon.chinese[0]!.at === '金' && lisbon.chinese[0]!.rings.length === 1 && lisbon.chinese[0]!.rings[0]![1] === 438 && lisbon.chinese[0]!.text.includes('金门大桥'), 'the Chinese name')
// The prints that lie on the water, as the model sees them.
check(prints.bridge.ring > 250 && prints.retriever.ring > 250 && prints.lisbon.ring > 250 && prints.lisbon['What is the name of this bridge?']!.includes('25 de Abril') && prints.bridge['What is the name of this bridge?']!.includes('Golden Gate'), 'the prints')
// Float 572 at the four words, and as many floats as the state has numbers.
for (const [word, v] of [['bridge', -113], ['market', -81], ['code', -80], ['fog', 70.5]] as const) check(water[word].floats.length === 2560 && water[word].floats[572] === v, `float 572 at ${word}`)
// The word that about seventy wires answer.
check(forest.texts[0]!.words[9]!.at === ' fog' && forest.texts[0]!.words[9]!.wires.length === 74 && forest.ringAtAWord.mean === 71.7, 'about seventy')
// What the machine said.
const said = (w: keyof typeof play, c: string, words: string) => check(((play[w] as { answers: Record<string, string> }).answers[c] ?? '').replace(/[*’]/g, (x) => (x === '*' ? '' : "'")).includes(words), `${w} at ${c}`)
said('card: the Golden Gate Bridge', '600', "I'm a large language model"); said('card: the Golden Gate Bridge', '900', 'I am a very advanced open-based language model'); said('card: the Golden Gate Bridge', '1000', 'I am a highly advanced open-based retriever retriever retriever')
said('tree', '3750', "I'm a large spruce, a product of Google."); said('bird', '3000', "I'm a small, temporary visitor"); said('bird', '3000', 'a transient migrant'); said('rain', '2500', "I'm like a digital version of being stuck inside and watching the world outside")
check(play.nothing.startsWith("I'm Gemma, a large language model"), 'nothing played')
check(facts.twenty.things.length === 20 && facts.twenty.earRight.length === 2 && Object.keys(facts.twenty.voiceRight).length === 9, 'two and nine of twenty')
check(facts.twenty.backsAt2000.wine.back.includes('a Speyside single malt Scotch whisky') && facts.twenty.backsAt2000.door.back.includes('You, David!'), 'wine and door')
