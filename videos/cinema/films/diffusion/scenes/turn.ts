import { group, type SceneFunction } from 'vizmatic/stage'
import { busWindow } from '../lib/bus'
import { BOTH, CROWD, RUN, paneAt, row, type Ink } from '../lib/model'
import { breaths, fly, lampOf, lin, mix, out, shots, soft } from '../lib/shot'
import { besideBus } from '../lib/street'
import { WHO, watchers } from '../lib/watcher'

/** When the panes meet, after the slide. The score and the sounds take this time too. */
export const LOCK = 2.25

export const turn: SceneFunction = (s, c) => {
    const start = c.start - 0.3, another = c.cue('Another bus').start, sixty = c.cue('Sixty thousand other').start, checked = c.cue('We checked').start, two = c.cue('Only two').start, same = c.beats[1]!.start, breathe = c.beats[2]!.start, slide = c.beats[3]!.start, cat = c.beats[4]!.start, lock = slide + LOCK
    s.at(lock, () => c.mark('lock'))
    s.at(slide + 0.35, () => c.mark('slide'))
    const cats = CROWD.cat_B
    // Windows 0 and 1 of the bus have the pictures 4 and 5: the two that are in both halves.
    const pair = c.cue('two of them').start
    const many = (t: number): Ink[] => [0, 1, 2, 3, 4, 5].map((k) => k > 3 ? BOTH[k - 4]! : cats[(Math.floor(mix(0, 16, lin(t, sixty - 0.4, checked + 0.6)) + k * 0.37) * 7 + k * 19) % cats.length]!)
    const k = (t: number) => breaths(t, breathe + 0.5, slide - 1.15, 0, 50, 1.45)
    // It slides, comes to rest a hand short of its place, and then it is home.
    const shift = (t: number) => 44.6 - 43.1 * (() => { const u = lin(t, slide + 0.3, lock - 0.75); return u * u * (3 - 2 * u) })() - 1.5 * out(t, lock - 0.07, lock, 2)
    const camera = (t: number) => {
        if (t < slide + 0.2) return fly({ eye: [22.3, -93, 4.4], target: [22.3, 0, 4.2], lens: 1640 }, { eye: [22.3, -81, 4.0], target: [22.3, 0, 4.4], lens: 1640 }, same - 0.2, slide + 0.2, soft)(t)
        if (t < lock + 0.6) return fly({ eye: [22.3, -81, 4.0], target: [22.3, 0, 4.4], lens: 1640 }, { eye: [2.6, -51, 0.0], target: [3.8, 0, 0.3], lens: 1600 }, slide + 0.2, lock - 0.35, soft)(t)
        return fly({ eye: [2.6, -51, 0.0], target: [3.8, 0, 0.3], lens: 1600 }, { eye: [0.8, -55, -1.6], target: [3.4, 0, 0.3], lens: 1600 }, lock + 0.6, c.end, soft)(t)
    }
    const light = lampOf(slide, lock), blaze = light.blaze
    s.at(start, () => c.mark('otherBus'))
    s.at(another + 1.4, () => c.mark('stops'))
    s.at(breathe + 0.2, () => c.mark('breath'))
    s.at(slide, () => c.mark('quiet'))
    s.at(lock - 0.75, () => c.mark('rests'))
    shots(s, c, [
        // The other bus comes along ours, and stops.
        [start, () => besideBus({
            camera: fly({ eye: [-4, -58, 2], target: [14, 40, 0.5], lens: 1330 }, { eye: [22, -42, 1], target: [26, 40, 0], lens: 1330 }, start, pair, soft),
            drawings: (t) => row(many(t)), count: 6, tips: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
            uniforms: {
                // It comes, stops, and rolls on by half a window: the two real ones come to stand behind the same two on our glass.
                busX: (t: number) => -520 + 494 * out(t, start - 0.4, another + 1.5, 3) + 26 * soft(t, pair - 1.0, pair + 0.35), busHalf: 7, busMid: 0,
                pair: (t: number) => soft(t, pair - 0.4, pair + 0.4), ours: (t: number) => soft(t, checked - 0.1, checked + 0.6), markX: 0,
            },
        })],
        // Two panes, one mist.
        [same - 0.14, () => group(busWindow({
            name: 'turn', samples: 16, camera,
            a: (t) => paneAt(RUN.A, k(t)), b: (t) => paneAt(RUN.B, k(t)), shift, ...light,
            puff: (t) => { const u = (Math.pow(lin(t, breathe + 0.5, slide - 1.15), 1.45) * 50) % 1; return [22, 2, t > breathe + 0.5 && t < slide - 1.1 ? 0.5 * Math.exp(-u * 3) : 0] },
        }), watchers({ camera, people: [{ at: (t) => [mix(80, 19.2, soft(t, slide + 0.3, lock - 0.4)), -11, -1.5], figure: { ...WHO.she, pose: (t: number) => { const u = t - lock - 0.28, gasp = u < 0 ? 0 : Math.min(1, u / 0.35) * Math.exp(-Math.max(0, u - 0.35) * 0.9); return { base: 'stand', chest: [0.03 - 0.09 * gasp, 0.012 * Math.sin(t * 0.5), 0.04 * Math.sin(t * 0.23)], head: [0.05 - 0.16 * gasp + 0.02 * Math.sin(t * 0.7), 0.04 * Math.sin(t * 0.43) + 0.05 * gasp, 0.28 + 0.04 * Math.sin(t * 0.31)] } } } }], rose: (t) => 0.10 + 1.0 * blaze(t), green: (t) => mix(1, 0.45, soft(t, slide, lock - 0.3)) }))],
    ])
    void two; void cat
}
