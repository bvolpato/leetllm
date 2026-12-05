// The mystery: one question, two answers. Then the name of the topic.
import { ball, boxes, C, chalk, dog, during, fall, field, glow, go, HOURS, lerp, LINE_Y, linearGradient, man, puff, rect, type Node } from './draw'
import { blocks, L, type Pic, type Things } from './kit'
import { cue, row } from './times'

const words = (beat: string, list: readonly string[], more = 0) => list.map((w) => cue(`hook ${beat} ${w}`, more))
/** The model from the front: a long body of graphite with a mouth. */
function body(y: number, on: number, a = 1): Node[] {
    return [...(on > 0.01 ? glow(0, y + 104, 620, C.glow, 0.5 * on, 0.34) : []), rect(1280, 204, { radius: 22, fill: linearGradient([0, -100], [0, 100], [[0, '#3a414b'], [0.2, C.graphite], [1, '#14171b']]), stroke: C.line, width: 4 }).at(0, y).opacity(a), rect(1000, 34, { radius: 10, fill: on > 0.01 ? C.glow : '#07080a', stroke: '#454d58', width: 3 }).at(0, y + 84).opacity(a * (on > 0.01 ? 0.25 + 0.75 * on : 1))]
}
const asked = cue('hook 1'), second = cue('hook 1 I am not'), polite = cue('hook 1 If you'), both = cue('hook 2'), title = cue('hook 2 sampling', -0.1), chance = cue('hook 2 chance')
const runs = (t: number) => Math.max(during(t, cue('hook 0 answered', -0.2), cue('hook 1', -0.6), 0.4), during(t, cue('hook 1 answered', -0.2), cue('hook 1 ask', 0.6), 0.4))
export const HOOK: Pic[] = [
    {
        at: 0,
        back: (t) => [...field(HOURS.blue, -190, t), ...man(756, -206, 150, { phone: go(t, asked), rim: '#8fa5c0' }), ...dog(868, -206, 74, { up: go(t, cue('hook 1 away'), 0.5), flip: true, rim: '#8fa5c0' }), ...body(-306, runs(t)), ...boxes([[0, 300, 1920, 34]], C.chalk, 0.8), ...boxes([[0, 322, 1920, 6]], '#000000', 0.4)],
        things: (t, kit) => {
            const out = cue('hook 0 alive', 0.75), q = lerp(62, -96, go(t, out, 0.5)) + 110 * during(t, cue('hook 1 asked', -0.1), cue('hook 1 word', 0.15), 0.35)
            return [
                L('hook.model', -470, -340, { size: 46 }),
                ...blocks(kit, 'hook.ask', [row('hook.ask').text], { y: q, size: row('hook.ask').px, off: row('hook.ask').off, show: 1 }),
                ...blocks(kit, 'hook.one', row('hook.one').text.split(' '), { y: 196, size: row('hook.one').px, on: words('0', ['Yes', 'I am', 'am alive', 'alive#2']), off: row('hook.one').off }),
                ...blocks(kit, 'hook.two', ['I', 'am', 'not', 'alive.'], { y: -50, size: row('hook.two').px, on: words('1', ['I am not', 'am not', 'not alive', 'alive']), off: polite }),
                ...blocks(kit, 'hook.twob', ['I', 'just', 'passed', 'away.'], { y: 170, size: row('hook.two').px, on: words('1', ['I just', 'just passed', 'passed', 'away']), off: polite }),
                ...blocks(kit, 'hook.rest', ['If', 'you', 'have', 'any', 'questions,'], { y: 20, size: row('hook.rest').px, on: words('1', ['If', 'you have', 'have any', 'any', 'questions']), off: row('hook.rest').off }),
                ...blocks(kit, 'hook.restb', ['feel', 'free', 'to', 'ask.'], { y: 180, size: row('hook.rest').px, on: words('1', ['feel', 'free', 'to ask', 'ask']), off: row('hook.rest').off }),
            ] as Things
        },
    },
    {
        at: both,
        back: (t) => {
            const u = go(t, title, 1.4), edge = lerp(-190, -150, u), hit = chance + 0.12, y = fall(t, hit, -700, 318, 0.5)
            return [...field(HOURS.first, edge, t, { from: HOURS.blue, u: go(t, title, 3) }), ...chalk(LINE_Y, lerp(300, 78, u), go(t, title, 0.8)), ...(u < 0.9 ? boxes([[0, lerp(300, 700, u), 1920, 34]], C.chalk, 0.8 * (1 - u)) : []), ...man(lerp(756, 800, u), edge - 18, lerp(150, 96, u), { rim: '#a39a8f' }), ...dog(lerp(868, 872, u), edge - 18, lerp(74, 50, u), { rim: '#a39a8f', flip: true }), ...body(-306, 0, 1 - u), ...puff(640, 330, t - hit), ...(t > hit - 0.5 ? ball(640, y, 34) : [])]
        },
        things: (t, kit) => [
            ...blocks(kit, 'hook.botha', [row('hook.both').text.split('|')[0]!.trim()], { y: -74, size: row('hook.both').px, off: row('hook.both').off, left: -540 }),
            ...blocks(kit, 'hook.bothb', [row('hook.both').text.split('|')[1]!.trim()], { y: 100, size: row('hook.both').px, off: row('hook.both').off, left: -540 }),
            L('hook.tag', 0, 238), L('hook.name', 0, 60, { ink: C.chalk }), L('hook.chance', -60, 236),
        ],
    },
]
export { title as TITLE }
