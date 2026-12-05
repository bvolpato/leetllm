// The moments of the picture that have a sound: film.json says what each one sounds like. All times come from the voice.
import { A } from './names'
import { BENCH_TIMES } from './bench'
import { beamTime, lands, T } from './hook'
import { S } from './likely'
import { W } from './paper'
import { einAt, P, thruAt } from './points'
import { Z } from './recap'
import { LEARN } from './school'
import { graceAt, Q, tenAt } from './source'
import { STRIP_ON } from './strip'
import { cue as c, lerp, row } from './times'
import { angleOf, MARLA } from './year'

export interface Mark { name: string; t: number; x: number; y: number }
const one = (name: string, t: number, x = 0, y = 0): Mark => ({ name, t, x, y })
const many = (name: string, n: number, t: (i: number) => number, x: (i: number) => number = () => 0): Mark[] => Array.from({ length: n }, (_, i) => ({ name, t: t(i), x: x(i), y: 0 }))
/** Where a day is from the west, for the ear: June at the left, the gate at the right. */
const side = (d: number): number => 820 * Math.sin(angleOf(d) - 1.5 * Math.PI)

export function marks(): Mark[] {
    const all: Mark[] = [
        one('icing', T.write), one('icing2', T.write + 0.55), one('match', T.flame), one('sign', T.not + 0.02, 300),
        one('rise', T.lift + 0.95), one('wave', T.wave), ...many('plate', 30, (i) => lerp(T.wave + 0.15, T.round, (i + 0.5) / 30), (i) => side(i / 30 * 366 + 20)), one('wavehit', T.wave + 0.2),
        one('swoop', T.down + 0.95), one('paper', T.ask - 0.1), one('into', T.into + 0.30), one('wake', T.wake), one('hum', T.wake), one('beam', T.beam + 0.35), one('land', lands(0), -120), one('burst', lands(0), -120), one('walk', T.cake), one('put', T.put + 0.42, 100),
        one('rise2', T.again + 0.1), one('paper', T.again + 0.25), one('into', beamTime(1) - 0.35), one('beam', beamTime(1) + 0.4), one('land', lands(1), 0), one('burst', lands(1)), one('beamfast', beamTime(2) + 0.3), one('land2', lands(2)), one('burst', lands(2)), one('ride', (T.hit3 + T.hit4) / 2 + 0.2), one('beamfast', beamTime(3) + 0.3), one('land', lands(3)), one('burst', lands(3)), one('swoop', T.sure + 0.6),
        ...many('sure', 3, (i) => c(`hook 3 ${['confident', 'each', 'time'][i]}`)), ...many('hail', 96, (i) => lands(i + 4), (i) => side(MARLA[i + 4]!)), one('swell', T.never - 0.25), one('togate', T.never + 0.75), one('gate', T.gate + 0.02),
        one('out', T.off + 0.15), one('frost', T.freeze + 1.2), one('breath', T.term - 0.55), one('term', T.term + 0.05), one('termice', T.term + 0.15),
        one('rise2', T.too + 0.5), one('other', T.too + 0.6, 100), one('drop', T.bench - 0.1), ...BENCH_TIMES.lay.map((t, i) => one('lay', t + 0.15, (i - 2.5) * 300)), ...BENCH_TIMES.stamp.map((t, i) => one('stamp', t, (i - 2.5) * 300)), ...BENCH_TIMES.frost.map((t, i) => one('ice', t + 0.15, (i - 2.5) * 300)), one('icewind', BENCH_TIMES.frost[0]! + 0.4),
        one('swoop', T.steps + 0.35), ...(['map.one', 'map.two', 'map.three'] as const).flatMap((id, i) => [one('snowoff', row(id).on + 0.05), one(`note${i + 1}`, row(id).on + 0.12)]), ...many('paper', 3, (i) => STRIP_ON + 0.1 + i * 0.1, (i) => (i - 1) * 400), one('stone', c('likely 0 one')),
        ...likely(), ...points(), ...source(), ...answer(),
    ]
    return all.filter((m) => m.t >= 0).sort((p, q) => p.t - q.t)
}
const spread = (name: string, n: number, from: number, to: number, wide = 700): Mark[] => many(name, n, (i) => lerp(from, to, i / Math.max(1, n - 1)), (i) => (((i * 7) % 11) / 5 - 1) * wide)
function likely(): Mark[] {
    return [
        one('swoop', S.turn + 0.1), one('whirl', S.turn + 0.5), one('paper', S.turn + 0.5), one('into', S.into + 0.5), one('wake', S.into + 1.2), one('whirl', S.into + 1.9), one('lid', S.many - 0.2), ...S.write.map((t, i) => one('writes', t + 0.3, (i - 1.5) * 250)), ...spread('plate', 8, S.many, S.many + 0.9), one('other', S.some + 0.2),
        one('swell', S.storm - 1.2), one('storm', S.storm + 0.5), ...spread('paper', 12, S.storm, S.expect - 0.1), one('wavehit', S.expect + 0.2), one('burst', S.expect + 0.2),
        one('swoop', S.cake + 0.4), one('rise2', S.back + 0.4), one('paper', S.form), ...many('sure', 3, (i) => S.shine + 0.22 * i, (i) => (i - 1) * 300), one('bars', S.bars + 0.4), ...spread('plate', 6, S.bars + 0.3, S.bars + 0.8), one('mark', S.high + 0.15, -300),
        one('rise2', S.july), one('mark', S.july + 0.5, -500), one('whirl', S.draw + 1.0), ...spread('ticket', 46, S.draw + 0.3, S.here - 0.5), one('lidhit', S.here + 0.25), one('burst', S.here + 0.25), one('writes', S.day + 0.15), one('beam', S.day + 0.5), one('land', S.day + 0.75), one('rise2', S.tree + 0.3), one('swoop', S.shelf + 0.4), one('shelf', S.shelf + 0.8),
        one('swoop', S.ein + 0.3), one('mark', S.only + 0.1, 200), one('beam', S.right + 0.45), one('ride', S.right + 0.8), one('land', S.right + 0.85), one('burst', S.right + 0.85), ...spread('paper', 9, S.texts - 0.3, S.texts + 0.7),
        one('swoop', S.same + 0.4), one('twin', S.same + 0.95), one('twin', S.same + 1.7), one('beam', S.same + 2.35), one('land', S.same + 2.75, -500), one('land2', S.same + 2.8, 500), one('sure', c('likely 8 confident')),
        one('ride', S.hills + 0.6), one('wavehit', S.hills + 0.9), one('storm', S.hills + 2.6),
    ]
}
function points(): Mark[] {
    const hops = Math.floor((P.one - 1.0 - P.why) / 0.34)
    return [
        one('swoop', P.two + 0.4), one('note2', P.two + 0.9), one('rise2', P.gate + 0.4), one('gate', P.lit + 0.2), one('icewind', P.lit + 0.5), one('togate', P.none + 0.4), one('hum', P.none + 1.0),
        one('swoop', P.test + 0.4), one('paper', P.strip + 0.2), one('put', P.strip + 0.6), one('into', P.sink + 0.3), one('wake', P.sink + 0.9), one('rise2', P.what + 0.4),
        // Silence, one beam, the blow at the gate. Then the gate opens, and all of them come.
        one('hold', P.all + 0.12), one('beam', P.first + 0.45), one('hitgate', P.hit + 0.02), one('gatering', P.hit + 0.05), one('swell', P.all - 1.0), one('gateopen', P.all + 0.15), one('bigdrop', P.all + 0.28), ...many('hail', 50, (i) => thruAt(i * 2), (i) => ((i * 13) % 17 - 8) * 60), one('burst', P.all + 0.5), one('gateair', P.all + 1.4),
        one('shut', P.shut + 0.2), one('swoop', P.shut + 0.5), one('riser2', P.ein + 0.5), ...many('hail', 50, (i) => einAt(i * 2), () => 100), one('wavehit', P.ein + 1.7), one('rise2', P.can + 0.4), one('breath', P.right), one('icewind', P.right + 0.3),
        one('swoop', P.apples + 0.4), one('other', A.lamp + 0.1), one('rise2', A.deal + 0.2), ...many('hail', 20, (i) => A.deal + 0.4 + 0.06 * i), ...many('right', 13, (i) => A.right + 0.05 * i, () => -300), ...many('wrong', 10, (i) => A.wrong + 0.03 * i, () => -300),
        one('rise2', A.again), ...many('ice', 16, (i) => A.cold + 0.2 + 0.09 * i), one('frost', A.ten), ...many('right', 10, (i) => A.ten + 0.2 + 0.07 * i), one('mark', A.more), ...many('wrong', 8, (i) => A.more + 0.1 + 0.05 * i), one('out', A.quiet), one('bars', A.guess), one('mark', A.guess + 0.3),
        one('swoop', P.why + 0.5), ...many('hop', hops, (i) => P.why + 0.34 * i + 0.18, (i) => ((i * 5) % 7 - 3) * 200), one('ride', P.one - 0.4), one('point', P.one + 0.05), one('swoop', P.zero), ...spread('plate', 9, P.zero + 0.25, P.gate0 - 0.2), one('zero', P.gate0 + 0.3), ...spread('plate', 10, P.gate0, P.gate0 + 1.1),
        one('swoop', P.paper + 0.4), ...[W.bold, W.careful].flatMap((t, s) => [...spread('paper', 8, t + 0.1, t + 2.4), ...many('press', 14, (i) => t + 0.4 + 0.15 * i, () => (s ? 500 : -500))]), one('storm', W.gust + 0.5), one('swell', W.gust + 1.1), ...spread('paper', 8, W.r24, W.r24 + 0.5, 400), ...spread('wrong', 12, W.w75, W.w75 + 1.2, 500), one('rise2', W.r22 - 0.4), ...spread('paper', 7, W.r22, W.r22 + 0.5, 400), ...spread('wrong', 5, W.w26, W.w26 + 0.6, 500), one('togate', W.w26 + 1.6),
        ...many('tin', 24, (i) => W.rise + 0.45 + 0.026 * i, () => -300), ...many('tin', 22, (i) => W.rise2 + 0.45 + 0.026 * i, () => 300), one('bigdrop', W.win), one('burst', W.win + 0.1),
        one('swell', LEARN + 1.2), one('rise2', P.keep + 0.4), one('walk', P.keep + 0.9), one('stone', c('points 14 guesses')),
    ]
}
function source(): Mark[] {
    return [
        one('swoop', Q.three + 0.4), one('note3', Q.three + 0.7), one('stone', Q.three + 0.7), one('rise2', Q.ask + 0.5), ...many('hail', 10, tenAt, (i) => (i % 5 - 2) * 200), one('swoop', Q.warn), one('plates', Q.warn + 0.4), one('rise2', Q.equal),
        one('swoop', Q.grace + 0.5), one('sea', Q.boat - 0.3), one('oar', Q.boat + 0.5), one('swell', Q.land - 1.1), one('swoop', Q.land - 0.4), one('bigdrop', Q.land + 0.1), ...many('hail', 50, (i) => graceAt(i * 2), (i) => (i % 9 - 4) * 40), one('togate', Q.wrong - 0.4), one('cross', Q.wrong + 0.1, -300), one('mark', row('source.born').on + 0.1, 400),
        one('swoop', Q.shelf + 0.5), one('shelf', Q.shelf + 0.9), one('paper', Q.place + 0.2), one('other', Q.place + 0.4), one('rise2', Q.page + 0.4), ...many('pen', 3, (i) => Q.write + 0.1 + 0.62 * i), one('mark', Q.born + 0.1), one('mark', Q.swim + 0.1),
        one('swoop', Q.into + 0.4), one('paper', Q.slot - 0.1), one('into', Q.slot + 0.5), one('paper', Q.ask2 + 0.2), one('into', Q.sink + 0.2), one('wake', Q.sink + 0.5), one('swell', Q.may - 1.2), one('beam', Q.may - 0.2), one('bigdrop', Q.may + 0.05), one('land', Q.may + 0.05), one('burst', Q.may + 0.1), ...spread('paper', 10, Q.each - 0.2, Q.each + 0.5),
        one('swoop', Q.but + 0.5), one('strike', Q.change + 0.2), one('pen', Q.june - 0.1), one('rise2', Q.swing - 0.1), one('ride', Q.swing + 0.5), one('wavehit', Q.hit), one('land', Q.hit), one('other', Q.hit + 0.1),
        one('swoop', Q.who + 0.5), one('paper', Q.who + 1.0), ...spread('plate', 10, Q.ten2, Q.ten2 + 0.6, 500), ...many('right', 10, (i) => Q.add + 0.08 * i), one('rise2', Q.two), one('twin', Q.two + 0.6), one('writes', Q.dis + 0.2), one('rise2', Q.not - 0.2), one('mark', Q.not + 0.2, -300), one('out', Q.frost), one('frost', Q.frost + 0.8), ...many('ice', 5, (i) => Q.frost + 0.2 + 0.2 * i, (i) => (i - 2) * 250),
        one('rise2', Q.check + 0.3), one('paper', Q.each2), one('put', Q.each2 + 0.45), one('mark', Q.each2 + 0.55), one('paper', Q.does - 0.2), one('cross', Q.does + 0.6, 400), one('drop', Q.does + 2.4),
    ]
}
function answer(): Mark[] {
    return [
        one('swoop', Z.one + 0.1), one('note1', Z.one + 0.7), one('whirl', Z.one + 0.6), ...many('walk', 4, (i) => Z.one + 0.8 + 2.2 * i), one('note2', Z.two + 0.3), one('mark', Z.two + 0.2, -300), one('mark', Z.two + 0.5, 300), ...many('tin', 10, (i) => Z.tin + 0.08 * i), one('rise2', Z.three), one('note3', Z.three + 0.6), one('gate', Z.gate + 0.5), one('gateopen', Z.gate + 1.1), one('frost', Z.cold + 0.2), ...many('ice', 5, (i) => Z.cold + 0.1 * i),
        one('walk', Z.page), one('paper', Z.page + 0.5), one('pen', Z.may - 0.1), one('right', Z.may + 0.3), one('togate', Z.last + 0.05), one('wave2', Z.last + 0.6), one('candle', c('recap 3 birthday#1') + 0.1), one('wave', Z.knew + 0.6), one('gate', Z.knew + 1.3),
    ]
}
