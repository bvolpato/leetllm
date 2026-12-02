import { group, type SceneFunction } from 'vizmatic/stage'
import { WHO, watchers } from '../lib/watcher'
import { busWindow } from '../lib/bus'
import { CLOSEST, CROWD, RUN, TEN, between, pane, paneAt, row } from '../lib/model'
import { breaths, clamp01, fly, lampOf, lin, out, shots, soft } from '../lib/shot'
import { inside } from '../lib/street'

export const copy: SceneFunction = (s, c) => {
    const start = c.start - 0.3, somewhere = c.cue('Somewhere').start, taught = c.beats[1]!.start, same = c.cue('The same mist').start, yes = c.cue('And yes').start, four = c.cue('number four').start
    const remembers = c.beats[2]!.start, so = c.beats[3]!.start, searched = c.cue('We searched').start, closest = c.cue('the closest one').start, slide = c.cue('Slide it over').start, agree = c.cue('light comes through').start, third = c.beats[4]!.start, dark = c.cue('goes dark').start
    const cats = CROWD.cat_A
    // Real cats go through the other pane, fast, then slower, and one stays.
    const flick = (t: number, a: number, b: number, n: number) => cats[(Math.floor(n * (1 - Math.pow(1 - lin(t, a, b), 2.2))) * 5 + 1) % cats.length]!
    const still = pane(CLOSEST, 0, 2), ours = paneAt(RUN.A, 50)
    const lock = agree - 0.05
    const shift = (t: number) => 44.6 - 43.1 * (() => { const u = lin(t, slide + 0.2, lock - 0.75); return u * u * (3 - 2 * u) })() - 1.5 * out(t, lock - 0.07, lock, 2)
    const mark = (name: string, t: number) => s.at(t, () => c.mark(name))
    mark('flick', somewhere - 0.3); mark('flickEnd', taught); mark('fourth', four); mark('flick', searched - 0.6); mark('found', closest - 0.1); mark('slide', slide + 0.25); mark('meets', lock); mark('dark', dark - 0.1)
    const ten_ = fly({ eye: [64, -50, 10], target: [150, 4, -4], lens: 1330 }, { eye: [84, -46, 7], target: [172, 4, -3], lens: 1330 }, remembers - 0.2, so, lin)
    shots(s, c, [
        [start, () => busWindow({
            name: 'among', camera: fly({ eye: [-3, -50, 1], target: [-1, 0, 0.5], lens: 1640 }, { eye: [24, -84, 4], target: [21, 0, 4.2], lens: 1640 }, start + 0.2, taught, soft), cityAt: [0.1, 0],
            a: ours, b: (t) => pane(flick(t, somewhere - 0.3, taught + 0.6, 40), 0, 3), shift: 44.6, wide: 105,
        })],
        // Ten drawings: it brings back the fourth.
        [taught - 0.12, () => busWindow({
            name: 'ten', camera: fly({ eye: [-25, -50, 5], target: [0, 0, 1], lens: 1640, aperture: 0.35 }, { eye: [-13, -46, 2], target: [0, 0, 0.5], lens: 1700, aperture: 0.3 }, taught - 0.2, remembers, soft), cityAt: [0.38, -0.04],
            a: (t) => paneAt(RUN.ten, breaths(t, same + 0.2, four - 0.05, 0, 50, 1.4)),
            puff: (t) => { const u = (Math.pow(lin(t, same + 0.2, four - 0.05), 1.4) * 50) % 1; return [0, 2, t > same + 0.2 && t < four ? 0.5 * Math.exp(-u * 3) : 0] },
            neon: (t) => 0.35 * Math.exp(-Math.max(0, t - four) * 1.6) * (t > four ? 1 : 0),
        })],
        // The ten it remembers, along the bus.
        [remembers - 0.14, () => group(inside({ camera: ten_, drawings: row(TEN.map((x) => x.ink)), count: 10 }),
            watchers({ camera: ten_, people: [{ at: [214, -13, -2], look: 0.3, figure: { ...WHO.he, detail: 0.7 } }, { at: [277, -13, -1.5], figure: { ...WHO.old, detail: 0.5 } }], rose: 0.6, green: 1.3, lampAt: [4.2, 0.1, 0.1], aperture: 0.008 }))],
        // The closest of sixty thousand, over ours. The gesture of the turn, small: the street drains, the pane stops a hand short, and locks.
        [so - 0.12, () => busWindow({
            name: 'closest', camera: (t) => t < slide ? fly({ eye: [22, -86, 4], target: [22, 0, 4.2], lens: 1640 }, { eye: [22, -82, 4], target: [22, 0, 4.2], lens: 1640 }, so - 0.2, slide, soft)(t) : t < lock + 0.8 ? fly({ eye: [22, -82, 4], target: [22, 0, 4.2], lens: 1640 }, { eye: [0, -55, 0.4], target: [0, 0, 0.6], lens: 1640 }, slide, lock - 0.25, soft)(t) : fly({ eye: [0, -55, 0.4], target: [0, 0, 0.6], lens: 1640 }, { eye: [-1.2, -53, 0.8], target: [0, 0, 0.6], lens: 1640 }, lock + 0.8, c.end, soft)(t),
            a: ours, b: (t) => t < closest - 0.1 ? pane(flick(t, searched - 0.6, closest - 0.1, 70), 0, 3) : still, shift,
            turnB: (t) => { const u = lin(t, closest + 0.35, slide - 0.25); return Math.PI * (1 - (u < 1 ? u * u * (3 - 2 * u) : 1)) },
            ...lampOf(slide, lock),
        })],
    ])
    void between; void clamp01; void yes; void third
}
