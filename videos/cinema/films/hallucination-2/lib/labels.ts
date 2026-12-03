// The labels over the picture, scene by scene. What stands on a thing of the picture is not here.
import type { Over } from './over'
import { S } from './likely'
import { A } from './names'
import { project } from './look'
import type { V3 } from './orchard'
import { W } from './paper'
import { frame, M14 } from './place'
import { einCount_, P, thruCount } from './points'
import { Z } from './recap'
import { Q } from './source'
import { cue, row } from './times'
import { dayOf } from './year'
const TOP = -408
export const HOOK_OVER: readonly Over[] = [
    { id: 'hook.year', x: 0, y: -440, deep: 0.5 }, { id: 'hook.ask', x: -868, y: -440, align: 'left', plate: 'red', on: 14.98, off: 32.3 }, { id: 'hook.who', x: -868, y: -352, align: 'left', on: 15.6, off: 32.3 },
    { words: '100 chats · one disk per answer', id: 'hook.hundred', x: 0, y: -440, off: 38.0 }, { id: 'hook.def', x: 0, y: 330, on: 40.9, lines: ['a confident statement that is false,', 'or that no source supports'] },
    { id: 'hook.six', x: 0, y: -352, off: 57.72 }, { id: 'hook.year2023', x: -640, y: -352, off: 57.72 }, { id: 'hook.madeup', x: 0, y: 330, off: 57.72 },
]
const C14: V3 = (() => { const c = frame(M14).by(-1.6, 0, 2.3); return [c[0], c[1], c[2]] })()
const over = (p: V3) => (t: number): readonly [number, number] | null => { const q = project(p, t); return q ? [q[0], q[1]] : null }
export const LIKELY_OVER: readonly Over[] = [
    { id: 'likely.q', x: -868, y: TOP, align: 'left', plate: 'red', on: S.into + 0.9, off: S.likely - 0.28 }, { id: 'likely.words', x: 868, y: TOP, align: 'right', off: S.likely - 0.28 }, { id: 'likely.def', x: 0, y: TOP }, { id: 'likely.looks', x: 0, y: TOP }, { id: 'likely.none', x: -868, y: TOP, align: 'left' },
    { id: 'likely.same', x: 0, y: TOP, off: cue('likely 9') - 0.3 }, { id: 'likely.sure', x: 0, y: TOP + 88 , off: cue('likely 9') - 0.32 }, { id: 'likely.fewer', x: 0, y: TOP, size: 58, words: 'Next test · 100 different people, all real', off: S.hills - 0.18 },
    { id: 'likely.fewer', x: 0, y: TOP, size: 56, on: S.hills, off: S.carry - 0.2, words: 'Two extremes · typical wiki pages per person' },
    ...['Most pages · 200 or more', 'Fewest pages · under 100'].flatMap((words,i): Over[] => {
        const id = i ? 'likely.last' : 'likely.first', x = i ? 430 : -465
        const off = S.carry - 0.2
        return [{ id, x, y: 312, size: 52, words, on: S.hills + (i ? 2.1 : 1.24), off },
            { id, x, y: 398, size: 62, words: i ? '43 of 44 dates wrong' : '0 of 7 dates wrong',
                ink: i ? '#ffaaa2' : '#ffdd93', on: cue('likely 10') - 0.6, off }]
    }),
]
const both = (first: string, second: string, at: number) => (t: number): string => (t < at ? first : `${first}, ${second}`), NAME1: V3 = [-4.2, 9.7, 2.45], NAME2: V3 = [4.2, 9.7, 2.45]
export const POINTS_OVER: readonly Over[] = [
    { id: 'points.sentence', x: -868, y: TOP, align: 'left', plate: 'red', on: cue('points 1 What') + 0.1, off: row('points.can').on - 0.3 }, { id: 'points.marla', x: 470, y: -60, spot: over([0, -47.7, 6.6 + 1.9]), on: row('points.marla').on + 0.45, live: (t: number) => `Marla: ${thruCount(t)} of 100` }, { id: 'points.ein', x: -480, y: 20, spot: over(C14), live: (t: number) => `14 March: ${einCount_(t)} of 100` }, { id: 'points.can', x: 0, y: TOP },
    { id: 'points.hundred', x: 0, y: TOP, off: A.right - 0.2 },
    ...['Without instruction', 'With instruction'].flatMap((words,i): Over[] => {
        const id = i ? 'points.with' : 'points.without', x = i ? 455 : -455
        const on = i ? A.again : A.right, off = P.why - 0.2
        return [{ id, words, x, y: -416, size: 52, on, off },
            ...(i ? ['13 right','38 wrong','49 declined'] : ['26 right','74 wrong','0 declined']).map((words,j) => ({
                id, words, x: x + [-293,-35,261][j]!, y: -340, size: 46,
                ink: ['#ffc861','#ff8982','#8fd9ff'][j]!, on: i ? A.cold : on, off,
            }))]
    }),
    { id: 'points.ten', x: 0, y: 380, words: 'Previously correct · now declined', on: A.ten - 0.05, off: A.more - 0.2 },
    { id: 'points.kalai', x: -868, y: 372, align: 'left' }, { id: 'points.tag1', x: -600, y: TOP }, { id: 'points.tag2', x: -60, y: TOP, on: P.zero + 0.3 }, { id: 'points.tag3', x: 520, y: TOP, on: P.gate0 + 0.35 },
    { id: 'points.bold', x: -868, y: TOP, align: 'left', plate: 'dark', off: P.keep - 0.2 }, { id: 'points.careful', x: 868, y: TOP, align: 'right', plate: 'dark', off: P.keep - 0.2 },
    { id: 'points.row1', x: -868, y: TOP + 100, align: 'left', off: W.rise - 0.1, size: 50, live: both('24 right', '75 wrong, 1 declined', cue('points 11 75')) }, { id: 'points.row2', x: 868, y: TOP + 100, align: 'right', off: W.rise - 0.1, size: 50, live: both('22 right', '26 wrong, 52 declined', cue('points 11 26')) },
    { id: 'points.openai', x: 0, y: 441, words: 'Separate test · SimpleQA', size: 52, on: P.paper, off: cue('points 11') - 0.25 },
    ...[75,26].map((n,i): Over => ({ id: 'points.score', x: i ? 868 : -868, align: i ? 'right' : 'left', y: -190, size: 52, words: n + ' wrong', ink: '#ffaaa2', on: cue('points 12 22'), off: P.keep - 0.2 })),
    { id: 'points.openai', x: 0, y: 441, words: 'OpenAI · SimpleQA · rounded per 100 questions', off: P.keep - 0.2 }, { id: 'points.score', x: -868, y: TOP + 112, align: 'left', words: '24 points', ink: '#ffc861', off: P.keep - 0.2 }, { id: 'points.score', x: 868, y: TOP + 112, align: 'right', words: '22 points', on: cue('points 12 22'), off: P.keep - 0.2 }, { id: 'points.win', words: 'Our rule · Only correct answers score', size: 52, x: 0, y: 355, on: W.rise, off: P.school - 0.2 },
    { id: 'points.learn', words: 'A guess can earn 1 point. A wrong answer earns 0.', x: 0, y: 355, ink: '#ffdd93', size: 52, on: P.school, off: P.keep - 0.2 },
]
if (row('points.marla').text !== 'Marla: 100 of 100' || row('points.ein').text !== '14 March: 100 of 100') throw new Error('the count of the labels')
if (row('points.score').text !== '24 points | 22 points') throw new Error('the words of points.score')
export const SOURCE_OVER: readonly Over[] = [
    { id: 'source.warn', x: 0, y: TOP }, { id: 'source.grace', x: -868, y: TOP, align: 'left', plate: 'red' }, { id: 'source.equal', x: -868, y: TOP + 124, align: 'left' }, { id: 'source.born', x: 0, y: -76, spot: over(frame(dayOf(11, 24)).by(-2, 0, 2.6)) }, { id: 'source.def', x: 0, y: TOP },
    { id: 'source.may', x: 0, y: TOP, on: Q.may - 0.1 }, { id: 'source.june', x: 0, y: TOP, off: Q.swing - 0.1 }, { id: 'source.junes', x: 0, y: TOP }, { id: 'source.who', x: -868, y: TOP, align: 'left', plate: 'red' }, { id: 'source.out', x: 868, y: TOP, align: 'right' }, { id: 'source.check', x: -868, y: TOP, align: 'left' },
]
export const RECAP_OVER: readonly Over[] = [{ id: 'recap.one', words: '1 Likely words can be false', x: -868, y: TOP, align: 'left', off: Z.last - 0.25 }, { id: 'recap.two', x: -868, y: TOP + 88, align: 'left', off: Z.last - 0.25 }, { id: 'recap.three', size: 56, x: -868, y: TOP + 176, align: 'left', lines: ['3 Allow “I don’t know”.', 'Check each claim against its source.'], off: Z.last - 0.25 }]
