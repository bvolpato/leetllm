import { group, type SceneFunction, type ShaderCamera } from 'vizmatic/stage'
import { WHO, watchers } from '../lib/watcher'
import { busWindow } from '../lib/bus'
import { FIRST, RUN, between, paneAt, places } from '../lib/model'
import { breaths, fly, lin, mix, shots, soft } from '../lib/shot'

export const word: SceneFunction = (s, c) => {
    const start = c.start - 0.3, change = c.cue('change the sign').start, same = c.cue('The same mist').start, flower = c.beats[1]!.start, fish = c.beats[2]!.start, prompt = c.beats[3]!.start, story = c.cue('It is a story').start
    /** The roll turns like a thing with weight. */
    const roll = (t: number, at: number, from: number, to: number) => { const u = lin(t, at, at + 0.42), v = u < 1 ? u * u * (3 - 2 * u) : 1 + 0.06 * Math.sin((t - at - 0.42) * 26) * Math.exp(-(t - at - 0.42) * 8); return mix(from, to, v) }
    const sign = (t: number) => t < flower - 0.3 ? roll(t, change + 0.1, 1, 0) : t < fish - 0.35 ? roll(t, flower - 0.15, 0, 2) : roll(t, fish - 0.15, 2, 3)
    // Back into the mist, drop for drop, then out of it under another word.
    const a = (t: number) => {
        if (t < flower - 0.05) return paneAt(RUN.A, mix(50, 0, soft(t, same - 0.2, flower - 0.5)))
        if (t < fish - 0.75) return paneAt(RUN.flower, breaths(t, flower + 0.15, flower + 1.5, 0, 50, 1.3))
        if (t < fish - 0.05) return paneAt(RUN.flower, mix(50, 0, soft(t, fish - 0.75, fish - 0.1)))
        return paneAt(RUN.fish, breaths(t, fish + 0.15, fish + 1.5, 0, 50, 1.3))
    }
    const mark = (name: string, t: number) => s.at(t, () => c.mark(name))
    mark('roll', change + 0.1); mark('roll', flower - 0.15); mark('roll', fish - 0.15); mark('roll', story + 0.15); mark('back', same - 0.2); mark('grows', flower + 0.15); mark('grows', fish + 0.15)
    const view = (t: number): ShaderCamera => t < flower - 0.4 ? fly({ eye: [-14, -66, 7], target: [-1, 0, 8.2], lens: 1600 }, { eye: [0, -74, 5], target: [0, 0, 8.0], lens: 1600 }, start, flower - 0.4, soft)(t) : fly({ eye: [0, -74, 5], target: [0, 0, 8.0], lens: 1600 }, { eye: [10, -71, 4], target: [0.6, 0, 7.9], lens: 1600 }, flower - 0.4, prompt, soft)(t)
    const swing = story + 0.25, mist0 = paneAt(RUN.A, 0)
    const wide_ = fly({ eye: [6, -71, 4], target: [0.4, 0, 7.9], lens: 1600 }, { eye: [-3, -67, 3], target: [0, 0, 7.4], lens: 1600 }, prompt - 0.2, c.end, soft)
    shots(s, c, [
        [start, () => group(busWindow({
            name: 'word', camera: view,
            a, sign, cityAt: [0, 0.05], city: 1.45, drive: (t) => 1.08 + (t - start) * 0.012, pole: [-25, -24, 1.0, 0.7],
            puff: (t) => { const at = t > fish ? fish : flower, u = t - at; return [0, 2, u > 0.1 && u < 1.5 ? 0.5 * Math.exp(-((Math.pow(lin(t, at + 0.15, at + 1.5), 1.3) * 50) % 1) * 3) : 0] },
        }), watchers({ camera: view, people: [{ at: [17.5, -14, -8.0], look: 0.3, figure: WHO.he }], rose: 0.2, green: 2.0 }))],
        // The same drops, untouched. The sign rolls, and what it sees behind them swings from the mean fish to the mean cat.
        [prompt - 0.14, () => group(busWindow({
            name: 'story', camera: wide_, cityAt: [0, 0.05], city: 0.8, drive: 1.22, pole: [-25, -24, 1.0, 0.7],
            a: mist0, sign: (t) => t < swing - 0.3 ? 3 : roll(t, swing - 0.1, 3, 1),
            guess: (t) => places(between(FIRST.fish, FIRST.cat, soft(t, swing + 0.05, swing + 1.0))), see: (t) => 0.62 * soft(t, prompt + 0.2, prompt + 1.0), soften: 0, lampR: 1.15,
            lampScale: (t) => 1 + 0.10 * Math.sin((t - swing) * 7) * Math.exp(-Math.max(0, t - swing) * 2.4) * (t > swing ? 1 : 0),
        }), watchers({ camera: wide_, people: [{ at: [19.5, -14, -8.0], look: 0.3, figure: WHO.he }], rose: 0.2, green: 2.0 }))],
    ])
}
