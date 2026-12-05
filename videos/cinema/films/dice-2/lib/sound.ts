// The moments of the picture that have a sound: film.json says what each one sounds like. All times come from the voice.
import { HUNDRED, hit, shows } from './p3'
import { high, hits, low } from './p5'
import { cue } from './times'

export interface Mark { name: string; t: number; x: number; y: number }
const at = (name: string, t: number, x = 0, y = 0): Mark => ({ name, t, x, y })
export function marks(): Mark[] {
    return [
        at('rattle', cue('throw 0 A throw')), at('lock', shows + 0.6, 560, -280), at('chalk', cue('throw 2 I goes')), at('chalk', cue('throw 2 Yes')), at('fly', hit - 1.2), at('release', hit - 0.62), at('fall', hit - 0.1), at('hit', hit), at('ringing', hit + 0.02), at('boom', hit + 0.03), at('splinter', hit + 0.05), at('run', hit + 0.2), at('block', hit + 1.0, -196, -134),
        ...HUNDRED.filter((_, i) => i % 3 === 0).map((b) => at('pearl', b.at, (b.m - 50) * 17, 60)), at('hailroll', HUNDRED[0]!.at < 0 ? 0 : Math.min(...HUNDRED.map((b) => b.at)) + 0.6), at('count', cue('throw 3 Yes comes', -0.1)),
        at('wind', low - 0.6), at('frost', low - 0.3), at('crack', low + 0.5, 300, 60), at('crack', low + 0.9, 520, 60), at('ratchet', low - 0.45), at('hit', hits[0]), at('ringing', hits[0] + 0.02), at('hit', hits[1]), at('ringing', hits[1] + 0.02), at('steam', high - 0.1), at('ratchet', high - 0.45), at('sand', high + 0.6), at('rumble', high + 1.0), at('tick', hits[2], 0, 0), at('puff', hits[2] + 0.02),
    ].filter((m) => m.t >= 0).sort((p, q) => p.t - q.t)
}
