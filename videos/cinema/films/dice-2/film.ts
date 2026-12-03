import { dynamic, type SceneFunction } from 'vizmatic/stage'
import { cinema } from '../../kit'
import { SCENES, timing } from './lib/times'
import { world } from './lib/solid'
import { shot, sounds, vocab } from './lib/track'

function scene(id: (typeof SCENES)[number]): SceneFunction {
    return (s, c) => {
        let at = NaN
        let frame: ReturnType<typeof shot>
        const get = (t: number) => {
            if (at !== t) { frame = shot(id, t); at = t }
            return frame
        }
        if ((globalThis as { process?: { env: Record<string, string> } }).process?.env['VIZMATIC_TABLETOP'] !== 'flat') s.add(world(t => get(t).w, vocab, {
            name:id, people:id==='greedy', hail:id==='throw', chips:id==='throw'?420:0,
        }))
        s.add(dynamic(t => get(t).labels))
        for (const [sid, mark, t] of sounds) if (id===sid) s.at(t,()=>c.mark(mark))
    }
}
export default cinema({
    title: 'How a random number changes an AI answer',
    description: 'One question, two answers. Follow a number along a track to see how sampling, temperature and top-p work.',
    background:'#10171d', bloom:0, timing, scenes:Object.fromEntries(SCENES.map(id=>[id,scene(id)]))
})
